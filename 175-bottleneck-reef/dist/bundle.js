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

  // ../tmp/pf-build-phaser-shim-xwdA1p/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-xwdA1p/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/ReefScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/types.ts
  var ALLELES = [
    { id: "ruby", label: "Ruby", color: 16727386, pastelColor: 16037568, hex: "#ff3d5a", pastelHex: "#f4b6c0" },
    { id: "sapphire", label: "Sapphire", color: 3051775, pastelColor: 11851516, hex: "#2e90ff", pastelHex: "#b4d6fc" },
    { id: "emerald", label: "Emerald", color: 2086533, pastelColor: 11661267, hex: "#1fd685", pastelHex: "#b1efd3" },
    { id: "amber", label: "Amber", color: 16758812, pastelColor: 16310956, hex: "#ffb81c", pastelHex: "#f8e2ac" },
    { id: "violet", label: "Violet", color: 11820287, pastelColor: 14467319, hex: "#b45cff", pastelHex: "#dcc0f7" }
  ];
  var ALLELE_MAP = {
    ruby: ALLELES[0],
    sapphire: ALLELES[1],
    emerald: ALLELES[2],
    amber: ALLELES[3],
    violet: ALLELES[4]
  };

  // src/genetics.ts
  var nextFishId = 1;
  function resetFishIds() {
    nextFishId = 1;
  }
  function createHabitatFish(allele, habitat, immune = false) {
    const isLagoon = habitat === "lagoon";
    const nx = isLagoon ? 0.08 + Math.random() * 0.34 : 0.64 + Math.random() * 0.28;
    const ny = 0.43 + Math.random() * 0.31;
    const dir = Math.random() < 0.5 ? 1 : -1;
    return {
      id: nextFishId++,
      allele,
      habitat,
      immune,
      nx,
      ny,
      vx: dir * (0.018 + Math.random() * 0.022),
      vy: (Math.random() - 0.5) * 8e-3,
      facingRight: dir > 0,
      migrating: false,
      migrateTargetX: nx,
      migrateTargetY: ny,
      migrateDest: habitat,
      bobPhase: Math.random() * Math.PI * 2,
      sizeScale: 0.88 + Math.random() * 0.24
    };
  }
  function createInitialPopulation() {
    resetFishIds();
    const fish = [];
    for (const spec of ALLELES) {
      for (let i = 0; i < 8; i++) {
        fish.push(createHabitatFish(spec.id, "lagoon", false));
      }
    }
    return fish;
  }
  function computeHabitatMetrics(allFish, habitat) {
    const countsByAllele = {
      ruby: 0,
      sapphire: 0,
      emerald: 0,
      amber: 0,
      violet: 0
    };
    let count = 0;
    for (const f of allFish) {
      const effectiveHab = f.migrating ? f.migrateDest : f.habitat;
      if (effectiveHab === habitat) {
        countsByAllele[f.allele]++;
        count++;
      }
    }
    if (count === 0) {
      return {
        count: 0,
        countsByAllele,
        diversity: 0,
        alleleRichness: 0,
        vulnerable: true,
        wipedOut: true
      };
    }
    let sumSq = 0;
    let richness = 0;
    for (const spec of ALLELES) {
      const c = countsByAllele[spec.id];
      if (c > 0) {
        richness++;
        const p = c / count;
        sumSq += p * p;
      }
    }
    const he = 1 - sumSq;
    const diversity = Math.max(0, Math.min(1, he / 0.8));
    return {
      count,
      countsByAllele,
      diversity,
      alleleRichness: richness,
      vulnerable: diversity < 0.55 || count <= 5,
      wipedOut: false
    };
  }
  function applyHurricaneBottleneck(allFish, isFirstHurricane) {
    const lagoonFish = allFish.filter((f) => f.habitat === "lagoon");
    const islandFish = allFish.filter((f) => f.habitat === "island");
    const shuffled = [...lagoonFish];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const keepRatio = isFirstHurricane ? 0.15 : 0.35;
    const keepCount = Math.max(
      isFirstHurricane ? 6 : 4,
      Math.min(shuffled.length, Math.round(shuffled.length * keepRatio))
    );
    const lagoonBeforeAlleles = new Set(lagoonFish.map((f) => f.allele));
    const keptLagoon = shuffled.slice(0, keepCount);
    const casualties = shuffled.slice(keepCount);
    const keptIsland = [];
    if (islandFish.length > 0) {
      const islShuffled = [...islandFish];
      for (let i = islShuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [islShuffled[i], islShuffled[j]] = [islShuffled[j], islShuffled[i]];
      }
      const islKeep = Math.max(2, Math.round(islShuffled.length * 0.55));
      keptIsland.push(...islShuffled.slice(0, islKeep));
      casualties.push(...islShuffled.slice(islKeep));
    }
    const founders = [];
    if (isFirstHurricane || keptIsland.length === 0) {
      const founderCount = 4 + (Math.random() < 0.5 ? 1 : 0);
      const poolAlleles = Array.from(new Set(keptLagoon.map((f) => f.allele)));
      const primaryAllele = poolAlleles.length > 0 ? poolAlleles[Math.floor(Math.random() * poolAlleles.length)] : "ruby";
      const secondaryAllele = poolAlleles.find((a) => a !== primaryAllele) ?? primaryAllele;
      for (let i = 0; i < founderCount; i++) {
        const allele = i === founderCount - 1 && Math.random() < 0.65 ? secondaryAllele : primaryAllele;
        const founder = createHabitatFish(allele, "island", false);
        founder.nx = 0.36 + Math.random() * 0.12;
        founder.ny = 0.38 + Math.random() * 0.14;
        founder.migrating = true;
        founder.migrateDest = "island";
        founder.migrateTargetX = 0.66 + Math.random() * 0.24;
        founder.migrateTargetY = 0.45 + Math.random() * 0.26;
        founders.push(founder);
      }
    }
    const survivors = [...keptLagoon, ...keptIsland, ...founders];
    const lagoonAfterAlleles = new Set(keptLagoon.map((f) => f.allele));
    const erasedAlleles = [];
    for (const a of lagoonBeforeAlleles) {
      if (!lagoonAfterAlleles.has(a)) {
        erasedAlleles.push(a);
      }
    }
    return { survivors, casualties, founders, erasedAlleles };
  }
  var PATHOGEN_NAMES = [
    "Coral Blight",
    "Reef Virus",
    "Pale-Scale Plague",
    "Gill-Rot Outbreak",
    "White-Band Pathogen"
  ];
  function pickOutbreakTarget(allFish, season) {
    const lagoon = computeHabitatMetrics(allFish, "lagoon");
    const island = computeHabitatMetrics(allFish, "island");
    let target;
    if (island.count > 0 && lagoon.count > 0) {
      if (island.diversity <= lagoon.diversity) {
        target = "island";
      } else {
        target = "lagoon";
      }
    } else if (island.count > 0) {
      target = "island";
    } else if (lagoon.count > 0) {
      target = "lagoon";
    } else {
      return null;
    }
    const metrics = target === "lagoon" ? lagoon : island;
    const missingAlleles = ALLELES.map((a) => a.id).filter(
      (id) => metrics.countsByAllele[id] === 0
    );
    const presentAlleles = ALLELES.map((a) => a.id).filter(
      (id) => metrics.countsByAllele[id] > 0
    );
    let resistantAllele;
    if (missingAlleles.length > 0 && (metrics.diversity < 0.55 || Math.random() < 0.6)) {
      resistantAllele = missingAlleles[Math.floor(Math.random() * missingAlleles.length)];
    } else if (presentAlleles.length > 0) {
      resistantAllele = presentAlleles[Math.floor(Math.random() * presentAlleles.length)];
    } else {
      resistantAllele = "emerald";
    }
    const pathogenName = PATHOGEN_NAMES[(season - 1) % PATHOGEN_NAMES.length];
    return { target, resistantAllele, pathogenName };
  }
  function resolveOutbreak(allFish, targetHabitat, resistantAllele, corridorActive) {
    const targetFish = allFish.filter((f) => f.habitat === targetHabitat);
    const otherFish = allFish.filter((f) => f.habitat !== targetHabitat);
    const metrics = computeHabitatMetrics(allFish, targetHabitat);
    const resistantFish = targetFish.filter(
      (f) => f.allele === resistantAllele || f.immune
    );
    if (metrics.diversity >= 0.65 && targetFish.length >= 6) {
      const casualties = [];
      const survivors = [];
      for (const f of targetFish) {
        if (f.allele === resistantAllele || f.immune) {
          f.immune = true;
          survivors.push(f);
        } else if (Math.random() < 0.25) {
          casualties.push(f);
        } else {
          survivors.push(f);
        }
      }
      return {
        type: "buffered",
        survivors: [...otherFish, ...survivors],
        casualties,
        immuneEmergences: survivors.filter((f) => f.immune),
        summaryText: `High genetic diversity buffered ${targetHabitat === "lagoon" ? "Main Lagoon" : "Island Colony"} against the outbreak!`
      };
    }
    if (corridorActive && targetFish.length > 0) {
      const casualties = [];
      const survivors = [];
      for (const f of targetFish) {
        if (f.allele === resistantAllele || f.immune || Math.random() < 0.78) {
          if (f.allele === resistantAllele) f.immune = true;
          survivors.push(f);
        } else {
          casualties.push(f);
        }
      }
      return {
        type: "rescued",
        survivors: [...otherFish, ...survivors],
        casualties,
        immuneEmergences: survivors.filter((f) => f.immune),
        summaryText: `Wildlife Corridor gene flow rescued ${targetHabitat === "lagoon" ? "Main Lagoon" : "Island Colony"}!`
      };
    }
    if (resistantFish.length > 0) {
      const casualties = targetFish.filter((f) => !resistantFish.includes(f));
      for (const f of resistantFish) {
        f.immune = true;
      }
      return {
        type: "immune_survivors",
        survivors: [...otherFish, ...resistantFish],
        casualties,
        immuneEmergences: resistantFish,
        summaryText: `Immune ${resistantAllele.toUpperCase()} morphs survived the pathogen and held the reef!`
      };
    }
    if (targetFish.length >= 3 && metrics.diversity >= 0.35 && Math.random() < 0.28) {
      const luckyCount = Math.min(2, targetFish.length);
      const immuneOnes = targetFish.slice(0, luckyCount);
      const casualties = targetFish.slice(luckyCount);
      for (const f of immuneOnes) {
        f.allele = resistantAllele;
        f.immune = true;
      }
      return {
        type: "immune_survivors",
        survivors: [...otherFish, ...immuneOnes],
        casualties,
        immuneEmergences: immuneOnes,
        summaryText: `Rare Immune ${resistantAllele.toUpperCase()} Survivor Morphs emerged just in time!`
      };
    }
    return {
      type: "wipeout",
      survivors: [...otherFish],
      casualties: [...targetFish],
      immuneEmergences: [],
      summaryText: `INSTANT COLONY WIPEOUT! Low diversity left ${targetHabitat === "lagoon" ? "Main Lagoon" : "Island Colony"} defenseless!`
    };
  }
  function triggerCorridorGeneFlow(allFish, priorityDest) {
    const lagoonM = computeHabitatMetrics(allFish, "lagoon");
    const islandM = computeHabitatMetrics(allFish, "island");
    const migrants = [];
    const reintroducedAlleles = [];
    const updated = [...allFish];
    const sendBetween = (from, to, maxSend) => {
      const fromFish = updated.filter((f) => f.habitat === from && !f.migrating);
      if (fromFish.length <= 2) return;
      const toMetrics = to === "lagoon" ? lagoonM : islandM;
      const sorted = [...fromFish].sort(
        (a, b) => toMetrics.countsByAllele[a.allele] - toMetrics.countsByAllele[b.allele]
      );
      const count = Math.min(maxSend, Math.max(1, Math.floor(fromFish.length / 2)));
      for (let i = 0; i < count; i++) {
        const f = sorted[i];
        if (!f) break;
        if (toMetrics.countsByAllele[f.allele] === 0 && !reintroducedAlleles.includes(f.allele)) {
          reintroducedAlleles.push(f.allele);
        }
        f.migrating = true;
        f.migrateDest = to;
        f.migrateTargetX = to === "island" ? 0.65 + Math.random() * 0.25 : 0.1 + Math.random() * 0.3;
        f.migrateTargetY = 0.45 + Math.random() * 0.26;
        migrants.push(f);
      }
    };
    if (priorityDest === "island" || islandM.diversity <= lagoonM.diversity) {
      sendBetween("lagoon", "island", 4);
      sendBetween("island", "lagoon", 2);
    } else {
      sendBetween("island", "lagoon", 4);
      sendBetween("lagoon", "island", 2);
    }
    const targetForOuter = priorityDest ?? (islandM.diversity <= lagoonM.diversity ? "island" : "lagoon");
    const targetMetrics = targetForOuter === "lagoon" ? lagoonM : islandM;
    const missing = ALLELES.map((a) => a.id).filter((id) => targetMetrics.countsByAllele[id] === 0);
    const pickList = missing.length > 0 ? missing : ALLELES.map((a) => a.id);
    for (let i = 0; i < 2; i++) {
      const allele = pickList[i % pickList.length];
      if (!reintroducedAlleles.includes(allele) && targetMetrics.countsByAllele[allele] === 0) {
        reintroducedAlleles.push(allele);
      }
      const newcomer = createHabitatFish(allele, targetForOuter, false);
      newcomer.nx = 0.51;
      newcomer.ny = 0.54 + (Math.random() - 0.5) * 0.08;
      newcomer.migrating = true;
      newcomer.migrateDest = targetForOuter;
      newcomer.migrateTargetX = targetForOuter === "island" ? 0.68 + Math.random() * 0.22 : 0.14 + Math.random() * 0.26;
      newcomer.migrateTargetY = 0.45 + Math.random() * 0.25;
      updated.push(newcomer);
      migrants.push(newcomer);
    }
    return { updatedFish: updated, migrants, reintroducedAlleles };
  }
  function applySeasonalReproduction(allFish) {
    const result = [...allFish];
    const capPerReef = 26;
    for (const hab of ["lagoon", "island"]) {
      const residents = result.filter((f) => f.habitat === hab);
      if (residents.length === 0) continue;
      const room = Math.max(0, capPerReef - residents.length);
      const births = Math.min(room, Math.max(2, Math.round(residents.length * 0.45)));
      for (let i = 0; i < births; i++) {
        const parent = residents[Math.floor(Math.random() * residents.length)];
        const baby = createHabitatFish(parent.allele, hab, parent.immune && Math.random() < 0.7);
        baby.sizeScale = 0.8 + Math.random() * 0.18;
        result.push(baby);
      }
    }
    return result;
  }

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
  var ReefAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.7,
        muteStorageKey: "bottleneck_reef_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/reef_bgm.mp3",
        bubble: "assets/audio/bubble_pop.wav",
        marble: "assets/audio/marble_clink.wav",
        storm: "assets/audio/storm_whoosh.wav",
        corridor: "assets/audio/corridor_chime.wav",
        warning: "assets/audio/warning_pulse.wav",
        wipeout: "assets/audio/wipeout_hit.wav",
        immune: "assets/audio/immune_sparkle.wav",
        fanfare: "assets/audio/rescue_fanfare.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var reefAudio = new ReefAudio();

  // src/scenes/ReefScene.ts
  var ReefScene = class extends import_phaser.default.Scene {
    // Core simulation state
    screen = "title";
    phase = "calm";
    season = 1;
    maxSeasons = 6;
    score = 0;
    totalRescues = 0;
    totalImmuneEmergences = 0;
    totalWipeouts = 0;
    fishList = [];
    fishVisuals = /* @__PURE__ */ new Map();
    corridor = {
      active: false,
      seasonsRemaining: 0,
      charges: 2,
      maxCharges: 3
    };
    outbreak = {
      active: false,
      targetHabitat: "island",
      pathogenName: "",
      resistantAllele: "emerald",
      timeRemaining: 0,
      duration: 7.5,
      rescued: false
    };
    fieldNote = "Main Lagoon thrives with 5 colorful alleles (100% diversity).";
    hurricaneTimer = 0;
    hurricaneApplied = false;
    islandEverColonized = false;
    warningPulseAccum = 0;
    elapsedTime = 0;
    isPaused = false;
    isCoarsePointer = false;
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    // Display objects
    bgImage;
    causticGfx;
    bubbleGfx;
    corridorSlotGfx;
    corridorSlotZone;
    corridorSlotLabel;
    corridorArchSprite;
    fishLayer;
    stormVortex;
    stormRainGfx;
    pieGfx;
    lagoonPieLabel;
    lagoonPieSub;
    islandPieLabel;
    islandPieSub;
    lagoonSkull;
    islandSkull;
    outbreakBannerBg;
    outbreakBannerText;
    // Allele-Marble Jars
    lagoonJarImg;
    islandJarImg;
    jarMarbleGfx;
    lagoonJarLabel;
    islandJarLabel;
    // Top & Bottom HUD
    topHudGfx;
    seasonText;
    scoreText;
    corridorHudText;
    muteBtnBg;
    muteBtnText;
    muteBtnZone;
    bottomDockGfx;
    fieldNoteText;
    actionBtnBg;
    actionBtnText;
    actionBtnZone;
    corridorBtnBg;
    corridorBtnText;
    corridorBtnZone;
    // Overlays
    titleContainer;
    titleStartZone;
    gameOverContainer;
    playAgainZone;
    floatingBanners = [];
    ambientBubbles = [];
    resizeHandler;
    constructor() {
      super({ key: "ReefScene" });
    }
    init() {
      this.screen = "title";
      this.phase = "calm";
      this.season = 1;
      this.score = 0;
      this.totalRescues = 0;
      this.totalImmuneEmergences = 0;
      this.totalWipeouts = 0;
      this.hurricaneTimer = 0;
      this.hurricaneApplied = false;
      this.islandEverColonized = false;
      this.warningPulseAccum = 0;
      this.elapsedTime = 0;
      this.isPaused = false;
      this.corridor = { active: false, seasonsRemaining: 0, charges: 2, maxCharges: 3 };
      this.outbreak = {
        active: false,
        targetHabitat: "island",
        pathogenName: "",
        resistantAllele: "emerald",
        timeRemaining: 0,
        duration: 7.5,
        rescued: false
      };
      this.fieldNote = "Main Lagoon thrives with 5 colorful alleles (100% diversity).";
      this.fishVisuals.clear();
      this.floatingBanners = [];
      this.isCoarsePointer = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches === true;
    }
    preload() {
      this.load.image("reef_bg", "assets/backgrounds/reef_diorama_bg.png");
      this.load.image("coral_skull", "assets/sprites/coral_skull.png");
      this.load.image("corridor_arch", "assets/sprites/corridor_arch.png");
      this.load.image("storm_vortex", "assets/sprites/storm_vortex.png");
      this.load.image("marble_jar", "assets/sprites/marble_jar.png");
      this.load.spritesheet("fish_swim", "assets/sprites/fish_swim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      reefAudio.init().catch(() => {
      });
      if (!this.anims.exists("fish_swim_loop")) {
        this.anims.create({
          key: "fish_swim_loop",
          frames: this.anims.generateFrameNumbers("fish_swim", { start: 2, end: 17 }),
          frameRate: 10,
          repeat: -1
        });
      }
      this.viewW = this.scale.width;
      this.viewH = this.scale.height;
      this.bgImage = this.add.image(0, 0, "reef_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.causticGfx = this.add.graphics().setDepth(2);
      this.bubbleGfx = this.add.graphics().setDepth(3);
      this.ambientBubbles = [];
      for (let i = 0; i < 24; i++) {
        this.ambientBubbles.push({
          nx: Math.random(),
          ny: 0.25 + Math.random() * 0.72,
          speed: 0.025 + Math.random() * 0.04,
          radius: 2 + Math.random() * 4.5,
          alpha: 0.22 + Math.random() * 0.35
        });
      }
      this.corridorSlotGfx = this.add.graphics().setDepth(6);
      this.corridorArchSprite = this.add.image(0, 0, "corridor_arch").setOrigin(0.5, 0.5).setDepth(7).setVisible(false);
      this.corridorSlotLabel = this.add.text(0, 0, this.isCoarsePointer ? "TAP CHANNEL\nBUILD CORRIDOR" : "CLICK CHANNEL\nBUILD CORRIDOR", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "15px",
        color: "#e6fffb",
        align: "center",
        stroke: "#072a40",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(8);
      this.corridorSlotZone = this.add.zone(0, 0, 180, 120).setOrigin(0.5).setDepth(9).setInteractive({ useHandCursor: true });
      this.corridorSlotZone.on("pointerdown", () => {
        if (this.screen === "playing") {
          this.tryPlaceCorridor();
        }
      });
      this.fishLayer = this.add.container(0, 0).setDepth(10);
      this.stormRainGfx = this.add.graphics().setDepth(15);
      this.stormVortex = this.add.image(-300, 180, "storm_vortex").setOrigin(0.5).setDepth(16).setVisible(false);
      this.pieGfx = this.add.graphics().setDepth(20);
      const labelStyle = {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "16px",
        color: "#ffffff",
        stroke: "#06263b",
        strokeThickness: 4
      };
      const subStyle = {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#d9f7ff",
        stroke: "#06263b",
        strokeThickness: 3
      };
      this.lagoonPieLabel = this.add.text(0, 0, "MAIN LAGOON", labelStyle).setOrigin(0.5).setDepth(21);
      this.lagoonPieSub = this.add.text(0, 0, "", subStyle).setOrigin(0.5).setDepth(21);
      this.islandPieLabel = this.add.text(0, 0, "ISLAND COLONY", labelStyle).setOrigin(0.5).setDepth(21);
      this.islandPieSub = this.add.text(0, 0, "", subStyle).setOrigin(0.5).setDepth(21);
      this.lagoonSkull = this.add.image(0, 0, "coral_skull").setOrigin(0.5).setDepth(22).setVisible(false);
      this.islandSkull = this.add.image(0, 0, "coral_skull").setOrigin(0.5).setDepth(22).setVisible(false);
      this.outbreakBannerBg = this.add.graphics().setDepth(23);
      this.outbreakBannerText = this.add.text(0, 0, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#fff2f5",
        stroke: "#4a071d",
        strokeThickness: 4,
        align: "center"
      }).setOrigin(0.5).setDepth(24).setVisible(false);
      this.jarMarbleGfx = this.add.graphics().setDepth(26);
      this.lagoonJarImg = this.add.image(0, 0, "marble_jar").setOrigin(0.5).setDepth(25).setAlpha(0.92);
      this.islandJarImg = this.add.image(0, 0, "marble_jar").setOrigin(0.5).setDepth(25).setAlpha(0.92);
      const jarLabelStyle = {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "13px",
        color: "#fff8dc",
        stroke: "#072a40",
        strokeThickness: 4
      };
      this.lagoonJarLabel = this.add.text(0, 0, "LAGOON ALLELES", jarLabelStyle).setOrigin(0.5).setDepth(27);
      this.islandJarLabel = this.add.text(0, 0, "ISLAND ALLELES", jarLabelStyle).setOrigin(0.5).setDepth(27);
      this.topHudGfx = this.add.graphics().setDepth(30);
      const hudStyle = {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#ffffff",
        stroke: "#072a40",
        strokeThickness: 3
      };
      this.seasonText = this.add.text(0, 0, "SEASON 1 / 6", hudStyle).setOrigin(0, 0.5).setDepth(31);
      this.scoreText = this.add.text(0, 0, "SCORE: 0", { ...hudStyle, color: "#ffe169" }).setOrigin(0.5, 0.5).setDepth(31);
      this.corridorHudText = this.add.text(0, 0, "CORRIDORS: 2", { ...hudStyle, color: "#7ef9ff" }).setOrigin(1, 0.5).setDepth(31);
      this.muteBtnBg = this.add.graphics().setDepth(31);
      this.muteBtnText = this.add.text(0, 0, "SFX ON", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "14px",
        color: "#ffffff"
      }).setOrigin(0.5).setDepth(32);
      this.muteBtnZone = this.add.zone(0, 0, 76, 44).setOrigin(0.5).setDepth(33).setInteractive({ useHandCursor: true });
      this.muteBtnZone.on("pointerdown", () => {
        reefAudio.unlockAndStartBgm();
        const muted = reefAudio.toggleMute();
        this.muteBtnText.setText(muted ? "MUTED" : "SFX ON");
        this.drawHudChrome();
      });
      this.bottomDockGfx = this.add.graphics().setDepth(30);
      this.fieldNoteText = this.add.text(0, 0, this.fieldNote, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#e8fbff",
        align: "center",
        wordWrap: { width: 460 }
      }).setOrigin(0.5).setDepth(31);
      this.actionBtnBg = this.add.graphics().setDepth(31);
      this.actionBtnText = this.add.text(0, 0, "UNLEASH HURRICANE", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "17px",
        color: "#072a40"
      }).setOrigin(0.5).setDepth(32);
      this.actionBtnZone = this.add.zone(0, 0, 210, 46).setOrigin(0.5).setDepth(33).setInteractive({ useHandCursor: true });
      this.actionBtnZone.on("pointerdown", () => {
        if (this.screen === "playing") {
          this.handlePrimaryAction();
        }
      });
      this.corridorBtnBg = this.add.graphics().setDepth(31);
      this.corridorBtnText = this.add.text(0, 0, "BUILD CORRIDOR", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "16px",
        color: "#052b36"
      }).setOrigin(0.5).setDepth(32);
      this.corridorBtnZone = this.add.zone(0, 0, 170, 46).setOrigin(0.5).setDepth(33).setInteractive({ useHandCursor: true });
      this.corridorBtnZone.on("pointerdown", () => {
        if (this.screen === "playing") {
          this.tryPlaceCorridor();
        }
      });
      this.fishList = createInitialPopulation();
      this.syncFishVisuals();
      this.buildTitleOverlay();
      this.buildGameOverOverlay();
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.screen === "title") this.startSimulation();
        else if (this.screen === "playing") this.handlePrimaryAction();
        else if (this.screen === "gameover") this.restartSimulation();
      });
      this.input.keyboard?.on("keydown-ENTER", () => {
        if (this.screen === "title") this.startSimulation();
        else if (this.screen === "playing") this.handlePrimaryAction();
        else if (this.screen === "gameover") this.restartSimulation();
      });
      this.input.keyboard?.on("keydown-C", () => {
        if (this.screen === "playing") this.tryPlaceCorridor();
      });
      this.resizeHandler = (gameSize) => {
        this.viewW = gameSize.width;
        this.viewH = gameSize.height;
        this.applyLayout();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.setGameplayHudVisible(false);
      this.applyLayout();
      this.syncWindowState();
    }
    buildTitleOverlay() {
      this.titleContainer = this.add.container(0, 0).setDepth(50);
      const card = this.add.graphics();
      card.fillStyle(404548, 0.86);
      card.fillRoundedRect(-275, -138, 550, 276, 24);
      card.lineStyle(4, 5169900, 0.95);
      card.strokeRoundedRect(-275, -138, 550, 276, 24);
      card.lineStyle(2, 16765286, 0.5);
      card.strokeRoundedRect(-267, -130, 534, 260, 18);
      const title = this.add.text(0, -86, "BOTTLENECK REEF", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "46px",
        color: "#ffe169",
        stroke: "#041c2c",
        strokeThickness: 7
      }).setOrigin(0.5);
      const subtitle = this.add.text(0, -36, "Genetic Drift \u2022 Bottleneck Effect \u2022 Founder Effect", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#7ef9ff",
        stroke: "#041c2c",
        strokeThickness: 3
      }).setOrigin(0.5);
      const desc = this.add.text(
        0,
        14,
        "A hurricane randomly erases 85% of the reef, leaving tiny founder colonies\nvulnerable to Coral Blight. Build Wildlife Corridors to restore gene flow!",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "14px",
          color: "#e8fbff",
          align: "center",
          lineSpacing: 5
        }
      ).setOrigin(0.5);
      const btnBg = this.add.graphics();
      btnBg.fillStyle(16758812, 1);
      btnBg.fillRoundedRect(-128, 60, 256, 54, 16);
      btnBg.lineStyle(3, 16774084, 1);
      btnBg.strokeRoundedRect(-128, 60, 256, 54, 16);
      const btnTxt = this.add.text(0, 87, "START SIMULATION", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color: "#06263b"
      }).setOrigin(0.5);
      this.titleStartZone = this.add.zone(0, 87, 260, 58).setOrigin(0.5).setInteractive({ useHandCursor: true });
      this.titleStartZone.on("pointerdown", () => this.startSimulation());
      this.titleContainer.add([card, title, subtitle, desc, btnBg, btnTxt, this.titleStartZone]);
    }
    buildGameOverOverlay() {
      this.gameOverContainer = this.add.container(0, 0).setDepth(60).setVisible(false);
      this.playAgainZone = this.add.zone(0, 0, 200, 50).setInteractive({ useHandCursor: true });
    }
    setGameplayHudVisible(visible) {
      this.topHudGfx.setVisible(visible);
      this.seasonText.setVisible(visible);
      this.scoreText.setVisible(visible);
      this.corridorHudText.setVisible(visible);
      this.muteBtnBg.setVisible(visible);
      this.muteBtnText.setVisible(visible);
      this.muteBtnZone.setVisible(visible);
      this.bottomDockGfx.setVisible(visible);
      this.fieldNoteText.setVisible(visible);
      this.actionBtnBg.setVisible(visible);
      this.actionBtnText.setVisible(visible);
      this.actionBtnZone.setVisible(visible);
      this.corridorBtnBg.setVisible(visible);
      this.corridorBtnText.setVisible(visible);
      this.corridorBtnZone.setVisible(visible);
      this.pieGfx.setVisible(visible);
      this.lagoonPieLabel.setVisible(visible);
      this.lagoonPieSub.setVisible(visible);
      this.islandPieLabel.setVisible(visible);
      this.islandPieSub.setVisible(visible);
      this.lagoonJarImg.setVisible(visible);
      this.islandJarImg.setVisible(visible);
      this.jarMarbleGfx.setVisible(visible);
      this.lagoonJarLabel.setVisible(visible);
      this.islandJarLabel.setVisible(visible);
      this.corridorSlotGfx.setVisible(visible);
      this.corridorSlotLabel.setVisible(visible && !this.corridor.active);
      this.corridorSlotZone.setVisible(visible);
    }
    startSimulation() {
      if (this.screen !== "title") return;
      reefAudio.unlockAndStartBgm();
      reefAudio.play("corridor", { volume: 0.65 });
      this.screen = "playing";
      this.titleContainer.setVisible(false);
      this.setGameplayHudVisible(true);
      this.phase = "calm";
      this.season = 1;
      this.fieldNote = 'Season 1: Lagoon holds 5 alleles (100% diversity). Click "Unleash Hurricane" to simulate a Bottleneck!';
      this.updateActionButtonState();
      this.applyLayout();
      this.syncWindowState();
    }
    restartSimulation() {
      reefAudio.unlockAndStartBgm();
      reefAudio.play("bubble");
      this.gameOverContainer.setVisible(false);
      for (const vis of this.fishVisuals.values()) {
        vis.sprite.destroy();
        vis.halo.destroy();
      }
      this.fishVisuals.clear();
      this.screen = "playing";
      this.phase = "calm";
      this.season = 1;
      this.score = 0;
      this.totalRescues = 0;
      this.totalImmuneEmergences = 0;
      this.totalWipeouts = 0;
      this.hurricaneTimer = 0;
      this.hurricaneApplied = false;
      this.islandEverColonized = false;
      this.corridor = { active: false, seasonsRemaining: 0, charges: 2, maxCharges: 3 };
      this.outbreak = {
        active: false,
        targetHabitat: "island",
        pathogenName: "",
        resistantAllele: "emerald",
        timeRemaining: 0,
        duration: 7.5,
        rescued: false
      };
      this.corridorArchSprite.setVisible(false);
      this.lagoonSkull.setVisible(false);
      this.islandSkull.setVisible(false);
      this.outbreakBannerText.setVisible(false);
      this.outbreakBannerBg.clear();
      this.stormVortex.setVisible(false);
      this.stormRainGfx.clear();
      this.fishList = createInitialPopulation();
      this.syncFishVisuals();
      this.setGameplayHudVisible(true);
      this.fieldNote = 'Season 1: Lagoon holds 5 alleles (100% diversity). Click "Unleash Hurricane" to simulate a Bottleneck!';
      this.updateActionButtonState();
      this.applyLayout();
      this.syncWindowState();
    }
    handlePrimaryAction() {
      if (this.screen !== "playing") return;
      reefAudio.unlockAndStartBgm();
      if (this.phase === "calm") {
        this.startHurricanePhase();
      } else if (this.phase === "summary") {
        this.advanceToNextSeason();
      } else if (this.phase === "outbreak") {
        this.tryPlaceCorridor();
      }
    }
    startHurricanePhase() {
      this.phase = "hurricane";
      this.hurricaneTimer = 2.4;
      this.hurricaneApplied = false;
      this.stormVortex.setVisible(true);
      this.stormVortex.setPosition(-120, this.viewH * 0.36);
      reefAudio.play("storm", { volume: 0.85 });
      this.fieldNote = this.season === 1 ? "HURRICANE BOTTLENECK! Random mortality wipes out ~85% of the lagoon (Genetic Drift)..." : `Season ${this.season} Storm sweeps the reef! Random allele loss threatens small colonies...`;
      this.updateActionButtonState();
      this.syncWindowState();
    }
    executeHurricaneImpact() {
      const isFirst = this.season === 1;
      const res = applyHurricaneBottleneck(this.fishList, isFirst);
      this.fishList = res.survivors;
      for (const dead of res.casualties) {
        const vis = this.fishVisuals.get(dead.id);
        if (vis) {
          vis.sprite.destroy();
          vis.halo.destroy();
          this.fishVisuals.delete(dead.id);
        }
      }
      this.syncFishVisuals();
      reefAudio.play("marble", { volume: 0.75, rate: 0.85 });
      this.cameras.main.shake(320, 8e-3);
      const erasedStr = res.erasedAlleles.length > 0 ? `Erased alleles: ${res.erasedAlleles.map((a) => ALLELE_MAP[a].label).join(", ")}!` : "Rare alleles shrunk dangerously!";
      if (res.founders.length > 0) {
        this.islandEverColonized = true;
      }
      if (isFirst) {
        this.spawnBanner(0.25, 0.45, "-85% BOTTLENECK!", "#ff6b81");
        this.spawnBanner(0.77, 0.45, `FOUNDER EFFECT (${res.founders.length} FISH)!`, "#ffe169");
        this.fieldNote = `Bottleneck & Founder Effect: ${res.founders.length} storm survivors founded the Island. ${erasedStr}`;
      } else {
        this.spawnBanner(0.5, 0.43, "GENETIC DRIFT!", "#7ef9ff");
        this.fieldNote = `Storm Drift: Random deaths reshaped allele ratios. ${erasedStr}`;
      }
    }
    startOutbreakPhase() {
      const picked = pickOutbreakTarget(this.fishList, this.season);
      if (!picked) {
        this.checkWinLoss();
        return;
      }
      this.phase = "outbreak";
      this.outbreak = {
        active: true,
        targetHabitat: picked.target,
        pathogenName: picked.pathogenName,
        resistantAllele: picked.resistantAllele,
        timeRemaining: 7.5,
        duration: 7.5,
        rescued: false
      };
      this.warningPulseAccum = 0;
      reefAudio.play("warning", { volume: 0.8 });
      const habName = picked.target === "lagoon" ? "Main Lagoon" : "Island Colony";
      const resLabel = ALLELE_MAP[picked.resistantAllele].label;
      this.fieldNote = `${picked.pathogenName} hits ${habName}! Only ${resLabel} resists it \u2014 Build a Wildlife Corridor to restore gene flow!`;
      this.updateActionButtonState();
      this.syncWindowState();
    }
    tryPlaceCorridor() {
      if (this.screen !== "playing") return;
      reefAudio.unlockAndStartBgm();
      if (this.corridor.active) {
        this.spawnBanner(0.52, 0.5, "CORRIDOR ALREADY ACTIVE!", "#7ef9ff");
        return;
      }
      if (this.corridor.charges <= 0) {
        this.spawnBanner(0.52, 0.5, "NO CORRIDOR CHARGES!", "#ff8fa3");
        reefAudio.play("warning", { volume: 0.45, rate: 1.2 });
        return;
      }
      this.corridor.charges--;
      this.corridor.active = true;
      this.corridor.seasonsRemaining = 2;
      this.corridorArchSprite.setVisible(true);
      this.corridorArchSprite.setScale(0.1);
      this.tweens.add({
        targets: this.corridorArchSprite,
        scaleX: this.getCorridorScale(),
        scaleY: this.getCorridorScale(),
        duration: 420,
        ease: "Back.easeOut"
      });
      reefAudio.play("corridor", { volume: 0.85 });
      reefAudio.play("marble", { volume: 0.65, rate: 1.15 });
      const priority = this.outbreak.active ? this.outbreak.targetHabitat : void 0;
      const flow = triggerCorridorGeneFlow(this.fishList, priority);
      this.fishList = flow.updatedFish;
      this.syncFishVisuals();
      this.score += 120;
      const restoredNames = flow.reintroducedAlleles.map((a) => ALLELE_MAP[a].label);
      const msg = restoredNames.length > 0 ? `GENE FLOW! +${restoredNames.join(", ")}` : "WILDLIFE CORRIDOR OPEN!";
      this.spawnBanner(0.52, 0.46, msg, "#7ef9ff");
      if (this.outbreak.active) {
        this.outbreak.rescued = true;
        this.totalRescues++;
        this.score += 150;
        this.outbreak.timeRemaining = Math.min(this.outbreak.timeRemaining, 1.4);
        this.fieldNote = `Wildlife Corridor built! Migrating fish restore gene flow and rescue the colony!`;
      } else {
        this.fieldNote = `Wildlife Corridor bridges the trench! Fish migrate between reefs, boosting genetic diversity.`;
      }
      this.updateActionButtonState();
      this.syncWindowState();
    }
    finishOutbreakPhase() {
      const outcome = resolveOutbreak(
        this.fishList,
        this.outbreak.targetHabitat,
        this.outbreak.resistantAllele,
        this.corridor.active
      );
      this.outbreak.active = false;
      this.outbreakBannerText.setVisible(false);
      this.outbreakBannerBg.clear();
      for (const dead of outcome.casualties) {
        const vis = this.fishVisuals.get(dead.id);
        if (vis) {
          vis.sprite.destroy();
          vis.halo.destroy();
          this.fishVisuals.delete(dead.id);
        }
      }
      this.fishList = outcome.survivors;
      this.syncFishVisuals();
      const targetX = this.outbreak.targetHabitat === "lagoon" ? 0.25 : 0.78;
      if (outcome.type === "wipeout") {
        this.totalWipeouts++;
        reefAudio.play("wipeout", { volume: 0.9 });
        this.cameras.main.shake(420, 0.012);
        this.spawnBanner(targetX, 0.4, "COLONY WIPEOUT!", "#ff3d5a");
      } else if (outcome.type === "immune_survivors") {
        this.totalImmuneEmergences += Math.max(1, outcome.immuneEmergences.length);
        this.score += 140;
        reefAudio.play("immune", { volume: 0.85 });
        this.spawnBanner(targetX, 0.4, "IMMUNE SURVIVOR MORPHS!", "#ffe169");
      } else if (outcome.type === "rescued") {
        this.score += 180;
        reefAudio.play("fanfare", { volume: 0.75 });
        this.spawnBanner(targetX, 0.4, "COLONY RESCUED!", "#1fd685");
      } else {
        this.score += 160;
        reefAudio.play("fanfare", { volume: 0.65 });
        this.spawnBanner(targetX, 0.4, "DIVERSITY BUFFERED!", "#7ef9ff");
      }
      this.fieldNote = outcome.summaryText;
      this.phase = "summary";
      if (!this.checkWinLoss()) {
        this.updateActionButtonState();
      }
      this.syncWindowState();
    }
    advanceToNextSeason() {
      this.fishList = applySeasonalReproduction(this.fishList);
      this.syncFishVisuals();
      reefAudio.play("bubble", { volume: 0.65 });
      const lagM = computeHabitatMetrics(this.fishList, "lagoon");
      const islM = computeHabitatMetrics(this.fishList, "island");
      this.score += Math.round((lagM.diversity + islM.diversity) * 100) + (lagM.alleleRichness + islM.alleleRichness) * 15;
      if (this.corridor.active) {
        this.corridor.seasonsRemaining--;
        if (this.corridor.seasonsRemaining <= 0) {
          this.corridor.active = false;
          this.corridorArchSprite.setVisible(false);
        } else {
          const flow = triggerCorridorGeneFlow(this.fishList);
          this.fishList = flow.updatedFish;
          this.syncFishVisuals();
        }
      }
      this.corridor.charges = Math.min(this.corridor.maxCharges, this.corridor.charges + 1);
      if (this.season >= this.maxSeasons) {
        this.showGameOver(true, "Reef populations survived all 6 seasons with resilient gene flow!");
        return;
      }
      this.season++;
      this.phase = "calm";
      this.fieldNote = `Season ${this.season}: Surviving morphs bred (+1 Corridor charge). Launch Season ${this.season} Event or build a Corridor!`;
      this.updateActionButtonState();
      this.syncWindowState();
    }
    checkWinLoss() {
      const lagM = computeHabitatMetrics(this.fishList, "lagoon");
      const islM = computeHabitatMetrics(this.fishList, "island");
      if (lagM.count === 0 && islM.count === 0) {
        this.showGameOver(
          false,
          "Both Main Lagoon and Island Colony collapsed after severe genetic drift and disease."
        );
        return true;
      }
      return false;
    }
    showGameOver(won, reason) {
      this.screen = "gameover";
      this.outbreak.active = false;
      this.outbreakBannerText.setVisible(false);
      this.outbreakBannerBg.clear();
      this.stormVortex.setVisible(false);
      this.stormRainGfx.clear();
      if (won) {
        reefAudio.play("fanfare", { volume: 0.9 });
      } else {
        reefAudio.play("wipeout", { volume: 0.85 });
      }
      const lagM = computeHabitatMetrics(this.fishList, "lagoon");
      const islM = computeHabitatMetrics(this.fishList, "island");
      const summary = {
        won,
        reason,
        seasonsSurvived: won ? this.maxSeasons : this.season,
        score: this.score,
        totalRescues: this.totalRescues,
        totalImmuneEmergences: this.totalImmuneEmergences,
        totalWipeouts: this.totalWipeouts,
        finalLagoonDiversity: Math.round(lagM.diversity * 100),
        finalIslandDiversity: Math.round(islM.diversity * 100)
      };
      this.gameOverContainer.removeAll(true);
      const card = this.add.graphics();
      card.fillStyle(403776, 0.93);
      card.fillRoundedRect(-270, -172, 540, 344, 24);
      card.lineStyle(4, won ? 2086533 : 16731501, 1);
      card.strokeRoundedRect(-270, -172, 540, 344, 24);
      const header = this.add.text(0, -128, won ? "REEF CONSERVED!" : "ECOSYSTEM COLLAPSE", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "40px",
        color: won ? "#7ef9c0" : "#ff6b81",
        stroke: "#041826",
        strokeThickness: 6
      }).setOrigin(0.5);
      const reasonTxt = this.add.text(0, -76, summary.reason, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#e6faff",
        align: "center",
        wordWrap: { width: 480 }
      }).setOrigin(0.5);
      const statsLines = [
        `Conservation Score: ${summary.score}   \u2022   Seasons Survived: ${summary.seasonsSurvived} / ${this.maxSeasons}`,
        `Lagoon Diversity: ${summary.finalLagoonDiversity}%   \u2022   Island Diversity: ${summary.finalIslandDiversity}%`,
        `Corridor Rescues: ${summary.totalRescues}   \u2022   Immune Morphs: ${summary.totalImmuneEmergences}   \u2022   Wipeouts: ${summary.totalWipeouts}`
      ].join("\n");
      const statsTxt = this.add.text(0, -6, statsLines, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#ffe169",
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5);
      const takeaway = this.add.text(
        0,
        62,
        "Biology Insight: Random bottlenecks erase rare alleles by chance.\nWildlife corridors restore gene flow so colonies survive new pathogens.",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "13px",
          color: "#a8e6f0",
          align: "center",
          lineSpacing: 4
        }
      ).setOrigin(0.5);
      const btnBg = this.add.graphics();
      btnBg.fillStyle(16758812, 1);
      btnBg.fillRoundedRect(-115, 102, 230, 50, 14);
      btnBg.lineStyle(3, 16774084, 1);
      btnBg.strokeRoundedRect(-115, 102, 230, 50, 14);
      const btnTxt = this.add.text(0, 127, "PLAY AGAIN", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color: "#06263b"
      }).setOrigin(0.5);
      this.playAgainZone = this.add.zone(0, 127, 234, 54).setOrigin(0.5).setInteractive({ useHandCursor: true });
      this.playAgainZone.on("pointerdown", () => this.restartSimulation());
      this.gameOverContainer.add([
        card,
        header,
        reasonTxt,
        statsTxt,
        takeaway,
        btnBg,
        btnTxt,
        this.playAgainZone
      ]);
      this.gameOverContainer.setVisible(true);
      this.applyLayout();
      this.syncWindowState();
    }
    syncFishVisuals() {
      const aliveIds = new Set(this.fishList.map((f) => f.id));
      for (const [id, vis] of this.fishVisuals.entries()) {
        if (!aliveIds.has(id)) {
          vis.sprite.destroy();
          vis.halo.destroy();
          this.fishVisuals.delete(id);
        }
      }
      for (const f of this.fishList) {
        let vis = this.fishVisuals.get(f.id);
        if (!vis) {
          const halo = this.add.graphics();
          const sprite = this.add.sprite(f.nx * this.viewW, f.ny * this.viewH, "fish_swim");
          sprite.play("fish_swim_loop");
          sprite.anims.setProgress(Math.random());
          sprite.setInteractive({ useHandCursor: true });
          sprite.on("pointerdown", () => {
            if (this.screen === "playing") {
              reefAudio.play("bubble", { rate: 0.9 + Math.random() * 0.25 });
              const label = f.immune ? `Immune ${ALLELE_MAP[f.allele].label}!` : `${ALLELE_MAP[f.allele].label} Allele`;
              this.spawnBanner(f.nx, f.ny - 0.05, label, ALLELE_MAP[f.allele].hex);
            }
          });
          this.fishLayer.add([halo, sprite]);
          vis = { data: f, sprite, halo };
          this.fishVisuals.set(f.id, vis);
        } else {
          vis.data = f;
        }
      }
    }
    spawnBanner(nx, ny, msg, colorHex) {
      const text = this.add.text(nx * this.viewW, ny * this.viewH, msg, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: this.viewH < 460 ? "15px" : "20px",
        color: colorHex,
        stroke: "#041a29",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(45);
      this.floatingBanners.push({ text, vy: -34, life: 1.7, maxLife: 1.7 });
    }
    getCorridorScale() {
      const targetW = Math.min(260, this.viewW * 0.23);
      return targetW / 512;
    }
    updateActionButtonState() {
      let label = "UNLEASH HURRICANE";
      if (this.phase === "calm") {
        label = this.season === 1 ? "UNLEASH HURRICANE" : `START SEASON ${this.season}`;
      } else if (this.phase === "hurricane") {
        label = "STORM IN PROGRESS...";
      } else if (this.phase === "outbreak") {
        label = this.corridor.active ? "GENE FLOW ACTIVE!" : "OUTBREAK! RESCUE!";
      } else if (this.phase === "summary") {
        label = this.season >= this.maxSeasons ? "FINISH SURVEY" : `NEXT SEASON (${this.season + 1})`;
      }
      this.actionBtnText.setText(label);
      this.corridorBtnText.setText(
        this.corridor.active ? "CORRIDOR ACTIVE" : `CORRIDOR (${this.corridor.charges})`
      );
      this.fieldNoteText.setText(this.fieldNote);
      this.drawHudChrome();
    }
    applyLayout() {
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 480 || w < 860;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const corrX = w * 0.525;
      const corrY = h * 0.62;
      this.corridorArchSprite.setPosition(corrX, corrY).setScale(this.getCorridorScale());
      this.corridorSlotZone.setPosition(corrX, corrY).setSize(Math.max(130, w * 0.16), Math.max(85, h * 0.18));
      this.corridorSlotLabel.setPosition(corrX, corrY).setFontSize(compact ? "12px" : "15px");
      const pieY = h * (compact ? 0.285 : 0.23);
      const lagPieX = w * 0.24;
      const islPieX = w * 0.77;
      const pieR = compact ? 28 : 38;
      this.lagoonPieLabel.setPosition(lagPieX, pieY - pieR - 14).setFontSize(compact ? "13px" : "16px");
      this.lagoonPieSub.setPosition(lagPieX, pieY + pieR + 13).setFontSize(compact ? "11px" : "13px");
      this.islandPieLabel.setPosition(islPieX, pieY - pieR - 14).setFontSize(compact ? "13px" : "16px");
      this.islandPieSub.setPosition(islPieX, pieY + pieR + 13).setFontSize(compact ? "11px" : "13px");
      const skullScale = compact ? 0.18 : 0.25;
      this.lagoonSkull.setPosition(lagPieX + pieR + (compact ? 30 : 44), pieY).setScale(skullScale);
      this.islandSkull.setPosition(islPieX - pieR - (compact ? 30 : 44), pieY).setScale(skullScale);
      this.outbreakBannerText.setPosition(w * 0.5, compact ? 66 : 82).setFontSize(compact ? "14px" : "18px");
      const jarScale = compact ? 0.2 : 0.28;
      const jarY = h - (compact ? 58 : 78);
      const jarMarginX = compact ? 52 : 76;
      this.lagoonJarImg.setPosition(jarMarginX, jarY).setScale(jarScale);
      this.islandJarImg.setPosition(w - jarMarginX, jarY).setScale(jarScale);
      this.lagoonJarLabel.setPosition(jarMarginX, h - (compact ? 12 : 16)).setFontSize(compact ? "10px" : "13px");
      this.islandJarLabel.setPosition(w - jarMarginX, h - (compact ? 12 : 16)).setFontSize(compact ? "10px" : "13px");
      const overlayScale = Math.min(1, (w - 32) / 580, (h - 24) / 370);
      this.titleContainer.setPosition(w * 0.5, h * 0.5).setScale(overlayScale);
      this.gameOverContainer.setPosition(w * 0.5, h * 0.5).setScale(overlayScale);
      this.drawHudChrome();
    }
    drawHudChrome() {
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 480 || w < 860;
      const topH = compact ? 42 : 52;
      const leftSafe = compact ? 56 : 18;
      const barW = w - leftSafe - 18;
      const barY = 10;
      this.topHudGfx.clear();
      this.topHudGfx.fillStyle(403517, 0.84);
      this.topHudGfx.fillRoundedRect(leftSafe, barY, barW, topH, 14);
      this.topHudGfx.lineStyle(2, 5169900, 0.7);
      this.topHudGfx.strokeRoundedRect(leftSafe, barY, barW, topH, 14);
      const midY = barY + topH * 0.5;
      this.seasonText.setPosition(leftSafe + 16, midY).setFontSize(compact ? "14px" : "18px").setText(`SEASON ${this.season} / ${this.maxSeasons}`);
      this.scoreText.setPosition(leftSafe + barW * 0.44, midY).setFontSize(compact ? "14px" : "18px").setText(`SCORE: ${this.score}`);
      const muteW = compact ? 64 : 78;
      const muteX = leftSafe + barW - muteW * 0.5 - 8;
      this.corridorHudText.setPosition(muteX - muteW * 0.5 - 14, midY).setFontSize(compact ? "13px" : "17px").setText(`CORRIDORS: ${this.corridor.charges}`);
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(reefAudio.isMuted() ? 4674921 : 947344, 0.95);
      this.muteBtnBg.fillRoundedRect(muteX - muteW * 0.5, midY - 16, muteW, 32, 10);
      this.muteBtnBg.lineStyle(2, 8321535, 0.8);
      this.muteBtnBg.strokeRoundedRect(muteX - muteW * 0.5, midY - 16, muteW, 32, 10);
      this.muteBtnText.setPosition(muteX, midY).setFontSize(compact ? "11px" : "13px");
      this.muteBtnZone.setPosition(muteX, midY).setSize(Math.max(44, muteW), 44);
      const dockW = Math.min(compact ? 520 : 620, w - (compact ? 210 : 290));
      const dockH = compact ? 84 : 102;
      const dockX = (w - dockW) * 0.5;
      const dockY = h - dockH - (compact ? 8 : 14);
      this.bottomDockGfx.clear();
      this.bottomDockGfx.fillStyle(403517, 0.88);
      this.bottomDockGfx.fillRoundedRect(dockX, dockY, dockW, dockH, 16);
      this.bottomDockGfx.lineStyle(2, 5169900, 0.75);
      this.bottomDockGfx.strokeRoundedRect(dockX, dockY, dockW, dockH, 16);
      this.fieldNoteText.setPosition(w * 0.5, dockY + (compact ? 21 : 27)).setFontSize(compact ? "11px" : "13px").setWordWrapWidth(dockW - 24);
      const btnY = dockY + dockH - (compact ? 26 : 31);
      const btnH = compact ? 36 : 42;
      const gap = 12;
      const actW = Math.min(220, (dockW - 36 - gap) * 0.56);
      const corW = Math.min(180, (dockW - 36 - gap) * 0.44);
      const totalBtnsW = actW + gap + corW;
      const actX = w * 0.5 - totalBtnsW * 0.5 + actW * 0.5;
      const corX = actX + actW * 0.5 + gap + corW * 0.5;
      const actionEnabled = this.phase === "calm" || this.phase === "summary";
      this.actionBtnBg.clear();
      this.actionBtnBg.fillStyle(actionEnabled ? 16758812 : 3890029, 1);
      this.actionBtnBg.fillRoundedRect(actX - actW * 0.5, btnY - btnH * 0.5, actW, btnH, 11);
      this.actionBtnBg.lineStyle(2, actionEnabled ? 16774084 : 6588572, 1);
      this.actionBtnBg.strokeRoundedRect(actX - actW * 0.5, btnY - btnH * 0.5, actW, btnH, 11);
      this.actionBtnText.setPosition(actX, btnY).setFontSize(compact ? "13px" : "16px").setColor(actionEnabled ? "#06263b" : "#b8d4e0");
      this.actionBtnZone.setPosition(actX, btnY).setSize(actW, Math.max(44, btnH));
      const canCorridor = !this.corridor.active && this.corridor.charges > 0;
      this.corridorBtnBg.clear();
      this.corridorBtnBg.fillStyle(canCorridor ? 3007174 : 2640732, 1);
      this.corridorBtnBg.fillRoundedRect(corX - corW * 0.5, btnY - btnH * 0.5, corW, btnH, 11);
      this.corridorBtnBg.lineStyle(2, canCorridor ? 12779509 : 5667725, 1);
      this.corridorBtnBg.strokeRoundedRect(corX - corW * 0.5, btnY - btnH * 0.5, corW, btnH, 11);
      this.corridorBtnText.setPosition(corX, btnY).setFontSize(compact ? "12px" : "15px").setColor(canCorridor ? "#052936" : "#96b9c9");
      this.corridorBtnZone.setPosition(corX, btnY).setSize(corW, Math.max(44, btnH));
    }
    stepSimulation(dtSec) {
      const dt = Math.min(0.05, Math.max(0, dtSec));
      this.elapsedTime += dt;
      this.updateWaterAtmosphere(dt);
      const lagM = computeHabitatMetrics(this.fishList, "lagoon");
      const islM = computeHabitatMetrics(this.fishList, "island");
      this.updateFishMotion(dt, lagM, islM);
      for (let i = this.floatingBanners.length - 1; i >= 0; i--) {
        const b = this.floatingBanners[i];
        b.life -= dt;
        b.text.y += b.vy * dt;
        b.text.setAlpha(Math.max(0, b.life / b.maxLife));
        if (b.life <= 0) {
          b.text.destroy();
          this.floatingBanners.splice(i, 1);
        }
      }
      if (this.screen !== "playing") {
        return;
      }
      if (this.phase === "hurricane") {
        this.hurricaneTimer -= dt;
        const progress = 1 - Math.max(0, this.hurricaneTimer) / 2.4;
        this.stormVortex.setPosition(
          import_phaser.default.Math.Linear(-100, this.viewW + 140, progress),
          this.viewH * (0.35 + Math.sin(progress * Math.PI * 3) * 0.05)
        );
        this.stormVortex.setRotation(this.elapsedTime * 4.5);
        this.stormVortex.setScale(this.viewH < 480 ? 0.55 : 0.85);
        this.drawStormRain(progress);
        if (!this.hurricaneApplied && progress >= 0.48) {
          this.hurricaneApplied = true;
          this.executeHurricaneImpact();
        }
        if (this.hurricaneTimer <= 0) {
          this.stormVortex.setVisible(false);
          this.stormRainGfx.clear();
          this.startOutbreakPhase();
        }
      } else if (this.phase === "outbreak" && this.outbreak.active) {
        this.outbreak.timeRemaining -= dt;
        this.warningPulseAccum += dt;
        if (this.warningPulseAccum >= 1.8 && !this.outbreak.rescued) {
          this.warningPulseAccum = 0;
          reefAudio.play("warning", { volume: 0.45 });
        }
        if (this.outbreak.timeRemaining <= 0) {
          this.finishOutbreakPhase();
        }
      }
      const freshLag = computeHabitatMetrics(this.fishList, "lagoon");
      const freshIsl = computeHabitatMetrics(this.fishList, "island");
      this.renderPieRingsAndSkulls(freshLag, freshIsl);
      this.renderCorridorSlot();
      this.renderMarbleJars(freshLag, freshIsl);
      this.syncWindowState(freshLag, freshIsl);
    }
    updateWaterAtmosphere(dt) {
      const w = this.viewW;
      const h = this.viewH;
      this.causticGfx.clear();
      for (let i = 0; i < 5; i++) {
        const sway = Math.sin(this.elapsedTime * 0.7 + i * 1.4) * 28;
        const topX = w * (0.14 + i * 0.19) + sway;
        this.causticGfx.fillStyle(12124153, 0.055);
        this.causticGfx.fillTriangle(
          topX - 24,
          h * 0.22,
          topX + 24,
          h * 0.22,
          topX + 60,
          h * 0.85
        );
      }
      this.bubbleGfx.clear();
      for (const b of this.ambientBubbles) {
        b.ny -= b.speed * dt;
        if (b.ny < 0.24) {
          b.ny = 0.86 + Math.random() * 0.1;
          b.nx = Math.random();
        }
        const bx = (b.nx + Math.sin(this.elapsedTime * 2 + b.radius) * 4e-3) * w;
        const by = b.ny * h;
        this.bubbleGfx.lineStyle(1.4, 14286847, b.alpha);
        this.bubbleGfx.strokeCircle(bx, by, b.radius);
        this.bubbleGfx.fillStyle(16777215, b.alpha * 0.5);
        this.bubbleGfx.fillCircle(bx - b.radius * 0.3, by - b.radius * 0.3, b.radius * 0.28);
      }
    }
    drawStormRain(progress) {
      const w = this.viewW;
      const h = this.viewH;
      this.stormRainGfx.clear();
      const intensity = Math.sin(progress * Math.PI);
      this.stormRainGfx.fillStyle(401459, intensity * 0.32);
      this.stormRainGfx.fillRect(0, 0, w, h);
      this.stormRainGfx.lineStyle(2, 10416383, intensity * 0.55);
      for (let i = 0; i < 42; i++) {
        const rx = (i * 97 + this.elapsedTime * 540) % (w + 120) - 60;
        const ry = (i * 63 + this.elapsedTime * 720) % (h + 80) - 40;
        this.stormRainGfx.lineBetween(rx, ry, rx - 18, ry + 34);
      }
    }
    updateFishMotion(dt, lagM, islM) {
      const w = this.viewW;
      const h = this.viewH;
      const baseFishScale = Math.min(0.115, Math.max(0.068, h / 6500));
      for (const f of this.fishList) {
        if (f.migrating) {
          const dx = f.migrateTargetX - f.nx;
          const dy = f.migrateTargetY - f.ny;
          const dist = Math.hypot(dx, dy);
          const speed = 0.42;
          if (dist < 0.025) {
            f.migrating = false;
            f.habitat = f.migrateDest;
          } else {
            f.nx += dx / dist * speed * dt;
            f.ny += dy / dist * speed * dt;
            f.facingRight = dx >= 0;
          }
        } else {
          f.nx += f.vx * dt;
          f.ny += f.vy * dt + Math.sin(this.elapsedTime * 2.4 + f.bobPhase) * 8e-3 * dt;
          const minX = f.habitat === "lagoon" ? 0.06 : 0.63;
          const maxX = f.habitat === "lagoon" ? 0.43 : 0.94;
          const minY = 0.38;
          const maxY = 0.77;
          if (f.nx < minX) {
            f.nx = minX;
            f.vx = Math.abs(f.vx);
            f.facingRight = true;
          } else if (f.nx > maxX) {
            f.nx = maxX;
            f.vx = -Math.abs(f.vx);
            f.facingRight = false;
          }
          if (f.ny < minY) {
            f.ny = minY;
            f.vy = Math.abs(f.vy);
          } else if (f.ny > maxY) {
            f.ny = maxY;
            f.vy = -Math.abs(f.vy);
          }
        }
        const vis = this.fishVisuals.get(f.id);
        if (!vis) continue;
        const px = f.nx * w;
        const py = f.ny * h;
        const scale = baseFishScale * f.sizeScale;
        vis.sprite.setPosition(px, py);
        vis.sprite.setScale(scale);
        vis.sprite.setFlipX(!f.facingRight);
        const metrics = f.habitat === "lagoon" ? lagM : islM;
        const spec = ALLELE_MAP[f.allele];
        const usePastel = !f.immune && this.screen === "playing" && metrics.diversity < 0.55;
        vis.sprite.setTint(usePastel ? spec.pastelColor : spec.color).setTintMode(import_phaser.default.TintModes.MULTIPLY);
        vis.halo.clear();
        if (f.immune) {
          const pulse = 1 + Math.sin(this.elapsedTime * 6 + f.bobPhase) * 0.14;
          const r = 20 * pulse * (h < 480 ? 0.75 : 1);
          vis.halo.lineStyle(2.6, 16769385, 0.9);
          vis.halo.strokeCircle(px, py, r);
          vis.halo.fillStyle(16774584, 0.2);
          vis.halo.fillCircle(px, py, r * 0.82);
        }
      }
    }
    renderPieRingsAndSkulls(lagM, islM) {
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 480 || w < 860;
      const pieY = h * (compact ? 0.285 : 0.23);
      const baseR = compact ? 28 : 38;
      this.pieGfx.clear();
      const drawHabitatRing = (cx, cy, metrics, hab, subText, skull) => {
        const isOutbreakHere = this.outbreak.active && this.outbreak.targetHabitat === hab;
        const isUncolonized = hab === "island" && !this.islandEverColonized && metrics.count === 0;
        const lowDiv = !isUncolonized && (metrics.diversity < 0.55 || metrics.count === 0);
        const shrinkFactor = isUncolonized ? 0.9 : metrics.count === 0 ? 0.72 : lowDiv ? 0.78 + metrics.diversity * 0.25 : 1;
        const r = baseR * shrinkFactor;
        const innerR = r * 0.52;
        this.pieGfx.fillStyle(335408, 0.82);
        this.pieGfx.fillCircle(cx, cy, r + 5);
        if (metrics.count > 0) {
          let startAngle = -Math.PI / 2;
          for (const spec of ALLELES) {
            const cnt = metrics.countsByAllele[spec.id];
            if (cnt <= 0) continue;
            const sweep = cnt / metrics.count * Math.PI * 2;
            const col = lowDiv ? spec.pastelColor : spec.color;
            this.pieGfx.fillStyle(col, 0.96);
            this.pieGfx.beginPath();
            this.pieGfx.moveTo(cx, cy);
            this.pieGfx.arc(cx, cy, r, startAngle, startAngle + sweep, false);
            this.pieGfx.closePath();
            this.pieGfx.fillPath();
            startAngle += sweep;
          }
        } else {
          this.pieGfx.fillStyle(isUncolonized ? 1458779 : 3871264, 0.9);
          this.pieGfx.fillCircle(cx, cy, r);
        }
        this.pieGfx.fillStyle(469568, 0.95);
        this.pieGfx.fillCircle(cx, cy, innerR);
        const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 8);
        const bezelColor = isUncolonized ? 6592433 : isOutbreakHere || lowDiv ? 16731501 : 8321535;
        this.pieGfx.lineStyle(lowDiv ? 3.5 : 2.5, bezelColor, lowDiv ? 0.65 + pulse * 0.35 : 0.9);
        this.pieGfx.strokeCircle(cx, cy, r + 2);
        if (lowDiv) {
          this.pieGfx.lineStyle(2.2, 16722527, 0.9);
          const crackAngles = [0.4, 2.2, 4.1, 5.4];
          const numCracks = metrics.count === 0 ? 4 : metrics.diversity < 0.35 ? 3 : 2;
          for (let i = 0; i < numCracks; i++) {
            const a = crackAngles[i];
            const x1 = cx + Math.cos(a) * (innerR * 0.8);
            const y1 = cy + Math.sin(a) * (innerR * 0.8);
            const xm = cx + Math.cos(a + 0.16) * (r * 0.78);
            const ym = cy + Math.sin(a + 0.16) * (r * 0.78);
            const x2 = cx + Math.cos(a - 0.08) * (r + 5);
            const y2 = cy + Math.sin(a - 0.08) * (r + 5);
            this.pieGfx.lineBetween(x1, y1, xm, ym);
            this.pieGfx.lineBetween(xm, ym, x2, y2);
          }
        }
        const divPct = Math.round(metrics.diversity * 100);
        subText.setText(
          isUncolonized ? "UNCOLONIZED" : metrics.count === 0 ? "WIPED OUT!" : `${metrics.count} fish \u2022 ${divPct}% Div (${metrics.alleleRichness}/5)`
        );
        subText.setColor(isUncolonized ? "#a8d8ea" : lowDiv ? "#ff9fb2" : "#d9f7ff");
        const showSkull = isOutbreakHere || metrics.count > 0 && metrics.diversity < 0.55 && this.season >= 1 && this.phase !== "calm";
        skull.setVisible(showSkull);
        if (showSkull) {
          const skullPulse = 0.55 + 0.45 * Math.sin(this.elapsedTime * (isOutbreakHere ? 11 : 6));
          skull.setAlpha(skullPulse);
          const baseSkullScale = compact ? 0.18 : 0.25;
          skull.setScale(baseSkullScale * (0.92 + skullPulse * 0.16));
          if (isOutbreakHere) {
            const ratio = Math.max(0, this.outbreak.timeRemaining / this.outbreak.duration);
            const sr = compact ? 26 : 36;
            this.pieGfx.lineStyle(4, 16727386, 0.95);
            this.pieGfx.beginPath();
            this.pieGfx.arc(
              skull.x,
              skull.y,
              sr,
              -Math.PI / 2,
              -Math.PI / 2 + ratio * Math.PI * 2,
              false
            );
            this.pieGfx.strokePath();
          }
        }
      };
      drawHabitatRing(w * 0.24, pieY, lagM, "lagoon", this.lagoonPieSub, this.lagoonSkull);
      drawHabitatRing(w * 0.77, pieY, islM, "island", this.islandPieSub, this.islandSkull);
      this.outbreakBannerBg.clear();
      if (this.outbreak.active) {
        const habName = this.outbreak.targetHabitat === "lagoon" ? "MAIN LAGOON" : "ISLAND COLONY";
        const resName = ALLELE_MAP[this.outbreak.resistantAllele].label.toUpperCase();
        const secs = Math.max(0, this.outbreak.timeRemaining).toFixed(1);
        const txt = this.outbreak.rescued ? `GENE FLOW RESCUING ${habName}! (${secs}s)` : `\u26A0 ${this.outbreak.pathogenName.toUpperCase()} IN ${habName} (${secs}s) \u2014 ${resName} IMMUNE!`;
        this.outbreakBannerText.setText(txt).setVisible(true);
        const bw = Math.min(w - 40, this.outbreakBannerText.width + 34);
        const bh = compact ? 28 : 34;
        const bx = w * 0.5 - bw * 0.5;
        const by = this.outbreakBannerText.y - bh * 0.5;
        this.outbreakBannerBg.fillStyle(this.outbreak.rescued ? 745035 : 7998248, 0.92);
        this.outbreakBannerBg.fillRoundedRect(bx, by, bw, bh, 10);
        this.outbreakBannerBg.lineStyle(2, this.outbreak.rescued ? 8321472 : 16739201, 1);
        this.outbreakBannerBg.strokeRoundedRect(bx, by, bw, bh, 10);
      } else {
        this.outbreakBannerText.setVisible(false);
      }
    }
    renderCorridorSlot() {
      const w = this.viewW;
      const h = this.viewH;
      const corrX = w * 0.525;
      const corrY = h * 0.62;
      this.corridorSlotGfx.clear();
      if (this.corridor.active) {
        this.corridorSlotLabel.setVisible(false);
        for (let i = 0; i < 6; i++) {
          const t = (this.elapsedTime * 0.65 + i / 6) % 1;
          const px = corrX - 85 + t * 170;
          const py = corrY + 8 - Math.sin(t * Math.PI) * 34;
          this.corridorSlotGfx.fillStyle(8321535, 0.75 * Math.sin(t * Math.PI));
          this.corridorSlotGfx.fillCircle(px, py, 4);
        }
        return;
      }
      const canBuild = this.corridor.charges > 0 && this.screen === "playing";
      this.corridorSlotLabel.setVisible(canBuild);
      if (!canBuild) return;
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * (this.outbreak.active ? 9 : 4));
      const slotW = Math.min(180, w * 0.16);
      const slotH = Math.min(72, h * 0.13);
      const col = this.outbreak.active ? 16769385 : 5169900;
      this.corridorSlotGfx.fillStyle(404548, 0.45 + pulse * 0.2);
      this.corridorSlotGfx.fillRoundedRect(corrX - slotW * 0.5, corrY - slotH * 0.5, slotW, slotH, 16);
      this.corridorSlotGfx.lineStyle(3, col, 0.55 + pulse * 0.45);
      this.corridorSlotGfx.strokeRoundedRect(corrX - slotW * 0.5, corrY - slotH * 0.5, slotW, slotH, 16);
    }
    renderMarbleJars(lagM, islM) {
      const h = this.viewH;
      const compact = h < 480 || this.viewW < 860;
      this.jarMarbleGfx.clear();
      const drawJarMarbles = (jarImg, metrics) => {
        if (metrics.count <= 0) return;
        const totalMarbles = Math.min(20, Math.max(metrics.count, Math.min(20, metrics.count)));
        const marbles = [];
        for (const spec of ALLELES) {
          const cnt = metrics.countsByAllele[spec.id];
          if (cnt <= 0) continue;
          const n = Math.max(1, Math.round(cnt / metrics.count * totalMarbles));
          const col = metrics.diversity < 0.55 ? spec.pastelColor : spec.color;
          for (let k = 0; k < n && marbles.length < 20; k++) {
            marbles.push(col);
          }
        }
        const r = compact ? 4.8 : 6.8;
        const cols = 4;
        const baseX = jarImg.x;
        const baseY = jarImg.y + (compact ? 36 : 52);
        for (let i = 0; i < marbles.length; i++) {
          const row = Math.floor(i / cols);
          const colIdx = i % cols;
          const offsetRow = row % 2 * (r * 0.5);
          const mx = baseX + (colIdx - 1.5) * (r * 2.05) + offsetRow * 0.4;
          const my = baseY - row * (r * 1.9);
          this.jarMarbleGfx.fillStyle(marbles[i], 0.96);
          this.jarMarbleGfx.fillCircle(mx, my, r);
          this.jarMarbleGfx.lineStyle(1, 335408, 0.55);
          this.jarMarbleGfx.strokeCircle(mx, my, r);
          this.jarMarbleGfx.fillStyle(16777215, 0.72);
          this.jarMarbleGfx.fillCircle(mx - r * 0.32, my - r * 0.32, r * 0.3);
        }
      };
      drawJarMarbles(this.lagoonJarImg, lagM);
      drawJarMarbles(this.islandJarImg, islM);
    }
    syncWindowState(lagM, islM) {
      const lm = lagM ?? computeHabitatMetrics(this.fishList, "lagoon");
      const im = islM ?? computeHabitatMetrics(this.fishList, "island");
      if (window.game) {
        window.game.state = {
          screen: this.screen,
          score: this.score,
          lives: (lm.count > 0 ? 1 : 0) + (im.count > 0 ? 1 : 0),
          season: this.season,
          maxSeasons: this.maxSeasons,
          phase: this.phase,
          corridorActive: this.corridor.active,
          corridorCharges: this.corridor.charges,
          lagoonCount: lm.count,
          islandCount: im.count,
          lagoonDiversity: Math.round(lm.diversity * 100),
          islandDiversity: Math.round(im.diversity * 100),
          outbreakActive: this.outbreak.active,
          player: { x: Math.round(this.viewW * 0.525), y: Math.round(this.viewH * 0.62) }
        };
      }
    }
    setPaused(paused) {
      this.isPaused = paused;
    }
    update(_time, delta) {
      if (this.isPaused) return;
      this.stepSimulation(delta / 1e3);
    }
  };

  // src/main.ts
  async function bootGame() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const scene = new ReefScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b3954",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [scene]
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
      state: {
        screen: "title",
        score: 0,
        lives: 1,
        season: 1,
        maxSeasons: 6,
        phase: "calm",
        corridorActive: false,
        corridorCharges: 2,
        lagoonCount: 40,
        islandCount: 0,
        lagoonDiversity: 100,
        islandDiversity: 0,
        outbreakActive: false,
        player: { x: 640, y: 440 }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startGame() {
        scene.startSimulation();
      },
      triggerAction() {
        scene.handlePrimaryAction();
      },
      placeCorridor() {
        scene.tryPlaceCorridor();
      }
    };
  }
  bootGame();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXh3ZEExcC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvUmVlZlNjZW5lLnRzIiwgIi4uL3NyYy90eXBlcy50cyIsICIuLi9zcmMvZ2VuZXRpY3MudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBSZWVmU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9SZWVmU2NlbmUnO1xuaW1wb3J0ICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdEdhbWUoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGxiYWNrIGlmIGZvbnRzIEFQSSByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgUmVlZlNjZW5lKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGIzOTU0JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIHJvdW5kUGl4ZWxzOiBmYWxzZSxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIHN0YXRlOiB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGxpdmVzOiAxLFxuICAgICAgc2Vhc29uOiAxLFxuICAgICAgbWF4U2Vhc29uczogNixcbiAgICAgIHBoYXNlOiAnY2FsbScsXG4gICAgICBjb3JyaWRvckFjdGl2ZTogZmFsc2UsXG4gICAgICBjb3JyaWRvckNoYXJnZXM6IDIsXG4gICAgICBsYWdvb25Db3VudDogNDAsXG4gICAgICBpc2xhbmRDb3VudDogMCxcbiAgICAgIGxhZ29vbkRpdmVyc2l0eTogMTAwLFxuICAgICAgaXNsYW5kRGl2ZXJzaXR5OiAwLFxuICAgICAgb3V0YnJlYWtBY3RpdmU6IGZhbHNlLFxuICAgICAgcGxheWVyOiB7IHg6IDY0MCwgeTogNDQwIH0sXG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgICBzY2VuZS5zdGFydFNpbXVsYXRpb24oKTtcbiAgICB9LFxuICAgIHRyaWdnZXJBY3Rpb24oKTogdm9pZCB7XG4gICAgICBzY2VuZS5oYW5kbGVQcmltYXJ5QWN0aW9uKCk7XG4gICAgfSxcbiAgICBwbGFjZUNvcnJpZG9yKCk6IHZvaWQge1xuICAgICAgc2NlbmUudHJ5UGxhY2VDb3JyaWRvcigpO1xuICAgIH0sXG4gIH07XG59XG5cbmJvb3RHYW1lKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQUxMRUxFUyxcbiAgQUxMRUxFX01BUCxcbiAgQWxsZWxlSWQsXG4gIENvcnJpZG9yU3RhdGUsXG4gIEZpc2hEYXRhLFxuICBHYW1lU2NyZWVuLFxuICBIYWJpdGF0SWQsXG4gIEhhYml0YXRNZXRyaWNzLFxuICBPdXRicmVha1N0YXRlLFxuICBTZWFzb25QaGFzZSxcbiAgU2ltdWxhdGlvblN1bW1hcnksXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7XG4gIGFwcGx5SHVycmljYW5lQm90dGxlbmVjayxcbiAgYXBwbHlTZWFzb25hbFJlcHJvZHVjdGlvbixcbiAgY29tcHV0ZUhhYml0YXRNZXRyaWNzLFxuICBjcmVhdGVJbml0aWFsUG9wdWxhdGlvbixcbiAgcGlja091dGJyZWFrVGFyZ2V0LFxuICByZXNvbHZlT3V0YnJlYWssXG4gIHRyaWdnZXJDb3JyaWRvckdlbmVGbG93LFxufSBmcm9tICcuLi9nZW5ldGljcyc7XG5pbXBvcnQgeyByZWVmQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5cbmludGVyZmFjZSBGaXNoVmlzdWFsIHtcbiAgZGF0YTogRmlzaERhdGE7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgaGFsbzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdCYW5uZXIge1xuICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBBbWJpZW50QnViYmxlIHtcbiAgbng6IG51bWJlcjtcbiAgbnk6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBSZWVmU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICAvLyBDb3JlIHNpbXVsYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBoYXNlOiBTZWFzb25QaGFzZSA9ICdjYWxtJztcbiAgcHJpdmF0ZSBzZWFzb24gPSAxO1xuICBwcml2YXRlIHJlYWRvbmx5IG1heFNlYXNvbnMgPSA2O1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSB0b3RhbFJlc2N1ZXMgPSAwO1xuICBwcml2YXRlIHRvdGFsSW1tdW5lRW1lcmdlbmNlcyA9IDA7XG4gIHByaXZhdGUgdG90YWxXaXBlb3V0cyA9IDA7XG5cbiAgcHJpdmF0ZSBmaXNoTGlzdDogRmlzaERhdGFbXSA9IFtdO1xuICBwcml2YXRlIGZpc2hWaXN1YWxzID0gbmV3IE1hcDxudW1iZXIsIEZpc2hWaXN1YWw+KCk7XG4gIHByaXZhdGUgY29ycmlkb3I6IENvcnJpZG9yU3RhdGUgPSB7XG4gICAgYWN0aXZlOiBmYWxzZSxcbiAgICBzZWFzb25zUmVtYWluaW5nOiAwLFxuICAgIGNoYXJnZXM6IDIsXG4gICAgbWF4Q2hhcmdlczogMyxcbiAgfTtcbiAgcHJpdmF0ZSBvdXRicmVhazogT3V0YnJlYWtTdGF0ZSA9IHtcbiAgICBhY3RpdmU6IGZhbHNlLFxuICAgIHRhcmdldEhhYml0YXQ6ICdpc2xhbmQnLFxuICAgIHBhdGhvZ2VuTmFtZTogJycsXG4gICAgcmVzaXN0YW50QWxsZWxlOiAnZW1lcmFsZCcsXG4gICAgdGltZVJlbWFpbmluZzogMCxcbiAgICBkdXJhdGlvbjogNy41LFxuICAgIHJlc2N1ZWQ6IGZhbHNlLFxuICB9O1xuXG4gIHByaXZhdGUgZmllbGROb3RlID0gJ01haW4gTGFnb29uIHRocml2ZXMgd2l0aCA1IGNvbG9yZnVsIGFsbGVsZXMgKDEwMCUgZGl2ZXJzaXR5KS4nO1xuICBwcml2YXRlIGh1cnJpY2FuZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBodXJyaWNhbmVBcHBsaWVkID0gZmFsc2U7XG4gIHByaXZhdGUgaXNsYW5kRXZlckNvbG9uaXplZCA9IGZhbHNlO1xuICBwcml2YXRlIHdhcm5pbmdQdWxzZUFjY3VtID0gMDtcbiAgcHJpdmF0ZSBlbGFwc2VkVGltZSA9IDA7XG4gIHByaXZhdGUgaXNQYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc0NvYXJzZVBvaW50ZXIgPSBmYWxzZTtcblxuICAvLyBMYXlvdXQgbWV0cmljc1xuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcblxuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNhdXN0aWNHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYnViYmxlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNvcnJpZG9yU2xvdEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjb3JyaWRvclNsb3Rab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgY29ycmlkb3JTbG90TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjb3JyaWRvckFyY2hTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZmlzaExheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdG9ybVZvcnRleCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdG9ybVJhaW5HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGllR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxhZ29vblBpZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGFnb29uUGllU3ViITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaXNsYW5kUGllTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBpc2xhbmRQaWVTdWIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsYWdvb25Ta3VsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBpc2xhbmRTa3VsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBvdXRicmVha0Jhbm5lckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG91dGJyZWFrQmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEFsbGVsZS1NYXJibGUgSmFyc1xuICBwcml2YXRlIGxhZ29vbkphckltZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBpc2xhbmRKYXJJbWchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgamFyTWFyYmxlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxhZ29vbkphckxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaXNsYW5kSmFyTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBUb3AgJiBCb3R0b20gSFVEXG4gIHByaXZhdGUgdG9wSHVkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNlYXNvblRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjb3JyaWRvckh1ZFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuXG4gIHByaXZhdGUgYm90dG9tRG9ja0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmaWVsZE5vdGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYWN0aW9uQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYWN0aW9uQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGFjdGlvbkJ0blpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSBjb3JyaWRvckJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNvcnJpZG9yQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvcnJpZG9yQnRuWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuXG4gIC8vIE92ZXJsYXlzXG4gIHByaXZhdGUgdGl0bGVDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRpdGxlU3RhcnRab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgZ2FtZU92ZXJDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHBsYXlBZ2FpblpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICBwcml2YXRlIGZsb2F0aW5nQmFubmVyczogRmxvYXRpbmdCYW5uZXJbXSA9IFtdO1xuICBwcml2YXRlIGFtYmllbnRCdWJibGVzOiBBbWJpZW50QnViYmxlW10gPSBbXTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdSZWVmU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5waGFzZSA9ICdjYWxtJztcbiAgICB0aGlzLnNlYXNvbiA9IDE7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy50b3RhbFJlc2N1ZXMgPSAwO1xuICAgIHRoaXMudG90YWxJbW11bmVFbWVyZ2VuY2VzID0gMDtcbiAgICB0aGlzLnRvdGFsV2lwZW91dHMgPSAwO1xuICAgIHRoaXMuaHVycmljYW5lVGltZXIgPSAwO1xuICAgIHRoaXMuaHVycmljYW5lQXBwbGllZCA9IGZhbHNlO1xuICAgIHRoaXMuaXNsYW5kRXZlckNvbG9uaXplZCA9IGZhbHNlO1xuICAgIHRoaXMud2FybmluZ1B1bHNlQWNjdW0gPSAwO1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgPSAwO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNvcnJpZG9yID0geyBhY3RpdmU6IGZhbHNlLCBzZWFzb25zUmVtYWluaW5nOiAwLCBjaGFyZ2VzOiAyLCBtYXhDaGFyZ2VzOiAzIH07XG4gICAgdGhpcy5vdXRicmVhayA9IHtcbiAgICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgICB0YXJnZXRIYWJpdGF0OiAnaXNsYW5kJyxcbiAgICAgIHBhdGhvZ2VuTmFtZTogJycsXG4gICAgICByZXNpc3RhbnRBbGxlbGU6ICdlbWVyYWxkJyxcbiAgICAgIHRpbWVSZW1haW5pbmc6IDAsXG4gICAgICBkdXJhdGlvbjogNy41LFxuICAgICAgcmVzY3VlZDogZmFsc2UsXG4gICAgfTtcbiAgICB0aGlzLmZpZWxkTm90ZSA9ICdNYWluIExhZ29vbiB0aHJpdmVzIHdpdGggNSBjb2xvcmZ1bCBhbGxlbGVzICgxMDAlIGRpdmVyc2l0eSkuJztcbiAgICB0aGlzLmZpc2hWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5mbG9hdGluZ0Jhbm5lcnMgPSBbXTtcbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9XG4gICAgICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJlxuICAgICAgd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzID09PSB0cnVlO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JlZWZfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3JlZWZfZGlvcmFtYV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvcmFsX3NrdWxsJywgJ2Fzc2V0cy9zcHJpdGVzL2NvcmFsX3NrdWxsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29ycmlkb3JfYXJjaCcsICdhc3NldHMvc3ByaXRlcy9jb3JyaWRvcl9hcmNoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3Rvcm1fdm9ydGV4JywgJ2Fzc2V0cy9zcHJpdGVzL3N0b3JtX3ZvcnRleC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hcmJsZV9qYXInLCAnYXNzZXRzL3Nwcml0ZXMvbWFyYmxlX2phci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2Zpc2hfc3dpbScsICdhc3NldHMvc3ByaXRlcy9maXNoX3N3aW1fOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgcmVlZkF1ZGlvLmluaXQoKS5jYXRjaCgoKSA9PiB7fSk7XG5cbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdmaXNoX3N3aW1fbG9vcCcpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ2Zpc2hfc3dpbV9sb29wJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdmaXNoX3N3aW0nLCB7IHN0YXJ0OiAyLCBlbmQ6IDE3IH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEwLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy52aWV3VyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgdGhpcy52aWV3SCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBkaW9yYW1hXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JlZWZfYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gQW1iaWVudCB3YXRlciBjYXVzdGljcyAmIGJ1YmJsZXNcbiAgICB0aGlzLmNhdXN0aWNHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuYnViYmxlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcbiAgICB0aGlzLmFtYmllbnRCdWJibGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICB0aGlzLmFtYmllbnRCdWJibGVzLnB1c2goe1xuICAgICAgICBueDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgbnk6IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC43MixcbiAgICAgICAgc3BlZWQ6IDAuMDI1ICsgTWF0aC5yYW5kb20oKSAqIDAuMDQsXG4gICAgICAgIHJhZGl1czogMiArIE1hdGgucmFuZG9tKCkgKiA0LjUsXG4gICAgICAgIGFscGhhOiAwLjIyICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyAzLiBXaWxkbGlmZSBDb3JyaWRvciBzbG90ICYgYXJjaCBpbiB0aGUgY2VudGVyIGRlZXAtd2F0ZXIgdHJlbmNoXG4gICAgdGhpcy5jb3JyaWRvclNsb3RHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgIHRoaXMuY29ycmlkb3JBcmNoU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnY29ycmlkb3JfYXJjaCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDcpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5jb3JyaWRvclNsb3RMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCB0aGlzLmlzQ29hcnNlUG9pbnRlciA/ICdUQVAgQ0hBTk5FTFxcbkJVSUxEIENPUlJJRE9SJyA6ICdDTElDSyBDSEFOTkVMXFxuQlVJTEQgQ09SUklET1InLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNlNmZmZmInLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHN0cm9rZTogJyMwNzJhNDAnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5jb3JyaWRvclNsb3Rab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDAsIDE4MCwgMTIwKVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoOSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5jb3JyaWRvclNsb3Rab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMudHJ5UGxhY2VDb3JyaWRvcigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gNC4gRmlzaCBjb250YWluZXJcbiAgICB0aGlzLmZpc2hMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCk7XG5cbiAgICAvLyA1LiBTdG9ybSB2b3J0ZXggJiByYWluIG92ZXJsYXlcbiAgICB0aGlzLnN0b3JtUmFpbkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTUpO1xuICAgIHRoaXMuc3Rvcm1Wb3J0ZXggPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKC0zMDAsIDE4MCwgJ3N0b3JtX3ZvcnRleCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIDYuIExpdmUgQWxsZWxlLURpdmVyc2l0eSBQaWUgUmluZ3MgJiBDb3JhbCBTa3VsbHNcbiAgICB0aGlzLnBpZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjApO1xuICAgIGNvbnN0IGxhYmVsU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICBzdHJva2U6ICcjMDYyNjNiJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICB9O1xuICAgIGNvbnN0IHN1YlN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGNvbG9yOiAnI2Q5ZjdmZicsXG4gICAgICBzdHJva2U6ICcjMDYyNjNiJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICB9O1xuICAgIHRoaXMubGFnb29uUGllTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdNQUlOIExBR09PTicsIGxhYmVsU3R5bGUpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDIxKTtcbiAgICB0aGlzLmxhZ29vblBpZVN1YiA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHN1YlN0eWxlKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgyMSk7XG4gICAgdGhpcy5pc2xhbmRQaWVMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0lTTEFORCBDT0xPTlknLCBsYWJlbFN0eWxlKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgyMSk7XG4gICAgdGhpcy5pc2xhbmRQaWVTdWIgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCBzdWJTdHlsZSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMjEpO1xuXG4gICAgdGhpcy5sYWdvb25Ta3VsbCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjb3JhbF9za3VsbCcpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDIyKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmlzbGFuZFNrdWxsID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NvcmFsX3NrdWxsJykuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMjIpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gT3V0YnJlYWsgYWxlcnQgYmFubmVyXG4gICAgdGhpcy5vdXRicmVha0Jhbm5lckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMyk7XG4gICAgdGhpcy5vdXRicmVha0Jhbm5lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjJmNScsXG4gICAgICAgIHN0cm9rZTogJyM0YTA3MWQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgyNClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIDcuIEFsbGVsZS1NYXJibGUgSmFycyAoQm90dG9tLUxlZnQgJiBCb3R0b20tUmlnaHQpXG4gICAgdGhpcy5qYXJNYXJibGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI2KTtcbiAgICB0aGlzLmxhZ29vbkphckltZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdtYXJibGVfamFyJykuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMjUpLnNldEFscGhhKDAuOTIpO1xuICAgIHRoaXMuaXNsYW5kSmFySW1nID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21hcmJsZV9qYXInKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgyNSkuc2V0QWxwaGEoMC45Mik7XG4gICAgY29uc3QgamFyTGFiZWxTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgY29sb3I6ICcjZmZmOGRjJyxcbiAgICAgIHN0cm9rZTogJyMwNzJhNDAnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH07XG4gICAgdGhpcy5sYWdvb25KYXJMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0xBR09PTiBBTExFTEVTJywgamFyTGFiZWxTdHlsZSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMjcpO1xuICAgIHRoaXMuaXNsYW5kSmFyTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdJU0xBTkQgQUxMRUxFUycsIGphckxhYmVsU3R5bGUpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDI3KTtcblxuICAgIC8vIDguIFRvcCBIVUQgQmFyXG4gICAgdGhpcy50b3BIdWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMwKTtcbiAgICBjb25zdCBodWRTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIHN0cm9rZTogJyMwNzJhNDAnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgIH07XG4gICAgdGhpcy5zZWFzb25UZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU0VBU09OIDEgLyA2JywgaHVkU3R5bGUpLnNldE9yaWdpbigwLCAwLjUpLnNldERlcHRoKDMxKTtcbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NDT1JFOiAwJywgeyAuLi5odWRTdHlsZSwgY29sb3I6ICcjZmZlMTY5JyB9KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDMxKTtcbiAgICB0aGlzLmNvcnJpZG9ySHVkVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0NPUlJJRE9SUzogMicsIHsgLi4uaHVkU3R5bGUsIGNvbG9yOiAnIzdlZjlmZicgfSkuc2V0T3JpZ2luKDEsIDAuNSkuc2V0RGVwdGgoMzEpO1xuXG4gICAgdGhpcy5tdXRlQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMxKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTRlggT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDMyKTtcbiAgICB0aGlzLm11dGVCdG5ab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDAsIDc2LCA0NClcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDMzKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLm11dGVCdG5ab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHJlZWZBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSByZWVmQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ01VVEVEJyA6ICdTRlggT04nKTtcbiAgICAgIHRoaXMuZHJhd0h1ZENocm9tZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gOS4gQm90dG9tIENvbnNlcnZhdGlvbiBEb2NrIChGaWVsZCBOb3RlICsgQWN0aW9uIEJ1dHRvbnMpXG4gICAgdGhpcy5ib3R0b21Eb2NrR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzMCk7XG4gICAgdGhpcy5maWVsZE5vdGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIHRoaXMuZmllbGROb3RlLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2U4ZmJmZicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDQ2MCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDMxKTtcblxuICAgIHRoaXMuYWN0aW9uQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMxKTtcbiAgICB0aGlzLmFjdGlvbkJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1VOTEVBU0ggSFVSUklDQU5FJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgY29sb3I6ICcjMDcyYTQwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgzMik7XG4gICAgdGhpcy5hY3Rpb25CdG5ab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDAsIDIxMCwgNDYpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgzMylcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5hY3Rpb25CdG5ab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlUHJpbWFyeUFjdGlvbigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jb3JyaWRvckJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzMSk7XG4gICAgdGhpcy5jb3JyaWRvckJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0JVSUxEIENPUlJJRE9SJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjMDUyYjM2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgzMik7XG4gICAgdGhpcy5jb3JyaWRvckJ0blpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoMCwgMCwgMTcwLCA0NilcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDMzKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmNvcnJpZG9yQnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnRyeVBsYWNlQ29ycmlkb3IoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIDEwLiBTcGF3biBsaXZlIGluaXRpYWwgcmVlZiBwb3B1bGF0aW9uICh2aXNpYmxlIGJlaGluZCB0aXRsZSEpXG4gICAgdGhpcy5maXNoTGlzdCA9IGNyZWF0ZUluaXRpYWxQb3B1bGF0aW9uKCk7XG4gICAgdGhpcy5zeW5jRmlzaFZpc3VhbHMoKTtcblxuICAgIC8vIDExLiBCdWlsZCBUaXRsZSAmIEdhbWUgT3ZlciBvdmVybGF5c1xuICAgIHRoaXMuYnVpbGRUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLmJ1aWxkR2FtZU92ZXJPdmVybGF5KCk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5zdGFydFNpbXVsYXRpb24oKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuaGFuZGxlUHJpbWFyeUFjdGlvbigpO1xuICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHRoaXMucmVzdGFydFNpbXVsYXRpb24oKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5zdGFydFNpbXVsYXRpb24oKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuaGFuZGxlUHJpbWFyeUFjdGlvbigpO1xuICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHRoaXMucmVzdGFydFNpbXVsYXRpb24oKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1DJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMudHJ5UGxhY2VDb3JyaWRvcigpO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzaXplIGxpc3RlbmVyIHdpdGggY2xlYW4gdGVhcmRvd25cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMudmlld1cgPSBnYW1lU2l6ZS53aWR0aDtcbiAgICAgIHRoaXMudmlld0ggPSBnYW1lU2l6ZS5oZWlnaHQ7XG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc2V0R2FtZXBsYXlIdWRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1MCk7XG5cbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjYXJkLmZpbGxTdHlsZSgweDA2MmM0NCwgMC44Nik7XG4gICAgY2FyZC5maWxsUm91bmRlZFJlY3QoLTI3NSwgLTEzOCwgNTUwLCAyNzYsIDI0KTtcbiAgICBjYXJkLmxpbmVTdHlsZSg0LCAweDRlZTJlYywgMC45NSk7XG4gICAgY2FyZC5zdHJva2VSb3VuZGVkUmVjdCgtMjc1LCAtMTM4LCA1NTAsIDI3NiwgMjQpO1xuICAgIGNhcmQubGluZVN0eWxlKDIsIDB4ZmZkMTY2LCAwLjUpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoLTI2NywgLTEzMCwgNTM0LCAyNjAsIDE4KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC04NiwgJ0JPVFRMRU5FQ0sgUkVFRicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTE2OScsXG4gICAgICAgIHN0cm9rZTogJyMwNDFjMmMnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3VidGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTM2LCAnR2VuZXRpYyBEcmlmdCBcdTIwMjIgQm90dGxlbmVjayBFZmZlY3QgXHUyMDIyIEZvdW5kZXIgRWZmZWN0Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjN2VmOWZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MWMyYycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBkZXNjID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAxNCxcbiAgICAgICAgJ0EgaHVycmljYW5lIHJhbmRvbWx5IGVyYXNlcyA4NSUgb2YgdGhlIHJlZWYsIGxlYXZpbmcgdGlueSBmb3VuZGVyIGNvbG9uaWVzXFxudnVsbmVyYWJsZSB0byBDb3JhbCBCbGlnaHQuIEJ1aWxkIFdpbGRsaWZlIENvcnJpZG9ycyB0byByZXN0b3JlIGdlbmUgZmxvdyEnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2U4ZmJmZicsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA1LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYnRuQmcuZmlsbFN0eWxlKDB4ZmZiODFjLCAxKTtcbiAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoLTEyOCwgNjAsIDI1NiwgNTQsIDE2KTtcbiAgICBidG5CZy5saW5lU3R5bGUoMywgMHhmZmYzYzQsIDEpO1xuICAgIGJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xMjgsIDYwLCAyNTYsIDU0LCAxNik7XG5cbiAgICBjb25zdCBidG5UeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgODcsICdTVEFSVCBTSU1VTEFUSU9OJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgY29sb3I6ICcjMDYyNjNiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnRpdGxlU3RhcnRab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDg3LCAyNjAsIDU4KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMudGl0bGVTdGFydFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5zdGFydFNpbXVsYXRpb24oKSk7XG5cbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLmFkZChbY2FyZCwgdGl0bGUsIHN1YnRpdGxlLCBkZXNjLCBidG5CZywgYnRuVHh0LCB0aGlzLnRpdGxlU3RhcnRab25lXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkR2FtZU92ZXJPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2FtZU92ZXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNjApLnNldFZpc2libGUoZmFsc2UpO1xuICAgIC8vIFJlYnVpbHQgZHluYW1pY2FsbHkgaW4gc2hvd0dhbWVPdmVyKClcbiAgICB0aGlzLnBsYXlBZ2FpblpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDIwMCwgNTApLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0R2FtZXBsYXlIdWRWaXNpYmxlKHZpc2libGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnRvcEh1ZEdmeC5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgIHRoaXMuc2Vhc29uVGV4dC5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgdGhpcy5jb3JyaWRvckh1ZFRleHQuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLm11dGVCdG5CZy5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLm11dGVCdG5ab25lLnNldFZpc2libGUodmlzaWJsZSk7XG5cbiAgICB0aGlzLmJvdHRvbURvY2tHZnguc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLmZpZWxkTm90ZVRleHQuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLmFjdGlvbkJ0bkJnLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgdGhpcy5hY3Rpb25CdG5UZXh0LnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgdGhpcy5hY3Rpb25CdG5ab25lLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgdGhpcy5jb3JyaWRvckJ0bkJnLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgdGhpcy5jb3JyaWRvckJ0blRleHQuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLmNvcnJpZG9yQnRuWm9uZS5zZXRWaXNpYmxlKHZpc2libGUpO1xuXG4gICAgdGhpcy5waWVHZnguc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLmxhZ29vblBpZUxhYmVsLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgdGhpcy5sYWdvb25QaWVTdWIuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLmlzbGFuZFBpZUxhYmVsLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgdGhpcy5pc2xhbmRQaWVTdWIuc2V0VmlzaWJsZSh2aXNpYmxlKTtcblxuICAgIHRoaXMubGFnb29uSmFySW1nLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgdGhpcy5pc2xhbmRKYXJJbWcuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLmphck1hcmJsZUdmeC5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgIHRoaXMubGFnb29uSmFyTGFiZWwuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLmlzbGFuZEphckxhYmVsLnNldFZpc2libGUodmlzaWJsZSk7XG5cbiAgICB0aGlzLmNvcnJpZG9yU2xvdEdmeC5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgIHRoaXMuY29ycmlkb3JTbG90TGFiZWwuc2V0VmlzaWJsZSh2aXNpYmxlICYmICF0aGlzLmNvcnJpZG9yLmFjdGl2ZSk7XG4gICAgdGhpcy5jb3JyaWRvclNsb3Rab25lLnNldFZpc2libGUodmlzaWJsZSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRTaW11bGF0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJykgcmV0dXJuO1xuICAgIHJlZWZBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHJlZWZBdWRpby5wbGF5KCdjb3JyaWRvcicsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zZXRHYW1lcGxheUh1ZFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5waGFzZSA9ICdjYWxtJztcbiAgICB0aGlzLnNlYXNvbiA9IDE7XG4gICAgdGhpcy5maWVsZE5vdGUgPVxuICAgICAgJ1NlYXNvbiAxOiBMYWdvb24gaG9sZHMgNSBhbGxlbGVzICgxMDAlIGRpdmVyc2l0eSkuIENsaWNrIFwiVW5sZWFzaCBIdXJyaWNhbmVcIiB0byBzaW11bGF0ZSBhIEJvdHRsZW5lY2shJztcbiAgICB0aGlzLnVwZGF0ZUFjdGlvbkJ1dHRvblN0YXRlKCk7XG4gICAgdGhpcy5hcHBseUxheW91dCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzdGFydFNpbXVsYXRpb24oKTogdm9pZCB7XG4gICAgcmVlZkF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgcmVlZkF1ZGlvLnBsYXkoJ2J1YmJsZScpO1xuICAgIHRoaXMuZ2FtZU92ZXJDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgLy8gRGVzdHJveSBvbGQgZmlzaCB2aXN1YWxzXG4gICAgZm9yIChjb25zdCB2aXMgb2YgdGhpcy5maXNoVmlzdWFscy52YWx1ZXMoKSkge1xuICAgICAgdmlzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICB2aXMuaGFsby5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuZmlzaFZpc3VhbHMuY2xlYXIoKTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGhhc2UgPSAnY2FsbSc7XG4gICAgdGhpcy5zZWFzb24gPSAxO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMudG90YWxSZXNjdWVzID0gMDtcbiAgICB0aGlzLnRvdGFsSW1tdW5lRW1lcmdlbmNlcyA9IDA7XG4gICAgdGhpcy50b3RhbFdpcGVvdXRzID0gMDtcbiAgICB0aGlzLmh1cnJpY2FuZVRpbWVyID0gMDtcbiAgICB0aGlzLmh1cnJpY2FuZUFwcGxpZWQgPSBmYWxzZTtcbiAgICB0aGlzLmlzbGFuZEV2ZXJDb2xvbml6ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNvcnJpZG9yID0geyBhY3RpdmU6IGZhbHNlLCBzZWFzb25zUmVtYWluaW5nOiAwLCBjaGFyZ2VzOiAyLCBtYXhDaGFyZ2VzOiAzIH07XG4gICAgdGhpcy5vdXRicmVhayA9IHtcbiAgICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgICB0YXJnZXRIYWJpdGF0OiAnaXNsYW5kJyxcbiAgICAgIHBhdGhvZ2VuTmFtZTogJycsXG4gICAgICByZXNpc3RhbnRBbGxlbGU6ICdlbWVyYWxkJyxcbiAgICAgIHRpbWVSZW1haW5pbmc6IDAsXG4gICAgICBkdXJhdGlvbjogNy41LFxuICAgICAgcmVzY3VlZDogZmFsc2UsXG4gICAgfTtcbiAgICB0aGlzLmNvcnJpZG9yQXJjaFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmxhZ29vblNrdWxsLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuaXNsYW5kU2t1bGwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5vdXRicmVha0Jhbm5lclRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5vdXRicmVha0Jhbm5lckJnLmNsZWFyKCk7XG4gICAgdGhpcy5zdG9ybVZvcnRleC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN0b3JtUmFpbkdmeC5jbGVhcigpO1xuXG4gICAgdGhpcy5maXNoTGlzdCA9IGNyZWF0ZUluaXRpYWxQb3B1bGF0aW9uKCk7XG4gICAgdGhpcy5zeW5jRmlzaFZpc3VhbHMoKTtcbiAgICB0aGlzLnNldEdhbWVwbGF5SHVkVmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLmZpZWxkTm90ZSA9XG4gICAgICAnU2Vhc29uIDE6IExhZ29vbiBob2xkcyA1IGFsbGVsZXMgKDEwMCUgZGl2ZXJzaXR5KS4gQ2xpY2sgXCJVbmxlYXNoIEh1cnJpY2FuZVwiIHRvIHNpbXVsYXRlIGEgQm90dGxlbmVjayEnO1xuICAgIHRoaXMudXBkYXRlQWN0aW9uQnV0dG9uU3RhdGUoKTtcbiAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVQcmltYXJ5QWN0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgcmVlZkF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2NhbG0nKSB7XG4gICAgICB0aGlzLnN0YXJ0SHVycmljYW5lUGhhc2UoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdzdW1tYXJ5Jykge1xuICAgICAgdGhpcy5hZHZhbmNlVG9OZXh0U2Vhc29uKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnb3V0YnJlYWsnKSB7XG4gICAgICAvLyBDbGlja2luZyBwcmltYXJ5IGJ1dHRvbiBkdXJpbmcgb3V0YnJlYWsgdHJpZXMgdG8gcGxhY2UgYSBjb3JyaWRvciBpZiBhdmFpbGFibGVcbiAgICAgIHRoaXMudHJ5UGxhY2VDb3JyaWRvcigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRIdXJyaWNhbmVQaGFzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ2h1cnJpY2FuZSc7XG4gICAgdGhpcy5odXJyaWNhbmVUaW1lciA9IDIuNDtcbiAgICB0aGlzLmh1cnJpY2FuZUFwcGxpZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN0b3JtVm9ydGV4LnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5zdG9ybVZvcnRleC5zZXRQb3NpdGlvbigtMTIwLCB0aGlzLnZpZXdIICogMC4zNik7XG4gICAgcmVlZkF1ZGlvLnBsYXkoJ3N0b3JtJywgeyB2b2x1bWU6IDAuODUgfSk7XG5cbiAgICB0aGlzLmZpZWxkTm90ZSA9XG4gICAgICB0aGlzLnNlYXNvbiA9PT0gMVxuICAgICAgICA/ICdIVVJSSUNBTkUgQk9UVExFTkVDSyEgUmFuZG9tIG1vcnRhbGl0eSB3aXBlcyBvdXQgfjg1JSBvZiB0aGUgbGFnb29uIChHZW5ldGljIERyaWZ0KS4uLidcbiAgICAgICAgOiBgU2Vhc29uICR7dGhpcy5zZWFzb259IFN0b3JtIHN3ZWVwcyB0aGUgcmVlZiEgUmFuZG9tIGFsbGVsZSBsb3NzIHRocmVhdGVucyBzbWFsbCBjb2xvbmllcy4uLmA7XG4gICAgdGhpcy51cGRhdGVBY3Rpb25CdXR0b25TdGF0ZSgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGV4ZWN1dGVIdXJyaWNhbmVJbXBhY3QoKTogdm9pZCB7XG4gICAgY29uc3QgaXNGaXJzdCA9IHRoaXMuc2Vhc29uID09PSAxO1xuICAgIGNvbnN0IHJlcyA9IGFwcGx5SHVycmljYW5lQm90dGxlbmVjayh0aGlzLmZpc2hMaXN0LCBpc0ZpcnN0KTtcbiAgICB0aGlzLmZpc2hMaXN0ID0gcmVzLnN1cnZpdm9ycztcblxuICAgIC8vIERyYW1hdGljIGNhc3VhbHR5IGJ1cnN0XG4gICAgZm9yIChjb25zdCBkZWFkIG9mIHJlcy5jYXN1YWx0aWVzKSB7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLmZpc2hWaXN1YWxzLmdldChkZWFkLmlkKTtcbiAgICAgIGlmICh2aXMpIHtcbiAgICAgICAgdmlzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHZpcy5oYWxvLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5maXNoVmlzdWFscy5kZWxldGUoZGVhZC5pZCk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuc3luY0Zpc2hWaXN1YWxzKCk7XG4gICAgcmVlZkF1ZGlvLnBsYXkoJ21hcmJsZScsIHsgdm9sdW1lOiAwLjc1LCByYXRlOiAwLjg1IH0pO1xuXG4gICAgLy8gQ2FtZXJhIHNoYWtlIGZvciBodXJyaWNhbmUgaW1wYWN0XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMzIwLCAwLjAwOCk7XG5cbiAgICBjb25zdCBlcmFzZWRTdHIgPVxuICAgICAgcmVzLmVyYXNlZEFsbGVsZXMubGVuZ3RoID4gMFxuICAgICAgICA/IGBFcmFzZWQgYWxsZWxlczogJHtyZXMuZXJhc2VkQWxsZWxlcy5tYXAoKGEpID0+IEFMTEVMRV9NQVBbYV0ubGFiZWwpLmpvaW4oJywgJyl9IWBcbiAgICAgICAgOiAnUmFyZSBhbGxlbGVzIHNocnVuayBkYW5nZXJvdXNseSEnO1xuXG4gICAgaWYgKHJlcy5mb3VuZGVycy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLmlzbGFuZEV2ZXJDb2xvbml6ZWQgPSB0cnVlO1xuICAgIH1cblxuICAgIGlmIChpc0ZpcnN0KSB7XG4gICAgICB0aGlzLnNwYXduQmFubmVyKDAuMjUsIDAuNDUsICctODUlIEJPVFRMRU5FQ0shJywgJyNmZjZiODEnKTtcbiAgICAgIHRoaXMuc3Bhd25CYW5uZXIoMC43NywgMC40NSwgYEZPVU5ERVIgRUZGRUNUICgke3Jlcy5mb3VuZGVycy5sZW5ndGh9IEZJU0gpIWAsICcjZmZlMTY5Jyk7XG4gICAgICB0aGlzLmZpZWxkTm90ZSA9IGBCb3R0bGVuZWNrICYgRm91bmRlciBFZmZlY3Q6ICR7cmVzLmZvdW5kZXJzLmxlbmd0aH0gc3Rvcm0gc3Vydml2b3JzIGZvdW5kZWQgdGhlIElzbGFuZC4gJHtlcmFzZWRTdHJ9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zcGF3bkJhbm5lcigwLjUsIDAuNDMsICdHRU5FVElDIERSSUZUIScsICcjN2VmOWZmJyk7XG4gICAgICB0aGlzLmZpZWxkTm90ZSA9IGBTdG9ybSBEcmlmdDogUmFuZG9tIGRlYXRocyByZXNoYXBlZCBhbGxlbGUgcmF0aW9zLiAke2VyYXNlZFN0cn1gO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRPdXRicmVha1BoYXNlKCk6IHZvaWQge1xuICAgIGNvbnN0IHBpY2tlZCA9IHBpY2tPdXRicmVha1RhcmdldCh0aGlzLmZpc2hMaXN0LCB0aGlzLnNlYXNvbik7XG4gICAgaWYgKCFwaWNrZWQpIHtcbiAgICAgIHRoaXMuY2hlY2tXaW5Mb3NzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5waGFzZSA9ICdvdXRicmVhayc7XG4gICAgdGhpcy5vdXRicmVhayA9IHtcbiAgICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICAgIHRhcmdldEhhYml0YXQ6IHBpY2tlZC50YXJnZXQsXG4gICAgICBwYXRob2dlbk5hbWU6IHBpY2tlZC5wYXRob2dlbk5hbWUsXG4gICAgICByZXNpc3RhbnRBbGxlbGU6IHBpY2tlZC5yZXNpc3RhbnRBbGxlbGUsXG4gICAgICB0aW1lUmVtYWluaW5nOiA3LjUsXG4gICAgICBkdXJhdGlvbjogNy41LFxuICAgICAgcmVzY3VlZDogZmFsc2UsXG4gICAgfTtcbiAgICB0aGlzLndhcm5pbmdQdWxzZUFjY3VtID0gMDtcbiAgICByZWVmQXVkaW8ucGxheSgnd2FybmluZycsIHsgdm9sdW1lOiAwLjggfSk7XG5cbiAgICBjb25zdCBoYWJOYW1lID0gcGlja2VkLnRhcmdldCA9PT0gJ2xhZ29vbicgPyAnTWFpbiBMYWdvb24nIDogJ0lzbGFuZCBDb2xvbnknO1xuICAgIGNvbnN0IHJlc0xhYmVsID0gQUxMRUxFX01BUFtwaWNrZWQucmVzaXN0YW50QWxsZWxlXS5sYWJlbDtcbiAgICB0aGlzLmZpZWxkTm90ZSA9IGAke3BpY2tlZC5wYXRob2dlbk5hbWV9IGhpdHMgJHtoYWJOYW1lfSEgT25seSAke3Jlc0xhYmVsfSByZXNpc3RzIGl0IFx1MjAxNCBCdWlsZCBhIFdpbGRsaWZlIENvcnJpZG9yIHRvIHJlc3RvcmUgZ2VuZSBmbG93IWA7XG4gICAgdGhpcy51cGRhdGVBY3Rpb25CdXR0b25TdGF0ZSgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdHJ5UGxhY2VDb3JyaWRvcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHJlZWZBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgaWYgKHRoaXMuY29ycmlkb3IuYWN0aXZlKSB7XG4gICAgICB0aGlzLnNwYXduQmFubmVyKDAuNTIsIDAuNSwgJ0NPUlJJRE9SIEFMUkVBRFkgQUNUSVZFIScsICcjN2VmOWZmJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLmNvcnJpZG9yLmNoYXJnZXMgPD0gMCkge1xuICAgICAgdGhpcy5zcGF3bkJhbm5lcigwLjUyLCAwLjUsICdOTyBDT1JSSURPUiBDSEFSR0VTIScsICcjZmY4ZmEzJyk7XG4gICAgICByZWVmQXVkaW8ucGxheSgnd2FybmluZycsIHsgdm9sdW1lOiAwLjQ1LCByYXRlOiAxLjIgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5jb3JyaWRvci5jaGFyZ2VzLS07XG4gICAgdGhpcy5jb3JyaWRvci5hY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuY29ycmlkb3Iuc2Vhc29uc1JlbWFpbmluZyA9IDI7XG4gICAgdGhpcy5jb3JyaWRvckFyY2hTcHJpdGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLmNvcnJpZG9yQXJjaFNwcml0ZS5zZXRTY2FsZSgwLjEpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmNvcnJpZG9yQXJjaFNwcml0ZSxcbiAgICAgIHNjYWxlWDogdGhpcy5nZXRDb3JyaWRvclNjYWxlKCksXG4gICAgICBzY2FsZVk6IHRoaXMuZ2V0Q29ycmlkb3JTY2FsZSgpLFxuICAgICAgZHVyYXRpb246IDQyMCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgcmVlZkF1ZGlvLnBsYXkoJ2NvcnJpZG9yJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgcmVlZkF1ZGlvLnBsYXkoJ21hcmJsZScsIHsgdm9sdW1lOiAwLjY1LCByYXRlOiAxLjE1IH0pO1xuXG4gICAgY29uc3QgcHJpb3JpdHkgPSB0aGlzLm91dGJyZWFrLmFjdGl2ZSA/IHRoaXMub3V0YnJlYWsudGFyZ2V0SGFiaXRhdCA6IHVuZGVmaW5lZDtcbiAgICBjb25zdCBmbG93ID0gdHJpZ2dlckNvcnJpZG9yR2VuZUZsb3codGhpcy5maXNoTGlzdCwgcHJpb3JpdHkpO1xuICAgIHRoaXMuZmlzaExpc3QgPSBmbG93LnVwZGF0ZWRGaXNoO1xuICAgIHRoaXMuc3luY0Zpc2hWaXN1YWxzKCk7XG5cbiAgICB0aGlzLnNjb3JlICs9IDEyMDtcbiAgICBjb25zdCByZXN0b3JlZE5hbWVzID0gZmxvdy5yZWludHJvZHVjZWRBbGxlbGVzLm1hcCgoYSkgPT4gQUxMRUxFX01BUFthXS5sYWJlbCk7XG4gICAgY29uc3QgbXNnID1cbiAgICAgIHJlc3RvcmVkTmFtZXMubGVuZ3RoID4gMFxuICAgICAgICA/IGBHRU5FIEZMT1chICske3Jlc3RvcmVkTmFtZXMuam9pbignLCAnKX1gXG4gICAgICAgIDogJ1dJTERMSUZFIENPUlJJRE9SIE9QRU4hJztcbiAgICB0aGlzLnNwYXduQmFubmVyKDAuNTIsIDAuNDYsIG1zZywgJyM3ZWY5ZmYnKTtcblxuICAgIGlmICh0aGlzLm91dGJyZWFrLmFjdGl2ZSkge1xuICAgICAgdGhpcy5vdXRicmVhay5yZXNjdWVkID0gdHJ1ZTtcbiAgICAgIHRoaXMudG90YWxSZXNjdWVzKys7XG4gICAgICB0aGlzLnNjb3JlICs9IDE1MDtcbiAgICAgIC8vIFJlc29sdmUgb3V0YnJlYWsgcXVpY2tseSBhZnRlciBnZW5lIGZsb3cgcmVzY3VlIVxuICAgICAgdGhpcy5vdXRicmVhay50aW1lUmVtYWluaW5nID0gTWF0aC5taW4odGhpcy5vdXRicmVhay50aW1lUmVtYWluaW5nLCAxLjQpO1xuICAgICAgdGhpcy5maWVsZE5vdGUgPSBgV2lsZGxpZmUgQ29ycmlkb3IgYnVpbHQhIE1pZ3JhdGluZyBmaXNoIHJlc3RvcmUgZ2VuZSBmbG93IGFuZCByZXNjdWUgdGhlIGNvbG9ueSFgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZpZWxkTm90ZSA9IGBXaWxkbGlmZSBDb3JyaWRvciBicmlkZ2VzIHRoZSB0cmVuY2ghIEZpc2ggbWlncmF0ZSBiZXR3ZWVuIHJlZWZzLCBib29zdGluZyBnZW5ldGljIGRpdmVyc2l0eS5gO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlQWN0aW9uQnV0dG9uU3RhdGUoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hPdXRicmVha1BoYXNlKCk6IHZvaWQge1xuICAgIGNvbnN0IG91dGNvbWUgPSByZXNvbHZlT3V0YnJlYWsoXG4gICAgICB0aGlzLmZpc2hMaXN0LFxuICAgICAgdGhpcy5vdXRicmVhay50YXJnZXRIYWJpdGF0LFxuICAgICAgdGhpcy5vdXRicmVhay5yZXNpc3RhbnRBbGxlbGUsXG4gICAgICB0aGlzLmNvcnJpZG9yLmFjdGl2ZVxuICAgICk7XG5cbiAgICB0aGlzLm91dGJyZWFrLmFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMub3V0YnJlYWtCYW5uZXJUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMub3V0YnJlYWtCYW5uZXJCZy5jbGVhcigpO1xuXG4gICAgLy8gUmVtb3ZlIGNhc3VhbHRpZXNcbiAgICBmb3IgKGNvbnN0IGRlYWQgb2Ygb3V0Y29tZS5jYXN1YWx0aWVzKSB7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLmZpc2hWaXN1YWxzLmdldChkZWFkLmlkKTtcbiAgICAgIGlmICh2aXMpIHtcbiAgICAgICAgdmlzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHZpcy5oYWxvLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5maXNoVmlzdWFscy5kZWxldGUoZGVhZC5pZCk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuZmlzaExpc3QgPSBvdXRjb21lLnN1cnZpdm9ycztcbiAgICB0aGlzLnN5bmNGaXNoVmlzdWFscygpO1xuXG4gICAgY29uc3QgdGFyZ2V0WCA9IHRoaXMub3V0YnJlYWsudGFyZ2V0SGFiaXRhdCA9PT0gJ2xhZ29vbicgPyAwLjI1IDogMC43ODtcbiAgICBpZiAob3V0Y29tZS50eXBlID09PSAnd2lwZW91dCcpIHtcbiAgICAgIHRoaXMudG90YWxXaXBlb3V0cysrO1xuICAgICAgcmVlZkF1ZGlvLnBsYXkoJ3dpcGVvdXQnLCB7IHZvbHVtZTogMC45IH0pO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoNDIwLCAwLjAxMik7XG4gICAgICB0aGlzLnNwYXduQmFubmVyKHRhcmdldFgsIDAuNCwgJ0NPTE9OWSBXSVBFT1VUIScsICcjZmYzZDVhJyk7XG4gICAgfSBlbHNlIGlmIChvdXRjb21lLnR5cGUgPT09ICdpbW11bmVfc3Vydml2b3JzJykge1xuICAgICAgdGhpcy50b3RhbEltbXVuZUVtZXJnZW5jZXMgKz0gTWF0aC5tYXgoMSwgb3V0Y29tZS5pbW11bmVFbWVyZ2VuY2VzLmxlbmd0aCk7XG4gICAgICB0aGlzLnNjb3JlICs9IDE0MDtcbiAgICAgIHJlZWZBdWRpby5wbGF5KCdpbW11bmUnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICAgIHRoaXMuc3Bhd25CYW5uZXIodGFyZ2V0WCwgMC40LCAnSU1NVU5FIFNVUlZJVk9SIE1PUlBIUyEnLCAnI2ZmZTE2OScpO1xuICAgIH0gZWxzZSBpZiAob3V0Y29tZS50eXBlID09PSAncmVzY3VlZCcpIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTgwO1xuICAgICAgcmVlZkF1ZGlvLnBsYXkoJ2ZhbmZhcmUnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgICAgIHRoaXMuc3Bhd25CYW5uZXIodGFyZ2V0WCwgMC40LCAnQ09MT05ZIFJFU0NVRUQhJywgJyMxZmQ2ODUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY29yZSArPSAxNjA7XG4gICAgICByZWVmQXVkaW8ucGxheSgnZmFuZmFyZScsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgICAgdGhpcy5zcGF3bkJhbm5lcih0YXJnZXRYLCAwLjQsICdESVZFUlNJVFkgQlVGRkVSRUQhJywgJyM3ZWY5ZmYnKTtcbiAgICB9XG5cbiAgICB0aGlzLmZpZWxkTm90ZSA9IG91dGNvbWUuc3VtbWFyeVRleHQ7XG4gICAgdGhpcy5waGFzZSA9ICdzdW1tYXJ5JztcblxuICAgIGlmICghdGhpcy5jaGVja1dpbkxvc3MoKSkge1xuICAgICAgdGhpcy51cGRhdGVBY3Rpb25CdXR0b25TdGF0ZSgpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVG9OZXh0U2Vhc29uKCk6IHZvaWQge1xuICAgIC8vIFNlYXNvbmFsIGJyZWVkaW5nIHByZXNlcnZlcyBjdXJyZW50IGFsbGVsZSByYXRpb3NcbiAgICB0aGlzLmZpc2hMaXN0ID0gYXBwbHlTZWFzb25hbFJlcHJvZHVjdGlvbih0aGlzLmZpc2hMaXN0KTtcbiAgICB0aGlzLnN5bmNGaXNoVmlzdWFscygpO1xuICAgIHJlZWZBdWRpby5wbGF5KCdidWJibGUnLCB7IHZvbHVtZTogMC42NSB9KTtcblxuICAgIC8vIEF3YXJkIGRpdmVyc2l0eSBzY29yZSBmb3Igc3Vydml2aW5nIHNlYXNvblxuICAgIGNvbnN0IGxhZ00gPSBjb21wdXRlSGFiaXRhdE1ldHJpY3ModGhpcy5maXNoTGlzdCwgJ2xhZ29vbicpO1xuICAgIGNvbnN0IGlzbE0gPSBjb21wdXRlSGFiaXRhdE1ldHJpY3ModGhpcy5maXNoTGlzdCwgJ2lzbGFuZCcpO1xuICAgIHRoaXMuc2NvcmUgKz0gTWF0aC5yb3VuZCgobGFnTS5kaXZlcnNpdHkgKyBpc2xNLmRpdmVyc2l0eSkgKiAxMDApICsgKGxhZ00uYWxsZWxlUmljaG5lc3MgKyBpc2xNLmFsbGVsZVJpY2huZXNzKSAqIDE1O1xuXG4gICAgLy8gQ29ycmlkb3IgdXBrZWVwICYgcmVjaGFyZ2VcbiAgICBpZiAodGhpcy5jb3JyaWRvci5hY3RpdmUpIHtcbiAgICAgIHRoaXMuY29ycmlkb3Iuc2Vhc29uc1JlbWFpbmluZy0tO1xuICAgICAgaWYgKHRoaXMuY29ycmlkb3Iuc2Vhc29uc1JlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgIHRoaXMuY29ycmlkb3IuYWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuY29ycmlkb3JBcmNoU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gT25nb2luZyBnZW50bGUgZ2VuZSBmbG93IHdoaWxlIGNvcnJpZG9yIHN0YW5kc1xuICAgICAgICBjb25zdCBmbG93ID0gdHJpZ2dlckNvcnJpZG9yR2VuZUZsb3codGhpcy5maXNoTGlzdCk7XG4gICAgICAgIHRoaXMuZmlzaExpc3QgPSBmbG93LnVwZGF0ZWRGaXNoO1xuICAgICAgICB0aGlzLnN5bmNGaXNoVmlzdWFscygpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmNvcnJpZG9yLmNoYXJnZXMgPSBNYXRoLm1pbih0aGlzLmNvcnJpZG9yLm1heENoYXJnZXMsIHRoaXMuY29ycmlkb3IuY2hhcmdlcyArIDEpO1xuXG4gICAgaWYgKHRoaXMuc2Vhc29uID49IHRoaXMubWF4U2Vhc29ucykge1xuICAgICAgdGhpcy5zaG93R2FtZU92ZXIodHJ1ZSwgJ1JlZWYgcG9wdWxhdGlvbnMgc3Vydml2ZWQgYWxsIDYgc2Vhc29ucyB3aXRoIHJlc2lsaWVudCBnZW5lIGZsb3chJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zZWFzb24rKztcbiAgICB0aGlzLnBoYXNlID0gJ2NhbG0nO1xuICAgIC8vIE9uIHNlYXNvbnMgMissIHBsYXllcnMgY2FuIGVpdGhlciBwbGFjZSBhIHByb2FjdGl2ZSBjb3JyaWRvciBvciBsYXVuY2ggdGhlIG5leHQgc2Vhc29uJ3Mgc3Rvcm0vb3V0YnJlYWtcbiAgICB0aGlzLmZpZWxkTm90ZSA9IGBTZWFzb24gJHt0aGlzLnNlYXNvbn06IFN1cnZpdmluZyBtb3JwaHMgYnJlZCAoKzEgQ29ycmlkb3IgY2hhcmdlKS4gTGF1bmNoIFNlYXNvbiAke3RoaXMuc2Vhc29ufSBFdmVudCBvciBidWlsZCBhIENvcnJpZG9yIWA7XG4gICAgdGhpcy51cGRhdGVBY3Rpb25CdXR0b25TdGF0ZSgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrV2luTG9zcygpOiBib29sZWFuIHtcbiAgICBjb25zdCBsYWdNID0gY29tcHV0ZUhhYml0YXRNZXRyaWNzKHRoaXMuZmlzaExpc3QsICdsYWdvb24nKTtcbiAgICBjb25zdCBpc2xNID0gY29tcHV0ZUhhYml0YXRNZXRyaWNzKHRoaXMuZmlzaExpc3QsICdpc2xhbmQnKTtcbiAgICBpZiAobGFnTS5jb3VudCA9PT0gMCAmJiBpc2xNLmNvdW50ID09PSAwKSB7XG4gICAgICB0aGlzLnNob3dHYW1lT3ZlcihcbiAgICAgICAgZmFsc2UsXG4gICAgICAgICdCb3RoIE1haW4gTGFnb29uIGFuZCBJc2xhbmQgQ29sb255IGNvbGxhcHNlZCBhZnRlciBzZXZlcmUgZ2VuZXRpYyBkcmlmdCBhbmQgZGlzZWFzZS4nXG4gICAgICApO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0dhbWVPdmVyKHdvbjogYm9vbGVhbiwgcmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5vdXRicmVhay5hY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLm91dGJyZWFrQmFubmVyVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLm91dGJyZWFrQmFubmVyQmcuY2xlYXIoKTtcbiAgICB0aGlzLnN0b3JtVm9ydGV4LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc3Rvcm1SYWluR2Z4LmNsZWFyKCk7XG5cbiAgICBpZiAod29uKSB7XG4gICAgICByZWVmQXVkaW8ucGxheSgnZmFuZmFyZScsIHsgdm9sdW1lOiAwLjkgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJlZWZBdWRpby5wbGF5KCd3aXBlb3V0JywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgbGFnTSA9IGNvbXB1dGVIYWJpdGF0TWV0cmljcyh0aGlzLmZpc2hMaXN0LCAnbGFnb29uJyk7XG4gICAgY29uc3QgaXNsTSA9IGNvbXB1dGVIYWJpdGF0TWV0cmljcyh0aGlzLmZpc2hMaXN0LCAnaXNsYW5kJyk7XG4gICAgY29uc3Qgc3VtbWFyeTogU2ltdWxhdGlvblN1bW1hcnkgPSB7XG4gICAgICB3b24sXG4gICAgICByZWFzb24sXG4gICAgICBzZWFzb25zU3Vydml2ZWQ6IHdvbiA/IHRoaXMubWF4U2Vhc29ucyA6IHRoaXMuc2Vhc29uLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICB0b3RhbFJlc2N1ZXM6IHRoaXMudG90YWxSZXNjdWVzLFxuICAgICAgdG90YWxJbW11bmVFbWVyZ2VuY2VzOiB0aGlzLnRvdGFsSW1tdW5lRW1lcmdlbmNlcyxcbiAgICAgIHRvdGFsV2lwZW91dHM6IHRoaXMudG90YWxXaXBlb3V0cyxcbiAgICAgIGZpbmFsTGFnb29uRGl2ZXJzaXR5OiBNYXRoLnJvdW5kKGxhZ00uZGl2ZXJzaXR5ICogMTAwKSxcbiAgICAgIGZpbmFsSXNsYW5kRGl2ZXJzaXR5OiBNYXRoLnJvdW5kKGlzbE0uZGl2ZXJzaXR5ICogMTAwKSxcbiAgICB9O1xuXG4gICAgdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjYXJkLmZpbGxTdHlsZSgweDA2Mjk0MCwgMC45Myk7XG4gICAgY2FyZC5maWxsUm91bmRlZFJlY3QoLTI3MCwgLTE3MiwgNTQwLCAzNDQsIDI0KTtcbiAgICBjYXJkLmxpbmVTdHlsZSg0LCB3b24gPyAweDFmZDY4NSA6IDB4ZmY0ZDZkLCAxKTtcbiAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KC0yNzAsIC0xNzIsIDU0MCwgMzQ0LCAyNCk7XG5cbiAgICBjb25zdCBoZWFkZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTEyOCwgd29uID8gJ1JFRUYgQ09OU0VSVkVEIScgOiAnRUNPU1lTVEVNIENPTExBUFNFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0MHB4JyxcbiAgICAgICAgY29sb3I6IHdvbiA/ICcjN2VmOWMwJyA6ICcjZmY2YjgxJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MTgyNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCByZWFzb25UeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTc2LCBzdW1tYXJ5LnJlYXNvbiwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNlNmZhZmYnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiA0ODAgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGF0c0xpbmVzID0gW1xuICAgICAgYENvbnNlcnZhdGlvbiBTY29yZTogJHtzdW1tYXJ5LnNjb3JlfSAgIFx1MjAyMiAgIFNlYXNvbnMgU3Vydml2ZWQ6ICR7c3VtbWFyeS5zZWFzb25zU3Vydml2ZWR9IC8gJHt0aGlzLm1heFNlYXNvbnN9YCxcbiAgICAgIGBMYWdvb24gRGl2ZXJzaXR5OiAke3N1bW1hcnkuZmluYWxMYWdvb25EaXZlcnNpdHl9JSAgIFx1MjAyMiAgIElzbGFuZCBEaXZlcnNpdHk6ICR7c3VtbWFyeS5maW5hbElzbGFuZERpdmVyc2l0eX0lYCxcbiAgICAgIGBDb3JyaWRvciBSZXNjdWVzOiAke3N1bW1hcnkudG90YWxSZXNjdWVzfSAgIFx1MjAyMiAgIEltbXVuZSBNb3JwaHM6ICR7c3VtbWFyeS50b3RhbEltbXVuZUVtZXJnZW5jZXN9ICAgXHUyMDIyICAgV2lwZW91dHM6ICR7c3VtbWFyeS50b3RhbFdpcGVvdXRzfWAsXG4gICAgXS5qb2luKCdcXG4nKTtcblxuICAgIGNvbnN0IHN0YXRzVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC02LCBzdGF0c0xpbmVzLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTE2OScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDgsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgdGFrZWF3YXkgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIDYyLFxuICAgICAgICAnQmlvbG9neSBJbnNpZ2h0OiBSYW5kb20gYm90dGxlbmVja3MgZXJhc2UgcmFyZSBhbGxlbGVzIGJ5IGNoYW5jZS5cXG5XaWxkbGlmZSBjb3JyaWRvcnMgcmVzdG9yZSBnZW5lIGZsb3cgc28gY29sb25pZXMgc3Vydml2ZSBuZXcgcGF0aG9nZW5zLicsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjYThlNmYwJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDQsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBidG5CZy5maWxsU3R5bGUoMHhmZmI4MWMsIDEpO1xuICAgIGJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtMTE1LCAxMDIsIDIzMCwgNTAsIDE0KTtcbiAgICBidG5CZy5saW5lU3R5bGUoMywgMHhmZmYzYzQsIDEpO1xuICAgIGJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xMTUsIDEwMiwgMjMwLCA1MCwgMTQpO1xuXG4gICAgY29uc3QgYnRuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDEyNywgJ1BMQVkgQUdBSU4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogJyMwNjI2M2InLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMucGxheUFnYWluWm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAxMjcsIDIzNCwgNTQpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5wbGF5QWdhaW5ab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMucmVzdGFydFNpbXVsYXRpb24oKSk7XG5cbiAgICB0aGlzLmdhbWVPdmVyQ29udGFpbmVyLmFkZChbXG4gICAgICBjYXJkLFxuICAgICAgaGVhZGVyLFxuICAgICAgcmVhc29uVHh0LFxuICAgICAgc3RhdHNUeHQsXG4gICAgICB0YWtlYXdheSxcbiAgICAgIGJ0bkJnLFxuICAgICAgYnRuVHh0LFxuICAgICAgdGhpcy5wbGF5QWdhaW5ab25lLFxuICAgIF0pO1xuICAgIHRoaXMuZ2FtZU92ZXJDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0Zpc2hWaXN1YWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IGFsaXZlSWRzID0gbmV3IFNldCh0aGlzLmZpc2hMaXN0Lm1hcCgoZikgPT4gZi5pZCkpO1xuICAgIGZvciAoY29uc3QgW2lkLCB2aXNdIG9mIHRoaXMuZmlzaFZpc3VhbHMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFsaXZlSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgdmlzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHZpcy5oYWxvLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5maXNoVmlzdWFscy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZpc2hMaXN0KSB7XG4gICAgICBsZXQgdmlzID0gdGhpcy5maXNoVmlzdWFscy5nZXQoZi5pZCk7XG4gICAgICBpZiAoIXZpcykge1xuICAgICAgICBjb25zdCBoYWxvID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuc3ByaXRlKGYubnggKiB0aGlzLnZpZXdXLCBmLm55ICogdGhpcy52aWV3SCwgJ2Zpc2hfc3dpbScpO1xuICAgICAgICBzcHJpdGUucGxheSgnZmlzaF9zd2ltX2xvb3AnKTtcbiAgICAgICAgc3ByaXRlLmFuaW1zLnNldFByb2dyZXNzKE1hdGgucmFuZG9tKCkpO1xuICAgICAgICBzcHJpdGUuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgICBzcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgICByZWVmQXVkaW8ucGxheSgnYnViYmxlJywgeyByYXRlOiAwLjkgKyBNYXRoLnJhbmRvbSgpICogMC4yNSB9KTtcbiAgICAgICAgICAgIGNvbnN0IGxhYmVsID0gZi5pbW11bmVcbiAgICAgICAgICAgICAgPyBgSW1tdW5lICR7QUxMRUxFX01BUFtmLmFsbGVsZV0ubGFiZWx9IWBcbiAgICAgICAgICAgICAgOiBgJHtBTExFTEVfTUFQW2YuYWxsZWxlXS5sYWJlbH0gQWxsZWxlYDtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25CYW5uZXIoZi5ueCwgZi5ueSAtIDAuMDUsIGxhYmVsLCBBTExFTEVfTUFQW2YuYWxsZWxlXS5oZXgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuZmlzaExheWVyLmFkZChbaGFsbywgc3ByaXRlXSk7XG4gICAgICAgIHZpcyA9IHsgZGF0YTogZiwgc3ByaXRlLCBoYWxvIH07XG4gICAgICAgIHRoaXMuZmlzaFZpc3VhbHMuc2V0KGYuaWQsIHZpcyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2aXMuZGF0YSA9IGY7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJhbm5lcihueDogbnVtYmVyLCBueTogbnVtYmVyLCBtc2c6IHN0cmluZywgY29sb3JIZXg6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQobnggKiB0aGlzLnZpZXdXLCBueSAqIHRoaXMudmlld0gsIG1zZywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IHRoaXMudmlld0ggPCA0NjAgPyAnMTVweCcgOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiBjb2xvckhleCxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MWEyOScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg0NSk7XG4gICAgdGhpcy5mbG9hdGluZ0Jhbm5lcnMucHVzaCh7IHRleHQsIHZ5OiAtMzQsIGxpZmU6IDEuNywgbWF4TGlmZTogMS43IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDb3JyaWRvclNjYWxlKCk6IG51bWJlciB7XG4gICAgY29uc3QgdGFyZ2V0VyA9IE1hdGgubWluKDI2MCwgdGhpcy52aWV3VyAqIDAuMjMpO1xuICAgIHJldHVybiB0YXJnZXRXIC8gNTEyO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBY3Rpb25CdXR0b25TdGF0ZSgpOiB2b2lkIHtcbiAgICBsZXQgbGFiZWwgPSAnVU5MRUFTSCBIVVJSSUNBTkUnO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnY2FsbScpIHtcbiAgICAgIGxhYmVsID0gdGhpcy5zZWFzb24gPT09IDEgPyAnVU5MRUFTSCBIVVJSSUNBTkUnIDogYFNUQVJUIFNFQVNPTiAke3RoaXMuc2Vhc29ufWA7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnaHVycmljYW5lJykge1xuICAgICAgbGFiZWwgPSAnU1RPUk0gSU4gUFJPR1JFU1MuLi4nO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ291dGJyZWFrJykge1xuICAgICAgbGFiZWwgPSB0aGlzLmNvcnJpZG9yLmFjdGl2ZSA/ICdHRU5FIEZMT1cgQUNUSVZFIScgOiAnT1VUQlJFQUshIFJFU0NVRSEnO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3N1bW1hcnknKSB7XG4gICAgICBsYWJlbCA9IHRoaXMuc2Vhc29uID49IHRoaXMubWF4U2Vhc29ucyA/ICdGSU5JU0ggU1VSVkVZJyA6IGBORVhUIFNFQVNPTiAoJHt0aGlzLnNlYXNvbiArIDF9KWA7XG4gICAgfVxuICAgIHRoaXMuYWN0aW9uQnRuVGV4dC5zZXRUZXh0KGxhYmVsKTtcbiAgICB0aGlzLmNvcnJpZG9yQnRuVGV4dC5zZXRUZXh0KFxuICAgICAgdGhpcy5jb3JyaWRvci5hY3RpdmUgPyAnQ09SUklET1IgQUNUSVZFJyA6IGBDT1JSSURPUiAoJHt0aGlzLmNvcnJpZG9yLmNoYXJnZXN9KWBcbiAgICApO1xuICAgIHRoaXMuZmllbGROb3RlVGV4dC5zZXRUZXh0KHRoaXMuZmllbGROb3RlKTtcbiAgICB0aGlzLmRyYXdIdWRDaHJvbWUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMudmlld1c7XG4gICAgY29uc3QgaCA9IHRoaXMudmlld0g7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDg2MDtcblxuICAgIC8vIEJhY2tncm91bmQgY292ZXIgc2NhbGVcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBDZW50ZXIgV2lsZGxpZmUgQ29ycmlkb3IgcGxhY2VtZW50IG92ZXIgdGhlIGRlZXAtd2F0ZXIgdHJlbmNoXG4gICAgY29uc3QgY29yclggPSB3ICogMC41MjU7XG4gICAgY29uc3QgY29yclkgPSBoICogMC42MjtcbiAgICB0aGlzLmNvcnJpZG9yQXJjaFNwcml0ZS5zZXRQb3NpdGlvbihjb3JyWCwgY29yclkpLnNldFNjYWxlKHRoaXMuZ2V0Q29ycmlkb3JTY2FsZSgpKTtcbiAgICB0aGlzLmNvcnJpZG9yU2xvdFpvbmUuc2V0UG9zaXRpb24oY29yclgsIGNvcnJZKS5zZXRTaXplKE1hdGgubWF4KDEzMCwgdyAqIDAuMTYpLCBNYXRoLm1heCg4NSwgaCAqIDAuMTgpKTtcbiAgICB0aGlzLmNvcnJpZG9yU2xvdExhYmVsLnNldFBvc2l0aW9uKGNvcnJYLCBjb3JyWSkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4Jyk7XG5cbiAgICAvLyBQaWUgUmluZyBsYWJlbHMgYWJvdmUgTWFpbiBMYWdvb24gJiBJc2xhbmQgQ29sb255XG4gICAgY29uc3QgcGllWSA9IGggKiAoY29tcGFjdCA/IDAuMjg1IDogMC4yMyk7XG4gICAgY29uc3QgbGFnUGllWCA9IHcgKiAwLjI0O1xuICAgIGNvbnN0IGlzbFBpZVggPSB3ICogMC43NztcbiAgICBjb25zdCBwaWVSID0gY29tcGFjdCA/IDI4IDogMzg7XG5cbiAgICB0aGlzLmxhZ29vblBpZUxhYmVsLnNldFBvc2l0aW9uKGxhZ1BpZVgsIHBpZVkgLSBwaWVSIC0gMTQpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcpO1xuICAgIHRoaXMubGFnb29uUGllU3ViLnNldFBvc2l0aW9uKGxhZ1BpZVgsIHBpZVkgKyBwaWVSICsgMTMpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuICAgIHRoaXMuaXNsYW5kUGllTGFiZWwuc2V0UG9zaXRpb24oaXNsUGllWCwgcGllWSAtIHBpZVIgLSAxNCkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4Jyk7XG4gICAgdGhpcy5pc2xhbmRQaWVTdWIuc2V0UG9zaXRpb24oaXNsUGllWCwgcGllWSArIHBpZVIgKyAxMykuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4Jyk7XG5cbiAgICBjb25zdCBza3VsbFNjYWxlID0gY29tcGFjdCA/IDAuMTggOiAwLjI1O1xuICAgIHRoaXMubGFnb29uU2t1bGwuc2V0UG9zaXRpb24obGFnUGllWCArIHBpZVIgKyAoY29tcGFjdCA/IDMwIDogNDQpLCBwaWVZKS5zZXRTY2FsZShza3VsbFNjYWxlKTtcbiAgICB0aGlzLmlzbGFuZFNrdWxsLnNldFBvc2l0aW9uKGlzbFBpZVggLSBwaWVSIC0gKGNvbXBhY3QgPyAzMCA6IDQ0KSwgcGllWSkuc2V0U2NhbGUoc2t1bGxTY2FsZSk7XG5cbiAgICAvLyBPdXRicmVhayBCYW5uZXIgKHRvcCBjZW50ZXIgYmVsb3cgdG9wIEhVRClcbiAgICB0aGlzLm91dGJyZWFrQmFubmVyVGV4dC5zZXRQb3NpdGlvbih3ICogMC41LCBjb21wYWN0ID8gNjYgOiA4Mikuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNHB4JyA6ICcxOHB4Jyk7XG5cbiAgICAvLyBBbGxlbGUtTWFyYmxlIEphcnMgKEJvdHRvbS1MZWZ0ICYgQm90dG9tLVJpZ2h0KVxuICAgIGNvbnN0IGphclNjYWxlID0gY29tcGFjdCA/IDAuMiA6IDAuMjg7XG4gICAgY29uc3QgamFyWSA9IGggLSAoY29tcGFjdCA/IDU4IDogNzgpO1xuICAgIGNvbnN0IGphck1hcmdpblggPSBjb21wYWN0ID8gNTIgOiA3NjtcbiAgICB0aGlzLmxhZ29vbkphckltZy5zZXRQb3NpdGlvbihqYXJNYXJnaW5YLCBqYXJZKS5zZXRTY2FsZShqYXJTY2FsZSk7XG4gICAgdGhpcy5pc2xhbmRKYXJJbWcuc2V0UG9zaXRpb24odyAtIGphck1hcmdpblgsIGphclkpLnNldFNjYWxlKGphclNjYWxlKTtcbiAgICB0aGlzLmxhZ29vbkphckxhYmVsLnNldFBvc2l0aW9uKGphck1hcmdpblgsIGggLSAoY29tcGFjdCA/IDEyIDogMTYpKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLmlzbGFuZEphckxhYmVsLnNldFBvc2l0aW9uKHcgLSBqYXJNYXJnaW5YLCBoIC0gKGNvbXBhY3QgPyAxMiA6IDE2KSkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxM3B4Jyk7XG5cbiAgICAvLyBUaXRsZSAmIEdhbWVPdmVyIG92ZXJsYXlzIGNlbnRlcmVkXG4gICAgY29uc3Qgb3ZlcmxheVNjYWxlID0gTWF0aC5taW4oMSwgKHcgLSAzMikgLyA1ODAsIChoIC0gMjQpIC8gMzcwKTtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKG92ZXJsYXlTY2FsZSk7XG4gICAgdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShvdmVybGF5U2NhbGUpO1xuXG4gICAgdGhpcy5kcmF3SHVkQ2hyb21lKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdIdWRDaHJvbWUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMudmlld1c7XG4gICAgY29uc3QgaCA9IHRoaXMudmlld0g7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDg2MDtcblxuICAgIC8vIFRvcCBIVUQgYmFyIChsZWF2ZXMgbGVmdCB+NjRweCBzYWZlIG9uIG1vYmlsZSBmb3IgaG9zdCBQbGF5IGJ1dHRvbilcbiAgICBjb25zdCB0b3BIID0gY29tcGFjdCA/IDQyIDogNTI7XG4gICAgY29uc3QgbGVmdFNhZmUgPSBjb21wYWN0ID8gNTYgOiAxODtcbiAgICBjb25zdCBiYXJXID0gdyAtIGxlZnRTYWZlIC0gMTg7XG4gICAgY29uc3QgYmFyWSA9IDEwO1xuXG4gICAgdGhpcy50b3BIdWRHZnguY2xlYXIoKTtcbiAgICB0aGlzLnRvcEh1ZEdmeC5maWxsU3R5bGUoMHgwNjI4M2QsIDAuODQpO1xuICAgIHRoaXMudG9wSHVkR2Z4LmZpbGxSb3VuZGVkUmVjdChsZWZ0U2FmZSwgYmFyWSwgYmFyVywgdG9wSCwgMTQpO1xuICAgIHRoaXMudG9wSHVkR2Z4LmxpbmVTdHlsZSgyLCAweDRlZTJlYywgMC43KTtcbiAgICB0aGlzLnRvcEh1ZEdmeC5zdHJva2VSb3VuZGVkUmVjdChsZWZ0U2FmZSwgYmFyWSwgYmFyVywgdG9wSCwgMTQpO1xuXG4gICAgY29uc3QgbWlkWSA9IGJhclkgKyB0b3BIICogMC41O1xuICAgIHRoaXMuc2Vhc29uVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRTYWZlICsgMTYsIG1pZFkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNHB4JyA6ICcxOHB4JylcbiAgICAgIC5zZXRUZXh0KGBTRUFTT04gJHt0aGlzLnNlYXNvbn0gLyAke3RoaXMubWF4U2Vhc29uc31gKTtcblxuICAgIHRoaXMuc2NvcmVUZXh0XG4gICAgICAuc2V0UG9zaXRpb24obGVmdFNhZmUgKyBiYXJXICogMC40NCwgbWlkWSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE0cHgnIDogJzE4cHgnKVxuICAgICAgLnNldFRleHQoYFNDT1JFOiAke3RoaXMuc2NvcmV9YCk7XG5cbiAgICBjb25zdCBtdXRlVyA9IGNvbXBhY3QgPyA2NCA6IDc4O1xuICAgIGNvbnN0IG11dGVYID0gbGVmdFNhZmUgKyBiYXJXIC0gbXV0ZVcgKiAwLjUgLSA4O1xuICAgIHRoaXMuY29ycmlkb3JIdWRUZXh0XG4gICAgICAuc2V0UG9zaXRpb24obXV0ZVggLSBtdXRlVyAqIDAuNSAtIDE0LCBtaWRZKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTdweCcpXG4gICAgICAuc2V0VGV4dChgQ09SUklET1JTOiAke3RoaXMuY29ycmlkb3IuY2hhcmdlc31gKTtcblxuICAgIHRoaXMubXV0ZUJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFN0eWxlKHJlZWZBdWRpby5pc011dGVkKCkgPyAweDQ3NTU2OSA6IDB4MGU3NDkwLCAwLjk1KTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsUm91bmRlZFJlY3QobXV0ZVggLSBtdXRlVyAqIDAuNSwgbWlkWSAtIDE2LCBtdXRlVywgMzIsIDEwKTtcbiAgICB0aGlzLm11dGVCdG5CZy5saW5lU3R5bGUoMiwgMHg3ZWY5ZmYsIDAuOCk7XG4gICAgdGhpcy5tdXRlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QobXV0ZVggLSBtdXRlVyAqIDAuNSwgbWlkWSAtIDE2LCBtdXRlVywgMzIsIDEwKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0LnNldFBvc2l0aW9uKG11dGVYLCBtaWRZKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLm11dGVCdG5ab25lLnNldFBvc2l0aW9uKG11dGVYLCBtaWRZKS5zZXRTaXplKE1hdGgubWF4KDQ0LCBtdXRlVyksIDQ0KTtcblxuICAgIC8vIEJvdHRvbSBDb25zZXJ2YXRpb24gRG9jayAoY2VudGVyZWQgYmV0d2VlbiB0aGUgdHdvIG1hcmJsZSBqYXJzKVxuICAgIGNvbnN0IGRvY2tXID0gTWF0aC5taW4oY29tcGFjdCA/IDUyMCA6IDYyMCwgdyAtIChjb21wYWN0ID8gMjEwIDogMjkwKSk7XG4gICAgY29uc3QgZG9ja0ggPSBjb21wYWN0ID8gODQgOiAxMDI7XG4gICAgY29uc3QgZG9ja1ggPSAodyAtIGRvY2tXKSAqIDAuNTtcbiAgICBjb25zdCBkb2NrWSA9IGggLSBkb2NrSCAtIChjb21wYWN0ID8gOCA6IDE0KTtcblxuICAgIHRoaXMuYm90dG9tRG9ja0dmeC5jbGVhcigpO1xuICAgIHRoaXMuYm90dG9tRG9ja0dmeC5maWxsU3R5bGUoMHgwNjI4M2QsIDAuODgpO1xuICAgIHRoaXMuYm90dG9tRG9ja0dmeC5maWxsUm91bmRlZFJlY3QoZG9ja1gsIGRvY2tZLCBkb2NrVywgZG9ja0gsIDE2KTtcbiAgICB0aGlzLmJvdHRvbURvY2tHZngubGluZVN0eWxlKDIsIDB4NGVlMmVjLCAwLjc1KTtcbiAgICB0aGlzLmJvdHRvbURvY2tHZnguc3Ryb2tlUm91bmRlZFJlY3QoZG9ja1gsIGRvY2tZLCBkb2NrVywgZG9ja0gsIDE2KTtcblxuICAgIHRoaXMuZmllbGROb3RlVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHcgKiAwLjUsIGRvY2tZICsgKGNvbXBhY3QgPyAyMSA6IDI3KSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgoZG9ja1cgLSAyNCk7XG5cbiAgICAvLyBUd28gdGFjdGlsZSBhY3Rpb24gYnV0dG9ucyBpbnNpZGUgdGhlIGJvdHRvbSBkb2NrXG4gICAgY29uc3QgYnRuWSA9IGRvY2tZICsgZG9ja0ggLSAoY29tcGFjdCA/IDI2IDogMzEpO1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gMzYgOiA0MjtcbiAgICBjb25zdCBnYXAgPSAxMjtcbiAgICBjb25zdCBhY3RXID0gTWF0aC5taW4oMjIwLCAoZG9ja1cgLSAzNiAtIGdhcCkgKiAwLjU2KTtcbiAgICBjb25zdCBjb3JXID0gTWF0aC5taW4oMTgwLCAoZG9ja1cgLSAzNiAtIGdhcCkgKiAwLjQ0KTtcbiAgICBjb25zdCB0b3RhbEJ0bnNXID0gYWN0VyArIGdhcCArIGNvclc7XG4gICAgY29uc3QgYWN0WCA9IHcgKiAwLjUgLSB0b3RhbEJ0bnNXICogMC41ICsgYWN0VyAqIDAuNTtcbiAgICBjb25zdCBjb3JYID0gYWN0WCArIGFjdFcgKiAwLjUgKyBnYXAgKyBjb3JXICogMC41O1xuXG4gICAgY29uc3QgYWN0aW9uRW5hYmxlZCA9IHRoaXMucGhhc2UgPT09ICdjYWxtJyB8fCB0aGlzLnBoYXNlID09PSAnc3VtbWFyeSc7XG4gICAgdGhpcy5hY3Rpb25CdG5CZy5jbGVhcigpO1xuICAgIHRoaXMuYWN0aW9uQnRuQmcuZmlsbFN0eWxlKGFjdGlvbkVuYWJsZWQgPyAweGZmYjgxYyA6IDB4M2I1YjZkLCAxKTtcbiAgICB0aGlzLmFjdGlvbkJ0bkJnLmZpbGxSb3VuZGVkUmVjdChhY3RYIC0gYWN0VyAqIDAuNSwgYnRuWSAtIGJ0bkggKiAwLjUsIGFjdFcsIGJ0bkgsIDExKTtcbiAgICB0aGlzLmFjdGlvbkJ0bkJnLmxpbmVTdHlsZSgyLCBhY3Rpb25FbmFibGVkID8gMHhmZmYzYzQgOiAweDY0ODg5YywgMSk7XG4gICAgdGhpcy5hY3Rpb25CdG5CZy5zdHJva2VSb3VuZGVkUmVjdChhY3RYIC0gYWN0VyAqIDAuNSwgYnRuWSAtIGJ0bkggKiAwLjUsIGFjdFcsIGJ0bkgsIDExKTtcbiAgICB0aGlzLmFjdGlvbkJ0blRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihhY3RYLCBidG5ZKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcpXG4gICAgICAuc2V0Q29sb3IoYWN0aW9uRW5hYmxlZCA/ICcjMDYyNjNiJyA6ICcjYjhkNGUwJyk7XG4gICAgdGhpcy5hY3Rpb25CdG5ab25lLnNldFBvc2l0aW9uKGFjdFgsIGJ0blkpLnNldFNpemUoYWN0VywgTWF0aC5tYXgoNDQsIGJ0bkgpKTtcblxuICAgIGNvbnN0IGNhbkNvcnJpZG9yID0gIXRoaXMuY29ycmlkb3IuYWN0aXZlICYmIHRoaXMuY29ycmlkb3IuY2hhcmdlcyA+IDA7XG4gICAgdGhpcy5jb3JyaWRvckJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5jb3JyaWRvckJ0bkJnLmZpbGxTdHlsZShjYW5Db3JyaWRvciA/IDB4MmRlMmM2IDogMHgyODRiNWMsIDEpO1xuICAgIHRoaXMuY29ycmlkb3JCdG5CZy5maWxsUm91bmRlZFJlY3QoY29yWCAtIGNvclcgKiAwLjUsIGJ0blkgLSBidG5IICogMC41LCBjb3JXLCBidG5ILCAxMSk7XG4gICAgdGhpcy5jb3JyaWRvckJ0bkJnLmxpbmVTdHlsZSgyLCBjYW5Db3JyaWRvciA/IDB4YzJmZmY1IDogMHg1NjdiOGQsIDEpO1xuICAgIHRoaXMuY29ycmlkb3JCdG5CZy5zdHJva2VSb3VuZGVkUmVjdChjb3JYIC0gY29yVyAqIDAuNSwgYnRuWSAtIGJ0bkggKiAwLjUsIGNvclcsIGJ0bkgsIDExKTtcbiAgICB0aGlzLmNvcnJpZG9yQnRuVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGNvclgsIGJ0blkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4JylcbiAgICAgIC5zZXRDb2xvcihjYW5Db3JyaWRvciA/ICcjMDUyOTM2JyA6ICcjOTZiOWM5Jyk7XG4gICAgdGhpcy5jb3JyaWRvckJ0blpvbmUuc2V0UG9zaXRpb24oY29yWCwgYnRuWSkuc2V0U2l6ZShjb3JXLCBNYXRoLm1heCg0NCwgYnRuSCkpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsIGR0U2VjKSk7XG4gICAgdGhpcy5lbGFwc2VkVGltZSArPSBkdDtcblxuICAgIC8vIDEuIFVwZGF0ZSBhbWJpZW50IGJ1YmJsZXMgJiB3YXRlciBjYXVzdGljc1xuICAgIHRoaXMudXBkYXRlV2F0ZXJBdG1vc3BoZXJlKGR0KTtcblxuICAgIC8vIDIuIFVwZGF0ZSBmaXNoIHN3aW1taW5nICYgbWlncmF0aW9uXG4gICAgY29uc3QgbGFnTSA9IGNvbXB1dGVIYWJpdGF0TWV0cmljcyh0aGlzLmZpc2hMaXN0LCAnbGFnb29uJyk7XG4gICAgY29uc3QgaXNsTSA9IGNvbXB1dGVIYWJpdGF0TWV0cmljcyh0aGlzLmZpc2hMaXN0LCAnaXNsYW5kJyk7XG4gICAgdGhpcy51cGRhdGVGaXNoTW90aW9uKGR0LCBsYWdNLCBpc2xNKTtcblxuICAgIC8vIDMuIFVwZGF0ZSBmbG9hdGluZyBiYW5uZXJzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmxvYXRpbmdCYW5uZXJzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5mbG9hdGluZ0Jhbm5lcnNbaV07XG4gICAgICBiLmxpZmUgLT0gZHQ7XG4gICAgICBiLnRleHQueSArPSBiLnZ5ICogZHQ7XG4gICAgICBiLnRleHQuc2V0QWxwaGEoTWF0aC5tYXgoMCwgYi5saWZlIC8gYi5tYXhMaWZlKSk7XG4gICAgICBpZiAoYi5saWZlIDw9IDApIHtcbiAgICAgICAgYi50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5mbG9hdGluZ0Jhbm5lcnMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gNC4gUGhhc2UgdGltZXJzXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdodXJyaWNhbmUnKSB7XG4gICAgICB0aGlzLmh1cnJpY2FuZVRpbWVyIC09IGR0O1xuICAgICAgY29uc3QgcHJvZ3Jlc3MgPSAxIC0gTWF0aC5tYXgoMCwgdGhpcy5odXJyaWNhbmVUaW1lcikgLyAyLjQ7XG4gICAgICB0aGlzLnN0b3JtVm9ydGV4LnNldFBvc2l0aW9uKFxuICAgICAgICBQaGFzZXIuTWF0aC5MaW5lYXIoLTEwMCwgdGhpcy52aWV3VyArIDE0MCwgcHJvZ3Jlc3MpLFxuICAgICAgICB0aGlzLnZpZXdIICogKDAuMzUgKyBNYXRoLnNpbihwcm9ncmVzcyAqIE1hdGguUEkgKiAzKSAqIDAuMDUpXG4gICAgICApO1xuICAgICAgdGhpcy5zdG9ybVZvcnRleC5zZXRSb3RhdGlvbih0aGlzLmVsYXBzZWRUaW1lICogNC41KTtcbiAgICAgIHRoaXMuc3Rvcm1Wb3J0ZXguc2V0U2NhbGUodGhpcy52aWV3SCA8IDQ4MCA/IDAuNTUgOiAwLjg1KTtcbiAgICAgIHRoaXMuZHJhd1N0b3JtUmFpbihwcm9ncmVzcyk7XG5cbiAgICAgIGlmICghdGhpcy5odXJyaWNhbmVBcHBsaWVkICYmIHByb2dyZXNzID49IDAuNDgpIHtcbiAgICAgICAgdGhpcy5odXJyaWNhbmVBcHBsaWVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5leGVjdXRlSHVycmljYW5lSW1wYWN0KCk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5odXJyaWNhbmVUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3Rvcm1Wb3J0ZXguc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMuc3Rvcm1SYWluR2Z4LmNsZWFyKCk7XG4gICAgICAgIHRoaXMuc3RhcnRPdXRicmVha1BoYXNlKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnb3V0YnJlYWsnICYmIHRoaXMub3V0YnJlYWsuYWN0aXZlKSB7XG4gICAgICB0aGlzLm91dGJyZWFrLnRpbWVSZW1haW5pbmcgLT0gZHQ7XG4gICAgICB0aGlzLndhcm5pbmdQdWxzZUFjY3VtICs9IGR0O1xuICAgICAgaWYgKHRoaXMud2FybmluZ1B1bHNlQWNjdW0gPj0gMS44ICYmICF0aGlzLm91dGJyZWFrLnJlc2N1ZWQpIHtcbiAgICAgICAgdGhpcy53YXJuaW5nUHVsc2VBY2N1bSA9IDA7XG4gICAgICAgIHJlZWZBdWRpby5wbGF5KCd3YXJuaW5nJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5vdXRicmVhay50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgdGhpcy5maW5pc2hPdXRicmVha1BoYXNlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gUmVuZGVyIExpdmUgUGllIFJpbmdzLCBDb3JhbCBTa3VsbHMsIENvcnJpZG9yIFNsb3QsIGFuZCBBbGxlbGUtTWFyYmxlIEphcnNcbiAgICBjb25zdCBmcmVzaExhZyA9IGNvbXB1dGVIYWJpdGF0TWV0cmljcyh0aGlzLmZpc2hMaXN0LCAnbGFnb29uJyk7XG4gICAgY29uc3QgZnJlc2hJc2wgPSBjb21wdXRlSGFiaXRhdE1ldHJpY3ModGhpcy5maXNoTGlzdCwgJ2lzbGFuZCcpO1xuICAgIHRoaXMucmVuZGVyUGllUmluZ3NBbmRTa3VsbHMoZnJlc2hMYWcsIGZyZXNoSXNsKTtcbiAgICB0aGlzLnJlbmRlckNvcnJpZG9yU2xvdCgpO1xuICAgIHRoaXMucmVuZGVyTWFyYmxlSmFycyhmcmVzaExhZywgZnJlc2hJc2wpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKGZyZXNoTGFnLCBmcmVzaElzbCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVdhdGVyQXRtb3NwaGVyZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMudmlld1c7XG4gICAgY29uc3QgaCA9IHRoaXMudmlld0g7XG5cbiAgICAvLyBHZW50bGUgc3VubGl0IGNhdXN0aWMgc2hhZnRzXG4gICAgdGhpcy5jYXVzdGljR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1OyBpKyspIHtcbiAgICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMC43ICsgaSAqIDEuNCkgKiAyODtcbiAgICAgIGNvbnN0IHRvcFggPSB3ICogKDAuMTQgKyBpICogMC4xOSkgKyBzd2F5O1xuICAgICAgdGhpcy5jYXVzdGljR2Z4LmZpbGxTdHlsZSgweGI4ZmZmOSwgMC4wNTUpO1xuICAgICAgdGhpcy5jYXVzdGljR2Z4LmZpbGxUcmlhbmdsZShcbiAgICAgICAgdG9wWCAtIDI0LFxuICAgICAgICBoICogMC4yMixcbiAgICAgICAgdG9wWCArIDI0LFxuICAgICAgICBoICogMC4yMixcbiAgICAgICAgdG9wWCArIDYwLFxuICAgICAgICBoICogMC44NVxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBSaXNpbmcgYW1iaWVudCBidWJibGVzXG4gICAgdGhpcy5idWJibGVHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5hbWJpZW50QnViYmxlcykge1xuICAgICAgYi5ueSAtPSBiLnNwZWVkICogZHQ7XG4gICAgICBpZiAoYi5ueSA8IDAuMjQpIHtcbiAgICAgICAgYi5ueSA9IDAuODYgKyBNYXRoLnJhbmRvbSgpICogMC4xO1xuICAgICAgICBiLm54ID0gTWF0aC5yYW5kb20oKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGJ4ID0gKGIubnggKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMiArIGIucmFkaXVzKSAqIDAuMDA0KSAqIHc7XG4gICAgICBjb25zdCBieSA9IGIubnkgKiBoO1xuICAgICAgdGhpcy5idWJibGVHZngubGluZVN0eWxlKDEuNCwgMHhkOWZmZmYsIGIuYWxwaGEpO1xuICAgICAgdGhpcy5idWJibGVHZnguc3Ryb2tlQ2lyY2xlKGJ4LCBieSwgYi5yYWRpdXMpO1xuICAgICAgdGhpcy5idWJibGVHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCBiLmFscGhhICogMC41KTtcbiAgICAgIHRoaXMuYnViYmxlR2Z4LmZpbGxDaXJjbGUoYnggLSBiLnJhZGl1cyAqIDAuMywgYnkgLSBiLnJhZGl1cyAqIDAuMywgYi5yYWRpdXMgKiAwLjI4KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdG9ybVJhaW4ocHJvZ3Jlc3M6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IGggPSB0aGlzLnZpZXdIO1xuICAgIHRoaXMuc3Rvcm1SYWluR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgaW50ZW5zaXR5ID0gTWF0aC5zaW4ocHJvZ3Jlc3MgKiBNYXRoLlBJKTtcbiAgICB0aGlzLnN0b3JtUmFpbkdmeC5maWxsU3R5bGUoMHgwNjIwMzMsIGludGVuc2l0eSAqIDAuMzIpO1xuICAgIHRoaXMuc3Rvcm1SYWluR2Z4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgdGhpcy5zdG9ybVJhaW5HZngubGluZVN0eWxlKDIsIDB4OWVmMGZmLCBpbnRlbnNpdHkgKiAwLjU1KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIGNvbnN0IHJ4ID0gKChpICogOTcgKyB0aGlzLmVsYXBzZWRUaW1lICogNTQwKSAlICh3ICsgMTIwKSkgLSA2MDtcbiAgICAgIGNvbnN0IHJ5ID0gKChpICogNjMgKyB0aGlzLmVsYXBzZWRUaW1lICogNzIwKSAlIChoICsgODApKSAtIDQwO1xuICAgICAgdGhpcy5zdG9ybVJhaW5HZngubGluZUJldHdlZW4ocngsIHJ5LCByeCAtIDE4LCByeSArIDM0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZpc2hNb3Rpb24oZHQ6IG51bWJlciwgbGFnTTogSGFiaXRhdE1ldHJpY3MsIGlzbE06IEhhYml0YXRNZXRyaWNzKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMudmlld1c7XG4gICAgY29uc3QgaCA9IHRoaXMudmlld0g7XG4gICAgY29uc3QgYmFzZUZpc2hTY2FsZSA9IE1hdGgubWluKDAuMTE1LCBNYXRoLm1heCgwLjA2OCwgaCAvIDY1MDApKTtcblxuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZpc2hMaXN0KSB7XG4gICAgICBpZiAoZi5taWdyYXRpbmcpIHtcbiAgICAgICAgY29uc3QgZHggPSBmLm1pZ3JhdGVUYXJnZXRYIC0gZi5ueDtcbiAgICAgICAgY29uc3QgZHkgPSBmLm1pZ3JhdGVUYXJnZXRZIC0gZi5ueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgY29uc3Qgc3BlZWQgPSAwLjQyO1xuICAgICAgICBpZiAoZGlzdCA8IDAuMDI1KSB7XG4gICAgICAgICAgZi5taWdyYXRpbmcgPSBmYWxzZTtcbiAgICAgICAgICBmLmhhYml0YXQgPSBmLm1pZ3JhdGVEZXN0O1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGYubnggKz0gKGR4IC8gZGlzdCkgKiBzcGVlZCAqIGR0O1xuICAgICAgICAgIGYubnkgKz0gKGR5IC8gZGlzdCkgKiBzcGVlZCAqIGR0O1xuICAgICAgICAgIGYuZmFjaW5nUmlnaHQgPSBkeCA+PSAwO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBmLm54ICs9IGYudnggKiBkdDtcbiAgICAgICAgZi5ueSArPSBmLnZ5ICogZHQgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMi40ICsgZi5ib2JQaGFzZSkgKiAwLjAwOCAqIGR0O1xuXG4gICAgICAgIGNvbnN0IG1pblggPSBmLmhhYml0YXQgPT09ICdsYWdvb24nID8gMC4wNiA6IDAuNjM7XG4gICAgICAgIGNvbnN0IG1heFggPSBmLmhhYml0YXQgPT09ICdsYWdvb24nID8gMC40MyA6IDAuOTQ7XG4gICAgICAgIGNvbnN0IG1pblkgPSAwLjM4O1xuICAgICAgICBjb25zdCBtYXhZID0gMC43NztcblxuICAgICAgICBpZiAoZi5ueCA8IG1pblgpIHtcbiAgICAgICAgICBmLm54ID0gbWluWDtcbiAgICAgICAgICBmLnZ4ID0gTWF0aC5hYnMoZi52eCk7XG4gICAgICAgICAgZi5mYWNpbmdSaWdodCA9IHRydWU7XG4gICAgICAgIH0gZWxzZSBpZiAoZi5ueCA+IG1heFgpIHtcbiAgICAgICAgICBmLm54ID0gbWF4WDtcbiAgICAgICAgICBmLnZ4ID0gLU1hdGguYWJzKGYudngpO1xuICAgICAgICAgIGYuZmFjaW5nUmlnaHQgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoZi5ueSA8IG1pblkpIHtcbiAgICAgICAgICBmLm55ID0gbWluWTtcbiAgICAgICAgICBmLnZ5ID0gTWF0aC5hYnMoZi52eSk7XG4gICAgICAgIH0gZWxzZSBpZiAoZi5ueSA+IG1heFkpIHtcbiAgICAgICAgICBmLm55ID0gbWF4WTtcbiAgICAgICAgICBmLnZ5ID0gLU1hdGguYWJzKGYudnkpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuZmlzaFZpc3VhbHMuZ2V0KGYuaWQpO1xuICAgICAgaWYgKCF2aXMpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBweCA9IGYubnggKiB3O1xuICAgICAgY29uc3QgcHkgPSBmLm55ICogaDtcbiAgICAgIGNvbnN0IHNjYWxlID0gYmFzZUZpc2hTY2FsZSAqIGYuc2l6ZVNjYWxlO1xuICAgICAgdmlzLnNwcml0ZS5zZXRQb3NpdGlvbihweCwgcHkpO1xuICAgICAgdmlzLnNwcml0ZS5zZXRTY2FsZShzY2FsZSk7XG4gICAgICB2aXMuc3ByaXRlLnNldEZsaXBYKCFmLmZhY2luZ1JpZ2h0KTtcblxuICAgICAgLy8gQ29sb3IgZmFkaW5nIHRvIHBhbGUgcGFzdGVscyB3aGVuIGhhYml0YXQgZ2VuZXRpYyBkaXZlcnNpdHkgaXMgbG93IVxuICAgICAgY29uc3QgbWV0cmljcyA9IGYuaGFiaXRhdCA9PT0gJ2xhZ29vbicgPyBsYWdNIDogaXNsTTtcbiAgICAgIGNvbnN0IHNwZWMgPSBBTExFTEVfTUFQW2YuYWxsZWxlXTtcbiAgICAgIGNvbnN0IHVzZVBhc3RlbCA9ICFmLmltbXVuZSAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIG1ldHJpY3MuZGl2ZXJzaXR5IDwgMC41NTtcbiAgICAgIHZpcy5zcHJpdGVcbiAgICAgICAgLnNldFRpbnQodXNlUGFzdGVsID8gc3BlYy5wYXN0ZWxDb2xvciA6IHNwZWMuY29sb3IpXG4gICAgICAgIC5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcblxuICAgICAgLy8gR2xvd2luZyBnb2xkZW4gaGFsbyBmb3IgSW1tdW5lIFN1cnZpdm9yIE1vcnBoc1xuICAgICAgdmlzLmhhbG8uY2xlYXIoKTtcbiAgICAgIGlmIChmLmltbXVuZSkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogNiArIGYuYm9iUGhhc2UpICogMC4xNDtcbiAgICAgICAgY29uc3QgciA9IDIwICogcHVsc2UgKiAoaCA8IDQ4MCA/IDAuNzUgOiAxKTtcbiAgICAgICAgdmlzLmhhbG8ubGluZVN0eWxlKDIuNiwgMHhmZmUxNjksIDAuOSk7XG4gICAgICAgIHZpcy5oYWxvLnN0cm9rZUNpcmNsZShweCwgcHksIHIpO1xuICAgICAgICB2aXMuaGFsby5maWxsU3R5bGUoMHhmZmY1YjgsIDAuMik7XG4gICAgICAgIHZpcy5oYWxvLmZpbGxDaXJjbGUocHgsIHB5LCByICogMC44Mik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQaWVSaW5nc0FuZFNrdWxscyhsYWdNOiBIYWJpdGF0TWV0cmljcywgaXNsTTogSGFiaXRhdE1ldHJpY3MpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy52aWV3VztcbiAgICBjb25zdCBoID0gdGhpcy52aWV3SDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgODYwO1xuICAgIGNvbnN0IHBpZVkgPSBoICogKGNvbXBhY3QgPyAwLjI4NSA6IDAuMjMpO1xuICAgIGNvbnN0IGJhc2VSID0gY29tcGFjdCA/IDI4IDogMzg7XG5cbiAgICB0aGlzLnBpZUdmeC5jbGVhcigpO1xuXG4gICAgY29uc3QgZHJhd0hhYml0YXRSaW5nID0gKFxuICAgICAgY3g6IG51bWJlcixcbiAgICAgIGN5OiBudW1iZXIsXG4gICAgICBtZXRyaWNzOiBIYWJpdGF0TWV0cmljcyxcbiAgICAgIGhhYjogSGFiaXRhdElkLFxuICAgICAgc3ViVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQsXG4gICAgICBza3VsbDogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlXG4gICAgKSA9PiB7XG4gICAgICBjb25zdCBpc091dGJyZWFrSGVyZSA9IHRoaXMub3V0YnJlYWsuYWN0aXZlICYmIHRoaXMub3V0YnJlYWsudGFyZ2V0SGFiaXRhdCA9PT0gaGFiO1xuICAgICAgY29uc3QgaXNVbmNvbG9uaXplZCA9IGhhYiA9PT0gJ2lzbGFuZCcgJiYgIXRoaXMuaXNsYW5kRXZlckNvbG9uaXplZCAmJiBtZXRyaWNzLmNvdW50ID09PSAwO1xuICAgICAgY29uc3QgbG93RGl2ID0gIWlzVW5jb2xvbml6ZWQgJiYgKG1ldHJpY3MuZGl2ZXJzaXR5IDwgMC41NSB8fCBtZXRyaWNzLmNvdW50ID09PSAwKTtcbiAgICAgIC8vIFBpZSByaW5nIHZpc2libHkgc2hyaW5rcyBhbmQgY3JhY2tzIHdoZW4gZGl2ZXJzaXR5IGRyb3BzIVxuICAgICAgY29uc3Qgc2hyaW5rRmFjdG9yID0gaXNVbmNvbG9uaXplZCA/IDAuOSA6IG1ldHJpY3MuY291bnQgPT09IDAgPyAwLjcyIDogbG93RGl2ID8gMC43OCArIG1ldHJpY3MuZGl2ZXJzaXR5ICogMC4yNSA6IDEuMDtcbiAgICAgIGNvbnN0IHIgPSBiYXNlUiAqIHNocmlua0ZhY3RvcjtcbiAgICAgIGNvbnN0IGlubmVyUiA9IHIgKiAwLjUyO1xuXG4gICAgICAvLyBEYXJrIGJhY2tpbmcgcGxhdGVcbiAgICAgIHRoaXMucGllR2Z4LmZpbGxTdHlsZSgweDA1MWUzMCwgMC44Mik7XG4gICAgICB0aGlzLnBpZUdmeC5maWxsQ2lyY2xlKGN4LCBjeSwgciArIDUpO1xuXG4gICAgICBpZiAobWV0cmljcy5jb3VudCA+IDApIHtcbiAgICAgICAgbGV0IHN0YXJ0QW5nbGUgPSAtTWF0aC5QSSAvIDI7XG4gICAgICAgIGZvciAoY29uc3Qgc3BlYyBvZiBBTExFTEVTKSB7XG4gICAgICAgICAgY29uc3QgY250ID0gbWV0cmljcy5jb3VudHNCeUFsbGVsZVtzcGVjLmlkXTtcbiAgICAgICAgICBpZiAoY250IDw9IDApIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IHN3ZWVwID0gKGNudCAvIG1ldHJpY3MuY291bnQpICogTWF0aC5QSSAqIDI7XG4gICAgICAgICAgY29uc3QgY29sID0gbG93RGl2ID8gc3BlYy5wYXN0ZWxDb2xvciA6IHNwZWMuY29sb3I7XG4gICAgICAgICAgdGhpcy5waWVHZnguZmlsbFN0eWxlKGNvbCwgMC45Nik7XG4gICAgICAgICAgdGhpcy5waWVHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgdGhpcy5waWVHZngubW92ZVRvKGN4LCBjeSk7XG4gICAgICAgICAgdGhpcy5waWVHZnguYXJjKGN4LCBjeSwgciwgc3RhcnRBbmdsZSwgc3RhcnRBbmdsZSArIHN3ZWVwLCBmYWxzZSk7XG4gICAgICAgICAgdGhpcy5waWVHZnguY2xvc2VQYXRoKCk7XG4gICAgICAgICAgdGhpcy5waWVHZnguZmlsbFBhdGgoKTtcbiAgICAgICAgICBzdGFydEFuZ2xlICs9IHN3ZWVwO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnBpZUdmeC5maWxsU3R5bGUoaXNVbmNvbG9uaXplZCA/IDB4MTY0MjViIDogMHgzYjEyMjAsIDAuOSk7XG4gICAgICAgIHRoaXMucGllR2Z4LmZpbGxDaXJjbGUoY3gsIGN5LCByKTtcbiAgICAgIH1cblxuICAgICAgLy8gRG9udXQgY2VudGVyIGN1dG91dFxuICAgICAgdGhpcy5waWVHZnguZmlsbFN0eWxlKDB4MDcyYTQwLCAwLjk1KTtcbiAgICAgIHRoaXMucGllR2Z4LmZpbGxDaXJjbGUoY3gsIGN5LCBpbm5lclIpO1xuXG4gICAgICAvLyBPdXRlciBiZXplbCAoZmxhc2hlcyBjb3JhbC1yZWQgd2hlbiBsb3cgZGl2ZXJzaXR5IG9yIG91dGJyZWFrKVxuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogOCk7XG4gICAgICBjb25zdCBiZXplbENvbG9yID0gaXNVbmNvbG9uaXplZCA/IDB4NjQ5N2IxIDogaXNPdXRicmVha0hlcmUgfHwgbG93RGl2ID8gMHhmZjRkNmQgOiAweDdlZjlmZjtcbiAgICAgIHRoaXMucGllR2Z4LmxpbmVTdHlsZShsb3dEaXYgPyAzLjUgOiAyLjUsIGJlemVsQ29sb3IsIGxvd0RpdiA/IDAuNjUgKyBwdWxzZSAqIDAuMzUgOiAwLjkpO1xuICAgICAgdGhpcy5waWVHZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciArIDIpO1xuXG4gICAgICAvLyBKYWdnZWQgY3JhY2tzIGFjcm9zcyB0aGUgcGllIHJpbmcgd2hlbiBkaXZlcnNpdHkgaXMgbG93IVxuICAgICAgaWYgKGxvd0Rpdikge1xuICAgICAgICB0aGlzLnBpZUdmeC5saW5lU3R5bGUoMi4yLCAweGZmMmE1ZiwgMC45KTtcbiAgICAgICAgY29uc3QgY3JhY2tBbmdsZXMgPSBbMC40LCAyLjIsIDQuMSwgNS40XTtcbiAgICAgICAgY29uc3QgbnVtQ3JhY2tzID0gbWV0cmljcy5jb3VudCA9PT0gMCA/IDQgOiBtZXRyaWNzLmRpdmVyc2l0eSA8IDAuMzUgPyAzIDogMjtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBudW1DcmFja3M7IGkrKykge1xuICAgICAgICAgIGNvbnN0IGEgPSBjcmFja0FuZ2xlc1tpXTtcbiAgICAgICAgICBjb25zdCB4MSA9IGN4ICsgTWF0aC5jb3MoYSkgKiAoaW5uZXJSICogMC44KTtcbiAgICAgICAgICBjb25zdCB5MSA9IGN5ICsgTWF0aC5zaW4oYSkgKiAoaW5uZXJSICogMC44KTtcbiAgICAgICAgICBjb25zdCB4bSA9IGN4ICsgTWF0aC5jb3MoYSArIDAuMTYpICogKHIgKiAwLjc4KTtcbiAgICAgICAgICBjb25zdCB5bSA9IGN5ICsgTWF0aC5zaW4oYSArIDAuMTYpICogKHIgKiAwLjc4KTtcbiAgICAgICAgICBjb25zdCB4MiA9IGN4ICsgTWF0aC5jb3MoYSAtIDAuMDgpICogKHIgKyA1KTtcbiAgICAgICAgICBjb25zdCB5MiA9IGN5ICsgTWF0aC5zaW4oYSAtIDAuMDgpICogKHIgKyA1KTtcbiAgICAgICAgICB0aGlzLnBpZUdmeC5saW5lQmV0d2Vlbih4MSwgeTEsIHhtLCB5bSk7XG4gICAgICAgICAgdGhpcy5waWVHZngubGluZUJldHdlZW4oeG0sIHltLCB4MiwgeTIpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGRpdlBjdCA9IE1hdGgucm91bmQobWV0cmljcy5kaXZlcnNpdHkgKiAxMDApO1xuICAgICAgc3ViVGV4dC5zZXRUZXh0KFxuICAgICAgICBpc1VuY29sb25pemVkXG4gICAgICAgICAgPyAnVU5DT0xPTklaRUQnXG4gICAgICAgICAgOiBtZXRyaWNzLmNvdW50ID09PSAwXG4gICAgICAgICAgICA/ICdXSVBFRCBPVVQhJ1xuICAgICAgICAgICAgOiBgJHttZXRyaWNzLmNvdW50fSBmaXNoIFx1MjAyMiAke2RpdlBjdH0lIERpdiAoJHttZXRyaWNzLmFsbGVsZVJpY2huZXNzfS81KWBcbiAgICAgICk7XG4gICAgICBzdWJUZXh0LnNldENvbG9yKGlzVW5jb2xvbml6ZWQgPyAnI2E4ZDhlYScgOiBsb3dEaXYgPyAnI2ZmOWZiMicgOiAnI2Q5ZjdmZicpO1xuXG4gICAgICAvLyBGbGFzaGluZyBDb3JhbCBTa3VsbCB3YXJuaW5nIVxuICAgICAgY29uc3Qgc2hvd1NrdWxsID1cbiAgICAgICAgaXNPdXRicmVha0hlcmUgfHwgKG1ldHJpY3MuY291bnQgPiAwICYmIG1ldHJpY3MuZGl2ZXJzaXR5IDwgMC41NSAmJiB0aGlzLnNlYXNvbiA+PSAxICYmIHRoaXMucGhhc2UgIT09ICdjYWxtJyk7XG4gICAgICBza3VsbC5zZXRWaXNpYmxlKHNob3dTa3VsbCk7XG4gICAgICBpZiAoc2hvd1NrdWxsKSB7XG4gICAgICAgIGNvbnN0IHNrdWxsUHVsc2UgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAoaXNPdXRicmVha0hlcmUgPyAxMSA6IDYpKTtcbiAgICAgICAgc2t1bGwuc2V0QWxwaGEoc2t1bGxQdWxzZSk7XG4gICAgICAgIGNvbnN0IGJhc2VTa3VsbFNjYWxlID0gY29tcGFjdCA/IDAuMTggOiAwLjI1O1xuICAgICAgICBza3VsbC5zZXRTY2FsZShiYXNlU2t1bGxTY2FsZSAqICgwLjkyICsgc2t1bGxQdWxzZSAqIDAuMTYpKTtcblxuICAgICAgICAvLyBPdXRicmVhayBjb3VudGRvd24gYXJjIGFyb3VuZCBza3VsbFxuICAgICAgICBpZiAoaXNPdXRicmVha0hlcmUpIHtcbiAgICAgICAgICBjb25zdCByYXRpbyA9IE1hdGgubWF4KDAsIHRoaXMub3V0YnJlYWsudGltZVJlbWFpbmluZyAvIHRoaXMub3V0YnJlYWsuZHVyYXRpb24pO1xuICAgICAgICAgIGNvbnN0IHNyID0gY29tcGFjdCA/IDI2IDogMzY7XG4gICAgICAgICAgdGhpcy5waWVHZngubGluZVN0eWxlKDQsIDB4ZmYzZDVhLCAwLjk1KTtcbiAgICAgICAgICB0aGlzLnBpZUdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgICB0aGlzLnBpZUdmeC5hcmMoXG4gICAgICAgICAgICBza3VsbC54LFxuICAgICAgICAgICAgc2t1bGwueSxcbiAgICAgICAgICAgIHNyLFxuICAgICAgICAgICAgLU1hdGguUEkgLyAyLFxuICAgICAgICAgICAgLU1hdGguUEkgLyAyICsgcmF0aW8gKiBNYXRoLlBJICogMixcbiAgICAgICAgICAgIGZhbHNlXG4gICAgICAgICAgKTtcbiAgICAgICAgICB0aGlzLnBpZUdmeC5zdHJva2VQYXRoKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9O1xuXG4gICAgZHJhd0hhYml0YXRSaW5nKHcgKiAwLjI0LCBwaWVZLCBsYWdNLCAnbGFnb29uJywgdGhpcy5sYWdvb25QaWVTdWIsIHRoaXMubGFnb29uU2t1bGwpO1xuICAgIGRyYXdIYWJpdGF0UmluZyh3ICogMC43NywgcGllWSwgaXNsTSwgJ2lzbGFuZCcsIHRoaXMuaXNsYW5kUGllU3ViLCB0aGlzLmlzbGFuZFNrdWxsKTtcblxuICAgIC8vIE91dGJyZWFrIHRvcCBhbGVydCBiYW5uZXJcbiAgICB0aGlzLm91dGJyZWFrQmFubmVyQmcuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5vdXRicmVhay5hY3RpdmUpIHtcbiAgICAgIGNvbnN0IGhhYk5hbWUgPSB0aGlzLm91dGJyZWFrLnRhcmdldEhhYml0YXQgPT09ICdsYWdvb24nID8gJ01BSU4gTEFHT09OJyA6ICdJU0xBTkQgQ09MT05ZJztcbiAgICAgIGNvbnN0IHJlc05hbWUgPSBBTExFTEVfTUFQW3RoaXMub3V0YnJlYWsucmVzaXN0YW50QWxsZWxlXS5sYWJlbC50b1VwcGVyQ2FzZSgpO1xuICAgICAgY29uc3Qgc2VjcyA9IE1hdGgubWF4KDAsIHRoaXMub3V0YnJlYWsudGltZVJlbWFpbmluZykudG9GaXhlZCgxKTtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMub3V0YnJlYWsucmVzY3VlZFxuICAgICAgICA/IGBHRU5FIEZMT1cgUkVTQ1VJTkcgJHtoYWJOYW1lfSEgKCR7c2Vjc31zKWBcbiAgICAgICAgOiBgXHUyNkEwICR7dGhpcy5vdXRicmVhay5wYXRob2dlbk5hbWUudG9VcHBlckNhc2UoKX0gSU4gJHtoYWJOYW1lfSAoJHtzZWNzfXMpIFx1MjAxNCAke3Jlc05hbWV9IElNTVVORSFgO1xuICAgICAgdGhpcy5vdXRicmVha0Jhbm5lclRleHQuc2V0VGV4dCh0eHQpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICBjb25zdCBidyA9IE1hdGgubWluKHcgLSA0MCwgdGhpcy5vdXRicmVha0Jhbm5lclRleHQud2lkdGggKyAzNCk7XG4gICAgICBjb25zdCBiaCA9IGNvbXBhY3QgPyAyOCA6IDM0O1xuICAgICAgY29uc3QgYnggPSB3ICogMC41IC0gYncgKiAwLjU7XG4gICAgICBjb25zdCBieSA9IHRoaXMub3V0YnJlYWtCYW5uZXJUZXh0LnkgLSBiaCAqIDAuNTtcbiAgICAgIHRoaXMub3V0YnJlYWtCYW5uZXJCZy5maWxsU3R5bGUodGhpcy5vdXRicmVhay5yZXNjdWVkID8gMHgwYjVlNGIgOiAweDdhMGIyOCwgMC45Mik7XG4gICAgICB0aGlzLm91dGJyZWFrQmFubmVyQmcuZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgYncsIGJoLCAxMCk7XG4gICAgICB0aGlzLm91dGJyZWFrQmFubmVyQmcubGluZVN0eWxlKDIsIHRoaXMub3V0YnJlYWsucmVzY3VlZCA/IDB4N2VmOWMwIDogMHhmZjZiODEsIDEpO1xuICAgICAgdGhpcy5vdXRicmVha0Jhbm5lckJnLnN0cm9rZVJvdW5kZWRSZWN0KGJ4LCBieSwgYncsIGJoLCAxMCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub3V0YnJlYWtCYW5uZXJUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ29ycmlkb3JTbG90KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IGggPSB0aGlzLnZpZXdIO1xuICAgIGNvbnN0IGNvcnJYID0gdyAqIDAuNTI1O1xuICAgIGNvbnN0IGNvcnJZID0gaCAqIDAuNjI7XG4gICAgdGhpcy5jb3JyaWRvclNsb3RHZnguY2xlYXIoKTtcblxuICAgIGlmICh0aGlzLmNvcnJpZG9yLmFjdGl2ZSkge1xuICAgICAgdGhpcy5jb3JyaWRvclNsb3RMYWJlbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIC8vIFNoaW1tZXJpbmcgZ2VuZS1mbG93IGN1cnJlbnQgZG90cyBzd2ltbWluZyBhbG9uZyB0aGUgYXJjaFxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgY29uc3QgdCA9ICgodGhpcy5lbGFwc2VkVGltZSAqIDAuNjUgKyBpIC8gNikgJSAxKTtcbiAgICAgICAgY29uc3QgcHggPSBjb3JyWCAtIDg1ICsgdCAqIDE3MDtcbiAgICAgICAgY29uc3QgcHkgPSBjb3JyWSArIDggLSBNYXRoLnNpbih0ICogTWF0aC5QSSkgKiAzNDtcbiAgICAgICAgdGhpcy5jb3JyaWRvclNsb3RHZnguZmlsbFN0eWxlKDB4N2VmOWZmLCAwLjc1ICogTWF0aC5zaW4odCAqIE1hdGguUEkpKTtcbiAgICAgICAgdGhpcy5jb3JyaWRvclNsb3RHZnguZmlsbENpcmNsZShweCwgcHksIDQpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGNhbkJ1aWxkID0gdGhpcy5jb3JyaWRvci5jaGFyZ2VzID4gMCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuY29ycmlkb3JTbG90TGFiZWwuc2V0VmlzaWJsZShjYW5CdWlsZCk7XG4gICAgaWYgKCFjYW5CdWlsZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogKHRoaXMub3V0YnJlYWsuYWN0aXZlID8gOSA6IDQpKTtcbiAgICBjb25zdCBzbG90VyA9IE1hdGgubWluKDE4MCwgdyAqIDAuMTYpO1xuICAgIGNvbnN0IHNsb3RIID0gTWF0aC5taW4oNzIsIGggKiAwLjEzKTtcbiAgICBjb25zdCBjb2wgPSB0aGlzLm91dGJyZWFrLmFjdGl2ZSA/IDB4ZmZlMTY5IDogMHg0ZWUyZWM7XG5cbiAgICB0aGlzLmNvcnJpZG9yU2xvdEdmeC5maWxsU3R5bGUoMHgwNjJjNDQsIDAuNDUgKyBwdWxzZSAqIDAuMik7XG4gICAgdGhpcy5jb3JyaWRvclNsb3RHZnguZmlsbFJvdW5kZWRSZWN0KGNvcnJYIC0gc2xvdFcgKiAwLjUsIGNvcnJZIC0gc2xvdEggKiAwLjUsIHNsb3RXLCBzbG90SCwgMTYpO1xuICAgIHRoaXMuY29ycmlkb3JTbG90R2Z4LmxpbmVTdHlsZSgzLCBjb2wsIDAuNTUgKyBwdWxzZSAqIDAuNDUpO1xuICAgIHRoaXMuY29ycmlkb3JTbG90R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGNvcnJYIC0gc2xvdFcgKiAwLjUsIGNvcnJZIC0gc2xvdEggKiAwLjUsIHNsb3RXLCBzbG90SCwgMTYpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJNYXJibGVKYXJzKGxhZ006IEhhYml0YXRNZXRyaWNzLCBpc2xNOiBIYWJpdGF0TWV0cmljcyk6IHZvaWQge1xuICAgIGNvbnN0IGggPSB0aGlzLnZpZXdIO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHRoaXMudmlld1cgPCA4NjA7XG4gICAgdGhpcy5qYXJNYXJibGVHZnguY2xlYXIoKTtcblxuICAgIGNvbnN0IGRyYXdKYXJNYXJibGVzID0gKGphckltZzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlLCBtZXRyaWNzOiBIYWJpdGF0TWV0cmljcykgPT4ge1xuICAgICAgaWYgKG1ldHJpY3MuY291bnQgPD0gMCkgcmV0dXJuO1xuICAgICAgLy8gQnVpbGQgdXAgdG8gMjAgcmVwcmVzZW50YXRpdmUgbWFyYmxlcyBzY2FsZWQgcHJvcG9ydGlvbmFsbHkgdG8gYWxsZWxlIGZyZXF1ZW5jaWVzXG4gICAgICBjb25zdCB0b3RhbE1hcmJsZXMgPSBNYXRoLm1pbigyMCwgTWF0aC5tYXgobWV0cmljcy5jb3VudCwgTWF0aC5taW4oMjAsIG1ldHJpY3MuY291bnQpKSk7XG4gICAgICBjb25zdCBtYXJibGVzOiBudW1iZXJbXSA9IFtdO1xuICAgICAgZm9yIChjb25zdCBzcGVjIG9mIEFMTEVMRVMpIHtcbiAgICAgICAgY29uc3QgY250ID0gbWV0cmljcy5jb3VudHNCeUFsbGVsZVtzcGVjLmlkXTtcbiAgICAgICAgaWYgKGNudCA8PSAwKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgbiA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoKGNudCAvIG1ldHJpY3MuY291bnQpICogdG90YWxNYXJibGVzKSk7XG4gICAgICAgIGNvbnN0IGNvbCA9IG1ldHJpY3MuZGl2ZXJzaXR5IDwgMC41NSA/IHNwZWMucGFzdGVsQ29sb3IgOiBzcGVjLmNvbG9yO1xuICAgICAgICBmb3IgKGxldCBrID0gMDsgayA8IG4gJiYgbWFyYmxlcy5sZW5ndGggPCAyMDsgaysrKSB7XG4gICAgICAgICAgbWFyYmxlcy5wdXNoKGNvbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3QgciA9IGNvbXBhY3QgPyA0LjggOiA2Ljg7XG4gICAgICBjb25zdCBjb2xzID0gNDtcbiAgICAgIGNvbnN0IGJhc2VYID0gamFySW1nLng7XG4gICAgICBjb25zdCBiYXNlWSA9IGphckltZy55ICsgKGNvbXBhY3QgPyAzNiA6IDUyKTtcblxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBtYXJibGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoaSAvIGNvbHMpO1xuICAgICAgICBjb25zdCBjb2xJZHggPSBpICUgY29scztcbiAgICAgICAgY29uc3Qgb2Zmc2V0Um93ID0gKHJvdyAlIDIpICogKHIgKiAwLjUpO1xuICAgICAgICBjb25zdCBteCA9IGJhc2VYICsgKGNvbElkeCAtIDEuNSkgKiAociAqIDIuMDUpICsgb2Zmc2V0Um93ICogMC40O1xuICAgICAgICBjb25zdCBteSA9IGJhc2VZIC0gcm93ICogKHIgKiAxLjkpO1xuICAgICAgICB0aGlzLmphck1hcmJsZUdmeC5maWxsU3R5bGUobWFyYmxlc1tpXSwgMC45Nik7XG4gICAgICAgIHRoaXMuamFyTWFyYmxlR2Z4LmZpbGxDaXJjbGUobXgsIG15LCByKTtcbiAgICAgICAgdGhpcy5qYXJNYXJibGVHZngubGluZVN0eWxlKDEsIDB4MDUxZTMwLCAwLjU1KTtcbiAgICAgICAgdGhpcy5qYXJNYXJibGVHZnguc3Ryb2tlQ2lyY2xlKG14LCBteSwgcik7XG4gICAgICAgIC8vIEdsb3NzeSBzcGVjdWxhciBoaWdobGlnaHQgb24gZWFjaCBtYXJibGVcbiAgICAgICAgdGhpcy5qYXJNYXJibGVHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjcyKTtcbiAgICAgICAgdGhpcy5qYXJNYXJibGVHZnguZmlsbENpcmNsZShteCAtIHIgKiAwLjMyLCBteSAtIHIgKiAwLjMyLCByICogMC4zKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgZHJhd0phck1hcmJsZXModGhpcy5sYWdvb25KYXJJbWcsIGxhZ00pO1xuICAgIGRyYXdKYXJNYXJibGVzKHRoaXMuaXNsYW5kSmFySW1nLCBpc2xNKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd1N0YXRlKGxhZ00/OiBIYWJpdGF0TWV0cmljcywgaXNsTT86IEhhYml0YXRNZXRyaWNzKTogdm9pZCB7XG4gICAgY29uc3QgbG0gPSBsYWdNID8/IGNvbXB1dGVIYWJpdGF0TWV0cmljcyh0aGlzLmZpc2hMaXN0LCAnbGFnb29uJyk7XG4gICAgY29uc3QgaW0gPSBpc2xNID8/IGNvbXB1dGVIYWJpdGF0TWV0cmljcyh0aGlzLmZpc2hMaXN0LCAnaXNsYW5kJyk7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIGxpdmVzOiAobG0uY291bnQgPiAwID8gMSA6IDApICsgKGltLmNvdW50ID4gMCA/IDEgOiAwKSxcbiAgICAgICAgc2Vhc29uOiB0aGlzLnNlYXNvbixcbiAgICAgICAgbWF4U2Vhc29uczogdGhpcy5tYXhTZWFzb25zLFxuICAgICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgICAgY29ycmlkb3JBY3RpdmU6IHRoaXMuY29ycmlkb3IuYWN0aXZlLFxuICAgICAgICBjb3JyaWRvckNoYXJnZXM6IHRoaXMuY29ycmlkb3IuY2hhcmdlcyxcbiAgICAgICAgbGFnb29uQ291bnQ6IGxtLmNvdW50LFxuICAgICAgICBpc2xhbmRDb3VudDogaW0uY291bnQsXG4gICAgICAgIGxhZ29vbkRpdmVyc2l0eTogTWF0aC5yb3VuZChsbS5kaXZlcnNpdHkgKiAxMDApLFxuICAgICAgICBpc2xhbmREaXZlcnNpdHk6IE1hdGgucm91bmQoaW0uZGl2ZXJzaXR5ICogMTAwKSxcbiAgICAgICAgb3V0YnJlYWtBY3RpdmU6IHRoaXMub3V0YnJlYWsuYWN0aXZlLFxuICAgICAgICBwbGF5ZXI6IHsgeDogTWF0aC5yb3VuZCh0aGlzLnZpZXdXICogMC41MjUpLCB5OiBNYXRoLnJvdW5kKHRoaXMudmlld0ggKiAwLjYyKSB9LFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHBhdXNlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaXNQYXVzZWQgPSBwYXVzZWQ7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzUGF1c2VkKSByZXR1cm47XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkZWx0YSAvIDEwMDApO1xuICB9XG59XG4iLCAiZXhwb3J0IHR5cGUgQWxsZWxlSWQgPSAncnVieScgfCAnc2FwcGhpcmUnIHwgJ2VtZXJhbGQnIHwgJ2FtYmVyJyB8ICd2aW9sZXQnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEFsbGVsZVNwZWMge1xuICBpZDogQWxsZWxlSWQ7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHBhc3RlbENvbG9yOiBudW1iZXI7XG4gIGhleDogc3RyaW5nO1xuICBwYXN0ZWxIZXg6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IEFMTEVMRVM6IEFsbGVsZVNwZWNbXSA9IFtcbiAgeyBpZDogJ3J1YnknLCBsYWJlbDogJ1J1YnknLCBjb2xvcjogMHhmZjNkNWEsIHBhc3RlbENvbG9yOiAweGY0YjZjMCwgaGV4OiAnI2ZmM2Q1YScsIHBhc3RlbEhleDogJyNmNGI2YzAnIH0sXG4gIHsgaWQ6ICdzYXBwaGlyZScsIGxhYmVsOiAnU2FwcGhpcmUnLCBjb2xvcjogMHgyZTkwZmYsIHBhc3RlbENvbG9yOiAweGI0ZDZmYywgaGV4OiAnIzJlOTBmZicsIHBhc3RlbEhleDogJyNiNGQ2ZmMnIH0sXG4gIHsgaWQ6ICdlbWVyYWxkJywgbGFiZWw6ICdFbWVyYWxkJywgY29sb3I6IDB4MWZkNjg1LCBwYXN0ZWxDb2xvcjogMHhiMWVmZDMsIGhleDogJyMxZmQ2ODUnLCBwYXN0ZWxIZXg6ICcjYjFlZmQzJyB9LFxuICB7IGlkOiAnYW1iZXInLCBsYWJlbDogJ0FtYmVyJywgY29sb3I6IDB4ZmZiODFjLCBwYXN0ZWxDb2xvcjogMHhmOGUyYWMsIGhleDogJyNmZmI4MWMnLCBwYXN0ZWxIZXg6ICcjZjhlMmFjJyB9LFxuICB7IGlkOiAndmlvbGV0JywgbGFiZWw6ICdWaW9sZXQnLCBjb2xvcjogMHhiNDVjZmYsIHBhc3RlbENvbG9yOiAweGRjYzBmNywgaGV4OiAnI2I0NWNmZicsIHBhc3RlbEhleDogJyNkY2MwZjcnIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQUxMRUxFX01BUDogUmVjb3JkPEFsbGVsZUlkLCBBbGxlbGVTcGVjPiA9IHtcbiAgcnVieTogQUxMRUxFU1swXSxcbiAgc2FwcGhpcmU6IEFMTEVMRVNbMV0sXG4gIGVtZXJhbGQ6IEFMTEVMRVNbMl0sXG4gIGFtYmVyOiBBTExFTEVTWzNdLFxuICB2aW9sZXQ6IEFMTEVMRVNbNF0sXG59O1xuXG5leHBvcnQgdHlwZSBIYWJpdGF0SWQgPSAnbGFnb29uJyB8ICdpc2xhbmQnO1xuXG5leHBvcnQgdHlwZSBHYW1lU2NyZWVuID0gJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3Zlcic7XG5cbmV4cG9ydCB0eXBlIFNlYXNvblBoYXNlID1cbiAgfCAnY2FsbSdcbiAgfCAnaHVycmljYW5lJ1xuICB8ICdvdXRicmVhaydcbiAgfCAnc3VtbWFyeSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgRmlzaERhdGEge1xuICBpZDogbnVtYmVyO1xuICBhbGxlbGU6IEFsbGVsZUlkO1xuICBoYWJpdGF0OiBIYWJpdGF0SWQ7XG4gIGltbXVuZTogYm9vbGVhbjtcbiAgLyoqIE5vcm1hbGl6ZWQgY29vcmRpbmF0ZXMgaW5zaWRlIGRpb3JhbWEgWzAuLjFdICovXG4gIG54OiBudW1iZXI7XG4gIG55OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGZhY2luZ1JpZ2h0OiBib29sZWFuO1xuICBtaWdyYXRpbmc6IGJvb2xlYW47XG4gIG1pZ3JhdGVUYXJnZXRYOiBudW1iZXI7XG4gIG1pZ3JhdGVUYXJnZXRZOiBudW1iZXI7XG4gIG1pZ3JhdGVEZXN0OiBIYWJpdGF0SWQ7XG4gIGJvYlBoYXNlOiBudW1iZXI7XG4gIHNpemVTY2FsZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIE91dGJyZWFrU3RhdGUge1xuICBhY3RpdmU6IGJvb2xlYW47XG4gIHRhcmdldEhhYml0YXQ6IEhhYml0YXRJZDtcbiAgcGF0aG9nZW5OYW1lOiBzdHJpbmc7XG4gIHJlc2lzdGFudEFsbGVsZTogQWxsZWxlSWQ7XG4gIHRpbWVSZW1haW5pbmc6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbiAgcmVzY3VlZDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBDb3JyaWRvclN0YXRlIHtcbiAgYWN0aXZlOiBib29sZWFuO1xuICBzZWFzb25zUmVtYWluaW5nOiBudW1iZXI7XG4gIGNoYXJnZXM6IG51bWJlcjtcbiAgbWF4Q2hhcmdlczogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEhhYml0YXRNZXRyaWNzIHtcbiAgY291bnQ6IG51bWJlcjtcbiAgY291bnRzQnlBbGxlbGU6IFJlY29yZDxBbGxlbGVJZCwgbnVtYmVyPjtcbiAgZGl2ZXJzaXR5OiBudW1iZXI7IC8vIDAuLjEgbm9ybWFsaXplZCBTaW1wc29uIGRpdmVyc2l0eVxuICBhbGxlbGVSaWNobmVzczogbnVtYmVyOyAvLyAwLi41IGRpc3RpbmN0IGFsbGVsZXNcbiAgdnVsbmVyYWJsZTogYm9vbGVhbjtcbiAgd2lwZWRPdXQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltdWxhdGlvblN1bW1hcnkge1xuICB3b246IGJvb2xlYW47XG4gIHJlYXNvbjogc3RyaW5nO1xuICBzZWFzb25zU3Vydml2ZWQ6IG51bWJlcjtcbiAgc2NvcmU6IG51bWJlcjtcbiAgdG90YWxSZXNjdWVzOiBudW1iZXI7XG4gIHRvdGFsSW1tdW5lRW1lcmdlbmNlczogbnVtYmVyO1xuICB0b3RhbFdpcGVvdXRzOiBudW1iZXI7XG4gIGZpbmFsTGFnb29uRGl2ZXJzaXR5OiBudW1iZXI7XG4gIGZpbmFsSXNsYW5kRGl2ZXJzaXR5OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUhhbmRsZSB7XG4gIHN0YXRlOiB7XG4gICAgc2NyZWVuOiBHYW1lU2NyZWVuO1xuICAgIHNjb3JlOiBudW1iZXI7XG4gICAgbGl2ZXM6IG51bWJlcjtcbiAgICBzZWFzb246IG51bWJlcjtcbiAgICBtYXhTZWFzb25zOiBudW1iZXI7XG4gICAgcGhhc2U6IFNlYXNvblBoYXNlO1xuICAgIGNvcnJpZG9yQWN0aXZlOiBib29sZWFuO1xuICAgIGNvcnJpZG9yQ2hhcmdlczogbnVtYmVyO1xuICAgIGxhZ29vbkNvdW50OiBudW1iZXI7XG4gICAgaXNsYW5kQ291bnQ6IG51bWJlcjtcbiAgICBsYWdvb25EaXZlcnNpdHk6IG51bWJlcjtcbiAgICBpc2xhbmREaXZlcnNpdHk6IG51bWJlcjtcbiAgICBvdXRicmVha0FjdGl2ZTogYm9vbGVhbjtcbiAgICBwbGF5ZXI6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfTtcbiAgICBba2V5OiBzdHJpbmddOiB1bmtub3duO1xuICB9O1xuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZDtcbiAgcGF1c2UoKTogdm9pZDtcbiAgcmVzdW1lKCk6IHZvaWQ7XG4gIHN0YXJ0R2FtZT8oKTogdm9pZDtcbiAgdHJpZ2dlckFjdGlvbj8oKTogdm9pZDtcbiAgcGxhY2VDb3JyaWRvcj8oKTogdm9pZDtcbn1cblxuZGVjbGFyZSBnbG9iYWwge1xuICBpbnRlcmZhY2UgV2luZG93IHtcbiAgICBnYW1lPzogR2FtZUhhbmRsZTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEFMTEVMRVMsIEFsbGVsZUlkLCBGaXNoRGF0YSwgSGFiaXRhdElkLCBIYWJpdGF0TWV0cmljcyB9IGZyb20gJy4vdHlwZXMnO1xuXG5sZXQgbmV4dEZpc2hJZCA9IDE7XG5cbmV4cG9ydCBmdW5jdGlvbiByZXNldEZpc2hJZHMoKTogdm9pZCB7XG4gIG5leHRGaXNoSWQgPSAxO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSGFiaXRhdEZpc2goXG4gIGFsbGVsZTogQWxsZWxlSWQsXG4gIGhhYml0YXQ6IEhhYml0YXRJZCxcbiAgaW1tdW5lID0gZmFsc2Vcbik6IEZpc2hEYXRhIHtcbiAgY29uc3QgaXNMYWdvb24gPSBoYWJpdGF0ID09PSAnbGFnb29uJztcbiAgY29uc3QgbnggPSBpc0xhZ29vblxuICAgID8gMC4wOCArIE1hdGgucmFuZG9tKCkgKiAwLjM0XG4gICAgOiAwLjY0ICsgTWF0aC5yYW5kb20oKSAqIDAuMjg7XG4gIGNvbnN0IG55ID0gMC40MyArIE1hdGgucmFuZG9tKCkgKiAwLjMxO1xuICBjb25zdCBkaXIgPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gMSA6IC0xO1xuICByZXR1cm4ge1xuICAgIGlkOiBuZXh0RmlzaElkKyssXG4gICAgYWxsZWxlLFxuICAgIGhhYml0YXQsXG4gICAgaW1tdW5lLFxuICAgIG54LFxuICAgIG55LFxuICAgIHZ4OiBkaXIgKiAoMC4wMTggKyBNYXRoLnJhbmRvbSgpICogMC4wMjIpLFxuICAgIHZ5OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjAwOCxcbiAgICBmYWNpbmdSaWdodDogZGlyID4gMCxcbiAgICBtaWdyYXRpbmc6IGZhbHNlLFxuICAgIG1pZ3JhdGVUYXJnZXRYOiBueCxcbiAgICBtaWdyYXRlVGFyZ2V0WTogbnksXG4gICAgbWlncmF0ZURlc3Q6IGhhYml0YXQsXG4gICAgYm9iUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICBzaXplU2NhbGU6IDAuODggKyBNYXRoLnJhbmRvbSgpICogMC4yNCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxQb3B1bGF0aW9uKCk6IEZpc2hEYXRhW10ge1xuICByZXNldEZpc2hJZHMoKTtcbiAgY29uc3QgZmlzaDogRmlzaERhdGFbXSA9IFtdO1xuICAvLyBNYWluIExhZ29vbiBzdGFydHMgdGhyaXZpbmc6IDQwIGZpc2ggKDggcGVyIGFsbGVsZSA9IDEwMCUgZGl2ZXJzaXR5KVxuICBmb3IgKGNvbnN0IHNwZWMgb2YgQUxMRUxFUykge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODsgaSsrKSB7XG4gICAgICBmaXNoLnB1c2goY3JlYXRlSGFiaXRhdEZpc2goc3BlYy5pZCwgJ2xhZ29vbicsIGZhbHNlKSk7XG4gICAgfVxuICB9XG4gIHJldHVybiBmaXNoO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUhhYml0YXRNZXRyaWNzKFxuICBhbGxGaXNoOiBGaXNoRGF0YVtdLFxuICBoYWJpdGF0OiBIYWJpdGF0SWRcbik6IEhhYml0YXRNZXRyaWNzIHtcbiAgY29uc3QgY291bnRzQnlBbGxlbGU6IFJlY29yZDxBbGxlbGVJZCwgbnVtYmVyPiA9IHtcbiAgICBydWJ5OiAwLFxuICAgIHNhcHBoaXJlOiAwLFxuICAgIGVtZXJhbGQ6IDAsXG4gICAgYW1iZXI6IDAsXG4gICAgdmlvbGV0OiAwLFxuICB9O1xuICBsZXQgY291bnQgPSAwO1xuICBmb3IgKGNvbnN0IGYgb2YgYWxsRmlzaCkge1xuICAgIGNvbnN0IGVmZmVjdGl2ZUhhYiA9IGYubWlncmF0aW5nID8gZi5taWdyYXRlRGVzdCA6IGYuaGFiaXRhdDtcbiAgICBpZiAoZWZmZWN0aXZlSGFiID09PSBoYWJpdGF0KSB7XG4gICAgICBjb3VudHNCeUFsbGVsZVtmLmFsbGVsZV0rKztcbiAgICAgIGNvdW50Kys7XG4gICAgfVxuICB9XG4gIGlmIChjb3VudCA9PT0gMCkge1xuICAgIHJldHVybiB7XG4gICAgICBjb3VudDogMCxcbiAgICAgIGNvdW50c0J5QWxsZWxlLFxuICAgICAgZGl2ZXJzaXR5OiAwLFxuICAgICAgYWxsZWxlUmljaG5lc3M6IDAsXG4gICAgICB2dWxuZXJhYmxlOiB0cnVlLFxuICAgICAgd2lwZWRPdXQ6IHRydWUsXG4gICAgfTtcbiAgfVxuICBsZXQgc3VtU3EgPSAwO1xuICBsZXQgcmljaG5lc3MgPSAwO1xuICBmb3IgKGNvbnN0IHNwZWMgb2YgQUxMRUxFUykge1xuICAgIGNvbnN0IGMgPSBjb3VudHNCeUFsbGVsZVtzcGVjLmlkXTtcbiAgICBpZiAoYyA+IDApIHtcbiAgICAgIHJpY2huZXNzKys7XG4gICAgICBjb25zdCBwID0gYyAvIGNvdW50O1xuICAgICAgc3VtU3EgKz0gcCAqIHA7XG4gICAgfVxuICB9XG4gIC8vIE1heCBTaW1wc29uIGhldGVyb3p5Z29zaXR5IGZvciA1IGVxdWFsbHkgZnJlcXVlbnQgYWxsZWxlcyBpcyAxIC0gNSooMC4yXjIpID0gMC44XG4gIGNvbnN0IGhlID0gMSAtIHN1bVNxO1xuICBjb25zdCBkaXZlcnNpdHkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBoZSAvIDAuOCkpO1xuICByZXR1cm4ge1xuICAgIGNvdW50LFxuICAgIGNvdW50c0J5QWxsZWxlLFxuICAgIGRpdmVyc2l0eSxcbiAgICBhbGxlbGVSaWNobmVzczogcmljaG5lc3MsXG4gICAgdnVsbmVyYWJsZTogZGl2ZXJzaXR5IDwgMC41NSB8fCBjb3VudCA8PSA1LFxuICAgIHdpcGVkT3V0OiBmYWxzZSxcbiAgfTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBCb3R0bGVuZWNrUmVzdWx0IHtcbiAgc3Vydml2b3JzOiBGaXNoRGF0YVtdO1xuICBjYXN1YWx0aWVzOiBGaXNoRGF0YVtdO1xuICBmb3VuZGVyczogRmlzaERhdGFbXTtcbiAgZXJhc2VkQWxsZWxlczogQWxsZWxlSWRbXTtcbn1cblxuLyoqXG4gKiBTaW11bGF0ZXMgYSBwdXJlbHkgcmFuZG9tIEh1cnJpY2FuZSBCb3R0bGVuZWNrICh+ODUlIG1vcnRhbGl0eSBpbiB0aGUgbGFnb29uLFxuICogZGVtb25zdHJhdGluZyBHZW5ldGljIERyaWZ0IHJhdGhlciB0aGFuIG5hdHVyYWwgc2VsZWN0aW9uKSBhbmQgdG9zc2VzIDQtNVxuICogc3Vydml2b3JzIGFjcm9zcyB0aGUgZGVlcC13YXRlciBjaGFubmVsIHRvIGZvdW5kIHRoZSBOZXcgSXNsYW5kIENvbG9ueS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGFwcGx5SHVycmljYW5lQm90dGxlbmVjayhcbiAgYWxsRmlzaDogRmlzaERhdGFbXSxcbiAgaXNGaXJzdEh1cnJpY2FuZTogYm9vbGVhblxuKTogQm90dGxlbmVja1Jlc3VsdCB7XG4gIGNvbnN0IGxhZ29vbkZpc2ggPSBhbGxGaXNoLmZpbHRlcigoZikgPT4gZi5oYWJpdGF0ID09PSAnbGFnb29uJyk7XG4gIGNvbnN0IGlzbGFuZEZpc2ggPSBhbGxGaXNoLmZpbHRlcigoZikgPT4gZi5oYWJpdGF0ID09PSAnaXNsYW5kJyk7XG5cbiAgLy8gU2h1ZmZsZSBsYWdvb24gZmlzaCB1bmlmb3JtbHkgYXQgcmFuZG9tIChwdXJlIGdlbmV0aWMgZHJpZnQhKVxuICBjb25zdCBzaHVmZmxlZCA9IFsuLi5sYWdvb25GaXNoXTtcbiAgZm9yIChsZXQgaSA9IHNodWZmbGVkLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgW3NodWZmbGVkW2ldLCBzaHVmZmxlZFtqXV0gPSBbc2h1ZmZsZWRbal0sIHNodWZmbGVkW2ldXTtcbiAgfVxuXG4gIC8vIEtlZXAgfjE1JSBvZiBsYWdvb24gZmlzaCAoNiBmaXNoIG9uIFMxIHNvIH44NSUgbW9ydGFsaXR5IHZpc2libHkgZHJvcHMgcmFyZSBhbGxlbGVzKVxuICBjb25zdCBrZWVwUmF0aW8gPSBpc0ZpcnN0SHVycmljYW5lID8gMC4xNSA6IDAuMzU7XG4gIGNvbnN0IGtlZXBDb3VudCA9IE1hdGgubWF4KFxuICAgIGlzRmlyc3RIdXJyaWNhbmUgPyA2IDogNCxcbiAgICBNYXRoLm1pbihzaHVmZmxlZC5sZW5ndGgsIE1hdGgucm91bmQoc2h1ZmZsZWQubGVuZ3RoICoga2VlcFJhdGlvKSlcbiAgKTtcblxuICBjb25zdCBsYWdvb25CZWZvcmVBbGxlbGVzID0gbmV3IFNldChsYWdvb25GaXNoLm1hcCgoZikgPT4gZi5hbGxlbGUpKTtcbiAgY29uc3Qga2VwdExhZ29vbiA9IHNodWZmbGVkLnNsaWNlKDAsIGtlZXBDb3VudCk7XG4gIGNvbnN0IGNhc3VhbHRpZXMgPSBzaHVmZmxlZC5zbGljZShrZWVwQ291bnQpO1xuXG4gIC8vIEFsc28gd2lwZSB+NDAlIG9mIGV4aXN0aW5nIGlzbGFuZCBmaXNoIG9uIGxhdGVyIHN0b3JtcyBpZiBpc2xhbmQgYWxyZWFkeSBleGlzdHNcbiAgY29uc3Qga2VwdElzbGFuZDogRmlzaERhdGFbXSA9IFtdO1xuICBpZiAoaXNsYW5kRmlzaC5sZW5ndGggPiAwKSB7XG4gICAgY29uc3QgaXNsU2h1ZmZsZWQgPSBbLi4uaXNsYW5kRmlzaF07XG4gICAgZm9yIChsZXQgaSA9IGlzbFNodWZmbGVkLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICAgIFtpc2xTaHVmZmxlZFtpXSwgaXNsU2h1ZmZsZWRbal1dID0gW2lzbFNodWZmbGVkW2pdLCBpc2xTaHVmZmxlZFtpXV07XG4gICAgfVxuICAgIGNvbnN0IGlzbEtlZXAgPSBNYXRoLm1heCgyLCBNYXRoLnJvdW5kKGlzbFNodWZmbGVkLmxlbmd0aCAqIDAuNTUpKTtcbiAgICBrZXB0SXNsYW5kLnB1c2goLi4uaXNsU2h1ZmZsZWQuc2xpY2UoMCwgaXNsS2VlcCkpO1xuICAgIGNhc3VhbHRpZXMucHVzaCguLi5pc2xTaHVmZmxlZC5zbGljZShpc2xLZWVwKSk7XG4gIH1cblxuICAvLyBGb3VuZGVyIEVmZmVjdDogdG9zcyA0LTUgc3Rvcm0gc3Vydml2b3JzIG9udG8gdGhlIE5ldyBJc2xhbmQgQ29sb255IG9uIFMxIChvciBpZiBpc2xhbmQgaXMgZW1wdHkpXG4gIGNvbnN0IGZvdW5kZXJzOiBGaXNoRGF0YVtdID0gW107XG4gIGlmIChpc0ZpcnN0SHVycmljYW5lIHx8IGtlcHRJc2xhbmQubGVuZ3RoID09PSAwKSB7XG4gICAgY29uc3QgZm91bmRlckNvdW50ID0gNCArIChNYXRoLnJhbmRvbSgpIDwgMC41ID8gMSA6IDApO1xuICAgIC8vIFNrZXcgZm91bmRlciBhbGxlbGVzIHN0cm9uZ2x5IChlLmcuLCAzLTQgb2Ygb25lIGFsbGVsZSArIDEgb2YgYSBzZWNvbmQpIGZvciB2aXZpZCBGb3VuZGVyIEVmZmVjdFxuICAgIGNvbnN0IHBvb2xBbGxlbGVzID0gQXJyYXkuZnJvbShuZXcgU2V0KGtlcHRMYWdvb24ubWFwKChmKSA9PiBmLmFsbGVsZSkpKTtcbiAgICBjb25zdCBwcmltYXJ5QWxsZWxlID0gcG9vbEFsbGVsZXMubGVuZ3RoID4gMFxuICAgICAgPyBwb29sQWxsZWxlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwb29sQWxsZWxlcy5sZW5ndGgpXVxuICAgICAgOiAncnVieSc7XG4gICAgY29uc3Qgc2Vjb25kYXJ5QWxsZWxlID0gcG9vbEFsbGVsZXMuZmluZCgoYSkgPT4gYSAhPT0gcHJpbWFyeUFsbGVsZSkgPz8gcHJpbWFyeUFsbGVsZTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZm91bmRlckNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFsbGVsZSA9IGkgPT09IGZvdW5kZXJDb3VudCAtIDEgJiYgTWF0aC5yYW5kb20oKSA8IDAuNjUgPyBzZWNvbmRhcnlBbGxlbGUgOiBwcmltYXJ5QWxsZWxlO1xuICAgICAgY29uc3QgZm91bmRlciA9IGNyZWF0ZUhhYml0YXRGaXNoKGFsbGVsZSwgJ2lzbGFuZCcsIGZhbHNlKTtcbiAgICAgIGZvdW5kZXIubnggPSAwLjM2ICsgTWF0aC5yYW5kb20oKSAqIDAuMTI7XG4gICAgICBmb3VuZGVyLm55ID0gMC4zOCArIE1hdGgucmFuZG9tKCkgKiAwLjE0O1xuICAgICAgZm91bmRlci5taWdyYXRpbmcgPSB0cnVlO1xuICAgICAgZm91bmRlci5taWdyYXRlRGVzdCA9ICdpc2xhbmQnO1xuICAgICAgZm91bmRlci5taWdyYXRlVGFyZ2V0WCA9IDAuNjYgKyBNYXRoLnJhbmRvbSgpICogMC4yNDtcbiAgICAgIGZvdW5kZXIubWlncmF0ZVRhcmdldFkgPSAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjY7XG4gICAgICBmb3VuZGVycy5wdXNoKGZvdW5kZXIpO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHN1cnZpdm9ycyA9IFsuLi5rZXB0TGFnb29uLCAuLi5rZXB0SXNsYW5kLCAuLi5mb3VuZGVyc107XG4gIGNvbnN0IGxhZ29vbkFmdGVyQWxsZWxlcyA9IG5ldyBTZXQoa2VwdExhZ29vbi5tYXAoKGYpID0+IGYuYWxsZWxlKSk7XG4gIGNvbnN0IGVyYXNlZEFsbGVsZXM6IEFsbGVsZUlkW10gPSBbXTtcbiAgZm9yIChjb25zdCBhIG9mIGxhZ29vbkJlZm9yZUFsbGVsZXMpIHtcbiAgICBpZiAoIWxhZ29vbkFmdGVyQWxsZWxlcy5oYXMoYSkpIHtcbiAgICAgIGVyYXNlZEFsbGVsZXMucHVzaChhKTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4geyBzdXJ2aXZvcnMsIGNhc3VhbHRpZXMsIGZvdW5kZXJzLCBlcmFzZWRBbGxlbGVzIH07XG59XG5cbmV4cG9ydCBjb25zdCBQQVRIT0dFTl9OQU1FUyA9IFtcbiAgJ0NvcmFsIEJsaWdodCcsXG4gICdSZWVmIFZpcnVzJyxcbiAgJ1BhbGUtU2NhbGUgUGxhZ3VlJyxcbiAgJ0dpbGwtUm90IE91dGJyZWFrJyxcbiAgJ1doaXRlLUJhbmQgUGF0aG9nZW4nLFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHBpY2tPdXRicmVha1RhcmdldChcbiAgYWxsRmlzaDogRmlzaERhdGFbXSxcbiAgc2Vhc29uOiBudW1iZXJcbik6IHsgdGFyZ2V0OiBIYWJpdGF0SWQ7IHJlc2lzdGFudEFsbGVsZTogQWxsZWxlSWQ7IHBhdGhvZ2VuTmFtZTogc3RyaW5nIH0gfCBudWxsIHtcbiAgY29uc3QgbGFnb29uID0gY29tcHV0ZUhhYml0YXRNZXRyaWNzKGFsbEZpc2gsICdsYWdvb24nKTtcbiAgY29uc3QgaXNsYW5kID0gY29tcHV0ZUhhYml0YXRNZXRyaWNzKGFsbEZpc2gsICdpc2xhbmQnKTtcblxuICBsZXQgdGFyZ2V0OiBIYWJpdGF0SWQ7XG4gIGlmIChpc2xhbmQuY291bnQgPiAwICYmIGxhZ29vbi5jb3VudCA+IDApIHtcbiAgICAvLyBQcmVmZXIgaGl0dGluZyB0aGUgbW9yZSB2dWxuZXJhYmxlIGhhYml0YXQgKHVzdWFsbHkgdGhlIGZvdW5kZXIgaXNsYW5kISlcbiAgICBpZiAoaXNsYW5kLmRpdmVyc2l0eSA8PSBsYWdvb24uZGl2ZXJzaXR5KSB7XG4gICAgICB0YXJnZXQgPSAnaXNsYW5kJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGFyZ2V0ID0gJ2xhZ29vbic7XG4gICAgfVxuICB9IGVsc2UgaWYgKGlzbGFuZC5jb3VudCA+IDApIHtcbiAgICB0YXJnZXQgPSAnaXNsYW5kJztcbiAgfSBlbHNlIGlmIChsYWdvb24uY291bnQgPiAwKSB7XG4gICAgdGFyZ2V0ID0gJ2xhZ29vbic7XG4gIH0gZWxzZSB7XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBjb25zdCBtZXRyaWNzID0gdGFyZ2V0ID09PSAnbGFnb29uJyA/IGxhZ29vbiA6IGlzbGFuZDtcbiAgLy8gQ2hvb3NlIGEgcmVzaXN0YW50IGFsbGVsZTogd2hlbiBkaXZlcnNpdHkgaXMgbG93LCBwaWNrIGFuIGFsbGVsZSBOT1QgaW4gdGhlIGNvbG9ueVxuICAvLyB+NjUlIG9mIHRoZSB0aW1lIChjcmVhdGluZyByZWFsIHdpcGVvdXQgZGFuZ2VyIHVubGVzcyBjb3JyaWRvciByZXNjdWVzIG9yIG11dGF0aW9uIGVtZXJnZXMhKVxuICBjb25zdCBtaXNzaW5nQWxsZWxlcyA9IEFMTEVMRVMubWFwKChhKSA9PiBhLmlkKS5maWx0ZXIoXG4gICAgKGlkKSA9PiBtZXRyaWNzLmNvdW50c0J5QWxsZWxlW2lkXSA9PT0gMFxuICApO1xuICBjb25zdCBwcmVzZW50QWxsZWxlcyA9IEFMTEVMRVMubWFwKChhKSA9PiBhLmlkKS5maWx0ZXIoXG4gICAgKGlkKSA9PiBtZXRyaWNzLmNvdW50c0J5QWxsZWxlW2lkXSA+IDBcbiAgKTtcblxuICBsZXQgcmVzaXN0YW50QWxsZWxlOiBBbGxlbGVJZDtcbiAgaWYgKG1pc3NpbmdBbGxlbGVzLmxlbmd0aCA+IDAgJiYgKG1ldHJpY3MuZGl2ZXJzaXR5IDwgMC41NSB8fCBNYXRoLnJhbmRvbSgpIDwgMC42KSkge1xuICAgIHJlc2lzdGFudEFsbGVsZSA9IG1pc3NpbmdBbGxlbGVzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIG1pc3NpbmdBbGxlbGVzLmxlbmd0aCldO1xuICB9IGVsc2UgaWYgKHByZXNlbnRBbGxlbGVzLmxlbmd0aCA+IDApIHtcbiAgICByZXNpc3RhbnRBbGxlbGUgPSBwcmVzZW50QWxsZWxlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwcmVzZW50QWxsZWxlcy5sZW5ndGgpXTtcbiAgfSBlbHNlIHtcbiAgICByZXNpc3RhbnRBbGxlbGUgPSAnZW1lcmFsZCc7XG4gIH1cblxuICBjb25zdCBwYXRob2dlbk5hbWUgPSBQQVRIT0dFTl9OQU1FU1soc2Vhc29uIC0gMSkgJSBQQVRIT0dFTl9OQU1FUy5sZW5ndGhdO1xuICByZXR1cm4geyB0YXJnZXQsIHJlc2lzdGFudEFsbGVsZSwgcGF0aG9nZW5OYW1lIH07XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgT3V0YnJlYWtPdXRjb21lIHtcbiAgdHlwZTogJ3Jlc2N1ZWQnIHwgJ2ltbXVuZV9zdXJ2aXZvcnMnIHwgJ3dpcGVvdXQnIHwgJ2J1ZmZlcmVkJztcbiAgc3Vydml2b3JzOiBGaXNoRGF0YVtdO1xuICBjYXN1YWx0aWVzOiBGaXNoRGF0YVtdO1xuICBpbW11bmVFbWVyZ2VuY2VzOiBGaXNoRGF0YVtdO1xuICBzdW1tYXJ5VGV4dDogc3RyaW5nO1xufVxuXG4vKipcbiAqIFJlc29sdmVzIGEgRGlzZWFzZSBPdXRicmVhayB3aGVuIGl0cyBjb3VudGRvd24gZmluaXNoZXMuXG4gKiBCYWxhbmNlcyBhbGwgdGhyZWUgcmVxdWlyZWQgb3V0Y29tZXM6XG4gKiAxKSBCdWZmZXJlZCAvIFJlc2N1ZWQgaWYgZGl2ZXJzaXR5IGlzIGhpZ2ggb3IgY29ycmlkb3IgcmVzdG9yZWQgZ2VuZSBmbG93LlxuICogMikgSW1tdW5lIFN1cnZpdm9yIE1vcnBocyBpZiByZXNpc3RhbnQgYWxsZWxlIGlzIHByZXNlbnQgb3IgcmFyZSBtdXRhdGlvbiBlbWVyZ2VzLlxuICogMykgSW5zdGFudCBDb2xvbnkgV2lwZW91dCBpZiBkaXZlcnNpdHkgaXMgY3JpdGljYWxseSBsb3cgYW5kIG5vIGltbXVuZSBhbGxlbGUgZXhpc3RzLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVzb2x2ZU91dGJyZWFrKFxuICBhbGxGaXNoOiBGaXNoRGF0YVtdLFxuICB0YXJnZXRIYWJpdGF0OiBIYWJpdGF0SWQsXG4gIHJlc2lzdGFudEFsbGVsZTogQWxsZWxlSWQsXG4gIGNvcnJpZG9yQWN0aXZlOiBib29sZWFuXG4pOiBPdXRicmVha091dGNvbWUge1xuICBjb25zdCB0YXJnZXRGaXNoID0gYWxsRmlzaC5maWx0ZXIoKGYpID0+IGYuaGFiaXRhdCA9PT0gdGFyZ2V0SGFiaXRhdCk7XG4gIGNvbnN0IG90aGVyRmlzaCA9IGFsbEZpc2guZmlsdGVyKChmKSA9PiBmLmhhYml0YXQgIT09IHRhcmdldEhhYml0YXQpO1xuICBjb25zdCBtZXRyaWNzID0gY29tcHV0ZUhhYml0YXRNZXRyaWNzKGFsbEZpc2gsIHRhcmdldEhhYml0YXQpO1xuXG4gIC8vIENoZWNrIGlmIHJlc2lzdGFudCBhbGxlbGUgaXMgcHJlc2VudFxuICBjb25zdCByZXNpc3RhbnRGaXNoID0gdGFyZ2V0RmlzaC5maWx0ZXIoXG4gICAgKGYpID0+IGYuYWxsZWxlID09PSByZXNpc3RhbnRBbGxlbGUgfHwgZi5pbW11bmVcbiAgKTtcblxuICAvLyBDYXNlIDE6IEhpZ2ggZGl2ZXJzaXR5IGJ1ZmZlcnMgdGhlIHBvcHVsYXRpb24gbmF0dXJhbGx5XG4gIGlmIChtZXRyaWNzLmRpdmVyc2l0eSA+PSAwLjY1ICYmIHRhcmdldEZpc2gubGVuZ3RoID49IDYpIHtcbiAgICBjb25zdCBjYXN1YWx0aWVzOiBGaXNoRGF0YVtdID0gW107XG4gICAgY29uc3Qgc3Vydml2b3JzOiBGaXNoRGF0YVtdID0gW107XG4gICAgZm9yIChjb25zdCBmIG9mIHRhcmdldEZpc2gpIHtcbiAgICAgIGlmIChmLmFsbGVsZSA9PT0gcmVzaXN0YW50QWxsZWxlIHx8IGYuaW1tdW5lKSB7XG4gICAgICAgIGYuaW1tdW5lID0gdHJ1ZTtcbiAgICAgICAgc3Vydml2b3JzLnB1c2goZik7XG4gICAgICB9IGVsc2UgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjI1KSB7XG4gICAgICAgIGNhc3VhbHRpZXMucHVzaChmKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHN1cnZpdm9ycy5wdXNoKGYpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgdHlwZTogJ2J1ZmZlcmVkJyxcbiAgICAgIHN1cnZpdm9yczogWy4uLm90aGVyRmlzaCwgLi4uc3Vydml2b3JzXSxcbiAgICAgIGNhc3VhbHRpZXMsXG4gICAgICBpbW11bmVFbWVyZ2VuY2VzOiBzdXJ2aXZvcnMuZmlsdGVyKChmKSA9PiBmLmltbXVuZSksXG4gICAgICBzdW1tYXJ5VGV4dDogYEhpZ2ggZ2VuZXRpYyBkaXZlcnNpdHkgYnVmZmVyZWQgJHt0YXJnZXRIYWJpdGF0ID09PSAnbGFnb29uJyA/ICdNYWluIExhZ29vbicgOiAnSXNsYW5kIENvbG9ueSd9IGFnYWluc3QgdGhlIG91dGJyZWFrIWAsXG4gICAgfTtcbiAgfVxuXG4gIC8vIENhc2UgMjogQ29ycmlkb3Igd2FzIHBsYWNlZCBpbiB0aW1lIC0+IHJlc2N1ZWQhXG4gIGlmIChjb3JyaWRvckFjdGl2ZSAmJiB0YXJnZXRGaXNoLmxlbmd0aCA+IDApIHtcbiAgICBjb25zdCBjYXN1YWx0aWVzOiBGaXNoRGF0YVtdID0gW107XG4gICAgY29uc3Qgc3Vydml2b3JzOiBGaXNoRGF0YVtdID0gW107XG4gICAgZm9yIChjb25zdCBmIG9mIHRhcmdldEZpc2gpIHtcbiAgICAgIGlmIChmLmFsbGVsZSA9PT0gcmVzaXN0YW50QWxsZWxlIHx8IGYuaW1tdW5lIHx8IE1hdGgucmFuZG9tKCkgPCAwLjc4KSB7XG4gICAgICAgIGlmIChmLmFsbGVsZSA9PT0gcmVzaXN0YW50QWxsZWxlKSBmLmltbXVuZSA9IHRydWU7XG4gICAgICAgIHN1cnZpdm9ycy5wdXNoKGYpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY2FzdWFsdGllcy5wdXNoKGYpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgdHlwZTogJ3Jlc2N1ZWQnLFxuICAgICAgc3Vydml2b3JzOiBbLi4ub3RoZXJGaXNoLCAuLi5zdXJ2aXZvcnNdLFxuICAgICAgY2FzdWFsdGllcyxcbiAgICAgIGltbXVuZUVtZXJnZW5jZXM6IHN1cnZpdm9ycy5maWx0ZXIoKGYpID0+IGYuaW1tdW5lKSxcbiAgICAgIHN1bW1hcnlUZXh0OiBgV2lsZGxpZmUgQ29ycmlkb3IgZ2VuZSBmbG93IHJlc2N1ZWQgJHt0YXJnZXRIYWJpdGF0ID09PSAnbGFnb29uJyA/ICdNYWluIExhZ29vbicgOiAnSXNsYW5kIENvbG9ueSd9IWAsXG4gICAgfTtcbiAgfVxuXG4gIC8vIENhc2UgMzogSW1tdW5lIFN1cnZpdm9yIE1vcnBocyAoZWl0aGVyIGFscmVhZHkgcHJlc2VudCwgb3IgcmFyZSBhZGFwdGl2ZSBlbWVyZ2VuY2Ugd2hlbiBtb2RlcmF0ZSBkaXZlcnNpdHkpXG4gIGlmIChyZXNpc3RhbnRGaXNoLmxlbmd0aCA+IDApIHtcbiAgICBjb25zdCBjYXN1YWx0aWVzID0gdGFyZ2V0RmlzaC5maWx0ZXIoKGYpID0+ICFyZXNpc3RhbnRGaXNoLmluY2x1ZGVzKGYpKTtcbiAgICBmb3IgKGNvbnN0IGYgb2YgcmVzaXN0YW50RmlzaCkge1xuICAgICAgZi5pbW11bmUgPSB0cnVlO1xuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgdHlwZTogJ2ltbXVuZV9zdXJ2aXZvcnMnLFxuICAgICAgc3Vydml2b3JzOiBbLi4ub3RoZXJGaXNoLCAuLi5yZXNpc3RhbnRGaXNoXSxcbiAgICAgIGNhc3VhbHRpZXMsXG4gICAgICBpbW11bmVFbWVyZ2VuY2VzOiByZXNpc3RhbnRGaXNoLFxuICAgICAgc3VtbWFyeVRleHQ6IGBJbW11bmUgJHtyZXNpc3RhbnRBbGxlbGUudG9VcHBlckNhc2UoKX0gbW9ycGhzIHN1cnZpdmVkIHRoZSBwYXRob2dlbiBhbmQgaGVsZCB0aGUgcmVlZiFgLFxuICAgIH07XG4gIH1cblxuICAvLyBTbWFsbCBjaGFuY2UgKDI4JSkgb2YgYSBzcG9udGFuZW91cyBpbW11bmUgc3Vydml2b3IgbW9ycGggZW1lcmdpbmcgaWYgZGl2ZXJzaXR5ID49IDAuMzVcbiAgaWYgKHRhcmdldEZpc2gubGVuZ3RoID49IDMgJiYgbWV0cmljcy5kaXZlcnNpdHkgPj0gMC4zNSAmJiBNYXRoLnJhbmRvbSgpIDwgMC4yOCkge1xuICAgIGNvbnN0IGx1Y2t5Q291bnQgPSBNYXRoLm1pbigyLCB0YXJnZXRGaXNoLmxlbmd0aCk7XG4gICAgY29uc3QgaW1tdW5lT25lcyA9IHRhcmdldEZpc2guc2xpY2UoMCwgbHVja3lDb3VudCk7XG4gICAgY29uc3QgY2FzdWFsdGllcyA9IHRhcmdldEZpc2guc2xpY2UobHVja3lDb3VudCk7XG4gICAgZm9yIChjb25zdCBmIG9mIGltbXVuZU9uZXMpIHtcbiAgICAgIGYuYWxsZWxlID0gcmVzaXN0YW50QWxsZWxlO1xuICAgICAgZi5pbW11bmUgPSB0cnVlO1xuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgdHlwZTogJ2ltbXVuZV9zdXJ2aXZvcnMnLFxuICAgICAgc3Vydml2b3JzOiBbLi4ub3RoZXJGaXNoLCAuLi5pbW11bmVPbmVzXSxcbiAgICAgIGNhc3VhbHRpZXMsXG4gICAgICBpbW11bmVFbWVyZ2VuY2VzOiBpbW11bmVPbmVzLFxuICAgICAgc3VtbWFyeVRleHQ6IGBSYXJlIEltbXVuZSAke3Jlc2lzdGFudEFsbGVsZS50b1VwcGVyQ2FzZSgpfSBTdXJ2aXZvciBNb3JwaHMgZW1lcmdlZCBqdXN0IGluIHRpbWUhYCxcbiAgICB9O1xuICB9XG5cbiAgLy8gQ2FzZSA0OiBJbnN0YW50IENvbG9ueSBXaXBlb3V0IChsb3cgZGl2ZXJzaXR5ICsgbm8gcmVzaXN0YW50IGFsbGVsZSArIG5vIGNvcnJpZG9yKVxuICByZXR1cm4ge1xuICAgIHR5cGU6ICd3aXBlb3V0JyxcbiAgICBzdXJ2aXZvcnM6IFsuLi5vdGhlckZpc2hdLFxuICAgIGNhc3VhbHRpZXM6IFsuLi50YXJnZXRGaXNoXSxcbiAgICBpbW11bmVFbWVyZ2VuY2VzOiBbXSxcbiAgICBzdW1tYXJ5VGV4dDogYElOU1RBTlQgQ09MT05ZIFdJUEVPVVQhIExvdyBkaXZlcnNpdHkgbGVmdCAke3RhcmdldEhhYml0YXQgPT09ICdsYWdvb24nID8gJ01haW4gTGFnb29uJyA6ICdJc2xhbmQgQ29sb255J30gZGVmZW5zZWxlc3MhYCxcbiAgfTtcbn1cblxuLyoqXG4gKiBUcmlnZ2VycyBiaWRpcmVjdGlvbmFsIGdlbmUgZmxvdyBhY3Jvc3MgYW4gYWN0aXZlIFdpbGRsaWZlIENvcnJpZG9yLFxuICogbWlncmF0aW5nIDQtNiBmaXNoIChwcmlvcml0aXppbmcgYWxsZWxlcyBtaXNzaW5nIGZyb20gdGhlIGRlc3RpbmF0aW9uIHJlZWYpXG4gKiBhbmQgb3B0aW9uYWxseSByZS1zZWVkaW5nIGEgcmFyZSBhbGxlbGUgZnJvbSBkZWVwLXJlZWYgc3RvY2sgaWYgYm90aCByZWVmcyBsb3N0IGl0LlxuICovXG5leHBvcnQgZnVuY3Rpb24gdHJpZ2dlckNvcnJpZG9yR2VuZUZsb3coXG4gIGFsbEZpc2g6IEZpc2hEYXRhW10sXG4gIHByaW9yaXR5RGVzdD86IEhhYml0YXRJZFxuKTogeyB1cGRhdGVkRmlzaDogRmlzaERhdGFbXTsgbWlncmFudHM6IEZpc2hEYXRhW107IHJlaW50cm9kdWNlZEFsbGVsZXM6IEFsbGVsZUlkW10gfSB7XG4gIGNvbnN0IGxhZ29vbk0gPSBjb21wdXRlSGFiaXRhdE1ldHJpY3MoYWxsRmlzaCwgJ2xhZ29vbicpO1xuICBjb25zdCBpc2xhbmRNID0gY29tcHV0ZUhhYml0YXRNZXRyaWNzKGFsbEZpc2gsICdpc2xhbmQnKTtcbiAgY29uc3QgbWlncmFudHM6IEZpc2hEYXRhW10gPSBbXTtcbiAgY29uc3QgcmVpbnRyb2R1Y2VkQWxsZWxlczogQWxsZWxlSWRbXSA9IFtdO1xuICBjb25zdCB1cGRhdGVkID0gWy4uLmFsbEZpc2hdO1xuXG4gIGNvbnN0IHNlbmRCZXR3ZWVuID0gKGZyb206IEhhYml0YXRJZCwgdG86IEhhYml0YXRJZCwgbWF4U2VuZDogbnVtYmVyKSA9PiB7XG4gICAgY29uc3QgZnJvbUZpc2ggPSB1cGRhdGVkLmZpbHRlcigoZikgPT4gZi5oYWJpdGF0ID09PSBmcm9tICYmICFmLm1pZ3JhdGluZyk7XG4gICAgaWYgKGZyb21GaXNoLmxlbmd0aCA8PSAyKSByZXR1cm47XG4gICAgY29uc3QgdG9NZXRyaWNzID0gdG8gPT09ICdsYWdvb24nID8gbGFnb29uTSA6IGlzbGFuZE07XG4gICAgLy8gUHJpb3JpdGl6ZSBhbGxlbGVzIHRoYXQgYXJlIG1pc3Npbmcgb3IgcmFyZSBpbiB0aGUgZGVzdGluYXRpb25cbiAgICBjb25zdCBzb3J0ZWQgPSBbLi4uZnJvbUZpc2hdLnNvcnQoXG4gICAgICAoYSwgYikgPT4gdG9NZXRyaWNzLmNvdW50c0J5QWxsZWxlW2EuYWxsZWxlXSAtIHRvTWV0cmljcy5jb3VudHNCeUFsbGVsZVtiLmFsbGVsZV1cbiAgICApO1xuICAgIGNvbnN0IGNvdW50ID0gTWF0aC5taW4obWF4U2VuZCwgTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihmcm9tRmlzaC5sZW5ndGggLyAyKSkpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgZiA9IHNvcnRlZFtpXTtcbiAgICAgIGlmICghZikgYnJlYWs7XG4gICAgICBpZiAodG9NZXRyaWNzLmNvdW50c0J5QWxsZWxlW2YuYWxsZWxlXSA9PT0gMCAmJiAhcmVpbnRyb2R1Y2VkQWxsZWxlcy5pbmNsdWRlcyhmLmFsbGVsZSkpIHtcbiAgICAgICAgcmVpbnRyb2R1Y2VkQWxsZWxlcy5wdXNoKGYuYWxsZWxlKTtcbiAgICAgIH1cbiAgICAgIGYubWlncmF0aW5nID0gdHJ1ZTtcbiAgICAgIGYubWlncmF0ZURlc3QgPSB0bztcbiAgICAgIGYubWlncmF0ZVRhcmdldFggPSB0byA9PT0gJ2lzbGFuZCcgPyAwLjY1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUgOiAwLjEgKyBNYXRoLnJhbmRvbSgpICogMC4zO1xuICAgICAgZi5taWdyYXRlVGFyZ2V0WSA9IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4yNjtcbiAgICAgIG1pZ3JhbnRzLnB1c2goZik7XG4gICAgfVxuICB9O1xuXG4gIGlmIChwcmlvcml0eURlc3QgPT09ICdpc2xhbmQnIHx8IGlzbGFuZE0uZGl2ZXJzaXR5IDw9IGxhZ29vbk0uZGl2ZXJzaXR5KSB7XG4gICAgc2VuZEJldHdlZW4oJ2xhZ29vbicsICdpc2xhbmQnLCA0KTtcbiAgICBzZW5kQmV0d2VlbignaXNsYW5kJywgJ2xhZ29vbicsIDIpO1xuICB9IGVsc2Uge1xuICAgIHNlbmRCZXR3ZWVuKCdpc2xhbmQnLCAnbGFnb29uJywgNCk7XG4gICAgc2VuZEJldHdlZW4oJ2xhZ29vbicsICdpc2xhbmQnLCAyKTtcbiAgfVxuXG4gIC8vIFdpbGRsaWZlIGNvcnJpZG9yIGFsc28gY29ubmVjdHMgdG8gb3V0ZXIgcmVlZiBnZW5lIHBvb2w6IGludHJvZHVjZSAyIGRpdmVyc2UgcmVlZiBtaWdyYW50c1xuICAvLyBjYXJyeWluZyBhbGxlbGVzIGN1cnJlbnRseSBzY2FyY2Ugb3IgbWlzc2luZyBzbyBjb3JyaWRvcnMgcmVsaWFibHkgYm9vc3QgZGl2ZXJzaXR5IVxuICBjb25zdCB0YXJnZXRGb3JPdXRlcjogSGFiaXRhdElkID0gcHJpb3JpdHlEZXN0ID8/IChpc2xhbmRNLmRpdmVyc2l0eSA8PSBsYWdvb25NLmRpdmVyc2l0eSA/ICdpc2xhbmQnIDogJ2xhZ29vbicpO1xuICBjb25zdCB0YXJnZXRNZXRyaWNzID0gdGFyZ2V0Rm9yT3V0ZXIgPT09ICdsYWdvb24nID8gbGFnb29uTSA6IGlzbGFuZE07XG4gIGNvbnN0IG1pc3NpbmcgPSBBTExFTEVTLm1hcCgoYSkgPT4gYS5pZCkuZmlsdGVyKChpZCkgPT4gdGFyZ2V0TWV0cmljcy5jb3VudHNCeUFsbGVsZVtpZF0gPT09IDApO1xuICBjb25zdCBwaWNrTGlzdCA9IG1pc3NpbmcubGVuZ3RoID4gMCA/IG1pc3NpbmcgOiBBTExFTEVTLm1hcCgoYSkgPT4gYS5pZCk7XG5cbiAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICBjb25zdCBhbGxlbGUgPSBwaWNrTGlzdFtpICUgcGlja0xpc3QubGVuZ3RoXTtcbiAgICBpZiAoIXJlaW50cm9kdWNlZEFsbGVsZXMuaW5jbHVkZXMoYWxsZWxlKSAmJiB0YXJnZXRNZXRyaWNzLmNvdW50c0J5QWxsZWxlW2FsbGVsZV0gPT09IDApIHtcbiAgICAgIHJlaW50cm9kdWNlZEFsbGVsZXMucHVzaChhbGxlbGUpO1xuICAgIH1cbiAgICBjb25zdCBuZXdjb21lciA9IGNyZWF0ZUhhYml0YXRGaXNoKGFsbGVsZSwgdGFyZ2V0Rm9yT3V0ZXIsIGZhbHNlKTtcbiAgICAvLyBTdGFydCBpbiB0aGUgY2VudGVyIGNvcnJpZG9yIGFyY2h3YXkhXG4gICAgbmV3Y29tZXIubnggPSAwLjUxO1xuICAgIG5ld2NvbWVyLm55ID0gMC41NCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDg7XG4gICAgbmV3Y29tZXIubWlncmF0aW5nID0gdHJ1ZTtcbiAgICBuZXdjb21lci5taWdyYXRlRGVzdCA9IHRhcmdldEZvck91dGVyO1xuICAgIG5ld2NvbWVyLm1pZ3JhdGVUYXJnZXRYID0gdGFyZ2V0Rm9yT3V0ZXIgPT09ICdpc2xhbmQnID8gMC42OCArIE1hdGgucmFuZG9tKCkgKiAwLjIyIDogMC4xNCArIE1hdGgucmFuZG9tKCkgKiAwLjI2O1xuICAgIG5ld2NvbWVyLm1pZ3JhdGVUYXJnZXRZID0gMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjI1O1xuICAgIHVwZGF0ZWQucHVzaChuZXdjb21lcik7XG4gICAgbWlncmFudHMucHVzaChuZXdjb21lcik7XG4gIH1cblxuICByZXR1cm4geyB1cGRhdGVkRmlzaDogdXBkYXRlZCwgbWlncmFudHMsIHJlaW50cm9kdWNlZEFsbGVsZXMgfTtcbn1cblxuLyoqXG4gKiBTZWFzb25hbCByZXByb2R1Y3Rpb246IHN1cnZpdmluZyBmaXNoIGJyZWVkIHByb3BvcnRpb25hbGx5IHRvIGN1cnJlbnQgYWxsZWxlIGZyZXF1ZW5jaWVzXG4gKiAodXAgdG8gY2FycnlpbmcgY2FwYWNpdHkgcGVyIHJlZWYpLCBwcmVzZXJ2aW5nIGdlbmV0aWMgZHJpZnQgcmF0aW9zLlxuICovXG5leHBvcnQgZnVuY3Rpb24gYXBwbHlTZWFzb25hbFJlcHJvZHVjdGlvbihhbGxGaXNoOiBGaXNoRGF0YVtdKTogRmlzaERhdGFbXSB7XG4gIGNvbnN0IHJlc3VsdCA9IFsuLi5hbGxGaXNoXTtcbiAgY29uc3QgY2FwUGVyUmVlZiA9IDI2O1xuXG4gIGZvciAoY29uc3QgaGFiIG9mIFsnbGFnb29uJywgJ2lzbGFuZCddIGFzIEhhYml0YXRJZFtdKSB7XG4gICAgY29uc3QgcmVzaWRlbnRzID0gcmVzdWx0LmZpbHRlcigoZikgPT4gZi5oYWJpdGF0ID09PSBoYWIpO1xuICAgIGlmIChyZXNpZGVudHMubGVuZ3RoID09PSAwKSBjb250aW51ZTtcbiAgICBjb25zdCByb29tID0gTWF0aC5tYXgoMCwgY2FwUGVyUmVlZiAtIHJlc2lkZW50cy5sZW5ndGgpO1xuICAgIGNvbnN0IGJpcnRocyA9IE1hdGgubWluKHJvb20sIE1hdGgubWF4KDIsIE1hdGgucm91bmQocmVzaWRlbnRzLmxlbmd0aCAqIDAuNDUpKSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBiaXJ0aHM7IGkrKykge1xuICAgICAgY29uc3QgcGFyZW50ID0gcmVzaWRlbnRzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHJlc2lkZW50cy5sZW5ndGgpXTtcbiAgICAgIGNvbnN0IGJhYnkgPSBjcmVhdGVIYWJpdGF0RmlzaChwYXJlbnQuYWxsZWxlLCBoYWIsIHBhcmVudC5pbW11bmUgJiYgTWF0aC5yYW5kb20oKSA8IDAuNyk7XG4gICAgICBiYWJ5LnNpemVTY2FsZSA9IDAuOCArIE1hdGgucmFuZG9tKCkgKiAwLjE4O1xuICAgICAgcmVzdWx0LnB1c2goYmFieSk7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHJlc3VsdDtcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgUmVlZkF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuNDIsXG4gICAgICBzZnhWb2x1bWU6IDAuNyxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnYm90dGxlbmVja19yZWVmX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1nci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9yZWVmX2JnbS5tcDMnLFxuICAgICAgYnViYmxlOiAnYXNzZXRzL2F1ZGlvL2J1YmJsZV9wb3Aud2F2JyxcbiAgICAgIG1hcmJsZTogJ2Fzc2V0cy9hdWRpby9tYXJibGVfY2xpbmsud2F2JyxcbiAgICAgIHN0b3JtOiAnYXNzZXRzL2F1ZGlvL3N0b3JtX3dob29zaC53YXYnLFxuICAgICAgY29ycmlkb3I6ICdhc3NldHMvYXVkaW8vY29ycmlkb3JfY2hpbWUud2F2JyxcbiAgICAgIHdhcm5pbmc6ICdhc3NldHMvYXVkaW8vd2FybmluZ19wdWxzZS53YXYnLFxuICAgICAgd2lwZW91dDogJ2Fzc2V0cy9hdWRpby93aXBlb3V0X2hpdC53YXYnLFxuICAgICAgaW1tdW5lOiAnYXNzZXRzL2F1ZGlvL2ltbXVuZV9zcGFya2xlLndhdicsXG4gICAgICBmYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL3Jlc2N1ZV9mYW5mYXJlLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjQyLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KFxuICAgIGtleTogJ2J1YmJsZScgfCAnbWFyYmxlJyB8ICdzdG9ybScgfCAnY29ycmlkb3InIHwgJ3dhcm5pbmcnIHwgJ3dpcGVvdXQnIHwgJ2ltbXVuZScgfCAnZmFuZmFyZScsXG4gICAgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfVxuICApOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCByZWVmQXVkaW8gPSBuZXcgUmVlZkF1ZGlvKCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ1daLE1BQU0sVUFBd0I7QUFBQSxJQUNuQyxFQUFFLElBQUksUUFBUSxPQUFPLFFBQVEsT0FBTyxVQUFVLGFBQWEsVUFBVSxLQUFLLFdBQVcsV0FBVyxVQUFVO0FBQUEsSUFDMUcsRUFBRSxJQUFJLFlBQVksT0FBTyxZQUFZLE9BQU8sU0FBVSxhQUFhLFVBQVUsS0FBSyxXQUFXLFdBQVcsVUFBVTtBQUFBLElBQ2xILEVBQUUsSUFBSSxXQUFXLE9BQU8sV0FBVyxPQUFPLFNBQVUsYUFBYSxVQUFVLEtBQUssV0FBVyxXQUFXLFVBQVU7QUFBQSxJQUNoSCxFQUFFLElBQUksU0FBUyxPQUFPLFNBQVMsT0FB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
