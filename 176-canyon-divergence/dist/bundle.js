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

  // ../tmp/pf-build-phaser-shim-3F7op5/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-3F7op5/phaser-global-shim.cjs"(exports, module) {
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

  // src/sim/evolution.ts
  var RADICAL_MUTATIONS = [
    {
      id: "gliding_patagium",
      name: "Gliding Patagium Membrane",
      organism: "squirrel",
      description: "Furry wrist-to-ankle gliding folds allow dramatic leaps across canyon updrafts.",
      dominoTitle: "Canopy Pollinator Boom",
      dominoEffect: "Gliding squirrels disperse high-canopy pine cones across cliff ledges, sparking a vertical forest bloom.",
      colorTint: 16766362,
      sizeBonus: 1.12
    },
    {
      id: "ultrasonic_trill",
      name: "Ultrasonic Canyon Duet",
      organism: "squirrel",
      description: "High-frequency acoustic harmonics echo off sandstone walls to warn kin of hawks.",
      dominoTitle: "Raptor Niche Shift",
      dominoEffect: "Canyon hawks fail ambush hunts and shift prey toward desert reptiles, letting meadow wildflowers flourish.",
      colorTint: 10416383,
      sizeBonus: 1.04
    },
    {
      id: "cactus_alkaloid",
      name: "Cactus Alkaloid Immunity",
      organism: "squirrel",
      description: "Specialized gut enzymes unlock toxic prickly-pear nectar as an exclusive drought food.",
      dominoTitle: "Desert Flora Radiation",
      dominoEffect: "Protected cactus groves expand along the mesa rim, creating cool micro-habitats for lizards and insects.",
      colorTint: 16752494,
      sizeBonus: 1.08
    },
    {
      id: "bioluminescent_crest",
      name: "Iridescent Courtship Crest",
      organism: "cichlid",
      description: "Reflective guanine scales flash rhythmic ultraviolet pulses in deep twilight waters.",
      dominoTitle: "Twilight Reef Radiation",
      dominoEffect: "Deep-water courtship drives rapid cichlid niche partitioning across sunlit shallows and rocky depths.",
      colorTint: 9169151,
      sizeBonus: 1.1
    },
    {
      id: "crushing_pharyngeal",
      name: "Shell-Crushing Pharyngeal Jaw",
      organism: "cichlid",
      description: "Reinforced throat jaws crack hard lake snails unreachable by ancestral cousins.",
      dominoTitle: "Algal Grazer Cascade",
      dominoEffect: "Reduced snail grazing allows lush submerged reed meadows to expand and clarify the lake water.",
      colorTint: 16756852,
      sizeBonus: 1.14
    },
    {
      id: "mouthbrooding_guard",
      name: "Vocal Mouthbrooding Guard",
      organism: "cichlid",
      description: "Parents shelter fry inside their mouths while humming low-frequency territory pulses.",
      dominoTitle: "Predator Pike Decline",
      dominoEffect: "High fry survival reshapes the lake food web, stabilizing plankton blooms and shoreline reeds.",
      colorTint: 12757247,
      sizeBonus: 1.06
    }
  ];
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function createAncestralTraits() {
    return {
      climate: "meadow",
      morphAxis: 0,
      bodySize: 1,
      crestSize: 0.25,
      tailVolume: 0.5,
      songBeats: 3.5,
      songPitch: 1,
      breedingMonth: 4,
      // April
      geneticVector: 0,
      predatorPressure: 0.2,
      radicalMutationId: null
    };
  }
  function circularMonthDiff(a, b) {
    const diff = Math.abs((a % 12 + 12) % 12 - (b % 12 + 12) % 12);
    return Math.min(diff, 12 - diff);
  }
  var EvolutionSim = class {
    screen = "title";
    organism = "squirrel";
    barrierType = "none";
    barrierStrength = 0;
    // 0..1
    millennia = 0;
    geneFlow = 100;
    divergence = 0;
    isolation = { behavioral: 0, temporal: 0, genetic: 0 };
    west = createAncestralTraits();
    east = createAncestralTraits();
    speciated = false;
    reconnecting = false;
    reconnectTimer = 0;
    timeScale = 1;
    paused = false;
    score = 0;
    activeDomino = null;
    lineageHistory = [];
    catalog = [];
    sampleAccum = 0;
    mutationAccum = 0;
    preReconnectBarrier = "none";
    preReconnectStrength = 0;
    onMutationEvent;
    onReconnectComplete;
    constructor() {
      this.resetRun("squirrel");
    }
    resetRun(organism = this.organism) {
      this.organism = organism;
      this.barrierType = "none";
      this.barrierStrength = 0;
      this.millennia = 0;
      this.geneFlow = 100;
      this.divergence = 0;
      this.isolation = { behavioral: 0, temporal: 0, genetic: 0 };
      this.west = createAncestralTraits();
      this.east = createAncestralTraits();
      this.speciated = false;
      this.reconnecting = false;
      this.reconnectTimer = 0;
      this.activeDomino = null;
      this.sampleAccum = 0;
      this.mutationAccum = 0;
      this.lineageHistory = [
        { millennia: 0, divergence: 0, geneFlow: 100, speciated: false }
      ];
    }
    setBarrier(type, strength) {
      this.barrierType = type;
      if (type === "none") {
        this.barrierStrength = 0;
      } else if (typeof strength === "number") {
        this.barrierStrength = clamp(strength, 0, 1);
      } else if (this.barrierStrength < 0.25) {
        this.barrierStrength = 0.85;
      }
    }
    setBarrierStrength(strength) {
      this.barrierStrength = clamp(strength, 0, 1);
      if (this.barrierStrength <= 0.02) {
        this.barrierStrength = 0;
        this.barrierType = "none";
      } else if (this.barrierType === "none") {
        this.barrierType = "canyon";
      }
    }
    setClimate(side, climate) {
      const pop = side === "west" ? this.west : this.east;
      pop.climate = climate;
      pop.predatorPressure = climate === "arid" ? 0.65 : climate === "alpine" ? 0.5 : 0.25;
    }
    applyRadicalMutation(mutationId) {
      const mut = RADICAL_MUTATIONS.find((m) => m.id === mutationId);
      if (!mut) return null;
      this.east.radicalMutationId = mut.id;
      this.east.bodySize = clamp(this.east.bodySize * mut.sizeBonus, 0.85, 1.32);
      this.activeDomino = `${mut.dominoTitle}: ${mut.dominoEffect}`;
      this.score += 250;
      if (this.catalog.length > 0) {
        this.catalog[0].radicalMutationName = mut.name;
        this.catalog[0].dominoEffect = this.activeDomino;
      }
      return mut;
    }
    startReconnectionTest() {
      if (this.reconnecting) return null;
      this.preReconnectBarrier = this.barrierType;
      this.preReconnectStrength = this.barrierStrength;
      this.barrierType = "none";
      this.barrierStrength = 0;
      this.reconnecting = true;
      this.reconnectTimer = 2.6;
      return null;
    }
    evaluateReconnectionNow() {
      this.reconnecting = false;
      this.reconnectTimer = 0;
      const maxIso = Math.max(
        this.isolation.behavioral,
        this.isolation.temporal,
        this.isolation.genetic
      );
      const dominantIsolation = this.isolation.behavioral >= this.isolation.temporal && this.isolation.behavioral >= this.isolation.genetic ? "Behavioral" : this.isolation.temporal >= this.isolation.genetic ? "Temporal" : "Genetic";
      const isolatedEnough = this.divergence >= 75 || maxIso >= 80;
      if (isolatedEnough) {
        this.speciated = true;
        this.geneFlow = 0;
        this.divergence = Math.max(this.divergence, 100);
        this.score += 500 + Math.round(this.divergence * 5);
        const entry = this.buildMuseumEntry(dominantIsolation);
        this.catalog.unshift(entry);
        this.lineageHistory.push({
          millennia: this.millennia,
          divergence: 100,
          geneFlow: 0,
          speciated: true
        });
        const result = {
          speciated: true,
          dominantIsolation,
          reason: `Reproductive isolation confirmed via ${dominantIsolation} incompatibility! Even without a barrier, the two populations no longer interbreed.`,
          entry
        };
        this.onReconnectComplete?.(result);
        return result;
      } else {
        this.geneFlow = 85;
        this.divergence = Math.max(5, this.divergence * 0.45);
        this.isolation.behavioral *= 0.5;
        this.isolation.temporal *= 0.5;
        this.isolation.genetic *= 0.55;
        const avgMorph = (this.west.morphAxis + this.east.morphAxis) * 0.5;
        this.west.morphAxis = this.west.morphAxis * 0.45 + avgMorph * 0.55;
        this.east.morphAxis = this.east.morphAxis * 0.45 + avgMorph * 0.55;
        const avgBeats = (this.west.songBeats + this.east.songBeats) * 0.5;
        this.west.songBeats = this.west.songBeats * 0.45 + avgBeats * 0.55;
        this.east.songBeats = this.east.songBeats * 0.45 + avgBeats * 0.55;
        const result = {
          speciated: false,
          dominantIsolation,
          reason: `Not yet isolated (${Math.round(this.divergence)}% divergence). Populations interbred in the contact zone and gene flow surged! Raise a barrier longer or contrast climates.`
        };
        this.onReconnectComplete?.(result);
        return result;
      }
    }
    buildMuseumEntry(dominantIsolation) {
      const isSquirrel = this.organism === "squirrel";
      const genus = isSquirrel ? "Sciurus" : "Haplochromis";
      const epithetMap = isSquirrel ? {
        meadow: ["vallensis", "Valley Squirrel"],
        arid: ["mesarufus", "Red-Mesa Tuft Squirrel"],
        alpine: ["alpinus", "Alpine Shadow Squirrel"]
      } : {
        meadow: ["limnaeus", "Basin Cichlid"],
        arid: ["ignis", "Crimson Reef Cichlid"],
        alpine: ["azureus", "Deep-Cobalt Cichlid"]
      };
      const [wEpithet, wCommon] = epithetMap[this.west.climate];
      let [eEpithet, eCommon] = epithetMap[this.east.climate];
      if (eEpithet === wEpithet) {
        eEpithet = isSquirrel ? "canyonis" : "sonorus";
        eCommon = isSquirrel ? "Canyon-Song Squirrel" : "Echo-Rhythm Cichlid";
      }
      return {
        id: `sp_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        timestamp: Date.now(),
        organism: this.organism,
        westSpeciesName: `${genus} ${wEpithet}`,
        eastSpeciesName: `${genus} ${eEpithet}`,
        westCommonName: wCommon,
        eastCommonName: eCommon,
        westClimate: this.west.climate,
        eastClimate: this.east.climate,
        barrierUsed: this.preReconnectBarrier !== "none" ? this.preReconnectBarrier : "sympatric",
        millenniaTaken: Math.max(1, Math.round(this.millennia)),
        dominantIsolation,
        divergenceAtSplit: Math.round(this.divergence),
        radicalMutationName: null,
        dominoEffect: null
      };
    }
    step(rawDt) {
      if (this.screen !== "playing" || this.paused) return;
      const dt = clamp(rawDt, 0, 0.1) * this.timeScale;
      if (dt <= 0) return;
      if (this.reconnecting) {
        this.reconnectTimer -= rawDt;
        if (this.reconnectTimer <= 0) {
          this.evaluateReconnectionNow();
        }
        return;
      }
      this.millennia += dt * 12;
      let barrierCut = 0;
      if (this.barrierType === "canyon") {
        barrierCut = this.barrierStrength * 98;
      } else if (this.barrierType === "river") {
        barrierCut = this.barrierStrength * (this.organism === "squirrel" ? 92 : 76);
      } else if (this.barrierType === "sympatric") {
        barrierCut = this.barrierStrength * 84;
      }
      const reproductiveBlock = this.speciated ? 100 : Math.max(
        this.isolation.behavioral * 0.72,
        this.isolation.temporal * 0.72,
        this.isolation.genetic * 0.85
      );
      const targetGeneFlow = this.speciated ? 0 : clamp(100 - Math.max(barrierCut, reproductiveBlock), 0, 100);
      this.geneFlow += (targetGeneFlow - this.geneFlow) * clamp(dt * 2.5, 0, 1);
      const isolationFactor = clamp((100 - this.geneFlow) / 100, 0, 1);
      const climateContrast = this.west.climate !== this.east.climate ? 1.55 : 0.95;
      this.evolveSide(this.west, "west", dt, isolationFactor);
      this.evolveSide(this.east, "east", dt, isolationFactor);
      if (this.geneFlow > 18 && !this.speciated) {
        const mix = (this.geneFlow - 18) / 82 * dt * 0.45;
        const blend = (a, b) => {
          const m = (a + b) * 0.5;
          return [a + (m - a) * mix, b + (m - b) * mix];
        };
        [this.west.morphAxis, this.east.morphAxis] = blend(
          this.west.morphAxis,
          this.east.morphAxis
        );
        [this.west.songBeats, this.east.songBeats] = blend(
          this.west.songBeats,
          this.east.songBeats
        );
        [this.west.songPitch, this.east.songPitch] = blend(
          this.west.songPitch,
          this.east.songPitch
        );
        [this.west.geneticVector, this.east.geneticVector] = blend(
          this.west.geneticVector,
          this.east.geneticVector
        );
        [this.west.breedingMonth, this.east.breedingMonth] = blend(
          this.west.breedingMonth,
          this.east.breedingMonth
        );
      }
      if (isolationFactor > 0.25) {
        const sympatricBoost = this.barrierType === "sympatric" ? 1.85 : 1;
        const riverBoost = this.barrierType === "river" ? 1.25 : 1;
        const songDiff = Math.abs(this.west.songBeats - this.east.songBeats) * 14 + Math.abs(this.west.songPitch - this.east.songPitch) * 60;
        const behRate = dt * isolationFactor * (3.2 * sympatricBoost + songDiff * 0.08);
        this.isolation.behavioral = clamp(this.isolation.behavioral + behRate, 0, 100);
        const monthDiff = circularMonthDiff(
          this.west.breedingMonth,
          this.east.breedingMonth
        );
        const tempRate = dt * isolationFactor * climateContrast * (2.6 * riverBoost + monthDiff * 0.45);
        this.isolation.temporal = clamp(this.isolation.temporal + tempRate, 0, 100);
        const genDiff = Math.abs(this.west.geneticVector - this.east.geneticVector);
        const genRate = dt * isolationFactor * climateContrast * (2.4 + genDiff * 0.03);
        this.isolation.genetic = clamp(this.isolation.genetic + genRate, 0, 100);
      } else if (!this.speciated) {
        const erode = dt * (1 - isolationFactor) * 4.5;
        this.isolation.behavioral = clamp(this.isolation.behavioral - erode, 0, 100);
        this.isolation.temporal = clamp(this.isolation.temporal - erode, 0, 100);
        this.isolation.genetic = clamp(this.isolation.genetic - erode * 0.6, 0, 100);
      }
      const computedDiv = this.isolation.behavioral * 0.34 + this.isolation.temporal * 0.3 + this.isolation.genetic * 0.36;
      this.divergence = this.speciated ? 100 : clamp(computedDiv, 0, 100);
      if (isolationFactor > 0.4) {
        this.score += dt * 4;
      }
      this.mutationAccum += dt;
      if (this.mutationAccum >= 5.5 && isolationFactor > 0.45 && !this.speciated) {
        this.mutationAccum = 0;
        const side = Math.random() < 0.5 ? "west" : "east";
        const pop = side === "west" ? this.west : this.east;
        const msg = this.describeMutation(side, pop);
        this.onMutationEvent?.(side, msg);
      }
      this.sampleAccum += dt;
      if (this.sampleAccum >= 0.9) {
        this.sampleAccum = 0;
        this.lineageHistory.push({
          millennia: this.millennia,
          divergence: this.divergence,
          geneFlow: this.geneFlow,
          speciated: this.speciated
        });
        if (this.lineageHistory.length > 64) {
          this.lineageHistory.shift();
        }
      }
    }
    evolveSide(pop, side, dt, isolationFactor) {
      const dir = side === "west" ? -1 : 1;
      const rate = dt * (0.25 + isolationFactor * 0.85);
      const targetMorph = pop.climate === "arid" ? -1 : pop.climate === "alpine" ? 1 : dir * 0.25 * isolationFactor;
      pop.morphAxis += (targetMorph - pop.morphAxis) * clamp(rate * 0.55, 0, 1);
      const targetSize = pop.climate === "alpine" ? 1.16 : pop.climate === "arid" ? 0.9 : 1;
      pop.bodySize += (targetSize - pop.bodySize) * clamp(rate * 0.4, 0, 1);
      const targetCrest = pop.climate === "arid" ? 0.95 : pop.climate === "alpine" ? 0.35 : 0.5;
      pop.crestSize += (targetCrest - pop.crestSize) * clamp(rate * 0.45, 0, 1);
      const targetTail = pop.climate === "alpine" ? 0.95 : pop.climate === "arid" ? 0.2 : 0.55;
      pop.tailVolume += (targetTail - pop.tailVolume) * clamp(rate * 0.45, 0, 1);
      if (isolationFactor > 0.2) {
        const targetBeats = side === "west" ? 2 : 6;
        const targetPitch = side === "west" ? 0.78 : 1.34;
        const songSpeed = this.barrierType === "sympatric" ? rate * 0.55 : rate * 0.28;
        pop.songBeats += (targetBeats - pop.songBeats) * clamp(songSpeed, 0, 1);
        pop.songPitch += (targetPitch - pop.songPitch) * clamp(songSpeed, 0, 1);
        const targetMonth = pop.climate === "arid" ? 2 : pop.climate === "alpine" ? 7.5 : side === "west" ? 3.5 : 6;
        pop.breedingMonth += (targetMonth - pop.breedingMonth) * clamp(rate * 0.3, 0, 1);
        pop.geneticVector = clamp(
          pop.geneticVector + dir * dt * isolationFactor * 3.8,
          -100,
          100
        );
      }
    }
    describeMutation(side, pop) {
      const label = side === "west" ? "West" : "East";
      if (this.organism === "squirrel") {
        if (pop.climate === "arid") {
          return `${label} Mutation: Sandy heat-reflective coat & longer ear tufts selected!`;
        }
        if (pop.climate === "alpine") {
          return `${label} Mutation: Dense dark alpine fur & bushy insulated tail emerged!`;
        }
        return `${label} Mutation: Distinct ${Math.round(pop.songBeats)}-beat mating-song chirp rhythm fixed!`;
      } else {
        if (pop.climate === "arid") {
          return `${label} Mutation: Vivid crimson courtship scales adapted to bright shallows!`;
        }
        if (pop.climate === "alpine") {
          return `${label} Mutation: Deep cobalt-blue scales & broad fins adapted to cool depths!`;
        }
        return `${label} Mutation: Divergent breeding-season timing shifted to Month ${Math.round(pop.breedingMonth) + 1}!`;
      }
    }
    getSnapshot() {
      return {
        screen: this.screen,
        organism: this.organism,
        barrierType: this.barrierType,
        barrierStrength: this.barrierStrength,
        millennia: this.millennia,
        geneFlow: this.geneFlow,
        divergence: this.divergence,
        isolation: { ...this.isolation },
        west: { ...this.west },
        east: { ...this.east },
        speciated: this.speciated,
        reconnecting: this.reconnecting,
        reconnectTimer: this.reconnectTimer,
        timeScale: this.timeScale,
        paused: this.paused,
        score: Math.round(this.score),
        speciesCatalogCount: this.catalog.length,
        activeDomino: this.activeDomino,
        lineageHistory: this.lineageHistory
      };
    }
  };

  // src/scenes/ValleyScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var ValleyScene = class extends import_phaser.default.Scene {
    sim;
    soundscape;
    onBarrierDragged;
    onSceneReady;
    westTerrain;
    eastTerrain;
    waterTintOverlay;
    barrierGraphics;
    fxGraphics;
    canyonSprites = [];
    floraProps = [];
    agents = [];
    pulses = [];
    dragHandle;
    dragHandleRing;
    dragHandleLabel;
    isDraggingBarrier = false;
    dragStartY = 0;
    dragStartStrength = 0;
    lastWestClimate = "meadow";
    lastEastClimate = "meadow";
    lastOrganism = "squirrel";
    waterScroll = 0;
    predatorAngle = 0;
    predatorX = -200;
    predatorY = 200;
    resizeHandler;
    constructor() {
      super({ key: "ValleyScene" });
    }
    init(data) {
      if (data?.sim) this.sim = data.sim;
      if (data?.soundscape) this.soundscape = data.soundscape;
      this.isDraggingBarrier = false;
      this.canyonSprites = [];
      this.floraProps = [];
      this.agents = [];
      this.pulses = [];
    }
    preload() {
      this.load.image("terrain_meadow", "assets/backgrounds/terrain_meadow.png");
      this.load.image("terrain_arid", "assets/backgrounds/terrain_arid.png");
      this.load.image("terrain_alpine", "assets/backgrounds/terrain_alpine.png");
      this.load.image("squirrel_base", "assets/sprites/squirrel_base.png");
      this.load.image("squirrel_arid", "assets/sprites/squirrel_arid.png");
      this.load.image("squirrel_alpine", "assets/sprites/squirrel_alpine.png");
      this.load.image("cichlid_base", "assets/sprites/cichlid_base.png");
      this.load.image("cichlid_crimson", "assets/sprites/cichlid_crimson.png");
      this.load.image("cichlid_cobalt", "assets/sprites/cichlid_cobalt.png");
      this.load.image("canyon_ridge", "assets/sprites/canyon_ridge.png");
      this.load.spritesheet("props_flora", "assets/sprites/props_flora_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.westTerrain = this.add.tileSprite(0, 0, Math.ceil(w * 0.5) + 2, h, "terrain_meadow").setOrigin(0, 0).setTileScale(0.45, 0.45).setDepth(0);
      this.eastTerrain = this.add.tileSprite(Math.floor(w * 0.5), 0, Math.ceil(w * 0.5) + 2, h, "terrain_meadow").setOrigin(0, 0).setTileScale(0.45, 0.45).setDepth(0);
      this.waterTintOverlay = this.add.rectangle(w * 0.5, h * 0.5, w, h, 1468554, 0).setDepth(1);
      this.barrierGraphics = this.add.graphics().setDepth(3);
      for (let i = 0; i < 6; i++) {
        const seg = this.add.image(w * 0.5, (i + 0.5) * (h / 6), "canyon_ridge").setDepth(4).setVisible(false);
        this.canyonSprites.push(seg);
      }
      this.spawnFloraProps();
      this.spawnCreatures();
      this.fxGraphics = this.add.graphics().setDepth(8);
      this.createBarrierDragHandle();
      this.applyLayout(w, h);
      this.resizeHandler = () => {
        this.applyLayout(this.scale.width, this.scale.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDraggingBarrier || !this.sim || this.sim.screen !== "playing") return;
        const dy = this.dragStartY - pointer.y;
        const delta = dy / Math.max(160, this.scale.height * 0.42);
        const nextStrength = import_phaser.default.Math.Clamp(this.dragStartStrength + delta, 0, 1);
        this.sim.setBarrierStrength(nextStrength);
        this.soundscape?.playBarrierSound(this.sim.barrierType);
        this.onBarrierDragged?.(nextStrength);
      });
      this.input.on("pointerup", () => {
        this.isDraggingBarrier = false;
      });
      this.onSceneReady?.();
    }
    createBarrierDragHandle() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.dragHandle = this.add.container(w * 0.5, h * 0.5).setDepth(12);
      const bg = this.add.circle(0, 0, 26, 2759957, 0.85);
      this.dragHandleRing = this.add.circle(0, 0, 26, 0, 0).setStrokeStyle(2.5, 15910258, 0.95);
      this.dragHandleLabel = this.add.text(0, 0, "\u21C5", {
        fontFamily: "AtlasSans, sans-serif",
        fontSize: "20px",
        color: "#fff4df"
      }).setOrigin(0.5);
      this.dragHandle.add([bg, this.dragHandleRing, this.dragHandleLabel]);
      this.dragHandle.setSize(56, 56);
      this.dragHandle.setInteractive({ useHandCursor: true });
      this.dragHandle.on("pointerdown", (pointer) => {
        if (!this.sim || this.sim.screen !== "playing") return;
        this.soundscape?.unlockAndStartBgm();
        this.isDraggingBarrier = true;
        this.dragStartY = pointer.y;
        this.dragStartStrength = this.sim.barrierStrength;
        if (this.sim.barrierType === "none") {
          this.sim.setBarrier("canyon", 0.25);
          this.dragStartStrength = 0.25;
          this.onBarrierDragged?.(0.25);
        }
      });
    }
    spawnFloraProps() {
      const spots = [
        { nx: 0.14, ny: 0.22, s: 0.32 },
        { nx: 0.34, ny: 0.19, s: 0.26 },
        { nx: 0.72, ny: 0.26, s: 0.25 },
        { nx: 0.18, ny: 0.52, s: 0.3 },
        { nx: 0.76, ny: 0.58, s: 0.27 },
        { nx: 0.24, ny: 0.78, s: 0.32 },
        { nx: 0.66, ny: 0.8, s: 0.28 }
      ];
      ["west", "east"].forEach((side) => {
        spots.forEach((pt, idx) => {
          const sprite = this.add.sprite(0, 0, "props_flora", 0).setDepth(2).setAlpha(0.92);
          this.floraProps.push({
            side,
            sprite,
            normX: side === "west" ? pt.nx : 1 - pt.nx,
            normY: pt.ny,
            baseScale: pt.s,
            angle: (idx * 67 + (side === "east" ? 35 : 0)) % 360
          });
        });
      });
    }
    spawnCreatures() {
      const w = this.scale.width;
      const h = this.scale.height;
      const countPerSide = 14;
      for (let i = 0; i < countPerSide * 2; i++) {
        const side = i < countPerSide ? "west" : "east";
        const x = side === "west" ? import_phaser.default.Math.FloatBetween(w * 0.08, w * 0.42) : import_phaser.default.Math.FloatBetween(w * 0.58, w * 0.92);
        const y = import_phaser.default.Math.FloatBetween(h * 0.2, h * 0.78);
        const shadow = this.add.ellipse(x, y + 6, 30, 18, 1445384, 0.32).setDepth(5);
        const sprite = this.add.sprite(x, y, "squirrel_base").setDepth(6).setScale(0.2);
        this.agents.push({
          side,
          sprite,
          shadow,
          x,
          y,
          vx: import_phaser.default.Math.FloatBetween(-25, 25),
          vy: import_phaser.default.Math.FloatBetween(-25, 25),
          targetX: x,
          targetY: y,
          hopPhase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2),
          singCooldown: import_phaser.default.Math.FloatBetween(1.5, 6),
          baseScale: import_phaser.default.Math.FloatBetween(0.18, 0.22)
        });
      }
    }
    applyLayout(w, h) {
      const halfW = Math.ceil(w * 0.5);
      this.westTerrain.setPosition(0, 0).setSize(halfW + 2, h);
      this.eastTerrain.setPosition(halfW, 0).setSize(halfW + 2, h).setTilePosition(halfW / 0.45, 0);
      this.waterTintOverlay.setPosition(w * 0.5, h * 0.5).setSize(w, h);
      const padY = Math.max(76, h * 0.14);
      const usableH = Math.max(120, h - padY * 2);
      this.floraProps.forEach((fp) => {
        const x = fp.side === "west" ? fp.normX * (w * 0.44) + w * 0.02 : w * 0.54 + fp.normX * (w * 0.44);
        const y = padY + fp.normY * usableH;
        const scaleFactor = Math.min(1, Math.max(0.65, w / 1100));
        fp.sprite.setPosition(x, y).setScale(fp.baseScale * scaleFactor).setAngle(fp.angle);
      });
      const segCount = this.canyonSprites.length;
      const segH = h / segCount;
      this.canyonSprites.forEach((seg, idx) => {
        seg.setPosition(w * 0.5, (idx + 0.5) * segH);
      });
      if (this.dragHandle) {
        this.dragHandle.setPosition(w * 0.5, h * 0.5);
      }
      this.agents.forEach((a) => {
        a.x = import_phaser.default.Math.Clamp(a.x, 28, w - 28);
        a.y = import_phaser.default.Math.Clamp(a.y, padY, h - padY);
      });
    }
    syncTerrainAndFlora() {
      if (!this.sim) return;
      const terrainKey = (c) => c === "arid" ? "terrain_arid" : c === "alpine" ? "terrain_alpine" : "terrain_meadow";
      if (this.sim.west.climate !== this.lastWestClimate) {
        this.lastWestClimate = this.sim.west.climate;
        this.westTerrain.setTexture(terrainKey(this.sim.west.climate));
        this.updateFloraSide("west");
      }
      if (this.sim.east.climate !== this.lastEastClimate) {
        this.lastEastClimate = this.sim.east.climate;
        this.eastTerrain.setTexture(terrainKey(this.sim.east.climate));
        this.updateFloraSide("east");
      }
      if (this.sim.organism !== this.lastOrganism) {
        this.lastOrganism = this.sim.organism;
        this.updateFloraSide("west");
        this.updateFloraSide("east");
      }
      const targetWaterAlpha = this.sim.organism === "cichlid" ? 0.42 : 0;
      this.waterTintOverlay.fillAlpha += (targetWaterAlpha - this.waterTintOverlay.fillAlpha) * 0.1;
    }
    updateFloraSide(side) {
      const climate = side === "west" ? this.sim.west.climate : this.sim.east.climate;
      const isCichlid = this.sim.organism === "cichlid";
      this.floraProps.forEach((fp, idx) => {
        if (fp.side !== side) return;
        if (isCichlid) {
          fp.sprite.setFrame(3);
        } else if (climate === "arid") {
          fp.sprite.setFrame(1);
        } else if (climate === "alpine") {
          fp.sprite.setFrame(idx % 2 === 0 ? 0 : 2);
        } else {
          fp.sprite.setFrame(idx % 3 === 0 ? 0 : 2);
        }
      });
    }
    triggerDominoBurst() {
      const w = this.scale.width;
      const h = this.scale.height;
      for (let i = 0; i < 6; i++) {
        this.pulses.push({
          x: w * 0.55 + Math.random() * (w * 0.35),
          y: h * 0.22 + Math.random() * (h * 0.56),
          radius: 10,
          maxRadius: 95,
          color: 8319666,
          alpha: 0.9,
          rings: 2
        });
      }
    }
    update(_time, deltaMs) {
      if (!this.sim) return;
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.syncTerrainAndFlora();
      this.waterScroll += dt * 42;
      const w = this.scale.width;
      const h = this.scale.height;
      const centerX = w * 0.5;
      const padY = Math.max(76, h * 0.14);
      this.drawBarrier(w, h, centerX);
      this.updateCreatures(dt, w, h, centerX, padY);
      this.drawFx(dt, w, h, centerX);
      if (this.dragHandle) {
        const showHandle = this.sim.screen === "playing" && !this.sim.reconnecting;
        this.dragHandle.setVisible(showHandle);
        const targetY = import_phaser.default.Math.Linear(h * 0.68, h * 0.32, this.sim.barrierStrength);
        this.dragHandle.setPosition(centerX, targetY);
        this.dragHandleRing.setStrokeStyle(
          2.5,
          this.isDraggingBarrier ? 16777215 : 15910258,
          this.isDraggingBarrier ? 1 : 0.85
        );
      }
    }
    drawBarrier(w, h, centerX) {
      const g = this.barrierGraphics;
      g.clear();
      g.fillStyle(2628628, 0.14);
      g.fillRect(centerX - 10, 0, 20, h);
      const strength = this.sim.barrierStrength;
      const type = this.sim.barrierType;
      const showCanyon = type === "canyon" && strength > 0.05;
      const segH = h / this.canyonSprites.length;
      this.canyonSprites.forEach((seg, idx) => {
        seg.setVisible(showCanyon);
        if (showCanyon) {
          const scaleX = import_phaser.default.Math.Linear(0.18, 0.58, strength);
          const scaleY = segH / 460 * 1.12;
          seg.setPosition(centerX + Math.sin(idx * 1.7) * 6, (idx + 0.5) * segH);
          seg.setScale(scaleX, scaleY);
          seg.setAlpha(import_phaser.default.Math.Clamp(strength * 1.4, 0.25, 1));
        }
      });
      if (showCanyon) {
        const ridgeW = import_phaser.default.Math.Linear(24, 108, strength);
        g.fillStyle(1773321, 0.42 * strength);
        g.fillRect(centerX - ridgeW * 0.56, 0, ridgeW * 1.12, h);
      } else if (type === "river" && strength > 0.05) {
        const riverW = import_phaser.default.Math.Linear(22, 118, strength);
        g.fillStyle(13150586, 0.72);
        g.fillRect(centerX - riverW * 0.58, 0, riverW * 1.16, h);
        g.fillStyle(2063774, 0.92);
        g.fillRect(centerX - riverW * 0.46, 0, riverW * 0.92, h);
        g.fillStyle(3909833, 0.65);
        g.fillRect(centerX - riverW * 0.24, 0, riverW * 0.48, h);
        g.lineStyle(2.2, 13629183, 0.55);
        for (let y = -40; y < h + 40; y += 36) {
          const wy = (y + this.waterScroll) % (h + 80) - 40;
          const sway = Math.sin(wy * 0.03) * (riverW * 0.16);
          g.beginPath();
          g.moveTo(centerX + sway - riverW * 0.16, wy);
          g.lineTo(centerX + sway + riverW * 0.16, wy + 12);
          g.strokePath();
        }
      } else if (type === "sympatric" && strength > 0.05) {
        g.lineStyle(3, 15906903, 0.75 * strength);
        g.beginPath();
        for (let y = 0; y <= h; y += 16) {
          const wave = Math.sin(y * 0.045 + this.waterScroll * 0.08) * (18 * strength);
          if (y === 0) g.moveTo(centerX + wave, y);
          else g.lineTo(centerX + wave, y);
        }
        g.strokePath();
        g.lineStyle(2, 7594708, 0.65 * strength);
        g.beginPath();
        for (let y = 0; y <= h; y += 16) {
          const wave = Math.cos(y * 0.06 - this.waterScroll * 0.11) * (18 * strength);
          if (y === 0) g.moveTo(centerX + wave, y);
          else g.lineTo(centerX + wave, y);
        }
        g.strokePath();
      }
    }
    getTextureForSide(side) {
      const pop = side === "west" ? this.sim.west : this.sim.east;
      if (this.sim.organism === "squirrel") {
        if (pop.morphAxis < -0.35) return "squirrel_arid";
        if (pop.morphAxis > 0.35) return "squirrel_alpine";
        return "squirrel_base";
      } else {
        if (pop.morphAxis < -0.35) return "cichlid_crimson";
        if (pop.morphAxis > 0.35) return "cichlid_cobalt";
        return "cichlid_base";
      }
    }
    updateCreatures(dt, w, h, centerX, padY) {
      const barrierBlocked = (this.sim.barrierType === "canyon" || this.sim.barrierType === "river") && this.sim.barrierStrength > 0.25 && !this.sim.reconnecting;
      const halfBarrierW = barrierBlocked ? import_phaser.default.Math.Linear(24, 72, this.sim.barrierStrength) : 10;
      const westTex = this.getTextureForSide("west");
      const eastTex = this.getTextureForSide("east");
      const eastMut = this.sim.east.radicalMutationId ? RADICAL_MUTATIONS.find((m) => m.id === this.sim.east.radicalMutationId) : null;
      this.agents.forEach((a) => {
        const pop = a.side === "west" ? this.sim.west : this.sim.east;
        const desiredTex = a.side === "west" ? westTex : eastTex;
        if (a.sprite.texture.key !== desiredTex) {
          a.sprite.setTexture(desiredTex);
        }
        if (a.side === "east" && eastMut) {
          a.sprite.setTint(eastMut.colorTint);
        } else {
          a.sprite.clearTint();
        }
        if (this.sim.reconnecting) {
          const contactOffset = a.side === "west" ? -34 : 34;
          a.targetX = centerX + contactOffset + Math.sin(a.hopPhase) * 14;
          a.targetY = import_phaser.default.Math.Clamp(a.y, padY + 20, h - padY - 20);
        } else {
          const distToTarget = import_phaser.default.Math.Distance.Between(a.x, a.y, a.targetX, a.targetY);
          if (distToTarget < 18 || Math.random() < dt * 0.45) {
            const canCross = !barrierBlocked && this.sim.geneFlow > 22 && !this.sim.speciated;
            let minX = a.side === "west" ? 36 : centerX + halfBarrierW + 18;
            let maxX = a.side === "west" ? centerX - halfBarrierW - 18 : w - 36;
            if (canCross && Math.random() < this.sim.geneFlow / 140) {
              minX = 40;
              maxX = w - 40;
            }
            a.targetX = import_phaser.default.Math.FloatBetween(minX, Math.max(minX + 10, maxX));
            a.targetY = import_phaser.default.Math.FloatBetween(padY, h - padY);
          }
        }
        const speed = this.sim.reconnecting ? 125 : 46 * Math.min(2, this.sim.timeScale);
        const angle = import_phaser.default.Math.Angle.Between(a.x, a.y, a.targetX, a.targetY);
        a.vx += (Math.cos(angle) * speed - a.vx) * Math.min(1, dt * 4);
        a.vy += (Math.sin(angle) * speed - a.vy) * Math.min(1, dt * 4);
        a.x += a.vx * dt;
        a.y += a.vy * dt;
        if (barrierBlocked) {
          if (a.side === "west" && a.x > centerX - halfBarrierW - 12) {
            a.x = centerX - halfBarrierW - 12;
            a.vx = -Math.abs(a.vx);
          } else if (a.side === "east" && a.x < centerX + halfBarrierW + 12) {
            a.x = centerX + halfBarrierW + 12;
            a.vx = Math.abs(a.vx);
          }
        }
        a.x = import_phaser.default.Math.Clamp(a.x, 26, w - 26);
        a.y = import_phaser.default.Math.Clamp(a.y, padY, h - padY);
        a.hopPhase += dt * (this.sim.organism === "squirrel" ? 8.5 : 5.5);
        const bob = Math.abs(Math.sin(a.hopPhase)) * (this.sim.organism === "squirrel" ? 4.5 : 1.5);
        const heading = Math.atan2(a.vy, a.vx);
        const responsiveScale = Math.min(1, Math.max(0.72, w / 1150));
        const finalScale = a.baseScale * pop.bodySize * responsiveScale;
        a.sprite.setPosition(a.x, a.y - bob);
        a.sprite.setRotation(heading);
        a.sprite.setScale(finalScale * (1 + Math.sin(a.hopPhase) * 0.04), finalScale);
        a.shadow.setPosition(a.x, a.y + 6);
        a.shadow.setScale(pop.bodySize * responsiveScale);
        a.singCooldown -= dt;
        if (a.singCooldown <= 0 && this.sim.screen === "playing") {
          a.singCooldown = import_phaser.default.Math.FloatBetween(3.8, 7.5);
          const pulseColor = a.side === "west" ? 16102210 : 6022098;
          this.pulses.push({
            x: a.x,
            y: a.y,
            radius: 10,
            maxRadius: 42 + pop.songBeats * 5,
            color: pulseColor,
            alpha: 0.85,
            rings: Math.max(1, Math.min(3, Math.round(pop.songBeats * 0.45)))
          });
          this.soundscape?.playMatingChirp(
            a.side,
            pop.songBeats,
            pop.songPitch,
            this.sim.organism
          );
        }
      });
    }
    drawFx(dt, w, h, centerX) {
      const g = this.fxGraphics;
      g.clear();
      if (this.sim.geneFlow > 20 && !this.sim.speciated) {
        const flowAlpha = import_phaser.default.Math.Clamp((this.sim.geneFlow - 20) / 100, 0.12, 0.55);
        g.lineStyle(2.5, 15913337, flowAlpha);
        for (let i = 0; i < 3; i++) {
          const y = h * (0.28 + i * 0.22);
          const offset = Math.sin(this.waterScroll * 0.05 + i * 2) * 16;
          g.beginPath();
          g.moveTo(centerX - 85, y + offset);
          g.lineTo(centerX, y - 14 + offset);
          g.lineTo(centerX + 85, y + offset);
          g.strokePath();
        }
      }
      if (this.sim.reconnecting) {
        const pulse = 0.5 + 0.5 * Math.sin(this.waterScroll * 0.2);
        g.lineStyle(3, 16766330, 0.45 + pulse * 0.4);
        g.strokeEllipse(centerX, h * 0.5, 130, h * 0.58);
        g.fillStyle(16766330, 0.08 + pulse * 0.08);
        g.fillEllipse(centerX, h * 0.5, 130, h * 0.58);
      }
      for (let i = this.pulses.length - 1; i >= 0; i--) {
        const p = this.pulses[i];
        p.radius += dt * 52;
        p.alpha -= dt * 0.72;
        if (p.alpha <= 0 || p.radius >= p.maxRadius) {
          this.pulses.splice(i, 1);
          continue;
        }
        for (let r = 0; r < p.rings; r++) {
          const rr = Math.max(2, p.radius - r * 9);
          g.lineStyle(2, p.color, p.alpha * (1 - r * 0.22));
          g.strokeCircle(p.x, p.y, rr);
        }
      }
      if (this.sim.west.predatorPressure > 0.4 || this.sim.east.predatorPressure > 0.4) {
        this.predatorAngle += dt * 0.38;
        this.predatorX = w * 0.5 + Math.cos(this.predatorAngle) * (w * 0.36);
        this.predatorY = h * 0.5 + Math.sin(this.predatorAngle * 1.4) * (h * 0.28);
        g.fillStyle(1314057, 0.16);
        g.fillEllipse(this.predatorX, this.predatorY, 64, 20);
        g.fillEllipse(this.predatorX, this.predatorY, 20, 44);
      }
    }
  };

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

  // src/audio/soundscape.ts
  var Soundscape = class {
    audio;
    bgmStarted = false;
    bgmLoaded = false;
    lastChirpTime = 0;
    lastSlideTime = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.65,
        muteStorageKey: "canyon_divergence_muted",
        defaultSfxMinGapMs: 60
      });
    }
    async preload() {
      const res = await this.audio.load({
        ambient: "assets/audio/canyon_ambient.mp3"
      });
      this.bgmLoaded = res.loaded.includes("ambient");
      if (this.bgmLoaded && this.bgmStarted && !this.audio.isMuted()) {
        this.audio.playBgm("ambient", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        if (this.bgmLoaded) {
          this.audio.playBgm("ambient", { loop: true, volume: 0.36, fadeMs: 700 });
        }
      }
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && this.bgmLoaded && this.bgmStarted) {
        this.audio.playBgm("ambient", { loop: true, volume: 0.36, fadeMs: 300 });
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    getCtxAndOut() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playClick() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.055);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.06);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.065);
    }
    playBarrierSound(type) {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const nowMs = performance.now();
      if (nowMs - this.lastSlideTime < 140) return;
      this.lastSlideTime = nowMs;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      if (type === "canyon") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(92, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.24);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(260, now);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.26);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.28);
      } else if (type === "river") {
        const bufferSize = Math.floor(ctx.sampleRate * 0.25);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * 0.5;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(750, now);
        filter.frequency.exponentialRampToValueAtTime(1450, now + 0.22);
        filter.Q.value = 2.2;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.25);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        noise.start(now);
        noise.stop(now + 0.26);
      } else if (type === "sympatric") {
        [440, 659.25].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + idx * 0.05);
          gain.gain.setValueAtTime(0.11, now + idx * 0.05);
          gain.gain.exponentialRampToValueAtTime(1e-3, now + idx * 0.05 + 0.28);
          osc.connect(gain);
          gain.connect(out);
          osc.start(now + idx * 0.05);
          osc.stop(now + idx * 0.05 + 0.3);
        });
      } else {
        this.playClick();
      }
    }
    playMatingChirp(side, beats, pitch, organism) {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const nowMs = performance.now();
      if (nowMs - this.lastChirpTime < 550) return;
      this.lastChirpTime = nowMs;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const pulseCount = Math.max(2, Math.min(4, Math.round(beats * 0.65)));
      const baseFreq = organism === "squirrel" ? side === "west" ? 760 : 940 : side === "west" ? 420 : 560;
      const freq = baseFreq * pitch;
      for (let i = 0; i < pulseCount; i++) {
        const t = now + i * (0.11 / Math.max(0.7, beats / 3.5));
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = organism === "squirrel" ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq * (1 + i * 0.08), t);
        osc.frequency.exponentialRampToValueAtTime(freq * (organism === "squirrel" ? 1.28 : 0.85), t + 0.065);
        gain.gain.setValueAtTime(0.065, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.075);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.08);
      }
    }
    playMutationPop() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const t = now + i * 0.06;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.11, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.2);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.22);
      });
    }
    playReconnectionResult(speciated) {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      if (speciated) {
        const notes = [392, 493.88, 587.33, 783.99, 987.77];
        notes.forEach((freq, i) => {
          const t = now + i * 0.085;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.16, t);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.45);
          osc.connect(gain);
          gain.connect(out);
          osc.start(t);
          osc.stop(t + 0.48);
        });
      } else {
        const notes = [440, 392, 349.23];
        notes.forEach((freq, i) => {
          const t = now + i * 0.09;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.12, t);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.28);
          osc.connect(gain);
          gain.connect(out);
          osc.start(t);
          osc.stop(t + 0.3);
        });
      }
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    callbacks;
    titleOverlay;
    hudRoot;
    btnStart;
    millenniaEl;
    geneFlowValEl;
    geneFlowBarEl;
    divergenceValEl;
    divergenceBarEl;
    badgeBehavioral;
    badgeTemporal;
    badgeGenetic;
    btnOrganism;
    btnSpeed;
    btnReconnect;
    btnArchive;
    archiveCountEl;
    btnMute;
    barrierModeReadout;
    barrierButtons;
    sliderBarrier;
    sliderBarrierVal;
    westTraitTag;
    eastTraitTag;
    climateButtons;
    cladogramCanvas;
    cladogramCtx;
    cladogramStatus;
    eventBanner;
    toastTimeout = null;
    modalArchive;
    archiveGrid;
    modalMutation;
    speciationSummary;
    mutationChoices;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudRoot = document.getElementById("hud-root");
      this.btnStart = document.getElementById("btn-start-game");
      this.millenniaEl = document.getElementById("hud-millennia");
      this.geneFlowValEl = document.getElementById("hud-geneflow-val");
      this.geneFlowBarEl = document.getElementById("hud-geneflow-bar");
      this.divergenceValEl = document.getElementById("hud-divergence-val");
      this.divergenceBarEl = document.getElementById("hud-divergence-bar");
      this.badgeBehavioral = document.getElementById("badge-behavioral");
      this.badgeTemporal = document.getElementById("badge-temporal");
      this.badgeGenetic = document.getElementById("badge-genetic");
      this.btnOrganism = document.getElementById("btn-organism");
      this.btnSpeed = document.getElementById("btn-speed");
      this.btnReconnect = document.getElementById("btn-reconnect");
      this.btnArchive = document.getElementById("btn-archive");
      this.archiveCountEl = document.getElementById("archive-count");
      this.btnMute = document.getElementById("btn-mute");
      this.barrierModeReadout = document.getElementById("barrier-mode-readout");
      this.barrierButtons = {
        none: document.getElementById("btn-barrier-none"),
        canyon: document.getElementById("btn-barrier-canyon"),
        river: document.getElementById("btn-barrier-river"),
        sympatric: document.getElementById("btn-barrier-sympatric")
      };
      this.sliderBarrier = document.getElementById("slider-barrier");
      this.sliderBarrierVal = document.getElementById("slider-barrier-val");
      this.westTraitTag = document.getElementById("west-trait-tag");
      this.eastTraitTag = document.getElementById("east-trait-tag");
      this.climateButtons = Array.from(
        document.querySelectorAll("button[data-side][data-climate]")
      );
      this.cladogramCanvas = document.getElementById("cladogram-canvas");
      this.cladogramCtx = this.cladogramCanvas.getContext("2d");
      this.cladogramStatus = document.getElementById("cladogram-status");
      this.eventBanner = document.getElementById("event-banner");
      this.modalArchive = document.getElementById("modal-archive");
      this.archiveGrid = document.getElementById("archive-grid");
      this.modalMutation = document.getElementById("modal-mutation");
      this.speciationSummary = document.getElementById("speciation-summary");
      this.mutationChoices = document.getElementById("mutation-choices");
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.callbacks.onStartGame();
      });
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.callbacks.onStartGame();
        }
      });
      ["none", "canyon", "river", "sympatric"].forEach((type) => {
        this.barrierButtons[type].addEventListener("click", () => {
          this.callbacks.onSelectBarrier(type);
        });
      });
      this.sliderBarrier.addEventListener("input", () => {
        const val = Number(this.sliderBarrier.value) / 100;
        this.callbacks.onBarrierSlider(val);
      });
      this.climateButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const side = btn.dataset.side;
          const climate = btn.dataset.climate;
          this.callbacks.onSelectClimate(side, climate);
        });
      });
      this.btnOrganism.addEventListener("click", () => {
        this.callbacks.onToggleOrganism();
      });
      this.btnSpeed.addEventListener("click", () => {
        this.callbacks.onToggleSpeed();
      });
      this.btnReconnect.addEventListener("click", () => {
        this.callbacks.onTestReconnection();
      });
      this.btnArchive.addEventListener("click", () => {
        this.modalArchive.classList.remove("hidden");
      });
      document.getElementById("btn-close-archive").addEventListener("click", () => {
        this.modalArchive.classList.add("hidden");
      });
      this.modalArchive.addEventListener("click", (e) => {
        if (e.target === this.modalArchive) {
          this.modalArchive.classList.add("hidden");
        }
      });
      document.getElementById("btn-close-mutation").addEventListener("click", () => {
        this.modalMutation.classList.add("hidden");
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.btnMute.textContent = muted ? "Muted" : "Audio On";
      });
    }
    setTitleVisible(visible) {
      if (visible) {
        this.titleOverlay.classList.remove("hidden");
        this.hudRoot.classList.add("hidden");
      } else {
        this.titleOverlay.classList.add("hidden");
        this.hudRoot.classList.remove("hidden");
      }
    }
    showBanner(message, tone = "info", durationMs = 4200) {
      this.eventBanner.textContent = message;
      this.eventBanner.className = `event-banner visible ${tone === "info" ? "" : tone}`;
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.eventBanner.classList.remove("visible");
      }, durationMs);
    }
    renderArchive(entries) {
      this.archiveCountEl.textContent = String(entries.length);
      if (entries.length === 0) {
        this.archiveGrid.innerHTML = `
        <div class="archive-card" style="grid-column: 1 / -1;">
          <div class="species-binomial">No cataloged species yet</div>
          <div class="species-desc">
            Raise a Canyon or River barrier (or activate Song Shift), contrast the West and East climates, wait until Divergence reaches 75%+, then click <strong>Test Reconnection</strong>!
          </div>
        </div>
      `;
        return;
      }
      this.archiveGrid.innerHTML = entries.map(
        (e) => `
      <div class="archive-card">
        <div class="species-binomial">${e.westSpeciesName} &amp; ${e.eastSpeciesName}</div>
        <div class="species-meta">${e.millenniaTaken} kyr \u2022 ${e.barrierUsed.toUpperCase()} \u2022 ${e.dominantIsolation} Isolation</div>
        <div class="species-desc">
          <strong>West:</strong> ${e.westCommonName} (${e.westClimate})<br/>
          <strong>East:</strong> ${e.eastCommonName} (${e.eastClimate})
          ${e.radicalMutationName ? `<br/><strong>Radical Mutation:</strong> ${e.radicalMutationName}` : ""}
          ${e.dominoEffect ? `<br/><strong>Ecosystem Domino:</strong> ${e.dominoEffect}` : ""}
        </div>
      </div>
    `
      ).join("");
    }
    openRadicalMutationModal(entry, organism) {
      this.speciationSummary.innerHTML = `
      <strong>${entry.westSpeciesName}</strong> (${entry.westCommonName}) and
      <strong>${entry.eastSpeciesName}</strong> (${entry.eastCommonName}) diverged over
      <strong>${entry.millenniaTaken} kyr</strong> via <strong>${entry.dominantIsolation} Isolation</strong>.
      Both have been cataloged in your Museum Archive!
    `;
      const choices = RADICAL_MUTATIONS.filter((m) => m.organism === organism);
      this.mutationChoices.innerHTML = "";
      choices.forEach((mut) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "mutation-card";
        card.innerHTML = `
        <div class="mutation-name">${mut.name}</div>
        <div class="species-desc">${mut.description}</div>
        <div class="mutation-effect">Domino: ${mut.dominoTitle}</div>
      `;
        card.addEventListener("click", () => {
          this.modalMutation.classList.add("hidden");
          this.callbacks.onSelectMutation(mut.id);
        });
        this.mutationChoices.appendChild(card);
      });
      this.modalMutation.classList.remove("hidden");
    }
    update(snap) {
      this.millenniaEl.textContent = `${Math.floor(snap.millennia)} kyr`;
      const gf = Math.round(snap.geneFlow);
      this.geneFlowValEl.textContent = `${gf}%`;
      this.geneFlowBarEl.style.width = `${gf}%`;
      const div = Math.round(snap.divergence);
      this.divergenceValEl.textContent = `${div}%`;
      this.divergenceBarEl.style.width = `${div}%`;
      this.updateBadge(this.badgeBehavioral, snap.isolation.behavioral);
      this.updateBadge(this.badgeTemporal, snap.isolation.temporal);
      this.updateBadge(this.badgeGenetic, snap.isolation.genetic);
      this.btnOrganism.textContent = snap.organism === "squirrel" ? "Squirrels" : "Cichlids";
      this.btnSpeed.textContent = snap.paused ? "Paused" : `${snap.timeScale}x`;
      const ready = !snap.speciated && (snap.divergence >= 75 || snap.isolation.behavioral >= 80 || snap.isolation.temporal >= 80 || snap.isolation.genetic >= 80);
      this.btnReconnect.textContent = snap.reconnecting ? "Testing Contact..." : snap.speciated ? "New Valley Split" : "Test Reconnection";
      this.btnReconnect.classList.toggle("ready-pulse", ready);
      const modeNames = {
        none: "Open Valley",
        canyon: "Tectonic Canyon",
        river: "River Barrier",
        sympatric: "Sympatric Song Shift"
      };
      this.barrierModeReadout.textContent = modeNames[snap.barrierType];
      ["none", "canyon", "river", "sympatric"].forEach((t) => {
        const btn = this.barrierButtons[t];
        btn.classList.remove("active", "river-active", "alpine-active");
        if (snap.barrierType === t) {
          if (t === "river") btn.classList.add("river-active");
          else if (t === "sympatric") btn.classList.add("alpine-active");
          else btn.classList.add("active");
        }
      });
      const pct = Math.round(snap.barrierStrength * 100);
      if (document.activeElement !== this.sliderBarrier) {
        this.sliderBarrier.value = String(pct);
      }
      this.sliderBarrierVal.textContent = `${pct}%`;
      this.climateButtons.forEach((btn) => {
        const side = btn.dataset.side;
        const climate = btn.dataset.climate;
        const active = (side === "west" ? snap.west.climate : snap.east.climate) === climate;
        btn.classList.toggle("active", active && climate !== "alpine");
        btn.classList.toggle("alpine-active", active && climate === "alpine");
      });
      this.westTraitTag.textContent = this.formatTraitTag(snap.west.morphAxis, snap.organism);
      this.eastTraitTag.textContent = this.formatTraitTag(snap.east.morphAxis, snap.organism);
      this.cladogramStatus.textContent = snap.speciated ? "2 Species" : snap.divergence >= 50 ? "Diverging" : "1 Species";
      this.drawCladogram(snap);
    }
    formatTraitTag(morphAxis, organism) {
      if (organism === "squirrel") {
        if (morphAxis < -0.35) return "Mesa Tuft-Ear";
        if (morphAxis > 0.35) return "Alpine Plume-Tail";
        return "Ancestral Valley";
      } else {
        if (morphAxis < -0.35) return "Crimson Shallow";
        if (morphAxis > 0.35) return "Cobalt Deep";
        return "Ancestral Basin";
      }
    }
    updateBadge(el, value) {
      const pct = Math.round(value);
      const pctSpan = el.querySelector(".iso-pct");
      if (pctSpan) pctSpan.textContent = `${pct}%`;
      el.classList.toggle("complete", pct >= 80);
      el.classList.toggle("active", pct >= 35 && pct < 80);
    }
    drawCladogram(snap) {
      const ctx = this.cladogramCtx;
      if (!ctx) return;
      const w = this.cladogramCanvas.width;
      const h = this.cladogramCanvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(235, 206, 158, 0.12)";
      ctx.lineWidth = 1;
      for (let x = 40; x < w; x += 55) {
        ctx.beginPath();
        ctx.moveTo(x, 4);
        ctx.lineTo(x, h - 4);
        ctx.stroke();
      }
      const history = snap.lineageHistory;
      if (history.length === 0) return;
      const midY = h * 0.5;
      const maxSpread = h * 0.36;
      const padX = 14;
      const usableW = w - padX * 2;
      const drawBranch = (dir, color) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        history.forEach((pt, idx) => {
          const x = padX + (history.length === 1 ? 0 : idx / (history.length - 1) * usableW);
          const spread = pt.divergence / 100 * maxSpread;
          const y = midY + dir * spread;
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
        const last = history[history.length - 1];
        const lx = padX + (history.length === 1 ? 0 : usableW);
        const ly = midY + dir * (last.divergence / 100 * maxSpread);
        ctx.fillStyle = snap.speciated ? "#7ef2b2" : color;
        ctx.beginPath();
        ctx.arc(lx, ly, snap.speciated ? 4.5 : 3.2, 0, Math.PI * 2);
        ctx.fill();
      };
      drawBranch(-1, "#f0a848");
      drawBranch(1, "#58d9c7");
      if (snap.geneFlow > 25 && !snap.speciated && history.length > 2) {
        ctx.strokeStyle = "rgba(242, 209, 121, 0.35)";
        ctx.lineWidth = 1;
        for (let i = 1; i < history.length; i += Math.max(1, Math.floor(history.length / 6))) {
          const pt = history[i];
          if (pt.geneFlow < 25) continue;
          const x = padX + i / (history.length - 1) * usableW;
          const spread = pt.divergence / 100 * maxSpread;
          ctx.beginPath();
          ctx.moveTo(x, midY - spread);
          ctx.lineTo(x, midY + spread);
          ctx.stroke();
        }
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
  var ARCHIVE_STORAGE_KEY = "canyon_divergence_archive_v1";
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sim = new EvolutionSim();
    const soundscape = new Soundscape();
    void soundscape.preload();
    const savedArchive = await loadState(ARCHIVE_STORAGE_KEY, []);
    if (Array.isArray(savedArchive)) {
      sim.catalog = savedArchive.filter((e) => e && typeof e.westSpeciesName === "string");
    }
    const valleyScene = new ValleyScene();
    let hud;
    const persistArchive = () => {
      void saveState(ARCHIVE_STORAGE_KEY, sim.catalog.slice(0, 24));
    };
    registerAutoSave(() => ({ [ARCHIVE_STORAGE_KEY]: sim.catalog.slice(0, 24) }), {
      intervalMs: 15e3
    });
    const startGame = () => {
      soundscape.unlockAndStartBgm();
      soundscape.playClick();
      sim.screen = "playing";
      hud.setTitleVisible(false);
      hud.showBanner(
        "Raise a Canyon or River barrier (or drag the center handle \u21C5) and contrast West/East climates to cut gene flow!",
        "info",
        5500
      );
      syncWindowState();
    };
    const selectBarrier = (type) => {
      soundscape.unlockAndStartBgm();
      sim.setBarrier(type, type === "none" ? 0 : Math.max(0.85, sim.barrierStrength));
      soundscape.playBarrierSound(type);
      if (type === "canyon") {
        hud.showBanner("Tectonic Canyon rising \u2014 Allopatric isolation cutting gene flow!", "info", 3e3);
      } else if (type === "river") {
        hud.showBanner("River Channel carved \u2014 Valley populations separated by rushing current!", "info", 3e3);
      } else if (type === "sympatric") {
        hud.showBanner("Sympatric Song & Season Shift active \u2014 Assortative mating driving divergence!", "info", 3400);
      } else {
        hud.showBanner("Barrier lowered \u2014 Valley open for gene flow.", "warning", 2800);
      }
      hud.update(sim.getSnapshot());
      syncWindowState();
    };
    const selectClimate = (side, climate) => {
      soundscape.unlockAndStartBgm();
      soundscape.playClick();
      sim.setClimate(side, climate);
      hud.update(sim.getSnapshot());
      syncWindowState();
    };
    const triggerReconnection = () => {
      soundscape.unlockAndStartBgm();
      if (sim.speciated) {
        soundscape.playClick();
        sim.resetRun(sim.organism);
        sim.screen = "playing";
        hud.showBanner("New ancestral valley initialized! Try a different barrier or organism mode.", "info", 3500);
        hud.update(sim.getSnapshot());
        syncWindowState();
        return null;
      }
      soundscape.playBarrierSound("none");
      hud.showBanner("Reconnection Test: Barrier lowered \u2014 observing contact zone interbreeding...", "info", 2800);
      const res = sim.startReconnectionTest();
      hud.update(sim.getSnapshot());
      syncWindowState();
      return res;
    };
    hud = new HudController({
      onStartGame: startGame,
      onSelectBarrier: selectBarrier,
      onBarrierSlider: (strength) => {
        soundscape.unlockAndStartBgm();
        sim.setBarrierStrength(strength);
        soundscape.playBarrierSound(sim.barrierType);
        hud.update(sim.getSnapshot());
        syncWindowState();
      },
      onSelectClimate: selectClimate,
      onToggleOrganism: () => {
        soundscape.unlockAndStartBgm();
        soundscape.playClick();
        const next = sim.organism === "squirrel" ? "cichlid" : "squirrel";
        sim.resetRun(next);
        sim.screen = "playing";
        hud.showBanner(
          next === "cichlid" ? "Switched to Rift-Lake Cichlids \u2014 Watch courtship colors & fin shapes radiate!" : "Switched to Canyon Squirrels \u2014 Watch coat pigments, ear tufts & mating songs diverge!",
          "info",
          3600
        );
        hud.update(sim.getSnapshot());
        syncWindowState();
      },
      onToggleSpeed: () => {
        soundscape.unlockAndStartBgm();
        soundscape.playClick();
        sim.timeScale = sim.timeScale === 1 ? 3 : 1;
        hud.update(sim.getSnapshot());
      },
      onTestReconnection: triggerReconnection,
      onSelectMutation: (mutationId) => {
        const mut = sim.applyRadicalMutation(mutationId);
        if (mut) {
          soundscape.playMutationPop();
          valleyScene.triggerDominoBurst();
          hud.renderArchive(sim.catalog);
          persistArchive();
          hud.showBanner(`Ecosystem Domino: ${mut.dominoTitle} \u2014 ${mut.dominoEffect}`, "success", 6500);
          hud.update(sim.getSnapshot());
          syncWindowState();
        }
      },
      onToggleMute: () => soundscape.toggleMute()
    });
    hud.renderArchive(sim.catalog);
    sim.onMutationEvent = (_side, msg) => {
      soundscape.playMutationPop();
      hud.showBanner(msg, "info", 3400);
    };
    sim.onReconnectComplete = (result) => {
      soundscape.playReconnectionResult(result.speciated);
      if (result.speciated && result.entry) {
        valleyScene.triggerDominoBurst();
        hud.renderArchive(sim.catalog);
        persistArchive();
        hud.showBanner(result.reason, "success", 5500);
        hud.openRadicalMutationModal(result.entry, sim.organism);
      } else {
        hud.showBanner(result.reason, "warning", 5200);
      }
      hud.update(sim.getSnapshot());
      syncWindowState();
    };
    valleyScene.onBarrierDragged = () => {
      hud.update(sim.getSnapshot());
      syncWindowState();
    };
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#231912",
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
      scene: [valleyScene]
    });
    game.scene.start("ValleyScene", { sim, soundscape });
    let lastTime = performance.now();
    let hudAccum = 0;
    let gamepadCooldown = 0;
    const syncWindowState = () => {
      if (!window.game) return;
      window.game.state = {
        screen: sim.screen,
        score: Math.round(sim.score),
        lives: 1,
        player: { x: Math.round(window.innerWidth * 0.5), y: Math.round(window.innerHeight * 0.5) },
        millennia: Math.round(sim.millennia),
        geneFlow: Math.round(sim.geneFlow),
        divergence: Math.round(sim.divergence),
        speciated: sim.speciated,
        barrierType: sim.barrierType,
        barrierStrength: Number(sim.barrierStrength.toFixed(2)),
        organism: sim.organism
      };
    };
    const pollGamepad = (dt) => {
      gamepadCooldown -= dt;
      if (gamepadCooldown > 0 || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      for (const pad of pads) {
        if (!pad) continue;
        const ly = pad.axes[1] ?? 0;
        if (Math.abs(ly) > 0.35 && sim.screen === "playing") {
          sim.setBarrierStrength(sim.barrierStrength - ly * dt * 0.7);
          hud.update(sim.getSnapshot());
        }
        if (pad.buttons[0]?.pressed) {
          gamepadCooldown = 0.35;
          if (sim.screen === "title") startGame();
          else triggerReconnection();
        }
      }
    };
    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1e3, 0.05);
      lastTime = now;
      sim.step(dt);
      pollGamepad(dt);
      hudAccum += dt;
      if (hudAccum >= 0.1) {
        hudAccum = 0;
        hud.update(sim.getSnapshot());
        syncWindowState();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && sim.screen === "title") {
        startGame();
        return;
      }
      if (sim.screen !== "playing") return;
      if (e.key === "1") selectBarrier("none");
      else if (e.key === "2") selectBarrier("canyon");
      else if (e.key === "3") selectBarrier("river");
      else if (e.key === "4") selectBarrier("sympatric");
      else if (e.key === "r" || e.key === "R") triggerReconnection();
      else if (e.key === " ") {
        e.preventDefault();
        sim.timeScale = sim.timeScale === 1 ? 3 : 1;
        hud.update(sim.getSnapshot());
      }
    });
    window.game = {
      state: {
        screen: sim.screen,
        score: 0,
        lives: 1,
        player: { x: 640, y: 360 },
        millennia: 0,
        geneFlow: 100,
        divergence: 0,
        speciated: false,
        barrierType: "none",
        barrierStrength: 0,
        organism: "squirrel"
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        hud.update(sim.getSnapshot());
        syncWindowState();
      },
      pause() {
        sim.paused = true;
        hud.update(sim.getSnapshot());
      },
      resume() {
        sim.paused = false;
        hud.update(sim.getSnapshot());
      },
      startGame,
      setBarrier(type, strength) {
        sim.setBarrier(type, strength);
        hud.update(sim.getSnapshot());
        syncWindowState();
      },
      setClimate(side, climate) {
        sim.setClimate(side, climate);
        hud.update(sim.getSnapshot());
        syncWindowState();
      },
      testReconnection() {
        sim.startReconnectionTest();
        const result = sim.evaluateReconnectionNow();
        hud.update(sim.getSnapshot());
        syncWindowState();
        return result;
      }
    };
    syncWindowState();
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTNGN29wNS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NpbS9ldm9sdXRpb24udHMiLCAiLi4vc3JjL3NjZW5lcy9WYWxsZXlTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9zb3VuZHNjYXBlLnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBFdm9sdXRpb25TaW0gfSBmcm9tICcuL3NpbS9ldm9sdXRpb24nO1xuaW1wb3J0IHsgVmFsbGV5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9WYWxsZXlTY2VuZSc7XG5pbXBvcnQgeyBTb3VuZHNjYXBlIH0gZnJvbSAnLi9hdWRpby9zb3VuZHNjYXBlJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuaW1wb3J0IHR5cGUgeyBCYXJyaWVyVHlwZSwgQ2xpbWF0ZVR5cGUsIE11c2V1bUVudHJ5LCBWYWxsZXlTaWRlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMge1xuICAgIHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKG5hbWU6IHN0cmluZykgPT4gYW55IH07XG4gIH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5jb25zdCBBUkNISVZFX1NUT1JBR0VfS0VZID0gJ2Nhbnlvbl9kaXZlcmdlbmNlX2FyY2hpdmVfdjEnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayBncmFjZWZ1bGx5IGlmIGZvbnQgcmVhZHkgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHNpbSA9IG5ldyBFdm9sdXRpb25TaW0oKTtcbiAgY29uc3Qgc291bmRzY2FwZSA9IG5ldyBTb3VuZHNjYXBlKCk7XG4gIHZvaWQgc291bmRzY2FwZS5wcmVsb2FkKCk7XG5cbiAgLy8gSHlkcmF0ZSBwZXJzaXN0ZW50IE11c2V1bSBBcmNoaXZlXG4gIGNvbnN0IHNhdmVkQXJjaGl2ZSA9IGF3YWl0IGxvYWRTdGF0ZTxNdXNldW1FbnRyeVtdPihBUkNISVZFX1NUT1JBR0VfS0VZLCBbXSk7XG4gIGlmIChBcnJheS5pc0FycmF5KHNhdmVkQXJjaGl2ZSkpIHtcbiAgICBzaW0uY2F0YWxvZyA9IHNhdmVkQXJjaGl2ZS5maWx0ZXIoKGUpID0+IGUgJiYgdHlwZW9mIGUud2VzdFNwZWNpZXNOYW1lID09PSAnc3RyaW5nJyk7XG4gIH1cblxuICBjb25zdCB2YWxsZXlTY2VuZSA9IG5ldyBWYWxsZXlTY2VuZSgpO1xuICBsZXQgaHVkITogSHVkQ29udHJvbGxlcjtcblxuICBjb25zdCBwZXJzaXN0QXJjaGl2ZSA9ICgpOiB2b2lkID0+IHtcbiAgICB2b2lkIHNhdmVTdGF0ZShBUkNISVZFX1NUT1JBR0VfS0VZLCBzaW0uY2F0YWxvZy5zbGljZSgwLCAyNCkpO1xuICB9O1xuXG4gIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW0FSQ0hJVkVfU1RPUkFHRV9LRVldOiBzaW0uY2F0YWxvZy5zbGljZSgwLCAyNCkgfSksIHtcbiAgICBpbnRlcnZhbE1zOiAxNTAwMCxcbiAgfSk7XG5cbiAgY29uc3Qgc3RhcnRHYW1lID0gKCk6IHZvaWQgPT4ge1xuICAgIHNvdW5kc2NhcGUudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzb3VuZHNjYXBlLnBsYXlDbGljaygpO1xuICAgIHNpbS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgaHVkLnNldFRpdGxlVmlzaWJsZShmYWxzZSk7XG4gICAgaHVkLnNob3dCYW5uZXIoXG4gICAgICAnUmFpc2UgYSBDYW55b24gb3IgUml2ZXIgYmFycmllciAob3IgZHJhZyB0aGUgY2VudGVyIGhhbmRsZSBcdTIxQzUpIGFuZCBjb250cmFzdCBXZXN0L0Vhc3QgY2xpbWF0ZXMgdG8gY3V0IGdlbmUgZmxvdyEnLFxuICAgICAgJ2luZm8nLFxuICAgICAgNTUwMFxuICAgICk7XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gIH07XG5cbiAgY29uc3Qgc2VsZWN0QmFycmllciA9ICh0eXBlOiBCYXJyaWVyVHlwZSk6IHZvaWQgPT4ge1xuICAgIHNvdW5kc2NhcGUudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzaW0uc2V0QmFycmllcih0eXBlLCB0eXBlID09PSAnbm9uZScgPyAwIDogTWF0aC5tYXgoMC44NSwgc2ltLmJhcnJpZXJTdHJlbmd0aCkpO1xuICAgIHNvdW5kc2NhcGUucGxheUJhcnJpZXJTb3VuZCh0eXBlKTtcbiAgICBpZiAodHlwZSA9PT0gJ2NhbnlvbicpIHtcbiAgICAgIGh1ZC5zaG93QmFubmVyKCdUZWN0b25pYyBDYW55b24gcmlzaW5nIFx1MjAxNCBBbGxvcGF0cmljIGlzb2xhdGlvbiBjdXR0aW5nIGdlbmUgZmxvdyEnLCAnaW5mbycsIDMwMDApO1xuICAgIH0gZWxzZSBpZiAodHlwZSA9PT0gJ3JpdmVyJykge1xuICAgICAgaHVkLnNob3dCYW5uZXIoJ1JpdmVyIENoYW5uZWwgY2FydmVkIFx1MjAxNCBWYWxsZXkgcG9wdWxhdGlvbnMgc2VwYXJhdGVkIGJ5IHJ1c2hpbmcgY3VycmVudCEnLCAnaW5mbycsIDMwMDApO1xuICAgIH0gZWxzZSBpZiAodHlwZSA9PT0gJ3N5bXBhdHJpYycpIHtcbiAgICAgIGh1ZC5zaG93QmFubmVyKCdTeW1wYXRyaWMgU29uZyAmIFNlYXNvbiBTaGlmdCBhY3RpdmUgXHUyMDE0IEFzc29ydGF0aXZlIG1hdGluZyBkcml2aW5nIGRpdmVyZ2VuY2UhJywgJ2luZm8nLCAzNDAwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgaHVkLnNob3dCYW5uZXIoJ0JhcnJpZXIgbG93ZXJlZCBcdTIwMTQgVmFsbGV5IG9wZW4gZm9yIGdlbmUgZmxvdy4nLCAnd2FybmluZycsIDI4MDApO1xuICAgIH1cbiAgICBodWQudXBkYXRlKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgfTtcblxuICBjb25zdCBzZWxlY3RDbGltYXRlID0gKHNpZGU6IFZhbGxleVNpZGUsIGNsaW1hdGU6IENsaW1hdGVUeXBlKTogdm9pZCA9PiB7XG4gICAgc291bmRzY2FwZS51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHNvdW5kc2NhcGUucGxheUNsaWNrKCk7XG4gICAgc2ltLnNldENsaW1hdGUoc2lkZSwgY2xpbWF0ZSk7XG4gICAgaHVkLnVwZGF0ZShzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gIH07XG5cbiAgY29uc3QgdHJpZ2dlclJlY29ubmVjdGlvbiA9ICgpID0+IHtcbiAgICBzb3VuZHNjYXBlLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHNpbS5zcGVjaWF0ZWQpIHtcbiAgICAgIC8vIFN0YXJ0IGEgZnJlc2ggdmFsbGV5IHNwbGl0IHdoaWxlIGtlZXBpbmcgdGhlIE11c2V1bSBBcmNoaXZlIVxuICAgICAgc291bmRzY2FwZS5wbGF5Q2xpY2soKTtcbiAgICAgIHNpbS5yZXNldFJ1bihzaW0ub3JnYW5pc20pO1xuICAgICAgc2ltLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIGh1ZC5zaG93QmFubmVyKCdOZXcgYW5jZXN0cmFsIHZhbGxleSBpbml0aWFsaXplZCEgVHJ5IGEgZGlmZmVyZW50IGJhcnJpZXIgb3Igb3JnYW5pc20gbW9kZS4nLCAnaW5mbycsIDM1MDApO1xuICAgICAgaHVkLnVwZGF0ZShzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgICBzb3VuZHNjYXBlLnBsYXlCYXJyaWVyU291bmQoJ25vbmUnKTtcbiAgICBodWQuc2hvd0Jhbm5lcignUmVjb25uZWN0aW9uIFRlc3Q6IEJhcnJpZXIgbG93ZXJlZCBcdTIwMTQgb2JzZXJ2aW5nIGNvbnRhY3Qgem9uZSBpbnRlcmJyZWVkaW5nLi4uJywgJ2luZm8nLCAyODAwKTtcbiAgICBjb25zdCByZXMgPSBzaW0uc3RhcnRSZWNvbm5lY3Rpb25UZXN0KCk7XG4gICAgaHVkLnVwZGF0ZShzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgcmV0dXJuIHJlcztcbiAgfTtcblxuICBodWQgPSBuZXcgSHVkQ29udHJvbGxlcih7XG4gICAgb25TdGFydEdhbWU6IHN0YXJ0R2FtZSxcbiAgICBvblNlbGVjdEJhcnJpZXI6IHNlbGVjdEJhcnJpZXIsXG4gICAgb25CYXJyaWVyU2xpZGVyOiAoc3RyZW5ndGgpID0+IHtcbiAgICAgIHNvdW5kc2NhcGUudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNpbS5zZXRCYXJyaWVyU3RyZW5ndGgoc3RyZW5ndGgpO1xuICAgICAgc291bmRzY2FwZS5wbGF5QmFycmllclNvdW5kKHNpbS5iYXJyaWVyVHlwZSk7XG4gICAgICBodWQudXBkYXRlKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgb25TZWxlY3RDbGltYXRlOiBzZWxlY3RDbGltYXRlLFxuICAgIG9uVG9nZ2xlT3JnYW5pc206ICgpID0+IHtcbiAgICAgIHNvdW5kc2NhcGUudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNvdW5kc2NhcGUucGxheUNsaWNrKCk7XG4gICAgICBjb25zdCBuZXh0ID0gc2ltLm9yZ2FuaXNtID09PSAnc3F1aXJyZWwnID8gJ2NpY2hsaWQnIDogJ3NxdWlycmVsJztcbiAgICAgIHNpbS5yZXNldFJ1bihuZXh0KTtcbiAgICAgIHNpbS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICBodWQuc2hvd0Jhbm5lcihcbiAgICAgICAgbmV4dCA9PT0gJ2NpY2hsaWQnXG4gICAgICAgICAgPyAnU3dpdGNoZWQgdG8gUmlmdC1MYWtlIENpY2hsaWRzIFx1MjAxNCBXYXRjaCBjb3VydHNoaXAgY29sb3JzICYgZmluIHNoYXBlcyByYWRpYXRlISdcbiAgICAgICAgICA6ICdTd2l0Y2hlZCB0byBDYW55b24gU3F1aXJyZWxzIFx1MjAxNCBXYXRjaCBjb2F0IHBpZ21lbnRzLCBlYXIgdHVmdHMgJiBtYXRpbmcgc29uZ3MgZGl2ZXJnZSEnLFxuICAgICAgICAnaW5mbycsXG4gICAgICAgIDM2MDBcbiAgICAgICk7XG4gICAgICBodWQudXBkYXRlKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVTcGVlZDogKCkgPT4ge1xuICAgICAgc291bmRzY2FwZS51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmRzY2FwZS5wbGF5Q2xpY2soKTtcbiAgICAgIHNpbS50aW1lU2NhbGUgPSBzaW0udGltZVNjYWxlID09PSAxID8gMyA6IDE7XG4gICAgICBodWQudXBkYXRlKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9LFxuICAgIG9uVGVzdFJlY29ubmVjdGlvbjogdHJpZ2dlclJlY29ubmVjdGlvbixcbiAgICBvblNlbGVjdE11dGF0aW9uOiAobXV0YXRpb25JZCkgPT4ge1xuICAgICAgY29uc3QgbXV0ID0gc2ltLmFwcGx5UmFkaWNhbE11dGF0aW9uKG11dGF0aW9uSWQpO1xuICAgICAgaWYgKG11dCkge1xuICAgICAgICBzb3VuZHNjYXBlLnBsYXlNdXRhdGlvblBvcCgpO1xuICAgICAgICB2YWxsZXlTY2VuZS50cmlnZ2VyRG9taW5vQnVyc3QoKTtcbiAgICAgICAgaHVkLnJlbmRlckFyY2hpdmUoc2ltLmNhdGFsb2cpO1xuICAgICAgICBwZXJzaXN0QXJjaGl2ZSgpO1xuICAgICAgICBodWQuc2hvd0Jhbm5lcihgRWNvc3lzdGVtIERvbWlubzogJHttdXQuZG9taW5vVGl0bGV9IFx1MjAxNCAke211dC5kb21pbm9FZmZlY3R9YCwgJ3N1Y2Nlc3MnLCA2NTAwKTtcbiAgICAgICAgaHVkLnVwZGF0ZShzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiBzb3VuZHNjYXBlLnRvZ2dsZU11dGUoKSxcbiAgfSk7XG5cbiAgaHVkLnJlbmRlckFyY2hpdmUoc2ltLmNhdGFsb2cpO1xuXG4gIHNpbS5vbk11dGF0aW9uRXZlbnQgPSAoX3NpZGUsIG1zZykgPT4ge1xuICAgIHNvdW5kc2NhcGUucGxheU11dGF0aW9uUG9wKCk7XG4gICAgaHVkLnNob3dCYW5uZXIobXNnLCAnaW5mbycsIDM0MDApO1xuICB9O1xuXG4gIHNpbS5vblJlY29ubmVjdENvbXBsZXRlID0gKHJlc3VsdCkgPT4ge1xuICAgIHNvdW5kc2NhcGUucGxheVJlY29ubmVjdGlvblJlc3VsdChyZXN1bHQuc3BlY2lhdGVkKTtcbiAgICBpZiAocmVzdWx0LnNwZWNpYXRlZCAmJiByZXN1bHQuZW50cnkpIHtcbiAgICAgIHZhbGxleVNjZW5lLnRyaWdnZXJEb21pbm9CdXJzdCgpO1xuICAgICAgaHVkLnJlbmRlckFyY2hpdmUoc2ltLmNhdGFsb2cpO1xuICAgICAgcGVyc2lzdEFyY2hpdmUoKTtcbiAgICAgIGh1ZC5zaG93QmFubmVyKHJlc3VsdC5yZWFzb24sICdzdWNjZXNzJywgNTUwMCk7XG4gICAgICBodWQub3BlblJhZGljYWxNdXRhdGlvbk1vZGFsKHJlc3VsdC5lbnRyeSwgc2ltLm9yZ2FuaXNtKTtcbiAgICB9IGVsc2Uge1xuICAgICAgaHVkLnNob3dCYW5uZXIocmVzdWx0LnJlYXNvbiwgJ3dhcm5pbmcnLCA1MjAwKTtcbiAgICB9XG4gICAgaHVkLnVwZGF0ZShzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gIH07XG5cbiAgdmFsbGV5U2NlbmUub25CYXJyaWVyRHJhZ2dlZCA9ICgpID0+IHtcbiAgICBodWQudXBkYXRlKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMyMzE5MTInLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0LFxuICAgIH0sXG4gICAgc2NlbmU6IFt2YWxsZXlTY2VuZV0sXG4gIH0pO1xuXG4gIGdhbWUuc2NlbmUuc3RhcnQoJ1ZhbGxleVNjZW5lJywgeyBzaW0sIHNvdW5kc2NhcGUgfSk7XG5cbiAgLy8gRml4ZWQtdGltZXN0ZXAgc2ltdWxhdGlvbiAmIEhVRCB0aWNrIHN5bmNlZCB3aXRoIHJlcXVlc3RBbmltYXRpb25GcmFtZVxuICBsZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgbGV0IGh1ZEFjY3VtID0gMDtcbiAgbGV0IGdhbWVwYWRDb29sZG93biA9IDA7XG5cbiAgY29uc3Qgc3luY1dpbmRvd1N0YXRlID0gKCk6IHZvaWQgPT4ge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogc2ltLnNjcmVlbixcbiAgICAgIHNjb3JlOiBNYXRoLnJvdW5kKHNpbS5zY29yZSksXG4gICAgICBsaXZlczogMSxcbiAgICAgIHBsYXllcjogeyB4OiBNYXRoLnJvdW5kKHdpbmRvdy5pbm5lcldpZHRoICogMC41KSwgeTogTWF0aC5yb3VuZCh3aW5kb3cuaW5uZXJIZWlnaHQgKiAwLjUpIH0sXG4gICAgICBtaWxsZW5uaWE6IE1hdGgucm91bmQoc2ltLm1pbGxlbm5pYSksXG4gICAgICBnZW5lRmxvdzogTWF0aC5yb3VuZChzaW0uZ2VuZUZsb3cpLFxuICAgICAgZGl2ZXJnZW5jZTogTWF0aC5yb3VuZChzaW0uZGl2ZXJnZW5jZSksXG4gICAgICBzcGVjaWF0ZWQ6IHNpbS5zcGVjaWF0ZWQsXG4gICAgICBiYXJyaWVyVHlwZTogc2ltLmJhcnJpZXJUeXBlLFxuICAgICAgYmFycmllclN0cmVuZ3RoOiBOdW1iZXIoc2ltLmJhcnJpZXJTdHJlbmd0aC50b0ZpeGVkKDIpKSxcbiAgICAgIG9yZ2FuaXNtOiBzaW0ub3JnYW5pc20sXG4gICAgfTtcbiAgfTtcblxuICBjb25zdCBwb2xsR2FtZXBhZCA9IChkdDogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgZ2FtZXBhZENvb2xkb3duIC09IGR0O1xuICAgIGlmIChnYW1lcGFkQ29vbGRvd24gPiAwIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgZm9yIChjb25zdCBwYWQgb2YgcGFkcykge1xuICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgbHkgPSBwYWQuYXhlc1sxXSA/PyAwO1xuICAgICAgaWYgKE1hdGguYWJzKGx5KSA+IDAuMzUgJiYgc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHNpbS5zZXRCYXJyaWVyU3RyZW5ndGgoc2ltLmJhcnJpZXJTdHJlbmd0aCAtIGx5ICogZHQgKiAwLjcpO1xuICAgICAgICBodWQudXBkYXRlKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIH1cbiAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkge1xuICAgICAgICBnYW1lcGFkQ29vbGRvd24gPSAwLjM1O1xuICAgICAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJykgc3RhcnRHYW1lKCk7XG4gICAgICAgIGVsc2UgdHJpZ2dlclJlY29ubmVjdGlvbigpO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICBjb25zdCB0aWNrID0gKG5vdzogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigobm93IC0gbGFzdFRpbWUpIC8gMTAwMCwgMC4wNSk7XG4gICAgbGFzdFRpbWUgPSBub3c7XG5cbiAgICBzaW0uc3RlcChkdCk7XG4gICAgcG9sbEdhbWVwYWQoZHQpO1xuXG4gICAgaHVkQWNjdW0gKz0gZHQ7XG4gICAgaWYgKGh1ZEFjY3VtID49IDAuMSkge1xuICAgICAgaHVkQWNjdW0gPSAwO1xuICAgICAgaHVkLnVwZGF0ZShzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9XG5cbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyAmJiBzaW0uc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBzdGFydEdhbWUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmIChlLmtleSA9PT0gJzEnKSBzZWxlY3RCYXJyaWVyKCdub25lJyk7XG4gICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgc2VsZWN0QmFycmllcignY2FueW9uJyk7XG4gICAgZWxzZSBpZiAoZS5rZXkgPT09ICczJykgc2VsZWN0QmFycmllcigncml2ZXInKTtcbiAgICBlbHNlIGlmIChlLmtleSA9PT0gJzQnKSBzZWxlY3RCYXJyaWVyKCdzeW1wYXRyaWMnKTtcbiAgICBlbHNlIGlmIChlLmtleSA9PT0gJ3InIHx8IGUua2V5ID09PSAnUicpIHRyaWdnZXJSZWNvbm5lY3Rpb24oKTtcbiAgICBlbHNlIGlmIChlLmtleSA9PT0gJyAnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzaW0udGltZVNjYWxlID0gc2ltLnRpbWVTY2FsZSA9PT0gMSA/IDMgOiAxO1xuICAgICAgaHVkLnVwZGF0ZShzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBFeHBvc2UgdHlwZWQgd2luZG93LmdhbWUgaGFuZGxlIGZvciBkZXRlcm1pbmlzdGljIHRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIHN0YXRlOiB7XG4gICAgICBzY3JlZW46IHNpbS5zY3JlZW4sXG4gICAgICBzY29yZTogMCxcbiAgICAgIGxpdmVzOiAxLFxuICAgICAgcGxheWVyOiB7IHg6IDY0MCwgeTogMzYwIH0sXG4gICAgICBtaWxsZW5uaWE6IDAsXG4gICAgICBnZW5lRmxvdzogMTAwLFxuICAgICAgZGl2ZXJnZW5jZTogMCxcbiAgICAgIHNwZWNpYXRlZDogZmFsc2UsXG4gICAgICBiYXJyaWVyVHlwZTogJ25vbmUnLFxuICAgICAgYmFycmllclN0cmVuZ3RoOiAwLFxuICAgICAgb3JnYW5pc206ICdzcXVpcnJlbCcsXG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgaHVkLnVwZGF0ZShzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgICBodWQudXBkYXRlKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIGh1ZC51cGRhdGUoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lLFxuICAgIHNldEJhcnJpZXIodHlwZTogQmFycmllclR5cGUsIHN0cmVuZ3RoPzogbnVtYmVyKSB7XG4gICAgICBzaW0uc2V0QmFycmllcih0eXBlLCBzdHJlbmd0aCk7XG4gICAgICBodWQudXBkYXRlKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgc2V0Q2xpbWF0ZShzaWRlOiBWYWxsZXlTaWRlLCBjbGltYXRlOiBDbGltYXRlVHlwZSkge1xuICAgICAgc2ltLnNldENsaW1hdGUoc2lkZSwgY2xpbWF0ZSk7XG4gICAgICBodWQudXBkYXRlKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgdGVzdFJlY29ubmVjdGlvbigpIHtcbiAgICAgIHNpbS5zdGFydFJlY29ubmVjdGlvblRlc3QoKTtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IHNpbS5ldmFsdWF0ZVJlY29ubmVjdGlvbk5vdygpO1xuICAgICAgaHVkLnVwZGF0ZShzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSxcbiAgfTtcblxuICBzeW5jV2luZG93U3RhdGUoKTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIEJhcnJpZXJUeXBlLFxuICBDbGltYXRlVHlwZSxcbiAgSXNvbGF0aW9uU2NvcmVzLFxuICBMaW5lYWdlU2FtcGxlLFxuICBNdXNldW1FbnRyeSxcbiAgT3JnYW5pc21Nb2RlLFxuICBQb3B1bGF0aW9uVHJhaXRzLFxuICBSYWRpY2FsTXV0YXRpb24sXG4gIFJlY29ubmVjdGlvblJlc3VsdCxcbiAgU2ltU25hcHNob3QsXG4gIFZhbGxleVNpZGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFJBRElDQUxfTVVUQVRJT05TOiBSYWRpY2FsTXV0YXRpb25bXSA9IFtcbiAge1xuICAgIGlkOiAnZ2xpZGluZ19wYXRhZ2l1bScsXG4gICAgbmFtZTogJ0dsaWRpbmcgUGF0YWdpdW0gTWVtYnJhbmUnLFxuICAgIG9yZ2FuaXNtOiAnc3F1aXJyZWwnLFxuICAgIGRlc2NyaXB0aW9uOiAnRnVycnkgd3Jpc3QtdG8tYW5rbGUgZ2xpZGluZyBmb2xkcyBhbGxvdyBkcmFtYXRpYyBsZWFwcyBhY3Jvc3MgY2FueW9uIHVwZHJhZnRzLicsXG4gICAgZG9taW5vVGl0bGU6ICdDYW5vcHkgUG9sbGluYXRvciBCb29tJyxcbiAgICBkb21pbm9FZmZlY3Q6ICdHbGlkaW5nIHNxdWlycmVscyBkaXNwZXJzZSBoaWdoLWNhbm9weSBwaW5lIGNvbmVzIGFjcm9zcyBjbGlmZiBsZWRnZXMsIHNwYXJraW5nIGEgdmVydGljYWwgZm9yZXN0IGJsb29tLicsXG4gICAgY29sb3JUaW50OiAweGZmZDU5YSxcbiAgICBzaXplQm9udXM6IDEuMTIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3VsdHJhc29uaWNfdHJpbGwnLFxuICAgIG5hbWU6ICdVbHRyYXNvbmljIENhbnlvbiBEdWV0JyxcbiAgICBvcmdhbmlzbTogJ3NxdWlycmVsJyxcbiAgICBkZXNjcmlwdGlvbjogJ0hpZ2gtZnJlcXVlbmN5IGFjb3VzdGljIGhhcm1vbmljcyBlY2hvIG9mZiBzYW5kc3RvbmUgd2FsbHMgdG8gd2FybiBraW4gb2YgaGF3a3MuJyxcbiAgICBkb21pbm9UaXRsZTogJ1JhcHRvciBOaWNoZSBTaGlmdCcsXG4gICAgZG9taW5vRWZmZWN0OiAnQ2FueW9uIGhhd2tzIGZhaWwgYW1idXNoIGh1bnRzIGFuZCBzaGlmdCBwcmV5IHRvd2FyZCBkZXNlcnQgcmVwdGlsZXMsIGxldHRpbmcgbWVhZG93IHdpbGRmbG93ZXJzIGZsb3VyaXNoLicsXG4gICAgY29sb3JUaW50OiAweDllZjBmZixcbiAgICBzaXplQm9udXM6IDEuMDQsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhY3R1c19hbGthbG9pZCcsXG4gICAgbmFtZTogJ0NhY3R1cyBBbGthbG9pZCBJbW11bml0eScsXG4gICAgb3JnYW5pc206ICdzcXVpcnJlbCcsXG4gICAgZGVzY3JpcHRpb246ICdTcGVjaWFsaXplZCBndXQgZW56eW1lcyB1bmxvY2sgdG94aWMgcHJpY2tseS1wZWFyIG5lY3RhciBhcyBhbiBleGNsdXNpdmUgZHJvdWdodCBmb29kLicsXG4gICAgZG9taW5vVGl0bGU6ICdEZXNlcnQgRmxvcmEgUmFkaWF0aW9uJyxcbiAgICBkb21pbm9FZmZlY3Q6ICdQcm90ZWN0ZWQgY2FjdHVzIGdyb3ZlcyBleHBhbmQgYWxvbmcgdGhlIG1lc2EgcmltLCBjcmVhdGluZyBjb29sIG1pY3JvLWhhYml0YXRzIGZvciBsaXphcmRzIGFuZCBpbnNlY3RzLicsXG4gICAgY29sb3JUaW50OiAweGZmOWY2ZSxcbiAgICBzaXplQm9udXM6IDEuMDgsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Jpb2x1bWluZXNjZW50X2NyZXN0JyxcbiAgICBuYW1lOiAnSXJpZGVzY2VudCBDb3VydHNoaXAgQ3Jlc3QnLFxuICAgIG9yZ2FuaXNtOiAnY2ljaGxpZCcsXG4gICAgZGVzY3JpcHRpb246ICdSZWZsZWN0aXZlIGd1YW5pbmUgc2NhbGVzIGZsYXNoIHJoeXRobWljIHVsdHJhdmlvbGV0IHB1bHNlcyBpbiBkZWVwIHR3aWxpZ2h0IHdhdGVycy4nLFxuICAgIGRvbWlub1RpdGxlOiAnVHdpbGlnaHQgUmVlZiBSYWRpYXRpb24nLFxuICAgIGRvbWlub0VmZmVjdDogJ0RlZXAtd2F0ZXIgY291cnRzaGlwIGRyaXZlcyByYXBpZCBjaWNobGlkIG5pY2hlIHBhcnRpdGlvbmluZyBhY3Jvc3Mgc3VubGl0IHNoYWxsb3dzIGFuZCByb2NreSBkZXB0aHMuJyxcbiAgICBjb2xvclRpbnQ6IDB4OGJlOGZmLFxuICAgIHNpemVCb251czogMS4xLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjcnVzaGluZ19waGFyeW5nZWFsJyxcbiAgICBuYW1lOiAnU2hlbGwtQ3J1c2hpbmcgUGhhcnluZ2VhbCBKYXcnLFxuICAgIG9yZ2FuaXNtOiAnY2ljaGxpZCcsXG4gICAgZGVzY3JpcHRpb246ICdSZWluZm9yY2VkIHRocm9hdCBqYXdzIGNyYWNrIGhhcmQgbGFrZSBzbmFpbHMgdW5yZWFjaGFibGUgYnkgYW5jZXN0cmFsIGNvdXNpbnMuJyxcbiAgICBkb21pbm9UaXRsZTogJ0FsZ2FsIEdyYXplciBDYXNjYWRlJyxcbiAgICBkb21pbm9FZmZlY3Q6ICdSZWR1Y2VkIHNuYWlsIGdyYXppbmcgYWxsb3dzIGx1c2ggc3VibWVyZ2VkIHJlZWQgbWVhZG93cyB0byBleHBhbmQgYW5kIGNsYXJpZnkgdGhlIGxha2Ugd2F0ZXIuJyxcbiAgICBjb2xvclRpbnQ6IDB4ZmZiMDc0LFxuICAgIHNpemVCb251czogMS4xNCxcbiAgfSxcbiAge1xuICAgIGlkOiAnbW91dGhicm9vZGluZ19ndWFyZCcsXG4gICAgbmFtZTogJ1ZvY2FsIE1vdXRoYnJvb2RpbmcgR3VhcmQnLFxuICAgIG9yZ2FuaXNtOiAnY2ljaGxpZCcsXG4gICAgZGVzY3JpcHRpb246ICdQYXJlbnRzIHNoZWx0ZXIgZnJ5IGluc2lkZSB0aGVpciBtb3V0aHMgd2hpbGUgaHVtbWluZyBsb3ctZnJlcXVlbmN5IHRlcnJpdG9yeSBwdWxzZXMuJyxcbiAgICBkb21pbm9UaXRsZTogJ1ByZWRhdG9yIFBpa2UgRGVjbGluZScsXG4gICAgZG9taW5vRWZmZWN0OiAnSGlnaCBmcnkgc3Vydml2YWwgcmVzaGFwZXMgdGhlIGxha2UgZm9vZCB3ZWIsIHN0YWJpbGl6aW5nIHBsYW5rdG9uIGJsb29tcyBhbmQgc2hvcmVsaW5lIHJlZWRzLicsXG4gICAgY29sb3JUaW50OiAweGMyYThmZixcbiAgICBzaXplQm9udXM6IDEuMDYsXG4gIH0sXG5dO1xuXG5mdW5jdGlvbiBjbGFtcCh2OiBudW1iZXIsIG1pbjogbnVtYmVyLCBtYXg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChtaW4sIE1hdGgubWluKG1heCwgdikpO1xufVxuXG5mdW5jdGlvbiBjcmVhdGVBbmNlc3RyYWxUcmFpdHMoKTogUG9wdWxhdGlvblRyYWl0cyB7XG4gIHJldHVybiB7XG4gICAgY2xpbWF0ZTogJ21lYWRvdycsXG4gICAgbW9ycGhBeGlzOiAwLFxuICAgIGJvZHlTaXplOiAxLjAsXG4gICAgY3Jlc3RTaXplOiAwLjI1LFxuICAgIHRhaWxWb2x1bWU6IDAuNSxcbiAgICBzb25nQmVhdHM6IDMuNSxcbiAgICBzb25nUGl0Y2g6IDEuMCxcbiAgICBicmVlZGluZ01vbnRoOiA0LjAsIC8vIEFwcmlsXG4gICAgZ2VuZXRpY1ZlY3RvcjogMCxcbiAgICBwcmVkYXRvclByZXNzdXJlOiAwLjIsXG4gICAgcmFkaWNhbE11dGF0aW9uSWQ6IG51bGwsXG4gIH07XG59XG5cbmZ1bmN0aW9uIGNpcmN1bGFyTW9udGhEaWZmKGE6IG51bWJlciwgYjogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgZGlmZiA9IE1hdGguYWJzKCgoYSAlIDEyKSArIDEyKSAlIDEyIC0gKChiICUgMTIpICsgMTIpICUgMTIpO1xuICByZXR1cm4gTWF0aC5taW4oZGlmZiwgMTIgLSBkaWZmKTtcbn1cblxuZXhwb3J0IGNsYXNzIEV2b2x1dGlvblNpbSB7XG4gIHB1YmxpYyBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHVibGljIG9yZ2FuaXNtOiBPcmdhbmlzbU1vZGUgPSAnc3F1aXJyZWwnO1xuICBwdWJsaWMgYmFycmllclR5cGU6IEJhcnJpZXJUeXBlID0gJ25vbmUnO1xuICBwdWJsaWMgYmFycmllclN0cmVuZ3RoID0gMDsgLy8gMC4uMVxuICBwdWJsaWMgbWlsbGVubmlhID0gMDtcbiAgcHVibGljIGdlbmVGbG93ID0gMTAwO1xuICBwdWJsaWMgZGl2ZXJnZW5jZSA9IDA7XG4gIHB1YmxpYyBpc29sYXRpb246IElzb2xhdGlvblNjb3JlcyA9IHsgYmVoYXZpb3JhbDogMCwgdGVtcG9yYWw6IDAsIGdlbmV0aWM6IDAgfTtcbiAgcHVibGljIHdlc3Q6IFBvcHVsYXRpb25UcmFpdHMgPSBjcmVhdGVBbmNlc3RyYWxUcmFpdHMoKTtcbiAgcHVibGljIGVhc3Q6IFBvcHVsYXRpb25UcmFpdHMgPSBjcmVhdGVBbmNlc3RyYWxUcmFpdHMoKTtcbiAgcHVibGljIHNwZWNpYXRlZCA9IGZhbHNlO1xuICBwdWJsaWMgcmVjb25uZWN0aW5nID0gZmFsc2U7XG4gIHB1YmxpYyByZWNvbm5lY3RUaW1lciA9IDA7XG4gIHB1YmxpYyB0aW1lU2NhbGUgPSAxO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBhY3RpdmVEb21pbm86IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgbGluZWFnZUhpc3Rvcnk6IExpbmVhZ2VTYW1wbGVbXSA9IFtdO1xuICBwdWJsaWMgY2F0YWxvZzogTXVzZXVtRW50cnlbXSA9IFtdO1xuXG4gIHByaXZhdGUgc2FtcGxlQWNjdW0gPSAwO1xuICBwcml2YXRlIG11dGF0aW9uQWNjdW0gPSAwO1xuICBwcml2YXRlIHByZVJlY29ubmVjdEJhcnJpZXI6IEJhcnJpZXJUeXBlID0gJ25vbmUnO1xuICBwcml2YXRlIHByZVJlY29ubmVjdFN0cmVuZ3RoID0gMDtcblxuICBwdWJsaWMgb25NdXRhdGlvbkV2ZW50PzogKHNpZGU6IFZhbGxleVNpZGUsIG1lc3NhZ2U6IHN0cmluZykgPT4gdm9pZDtcbiAgcHVibGljIG9uUmVjb25uZWN0Q29tcGxldGU/OiAocmVzdWx0OiBSZWNvbm5lY3Rpb25SZXN1bHQpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5yZXNldFJ1bignc3F1aXJyZWwnKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldFJ1bihvcmdhbmlzbTogT3JnYW5pc21Nb2RlID0gdGhpcy5vcmdhbmlzbSk6IHZvaWQge1xuICAgIHRoaXMub3JnYW5pc20gPSBvcmdhbmlzbTtcbiAgICB0aGlzLmJhcnJpZXJUeXBlID0gJ25vbmUnO1xuICAgIHRoaXMuYmFycmllclN0cmVuZ3RoID0gMDtcbiAgICB0aGlzLm1pbGxlbm5pYSA9IDA7XG4gICAgdGhpcy5nZW5lRmxvdyA9IDEwMDtcbiAgICB0aGlzLmRpdmVyZ2VuY2UgPSAwO1xuICAgIHRoaXMuaXNvbGF0aW9uID0geyBiZWhhdmlvcmFsOiAwLCB0ZW1wb3JhbDogMCwgZ2VuZXRpYzogMCB9O1xuICAgIHRoaXMud2VzdCA9IGNyZWF0ZUFuY2VzdHJhbFRyYWl0cygpO1xuICAgIHRoaXMuZWFzdCA9IGNyZWF0ZUFuY2VzdHJhbFRyYWl0cygpO1xuICAgIHRoaXMuc3BlY2lhdGVkID0gZmFsc2U7XG4gICAgdGhpcy5yZWNvbm5lY3RpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnJlY29ubmVjdFRpbWVyID0gMDtcbiAgICB0aGlzLmFjdGl2ZURvbWlubyA9IG51bGw7XG4gICAgdGhpcy5zYW1wbGVBY2N1bSA9IDA7XG4gICAgdGhpcy5tdXRhdGlvbkFjY3VtID0gMDtcbiAgICB0aGlzLmxpbmVhZ2VIaXN0b3J5ID0gW1xuICAgICAgeyBtaWxsZW5uaWE6IDAsIGRpdmVyZ2VuY2U6IDAsIGdlbmVGbG93OiAxMDAsIHNwZWNpYXRlZDogZmFsc2UgfSxcbiAgICBdO1xuICB9XG5cbiAgcHVibGljIHNldEJhcnJpZXIodHlwZTogQmFycmllclR5cGUsIHN0cmVuZ3RoPzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5iYXJyaWVyVHlwZSA9IHR5cGU7XG4gICAgaWYgKHR5cGUgPT09ICdub25lJykge1xuICAgICAgdGhpcy5iYXJyaWVyU3RyZW5ndGggPSAwO1xuICAgIH0gZWxzZSBpZiAodHlwZW9mIHN0cmVuZ3RoID09PSAnbnVtYmVyJykge1xuICAgICAgdGhpcy5iYXJyaWVyU3RyZW5ndGggPSBjbGFtcChzdHJlbmd0aCwgMCwgMSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmJhcnJpZXJTdHJlbmd0aCA8IDAuMjUpIHtcbiAgICAgIHRoaXMuYmFycmllclN0cmVuZ3RoID0gMC44NTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0QmFycmllclN0cmVuZ3RoKHN0cmVuZ3RoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmJhcnJpZXJTdHJlbmd0aCA9IGNsYW1wKHN0cmVuZ3RoLCAwLCAxKTtcbiAgICBpZiAodGhpcy5iYXJyaWVyU3RyZW5ndGggPD0gMC4wMikge1xuICAgICAgdGhpcy5iYXJyaWVyU3RyZW5ndGggPSAwO1xuICAgICAgdGhpcy5iYXJyaWVyVHlwZSA9ICdub25lJztcbiAgICB9IGVsc2UgaWYgKHRoaXMuYmFycmllclR5cGUgPT09ICdub25lJykge1xuICAgICAgdGhpcy5iYXJyaWVyVHlwZSA9ICdjYW55b24nO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRDbGltYXRlKHNpZGU6IFZhbGxleVNpZGUsIGNsaW1hdGU6IENsaW1hdGVUeXBlKTogdm9pZCB7XG4gICAgY29uc3QgcG9wID0gc2lkZSA9PT0gJ3dlc3QnID8gdGhpcy53ZXN0IDogdGhpcy5lYXN0O1xuICAgIHBvcC5jbGltYXRlID0gY2xpbWF0ZTtcbiAgICBwb3AucHJlZGF0b3JQcmVzc3VyZSA9IGNsaW1hdGUgPT09ICdhcmlkJyA/IDAuNjUgOiBjbGltYXRlID09PSAnYWxwaW5lJyA/IDAuNSA6IDAuMjU7XG4gIH1cblxuICBwdWJsaWMgYXBwbHlSYWRpY2FsTXV0YXRpb24obXV0YXRpb25JZDogc3RyaW5nKTogUmFkaWNhbE11dGF0aW9uIHwgbnVsbCB7XG4gICAgY29uc3QgbXV0ID0gUkFESUNBTF9NVVRBVElPTlMuZmluZCgobSkgPT4gbS5pZCA9PT0gbXV0YXRpb25JZCk7XG4gICAgaWYgKCFtdXQpIHJldHVybiBudWxsO1xuICAgIHRoaXMuZWFzdC5yYWRpY2FsTXV0YXRpb25JZCA9IG11dC5pZDtcbiAgICB0aGlzLmVhc3QuYm9keVNpemUgPSBjbGFtcCh0aGlzLmVhc3QuYm9keVNpemUgKiBtdXQuc2l6ZUJvbnVzLCAwLjg1LCAxLjMyKTtcbiAgICB0aGlzLmFjdGl2ZURvbWlubyA9IGAke211dC5kb21pbm9UaXRsZX06ICR7bXV0LmRvbWlub0VmZmVjdH1gO1xuICAgIHRoaXMuc2NvcmUgKz0gMjUwO1xuXG4gICAgLy8gQXR0YWNoIHRvIGxhdGVzdCBtdXNldW0gZW50cnkgaWYgcHJlc2VudFxuICAgIGlmICh0aGlzLmNhdGFsb2cubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5jYXRhbG9nWzBdLnJhZGljYWxNdXRhdGlvbk5hbWUgPSBtdXQubmFtZTtcbiAgICAgIHRoaXMuY2F0YWxvZ1swXS5kb21pbm9FZmZlY3QgPSB0aGlzLmFjdGl2ZURvbWlubztcbiAgICB9XG4gICAgcmV0dXJuIG11dDtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFJlY29ubmVjdGlvblRlc3QoKTogUmVjb25uZWN0aW9uUmVzdWx0IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMucmVjb25uZWN0aW5nKSByZXR1cm4gbnVsbDtcbiAgICB0aGlzLnByZVJlY29ubmVjdEJhcnJpZXIgPSB0aGlzLmJhcnJpZXJUeXBlO1xuICAgIHRoaXMucHJlUmVjb25uZWN0U3RyZW5ndGggPSB0aGlzLmJhcnJpZXJTdHJlbmd0aDtcbiAgICAvLyBMb3dlciBwaHlzaWNhbCBiYXJyaWVyIHNvIGJvdGggcG9wdWxhdGlvbnMgbWVldCBpbiB0aGUgY29udGFjdCB6b25lXG4gICAgdGhpcy5iYXJyaWVyVHlwZSA9ICdub25lJztcbiAgICB0aGlzLmJhcnJpZXJTdHJlbmd0aCA9IDA7XG4gICAgdGhpcy5yZWNvbm5lY3RpbmcgPSB0cnVlO1xuICAgIHRoaXMucmVjb25uZWN0VGltZXIgPSAyLjY7XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwdWJsaWMgZXZhbHVhdGVSZWNvbm5lY3Rpb25Ob3coKTogUmVjb25uZWN0aW9uUmVzdWx0IHtcbiAgICB0aGlzLnJlY29ubmVjdGluZyA9IGZhbHNlO1xuICAgIHRoaXMucmVjb25uZWN0VGltZXIgPSAwO1xuXG4gICAgY29uc3QgbWF4SXNvID0gTWF0aC5tYXgoXG4gICAgICB0aGlzLmlzb2xhdGlvbi5iZWhhdmlvcmFsLFxuICAgICAgdGhpcy5pc29sYXRpb24udGVtcG9yYWwsXG4gICAgICB0aGlzLmlzb2xhdGlvbi5nZW5ldGljXG4gICAgKTtcbiAgICBjb25zdCBkb21pbmFudElzb2xhdGlvbjogJ0JlaGF2aW9yYWwnIHwgJ1RlbXBvcmFsJyB8ICdHZW5ldGljJyA9XG4gICAgICB0aGlzLmlzb2xhdGlvbi5iZWhhdmlvcmFsID49IHRoaXMuaXNvbGF0aW9uLnRlbXBvcmFsICYmXG4gICAgICB0aGlzLmlzb2xhdGlvbi5iZWhhdmlvcmFsID49IHRoaXMuaXNvbGF0aW9uLmdlbmV0aWNcbiAgICAgICAgPyAnQmVoYXZpb3JhbCdcbiAgICAgICAgOiB0aGlzLmlzb2xhdGlvbi50ZW1wb3JhbCA+PSB0aGlzLmlzb2xhdGlvbi5nZW5ldGljXG4gICAgICAgICAgPyAnVGVtcG9yYWwnXG4gICAgICAgICAgOiAnR2VuZXRpYyc7XG5cbiAgICBjb25zdCBpc29sYXRlZEVub3VnaCA9IHRoaXMuZGl2ZXJnZW5jZSA+PSA3NSB8fCBtYXhJc28gPj0gODA7XG5cbiAgICBpZiAoaXNvbGF0ZWRFbm91Z2gpIHtcbiAgICAgIHRoaXMuc3BlY2lhdGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZ2VuZUZsb3cgPSAwO1xuICAgICAgdGhpcy5kaXZlcmdlbmNlID0gTWF0aC5tYXgodGhpcy5kaXZlcmdlbmNlLCAxMDApO1xuICAgICAgdGhpcy5zY29yZSArPSA1MDAgKyBNYXRoLnJvdW5kKHRoaXMuZGl2ZXJnZW5jZSAqIDUpO1xuXG4gICAgICBjb25zdCBlbnRyeSA9IHRoaXMuYnVpbGRNdXNldW1FbnRyeShkb21pbmFudElzb2xhdGlvbik7XG4gICAgICB0aGlzLmNhdGFsb2cudW5zaGlmdChlbnRyeSk7XG4gICAgICB0aGlzLmxpbmVhZ2VIaXN0b3J5LnB1c2goe1xuICAgICAgICBtaWxsZW5uaWE6IHRoaXMubWlsbGVubmlhLFxuICAgICAgICBkaXZlcmdlbmNlOiAxMDAsXG4gICAgICAgIGdlbmVGbG93OiAwLFxuICAgICAgICBzcGVjaWF0ZWQ6IHRydWUsXG4gICAgICB9KTtcblxuICAgICAgY29uc3QgcmVzdWx0OiBSZWNvbm5lY3Rpb25SZXN1bHQgPSB7XG4gICAgICAgIHNwZWNpYXRlZDogdHJ1ZSxcbiAgICAgICAgZG9taW5hbnRJc29sYXRpb24sXG4gICAgICAgIHJlYXNvbjogYFJlcHJvZHVjdGl2ZSBpc29sYXRpb24gY29uZmlybWVkIHZpYSAke2RvbWluYW50SXNvbGF0aW9ufSBpbmNvbXBhdGliaWxpdHkhIEV2ZW4gd2l0aG91dCBhIGJhcnJpZXIsIHRoZSB0d28gcG9wdWxhdGlvbnMgbm8gbG9uZ2VyIGludGVyYnJlZWQuYCxcbiAgICAgICAgZW50cnksXG4gICAgICB9O1xuICAgICAgdGhpcy5vblJlY29ubmVjdENvbXBsZXRlPy4ocmVzdWx0KTtcbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEludGVyYnJlZWRpbmcgcmVzdW1lcyBhbmQgaG9tb2dlbml6ZXMgdHJhaXRzXG4gICAgICB0aGlzLmdlbmVGbG93ID0gODU7XG4gICAgICB0aGlzLmRpdmVyZ2VuY2UgPSBNYXRoLm1heCg1LCB0aGlzLmRpdmVyZ2VuY2UgKiAwLjQ1KTtcbiAgICAgIHRoaXMuaXNvbGF0aW9uLmJlaGF2aW9yYWwgKj0gMC41O1xuICAgICAgdGhpcy5pc29sYXRpb24udGVtcG9yYWwgKj0gMC41O1xuICAgICAgdGhpcy5pc29sYXRpb24uZ2VuZXRpYyAqPSAwLjU1O1xuICAgICAgLy8gQmxlbmQgdHJhaXRzIGhhbGZ3YXkgYmFjayB0b3dhcmQgYXZlcmFnZVxuICAgICAgY29uc3QgYXZnTW9ycGggPSAodGhpcy53ZXN0Lm1vcnBoQXhpcyArIHRoaXMuZWFzdC5tb3JwaEF4aXMpICogMC41O1xuICAgICAgdGhpcy53ZXN0Lm1vcnBoQXhpcyA9IHRoaXMud2VzdC5tb3JwaEF4aXMgKiAwLjQ1ICsgYXZnTW9ycGggKiAwLjU1O1xuICAgICAgdGhpcy5lYXN0Lm1vcnBoQXhpcyA9IHRoaXMuZWFzdC5tb3JwaEF4aXMgKiAwLjQ1ICsgYXZnTW9ycGggKiAwLjU1O1xuICAgICAgY29uc3QgYXZnQmVhdHMgPSAodGhpcy53ZXN0LnNvbmdCZWF0cyArIHRoaXMuZWFzdC5zb25nQmVhdHMpICogMC41O1xuICAgICAgdGhpcy53ZXN0LnNvbmdCZWF0cyA9IHRoaXMud2VzdC5zb25nQmVhdHMgKiAwLjQ1ICsgYXZnQmVhdHMgKiAwLjU1O1xuICAgICAgdGhpcy5lYXN0LnNvbmdCZWF0cyA9IHRoaXMuZWFzdC5zb25nQmVhdHMgKiAwLjQ1ICsgYXZnQmVhdHMgKiAwLjU1O1xuXG4gICAgICBjb25zdCByZXN1bHQ6IFJlY29ubmVjdGlvblJlc3VsdCA9IHtcbiAgICAgICAgc3BlY2lhdGVkOiBmYWxzZSxcbiAgICAgICAgZG9taW5hbnRJc29sYXRpb24sXG4gICAgICAgIHJlYXNvbjogYE5vdCB5ZXQgaXNvbGF0ZWQgKCR7TWF0aC5yb3VuZCh0aGlzLmRpdmVyZ2VuY2UpfSUgZGl2ZXJnZW5jZSkuIFBvcHVsYXRpb25zIGludGVyYnJlZCBpbiB0aGUgY29udGFjdCB6b25lIGFuZCBnZW5lIGZsb3cgc3VyZ2VkISBSYWlzZSBhIGJhcnJpZXIgbG9uZ2VyIG9yIGNvbnRyYXN0IGNsaW1hdGVzLmAsXG4gICAgICB9O1xuICAgICAgdGhpcy5vblJlY29ubmVjdENvbXBsZXRlPy4ocmVzdWx0KTtcbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZE11c2V1bUVudHJ5KFxuICAgIGRvbWluYW50SXNvbGF0aW9uOiAnQmVoYXZpb3JhbCcgfCAnVGVtcG9yYWwnIHwgJ0dlbmV0aWMnXG4gICk6IE11c2V1bUVudHJ5IHtcbiAgICBjb25zdCBpc1NxdWlycmVsID0gdGhpcy5vcmdhbmlzbSA9PT0gJ3NxdWlycmVsJztcbiAgICBjb25zdCBnZW51cyA9IGlzU3F1aXJyZWwgPyAnU2NpdXJ1cycgOiAnSGFwbG9jaHJvbWlzJztcbiAgICBjb25zdCBlcGl0aGV0TWFwOiBSZWNvcmQ8Q2xpbWF0ZVR5cGUsIFtzdHJpbmcsIHN0cmluZ10+ID0gaXNTcXVpcnJlbFxuICAgICAgPyB7XG4gICAgICAgICAgbWVhZG93OiBbJ3ZhbGxlbnNpcycsICdWYWxsZXkgU3F1aXJyZWwnXSxcbiAgICAgICAgICBhcmlkOiBbJ21lc2FydWZ1cycsICdSZWQtTWVzYSBUdWZ0IFNxdWlycmVsJ10sXG4gICAgICAgICAgYWxwaW5lOiBbJ2FscGludXMnLCAnQWxwaW5lIFNoYWRvdyBTcXVpcnJlbCddLFxuICAgICAgICB9XG4gICAgICA6IHtcbiAgICAgICAgICBtZWFkb3c6IFsnbGltbmFldXMnLCAnQmFzaW4gQ2ljaGxpZCddLFxuICAgICAgICAgIGFyaWQ6IFsnaWduaXMnLCAnQ3JpbXNvbiBSZWVmIENpY2hsaWQnXSxcbiAgICAgICAgICBhbHBpbmU6IFsnYXp1cmV1cycsICdEZWVwLUNvYmFsdCBDaWNobGlkJ10sXG4gICAgICAgIH07XG5cbiAgICBjb25zdCBbd0VwaXRoZXQsIHdDb21tb25dID0gZXBpdGhldE1hcFt0aGlzLndlc3QuY2xpbWF0ZV07XG4gICAgbGV0IFtlRXBpdGhldCwgZUNvbW1vbl0gPSBlcGl0aGV0TWFwW3RoaXMuZWFzdC5jbGltYXRlXTtcbiAgICBpZiAoZUVwaXRoZXQgPT09IHdFcGl0aGV0KSB7XG4gICAgICBlRXBpdGhldCA9IGlzU3F1aXJyZWwgPyAnY2FueW9uaXMnIDogJ3Nvbm9ydXMnO1xuICAgICAgZUNvbW1vbiA9IGlzU3F1aXJyZWwgPyAnQ2FueW9uLVNvbmcgU3F1aXJyZWwnIDogJ0VjaG8tUmh5dGhtIENpY2hsaWQnO1xuICAgIH1cblxuICAgIHJldHVybiB7XG4gICAgICBpZDogYHNwXyR7RGF0ZS5ub3coKX1fJHtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiA5OTkpfWAsXG4gICAgICB0aW1lc3RhbXA6IERhdGUubm93KCksXG4gICAgICBvcmdhbmlzbTogdGhpcy5vcmdhbmlzbSxcbiAgICAgIHdlc3RTcGVjaWVzTmFtZTogYCR7Z2VudXN9ICR7d0VwaXRoZXR9YCxcbiAgICAgIGVhc3RTcGVjaWVzTmFtZTogYCR7Z2VudXN9ICR7ZUVwaXRoZXR9YCxcbiAgICAgIHdlc3RDb21tb25OYW1lOiB3Q29tbW9uLFxuICAgICAgZWFzdENvbW1vbk5hbWU6IGVDb21tb24sXG4gICAgICB3ZXN0Q2xpbWF0ZTogdGhpcy53ZXN0LmNsaW1hdGUsXG4gICAgICBlYXN0Q2xpbWF0ZTogdGhpcy5lYXN0LmNsaW1hdGUsXG4gICAgICBiYXJyaWVyVXNlZDpcbiAgICAgICAgdGhpcy5wcmVSZWNvbm5lY3RCYXJyaWVyICE9PSAnbm9uZSdcbiAgICAgICAgICA/IHRoaXMucHJlUmVjb25uZWN0QmFycmllclxuICAgICAgICAgIDogJ3N5bXBhdHJpYycsXG4gICAgICBtaWxsZW5uaWFUYWtlbjogTWF0aC5tYXgoMSwgTWF0aC5yb3VuZCh0aGlzLm1pbGxlbm5pYSkpLFxuICAgICAgZG9taW5hbnRJc29sYXRpb24sXG4gICAgICBkaXZlcmdlbmNlQXRTcGxpdDogTWF0aC5yb3VuZCh0aGlzLmRpdmVyZ2VuY2UpLFxuICAgICAgcmFkaWNhbE11dGF0aW9uTmFtZTogbnVsbCxcbiAgICAgIGRvbWlub0VmZmVjdDogbnVsbCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHN0ZXAocmF3RHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBjbGFtcChyYXdEdCwgMCwgMC4xKSAqIHRoaXMudGltZVNjYWxlO1xuICAgIGlmIChkdCA8PSAwKSByZXR1cm47XG5cbiAgICAvLyBIYW5kbGUgYWN0aXZlIHJlY29ubmVjdGlvbiB0ZXN0IGNvdW50ZG93blxuICAgIGlmICh0aGlzLnJlY29ubmVjdGluZykge1xuICAgICAgdGhpcy5yZWNvbm5lY3RUaW1lciAtPSByYXdEdDsgLy8gcmVhbC10aW1lIGNvdW50ZG93biBzbyBwbGF5ZXIgd2F0Y2hlcyBjb250YWN0IHpvbmVcbiAgICAgIGlmICh0aGlzLnJlY29ubmVjdFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5ldmFsdWF0ZVJlY29ubmVjdGlvbk5vdygpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgbWlsbGVubmlhICgxIHJlYWwgc2Vjb25kIGF0IDF4ID0gMTIga3lyKVxuICAgIHRoaXMubWlsbGVubmlhICs9IGR0ICogMTI7XG5cbiAgICAvLyAxLiBDb21wdXRlIGVmZmVjdGl2ZSBHZW5lIEZsb3cgKDAuLjEwMClcbiAgICBsZXQgYmFycmllckN1dCA9IDA7XG4gICAgaWYgKHRoaXMuYmFycmllclR5cGUgPT09ICdjYW55b24nKSB7XG4gICAgICBiYXJyaWVyQ3V0ID0gdGhpcy5iYXJyaWVyU3RyZW5ndGggKiA5ODtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYmFycmllclR5cGUgPT09ICdyaXZlcicpIHtcbiAgICAgIC8vIFJpdmVycyBzdHJvbmdseSBibG9jayBzcXVpcnJlbHMsIG1vZGVyYXRlbHkgcGFydGl0aW9uIGNpY2hsaWRzIGJ5IGN1cnJlbnQgZGVwdGhcbiAgICAgIGJhcnJpZXJDdXQgPSB0aGlzLmJhcnJpZXJTdHJlbmd0aCAqICh0aGlzLm9yZ2FuaXNtID09PSAnc3F1aXJyZWwnID8gOTIgOiA3Nik7XG4gICAgfSBlbHNlIGlmICh0aGlzLmJhcnJpZXJUeXBlID09PSAnc3ltcGF0cmljJykge1xuICAgICAgLy8gU3ltcGF0cmljIG1hdGluZy1zb25nICYgbmljaGUgc2hpZnQgY3V0cyBlZmZlY3RpdmUgZ2VuZSBmbG93IHZpYSBhc3NvcnRhdGl2ZSBtYXRpbmdcbiAgICAgIGJhcnJpZXJDdXQgPSB0aGlzLmJhcnJpZXJTdHJlbmd0aCAqIDg0O1xuICAgIH1cblxuICAgIGNvbnN0IHJlcHJvZHVjdGl2ZUJsb2NrID0gdGhpcy5zcGVjaWF0ZWRcbiAgICAgID8gMTAwXG4gICAgICA6IE1hdGgubWF4KFxuICAgICAgICAgIHRoaXMuaXNvbGF0aW9uLmJlaGF2aW9yYWwgKiAwLjcyLFxuICAgICAgICAgIHRoaXMuaXNvbGF0aW9uLnRlbXBvcmFsICogMC43MixcbiAgICAgICAgICB0aGlzLmlzb2xhdGlvbi5nZW5ldGljICogMC44NVxuICAgICAgICApO1xuXG4gICAgY29uc3QgdGFyZ2V0R2VuZUZsb3cgPSB0aGlzLnNwZWNpYXRlZFxuICAgICAgPyAwXG4gICAgICA6IGNsYW1wKDEwMCAtIE1hdGgubWF4KGJhcnJpZXJDdXQsIHJlcHJvZHVjdGl2ZUJsb2NrKSwgMCwgMTAwKTtcblxuICAgIHRoaXMuZ2VuZUZsb3cgKz0gKHRhcmdldEdlbmVGbG93IC0gdGhpcy5nZW5lRmxvdykgKiBjbGFtcChkdCAqIDIuNSwgMCwgMSk7XG5cbiAgICBjb25zdCBpc29sYXRpb25GYWN0b3IgPSBjbGFtcCgoMTAwIC0gdGhpcy5nZW5lRmxvdykgLyAxMDAsIDAsIDEpO1xuICAgIGNvbnN0IGNsaW1hdGVDb250cmFzdCA9IHRoaXMud2VzdC5jbGltYXRlICE9PSB0aGlzLmVhc3QuY2xpbWF0ZSA/IDEuNTUgOiAwLjk1O1xuXG4gICAgLy8gMi4gRXZvbHZlIFdlc3QgJiBFYXN0IFRyYWl0c1xuICAgIHRoaXMuZXZvbHZlU2lkZSh0aGlzLndlc3QsICd3ZXN0JywgZHQsIGlzb2xhdGlvbkZhY3Rvcik7XG4gICAgdGhpcy5ldm9sdmVTaWRlKHRoaXMuZWFzdCwgJ2Vhc3QnLCBkdCwgaXNvbGF0aW9uRmFjdG9yKTtcblxuICAgIC8vIDMuIEdlbmUgZmxvdyBob21vZ2VuaXplcyB0cmFpdHMgd2hlbiB2YWxsZXkgaXMgb3BlblxuICAgIGlmICh0aGlzLmdlbmVGbG93ID4gMTggJiYgIXRoaXMuc3BlY2lhdGVkKSB7XG4gICAgICBjb25zdCBtaXggPSAoKHRoaXMuZ2VuZUZsb3cgLSAxOCkgLyA4MikgKiBkdCAqIDAuNDU7XG4gICAgICBjb25zdCBibGVuZCA9IChhOiBudW1iZXIsIGI6IG51bWJlcik6IFtudW1iZXIsIG51bWJlcl0gPT4ge1xuICAgICAgICBjb25zdCBtID0gKGEgKyBiKSAqIDAuNTtcbiAgICAgICAgcmV0dXJuIFthICsgKG0gLSBhKSAqIG1peCwgYiArIChtIC0gYikgKiBtaXhdO1xuICAgICAgfTtcbiAgICAgIFt0aGlzLndlc3QubW9ycGhBeGlzLCB0aGlzLmVhc3QubW9ycGhBeGlzXSA9IGJsZW5kKFxuICAgICAgICB0aGlzLndlc3QubW9ycGhBeGlzLFxuICAgICAgICB0aGlzLmVhc3QubW9ycGhBeGlzXG4gICAgICApO1xuICAgICAgW3RoaXMud2VzdC5zb25nQmVhdHMsIHRoaXMuZWFzdC5zb25nQmVhdHNdID0gYmxlbmQoXG4gICAgICAgIHRoaXMud2VzdC5zb25nQmVhdHMsXG4gICAgICAgIHRoaXMuZWFzdC5zb25nQmVhdHNcbiAgICAgICk7XG4gICAgICBbdGhpcy53ZXN0LnNvbmdQaXRjaCwgdGhpcy5lYXN0LnNvbmdQaXRjaF0gPSBibGVuZChcbiAgICAgICAgdGhpcy53ZXN0LnNvbmdQaXRjaCxcbiAgICAgICAgdGhpcy5lYXN0LnNvbmdQaXRjaFxuICAgICAgKTtcbiAgICAgIFt0aGlzLndlc3QuZ2VuZXRpY1ZlY3RvciwgdGhpcy5lYXN0LmdlbmV0aWNWZWN0b3JdID0gYmxlbmQoXG4gICAgICAgIHRoaXMud2VzdC5nZW5ldGljVmVjdG9yLFxuICAgICAgICB0aGlzLmVhc3QuZ2VuZXRpY1ZlY3RvclxuICAgICAgKTtcbiAgICAgIFt0aGlzLndlc3QuYnJlZWRpbmdNb250aCwgdGhpcy5lYXN0LmJyZWVkaW5nTW9udGhdID0gYmxlbmQoXG4gICAgICAgIHRoaXMud2VzdC5icmVlZGluZ01vbnRoLFxuICAgICAgICB0aGlzLmVhc3QuYnJlZWRpbmdNb250aFxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyA0LiBVcGRhdGUgSXNvbGF0aW9uIE1lY2hhbmlzbXMgKDAuLjEwMClcbiAgICBpZiAoaXNvbGF0aW9uRmFjdG9yID4gMC4yNSkge1xuICAgICAgY29uc3Qgc3ltcGF0cmljQm9vc3QgPSB0aGlzLmJhcnJpZXJUeXBlID09PSAnc3ltcGF0cmljJyA/IDEuODUgOiAxLjA7XG4gICAgICBjb25zdCByaXZlckJvb3N0ID0gdGhpcy5iYXJyaWVyVHlwZSA9PT0gJ3JpdmVyJyA/IDEuMjUgOiAxLjA7XG5cbiAgICAgIC8vIEJlaGF2aW9yYWw6IG1hdGluZy1zb25nIHJoeXRobSAmIHBpdGNoIGRpdmVyZ2VuY2VcbiAgICAgIGNvbnN0IHNvbmdEaWZmID1cbiAgICAgICAgTWF0aC5hYnModGhpcy53ZXN0LnNvbmdCZWF0cyAtIHRoaXMuZWFzdC5zb25nQmVhdHMpICogMTQgK1xuICAgICAgICBNYXRoLmFicyh0aGlzLndlc3Quc29uZ1BpdGNoIC0gdGhpcy5lYXN0LnNvbmdQaXRjaCkgKiA2MDtcbiAgICAgIGNvbnN0IGJlaFJhdGUgPVxuICAgICAgICBkdCAqIGlzb2xhdGlvbkZhY3RvciAqICgzLjIgKiBzeW1wYXRyaWNCb29zdCArIHNvbmdEaWZmICogMC4wOCk7XG4gICAgICB0aGlzLmlzb2xhdGlvbi5iZWhhdmlvcmFsID0gY2xhbXAodGhpcy5pc29sYXRpb24uYmVoYXZpb3JhbCArIGJlaFJhdGUsIDAsIDEwMCk7XG5cbiAgICAgIC8vIFRlbXBvcmFsOiBicmVlZGluZyBzZWFzb24gZGl2ZXJnZW5jZSAoYWNjZWxlcmF0ZWQgYnkgY2xpbWF0ZSBjb250cmFzdClcbiAgICAgIGNvbnN0IG1vbnRoRGlmZiA9IGNpcmN1bGFyTW9udGhEaWZmKFxuICAgICAgICB0aGlzLndlc3QuYnJlZWRpbmdNb250aCxcbiAgICAgICAgdGhpcy5lYXN0LmJyZWVkaW5nTW9udGhcbiAgICAgICk7XG4gICAgICBjb25zdCB0ZW1wUmF0ZSA9XG4gICAgICAgIGR0ICpcbiAgICAgICAgaXNvbGF0aW9uRmFjdG9yICpcbiAgICAgICAgY2xpbWF0ZUNvbnRyYXN0ICpcbiAgICAgICAgKDIuNiAqIHJpdmVyQm9vc3QgKyBtb250aERpZmYgKiAwLjQ1KTtcbiAgICAgIHRoaXMuaXNvbGF0aW9uLnRlbXBvcmFsID0gY2xhbXAodGhpcy5pc29sYXRpb24udGVtcG9yYWwgKyB0ZW1wUmF0ZSwgMCwgMTAwKTtcblxuICAgICAgLy8gR2VuZXRpYzogc3RlYWR5IGFjY3VtdWxhdGlvbiBvZiBpbmRlcGVuZGVudCBtdXRhdGlvbnMgJiBjaHJvbW9zb21hbCBkcmlmdFxuICAgICAgY29uc3QgZ2VuRGlmZiA9IE1hdGguYWJzKHRoaXMud2VzdC5nZW5ldGljVmVjdG9yIC0gdGhpcy5lYXN0LmdlbmV0aWNWZWN0b3IpO1xuICAgICAgY29uc3QgZ2VuUmF0ZSA9XG4gICAgICAgIGR0ICogaXNvbGF0aW9uRmFjdG9yICogY2xpbWF0ZUNvbnRyYXN0ICogKDIuNCArIGdlbkRpZmYgKiAwLjAzKTtcbiAgICAgIHRoaXMuaXNvbGF0aW9uLmdlbmV0aWMgPSBjbGFtcCh0aGlzLmlzb2xhdGlvbi5nZW5ldGljICsgZ2VuUmF0ZSwgMCwgMTAwKTtcbiAgICB9IGVsc2UgaWYgKCF0aGlzLnNwZWNpYXRlZCkge1xuICAgICAgLy8gSGlnaCBnZW5lIGZsb3cgZXJvZGVzIGluY29tcGxldGUgaXNvbGF0aW9uXG4gICAgICBjb25zdCBlcm9kZSA9IGR0ICogKDEgLSBpc29sYXRpb25GYWN0b3IpICogNC41O1xuICAgICAgdGhpcy5pc29sYXRpb24uYmVoYXZpb3JhbCA9IGNsYW1wKHRoaXMuaXNvbGF0aW9uLmJlaGF2aW9yYWwgLSBlcm9kZSwgMCwgMTAwKTtcbiAgICAgIHRoaXMuaXNvbGF0aW9uLnRlbXBvcmFsID0gY2xhbXAodGhpcy5pc29sYXRpb24udGVtcG9yYWwgLSBlcm9kZSwgMCwgMTAwKTtcbiAgICAgIHRoaXMuaXNvbGF0aW9uLmdlbmV0aWMgPSBjbGFtcCh0aGlzLmlzb2xhdGlvbi5nZW5ldGljIC0gZXJvZGUgKiAwLjYsIDAsIDEwMCk7XG4gICAgfVxuXG4gICAgLy8gNS4gT3ZlcmFsbCBEaXZlcmdlbmNlICVcbiAgICBjb25zdCBjb21wdXRlZERpdiA9XG4gICAgICB0aGlzLmlzb2xhdGlvbi5iZWhhdmlvcmFsICogMC4zNCArXG4gICAgICB0aGlzLmlzb2xhdGlvbi50ZW1wb3JhbCAqIDAuMyArXG4gICAgICB0aGlzLmlzb2xhdGlvbi5nZW5ldGljICogMC4zNjtcbiAgICB0aGlzLmRpdmVyZ2VuY2UgPSB0aGlzLnNwZWNpYXRlZFxuICAgICAgPyAxMDBcbiAgICAgIDogY2xhbXAoY29tcHV0ZWREaXYsIDAsIDEwMCk7XG5cbiAgICAvLyBQYXNzaXZlIHNjb3JlIHRpY2tzIGZvciBhY3RpdmUgZGl2ZXJnZW5jZVxuICAgIGlmIChpc29sYXRpb25GYWN0b3IgPiAwLjQpIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gZHQgKiA0O1xuICAgIH1cblxuICAgIC8vIDYuIFBlcmlvZGljIG9yZ2FuaWMgbXV0YXRpb24gbm90aWZpY2F0aW9uc1xuICAgIHRoaXMubXV0YXRpb25BY2N1bSArPSBkdDtcbiAgICBpZiAodGhpcy5tdXRhdGlvbkFjY3VtID49IDUuNSAmJiBpc29sYXRpb25GYWN0b3IgPiAwLjQ1ICYmICF0aGlzLnNwZWNpYXRlZCkge1xuICAgICAgdGhpcy5tdXRhdGlvbkFjY3VtID0gMDtcbiAgICAgIGNvbnN0IHNpZGU6IFZhbGxleVNpZGUgPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gJ3dlc3QnIDogJ2Vhc3QnO1xuICAgICAgY29uc3QgcG9wID0gc2lkZSA9PT0gJ3dlc3QnID8gdGhpcy53ZXN0IDogdGhpcy5lYXN0O1xuICAgICAgY29uc3QgbXNnID0gdGhpcy5kZXNjcmliZU11dGF0aW9uKHNpZGUsIHBvcCk7XG4gICAgICB0aGlzLm9uTXV0YXRpb25FdmVudD8uKHNpZGUsIG1zZyk7XG4gICAgfVxuXG4gICAgLy8gNy4gUmVjb3JkIENsYWRvZ3JhbSBUaW1lbGluZSBzYW1wbGVzXG4gICAgdGhpcy5zYW1wbGVBY2N1bSArPSBkdDtcbiAgICBpZiAodGhpcy5zYW1wbGVBY2N1bSA+PSAwLjkpIHtcbiAgICAgIHRoaXMuc2FtcGxlQWNjdW0gPSAwO1xuICAgICAgdGhpcy5saW5lYWdlSGlzdG9yeS5wdXNoKHtcbiAgICAgICAgbWlsbGVubmlhOiB0aGlzLm1pbGxlbm5pYSxcbiAgICAgICAgZGl2ZXJnZW5jZTogdGhpcy5kaXZlcmdlbmNlLFxuICAgICAgICBnZW5lRmxvdzogdGhpcy5nZW5lRmxvdyxcbiAgICAgICAgc3BlY2lhdGVkOiB0aGlzLnNwZWNpYXRlZCxcbiAgICAgIH0pO1xuICAgICAgaWYgKHRoaXMubGluZWFnZUhpc3RvcnkubGVuZ3RoID4gNjQpIHtcbiAgICAgICAgdGhpcy5saW5lYWdlSGlzdG9yeS5zaGlmdCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZXZvbHZlU2lkZShcbiAgICBwb3A6IFBvcHVsYXRpb25UcmFpdHMsXG4gICAgc2lkZTogVmFsbGV5U2lkZSxcbiAgICBkdDogbnVtYmVyLFxuICAgIGlzb2xhdGlvbkZhY3RvcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGRpciA9IHNpZGUgPT09ICd3ZXN0JyA/IC0xIDogMTtcbiAgICBjb25zdCByYXRlID0gZHQgKiAoMC4yNSArIGlzb2xhdGlvbkZhY3RvciAqIDAuODUpO1xuXG4gICAgLy8gVGFyZ2V0IG1vcnBob2xvZ3kgYnkgY2xpbWF0ZVxuICAgIGNvbnN0IHRhcmdldE1vcnBoID1cbiAgICAgIHBvcC5jbGltYXRlID09PSAnYXJpZCcgPyAtMSA6IHBvcC5jbGltYXRlID09PSAnYWxwaW5lJyA/IDEgOiBkaXIgKiAwLjI1ICogaXNvbGF0aW9uRmFjdG9yO1xuICAgIHBvcC5tb3JwaEF4aXMgKz0gKHRhcmdldE1vcnBoIC0gcG9wLm1vcnBoQXhpcykgKiBjbGFtcChyYXRlICogMC41NSwgMCwgMSk7XG5cbiAgICBjb25zdCB0YXJnZXRTaXplID1cbiAgICAgIHBvcC5jbGltYXRlID09PSAnYWxwaW5lJyA/IDEuMTYgOiBwb3AuY2xpbWF0ZSA9PT0gJ2FyaWQnID8gMC45IDogMS4wO1xuICAgIHBvcC5ib2R5U2l6ZSArPSAodGFyZ2V0U2l6ZSAtIHBvcC5ib2R5U2l6ZSkgKiBjbGFtcChyYXRlICogMC40LCAwLCAxKTtcblxuICAgIGNvbnN0IHRhcmdldENyZXN0ID0gcG9wLmNsaW1hdGUgPT09ICdhcmlkJyA/IDAuOTUgOiBwb3AuY2xpbWF0ZSA9PT0gJ2FscGluZScgPyAwLjM1IDogMC41O1xuICAgIHBvcC5jcmVzdFNpemUgKz0gKHRhcmdldENyZXN0IC0gcG9wLmNyZXN0U2l6ZSkgKiBjbGFtcChyYXRlICogMC40NSwgMCwgMSk7XG5cbiAgICBjb25zdCB0YXJnZXRUYWlsID0gcG9wLmNsaW1hdGUgPT09ICdhbHBpbmUnID8gMC45NSA6IHBvcC5jbGltYXRlID09PSAnYXJpZCcgPyAwLjIgOiAwLjU1O1xuICAgIHBvcC50YWlsVm9sdW1lICs9ICh0YXJnZXRUYWlsIC0gcG9wLnRhaWxWb2x1bWUpICogY2xhbXAocmF0ZSAqIDAuNDUsIDAsIDEpO1xuXG4gICAgLy8gTWF0aW5nIHNvbmcgcmh5dGhtICYgcGl0Y2ggZHJpZnQgYXBhcnQgd2hlbiBpc29sYXRlZFxuICAgIGlmIChpc29sYXRpb25GYWN0b3IgPiAwLjIpIHtcbiAgICAgIGNvbnN0IHRhcmdldEJlYXRzID0gc2lkZSA9PT0gJ3dlc3QnID8gMi4wIDogNi4wO1xuICAgICAgY29uc3QgdGFyZ2V0UGl0Y2ggPSBzaWRlID09PSAnd2VzdCcgPyAwLjc4IDogMS4zNDtcbiAgICAgIGNvbnN0IHNvbmdTcGVlZCA9XG4gICAgICAgIHRoaXMuYmFycmllclR5cGUgPT09ICdzeW1wYXRyaWMnID8gcmF0ZSAqIDAuNTUgOiByYXRlICogMC4yODtcbiAgICAgIHBvcC5zb25nQmVhdHMgKz0gKHRhcmdldEJlYXRzIC0gcG9wLnNvbmdCZWF0cykgKiBjbGFtcChzb25nU3BlZWQsIDAsIDEpO1xuICAgICAgcG9wLnNvbmdQaXRjaCArPSAodGFyZ2V0UGl0Y2ggLSBwb3Auc29uZ1BpdGNoKSAqIGNsYW1wKHNvbmdTcGVlZCwgMCwgMSk7XG5cbiAgICAgIC8vIEJyZWVkaW5nIHNlYXNvbiBzaGlmdHMgYmFzZWQgb24gY2xpbWF0ZVxuICAgICAgY29uc3QgdGFyZ2V0TW9udGggPVxuICAgICAgICBwb3AuY2xpbWF0ZSA9PT0gJ2FyaWQnXG4gICAgICAgICAgPyAyLjAgLy8gRWFybHkgc3ByaW5nIGJlZm9yZSBoZWF0XG4gICAgICAgICAgOiBwb3AuY2xpbWF0ZSA9PT0gJ2FscGluZSdcbiAgICAgICAgICAgID8gNy41IC8vIE1pZCBzdW1tZXIgdGhhd1xuICAgICAgICAgICAgOiBzaWRlID09PSAnd2VzdCdcbiAgICAgICAgICAgICAgPyAzLjVcbiAgICAgICAgICAgICAgOiA2LjA7XG4gICAgICBwb3AuYnJlZWRpbmdNb250aCArPSAodGFyZ2V0TW9udGggLSBwb3AuYnJlZWRpbmdNb250aCkgKiBjbGFtcChyYXRlICogMC4zLCAwLCAxKTtcblxuICAgICAgLy8gSW5kZXBlbmRlbnQgZ2VuZXRpYyBkcmlmdFxuICAgICAgcG9wLmdlbmV0aWNWZWN0b3IgPSBjbGFtcChcbiAgICAgICAgcG9wLmdlbmV0aWNWZWN0b3IgKyBkaXIgKiBkdCAqIGlzb2xhdGlvbkZhY3RvciAqIDMuOCxcbiAgICAgICAgLTEwMCxcbiAgICAgICAgMTAwXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZGVzY3JpYmVNdXRhdGlvbihzaWRlOiBWYWxsZXlTaWRlLCBwb3A6IFBvcHVsYXRpb25UcmFpdHMpOiBzdHJpbmcge1xuICAgIGNvbnN0IGxhYmVsID0gc2lkZSA9PT0gJ3dlc3QnID8gJ1dlc3QnIDogJ0Vhc3QnO1xuICAgIGlmICh0aGlzLm9yZ2FuaXNtID09PSAnc3F1aXJyZWwnKSB7XG4gICAgICBpZiAocG9wLmNsaW1hdGUgPT09ICdhcmlkJykge1xuICAgICAgICByZXR1cm4gYCR7bGFiZWx9IE11dGF0aW9uOiBTYW5keSBoZWF0LXJlZmxlY3RpdmUgY29hdCAmIGxvbmdlciBlYXIgdHVmdHMgc2VsZWN0ZWQhYDtcbiAgICAgIH1cbiAgICAgIGlmIChwb3AuY2xpbWF0ZSA9PT0gJ2FscGluZScpIHtcbiAgICAgICAgcmV0dXJuIGAke2xhYmVsfSBNdXRhdGlvbjogRGVuc2UgZGFyayBhbHBpbmUgZnVyICYgYnVzaHkgaW5zdWxhdGVkIHRhaWwgZW1lcmdlZCFgO1xuICAgICAgfVxuICAgICAgcmV0dXJuIGAke2xhYmVsfSBNdXRhdGlvbjogRGlzdGluY3QgJHtNYXRoLnJvdW5kKHBvcC5zb25nQmVhdHMpfS1iZWF0IG1hdGluZy1zb25nIGNoaXJwIHJoeXRobSBmaXhlZCFgO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAocG9wLmNsaW1hdGUgPT09ICdhcmlkJykge1xuICAgICAgICByZXR1cm4gYCR7bGFiZWx9IE11dGF0aW9uOiBWaXZpZCBjcmltc29uIGNvdXJ0c2hpcCBzY2FsZXMgYWRhcHRlZCB0byBicmlnaHQgc2hhbGxvd3MhYDtcbiAgICAgIH1cbiAgICAgIGlmIChwb3AuY2xpbWF0ZSA9PT0gJ2FscGluZScpIHtcbiAgICAgICAgcmV0dXJuIGAke2xhYmVsfSBNdXRhdGlvbjogRGVlcCBjb2JhbHQtYmx1ZSBzY2FsZXMgJiBicm9hZCBmaW5zIGFkYXB0ZWQgdG8gY29vbCBkZXB0aHMhYDtcbiAgICAgIH1cbiAgICAgIHJldHVybiBgJHtsYWJlbH0gTXV0YXRpb246IERpdmVyZ2VudCBicmVlZGluZy1zZWFzb24gdGltaW5nIHNoaWZ0ZWQgdG8gTW9udGggJHtNYXRoLnJvdW5kKHBvcC5icmVlZGluZ01vbnRoKSArIDF9IWA7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IFNpbVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIG9yZ2FuaXNtOiB0aGlzLm9yZ2FuaXNtLFxuICAgICAgYmFycmllclR5cGU6IHRoaXMuYmFycmllclR5cGUsXG4gICAgICBiYXJyaWVyU3RyZW5ndGg6IHRoaXMuYmFycmllclN0cmVuZ3RoLFxuICAgICAgbWlsbGVubmlhOiB0aGlzLm1pbGxlbm5pYSxcbiAgICAgIGdlbmVGbG93OiB0aGlzLmdlbmVGbG93LFxuICAgICAgZGl2ZXJnZW5jZTogdGhpcy5kaXZlcmdlbmNlLFxuICAgICAgaXNvbGF0aW9uOiB7IC4uLnRoaXMuaXNvbGF0aW9uIH0sXG4gICAgICB3ZXN0OiB7IC4uLnRoaXMud2VzdCB9LFxuICAgICAgZWFzdDogeyAuLi50aGlzLmVhc3QgfSxcbiAgICAgIHNwZWNpYXRlZDogdGhpcy5zcGVjaWF0ZWQsXG4gICAgICByZWNvbm5lY3Rpbmc6IHRoaXMucmVjb25uZWN0aW5nLFxuICAgICAgcmVjb25uZWN0VGltZXI6IHRoaXMucmVjb25uZWN0VGltZXIsXG4gICAgICB0aW1lU2NhbGU6IHRoaXMudGltZVNjYWxlLFxuICAgICAgcGF1c2VkOiB0aGlzLnBhdXNlZCxcbiAgICAgIHNjb3JlOiBNYXRoLnJvdW5kKHRoaXMuc2NvcmUpLFxuICAgICAgc3BlY2llc0NhdGFsb2dDb3VudDogdGhpcy5jYXRhbG9nLmxlbmd0aCxcbiAgICAgIGFjdGl2ZURvbWlubzogdGhpcy5hY3RpdmVEb21pbm8sXG4gICAgICBsaW5lYWdlSGlzdG9yeTogdGhpcy5saW5lYWdlSGlzdG9yeSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBDbGltYXRlVHlwZSwgT3JnYW5pc21Nb2RlLCBWYWxsZXlTaWRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgRXZvbHV0aW9uU2ltLCBSQURJQ0FMX01VVEFUSU9OUyB9IGZyb20gJy4uL3NpbS9ldm9sdXRpb24nO1xuaW1wb3J0IHR5cGUgeyBTb3VuZHNjYXBlIH0gZnJvbSAnLi4vYXVkaW8vc291bmRzY2FwZSc7XG5cbmludGVyZmFjZSBDcmVhdHVyZUFnZW50IHtcbiAgc2lkZTogVmFsbGV5U2lkZTtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBzaGFkb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgdGFyZ2V0WDogbnVtYmVyO1xuICB0YXJnZXRZOiBudW1iZXI7XG4gIGhvcFBoYXNlOiBudW1iZXI7XG4gIHNpbmdDb29sZG93bjogbnVtYmVyO1xuICBiYXNlU2NhbGU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNvbmdQdWxzZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHJpbmdzOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9yYVByb3Age1xuICBzaWRlOiBWYWxsZXlTaWRlO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIG5vcm1YOiBudW1iZXI7IC8vIDAuLjEgd2l0aGluIGl0cyBoYWxmXG4gIG5vcm1ZOiBudW1iZXI7IC8vIDAuLjEgdmVydGljYWxseVxuICBiYXNlU2NhbGU6IG51bWJlcjtcbiAgYW5nbGU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFZhbGxleVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIHNpbSE6IEV2b2x1dGlvblNpbTtcbiAgcHVibGljIHNvdW5kc2NhcGUhOiBTb3VuZHNjYXBlO1xuICBwdWJsaWMgb25CYXJyaWVyRHJhZ2dlZD86IChzdHJlbmd0aDogbnVtYmVyKSA9PiB2b2lkO1xuICBwdWJsaWMgb25TY2VuZVJlYWR5PzogKCkgPT4gdm9pZDtcblxuICBwcml2YXRlIHdlc3RUZXJyYWluITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgZWFzdFRlcnJhaW4hOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSB3YXRlclRpbnRPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBiYXJyaWVyR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjYW55b25TcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIGZsb3JhUHJvcHM6IEZsb3JhUHJvcFtdID0gW107XG4gIHByaXZhdGUgYWdlbnRzOiBDcmVhdHVyZUFnZW50W10gPSBbXTtcbiAgcHJpdmF0ZSBwdWxzZXM6IFNvbmdQdWxzZVtdID0gW107XG4gIHByaXZhdGUgZHJhZ0hhbmRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZHJhZ0hhbmRsZVJpbmchOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIGRyYWdIYW5kbGVMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgaXNEcmFnZ2luZ0JhcnJpZXIgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRTdHJlbmd0aCA9IDA7XG5cbiAgcHJpdmF0ZSBsYXN0V2VzdENsaW1hdGU6IENsaW1hdGVUeXBlID0gJ21lYWRvdyc7XG4gIHByaXZhdGUgbGFzdEVhc3RDbGltYXRlOiBDbGltYXRlVHlwZSA9ICdtZWFkb3cnO1xuICBwcml2YXRlIGxhc3RPcmdhbmlzbTogT3JnYW5pc21Nb2RlID0gJ3NxdWlycmVsJztcbiAgcHJpdmF0ZSB3YXRlclNjcm9sbCA9IDA7XG4gIHByaXZhdGUgcHJlZGF0b3JBbmdsZSA9IDA7XG4gIHByaXZhdGUgcHJlZGF0b3JYID0gLTIwMDtcbiAgcHJpdmF0ZSBwcmVkYXRvclkgPSAyMDA7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdWYWxsZXlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogeyBzaW0/OiBFdm9sdXRpb25TaW07IHNvdW5kc2NhcGU/OiBTb3VuZHNjYXBlIH0pOiB2b2lkIHtcbiAgICBpZiAoZGF0YT8uc2ltKSB0aGlzLnNpbSA9IGRhdGEuc2ltO1xuICAgIGlmIChkYXRhPy5zb3VuZHNjYXBlKSB0aGlzLnNvdW5kc2NhcGUgPSBkYXRhLnNvdW5kc2NhcGU7XG4gICAgdGhpcy5pc0RyYWdnaW5nQmFycmllciA9IGZhbHNlO1xuICAgIHRoaXMuY2FueW9uU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuZmxvcmFQcm9wcyA9IFtdO1xuICAgIHRoaXMuYWdlbnRzID0gW107XG4gICAgdGhpcy5wdWxzZXMgPSBbXTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGVycmFpbl9tZWFkb3cnLCAnYXNzZXRzL2JhY2tncm91bmRzL3RlcnJhaW5fbWVhZG93LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGVycmFpbl9hcmlkJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy90ZXJyYWluX2FyaWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0ZXJyYWluX2FscGluZScsICdhc3NldHMvYmFja2dyb3VuZHMvdGVycmFpbl9hbHBpbmUucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NxdWlycmVsX2Jhc2UnLCAnYXNzZXRzL3Nwcml0ZXMvc3F1aXJyZWxfYmFzZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NxdWlycmVsX2FyaWQnLCAnYXNzZXRzL3Nwcml0ZXMvc3F1aXJyZWxfYXJpZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NxdWlycmVsX2FscGluZScsICdhc3NldHMvc3ByaXRlcy9zcXVpcnJlbF9hbHBpbmUucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NpY2hsaWRfYmFzZScsICdhc3NldHMvc3ByaXRlcy9jaWNobGlkX2Jhc2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaWNobGlkX2NyaW1zb24nLCAnYXNzZXRzL3Nwcml0ZXMvY2ljaGxpZF9jcmltc29uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2ljaGxpZF9jb2JhbHQnLCAnYXNzZXRzL3Nwcml0ZXMvY2ljaGxpZF9jb2JhbHQucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nhbnlvbl9yaWRnZScsICdhc3NldHMvc3ByaXRlcy9jYW55b25fcmlkZ2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdwcm9wc19mbG9yYScsICdhc3NldHMvc3ByaXRlcy9wcm9wc19mbG9yYV80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gMS4gU3BsaXQtVmFsbGV5IFRlcnJhaW4gTGF5ZXJzIChUaWxlU3ByaXRlIHdpdGggaGFyZHdhcmUgcmVwZWF0KVxuICAgIHRoaXMud2VzdFRlcnJhaW4gPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgTWF0aC5jZWlsKHcgKiAwLjUpICsgMiwgaCwgJ3RlcnJhaW5fbWVhZG93JylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRUaWxlU2NhbGUoMC40NSwgMC40NSlcbiAgICAgIC5zZXREZXB0aCgwKTtcblxuICAgIHRoaXMuZWFzdFRlcnJhaW4gPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoTWF0aC5mbG9vcih3ICogMC41KSwgMCwgTWF0aC5jZWlsKHcgKiAwLjUpICsgMiwgaCwgJ3RlcnJhaW5fbWVhZG93JylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRUaWxlU2NhbGUoMC40NSwgMC40NSlcbiAgICAgIC5zZXREZXB0aCgwKTtcblxuICAgIC8vIFdhdGVyIGNhdXN0aWMgdGludCBvdmVybGF5ICh2aXNpYmxlIGluIENpY2hsaWQgcmlmdC1sYWtlIG1vZGUpXG4gICAgdGhpcy53YXRlclRpbnRPdmVybGF5ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodyAqIDAuNSwgaCAqIDAuNSwgdywgaCwgMHgxNjY4OGEsIDApXG4gICAgICAuc2V0RGVwdGgoMSk7XG5cbiAgICAvLyAyLiBCYXJyaWVyIEdyYXBoaWNzIChSaXZlciAvIENhbnlvbiBTaGFkb3cgLyBTeW1wYXRyaWMgQWNvdXN0aWMgV2F2ZXMpXG4gICAgdGhpcy5iYXJyaWVyR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuXG4gICAgLy8gMy4gQ2FueW9uIFJpZGdlIFNwcml0ZXMgc3RhY2tlZCB2ZXJ0aWNhbGx5IGRvd24gdGhlIHZhbGxleSBjZW50ZXJcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgY29uc3Qgc2VnID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHcgKiAwLjUsIChpICsgMC41KSAqIChoIC8gNiksICdjYW55b25fcmlkZ2UnKVxuICAgICAgICAuc2V0RGVwdGgoNClcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5jYW55b25TcHJpdGVzLnB1c2goc2VnKTtcbiAgICB9XG5cbiAgICAvLyA0LiBGbG9yYSAmIFRlcnJhaW4gUHJvcHMgb24gV2VzdCAmIEVhc3RcbiAgICB0aGlzLnNwYXduRmxvcmFQcm9wcygpO1xuXG4gICAgLy8gNS4gQ3JlYXR1cmUgQWdlbnRzICgxNiBXZXN0LCAxNiBFYXN0KVxuICAgIHRoaXMuc3Bhd25DcmVhdHVyZXMoKTtcblxuICAgIC8vIDYuIEVmZmVjdHMgR3JhcGhpY3MgKEdlbmUgRmxvdyBBcmNzLCBNYXRpbmctU29uZyBQdWxzZXMsIFByZWRhdG9yIFNoYWRvdywgUmVjb25uZWN0aW9uIEljb25zKVxuICAgIHRoaXMuZnhHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyA3LiBJbnRlcmFjdGl2ZSBDZW50ZXIgQmFycmllciBEcmFnIEhhbmRsZVxuICAgIHRoaXMuY3JlYXRlQmFycmllckRyYWdIYW5kbGUoKTtcblxuICAgIC8vIDguIFJlc3BvbnNpdmUgUmVzaXplIExpc3RlbmVyICh1bnN1YnNjcmliZWQgY2xlYW5seSBvbiBzaHV0ZG93bilcbiAgICB0aGlzLmFwcGx5TGF5b3V0KHcsIGgpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBQb2ludGVyIGRyYWcgaGFuZGxlcnMgZm9yIGRpcmVjdGx5IHNsaWRpbmcgdGhlIGNlbnRyYWwgdGVjdG9uaWMgYmFycmllclxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZ0JhcnJpZXIgfHwgIXRoaXMuc2ltIHx8IHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCBkeSA9IHRoaXMuZHJhZ1N0YXJ0WSAtIHBvaW50ZXIueTtcbiAgICAgIGNvbnN0IGRlbHRhID0gZHkgLyBNYXRoLm1heCgxNjAsIHRoaXMuc2NhbGUuaGVpZ2h0ICogMC40Mik7XG4gICAgICBjb25zdCBuZXh0U3RyZW5ndGggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmRyYWdTdGFydFN0cmVuZ3RoICsgZGVsdGEsIDAsIDEpO1xuICAgICAgdGhpcy5zaW0uc2V0QmFycmllclN0cmVuZ3RoKG5leHRTdHJlbmd0aCk7XG4gICAgICB0aGlzLnNvdW5kc2NhcGU/LnBsYXlCYXJyaWVyU291bmQodGhpcy5zaW0uYmFycmllclR5cGUpO1xuICAgICAgdGhpcy5vbkJhcnJpZXJEcmFnZ2VkPy4obmV4dFN0cmVuZ3RoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ0JhcnJpZXIgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMub25TY2VuZVJlYWR5Py4oKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQmFycmllckRyYWdIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgdGhpcy5kcmFnSGFuZGxlID0gdGhpcy5hZGQuY29udGFpbmVyKHcgKiAwLjUsIGggKiAwLjUpLnNldERlcHRoKDEyKTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCAyNiwgMHgyYTFkMTUsIDAuODUpO1xuICAgIHRoaXMuZHJhZ0hhbmRsZVJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMjYsIDB4MDAwMDAwLCAwKS5zZXRTdHJva2VTdHlsZSgyLjUsIDB4ZjJjNTcyLCAwLjk1KTtcbiAgICB0aGlzLmRyYWdIYW5kbGVMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHUyMUM1Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnQXRsYXNTYW5zLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNGRmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmRyYWdIYW5kbGUuYWRkKFtiZywgdGhpcy5kcmFnSGFuZGxlUmluZywgdGhpcy5kcmFnSGFuZGxlTGFiZWxdKTtcbiAgICB0aGlzLmRyYWdIYW5kbGUuc2V0U2l6ZSg1NiwgNTYpO1xuICAgIHRoaXMuZHJhZ0hhbmRsZS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLmRyYWdIYW5kbGUub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2ltIHx8IHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLnNvdW5kc2NhcGU/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdCYXJyaWVyID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IHBvaW50ZXIueTtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0U3RyZW5ndGggPSB0aGlzLnNpbS5iYXJyaWVyU3RyZW5ndGg7XG4gICAgICBpZiAodGhpcy5zaW0uYmFycmllclR5cGUgPT09ICdub25lJykge1xuICAgICAgICB0aGlzLnNpbS5zZXRCYXJyaWVyKCdjYW55b24nLCAwLjI1KTtcbiAgICAgICAgdGhpcy5kcmFnU3RhcnRTdHJlbmd0aCA9IDAuMjU7XG4gICAgICAgIHRoaXMub25CYXJyaWVyRHJhZ2dlZD8uKDAuMjUpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb3JhUHJvcHMoKTogdm9pZCB7XG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBkZWNvcmF0aXZlIGxheW91dCBvbiBXZXN0IGFuZCBFYXN0IGVkZ2VzIHNvIGNyZWF0dXJlcyBoYXZlIGNsZWFyIHJvYW1pbmcgc3BhY2VcbiAgICBjb25zdCBzcG90czogQXJyYXk8eyBueDogbnVtYmVyOyBueTogbnVtYmVyOyBzOiBudW1iZXIgfT4gPSBbXG4gICAgICB7IG54OiAwLjE0LCBueTogMC4yMiwgczogMC4zMiB9LFxuICAgICAgeyBueDogMC4zNCwgbnk6IDAuMTksIHM6IDAuMjYgfSxcbiAgICAgIHsgbng6IDAuNzIsIG55OiAwLjI2LCBzOiAwLjI1IH0sXG4gICAgICB7IG54OiAwLjE4LCBueTogMC41MiwgczogMC4zIH0sXG4gICAgICB7IG54OiAwLjc2LCBueTogMC41OCwgczogMC4yNyB9LFxuICAgICAgeyBueDogMC4yNCwgbnk6IDAuNzgsIHM6IDAuMzIgfSxcbiAgICAgIHsgbng6IDAuNjYsIG55OiAwLjgsIHM6IDAuMjggfSxcbiAgICBdO1xuXG4gICAgKFsnd2VzdCcsICdlYXN0J10gYXMgVmFsbGV5U2lkZVtdKS5mb3JFYWNoKChzaWRlKSA9PiB7XG4gICAgICBzcG90cy5mb3JFYWNoKChwdCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgICAgLnNwcml0ZSgwLCAwLCAncHJvcHNfZmxvcmEnLCAwKVxuICAgICAgICAgIC5zZXREZXB0aCgyKVxuICAgICAgICAgIC5zZXRBbHBoYSgwLjkyKTtcbiAgICAgICAgdGhpcy5mbG9yYVByb3BzLnB1c2goe1xuICAgICAgICAgIHNpZGUsXG4gICAgICAgICAgc3ByaXRlLFxuICAgICAgICAgIG5vcm1YOiBzaWRlID09PSAnd2VzdCcgPyBwdC5ueCA6IDEgLSBwdC5ueCxcbiAgICAgICAgICBub3JtWTogcHQubnksXG4gICAgICAgICAgYmFzZVNjYWxlOiBwdC5zLFxuICAgICAgICAgIGFuZ2xlOiAoKGlkeCAqIDY3ICsgKHNpZGUgPT09ICdlYXN0JyA/IDM1IDogMCkpICUgMzYwKSxcbiAgICAgICAgfSk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25DcmVhdHVyZXMoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvdW50UGVyU2lkZSA9IDE0O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudFBlclNpZGUgKiAyOyBpKyspIHtcbiAgICAgIGNvbnN0IHNpZGU6IFZhbGxleVNpZGUgPSBpIDwgY291bnRQZXJTaWRlID8gJ3dlc3QnIDogJ2Vhc3QnO1xuICAgICAgY29uc3QgeCA9XG4gICAgICAgIHNpZGUgPT09ICd3ZXN0J1xuICAgICAgICAgID8gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKHcgKiAwLjA4LCB3ICogMC40MilcbiAgICAgICAgICA6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbih3ICogMC41OCwgdyAqIDAuOTIpO1xuICAgICAgY29uc3QgeSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbihoICogMC4yLCBoICogMC43OCk7XG5cbiAgICAgIGNvbnN0IHNoYWRvdyA9IHRoaXMuYWRkXG4gICAgICAgIC5lbGxpcHNlKHgsIHkgKyA2LCAzMCwgMTgsIDB4MTYwZTA4LCAwLjMyKVxuICAgICAgICAuc2V0RGVwdGgoNSk7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuc3ByaXRlKHgsIHksICdzcXVpcnJlbF9iYXNlJylcbiAgICAgICAgLnNldERlcHRoKDYpXG4gICAgICAgIC5zZXRTY2FsZSgwLjIpO1xuXG4gICAgICB0aGlzLmFnZW50cy5wdXNoKHtcbiAgICAgICAgc2lkZSxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBzaGFkb3csXG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTI1LCAyNSksXG4gICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTI1LCAyNSksXG4gICAgICAgIHRhcmdldFg6IHgsXG4gICAgICAgIHRhcmdldFk6IHksXG4gICAgICAgIGhvcFBoYXNlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpLFxuICAgICAgICBzaW5nQ29vbGRvd246IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxLjUsIDYuMCksXG4gICAgICAgIGJhc2VTY2FsZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMTgsIDAuMjIpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGhhbGZXID0gTWF0aC5jZWlsKHcgKiAwLjUpO1xuICAgIHRoaXMud2VzdFRlcnJhaW4uc2V0UG9zaXRpb24oMCwgMCkuc2V0U2l6ZShoYWxmVyArIDIsIGgpO1xuICAgIHRoaXMuZWFzdFRlcnJhaW5cbiAgICAgIC5zZXRQb3NpdGlvbihoYWxmVywgMClcbiAgICAgIC5zZXRTaXplKGhhbGZXICsgMiwgaClcbiAgICAgIC5zZXRUaWxlUG9zaXRpb24oaGFsZlcgLyAwLjQ1LCAwKTtcbiAgICB0aGlzLndhdGVyVGludE92ZXJsYXkuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSkuc2V0U2l6ZSh3LCBoKTtcblxuICAgIC8vIFBvc2l0aW9uIGZsb3JhXG4gICAgY29uc3QgcGFkWSA9IE1hdGgubWF4KDc2LCBoICogMC4xNCk7XG4gICAgY29uc3QgdXNhYmxlSCA9IE1hdGgubWF4KDEyMCwgaCAtIHBhZFkgKiAyKTtcbiAgICB0aGlzLmZsb3JhUHJvcHMuZm9yRWFjaCgoZnApID0+IHtcbiAgICAgIGNvbnN0IHggPVxuICAgICAgICBmcC5zaWRlID09PSAnd2VzdCdcbiAgICAgICAgICA/IGZwLm5vcm1YICogKHcgKiAwLjQ0KSArIHcgKiAwLjAyXG4gICAgICAgICAgOiB3ICogMC41NCArIGZwLm5vcm1YICogKHcgKiAwLjQ0KTtcbiAgICAgIGNvbnN0IHkgPSBwYWRZICsgZnAubm9ybVkgKiB1c2FibGVIO1xuICAgICAgY29uc3Qgc2NhbGVGYWN0b3IgPSBNYXRoLm1pbigxLCBNYXRoLm1heCgwLjY1LCB3IC8gMTEwMCkpO1xuICAgICAgZnAuc3ByaXRlLnNldFBvc2l0aW9uKHgsIHkpLnNldFNjYWxlKGZwLmJhc2VTY2FsZSAqIHNjYWxlRmFjdG9yKS5zZXRBbmdsZShmcC5hbmdsZSk7XG4gICAgfSk7XG5cbiAgICAvLyBQb3NpdGlvbiBjYW55b24gc2VnbWVudHMgdmVydGljYWxseSBkb3duIGNlbnRlclxuICAgIGNvbnN0IHNlZ0NvdW50ID0gdGhpcy5jYW55b25TcHJpdGVzLmxlbmd0aDtcbiAgICBjb25zdCBzZWdIID0gaCAvIHNlZ0NvdW50O1xuICAgIHRoaXMuY2FueW9uU3ByaXRlcy5mb3JFYWNoKChzZWcsIGlkeCkgPT4ge1xuICAgICAgc2VnLnNldFBvc2l0aW9uKHcgKiAwLjUsIChpZHggKyAwLjUpICogc2VnSCk7XG4gICAgfSk7XG5cbiAgICAvLyBLZWVwIGRyYWcgaGFuZGxlIGNlbnRlcmVkIHZlcnRpY2FsbHkgYXQgY3VycmVudCBiYXJyaWVyIHN0cmVuZ3RoXG4gICAgaWYgKHRoaXMuZHJhZ0hhbmRsZSkge1xuICAgICAgdGhpcy5kcmFnSGFuZGxlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpO1xuICAgIH1cblxuICAgIC8vIENsYW1wIGNyZWF0dXJlcyBpbnNpZGUgbmV3IGJvdW5kc1xuICAgIHRoaXMuYWdlbnRzLmZvckVhY2goKGEpID0+IHtcbiAgICAgIGEueCA9IFBoYXNlci5NYXRoLkNsYW1wKGEueCwgMjgsIHcgLSAyOCk7XG4gICAgICBhLnkgPSBQaGFzZXIuTWF0aC5DbGFtcChhLnksIHBhZFksIGggLSBwYWRZKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1RlcnJhaW5BbmRGbG9yYSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2ltKSByZXR1cm47XG5cbiAgICBjb25zdCB0ZXJyYWluS2V5ID0gKGM6IENsaW1hdGVUeXBlKTogc3RyaW5nID0+XG4gICAgICBjID09PSAnYXJpZCcgPyAndGVycmFpbl9hcmlkJyA6IGMgPT09ICdhbHBpbmUnID8gJ3RlcnJhaW5fYWxwaW5lJyA6ICd0ZXJyYWluX21lYWRvdyc7XG5cbiAgICBpZiAodGhpcy5zaW0ud2VzdC5jbGltYXRlICE9PSB0aGlzLmxhc3RXZXN0Q2xpbWF0ZSkge1xuICAgICAgdGhpcy5sYXN0V2VzdENsaW1hdGUgPSB0aGlzLnNpbS53ZXN0LmNsaW1hdGU7XG4gICAgICB0aGlzLndlc3RUZXJyYWluLnNldFRleHR1cmUodGVycmFpbktleSh0aGlzLnNpbS53ZXN0LmNsaW1hdGUpKTtcbiAgICAgIHRoaXMudXBkYXRlRmxvcmFTaWRlKCd3ZXN0Jyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2ltLmVhc3QuY2xpbWF0ZSAhPT0gdGhpcy5sYXN0RWFzdENsaW1hdGUpIHtcbiAgICAgIHRoaXMubGFzdEVhc3RDbGltYXRlID0gdGhpcy5zaW0uZWFzdC5jbGltYXRlO1xuICAgICAgdGhpcy5lYXN0VGVycmFpbi5zZXRUZXh0dXJlKHRlcnJhaW5LZXkodGhpcy5zaW0uZWFzdC5jbGltYXRlKSk7XG4gICAgICB0aGlzLnVwZGF0ZUZsb3JhU2lkZSgnZWFzdCcpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNpbS5vcmdhbmlzbSAhPT0gdGhpcy5sYXN0T3JnYW5pc20pIHtcbiAgICAgIHRoaXMubGFzdE9yZ2FuaXNtID0gdGhpcy5zaW0ub3JnYW5pc207XG4gICAgICB0aGlzLnVwZGF0ZUZsb3JhU2lkZSgnd2VzdCcpO1xuICAgICAgdGhpcy51cGRhdGVGbG9yYVNpZGUoJ2Vhc3QnKTtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGggd2F0ZXIgdGludCB3aGVuIHZpZXdpbmcgUmlmdC1MYWtlIENpY2hsaWRzXG4gICAgY29uc3QgdGFyZ2V0V2F0ZXJBbHBoYSA9IHRoaXMuc2ltLm9yZ2FuaXNtID09PSAnY2ljaGxpZCcgPyAwLjQyIDogMDtcbiAgICB0aGlzLndhdGVyVGludE92ZXJsYXkuZmlsbEFscGhhICs9ICh0YXJnZXRXYXRlckFscGhhIC0gdGhpcy53YXRlclRpbnRPdmVybGF5LmZpbGxBbHBoYSkgKiAwLjE7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZsb3JhU2lkZShzaWRlOiBWYWxsZXlTaWRlKTogdm9pZCB7XG4gICAgY29uc3QgY2xpbWF0ZSA9IHNpZGUgPT09ICd3ZXN0JyA/IHRoaXMuc2ltLndlc3QuY2xpbWF0ZSA6IHRoaXMuc2ltLmVhc3QuY2xpbWF0ZTtcbiAgICBjb25zdCBpc0NpY2hsaWQgPSB0aGlzLnNpbS5vcmdhbmlzbSA9PT0gJ2NpY2hsaWQnO1xuICAgIHRoaXMuZmxvcmFQcm9wcy5mb3JFYWNoKChmcCwgaWR4KSA9PiB7XG4gICAgICBpZiAoZnAuc2lkZSAhPT0gc2lkZSkgcmV0dXJuO1xuICAgICAgaWYgKGlzQ2ljaGxpZCkge1xuICAgICAgICBmcC5zcHJpdGUuc2V0RnJhbWUoMyk7IC8vIEFxdWF0aWMgcmVlZHMgJiBsaWx5IHBhZHNcbiAgICAgIH0gZWxzZSBpZiAoY2xpbWF0ZSA9PT0gJ2FyaWQnKSB7XG4gICAgICAgIGZwLnNwcml0ZS5zZXRGcmFtZSgxKTsgLy8gRGVzZXJ0IGNhY3R1cyAmIHJlZCBib3VsZGVyXG4gICAgICB9IGVsc2UgaWYgKGNsaW1hdGUgPT09ICdhbHBpbmUnKSB7XG4gICAgICAgIGZwLnNwcml0ZS5zZXRGcmFtZShpZHggJSAyID09PSAwID8gMCA6IDIpOyAvLyBQaW5lcyAmIGFscGluZSBiZXJyeSBidXNoZXNcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGZwLnNwcml0ZS5zZXRGcmFtZShpZHggJSAzID09PSAwID8gMCA6IDIpOyAvLyBNZWFkb3cgdHJlZXMgJiBidXNoZXNcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyRG9taW5vQnVyc3QoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICB0aGlzLnB1bHNlcy5wdXNoKHtcbiAgICAgICAgeDogdyAqIDAuNTUgKyBNYXRoLnJhbmRvbSgpICogKHcgKiAwLjM1KSxcbiAgICAgICAgeTogaCAqIDAuMjIgKyBNYXRoLnJhbmRvbSgpICogKGggKiAwLjU2KSxcbiAgICAgICAgcmFkaXVzOiAxMCxcbiAgICAgICAgbWF4UmFkaXVzOiA5NSxcbiAgICAgICAgY29sb3I6IDB4N2VmMmIyLFxuICAgICAgICBhbHBoYTogMC45LFxuICAgICAgICByaW5nczogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNpbSkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGFNcyAvIDEwMDAsIDAuMDUpO1xuXG4gICAgdGhpcy5zeW5jVGVycmFpbkFuZEZsb3JhKCk7XG4gICAgdGhpcy53YXRlclNjcm9sbCArPSBkdCAqIDQyO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNlbnRlclggPSB3ICogMC41O1xuICAgIGNvbnN0IHBhZFkgPSBNYXRoLm1heCg3NiwgaCAqIDAuMTQpO1xuXG4gICAgLy8gMS4gRHJhdyBCYXJyaWVyICYgQ2VudHJhbCBWYWxsZXkgU2VhbVxuICAgIHRoaXMuZHJhd0JhcnJpZXIodywgaCwgY2VudGVyWCk7XG5cbiAgICAvLyAyLiBVcGRhdGUgQ3JlYXR1cmVzXG4gICAgdGhpcy51cGRhdGVDcmVhdHVyZXMoZHQsIHcsIGgsIGNlbnRlclgsIHBhZFkpO1xuXG4gICAgLy8gMy4gRHJhdyBGWCAoR2VuZSBGbG93IEFyY3MsIE1hdGluZy1Tb25nIFB1bHNlcywgUHJlZGF0b3IgU2hhZG93LCBSZWNvbm5lY3Rpb24gVmlzdWFscylcbiAgICB0aGlzLmRyYXdGeChkdCwgdywgaCwgY2VudGVyWCk7XG5cbiAgICAvLyA0LiBVcGRhdGUgRHJhZyBIYW5kbGUgdmlzaWJpbGl0eSAmIHN1YnRsZSBwdWxzZVxuICAgIGlmICh0aGlzLmRyYWdIYW5kbGUpIHtcbiAgICAgIGNvbnN0IHNob3dIYW5kbGUgPSB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5zaW0ucmVjb25uZWN0aW5nO1xuICAgICAgdGhpcy5kcmFnSGFuZGxlLnNldFZpc2libGUoc2hvd0hhbmRsZSk7XG4gICAgICBjb25zdCB0YXJnZXRZID0gUGhhc2VyLk1hdGguTGluZWFyKGggKiAwLjY4LCBoICogMC4zMiwgdGhpcy5zaW0uYmFycmllclN0cmVuZ3RoKTtcbiAgICAgIHRoaXMuZHJhZ0hhbmRsZS5zZXRQb3NpdGlvbihjZW50ZXJYLCB0YXJnZXRZKTtcbiAgICAgIHRoaXMuZHJhZ0hhbmRsZVJpbmcuc2V0U3Ryb2tlU3R5bGUoXG4gICAgICAgIDIuNSxcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nQmFycmllciA/IDB4ZmZmZmZmIDogMHhmMmM1NzIsXG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZ0JhcnJpZXIgPyAxIDogMC44NVxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYXJyaWVyKHc6IG51bWJlciwgaDogbnVtYmVyLCBjZW50ZXJYOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5iYXJyaWVyR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gU3VidGxlIG9yZ2FuaWMgYmxlbmQgc3RyaXAgYWxvbmcgdGhlIGNlbnRlciBzZWFtXG4gICAgZy5maWxsU3R5bGUoMHgyODFjMTQsIDAuMTQpO1xuICAgIGcuZmlsbFJlY3QoY2VudGVyWCAtIDEwLCAwLCAyMCwgaCk7XG5cbiAgICBjb25zdCBzdHJlbmd0aCA9IHRoaXMuc2ltLmJhcnJpZXJTdHJlbmd0aDtcbiAgICBjb25zdCB0eXBlID0gdGhpcy5zaW0uYmFycmllclR5cGU7XG5cbiAgICAvLyBTaG93L2hpZGUgY2FueW9uIHJpZGdlIHNwcml0ZXNcbiAgICBjb25zdCBzaG93Q2FueW9uID0gdHlwZSA9PT0gJ2NhbnlvbicgJiYgc3RyZW5ndGggPiAwLjA1O1xuICAgIGNvbnN0IHNlZ0ggPSBoIC8gdGhpcy5jYW55b25TcHJpdGVzLmxlbmd0aDtcbiAgICB0aGlzLmNhbnlvblNwcml0ZXMuZm9yRWFjaCgoc2VnLCBpZHgpID0+IHtcbiAgICAgIHNlZy5zZXRWaXNpYmxlKHNob3dDYW55b24pO1xuICAgICAgaWYgKHNob3dDYW55b24pIHtcbiAgICAgICAgY29uc3Qgc2NhbGVYID0gUGhhc2VyLk1hdGguTGluZWFyKDAuMTgsIDAuNTgsIHN0cmVuZ3RoKTtcbiAgICAgICAgY29uc3Qgc2NhbGVZID0gKHNlZ0ggLyA0NjApICogMS4xMjtcbiAgICAgICAgc2VnLnNldFBvc2l0aW9uKGNlbnRlclggKyBNYXRoLnNpbihpZHggKiAxLjcpICogNiwgKGlkeCArIDAuNSkgKiBzZWdIKTtcbiAgICAgICAgc2VnLnNldFNjYWxlKHNjYWxlWCwgc2NhbGVZKTtcbiAgICAgICAgc2VnLnNldEFscGhhKFBoYXNlci5NYXRoLkNsYW1wKHN0cmVuZ3RoICogMS40LCAwLjI1LCAxKSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBpZiAoc2hvd0Nhbnlvbikge1xuICAgICAgLy8gU29mdCBjYW55b24gY2hhc20gc2hhZG93IGJlbmVhdGggcm9ja3NcbiAgICAgIGNvbnN0IHJpZGdlVyA9IFBoYXNlci5NYXRoLkxpbmVhcigyNCwgMTA4LCBzdHJlbmd0aCk7XG4gICAgICBnLmZpbGxTdHlsZSgweDFiMGYwOSwgMC40MiAqIHN0cmVuZ3RoKTtcbiAgICAgIGcuZmlsbFJlY3QoY2VudGVyWCAtIHJpZGdlVyAqIDAuNTYsIDAsIHJpZGdlVyAqIDEuMTIsIGgpO1xuICAgIH0gZWxzZSBpZiAodHlwZSA9PT0gJ3JpdmVyJyAmJiBzdHJlbmd0aCA+IDAuMDUpIHtcbiAgICAgIC8vIEZsb3dpbmcgdHVycXVvaXNlIHJpdmVyIGNoYW5uZWxcbiAgICAgIGNvbnN0IHJpdmVyVyA9IFBoYXNlci5NYXRoLkxpbmVhcigyMiwgMTE4LCBzdHJlbmd0aCk7XG4gICAgICAvLyBTYW5keSBiYW5rXG4gICAgICBnLmZpbGxTdHlsZSgweGM4YTk3YSwgMC43Mik7XG4gICAgICBnLmZpbGxSZWN0KGNlbnRlclggLSByaXZlclcgKiAwLjU4LCAwLCByaXZlclcgKiAxLjE2LCBoKTtcbiAgICAgIC8vIERlZXAgd2F0ZXIgYm9keVxuICAgICAgZy5maWxsU3R5bGUoMHgxZjdkOWUsIDAuOTIpO1xuICAgICAgZy5maWxsUmVjdChjZW50ZXJYIC0gcml2ZXJXICogMC40NiwgMCwgcml2ZXJXICogMC45MiwgaCk7XG4gICAgICAvLyBJbm5lciBsaWdodGVyIGN1cnJlbnRcbiAgICAgIGcuZmlsbFN0eWxlKDB4M2JhOGM5LCAwLjY1KTtcbiAgICAgIGcuZmlsbFJlY3QoY2VudGVyWCAtIHJpdmVyVyAqIDAuMjQsIDAsIHJpdmVyVyAqIDAuNDgsIGgpO1xuXG4gICAgICAvLyBBbmltYXRlZCBzY3JvbGxpbmcgd2F0ZXIgcmlwcGxlc1xuICAgICAgZy5saW5lU3R5bGUoMi4yLCAweGNmZjZmZiwgMC41NSk7XG4gICAgICBmb3IgKGxldCB5ID0gLTQwOyB5IDwgaCArIDQwOyB5ICs9IDM2KSB7XG4gICAgICAgIGNvbnN0IHd5ID0gKCh5ICsgdGhpcy53YXRlclNjcm9sbCkgJSAoaCArIDgwKSkgLSA0MDtcbiAgICAgICAgY29uc3Qgc3dheSA9IE1hdGguc2luKHd5ICogMC4wMykgKiAocml2ZXJXICogMC4xNik7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKGNlbnRlclggKyBzd2F5IC0gcml2ZXJXICogMC4xNiwgd3kpO1xuICAgICAgICBnLmxpbmVUbyhjZW50ZXJYICsgc3dheSArIHJpdmVyVyAqIDAuMTYsIHd5ICsgMTIpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdzeW1wYXRyaWMnICYmIHN0cmVuZ3RoID4gMC4wNSkge1xuICAgICAgLy8gR2xvd2luZyBhY291c3RpYyAmIHNlYXNvbmFsIGRpdmVyZ2VuY2UgY29udG91ciB3YXZlIChubyBwaHlzaWNhbCB3YWxsISlcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4ZjJiODU3LCAwLjc1ICogc3RyZW5ndGgpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IHkgPSAwOyB5IDw9IGg7IHkgKz0gMTYpIHtcbiAgICAgICAgY29uc3Qgd2F2ZSA9IE1hdGguc2luKHkgKiAwLjA0NSArIHRoaXMud2F0ZXJTY3JvbGwgKiAwLjA4KSAqICgxOCAqIHN0cmVuZ3RoKTtcbiAgICAgICAgaWYgKHkgPT09IDApIGcubW92ZVRvKGNlbnRlclggKyB3YXZlLCB5KTtcbiAgICAgICAgZWxzZSBnLmxpbmVUbyhjZW50ZXJYICsgd2F2ZSwgeSk7XG4gICAgICB9XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgZy5saW5lU3R5bGUoMiwgMHg3M2UyZDQsIDAuNjUgKiBzdHJlbmd0aCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgeSA9IDA7IHkgPD0gaDsgeSArPSAxNikge1xuICAgICAgICBjb25zdCB3YXZlID0gTWF0aC5jb3MoeSAqIDAuMDYgLSB0aGlzLndhdGVyU2Nyb2xsICogMC4xMSkgKiAoMTggKiBzdHJlbmd0aCk7XG4gICAgICAgIGlmICh5ID09PSAwKSBnLm1vdmVUbyhjZW50ZXJYICsgd2F2ZSwgeSk7XG4gICAgICAgIGVsc2UgZy5saW5lVG8oY2VudGVyWCArIHdhdmUsIHkpO1xuICAgICAgfVxuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRUZXh0dXJlRm9yU2lkZShzaWRlOiBWYWxsZXlTaWRlKTogc3RyaW5nIHtcbiAgICBjb25zdCBwb3AgPSBzaWRlID09PSAnd2VzdCcgPyB0aGlzLnNpbS53ZXN0IDogdGhpcy5zaW0uZWFzdDtcbiAgICBpZiAodGhpcy5zaW0ub3JnYW5pc20gPT09ICdzcXVpcnJlbCcpIHtcbiAgICAgIGlmIChwb3AubW9ycGhBeGlzIDwgLTAuMzUpIHJldHVybiAnc3F1aXJyZWxfYXJpZCc7XG4gICAgICBpZiAocG9wLm1vcnBoQXhpcyA+IDAuMzUpIHJldHVybiAnc3F1aXJyZWxfYWxwaW5lJztcbiAgICAgIHJldHVybiAnc3F1aXJyZWxfYmFzZSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmIChwb3AubW9ycGhBeGlzIDwgLTAuMzUpIHJldHVybiAnY2ljaGxpZF9jcmltc29uJztcbiAgICAgIGlmIChwb3AubW9ycGhBeGlzID4gMC4zNSkgcmV0dXJuICdjaWNobGlkX2NvYmFsdCc7XG4gICAgICByZXR1cm4gJ2NpY2hsaWRfYmFzZSc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDcmVhdHVyZXMoXG4gICAgZHQ6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGNlbnRlclg6IG51bWJlcixcbiAgICBwYWRZOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYmFycmllckJsb2NrZWQgPVxuICAgICAgKHRoaXMuc2ltLmJhcnJpZXJUeXBlID09PSAnY2FueW9uJyB8fCB0aGlzLnNpbS5iYXJyaWVyVHlwZSA9PT0gJ3JpdmVyJykgJiZcbiAgICAgIHRoaXMuc2ltLmJhcnJpZXJTdHJlbmd0aCA+IDAuMjUgJiZcbiAgICAgICF0aGlzLnNpbS5yZWNvbm5lY3Rpbmc7XG4gICAgY29uc3QgaGFsZkJhcnJpZXJXID0gYmFycmllckJsb2NrZWRcbiAgICAgID8gUGhhc2VyLk1hdGguTGluZWFyKDI0LCA3MiwgdGhpcy5zaW0uYmFycmllclN0cmVuZ3RoKVxuICAgICAgOiAxMDtcblxuICAgIGNvbnN0IHdlc3RUZXggPSB0aGlzLmdldFRleHR1cmVGb3JTaWRlKCd3ZXN0Jyk7XG4gICAgY29uc3QgZWFzdFRleCA9IHRoaXMuZ2V0VGV4dHVyZUZvclNpZGUoJ2Vhc3QnKTtcbiAgICBjb25zdCBlYXN0TXV0ID0gdGhpcy5zaW0uZWFzdC5yYWRpY2FsTXV0YXRpb25JZFxuICAgICAgPyBSQURJQ0FMX01VVEFUSU9OUy5maW5kKChtKSA9PiBtLmlkID09PSB0aGlzLnNpbS5lYXN0LnJhZGljYWxNdXRhdGlvbklkKVxuICAgICAgOiBudWxsO1xuXG4gICAgdGhpcy5hZ2VudHMuZm9yRWFjaCgoYSkgPT4ge1xuICAgICAgY29uc3QgcG9wID0gYS5zaWRlID09PSAnd2VzdCcgPyB0aGlzLnNpbS53ZXN0IDogdGhpcy5zaW0uZWFzdDtcbiAgICAgIGNvbnN0IGRlc2lyZWRUZXggPSBhLnNpZGUgPT09ICd3ZXN0JyA/IHdlc3RUZXggOiBlYXN0VGV4O1xuICAgICAgaWYgKGEuc3ByaXRlLnRleHR1cmUua2V5ICE9PSBkZXNpcmVkVGV4KSB7XG4gICAgICAgIGEuc3ByaXRlLnNldFRleHR1cmUoZGVzaXJlZFRleCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEFwcGx5IHN1YnRsZSByYWRpY2FsIG11dGF0aW9uIHRpbnQgb24gRWFzdCBsaW5lYWdlIHdoZW4gdW5sb2NrZWRcbiAgICAgIGlmIChhLnNpZGUgPT09ICdlYXN0JyAmJiBlYXN0TXV0KSB7XG4gICAgICAgIGEuc3ByaXRlLnNldFRpbnQoZWFzdE11dC5jb2xvclRpbnQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYS5zcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERldGVybWluZSBtb3ZlbWVudCB0YXJnZXRcbiAgICAgIGlmICh0aGlzLnNpbS5yZWNvbm5lY3RpbmcpIHtcbiAgICAgICAgLy8gU3RyZWFtIHRvd2FyZCBjZW50cmFsIGNvbnRhY3Qgem9uZSFcbiAgICAgICAgY29uc3QgY29udGFjdE9mZnNldCA9IGEuc2lkZSA9PT0gJ3dlc3QnID8gLTM0IDogMzQ7XG4gICAgICAgIGEudGFyZ2V0WCA9IGNlbnRlclggKyBjb250YWN0T2Zmc2V0ICsgTWF0aC5zaW4oYS5ob3BQaGFzZSkgKiAxNDtcbiAgICAgICAgYS50YXJnZXRZID0gUGhhc2VyLk1hdGguQ2xhbXAoYS55LCBwYWRZICsgMjAsIGggLSBwYWRZIC0gMjApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgZGlzdFRvVGFyZ2V0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihhLngsIGEueSwgYS50YXJnZXRYLCBhLnRhcmdldFkpO1xuICAgICAgICBpZiAoZGlzdFRvVGFyZ2V0IDwgMTggfHwgTWF0aC5yYW5kb20oKSA8IGR0ICogMC40NSkge1xuICAgICAgICAgIGNvbnN0IGNhbkNyb3NzID0gIWJhcnJpZXJCbG9ja2VkICYmIHRoaXMuc2ltLmdlbmVGbG93ID4gMjIgJiYgIXRoaXMuc2ltLnNwZWNpYXRlZDtcbiAgICAgICAgICBsZXQgbWluWCA9IGEuc2lkZSA9PT0gJ3dlc3QnID8gMzYgOiBjZW50ZXJYICsgaGFsZkJhcnJpZXJXICsgMTg7XG4gICAgICAgICAgbGV0IG1heFggPSBhLnNpZGUgPT09ICd3ZXN0JyA/IGNlbnRlclggLSBoYWxmQmFycmllclcgLSAxOCA6IHcgLSAzNjtcbiAgICAgICAgICBpZiAoY2FuQ3Jvc3MgJiYgTWF0aC5yYW5kb20oKSA8IHRoaXMuc2ltLmdlbmVGbG93IC8gMTQwKSB7XG4gICAgICAgICAgICBtaW5YID0gNDA7XG4gICAgICAgICAgICBtYXhYID0gdyAtIDQwO1xuICAgICAgICAgIH1cbiAgICAgICAgICBhLnRhcmdldFggPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4obWluWCwgTWF0aC5tYXgobWluWCArIDEwLCBtYXhYKSk7XG4gICAgICAgICAgYS50YXJnZXRZID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKHBhZFksIGggLSBwYWRZKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjb25zdCBzcGVlZCA9IHRoaXMuc2ltLnJlY29ubmVjdGluZyA/IDEyNSA6IDQ2ICogTWF0aC5taW4oMiwgdGhpcy5zaW0udGltZVNjYWxlKTtcbiAgICAgIGNvbnN0IGFuZ2xlID0gUGhhc2VyLk1hdGguQW5nbGUuQmV0d2VlbihhLngsIGEueSwgYS50YXJnZXRYLCBhLnRhcmdldFkpO1xuICAgICAgYS52eCArPSAoTWF0aC5jb3MoYW5nbGUpICogc3BlZWQgLSBhLnZ4KSAqIE1hdGgubWluKDEsIGR0ICogNCk7XG4gICAgICBhLnZ5ICs9IChNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIGEudnkpICogTWF0aC5taW4oMSwgZHQgKiA0KTtcblxuICAgICAgYS54ICs9IGEudnggKiBkdDtcbiAgICAgIGEueSArPSBhLnZ5ICogZHQ7XG5cbiAgICAgIC8vIEVuZm9yY2UgcGh5c2ljYWwgYmFycmllciB3YWxsXG4gICAgICBpZiAoYmFycmllckJsb2NrZWQpIHtcbiAgICAgICAgaWYgKGEuc2lkZSA9PT0gJ3dlc3QnICYmIGEueCA+IGNlbnRlclggLSBoYWxmQmFycmllclcgLSAxMikge1xuICAgICAgICAgIGEueCA9IGNlbnRlclggLSBoYWxmQmFycmllclcgLSAxMjtcbiAgICAgICAgICBhLnZ4ID0gLU1hdGguYWJzKGEudngpO1xuICAgICAgICB9IGVsc2UgaWYgKGEuc2lkZSA9PT0gJ2Vhc3QnICYmIGEueCA8IGNlbnRlclggKyBoYWxmQmFycmllclcgKyAxMikge1xuICAgICAgICAgIGEueCA9IGNlbnRlclggKyBoYWxmQmFycmllclcgKyAxMjtcbiAgICAgICAgICBhLnZ4ID0gTWF0aC5hYnMoYS52eCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgYS54ID0gUGhhc2VyLk1hdGguQ2xhbXAoYS54LCAyNiwgdyAtIDI2KTtcbiAgICAgIGEueSA9IFBoYXNlci5NYXRoLkNsYW1wKGEueSwgcGFkWSwgaCAtIHBhZFkpO1xuXG4gICAgICAvLyBIb3BwaW5nIC8gc3dpbW1pbmcgYW5pbWF0aW9uXG4gICAgICBhLmhvcFBoYXNlICs9IGR0ICogKHRoaXMuc2ltLm9yZ2FuaXNtID09PSAnc3F1aXJyZWwnID8gOC41IDogNS41KTtcbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguYWJzKE1hdGguc2luKGEuaG9wUGhhc2UpKSAqICh0aGlzLnNpbS5vcmdhbmlzbSA9PT0gJ3NxdWlycmVsJyA/IDQuNSA6IDEuNSk7XG4gICAgICBjb25zdCBoZWFkaW5nID0gTWF0aC5hdGFuMihhLnZ5LCBhLnZ4KTtcbiAgICAgIGNvbnN0IHJlc3BvbnNpdmVTY2FsZSA9IE1hdGgubWluKDEsIE1hdGgubWF4KDAuNzIsIHcgLyAxMTUwKSk7XG4gICAgICBjb25zdCBmaW5hbFNjYWxlID0gYS5iYXNlU2NhbGUgKiBwb3AuYm9keVNpemUgKiByZXNwb25zaXZlU2NhbGU7XG5cbiAgICAgIGEuc3ByaXRlLnNldFBvc2l0aW9uKGEueCwgYS55IC0gYm9iKTtcbiAgICAgIGEuc3ByaXRlLnNldFJvdGF0aW9uKGhlYWRpbmcpO1xuICAgICAgYS5zcHJpdGUuc2V0U2NhbGUoZmluYWxTY2FsZSAqICgxICsgTWF0aC5zaW4oYS5ob3BQaGFzZSkgKiAwLjA0KSwgZmluYWxTY2FsZSk7XG4gICAgICBhLnNoYWRvdy5zZXRQb3NpdGlvbihhLngsIGEueSArIDYpO1xuICAgICAgYS5zaGFkb3cuc2V0U2NhbGUocG9wLmJvZHlTaXplICogcmVzcG9uc2l2ZVNjYWxlKTtcblxuICAgICAgLy8gUGVyaW9kaWMgbWF0aW5nLXNvbmcgdmlzdWFsIHB1bHNlICYgY2hpcnBcbiAgICAgIGEuc2luZ0Nvb2xkb3duIC09IGR0O1xuICAgICAgaWYgKGEuc2luZ0Nvb2xkb3duIDw9IDAgJiYgdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgYS5zaW5nQ29vbGRvd24gPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMy44LCA3LjUpO1xuICAgICAgICBjb25zdCBwdWxzZUNvbG9yID0gYS5zaWRlID09PSAnd2VzdCcgPyAweGY1YjM0MiA6IDB4NWJlM2QyO1xuICAgICAgICB0aGlzLnB1bHNlcy5wdXNoKHtcbiAgICAgICAgICB4OiBhLngsXG4gICAgICAgICAgeTogYS55LFxuICAgICAgICAgIHJhZGl1czogMTAsXG4gICAgICAgICAgbWF4UmFkaXVzOiA0MiArIHBvcC5zb25nQmVhdHMgKiA1LFxuICAgICAgICAgIGNvbG9yOiBwdWxzZUNvbG9yLFxuICAgICAgICAgIGFscGhhOiAwLjg1LFxuICAgICAgICAgIHJpbmdzOiBNYXRoLm1heCgxLCBNYXRoLm1pbigzLCBNYXRoLnJvdW5kKHBvcC5zb25nQmVhdHMgKiAwLjQ1KSkpLFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5zb3VuZHNjYXBlPy5wbGF5TWF0aW5nQ2hpcnAoXG4gICAgICAgICAgYS5zaWRlLFxuICAgICAgICAgIHBvcC5zb25nQmVhdHMsXG4gICAgICAgICAgcG9wLnNvbmdQaXRjaCxcbiAgICAgICAgICB0aGlzLnNpbS5vcmdhbmlzbVxuICAgICAgICApO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RngoZHQ6IG51bWJlciwgdzogbnVtYmVyLCBoOiBudW1iZXIsIGNlbnRlclg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gMS4gR2VuZSBGbG93IE1pZ3JhdGlvbiBBcmNzIGFjcm9zcyB0aGUgY2VudGVyIHdoZW4gZ2VuZSBmbG93IGlzIGFjdGl2ZVxuICAgIGlmICh0aGlzLnNpbS5nZW5lRmxvdyA+IDIwICYmICF0aGlzLnNpbS5zcGVjaWF0ZWQpIHtcbiAgICAgIGNvbnN0IGZsb3dBbHBoYSA9IFBoYXNlci5NYXRoLkNsYW1wKCh0aGlzLnNpbS5nZW5lRmxvdyAtIDIwKSAvIDEwMCwgMC4xMiwgMC41NSk7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZjJkMTc5LCBmbG93QWxwaGEpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgICAgY29uc3QgeSA9IGggKiAoMC4yOCArIGkgKiAwLjIyKTtcbiAgICAgICAgY29uc3Qgb2Zmc2V0ID0gTWF0aC5zaW4odGhpcy53YXRlclNjcm9sbCAqIDAuMDUgKyBpICogMikgKiAxNjtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oY2VudGVyWCAtIDg1LCB5ICsgb2Zmc2V0KTtcbiAgICAgICAgZy5saW5lVG8oY2VudGVyWCwgeSAtIDE0ICsgb2Zmc2V0KTtcbiAgICAgICAgZy5saW5lVG8oY2VudGVyWCArIDg1LCB5ICsgb2Zmc2V0KTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gUmVjb25uZWN0aW9uIENvbnRhY3QgWm9uZSBIaWdobGlnaHRcbiAgICBpZiAodGhpcy5zaW0ucmVjb25uZWN0aW5nKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMud2F0ZXJTY3JvbGwgKiAwLjIpO1xuICAgICAgZy5saW5lU3R5bGUoMywgMHhmZmQ1N2EsIDAuNDUgKyBwdWxzZSAqIDAuNCk7XG4gICAgICBnLnN0cm9rZUVsbGlwc2UoY2VudGVyWCwgaCAqIDAuNSwgMTMwLCBoICogMC41OCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZDU3YSwgMC4wOCArIHB1bHNlICogMC4wOCk7XG4gICAgICBnLmZpbGxFbGxpcHNlKGNlbnRlclgsIGggKiAwLjUsIDEzMCwgaCAqIDAuNTgpO1xuICAgIH1cblxuICAgIC8vIDMuIE1hdGluZy1Tb25nICYgTXV0YXRpb24gUHVsc2VzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucHVsc2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wdWxzZXNbaV07XG4gICAgICBwLnJhZGl1cyArPSBkdCAqIDUyO1xuICAgICAgcC5hbHBoYSAtPSBkdCAqIDAuNzI7XG4gICAgICBpZiAocC5hbHBoYSA8PSAwIHx8IHAucmFkaXVzID49IHAubWF4UmFkaXVzKSB7XG4gICAgICAgIHRoaXMucHVsc2VzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBmb3IgKGxldCByID0gMDsgciA8IHAucmluZ3M7IHIrKykge1xuICAgICAgICBjb25zdCByciA9IE1hdGgubWF4KDIsIHAucmFkaXVzIC0gciAqIDkpO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCBwLmNvbG9yLCBwLmFscGhhICogKDEgLSByICogMC4yMikpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShwLngsIHAueSwgcnIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFN3ZWVwaW5nIFByZWRhdG9yIFNoYWRvdyAoaGF3ayBvciBwaWtlKSB3aGVuIGNsaW1hdGUgcHJlc3N1cmUgaXMgaGlnaFxuICAgIGlmICh0aGlzLnNpbS53ZXN0LnByZWRhdG9yUHJlc3N1cmUgPiAwLjQgfHwgdGhpcy5zaW0uZWFzdC5wcmVkYXRvclByZXNzdXJlID4gMC40KSB7XG4gICAgICB0aGlzLnByZWRhdG9yQW5nbGUgKz0gZHQgKiAwLjM4O1xuICAgICAgdGhpcy5wcmVkYXRvclggPSB3ICogMC41ICsgTWF0aC5jb3ModGhpcy5wcmVkYXRvckFuZ2xlKSAqICh3ICogMC4zNik7XG4gICAgICB0aGlzLnByZWRhdG9yWSA9IGggKiAwLjUgKyBNYXRoLnNpbih0aGlzLnByZWRhdG9yQW5nbGUgKiAxLjQpICogKGggKiAwLjI4KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MTQwZDA5LCAwLjE2KTtcbiAgICAgIGcuZmlsbEVsbGlwc2UodGhpcy5wcmVkYXRvclgsIHRoaXMucHJlZGF0b3JZLCA2NCwgMjApO1xuICAgICAgZy5maWxsRWxsaXBzZSh0aGlzLnByZWRhdG9yWCwgdGhpcy5wcmVkYXRvclksIDIwLCA0NCk7XG4gICAgfVxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBCYXJyaWVyVHlwZSwgT3JnYW5pc21Nb2RlLCBWYWxsZXlTaWRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgU291bmRzY2FwZSB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdENoaXJwVGltZSA9IDA7XG4gIHByaXZhdGUgbGFzdFNsaWRlVGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY2FueW9uX2RpdmVyZ2VuY2VfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA2MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBhbWJpZW50OiAnYXNzZXRzL2F1ZGlvL2Nhbnlvbl9hbWJpZW50Lm1wMycsXG4gICAgfSk7XG4gICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdhbWJpZW50Jyk7XG4gICAgaWYgKHRoaXMuYmdtTG9hZGVkICYmIHRoaXMuYmdtU3RhcnRlZCAmJiAhdGhpcy5hdWRpby5pc011dGVkKCkpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYW1iaWVudCcsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIGlmICh0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2FtYmllbnQnLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA3MDAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgdGhpcy5iZ21Mb2FkZWQgJiYgdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2FtYmllbnQnLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiAzMDAgfSk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4QW5kT3V0KCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhb3V0IHx8IGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyBjdHgsIG91dCB9O1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDUyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMjQwLCBub3cgKyAwLjA1NSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDYpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDY1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5QmFycmllclNvdW5kKHR5cGU6IEJhcnJpZXJUeXBlKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCBub3dNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChub3dNcyAtIHRoaXMubGFzdFNsaWRlVGltZSA8IDE0MCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFNsaWRlVGltZSA9IG5vd01zO1xuXG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgaWYgKHR5cGUgPT09ICdjYW55b24nKSB7XG4gICAgICAvLyBEZWVwIHRlY3RvbmljIHN0b25lIHJ1bWJsZVxuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg5Miwgbm93KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg0OCwgbm93ICsgMC4yNCk7XG4gICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjYwLCBub3cpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjIsIG5vdyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yNik7XG4gICAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC4yOCk7XG4gICAgfSBlbHNlIGlmICh0eXBlID09PSAncml2ZXInKSB7XG4gICAgICAvLyBTaGltbWVyaW5nIGZpbHRlcmVkIHdhdGVyIHJ1c2hcbiAgICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogMC4yNSk7XG4gICAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiAwLjU7XG4gICAgICB9XG4gICAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNzUwLCBub3cpO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDE0NTAsIG5vdyArIDAuMjIpO1xuICAgICAgZmlsdGVyLlEudmFsdWUgPSAyLjI7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCBub3cpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjUpO1xuICAgICAgbm9pc2UuY29ubmVjdChmaWx0ZXIpO1xuICAgICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG4gICAgICBub2lzZS5zdG9wKG5vdyArIDAuMjYpO1xuICAgIH0gZWxzZSBpZiAodHlwZSA9PT0gJ3N5bXBhdHJpYycpIHtcbiAgICAgIC8vIFJlc29uYW50IGhhcm1vbmljIGludGVydmFsIGZvciBtYXRpbmctc29uZyBuaWNoZSBzaGlmdFxuICAgICAgWzQ0MCwgNjU5LjI1XS5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyArIGlkeCAqIDAuMDUpO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMSwgbm93ICsgaWR4ICogMC4wNSk7XG4gICAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBpZHggKiAwLjA1ICsgMC4yOCk7XG4gICAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgICAgb3NjLnN0YXJ0KG5vdyArIGlkeCAqIDAuMDUpO1xuICAgICAgICBvc2Muc3RvcChub3cgKyBpZHggKiAwLjA1ICsgMC4zKTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYXlDbGljaygpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5TWF0aW5nQ2hpcnAoXG4gICAgc2lkZTogVmFsbGV5U2lkZSxcbiAgICBiZWF0czogbnVtYmVyLFxuICAgIHBpdGNoOiBudW1iZXIsXG4gICAgb3JnYW5pc206IE9yZ2FuaXNtTW9kZVxuICApOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IG5vd01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vd01zIC0gdGhpcy5sYXN0Q2hpcnBUaW1lIDwgNTUwKSByZXR1cm47XG4gICAgdGhpcy5sYXN0Q2hpcnBUaW1lID0gbm93TXM7XG5cbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgcHVsc2VDb3VudCA9IE1hdGgubWF4KDIsIE1hdGgubWluKDQsIE1hdGgucm91bmQoYmVhdHMgKiAwLjY1KSkpO1xuICAgIGNvbnN0IGJhc2VGcmVxID0gb3JnYW5pc20gPT09ICdzcXVpcnJlbCcgPyAoc2lkZSA9PT0gJ3dlc3QnID8gNzYwIDogOTQwKSA6IChzaWRlID09PSAnd2VzdCcgPyA0MjAgOiA1NjApO1xuICAgIGNvbnN0IGZyZXEgPSBiYXNlRnJlcSAqIHBpdGNoO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdWxzZUNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogKDAuMTEgLyBNYXRoLm1heCgwLjcsIGJlYXRzIC8gMy41KSk7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9IG9yZ2FuaXNtID09PSAnc3F1aXJyZWwnID8gJ3NpbmUnIDogJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSAqICgxICsgaSAqIDAuMDgpLCB0KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShmcmVxICogKG9yZ2FuaXNtID09PSAnc3F1aXJyZWwnID8gMS4yOCA6IDAuODUpLCB0ICsgMC4wNjUpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDY1LCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4wNzUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjA4KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheU11dGF0aW9uUG9wKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5XS5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDY7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMSwgdCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMjIpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlSZWNvbm5lY3Rpb25SZXN1bHQoc3BlY2lhdGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBpZiAoc3BlY2lhdGVkKSB7XG4gICAgICAvLyBUcml1bXBoYW50IHNwZWNpYXRpb24gZmFuZmFyZVxuICAgICAgY29uc3Qgbm90ZXMgPSBbMzkyLjAsIDQ5My44OCwgNTg3LjMzLCA3ODMuOTksIDk4Ny43N107XG4gICAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wODU7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjQ1KTtcbiAgICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgICBvc2Muc3RhcnQodCk7XG4gICAgICAgIG9zYy5zdG9wKHQgKyAwLjQ4KTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBHZW50bGUgaG9tb2dlbml6aW5nIGJsZW5kIGNob3JkXG4gICAgICBjb25zdCBub3RlcyA9IFs0NDAsIDM5MiwgMzQ5LjIzXTtcbiAgICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA5O1xuICAgICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEyLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjI4KTtcbiAgICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgICBvc2Muc3RhcnQodCk7XG4gICAgICAgIG9zYy5zdG9wKHQgKyAwLjMpO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBCYXJyaWVyVHlwZSxcbiAgQ2xpbWF0ZVR5cGUsXG4gIE11c2V1bUVudHJ5LFxuICBPcmdhbmlzbU1vZGUsXG4gIFJhZGljYWxNdXRhdGlvbixcbiAgU2ltU25hcHNob3QsXG4gIFZhbGxleVNpZGUsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFJBRElDQUxfTVVUQVRJT05TIH0gZnJvbSAnLi4vc2ltL2V2b2x1dGlvbic7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0QmFycmllcjogKHR5cGU6IEJhcnJpZXJUeXBlKSA9PiB2b2lkO1xuICBvbkJhcnJpZXJTbGlkZXI6IChzdHJlbmd0aDogbnVtYmVyKSA9PiB2b2lkO1xuICBvblNlbGVjdENsaW1hdGU6IChzaWRlOiBWYWxsZXlTaWRlLCBjbGltYXRlOiBDbGltYXRlVHlwZSkgPT4gdm9pZDtcbiAgb25Ub2dnbGVPcmdhbmlzbTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVTcGVlZDogKCkgPT4gdm9pZDtcbiAgb25UZXN0UmVjb25uZWN0aW9uOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdE11dGF0aW9uOiAobXV0YXRpb25JZDogc3RyaW5nKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcztcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQ6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbWlsbGVubmlhRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdlbmVGbG93VmFsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdlbmVGbG93QmFyRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRpdmVyZ2VuY2VWYWxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGl2ZXJnZW5jZUJhckVsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGJhZGdlQmVoYXZpb3JhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFkZ2VUZW1wb3JhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFkZ2VHZW5ldGljOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGJ0bk9yZ2FuaXNtOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TcGVlZDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVjb25uZWN0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5BcmNoaXZlOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBhcmNoaXZlQ291bnRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBiYXJyaWVyTW9kZVJlYWRvdXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhcnJpZXJCdXR0b25zOiBSZWNvcmQ8QmFycmllclR5cGUsIEhUTUxCdXR0b25FbGVtZW50PjtcbiAgcHJpdmF0ZSBzbGlkZXJCYXJyaWVyOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlckJhcnJpZXJWYWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgd2VzdFRyYWl0VGFnOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlYXN0VHJhaXRUYWc6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsaW1hdGVCdXR0b25zOiBIVE1MQnV0dG9uRWxlbWVudFtdO1xuXG4gIHByaXZhdGUgY2xhZG9ncmFtQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjbGFkb2dyYW1DdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCB8IG51bGw7XG4gIHByaXZhdGUgY2xhZG9ncmFtU3RhdHVzOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGV2ZW50QmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgbW9kYWxBcmNoaXZlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhcmNoaXZlR3JpZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxNdXRhdGlvbjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3BlY2lhdGlvblN1bW1hcnk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11dGF0aW9uQ2hvaWNlczogSFRNTEVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5odWRSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yb290JykhO1xuICAgIHRoaXMuYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMubWlsbGVubmlhRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1pbGxlbm5pYScpITtcbiAgICB0aGlzLmdlbmVGbG93VmFsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWdlbmVmbG93LXZhbCcpITtcbiAgICB0aGlzLmdlbmVGbG93QmFyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWdlbmVmbG93LWJhcicpITtcbiAgICB0aGlzLmRpdmVyZ2VuY2VWYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGl2ZXJnZW5jZS12YWwnKSE7XG4gICAgdGhpcy5kaXZlcmdlbmNlQmFyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRpdmVyZ2VuY2UtYmFyJykhO1xuXG4gICAgdGhpcy5iYWRnZUJlaGF2aW9yYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFkZ2UtYmVoYXZpb3JhbCcpITtcbiAgICB0aGlzLmJhZGdlVGVtcG9yYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFkZ2UtdGVtcG9yYWwnKSE7XG4gICAgdGhpcy5iYWRnZUdlbmV0aWMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFkZ2UtZ2VuZXRpYycpITtcblxuICAgIHRoaXMuYnRuT3JnYW5pc20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW9yZ2FuaXNtJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5TcGVlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlZWQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blJlY29ubmVjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVjb25uZWN0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5BcmNoaXZlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hcmNoaXZlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5hcmNoaXZlQ291bnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcmNoaXZlLWNvdW50JykhO1xuICAgIHRoaXMuYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5iYXJyaWVyTW9kZVJlYWRvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFycmllci1tb2RlLXJlYWRvdXQnKSE7XG4gICAgdGhpcy5iYXJyaWVyQnV0dG9ucyA9IHtcbiAgICAgIG5vbmU6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYmFycmllci1ub25lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgICBjYW55b246IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYmFycmllci1jYW55b24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICAgIHJpdmVyOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJhcnJpZXItcml2ZXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICAgIHN5bXBhdHJpYzogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1iYXJyaWVyLXN5bXBhdHJpYycpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIH07XG4gICAgdGhpcy5zbGlkZXJCYXJyaWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1iYXJyaWVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnNsaWRlckJhcnJpZXJWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWJhcnJpZXItdmFsJykhO1xuXG4gICAgdGhpcy53ZXN0VHJhaXRUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2VzdC10cmFpdC10YWcnKSE7XG4gICAgdGhpcy5lYXN0VHJhaXRUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWFzdC10cmFpdC10YWcnKSE7XG4gICAgdGhpcy5jbGltYXRlQnV0dG9ucyA9IEFycmF5LmZyb20oXG4gICAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignYnV0dG9uW2RhdGEtc2lkZV1bZGF0YS1jbGltYXRlXScpXG4gICAgKTtcblxuICAgIHRoaXMuY2xhZG9ncmFtQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsYWRvZ3JhbS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmNsYWRvZ3JhbUN0eCA9IHRoaXMuY2xhZG9ncmFtQ2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgdGhpcy5jbGFkb2dyYW1TdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xhZG9ncmFtLXN0YXR1cycpITtcblxuICAgIHRoaXMuZXZlbnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtYmFubmVyJykhO1xuICAgIHRoaXMubW9kYWxBcmNoaXZlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWFyY2hpdmUnKSE7XG4gICAgdGhpcy5hcmNoaXZlR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcmNoaXZlLWdyaWQnKSE7XG4gICAgdGhpcy5tb2RhbE11dGF0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLW11dGF0aW9uJykhO1xuICAgIHRoaXMuc3BlY2lhdGlvblN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlY2lhdGlvbi1zdW1tYXJ5JykhO1xuICAgIHRoaXMubXV0YXRpb25DaG9pY2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211dGF0aW9uLWNob2ljZXMnKSE7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIC8vIEFsc28gYWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aGUgdGl0bGUgYmFja2Ryb3AgdG8gc3RhcnRcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAoWydub25lJywgJ2NhbnlvbicsICdyaXZlcicsICdzeW1wYXRyaWMnXSBhcyBCYXJyaWVyVHlwZVtdKS5mb3JFYWNoKCh0eXBlKSA9PiB7XG4gICAgICB0aGlzLmJhcnJpZXJCdXR0b25zW3R5cGVdLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdEJhcnJpZXIodHlwZSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVyQmFycmllci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHZhbCA9IE51bWJlcih0aGlzLnNsaWRlckJhcnJpZXIudmFsdWUpIC8gMTAwO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25CYXJyaWVyU2xpZGVyKHZhbCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNsaW1hdGVCdXR0b25zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBzaWRlID0gYnRuLmRhdGFzZXQuc2lkZSBhcyBWYWxsZXlTaWRlO1xuICAgICAgICBjb25zdCBjbGltYXRlID0gYnRuLmRhdGFzZXQuY2xpbWF0ZSBhcyBDbGltYXRlVHlwZTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RDbGltYXRlKHNpZGUsIGNsaW1hdGUpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk9yZ2FuaXNtLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVPcmdhbmlzbSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TcGVlZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlU3BlZWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVjb25uZWN0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25UZXN0UmVjb25uZWN0aW9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkFyY2hpdmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm1vZGFsQXJjaGl2ZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtYXJjaGl2ZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMubW9kYWxBcmNoaXZlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbEFyY2hpdmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLm1vZGFsQXJjaGl2ZSkge1xuICAgICAgICB0aGlzLm1vZGFsQXJjaGl2ZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtbXV0YXRpb24nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm1vZGFsTXV0YXRpb24uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ0F1ZGlvIE9uJztcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUaXRsZVZpc2libGUodmlzaWJsZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh2aXNpYmxlKSB7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmh1ZFJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dCYW5uZXIobWVzc2FnZTogc3RyaW5nLCB0b25lOiAnaW5mbycgfCAnc3VjY2VzcycgfCAnd2FybmluZycgPSAnaW5mbycsIGR1cmF0aW9uTXMgPSA0MjAwKTogdm9pZCB7XG4gICAgdGhpcy5ldmVudEJhbm5lci50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5ldmVudEJhbm5lci5jbGFzc05hbWUgPSBgZXZlbnQtYmFubmVyIHZpc2libGUgJHt0b25lID09PSAnaW5mbycgPyAnJyA6IHRvbmV9YDtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG5cbiAgcHVibGljIHJlbmRlckFyY2hpdmUoZW50cmllczogTXVzZXVtRW50cnlbXSk6IHZvaWQge1xuICAgIHRoaXMuYXJjaGl2ZUNvdW50RWwudGV4dENvbnRlbnQgPSBTdHJpbmcoZW50cmllcy5sZW5ndGgpO1xuICAgIGlmIChlbnRyaWVzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5hcmNoaXZlR3JpZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJhcmNoaXZlLWNhcmRcIiBzdHlsZT1cImdyaWQtY29sdW1uOiAxIC8gLTE7XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNwZWNpZXMtYmlub21pYWxcIj5ObyBjYXRhbG9nZWQgc3BlY2llcyB5ZXQ8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3BlY2llcy1kZXNjXCI+XG4gICAgICAgICAgICBSYWlzZSBhIENhbnlvbiBvciBSaXZlciBiYXJyaWVyIChvciBhY3RpdmF0ZSBTb25nIFNoaWZ0KSwgY29udHJhc3QgdGhlIFdlc3QgYW5kIEVhc3QgY2xpbWF0ZXMsIHdhaXQgdW50aWwgRGl2ZXJnZW5jZSByZWFjaGVzIDc1JSssIHRoZW4gY2xpY2sgPHN0cm9uZz5UZXN0IFJlY29ubmVjdGlvbjwvc3Ryb25nPiFcbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuYXJjaGl2ZUdyaWQuaW5uZXJIVE1MID0gZW50cmllc1xuICAgICAgLm1hcChcbiAgICAgICAgKGUpID0+IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJhcmNoaXZlLWNhcmRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNwZWNpZXMtYmlub21pYWxcIj4ke2Uud2VzdFNwZWNpZXNOYW1lfSAmYW1wOyAke2UuZWFzdFNwZWNpZXNOYW1lfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3BlY2llcy1tZXRhXCI+JHtlLm1pbGxlbm5pYVRha2VufSBreXIgXHUyMDIyICR7ZS5iYXJyaWVyVXNlZC50b1VwcGVyQ2FzZSgpfSBcdTIwMjIgJHtlLmRvbWluYW50SXNvbGF0aW9ufSBJc29sYXRpb248L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNwZWNpZXMtZGVzY1wiPlxuICAgICAgICAgIDxzdHJvbmc+V2VzdDo8L3N0cm9uZz4gJHtlLndlc3RDb21tb25OYW1lfSAoJHtlLndlc3RDbGltYXRlfSk8YnIvPlxuICAgICAgICAgIDxzdHJvbmc+RWFzdDo8L3N0cm9uZz4gJHtlLmVhc3RDb21tb25OYW1lfSAoJHtlLmVhc3RDbGltYXRlfSlcbiAgICAgICAgICAke2UucmFkaWNhbE11dGF0aW9uTmFtZSA/IGA8YnIvPjxzdHJvbmc+UmFkaWNhbCBNdXRhdGlvbjo8L3N0cm9uZz4gJHtlLnJhZGljYWxNdXRhdGlvbk5hbWV9YCA6ICcnfVxuICAgICAgICAgICR7ZS5kb21pbm9FZmZlY3QgPyBgPGJyLz48c3Ryb25nPkVjb3N5c3RlbSBEb21pbm86PC9zdHJvbmc+ICR7ZS5kb21pbm9FZmZlY3R9YCA6ICcnfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGBcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuUmFkaWNhbE11dGF0aW9uTW9kYWwoZW50cnk6IE11c2V1bUVudHJ5LCBvcmdhbmlzbTogT3JnYW5pc21Nb2RlKTogdm9pZCB7XG4gICAgdGhpcy5zcGVjaWF0aW9uU3VtbWFyeS5pbm5lckhUTUwgPSBgXG4gICAgICA8c3Ryb25nPiR7ZW50cnkud2VzdFNwZWNpZXNOYW1lfTwvc3Ryb25nPiAoJHtlbnRyeS53ZXN0Q29tbW9uTmFtZX0pIGFuZFxuICAgICAgPHN0cm9uZz4ke2VudHJ5LmVhc3RTcGVjaWVzTmFtZX08L3N0cm9uZz4gKCR7ZW50cnkuZWFzdENvbW1vbk5hbWV9KSBkaXZlcmdlZCBvdmVyXG4gICAgICA8c3Ryb25nPiR7ZW50cnkubWlsbGVubmlhVGFrZW59IGt5cjwvc3Ryb25nPiB2aWEgPHN0cm9uZz4ke2VudHJ5LmRvbWluYW50SXNvbGF0aW9ufSBJc29sYXRpb248L3N0cm9uZz4uXG4gICAgICBCb3RoIGhhdmUgYmVlbiBjYXRhbG9nZWQgaW4geW91ciBNdXNldW0gQXJjaGl2ZSFcbiAgICBgO1xuXG4gICAgY29uc3QgY2hvaWNlczogUmFkaWNhbE11dGF0aW9uW10gPSBSQURJQ0FMX01VVEFUSU9OUy5maWx0ZXIoKG0pID0+IG0ub3JnYW5pc20gPT09IG9yZ2FuaXNtKTtcbiAgICB0aGlzLm11dGF0aW9uQ2hvaWNlcy5pbm5lckhUTUwgPSAnJztcbiAgICBjaG9pY2VzLmZvckVhY2goKG11dCkgPT4ge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY2FyZC50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdtdXRhdGlvbi1jYXJkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibXV0YXRpb24tbmFtZVwiPiR7bXV0Lm5hbWV9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzcGVjaWVzLWRlc2NcIj4ke211dC5kZXNjcmlwdGlvbn08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm11dGF0aW9uLWVmZmVjdFwiPkRvbWlubzogJHttdXQuZG9taW5vVGl0bGV9PC9kaXY+XG4gICAgICBgO1xuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5tb2RhbE11dGF0aW9uLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdE11dGF0aW9uKG11dC5pZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMubXV0YXRpb25DaG9pY2VzLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbE11dGF0aW9uLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShzbmFwOiBTaW1TbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMubWlsbGVubmlhRWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLmZsb29yKHNuYXAubWlsbGVubmlhKX0ga3lyYDtcblxuICAgIGNvbnN0IGdmID0gTWF0aC5yb3VuZChzbmFwLmdlbmVGbG93KTtcbiAgICB0aGlzLmdlbmVGbG93VmFsRWwudGV4dENvbnRlbnQgPSBgJHtnZn0lYDtcbiAgICB0aGlzLmdlbmVGbG93QmFyRWwuc3R5bGUud2lkdGggPSBgJHtnZn0lYDtcblxuICAgIGNvbnN0IGRpdiA9IE1hdGgucm91bmQoc25hcC5kaXZlcmdlbmNlKTtcbiAgICB0aGlzLmRpdmVyZ2VuY2VWYWxFbC50ZXh0Q29udGVudCA9IGAke2Rpdn0lYDtcbiAgICB0aGlzLmRpdmVyZ2VuY2VCYXJFbC5zdHlsZS53aWR0aCA9IGAke2Rpdn0lYDtcblxuICAgIHRoaXMudXBkYXRlQmFkZ2UodGhpcy5iYWRnZUJlaGF2aW9yYWwsIHNuYXAuaXNvbGF0aW9uLmJlaGF2aW9yYWwpO1xuICAgIHRoaXMudXBkYXRlQmFkZ2UodGhpcy5iYWRnZVRlbXBvcmFsLCBzbmFwLmlzb2xhdGlvbi50ZW1wb3JhbCk7XG4gICAgdGhpcy51cGRhdGVCYWRnZSh0aGlzLmJhZGdlR2VuZXRpYywgc25hcC5pc29sYXRpb24uZ2VuZXRpYyk7XG5cbiAgICB0aGlzLmJ0bk9yZ2FuaXNtLnRleHRDb250ZW50ID0gc25hcC5vcmdhbmlzbSA9PT0gJ3NxdWlycmVsJyA/ICdTcXVpcnJlbHMnIDogJ0NpY2hsaWRzJztcbiAgICB0aGlzLmJ0blNwZWVkLnRleHRDb250ZW50ID0gc25hcC5wYXVzZWQgPyAnUGF1c2VkJyA6IGAke3NuYXAudGltZVNjYWxlfXhgO1xuXG4gICAgLy8gUmVjb25uZWN0aW9uIENUQSBwdWxzZSB3aGVuIHJlYWR5IGZvciBzcGVjaWF0aW9uIHRlc3RcbiAgICBjb25zdCByZWFkeSA9ICFzbmFwLnNwZWNpYXRlZCAmJiAoc25hcC5kaXZlcmdlbmNlID49IDc1IHx8IHNuYXAuaXNvbGF0aW9uLmJlaGF2aW9yYWwgPj0gODAgfHwgc25hcC5pc29sYXRpb24udGVtcG9yYWwgPj0gODAgfHwgc25hcC5pc29sYXRpb24uZ2VuZXRpYyA+PSA4MCk7XG4gICAgdGhpcy5idG5SZWNvbm5lY3QudGV4dENvbnRlbnQgPSBzbmFwLnJlY29ubmVjdGluZ1xuICAgICAgPyAnVGVzdGluZyBDb250YWN0Li4uJ1xuICAgICAgOiBzbmFwLnNwZWNpYXRlZFxuICAgICAgICA/ICdOZXcgVmFsbGV5IFNwbGl0J1xuICAgICAgICA6ICdUZXN0IFJlY29ubmVjdGlvbic7XG4gICAgdGhpcy5idG5SZWNvbm5lY3QuY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHktcHVsc2UnLCByZWFkeSk7XG5cbiAgICAvLyBCYXJyaWVyIGNvbnRyb2xzIHN5bmNcbiAgICBjb25zdCBtb2RlTmFtZXM6IFJlY29yZDxCYXJyaWVyVHlwZSwgc3RyaW5nPiA9IHtcbiAgICAgIG5vbmU6ICdPcGVuIFZhbGxleScsXG4gICAgICBjYW55b246ICdUZWN0b25pYyBDYW55b24nLFxuICAgICAgcml2ZXI6ICdSaXZlciBCYXJyaWVyJyxcbiAgICAgIHN5bXBhdHJpYzogJ1N5bXBhdHJpYyBTb25nIFNoaWZ0JyxcbiAgICB9O1xuICAgIHRoaXMuYmFycmllck1vZGVSZWFkb3V0LnRleHRDb250ZW50ID0gbW9kZU5hbWVzW3NuYXAuYmFycmllclR5cGVdO1xuXG4gICAgKFsnbm9uZScsICdjYW55b24nLCAncml2ZXInLCAnc3ltcGF0cmljJ10gYXMgQmFycmllclR5cGVbXSkuZm9yRWFjaCgodCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5iYXJyaWVyQnV0dG9uc1t0XTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnLCAncml2ZXItYWN0aXZlJywgJ2FscGluZS1hY3RpdmUnKTtcbiAgICAgIGlmIChzbmFwLmJhcnJpZXJUeXBlID09PSB0KSB7XG4gICAgICAgIGlmICh0ID09PSAncml2ZXInKSBidG4uY2xhc3NMaXN0LmFkZCgncml2ZXItYWN0aXZlJyk7XG4gICAgICAgIGVsc2UgaWYgKHQgPT09ICdzeW1wYXRyaWMnKSBidG4uY2xhc3NMaXN0LmFkZCgnYWxwaW5lLWFjdGl2ZScpO1xuICAgICAgICBlbHNlIGJ0bi5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQoc25hcC5iYXJyaWVyU3RyZW5ndGggKiAxMDApO1xuICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSB0aGlzLnNsaWRlckJhcnJpZXIpIHtcbiAgICAgIHRoaXMuc2xpZGVyQmFycmllci52YWx1ZSA9IFN0cmluZyhwY3QpO1xuICAgIH1cbiAgICB0aGlzLnNsaWRlckJhcnJpZXJWYWwudGV4dENvbnRlbnQgPSBgJHtwY3R9JWA7XG5cbiAgICAvLyBDbGltYXRlIGJ1dHRvbnMgJiB0cmFpdCB0YWdzXG4gICAgdGhpcy5jbGltYXRlQnV0dG9ucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGNvbnN0IHNpZGUgPSBidG4uZGF0YXNldC5zaWRlIGFzIFZhbGxleVNpZGU7XG4gICAgICBjb25zdCBjbGltYXRlID0gYnRuLmRhdGFzZXQuY2xpbWF0ZSBhcyBDbGltYXRlVHlwZTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IChzaWRlID09PSAnd2VzdCcgPyBzbmFwLndlc3QuY2xpbWF0ZSA6IHNuYXAuZWFzdC5jbGltYXRlKSA9PT0gY2xpbWF0ZTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBhY3RpdmUgJiYgY2xpbWF0ZSAhPT0gJ2FscGluZScpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FscGluZS1hY3RpdmUnLCBhY3RpdmUgJiYgY2xpbWF0ZSA9PT0gJ2FscGluZScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy53ZXN0VHJhaXRUYWcudGV4dENvbnRlbnQgPSB0aGlzLmZvcm1hdFRyYWl0VGFnKHNuYXAud2VzdC5tb3JwaEF4aXMsIHNuYXAub3JnYW5pc20pO1xuICAgIHRoaXMuZWFzdFRyYWl0VGFnLnRleHRDb250ZW50ID0gdGhpcy5mb3JtYXRUcmFpdFRhZyhzbmFwLmVhc3QubW9ycGhBeGlzLCBzbmFwLm9yZ2FuaXNtKTtcblxuICAgIHRoaXMuY2xhZG9ncmFtU3RhdHVzLnRleHRDb250ZW50ID0gc25hcC5zcGVjaWF0ZWRcbiAgICAgID8gJzIgU3BlY2llcydcbiAgICAgIDogc25hcC5kaXZlcmdlbmNlID49IDUwXG4gICAgICAgID8gJ0RpdmVyZ2luZydcbiAgICAgICAgOiAnMSBTcGVjaWVzJztcblxuICAgIHRoaXMuZHJhd0NsYWRvZ3JhbShzbmFwKTtcbiAgfVxuXG4gIHByaXZhdGUgZm9ybWF0VHJhaXRUYWcobW9ycGhBeGlzOiBudW1iZXIsIG9yZ2FuaXNtOiBPcmdhbmlzbU1vZGUpOiBzdHJpbmcge1xuICAgIGlmIChvcmdhbmlzbSA9PT0gJ3NxdWlycmVsJykge1xuICAgICAgaWYgKG1vcnBoQXhpcyA8IC0wLjM1KSByZXR1cm4gJ01lc2EgVHVmdC1FYXInO1xuICAgICAgaWYgKG1vcnBoQXhpcyA+IDAuMzUpIHJldHVybiAnQWxwaW5lIFBsdW1lLVRhaWwnO1xuICAgICAgcmV0dXJuICdBbmNlc3RyYWwgVmFsbGV5JztcbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKG1vcnBoQXhpcyA8IC0wLjM1KSByZXR1cm4gJ0NyaW1zb24gU2hhbGxvdyc7XG4gICAgICBpZiAobW9ycGhBeGlzID4gMC4zNSkgcmV0dXJuICdDb2JhbHQgRGVlcCc7XG4gICAgICByZXR1cm4gJ0FuY2VzdHJhbCBCYXNpbic7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVCYWRnZShlbDogSFRNTEVsZW1lbnQsIHZhbHVlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKHZhbHVlKTtcbiAgICBjb25zdCBwY3RTcGFuID0gZWwucXVlcnlTZWxlY3RvcignLmlzby1wY3QnKTtcbiAgICBpZiAocGN0U3BhbikgcGN0U3Bhbi50ZXh0Q29udGVudCA9IGAke3BjdH0lYDtcbiAgICBlbC5jbGFzc0xpc3QudG9nZ2xlKCdjb21wbGV0ZScsIHBjdCA+PSA4MCk7XG4gICAgZWwuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgcGN0ID49IDM1ICYmIHBjdCA8IDgwKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NsYWRvZ3JhbShzbmFwOiBTaW1TbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY2xhZG9ncmFtQ3R4O1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3QgdyA9IHRoaXMuY2xhZG9ncmFtQ2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmNsYWRvZ3JhbUNhbnZhcy5oZWlnaHQ7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFN1YnRsZSB0aW1lIGdyaWRsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIzNSwgMjA2LCAxNTgsIDAuMTIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBmb3IgKGxldCB4ID0gNDA7IHggPCB3OyB4ICs9IDU1KSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIDQpO1xuICAgICAgY3R4LmxpbmVUbyh4LCBoIC0gNCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY29uc3QgaGlzdG9yeSA9IHNuYXAubGluZWFnZUhpc3Rvcnk7XG4gICAgaWYgKGhpc3RvcnkubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBtaWRZID0gaCAqIDAuNTtcbiAgICBjb25zdCBtYXhTcHJlYWQgPSBoICogMC4zNjtcbiAgICBjb25zdCBwYWRYID0gMTQ7XG4gICAgY29uc3QgdXNhYmxlVyA9IHcgLSBwYWRYICogMjtcblxuICAgIC8vIERyYXcgV2VzdCAodXBwZXIgYW1iZXIgYnJhbmNoKSBhbmQgRWFzdCAobG93ZXIgdGVhbCBicmFuY2gpXG4gICAgY29uc3QgZHJhd0JyYW5jaCA9IChkaXI6IC0xIHwgMSwgY29sb3I6IHN0cmluZykgPT4ge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi42O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgaGlzdG9yeS5mb3JFYWNoKChwdCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHggPSBwYWRYICsgKGhpc3RvcnkubGVuZ3RoID09PSAxID8gMCA6IChpZHggLyAoaGlzdG9yeS5sZW5ndGggLSAxKSkgKiB1c2FibGVXKTtcbiAgICAgICAgY29uc3Qgc3ByZWFkID0gKHB0LmRpdmVyZ2VuY2UgLyAxMDApICogbWF4U3ByZWFkO1xuICAgICAgICBjb25zdCB5ID0gbWlkWSArIGRpciAqIHNwcmVhZDtcbiAgICAgICAgaWYgKGlkeCA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgfSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIEVuZCBub2RlIGRvdFxuICAgICAgY29uc3QgbGFzdCA9IGhpc3RvcnlbaGlzdG9yeS5sZW5ndGggLSAxXTtcbiAgICAgIGNvbnN0IGx4ID0gcGFkWCArIChoaXN0b3J5Lmxlbmd0aCA9PT0gMSA/IDAgOiB1c2FibGVXKTtcbiAgICAgIGNvbnN0IGx5ID0gbWlkWSArIGRpciAqICgobGFzdC5kaXZlcmdlbmNlIC8gMTAwKSAqIG1heFNwcmVhZCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gc25hcC5zcGVjaWF0ZWQgPyAnIzdlZjJiMicgOiBjb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMobHgsIGx5LCBzbmFwLnNwZWNpYXRlZCA/IDQuNSA6IDMuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9O1xuXG4gICAgZHJhd0JyYW5jaCgtMSwgJyNmMGE4NDgnKTtcbiAgICBkcmF3QnJhbmNoKDEsICcjNThkOWM3Jyk7XG5cbiAgICAvLyBTdWJ0bGUgZ2VuZS1mbG93IHJ1bmdzIHdoZW4gZ2VuZSBmbG93IGlzIGFjdGl2ZVxuICAgIGlmIChzbmFwLmdlbmVGbG93ID4gMjUgJiYgIXNuYXAuc3BlY2lhdGVkICYmIGhpc3RvcnkubGVuZ3RoID4gMikge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQyLCAyMDksIDEyMSwgMC4zNSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IGhpc3RvcnkubGVuZ3RoOyBpICs9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IoaGlzdG9yeS5sZW5ndGggLyA2KSkpIHtcbiAgICAgICAgY29uc3QgcHQgPSBoaXN0b3J5W2ldO1xuICAgICAgICBpZiAocHQuZ2VuZUZsb3cgPCAyNSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IHggPSBwYWRYICsgKGkgLyAoaGlzdG9yeS5sZW5ndGggLSAxKSkgKiB1c2FibGVXO1xuICAgICAgICBjb25zdCBzcHJlYWQgPSAocHQuZGl2ZXJnZW5jZSAvIDEwMCkgKiBtYXhTcHJlYWQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyh4LCBtaWRZIC0gc3ByZWFkKTtcbiAgICAgICAgY3R4LmxpbmVUbyh4LCBtaWRZICsgc3ByZWFkKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFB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O0FBQ2IsWUFBSSxPQUFPLElBQUksWUFBWSxDQUFDO0FBQUEsTUFDOUI7QUFBQSxNQUNBLFNBQVM7QUFDUCxZQUFJLFNBQVM7QUFDYixZQUFJLE9BQU8sSUFBSSxZQUFZLENBQUM7QUFBQSxNQUM5QjtBQUFBLE1BQ0E7QUFBQSxNQUNBLFdBQVcsTUFBbUIsVUFBbUI7QUFDL0MsWUFBSSxXQUFXLE1BQU0sUUFBUTtBQUM3QixZQUFJLE9BQU8sSUFBSSxZQUFZLENBQUM7QUFDNUIsd0JBQWdCO0FBQUEsTUFDbEI7QUFBQSxNQUNBLFdBQVcsTUFBa0IsU0FBc0I7QUFDakQsWUFBSSxXQUFXLE1BQU0sT0FBTztBQUM1QixZQUFJLE9BQU8sSUFBSSxZQUFZLENBQUM7QUFDNUIsd0JBQWdCO0FBQUEsTUFDbEI7QUFBQSxNQUNBLG1CQUFtQjtBQUNqQixZQUFJLHNCQUFzQjtBQUMxQixjQUFNLFNBQVMsSUFBSSx3QkFBd0I7QUFDM0MsWUFBSSxPQUFPLElBQUksWUFBWSxDQUFDO0FBQzVCLHdCQUFnQjtBQUNoQixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxvQkFBZ0I7QUFBQSxFQUNsQjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
