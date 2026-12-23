(() => {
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

  // src/audio/sfx.ts
  var audio = createAudio({
    bgmVolume: 0.36,
    sfxVolume: 0.72,
    muteStorageKey: "cladogram_detective_muted"
  });
  var bgmLoaded = false;
  var bgmStarted = false;
  async function initAudioAssets() {
    if (bgmLoaded) return;
    bgmLoaded = true;
    await audio.load({
      museum_bgm: "assets/audio/museum_bgm.mp3"
    });
  }
  function unlockAndStartBgm() {
    audio.unlock();
    if (!bgmStarted) {
      bgmStarted = true;
      audio.playBgm("museum_bgm", { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }
  function isAudioMuted() {
    return audio.isMuted();
  }
  function toggleAudioMute() {
    audio.unlock();
    return audio.toggleMute();
  }
  function withSfxContext(fn) {
    if (audio.isMuted()) return;
    audio.unlock();
    const ctx = audio.context;
    const dest = audio.sfxGain;
    if (!ctx || !dest) return;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    fn(ctx, dest, ctx.currentTime);
  }
  function playPickupSfx() {
    withSfxContext((ctx, dest, now) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.055);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.08);
    });
  }
  function playClickSfx() {
    withSfxContext((ctx, dest, now) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.05);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.06);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.07);
    });
  }
  function playLockSfx(progressIndex = 0) {
    withSfxContext((ctx, dest, now) => {
      const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      const base = scale[progressIndex % scale.length];
      const freqs = [base, base * 1.5];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(f, now + idx * 0.045);
        gain.gain.setValueAtTime(1e-4, now + idx * 0.045);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.22 : 0.12, now + idx * 0.045 + 0.015);
        gain.gain.exponentialRampToValueAtTime(8e-4, now + idx * 0.045 + 0.45);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now + idx * 0.045);
        osc.stop(now + idx * 0.045 + 0.48);
      });
    });
  }
  function playMismatchSfx() {
    withSfxContext((ctx, dest, now) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(92, now + 0.16);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.19);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.21);
    });
  }
  function playHintSfx() {
    withSfxContext((ctx, dest, now) => {
      [659.25, 987.77].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + i * 0.07);
        gain.gain.setValueAtTime(0.14, now + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + i * 0.07 + 0.35);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.38);
      });
    });
  }
  function playVictorySfx() {
    withSfxContext((ctx, dest, now) => {
      const chord = [261.63, 329.63, 392, 523.25, 659.25, 783.99];
      chord.forEach((f, i) => {
        const t = now + i * 0.07;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(8e-4, t + 1.15);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + 1.2);
      });
    });
  }

  // src/data/biology.ts
  var TRAITS = {
    vertebrae: {
      id: "vertebrae",
      name: "Vertebrae",
      shortName: "Vertebrae",
      description: "Segmented cartilaginous or bony backbone protecting the spinal cord.",
      anatomicalCue: "Segmented dorsal spinal column"
    },
    jaws: {
      id: "jaws",
      name: "Hinged Jaws",
      shortName: "Jaws",
      description: "Articulated upper and lower jaws evolved from anterior gill arches.",
      anatomicalCue: "Hinged mandible & cranium"
    },
    bony_skeleton: {
      id: "bony_skeleton",
      name: "Bony Skeleton",
      shortName: "Bony Skeleton",
      description: "Calcified ossified endoskeleton replacing soft cartilage.",
      anatomicalCue: "Ossified ribs, fin rays & skull"
    },
    four_limbs: {
      id: "four_limbs",
      name: "Four Limbs",
      shortName: "Four Limbs",
      description: "Four weight-bearing tetrapod limbs with digits for walking on land.",
      anatomicalCue: "Tetrapod forelimbs & hindlimbs"
    },
    lungs_limbs: {
      id: "lungs_limbs",
      name: "Lungs & Limbs",
      shortName: "Lungs & Limbs",
      description: "Air-breathing lungs paired with four jointed tetrapod limbs.",
      anatomicalCue: "Tetrapod limbs & ribcage for breathing"
    },
    amniotic_egg: {
      id: "amniotic_egg",
      name: "Amniotic Egg",
      shortName: "Amniotic Egg",
      description: "Waterproof membranes (amnion, chorion) enabling reproduction on dry land.",
      anatomicalCue: "Protected terrestrial embryo"
    },
    diapsid_skull: {
      id: "diapsid_skull",
      name: "Diapsid Skull",
      shortName: "Diapsid Skull",
      description: "Two temporal openings behind each eye socket, shared by reptiles & birds.",
      anatomicalCue: "Twin temporal skull fenestrae"
    },
    feathers: {
      id: "feathers",
      name: "Feathers",
      shortName: "Feathers",
      description: "Branched keratinous plumage evolved first in theropod dinosaurs for insulation & display.",
      anatomicalCue: "Filamentous / vaned plumage"
    },
    keeled_sternum: {
      id: "keeled_sternum",
      name: "Keeled Sternum",
      shortName: "Keeled Sternum",
      description: "Deep blade-like breastbone anchoring massive flight muscles for powered flight.",
      anatomicalCue: "Enlarged flight keel on chest"
    },
    homologous_limbs: {
      id: "homologous_limbs",
      name: "Vertebrae & Limb Bones",
      shortName: "Vertebrae & Bones",
      description: "Internal backbone and homologous pentadactyl forelimb bones (humerus, radius, ulna).",
      anatomicalCue: "Internal skeleton & 5-digit limb plan"
    },
    fur_mammary: {
      id: "fur_mammary",
      name: "Fur & Mammary Glands",
      shortName: "Fur & Milk",
      description: "Insulating hair/fur and milk-producing glands unique to mammals.",
      anatomicalCue: "Mammalian skull, fur & elongated digits"
    }
  };
  var SPECIMENS = {
    lamprey: {
      id: "lamprey",
      name: "Lamprey",
      scientificName: "Petromyzon marinus",
      cladeLabel: "Agnatha (Jawless Fish)",
      era: "Ordovician \u2013 Present",
      traits: ["vertebrae"],
      features: [
        { label: "Cartilaginous vertebrae", present: true },
        { label: "Hinged jaws", present: false },
        { label: "Calcified bony skeleton", present: false },
        { label: "Four limbs", present: false }
      ],
      curatorNote: "An ancient jawless vertebrate with a round suction mouth and simple cartilaginous vertebral elements."
    },
    shark: {
      id: "shark",
      name: "Shark",
      scientificName: "Carcharodon carcharias",
      cladeLabel: "Chondrichthyes",
      era: "Devonian \u2013 Present",
      traits: ["vertebrae", "jaws"],
      features: [
        { label: "Vertebral column", present: true },
        { label: "Hinged jaws", present: true },
        { label: "Bony skeleton (cartilage only)", present: false },
        { label: "Four limbs", present: false }
      ],
      curatorNote: "Possesses true hinged jaws and vertebrae, but retains a lightweight skeleton made entirely of cartilage."
    },
    perch: {
      id: "perch",
      name: "Perch",
      scientificName: "Perca flavescens",
      cladeLabel: "Actinopterygii (Bony Fish)",
      era: "Devonian \u2013 Present",
      traits: ["vertebrae", "jaws", "bony_skeleton"],
      features: [
        { label: "Vertebrae & hinged jaws", present: true },
        { label: "Ossified bony skeleton", present: true },
        { label: "Lungs & four limbs", present: false },
        { label: "Amniotic egg", present: false }
      ],
      curatorNote: "A ray-finned bony fish with an ossified internal skeleton and ribs, but paired fins instead of walking limbs."
    },
    frog: {
      id: "frog",
      name: "Frog",
      scientificName: "Rana temporaria",
      cladeLabel: "Amphibia (Tetrapod)",
      era: "Triassic \u2013 Present",
      traits: ["vertebrae", "jaws", "bony_skeleton", "four_limbs", "lungs_limbs", "homologous_limbs"],
      features: [
        { label: "Bony skeleton & vertebrae", present: true },
        { label: "Lungs & four tetrapod limbs", present: true },
        { label: "Amniotic egg (lays eggs in water)", present: false },
        { label: "Feathers or fur", present: false }
      ],
      curatorNote: "An early tetrapod with air-breathing lungs and four jointed limbs, yet its jelly-coated eggs still require water."
    },
    lizard: {
      id: "lizard",
      name: "Lizard",
      scientificName: "Lacerta agilis",
      cladeLabel: "Squamata (Diapsid Reptile)",
      era: "Jurassic \u2013 Present",
      traits: [
        "vertebrae",
        "jaws",
        "bony_skeleton",
        "four_limbs",
        "lungs_limbs",
        "amniotic_egg",
        "diapsid_skull",
        "homologous_limbs"
      ],
      features: [
        { label: "Vertebrae & 5-digit limb bones", present: true },
        { label: "Waterproof amniotic egg", present: true },
        { label: "Diapsid skull (2 temporal openings)", present: true },
        { label: "Feathers or fur", present: false }
      ],
      curatorNote: "A terrestrial diapsid amniote with scaly skin, clawed pentadactyl limbs, and shelled amniotic eggs."
    },
    crocodile: {
      id: "crocodile",
      name: "Crocodile",
      scientificName: "Crocodylus niloticus",
      cladeLabel: "Archosauria (Crocodilia)",
      era: "Late Cretaceous \u2013 Present",
      traits: [
        "vertebrae",
        "jaws",
        "bony_skeleton",
        "four_limbs",
        "lungs_limbs",
        "amniotic_egg",
        "diapsid_skull",
        "homologous_limbs"
      ],
      features: [
        { label: "Amniotic egg & tetrapod limbs", present: true },
        { label: "Diapsid archosaur skull", present: true },
        { label: "Feathers", present: false },
        { label: "Keeled flight sternum", present: false }
      ],
      curatorNote: "Living archosaur sharing a diapsid skull and common ancestry with dinosaurs and birds, without feathers."
    },
    triceratops: {
      id: "triceratops",
      name: "Triceratops",
      scientificName: "Triceratops horridus",
      cladeLabel: "Ornithischia (Dinosauria)",
      era: "Late Cretaceous (68 Ma)",
      traits: [
        "vertebrae",
        "jaws",
        "bony_skeleton",
        "four_limbs",
        "lungs_limbs",
        "amniotic_egg",
        "diapsid_skull",
        "homologous_limbs"
      ],
      features: [
        { label: "Diapsid skull with bony frill", present: true },
        { label: "Upright dinosaur hip & limbs", present: true },
        { label: "True vaned feathers", present: false },
        { label: "Keeled flight sternum", present: false }
      ],
      curatorNote: "An ornithischian dinosaur with a massive diapsid skull and upright limbs, branching before feathered theropods."
    },
    velociraptor: {
      id: "velociraptor",
      name: "Velociraptor",
      scientificName: "Velociraptor mongoliensis",
      cladeLabel: "Theropoda (Dinosauria)",
      era: "Late Cretaceous (75 Ma)",
      traits: [
        "vertebrae",
        "jaws",
        "bony_skeleton",
        "four_limbs",
        "lungs_limbs",
        "amniotic_egg",
        "diapsid_skull",
        "feathers",
        "homologous_limbs"
      ],
      features: [
        { label: "Diapsid skull & bipedal stance", present: true },
        { label: "Feathers (quill knobs on ulna)", present: true },
        { label: "Keeled flight sternum", present: false },
        { label: "Powered flight", present: false }
      ],
      curatorNote: "A feathered theropod dinosaur! Fossil ulnae bear quill knobs proving feathers evolved before powered flight."
    },
    eagle: {
      id: "eagle",
      name: "Eagle",
      scientificName: "Aquila chrysaetos",
      cladeLabel: "Aves (Avian Theropod)",
      era: "Eocene \u2013 Present",
      traits: [
        "vertebrae",
        "jaws",
        "bony_skeleton",
        "four_limbs",
        "lungs_limbs",
        "amniotic_egg",
        "diapsid_skull",
        "feathers",
        "keeled_sternum",
        "homologous_limbs"
      ],
      features: [
        { label: "Vertebrae & homologous wing bones", present: true },
        { label: "Diapsid skull & amniotic egg", present: true },
        { label: "Feathers", present: true },
        { label: "Deep keeled sternum for flight", present: true }
      ],
      curatorNote: "A living avian dinosaur with modified tetrapod wing bones, feathers, and a deep keeled sternum for flight.",
      isWinged: true
    },
    bat: {
      id: "bat",
      name: "Bat",
      scientificName: "Myotis lucifugus",
      cladeLabel: "Mammalia (Chiroptera)",
      era: "Eocene \u2013 Present",
      traits: [
        "vertebrae",
        "jaws",
        "bony_skeleton",
        "four_limbs",
        "lungs_limbs",
        "amniotic_egg",
        "homologous_limbs",
        "fur_mammary"
      ],
      features: [
        { label: "Vertebrae & 5-digit wing bones", present: true },
        { label: "Amniotic development", present: true },
        { label: "Fur & mammary glands", present: true },
        { label: "Feathers or chitin exoskeleton", present: false }
      ],
      curatorNote: "A flying mammal! Its wing is supported by elongated homologous finger bones\u2014NOT feathers or insect chitin.",
      isWinged: true
    },
    dragonfly: {
      id: "dragonfly",
      name: "Dragonfly",
      scientificName: "Anax junius",
      cladeLabel: "Arthropoda (Insecta)",
      era: "Carboniferous \u2013 Present",
      traits: [],
      features: [
        { label: "Chitinous exoskeleton & veined wings", present: true },
        { label: "Internal vertebrae / backbone", present: false },
        { label: "Homologous tetrapod limb bones", present: false },
        { label: "Fur or feathers", present: false }
      ],
      curatorNote: "An invertebrate arthropod! Its chitinous wings evolved completely independently from vertebrate bone wings (analogy).",
      isWinged: true,
      isInvertebrate: true
    }
  };

  // src/data/levels.ts
  function angleBetween(ax, ay, bx, by) {
    return Math.atan2(by - ay, bx - ax);
  }
  var LEVELS = [
    // LEVEL 1: Vertebrate Origins
    {
      id: "vertebrate-origins",
      index: 0,
      title: "Vertebrate Origins",
      subtitle: "Exhibit I \xB7 Shared Derived Traits",
      briefing: "Place each derived trait onto its exact branching hash-mark. Every species above a hash-mark must inherit that trait.",
      mode: "traits",
      edges: [
        {
          id: "e-root",
          from: { x: 0.18, y: 0.91 },
          to: { x: 0.31, y: 0.77 },
          inheritedFromHashIds: ["h0"],
          descendantTipIds: ["t0", "t1", "t2", "t3"]
        },
        {
          id: "e-t0",
          from: { x: 0.31, y: 0.77 },
          to: { x: 0.16, y: 0.14 },
          inheritedFromHashIds: ["h0"],
          descendantTipIds: ["t0"]
        },
        {
          id: "e-s1",
          from: { x: 0.31, y: 0.77 },
          to: { x: 0.47, y: 0.61 },
          inheritedFromHashIds: ["h0", "h1"],
          descendantTipIds: ["t1", "t2", "t3"]
        },
        {
          id: "e-t1",
          from: { x: 0.47, y: 0.61 },
          to: { x: 0.39, y: 0.14 },
          inheritedFromHashIds: ["h0", "h1"],
          descendantTipIds: ["t1"]
        },
        {
          id: "e-s2",
          from: { x: 0.47, y: 0.61 },
          to: { x: 0.63, y: 0.46 },
          inheritedFromHashIds: ["h0", "h1", "h2"],
          descendantTipIds: ["t2", "t3"]
        },
        {
          id: "e-t2",
          from: { x: 0.63, y: 0.46 },
          to: { x: 0.62, y: 0.14 },
          inheritedFromHashIds: ["h0", "h1", "h2"],
          descendantTipIds: ["t2"]
        },
        {
          id: "e-t3",
          from: { x: 0.63, y: 0.46 },
          to: { x: 0.84, y: 0.14 },
          inheritedFromHashIds: ["h0", "h1", "h2", "h3"],
          descendantTipIds: ["t3"]
        }
      ],
      hashSlots: [
        {
          id: "h0",
          x: 0.245,
          y: 0.84,
          branchAngle: angleBetween(0.18, 0.91, 0.31, 0.77),
          expectedTrait: "vertebrae",
          descendantTipIds: ["t0", "t1", "t2", "t3"],
          labelSide: "right"
        },
        {
          id: "h1",
          x: 0.39,
          y: 0.69,
          branchAngle: angleBetween(0.31, 0.77, 0.47, 0.61),
          expectedTrait: "jaws",
          descendantTipIds: ["t1", "t2", "t3"],
          labelSide: "right"
        },
        {
          id: "h2",
          x: 0.55,
          y: 0.535,
          branchAngle: angleBetween(0.47, 0.61, 0.63, 0.46),
          expectedTrait: "bony_skeleton",
          descendantTipIds: ["t2", "t3"],
          labelSide: "right"
        },
        {
          id: "h3",
          x: 0.71,
          y: 0.37,
          branchAngle: angleBetween(0.63, 0.46, 0.84, 0.27),
          expectedTrait: "four_limbs",
          descendantTipIds: ["t3"],
          labelSide: "right"
        }
      ],
      tipSlots: [
        { id: "t0", x: 0.16, y: 0.14, expectedSpecimen: "lamprey", fixed: true },
        { id: "t1", x: 0.39, y: 0.14, expectedSpecimen: "shark", fixed: true },
        { id: "t2", x: 0.62, y: 0.14, expectedSpecimen: "perch", fixed: true },
        { id: "t3", x: 0.84, y: 0.14, expectedSpecimen: "frog", fixed: true }
      ],
      availableTraits: ["bony_skeleton", "four_limbs", "vertebrae", "jaws"],
      availableSpecimens: []
    },
    // LEVEL 2: Onto Land & Amniotes
    {
      id: "onto-land-amniotes",
      index: 1,
      title: "Onto Land & Amniotes",
      subtitle: "Exhibit II \xB7 Terrestrial Adaptations",
      briefing: "Trace the evolutionary leap from water to dry land by placing Lungs & Limbs, Amniotic Egg, and Feathers.",
      mode: "traits",
      edges: [
        {
          id: "e-root",
          from: { x: 0.18, y: 0.91 },
          to: { x: 0.29, y: 0.77 },
          inheritedFromHashIds: [],
          descendantTipIds: ["t0", "t1", "t2", "t3"]
        },
        {
          id: "e-t0",
          from: { x: 0.29, y: 0.77 },
          to: { x: 0.16, y: 0.14 },
          inheritedFromHashIds: [],
          descendantTipIds: ["t0"]
        },
        {
          id: "e-s1",
          from: { x: 0.29, y: 0.77 },
          to: { x: 0.46, y: 0.61 },
          inheritedFromHashIds: ["h0"],
          descendantTipIds: ["t1", "t2", "t3"]
        },
        {
          id: "e-t1",
          from: { x: 0.46, y: 0.61 },
          to: { x: 0.39, y: 0.14 },
          inheritedFromHashIds: ["h0"],
          descendantTipIds: ["t1"]
        },
        {
          id: "e-s2",
          from: { x: 0.46, y: 0.61 },
          to: { x: 0.63, y: 0.46 },
          inheritedFromHashIds: ["h0", "h1"],
          descendantTipIds: ["t2", "t3"]
        },
        {
          id: "e-t2",
          from: { x: 0.63, y: 0.46 },
          to: { x: 0.62, y: 0.14 },
          inheritedFromHashIds: ["h0", "h1"],
          descendantTipIds: ["t2"]
        },
        {
          id: "e-t3",
          from: { x: 0.63, y: 0.46 },
          to: { x: 0.84, y: 0.14 },
          inheritedFromHashIds: ["h0", "h1", "h2"],
          descendantTipIds: ["t3"]
        }
      ],
      hashSlots: [
        {
          id: "h0",
          x: 0.375,
          y: 0.69,
          branchAngle: angleBetween(0.29, 0.77, 0.46, 0.61),
          expectedTrait: "lungs_limbs",
          descendantTipIds: ["t1", "t2", "t3"],
          labelSide: "right"
        },
        {
          id: "h1",
          x: 0.545,
          y: 0.535,
          branchAngle: angleBetween(0.46, 0.61, 0.63, 0.46),
          expectedTrait: "amniotic_egg",
          descendantTipIds: ["t2", "t3"],
          labelSide: "right"
        },
        {
          id: "h2",
          x: 0.71,
          y: 0.37,
          branchAngle: angleBetween(0.63, 0.46, 0.84, 0.27),
          expectedTrait: "feathers",
          descendantTipIds: ["t3"],
          labelSide: "right"
        }
      ],
      tipSlots: [
        { id: "t0", x: 0.16, y: 0.14, expectedSpecimen: "perch", fixed: true },
        { id: "t1", x: 0.39, y: 0.14, expectedSpecimen: "frog", fixed: true },
        { id: "t2", x: 0.62, y: 0.14, expectedSpecimen: "lizard", fixed: true },
        { id: "t3", x: 0.84, y: 0.14, expectedSpecimen: "eagle", fixed: true }
      ],
      availableTraits: ["feathers", "lungs_limbs", "amniotic_egg"],
      availableSpecimens: []
    },
    // LEVEL 3: Dinosaurs & Birds
    {
      id: "dinosaurs-and-birds",
      index: 2,
      title: "Dinosaurs & Birds",
      subtitle: "Exhibit III \xB7 Theropod Ancestry",
      briefing: "Arrange the fossil specimens on the branch tips and place Diapsid Skull, Feathers, and Keeled Sternum.",
      mode: "mixed",
      edges: [
        {
          id: "e-root",
          from: { x: 0.18, y: 0.91 },
          to: { x: 0.31, y: 0.77 },
          inheritedFromHashIds: ["h0"],
          descendantTipIds: ["t0", "t1", "t2", "t3"]
        },
        {
          id: "e-t0",
          from: { x: 0.31, y: 0.77 },
          to: { x: 0.16, y: 0.14 },
          inheritedFromHashIds: ["h0"],
          descendantTipIds: ["t0"]
        },
        {
          id: "e-s1",
          from: { x: 0.31, y: 0.77 },
          to: { x: 0.47, y: 0.61 },
          inheritedFromHashIds: ["h0"],
          descendantTipIds: ["t1", "t2", "t3"]
        },
        {
          id: "e-t1",
          from: { x: 0.47, y: 0.61 },
          to: { x: 0.39, y: 0.14 },
          inheritedFromHashIds: ["h0"],
          descendantTipIds: ["t1"]
        },
        {
          id: "e-s2",
          from: { x: 0.47, y: 0.61 },
          to: { x: 0.63, y: 0.46 },
          inheritedFromHashIds: ["h0", "h1"],
          descendantTipIds: ["t2", "t3"]
        },
        {
          id: "e-t2",
          from: { x: 0.63, y: 0.46 },
          to: { x: 0.62, y: 0.14 },
          inheritedFromHashIds: ["h0", "h1"],
          descendantTipIds: ["t2"]
        },
        {
          id: "e-t3",
          from: { x: 0.63, y: 0.46 },
          to: { x: 0.84, y: 0.14 },
          inheritedFromHashIds: ["h0", "h1", "h2"],
          descendantTipIds: ["t3"]
        }
      ],
      hashSlots: [
        {
          id: "h0",
          x: 0.245,
          y: 0.84,
          branchAngle: angleBetween(0.18, 0.91, 0.31, 0.77),
          expectedTrait: "diapsid_skull",
          descendantTipIds: ["t0", "t1", "t2", "t3"],
          labelSide: "right"
        },
        {
          id: "h1",
          x: 0.55,
          y: 0.535,
          branchAngle: angleBetween(0.47, 0.61, 0.63, 0.46),
          expectedTrait: "feathers",
          descendantTipIds: ["t2", "t3"],
          labelSide: "right"
        },
        {
          id: "h2",
          x: 0.71,
          y: 0.37,
          branchAngle: angleBetween(0.63, 0.46, 0.84, 0.27),
          expectedTrait: "keeled_sternum",
          descendantTipIds: ["t3"],
          labelSide: "right"
        }
      ],
      tipSlots: [
        { id: "t0", x: 0.16, y: 0.14, expectedSpecimen: "crocodile", fixed: true },
        { id: "t1", x: 0.39, y: 0.14, expectedSpecimen: "triceratops", fixed: false },
        { id: "t2", x: 0.62, y: 0.14, expectedSpecimen: "velociraptor", fixed: false },
        { id: "t3", x: 0.84, y: 0.14, expectedSpecimen: "eagle", fixed: false }
      ],
      availableTraits: ["keeled_sternum", "diapsid_skull", "feathers"],
      availableSpecimens: ["eagle", "triceratops", "velociraptor"]
    },
    // LEVEL 4: The Wing Trap: Homology vs. Analogy
    {
      id: "wing-trap-homology",
      index: 3,
      title: "The Wing Trap",
      subtitle: "Exhibit IV \xB7 Homology vs. Analogy",
      briefing: "Beware lookalike wings! Group specimens by homologous bone anatomy rather than analogous insect vs. vertebrate wings.",
      mode: "mixed",
      edges: [
        {
          id: "e-root",
          from: { x: 0.19, y: 0.91 },
          to: { x: 0.29, y: 0.78 },
          inheritedFromHashIds: [],
          descendantTipIds: ["t0", "t1", "t2", "t3"]
        },
        {
          id: "e-t0",
          from: { x: 0.29, y: 0.78 },
          to: { x: 0.15, y: 0.14 },
          inheritedFromHashIds: [],
          descendantTipIds: ["t0"]
        },
        {
          id: "e-vert",
          from: { x: 0.29, y: 0.78 },
          to: { x: 0.5, y: 0.59 },
          inheritedFromHashIds: ["h0"],
          descendantTipIds: ["t1", "t2", "t3"]
        },
        {
          id: "e-mammal",
          from: { x: 0.5, y: 0.59 },
          to: { x: 0.38, y: 0.14 },
          inheritedFromHashIds: ["h0", "h1"],
          descendantTipIds: ["t1"]
        },
        {
          id: "e-diapsid",
          from: { x: 0.5, y: 0.59 },
          to: { x: 0.7, y: 0.45 },
          inheritedFromHashIds: ["h0", "h_clue"],
          descendantTipIds: ["t2", "t3"]
        },
        {
          id: "e-lizard",
          from: { x: 0.7, y: 0.45 },
          to: { x: 0.62, y: 0.14 },
          inheritedFromHashIds: ["h0", "h_clue"],
          descendantTipIds: ["t2"]
        },
        {
          id: "e-eagle",
          from: { x: 0.7, y: 0.45 },
          to: { x: 0.85, y: 0.14 },
          inheritedFromHashIds: ["h0", "h_clue", "h2"],
          descendantTipIds: ["t3"]
        }
      ],
      hashSlots: [
        {
          id: "h0",
          x: 0.395,
          y: 0.685,
          branchAngle: angleBetween(0.29, 0.78, 0.5, 0.59),
          expectedTrait: "homologous_limbs",
          descendantTipIds: ["t1", "t2", "t3"],
          labelSide: "right"
        },
        {
          id: "h1",
          x: 0.45,
          y: 0.41,
          branchAngle: angleBetween(0.5, 0.59, 0.38, 0.27),
          expectedTrait: "fur_mammary",
          descendantTipIds: ["t1"],
          labelSide: "left"
        },
        {
          id: "h_clue",
          x: 0.6,
          y: 0.52,
          branchAngle: angleBetween(0.5, 0.59, 0.7, 0.45),
          expectedTrait: "diapsid_skull",
          fixedTrait: "diapsid_skull",
          descendantTipIds: ["t2", "t3"],
          labelSide: "right"
        },
        {
          id: "h2",
          x: 0.77,
          y: 0.365,
          branchAngle: angleBetween(0.7, 0.45, 0.85, 0.27),
          expectedTrait: "feathers",
          descendantTipIds: ["t3"],
          labelSide: "right"
        }
      ],
      tipSlots: [
        { id: "t0", x: 0.15, y: 0.14, expectedSpecimen: "dragonfly", fixed: false },
        { id: "t1", x: 0.38, y: 0.14, expectedSpecimen: "bat", fixed: false },
        { id: "t2", x: 0.62, y: 0.14, expectedSpecimen: "lizard", fixed: false },
        { id: "t3", x: 0.85, y: 0.14, expectedSpecimen: "eagle", fixed: false }
      ],
      availableTraits: ["feathers", "homologous_limbs", "fur_mammary"],
      availableSpecimens: ["bat", "dragonfly", "eagle", "lizard"]
    },
    // LEVEL 5: The Grand Museum Archive
    {
      id: "grand-archive",
      index: 4,
      title: "Grand Museum Archive",
      subtitle: "Exhibit V \xB7 Master Cladogram",
      briefing: "Reconstruct the full vertebrate branching tree from jawed fishes to mammals, crocodiles, and birds.",
      mode: "mixed",
      edges: [
        {
          id: "e-root",
          from: { x: 0.13, y: 0.91 },
          to: { x: 0.22, y: 0.81 },
          inheritedFromHashIds: ["h_clue_jaws"],
          descendantTipIds: ["t0", "t1", "t2", "t3", "t4"]
        },
        {
          id: "e-t0",
          from: { x: 0.22, y: 0.81 },
          to: { x: 0.12, y: 0.14 },
          inheritedFromHashIds: ["h_clue_jaws"],
          descendantTipIds: ["t0"]
        },
        {
          id: "e-s1",
          from: { x: 0.22, y: 0.81 },
          to: { x: 0.38, y: 0.67 },
          inheritedFromHashIds: ["h_clue_jaws", "h0"],
          descendantTipIds: ["t1", "t2", "t3", "t4"]
        },
        {
          id: "e-t1",
          from: { x: 0.38, y: 0.67 },
          to: { x: 0.31, y: 0.14 },
          inheritedFromHashIds: ["h_clue_jaws", "h0"],
          descendantTipIds: ["t1"]
        },
        {
          id: "e-s2",
          from: { x: 0.38, y: 0.67 },
          to: { x: 0.56, y: 0.54 },
          inheritedFromHashIds: ["h_clue_jaws", "h0", "h1"],
          descendantTipIds: ["t2", "t3", "t4"]
        },
        {
          id: "e-mammal",
          from: { x: 0.56, y: 0.54 },
          to: { x: 0.5, y: 0.14 },
          inheritedFromHashIds: ["h_clue_jaws", "h0", "h1", "h2"],
          descendantTipIds: ["t2"]
        },
        {
          id: "e-arch",
          from: { x: 0.56, y: 0.54 },
          to: { x: 0.74, y: 0.43 },
          inheritedFromHashIds: ["h_clue_jaws", "h0", "h1", "h_clue_diap"],
          descendantTipIds: ["t3", "t4"]
        },
        {
          id: "e-croc",
          from: { x: 0.74, y: 0.43 },
          to: { x: 0.69, y: 0.14 },
          inheritedFromHashIds: ["h_clue_jaws", "h0", "h1", "h_clue_diap"],
          descendantTipIds: ["t3"]
        },
        {
          id: "e-eagle",
          from: { x: 0.74, y: 0.43 },
          to: { x: 0.88, y: 0.14 },
          inheritedFromHashIds: ["h_clue_jaws", "h0", "h1", "h_clue_diap", "h3"],
          descendantTipIds: ["t4"]
        }
      ],
      hashSlots: [
        {
          id: "h_clue_jaws",
          x: 0.175,
          y: 0.86,
          branchAngle: angleBetween(0.13, 0.91, 0.22, 0.81),
          expectedTrait: "jaws",
          fixedTrait: "jaws",
          descendantTipIds: ["t0", "t1", "t2", "t3", "t4"],
          labelSide: "right"
        },
        {
          id: "h0",
          x: 0.3,
          y: 0.74,
          branchAngle: angleBetween(0.22, 0.81, 0.38, 0.67),
          expectedTrait: "four_limbs",
          descendantTipIds: ["t1", "t2", "t3", "t4"],
          labelSide: "right"
        },
        {
          id: "h1",
          x: 0.47,
          y: 0.605,
          branchAngle: angleBetween(0.38, 0.67, 0.56, 0.54),
          expectedTrait: "amniotic_egg",
          descendantTipIds: ["t2", "t3", "t4"],
          labelSide: "right"
        },
        {
          id: "h2",
          x: 0.535,
          y: 0.39,
          branchAngle: angleBetween(0.56, 0.54, 0.5, 0.27),
          expectedTrait: "fur_mammary",
          descendantTipIds: ["t2"],
          labelSide: "left"
        },
        {
          id: "h_clue_diap",
          x: 0.65,
          y: 0.485,
          branchAngle: angleBetween(0.56, 0.54, 0.74, 0.43),
          expectedTrait: "diapsid_skull",
          fixedTrait: "diapsid_skull",
          descendantTipIds: ["t3", "t4"],
          labelSide: "right"
        },
        {
          id: "h3",
          x: 0.805,
          y: 0.355,
          branchAngle: angleBetween(0.74, 0.43, 0.88, 0.27),
          expectedTrait: "feathers",
          descendantTipIds: ["t4"],
          labelSide: "right"
        }
      ],
      tipSlots: [
        { id: "t0", x: 0.12, y: 0.14, expectedSpecimen: "shark", fixed: true },
        { id: "t1", x: 0.31, y: 0.14, expectedSpecimen: "frog", fixed: false },
        { id: "t2", x: 0.5, y: 0.14, expectedSpecimen: "bat", fixed: false },
        { id: "t3", x: 0.69, y: 0.14, expectedSpecimen: "crocodile", fixed: false },
        { id: "t4", x: 0.88, y: 0.14, expectedSpecimen: "eagle", fixed: false }
      ],
      availableTraits: ["feathers", "amniotic_egg", "fur_mammary", "four_limbs"],
      availableSpecimens: ["crocodile", "bat", "eagle", "frog"]
    }
  ];

  // src/game/parsimony.ts
  function getEffectiveSpecimen(level, tipId, placedSpecimens) {
    const slot = level.tipSlots.find((t) => t.id === tipId);
    if (!slot) return null;
    if (slot.fixed) return slot.expectedSpecimen;
    return placedSpecimens[tipId] ?? null;
  }
  function getEffectiveTrait(level, hashId, placedTraits) {
    const slot = level.hashSlots.find((h) => h.id === hashId);
    if (!slot) return null;
    if (slot.fixedTrait) return slot.fixedTrait;
    return placedTraits[hashId] ?? null;
  }
  function evaluateBoard(level, placedTraits, placedSpecimens) {
    const hashStatus = {};
    const tipStatus = {};
    let validCount = 0;
    let totalInteractive = 0;
    for (const h of level.hashSlots) {
      if (h.fixedTrait) {
        hashStatus[h.id] = "valid";
        continue;
      }
      totalInteractive++;
      const placed = placedTraits[h.id];
      if (!placed) {
        hashStatus[h.id] = "empty";
      } else if (placed === h.expectedTrait) {
        hashStatus[h.id] = "valid";
        validCount++;
      } else {
        hashStatus[h.id] = "invalid";
      }
    }
    for (const t of level.tipSlots) {
      if (t.fixed) {
        tipStatus[t.id] = "valid";
        continue;
      }
      totalInteractive++;
      const placed = placedSpecimens[t.id];
      if (!placed) {
        tipStatus[t.id] = "empty";
      } else if (placed === t.expectedSpecimen) {
        tipStatus[t.id] = "valid";
        validCount++;
      } else {
        tipStatus[t.id] = "invalid";
      }
    }
    return {
      hashStatus,
      tipStatus,
      allComplete: validCount === totalInteractive && totalInteractive > 0,
      validCount,
      totalInteractive
    };
  }
  function diagnoseTraitPlacement(level, slot, traitId, placedSpecimens) {
    const trait = TRAITS[traitId];
    if (traitId === slot.expectedTrait) {
      const names = slot.descendantTipIds.map((tid) => getEffectiveSpecimen(level, tid, placedSpecimens)).filter((s) => s !== null).map((s) => SPECIMENS[s].name);
      const cladeText = names.length > 0 ? `Inherited by ${names.join(", ")}.` : "Parsimony locked cleanly.";
      return {
        tone: "success",
        title: `${trait.name} \u2014 Clade Locked`,
        message: `${trait.anatomicalCue}. ${cladeText}`,
        timestamp: performance.now()
      };
    }
    const descendants = slot.descendantTipIds.map((tid) => getEffectiveSpecimen(level, tid, placedSpecimens)).filter((s) => s !== null);
    const lacking = descendants.filter((sid) => !SPECIMENS[sid].traits.includes(traitId));
    if (lacking.length > 0) {
      const missingNames = lacking.map((s) => SPECIMENS[s].name).join(" & ");
      return {
        tone: "warning",
        title: "Parsimony Broken",
        message: `Every clade above "${trait.shortName}" must inherit it\u2014but ${missingNames} lack${lacking.length === 1 ? "s" : ""} this feature! Move it higher up the tree.`,
        timestamp: performance.now()
      };
    }
    return {
      tone: "warning",
      title: "Breaks Maximum Parsimony",
      message: `"${trait.shortName}" is shared by a wider clade! Placing it this high would require the trait to evolve twice. Try a deeper branch closer to the root.`,
      timestamp: performance.now()
    };
  }
  function diagnoseSpecimenPlacement(level, tipId, specimenId) {
    const tip = level.tipSlots.find((t) => t.id === tipId);
    const spec = SPECIMENS[specimenId];
    if (!tip) {
      return {
        tone: "info",
        title: spec.name,
        message: spec.curatorNote,
        timestamp: performance.now()
      };
    }
    if (tip.expectedSpecimen === specimenId) {
      return {
        tone: "success",
        title: `${spec.name} \u2014 Homology Confirmed`,
        message: `${spec.cladeLabel}. ${spec.curatorNote}`,
        timestamp: performance.now()
      };
    }
    if (level.id === "wing-trap-homology") {
      if (specimenId === "dragonfly" && tipId !== "t0") {
        return {
          tone: "warning",
          title: "Analogous Wings Trap!",
          message: "Dragonfly wings are chitin exoskeleton, NOT vertebrate bone! Grouping Dragonfly with Bat or Eagle mistakes convergent analogy for common ancestry. Place it on the outgroup branch.",
          timestamp: performance.now()
        };
      }
      if (tipId === "t0" && specimenId !== "dragonfly") {
        return {
          tone: "warning",
          title: "Check the Outgroup",
          message: `${spec.name} has an internal backbone and tetrapod limb bones\u2014it belongs inside the vertebrate clade, not the invertebrate outgroup!`,
          timestamp: performance.now()
        };
      }
      if (specimenId === "bat" && (tipId === "t2" || tipId === "t3")) {
        return {
          tone: "warning",
          title: "Homology Check: Mammal vs. Diapsid",
          message: "Bats and Eagles both have wings, but Bats are mammals (fur & milk) without a diapsid skull or feathers. Look for the mammalian branch!",
          timestamp: performance.now()
        };
      }
      if (specimenId === "lizard" && tipId === "t3") {
        return {
          tone: "warning",
          title: "Check Derived Plumage",
          message: "Lizards share a diapsid skull with Eagles, but lack feathers. Swap it to the sister diapsid branch!",
          timestamp: performance.now()
        };
      }
    }
    if (level.id === "dinosaurs-and-birds") {
      if (specimenId === "triceratops" && tipId !== "t1") {
        return {
          tone: "warning",
          title: "Check Feathers & Sternum",
          message: "Triceratops is an ornithischian dinosaur without vaned feathers or a flight keel. Place it below the Feathers split!",
          timestamp: performance.now()
        };
      }
      if (specimenId === "velociraptor" && tipId === "t3") {
        return {
          tone: "warning",
          title: "Flightless Theropod",
          message: "Velociraptor had feathers, but lacked a deep keeled sternum for powered flight. Place it just below the flight-keel branch!",
          timestamp: performance.now()
        };
      }
      if (specimenId === "eagle" && tipId !== "t3") {
        return {
          tone: "warning",
          title: "Most Derived Avian",
          message: "Eagles possess all three traits: diapsid skull, feathers, and a keeled flight sternum. Place it at the crown tip!",
          timestamp: performance.now()
        };
      }
    }
    return {
      tone: "warning",
      title: "Anatomical Mismatch",
      message: `${spec.name} (${spec.cladeLabel}) does not match the derived traits inherited by this branch. Click a specimen to inspect its bones!`,
      timestamp: performance.now()
    };
  }
  function getNextHint(level, placedTraits, placedSpecimens) {
    for (const tip of level.tipSlots) {
      if (tip.fixed) continue;
      if (placedSpecimens[tip.id] !== tip.expectedSpecimen) {
        const spec = SPECIMENS[tip.expectedSpecimen];
        return {
          targetSlotId: tip.id,
          kind: "tip",
          feedback: {
            tone: "hint",
            title: "Curator Hint \xB7 Specimen Tip",
            message: `The highlighted tip belongs to a member of ${spec.cladeLabel}. Inspect specimens to match its skeletal features!`,
            timestamp: performance.now()
          }
        };
      }
    }
    for (const h of level.hashSlots) {
      if (h.fixedTrait) continue;
      if (placedTraits[h.id] !== h.expectedTrait) {
        const trait = TRAITS[h.expectedTrait];
        const count = h.descendantTipIds.length;
        return {
          targetSlotId: h.id,
          kind: "hash",
          feedback: {
            tone: "hint",
            title: "Curator Hint \xB7 Trait Node",
            message: `The highlighted node unites ${count} ${count === 1 ? "species" : "species"} above it. Look for a trait matching: "${trait.anatomicalCue}".`,
            timestamp: performance.now()
          }
        };
      }
    }
    return null;
  }
  function computeStars(mistakes, hintsUsed) {
    const penalty = mistakes + hintsUsed * 1.5;
    if (penalty <= 1) return 3;
    if (penalty <= 3.5) return 2;
    return 1;
  }

  // src/render/fossilArt.ts
  function drawFossilDiagram(ctx, specimenId, cx, cy, size, options) {
    const color = options?.color ?? "#F4EFE6";
    const accent = options?.accent ?? "#E8CA7A";
    const s = size / 100;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.4;
    if (options?.glow) {
      ctx.shadowColor = "rgba(232, 202, 122, 0.55)";
      ctx.shadowBlur = 8;
    }
    switch (specimenId) {
      case "lamprey":
        drawLamprey(ctx, color, accent);
        break;
      case "shark":
        drawShark(ctx, color, accent);
        break;
      case "perch":
        drawPerch(ctx, color, accent);
        break;
      case "frog":
        drawFrog(ctx, color, accent);
        break;
      case "lizard":
        drawLizard(ctx, color, accent);
        break;
      case "crocodile":
        drawCrocodile(ctx, color, accent);
        break;
      case "triceratops":
        drawTriceratops(ctx, color, accent);
        break;
      case "velociraptor":
        drawVelociraptor(ctx, color, accent);
        break;
      case "eagle":
        drawEagle(ctx, color, accent);
        break;
      case "bat":
        drawBat(ctx, color, accent);
        break;
      case "dragonfly":
        drawDragonfly(ctx, color, accent);
        break;
    }
    ctx.restore();
  }
  function drawVertebraeDots(ctx, pts, r = 1.6) {
    for (const [x, y] of pts) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function drawLamprey(ctx, color, accent) {
    ctx.beginPath();
    ctx.moveTo(-36, 4);
    ctx.bezierCurveTo(-18, -16, 4, 18, 22, -4);
    ctx.bezierCurveTo(30, -12, 36, -6, 40, 2);
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.fillStyle = accent;
    drawVertebraeDots(
      ctx,
      [
        [-26, -3],
        [-18, -6],
        [-10, -2],
        [-2, 5],
        [6, 7],
        [14, 3],
        [22, -4],
        [30, -7]
      ],
      1.9
    );
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-38, 5, 6, 8.5, -0.15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = color;
    drawVertebraeDots(
      ctx,
      [
        [-38, 1],
        [-38, 9],
        [-41, 5],
        [-35, 5]
      ],
      1.1
    );
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(-28 + i * 3.8, 4 - i * 0.5, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(14, -1);
    ctx.quadraticCurveTo(26, -18, 39, -3);
    ctx.stroke();
  }
  function drawShark(ctx, color, accent) {
    ctx.beginPath();
    ctx.moveTo(-26, -2);
    ctx.quadraticCurveTo(4, -5, 36, -2);
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-40, 0);
    ctx.quadraticCurveTo(-30, -14, -14, -10);
    ctx.lineTo(-16, 2);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-34, 4);
    ctx.lineTo(-16, 2);
    ctx.lineTo(-20, 12);
    ctx.lineTo(-35, 9);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-33, 5);
    ctx.lineTo(-30, 8);
    ctx.lineTo(-27, 4.5);
    ctx.lineTo(-24, 8.5);
    ctx.lineTo(-21, 4.5);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-25, -4, 3, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-11 + i * 3.5, -5);
      ctx.lineTo(-12 + i * 3.5, 6);
      ctx.stroke();
    }
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.lineTo(6, -24);
    ctx.lineTo(14, -5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, 4);
    ctx.lineTo(-10, 20);
    ctx.lineTo(6, 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(30, -2);
    ctx.lineTo(43, -18);
    ctx.lineTo(38, 0);
    ctx.lineTo(42, 12);
    ctx.lineTo(30, 2);
    ctx.stroke();
  }
  function drawPerch(ctx, color, accent) {
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-38, 2);
    ctx.quadraticCurveTo(-28, -14, -14, -12);
    ctx.lineTo(-14, 10);
    ctx.quadraticCurveTo(-28, 12, -38, 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-26, -3, 3.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(30, 0);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.7;
    for (let i = 0; i < 9; i++) {
      const x = -10 + i * 4.5;
      const ribLen = i < 6 ? 15 - i * 1.1 : 8 - (i - 6) * 1.5;
      const topLen = 12 - Math.abs(i - 3) * 1.2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.quadraticCurveTo(x + 2, ribLen * 0.6, x + 4, ribLen);
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 2.5, -topLen);
      ctx.stroke();
    }
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, -13);
    ctx.lineTo(14, -16);
    ctx.lineTo(18, -7);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, 0);
    ctx.lineTo(42, -15);
    ctx.lineTo(38, 0);
    ctx.lineTo(42, 15);
    ctx.closePath();
    ctx.stroke();
  }
  function drawFrog(ctx, color, accent) {
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-34, -2);
    ctx.quadraticCurveTo(-24, -16, -12, -12);
    ctx.lineTo(-12, 8);
    ctx.quadraticCurveTo(-24, 12, -34, -2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-22, -6, 3.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-12, -2);
    ctx.lineTo(18, -2);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const x = -8 + i * 5;
      ctx.beginPath();
      ctx.moveTo(x, -6);
      ctx.lineTo(x, 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(8, -8);
    ctx.lineTo(22, -2);
    ctx.lineTo(8, 4);
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-8, 2);
    ctx.lineTo(-14, 16);
    ctx.lineTo(-22, 22);
    ctx.moveTo(-22, 22);
    ctx.lineTo(-28, 22);
    ctx.moveTo(-22, 22);
    ctx.lineTo(-26, 27);
    ctx.moveTo(-22, 22);
    ctx.lineTo(-19, 28);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(20, -2);
    ctx.lineTo(32, -14);
    ctx.lineTo(14, 14);
    ctx.lineTo(30, 22);
    ctx.moveTo(30, 22);
    ctx.lineTo(39, 19);
    ctx.moveTo(30, 22);
    ctx.lineTo(39, 25);
    ctx.moveTo(30, 22);
    ctx.lineTo(34, 29);
    ctx.stroke();
    ctx.strokeStyle = color;
  }
  function drawLizard(ctx, color, accent) {
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-39, -6);
    ctx.lineTo(-24, -14);
    ctx.lineTo(-18, -4);
    ctx.lineTo(-38, -2);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-27, -8, 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-18, -6);
    ctx.quadraticCurveTo(0, -10, 16, -2);
    ctx.quadraticCurveTo(32, 6, 43, -8);
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 7; i++) {
      const x = -13 + i * 4.2;
      ctx.beginPath();
      ctx.moveTo(x, -7);
      ctx.quadraticCurveTo(x - 1, 2, x + 2, 6);
      ctx.stroke();
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-12, -4);
    ctx.lineTo(-18, 12);
    ctx.lineTo(-26, 18);
    ctx.moveTo(-26, 18);
    ctx.lineTo(-32, 18);
    ctx.moveTo(-26, 18);
    ctx.lineTo(-28, 24);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, -2);
    ctx.lineTo(10, 14);
    ctx.lineTo(2, 20);
    ctx.moveTo(2, 20);
    ctx.lineTo(-4, 21);
    ctx.moveTo(2, 20);
    ctx.lineTo(1, 26);
    ctx.stroke();
    ctx.strokeStyle = color;
  }
  function drawCrocodile(ctx, color, accent) {
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-43, -2);
    ctx.lineTo(-18, -11);
    ctx.lineTo(-12, -2);
    ctx.lineTo(-42, 4);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-22, -6, 2.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-16, -6, 1.8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 6; i++) {
      const x = -40 + i * 4.2;
      ctx.beginPath();
      ctx.moveTo(x, 2);
      ctx.lineTo(x + 1.5, 5.5);
      ctx.stroke();
    }
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-12, -3);
    ctx.lineTo(20, -2);
    ctx.quadraticCurveTo(34, -1, 44, -6);
    ctx.stroke();
    ctx.lineWidth = 1.7;
    for (let i = 0; i < 7; i++) {
      const x = -8 + i * 4.2;
      ctx.beginPath();
      ctx.moveTo(x, -3);
      ctx.lineTo(x + 1, 9);
      ctx.stroke();
    }
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-6, 4);
    ctx.lineTo(-12, 18);
    ctx.lineTo(-18, 20);
    ctx.moveTo(16, 4);
    ctx.lineTo(12, 18);
    ctx.lineTo(6, 20);
    ctx.stroke();
  }
  function drawTriceratops(ctx, color, accent) {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-38, 4);
    ctx.lineTo(-26, -6);
    ctx.lineTo(-12, -22);
    ctx.quadraticCurveTo(-2, -16, -8, 2);
    ctx.lineTo(-22, 8);
    ctx.closePath();
    ctx.stroke();
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-34, -1);
    ctx.lineTo(-39, -9);
    ctx.moveTo(-22, -10);
    ctx.lineTo(-36, -22);
    ctx.moveTo(-19, -12);
    ctx.lineTo(-30, -25);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-22, -4, 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.quadraticCurveTo(10, -14, 26, -2);
    ctx.lineTo(42, 6);
    ctx.stroke();
    ctx.lineWidth = 1.7;
    for (let i = 0; i < 6; i++) {
      const x = -2 + i * 4.6;
      ctx.beginPath();
      ctx.moveTo(x, -8);
      ctx.quadraticCurveTo(x - 1, 4, x + 2, 10);
      ctx.stroke();
    }
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-4, 4);
    ctx.lineTo(-6, 22);
    ctx.lineTo(-11, 24);
    ctx.moveTo(22, 2);
    ctx.lineTo(24, 22);
    ctx.lineTo(19, 24);
    ctx.stroke();
  }
  function drawVelociraptor(ctx, color, accent) {
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-36, -16);
    ctx.lineTo(-20, -24);
    ctx.lineTo(-16, -14);
    ctx.lineTo(-34, -11);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-24, -18, 2.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-18, -14);
    ctx.quadraticCurveTo(-12, -2, -4, -4);
    ctx.lineTo(14, -4);
    ctx.lineTo(42, -12);
    ctx.stroke();
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) {
      const x = -4 + i * 3.8;
      ctx.beginPath();
      ctx.moveTo(x, -4);
      ctx.lineTo(x + 1, 7);
      ctx.stroke();
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(-12, 10);
    ctx.lineTo(-20, 6);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-11 - i * 2.4, 9 - i * 0.9);
      ctx.lineTo(-14 - i * 2.4, 17 - i * 0.8);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(30, -9);
    ctx.quadraticCurveTo(38, -20, 44, -13);
    ctx.quadraticCurveTo(38, -5, 30, -9);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(4, 12);
    ctx.lineTo(14, 22);
    ctx.lineTo(2, 26);
    ctx.moveTo(4, 25);
    ctx.quadraticCurveTo(-2, 19, -5, 24);
    ctx.stroke();
  }
  function drawEagle(ctx, color, accent) {
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-36, -12);
    ctx.quadraticCurveTo(-31, -22, -20, -20);
    ctx.quadraticCurveTo(-16, -14, -22, -10);
    ctx.lineTo(-32, -10);
    ctx.quadraticCurveTo(-34, -7, -36, -12);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-25, -16, 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-20, -12);
    ctx.quadraticCurveTo(-12, -2, -2, -2);
    ctx.lineTo(18, 4);
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-10, 4);
    ctx.quadraticCurveTo(-2, 18, 12, 10);
    ctx.lineTo(8, 2);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.lineTo(6, -18);
    ctx.lineTo(26, -24);
    ctx.lineTo(38, -16);
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const bx = 6 + i * 5.6;
      const by = -18 - (i < 3 ? i * 2 : (5 - i) * 2);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + 6, by + 16);
      ctx.stroke();
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, 8);
    ctx.lineTo(4, 22);
    ctx.lineTo(-2, 26);
    ctx.moveTo(4, 22);
    ctx.lineTo(8, 26);
    ctx.moveTo(18, 4);
    ctx.lineTo(36, 12);
    ctx.moveTo(18, 4);
    ctx.lineTo(34, 18);
    ctx.stroke();
  }
  function drawBat(ctx, color, accent) {
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(0, -14, 6.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, -19);
    ctx.lineTo(-7, -27);
    ctx.lineTo(-1, -21);
    ctx.moveTo(4, -19);
    ctx.lineTo(7, -27);
    ctx.lineTo(1, -21);
    ctx.stroke();
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(0, 16);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      const y = -3 + i * 4;
      ctx.beginPath();
      ctx.moveTo(-5, y);
      ctx.lineTo(5, y);
      ctx.stroke();
    }
    for (const dir of [-1, 1]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(dir * 3, -5);
      ctx.lineTo(dir * 14, -10);
      ctx.lineTo(dir * 26, -16);
      ctx.stroke();
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(dir * 26, -16);
      ctx.lineTo(dir * 28, -22);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.8;
      const tips = [
        [dir * 42, -10],
        [dir * 39, 4],
        [dir * 28, 12],
        [dir * 16, 14]
      ];
      for (const [tx, ty] of tips) {
        ctx.beginPath();
        ctx.moveTo(dir * 26, -16);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(244, 239, 230, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(dir * 42, -10);
      ctx.quadraticCurveTo(dir * 36, -2, dir * 39, 4);
      ctx.quadraticCurveTo(dir * 31, 6, dir * 28, 12);
      ctx.quadraticCurveTo(dir * 20, 10, dir * 16, 14);
      ctx.quadraticCurveTo(dir * 9, 13, dir * 5, 18);
      ctx.stroke();
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-4, 16);
    ctx.lineTo(-6, 25);
    ctx.moveTo(4, 16);
    ctx.lineTo(6, 25);
    ctx.stroke();
  }
  function drawDragonfly(ctx, color, accent) {
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(-3, -24, 3.8, 0, Math.PI * 2);
    ctx.arc(3, -24, 3.8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -12, 5, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.9;
    for (let i = 0; i < 6; i++) {
      const y = -3 + i * 5.2;
      ctx.strokeRect(-2.4, y, 4.8, 4.2);
    }
    for (const dir of [-1, 1]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(dir * 4, -15);
      ctx.quadraticCurveTo(dir * 28, -24, dir * 42, -16);
      ctx.quadraticCurveTo(dir * 30, -9, dir * 4, -12);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(dir * 4, -11);
      ctx.quadraticCurveTo(dir * 26, -8, dir * 38, 0);
      ctx.quadraticCurveTo(dir * 24, 5, dir * 4, -8);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(dir * 6, -14);
      ctx.lineTo(dir * 38, -16);
      ctx.moveTo(dir * 6, -10);
      ctx.lineTo(dir * 34, -1);
      for (let v = 1; v <= 3; v++) {
        ctx.moveTo(dir * (10 + v * 7), -18);
        ctx.lineTo(dir * (9 + v * 7), -12);
      }
      ctx.stroke();
    }
  }

  // src/render/boardRenderer.ts
  var BoardRenderer = class {
    constructor(canvas) {
      this.canvas = canvas;
      this.initDust();
      this.loadBackground();
    }
    canvas;
    bgImage = null;
    bgLoaded = false;
    dust = [];
    width = 960;
    height = 540;
    dpr = 1;
    loadBackground() {
      const img = new Image();
      img.onload = () => {
        this.bgImage = img;
        this.bgLoaded = true;
      };
      img.src = "assets/backgrounds/museum_slate.png";
    }
    initDust() {
      this.dust = [];
      for (let i = 0; i < 28; i++) {
        this.dust.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.8 + Math.random() * 1.6,
          vx: (Math.random() - 0.5) * 8e-3,
          vy: -4e-3 - Math.random() * 7e-3,
          alpha: 0.08 + Math.random() * 0.18,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    resize(cssW, cssH) {
      this.width = Math.max(300, Math.floor(cssW));
      this.height = Math.max(220, Math.floor(cssH));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    getSize() {
      return { width: this.width, height: this.height };
    }
    getBoardRect() {
      const compact = this.height < 340 || this.width < 680;
      const padX = compact ? Math.max(24, this.width * 0.04) : Math.max(40, this.width * 0.055);
      const padTop = compact ? 18 : 26;
      const padBottom = compact ? 18 : 26;
      return {
        x: padX,
        y: padTop,
        w: Math.max(220, this.width - padX * 2),
        h: Math.max(160, this.height - padTop - padBottom)
      };
    }
    toScreen(nx, ny) {
      const r = this.getBoardRect();
      return {
        x: r.x + nx * r.w,
        y: r.y + ny * r.h
      };
    }
    getTipCardSize(tipCount) {
      const r = this.getBoardRect();
      const maxSlotW = r.w / Math.max(4, tipCount) * 0.84;
      const w = Math.max(92, Math.min(148, maxSlotW));
      const h = Math.max(76, Math.min(118, r.h * 0.27));
      return { w, h };
    }
    hitTestHashSlot(level, px, py) {
      const hitRadius = Math.max(28, Math.min(44, this.width * 0.04));
      for (const h of level.hashSlots) {
        const p = this.toScreen(h.x, h.y);
        const dx = px - p.x;
        const dy = py - p.y;
        if (dx * dx + dy * dy <= hitRadius * hitRadius) {
          return h;
        }
        const pill = this.getHashPillRect(h);
        if (px >= pill.x - 6 && px <= pill.x + pill.w + 6 && py >= pill.y - 6 && py <= pill.y + pill.h + 6) {
          return h;
        }
      }
      return null;
    }
    hitTestTipSlot(level, px, py) {
      const { w, h } = this.getTipCardSize(level.tipSlots.length);
      for (const t of level.tipSlots) {
        const p = this.toScreen(t.x, t.y);
        if (px >= p.x - w / 2 - 4 && px <= p.x + w / 2 + 4 && py >= p.y - h / 2 - 4 && py <= p.y + h / 2 + 4) {
          return t;
        }
      }
      return null;
    }
    hitTestTipInspectBadge(level, px, py) {
      const { w, h } = this.getTipCardSize(level.tipSlots.length);
      for (const t of level.tipSlots) {
        const p = this.toScreen(t.x, t.y);
        const bx = p.x + w / 2 - 13;
        const by = p.y - h / 2 + 13;
        const dx = px - bx;
        const dy = py - by;
        if (dx * dx + dy * dy <= 16 * 16) {
          return t;
        }
      }
      return null;
    }
    getHashPillRect(h) {
      const p = this.toScreen(h.x, h.y);
      const compact = this.width < 760 || this.height < 360;
      const pillW = compact ? 116 : 144;
      const pillH = compact ? 24 : 28;
      const gap = compact ? 12 : 16;
      let x = h.labelSide === "right" ? p.x + gap : p.x - gap - pillW;
      x = Math.max(18, Math.min(this.width - pillW - 18, x));
      const y = p.y - pillH / 2;
      return { x, y, w: pillW, h: pillH };
    }
    updateDust(dt) {
      for (const m of this.dust) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -0.02) {
          m.y = 1.02;
          m.x = Math.random();
        }
        if (m.x < -0.02) m.x = 1.02;
        if (m.x > 1.02) m.x = -0.02;
      }
    }
    render(state) {
      const ctx = this.canvas.getContext("2d");
      if (!ctx) return;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackdrop(ctx, state.time);
      this.drawMuseumFrame(ctx, state);
      this.drawCladogramEdges(ctx, state);
      this.drawHashMarks(ctx, state);
      this.drawTipNodes(ctx, state);
      this.drawParticlesAndRings(ctx, state);
      if (state.drag && state.drag.isDragging) {
        this.drawDragGhost(ctx, state.drag);
      }
      ctx.restore();
    }
    drawBackdrop(ctx, time) {
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.48,
        20,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.75
      );
      grad.addColorStop(0, "#1B342B");
      grad.addColorStop(1, "#10211B");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgLoaded && this.bgImage) {
        const img = this.bgImage;
        const scale = Math.max(this.width / img.width, this.height / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        const dx = (this.width - dw) / 2;
        const dy = (this.height - dh) / 2;
        ctx.save();
        ctx.globalAlpha = 0.88;
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.restore();
      }
      for (const m of this.dust) {
        const twinkle = 0.55 + 0.45 * Math.sin(time * 1.4 + m.phase);
        ctx.fillStyle = `rgba(232, 202, 122, ${(m.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x * this.width, m.y * this.height, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawMuseumFrame(ctx, state) {
      const inset = 10;
      ctx.save();
      ctx.strokeStyle = "rgba(200, 162, 83, 0.28)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(inset, inset, this.width - inset * 2, this.height - inset * 2);
      ctx.strokeStyle = "rgba(200, 162, 83, 0.12)";
      ctx.lineWidth = 1;
      ctx.strokeRect(inset + 5, inset + 5, this.width - (inset + 5) * 2, this.height - (inset + 5) * 2);
      if (state.level.edges.length > 0) {
        const rootPt = this.toScreen(state.level.edges[0].from.x, state.level.edges[0].from.y);
        ctx.fillStyle = "rgba(200, 162, 83, 0.78)";
        ctx.font = '600 11px "VarelaRound", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText("COMMON ANCESTOR", rootPt.x, Math.min(this.height - 20, rootPt.y + 8));
        ctx.beginPath();
        ctx.arc(rootPt.x, rootPt.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = "#C8A253";
        ctx.fill();
      }
      ctx.restore();
    }
    drawCladogramEdges(ctx, state) {
      const activeHashId = state.activeInheritanceHashId;
      const victoryGlow = state.victoryAnim > 0;
      const tipSize = this.getTipCardSize(state.level.tipSlots.length);
      for (const edge of state.level.edges) {
        const a = this.toScreen(edge.from.x, edge.from.y);
        const b = this.toScreen(edge.to.x, edge.to.y);
        const isTipEdge = state.level.tipSlots.some(
          (t) => Math.abs(t.x - edge.to.x) < 5e-3 && Math.abs(t.y - edge.to.y) < 5e-3
        );
        const bx = b.x;
        const by = isTipEdge ? b.y + tipSize.h / 2 : b.y;
        const isInherited = activeHashId !== null && edge.inheritedFromHashIds.includes(activeHashId);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(bx, by);
        ctx.strokeStyle = "rgba(5, 14, 10, 0.55)";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(bx, by);
        if (victoryGlow) {
          ctx.strokeStyle = "#F3D78B";
          ctx.lineWidth = 4.2;
          ctx.shadowColor = "rgba(232, 202, 122, 0.75)";
          ctx.shadowBlur = 14;
        } else if (isInherited) {
          ctx.strokeStyle = "#E8CA7A";
          ctx.lineWidth = 4.2;
          ctx.shadowColor = "rgba(232, 202, 122, 0.65)";
          ctx.shadowBlur = 12;
        } else {
          ctx.strokeStyle = "rgba(244, 239, 230, 0.62)";
          ctx.lineWidth = 3.2;
        }
        ctx.lineCap = "round";
        ctx.stroke();
        if (isInherited || victoryGlow) {
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(bx, by);
          ctx.strokeStyle = victoryGlow ? "#FFF9E8" : "rgba(138, 240, 190, 0.85)";
          ctx.lineWidth = 2;
          ctx.setLineDash([7, 13]);
          ctx.lineDashOffset = -state.time * 42;
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      }
      const drawnNodes = /* @__PURE__ */ new Set();
      for (const edge of state.level.edges) {
        const key = `${edge.from.x.toFixed(3)},${edge.from.y.toFixed(3)}`;
        if (drawnNodes.has(key)) continue;
        drawnNodes.add(key);
        const pt = this.toScreen(edge.from.x, edge.from.y);
        ctx.save();
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = "#13261F";
        ctx.fill();
        ctx.strokeStyle = "#C8A253";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    }
    drawHashMarks(ctx, state) {
      const { level, placedTraits, evaluation, hoveredHashId, hintSlotId, selected, drag, time } = state;
      for (const h of level.hashSlots) {
        const p = this.toScreen(h.x, h.y);
        const effectiveTrait = getEffectiveTrait(level, h.id, placedTraits);
        const status = evaluation.hashStatus[h.id] ?? "empty";
        const isHovered = hoveredHashId === h.id;
        const isHinted = hintSlotId === h.id;
        const isAcceptingTrait = !h.fixedTrait && (selected && selected.kind === "trait" || drag && drag.isDragging && drag.kind === "trait");
        const perpAngle = h.branchAngle + Math.PI / 2;
        const halfTick = 12;
        const tx1 = p.x + Math.cos(perpAngle) * halfTick;
        const ty1 = p.y + Math.sin(perpAngle) * halfTick;
        const tx2 = p.x - Math.cos(perpAngle) * halfTick;
        const ty2 = p.y - Math.sin(perpAngle) * halfTick;
        ctx.save();
        if (isHinted || isAcceptingTrait && status !== "valid") {
          const pulse = 0.5 + 0.5 * Math.sin(time * 5.2);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 17 + pulse * 5, 0, Math.PI * 2);
          ctx.strokeStyle = isHinted ? `rgba(255, 224, 130, ${(0.45 + pulse * 0.5).toFixed(2)})` : `rgba(200, 162, 83, ${(0.25 + pulse * 0.35).toFixed(2)})`;
          ctx.lineWidth = isHinted ? 2.8 : 1.8;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(tx1, ty1);
        ctx.lineTo(tx2, ty2);
        ctx.lineCap = "round";
        ctx.lineWidth = isHovered ? 5.5 : 4.5;
        if (status === "valid") {
          ctx.strokeStyle = h.fixedTrait ? "#B7C8BC" : "#E8CA7A";
          ctx.shadowColor = "rgba(232, 202, 122, 0.65)";
          ctx.shadowBlur = 10;
        } else if (status === "invalid") {
          ctx.strokeStyle = "#E06C5A";
          ctx.shadowColor = "rgba(224, 108, 90, 0.6)";
          ctx.shadowBlur = 10;
        } else {
          ctx.strokeStyle = isHovered ? "#F4EFE6" : "#C8A253";
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, isHovered ? 6 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = status === "valid" ? "#E8CA7A" : status === "invalid" ? "#E06C5A" : "#13261F";
        ctx.fill();
        ctx.strokeStyle = "#F4EFE6";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        const pill = this.getHashPillRect(h);
        const radius = 7;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(h.labelSide === "right" ? pill.x : pill.x + pill.w, p.y);
        ctx.strokeStyle = status === "valid" ? "rgba(232, 202, 122, 0.7)" : status === "invalid" ? "rgba(224, 108, 90, 0.7)" : "rgba(200, 162, 83, 0.35)";
        ctx.lineWidth = 1.3;
        ctx.stroke();
        this.roundRect(ctx, pill.x, pill.y, pill.w, pill.h, radius);
        if (effectiveTrait) {
          if (h.fixedTrait) {
            ctx.fillStyle = "rgba(22, 46, 38, 0.92)";
            ctx.strokeStyle = "rgba(183, 200, 188, 0.65)";
          } else if (status === "valid") {
            ctx.fillStyle = "rgba(28, 62, 46, 0.95)";
            ctx.strokeStyle = "#E8CA7A";
          } else {
            ctx.fillStyle = "rgba(68, 28, 24, 0.94)";
            ctx.strokeStyle = "#E06C5A";
          }
          ctx.fill();
          ctx.lineWidth = isHovered ? 2.2 : 1.5;
          ctx.stroke();
          const traitDef = TRAITS[effectiveTrait];
          ctx.fillStyle = "#F4EFE6";
          ctx.font = '600 12px "VarelaRound", sans-serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          const prefix = status === "valid" && !h.fixedTrait ? "\u2713 " : status === "invalid" ? "! " : "";
          ctx.fillText(prefix + traitDef.shortName, pill.x + pill.w / 2, pill.y + pill.h / 2 + 0.5);
        } else {
          ctx.fillStyle = isHovered ? "rgba(200, 162, 83, 0.22)" : isAcceptingTrait ? "rgba(200, 162, 83, 0.13)" : "rgba(16, 34, 28, 0.76)";
          ctx.fill();
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = isHovered || isHinted ? "#F3D78B" : "rgba(200, 162, 83, 0.55)";
          ctx.lineWidth = isHovered || isHinted ? 2 : 1.3;
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = isHovered ? "#F4EFE6" : "rgba(232, 202, 122, 0.78)";
          ctx.font = '500 11px "VarelaRound", sans-serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(isAcceptingTrait ? "Place Trait" : "Trait Node", pill.x + pill.w / 2, pill.y + pill.h / 2 + 0.5);
        }
        ctx.restore();
      }
    }
    drawTipNodes(ctx, state) {
      const {
        level,
        placedSpecimens,
        evaluation,
        hoveredTipId,
        activeInheritanceHashId,
        hintSlotId,
        selected,
        drag,
        time,
        victoryAnim
      } = state;
      const { w, h } = this.getTipCardSize(level.tipSlots.length);
      const activeHash = activeInheritanceHashId ? level.hashSlots.find((hs) => hs.id === activeInheritanceHashId) ?? null : null;
      for (const tip of level.tipSlots) {
        const p = this.toScreen(tip.x, tip.y);
        const specimenId = getEffectiveSpecimen(level, tip.id, placedSpecimens);
        const status = evaluation.tipStatus[tip.id] ?? "empty";
        const isHovered = hoveredTipId === tip.id;
        const isHinted = hintSlotId === tip.id;
        const isInheritedTip = activeHash && activeHash.descendantTipIds.includes(tip.id) || victoryAnim > 0;
        const isAcceptingSpecimen = !tip.fixed && (selected && selected.kind === "specimen" || drag && drag.isDragging && drag.kind === "specimen");
        const x = p.x - w / 2;
        const y = p.y - h / 2;
        ctx.save();
        if (isInheritedTip) {
          ctx.shadowColor = victoryAnim > 0 ? "rgba(243, 215, 139, 0.85)" : "rgba(138, 240, 190, 0.65)";
          ctx.shadowBlur = 18;
        } else if (isHinted) {
          ctx.shadowColor = "rgba(255, 224, 130, 0.85)";
          ctx.shadowBlur = 16;
        }
        this.roundRect(ctx, x, y, w, h, 10);
        if (specimenId) {
          const bgGrad = ctx.createLinearGradient(x, y, x, y + h);
          if (status === "invalid") {
            bgGrad.addColorStop(0, "#3D201D");
            bgGrad.addColorStop(1, "#281412");
          } else if (isInheritedTip) {
            bgGrad.addColorStop(0, "#224738");
            bgGrad.addColorStop(1, "#142D23");
          } else {
            bgGrad.addColorStop(0, "#1E3C31");
            bgGrad.addColorStop(1, "#132720");
          }
          ctx.fillStyle = bgGrad;
          ctx.fill();
          ctx.lineWidth = isHovered || isInheritedTip ? 2.2 : 1.5;
          ctx.strokeStyle = status === "invalid" ? "#E06C5A" : isInheritedTip ? "#E8CA7A" : tip.fixed ? "rgba(200, 162, 83, 0.72)" : "#C8A253";
          ctx.stroke();
        } else {
          ctx.fillStyle = isHovered ? "rgba(200, 162, 83, 0.2)" : isAcceptingSpecimen ? "rgba(200, 162, 83, 0.12)" : "rgba(14, 30, 24, 0.82)";
          ctx.fill();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = isHovered || isHinted ? "#F3D78B" : isAcceptingSpecimen ? "#E8CA7A" : "rgba(200, 162, 83, 0.55)";
          ctx.lineWidth = isHovered || isHinted ? 2.2 : 1.5;
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.shadowBlur = 0;
        if (isHinted) {
          const pulse = 0.5 + 0.5 * Math.sin(time * 5.2);
          this.roundRect(ctx, x - 4, y - 4, w + 8, h + 8, 13);
          ctx.strokeStyle = `rgba(255, 224, 130, ${(0.35 + pulse * 0.6).toFixed(2)})`;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
        if (specimenId) {
          const spec = SPECIMENS[specimenId];
          const artSize = Math.min(w * 0.72, h * 0.66);
          drawFossilDiagram(ctx, specimenId, p.x, y + h * 0.41, artSize, {
            color: "#F4EFE6",
            accent: isInheritedTip ? "#F3D78B" : "#C8A253",
            glow: Boolean(isInheritedTip)
          });
          ctx.fillStyle = "rgba(11, 24, 19, 0.82)";
          this.roundRect(ctx, x + 5, y + h - 24, w - 10, 19, 5);
          ctx.fill();
          ctx.fillStyle = "#F4EFE6";
          ctx.font = '700 12px "Spectral", Georgia, serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(spec.name, p.x, y + h - 14);
          const bx = x + w - 13;
          const by = y + 13;
          ctx.beginPath();
          ctx.arc(bx, by, 8.5, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(18, 38, 31, 0.92)";
          ctx.fill();
          ctx.strokeStyle = "rgba(200, 162, 83, 0.75)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.fillStyle = "#E8CA7A";
          ctx.font = '700 10px "Spectral", Georgia, serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("i", bx, by + 0.5);
          if (tip.fixed) {
            ctx.beginPath();
            ctx.arc(x + 11, y + 11, 3.2, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(200, 162, 83, 0.65)";
            ctx.fill();
          }
        } else {
          ctx.fillStyle = "rgba(232, 202, 122, 0.72)";
          ctx.font = '600 12px "Spectral", Georgia, serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(isAcceptingSpecimen ? "Drop Specimen" : "Specimen Slot", p.x, p.y - 4);
          ctx.fillStyle = "rgba(244, 239, 230, 0.45)";
          ctx.font = '400 10px "VarelaRound", sans-serif';
          ctx.fillText("Select from tray", p.x, p.y + 13);
        }
        ctx.beginPath();
        ctx.arc(p.x, y + h, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = isInheritedTip ? "#F3D78B" : "#C8A253";
        ctx.fill();
        ctx.strokeStyle = "#13261F";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }
    }
    drawParticlesAndRings(ctx, state) {
      for (const r of state.rings) {
        const t = 1 - r.life / r.maxLife;
        const alpha = Math.max(0, 1 - t);
        ctx.save();
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius + (r.maxRadius - r.radius) * t, 0, Math.PI * 2);
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = alpha * 0.85;
        ctx.lineWidth = 2.5 * (1 - t * 0.6);
        ctx.stroke();
        ctx.restore();
      }
      for (const pt of state.particles) {
        const alpha = Math.max(0, pt.life / pt.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    drawDragGhost(ctx, drag) {
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 14;
      if (drag.kind === "trait") {
        const trait = TRAITS[drag.id];
        const w = 148;
        const h = 34;
        this.roundRect(ctx, drag.x - w / 2, drag.y - h / 2, w, h, 8);
        ctx.fillStyle = "rgba(28, 60, 48, 0.96)";
        ctx.fill();
        ctx.strokeStyle = "#F3D78B";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#F4EFE6";
        ctx.font = '600 13px "VarelaRound", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(trait.shortName, drag.x, drag.y + 0.5);
      } else {
        const spec = SPECIMENS[drag.id];
        const w = 112;
        const h = 88;
        this.roundRect(ctx, drag.x - w / 2, drag.y - h / 2, w, h, 10);
        ctx.fillStyle = "rgba(24, 52, 42, 0.96)";
        ctx.fill();
        ctx.strokeStyle = "#F3D78B";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.shadowBlur = 0;
        drawFossilDiagram(ctx, spec.id, drag.x, drag.y - 10, 62, {
          color: "#F4EFE6",
          accent: "#F3D78B",
          glow: true
        });
        ctx.fillStyle = "#F4EFE6";
        ctx.font = '700 12px "Spectral", Georgia, serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(spec.name, drag.x, drag.y + h / 2 - 14);
      }
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    levels: {},
    lastLevelIndex: 0
  };
  var CladogramGame = class {
    canvas;
    renderer;
    screen = "title";
    levelIndex = 0;
    placedTraits = {};
    placedSpecimens = {};
    mistakes = 0;
    hintsUsed = 0;
    score = 0;
    isLevelComplete = false;
    victoryAnim = 0;
    hoveredHashId = null;
    hoveredTipId = null;
    hintSlotId = null;
    selected = null;
    drag = null;
    inspectedSpecimen = null;
    feedback = null;
    particles = [];
    rings = [];
    time = 0;
    paused = false;
    lastRafTime = 0;
    saveData = structuredClone(DEFAULT_SAVE);
    unsubscribeAutoSave = null;
    // Cached DOM references
    titleOverlay;
    levelSelectEl;
    levelTitleEl;
    levelSubtitleEl;
    progressPillEl;
    starsDisplayEl;
    muteBtn;
    curatorBannerEl;
    curatorTitleEl;
    curatorMsgEl;
    traitTrayEl;
    specimenTrayEl;
    specimenSectionEl;
    inspectorModalEl;
    victoryBannerEl;
    constructor() {
      this.canvas = document.getElementById("cladogram-canvas");
      this.renderer = new BoardRenderer(this.canvas);
      this.titleOverlay = document.getElementById("title-overlay");
      this.levelSelectEl = document.getElementById("level-tabs");
      this.levelTitleEl = document.getElementById("hud-level-title");
      this.levelSubtitleEl = document.getElementById("hud-level-subtitle");
      this.progressPillEl = document.getElementById("hud-progress");
      this.starsDisplayEl = document.getElementById("hud-stars");
      this.muteBtn = document.getElementById("btn-mute");
      this.curatorBannerEl = document.getElementById("curator-banner");
      this.curatorTitleEl = document.getElementById("curator-title");
      this.curatorMsgEl = document.getElementById("curator-msg");
      this.traitTrayEl = document.getElementById("trait-tray");
      this.specimenTrayEl = document.getElementById("specimen-tray");
      this.specimenSectionEl = document.getElementById("specimen-section");
      this.inspectorModalEl = document.getElementById("inspector-modal");
      this.victoryBannerEl = document.getElementById("victory-banner");
      this.bindUI();
      this.bindCanvasEvents();
      this.bindKeyboard();
      this.registerWindowHandle();
      this.handleResize();
      window.addEventListener("resize", () => this.handleResize());
      this.loadLevel(0, false);
      this.updateMuteButton();
      void this.bootstrapAsync();
      this.lastRafTime = performance.now();
      requestAnimationFrame((now) => this.loop(now));
    }
    async bootstrapAsync() {
      await Promise.all([
        document.fonts?.ready ?? Promise.resolve(),
        initAudioAssets(),
        this.hydrateSave()
      ]);
      this.renderLevelTabs();
      this.updateStarsHUD();
      this.syncWindowState();
    }
    async hydrateSave() {
      try {
        const raw = await loadState("cladogram_save_v1", DEFAULT_SAVE);
        if (raw && typeof raw === "object") {
          this.saveData = {
            schemaVersion: 1,
            levels: raw.levels && typeof raw.levels === "object" ? { ...raw.levels } : {},
            lastLevelIndex: typeof raw.lastLevelIndex === "number" && raw.lastLevelIndex >= 0 && raw.lastLevelIndex < LEVELS.length ? raw.lastLevelIndex : 0
          };
        }
        this.unsubscribeAutoSave?.();
        this.unsubscribeAutoSave = registerAutoSave(
          () => ({ cladogram_save_v1: this.saveData }),
          { intervalMs: 12e3 }
        );
      } catch {
        this.saveData = structuredClone(DEFAULT_SAVE);
      }
    }
    getCurrentLevel() {
      return LEVELS[this.levelIndex] ?? LEVELS[0];
    }
    bindUI() {
      const startBtn = document.getElementById("btn-start");
      startBtn.addEventListener("click", () => this.startGame());
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) this.startGame();
      });
      document.getElementById("btn-hint")?.addEventListener("click", () => {
        unlockAndStartBgm();
        this.triggerHint();
      });
      document.getElementById("btn-reset")?.addEventListener("click", () => {
        unlockAndStartBgm();
        playClickSfx();
        this.loadLevel(this.levelIndex, true);
      });
      this.muteBtn.addEventListener("click", () => {
        toggleAudioMute();
        this.updateMuteButton();
      });
      document.getElementById("btn-close-inspector")?.addEventListener("click", () => {
        playClickSfx();
        this.closeInspector();
      });
      this.inspectorModalEl.addEventListener("click", (e) => {
        if (e.target === this.inspectorModalEl) {
          playClickSfx();
          this.closeInspector();
        }
      });
      document.getElementById("btn-next-level")?.addEventListener("click", () => {
        unlockAndStartBgm();
        playClickSfx();
        const next = (this.levelIndex + 1) % LEVELS.length;
        this.loadLevel(next, true);
      });
      document.getElementById("btn-replay-level")?.addEventListener("click", () => {
        unlockAndStartBgm();
        playClickSfx();
        this.loadLevel(this.levelIndex, true);
      });
    }
    startGame() {
      unlockAndStartBgm();
      playLockSfx(2);
      this.screen = "playing";
      document.body.classList.remove("on-title");
      this.titleOverlay.classList.add("hidden");
      this.handleResize();
      this.syncWindowState();
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key === "Escape") {
          this.closeInspector();
          this.selected = null;
          this.renderTrays();
        } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          const level = this.getCurrentLevel();
          const items = [
            ...level.availableTraits.map((id) => ({
              kind: "trait",
              id,
              sourceSlotId: null
            })),
            ...level.availableSpecimens.map((id) => ({
              kind: "specimen",
              id,
              sourceSlotId: null
            }))
          ];
          if (items.length > 0) {
            const curIdx = this.selected ? items.findIndex((it) => it.kind === this.selected?.kind && it.id === this.selected?.id) : -1;
            const dir = e.key === "ArrowRight" ? 1 : -1;
            const nextIdx = (curIdx + dir + items.length) % items.length;
            this.selected = items[nextIdx];
            this.renderTrays();
            this.syncWindowState();
          }
        } else if (e.key.toLowerCase() === "h") {
          this.triggerHint();
        } else if (e.key.toLowerCase() === "r") {
          this.loadLevel(this.levelIndex, true);
        } else if (e.key.toLowerCase() === "m") {
          toggleAudioMute();
          this.updateMuteButton();
        } else if (e.key >= "1" && e.key <= String(LEVELS.length)) {
          this.loadLevel(Number(e.key) - 1, true);
        }
      });
    }
    bindCanvasEvents() {
      const getCanvasCoords = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        return {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        };
      };
      this.canvas.addEventListener("pointerdown", (e) => {
        if (this.screen !== "playing") return;
        unlockAndStartBgm();
        const { x, y } = getCanvasCoords(e);
        const level = this.getCurrentLevel();
        const inspectTip = this.renderer.hitTestTipInspectBadge(level, x, y);
        if (inspectTip) {
          const specId = getEffectiveSpecimen(level, inspectTip.id, this.placedSpecimens);
          if (specId) {
            playClickSfx();
            this.openInspector(specId);
            return;
          }
        }
        const hitHash = this.renderer.hitTestHashSlot(level, x, y);
        if (hitHash) {
          if (hitHash.fixedTrait) {
            playClickSfx();
            const trait = TRAITS[hitHash.fixedTrait];
            this.setFeedback({
              tone: "info",
              title: `Museum Clue \xB7 ${trait.name}`,
              message: `${trait.description}`,
              timestamp: performance.now()
            });
            return;
          }
          if (this.selected && this.selected.kind === "trait") {
            this.placeTraitOnSlot(hitHash.id, this.selected.id, this.selected.sourceSlotId);
            this.selected = null;
            this.renderTrays();
            return;
          }
          const existing = this.placedTraits[hitHash.id];
          if (existing) {
            playPickupSfx();
            this.drag = {
              kind: "trait",
              id: existing,
              sourceSlotId: hitHash.id,
              x,
              y,
              startX: x,
              startY: y,
              isDragging: false
            };
            this.canvas.setPointerCapture(e.pointerId);
          }
          return;
        }
        const hitTip = this.renderer.hitTestTipSlot(level, x, y);
        if (hitTip) {
          if (!hitTip.fixed && this.selected && this.selected.kind === "specimen") {
            this.placeSpecimenOnSlot(
              hitTip.id,
              this.selected.id,
              this.selected.sourceSlotId
            );
            this.selected = null;
            this.renderTrays();
            return;
          }
          const existingSpec = getEffectiveSpecimen(level, hitTip.id, this.placedSpecimens);
          if (hitTip.fixed && existingSpec) {
            playClickSfx();
            this.openInspector(existingSpec);
            return;
          }
          if (!hitTip.fixed && existingSpec) {
            playPickupSfx();
            this.drag = {
              kind: "specimen",
              id: existingSpec,
              sourceSlotId: hitTip.id,
              x,
              y,
              startX: x,
              startY: y,
              isDragging: false
            };
            this.canvas.setPointerCapture(e.pointerId);
          }
          return;
        }
        if (this.selected) {
          this.selected = null;
          this.renderTrays();
        }
      });
      window.addEventListener("pointermove", (e) => {
        if (this.screen !== "playing") return;
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const level = this.getCurrentLevel();
        if (this.drag) {
          this.drag.x = x;
          this.drag.y = y;
          const dist = Math.hypot(x - this.drag.startX, y - this.drag.startY);
          if (dist > 6) {
            this.drag.isDragging = true;
          }
        }
        const insideCanvas = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
        if (insideCanvas) {
          const hh = this.renderer.hitTestHashSlot(level, x, y);
          const ht = hh ? null : this.renderer.hitTestTipSlot(level, x, y);
          this.hoveredHashId = hh?.id ?? null;
          this.hoveredTipId = ht?.id ?? null;
          this.canvas.style.cursor = this.drag?.isDragging ? "grabbing" : hh || ht ? "pointer" : "default";
        } else {
          this.hoveredHashId = null;
          this.hoveredTipId = null;
        }
      });
      window.addEventListener("pointerup", (e) => {
        if (!this.drag) return;
        const activeDrag = this.drag;
        this.drag = null;
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const level = this.getCurrentLevel();
        if (!activeDrag.isDragging) {
          if (activeDrag.sourceSlotId) {
            if (activeDrag.kind === "trait") {
              delete this.placedTraits[activeDrag.sourceSlotId];
              playClickSfx();
              this.afterBoardChange();
            } else {
              this.openInspector(activeDrag.id);
            }
          }
          return;
        }
        if (activeDrag.kind === "trait") {
          const hitHash = this.renderer.hitTestHashSlot(level, x, y);
          if (hitHash && !hitHash.fixedTrait) {
            this.placeTraitOnSlot(hitHash.id, activeDrag.id, activeDrag.sourceSlotId);
          } else if (activeDrag.sourceSlotId) {
            delete this.placedTraits[activeDrag.sourceSlotId];
            playClickSfx();
            this.afterBoardChange();
          }
        } else {
          const hitTip = this.renderer.hitTestTipSlot(level, x, y);
          if (hitTip && !hitTip.fixed) {
            this.placeSpecimenOnSlot(hitTip.id, activeDrag.id, activeDrag.sourceSlotId);
          } else if (activeDrag.sourceSlotId) {
            delete this.placedSpecimens[activeDrag.sourceSlotId];
            playClickSfx();
            this.afterBoardChange();
          }
        }
      });
    }
    loadLevel(index, showBriefing = true) {
      const safeIndex = (index % LEVELS.length + LEVELS.length) % LEVELS.length;
      this.levelIndex = safeIndex;
      const level = this.getCurrentLevel();
      this.placedTraits = {};
      this.placedSpecimens = {};
      this.mistakes = 0;
      this.hintsUsed = 0;
      this.isLevelComplete = false;
      this.victoryAnim = 0;
      this.selected = null;
      this.drag = null;
      this.hintSlotId = null;
      this.hoveredHashId = null;
      this.hoveredTipId = null;
      this.particles = [];
      this.rings = [];
      this.victoryBannerEl.classList.add("hidden");
      this.closeInspector();
      this.levelTitleEl.textContent = level.title;
      this.levelSubtitleEl.textContent = level.subtitle;
      if (showBriefing) {
        this.setFeedback({
          tone: "info",
          title: level.title,
          message: level.briefing,
          timestamp: performance.now()
        });
      } else {
        this.setFeedback({
          tone: "info",
          title: "Museum Field Brief",
          message: level.briefing,
          timestamp: performance.now()
        });
      }
      this.saveData.lastLevelIndex = safeIndex;
      this.renderLevelTabs();
      this.renderTrays();
      this.updateProgressHUD();
      this.syncWindowState();
    }
    placeTraitOnSlot(targetHashId, traitId, sourceSlotId) {
      const level = this.getCurrentLevel();
      const targetSlot = level.hashSlots.find((h) => h.id === targetHashId);
      if (!targetSlot || targetSlot.fixedTrait) return;
      for (const [k, v] of Object.entries(this.placedTraits)) {
        if (v === traitId) delete this.placedTraits[k];
      }
      const displaced = this.placedTraits[targetHashId];
      if (displaced && sourceSlotId && sourceSlotId !== targetHashId) {
        this.placedTraits[sourceSlotId] = displaced;
      }
      this.placedTraits[targetHashId] = traitId;
      this.hintSlotId = null;
      const fb = diagnoseTraitPlacement(level, targetSlot, traitId, this.placedSpecimens);
      this.setFeedback(fb);
      const screenPt = this.renderer.toScreen(targetSlot.x, targetSlot.y);
      if (fb.tone === "success") {
        const evalNow = evaluateBoard(level, this.placedTraits, this.placedSpecimens);
        playLockSfx(evalNow.validCount);
        this.spawnBurst(screenPt.x, screenPt.y, "#E8CA7A", 14);
        this.score += 100;
      } else {
        this.mistakes++;
        playMismatchSfx();
        this.spawnRing(screenPt.x, screenPt.y, "#E06C5A", 42);
      }
      this.afterBoardChange();
    }
    placeSpecimenOnSlot(targetTipId, specimenId, sourceSlotId) {
      const level = this.getCurrentLevel();
      const targetTip = level.tipSlots.find((t) => t.id === targetTipId);
      if (!targetTip || targetTip.fixed) return;
      for (const [k, v] of Object.entries(this.placedSpecimens)) {
        if (v === specimenId) delete this.placedSpecimens[k];
      }
      const displaced = this.placedSpecimens[targetTipId];
      if (displaced && sourceSlotId && sourceSlotId !== targetTipId) {
        this.placedSpecimens[sourceSlotId] = displaced;
      }
      this.placedSpecimens[targetTipId] = specimenId;
      this.hintSlotId = null;
      const fb = diagnoseSpecimenPlacement(level, targetTipId, specimenId);
      this.setFeedback(fb);
      const screenPt = this.renderer.toScreen(targetTip.x, targetTip.y);
      if (fb.tone === "success") {
        const evalNow = evaluateBoard(level, this.placedTraits, this.placedSpecimens);
        playLockSfx(evalNow.validCount);
        this.spawnBurst(screenPt.x, screenPt.y, "#8AF0BE", 16);
        this.score += 120;
      } else {
        this.mistakes++;
        playMismatchSfx();
        this.spawnRing(screenPt.x, screenPt.y, "#E06C5A", 54);
      }
      this.afterBoardChange();
    }
    afterBoardChange() {
      const level = this.getCurrentLevel();
      const evalResult = evaluateBoard(level, this.placedTraits, this.placedSpecimens);
      this.renderTrays();
      this.updateProgressHUD();
      if (evalResult.allComplete && !this.isLevelComplete) {
        this.handleLevelComplete();
      }
      this.syncWindowState();
    }
    handleLevelComplete() {
      this.isLevelComplete = true;
      this.victoryAnim = 0.01;
      const level = this.getCurrentLevel();
      const stars = computeStars(this.mistakes, this.hintsUsed);
      const bonus = stars * 250;
      this.score += bonus;
      playVictorySfx();
      for (const tip of level.tipSlots) {
        const pt = this.renderer.toScreen(tip.x, tip.y);
        this.spawnBurst(pt.x, pt.y, "#F3D78B", 18);
      }
      const prev = this.saveData.levels[level.id];
      this.saveData.levels[level.id] = {
        completed: true,
        stars: Math.max(prev?.stars ?? 0, stars),
        bestScore: Math.max(prev?.bestScore ?? 0, this.score)
      };
      void saveState("cladogram_save_v1", this.saveData);
      this.setFeedback({
        tone: "success",
        title: "Clade Verified!",
        message: `All shared derived traits and homologous lineages locked with maximum parsimony (${"\u2605".repeat(stars)}${"\u2606".repeat(3 - stars)}).`,
        timestamp: performance.now()
      });
      const starsEl = document.getElementById("victory-stars");
      const summaryEl = document.getElementById("victory-summary");
      const nextBtn = document.getElementById("btn-next-level");
      if (starsEl) starsEl.textContent = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
      if (summaryEl) {
        summaryEl.textContent = this.mistakes === 0 && this.hintsUsed === 0 ? "Flawless Parsimony! Zero mismatches." : `${this.mistakes} mismatch${this.mistakes === 1 ? "" : "es"} \xB7 ${this.hintsUsed} hint${this.hintsUsed === 1 ? "" : "s"} used`;
      }
      if (nextBtn) {
        nextBtn.textContent = this.levelIndex < LEVELS.length - 1 ? "Next Exhibit \u2192" : "Exhibit I \u2192";
      }
      this.victoryBannerEl.classList.remove("hidden");
      this.renderLevelTabs();
      this.updateStarsHUD();
      this.syncWindowState();
    }
    triggerHint() {
      if (this.isLevelComplete) return;
      const level = this.getCurrentLevel();
      const hint = getNextHint(level, this.placedTraits, this.placedSpecimens);
      if (!hint) return;
      this.hintsUsed++;
      this.hintSlotId = hint.targetSlotId;
      playHintSfx();
      this.setFeedback(hint.feedback);
      const hashSlot = level.hashSlots.find((h) => h.id === hint.targetSlotId);
      const tipSlot = level.tipSlots.find((t) => t.id === hint.targetSlotId);
      const target = hashSlot ?? tipSlot;
      if (target) {
        const pt = this.renderer.toScreen(target.x, target.y);
        this.spawnRing(pt.x, pt.y, "#FFE082", 60);
      }
      this.syncWindowState();
    }
    openInspector(specimenId) {
      const spec = SPECIMENS[specimenId];
      this.inspectedSpecimen = specimenId;
      const nameEl = document.getElementById("insp-name");
      const sciEl = document.getElementById("insp-sci");
      const cladeEl = document.getElementById("insp-clade");
      const eraEl = document.getElementById("insp-era");
      const noteEl = document.getElementById("insp-note");
      const featuresEl = document.getElementById("insp-features");
      const artCanvas = document.getElementById("insp-canvas");
      if (nameEl) nameEl.textContent = spec.name;
      if (sciEl) sciEl.textContent = spec.scientificName;
      if (cladeEl) cladeEl.textContent = spec.cladeLabel;
      if (eraEl) eraEl.textContent = spec.era;
      if (noteEl) noteEl.textContent = spec.curatorNote;
      if (featuresEl) {
        featuresEl.innerHTML = "";
        for (const f of spec.features) {
          const li = document.createElement("li");
          li.className = f.present ? "feat-yes" : "feat-no";
          li.innerHTML = `<span class="feat-mark">${f.present ? "\u2713" : "\u2715"}</span><span>${f.label}</span>`;
          featuresEl.appendChild(li);
        }
      }
      if (artCanvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        artCanvas.width = 220 * dpr;
        artCanvas.height = 140 * dpr;
        const ctx = artCanvas.getContext("2d");
        if (ctx) {
          ctx.scale(dpr, dpr);
          ctx.clearRect(0, 0, 220, 140);
          drawFossilDiagram(ctx, specimenId, 110, 70, 128, {
            color: "#F4EFE6",
            accent: "#E8CA7A",
            glow: true
          });
        }
      }
      this.inspectorModalEl.classList.remove("hidden");
      this.syncWindowState();
    }
    closeInspector() {
      this.inspectedSpecimen = null;
      this.inspectorModalEl.classList.add("hidden");
      this.syncWindowState();
    }
    setFeedback(fb) {
      this.feedback = fb;
      this.curatorBannerEl.dataset.tone = fb.tone;
      this.curatorTitleEl.textContent = fb.title;
      this.curatorMsgEl.textContent = fb.message;
    }
    renderLevelTabs() {
      this.levelSelectEl.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const progress = this.saveData.levels[lvl.id];
        btn.className = "level-tab" + (idx === this.levelIndex ? " active" : "") + (progress?.completed ? " completed" : "");
        const starMark = progress?.completed ? ` ${"\u2605".repeat(progress.stars)}` : "";
        btn.textContent = `${idx + 1}${starMark}`;
        btn.title = `${lvl.title}`;
        btn.addEventListener("click", () => {
          unlockAndStartBgm();
          playClickSfx();
          this.loadLevel(idx, true);
        });
        this.levelSelectEl.appendChild(btn);
      });
    }
    renderTrays() {
      const level = this.getCurrentLevel();
      this.traitTrayEl.innerHTML = "";
      const placedTraitSet = new Set(Object.values(this.placedTraits));
      for (const traitId of level.availableTraits) {
        const trait = TRAITS[traitId];
        const isPlaced = placedTraitSet.has(traitId);
        const isSelected = this.selected?.kind === "trait" && this.selected.id === traitId;
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "tray-chip trait-chip" + (isPlaced ? " placed" : "") + (isSelected ? " selected" : "");
        chip.textContent = trait.shortName;
        chip.title = trait.description;
        chip.addEventListener("pointerdown", (e) => {
          if (this.screen !== "playing") return;
          unlockAndStartBgm();
          playPickupSfx();
          const rect = this.canvas.getBoundingClientRect();
          this.drag = {
            kind: "trait",
            id: traitId,
            sourceSlotId: null,
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            startX: e.clientX - rect.left,
            startY: e.clientY - rect.top,
            isDragging: false
          };
        });
        chip.addEventListener("click", () => {
          if (this.screen !== "playing") return;
          unlockAndStartBgm();
          if (isSelected) {
            this.selected = null;
          } else {
            this.selected = { kind: "trait", id: traitId, sourceSlotId: null };
            this.setFeedback({
              tone: "info",
              title: `Selected Trait \xB7 ${trait.name}`,
              message: `${trait.description} Tap any pulsing hash-mark on the cladogram to place it.`,
              timestamp: performance.now()
            });
          }
          this.renderTrays();
        });
        this.traitTrayEl.appendChild(chip);
      }
      if (level.availableSpecimens.length === 0) {
        this.specimenSectionEl.classList.add("hidden");
      } else {
        this.specimenSectionEl.classList.remove("hidden");
        this.specimenTrayEl.innerHTML = "";
        const placedSpecSet = new Set(Object.values(this.placedSpecimens));
        for (const specId of level.availableSpecimens) {
          const spec = SPECIMENS[specId];
          const isPlaced = placedSpecSet.has(specId);
          const isSelected = this.selected?.kind === "specimen" && this.selected.id === specId;
          const wrap = document.createElement("div");
          wrap.className = "tray-chip specimen-chip" + (isPlaced ? " placed" : "") + (isSelected ? " selected" : "");
          const thumb = document.createElement("canvas");
          thumb.width = 56;
          thumb.height = 36;
          thumb.className = "specimen-thumb";
          const tctx = thumb.getContext("2d");
          if (tctx) {
            drawFossilDiagram(tctx, specId, 28, 18, 34, {
              color: "#F4EFE6",
              accent: "#E8CA7A"
            });
          }
          const label = document.createElement("span");
          label.className = "specimen-chip-name";
          label.textContent = spec.name;
          const infoBtn = document.createElement("button");
          infoBtn.type = "button";
          infoBtn.className = "chip-inspect-btn";
          infoBtn.textContent = "i";
          infoBtn.title = `Inspect ${spec.name}`;
          infoBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            unlockAndStartBgm();
            playClickSfx();
            this.openInspector(specId);
          });
          wrap.appendChild(thumb);
          wrap.appendChild(label);
          wrap.appendChild(infoBtn);
          wrap.addEventListener("pointerdown", (e) => {
            if (e.target.classList.contains("chip-inspect-btn")) return;
            if (this.screen !== "playing") return;
            unlockAndStartBgm();
            playPickupSfx();
            const rect = this.canvas.getBoundingClientRect();
            this.drag = {
              kind: "specimen",
              id: specId,
              sourceSlotId: null,
              x: e.clientX - rect.left,
              y: e.clientY - rect.top,
              startX: e.clientX - rect.left,
              startY: e.clientY - rect.top,
              isDragging: false
            };
          });
          wrap.addEventListener("click", (e) => {
            if (e.target.classList.contains("chip-inspect-btn")) return;
            if (this.screen !== "playing") return;
            unlockAndStartBgm();
            if (isSelected) {
              this.selected = null;
            } else {
              this.selected = { kind: "specimen", id: specId, sourceSlotId: null };
              this.setFeedback({
                tone: "info",
                title: `Selected Specimen \xB7 ${spec.name}`,
                message: `${spec.curatorNote} Tap a branch tip slot to place it.`,
                timestamp: performance.now()
              });
            }
            this.renderTrays();
          });
          this.specimenTrayEl.appendChild(wrap);
        }
      }
    }
    updateProgressHUD() {
      const level = this.getCurrentLevel();
      const evalResult = evaluateBoard(level, this.placedTraits, this.placedSpecimens);
      this.progressPillEl.textContent = `${evalResult.validCount}/${evalResult.totalInteractive} Locked`;
    }
    getTotalStars() {
      return Object.values(this.saveData.levels).reduce((acc, p) => acc + (p.stars || 0), 0);
    }
    updateStarsHUD() {
      const total = this.getTotalStars();
      this.starsDisplayEl.textContent = `\u2605 ${total}/${LEVELS.length * 3}`;
    }
    updateMuteButton() {
      const muted = isAudioMuted();
      this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      this.muteBtn.title = muted ? "Unmute Audio (M)" : "Mute Audio (M)";
      this.muteBtn.setAttribute("aria-label", muted ? "Unmute Audio" : "Mute Audio");
    }
    spawnBurst(x, y, color, count) {
      this.spawnRing(x, y, color, 48);
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const spd = 40 + Math.random() * 90;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.55 + Math.random() * 0.35,
          maxLife: 0.9,
          size: 1.8 + Math.random() * 2.4,
          color
        });
      }
    }
    spawnRing(x, y, color, maxRadius) {
      this.rings.push({
        x,
        y,
        radius: 8,
        maxRadius,
        life: 0.5,
        maxLife: 0.5,
        color
      });
    }
    handleResize() {
      const container = document.getElementById("board-stage");
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        this.renderer.resize(rect.width, rect.height);
      }
    }
    step(dt) {
      const clamped = Math.min(0.05, Math.max(0, dt));
      this.time += clamped;
      this.renderer.updateDust(clamped);
      if (this.isLevelComplete && this.victoryAnim < 1) {
        this.victoryAnim = Math.min(1, this.victoryAnim + clamped * 1.4);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * clamped;
        p.y += p.vy * clamped;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life -= clamped;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life -= clamped;
        if (r.life <= 0) this.rings.splice(i, 1);
      }
      const level = this.getCurrentLevel();
      const evaluation = evaluateBoard(level, this.placedTraits, this.placedSpecimens);
      let activeInheritanceHashId = this.hoveredHashId;
      if (!activeInheritanceHashId && this.hintSlotId) {
        if (level.hashSlots.some((h) => h.id === this.hintSlotId)) {
          activeInheritanceHashId = this.hintSlotId;
        }
      }
      this.renderer.render({
        level,
        placedTraits: this.placedTraits,
        placedSpecimens: this.placedSpecimens,
        evaluation,
        hoveredHashId: this.hoveredHashId,
        hoveredTipId: this.hoveredTipId,
        activeInheritanceHashId,
        hintSlotId: this.hintSlotId,
        selected: this.selected,
        drag: this.drag,
        time: this.time,
        victoryAnim: this.victoryAnim,
        particles: this.particles,
        rings: this.rings
      });
    }
    loop(now) {
      const dt = (now - this.lastRafTime) / 1e3;
      this.lastRafTime = now;
      if (!this.paused) {
        this.step(dt);
      }
      requestAnimationFrame((t) => this.loop(t));
    }
    buildStateSnapshot() {
      const level = this.getCurrentLevel();
      return {
        screen: this.screen,
        levelIndex: this.levelIndex,
        levelId: level.id,
        levelTitle: level.title,
        score: this.score,
        lives: Math.max(0, 3 - this.mistakes),
        mistakes: this.mistakes,
        hintsUsed: this.hintsUsed,
        placedTraits: { ...this.placedTraits },
        placedSpecimens: { ...this.placedSpecimens },
        isLevelComplete: this.isLevelComplete,
        totalStars: this.getTotalStars(),
        player: {
          selectedKind: this.selected?.kind ?? null,
          selectedId: this.selected?.id ?? null,
          inspectedSpecimen: this.inspectedSpecimen
        }
      };
    }
    syncWindowState() {
      if (window.game) {
        window.game.state = this.buildStateSnapshot();
      }
    }
    registerWindowHandle() {
      window.game = {
        state: this.buildStateSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(dt);
          }
          this.syncWindowState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
          this.lastRafTime = performance.now();
        },
        loadLevel: (index) => {
          this.loadLevel(index, true);
        }
      };
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new CladogramGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9zZngudHMiLCAiLi4vc3JjL2RhdGEvYmlvbG9neS50cyIsICIuLi9zcmMvZGF0YS9sZXZlbHMudHMiLCAiLi4vc3JjL2dhbWUvcGFyc2ltb255LnRzIiwgIi4uL3NyYy9yZW5kZXIvZm9zc2lsQXJ0LnRzIiwgIi4uL3NyYy9yZW5kZXIvYm9hcmRSZW5kZXJlci50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICBiZ21Wb2x1bWU6IDAuMzYsXG4gIHNmeFZvbHVtZTogMC43MixcbiAgbXV0ZVN0b3JhZ2VLZXk6ICdjbGFkb2dyYW1fZGV0ZWN0aXZlX211dGVkJyxcbn0pO1xuXG5sZXQgYmdtTG9hZGVkID0gZmFsc2U7XG5sZXQgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gaW5pdEF1ZGlvQXNzZXRzKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoYmdtTG9hZGVkKSByZXR1cm47XG4gIGJnbUxvYWRlZCA9IHRydWU7XG4gIGF3YWl0IGF1ZGlvLmxvYWQoe1xuICAgIG11c2V1bV9iZ206ICdhc3NldHMvYXVkaW8vbXVzZXVtX2JnbS5tcDMnLFxuICB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICBhdWRpby51bmxvY2soKTtcbiAgaWYgKCFiZ21TdGFydGVkKSB7XG4gICAgYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgYXVkaW8ucGxheUJnbSgnbXVzZXVtX2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDkwMCB9KTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNBdWRpb011dGVkKCk6IGJvb2xlYW4ge1xuICByZXR1cm4gYXVkaW8uaXNNdXRlZCgpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdG9nZ2xlQXVkaW9NdXRlKCk6IGJvb2xlYW4ge1xuICBhdWRpby51bmxvY2soKTtcbiAgcmV0dXJuIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbn1cblxuZnVuY3Rpb24gd2l0aFNmeENvbnRleHQoZm46IChjdHg6IEF1ZGlvQ29udGV4dCwgZGVzdDogR2Fpbk5vZGUsIG5vdzogbnVtYmVyKSA9PiB2b2lkKTogdm9pZCB7XG4gIGlmIChhdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGNvbnN0IGN0eCA9IGF1ZGlvLmNvbnRleHQ7XG4gIGNvbnN0IGRlc3QgPSBhdWRpby5zZnhHYWluO1xuICBpZiAoIWN0eCB8fCAhZGVzdCkgcmV0dXJuO1xuICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgIHZvaWQgY3R4LnJlc3VtZSgpO1xuICB9XG4gIGZuKGN0eCwgZGVzdCwgY3R4LmN1cnJlbnRUaW1lKTtcbn1cblxuLyoqIFNvZnQgbXVzZXVtIHNsYXRlIHRhcCBvbiBwaWNrdXAgKi9cbmV4cG9ydCBmdW5jdGlvbiBwbGF5UGlja3VwU2Z4KCk6IHZvaWQge1xuICB3aXRoU2Z4Q29udGV4dCgoY3R4LCBkZXN0LCBub3cpID0+IHtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDM0MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNTIwLCBub3cgKyAwLjA1NSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTgsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDcpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA4KTtcbiAgfSk7XG59XG5cbi8qKiBUYWN0aWxlIHN0b25lL2JyYXNzIGNsaWNrIG9uIGRyb3Agb3IgVUkgdGFwICovXG5leHBvcnQgZnVuY3Rpb24gcGxheUNsaWNrU2Z4KCk6IHZvaWQge1xuICB3aXRoU2Z4Q29udGV4dCgoY3R4LCBkZXN0LCBub3cpID0+IHtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjgwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxOTAsIG5vdyArIDAuMDUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE0LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA2KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNyk7XG4gIH0pO1xufVxuXG4vKiogUmVzb25hbnQgYnJhc3MvY3J5c3RhbCBjaGltZSBvbiBhY2N1cmF0ZSBjbGFkZSBsb2NrICovXG5leHBvcnQgZnVuY3Rpb24gcGxheUxvY2tTZngocHJvZ3Jlc3NJbmRleCA9IDApOiB2b2lkIHtcbiAgd2l0aFNmeENvbnRleHQoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgY29uc3Qgc2NhbGUgPSBbNTIzLjI1LCA1ODcuMzMsIDY1OS4yNSwgNzgzLjk5LCA4ODAuMCwgMTA0Ni41XTtcbiAgICBjb25zdCBiYXNlID0gc2NhbGVbcHJvZ3Jlc3NJbmRleCAlIHNjYWxlLmxlbmd0aF07XG4gICAgY29uc3QgZnJlcXMgPSBbYmFzZSwgYmFzZSAqIDEuNV07XG5cbiAgICBmcmVxcy5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gaWR4ID09PSAwID8gJ3NpbmUnIDogJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgbm93ICsgaWR4ICogMC4wNDUpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgaWR4ICogMC4wNDUpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKGlkeCA9PT0gMCA/IDAuMjIgOiAwLjEyLCBub3cgKyBpZHggKiAwLjA0NSArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgbm93ICsgaWR4ICogMC4wNDUgKyAwLjQ1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyArIGlkeCAqIDAuMDQ1KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIGlkeCAqIDAuMDQ1ICsgMC40OCk7XG4gICAgfSk7XG4gIH0pO1xufVxuXG4vKiogR2VudGxlIGxvdyBzbGF0ZSB0aHVkIG9uIHBhcnNpbW9ueSBtaXNtYXRjaCAqL1xuZXhwb3J0IGZ1bmN0aW9uIHBsYXlNaXNtYXRjaFNmeCgpOiB2b2lkIHtcbiAgd2l0aFNmeENvbnRleHQoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNjUsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDkyLCBub3cgKyAwLjE2KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xOSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMjEpO1xuICB9KTtcbn1cblxuLyoqIERlbGljYXRlIHNoaW1tZXJpbmcgYmVsbCBmb3IgSGludCAqL1xuZXhwb3J0IGZ1bmN0aW9uIHBsYXlIaW50U2Z4KCk6IHZvaWQge1xuICB3aXRoU2Z4Q29udGV4dCgoY3R4LCBkZXN0LCBub3cpID0+IHtcbiAgICBbNjU5LjI1LCA5ODcuNzddLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCBub3cgKyBpICogMC4wNyk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93ICsgaSAqIDAuMDcpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGkgKiAwLjA3ICsgMC4zNSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydChub3cgKyBpICogMC4wNyk7XG4gICAgICBvc2Muc3RvcChub3cgKyBpICogMC4wNyArIDAuMzgpO1xuICAgIH0pO1xuICB9KTtcbn1cblxuLyoqIFJpY2ggY2VsZWJyYXRvcnkgbXVzZXVtIGhhcnAvYnJhc3MgY2hvcmQgb24gQ2xhZGUgVmVyaWZpZWQgKi9cbmV4cG9ydCBmdW5jdGlvbiBwbGF5VmljdG9yeVNmeCgpOiB2b2lkIHtcbiAgd2l0aFNmeENvbnRleHQoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgY29uc3QgY2hvcmQgPSBbMjYxLjYzLCAzMjkuNjMsIDM5Mi4wLCA1MjMuMjUsIDY1OS4yNSwgNzgzLjk5XTtcbiAgICBjaG9yZC5mb3JFYWNoKChmLCBpKSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDc7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9IGkgJSAyID09PSAwID8gJ3NpbmUnIDogJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2LCB0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIHQgKyAxLjE1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDEuMik7XG4gICAgfSk7XG4gIH0pO1xufVxuIiwgImltcG9ydCB0eXBlIHsgU3BlY2ltZW5EZWYsIFNwZWNpbWVuSWQsIFRyYWl0RGVmLCBUcmFpdElkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVFJBSVRTOiBSZWNvcmQ8VHJhaXRJZCwgVHJhaXREZWY+ID0ge1xuICB2ZXJ0ZWJyYWU6IHtcbiAgICBpZDogJ3ZlcnRlYnJhZScsXG4gICAgbmFtZTogJ1ZlcnRlYnJhZScsXG4gICAgc2hvcnROYW1lOiAnVmVydGVicmFlJyxcbiAgICBkZXNjcmlwdGlvbjogJ1NlZ21lbnRlZCBjYXJ0aWxhZ2lub3VzIG9yIGJvbnkgYmFja2JvbmUgcHJvdGVjdGluZyB0aGUgc3BpbmFsIGNvcmQuJyxcbiAgICBhbmF0b21pY2FsQ3VlOiAnU2VnbWVudGVkIGRvcnNhbCBzcGluYWwgY29sdW1uJyxcbiAgfSxcbiAgamF3czoge1xuICAgIGlkOiAnamF3cycsXG4gICAgbmFtZTogJ0hpbmdlZCBKYXdzJyxcbiAgICBzaG9ydE5hbWU6ICdKYXdzJyxcbiAgICBkZXNjcmlwdGlvbjogJ0FydGljdWxhdGVkIHVwcGVyIGFuZCBsb3dlciBqYXdzIGV2b2x2ZWQgZnJvbSBhbnRlcmlvciBnaWxsIGFyY2hlcy4nLFxuICAgIGFuYXRvbWljYWxDdWU6ICdIaW5nZWQgbWFuZGlibGUgJiBjcmFuaXVtJyxcbiAgfSxcbiAgYm9ueV9za2VsZXRvbjoge1xuICAgIGlkOiAnYm9ueV9za2VsZXRvbicsXG4gICAgbmFtZTogJ0JvbnkgU2tlbGV0b24nLFxuICAgIHNob3J0TmFtZTogJ0JvbnkgU2tlbGV0b24nLFxuICAgIGRlc2NyaXB0aW9uOiAnQ2FsY2lmaWVkIG9zc2lmaWVkIGVuZG9za2VsZXRvbiByZXBsYWNpbmcgc29mdCBjYXJ0aWxhZ2UuJyxcbiAgICBhbmF0b21pY2FsQ3VlOiAnT3NzaWZpZWQgcmlicywgZmluIHJheXMgJiBza3VsbCcsXG4gIH0sXG4gIGZvdXJfbGltYnM6IHtcbiAgICBpZDogJ2ZvdXJfbGltYnMnLFxuICAgIG5hbWU6ICdGb3VyIExpbWJzJyxcbiAgICBzaG9ydE5hbWU6ICdGb3VyIExpbWJzJyxcbiAgICBkZXNjcmlwdGlvbjogJ0ZvdXIgd2VpZ2h0LWJlYXJpbmcgdGV0cmFwb2QgbGltYnMgd2l0aCBkaWdpdHMgZm9yIHdhbGtpbmcgb24gbGFuZC4nLFxuICAgIGFuYXRvbWljYWxDdWU6ICdUZXRyYXBvZCBmb3JlbGltYnMgJiBoaW5kbGltYnMnLFxuICB9LFxuICBsdW5nc19saW1iczoge1xuICAgIGlkOiAnbHVuZ3NfbGltYnMnLFxuICAgIG5hbWU6ICdMdW5ncyAmIExpbWJzJyxcbiAgICBzaG9ydE5hbWU6ICdMdW5ncyAmIExpbWJzJyxcbiAgICBkZXNjcmlwdGlvbjogJ0Fpci1icmVhdGhpbmcgbHVuZ3MgcGFpcmVkIHdpdGggZm91ciBqb2ludGVkIHRldHJhcG9kIGxpbWJzLicsXG4gICAgYW5hdG9taWNhbEN1ZTogJ1RldHJhcG9kIGxpbWJzICYgcmliY2FnZSBmb3IgYnJlYXRoaW5nJyxcbiAgfSxcbiAgYW1uaW90aWNfZWdnOiB7XG4gICAgaWQ6ICdhbW5pb3RpY19lZ2cnLFxuICAgIG5hbWU6ICdBbW5pb3RpYyBFZ2cnLFxuICAgIHNob3J0TmFtZTogJ0FtbmlvdGljIEVnZycsXG4gICAgZGVzY3JpcHRpb246ICdXYXRlcnByb29mIG1lbWJyYW5lcyAoYW1uaW9uLCBjaG9yaW9uKSBlbmFibGluZyByZXByb2R1Y3Rpb24gb24gZHJ5IGxhbmQuJyxcbiAgICBhbmF0b21pY2FsQ3VlOiAnUHJvdGVjdGVkIHRlcnJlc3RyaWFsIGVtYnJ5bycsXG4gIH0sXG4gIGRpYXBzaWRfc2t1bGw6IHtcbiAgICBpZDogJ2RpYXBzaWRfc2t1bGwnLFxuICAgIG5hbWU6ICdEaWFwc2lkIFNrdWxsJyxcbiAgICBzaG9ydE5hbWU6ICdEaWFwc2lkIFNrdWxsJyxcbiAgICBkZXNjcmlwdGlvbjogJ1R3byB0ZW1wb3JhbCBvcGVuaW5ncyBiZWhpbmQgZWFjaCBleWUgc29ja2V0LCBzaGFyZWQgYnkgcmVwdGlsZXMgJiBiaXJkcy4nLFxuICAgIGFuYXRvbWljYWxDdWU6ICdUd2luIHRlbXBvcmFsIHNrdWxsIGZlbmVzdHJhZScsXG4gIH0sXG4gIGZlYXRoZXJzOiB7XG4gICAgaWQ6ICdmZWF0aGVycycsXG4gICAgbmFtZTogJ0ZlYXRoZXJzJyxcbiAgICBzaG9ydE5hbWU6ICdGZWF0aGVycycsXG4gICAgZGVzY3JpcHRpb246ICdCcmFuY2hlZCBrZXJhdGlub3VzIHBsdW1hZ2UgZXZvbHZlZCBmaXJzdCBpbiB0aGVyb3BvZCBkaW5vc2F1cnMgZm9yIGluc3VsYXRpb24gJiBkaXNwbGF5LicsXG4gICAgYW5hdG9taWNhbEN1ZTogJ0ZpbGFtZW50b3VzIC8gdmFuZWQgcGx1bWFnZScsXG4gIH0sXG4gIGtlZWxlZF9zdGVybnVtOiB7XG4gICAgaWQ6ICdrZWVsZWRfc3Rlcm51bScsXG4gICAgbmFtZTogJ0tlZWxlZCBTdGVybnVtJyxcbiAgICBzaG9ydE5hbWU6ICdLZWVsZWQgU3Rlcm51bScsXG4gICAgZGVzY3JpcHRpb246ICdEZWVwIGJsYWRlLWxpa2UgYnJlYXN0Ym9uZSBhbmNob3JpbmcgbWFzc2l2ZSBmbGlnaHQgbXVzY2xlcyBmb3IgcG93ZXJlZCBmbGlnaHQuJyxcbiAgICBhbmF0b21pY2FsQ3VlOiAnRW5sYXJnZWQgZmxpZ2h0IGtlZWwgb24gY2hlc3QnLFxuICB9LFxuICBob21vbG9nb3VzX2xpbWJzOiB7XG4gICAgaWQ6ICdob21vbG9nb3VzX2xpbWJzJyxcbiAgICBuYW1lOiAnVmVydGVicmFlICYgTGltYiBCb25lcycsXG4gICAgc2hvcnROYW1lOiAnVmVydGVicmFlICYgQm9uZXMnLFxuICAgIGRlc2NyaXB0aW9uOiAnSW50ZXJuYWwgYmFja2JvbmUgYW5kIGhvbW9sb2dvdXMgcGVudGFkYWN0eWwgZm9yZWxpbWIgYm9uZXMgKGh1bWVydXMsIHJhZGl1cywgdWxuYSkuJyxcbiAgICBhbmF0b21pY2FsQ3VlOiAnSW50ZXJuYWwgc2tlbGV0b24gJiA1LWRpZ2l0IGxpbWIgcGxhbicsXG4gIH0sXG4gIGZ1cl9tYW1tYXJ5OiB7XG4gICAgaWQ6ICdmdXJfbWFtbWFyeScsXG4gICAgbmFtZTogJ0Z1ciAmIE1hbW1hcnkgR2xhbmRzJyxcbiAgICBzaG9ydE5hbWU6ICdGdXIgJiBNaWxrJyxcbiAgICBkZXNjcmlwdGlvbjogJ0luc3VsYXRpbmcgaGFpci9mdXIgYW5kIG1pbGstcHJvZHVjaW5nIGdsYW5kcyB1bmlxdWUgdG8gbWFtbWFscy4nLFxuICAgIGFuYXRvbWljYWxDdWU6ICdNYW1tYWxpYW4gc2t1bGwsIGZ1ciAmIGVsb25nYXRlZCBkaWdpdHMnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFNQRUNJTUVOUzogUmVjb3JkPFNwZWNpbWVuSWQsIFNwZWNpbWVuRGVmPiA9IHtcbiAgbGFtcHJleToge1xuICAgIGlkOiAnbGFtcHJleScsXG4gICAgbmFtZTogJ0xhbXByZXknLFxuICAgIHNjaWVudGlmaWNOYW1lOiAnUGV0cm9teXpvbiBtYXJpbnVzJyxcbiAgICBjbGFkZUxhYmVsOiAnQWduYXRoYSAoSmF3bGVzcyBGaXNoKScsXG4gICAgZXJhOiAnT3Jkb3ZpY2lhbiBcdTIwMTMgUHJlc2VudCcsXG4gICAgdHJhaXRzOiBbJ3ZlcnRlYnJhZSddLFxuICAgIGZlYXR1cmVzOiBbXG4gICAgICB7IGxhYmVsOiAnQ2FydGlsYWdpbm91cyB2ZXJ0ZWJyYWUnLCBwcmVzZW50OiB0cnVlIH0sXG4gICAgICB7IGxhYmVsOiAnSGluZ2VkIGphd3MnLCBwcmVzZW50OiBmYWxzZSB9LFxuICAgICAgeyBsYWJlbDogJ0NhbGNpZmllZCBib255IHNrZWxldG9uJywgcHJlc2VudDogZmFsc2UgfSxcbiAgICAgIHsgbGFiZWw6ICdGb3VyIGxpbWJzJywgcHJlc2VudDogZmFsc2UgfSxcbiAgICBdLFxuICAgIGN1cmF0b3JOb3RlOlxuICAgICAgJ0FuIGFuY2llbnQgamF3bGVzcyB2ZXJ0ZWJyYXRlIHdpdGggYSByb3VuZCBzdWN0aW9uIG1vdXRoIGFuZCBzaW1wbGUgY2FydGlsYWdpbm91cyB2ZXJ0ZWJyYWwgZWxlbWVudHMuJyxcbiAgfSxcbiAgc2hhcms6IHtcbiAgICBpZDogJ3NoYXJrJyxcbiAgICBuYW1lOiAnU2hhcmsnLFxuICAgIHNjaWVudGlmaWNOYW1lOiAnQ2FyY2hhcm9kb24gY2FyY2hhcmlhcycsXG4gICAgY2xhZGVMYWJlbDogJ0Nob25kcmljaHRoeWVzJyxcbiAgICBlcmE6ICdEZXZvbmlhbiBcdTIwMTMgUHJlc2VudCcsXG4gICAgdHJhaXRzOiBbJ3ZlcnRlYnJhZScsICdqYXdzJ10sXG4gICAgZmVhdHVyZXM6IFtcbiAgICAgIHsgbGFiZWw6ICdWZXJ0ZWJyYWwgY29sdW1uJywgcHJlc2VudDogdHJ1ZSB9LFxuICAgICAgeyBsYWJlbDogJ0hpbmdlZCBqYXdzJywgcHJlc2VudDogdHJ1ZSB9LFxuICAgICAgeyBsYWJlbDogJ0Jvbnkgc2tlbGV0b24gKGNhcnRpbGFnZSBvbmx5KScsIHByZXNlbnQ6IGZhbHNlIH0sXG4gICAgICB7IGxhYmVsOiAnRm91ciBsaW1icycsIHByZXNlbnQ6IGZhbHNlIH0sXG4gICAgXSxcbiAgICBjdXJhdG9yTm90ZTpcbiAgICAgICdQb3NzZXNzZXMgdHJ1ZSBoaW5nZWQgamF3cyBhbmQgdmVydGVicmFlLCBidXQgcmV0YWlucyBhIGxpZ2h0d2VpZ2h0IHNrZWxldG9uIG1hZGUgZW50aXJlbHkgb2YgY2FydGlsYWdlLicsXG4gIH0sXG4gIHBlcmNoOiB7XG4gICAgaWQ6ICdwZXJjaCcsXG4gICAgbmFtZTogJ1BlcmNoJyxcbiAgICBzY2llbnRpZmljTmFtZTogJ1BlcmNhIGZsYXZlc2NlbnMnLFxuICAgIGNsYWRlTGFiZWw6ICdBY3Rpbm9wdGVyeWdpaSAoQm9ueSBGaXNoKScsXG4gICAgZXJhOiAnRGV2b25pYW4gXHUyMDEzIFByZXNlbnQnLFxuICAgIHRyYWl0czogWyd2ZXJ0ZWJyYWUnLCAnamF3cycsICdib255X3NrZWxldG9uJ10sXG4gICAgZmVhdHVyZXM6IFtcbiAgICAgIHsgbGFiZWw6ICdWZXJ0ZWJyYWUgJiBoaW5nZWQgamF3cycsIHByZXNlbnQ6IHRydWUgfSxcbiAgICAgIHsgbGFiZWw6ICdPc3NpZmllZCBib255IHNrZWxldG9uJywgcHJlc2VudDogdHJ1ZSB9LFxuICAgICAgeyBsYWJlbDogJ0x1bmdzICYgZm91ciBsaW1icycsIHByZXNlbnQ6IGZhbHNlIH0sXG4gICAgICB7IGxhYmVsOiAnQW1uaW90aWMgZWdnJywgcHJlc2VudDogZmFsc2UgfSxcbiAgICBdLFxuICAgIGN1cmF0b3JOb3RlOlxuICAgICAgJ0EgcmF5LWZpbm5lZCBib255IGZpc2ggd2l0aCBhbiBvc3NpZmllZCBpbnRlcm5hbCBza2VsZXRvbiBhbmQgcmlicywgYnV0IHBhaXJlZCBmaW5zIGluc3RlYWQgb2Ygd2Fsa2luZyBsaW1icy4nLFxuICB9LFxuICBmcm9nOiB7XG4gICAgaWQ6ICdmcm9nJyxcbiAgICBuYW1lOiAnRnJvZycsXG4gICAgc2NpZW50aWZpY05hbWU6ICdSYW5hIHRlbXBvcmFyaWEnLFxuICAgIGNsYWRlTGFiZWw6ICdBbXBoaWJpYSAoVGV0cmFwb2QpJyxcbiAgICBlcmE6ICdUcmlhc3NpYyBcdTIwMTMgUHJlc2VudCcsXG4gICAgdHJhaXRzOiBbJ3ZlcnRlYnJhZScsICdqYXdzJywgJ2Jvbnlfc2tlbGV0b24nLCAnZm91cl9saW1icycsICdsdW5nc19saW1icycsICdob21vbG9nb3VzX2xpbWJzJ10sXG4gICAgZmVhdHVyZXM6IFtcbiAgICAgIHsgbGFiZWw6ICdCb255IHNrZWxldG9uICYgdmVydGVicmFlJywgcHJlc2VudDogdHJ1ZSB9LFxuICAgICAgeyBsYWJlbDogJ0x1bmdzICYgZm91ciB0ZXRyYXBvZCBsaW1icycsIHByZXNlbnQ6IHRydWUgfSxcbiAgICAgIHsgbGFiZWw6ICdBbW5pb3RpYyBlZ2cgKGxheXMgZWdncyBpbiB3YXRlciknLCBwcmVzZW50OiBmYWxzZSB9LFxuICAgICAgeyBsYWJlbDogJ0ZlYXRoZXJzIG9yIGZ1cicsIHByZXNlbnQ6IGZhbHNlIH0sXG4gICAgXSxcbiAgICBjdXJhdG9yTm90ZTpcbiAgICAgICdBbiBlYXJseSB0ZXRyYXBvZCB3aXRoIGFpci1icmVhdGhpbmcgbHVuZ3MgYW5kIGZvdXIgam9pbnRlZCBsaW1icywgeWV0IGl0cyBqZWxseS1jb2F0ZWQgZWdncyBzdGlsbCByZXF1aXJlIHdhdGVyLicsXG4gIH0sXG4gIGxpemFyZDoge1xuICAgIGlkOiAnbGl6YXJkJyxcbiAgICBuYW1lOiAnTGl6YXJkJyxcbiAgICBzY2llbnRpZmljTmFtZTogJ0xhY2VydGEgYWdpbGlzJyxcbiAgICBjbGFkZUxhYmVsOiAnU3F1YW1hdGEgKERpYXBzaWQgUmVwdGlsZSknLFxuICAgIGVyYTogJ0p1cmFzc2ljIFx1MjAxMyBQcmVzZW50JyxcbiAgICB0cmFpdHM6IFtcbiAgICAgICd2ZXJ0ZWJyYWUnLFxuICAgICAgJ2phd3MnLFxuICAgICAgJ2Jvbnlfc2tlbGV0b24nLFxuICAgICAgJ2ZvdXJfbGltYnMnLFxuICAgICAgJ2x1bmdzX2xpbWJzJyxcbiAgICAgICdhbW5pb3RpY19lZ2cnLFxuICAgICAgJ2RpYXBzaWRfc2t1bGwnLFxuICAgICAgJ2hvbW9sb2dvdXNfbGltYnMnLFxuICAgIF0sXG4gICAgZmVhdHVyZXM6IFtcbiAgICAgIHsgbGFiZWw6ICdWZXJ0ZWJyYWUgJiA1LWRpZ2l0IGxpbWIgYm9uZXMnLCBwcmVzZW50OiB0cnVlIH0sXG4gICAgICB7IGxhYmVsOiAnV2F0ZXJwcm9vZiBhbW5pb3RpYyBlZ2cnLCBwcmVzZW50OiB0cnVlIH0sXG4gICAgICB7IGxhYmVsOiAnRGlhcHNpZCBza3VsbCAoMiB0ZW1wb3JhbCBvcGVuaW5ncyknLCBwcmVzZW50OiB0cnVlIH0sXG4gICAgICB7IGxhYmVsOiAnRmVhdGhlcnMgb3IgZnVyJywgcHJlc2VudDogZmFsc2UgfSxcbiAgICBdLFxuICAgIGN1cmF0b3JOb3RlOlxuICAgICAgJ0EgdGVycmVzdHJpYWwgZGlhcHNpZCBhbW5pb3RlIHdpdGggc2NhbHkgc2tpbiwgY2xhd2VkIHBlbnRhZGFjdHlsIGxpbWJzLCBhbmQgc2hlbGxlZCBhbW5pb3RpYyBlZ2dzLicsXG4gIH0sXG4gIGNyb2NvZGlsZToge1xuICAgIGlkOiAnY3JvY29kaWxlJyxcbiAgICBuYW1lOiAnQ3JvY29kaWxlJyxcbiAgICBzY2llbnRpZmljTmFtZTogJ0Nyb2NvZHlsdXMgbmlsb3RpY3VzJyxcbiAgICBjbGFkZUxhYmVsOiAnQXJjaG9zYXVyaWEgKENyb2NvZGlsaWEpJyxcbiAgICBlcmE6ICdMYXRlIENyZXRhY2VvdXMgXHUyMDEzIFByZXNlbnQnLFxuICAgIHRyYWl0czogW1xuICAgICAgJ3ZlcnRlYnJhZScsXG4gICAgICAnamF3cycsXG4gICAgICAnYm9ueV9za2VsZXRvbicsXG4gICAgICAnZm91cl9saW1icycsXG4gICAgICAnbHVuZ3NfbGltYnMnLFxuICAgICAgJ2FtbmlvdGljX2VnZycsXG4gICAgICAnZGlhcHNpZF9za3VsbCcsXG4gICAgICAnaG9tb2xvZ291c19saW1icycsXG4gICAgXSxcbiAgICBmZWF0dXJlczogW1xuICAgICAgeyBsYWJlbDogJ0FtbmlvdGljIGVnZyAmIHRldHJhcG9kIGxpbWJzJywgcHJlc2VudDogdHJ1ZSB9LFxuICAgICAgeyBsYWJlbDogJ0RpYXBzaWQgYXJjaG9zYXVyIHNrdWxsJywgcHJlc2VudDogdHJ1ZSB9LFxuICAgICAgeyBsYWJlbDogJ0ZlYXRoZXJzJywgcHJlc2VudDogZmFsc2UgfSxcbiAgICAgIHsgbGFiZWw6ICdLZWVsZWQgZmxpZ2h0IHN0ZXJudW0nLCBwcmVzZW50OiBmYWxzZSB9LFxuICAgIF0sXG4gICAgY3VyYXRvck5vdGU6XG4gICAgICAnTGl2aW5nIGFyY2hvc2F1ciBzaGFyaW5nIGEgZGlhcHNpZCBza3VsbCBhbmQgY29tbW9uIGFuY2VzdHJ5IHdpdGggZGlub3NhdXJzIGFuZCBiaXJkcywgd2l0aG91dCBmZWF0aGVycy4nLFxuICB9LFxuICB0cmljZXJhdG9wczoge1xuICAgIGlkOiAndHJpY2VyYXRvcHMnLFxuICAgIG5hbWU6ICdUcmljZXJhdG9wcycsXG4gICAgc2NpZW50aWZpY05hbWU6ICdUcmljZXJhdG9wcyBob3JyaWR1cycsXG4gICAgY2xhZGVMYWJlbDogJ09ybml0aGlzY2hpYSAoRGlub3NhdXJpYSknLFxuICAgIGVyYTogJ0xhdGUgQ3JldGFjZW91cyAoNjggTWEpJyxcbiAgICB0cmFpdHM6IFtcbiAgICAgICd2ZXJ0ZWJyYWUnLFxuICAgICAgJ2phd3MnLFxuICAgICAgJ2Jvbnlfc2tlbGV0b24nLFxuICAgICAgJ2ZvdXJfbGltYnMnLFxuICAgICAgJ2x1bmdzX2xpbWJzJyxcbiAgICAgICdhbW5pb3RpY19lZ2cnLFxuICAgICAgJ2RpYXBzaWRfc2t1bGwnLFxuICAgICAgJ2hvbW9sb2dvdXNfbGltYnMnLFxuICAgIF0sXG4gICAgZmVhdHVyZXM6IFtcbiAgICAgIHsgbGFiZWw6ICdEaWFwc2lkIHNrdWxsIHdpdGggYm9ueSBmcmlsbCcsIHByZXNlbnQ6IHRydWUgfSxcbiAgICAgIHsgbGFiZWw6ICdVcHJpZ2h0IGRpbm9zYXVyIGhpcCAmIGxpbWJzJywgcHJlc2VudDogdHJ1ZSB9LFxuICAgICAgeyBsYWJlbDogJ1RydWUgdmFuZWQgZmVhdGhlcnMnLCBwcmVzZW50OiBmYWxzZSB9LFxuICAgICAgeyBsYWJlbDogJ0tlZWxlZCBmbGlnaHQgc3Rlcm51bScsIHByZXNlbnQ6IGZhbHNlIH0sXG4gICAgXSxcbiAgICBjdXJhdG9yTm90ZTpcbiAgICAgICdBbiBvcm5pdGhpc2NoaWFuIGRpbm9zYXVyIHdpdGggYSBtYXNzaXZlIGRpYXBzaWQgc2t1bGwgYW5kIHVwcmlnaHQgbGltYnMsIGJyYW5jaGluZyBiZWZvcmUgZmVhdGhlcmVkIHRoZXJvcG9kcy4nLFxuICB9LFxuICB2ZWxvY2lyYXB0b3I6IHtcbiAgICBpZDogJ3ZlbG9jaXJhcHRvcicsXG4gICAgbmFtZTogJ1ZlbG9jaXJhcHRvcicsXG4gICAgc2NpZW50aWZpY05hbWU6ICdWZWxvY2lyYXB0b3IgbW9uZ29saWVuc2lzJyxcbiAgICBjbGFkZUxhYmVsOiAnVGhlcm9wb2RhIChEaW5vc2F1cmlhKScsXG4gICAgZXJhOiAnTGF0ZSBDcmV0YWNlb3VzICg3NSBNYSknLFxuICAgIHRyYWl0czogW1xuICAgICAgJ3ZlcnRlYnJhZScsXG4gICAgICAnamF3cycsXG4gICAgICAnYm9ueV9za2VsZXRvbicsXG4gICAgICAnZm91cl9saW1icycsXG4gICAgICAnbHVuZ3NfbGltYnMnLFxuICAgICAgJ2FtbmlvdGljX2VnZycsXG4gICAgICAnZGlhcHNpZF9za3VsbCcsXG4gICAgICAnZmVhdGhlcnMnLFxuICAgICAgJ2hvbW9sb2dvdXNfbGltYnMnLFxuICAgIF0sXG4gICAgZmVhdHVyZXM6IFtcbiAgICAgIHsgbGFiZWw6ICdEaWFwc2lkIHNrdWxsICYgYmlwZWRhbCBzdGFuY2UnLCBwcmVzZW50OiB0cnVlIH0sXG4gICAgICB7IGxhYmVsOiAnRmVhdGhlcnMgKHF1aWxsIGtub2JzIG9uIHVsbmEpJywgcHJlc2VudDogdHJ1ZSB9LFxuICAgICAgeyBsYWJlbDogJ0tlZWxlZCBmbGlnaHQgc3Rlcm51bScsIHByZXNlbnQ6IGZhbHNlIH0sXG4gICAgICB7IGxhYmVsOiAnUG93ZXJlZCBmbGlnaHQnLCBwcmVzZW50OiBmYWxzZSB9LFxuICAgIF0sXG4gICAgY3VyYXRvck5vdGU6XG4gICAgICAnQSBmZWF0aGVyZWQgdGhlcm9wb2QgZGlub3NhdXIhIEZvc3NpbCB1bG5hZSBiZWFyIHF1aWxsIGtub2JzIHByb3ZpbmcgZmVhdGhlcnMgZXZvbHZlZCBiZWZvcmUgcG93ZXJlZCBmbGlnaHQuJyxcbiAgfSxcbiAgZWFnbGU6IHtcbiAgICBpZDogJ2VhZ2xlJyxcbiAgICBuYW1lOiAnRWFnbGUnLFxuICAgIHNjaWVudGlmaWNOYW1lOiAnQXF1aWxhIGNocnlzYWV0b3MnLFxuICAgIGNsYWRlTGFiZWw6ICdBdmVzIChBdmlhbiBUaGVyb3BvZCknLFxuICAgIGVyYTogJ0VvY2VuZSBcdTIwMTMgUHJlc2VudCcsXG4gICAgdHJhaXRzOiBbXG4gICAgICAndmVydGVicmFlJyxcbiAgICAgICdqYXdzJyxcbiAgICAgICdib255X3NrZWxldG9uJyxcbiAgICAgICdmb3VyX2xpbWJzJyxcbiAgICAgICdsdW5nc19saW1icycsXG4gICAgICAnYW1uaW90aWNfZWdnJyxcbiAgICAgICdkaWFwc2lkX3NrdWxsJyxcbiAgICAgICdmZWF0aGVycycsXG4gICAgICAna2VlbGVkX3N0ZXJudW0nLFxuICAgICAgJ2hvbW9sb2dvdXNfbGltYnMnLFxuICAgIF0sXG4gICAgZmVhdHVyZXM6IFtcbiAgICAgIHsgbGFiZWw6ICdWZXJ0ZWJyYWUgJiBob21vbG9nb3VzIHdpbmcgYm9uZXMnLCBwcmVzZW50OiB0cnVlIH0sXG4gICAgICB7IGxhYmVsOiAnRGlhcHNpZCBza3VsbCAmIGFtbmlvdGljIGVnZycsIHByZXNlbnQ6IHRydWUgfSxcbiAgICAgIHsgbGFiZWw6ICdGZWF0aGVycycsIHByZXNlbnQ6IHRydWUgfSxcbiAgICAgIHsgbGFiZWw6ICdEZWVwIGtlZWxlZCBzdGVybnVtIGZvciBmbGlnaHQnLCBwcmVzZW50OiB0cnVlIH0sXG4gICAgXSxcbiAgICBjdXJhdG9yTm90ZTpcbiAgICAgICdBIGxpdmluZyBhdmlhbiBkaW5vc2F1ciB3aXRoIG1vZGlmaWVkIHRldHJhcG9kIHdpbmcgYm9uZXMsIGZlYXRoZXJzLCBhbmQgYSBkZWVwIGtlZWxlZCBzdGVybnVtIGZvciBmbGlnaHQuJyxcbiAgICBpc1dpbmdlZDogdHJ1ZSxcbiAgfSxcbiAgYmF0OiB7XG4gICAgaWQ6ICdiYXQnLFxuICAgIG5hbWU6ICdCYXQnLFxuICAgIHNjaWVudGlmaWNOYW1lOiAnTXlvdGlzIGx1Y2lmdWd1cycsXG4gICAgY2xhZGVMYWJlbDogJ01hbW1hbGlhIChDaGlyb3B0ZXJhKScsXG4gICAgZXJhOiAnRW9jZW5lIFx1MjAxMyBQcmVzZW50JyxcbiAgICB0cmFpdHM6IFtcbiAgICAgICd2ZXJ0ZWJyYWUnLFxuICAgICAgJ2phd3MnLFxuICAgICAgJ2Jvbnlfc2tlbGV0b24nLFxuICAgICAgJ2ZvdXJfbGltYnMnLFxuICAgICAgJ2x1bmdzX2xpbWJzJyxcbiAgICAgICdhbW5pb3RpY19lZ2cnLFxuICAgICAgJ2hvbW9sb2dvdXNfbGltYnMnLFxuICAgICAgJ2Z1cl9tYW1tYXJ5JyxcbiAgICBdLFxuICAgIGZlYXR1cmVzOiBbXG4gICAgICB7IGxhYmVsOiAnVmVydGVicmFlICYgNS1kaWdpdCB3aW5nIGJvbmVzJywgcHJlc2VudDogdHJ1ZSB9LFxuICAgICAgeyBsYWJlbDogJ0FtbmlvdGljIGRldmVsb3BtZW50JywgcHJlc2VudDogdHJ1ZSB9LFxuICAgICAgeyBsYWJlbDogJ0Z1ciAmIG1hbW1hcnkgZ2xhbmRzJywgcHJlc2VudDogdHJ1ZSB9LFxuICAgICAgeyBsYWJlbDogJ0ZlYXRoZXJzIG9yIGNoaXRpbiBleG9za2VsZXRvbicsIHByZXNlbnQ6IGZhbHNlIH0sXG4gICAgXSxcbiAgICBjdXJhdG9yTm90ZTpcbiAgICAgICdBIGZseWluZyBtYW1tYWwhIEl0cyB3aW5nIGlzIHN1cHBvcnRlZCBieSBlbG9uZ2F0ZWQgaG9tb2xvZ291cyBmaW5nZXIgYm9uZXNcdTIwMTROT1QgZmVhdGhlcnMgb3IgaW5zZWN0IGNoaXRpbi4nLFxuICAgIGlzV2luZ2VkOiB0cnVlLFxuICB9LFxuICBkcmFnb25mbHk6IHtcbiAgICBpZDogJ2RyYWdvbmZseScsXG4gICAgbmFtZTogJ0RyYWdvbmZseScsXG4gICAgc2NpZW50aWZpY05hbWU6ICdBbmF4IGp1bml1cycsXG4gICAgY2xhZGVMYWJlbDogJ0FydGhyb3BvZGEgKEluc2VjdGEpJyxcbiAgICBlcmE6ICdDYXJib25pZmVyb3VzIFx1MjAxMyBQcmVzZW50JyxcbiAgICB0cmFpdHM6IFtdLFxuICAgIGZlYXR1cmVzOiBbXG4gICAgICB7IGxhYmVsOiAnQ2hpdGlub3VzIGV4b3NrZWxldG9uICYgdmVpbmVkIHdpbmdzJywgcHJlc2VudDogdHJ1ZSB9LFxuICAgICAgeyBsYWJlbDogJ0ludGVybmFsIHZlcnRlYnJhZSAvIGJhY2tib25lJywgcHJlc2VudDogZmFsc2UgfSxcbiAgICAgIHsgbGFiZWw6ICdIb21vbG9nb3VzIHRldHJhcG9kIGxpbWIgYm9uZXMnLCBwcmVzZW50OiBmYWxzZSB9LFxuICAgICAgeyBsYWJlbDogJ0Z1ciBvciBmZWF0aGVycycsIHByZXNlbnQ6IGZhbHNlIH0sXG4gICAgXSxcbiAgICBjdXJhdG9yTm90ZTpcbiAgICAgICdBbiBpbnZlcnRlYnJhdGUgYXJ0aHJvcG9kISBJdHMgY2hpdGlub3VzIHdpbmdzIGV2b2x2ZWQgY29tcGxldGVseSBpbmRlcGVuZGVudGx5IGZyb20gdmVydGVicmF0ZSBib25lIHdpbmdzIChhbmFsb2d5KS4nLFxuICAgIGlzV2luZ2VkOiB0cnVlLFxuICAgIGlzSW52ZXJ0ZWJyYXRlOiB0cnVlLFxuICB9LFxufTtcbiIsICJpbXBvcnQgdHlwZSB7IExldmVsRGVmIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5mdW5jdGlvbiBhbmdsZUJldHdlZW4oYXg6IG51bWJlciwgYXk6IG51bWJlciwgYng6IG51bWJlciwgYnk6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLmF0YW4yKGJ5IC0gYXksIGJ4IC0gYXgpO1xufVxuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbERlZltdID0gW1xuICAvLyBMRVZFTCAxOiBWZXJ0ZWJyYXRlIE9yaWdpbnNcbiAge1xuICAgIGlkOiAndmVydGVicmF0ZS1vcmlnaW5zJyxcbiAgICBpbmRleDogMCxcbiAgICB0aXRsZTogJ1ZlcnRlYnJhdGUgT3JpZ2lucycsXG4gICAgc3VidGl0bGU6ICdFeGhpYml0IEkgXHUwMEI3IFNoYXJlZCBEZXJpdmVkIFRyYWl0cycsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnUGxhY2UgZWFjaCBkZXJpdmVkIHRyYWl0IG9udG8gaXRzIGV4YWN0IGJyYW5jaGluZyBoYXNoLW1hcmsuIEV2ZXJ5IHNwZWNpZXMgYWJvdmUgYSBoYXNoLW1hcmsgbXVzdCBpbmhlcml0IHRoYXQgdHJhaXQuJyxcbiAgICBtb2RlOiAndHJhaXRzJyxcbiAgICBlZGdlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2Utcm9vdCcsXG4gICAgICAgIGZyb206IHsgeDogMC4xOCwgeTogMC45MSB9LFxuICAgICAgICB0bzogeyB4OiAwLjMxLCB5OiAwLjc3IH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2gwJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDAnLCAndDEnLCAndDInLCAndDMnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS10MCcsXG4gICAgICAgIGZyb206IHsgeDogMC4zMSwgeTogMC43NyB9LFxuICAgICAgICB0bzogeyB4OiAwLjE2LCB5OiAwLjE0IH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2gwJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDAnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS1zMScsXG4gICAgICAgIGZyb206IHsgeDogMC4zMSwgeTogMC43NyB9LFxuICAgICAgICB0bzogeyB4OiAwLjQ3LCB5OiAwLjYxIH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2gwJywgJ2gxJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDEnLCAndDInLCAndDMnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS10MScsXG4gICAgICAgIGZyb206IHsgeDogMC40NywgeTogMC42MSB9LFxuICAgICAgICB0bzogeyB4OiAwLjM5LCB5OiAwLjE0IH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2gwJywgJ2gxJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDEnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS1zMicsXG4gICAgICAgIGZyb206IHsgeDogMC40NywgeTogMC42MSB9LFxuICAgICAgICB0bzogeyB4OiAwLjYzLCB5OiAwLjQ2IH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2gwJywgJ2gxJywgJ2gyJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDInLCAndDMnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS10MicsXG4gICAgICAgIGZyb206IHsgeDogMC42MywgeTogMC40NiB9LFxuICAgICAgICB0bzogeyB4OiAwLjYyLCB5OiAwLjE0IH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2gwJywgJ2gxJywgJ2gyJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDInXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS10MycsXG4gICAgICAgIGZyb206IHsgeDogMC42MywgeTogMC40NiB9LFxuICAgICAgICB0bzogeyB4OiAwLjg0LCB5OiAwLjE0IH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2gwJywgJ2gxJywgJ2gyJywgJ2gzJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDMnXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBoYXNoU2xvdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdoMCcsXG4gICAgICAgIHg6IDAuMjQ1LFxuICAgICAgICB5OiAwLjg0LFxuICAgICAgICBicmFuY2hBbmdsZTogYW5nbGVCZXR3ZWVuKDAuMTgsIDAuOTEsIDAuMzEsIDAuNzcpLFxuICAgICAgICBleHBlY3RlZFRyYWl0OiAndmVydGVicmFlJyxcbiAgICAgICAgZGVzY2VuZGFudFRpcElkczogWyd0MCcsICd0MScsICd0MicsICd0MyddLFxuICAgICAgICBsYWJlbFNpZGU6ICdyaWdodCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2gxJyxcbiAgICAgICAgeDogMC4zOSxcbiAgICAgICAgeTogMC42OSxcbiAgICAgICAgYnJhbmNoQW5nbGU6IGFuZ2xlQmV0d2VlbigwLjMxLCAwLjc3LCAwLjQ3LCAwLjYxKSxcbiAgICAgICAgZXhwZWN0ZWRUcmFpdDogJ2phd3MnLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QxJywgJ3QyJywgJ3QzJ10sXG4gICAgICAgIGxhYmVsU2lkZTogJ3JpZ2h0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaDInLFxuICAgICAgICB4OiAwLjU1LFxuICAgICAgICB5OiAwLjUzNSxcbiAgICAgICAgYnJhbmNoQW5nbGU6IGFuZ2xlQmV0d2VlbigwLjQ3LCAwLjYxLCAwLjYzLCAwLjQ2KSxcbiAgICAgICAgZXhwZWN0ZWRUcmFpdDogJ2Jvbnlfc2tlbGV0b24nLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QyJywgJ3QzJ10sXG4gICAgICAgIGxhYmVsU2lkZTogJ3JpZ2h0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaDMnLFxuICAgICAgICB4OiAwLjcxLFxuICAgICAgICB5OiAwLjM3LFxuICAgICAgICBicmFuY2hBbmdsZTogYW5nbGVCZXR3ZWVuKDAuNjMsIDAuNDYsIDAuODQsIDAuMjcpLFxuICAgICAgICBleHBlY3RlZFRyYWl0OiAnZm91cl9saW1icycsXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDMnXSxcbiAgICAgICAgbGFiZWxTaWRlOiAncmlnaHQnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHRpcFNsb3RzOiBbXG4gICAgICB7IGlkOiAndDAnLCB4OiAwLjE2LCB5OiAwLjE0LCBleHBlY3RlZFNwZWNpbWVuOiAnbGFtcHJleScsIGZpeGVkOiB0cnVlIH0sXG4gICAgICB7IGlkOiAndDEnLCB4OiAwLjM5LCB5OiAwLjE0LCBleHBlY3RlZFNwZWNpbWVuOiAnc2hhcmsnLCBmaXhlZDogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ3QyJywgeDogMC42MiwgeTogMC4xNCwgZXhwZWN0ZWRTcGVjaW1lbjogJ3BlcmNoJywgZml4ZWQ6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICd0MycsIHg6IDAuODQsIHk6IDAuMTQsIGV4cGVjdGVkU3BlY2ltZW46ICdmcm9nJywgZml4ZWQ6IHRydWUgfSxcbiAgICBdLFxuICAgIGF2YWlsYWJsZVRyYWl0czogWydib255X3NrZWxldG9uJywgJ2ZvdXJfbGltYnMnLCAndmVydGVicmFlJywgJ2phd3MnXSxcbiAgICBhdmFpbGFibGVTcGVjaW1lbnM6IFtdLFxuICB9LFxuXG4gIC8vIExFVkVMIDI6IE9udG8gTGFuZCAmIEFtbmlvdGVzXG4gIHtcbiAgICBpZDogJ29udG8tbGFuZC1hbW5pb3RlcycsXG4gICAgaW5kZXg6IDEsXG4gICAgdGl0bGU6ICdPbnRvIExhbmQgJiBBbW5pb3RlcycsXG4gICAgc3VidGl0bGU6ICdFeGhpYml0IElJIFx1MDBCNyBUZXJyZXN0cmlhbCBBZGFwdGF0aW9ucycsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnVHJhY2UgdGhlIGV2b2x1dGlvbmFyeSBsZWFwIGZyb20gd2F0ZXIgdG8gZHJ5IGxhbmQgYnkgcGxhY2luZyBMdW5ncyAmIExpbWJzLCBBbW5pb3RpYyBFZ2csIGFuZCBGZWF0aGVycy4nLFxuICAgIG1vZGU6ICd0cmFpdHMnLFxuICAgIGVkZ2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS1yb290JyxcbiAgICAgICAgZnJvbTogeyB4OiAwLjE4LCB5OiAwLjkxIH0sXG4gICAgICAgIHRvOiB7IHg6IDAuMjksIHk6IDAuNzcgfSxcbiAgICAgICAgaW5oZXJpdGVkRnJvbUhhc2hJZHM6IFtdLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QwJywgJ3QxJywgJ3QyJywgJ3QzJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UtdDAnLFxuICAgICAgICBmcm9tOiB7IHg6IDAuMjksIHk6IDAuNzcgfSxcbiAgICAgICAgdG86IHsgeDogMC4xNiwgeTogMC4xNCB9LFxuICAgICAgICBpbmhlcml0ZWRGcm9tSGFzaElkczogW10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDAnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS1zMScsXG4gICAgICAgIGZyb206IHsgeDogMC4yOSwgeTogMC43NyB9LFxuICAgICAgICB0bzogeyB4OiAwLjQ2LCB5OiAwLjYxIH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2gwJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDEnLCAndDInLCAndDMnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS10MScsXG4gICAgICAgIGZyb206IHsgeDogMC40NiwgeTogMC42MSB9LFxuICAgICAgICB0bzogeyB4OiAwLjM5LCB5OiAwLjE0IH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2gwJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDEnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS1zMicsXG4gICAgICAgIGZyb206IHsgeDogMC40NiwgeTogMC42MSB9LFxuICAgICAgICB0bzogeyB4OiAwLjYzLCB5OiAwLjQ2IH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2gwJywgJ2gxJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDInLCAndDMnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS10MicsXG4gICAgICAgIGZyb206IHsgeDogMC42MywgeTogMC40NiB9LFxuICAgICAgICB0bzogeyB4OiAwLjYyLCB5OiAwLjE0IH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2gwJywgJ2gxJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDInXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS10MycsXG4gICAgICAgIGZyb206IHsgeDogMC42MywgeTogMC40NiB9LFxuICAgICAgICB0bzogeyB4OiAwLjg0LCB5OiAwLjE0IH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2gwJywgJ2gxJywgJ2gyJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDMnXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBoYXNoU2xvdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdoMCcsXG4gICAgICAgIHg6IDAuMzc1LFxuICAgICAgICB5OiAwLjY5LFxuICAgICAgICBicmFuY2hBbmdsZTogYW5nbGVCZXR3ZWVuKDAuMjksIDAuNzcsIDAuNDYsIDAuNjEpLFxuICAgICAgICBleHBlY3RlZFRyYWl0OiAnbHVuZ3NfbGltYnMnLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QxJywgJ3QyJywgJ3QzJ10sXG4gICAgICAgIGxhYmVsU2lkZTogJ3JpZ2h0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaDEnLFxuICAgICAgICB4OiAwLjU0NSxcbiAgICAgICAgeTogMC41MzUsXG4gICAgICAgIGJyYW5jaEFuZ2xlOiBhbmdsZUJldHdlZW4oMC40NiwgMC42MSwgMC42MywgMC40NiksXG4gICAgICAgIGV4cGVjdGVkVHJhaXQ6ICdhbW5pb3RpY19lZ2cnLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QyJywgJ3QzJ10sXG4gICAgICAgIGxhYmVsU2lkZTogJ3JpZ2h0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaDInLFxuICAgICAgICB4OiAwLjcxLFxuICAgICAgICB5OiAwLjM3LFxuICAgICAgICBicmFuY2hBbmdsZTogYW5nbGVCZXR3ZWVuKDAuNjMsIDAuNDYsIDAuODQsIDAuMjcpLFxuICAgICAgICBleHBlY3RlZFRyYWl0OiAnZmVhdGhlcnMnLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QzJ10sXG4gICAgICAgIGxhYmVsU2lkZTogJ3JpZ2h0JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB0aXBTbG90czogW1xuICAgICAgeyBpZDogJ3QwJywgeDogMC4xNiwgeTogMC4xNCwgZXhwZWN0ZWRTcGVjaW1lbjogJ3BlcmNoJywgZml4ZWQ6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICd0MScsIHg6IDAuMzksIHk6IDAuMTQsIGV4cGVjdGVkU3BlY2ltZW46ICdmcm9nJywgZml4ZWQ6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICd0MicsIHg6IDAuNjIsIHk6IDAuMTQsIGV4cGVjdGVkU3BlY2ltZW46ICdsaXphcmQnLCBmaXhlZDogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ3QzJywgeDogMC44NCwgeTogMC4xNCwgZXhwZWN0ZWRTcGVjaW1lbjogJ2VhZ2xlJywgZml4ZWQ6IHRydWUgfSxcbiAgICBdLFxuICAgIGF2YWlsYWJsZVRyYWl0czogWydmZWF0aGVycycsICdsdW5nc19saW1icycsICdhbW5pb3RpY19lZ2cnXSxcbiAgICBhdmFpbGFibGVTcGVjaW1lbnM6IFtdLFxuICB9LFxuXG4gIC8vIExFVkVMIDM6IERpbm9zYXVycyAmIEJpcmRzXG4gIHtcbiAgICBpZDogJ2Rpbm9zYXVycy1hbmQtYmlyZHMnLFxuICAgIGluZGV4OiAyLFxuICAgIHRpdGxlOiAnRGlub3NhdXJzICYgQmlyZHMnLFxuICAgIHN1YnRpdGxlOiAnRXhoaWJpdCBJSUkgXHUwMEI3IFRoZXJvcG9kIEFuY2VzdHJ5JyxcbiAgICBicmllZmluZzpcbiAgICAgICdBcnJhbmdlIHRoZSBmb3NzaWwgc3BlY2ltZW5zIG9uIHRoZSBicmFuY2ggdGlwcyBhbmQgcGxhY2UgRGlhcHNpZCBTa3VsbCwgRmVhdGhlcnMsIGFuZCBLZWVsZWQgU3Rlcm51bS4nLFxuICAgIG1vZGU6ICdtaXhlZCcsXG4gICAgZWRnZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlLXJvb3QnLFxuICAgICAgICBmcm9tOiB7IHg6IDAuMTgsIHk6IDAuOTEgfSxcbiAgICAgICAgdG86IHsgeDogMC4zMSwgeTogMC43NyB9LFxuICAgICAgICBpbmhlcml0ZWRGcm9tSGFzaElkczogWydoMCddLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QwJywgJ3QxJywgJ3QyJywgJ3QzJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UtdDAnLFxuICAgICAgICBmcm9tOiB7IHg6IDAuMzEsIHk6IDAuNzcgfSxcbiAgICAgICAgdG86IHsgeDogMC4xNiwgeTogMC4xNCB9LFxuICAgICAgICBpbmhlcml0ZWRGcm9tSGFzaElkczogWydoMCddLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QwJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UtczEnLFxuICAgICAgICBmcm9tOiB7IHg6IDAuMzEsIHk6IDAuNzcgfSxcbiAgICAgICAgdG86IHsgeDogMC40NywgeTogMC42MSB9LFxuICAgICAgICBpbmhlcml0ZWRGcm9tSGFzaElkczogWydoMCddLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QxJywgJ3QyJywgJ3QzJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UtdDEnLFxuICAgICAgICBmcm9tOiB7IHg6IDAuNDcsIHk6IDAuNjEgfSxcbiAgICAgICAgdG86IHsgeDogMC4zOSwgeTogMC4xNCB9LFxuICAgICAgICBpbmhlcml0ZWRGcm9tSGFzaElkczogWydoMCddLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QxJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UtczInLFxuICAgICAgICBmcm9tOiB7IHg6IDAuNDcsIHk6IDAuNjEgfSxcbiAgICAgICAgdG86IHsgeDogMC42MywgeTogMC40NiB9LFxuICAgICAgICBpbmhlcml0ZWRGcm9tSGFzaElkczogWydoMCcsICdoMSddLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QyJywgJ3QzJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UtdDInLFxuICAgICAgICBmcm9tOiB7IHg6IDAuNjMsIHk6IDAuNDYgfSxcbiAgICAgICAgdG86IHsgeDogMC42MiwgeTogMC4xNCB9LFxuICAgICAgICBpbmhlcml0ZWRGcm9tSGFzaElkczogWydoMCcsICdoMSddLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QyJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UtdDMnLFxuICAgICAgICBmcm9tOiB7IHg6IDAuNjMsIHk6IDAuNDYgfSxcbiAgICAgICAgdG86IHsgeDogMC44NCwgeTogMC4xNCB9LFxuICAgICAgICBpbmhlcml0ZWRGcm9tSGFzaElkczogWydoMCcsICdoMScsICdoMiddLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QzJ10sXG4gICAgICB9LFxuICAgIF0sXG4gICAgaGFzaFNsb3RzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnaDAnLFxuICAgICAgICB4OiAwLjI0NSxcbiAgICAgICAgeTogMC44NCxcbiAgICAgICAgYnJhbmNoQW5nbGU6IGFuZ2xlQmV0d2VlbigwLjE4LCAwLjkxLCAwLjMxLCAwLjc3KSxcbiAgICAgICAgZXhwZWN0ZWRUcmFpdDogJ2RpYXBzaWRfc2t1bGwnLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QwJywgJ3QxJywgJ3QyJywgJ3QzJ10sXG4gICAgICAgIGxhYmVsU2lkZTogJ3JpZ2h0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaDEnLFxuICAgICAgICB4OiAwLjU1LFxuICAgICAgICB5OiAwLjUzNSxcbiAgICAgICAgYnJhbmNoQW5nbGU6IGFuZ2xlQmV0d2VlbigwLjQ3LCAwLjYxLCAwLjYzLCAwLjQ2KSxcbiAgICAgICAgZXhwZWN0ZWRUcmFpdDogJ2ZlYXRoZXJzJyxcbiAgICAgICAgZGVzY2VuZGFudFRpcElkczogWyd0MicsICd0MyddLFxuICAgICAgICBsYWJlbFNpZGU6ICdyaWdodCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2gyJyxcbiAgICAgICAgeDogMC43MSxcbiAgICAgICAgeTogMC4zNyxcbiAgICAgICAgYnJhbmNoQW5nbGU6IGFuZ2xlQmV0d2VlbigwLjYzLCAwLjQ2LCAwLjg0LCAwLjI3KSxcbiAgICAgICAgZXhwZWN0ZWRUcmFpdDogJ2tlZWxlZF9zdGVybnVtJyxcbiAgICAgICAgZGVzY2VuZGFudFRpcElkczogWyd0MyddLFxuICAgICAgICBsYWJlbFNpZGU6ICdyaWdodCcsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdGlwU2xvdHM6IFtcbiAgICAgIHsgaWQ6ICd0MCcsIHg6IDAuMTYsIHk6IDAuMTQsIGV4cGVjdGVkU3BlY2ltZW46ICdjcm9jb2RpbGUnLCBmaXhlZDogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ3QxJywgeDogMC4zOSwgeTogMC4xNCwgZXhwZWN0ZWRTcGVjaW1lbjogJ3RyaWNlcmF0b3BzJywgZml4ZWQ6IGZhbHNlIH0sXG4gICAgICB7IGlkOiAndDInLCB4OiAwLjYyLCB5OiAwLjE0LCBleHBlY3RlZFNwZWNpbWVuOiAndmVsb2NpcmFwdG9yJywgZml4ZWQ6IGZhbHNlIH0sXG4gICAgICB7IGlkOiAndDMnLCB4OiAwLjg0LCB5OiAwLjE0LCBleHBlY3RlZFNwZWNpbWVuOiAnZWFnbGUnLCBmaXhlZDogZmFsc2UgfSxcbiAgICBdLFxuICAgIGF2YWlsYWJsZVRyYWl0czogWydrZWVsZWRfc3Rlcm51bScsICdkaWFwc2lkX3NrdWxsJywgJ2ZlYXRoZXJzJ10sXG4gICAgYXZhaWxhYmxlU3BlY2ltZW5zOiBbJ2VhZ2xlJywgJ3RyaWNlcmF0b3BzJywgJ3ZlbG9jaXJhcHRvciddLFxuICB9LFxuXG4gIC8vIExFVkVMIDQ6IFRoZSBXaW5nIFRyYXA6IEhvbW9sb2d5IHZzLiBBbmFsb2d5XG4gIHtcbiAgICBpZDogJ3dpbmctdHJhcC1ob21vbG9neScsXG4gICAgaW5kZXg6IDMsXG4gICAgdGl0bGU6ICdUaGUgV2luZyBUcmFwJyxcbiAgICBzdWJ0aXRsZTogJ0V4aGliaXQgSVYgXHUwMEI3IEhvbW9sb2d5IHZzLiBBbmFsb2d5JyxcbiAgICBicmllZmluZzpcbiAgICAgICdCZXdhcmUgbG9va2FsaWtlIHdpbmdzISBHcm91cCBzcGVjaW1lbnMgYnkgaG9tb2xvZ291cyBib25lIGFuYXRvbXkgcmF0aGVyIHRoYW4gYW5hbG9nb3VzIGluc2VjdCB2cy4gdmVydGVicmF0ZSB3aW5ncy4nLFxuICAgIG1vZGU6ICdtaXhlZCcsXG4gICAgZWRnZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlLXJvb3QnLFxuICAgICAgICBmcm9tOiB7IHg6IDAuMTksIHk6IDAuOTEgfSxcbiAgICAgICAgdG86IHsgeDogMC4yOSwgeTogMC43OCB9LFxuICAgICAgICBpbmhlcml0ZWRGcm9tSGFzaElkczogW10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDAnLCAndDEnLCAndDInLCAndDMnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS10MCcsXG4gICAgICAgIGZyb206IHsgeDogMC4yOSwgeTogMC43OCB9LFxuICAgICAgICB0bzogeyB4OiAwLjE1LCB5OiAwLjE0IH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbXSxcbiAgICAgICAgZGVzY2VuZGFudFRpcElkczogWyd0MCddLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlLXZlcnQnLFxuICAgICAgICBmcm9tOiB7IHg6IDAuMjksIHk6IDAuNzggfSxcbiAgICAgICAgdG86IHsgeDogMC41MCwgeTogMC41OSB9LFxuICAgICAgICBpbmhlcml0ZWRGcm9tSGFzaElkczogWydoMCddLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QxJywgJ3QyJywgJ3QzJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UtbWFtbWFsJyxcbiAgICAgICAgZnJvbTogeyB4OiAwLjUwLCB5OiAwLjU5IH0sXG4gICAgICAgIHRvOiB7IHg6IDAuMzgsIHk6IDAuMTQgfSxcbiAgICAgICAgaW5oZXJpdGVkRnJvbUhhc2hJZHM6IFsnaDAnLCAnaDEnXSxcbiAgICAgICAgZGVzY2VuZGFudFRpcElkczogWyd0MSddLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlLWRpYXBzaWQnLFxuICAgICAgICBmcm9tOiB7IHg6IDAuNTAsIHk6IDAuNTkgfSxcbiAgICAgICAgdG86IHsgeDogMC43MCwgeTogMC40NSB9LFxuICAgICAgICBpbmhlcml0ZWRGcm9tSGFzaElkczogWydoMCcsICdoX2NsdWUnXSxcbiAgICAgICAgZGVzY2VuZGFudFRpcElkczogWyd0MicsICd0MyddLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlLWxpemFyZCcsXG4gICAgICAgIGZyb206IHsgeDogMC43MCwgeTogMC40NSB9LFxuICAgICAgICB0bzogeyB4OiAwLjYyLCB5OiAwLjE0IH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2gwJywgJ2hfY2x1ZSddLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QyJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UtZWFnbGUnLFxuICAgICAgICBmcm9tOiB7IHg6IDAuNzAsIHk6IDAuNDUgfSxcbiAgICAgICAgdG86IHsgeDogMC44NSwgeTogMC4xNCB9LFxuICAgICAgICBpbmhlcml0ZWRGcm9tSGFzaElkczogWydoMCcsICdoX2NsdWUnLCAnaDInXSxcbiAgICAgICAgZGVzY2VuZGFudFRpcElkczogWyd0MyddLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGhhc2hTbG90czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2gwJyxcbiAgICAgICAgeDogMC4zOTUsXG4gICAgICAgIHk6IDAuNjg1LFxuICAgICAgICBicmFuY2hBbmdsZTogYW5nbGVCZXR3ZWVuKDAuMjksIDAuNzgsIDAuNTAsIDAuNTkpLFxuICAgICAgICBleHBlY3RlZFRyYWl0OiAnaG9tb2xvZ291c19saW1icycsXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDEnLCAndDInLCAndDMnXSxcbiAgICAgICAgbGFiZWxTaWRlOiAncmlnaHQnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdoMScsXG4gICAgICAgIHg6IDAuNDUsXG4gICAgICAgIHk6IDAuNDEsXG4gICAgICAgIGJyYW5jaEFuZ2xlOiBhbmdsZUJldHdlZW4oMC41MCwgMC41OSwgMC4zOCwgMC4yNyksXG4gICAgICAgIGV4cGVjdGVkVHJhaXQ6ICdmdXJfbWFtbWFyeScsXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDEnXSxcbiAgICAgICAgbGFiZWxTaWRlOiAnbGVmdCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2hfY2x1ZScsXG4gICAgICAgIHg6IDAuNjAsXG4gICAgICAgIHk6IDAuNTIsXG4gICAgICAgIGJyYW5jaEFuZ2xlOiBhbmdsZUJldHdlZW4oMC41MCwgMC41OSwgMC43MCwgMC40NSksXG4gICAgICAgIGV4cGVjdGVkVHJhaXQ6ICdkaWFwc2lkX3NrdWxsJyxcbiAgICAgICAgZml4ZWRUcmFpdDogJ2RpYXBzaWRfc2t1bGwnLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QyJywgJ3QzJ10sXG4gICAgICAgIGxhYmVsU2lkZTogJ3JpZ2h0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaDInLFxuICAgICAgICB4OiAwLjc3LFxuICAgICAgICB5OiAwLjM2NSxcbiAgICAgICAgYnJhbmNoQW5nbGU6IGFuZ2xlQmV0d2VlbigwLjcwLCAwLjQ1LCAwLjg1LCAwLjI3KSxcbiAgICAgICAgZXhwZWN0ZWRUcmFpdDogJ2ZlYXRoZXJzJyxcbiAgICAgICAgZGVzY2VuZGFudFRpcElkczogWyd0MyddLFxuICAgICAgICBsYWJlbFNpZGU6ICdyaWdodCcsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdGlwU2xvdHM6IFtcbiAgICAgIHsgaWQ6ICd0MCcsIHg6IDAuMTUsIHk6IDAuMTQsIGV4cGVjdGVkU3BlY2ltZW46ICdkcmFnb25mbHknLCBmaXhlZDogZmFsc2UgfSxcbiAgICAgIHsgaWQ6ICd0MScsIHg6IDAuMzgsIHk6IDAuMTQsIGV4cGVjdGVkU3BlY2ltZW46ICdiYXQnLCBmaXhlZDogZmFsc2UgfSxcbiAgICAgIHsgaWQ6ICd0MicsIHg6IDAuNjIsIHk6IDAuMTQsIGV4cGVjdGVkU3BlY2ltZW46ICdsaXphcmQnLCBmaXhlZDogZmFsc2UgfSxcbiAgICAgIHsgaWQ6ICd0MycsIHg6IDAuODUsIHk6IDAuMTQsIGV4cGVjdGVkU3BlY2ltZW46ICdlYWdsZScsIGZpeGVkOiBmYWxzZSB9LFxuICAgIF0sXG4gICAgYXZhaWxhYmxlVHJhaXRzOiBbJ2ZlYXRoZXJzJywgJ2hvbW9sb2dvdXNfbGltYnMnLCAnZnVyX21hbW1hcnknXSxcbiAgICBhdmFpbGFibGVTcGVjaW1lbnM6IFsnYmF0JywgJ2RyYWdvbmZseScsICdlYWdsZScsICdsaXphcmQnXSxcbiAgfSxcblxuICAvLyBMRVZFTCA1OiBUaGUgR3JhbmQgTXVzZXVtIEFyY2hpdmVcbiAge1xuICAgIGlkOiAnZ3JhbmQtYXJjaGl2ZScsXG4gICAgaW5kZXg6IDQsXG4gICAgdGl0bGU6ICdHcmFuZCBNdXNldW0gQXJjaGl2ZScsXG4gICAgc3VidGl0bGU6ICdFeGhpYml0IFYgXHUwMEI3IE1hc3RlciBDbGFkb2dyYW0nLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ1JlY29uc3RydWN0IHRoZSBmdWxsIHZlcnRlYnJhdGUgYnJhbmNoaW5nIHRyZWUgZnJvbSBqYXdlZCBmaXNoZXMgdG8gbWFtbWFscywgY3JvY29kaWxlcywgYW5kIGJpcmRzLicsXG4gICAgbW9kZTogJ21peGVkJyxcbiAgICBlZGdlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2Utcm9vdCcsXG4gICAgICAgIGZyb206IHsgeDogMC4xMywgeTogMC45MSB9LFxuICAgICAgICB0bzogeyB4OiAwLjIyLCB5OiAwLjgxIH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2hfY2x1ZV9qYXdzJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDAnLCAndDEnLCAndDInLCAndDMnLCAndDQnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS10MCcsXG4gICAgICAgIGZyb206IHsgeDogMC4yMiwgeTogMC44MSB9LFxuICAgICAgICB0bzogeyB4OiAwLjEyLCB5OiAwLjE0IH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2hfY2x1ZV9qYXdzJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDAnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS1zMScsXG4gICAgICAgIGZyb206IHsgeDogMC4yMiwgeTogMC44MSB9LFxuICAgICAgICB0bzogeyB4OiAwLjM4LCB5OiAwLjY3IH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2hfY2x1ZV9qYXdzJywgJ2gwJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDEnLCAndDInLCAndDMnLCAndDQnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS10MScsXG4gICAgICAgIGZyb206IHsgeDogMC4zOCwgeTogMC42NyB9LFxuICAgICAgICB0bzogeyB4OiAwLjMxLCB5OiAwLjE0IH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2hfY2x1ZV9qYXdzJywgJ2gwJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDEnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS1zMicsXG4gICAgICAgIGZyb206IHsgeDogMC4zOCwgeTogMC42NyB9LFxuICAgICAgICB0bzogeyB4OiAwLjU2LCB5OiAwLjU0IH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2hfY2x1ZV9qYXdzJywgJ2gwJywgJ2gxJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDInLCAndDMnLCAndDQnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS1tYW1tYWwnLFxuICAgICAgICBmcm9tOiB7IHg6IDAuNTYsIHk6IDAuNTQgfSxcbiAgICAgICAgdG86IHsgeDogMC41MCwgeTogMC4xNCB9LFxuICAgICAgICBpbmhlcml0ZWRGcm9tSGFzaElkczogWydoX2NsdWVfamF3cycsICdoMCcsICdoMScsICdoMiddLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QyJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2UtYXJjaCcsXG4gICAgICAgIGZyb206IHsgeDogMC41NiwgeTogMC41NCB9LFxuICAgICAgICB0bzogeyB4OiAwLjc0LCB5OiAwLjQzIH0sXG4gICAgICAgIGluaGVyaXRlZEZyb21IYXNoSWRzOiBbJ2hfY2x1ZV9qYXdzJywgJ2gwJywgJ2gxJywgJ2hfY2x1ZV9kaWFwJ10sXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDMnLCAndDQnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZS1jcm9jJyxcbiAgICAgICAgZnJvbTogeyB4OiAwLjc0LCB5OiAwLjQzIH0sXG4gICAgICAgIHRvOiB7IHg6IDAuNjksIHk6IDAuMTQgfSxcbiAgICAgICAgaW5oZXJpdGVkRnJvbUhhc2hJZHM6IFsnaF9jbHVlX2phd3MnLCAnaDAnLCAnaDEnLCAnaF9jbHVlX2RpYXAnXSxcbiAgICAgICAgZGVzY2VuZGFudFRpcElkczogWyd0MyddLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlLWVhZ2xlJyxcbiAgICAgICAgZnJvbTogeyB4OiAwLjc0LCB5OiAwLjQzIH0sXG4gICAgICAgIHRvOiB7IHg6IDAuODgsIHk6IDAuMTQgfSxcbiAgICAgICAgaW5oZXJpdGVkRnJvbUhhc2hJZHM6IFsnaF9jbHVlX2phd3MnLCAnaDAnLCAnaDEnLCAnaF9jbHVlX2RpYXAnLCAnaDMnXSxcbiAgICAgICAgZGVzY2VuZGFudFRpcElkczogWyd0NCddLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGhhc2hTbG90czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2hfY2x1ZV9qYXdzJyxcbiAgICAgICAgeDogMC4xNzUsXG4gICAgICAgIHk6IDAuODYsXG4gICAgICAgIGJyYW5jaEFuZ2xlOiBhbmdsZUJldHdlZW4oMC4xMywgMC45MSwgMC4yMiwgMC44MSksXG4gICAgICAgIGV4cGVjdGVkVHJhaXQ6ICdqYXdzJyxcbiAgICAgICAgZml4ZWRUcmFpdDogJ2phd3MnLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QwJywgJ3QxJywgJ3QyJywgJ3QzJywgJ3Q0J10sXG4gICAgICAgIGxhYmVsU2lkZTogJ3JpZ2h0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaDAnLFxuICAgICAgICB4OiAwLjMwLFxuICAgICAgICB5OiAwLjc0LFxuICAgICAgICBicmFuY2hBbmdsZTogYW5nbGVCZXR3ZWVuKDAuMjIsIDAuODEsIDAuMzgsIDAuNjcpLFxuICAgICAgICBleHBlY3RlZFRyYWl0OiAnZm91cl9saW1icycsXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDEnLCAndDInLCAndDMnLCAndDQnXSxcbiAgICAgICAgbGFiZWxTaWRlOiAncmlnaHQnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdoMScsXG4gICAgICAgIHg6IDAuNDcsXG4gICAgICAgIHk6IDAuNjA1LFxuICAgICAgICBicmFuY2hBbmdsZTogYW5nbGVCZXR3ZWVuKDAuMzgsIDAuNjcsIDAuNTYsIDAuNTQpLFxuICAgICAgICBleHBlY3RlZFRyYWl0OiAnYW1uaW90aWNfZWdnJyxcbiAgICAgICAgZGVzY2VuZGFudFRpcElkczogWyd0MicsICd0MycsICd0NCddLFxuICAgICAgICBsYWJlbFNpZGU6ICdyaWdodCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2gyJyxcbiAgICAgICAgeDogMC41MzUsXG4gICAgICAgIHk6IDAuMzksXG4gICAgICAgIGJyYW5jaEFuZ2xlOiBhbmdsZUJldHdlZW4oMC41NiwgMC41NCwgMC41MCwgMC4yNyksXG4gICAgICAgIGV4cGVjdGVkVHJhaXQ6ICdmdXJfbWFtbWFyeScsXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDInXSxcbiAgICAgICAgbGFiZWxTaWRlOiAnbGVmdCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2hfY2x1ZV9kaWFwJyxcbiAgICAgICAgeDogMC42NSxcbiAgICAgICAgeTogMC40ODUsXG4gICAgICAgIGJyYW5jaEFuZ2xlOiBhbmdsZUJldHdlZW4oMC41NiwgMC41NCwgMC43NCwgMC40MyksXG4gICAgICAgIGV4cGVjdGVkVHJhaXQ6ICdkaWFwc2lkX3NrdWxsJyxcbiAgICAgICAgZml4ZWRUcmFpdDogJ2RpYXBzaWRfc2t1bGwnLFxuICAgICAgICBkZXNjZW5kYW50VGlwSWRzOiBbJ3QzJywgJ3Q0J10sXG4gICAgICAgIGxhYmVsU2lkZTogJ3JpZ2h0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaDMnLFxuICAgICAgICB4OiAwLjgwNSxcbiAgICAgICAgeTogMC4zNTUsXG4gICAgICAgIGJyYW5jaEFuZ2xlOiBhbmdsZUJldHdlZW4oMC43NCwgMC40MywgMC44OCwgMC4yNyksXG4gICAgICAgIGV4cGVjdGVkVHJhaXQ6ICdmZWF0aGVycycsXG4gICAgICAgIGRlc2NlbmRhbnRUaXBJZHM6IFsndDQnXSxcbiAgICAgICAgbGFiZWxTaWRlOiAncmlnaHQnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHRpcFNsb3RzOiBbXG4gICAgICB7IGlkOiAndDAnLCB4OiAwLjEyLCB5OiAwLjE0LCBleHBlY3RlZFNwZWNpbWVuOiAnc2hhcmsnLCBmaXhlZDogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ3QxJywgeDogMC4zMSwgeTogMC4xNCwgZXhwZWN0ZWRTcGVjaW1lbjogJ2Zyb2cnLCBmaXhlZDogZmFsc2UgfSxcbiAgICAgIHsgaWQ6ICd0MicsIHg6IDAuNTAsIHk6IDAuMTQsIGV4cGVjdGVkU3BlY2ltZW46ICdiYXQnLCBmaXhlZDogZmFsc2UgfSxcbiAgICAgIHsgaWQ6ICd0MycsIHg6IDAuNjksIHk6IDAuMTQsIGV4cGVjdGVkU3BlY2ltZW46ICdjcm9jb2RpbGUnLCBmaXhlZDogZmFsc2UgfSxcbiAgICAgIHsgaWQ6ICd0NCcsIHg6IDAuODgsIHk6IDAuMTQsIGV4cGVjdGVkU3BlY2ltZW46ICdlYWdsZScsIGZpeGVkOiBmYWxzZSB9LFxuICAgIF0sXG4gICAgYXZhaWxhYmxlVHJhaXRzOiBbJ2ZlYXRoZXJzJywgJ2FtbmlvdGljX2VnZycsICdmdXJfbWFtbWFyeScsICdmb3VyX2xpbWJzJ10sXG4gICAgYXZhaWxhYmxlU3BlY2ltZW5zOiBbJ2Nyb2NvZGlsZScsICdiYXQnLCAnZWFnbGUnLCAnZnJvZyddLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBTUEVDSU1FTlMsIFRSQUlUUyB9IGZyb20gJy4uL2RhdGEvYmlvbG9neSc7XG5pbXBvcnQgdHlwZSB7XG4gIEN1cmF0b3JGZWVkYmFjayxcbiAgSGFzaE1hcmtTbG90LFxuICBMZXZlbERlZixcbiAgU2xvdFN0YXR1cyxcbiAgU3BlY2ltZW5JZCxcbiAgVHJhaXRJZCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEJvYXJkRXZhbHVhdGlvbiB7XG4gIGhhc2hTdGF0dXM6IFJlY29yZDxzdHJpbmcsIFNsb3RTdGF0dXM+O1xuICB0aXBTdGF0dXM6IFJlY29yZDxzdHJpbmcsIFNsb3RTdGF0dXM+O1xuICBhbGxDb21wbGV0ZTogYm9vbGVhbjtcbiAgdmFsaWRDb3VudDogbnVtYmVyO1xuICB0b3RhbEludGVyYWN0aXZlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRFZmZlY3RpdmVTcGVjaW1lbihcbiAgbGV2ZWw6IExldmVsRGVmLFxuICB0aXBJZDogc3RyaW5nLFxuICBwbGFjZWRTcGVjaW1lbnM6IFJlY29yZDxzdHJpbmcsIFNwZWNpbWVuSWQ+LFxuKTogU3BlY2ltZW5JZCB8IG51bGwge1xuICBjb25zdCBzbG90ID0gbGV2ZWwudGlwU2xvdHMuZmluZCgodCkgPT4gdC5pZCA9PT0gdGlwSWQpO1xuICBpZiAoIXNsb3QpIHJldHVybiBudWxsO1xuICBpZiAoc2xvdC5maXhlZCkgcmV0dXJuIHNsb3QuZXhwZWN0ZWRTcGVjaW1lbjtcbiAgcmV0dXJuIHBsYWNlZFNwZWNpbWVuc1t0aXBJZF0gPz8gbnVsbDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEVmZmVjdGl2ZVRyYWl0KFxuICBsZXZlbDogTGV2ZWxEZWYsXG4gIGhhc2hJZDogc3RyaW5nLFxuICBwbGFjZWRUcmFpdHM6IFJlY29yZDxzdHJpbmcsIFRyYWl0SWQ+LFxuKTogVHJhaXRJZCB8IG51bGwge1xuICBjb25zdCBzbG90ID0gbGV2ZWwuaGFzaFNsb3RzLmZpbmQoKGgpID0+IGguaWQgPT09IGhhc2hJZCk7XG4gIGlmICghc2xvdCkgcmV0dXJuIG51bGw7XG4gIGlmIChzbG90LmZpeGVkVHJhaXQpIHJldHVybiBzbG90LmZpeGVkVHJhaXQ7XG4gIHJldHVybiBwbGFjZWRUcmFpdHNbaGFzaElkXSA/PyBudWxsO1xufVxuXG4vKipcbiAqIEV2YWx1YXRlcyBldmVyeSBoYXNoLW1hcmsgYW5kIHRpcCBzbG90IGFnYWluc3QgYmlvbG9naWNhbCBwYXJzaW1vbnkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZUJvYXJkKFxuICBsZXZlbDogTGV2ZWxEZWYsXG4gIHBsYWNlZFRyYWl0czogUmVjb3JkPHN0cmluZywgVHJhaXRJZD4sXG4gIHBsYWNlZFNwZWNpbWVuczogUmVjb3JkPHN0cmluZywgU3BlY2ltZW5JZD4sXG4pOiBCb2FyZEV2YWx1YXRpb24ge1xuICBjb25zdCBoYXNoU3RhdHVzOiBSZWNvcmQ8c3RyaW5nLCBTbG90U3RhdHVzPiA9IHt9O1xuICBjb25zdCB0aXBTdGF0dXM6IFJlY29yZDxzdHJpbmcsIFNsb3RTdGF0dXM+ID0ge307XG4gIGxldCB2YWxpZENvdW50ID0gMDtcbiAgbGV0IHRvdGFsSW50ZXJhY3RpdmUgPSAwO1xuXG4gIGZvciAoY29uc3QgaCBvZiBsZXZlbC5oYXNoU2xvdHMpIHtcbiAgICBpZiAoaC5maXhlZFRyYWl0KSB7XG4gICAgICBoYXNoU3RhdHVzW2guaWRdID0gJ3ZhbGlkJztcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cbiAgICB0b3RhbEludGVyYWN0aXZlKys7XG4gICAgY29uc3QgcGxhY2VkID0gcGxhY2VkVHJhaXRzW2guaWRdO1xuICAgIGlmICghcGxhY2VkKSB7XG4gICAgICBoYXNoU3RhdHVzW2guaWRdID0gJ2VtcHR5JztcbiAgICB9IGVsc2UgaWYgKHBsYWNlZCA9PT0gaC5leHBlY3RlZFRyYWl0KSB7XG4gICAgICBoYXNoU3RhdHVzW2guaWRdID0gJ3ZhbGlkJztcbiAgICAgIHZhbGlkQ291bnQrKztcbiAgICB9IGVsc2Uge1xuICAgICAgaGFzaFN0YXR1c1toLmlkXSA9ICdpbnZhbGlkJztcbiAgICB9XG4gIH1cblxuICBmb3IgKGNvbnN0IHQgb2YgbGV2ZWwudGlwU2xvdHMpIHtcbiAgICBpZiAodC5maXhlZCkge1xuICAgICAgdGlwU3RhdHVzW3QuaWRdID0gJ3ZhbGlkJztcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cbiAgICB0b3RhbEludGVyYWN0aXZlKys7XG4gICAgY29uc3QgcGxhY2VkID0gcGxhY2VkU3BlY2ltZW5zW3QuaWRdO1xuICAgIGlmICghcGxhY2VkKSB7XG4gICAgICB0aXBTdGF0dXNbdC5pZF0gPSAnZW1wdHknO1xuICAgIH0gZWxzZSBpZiAocGxhY2VkID09PSB0LmV4cGVjdGVkU3BlY2ltZW4pIHtcbiAgICAgIHRpcFN0YXR1c1t0LmlkXSA9ICd2YWxpZCc7XG4gICAgICB2YWxpZENvdW50Kys7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRpcFN0YXR1c1t0LmlkXSA9ICdpbnZhbGlkJztcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGhhc2hTdGF0dXMsXG4gICAgdGlwU3RhdHVzLFxuICAgIGFsbENvbXBsZXRlOiB2YWxpZENvdW50ID09PSB0b3RhbEludGVyYWN0aXZlICYmIHRvdGFsSW50ZXJhY3RpdmUgPiAwLFxuICAgIHZhbGlkQ291bnQsXG4gICAgdG90YWxJbnRlcmFjdGl2ZSxcbiAgfTtcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgYSBzcGVjaWZpYywgc2NpZW50aWZpY2FsbHkgYWNjdXJhdGUgQ3VyYXRvciBOb3RlIHdoZW4gYSB0cmFpdCBpcyBwbGFjZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkaWFnbm9zZVRyYWl0UGxhY2VtZW50KFxuICBsZXZlbDogTGV2ZWxEZWYsXG4gIHNsb3Q6IEhhc2hNYXJrU2xvdCxcbiAgdHJhaXRJZDogVHJhaXRJZCxcbiAgcGxhY2VkU3BlY2ltZW5zOiBSZWNvcmQ8c3RyaW5nLCBTcGVjaW1lbklkPixcbik6IEN1cmF0b3JGZWVkYmFjayB7XG4gIGNvbnN0IHRyYWl0ID0gVFJBSVRTW3RyYWl0SWRdO1xuXG4gIGlmICh0cmFpdElkID09PSBzbG90LmV4cGVjdGVkVHJhaXQpIHtcbiAgICBjb25zdCBuYW1lcyA9IHNsb3QuZGVzY2VuZGFudFRpcElkc1xuICAgICAgLm1hcCgodGlkKSA9PiBnZXRFZmZlY3RpdmVTcGVjaW1lbihsZXZlbCwgdGlkLCBwbGFjZWRTcGVjaW1lbnMpKVxuICAgICAgLmZpbHRlcigocyk6IHMgaXMgU3BlY2ltZW5JZCA9PiBzICE9PSBudWxsKVxuICAgICAgLm1hcCgocykgPT4gU1BFQ0lNRU5TW3NdLm5hbWUpO1xuICAgIGNvbnN0IGNsYWRlVGV4dCA9XG4gICAgICBuYW1lcy5sZW5ndGggPiAwID8gYEluaGVyaXRlZCBieSAke25hbWVzLmpvaW4oJywgJyl9LmAgOiAnUGFyc2ltb255IGxvY2tlZCBjbGVhbmx5Lic7XG4gICAgcmV0dXJuIHtcbiAgICAgIHRvbmU6ICdzdWNjZXNzJyxcbiAgICAgIHRpdGxlOiBgJHt0cmFpdC5uYW1lfSBcdTIwMTQgQ2xhZGUgTG9ja2VkYCxcbiAgICAgIG1lc3NhZ2U6IGAke3RyYWl0LmFuYXRvbWljYWxDdWV9LiAke2NsYWRlVGV4dH1gLFxuICAgICAgdGltZXN0YW1wOiBwZXJmb3JtYW5jZS5ub3coKSxcbiAgICB9O1xuICB9XG5cbiAgLy8gQ2hlY2sgaWYgYW55IGN1cnJlbnRseSB2aXNpYmxlIGRlc2NlbmRhbnQgbGFja3MgdGhpcyB0cmFpdFxuICBjb25zdCBkZXNjZW5kYW50cyA9IHNsb3QuZGVzY2VuZGFudFRpcElkc1xuICAgIC5tYXAoKHRpZCkgPT4gZ2V0RWZmZWN0aXZlU3BlY2ltZW4obGV2ZWwsIHRpZCwgcGxhY2VkU3BlY2ltZW5zKSlcbiAgICAuZmlsdGVyKChzKTogcyBpcyBTcGVjaW1lbklkID0+IHMgIT09IG51bGwpO1xuXG4gIGNvbnN0IGxhY2tpbmcgPSBkZXNjZW5kYW50cy5maWx0ZXIoKHNpZCkgPT4gIVNQRUNJTUVOU1tzaWRdLnRyYWl0cy5pbmNsdWRlcyh0cmFpdElkKSk7XG4gIGlmIChsYWNraW5nLmxlbmd0aCA+IDApIHtcbiAgICBjb25zdCBtaXNzaW5nTmFtZXMgPSBsYWNraW5nLm1hcCgocykgPT4gU1BFQ0lNRU5TW3NdLm5hbWUpLmpvaW4oJyAmICcpO1xuICAgIHJldHVybiB7XG4gICAgICB0b25lOiAnd2FybmluZycsXG4gICAgICB0aXRsZTogJ1BhcnNpbW9ueSBCcm9rZW4nLFxuICAgICAgbWVzc2FnZTogYEV2ZXJ5IGNsYWRlIGFib3ZlIFwiJHt0cmFpdC5zaG9ydE5hbWV9XCIgbXVzdCBpbmhlcml0IGl0XHUyMDE0YnV0ICR7bWlzc2luZ05hbWVzfSBsYWNrJHtsYWNraW5nLmxlbmd0aCA9PT0gMSA/ICdzJyA6ICcnfSB0aGlzIGZlYXR1cmUhIE1vdmUgaXQgaGlnaGVyIHVwIHRoZSB0cmVlLmAsXG4gICAgICB0aW1lc3RhbXA6IHBlcmZvcm1hbmNlLm5vdygpLFxuICAgIH07XG4gIH1cblxuICAvLyBPdGhlcndpc2UsIGV2ZXJ5IGRlc2NlbmRhbnQgaGFzIGl0LCBtZWFuaW5nIGl0IHdhcyBwbGFjZWQgVE9PIEhJR0ggKHNpc3RlciBjbGFkZSBhbHNvIGhhcyBpdCEpXG4gIHJldHVybiB7XG4gICAgdG9uZTogJ3dhcm5pbmcnLFxuICAgIHRpdGxlOiAnQnJlYWtzIE1heGltdW0gUGFyc2ltb255JyxcbiAgICBtZXNzYWdlOiBgXCIke3RyYWl0LnNob3J0TmFtZX1cIiBpcyBzaGFyZWQgYnkgYSB3aWRlciBjbGFkZSEgUGxhY2luZyBpdCB0aGlzIGhpZ2ggd291bGQgcmVxdWlyZSB0aGUgdHJhaXQgdG8gZXZvbHZlIHR3aWNlLiBUcnkgYSBkZWVwZXIgYnJhbmNoIGNsb3NlciB0byB0aGUgcm9vdC5gLFxuICAgIHRpbWVzdGFtcDogcGVyZm9ybWFuY2Uubm93KCksXG4gIH07XG59XG5cbi8qKlxuICogR2VuZXJhdGVzIGEgc3BlY2lmaWMgQ3VyYXRvciBOb3RlIHdoZW4gYSBzcGVjaW1lbiBpcyBwbGFjZWQgb24gYSB0aXAgc2xvdC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGRpYWdub3NlU3BlY2ltZW5QbGFjZW1lbnQoXG4gIGxldmVsOiBMZXZlbERlZixcbiAgdGlwSWQ6IHN0cmluZyxcbiAgc3BlY2ltZW5JZDogU3BlY2ltZW5JZCxcbik6IEN1cmF0b3JGZWVkYmFjayB7XG4gIGNvbnN0IHRpcCA9IGxldmVsLnRpcFNsb3RzLmZpbmQoKHQpID0+IHQuaWQgPT09IHRpcElkKTtcbiAgY29uc3Qgc3BlYyA9IFNQRUNJTUVOU1tzcGVjaW1lbklkXTtcblxuICBpZiAoIXRpcCkge1xuICAgIHJldHVybiB7XG4gICAgICB0b25lOiAnaW5mbycsXG4gICAgICB0aXRsZTogc3BlYy5uYW1lLFxuICAgICAgbWVzc2FnZTogc3BlYy5jdXJhdG9yTm90ZSxcbiAgICAgIHRpbWVzdGFtcDogcGVyZm9ybWFuY2Uubm93KCksXG4gICAgfTtcbiAgfVxuXG4gIGlmICh0aXAuZXhwZWN0ZWRTcGVjaW1lbiA9PT0gc3BlY2ltZW5JZCkge1xuICAgIHJldHVybiB7XG4gICAgICB0b25lOiAnc3VjY2VzcycsXG4gICAgICB0aXRsZTogYCR7c3BlYy5uYW1lfSBcdTIwMTQgSG9tb2xvZ3kgQ29uZmlybWVkYCxcbiAgICAgIG1lc3NhZ2U6IGAke3NwZWMuY2xhZGVMYWJlbH0uICR7c3BlYy5jdXJhdG9yTm90ZX1gLFxuICAgICAgdGltZXN0YW1wOiBwZXJmb3JtYW5jZS5ub3coKSxcbiAgICB9O1xuICB9XG5cbiAgLy8gU3BlY2lhbCBXaW5nIFRyYXAgKExldmVsIDQpIGhvbW9sb2d5IHZzLiBhbmFsb2d5IG1lc3NhZ2UhXG4gIGlmIChsZXZlbC5pZCA9PT0gJ3dpbmctdHJhcC1ob21vbG9neScpIHtcbiAgICBpZiAoc3BlY2ltZW5JZCA9PT0gJ2RyYWdvbmZseScgJiYgdGlwSWQgIT09ICd0MCcpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHRvbmU6ICd3YXJuaW5nJyxcbiAgICAgICAgdGl0bGU6ICdBbmFsb2dvdXMgV2luZ3MgVHJhcCEnLFxuICAgICAgICBtZXNzYWdlOlxuICAgICAgICAgICdEcmFnb25mbHkgd2luZ3MgYXJlIGNoaXRpbiBleG9za2VsZXRvbiwgTk9UIHZlcnRlYnJhdGUgYm9uZSEgR3JvdXBpbmcgRHJhZ29uZmx5IHdpdGggQmF0IG9yIEVhZ2xlIG1pc3Rha2VzIGNvbnZlcmdlbnQgYW5hbG9neSBmb3IgY29tbW9uIGFuY2VzdHJ5LiBQbGFjZSBpdCBvbiB0aGUgb3V0Z3JvdXAgYnJhbmNoLicsXG4gICAgICAgIHRpbWVzdGFtcDogcGVyZm9ybWFuY2Uubm93KCksXG4gICAgICB9O1xuICAgIH1cbiAgICBpZiAodGlwSWQgPT09ICd0MCcgJiYgc3BlY2ltZW5JZCAhPT0gJ2RyYWdvbmZseScpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHRvbmU6ICd3YXJuaW5nJyxcbiAgICAgICAgdGl0bGU6ICdDaGVjayB0aGUgT3V0Z3JvdXAnLFxuICAgICAgICBtZXNzYWdlOiBgJHtzcGVjLm5hbWV9IGhhcyBhbiBpbnRlcm5hbCBiYWNrYm9uZSBhbmQgdGV0cmFwb2QgbGltYiBib25lc1x1MjAxNGl0IGJlbG9uZ3MgaW5zaWRlIHRoZSB2ZXJ0ZWJyYXRlIGNsYWRlLCBub3QgdGhlIGludmVydGVicmF0ZSBvdXRncm91cCFgLFxuICAgICAgICB0aW1lc3RhbXA6IHBlcmZvcm1hbmNlLm5vdygpLFxuICAgICAgfTtcbiAgICB9XG4gICAgaWYgKHNwZWNpbWVuSWQgPT09ICdiYXQnICYmICh0aXBJZCA9PT0gJ3QyJyB8fCB0aXBJZCA9PT0gJ3QzJykpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHRvbmU6ICd3YXJuaW5nJyxcbiAgICAgICAgdGl0bGU6ICdIb21vbG9neSBDaGVjazogTWFtbWFsIHZzLiBEaWFwc2lkJyxcbiAgICAgICAgbWVzc2FnZTpcbiAgICAgICAgICAnQmF0cyBhbmQgRWFnbGVzIGJvdGggaGF2ZSB3aW5ncywgYnV0IEJhdHMgYXJlIG1hbW1hbHMgKGZ1ciAmIG1pbGspIHdpdGhvdXQgYSBkaWFwc2lkIHNrdWxsIG9yIGZlYXRoZXJzLiBMb29rIGZvciB0aGUgbWFtbWFsaWFuIGJyYW5jaCEnLFxuICAgICAgICB0aW1lc3RhbXA6IHBlcmZvcm1hbmNlLm5vdygpLFxuICAgICAgfTtcbiAgICB9XG4gICAgaWYgKHNwZWNpbWVuSWQgPT09ICdsaXphcmQnICYmIHRpcElkID09PSAndDMnKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICB0b25lOiAnd2FybmluZycsXG4gICAgICAgIHRpdGxlOiAnQ2hlY2sgRGVyaXZlZCBQbHVtYWdlJyxcbiAgICAgICAgbWVzc2FnZTpcbiAgICAgICAgICAnTGl6YXJkcyBzaGFyZSBhIGRpYXBzaWQgc2t1bGwgd2l0aCBFYWdsZXMsIGJ1dCBsYWNrIGZlYXRoZXJzLiBTd2FwIGl0IHRvIHRoZSBzaXN0ZXIgZGlhcHNpZCBicmFuY2ghJyxcbiAgICAgICAgdGltZXN0YW1wOiBwZXJmb3JtYW5jZS5ub3coKSxcbiAgICAgIH07XG4gICAgfVxuICB9XG5cbiAgLy8gRGlub3NhdXJzICYgQmlyZHMgc3BlY2lmaWMgY2x1ZXNcbiAgaWYgKGxldmVsLmlkID09PSAnZGlub3NhdXJzLWFuZC1iaXJkcycpIHtcbiAgICBpZiAoc3BlY2ltZW5JZCA9PT0gJ3RyaWNlcmF0b3BzJyAmJiB0aXBJZCAhPT0gJ3QxJykge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgdG9uZTogJ3dhcm5pbmcnLFxuICAgICAgICB0aXRsZTogJ0NoZWNrIEZlYXRoZXJzICYgU3Rlcm51bScsXG4gICAgICAgIG1lc3NhZ2U6XG4gICAgICAgICAgJ1RyaWNlcmF0b3BzIGlzIGFuIG9ybml0aGlzY2hpYW4gZGlub3NhdXIgd2l0aG91dCB2YW5lZCBmZWF0aGVycyBvciBhIGZsaWdodCBrZWVsLiBQbGFjZSBpdCBiZWxvdyB0aGUgRmVhdGhlcnMgc3BsaXQhJyxcbiAgICAgICAgdGltZXN0YW1wOiBwZXJmb3JtYW5jZS5ub3coKSxcbiAgICAgIH07XG4gICAgfVxuICAgIGlmIChzcGVjaW1lbklkID09PSAndmVsb2NpcmFwdG9yJyAmJiB0aXBJZCA9PT0gJ3QzJykge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgdG9uZTogJ3dhcm5pbmcnLFxuICAgICAgICB0aXRsZTogJ0ZsaWdodGxlc3MgVGhlcm9wb2QnLFxuICAgICAgICBtZXNzYWdlOlxuICAgICAgICAgICdWZWxvY2lyYXB0b3IgaGFkIGZlYXRoZXJzLCBidXQgbGFja2VkIGEgZGVlcCBrZWVsZWQgc3Rlcm51bSBmb3IgcG93ZXJlZCBmbGlnaHQuIFBsYWNlIGl0IGp1c3QgYmVsb3cgdGhlIGZsaWdodC1rZWVsIGJyYW5jaCEnLFxuICAgICAgICB0aW1lc3RhbXA6IHBlcmZvcm1hbmNlLm5vdygpLFxuICAgICAgfTtcbiAgICB9XG4gICAgaWYgKHNwZWNpbWVuSWQgPT09ICdlYWdsZScgJiYgdGlwSWQgIT09ICd0MycpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHRvbmU6ICd3YXJuaW5nJyxcbiAgICAgICAgdGl0bGU6ICdNb3N0IERlcml2ZWQgQXZpYW4nLFxuICAgICAgICBtZXNzYWdlOlxuICAgICAgICAgICdFYWdsZXMgcG9zc2VzcyBhbGwgdGhyZWUgdHJhaXRzOiBkaWFwc2lkIHNrdWxsLCBmZWF0aGVycywgYW5kIGEga2VlbGVkIGZsaWdodCBzdGVybnVtLiBQbGFjZSBpdCBhdCB0aGUgY3Jvd24gdGlwIScsXG4gICAgICAgIHRpbWVzdGFtcDogcGVyZm9ybWFuY2Uubm93KCksXG4gICAgICB9O1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiB7XG4gICAgdG9uZTogJ3dhcm5pbmcnLFxuICAgIHRpdGxlOiAnQW5hdG9taWNhbCBNaXNtYXRjaCcsXG4gICAgbWVzc2FnZTogYCR7c3BlYy5uYW1lfSAoJHtzcGVjLmNsYWRlTGFiZWx9KSBkb2VzIG5vdCBtYXRjaCB0aGUgZGVyaXZlZCB0cmFpdHMgaW5oZXJpdGVkIGJ5IHRoaXMgYnJhbmNoLiBDbGljayBhIHNwZWNpbWVuIHRvIGluc3BlY3QgaXRzIGJvbmVzIWAsXG4gICAgdGltZXN0YW1wOiBwZXJmb3JtYW5jZS5ub3coKSxcbiAgfTtcbn1cblxuLyoqXG4gKiBGaW5kcyB0aGUgbmV4dCBoZWxwZnVsIGhpbnQgd2l0aG91dCBhdXRvLXNvbHZpbmcgdGhlIGJvYXJkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0TmV4dEhpbnQoXG4gIGxldmVsOiBMZXZlbERlZixcbiAgcGxhY2VkVHJhaXRzOiBSZWNvcmQ8c3RyaW5nLCBUcmFpdElkPixcbiAgcGxhY2VkU3BlY2ltZW5zOiBSZWNvcmQ8c3RyaW5nLCBTcGVjaW1lbklkPixcbik6IHsgdGFyZ2V0U2xvdElkOiBzdHJpbmc7IGtpbmQ6ICdoYXNoJyB8ICd0aXAnOyBmZWVkYmFjazogQ3VyYXRvckZlZWRiYWNrIH0gfCBudWxsIHtcbiAgLy8gUHJpb3JpdGl6ZSBtaXNwbGFjZWQgb3IgZW1wdHkgc3BlY2ltZW4gdGlwcyBmaXJzdCBpbiBtaXhlZCBsZXZlbHNcbiAgZm9yIChjb25zdCB0aXAgb2YgbGV2ZWwudGlwU2xvdHMpIHtcbiAgICBpZiAodGlwLmZpeGVkKSBjb250aW51ZTtcbiAgICBpZiAocGxhY2VkU3BlY2ltZW5zW3RpcC5pZF0gIT09IHRpcC5leHBlY3RlZFNwZWNpbWVuKSB7XG4gICAgICBjb25zdCBzcGVjID0gU1BFQ0lNRU5TW3RpcC5leHBlY3RlZFNwZWNpbWVuXTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHRhcmdldFNsb3RJZDogdGlwLmlkLFxuICAgICAgICBraW5kOiAndGlwJyxcbiAgICAgICAgZmVlZGJhY2s6IHtcbiAgICAgICAgICB0b25lOiAnaGludCcsXG4gICAgICAgICAgdGl0bGU6ICdDdXJhdG9yIEhpbnQgXHUwMEI3IFNwZWNpbWVuIFRpcCcsXG4gICAgICAgICAgbWVzc2FnZTogYFRoZSBoaWdobGlnaHRlZCB0aXAgYmVsb25ncyB0byBhIG1lbWJlciBvZiAke3NwZWMuY2xhZGVMYWJlbH0uIEluc3BlY3Qgc3BlY2ltZW5zIHRvIG1hdGNoIGl0cyBza2VsZXRhbCBmZWF0dXJlcyFgLFxuICAgICAgICAgIHRpbWVzdGFtcDogcGVyZm9ybWFuY2Uubm93KCksXG4gICAgICAgIH0sXG4gICAgICB9O1xuICAgIH1cbiAgfVxuXG4gIC8vIE5leHQsIGhpZ2hsaWdodCBhbiBlbXB0eSBvciBtaXNwbGFjZWQgaGFzaC1tYXJrXG4gIGZvciAoY29uc3QgaCBvZiBsZXZlbC5oYXNoU2xvdHMpIHtcbiAgICBpZiAoaC5maXhlZFRyYWl0KSBjb250aW51ZTtcbiAgICBpZiAocGxhY2VkVHJhaXRzW2guaWRdICE9PSBoLmV4cGVjdGVkVHJhaXQpIHtcbiAgICAgIGNvbnN0IHRyYWl0ID0gVFJBSVRTW2guZXhwZWN0ZWRUcmFpdF07XG4gICAgICBjb25zdCBjb3VudCA9IGguZGVzY2VuZGFudFRpcElkcy5sZW5ndGg7XG4gICAgICByZXR1cm4ge1xuICAgICAgICB0YXJnZXRTbG90SWQ6IGguaWQsXG4gICAgICAgIGtpbmQ6ICdoYXNoJyxcbiAgICAgICAgZmVlZGJhY2s6IHtcbiAgICAgICAgICB0b25lOiAnaGludCcsXG4gICAgICAgICAgdGl0bGU6ICdDdXJhdG9yIEhpbnQgXHUwMEI3IFRyYWl0IE5vZGUnLFxuICAgICAgICAgIG1lc3NhZ2U6IGBUaGUgaGlnaGxpZ2h0ZWQgbm9kZSB1bml0ZXMgJHtjb3VudH0gJHtjb3VudCA9PT0gMSA/ICdzcGVjaWVzJyA6ICdzcGVjaWVzJ30gYWJvdmUgaXQuIExvb2sgZm9yIGEgdHJhaXQgbWF0Y2hpbmc6IFwiJHt0cmFpdC5hbmF0b21pY2FsQ3VlfVwiLmAsXG4gICAgICAgICAgdGltZXN0YW1wOiBwZXJmb3JtYW5jZS5ub3coKSxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIG51bGw7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlU3RhcnMobWlzdGFrZXM6IG51bWJlciwgaGludHNVc2VkOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBwZW5hbHR5ID0gbWlzdGFrZXMgKyBoaW50c1VzZWQgKiAxLjU7XG4gIGlmIChwZW5hbHR5IDw9IDEpIHJldHVybiAzO1xuICBpZiAocGVuYWx0eSA8PSAzLjUpIHJldHVybiAyO1xuICByZXR1cm4gMTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNwZWNpbWVuSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbi8qKlxuICogRHJhd3MgY3Jpc3AsIG5hdHVyYWwtaGlzdG9yeSBtdXNldW0gaXZvcnkgKCNGNEVGRTYpIHNrZWxldGFsIC8gZm9zc2lsIGRpYWdyYW1zXG4gKiBjZW50ZXJlZCBhdCAoY3gsIGN5KSBzY2FsZWQgdG8gZml0IHdpdGhpbiBgc2l6ZWAgcGl4ZWxzLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZHJhd0Zvc3NpbERpYWdyYW0oXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICBzcGVjaW1lbklkOiBTcGVjaW1lbklkLFxuICBjeDogbnVtYmVyLFxuICBjeTogbnVtYmVyLFxuICBzaXplOiBudW1iZXIsXG4gIG9wdGlvbnM/OiB7IGNvbG9yPzogc3RyaW5nOyBhY2NlbnQ/OiBzdHJpbmc7IGdsb3c/OiBib29sZWFuIH0sXG4pOiB2b2lkIHtcbiAgY29uc3QgY29sb3IgPSBvcHRpb25zPy5jb2xvciA/PyAnI0Y0RUZFNic7XG4gIGNvbnN0IGFjY2VudCA9IG9wdGlvbnM/LmFjY2VudCA/PyAnI0U4Q0E3QSc7XG4gIGNvbnN0IHMgPSBzaXplIC8gMTAwOyAvLyBub3JtYWxpemVkIHRvIDEwMHgxMDAgbG9jYWwgc3BhY2UgY2VudGVyZWQgYXQgKDAsMClcblxuICBjdHguc2F2ZSgpO1xuICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gIGN0eC5zY2FsZShzLCBzKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICBjdHgubGluZVdpZHRoID0gMi40O1xuXG4gIGlmIChvcHRpb25zPy5nbG93KSB7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMjMyLCAyMDIsIDEyMiwgMC41NSknO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gODtcbiAgfVxuXG4gIHN3aXRjaCAoc3BlY2ltZW5JZCkge1xuICAgIGNhc2UgJ2xhbXByZXknOlxuICAgICAgZHJhd0xhbXByZXkoY3R4LCBjb2xvciwgYWNjZW50KTtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ3NoYXJrJzpcbiAgICAgIGRyYXdTaGFyayhjdHgsIGNvbG9yLCBhY2NlbnQpO1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAncGVyY2gnOlxuICAgICAgZHJhd1BlcmNoKGN0eCwgY29sb3IsIGFjY2VudCk7XG4gICAgICBicmVhaztcbiAgICBjYXNlICdmcm9nJzpcbiAgICAgIGRyYXdGcm9nKGN0eCwgY29sb3IsIGFjY2VudCk7XG4gICAgICBicmVhaztcbiAgICBjYXNlICdsaXphcmQnOlxuICAgICAgZHJhd0xpemFyZChjdHgsIGNvbG9yLCBhY2NlbnQpO1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAnY3JvY29kaWxlJzpcbiAgICAgIGRyYXdDcm9jb2RpbGUoY3R4LCBjb2xvciwgYWNjZW50KTtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ3RyaWNlcmF0b3BzJzpcbiAgICAgIGRyYXdUcmljZXJhdG9wcyhjdHgsIGNvbG9yLCBhY2NlbnQpO1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAndmVsb2NpcmFwdG9yJzpcbiAgICAgIGRyYXdWZWxvY2lyYXB0b3IoY3R4LCBjb2xvciwgYWNjZW50KTtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ2VhZ2xlJzpcbiAgICAgIGRyYXdFYWdsZShjdHgsIGNvbG9yLCBhY2NlbnQpO1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAnYmF0JzpcbiAgICAgIGRyYXdCYXQoY3R4LCBjb2xvciwgYWNjZW50KTtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ2RyYWdvbmZseSc6XG4gICAgICBkcmF3RHJhZ29uZmx5KGN0eCwgY29sb3IsIGFjY2VudCk7XG4gICAgICBicmVhaztcbiAgfVxuXG4gIGN0eC5yZXN0b3JlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdWZXJ0ZWJyYWVEb3RzKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgcHRzOiBbbnVtYmVyLCBudW1iZXJdW10sXG4gIHIgPSAxLjYsXG4pOiB2b2lkIHtcbiAgZm9yIChjb25zdCBbeCwgeV0gb2YgcHRzKSB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoeCwgeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd0xhbXByZXkoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGNvbG9yOiBzdHJpbmcsIGFjY2VudDogc3RyaW5nKTogdm9pZCB7XG4gIC8vIFNpbnVvdXMgZWVsLWxpa2Ugbm90b2Nob3JkIC8gY2FydGlsYWdpbm91cyB2ZXJ0ZWJyYWwgc3BpbmVcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKC0zNiwgNCk7XG4gIGN0eC5iZXppZXJDdXJ2ZVRvKC0xOCwgLTE2LCA0LCAxOCwgMjIsIC00KTtcbiAgY3R4LmJlemllckN1cnZlVG8oMzAsIC0xMiwgMzYsIC02LCA0MCwgMik7XG4gIGN0eC5saW5lV2lkdGggPSAyLjY7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBDYXJ0aWxhZ2lub3VzIHZlcnRlYnJhbCBzZWdtZW50cyBhbG9uZyBjdXJ2ZVxuICBjdHguZmlsbFN0eWxlID0gYWNjZW50O1xuICBkcmF3VmVydGVicmFlRG90cyhcbiAgICBjdHgsXG4gICAgW1xuICAgICAgWy0yNiwgLTNdLFxuICAgICAgWy0xOCwgLTZdLFxuICAgICAgWy0xMCwgLTJdLFxuICAgICAgWy0yLCA1XSxcbiAgICAgIFs2LCA3XSxcbiAgICAgIFsxNCwgM10sXG4gICAgICBbMjIsIC00XSxcbiAgICAgIFszMCwgLTddLFxuICAgIF0sXG4gICAgMS45LFxuICApO1xuXG4gIC8vIFJvdW5kIGphd2xlc3Mgc3VjdGlvbiBkaXNjIG1vdXRoIG9uIGxlZnRcbiAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmVsbGlwc2UoLTM4LCA1LCA2LCA4LjUsIC0wLjE1LCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5zdHJva2UoKTtcbiAgLy8gUmFzcGluZyB0ZWV0aCBkb3RzIGluc2lkZSBkaXNjXG4gIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgZHJhd1ZlcnRlYnJhZURvdHMoXG4gICAgY3R4LFxuICAgIFtcbiAgICAgIFstMzgsIDFdLFxuICAgICAgWy0zOCwgOV0sXG4gICAgICBbLTQxLCA1XSxcbiAgICAgIFstMzUsIDVdLFxuICAgIF0sXG4gICAgMS4xLFxuICApO1xuXG4gIC8vIDcgZ2lsbCBwb3Jlc1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKC0yOCArIGkgKiAzLjgsIDQgLSBpICogMC41LCAxLjEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9XG4gIC8vIFN1YnRsZSBkb3JzYWwgJiB0YWlsIGZpbiBvdXRsaW5lXG4gIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygxNCwgLTEpO1xuICBjdHgucXVhZHJhdGljQ3VydmVUbygyNiwgLTE4LCAzOSwgLTMpO1xuICBjdHguc3Ryb2tlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdTaGFyayhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgY29sb3I6IHN0cmluZywgYWNjZW50OiBzdHJpbmcpOiB2b2lkIHtcbiAgLy8gU2xlZWsgc2hhcmsgc3BpbmVcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKC0yNiwgLTIpO1xuICBjdHgucXVhZHJhdGljQ3VydmVUbyg0LCAtNSwgMzYsIC0yKTtcbiAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIFVwcGVyIGNyYW5pdW0gJiBwb2ludGVkIHNub3V0XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtNDAsIDApO1xuICBjdHgucXVhZHJhdGljQ3VydmVUbygtMzAsIC0xNCwgLTE0LCAtMTApO1xuICBjdHgubGluZVRvKC0xNiwgMik7XG4gIGN0eC5jbG9zZVBhdGgoKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIFByb21pbmVudCBoaW5nZWQgamF3IHdpdGggc2VycmF0ZWQgdHJpYW5ndWxhciB0ZWV0aFxuICBjdHguc3Ryb2tlU3R5bGUgPSBhY2NlbnQ7XG4gIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtMzQsIDQpO1xuICBjdHgubGluZVRvKC0xNiwgMik7XG4gIGN0eC5saW5lVG8oLTIwLCAxMik7XG4gIGN0eC5saW5lVG8oLTM1LCA5KTtcbiAgY3R4LnN0cm9rZSgpO1xuICAvLyBUZWV0aFxuICBjdHgubGluZVdpZHRoID0gMS40O1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oLTMzLCA1KTtcbiAgY3R4LmxpbmVUbygtMzAsIDgpO1xuICBjdHgubGluZVRvKC0yNywgNC41KTtcbiAgY3R4LmxpbmVUbygtMjQsIDguNSk7XG4gIGN0eC5saW5lVG8oLTIxLCA0LjUpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gRXllIHNvY2tldFxuICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKC0yNSwgLTQsIDMsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIEdpbGwgc2xpdHNcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygtMTEgKyBpICogMy41LCAtNSk7XG4gICAgY3R4LmxpbmVUbygtMTIgKyBpICogMy41LCA2KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICAvLyBEb3JzYWwgZmluIGNhcnRpbGFnZVxuICBjdHgubGluZVdpZHRoID0gMjtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKC0yLCAtNik7XG4gIGN0eC5saW5lVG8oNiwgLTI0KTtcbiAgY3R4LmxpbmVUbygxNCwgLTUpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gUGVjdG9yYWwgZmluXG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtNCwgNCk7XG4gIGN0eC5saW5lVG8oLTEwLCAyMCk7XG4gIGN0eC5saW5lVG8oNiwgOCk7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBBc3ltbWV0cmljIGhldGVyb2NlcmNhbCB0YWlsIGZpblxuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oMzAsIC0yKTtcbiAgY3R4LmxpbmVUbyg0MywgLTE4KTtcbiAgY3R4LmxpbmVUbygzOCwgMCk7XG4gIGN0eC5saW5lVG8oNDIsIDEyKTtcbiAgY3R4LmxpbmVUbygzMCwgMik7XG4gIGN0eC5zdHJva2UoKTtcbn1cblxuZnVuY3Rpb24gZHJhd1BlcmNoKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjb2xvcjogc3RyaW5nLCBhY2NlbnQ6IHN0cmluZyk6IHZvaWQge1xuICAvLyBCb255IHNrdWxsXG4gIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtMzgsIDIpO1xuICBjdHgucXVhZHJhdGljQ3VydmVUbygtMjgsIC0xNCwgLTE0LCAtMTIpO1xuICBjdHgubGluZVRvKC0xNCwgMTApO1xuICBjdHgucXVhZHJhdGljQ3VydmVUbygtMjgsIDEyLCAtMzgsIDIpO1xuICBjdHguc3Ryb2tlKCk7XG4gIC8vIE9yYml0XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYygtMjYsIC0zLCAzLjYsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIE9zc2lmaWVkIGJhY2tib25lXG4gIGN0eC5zdHJva2VTdHlsZSA9IGFjY2VudDtcbiAgY3R4LmxpbmVXaWR0aCA9IDIuNjtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKC0xNCwgMCk7XG4gIGN0eC5saW5lVG8oMzAsIDApO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gQ3Jpc3AgYm9ueSByaWJzICYgbmV1cmFsIHNwaW5lc1xuICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNztcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA5OyBpKyspIHtcbiAgICBjb25zdCB4ID0gLTEwICsgaSAqIDQuNTtcbiAgICBjb25zdCByaWJMZW4gPSBpIDwgNiA/IDE1IC0gaSAqIDEuMSA6IDggLSAoaSAtIDYpICogMS41O1xuICAgIGNvbnN0IHRvcExlbiA9IDEyIC0gTWF0aC5hYnMoaSAtIDMpICogMS4yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHgsIDApO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyAyLCByaWJMZW4gKiAwLjYsIHggKyA0LCByaWJMZW4pO1xuICAgIGN0eC5tb3ZlVG8oeCwgMCk7XG4gICAgY3R4LmxpbmVUbyh4ICsgMi41LCAtdG9wTGVuKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICAvLyBTcGlueSBkb3JzYWwgZmluIHJheXNcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKC0xMCwgLTEzKTtcbiAgY3R4LmxpbmVUbygxNCwgLTE2KTtcbiAgY3R4LmxpbmVUbygxOCwgLTcpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gU3ltbWV0cmljYWwgaG9tb2NlcmNhbCB0YWlsIGZhblxuICBjdHgubGluZVdpZHRoID0gMjtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKDI4LCAwKTtcbiAgY3R4LmxpbmVUbyg0MiwgLTE1KTtcbiAgY3R4LmxpbmVUbygzOCwgMCk7XG4gIGN0eC5saW5lVG8oNDIsIDE1KTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguc3Ryb2tlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdGcm9nKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjb2xvcjogc3RyaW5nLCBhY2NlbnQ6IHN0cmluZyk6IHZvaWQge1xuICAvLyBCcm9hZCByb3VuZGVkIGFtcGhpYmlhbiBza3VsbCAodG9wLTMvNCB2aWV3KVxuICBjdHgubGluZVdpZHRoID0gMi4yO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oLTM0LCAtMik7XG4gIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKC0yNCwgLTE2LCAtMTIsIC0xMik7XG4gIGN0eC5saW5lVG8oLTEyLCA4KTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oLTI0LCAxMiwgLTM0LCAtMik7XG4gIGN0eC5zdHJva2UoKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKC0yMiwgLTYsIDMuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gU2hvcnQgc3BpbmUgKyB1cm9zdHlsZVxuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oLTEyLCAtMik7XG4gIGN0eC5saW5lVG8oMTgsIC0yKTtcbiAgY3R4LnN0cm9rZSgpO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgIGNvbnN0IHggPSAtOCArIGkgKiA1O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHgsIC02KTtcbiAgICBjdHgubGluZVRvKHgsIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIFBlbHZpYyBnaXJkbGVcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKDgsIC04KTtcbiAgY3R4LmxpbmVUbygyMiwgLTIpO1xuICBjdHgubGluZVRvKDgsIDQpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gRm91ciBqb2ludGVkIHRldHJhcG9kIGxpbWJzIChoaWdobGlnaHRlZCBpbiB3YXJtIGl2b3J5LWdvbGQpXG4gIGN0eC5zdHJva2VTdHlsZSA9IGFjY2VudDtcbiAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgLy8gRm9yZWxpbWJcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKC04LCAyKTtcbiAgY3R4LmxpbmVUbygtMTQsIDE2KTtcbiAgY3R4LmxpbmVUbygtMjIsIDIyKTtcbiAgLy8gRGlnaXRzXG4gIGN0eC5tb3ZlVG8oLTIyLCAyMik7XG4gIGN0eC5saW5lVG8oLTI4LCAyMik7XG4gIGN0eC5tb3ZlVG8oLTIyLCAyMik7XG4gIGN0eC5saW5lVG8oLTI2LCAyNyk7XG4gIGN0eC5tb3ZlVG8oLTIyLCAyMik7XG4gIGN0eC5saW5lVG8oLTE5LCAyOCk7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBQb3dlcmZ1bCBmb2xkZWQgaGluZGxpbWJcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKDIwLCAtMik7XG4gIGN0eC5saW5lVG8oMzIsIC0xNCk7XG4gIGN0eC5saW5lVG8oMTQsIDE0KTtcbiAgY3R4LmxpbmVUbygzMCwgMjIpO1xuICAvLyBMb25nIGhpbmQgdG9lc1xuICBjdHgubW92ZVRvKDMwLCAyMik7XG4gIGN0eC5saW5lVG8oMzksIDE5KTtcbiAgY3R4Lm1vdmVUbygzMCwgMjIpO1xuICBjdHgubGluZVRvKDM5LCAyNSk7XG4gIGN0eC5tb3ZlVG8oMzAsIDIyKTtcbiAgY3R4LmxpbmVUbygzNCwgMjkpO1xuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xufVxuXG5mdW5jdGlvbiBkcmF3TGl6YXJkKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjb2xvcjogc3RyaW5nLCBhY2NlbnQ6IHN0cmluZyk6IHZvaWQge1xuICAvLyBEaWFwc2lkIHNrdWxsXG4gIGN0eC5saW5lV2lkdGggPSAyLjE7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtMzksIC02KTtcbiAgY3R4LmxpbmVUbygtMjQsIC0xNCk7XG4gIGN0eC5saW5lVG8oLTE4LCAtNCk7XG4gIGN0eC5saW5lVG8oLTM4LCAtMik7XG4gIGN0eC5jbG9zZVBhdGgoKTtcbiAgY3R4LnN0cm9rZSgpO1xuICAvLyBPcmJpdCArIHRlbXBvcmFsIGZlbmVzdHJhXG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYygtMjcsIC04LCAyLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIFNpbnVvdXMgdmVydGVicmFsIHNwaW5lICYgbG9uZyB0YWlsXG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtMTgsIC02KTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMCwgLTEwLCAxNiwgLTIpO1xuICBjdHgucXVhZHJhdGljQ3VydmVUbygzMiwgNiwgNDMsIC04KTtcbiAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIFJpYmNhZ2VcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA3OyBpKyspIHtcbiAgICBjb25zdCB4ID0gLTEzICsgaSAqIDQuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4LCAtNyk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCAtIDEsIDIsIHggKyAyLCA2KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICAvLyBTcHJhd2xpbmcgcGVudGFkYWN0eWwgbGltYnNcbiAgY3R4LnN0cm9rZVN0eWxlID0gYWNjZW50O1xuICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAvLyBGb3JlbGltYlxuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oLTEyLCAtNCk7XG4gIGN0eC5saW5lVG8oLTE4LCAxMik7XG4gIGN0eC5saW5lVG8oLTI2LCAxOCk7XG4gIGN0eC5tb3ZlVG8oLTI2LCAxOCk7XG4gIGN0eC5saW5lVG8oLTMyLCAxOCk7XG4gIGN0eC5tb3ZlVG8oLTI2LCAxOCk7XG4gIGN0eC5saW5lVG8oLTI4LCAyNCk7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBIaW5kbGltYlxuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oMTQsIC0yKTtcbiAgY3R4LmxpbmVUbygxMCwgMTQpO1xuICBjdHgubGluZVRvKDIsIDIwKTtcbiAgY3R4Lm1vdmVUbygyLCAyMCk7XG4gIGN0eC5saW5lVG8oLTQsIDIxKTtcbiAgY3R4Lm1vdmVUbygyLCAyMCk7XG4gIGN0eC5saW5lVG8oMSwgMjYpO1xuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xufVxuXG5mdW5jdGlvbiBkcmF3Q3JvY29kaWxlKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjb2xvcjogc3RyaW5nLCBhY2NlbnQ6IHN0cmluZyk6IHZvaWQge1xuICAvLyBMb25nIGFybW9yZWQgZGlhcHNpZCBza3VsbCB3aXRoIGludGVybG9ja2luZyB0ZWV0aFxuICBjdHgubGluZVdpZHRoID0gMi4yO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oLTQzLCAtMik7XG4gIGN0eC5saW5lVG8oLTE4LCAtMTEpO1xuICBjdHgubGluZVRvKC0xMiwgLTIpO1xuICBjdHgubGluZVRvKC00MiwgNCk7XG4gIGN0eC5jbG9zZVBhdGgoKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIFR3aW4gdGVtcG9yYWwgZmVuZXN0cmFlICsgb3JiaXRcbiAgY3R4LnN0cm9rZVN0eWxlID0gYWNjZW50O1xuICBjdHgubGluZVdpZHRoID0gMS42O1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoLTIyLCAtNiwgMi4zLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5zdHJva2UoKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKC0xNiwgLTYsIDEuOCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gVGVldGggYWxvbmcgc25vdXRcbiAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gIGN0eC5saW5lV2lkdGggPSAxLjM7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgY29uc3QgeCA9IC00MCArIGkgKiA0LjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCwgMik7XG4gICAgY3R4LmxpbmVUbyh4ICsgMS41LCA1LjUpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIEhlYXZ5IHNwaW5lICsgb3N0ZW9kZXJtIHJpZGdlICsgcG93ZXJmdWwgdGFpbFxuICBjdHgubGluZVdpZHRoID0gMi41O1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oLTEyLCAtMyk7XG4gIGN0eC5saW5lVG8oMjAsIC0yKTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMzQsIC0xLCA0NCwgLTYpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gUmliY2FnZVxuICBjdHgubGluZVdpZHRoID0gMS43O1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDc7IGkrKykge1xuICAgIGNvbnN0IHggPSAtOCArIGkgKiA0LjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCwgLTMpO1xuICAgIGN0eC5saW5lVG8oeCArIDEsIDkpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIFN0dXJkeSBsZWdzXG4gIGN0eC5saW5lV2lkdGggPSAyLjM7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtNiwgNCk7XG4gIGN0eC5saW5lVG8oLTEyLCAxOCk7XG4gIGN0eC5saW5lVG8oLTE4LCAyMCk7XG4gIGN0eC5tb3ZlVG8oMTYsIDQpO1xuICBjdHgubGluZVRvKDEyLCAxOCk7XG4gIGN0eC5saW5lVG8oNiwgMjApO1xuICBjdHguc3Ryb2tlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdUcmljZXJhdG9wcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgY29sb3I6IHN0cmluZywgYWNjZW50OiBzdHJpbmcpOiB2b2lkIHtcbiAgLy8gSWNvbmljIGhvcm5lZCBza3VsbCAmIHN3ZWVwaW5nIGJvbnkgZnJpbGxcbiAgY3R4LnN0cm9rZVN0eWxlID0gYWNjZW50O1xuICBjdHgubGluZVdpZHRoID0gMi40O1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oLTM4LCA0KTsgLy8gYmVha1xuICBjdHgubGluZVRvKC0yNiwgLTYpOyAvLyBuYXNhbCBob3JuIGJhc2VcbiAgY3R4LmxpbmVUbygtMTIsIC0yMik7IC8vIHRvcCBvZiBmcmlsbFxuICBjdHgucXVhZHJhdGljQ3VydmVUbygtMiwgLTE2LCAtOCwgMik7IC8vIGJhY2sgb2YgZnJpbGxcbiAgY3R4LmxpbmVUbygtMjIsIDgpO1xuICBjdHguY2xvc2VQYXRoKCk7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBUaHJlZSBob3JucyFcbiAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKC0zNCwgLTEpO1xuICBjdHgubGluZVRvKC0zOSwgLTkpOyAvLyBuYXNhbCBob3JuXG4gIGN0eC5tb3ZlVG8oLTIyLCAtMTApO1xuICBjdHgubGluZVRvKC0zNiwgLTIyKTsgLy8gYnJvdyBob3JuIDFcbiAgY3R4Lm1vdmVUbygtMTksIC0xMik7XG4gIGN0eC5saW5lVG8oLTMwLCAtMjUpOyAvLyBicm93IGhvcm4gMlxuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gT3JiaXRcbiAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYygtMjIsIC00LCAyLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIEJhcnJlbCByaWJjYWdlICYgYXJjaGVkIHNwaW5lXG4gIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtOCwgLTQpO1xuICBjdHgucXVhZHJhdGljQ3VydmVUbygxMCwgLTE0LCAyNiwgLTIpO1xuICBjdHgubGluZVRvKDQyLCA2KTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIGN0eC5saW5lV2lkdGggPSAxLjc7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgY29uc3QgeCA9IC0yICsgaSAqIDQuNjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4LCAtOCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCAtIDEsIDQsIHggKyAyLCAxMCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgLy8gUGlsbGFyLWxpa2UgZGlub3NhdXIgbGVnc1xuICBjdHgubGluZVdpZHRoID0gMi41O1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oLTQsIDQpO1xuICBjdHgubGluZVRvKC02LCAyMik7XG4gIGN0eC5saW5lVG8oLTExLCAyNCk7XG4gIGN0eC5tb3ZlVG8oMjIsIDIpO1xuICBjdHgubGluZVRvKDI0LCAyMik7XG4gIGN0eC5saW5lVG8oMTksIDI0KTtcbiAgY3R4LnN0cm9rZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3VmVsb2NpcmFwdG9yKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjb2xvcjogc3RyaW5nLCBhY2NlbnQ6IHN0cmluZyk6IHZvaWQge1xuICAvLyBBZ2lsZSBiaXBlZGFsIHRoZXJvcG9kIHNrdWxsXG4gIGN0eC5saW5lV2lkdGggPSAyLjE7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtMzYsIC0xNik7XG4gIGN0eC5saW5lVG8oLTIwLCAtMjQpO1xuICBjdHgubGluZVRvKC0xNiwgLTE0KTtcbiAgY3R4LmxpbmVUbygtMzQsIC0xMSk7XG4gIGN0eC5jbG9zZVBhdGgoKTtcbiAgY3R4LnN0cm9rZSgpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoLTI0LCAtMTgsIDIuMywgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gUy1jdXJ2ZWQgbmVjaywgaG9yaXpvbnRhbCBzcGluZSAmIHN0aWZmIGNvdW50ZXJiYWxhbmNlIHRhaWxcbiAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKC0xOCwgLTE0KTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oLTEyLCAtMiwgLTQsIC00KTtcbiAgY3R4LmxpbmVUbygxNCwgLTQpO1xuICBjdHgubGluZVRvKDQyLCAtMTIpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gUmliY2FnZVxuICBjdHgubGluZVdpZHRoID0gMS42O1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgIGNvbnN0IHggPSAtNCArIGkgKiAzLjg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCwgLTQpO1xuICAgIGN0eC5saW5lVG8oeCArIDEsIDcpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIEZlYXRoZXJlZCBmb3JlbGltYiArIHF1aWxsIGZlYXRoZXJzIChnb2xkIGFjY2VudCEpXG4gIGN0eC5zdHJva2VTdHlsZSA9IGFjY2VudDtcbiAgY3R4LmxpbmVXaWR0aCA9IDIuMTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKC02LCAwKTtcbiAgY3R4LmxpbmVUbygtMTIsIDEwKTtcbiAgY3R4LmxpbmVUbygtMjAsIDYpO1xuICBjdHguc3Ryb2tlKCk7XG4gIC8vIFF1aWxsIGZlYXRoZXIgYmFyYnMgb24gZm9yZWxpbWIgJiB0YWlsIGZhblxuICBjdHgubGluZVdpZHRoID0gMS41O1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKC0xMSAtIGkgKiAyLjQsIDkgLSBpICogMC45KTtcbiAgICBjdHgubGluZVRvKC0xNCAtIGkgKiAyLjQsIDE3IC0gaSAqIDAuOCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG4gIC8vIFRhaWwgcGx1bWVcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKDMwLCAtOSk7XG4gIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDM4LCAtMjAsIDQ0LCAtMTMpO1xuICBjdHgucXVhZHJhdGljQ3VydmVUbygzOCwgLTUsIDMwLCAtOSk7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBCaXBlZGFsIHJ1bm5pbmcgbGVnIHdpdGggY3VydmVkIHNpY2tsZSBjbGF3IVxuICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKDEwLCAtMik7XG4gIGN0eC5saW5lVG8oNCwgMTIpO1xuICBjdHgubGluZVRvKDE0LCAyMik7XG4gIGN0eC5saW5lVG8oMiwgMjYpO1xuICAvLyBSYWlzZWQgc2lja2xlIGNsYXdcbiAgY3R4Lm1vdmVUbyg0LCAyNSk7XG4gIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKC0yLCAxOSwgLTUsIDI0KTtcbiAgY3R4LnN0cm9rZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3RWFnbGUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGNvbG9yOiBzdHJpbmcsIGFjY2VudDogc3RyaW5nKTogdm9pZCB7XG4gIC8vIEhvb2tlZCByYXB0b3IgYmVhayAmIGF2aWFuIHNrdWxsXG4gIGN0eC5saW5lV2lkdGggPSAyLjE7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtMzYsIC0xMik7XG4gIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKC0zMSwgLTIyLCAtMjAsIC0yMCk7XG4gIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKC0xNiwgLTE0LCAtMjIsIC0xMCk7XG4gIGN0eC5saW5lVG8oLTMyLCAtMTApO1xuICBjdHgucXVhZHJhdGljQ3VydmVUbygtMzQsIC03LCAtMzYsIC0xMik7XG4gIGN0eC5zdHJva2UoKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKC0yNSwgLTE2LCAyLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIEN1cnZlZCBuZWNrICYgc3BpbmVcbiAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKC0yMCwgLTEyKTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oLTEyLCAtMiwgLTIsIC0yKTtcbiAgY3R4LmxpbmVUbygxOCwgNCk7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBQcm9taW5lbnQga2VlbGVkIHN0ZXJudW0gKGhpZ2hsaWdodGVkIGluIGdvbGQhKVxuICBjdHguc3Ryb2tlU3R5bGUgPSBhY2NlbnQ7XG4gIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtMTAsIDQpO1xuICBjdHgucXVhZHJhdGljQ3VydmVUbygtMiwgMTgsIDEyLCAxMCk7XG4gIGN0eC5saW5lVG8oOCwgMik7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBIb21vbG9nb3VzIHdpbmcgYm9uZXMgKGh1bWVydXMsIHJhZGl1cy91bG5hLCBmdXNlZCBoYW5kKSArIHByaW1hcnkgZmVhdGhlcnNcbiAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtNCwgLTIpO1xuICBjdHgubGluZVRvKDYsIC0xOCk7XG4gIGN0eC5saW5lVG8oMjYsIC0yNCk7XG4gIGN0eC5saW5lVG8oMzgsIC0xNik7XG4gIGN0eC5zdHJva2UoKTtcbiAgLy8gUHJpbWFyeSB2YW5lZCBmbGlnaHQgZmVhdGhlcnNcbiAgY3R4LnN0cm9rZVN0eWxlID0gYWNjZW50O1xuICBjdHgubGluZVdpZHRoID0gMS41O1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgIGNvbnN0IGJ4ID0gNiArIGkgKiA1LjY7XG4gICAgY29uc3QgYnkgPSAtMTggLSAoaSA8IDMgPyBpICogMiA6ICg1IC0gaSkgKiAyKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhieCwgYnkpO1xuICAgIGN0eC5saW5lVG8oYnggKyA2LCBieSArIDE2KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICAvLyBUYWxvbnMgJiB0YWlsIGZhblxuICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyg4LCA4KTtcbiAgY3R4LmxpbmVUbyg0LCAyMik7XG4gIGN0eC5saW5lVG8oLTIsIDI2KTtcbiAgY3R4Lm1vdmVUbyg0LCAyMik7XG4gIGN0eC5saW5lVG8oOCwgMjYpO1xuICAvLyBUYWlsIGZlYXRoZXJzXG4gIGN0eC5tb3ZlVG8oMTgsIDQpO1xuICBjdHgubGluZVRvKDM2LCAxMik7XG4gIGN0eC5tb3ZlVG8oMTgsIDQpO1xuICBjdHgubGluZVRvKDM0LCAxOCk7XG4gIGN0eC5zdHJva2UoKTtcbn1cblxuZnVuY3Rpb24gZHJhd0JhdChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgY29sb3I6IHN0cmluZywgYWNjZW50OiBzdHJpbmcpOiB2b2lkIHtcbiAgLy8gU21hbGwgbWFtbWFsaWFuIHNrdWxsIHdpdGggZWFycyAmIHNwaW5lXG4gIGN0eC5saW5lV2lkdGggPSAyLjE7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYygwLCAtMTQsIDYuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguc3Ryb2tlKCk7XG4gIC8vIEVhcnNcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKC00LCAtMTkpO1xuICBjdHgubGluZVRvKC03LCAtMjcpO1xuICBjdHgubGluZVRvKC0xLCAtMjEpO1xuICBjdHgubW92ZVRvKDQsIC0xOSk7XG4gIGN0eC5saW5lVG8oNywgLTI3KTtcbiAgY3R4LmxpbmVUbygxLCAtMjEpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gQmFja2JvbmUgJiByaWJjYWdlXG4gIGN0eC5saW5lV2lkdGggPSAyLjM7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygwLCAtNyk7XG4gIGN0eC5saW5lVG8oMCwgMTYpO1xuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgY29uc3QgeSA9IC0zICsgaSAqIDQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oLTUsIHkpO1xuICAgIGN0eC5saW5lVG8oNSwgeSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgLy8gSG9tb2xvZ291cyBtYW1tYWxpYW4gd2luZyBib25lcyAoaHVtZXJ1cywgZm9yZWFybSwgYW5kIDQgZWxvbmdhdGVkIGZpbmdlcnMhKVxuICBmb3IgKGNvbnN0IGRpciBvZiBbLTEsIDFdKSB7XG4gICAgLy8gVXBwZXIgYXJtICsgZm9yZWFybVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oZGlyICogMywgLTUpO1xuICAgIGN0eC5saW5lVG8oZGlyICogMTQsIC0xMCk7XG4gICAgY3R4LmxpbmVUbyhkaXIgKiAyNiwgLTE2KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBUaHVtYiBjbGF3XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhkaXIgKiAyNiwgLTE2KTtcbiAgICBjdHgubGluZVRvKGRpciAqIDI4LCAtMjIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEVsb25nYXRlZCBmaW5nZXIgYm9uZXMgKGhpZ2hsaWdodGVkIGluIGdvbGQgdG8gc2hvdyBob21vbG9neSEpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYWNjZW50O1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgY29uc3QgdGlwczogW251bWJlciwgbnVtYmVyXVtdID0gW1xuICAgICAgW2RpciAqIDQyLCAtMTBdLFxuICAgICAgW2RpciAqIDM5LCA0XSxcbiAgICAgIFtkaXIgKiAyOCwgMTJdLFxuICAgICAgW2RpciAqIDE2LCAxNF0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFt0eCwgdHldIG9mIHRpcHMpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oZGlyICogMjYsIC0xNik7XG4gICAgICBjdHgubGluZVRvKHR4LCB0eSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gU2NhbGxvcGVkIHdpbmcgbWVtYnJhbmUgY29udG91clxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NCwgMjM5LCAyMzAsIDAuNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGRpciAqIDQyLCAtMTApO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGRpciAqIDM2LCAtMiwgZGlyICogMzksIDQpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGRpciAqIDMxLCA2LCBkaXIgKiAyOCwgMTIpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGRpciAqIDIwLCAxMCwgZGlyICogMTYsIDE0KTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhkaXIgKiA5LCAxMywgZGlyICogNSwgMTgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIEhpbmQgZmVldFxuICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKC00LCAxNik7XG4gIGN0eC5saW5lVG8oLTYsIDI1KTtcbiAgY3R4Lm1vdmVUbyg0LCAxNik7XG4gIGN0eC5saW5lVG8oNiwgMjUpO1xuICBjdHguc3Ryb2tlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdEcmFnb25mbHkoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGNvbG9yOiBzdHJpbmcsIGFjY2VudDogc3RyaW5nKTogdm9pZCB7XG4gIC8vIFNlZ21lbnRlZCBhcnRocm9wb2QgZXhvc2tlbGV0b24gKE5PIGludGVybmFsIGJvbmVzISlcbiAgY3R4LmxpbmVXaWR0aCA9IDIuMTtcbiAgLy8gQ29tcG91bmQgZXllcyBoZWFkXG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYygtMywgLTI0LCAzLjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmFyYygzLCAtMjQsIDMuOCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gQ2hpdGlub3VzIHRob3JheFxuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5lbGxpcHNlKDAsIC0xMiwgNSwgNywgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gTG9uZyBzZWdtZW50ZWQgYWJkb21lblxuICBjdHgubGluZVdpZHRoID0gMS45O1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgIGNvbnN0IHkgPSAtMyArIGkgKiA1LjI7XG4gICAgY3R4LnN0cm9rZVJlY3QoLTIuNCwgeSwgNC44LCA0LjIpO1xuICB9XG5cbiAgLy8gRm91ciBjaGl0aW5vdXMgdmVpbmVkIGluc2VjdCB3aW5ncyAobm8gYm9uZXNcdTIwMTRmaW5lIGNyb3NzLXZlaW5zISlcbiAgZm9yIChjb25zdCBkaXIgb2YgWy0xLCAxXSkge1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjk7XG4gICAgLy8gRm9yZXdpbmdcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhkaXIgKiA0LCAtMTUpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGRpciAqIDI4LCAtMjQsIGRpciAqIDQyLCAtMTYpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGRpciAqIDMwLCAtOSwgZGlyICogNCwgLTEyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgLy8gSGluZHdpbmdcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhkaXIgKiA0LCAtMTEpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGRpciAqIDI2LCAtOCwgZGlyICogMzgsIDApO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGRpciAqIDI0LCA1LCBkaXIgKiA0LCAtOCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQ2hpdGluIHdpbmcgdmVpbnMgKGFtYmVyIGFjY2VudCB0byBoaWdobGlnaHQgbm9uLWJvbnkgc3RydWN0dXJlKVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IGFjY2VudDtcbiAgICBjdHgubGluZVdpZHRoID0gMS4xO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGRpciAqIDYsIC0xNCk7XG4gICAgY3R4LmxpbmVUbyhkaXIgKiAzOCwgLTE2KTtcbiAgICBjdHgubW92ZVRvKGRpciAqIDYsIC0xMCk7XG4gICAgY3R4LmxpbmVUbyhkaXIgKiAzNCwgLTEpO1xuICAgIGZvciAobGV0IHYgPSAxOyB2IDw9IDM7IHYrKykge1xuICAgICAgY3R4Lm1vdmVUbyhkaXIgKiAoMTAgKyB2ICogNyksIC0xOCk7XG4gICAgICBjdHgubGluZVRvKGRpciAqICg5ICsgdiAqIDcpLCAtMTIpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTUEVDSU1FTlMsIFRSQUlUUyB9IGZyb20gJy4uL2RhdGEvYmlvbG9neSc7XG5pbXBvcnQgdHlwZSB7IEJvYXJkRXZhbHVhdGlvbiB9IGZyb20gJy4uL2dhbWUvcGFyc2ltb255JztcbmltcG9ydCB7IGdldEVmZmVjdGl2ZVNwZWNpbWVuLCBnZXRFZmZlY3RpdmVUcmFpdCB9IGZyb20gJy4uL2dhbWUvcGFyc2ltb255JztcbmltcG9ydCB0eXBlIHtcbiAgRHJhZ1BheWxvYWQsXG4gIEhhc2hNYXJrU2xvdCxcbiAgTGV2ZWxEZWYsXG4gIFNlbGVjdGVkSXRlbSxcbiAgU3BlY2ltZW5JZCxcbiAgVGlwU2xvdCxcbiAgVHJhaXRJZCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgZHJhd0Zvc3NpbERpYWdyYW0gfSBmcm9tICcuL2Zvc3NpbEFydCc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBSaW5nUHVsc2Uge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQm9hcmRSZWN0IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFJlbmRlclN0YXRlIHtcbiAgbGV2ZWw6IExldmVsRGVmO1xuICBwbGFjZWRUcmFpdHM6IFJlY29yZDxzdHJpbmcsIFRyYWl0SWQ+O1xuICBwbGFjZWRTcGVjaW1lbnM6IFJlY29yZDxzdHJpbmcsIFNwZWNpbWVuSWQ+O1xuICBldmFsdWF0aW9uOiBCb2FyZEV2YWx1YXRpb247XG4gIGhvdmVyZWRIYXNoSWQ6IHN0cmluZyB8IG51bGw7XG4gIGhvdmVyZWRUaXBJZDogc3RyaW5nIHwgbnVsbDtcbiAgYWN0aXZlSW5oZXJpdGFuY2VIYXNoSWQ6IHN0cmluZyB8IG51bGw7XG4gIGhpbnRTbG90SWQ6IHN0cmluZyB8IG51bGw7XG4gIHNlbGVjdGVkOiBTZWxlY3RlZEl0ZW0gfCBudWxsO1xuICBkcmFnOiBEcmFnUGF5bG9hZCB8IG51bGw7XG4gIHRpbWU6IG51bWJlcjtcbiAgdmljdG9yeUFuaW06IG51bWJlcjsgLy8gMC4uMSB3aGVuIGxldmVsIGNvbXBsZXRlXG4gIHBhcnRpY2xlczogUGFydGljbGVbXTtcbiAgcmluZ3M6IFJpbmdQdWxzZVtdO1xufVxuXG5leHBvcnQgY2xhc3MgQm9hcmRSZW5kZXJlciB7XG4gIHByaXZhdGUgYmdJbWFnZTogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgZHVzdDogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHdpZHRoID0gOTYwO1xuICBwcml2YXRlIGhlaWdodCA9IDU0MDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgcmVhZG9ubHkgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuaW5pdER1c3QoKTtcbiAgICB0aGlzLmxvYWRCYWNrZ3JvdW5kKCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRCYWNrZ3JvdW5kKCk6IHZvaWQge1xuICAgIGNvbnN0IGltZyA9IG5ldyBJbWFnZSgpO1xuICAgIGltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJnSW1hZ2UgPSBpbWc7XG4gICAgICB0aGlzLmJnTG9hZGVkID0gdHJ1ZTtcbiAgICB9O1xuICAgIGltZy5zcmMgPSAnYXNzZXRzL2JhY2tncm91bmRzL211c2V1bV9zbGF0ZS5wbmcnO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0RHVzdCgpOiB2b2lkIHtcbiAgICB0aGlzLmR1c3QgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIHRoaXMuZHVzdC5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgcjogMC44ICsgTWF0aC5yYW5kb20oKSAqIDEuNixcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDA4LFxuICAgICAgICB2eTogLTAuMDA0IC0gTWF0aC5yYW5kb20oKSAqIDAuMDA3LFxuICAgICAgICBhbHBoYTogMC4wOCArIE1hdGgucmFuZG9tKCkgKiAwLjE4LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc2l6ZShjc3NXOiBudW1iZXIsIGNzc0g6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMDAsIE1hdGguZmxvb3IoY3NzVykpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMjIwLCBNYXRoLmZsb29yKGNzc0gpKTtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2l6ZSgpOiB7IHdpZHRoOiBudW1iZXI7IGhlaWdodDogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7IHdpZHRoOiB0aGlzLndpZHRoLCBoZWlnaHQ6IHRoaXMuaGVpZ2h0IH07XG4gIH1cblxuICBwdWJsaWMgZ2V0Qm9hcmRSZWN0KCk6IEJvYXJkUmVjdCB7XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMuaGVpZ2h0IDwgMzQwIHx8IHRoaXMud2lkdGggPCA2ODA7XG4gICAgY29uc3QgcGFkWCA9IGNvbXBhY3QgPyBNYXRoLm1heCgyNCwgdGhpcy53aWR0aCAqIDAuMDQpIDogTWF0aC5tYXgoNDAsIHRoaXMud2lkdGggKiAwLjA1NSk7XG4gICAgY29uc3QgcGFkVG9wID0gY29tcGFjdCA/IDE4IDogMjY7XG4gICAgY29uc3QgcGFkQm90dG9tID0gY29tcGFjdCA/IDE4IDogMjY7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHBhZFgsXG4gICAgICB5OiBwYWRUb3AsXG4gICAgICB3OiBNYXRoLm1heCgyMjAsIHRoaXMud2lkdGggLSBwYWRYICogMiksXG4gICAgICBoOiBNYXRoLm1heCgxNjAsIHRoaXMuaGVpZ2h0IC0gcGFkVG9wIC0gcGFkQm90dG9tKSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHRvU2NyZWVuKG54OiBudW1iZXIsIG55OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHIgPSB0aGlzLmdldEJvYXJkUmVjdCgpO1xuICAgIHJldHVybiB7XG4gICAgICB4OiByLnggKyBueCAqIHIudyxcbiAgICAgIHk6IHIueSArIG55ICogci5oLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZ2V0VGlwQ2FyZFNpemUodGlwQ291bnQ6IG51bWJlcik6IHsgdzogbnVtYmVyOyBoOiBudW1iZXIgfSB7XG4gICAgY29uc3QgciA9IHRoaXMuZ2V0Qm9hcmRSZWN0KCk7XG4gICAgY29uc3QgbWF4U2xvdFcgPSAoci53IC8gTWF0aC5tYXgoNCwgdGlwQ291bnQpKSAqIDAuODQ7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDkyLCBNYXRoLm1pbigxNDgsIG1heFNsb3RXKSk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDc2LCBNYXRoLm1pbigxMTgsIHIuaCAqIDAuMjcpKTtcbiAgICByZXR1cm4geyB3LCBoIH07XG4gIH1cblxuICBwdWJsaWMgaGl0VGVzdEhhc2hTbG90KGxldmVsOiBMZXZlbERlZiwgcHg6IG51bWJlciwgcHk6IG51bWJlcik6IEhhc2hNYXJrU2xvdCB8IG51bGwge1xuICAgIGNvbnN0IGhpdFJhZGl1cyA9IE1hdGgubWF4KDI4LCBNYXRoLm1pbig0NCwgdGhpcy53aWR0aCAqIDAuMDQpKTtcbiAgICBmb3IgKGNvbnN0IGggb2YgbGV2ZWwuaGFzaFNsb3RzKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy50b1NjcmVlbihoLngsIGgueSk7XG4gICAgICBjb25zdCBkeCA9IHB4IC0gcC54O1xuICAgICAgY29uc3QgZHkgPSBweSAtIHAueTtcbiAgICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA8PSBoaXRSYWRpdXMgKiBoaXRSYWRpdXMpIHtcbiAgICAgICAgcmV0dXJuIGg7XG4gICAgICB9XG4gICAgICAvLyBBbHNvIGFsbG93IGhpdHRpbmcgdGhlIHRyYWl0IGxhYmVsIHBpbGwgYmVzaWRlIHRoZSBoYXNoLW1hcmtcbiAgICAgIGNvbnN0IHBpbGwgPSB0aGlzLmdldEhhc2hQaWxsUmVjdChoKTtcbiAgICAgIGlmIChcbiAgICAgICAgcHggPj0gcGlsbC54IC0gNiAmJlxuICAgICAgICBweCA8PSBwaWxsLnggKyBwaWxsLncgKyA2ICYmXG4gICAgICAgIHB5ID49IHBpbGwueSAtIDYgJiZcbiAgICAgICAgcHkgPD0gcGlsbC55ICsgcGlsbC5oICsgNlxuICAgICAgKSB7XG4gICAgICAgIHJldHVybiBoO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBoaXRUZXN0VGlwU2xvdChsZXZlbDogTGV2ZWxEZWYsIHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiBUaXBTbG90IHwgbnVsbCB7XG4gICAgY29uc3QgeyB3LCBoIH0gPSB0aGlzLmdldFRpcENhcmRTaXplKGxldmVsLnRpcFNsb3RzLmxlbmd0aCk7XG4gICAgZm9yIChjb25zdCB0IG9mIGxldmVsLnRpcFNsb3RzKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy50b1NjcmVlbih0LngsIHQueSk7XG4gICAgICBpZiAoXG4gICAgICAgIHB4ID49IHAueCAtIHcgLyAyIC0gNCAmJlxuICAgICAgICBweCA8PSBwLnggKyB3IC8gMiArIDQgJiZcbiAgICAgICAgcHkgPj0gcC55IC0gaCAvIDIgLSA0ICYmXG4gICAgICAgIHB5IDw9IHAueSArIGggLyAyICsgNFxuICAgICAgKSB7XG4gICAgICAgIHJldHVybiB0O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBoaXRUZXN0VGlwSW5zcGVjdEJhZGdlKGxldmVsOiBMZXZlbERlZiwgcHg6IG51bWJlciwgcHk6IG51bWJlcik6IFRpcFNsb3QgfCBudWxsIHtcbiAgICBjb25zdCB7IHcsIGggfSA9IHRoaXMuZ2V0VGlwQ2FyZFNpemUobGV2ZWwudGlwU2xvdHMubGVuZ3RoKTtcbiAgICBmb3IgKGNvbnN0IHQgb2YgbGV2ZWwudGlwU2xvdHMpIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnRvU2NyZWVuKHQueCwgdC55KTtcbiAgICAgIGNvbnN0IGJ4ID0gcC54ICsgdyAvIDIgLSAxMztcbiAgICAgIGNvbnN0IGJ5ID0gcC55IC0gaCAvIDIgKyAxMztcbiAgICAgIGNvbnN0IGR4ID0gcHggLSBieDtcbiAgICAgIGNvbnN0IGR5ID0gcHkgLSBieTtcbiAgICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA8PSAxNiAqIDE2KSB7XG4gICAgICAgIHJldHVybiB0O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0SGFzaFBpbGxSZWN0KGg6IEhhc2hNYXJrU2xvdCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHc6IG51bWJlcjsgaDogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHAgPSB0aGlzLnRvU2NyZWVuKGgueCwgaC55KTtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy53aWR0aCA8IDc2MCB8fCB0aGlzLmhlaWdodCA8IDM2MDtcbiAgICBjb25zdCBwaWxsVyA9IGNvbXBhY3QgPyAxMTYgOiAxNDQ7XG4gICAgY29uc3QgcGlsbEggPSBjb21wYWN0ID8gMjQgOiAyODtcbiAgICBjb25zdCBnYXAgPSBjb21wYWN0ID8gMTIgOiAxNjtcbiAgICBsZXQgeCA9IGgubGFiZWxTaWRlID09PSAncmlnaHQnID8gcC54ICsgZ2FwIDogcC54IC0gZ2FwIC0gcGlsbFc7XG4gICAgeCA9IE1hdGgubWF4KDE4LCBNYXRoLm1pbih0aGlzLndpZHRoIC0gcGlsbFcgLSAxOCwgeCkpO1xuICAgIGNvbnN0IHkgPSBwLnkgLSBwaWxsSCAvIDI7XG4gICAgcmV0dXJuIHsgeCwgeSwgdzogcGlsbFcsIGg6IHBpbGxIIH07XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlRHVzdChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZHVzdCkge1xuICAgICAgbS54ICs9IG0udnggKiBkdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogZHQ7XG4gICAgICBpZiAobS55IDwgLTAuMDIpIHtcbiAgICAgICAgbS55ID0gMS4wMjtcbiAgICAgICAgbS54ID0gTWF0aC5yYW5kb20oKTtcbiAgICAgIH1cbiAgICAgIGlmIChtLnggPCAtMC4wMikgbS54ID0gMS4wMjtcbiAgICAgIGlmIChtLnggPiAxLjAyKSBtLnggPSAtMC4wMjtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHN0YXRlOiBSZW5kZXJTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICB0aGlzLmRyYXdCYWNrZHJvcChjdHgsIHN0YXRlLnRpbWUpO1xuICAgIHRoaXMuZHJhd011c2V1bUZyYW1lKGN0eCwgc3RhdGUpO1xuICAgIHRoaXMuZHJhd0NsYWRvZ3JhbUVkZ2VzKGN0eCwgc3RhdGUpO1xuICAgIHRoaXMuZHJhd0hhc2hNYXJrcyhjdHgsIHN0YXRlKTtcbiAgICB0aGlzLmRyYXdUaXBOb2RlcyhjdHgsIHN0YXRlKTtcbiAgICB0aGlzLmRyYXdQYXJ0aWNsZXNBbmRSaW5ncyhjdHgsIHN0YXRlKTtcbiAgICBpZiAoc3RhdGUuZHJhZyAmJiBzdGF0ZS5kcmFnLmlzRHJhZ2dpbmcpIHtcbiAgICAgIHRoaXMuZHJhd0RyYWdHaG9zdChjdHgsIHN0YXRlLmRyYWcpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWNrZHJvcChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdGltZTogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gRGVlcCBmb3Jlc3QtZ3JlZW4gc2xhdGUgYmFzZVxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjQ4LFxuICAgICAgMjAsXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjc1LFxuICAgICk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyMxQjM0MkInKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnIzEwMjExQicpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICAvLyBEcmF3IGdlbmVyYXRlZCBtdXNldW0gc2xhdGUgdGV4dHVyZSBjb3ZlcmluZyBjYW52YXMgY2xlYW5seVxuICAgIGlmICh0aGlzLmJnTG9hZGVkICYmIHRoaXMuYmdJbWFnZSkge1xuICAgICAgY29uc3QgaW1nID0gdGhpcy5iZ0ltYWdlO1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh0aGlzLndpZHRoIC8gaW1nLndpZHRoLCB0aGlzLmhlaWdodCAvIGltZy5oZWlnaHQpO1xuICAgICAgY29uc3QgZHcgPSBpbWcud2lkdGggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGRoID0gaW1nLmhlaWdodCAqIHNjYWxlO1xuICAgICAgY29uc3QgZHggPSAodGhpcy53aWR0aCAtIGR3KSAvIDI7XG4gICAgICBjb25zdCBkeSA9ICh0aGlzLmhlaWdodCAtIGRoKSAvIDI7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC44ODtcbiAgICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCBkeCwgZHksIGR3LCBkaCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBmbG9hdGluZyBtdXNldW0gZHVzdCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3QpIHtcbiAgICAgIGNvbnN0IHR3aW5rbGUgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRpbWUgKiAxLjQgKyBtLnBoYXNlKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMzIsIDIwMiwgMTIyLCAkeyhtLmFscGhhICogdHdpbmtsZSkudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMobS54ICogdGhpcy53aWR0aCwgbS55ICogdGhpcy5oZWlnaHQsIG0uciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdNdXNldW1GcmFtZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgaW5zZXQgPSAxMDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIwMCwgMTYyLCA4MywgMC4yOCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LnN0cm9rZVJlY3QoaW5zZXQsIGluc2V0LCB0aGlzLndpZHRoIC0gaW5zZXQgKiAyLCB0aGlzLmhlaWdodCAtIGluc2V0ICogMik7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMDAsIDE2MiwgODMsIDAuMTIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc3Ryb2tlUmVjdChpbnNldCArIDUsIGluc2V0ICsgNSwgdGhpcy53aWR0aCAtIChpbnNldCArIDUpICogMiwgdGhpcy5oZWlnaHQgLSAoaW5zZXQgKyA1KSAqIDIpO1xuXG4gICAgLy8gU3VidGxlIFwiQ09NTU9OIEFOQ0VTVE9SXCIgbGFiZWwgbmVhciByb290XG4gICAgaWYgKHN0YXRlLmxldmVsLmVkZ2VzLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IHJvb3RQdCA9IHRoaXMudG9TY3JlZW4oc3RhdGUubGV2ZWwuZWRnZXNbMF0uZnJvbS54LCBzdGF0ZS5sZXZlbC5lZGdlc1swXS5mcm9tLnkpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIwMCwgMTYyLCA4MywgMC43OCknO1xuICAgICAgY3R4LmZvbnQgPSAnNjAwIDExcHggXCJWYXJlbGFSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICAgIGN0eC5maWxsVGV4dCgnQ09NTU9OIEFOQ0VTVE9SJywgcm9vdFB0LngsIE1hdGgubWluKHRoaXMuaGVpZ2h0IC0gMjAsIHJvb3RQdC55ICsgOCkpO1xuXG4gICAgICAvLyBSb290IGJyYXNzIG5vZGVcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocm9vdFB0LngsIHJvb3RQdC55LCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0M4QTI1Myc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2xhZG9ncmFtRWRnZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBSZW5kZXJTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZUhhc2hJZCA9IHN0YXRlLmFjdGl2ZUluaGVyaXRhbmNlSGFzaElkO1xuICAgIGNvbnN0IHZpY3RvcnlHbG93ID0gc3RhdGUudmljdG9yeUFuaW0gPiAwO1xuICAgIGNvbnN0IHRpcFNpemUgPSB0aGlzLmdldFRpcENhcmRTaXplKHN0YXRlLmxldmVsLnRpcFNsb3RzLmxlbmd0aCk7XG5cbiAgICAvLyBGaXJzdCBwYXNzOiBiYXNlIGl2b3J5LXNsYXRlIGJyYW5jaGVzXG4gICAgZm9yIChjb25zdCBlZGdlIG9mIHN0YXRlLmxldmVsLmVkZ2VzKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy50b1NjcmVlbihlZGdlLmZyb20ueCwgZWRnZS5mcm9tLnkpO1xuICAgICAgY29uc3QgYiA9IHRoaXMudG9TY3JlZW4oZWRnZS50by54LCBlZGdlLnRvLnkpO1xuXG4gICAgICAvLyBJZiB0aGlzIGVkZ2UgdGVybWluYXRlcyBhdCBhIHRpcCBjYXJkLCBjb25uZWN0IGNsZWFubHkgdG8gdGhlIGJvdHRvbSBicmFzcyBwaW5cbiAgICAgIGNvbnN0IGlzVGlwRWRnZSA9IHN0YXRlLmxldmVsLnRpcFNsb3RzLnNvbWUoXG4gICAgICAgICh0KSA9PiBNYXRoLmFicyh0LnggLSBlZGdlLnRvLngpIDwgMC4wMDUgJiYgTWF0aC5hYnModC55IC0gZWRnZS50by55KSA8IDAuMDA1LFxuICAgICAgKTtcbiAgICAgIGNvbnN0IGJ4ID0gYi54O1xuICAgICAgY29uc3QgYnkgPSBpc1RpcEVkZ2UgPyBiLnkgKyB0aXBTaXplLmggLyAyIDogYi55O1xuXG4gICAgICBjb25zdCBpc0luaGVyaXRlZCA9IGFjdGl2ZUhhc2hJZCAhPT0gbnVsbCAmJiBlZGdlLmluaGVyaXRlZEZyb21IYXNoSWRzLmluY2x1ZGVzKGFjdGl2ZUhhc2hJZCk7XG5cbiAgICAgIC8vIFNvZnQgZHJvcCBzaGFkb3dcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGEueCwgYS55KTtcbiAgICAgIGN0eC5saW5lVG8oYngsIGJ5KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDUsIDE0LCAxMCwgMC41NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDc7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIE1haW4gYnJhbmNoIGxpbmVcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oYS54LCBhLnkpO1xuICAgICAgY3R4LmxpbmVUbyhieCwgYnkpO1xuICAgICAgaWYgKHZpY3RvcnlHbG93KSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRjNENzhCJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDQuMjtcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMjMyLCAyMDIsIDEyMiwgMC43NSknO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDE0O1xuICAgICAgfSBlbHNlIGlmIChpc0luaGVyaXRlZCkge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0U4Q0E3QSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSA0LjI7XG4gICAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDIzMiwgMjAyLCAxMjIsIDAuNjUpJztcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxMjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NCwgMjM5LCAyMzAsIDAuNjIpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuMjtcbiAgICAgIH1cbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgdXB3YXJkIGVuZXJneSBmbG93IGRhc2ggd2hlbiBsaXZlIGluaGVyaXRhbmNlIGhpZ2hsaWdodCBpcyBhY3RpdmVcbiAgICAgIGlmIChpc0luaGVyaXRlZCB8fCB2aWN0b3J5R2xvdykge1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhhLngsIGEueSk7XG4gICAgICAgIGN0eC5saW5lVG8oYngsIGJ5KTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gdmljdG9yeUdsb3cgPyAnI0ZGRjlFOCcgOiAncmdiYSgxMzgsIDI0MCwgMTkwLCAwLjg1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzcsIDEzXSk7XG4gICAgICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IC1zdGF0ZS50aW1lICogNDI7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gSW50ZXJuYWwgYnJhbmNoaW5nIG5vZGVzIChicmFzcyByaXZldHMpXG4gICAgY29uc3QgZHJhd25Ob2RlcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgIGZvciAoY29uc3QgZWRnZSBvZiBzdGF0ZS5sZXZlbC5lZGdlcykge1xuICAgICAgY29uc3Qga2V5ID0gYCR7ZWRnZS5mcm9tLngudG9GaXhlZCgzKX0sJHtlZGdlLmZyb20ueS50b0ZpeGVkKDMpfWA7XG4gICAgICBpZiAoZHJhd25Ob2Rlcy5oYXMoa2V5KSkgY29udGludWU7XG4gICAgICBkcmF3bk5vZGVzLmFkZChrZXkpO1xuICAgICAgY29uc3QgcHQgPSB0aGlzLnRvU2NyZWVuKGVkZ2UuZnJvbS54LCBlZGdlLmZyb20ueSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwdC54LCBwdC55LCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzEzMjYxRic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNDOEEyNTMnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0hhc2hNYXJrcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgeyBsZXZlbCwgcGxhY2VkVHJhaXRzLCBldmFsdWF0aW9uLCBob3ZlcmVkSGFzaElkLCBoaW50U2xvdElkLCBzZWxlY3RlZCwgZHJhZywgdGltZSB9ID1cbiAgICAgIHN0YXRlO1xuXG4gICAgZm9yIChjb25zdCBoIG9mIGxldmVsLmhhc2hTbG90cykge1xuICAgICAgY29uc3QgcCA9IHRoaXMudG9TY3JlZW4oaC54LCBoLnkpO1xuICAgICAgY29uc3QgZWZmZWN0aXZlVHJhaXQgPSBnZXRFZmZlY3RpdmVUcmFpdChsZXZlbCwgaC5pZCwgcGxhY2VkVHJhaXRzKTtcbiAgICAgIGNvbnN0IHN0YXR1cyA9IGV2YWx1YXRpb24uaGFzaFN0YXR1c1toLmlkXSA/PyAnZW1wdHknO1xuICAgICAgY29uc3QgaXNIb3ZlcmVkID0gaG92ZXJlZEhhc2hJZCA9PT0gaC5pZDtcbiAgICAgIGNvbnN0IGlzSGludGVkID0gaGludFNsb3RJZCA9PT0gaC5pZDtcbiAgICAgIGNvbnN0IGlzQWNjZXB0aW5nVHJhaXQgPVxuICAgICAgICAhaC5maXhlZFRyYWl0ICYmXG4gICAgICAgICgoc2VsZWN0ZWQgJiYgc2VsZWN0ZWQua2luZCA9PT0gJ3RyYWl0JykgfHwgKGRyYWcgJiYgZHJhZy5pc0RyYWdnaW5nICYmIGRyYWcua2luZCA9PT0gJ3RyYWl0JykpO1xuXG4gICAgICAvLyBQZXJwZW5kaWN1bGFyIGhhc2gtbWFyayB0aWNrIGFjcm9zcyB0aGUgY2xhZG9ncmFtIGJyYW5jaFxuICAgICAgY29uc3QgcGVycEFuZ2xlID0gaC5icmFuY2hBbmdsZSArIE1hdGguUEkgLyAyO1xuICAgICAgY29uc3QgaGFsZlRpY2sgPSAxMjtcbiAgICAgIGNvbnN0IHR4MSA9IHAueCArIE1hdGguY29zKHBlcnBBbmdsZSkgKiBoYWxmVGljaztcbiAgICAgIGNvbnN0IHR5MSA9IHAueSArIE1hdGguc2luKHBlcnBBbmdsZSkgKiBoYWxmVGljaztcbiAgICAgIGNvbnN0IHR4MiA9IHAueCAtIE1hdGguY29zKHBlcnBBbmdsZSkgKiBoYWxmVGljaztcbiAgICAgIGNvbnN0IHR5MiA9IHAueSAtIE1hdGguc2luKHBlcnBBbmdsZSkgKiBoYWxmVGljaztcblxuICAgICAgY3R4LnNhdmUoKTtcblxuICAgICAgLy8gUHVsc2luZyBoaW50IG9yIGRyb3AtdGFyZ2V0IGhhbG9cbiAgICAgIGlmIChpc0hpbnRlZCB8fCAoaXNBY2NlcHRpbmdUcmFpdCAmJiBzdGF0dXMgIT09ICd2YWxpZCcpKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGltZSAqIDUuMik7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwLngsIHAueSwgMTcgKyBwdWxzZSAqIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNIaW50ZWRcbiAgICAgICAgICA/IGByZ2JhKDI1NSwgMjI0LCAxMzAsICR7KDAuNDUgKyBwdWxzZSAqIDAuNSkudG9GaXhlZCgyKX0pYFxuICAgICAgICAgIDogYHJnYmEoMjAwLCAxNjIsIDgzLCAkeygwLjI1ICsgcHVsc2UgKiAwLjM1KS50b0ZpeGVkKDIpfSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gaXNIaW50ZWQgPyAyLjggOiAxLjg7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cblxuICAgICAgLy8gSGFzaC1tYXJrIGJhclxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh0eDEsIHR5MSk7XG4gICAgICBjdHgubGluZVRvKHR4MiwgdHkyKTtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc0hvdmVyZWQgPyA1LjUgOiA0LjU7XG4gICAgICBpZiAoc3RhdHVzID09PSAndmFsaWQnKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGguZml4ZWRUcmFpdCA/ICcjQjdDOEJDJyA6ICcjRThDQTdBJztcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMjMyLCAyMDIsIDEyMiwgMC42NSknO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgICAgfSBlbHNlIGlmIChzdGF0dXMgPT09ICdpbnZhbGlkJykge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0UwNkM1QSc7XG4gICAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDIyNCwgMTA4LCA5MCwgMC42KSc7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0hvdmVyZWQgPyAnI0Y0RUZFNicgOiAnI0M4QTI1Myc7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICAgIC8vIENlbnRlciBkaWFtb25kIHNvY2tldCBvbiBoYXNoLW1hcmtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIGlzSG92ZXJlZCA/IDYgOiA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPVxuICAgICAgICBzdGF0dXMgPT09ICd2YWxpZCdcbiAgICAgICAgICA/ICcjRThDQTdBJ1xuICAgICAgICAgIDogc3RhdHVzID09PSAnaW52YWxpZCdcbiAgICAgICAgICAgID8gJyNFMDZDNUEnXG4gICAgICAgICAgICA6ICcjMTMyNjFGJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0Y0RUZFNic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBUcmFpdCBsYWJlbCBwaWxsIGJlc2lkZSB0aGUgaGFzaC1tYXJrXG4gICAgICBjb25zdCBwaWxsID0gdGhpcy5nZXRIYXNoUGlsbFJlY3QoaCk7XG4gICAgICBjb25zdCByYWRpdXMgPSA3O1xuXG4gICAgICAvLyBDb25uZWN0aW5nIGhhaXJsaW5lIGZyb20gaGFzaC1tYXJrIHRvIHBpbGxcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocC54LCBwLnkpO1xuICAgICAgY3R4LmxpbmVUbyhoLmxhYmVsU2lkZSA9PT0gJ3JpZ2h0JyA/IHBpbGwueCA6IHBpbGwueCArIHBpbGwudywgcC55KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICAgIHN0YXR1cyA9PT0gJ3ZhbGlkJ1xuICAgICAgICAgID8gJ3JnYmEoMjMyLCAyMDIsIDEyMiwgMC43KSdcbiAgICAgICAgICA6IHN0YXR1cyA9PT0gJ2ludmFsaWQnXG4gICAgICAgICAgICA/ICdyZ2JhKDIyNCwgMTA4LCA5MCwgMC43KSdcbiAgICAgICAgICAgIDogJ3JnYmEoMjAwLCAxNjIsIDgzLCAwLjM1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS4zO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBQaWxsIGJvZHlcbiAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgcGlsbC54LCBwaWxsLnksIHBpbGwudywgcGlsbC5oLCByYWRpdXMpO1xuICAgICAgaWYgKGVmZmVjdGl2ZVRyYWl0KSB7XG4gICAgICAgIGlmIChoLmZpeGVkVHJhaXQpIHtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjIsIDQ2LCAzOCwgMC45MiknO1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE4MywgMjAwLCAxODgsIDAuNjUpJztcbiAgICAgICAgfSBlbHNlIGlmIChzdGF0dXMgPT09ICd2YWxpZCcpIHtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjgsIDYyLCA0NiwgMC45NSknO1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRThDQTdBJztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNjgsIDI4LCAyNCwgMC45NCknO1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRTA2QzVBJztcbiAgICAgICAgfVxuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gaXNIb3ZlcmVkID8gMi4yIDogMS41O1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgLy8gVHJhaXQgbmFtZSB0ZXh0XG4gICAgICAgIGNvbnN0IHRyYWl0RGVmID0gVFJBSVRTW2VmZmVjdGl2ZVRyYWl0XTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRjRFRkU2JztcbiAgICAgICAgY3R4LmZvbnQgPSAnNjAwIDEycHggXCJWYXJlbGFSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICAgIGNvbnN0IHByZWZpeCA9IHN0YXR1cyA9PT0gJ3ZhbGlkJyAmJiAhaC5maXhlZFRyYWl0ID8gJ1x1MjcxMyAnIDogc3RhdHVzID09PSAnaW52YWxpZCcgPyAnISAnIDogJyc7XG4gICAgICAgIGN0eC5maWxsVGV4dChwcmVmaXggKyB0cmFpdERlZi5zaG9ydE5hbWUsIHBpbGwueCArIHBpbGwudyAvIDIsIHBpbGwueSArIHBpbGwuaCAvIDIgKyAwLjUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRW1wdHkgc2xvdCBkYXNoZWQgbXVzZXVtIHBsYXF1ZVxuICAgICAgICBjdHguZmlsbFN0eWxlID0gaXNIb3ZlcmVkXG4gICAgICAgICAgPyAncmdiYSgyMDAsIDE2MiwgODMsIDAuMjIpJ1xuICAgICAgICAgIDogaXNBY2NlcHRpbmdUcmFpdFxuICAgICAgICAgICAgPyAncmdiYSgyMDAsIDE2MiwgODMsIDAuMTMpJ1xuICAgICAgICAgICAgOiAncmdiYSgxNiwgMzQsIDI4LCAwLjc2KSc7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgM10pO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0hvdmVyZWQgfHwgaXNIaW50ZWQgPyAnI0YzRDc4QicgOiAncmdiYSgyMDAsIDE2MiwgODMsIDAuNTUpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzSG92ZXJlZCB8fCBpc0hpbnRlZCA/IDIgOiAxLjM7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgICBjdHguZmlsbFN0eWxlID0gaXNIb3ZlcmVkID8gJyNGNEVGRTYnIDogJ3JnYmEoMjMyLCAyMDIsIDEyMiwgMC43OCknO1xuICAgICAgICBjdHguZm9udCA9ICc1MDAgMTFweCBcIlZhcmVsYVJvdW5kXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGlzQWNjZXB0aW5nVHJhaXQgPyAnUGxhY2UgVHJhaXQnIDogJ1RyYWl0IE5vZGUnLCBwaWxsLnggKyBwaWxsLncgLyAyLCBwaWxsLnkgKyBwaWxsLmggLyAyICsgMC41KTtcbiAgICAgIH1cblxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdUaXBOb2RlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3Qge1xuICAgICAgbGV2ZWwsXG4gICAgICBwbGFjZWRTcGVjaW1lbnMsXG4gICAgICBldmFsdWF0aW9uLFxuICAgICAgaG92ZXJlZFRpcElkLFxuICAgICAgYWN0aXZlSW5oZXJpdGFuY2VIYXNoSWQsXG4gICAgICBoaW50U2xvdElkLFxuICAgICAgc2VsZWN0ZWQsXG4gICAgICBkcmFnLFxuICAgICAgdGltZSxcbiAgICAgIHZpY3RvcnlBbmltLFxuICAgIH0gPSBzdGF0ZTtcblxuICAgIGNvbnN0IHsgdywgaCB9ID0gdGhpcy5nZXRUaXBDYXJkU2l6ZShsZXZlbC50aXBTbG90cy5sZW5ndGgpO1xuICAgIGNvbnN0IGFjdGl2ZUhhc2ggPSBhY3RpdmVJbmhlcml0YW5jZUhhc2hJZFxuICAgICAgPyBsZXZlbC5oYXNoU2xvdHMuZmluZCgoaHMpID0+IGhzLmlkID09PSBhY3RpdmVJbmhlcml0YW5jZUhhc2hJZCkgPz8gbnVsbFxuICAgICAgOiBudWxsO1xuXG4gICAgZm9yIChjb25zdCB0aXAgb2YgbGV2ZWwudGlwU2xvdHMpIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnRvU2NyZWVuKHRpcC54LCB0aXAueSk7XG4gICAgICBjb25zdCBzcGVjaW1lbklkID0gZ2V0RWZmZWN0aXZlU3BlY2ltZW4obGV2ZWwsIHRpcC5pZCwgcGxhY2VkU3BlY2ltZW5zKTtcbiAgICAgIGNvbnN0IHN0YXR1cyA9IGV2YWx1YXRpb24udGlwU3RhdHVzW3RpcC5pZF0gPz8gJ2VtcHR5JztcbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9IGhvdmVyZWRUaXBJZCA9PT0gdGlwLmlkO1xuICAgICAgY29uc3QgaXNIaW50ZWQgPSBoaW50U2xvdElkID09PSB0aXAuaWQ7XG4gICAgICBjb25zdCBpc0luaGVyaXRlZFRpcCA9XG4gICAgICAgIChhY3RpdmVIYXNoICYmIGFjdGl2ZUhhc2guZGVzY2VuZGFudFRpcElkcy5pbmNsdWRlcyh0aXAuaWQpKSB8fCB2aWN0b3J5QW5pbSA+IDA7XG4gICAgICBjb25zdCBpc0FjY2VwdGluZ1NwZWNpbWVuID1cbiAgICAgICAgIXRpcC5maXhlZCAmJlxuICAgICAgICAoKHNlbGVjdGVkICYmIHNlbGVjdGVkLmtpbmQgPT09ICdzcGVjaW1lbicpIHx8XG4gICAgICAgICAgKGRyYWcgJiYgZHJhZy5pc0RyYWdnaW5nICYmIGRyYWcua2luZCA9PT0gJ3NwZWNpbWVuJykpO1xuXG4gICAgICBjb25zdCB4ID0gcC54IC0gdyAvIDI7XG4gICAgICBjb25zdCB5ID0gcC55IC0gaCAvIDI7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG5cbiAgICAgIC8vIEdsb3dpbmcgaGFsbyB3aGVuIGNsYWRlIGluaGVyaXRzIGFjdGl2ZSB0cmFpdCBvciB2aWN0b3J5IVxuICAgICAgaWYgKGlzSW5oZXJpdGVkVGlwKSB7XG4gICAgICAgIGN0eC5zaGFkb3dDb2xvciA9IHZpY3RvcnlBbmltID4gMCA/ICdyZ2JhKDI0MywgMjE1LCAxMzksIDAuODUpJyA6ICdyZ2JhKDEzOCwgMjQwLCAxOTAsIDAuNjUpJztcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxODtcbiAgICAgIH0gZWxzZSBpZiAoaXNIaW50ZWQpIHtcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMjU1LCAyMjQsIDEzMCwgMC44NSknO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDE2O1xuICAgICAgfVxuXG4gICAgICAvLyBDYXJkIHBsYXRlXG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHgsIHksIHcsIGgsIDEwKTtcbiAgICAgIGlmIChzcGVjaW1lbklkKSB7XG4gICAgICAgIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCh4LCB5LCB4LCB5ICsgaCk7XG4gICAgICAgIGlmIChzdGF0dXMgPT09ICdpbnZhbGlkJykge1xuICAgICAgICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMzRDIwMUQnKTtcbiAgICAgICAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjMjgxNDEyJyk7XG4gICAgICAgIH0gZWxzZSBpZiAoaXNJbmhlcml0ZWRUaXApIHtcbiAgICAgICAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAsICcjMjI0NzM4Jyk7XG4gICAgICAgICAgYmdHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzE0MkQyMycpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMxRTNDMzEnKTtcbiAgICAgICAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjMTMyNzIwJyk7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGJnR3JhZDtcbiAgICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgICBjdHgubGluZVdpZHRoID0gaXNIb3ZlcmVkIHx8IGlzSW5oZXJpdGVkVGlwID8gMi4yIDogMS41O1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgICAgIHN0YXR1cyA9PT0gJ2ludmFsaWQnXG4gICAgICAgICAgICA/ICcjRTA2QzVBJ1xuICAgICAgICAgICAgOiBpc0luaGVyaXRlZFRpcFxuICAgICAgICAgICAgICA/ICcjRThDQTdBJ1xuICAgICAgICAgICAgICA6IHRpcC5maXhlZFxuICAgICAgICAgICAgICAgID8gJ3JnYmEoMjAwLCAxNjIsIDgzLCAwLjcyKSdcbiAgICAgICAgICAgICAgICA6ICcjQzhBMjUzJztcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzSG92ZXJlZFxuICAgICAgICAgID8gJ3JnYmEoMjAwLCAxNjIsIDgzLCAwLjIpJ1xuICAgICAgICAgIDogaXNBY2NlcHRpbmdTcGVjaW1lblxuICAgICAgICAgICAgPyAncmdiYSgyMDAsIDE2MiwgODMsIDAuMTIpJ1xuICAgICAgICAgICAgOiAncmdiYSgxNCwgMzAsIDI0LCAwLjgyKSc7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNF0pO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgICAgIGlzSG92ZXJlZCB8fCBpc0hpbnRlZFxuICAgICAgICAgICAgPyAnI0YzRDc4QidcbiAgICAgICAgICAgIDogaXNBY2NlcHRpbmdTcGVjaW1lblxuICAgICAgICAgICAgICA/ICcjRThDQTdBJ1xuICAgICAgICAgICAgICA6ICdyZ2JhKDIwMCwgMTYyLCA4MywgMC41NSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gaXNIb3ZlcmVkIHx8IGlzSGludGVkID8gMi4yIDogMS41O1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICB9XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICAgIC8vIFB1bHNpbmcgaGludCBib3JkZXJcbiAgICAgIGlmIChpc0hpbnRlZCkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRpbWUgKiA1LjIpO1xuICAgICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHggLSA0LCB5IC0gNCwgdyArIDgsIGggKyA4LCAxMyk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgMjI0LCAxMzAsICR7KDAuMzUgKyBwdWxzZSAqIDAuNikudG9GaXhlZCgyKX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuXG4gICAgICBpZiAoc3BlY2ltZW5JZCkge1xuICAgICAgICBjb25zdCBzcGVjID0gU1BFQ0lNRU5TW3NwZWNpbWVuSWRdO1xuICAgICAgICAvLyBEcmF3IGl2b3J5IGZvc3NpbCBkaWFncmFtIGluIHVwcGVyIDcwJSBvZiBjYXJkXG4gICAgICAgIGNvbnN0IGFydFNpemUgPSBNYXRoLm1pbih3ICogMC43MiwgaCAqIDAuNjYpO1xuICAgICAgICBkcmF3Rm9zc2lsRGlhZ3JhbShjdHgsIHNwZWNpbWVuSWQsIHAueCwgeSArIGggKiAwLjQxLCBhcnRTaXplLCB7XG4gICAgICAgICAgY29sb3I6ICcjRjRFRkU2JyxcbiAgICAgICAgICBhY2NlbnQ6IGlzSW5oZXJpdGVkVGlwID8gJyNGM0Q3OEInIDogJyNDOEEyNTMnLFxuICAgICAgICAgIGdsb3c6IEJvb2xlYW4oaXNJbmhlcml0ZWRUaXApLFxuICAgICAgICB9KTtcblxuICAgICAgICAvLyBTcGVjaW1lbiBuYW1lIHBsYXF1ZSBhdCBib3R0b20gb2YgY2FyZFxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTEsIDI0LCAxOSwgMC44MiknO1xuICAgICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHggKyA1LCB5ICsgaCAtIDI0LCB3IC0gMTAsIDE5LCA1KTtcbiAgICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNGNEVGRTYnO1xuICAgICAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIlNwZWN0cmFsXCIsIEdlb3JnaWEsIHNlcmlmJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICAgIGN0eC5maWxsVGV4dChzcGVjLm5hbWUsIHAueCwgeSArIGggLSAxNCk7XG5cbiAgICAgICAgLy8gU21hbGwgYnJhc3MgaW5zcGVjdCBiYWRnZSAoXCJpXCIpIGluIHRvcC1yaWdodCBjb3JuZXJcbiAgICAgICAgY29uc3QgYnggPSB4ICsgdyAtIDEzO1xuICAgICAgICBjb25zdCBieSA9IHkgKyAxMztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGJ4LCBieSwgOC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxOCwgMzgsIDMxLCAwLjkyKSc7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIwMCwgMTYyLCA4MywgMC43NSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0U4Q0E3QSc7XG4gICAgICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiU3BlY3RyYWxcIiwgR2VvcmdpYSwgc2VyaWYnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KCdpJywgYngsIGJ5ICsgMC41KTtcblxuICAgICAgICAvLyBGaXhlZCBicmFzcyBwaW4gZG90IGluIHRvcC1sZWZ0IGlmIGFuY2hvcmVkXG4gICAgICAgIGlmICh0aXAuZml4ZWQpIHtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmFyYyh4ICsgMTEsIHkgKyAxMSwgMy4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIwMCwgMTYyLCA4MywgMC42NSknO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEVtcHR5IHRpcCBwcm9tcHRcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIzMiwgMjAyLCAxMjIsIDAuNzIpJztcbiAgICAgICAgY3R4LmZvbnQgPSAnNjAwIDEycHggXCJTcGVjdHJhbFwiLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgICBjdHguZmlsbFRleHQoaXNBY2NlcHRpbmdTcGVjaW1lbiA/ICdEcm9wIFNwZWNpbWVuJyA6ICdTcGVjaW1lbiBTbG90JywgcC54LCBwLnkgLSA0KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI0NCwgMjM5LCAyMzAsIDAuNDUpJztcbiAgICAgICAgY3R4LmZvbnQgPSAnNDAwIDEwcHggXCJWYXJlbGFSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KCdTZWxlY3QgZnJvbSB0cmF5JywgcC54LCBwLnkgKyAxMyk7XG4gICAgICB9XG5cbiAgICAgIC8vIEdsb3dpbmcgYnJhc3MgY29ubmVjdGlvbiBub2RlIGF0IGJvdHRvbSBjZW50ZXIgb2YgdGlwIGNhcmRcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCB5ICsgaCwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNJbmhlcml0ZWRUaXAgPyAnI0YzRDc4QicgOiAnI0M4QTI1Myc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMxMzI2MUYnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQYXJ0aWNsZXNBbmRSaW5ncyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCByIG9mIHN0YXRlLnJpbmdzKSB7XG4gICAgICBjb25zdCB0ID0gMSAtIHIubGlmZSAvIHIubWF4TGlmZTtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHQpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoci54LCByLnksIHIucmFkaXVzICsgKHIubWF4UmFkaXVzIC0gci5yYWRpdXMpICogdCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gci5jb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhICogMC44NTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjUgKiAoMSAtIHQgKiAwLjYpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHB0IG9mIHN0YXRlLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCBwdC5saWZlIC8gcHQubWF4TGlmZSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcHQuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB0LngsIHB0LnksIHB0LnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0RyYWdHaG9zdChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgZHJhZzogRHJhZ1BheWxvYWQpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDAsIDAsIDAsIDAuNTUpJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDE0O1xuICAgIGlmIChkcmFnLmtpbmQgPT09ICd0cmFpdCcpIHtcbiAgICAgIGNvbnN0IHRyYWl0ID0gVFJBSVRTW2RyYWcuaWQgYXMgVHJhaXRJZF07XG4gICAgICBjb25zdCB3ID0gMTQ4O1xuICAgICAgY29uc3QgaCA9IDM0O1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBkcmFnLnggLSB3IC8gMiwgZHJhZy55IC0gaCAvIDIsIHcsIGgsIDgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI4LCA2MCwgNDgsIDAuOTYpJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0YzRDc4Qic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRjRFRkU2JztcbiAgICAgIGN0eC5mb250ID0gJzYwMCAxM3B4IFwiVmFyZWxhUm91bmRcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQodHJhaXQuc2hvcnROYW1lLCBkcmFnLngsIGRyYWcueSArIDAuNSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHNwZWMgPSBTUEVDSU1FTlNbZHJhZy5pZCBhcyBTcGVjaW1lbklkXTtcbiAgICAgIGNvbnN0IHcgPSAxMTI7XG4gICAgICBjb25zdCBoID0gODg7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGRyYWcueCAtIHcgLyAyLCBkcmFnLnkgLSBoIC8gMiwgdywgaCwgMTApO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI0LCA1MiwgNDIsIDAuOTYpJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0YzRDc4Qic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgICAgZHJhd0Zvc3NpbERpYWdyYW0oY3R4LCBzcGVjLmlkLCBkcmFnLngsIGRyYWcueSAtIDEwLCA2Miwge1xuICAgICAgICBjb2xvcjogJyNGNEVGRTYnLFxuICAgICAgICBhY2NlbnQ6ICcjRjNENzhCJyxcbiAgICAgICAgZ2xvdzogdHJ1ZSxcbiAgICAgIH0pO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRjRFRkU2JztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IFwiU3BlY3RyYWxcIiwgR2VvcmdpYSwgc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KHNwZWMubmFtZSwgZHJhZy54LCBkcmFnLnkgKyBoIC8gMiAtIDE0KTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHksIHggKyB3LCB5ICsgaCwgcik7XG4gICAgY3R4LmFyY1RvKHggKyB3LCB5ICsgaCwgeCwgeSArIGgsIHIpO1xuICAgIGN0eC5hcmNUbyh4LCB5ICsgaCwgeCwgeSwgcik7XG4gICAgY3R4LmFyY1RvKHgsIHksIHggKyB3LCB5LCByKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgaW5pdEF1ZGlvQXNzZXRzLFxuICBpc0F1ZGlvTXV0ZWQsXG4gIHBsYXlDbGlja1NmeCxcbiAgcGxheUhpbnRTZngsXG4gIHBsYXlMb2NrU2Z4LFxuICBwbGF5TWlzbWF0Y2hTZngsXG4gIHBsYXlQaWNrdXBTZngsXG4gIHBsYXlWaWN0b3J5U2Z4LFxuICB0b2dnbGVBdWRpb011dGUsXG4gIHVubG9ja0FuZFN0YXJ0QmdtLFxufSBmcm9tICcuL2F1ZGlvL3NmeCc7XG5pbXBvcnQgeyBTUEVDSU1FTlMsIFRSQUlUUyB9IGZyb20gJy4vZGF0YS9iaW9sb2d5JztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4vZGF0YS9sZXZlbHMnO1xuaW1wb3J0IHtcbiAgY29tcHV0ZVN0YXJzLFxuICBkaWFnbm9zZVNwZWNpbWVuUGxhY2VtZW50LFxuICBkaWFnbm9zZVRyYWl0UGxhY2VtZW50LFxuICBldmFsdWF0ZUJvYXJkLFxuICBnZXRFZmZlY3RpdmVTcGVjaW1lbixcbiAgZ2V0TmV4dEhpbnQsXG59IGZyb20gJy4vZ2FtZS9wYXJzaW1vbnknO1xuaW1wb3J0IHsgQm9hcmRSZW5kZXJlciwgdHlwZSBQYXJ0aWNsZSwgdHlwZSBSaW5nUHVsc2UgfSBmcm9tICcuL3JlbmRlci9ib2FyZFJlbmRlcmVyJztcbmltcG9ydCB7IGRyYXdGb3NzaWxEaWFncmFtIH0gZnJvbSAnLi9yZW5kZXIvZm9zc2lsQXJ0JztcbmltcG9ydCB0eXBlIHtcbiAgQ3VyYXRvckZlZWRiYWNrLFxuICBEcmFnUGF5bG9hZCxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIExldmVsRGVmLFxuICBTYXZlRGF0YSxcbiAgU2VsZWN0ZWRJdGVtLFxuICBTcGVjaW1lbklkLFxuICBUcmFpdElkLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgbGV2ZWxzOiB7fSxcbiAgbGFzdExldmVsSW5kZXg6IDAsXG59O1xuXG5jbGFzcyBDbGFkb2dyYW1HYW1lIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHJlbmRlcmVyOiBCb2FyZFJlbmRlcmVyO1xuXG4gIHByaXZhdGUgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgcGxhY2VkVHJhaXRzOiBSZWNvcmQ8c3RyaW5nLCBUcmFpdElkPiA9IHt9O1xuICBwcml2YXRlIHBsYWNlZFNwZWNpbWVuczogUmVjb3JkPHN0cmluZywgU3BlY2ltZW5JZD4gPSB7fTtcbiAgcHJpdmF0ZSBtaXN0YWtlcyA9IDA7XG4gIHByaXZhdGUgaGludHNVc2VkID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgaXNMZXZlbENvbXBsZXRlID0gZmFsc2U7XG4gIHByaXZhdGUgdmljdG9yeUFuaW0gPSAwO1xuXG4gIHByaXZhdGUgaG92ZXJlZEhhc2hJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaG92ZXJlZFRpcElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBoaW50U2xvdElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWxlY3RlZDogU2VsZWN0ZWRJdGVtIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZzogRHJhZ1BheWxvYWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpbnNwZWN0ZWRTcGVjaW1lbjogU3BlY2ltZW5JZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGZlZWRiYWNrOiBDdXJhdG9yRmVlZGJhY2sgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHJpbmdzOiBSaW5nUHVsc2VbXSA9IFtdO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RSYWZUaW1lID0gMDtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxldmVsU2VsZWN0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxldmVsVGl0bGVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGV2ZWxTdWJ0aXRsZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwcm9ncmVzc1BpbGxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhcnNEaXNwbGF5RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGN1cmF0b3JCYW5uZXJFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY3VyYXRvclRpdGxlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGN1cmF0b3JNc2dFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHJhaXRUcmF5RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNwZWNpbWVuVHJheUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzcGVjaW1lblNlY3Rpb25FbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaW5zcGVjdG9yTW9kYWxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmljdG9yeUJhbm5lckVsOiBIVE1MRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGFkb2dyYW0tY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBCb2FyZFJlbmRlcmVyKHRoaXMuY2FudmFzKTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLmxldmVsU2VsZWN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGV2ZWwtdGFicycpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMubGV2ZWxUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC10aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMubGV2ZWxTdWJ0aXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC1zdWJ0aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMucHJvZ3Jlc3NQaWxsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXByb2dyZXNzJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5zdGFyc0Rpc3BsYXlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RhcnMnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLm11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmN1cmF0b3JCYW5uZXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjdXJhdG9yLWJhbm5lcicpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMuY3VyYXRvclRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3VyYXRvci10aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMuY3VyYXRvck1zZ0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2N1cmF0b3ItbXNnJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy50cmFpdFRyYXlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmFpdC10cmF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5zcGVjaW1lblRyYXlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjaW1lbi10cmF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5zcGVjaW1lblNlY3Rpb25FbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjaW1lbi1zZWN0aW9uJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5pbnNwZWN0b3JNb2RhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rvci1tb2RhbCcpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMudmljdG9yeUJhbm5lckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktYmFubmVyJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgICB0aGlzLmJpbmRVSSgpO1xuICAgIHRoaXMuYmluZENhbnZhc0V2ZW50cygpO1xuICAgIHRoaXMuYmluZEtleWJvYXJkKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMuaGFuZGxlUmVzaXplKCkpO1xuXG4gICAgdGhpcy5sb2FkTGV2ZWwoMCwgZmFsc2UpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgIHZvaWQgdGhpcy5ib290c3RyYXBBc3luYygpO1xuXG4gICAgdGhpcy5sYXN0UmFmVGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgobm93KSA9PiB0aGlzLmxvb3Aobm93KSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGJvb3RzdHJhcEFzeW5jKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzPy5yZWFkeSA/PyBQcm9taXNlLnJlc29sdmUoKSxcbiAgICAgIGluaXRBdWRpb0Fzc2V0cygpLFxuICAgICAgdGhpcy5oeWRyYXRlU2F2ZSgpLFxuICAgIF0pO1xuICAgIHRoaXMucmVuZGVyTGV2ZWxUYWJzKCk7XG4gICAgdGhpcy51cGRhdGVTdGFyc0hVRCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KCdjbGFkb2dyYW1fc2F2ZV92MScsIERFRkFVTFRfU0FWRSk7XG4gICAgICBpZiAocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEgPSB7XG4gICAgICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgICAgICBsZXZlbHM6IHJhdy5sZXZlbHMgJiYgdHlwZW9mIHJhdy5sZXZlbHMgPT09ICdvYmplY3QnID8geyAuLi5yYXcubGV2ZWxzIH0gOiB7fSxcbiAgICAgICAgICBsYXN0TGV2ZWxJbmRleDpcbiAgICAgICAgICAgIHR5cGVvZiByYXcubGFzdExldmVsSW5kZXggPT09ICdudW1iZXInICYmXG4gICAgICAgICAgICByYXcubGFzdExldmVsSW5kZXggPj0gMCAmJlxuICAgICAgICAgICAgcmF3Lmxhc3RMZXZlbEluZGV4IDwgTEVWRUxTLmxlbmd0aFxuICAgICAgICAgICAgICA/IHJhdy5sYXN0TGV2ZWxJbmRleFxuICAgICAgICAgICAgICA6IDAsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmU/LigpO1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICAgKCkgPT4gKHsgY2xhZG9ncmFtX3NhdmVfdjE6IHRoaXMuc2F2ZURhdGEgfSksXG4gICAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfSxcbiAgICAgICk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLnNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50TGV2ZWwoKTogTGV2ZWxEZWYge1xuICAgIHJldHVybiBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XSA/PyBMRVZFTFNbMF07XG4gIH1cblxuICBwcml2YXRlIGJpbmRVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXkpIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhpbnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy50cmlnZ2VySGludCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBwbGF5Q2xpY2tTZngoKTtcbiAgICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCwgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0b2dnbGVBdWRpb011dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1pbnNwZWN0b3InKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBwbGF5Q2xpY2tTZngoKTtcbiAgICAgIHRoaXMuY2xvc2VJbnNwZWN0b3IoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5zcGVjdG9yTW9kYWxFbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMuaW5zcGVjdG9yTW9kYWxFbCkge1xuICAgICAgICBwbGF5Q2xpY2tTZngoKTtcbiAgICAgICAgdGhpcy5jbG9zZUluc3BlY3RvcigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWxldmVsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHBsYXlDbGlja1NmeCgpO1xuICAgICAgY29uc3QgbmV4dCA9ICh0aGlzLmxldmVsSW5kZXggKyAxKSAlIExFVkVMUy5sZW5ndGg7XG4gICAgICB0aGlzLmxvYWRMZXZlbChuZXh0LCB0cnVlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5LWxldmVsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHBsYXlDbGlja1NmeCgpO1xuICAgICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4LCB0cnVlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgcGxheUxvY2tTZngoMik7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QucmVtb3ZlKCdvbi10aXRsZScpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEtleWJvYXJkKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICB0aGlzLmNsb3NlSW5zcGVjdG9yKCk7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWQgPSBudWxsO1xuICAgICAgICB0aGlzLnJlbmRlclRyYXlzKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdBcnJvd0xlZnQnKSB7XG4gICAgICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICAgICAgY29uc3QgaXRlbXM6IFNlbGVjdGVkSXRlbVtdID0gW1xuICAgICAgICAgIC4uLmxldmVsLmF2YWlsYWJsZVRyYWl0cy5tYXAoKGlkKSA9PiAoe1xuICAgICAgICAgICAga2luZDogJ3RyYWl0JyBhcyBjb25zdCxcbiAgICAgICAgICAgIGlkLFxuICAgICAgICAgICAgc291cmNlU2xvdElkOiBudWxsLFxuICAgICAgICAgIH0pKSxcbiAgICAgICAgICAuLi5sZXZlbC5hdmFpbGFibGVTcGVjaW1lbnMubWFwKChpZCkgPT4gKHtcbiAgICAgICAgICAgIGtpbmQ6ICdzcGVjaW1lbicgYXMgY29uc3QsXG4gICAgICAgICAgICBpZCxcbiAgICAgICAgICAgIHNvdXJjZVNsb3RJZDogbnVsbCxcbiAgICAgICAgICB9KSksXG4gICAgICAgIF07XG4gICAgICAgIGlmIChpdGVtcy5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgY29uc3QgY3VySWR4ID0gdGhpcy5zZWxlY3RlZFxuICAgICAgICAgICAgPyBpdGVtcy5maW5kSW5kZXgoKGl0KSA9PiBpdC5raW5kID09PSB0aGlzLnNlbGVjdGVkPy5raW5kICYmIGl0LmlkID09PSB0aGlzLnNlbGVjdGVkPy5pZClcbiAgICAgICAgICAgIDogLTE7XG4gICAgICAgICAgY29uc3QgZGlyID0gZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyA/IDEgOiAtMTtcbiAgICAgICAgICBjb25zdCBuZXh0SWR4ID0gKGN1cklkeCArIGRpciArIGl0ZW1zLmxlbmd0aCkgJSBpdGVtcy5sZW5ndGg7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZCA9IGl0ZW1zW25leHRJZHhdO1xuICAgICAgICAgIHRoaXMucmVuZGVyVHJheXMoKTtcbiAgICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdoJykge1xuICAgICAgICB0aGlzLnRyaWdnZXJIaW50KCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdyJykge1xuICAgICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgsIHRydWUpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICAgICAgdG9nZ2xlQXVkaW9NdXRlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA+PSAnMScgJiYgZS5rZXkgPD0gU3RyaW5nKExFVkVMUy5sZW5ndGgpKSB7XG4gICAgICAgIHRoaXMubG9hZExldmVsKE51bWJlcihlLmtleSkgLSAxLCB0cnVlKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZENhbnZhc0V2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBnZXRDYW52YXNDb29yZHMgPSAoZTogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICB4OiBlLmNsaWVudFggLSByZWN0LmxlZnQsXG4gICAgICAgIHk6IGUuY2xpZW50WSAtIHJlY3QudG9wLFxuICAgICAgfTtcbiAgICB9O1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCB7IHgsIHkgfSA9IGdldENhbnZhc0Nvb3JkcyhlKTtcbiAgICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcblxuICAgICAgLy8gMS4gQ2hlY2sgc3BlY2ltZW4gaW5zcGVjdCBiYWRnZSAoXCJpXCIpIGZpcnN0XG4gICAgICBjb25zdCBpbnNwZWN0VGlwID0gdGhpcy5yZW5kZXJlci5oaXRUZXN0VGlwSW5zcGVjdEJhZGdlKGxldmVsLCB4LCB5KTtcbiAgICAgIGlmIChpbnNwZWN0VGlwKSB7XG4gICAgICAgIGNvbnN0IHNwZWNJZCA9IGdldEVmZmVjdGl2ZVNwZWNpbWVuKGxldmVsLCBpbnNwZWN0VGlwLmlkLCB0aGlzLnBsYWNlZFNwZWNpbWVucyk7XG4gICAgICAgIGlmIChzcGVjSWQpIHtcbiAgICAgICAgICBwbGF5Q2xpY2tTZngoKTtcbiAgICAgICAgICB0aGlzLm9wZW5JbnNwZWN0b3Ioc3BlY0lkKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gMi4gQ2hlY2sgaGFzaC1tYXJrIHNsb3QgY2xpY2svZHJhZ1xuICAgICAgY29uc3QgaGl0SGFzaCA9IHRoaXMucmVuZGVyZXIuaGl0VGVzdEhhc2hTbG90KGxldmVsLCB4LCB5KTtcbiAgICAgIGlmIChoaXRIYXNoKSB7XG4gICAgICAgIGlmIChoaXRIYXNoLmZpeGVkVHJhaXQpIHtcbiAgICAgICAgICAvLyBDbGlja2luZyBhIGZpeGVkIG11c2V1bSBjbHVlIGhpZ2hsaWdodHMgaXRzIGNsYWRlICYgZXhwbGFpbnMgaXRcbiAgICAgICAgICBwbGF5Q2xpY2tTZngoKTtcbiAgICAgICAgICBjb25zdCB0cmFpdCA9IFRSQUlUU1toaXRIYXNoLmZpeGVkVHJhaXRdO1xuICAgICAgICAgIHRoaXMuc2V0RmVlZGJhY2soe1xuICAgICAgICAgICAgdG9uZTogJ2luZm8nLFxuICAgICAgICAgICAgdGl0bGU6IGBNdXNldW0gQ2x1ZSBcdTAwQjcgJHt0cmFpdC5uYW1lfWAsXG4gICAgICAgICAgICBtZXNzYWdlOiBgJHt0cmFpdC5kZXNjcmlwdGlvbn1gLFxuICAgICAgICAgICAgdGltZXN0YW1wOiBwZXJmb3JtYW5jZS5ub3coKSxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICAvLyBJZiBwbGF5ZXIgaGFzIGEgdHJhaXQgc2VsZWN0ZWQsIHBsYWNlIGl0IGltbWVkaWF0ZWx5IVxuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZCAmJiB0aGlzLnNlbGVjdGVkLmtpbmQgPT09ICd0cmFpdCcpIHtcbiAgICAgICAgICB0aGlzLnBsYWNlVHJhaXRPblNsb3QoaGl0SGFzaC5pZCwgdGhpcy5zZWxlY3RlZC5pZCBhcyBUcmFpdElkLCB0aGlzLnNlbGVjdGVkLnNvdXJjZVNsb3RJZCk7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZCA9IG51bGw7XG4gICAgICAgICAgdGhpcy5yZW5kZXJUcmF5cygpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIElmIHNsb3QgYWxyZWFkeSBoYXMgYSB0cmFpdCwgcGljayBpdCB1cCB0byBkcmFnIG9yIHJldHVyblxuICAgICAgICBjb25zdCBleGlzdGluZyA9IHRoaXMucGxhY2VkVHJhaXRzW2hpdEhhc2guaWRdO1xuICAgICAgICBpZiAoZXhpc3RpbmcpIHtcbiAgICAgICAgICBwbGF5UGlja3VwU2Z4KCk7XG4gICAgICAgICAgdGhpcy5kcmFnID0ge1xuICAgICAgICAgICAga2luZDogJ3RyYWl0JyxcbiAgICAgICAgICAgIGlkOiBleGlzdGluZyxcbiAgICAgICAgICAgIHNvdXJjZVNsb3RJZDogaGl0SGFzaC5pZCxcbiAgICAgICAgICAgIHgsXG4gICAgICAgICAgICB5LFxuICAgICAgICAgICAgc3RhcnRYOiB4LFxuICAgICAgICAgICAgc3RhcnRZOiB5LFxuICAgICAgICAgICAgaXNEcmFnZ2luZzogZmFsc2UsXG4gICAgICAgICAgfTtcbiAgICAgICAgICB0aGlzLmNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyAzLiBDaGVjayB0aXAgc2xvdCBjbGljay9kcmFnXG4gICAgICBjb25zdCBoaXRUaXAgPSB0aGlzLnJlbmRlcmVyLmhpdFRlc3RUaXBTbG90KGxldmVsLCB4LCB5KTtcbiAgICAgIGlmIChoaXRUaXApIHtcbiAgICAgICAgLy8gSWYgcGxheWVyIGhhcyBhIHNwZWNpbWVuIHNlbGVjdGVkIGFuZCB0aXAgaXMgZWRpdGFibGUsIHBsYWNlIGl0IVxuICAgICAgICBpZiAoIWhpdFRpcC5maXhlZCAmJiB0aGlzLnNlbGVjdGVkICYmIHRoaXMuc2VsZWN0ZWQua2luZCA9PT0gJ3NwZWNpbWVuJykge1xuICAgICAgICAgIHRoaXMucGxhY2VTcGVjaW1lbk9uU2xvdChcbiAgICAgICAgICAgIGhpdFRpcC5pZCxcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWQuaWQgYXMgU3BlY2ltZW5JZCxcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWQuc291cmNlU2xvdElkLFxuICAgICAgICAgICk7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZCA9IG51bGw7XG4gICAgICAgICAgdGhpcy5yZW5kZXJUcmF5cygpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IGV4aXN0aW5nU3BlYyA9IGdldEVmZmVjdGl2ZVNwZWNpbWVuKGxldmVsLCBoaXRUaXAuaWQsIHRoaXMucGxhY2VkU3BlY2ltZW5zKTtcbiAgICAgICAgaWYgKGhpdFRpcC5maXhlZCAmJiBleGlzdGluZ1NwZWMpIHtcbiAgICAgICAgICAvLyBDbGlja2luZyBhIGZpeGVkIHNwZWNpbWVuIG9wZW5zIGl0cyBpbnNwZWN0b3IgZG9zc2llciFcbiAgICAgICAgICBwbGF5Q2xpY2tTZngoKTtcbiAgICAgICAgICB0aGlzLm9wZW5JbnNwZWN0b3IoZXhpc3RpbmdTcGVjKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoIWhpdFRpcC5maXhlZCAmJiBleGlzdGluZ1NwZWMpIHtcbiAgICAgICAgICBwbGF5UGlja3VwU2Z4KCk7XG4gICAgICAgICAgdGhpcy5kcmFnID0ge1xuICAgICAgICAgICAga2luZDogJ3NwZWNpbWVuJyxcbiAgICAgICAgICAgIGlkOiBleGlzdGluZ1NwZWMsXG4gICAgICAgICAgICBzb3VyY2VTbG90SWQ6IGhpdFRpcC5pZCxcbiAgICAgICAgICAgIHgsXG4gICAgICAgICAgICB5LFxuICAgICAgICAgICAgc3RhcnRYOiB4LFxuICAgICAgICAgICAgc3RhcnRZOiB5LFxuICAgICAgICAgICAgaXNEcmFnZ2luZzogZmFsc2UsXG4gICAgICAgICAgfTtcbiAgICAgICAgICB0aGlzLmNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGlja2VkIGJsYW5rIGNhbnZhcyAtPiBkZXNlbGVjdFxuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWQpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZCA9IG51bGw7XG4gICAgICAgIHRoaXMucmVuZGVyVHJheXMoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3QgeCA9IGUuY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICAgIGNvbnN0IHkgPSBlLmNsaWVudFkgLSByZWN0LnRvcDtcbiAgICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcblxuICAgICAgaWYgKHRoaXMuZHJhZykge1xuICAgICAgICB0aGlzLmRyYWcueCA9IHg7XG4gICAgICAgIHRoaXMuZHJhZy55ID0geTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoeCAtIHRoaXMuZHJhZy5zdGFydFgsIHkgLSB0aGlzLmRyYWcuc3RhcnRZKTtcbiAgICAgICAgaWYgKGRpc3QgPiA2KSB7XG4gICAgICAgICAgdGhpcy5kcmFnLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGluc2lkZUNhbnZhcyA9IHggPj0gMCAmJiB5ID49IDAgJiYgeCA8PSByZWN0LndpZHRoICYmIHkgPD0gcmVjdC5oZWlnaHQ7XG4gICAgICBpZiAoaW5zaWRlQ2FudmFzKSB7XG4gICAgICAgIGNvbnN0IGhoID0gdGhpcy5yZW5kZXJlci5oaXRUZXN0SGFzaFNsb3QobGV2ZWwsIHgsIHkpO1xuICAgICAgICBjb25zdCBodCA9IGhoID8gbnVsbCA6IHRoaXMucmVuZGVyZXIuaGl0VGVzdFRpcFNsb3QobGV2ZWwsIHgsIHkpO1xuICAgICAgICB0aGlzLmhvdmVyZWRIYXNoSWQgPSBoaD8uaWQgPz8gbnVsbDtcbiAgICAgICAgdGhpcy5ob3ZlcmVkVGlwSWQgPSBodD8uaWQgPz8gbnVsbDtcbiAgICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gdGhpcy5kcmFnPy5pc0RyYWdnaW5nXG4gICAgICAgICAgPyAnZ3JhYmJpbmcnXG4gICAgICAgICAgOiBoaCB8fCBodFxuICAgICAgICAgICAgPyAncG9pbnRlcidcbiAgICAgICAgICAgIDogJ2RlZmF1bHQnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5ob3ZlcmVkSGFzaElkID0gbnVsbDtcbiAgICAgICAgdGhpcy5ob3ZlcmVkVGlwSWQgPSBudWxsO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZykgcmV0dXJuO1xuICAgICAgY29uc3QgYWN0aXZlRHJhZyA9IHRoaXMuZHJhZztcbiAgICAgIHRoaXMuZHJhZyA9IG51bGw7XG5cbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IHggPSBlLmNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgICBjb25zdCB5ID0gZS5jbGllbnRZIC0gcmVjdC50b3A7XG4gICAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG5cbiAgICAgIGlmICghYWN0aXZlRHJhZy5pc0RyYWdnaW5nKSB7XG4gICAgICAgIC8vIFRyZWF0IGFzIHRhcC9jbGljayBvbiBhIHBsYWNlZCBib2FyZCBpdGVtIC0+IHJldHVybiB0byB0cmF5IG9yIGluc3BlY3RcbiAgICAgICAgaWYgKGFjdGl2ZURyYWcuc291cmNlU2xvdElkKSB7XG4gICAgICAgICAgaWYgKGFjdGl2ZURyYWcua2luZCA9PT0gJ3RyYWl0Jykge1xuICAgICAgICAgICAgZGVsZXRlIHRoaXMucGxhY2VkVHJhaXRzW2FjdGl2ZURyYWcuc291cmNlU2xvdElkXTtcbiAgICAgICAgICAgIHBsYXlDbGlja1NmeCgpO1xuICAgICAgICAgICAgdGhpcy5hZnRlckJvYXJkQ2hhbmdlKCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIC8vIENsaWNraW5nIGEgcGxhY2VkIG1vdmFibGUgc3BlY2ltZW4gb3BlbnMgaW5zcGVjdG9yOyBvciBpZiBhbHJlYWR5IHNlbGVjdGVkLCByZXR1cm5zIGl0XG4gICAgICAgICAgICB0aGlzLm9wZW5JbnNwZWN0b3IoYWN0aXZlRHJhZy5pZCBhcyBTcGVjaW1lbklkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBEcm9wIG9udG8gYm9hcmQgc2xvdFxuICAgICAgaWYgKGFjdGl2ZURyYWcua2luZCA9PT0gJ3RyYWl0Jykge1xuICAgICAgICBjb25zdCBoaXRIYXNoID0gdGhpcy5yZW5kZXJlci5oaXRUZXN0SGFzaFNsb3QobGV2ZWwsIHgsIHkpO1xuICAgICAgICBpZiAoaGl0SGFzaCAmJiAhaGl0SGFzaC5maXhlZFRyYWl0KSB7XG4gICAgICAgICAgdGhpcy5wbGFjZVRyYWl0T25TbG90KGhpdEhhc2guaWQsIGFjdGl2ZURyYWcuaWQgYXMgVHJhaXRJZCwgYWN0aXZlRHJhZy5zb3VyY2VTbG90SWQpO1xuICAgICAgICB9IGVsc2UgaWYgKGFjdGl2ZURyYWcuc291cmNlU2xvdElkKSB7XG4gICAgICAgICAgLy8gRHJvcHBlZCBvdXRzaWRlIHZhbGlkIHNsb3QgLT4gcmV0dXJuIHRvIHRyYXlcbiAgICAgICAgICBkZWxldGUgdGhpcy5wbGFjZWRUcmFpdHNbYWN0aXZlRHJhZy5zb3VyY2VTbG90SWRdO1xuICAgICAgICAgIHBsYXlDbGlja1NmeCgpO1xuICAgICAgICAgIHRoaXMuYWZ0ZXJCb2FyZENoYW5nZSgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBoaXRUaXAgPSB0aGlzLnJlbmRlcmVyLmhpdFRlc3RUaXBTbG90KGxldmVsLCB4LCB5KTtcbiAgICAgICAgaWYgKGhpdFRpcCAmJiAhaGl0VGlwLmZpeGVkKSB7XG4gICAgICAgICAgdGhpcy5wbGFjZVNwZWNpbWVuT25TbG90KGhpdFRpcC5pZCwgYWN0aXZlRHJhZy5pZCBhcyBTcGVjaW1lbklkLCBhY3RpdmVEcmFnLnNvdXJjZVNsb3RJZCk7XG4gICAgICAgIH0gZWxzZSBpZiAoYWN0aXZlRHJhZy5zb3VyY2VTbG90SWQpIHtcbiAgICAgICAgICAvLyBEcm9wcGVkIG91dHNpZGUgdmFsaWQgc2xvdCAtPiByZXR1cm4gdG8gdHJheVxuICAgICAgICAgIGRlbGV0ZSB0aGlzLnBsYWNlZFNwZWNpbWVuc1thY3RpdmVEcmFnLnNvdXJjZVNsb3RJZF07XG4gICAgICAgICAgcGxheUNsaWNrU2Z4KCk7XG4gICAgICAgICAgdGhpcy5hZnRlckJvYXJkQ2hhbmdlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlciwgc2hvd0JyaWVmaW5nID0gdHJ1ZSk6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVJbmRleCA9ICgoaW5kZXggJSBMRVZFTFMubGVuZ3RoKSArIExFVkVMUy5sZW5ndGgpICUgTEVWRUxTLmxlbmd0aDtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBzYWZlSW5kZXg7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuXG4gICAgdGhpcy5wbGFjZWRUcmFpdHMgPSB7fTtcbiAgICB0aGlzLnBsYWNlZFNwZWNpbWVucyA9IHt9O1xuICAgIHRoaXMubWlzdGFrZXMgPSAwO1xuICAgIHRoaXMuaGludHNVc2VkID0gMDtcbiAgICB0aGlzLmlzTGV2ZWxDb21wbGV0ZSA9IGZhbHNlO1xuICAgIHRoaXMudmljdG9yeUFuaW0gPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZyA9IG51bGw7XG4gICAgdGhpcy5oaW50U2xvdElkID0gbnVsbDtcbiAgICB0aGlzLmhvdmVyZWRIYXNoSWQgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZFRpcElkID0gbnVsbDtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMucmluZ3MgPSBbXTtcbiAgICB0aGlzLnZpY3RvcnlCYW5uZXJFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNsb3NlSW5zcGVjdG9yKCk7XG5cbiAgICB0aGlzLmxldmVsVGl0bGVFbC50ZXh0Q29udGVudCA9IGxldmVsLnRpdGxlO1xuICAgIHRoaXMubGV2ZWxTdWJ0aXRsZUVsLnRleHRDb250ZW50ID0gbGV2ZWwuc3VidGl0bGU7XG5cbiAgICBpZiAoc2hvd0JyaWVmaW5nKSB7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKHtcbiAgICAgICAgdG9uZTogJ2luZm8nLFxuICAgICAgICB0aXRsZTogbGV2ZWwudGl0bGUsXG4gICAgICAgIG1lc3NhZ2U6IGxldmVsLmJyaWVmaW5nLFxuICAgICAgICB0aW1lc3RhbXA6IHBlcmZvcm1hbmNlLm5vdygpLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soe1xuICAgICAgICB0b25lOiAnaW5mbycsXG4gICAgICAgIHRpdGxlOiAnTXVzZXVtIEZpZWxkIEJyaWVmJyxcbiAgICAgICAgbWVzc2FnZTogbGV2ZWwuYnJpZWZpbmcsXG4gICAgICAgIHRpbWVzdGFtcDogcGVyZm9ybWFuY2Uubm93KCksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnNhdmVEYXRhLmxhc3RMZXZlbEluZGV4ID0gc2FmZUluZGV4O1xuICAgIHRoaXMucmVuZGVyTGV2ZWxUYWJzKCk7XG4gICAgdGhpcy5yZW5kZXJUcmF5cygpO1xuICAgIHRoaXMudXBkYXRlUHJvZ3Jlc3NIVUQoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZVRyYWl0T25TbG90KFxuICAgIHRhcmdldEhhc2hJZDogc3RyaW5nLFxuICAgIHRyYWl0SWQ6IFRyYWl0SWQsXG4gICAgc291cmNlU2xvdElkOiBzdHJpbmcgfCBudWxsLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgdGFyZ2V0U2xvdCA9IGxldmVsLmhhc2hTbG90cy5maW5kKChoKSA9PiBoLmlkID09PSB0YXJnZXRIYXNoSWQpO1xuICAgIGlmICghdGFyZ2V0U2xvdCB8fCB0YXJnZXRTbG90LmZpeGVkVHJhaXQpIHJldHVybjtcblxuICAgIC8vIFJlbW92ZSB0cmFpdCBmcm9tIGFueSBwcmV2aW91cyBzbG90XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXModGhpcy5wbGFjZWRUcmFpdHMpKSB7XG4gICAgICBpZiAodiA9PT0gdHJhaXRJZCkgZGVsZXRlIHRoaXMucGxhY2VkVHJhaXRzW2tdO1xuICAgIH1cblxuICAgIC8vIElmIHRhcmdldCBhbHJlYWR5IGhhZCBhIGRpZmZlcmVudCB0cmFpdCBhbmQgd2UgZHJhZ2dlZCBmcm9tIGFub3RoZXIgc2xvdCwgc3dhcCFcbiAgICBjb25zdCBkaXNwbGFjZWQgPSB0aGlzLnBsYWNlZFRyYWl0c1t0YXJnZXRIYXNoSWRdO1xuICAgIGlmIChkaXNwbGFjZWQgJiYgc291cmNlU2xvdElkICYmIHNvdXJjZVNsb3RJZCAhPT0gdGFyZ2V0SGFzaElkKSB7XG4gICAgICB0aGlzLnBsYWNlZFRyYWl0c1tzb3VyY2VTbG90SWRdID0gZGlzcGxhY2VkO1xuICAgIH1cblxuICAgIHRoaXMucGxhY2VkVHJhaXRzW3RhcmdldEhhc2hJZF0gPSB0cmFpdElkO1xuICAgIHRoaXMuaGludFNsb3RJZCA9IG51bGw7XG5cbiAgICBjb25zdCBmYiA9IGRpYWdub3NlVHJhaXRQbGFjZW1lbnQobGV2ZWwsIHRhcmdldFNsb3QsIHRyYWl0SWQsIHRoaXMucGxhY2VkU3BlY2ltZW5zKTtcbiAgICB0aGlzLnNldEZlZWRiYWNrKGZiKTtcblxuICAgIGNvbnN0IHNjcmVlblB0ID0gdGhpcy5yZW5kZXJlci50b1NjcmVlbih0YXJnZXRTbG90LngsIHRhcmdldFNsb3QueSk7XG4gICAgaWYgKGZiLnRvbmUgPT09ICdzdWNjZXNzJykge1xuICAgICAgY29uc3QgZXZhbE5vdyA9IGV2YWx1YXRlQm9hcmQobGV2ZWwsIHRoaXMucGxhY2VkVHJhaXRzLCB0aGlzLnBsYWNlZFNwZWNpbWVucyk7XG4gICAgICBwbGF5TG9ja1NmeChldmFsTm93LnZhbGlkQ291bnQpO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHNjcmVlblB0LngsIHNjcmVlblB0LnksICcjRThDQTdBJywgMTQpO1xuICAgICAgdGhpcy5zY29yZSArPSAxMDA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubWlzdGFrZXMrKztcbiAgICAgIHBsYXlNaXNtYXRjaFNmeCgpO1xuICAgICAgdGhpcy5zcGF3blJpbmcoc2NyZWVuUHQueCwgc2NyZWVuUHQueSwgJyNFMDZDNUEnLCA0Mik7XG4gICAgfVxuXG4gICAgdGhpcy5hZnRlckJvYXJkQ2hhbmdlKCk7XG4gIH1cblxuICBwcml2YXRlIHBsYWNlU3BlY2ltZW5PblNsb3QoXG4gICAgdGFyZ2V0VGlwSWQ6IHN0cmluZyxcbiAgICBzcGVjaW1lbklkOiBTcGVjaW1lbklkLFxuICAgIHNvdXJjZVNsb3RJZDogc3RyaW5nIHwgbnVsbCxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IHRhcmdldFRpcCA9IGxldmVsLnRpcFNsb3RzLmZpbmQoKHQpID0+IHQuaWQgPT09IHRhcmdldFRpcElkKTtcbiAgICBpZiAoIXRhcmdldFRpcCB8fCB0YXJnZXRUaXAuZml4ZWQpIHJldHVybjtcblxuICAgIC8vIFJlbW92ZSBzcGVjaW1lbiBmcm9tIGFueSBwcmV2aW91cyBzbG90XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXModGhpcy5wbGFjZWRTcGVjaW1lbnMpKSB7XG4gICAgICBpZiAodiA9PT0gc3BlY2ltZW5JZCkgZGVsZXRlIHRoaXMucGxhY2VkU3BlY2ltZW5zW2tdO1xuICAgIH1cblxuICAgIGNvbnN0IGRpc3BsYWNlZCA9IHRoaXMucGxhY2VkU3BlY2ltZW5zW3RhcmdldFRpcElkXTtcbiAgICBpZiAoZGlzcGxhY2VkICYmIHNvdXJjZVNsb3RJZCAmJiBzb3VyY2VTbG90SWQgIT09IHRhcmdldFRpcElkKSB7XG4gICAgICB0aGlzLnBsYWNlZFNwZWNpbWVuc1tzb3VyY2VTbG90SWRdID0gZGlzcGxhY2VkO1xuICAgIH1cblxuICAgIHRoaXMucGxhY2VkU3BlY2ltZW5zW3RhcmdldFRpcElkXSA9IHNwZWNpbWVuSWQ7XG4gICAgdGhpcy5oaW50U2xvdElkID0gbnVsbDtcblxuICAgIGNvbnN0IGZiID0gZGlhZ25vc2VTcGVjaW1lblBsYWNlbWVudChsZXZlbCwgdGFyZ2V0VGlwSWQsIHNwZWNpbWVuSWQpO1xuICAgIHRoaXMuc2V0RmVlZGJhY2soZmIpO1xuXG4gICAgY29uc3Qgc2NyZWVuUHQgPSB0aGlzLnJlbmRlcmVyLnRvU2NyZWVuKHRhcmdldFRpcC54LCB0YXJnZXRUaXAueSk7XG4gICAgaWYgKGZiLnRvbmUgPT09ICdzdWNjZXNzJykge1xuICAgICAgY29uc3QgZXZhbE5vdyA9IGV2YWx1YXRlQm9hcmQobGV2ZWwsIHRoaXMucGxhY2VkVHJhaXRzLCB0aGlzLnBsYWNlZFNwZWNpbWVucyk7XG4gICAgICBwbGF5TG9ja1NmeChldmFsTm93LnZhbGlkQ291bnQpO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHNjcmVlblB0LngsIHNjcmVlblB0LnksICcjOEFGMEJFJywgMTYpO1xuICAgICAgdGhpcy5zY29yZSArPSAxMjA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubWlzdGFrZXMrKztcbiAgICAgIHBsYXlNaXNtYXRjaFNmeCgpO1xuICAgICAgdGhpcy5zcGF3blJpbmcoc2NyZWVuUHQueCwgc2NyZWVuUHQueSwgJyNFMDZDNUEnLCA1NCk7XG4gICAgfVxuXG4gICAgdGhpcy5hZnRlckJvYXJkQ2hhbmdlKCk7XG4gIH1cblxuICBwcml2YXRlIGFmdGVyQm9hcmRDaGFuZ2UoKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IGV2YWxSZXN1bHQgPSBldmFsdWF0ZUJvYXJkKGxldmVsLCB0aGlzLnBsYWNlZFRyYWl0cywgdGhpcy5wbGFjZWRTcGVjaW1lbnMpO1xuXG4gICAgdGhpcy5yZW5kZXJUcmF5cygpO1xuICAgIHRoaXMudXBkYXRlUHJvZ3Jlc3NIVUQoKTtcblxuICAgIGlmIChldmFsUmVzdWx0LmFsbENvbXBsZXRlICYmICF0aGlzLmlzTGV2ZWxDb21wbGV0ZSkge1xuICAgICAgdGhpcy5oYW5kbGVMZXZlbENvbXBsZXRlKCk7XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUxldmVsQ29tcGxldGUoKTogdm9pZCB7XG4gICAgdGhpcy5pc0xldmVsQ29tcGxldGUgPSB0cnVlO1xuICAgIHRoaXMudmljdG9yeUFuaW0gPSAwLjAxO1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBzdGFycyA9IGNvbXB1dGVTdGFycyh0aGlzLm1pc3Rha2VzLCB0aGlzLmhpbnRzVXNlZCk7XG4gICAgY29uc3QgYm9udXMgPSBzdGFycyAqIDI1MDtcbiAgICB0aGlzLnNjb3JlICs9IGJvbnVzO1xuXG4gICAgcGxheVZpY3RvcnlTZngoKTtcblxuICAgIC8vIENlbGVicmF0b3J5IGJ1cnN0cyBhdCBldmVyeSB0aXAhXG4gICAgZm9yIChjb25zdCB0aXAgb2YgbGV2ZWwudGlwU2xvdHMpIHtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5yZW5kZXJlci50b1NjcmVlbih0aXAueCwgdGlwLnkpO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHB0LngsIHB0LnksICcjRjNENzhCJywgMTgpO1xuICAgIH1cblxuICAgIGNvbnN0IHByZXYgPSB0aGlzLnNhdmVEYXRhLmxldmVsc1tsZXZlbC5pZF07XG4gICAgdGhpcy5zYXZlRGF0YS5sZXZlbHNbbGV2ZWwuaWRdID0ge1xuICAgICAgY29tcGxldGVkOiB0cnVlLFxuICAgICAgc3RhcnM6IE1hdGgubWF4KHByZXY/LnN0YXJzID8/IDAsIHN0YXJzKSxcbiAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgocHJldj8uYmVzdFNjb3JlID8/IDAsIHRoaXMuc2NvcmUpLFxuICAgIH07XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2NsYWRvZ3JhbV9zYXZlX3YxJywgdGhpcy5zYXZlRGF0YSk7XG5cbiAgICB0aGlzLnNldEZlZWRiYWNrKHtcbiAgICAgIHRvbmU6ICdzdWNjZXNzJyxcbiAgICAgIHRpdGxlOiAnQ2xhZGUgVmVyaWZpZWQhJyxcbiAgICAgIG1lc3NhZ2U6IGBBbGwgc2hhcmVkIGRlcml2ZWQgdHJhaXRzIGFuZCBob21vbG9nb3VzIGxpbmVhZ2VzIGxvY2tlZCB3aXRoIG1heGltdW0gcGFyc2ltb255ICgkeydcdTI2MDUnLnJlcGVhdChzdGFycyl9JHsnXHUyNjA2Jy5yZXBlYXQoMyAtIHN0YXJzKX0pLmAsXG4gICAgICB0aW1lc3RhbXA6IHBlcmZvcm1hbmNlLm5vdygpLFxuICAgIH0pO1xuXG4gICAgY29uc3Qgc3RhcnNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXN0YXJzJyk7XG4gICAgY29uc3Qgc3VtbWFyeUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktc3VtbWFyeScpO1xuICAgIGNvbnN0IG5leHRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtbGV2ZWwnKTtcbiAgICBpZiAoc3RhcnNFbCkgc3RhcnNFbC50ZXh0Q29udGVudCA9ICdcdTI2MDUnLnJlcGVhdChzdGFycykgKyAnXHUyNjA2Jy5yZXBlYXQoMyAtIHN0YXJzKTtcbiAgICBpZiAoc3VtbWFyeUVsKSB7XG4gICAgICBzdW1tYXJ5RWwudGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLm1pc3Rha2VzID09PSAwICYmIHRoaXMuaGludHNVc2VkID09PSAwXG4gICAgICAgICAgPyAnRmxhd2xlc3MgUGFyc2ltb255ISBaZXJvIG1pc21hdGNoZXMuJ1xuICAgICAgICAgIDogYCR7dGhpcy5taXN0YWtlc30gbWlzbWF0Y2gke3RoaXMubWlzdGFrZXMgPT09IDEgPyAnJyA6ICdlcyd9IFx1MDBCNyAke3RoaXMuaGludHNVc2VkfSBoaW50JHt0aGlzLmhpbnRzVXNlZCA9PT0gMSA/ICcnIDogJ3MnfSB1c2VkYDtcbiAgICB9XG4gICAgaWYgKG5leHRCdG4pIHtcbiAgICAgIG5leHRCdG4udGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLmxldmVsSW5kZXggPCBMRVZFTFMubGVuZ3RoIC0gMSA/ICdOZXh0IEV4aGliaXQgXHUyMTkyJyA6ICdFeGhpYml0IEkgXHUyMTkyJztcbiAgICB9XG5cbiAgICB0aGlzLnZpY3RvcnlCYW5uZXJFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlbmRlckxldmVsVGFicygpO1xuICAgIHRoaXMudXBkYXRlU3RhcnNIVUQoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VySGludCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc0xldmVsQ29tcGxldGUpIHJldHVybjtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgaGludCA9IGdldE5leHRIaW50KGxldmVsLCB0aGlzLnBsYWNlZFRyYWl0cywgdGhpcy5wbGFjZWRTcGVjaW1lbnMpO1xuICAgIGlmICghaGludCkgcmV0dXJuO1xuXG4gICAgdGhpcy5oaW50c1VzZWQrKztcbiAgICB0aGlzLmhpbnRTbG90SWQgPSBoaW50LnRhcmdldFNsb3RJZDtcbiAgICBwbGF5SGludFNmeCgpO1xuICAgIHRoaXMuc2V0RmVlZGJhY2soaGludC5mZWVkYmFjayk7XG5cbiAgICBjb25zdCBoYXNoU2xvdCA9IGxldmVsLmhhc2hTbG90cy5maW5kKChoKSA9PiBoLmlkID09PSBoaW50LnRhcmdldFNsb3RJZCk7XG4gICAgY29uc3QgdGlwU2xvdCA9IGxldmVsLnRpcFNsb3RzLmZpbmQoKHQpID0+IHQuaWQgPT09IGhpbnQudGFyZ2V0U2xvdElkKTtcbiAgICBjb25zdCB0YXJnZXQgPSBoYXNoU2xvdCA/PyB0aXBTbG90O1xuICAgIGlmICh0YXJnZXQpIHtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5yZW5kZXJlci50b1NjcmVlbih0YXJnZXQueCwgdGFyZ2V0LnkpO1xuICAgICAgdGhpcy5zcGF3blJpbmcocHQueCwgcHQueSwgJyNGRkUwODInLCA2MCk7XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5JbnNwZWN0b3Ioc3BlY2ltZW5JZDogU3BlY2ltZW5JZCk6IHZvaWQge1xuICAgIGNvbnN0IHNwZWMgPSBTUEVDSU1FTlNbc3BlY2ltZW5JZF07XG4gICAgdGhpcy5pbnNwZWN0ZWRTcGVjaW1lbiA9IHNwZWNpbWVuSWQ7XG5cbiAgICBjb25zdCBuYW1lRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcC1uYW1lJyk7XG4gICAgY29uc3Qgc2NpRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcC1zY2knKTtcbiAgICBjb25zdCBjbGFkZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3AtY2xhZGUnKTtcbiAgICBjb25zdCBlcmFFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwLWVyYScpO1xuICAgIGNvbnN0IG5vdGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwLW5vdGUnKTtcbiAgICBjb25zdCBmZWF0dXJlc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3AtZmVhdHVyZXMnKTtcbiAgICBjb25zdCBhcnRDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG5cbiAgICBpZiAobmFtZUVsKSBuYW1lRWwudGV4dENvbnRlbnQgPSBzcGVjLm5hbWU7XG4gICAgaWYgKHNjaUVsKSBzY2lFbC50ZXh0Q29udGVudCA9IHNwZWMuc2NpZW50aWZpY05hbWU7XG4gICAgaWYgKGNsYWRlRWwpIGNsYWRlRWwudGV4dENvbnRlbnQgPSBzcGVjLmNsYWRlTGFiZWw7XG4gICAgaWYgKGVyYUVsKSBlcmFFbC50ZXh0Q29udGVudCA9IHNwZWMuZXJhO1xuICAgIGlmIChub3RlRWwpIG5vdGVFbC50ZXh0Q29udGVudCA9IHNwZWMuY3VyYXRvck5vdGU7XG5cbiAgICBpZiAoZmVhdHVyZXNFbCkge1xuICAgICAgZmVhdHVyZXNFbC5pbm5lckhUTUwgPSAnJztcbiAgICAgIGZvciAoY29uc3QgZiBvZiBzcGVjLmZlYXR1cmVzKSB7XG4gICAgICAgIGNvbnN0IGxpID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnbGknKTtcbiAgICAgICAgbGkuY2xhc3NOYW1lID0gZi5wcmVzZW50ID8gJ2ZlYXQteWVzJyA6ICdmZWF0LW5vJztcbiAgICAgICAgbGkuaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwiZmVhdC1tYXJrXCI+JHtmLnByZXNlbnQgPyAnXHUyNzEzJyA6ICdcdTI3MTUnfTwvc3Bhbj48c3Bhbj4ke2YubGFiZWx9PC9zcGFuPmA7XG4gICAgICAgIGZlYXR1cmVzRWwuYXBwZW5kQ2hpbGQobGkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChhcnRDYW52YXMpIHtcbiAgICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgICAgYXJ0Q2FudmFzLndpZHRoID0gMjIwICogZHByO1xuICAgICAgYXJ0Q2FudmFzLmhlaWdodCA9IDE0MCAqIGRwcjtcbiAgICAgIGNvbnN0IGN0eCA9IGFydENhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgICAgaWYgKGN0eCkge1xuICAgICAgICBjdHguc2NhbGUoZHByLCBkcHIpO1xuICAgICAgICBjdHguY2xlYXJSZWN0KDAsIDAsIDIyMCwgMTQwKTtcbiAgICAgICAgZHJhd0Zvc3NpbERpYWdyYW0oY3R4LCBzcGVjaW1lbklkLCAxMTAsIDcwLCAxMjgsIHtcbiAgICAgICAgICBjb2xvcjogJyNGNEVGRTYnLFxuICAgICAgICAgIGFjY2VudDogJyNFOENBN0EnLFxuICAgICAgICAgIGdsb3c6IHRydWUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuaW5zcGVjdG9yTW9kYWxFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZUluc3BlY3RvcigpOiB2b2lkIHtcbiAgICB0aGlzLmluc3BlY3RlZFNwZWNpbWVuID0gbnVsbDtcbiAgICB0aGlzLmluc3BlY3Rvck1vZGFsRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0RmVlZGJhY2soZmI6IEN1cmF0b3JGZWVkYmFjayk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2sgPSBmYjtcbiAgICB0aGlzLmN1cmF0b3JCYW5uZXJFbC5kYXRhc2V0LnRvbmUgPSBmYi50b25lO1xuICAgIHRoaXMuY3VyYXRvclRpdGxlRWwudGV4dENvbnRlbnQgPSBmYi50aXRsZTtcbiAgICB0aGlzLmN1cmF0b3JNc2dFbC50ZXh0Q29udGVudCA9IGZiLm1lc3NhZ2U7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckxldmVsVGFicygpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsU2VsZWN0RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjb25zdCBwcm9ncmVzcyA9IHRoaXMuc2F2ZURhdGEubGV2ZWxzW2x2bC5pZF07XG4gICAgICBidG4uY2xhc3NOYW1lID1cbiAgICAgICAgJ2xldmVsLXRhYicgK1xuICAgICAgICAoaWR4ID09PSB0aGlzLmxldmVsSW5kZXggPyAnIGFjdGl2ZScgOiAnJykgK1xuICAgICAgICAocHJvZ3Jlc3M/LmNvbXBsZXRlZCA/ICcgY29tcGxldGVkJyA6ICcnKTtcbiAgICAgIGNvbnN0IHN0YXJNYXJrID0gcHJvZ3Jlc3M/LmNvbXBsZXRlZCA/IGAgJHsnXHUyNjA1Jy5yZXBlYXQocHJvZ3Jlc3Muc3RhcnMpfWAgOiAnJztcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGAke2lkeCArIDF9JHtzdGFyTWFya31gO1xuICAgICAgYnRuLnRpdGxlID0gYCR7bHZsLnRpdGxlfWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHBsYXlDbGlja1NmeCgpO1xuICAgICAgICB0aGlzLmxvYWRMZXZlbChpZHgsIHRydWUpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmxldmVsU2VsZWN0RWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHJheXMoKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuXG4gICAgLy8gMS4gVHJhaXRzIHRyYXlcbiAgICB0aGlzLnRyYWl0VHJheUVsLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IHBsYWNlZFRyYWl0U2V0ID0gbmV3IFNldChPYmplY3QudmFsdWVzKHRoaXMucGxhY2VkVHJhaXRzKSk7XG5cbiAgICBmb3IgKGNvbnN0IHRyYWl0SWQgb2YgbGV2ZWwuYXZhaWxhYmxlVHJhaXRzKSB7XG4gICAgICBjb25zdCB0cmFpdCA9IFRSQUlUU1t0cmFpdElkXTtcbiAgICAgIGNvbnN0IGlzUGxhY2VkID0gcGxhY2VkVHJhaXRTZXQuaGFzKHRyYWl0SWQpO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9XG4gICAgICAgIHRoaXMuc2VsZWN0ZWQ/LmtpbmQgPT09ICd0cmFpdCcgJiYgdGhpcy5zZWxlY3RlZC5pZCA9PT0gdHJhaXRJZDtcblxuICAgICAgY29uc3QgY2hpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY2hpcC50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjaGlwLmNsYXNzTmFtZSA9XG4gICAgICAgICd0cmF5LWNoaXAgdHJhaXQtY2hpcCcgK1xuICAgICAgICAoaXNQbGFjZWQgPyAnIHBsYWNlZCcgOiAnJykgK1xuICAgICAgICAoaXNTZWxlY3RlZCA/ICcgc2VsZWN0ZWQnIDogJycpO1xuICAgICAgY2hpcC50ZXh0Q29udGVudCA9IHRyYWl0LnNob3J0TmFtZTtcbiAgICAgIGNoaXAudGl0bGUgPSB0cmFpdC5kZXNjcmlwdGlvbjtcblxuICAgICAgY2hpcC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHBsYXlQaWNrdXBTZngoKTtcblxuICAgICAgICAvLyBTdGFydCBkcmFnIGZyb20gdHJheVxuICAgICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgIHRoaXMuZHJhZyA9IHtcbiAgICAgICAgICBraW5kOiAndHJhaXQnLFxuICAgICAgICAgIGlkOiB0cmFpdElkLFxuICAgICAgICAgIHNvdXJjZVNsb3RJZDogbnVsbCxcbiAgICAgICAgICB4OiBlLmNsaWVudFggLSByZWN0LmxlZnQsXG4gICAgICAgICAgeTogZS5jbGllbnRZIC0gcmVjdC50b3AsXG4gICAgICAgICAgc3RhcnRYOiBlLmNsaWVudFggLSByZWN0LmxlZnQsXG4gICAgICAgICAgc3RhcnRZOiBlLmNsaWVudFkgLSByZWN0LnRvcCxcbiAgICAgICAgICBpc0RyYWdnaW5nOiBmYWxzZSxcbiAgICAgICAgfTtcbiAgICAgIH0pO1xuXG4gICAgICBjaGlwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBpZiAoaXNTZWxlY3RlZCkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWQgPSBudWxsO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWQgPSB7IGtpbmQ6ICd0cmFpdCcsIGlkOiB0cmFpdElkLCBzb3VyY2VTbG90SWQ6IG51bGwgfTtcbiAgICAgICAgICB0aGlzLnNldEZlZWRiYWNrKHtcbiAgICAgICAgICAgIHRvbmU6ICdpbmZvJyxcbiAgICAgICAgICAgIHRpdGxlOiBgU2VsZWN0ZWQgVHJhaXQgXHUwMEI3ICR7dHJhaXQubmFtZX1gLFxuICAgICAgICAgICAgbWVzc2FnZTogYCR7dHJhaXQuZGVzY3JpcHRpb259IFRhcCBhbnkgcHVsc2luZyBoYXNoLW1hcmsgb24gdGhlIGNsYWRvZ3JhbSB0byBwbGFjZSBpdC5gLFxuICAgICAgICAgICAgdGltZXN0YW1wOiBwZXJmb3JtYW5jZS5ub3coKSxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlbmRlclRyYXlzKCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy50cmFpdFRyYXlFbC5hcHBlbmRDaGlsZChjaGlwKTtcbiAgICB9XG5cbiAgICAvLyAyLiBTcGVjaW1lbnMgdHJheSAob25seSBzaG93biBvbiBtaXhlZCBsZXZlbHMpXG4gICAgaWYgKGxldmVsLmF2YWlsYWJsZVNwZWNpbWVucy5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuc3BlY2ltZW5TZWN0aW9uRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3BlY2ltZW5TZWN0aW9uRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNwZWNpbWVuVHJheUVsLmlubmVySFRNTCA9ICcnO1xuICAgICAgY29uc3QgcGxhY2VkU3BlY1NldCA9IG5ldyBTZXQoT2JqZWN0LnZhbHVlcyh0aGlzLnBsYWNlZFNwZWNpbWVucykpO1xuXG4gICAgICBmb3IgKGNvbnN0IHNwZWNJZCBvZiBsZXZlbC5hdmFpbGFibGVTcGVjaW1lbnMpIHtcbiAgICAgICAgY29uc3Qgc3BlYyA9IFNQRUNJTUVOU1tzcGVjSWRdO1xuICAgICAgICBjb25zdCBpc1BsYWNlZCA9IHBsYWNlZFNwZWNTZXQuaGFzKHNwZWNJZCk7XG4gICAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPVxuICAgICAgICAgIHRoaXMuc2VsZWN0ZWQ/LmtpbmQgPT09ICdzcGVjaW1lbicgJiYgdGhpcy5zZWxlY3RlZC5pZCA9PT0gc3BlY0lkO1xuXG4gICAgICAgIGNvbnN0IHdyYXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgd3JhcC5jbGFzc05hbWUgPVxuICAgICAgICAgICd0cmF5LWNoaXAgc3BlY2ltZW4tY2hpcCcgK1xuICAgICAgICAgIChpc1BsYWNlZCA/ICcgcGxhY2VkJyA6ICcnKSArXG4gICAgICAgICAgKGlzU2VsZWN0ZWQgPyAnIHNlbGVjdGVkJyA6ICcnKTtcblxuICAgICAgICBjb25zdCB0aHVtYiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgICAgICB0aHVtYi53aWR0aCA9IDU2O1xuICAgICAgICB0aHVtYi5oZWlnaHQgPSAzNjtcbiAgICAgICAgdGh1bWIuY2xhc3NOYW1lID0gJ3NwZWNpbWVuLXRodW1iJztcbiAgICAgICAgY29uc3QgdGN0eCA9IHRodW1iLmdldENvbnRleHQoJzJkJyk7XG4gICAgICAgIGlmICh0Y3R4KSB7XG4gICAgICAgICAgZHJhd0Zvc3NpbERpYWdyYW0odGN0eCwgc3BlY0lkLCAyOCwgMTgsIDM0LCB7XG4gICAgICAgICAgICBjb2xvcjogJyNGNEVGRTYnLFxuICAgICAgICAgICAgYWNjZW50OiAnI0U4Q0E3QScsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBsYWJlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgbGFiZWwuY2xhc3NOYW1lID0gJ3NwZWNpbWVuLWNoaXAtbmFtZSc7XG4gICAgICAgIGxhYmVsLnRleHRDb250ZW50ID0gc3BlYy5uYW1lO1xuXG4gICAgICAgIGNvbnN0IGluZm9CdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgaW5mb0J0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGluZm9CdG4uY2xhc3NOYW1lID0gJ2NoaXAtaW5zcGVjdC1idG4nO1xuICAgICAgICBpbmZvQnRuLnRleHRDb250ZW50ID0gJ2knO1xuICAgICAgICBpbmZvQnRuLnRpdGxlID0gYEluc3BlY3QgJHtzcGVjLm5hbWV9YDtcbiAgICAgICAgaW5mb0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHBsYXlDbGlja1NmeCgpO1xuICAgICAgICAgIHRoaXMub3Blbkluc3BlY3RvcihzcGVjSWQpO1xuICAgICAgICB9KTtcblxuICAgICAgICB3cmFwLmFwcGVuZENoaWxkKHRodW1iKTtcbiAgICAgICAgd3JhcC5hcHBlbmRDaGlsZChsYWJlbCk7XG4gICAgICAgIHdyYXAuYXBwZW5kQ2hpbGQoaW5mb0J0bik7XG5cbiAgICAgICAgd3JhcC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICAgICAgaWYgKChlLnRhcmdldCBhcyBIVE1MRWxlbWVudCkuY2xhc3NMaXN0LmNvbnRhaW5zKCdjaGlwLWluc3BlY3QtYnRuJykpIHJldHVybjtcbiAgICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgcGxheVBpY2t1cFNmeCgpO1xuXG4gICAgICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgICAgIHRoaXMuZHJhZyA9IHtcbiAgICAgICAgICAgIGtpbmQ6ICdzcGVjaW1lbicsXG4gICAgICAgICAgICBpZDogc3BlY0lkLFxuICAgICAgICAgICAgc291cmNlU2xvdElkOiBudWxsLFxuICAgICAgICAgICAgeDogZS5jbGllbnRYIC0gcmVjdC5sZWZ0LFxuICAgICAgICAgICAgeTogZS5jbGllbnRZIC0gcmVjdC50b3AsXG4gICAgICAgICAgICBzdGFydFg6IGUuY2xpZW50WCAtIHJlY3QubGVmdCxcbiAgICAgICAgICAgIHN0YXJ0WTogZS5jbGllbnRZIC0gcmVjdC50b3AsXG4gICAgICAgICAgICBpc0RyYWdnaW5nOiBmYWxzZSxcbiAgICAgICAgICB9O1xuICAgICAgICB9KTtcblxuICAgICAgICB3cmFwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgICAgICBpZiAoKGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50KS5jbGFzc0xpc3QuY29udGFpbnMoJ2NoaXAtaW5zcGVjdC1idG4nKSkgcmV0dXJuO1xuICAgICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgICAgdW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICBpZiAoaXNTZWxlY3RlZCkge1xuICAgICAgICAgICAgdGhpcy5zZWxlY3RlZCA9IG51bGw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWQgPSB7IGtpbmQ6ICdzcGVjaW1lbicsIGlkOiBzcGVjSWQsIHNvdXJjZVNsb3RJZDogbnVsbCB9O1xuICAgICAgICAgICAgdGhpcy5zZXRGZWVkYmFjayh7XG4gICAgICAgICAgICAgIHRvbmU6ICdpbmZvJyxcbiAgICAgICAgICAgICAgdGl0bGU6IGBTZWxlY3RlZCBTcGVjaW1lbiBcdTAwQjcgJHtzcGVjLm5hbWV9YCxcbiAgICAgICAgICAgICAgbWVzc2FnZTogYCR7c3BlYy5jdXJhdG9yTm90ZX0gVGFwIGEgYnJhbmNoIHRpcCBzbG90IHRvIHBsYWNlIGl0LmAsXG4gICAgICAgICAgICAgIHRpbWVzdGFtcDogcGVyZm9ybWFuY2Uubm93KCksXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5yZW5kZXJUcmF5cygpO1xuICAgICAgICB9KTtcblxuICAgICAgICB0aGlzLnNwZWNpbWVuVHJheUVsLmFwcGVuZENoaWxkKHdyYXApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUHJvZ3Jlc3NIVUQoKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IGV2YWxSZXN1bHQgPSBldmFsdWF0ZUJvYXJkKGxldmVsLCB0aGlzLnBsYWNlZFRyYWl0cywgdGhpcy5wbGFjZWRTcGVjaW1lbnMpO1xuICAgIHRoaXMucHJvZ3Jlc3NQaWxsRWwudGV4dENvbnRlbnQgPSBgJHtldmFsUmVzdWx0LnZhbGlkQ291bnR9LyR7ZXZhbFJlc3VsdC50b3RhbEludGVyYWN0aXZlfSBMb2NrZWRgO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRUb3RhbFN0YXJzKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIE9iamVjdC52YWx1ZXModGhpcy5zYXZlRGF0YS5sZXZlbHMpLnJlZHVjZSgoYWNjLCBwKSA9PiBhY2MgKyAocC5zdGFycyB8fCAwKSwgMCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVN0YXJzSFVEKCk6IHZvaWQge1xuICAgIGNvbnN0IHRvdGFsID0gdGhpcy5nZXRUb3RhbFN0YXJzKCk7XG4gICAgdGhpcy5zdGFyc0Rpc3BsYXlFbC50ZXh0Q29udGVudCA9IGBcdTI2MDUgJHt0b3RhbH0vJHtMRVZFTFMubGVuZ3RoICogM31gO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gaXNBdWRpb011dGVkKCk7XG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgIHRoaXMubXV0ZUJ0bi50aXRsZSA9IG11dGVkID8gJ1VubXV0ZSBBdWRpbyAoTSknIDogJ011dGUgQXVkaW8gKE0pJztcbiAgICB0aGlzLm11dGVCdG4uc2V0QXR0cmlidXRlKCdhcmlhLWxhYmVsJywgbXV0ZWQgPyAnVW5tdXRlIEF1ZGlvJyA6ICdNdXRlIEF1ZGlvJyk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBzdHJpbmcsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNwYXduUmluZyh4LCB5LCBjb2xvciwgNDgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDtcbiAgICAgIGNvbnN0IHNwZCA9IDQwICsgTWF0aC5yYW5kb20oKSAqIDkwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCxcbiAgICAgICAgbGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBtYXhMaWZlOiAwLjksXG4gICAgICAgIHNpemU6IDEuOCArIE1hdGgucmFuZG9tKCkgKiAyLjQsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blJpbmcoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBzdHJpbmcsIG1heFJhZGl1czogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yaW5ncy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgcmFkaXVzOiA4LFxuICAgICAgbWF4UmFkaXVzLFxuICAgICAgbGlmZTogMC41LFxuICAgICAgbWF4TGlmZTogMC41LFxuICAgICAgY29sb3IsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm9hcmQtc3RhZ2UnKTtcbiAgICBpZiAoIWNvbnRhaW5lcikgcmV0dXJuO1xuICAgIGNvbnN0IHJlY3QgPSBjb250YWluZXIuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKHJlY3Qud2lkdGggPiAwICYmIHJlY3QuaGVpZ2h0ID4gMCkge1xuICAgICAgdGhpcy5yZW5kZXJlci5yZXNpemUocmVjdC53aWR0aCwgcmVjdC5oZWlnaHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsIGR0KSk7XG4gICAgdGhpcy50aW1lICs9IGNsYW1wZWQ7XG4gICAgdGhpcy5yZW5kZXJlci51cGRhdGVEdXN0KGNsYW1wZWQpO1xuXG4gICAgaWYgKHRoaXMuaXNMZXZlbENvbXBsZXRlICYmIHRoaXMudmljdG9yeUFuaW0gPCAxKSB7XG4gICAgICB0aGlzLnZpY3RvcnlBbmltID0gTWF0aC5taW4oMSwgdGhpcy52aWN0b3J5QW5pbSArIGNsYW1wZWQgKiAxLjQpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC54ICs9IHAudnggKiBjbGFtcGVkO1xuICAgICAgcC55ICs9IHAudnkgKiBjbGFtcGVkO1xuICAgICAgcC52eCAqPSAwLjk0O1xuICAgICAgcC52eSAqPSAwLjk0O1xuICAgICAgcC5saWZlIC09IGNsYW1wZWQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5yaW5ncy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgciA9IHRoaXMucmluZ3NbaV07XG4gICAgICByLmxpZmUgLT0gY2xhbXBlZDtcbiAgICAgIGlmIChyLmxpZmUgPD0gMCkgdGhpcy5yaW5ncy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IGV2YWx1YXRpb24gPSBldmFsdWF0ZUJvYXJkKGxldmVsLCB0aGlzLnBsYWNlZFRyYWl0cywgdGhpcy5wbGFjZWRTcGVjaW1lbnMpO1xuXG4gICAgLy8gTGl2ZSBpbmhlcml0YW5jZSBoaWdobGlnaHQgd2hlbmV2ZXIgaG92ZXJpbmcgYSBoYXNoLW1hcmsgT1IgZHJhZ2dpbmcgYSB0cmFpdCBvdmVyIG9uZVxuICAgIGxldCBhY3RpdmVJbmhlcml0YW5jZUhhc2hJZDogc3RyaW5nIHwgbnVsbCA9IHRoaXMuaG92ZXJlZEhhc2hJZDtcbiAgICBpZiAoIWFjdGl2ZUluaGVyaXRhbmNlSGFzaElkICYmIHRoaXMuaGludFNsb3RJZCkge1xuICAgICAgaWYgKGxldmVsLmhhc2hTbG90cy5zb21lKChoKSA9PiBoLmlkID09PSB0aGlzLmhpbnRTbG90SWQpKSB7XG4gICAgICAgIGFjdGl2ZUluaGVyaXRhbmNlSGFzaElkID0gdGhpcy5oaW50U2xvdElkO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHtcbiAgICAgIGxldmVsLFxuICAgICAgcGxhY2VkVHJhaXRzOiB0aGlzLnBsYWNlZFRyYWl0cyxcbiAgICAgIHBsYWNlZFNwZWNpbWVuczogdGhpcy5wbGFjZWRTcGVjaW1lbnMsXG4gICAgICBldmFsdWF0aW9uLFxuICAgICAgaG92ZXJlZEhhc2hJZDogdGhpcy5ob3ZlcmVkSGFzaElkLFxuICAgICAgaG92ZXJlZFRpcElkOiB0aGlzLmhvdmVyZWRUaXBJZCxcbiAgICAgIGFjdGl2ZUluaGVyaXRhbmNlSGFzaElkLFxuICAgICAgaGludFNsb3RJZDogdGhpcy5oaW50U2xvdElkLFxuICAgICAgc2VsZWN0ZWQ6IHRoaXMuc2VsZWN0ZWQsXG4gICAgICBkcmFnOiB0aGlzLmRyYWcsXG4gICAgICB0aW1lOiB0aGlzLnRpbWUsXG4gICAgICB2aWN0b3J5QW5pbTogdGhpcy52aWN0b3J5QW5pbSxcbiAgICAgIHBhcnRpY2xlczogdGhpcy5wYXJ0aWNsZXMsXG4gICAgICByaW5nczogdGhpcy5yaW5ncyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcChub3c6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gKG5vdyAtIHRoaXMubGFzdFJhZlRpbWUpIC8gMTAwMDtcbiAgICB0aGlzLmxhc3RSYWZUaW1lID0gbm93O1xuICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgfVxuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgodCkgPT4gdGhpcy5sb29wKHQpKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICBsZXZlbElkOiBsZXZlbC5pZCxcbiAgICAgIGxldmVsVGl0bGU6IGxldmVsLnRpdGxlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgMyAtIHRoaXMubWlzdGFrZXMpLFxuICAgICAgbWlzdGFrZXM6IHRoaXMubWlzdGFrZXMsXG4gICAgICBoaW50c1VzZWQ6IHRoaXMuaGludHNVc2VkLFxuICAgICAgcGxhY2VkVHJhaXRzOiB7IC4uLnRoaXMucGxhY2VkVHJhaXRzIH0sXG4gICAgICBwbGFjZWRTcGVjaW1lbnM6IHsgLi4udGhpcy5wbGFjZWRTcGVjaW1lbnMgfSxcbiAgICAgIGlzTGV2ZWxDb21wbGV0ZTogdGhpcy5pc0xldmVsQ29tcGxldGUsXG4gICAgICB0b3RhbFN0YXJzOiB0aGlzLmdldFRvdGFsU3RhcnMoKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBzZWxlY3RlZEtpbmQ6IHRoaXMuc2VsZWN0ZWQ/LmtpbmQgPz8gbnVsbCxcbiAgICAgICAgc2VsZWN0ZWRJZDogdGhpcy5zZWxlY3RlZD8uaWQgPz8gbnVsbCxcbiAgICAgICAgaW5zcGVjdGVkU3BlY2ltZW46IHRoaXMuaW5zcGVjdGVkU3BlY2ltZW4sXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gdGhpcy5idWlsZFN0YXRlU25hcHNob3QoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHRoaXMuYnVpbGRTdGF0ZVNuYXBzaG90KCksXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5sYXN0UmFmVGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgfSxcbiAgICAgIGxvYWRMZXZlbDogKGluZGV4OiBudW1iZXIpID0+IHtcbiAgICAgICAgdGhpcy5sb2FkTGV2ZWwoaW5kZXgsIHRydWUpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICBuZXcgQ2xhZG9ncmFtR2FtZSgpO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztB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
