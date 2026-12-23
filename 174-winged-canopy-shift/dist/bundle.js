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

  // ../tmp/pf-build-phaser-shim-3JrHsu/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-3JrHsu/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio.ts
  var SFX_URLS = {
    swoop: "assets/audio/sfx_swoop.wav",
    snatch: "assets/audio/sfx_snatch.wav",
    flutter: "assets/audio/sfx_flutter.wav",
    click: "assets/audio/sfx_click.wav",
    breed: "assets/audio/sfx_breed.wav",
    chime: "assets/audio/sfx_chime.wav",
    disruption: "assets/audio/sfx_disruption.wav"
  };
  var AudioManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgm = null;
    unlocked = false;
    muted = false;
    loadingStarted = false;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
    }
    isMuted() {
      return this.muted;
    }
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {
        });
      }
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        void this.preloadSfx();
      }
      if (!this.bgm) {
        const el = new Audio("assets/audio/canopy_theme.mp3");
        el.loop = true;
        el.volume = this.muted ? 0 : 0.28;
        this.bgm = el;
      }
      this.unlocked = true;
      if (!this.muted && this.bgm && this.bgm.paused) {
        void this.bgm.play().catch(() => {
        });
      }
    }
    async preloadSfx() {
      if (!this.ctx) return;
      const entries = Object.entries(SFX_URLS);
      await Promise.all(
        entries.map(async ([key, url]) => {
          try {
            const res = await fetch(url);
            if (!res.ok) return;
            const arr = await res.arrayBuffer();
            if (this.ctx) {
              const decoded = await this.ctx.decodeAudioData(arr);
              this.buffers.set(key, decoded);
            }
          } catch {
          }
        })
      );
    }
    setMuted(mute) {
      this.muted = mute;
      if (this.bgm) {
        this.bgm.volume = this.muted ? 0 : 0.28;
        if (this.muted) {
          this.bgm.pause();
        } else if (this.unlocked) {
          void this.bgm.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    playSfx(key, volume = 0.55) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      const buf = this.buffers.get(key);
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buf;
        src.playbackRate.value = 0.94 + Math.random() * 0.12;
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "winged_canopy_shift_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    completedCenturies: 0,
    unlockedMilestones: [],
    muted: false
  };
  var memoryStore = /* @__PURE__ */ new Map();
  function safeLocalGet(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  function safeLocalSet(key, val) {
    memoryStore.set(key, val);
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch {
    }
  }
  async function loadSaveData() {
    let raw = null;
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        raw = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } else {
        raw = safeLocalGet(STORAGE_KEY);
      }
    } catch {
      raw = safeLocalGet(STORAGE_KEY);
    }
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, unlockedMilestones: [] };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      bestScore: Number.isFinite(obj.bestScore) ? Number(obj.bestScore) : 0,
      completedCenturies: Number.isFinite(obj.completedCenturies) ? Number(obj.completedCenturies) : 0,
      unlockedMilestones: Array.isArray(obj.unlockedMilestones) ? obj.unlockedMilestones.filter((m) => typeof m === "string") : [],
      muted: Boolean(obj.muted)
    };
  }
  function saveProgress(data) {
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        void storage.set(STORAGE_KEY, data);
      } else {
        safeLocalSet(STORAGE_KEY, data);
      }
    } catch {
      safeLocalSet(STORAGE_KEY, data);
    }
  }
  function registerAutoSave(getData) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [STORAGE_KEY]: getData() }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/sim/CanopyScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data.ts
  var START_YEAR = 1850;
  var CENTURY_END_YEAR = 2e3;
  var SECONDS_PER_YEAR = 2;
  var ERAS = [
    {
      id: "pre_industrial",
      name: "Pre-Industrial Birch",
      startYear: 1850,
      endYear: 1874,
      startSoot: 0.06,
      endSoot: 0.16,
      summary: "Pale silver birch trunks cloaked in foliose lichen favor light-speckled typica moths."
    },
    {
      id: "coal_expansion",
      name: "Coal & Steam Expansion",
      startYear: 1875,
      endYear: 1909,
      startSoot: 0.16,
      endSoot: 0.68,
      summary: "Factory chimneys coat woodland trunks with coal ash, killing sensitive lichens."
    },
    {
      id: "peak_smog",
      name: "Peak Industrial Smog",
      startYear: 1910,
      endYear: 1949,
      startSoot: 0.68,
      endSoot: 0.94,
      summary: "Charcoal-blackened bark conceals melanic carbonaria moths while exposing pale wings."
    },
    {
      id: "clean_air_act",
      name: "Clean Air Transition",
      startYear: 1950,
      endYear: 1974,
      startSoot: 0.94,
      endSoot: 0.42,
      summary: "Smoke-control laws clear the skies; rain washes soot from bark and pale lichens return."
    },
    {
      id: "canopy_recovery",
      name: "Canopy Recovery",
      startYear: 1975,
      endYear: 2100,
      startSoot: 0.42,
      endSoot: 0.1,
      summary: "Silver birch trunks and lush lichens rebound, reversing directional selection back to typica."
    }
  ];
  var MORPHS = {
    typica: {
      id: "typica",
      name: "Typica (Light)",
      scientificName: "B. betularia f. typica",
      textureKey: "moth_typica",
      baseTone: 0.1,
      colorHex: "#e8e2d0",
      isMutant: false,
      unlockCost: 0,
      traitSummary: "Recessive pale-speckled morph (cc). Masters camouflage on lichen-silver birch bark."
    },
    carbonaria: {
      id: "carbonaria",
      name: "Carbonaria (Dark)",
      scientificName: "B. betularia f. carbonaria",
      textureKey: "moth_carbonaria",
      baseTone: 0.92,
      colorHex: "#4f5660",
      isMutant: false,
      unlockCost: 0,
      traitSummary: "Dominant melanic morph (CC / Cc). Blends invisibly into charcoal-soot trunks."
    },
    mutant_lichen: {
      id: "mutant_lichen",
      name: "Lichen Weaver",
      scientificName: "B. betularia var. viridis",
      textureKey: "moth_mutant_lichen",
      baseTone: 0.24,
      colorHex: "#7cb584",
      isMutant: true,
      unlockCost: 35,
      traitSummary: "Exotic moss-vein mutant. Gains 75% stealth bonus on lichen patches and epiphytic ferns."
    },
    mutant_ember: {
      id: "mutant_ember",
      name: "Ember Vein",
      scientificName: "B. betularia var. ignis",
      textureKey: "moth_mutant_ember",
      baseTone: 0.78,
      colorHex: "#d48742",
      isMutant: true,
      unlockCost: 55,
      traitSummary: "Exotic copper-charcoal mutant. Thrives on dark soot and resists Wildfire Smoke stress."
    },
    mutant_frost: {
      id: "mutant_frost",
      name: "Glacial Frost",
      scientificName: "B. betularia var. nivis",
      textureKey: "moth_mutant_frost",
      baseTone: 0.16,
      colorHex: "#9ac6df",
      isMutant: true,
      unlockCost: 75,
      traitSummary: "Exotic pale crystalline mutant. Immune to Unseasonable Frost and blends on pale bark."
    }
  };
  var MILESTONES = [
    {
      id: "first_rescue",
      title: "Steady Hand",
      description: "Relocate a moth onto better-camouflaged bark or away from a swooping bird.",
      encyclopediaId: "camouflage",
      rewardResearch: 20
    },
    {
      id: "first_cross",
      title: "Field Geneticist",
      description: "Perform your first selective trait cross in the Breeding panel.",
      encyclopediaId: "mendelian",
      rewardResearch: 20
    },
    {
      id: "melanic_shift",
      title: "Industrial Melanism",
      description: "Observe dark carbonaria moths surpass 60% of the canopy population.",
      encyclopediaId: "directional_selection",
      rewardResearch: 30
    },
    {
      id: "mutant_unlocked",
      title: "Novel Variant",
      description: "Unlock and splice an exotic wing pattern in the Genetic Mutation Lab.",
      encyclopediaId: "mutation",
      rewardResearch: 25
    },
    {
      id: "survive_disruption",
      title: "Weathering the Storm",
      description: "Guide the population safely through an environmental disruption.",
      encyclopediaId: "disruptions",
      rewardResearch: 25
    },
    {
      id: "clean_air_reversal",
      title: "Reverse Selection",
      description: "Witness light typica moths reclaim 55%+ after Clean Air Recovery begins (1955+).",
      encyclopediaId: "clean_air",
      rewardResearch: 40
    },
    {
      id: "century_guardian",
      title: "Century Naturalist",
      description: "Sustain a living peppered moth lineage from 1850 all the way to the year 2000.",
      encyclopediaId: "dominoes",
      rewardResearch: 50
    }
  ];
  var ENCYCLOPEDIA = {
    camouflage: {
      id: "camouflage",
      title: "Cryptic Coloration & Visual Predation",
      tag: "Ecology",
      body: "Peppered moths rest motionless on tree trunks by day. Insectivorous birds hunt by sight, spotting wings that contrast sharply against local bark and lichen tones."
    },
    mendelian: {
      id: "mendelian",
      title: "Dominant & Recessive Wing Alleles",
      tag: "Genetics",
      body: "The dark carbonaria trait is controlled by a dominant allele (C), while light typica is recessive (cc). Crossing two dark carriers (Cc \xD7 Cc) can still yield pale offspring."
    },
    directional_selection: {
      id: "directional_selection",
      title: "Directional Selection & Industrial Melanism",
      tag: "Evolution",
      body: "When coal soot blackened 19th-century birch woods, survival odds flipped rapidly. Dark moths survived to reproduce far more often, driving the melanic allele from <2% to >90%."
    },
    mutation: {
      id: "mutation",
      title: "Genetic Mutation & Phenotypic Diversity",
      tag: "Mutation Lab",
      body: "Random DNA mutations introduce novel wing pigments and micro-habitat adaptations. While rare at first, beneficial mutations can buffer a population against sudden shocks."
    },
    disruptions: {
      id: "disruptions",
      title: "Abiotic Shocks & Ecological Bottlenecks",
      tag: "Climate",
      body: "Acid rain strips delicate lichens, wildfire smoke darkens skies, and unseasonable frosts chill breeding cycles\u2014testing whether genetic diversity can prevent extinction."
    },
    clean_air: {
      id: "clean_air",
      title: "Clean Air Recovery & Selection Reversal",
      tag: "Conservation",
      body: "Following mid-20th-century Clean Air legislation, soot washed away and silver lichens recolonized birch bark. Predatory birds shifted back to eating dark moths, restoring typica."
    },
    dominoes: {
      id: "dominoes",
      title: "Trophic Cascades & Ecosystem Dominoes",
      tag: "Ecosystem",
      body: "No species evolves in isolation. Expanding epiphytic ferns create new micro-shelters, while secondary predators like tawny owls reshape canopy hunting pressure."
    }
  };
  var DISRUPTION_INFO = {
    acid_rain: {
      name: "Acid Rain",
      description: "Corrosive rainfall shrinks pale lichen patches and exposes pale wings.",
      durationSec: 15
    },
    wildfire_smoke: {
      name: "Wildfire Smoke",
      description: "Thick drifting smoke & ash darken the canopy temporarily. Ember Vein thrives.",
      durationSec: 15
    },
    frost: {
      name: "Unseasonable Frost",
      description: "Sudden rime frost chills breeding and pales bark. Glacial Frost is immune.",
      durationSec: 15
    }
  };
  function getEraForYear(year) {
    for (let i = ERAS.length - 1; i >= 0; i--) {
      if (year >= ERAS[i].startYear) return ERAS[i];
    }
    return ERAS[0];
  }
  function getTargetSootForYear(year) {
    const era = getEraForYear(year);
    const span = Math.max(1, era.endYear - era.startYear);
    const t = Math.max(0, Math.min(1, (year - era.startYear) / span));
    const smooth = t * t * (3 - 2 * t);
    return era.startSoot + (era.endSoot - era.startSoot) * smooth;
  }
  function getCrossProbabilities(a, b) {
    if (a === b) {
      if (a === "carbonaria") {
        return [
          { morph: "carbonaria", pct: 85 },
          { morph: "typica", pct: 15 }
        ];
      }
      if (a === "typica") {
        return [{ morph: "typica", pct: 100 }];
      }
      return [
        { morph: a, pct: 80 },
        { morph: "typica", pct: 10 },
        { morph: "carbonaria", pct: 10 }
      ];
    }
    const pair = [a, b];
    if (pair.includes("typica") && pair.includes("carbonaria")) {
      return [
        { morph: "carbonaria", pct: 60 },
        { morph: "typica", pct: 40 }
      ];
    }
    return [
      { morph: a, pct: 50 },
      { morph: b, pct: 50 }
    ];
  }

  // src/sim/CanopyScene.ts
  var CanopyScene = class extends import_phaser.default.Scene {
    bus = new eventemitter3_default();
    audio;
    // Visual layers
    barkPale;
    barkSoot;
    canopyOverlay;
    weatherGfx;
    // Entities
    patches = [];
    moths = [];
    birds = [];
    notices = [];
    weatherParticles = [];
    nextEntityId = 1;
    // Dragging state
    draggedMoth = null;
    dragStartContrast = 0;
    // Simulation state
    screen = "title";
    year = START_YEAR;
    yearFrac = 0;
    currentEraId = ERAS[0].id;
    sootLevel = ERAS[0].startSoot;
    speed = 1;
    score = 0;
    researchPoints = 25;
    rescues = 0;
    predations = 0;
    crosses = 0;
    centuryCompleted = false;
    breedCooldown = 0;
    breedMaxCooldown = 8;
    birdTimer = 2.8;
    reproduceTimer = 4.5;
    disruptionTimer = 34;
    historyLastYear = START_YEAR - 1;
    snapshotTimer = 0;
    sunDrift = 0;
    unlockedMutants = /* @__PURE__ */ new Set();
    unlockedMilestones = /* @__PURE__ */ new Set();
    dominoesActive = /* @__PURE__ */ new Set();
    activeDisruption = null;
    history = [];
    logs = [];
    boundResizeHandler;
    constructor() {
      super({ key: "CanopyScene" });
    }
    attachAudio(audio) {
      this.audio = audio;
    }
    preload() {
      this.load.image("bark_pale", "assets/backgrounds/bark_pale.png");
      this.load.image("bark_soot", "assets/backgrounds/bark_soot.png");
      this.load.image("moth_typica", "assets/sprites/moth_typica.png");
      this.load.image("moth_carbonaria", "assets/sprites/moth_carbonaria.png");
      this.load.image("moth_mutant_lichen", "assets/sprites/moth_mutant_lichen.png");
      this.load.image("moth_mutant_ember", "assets/sprites/moth_mutant_ember.png");
      this.load.image("moth_mutant_frost", "assets/sprites/moth_mutant_frost.png");
      this.load.image("bird_predator", "assets/sprites/bird_predator.png");
      this.load.image("owl_predator", "assets/sprites/owl_predator.png");
      this.load.image("lichen_patch", "assets/sprites/lichen_patch.png");
      this.load.image("soot_patch", "assets/sprites/soot_patch.png");
      this.load.image("flora_fern", "assets/sprites/flora_fern.png");
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.barkPale = this.add.tileSprite(0, 0, w, h, "bark_pale").setOrigin(0, 0).setDepth(0);
      this.barkSoot = this.add.tileSprite(0, 0, w, h, "bark_soot").setOrigin(0, 0).setDepth(1).setAlpha(this.sootLevel);
      this.ensureRingTexture();
      this.canopyOverlay = this.add.graphics().setDepth(32);
      this.weatherGfx = this.add.graphics().setDepth(36);
      this.initWeatherParticles();
      this.setupInput();
      this.resetSimulation("title");
      this.boundResizeHandler = () => this.handleResize();
      this.scale.on("resize", this.boundResizeHandler);
      this.events.once("shutdown", () => {
        if (this.boundResizeHandler) {
          this.scale.off("resize", this.boundResizeHandler);
        }
      });
    }
    handleResize() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.barkPale) {
        this.barkPale.setSize(w, h);
      }
      if (this.barkSoot) {
        this.barkSoot.setSize(w, h);
      }
      this.syncPatchPositions();
      this.syncMothPositions();
    }
    getPlayBounds() {
      const w = this.scale.width;
      const h = this.scale.height;
      const padX = Math.max(40, Math.min(80, w * 0.06));
      const padTop = Math.max(76, h * 0.12);
      const padBottom = Math.max(92, h * 0.16);
      return {
        left: padX,
        right: Math.max(padX + 100, w - padX),
        top: padTop,
        bottom: Math.max(padTop + 100, h - padBottom),
        w,
        h
      };
    }
    normToWorld(rx, ry) {
      const b = this.getPlayBounds();
      return {
        x: b.left + rx * (b.right - b.left),
        y: b.top + ry * (b.bottom - b.top)
      };
    }
    worldToNorm(x, y) {
      const b = this.getPlayBounds();
      const rx = import_phaser.default.Math.Clamp((x - b.left) / Math.max(1, b.right - b.left), 0.02, 0.98);
      const ry = import_phaser.default.Math.Clamp((y - b.top) / Math.max(1, b.bottom - b.top), 0.02, 0.98);
      return { rx, ry };
    }
    ensureRingTexture() {
      if (this.textures.exists("ring_tex")) return;
      const size = 96;
      const canvasTex = this.textures.createCanvas("ring_tex", size, size);
      if (!canvasTex) return;
      const ctx = canvasTex.getContext();
      ctx.clearRect(0, 0, size, size);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 6, 0, Math.PI * 2);
      ctx.stroke();
      canvasTex.refresh();
    }
    getMothDisplayScale() {
      const minDim = Math.min(this.scale.width, this.scale.height);
      return import_phaser.default.Math.Clamp(minDim / 2600, 0.17, 0.27);
    }
    resetSimulation(initialScreen = "playing") {
      for (const m of this.moths) {
        m.sprite.destroy();
        m.shadow.destroy();
        m.ring.destroy();
      }
      for (const p of this.patches) {
        p.sprite.destroy();
      }
      for (const b of this.birds) {
        b.sprite.destroy();
        b.shadow.destroy();
      }
      for (const n of this.notices) {
        n.text.destroy();
      }
      this.moths = [];
      this.patches = [];
      this.birds = [];
      this.notices = [];
      this.draggedMoth = null;
      this.screen = initialScreen;
      this.year = START_YEAR;
      this.yearFrac = 0;
      this.currentEraId = ERAS[0].id;
      this.sootLevel = ERAS[0].startSoot;
      this.speed = 1;
      this.score = 0;
      this.researchPoints = 25;
      this.rescues = 0;
      this.predations = 0;
      this.crosses = 0;
      this.centuryCompleted = false;
      this.breedCooldown = 0;
      this.birdTimer = 2.6;
      this.reproduceTimer = 4.2;
      this.disruptionTimer = 30;
      this.historyLastYear = START_YEAR - 1;
      this.unlockedMutants.clear();
      this.dominoesActive.clear();
      this.activeDisruption = null;
      this.history = [];
      this.logs = [
        {
          year: START_YEAR,
          title: "Field Survey Opened (1850)",
          detail: "Silver birch bark is lush with pale lichen. Light typica moths dominate the canopy.",
          kind: "era"
        }
      ];
      this.createMicroHabitats();
      for (let i = 0; i < 19; i++) {
        this.spawnMoth("typica");
      }
      for (let i = 0; i < 3; i++) {
        this.spawnMoth("carbonaria");
      }
      this.updateAllMothContrasts();
      this.recordHistoryPoint();
      this.emitSnapshot();
    }
    startGame() {
      this.audio?.unlock();
      if (this.screen === "title") {
        this.screen = "playing";
        this.speed = 1;
        this.audio?.playSfx("click", 0.45);
        this.emitSnapshot();
      } else if (this.screen === "gameover" || this.screen === "victory") {
        this.resetSimulation("playing");
      }
    }
    continueEndless() {
      if (this.screen === "victory") {
        this.screen = "playing";
        this.speed = 1;
        this.emitSnapshot();
      }
    }
    setSpeed(newSpeed) {
      this.speed = Math.max(0, Math.min(4, newSpeed));
      this.emitSnapshot();
    }
    getSpeed() {
      return this.speed;
    }
    getScreen() {
      return this.screen;
    }
    createMicroHabitats() {
      const lichenCoords = [
        [0.16, 0.24],
        [0.42, 0.18],
        [0.74, 0.28],
        [0.24, 0.72],
        [0.58, 0.64],
        [0.84, 0.76]
      ];
      for (const [rx, ry] of lichenCoords) {
        const pos = this.normToWorld(rx, ry);
        const baseScale = 0.55 + Math.random() * 0.25;
        const sprite = this.add.image(pos.x, pos.y, "lichen_patch").setDepth(4).setAngle(Math.random() * 360).setScale(baseScale);
        this.patches.push({
          id: this.nextEntityId++,
          kind: "lichen",
          rx,
          ry,
          baseScale,
          radius: 68 * baseScale,
          sprite,
          activeStrength: 0.9
        });
      }
      const sootCoords = [
        [0.3, 0.42],
        [0.64, 0.36],
        [0.14, 0.56],
        [0.48, 0.78],
        [0.78, 0.54],
        [0.52, 0.3]
      ];
      for (const [rx, ry] of sootCoords) {
        const pos = this.normToWorld(rx, ry);
        const baseScale = 0.52 + Math.random() * 0.24;
        const sprite = this.add.image(pos.x, pos.y, "soot_patch").setDepth(5).setAngle(Math.random() * 360).setScale(baseScale).setAlpha(0.18);
        this.patches.push({
          id: this.nextEntityId++,
          kind: "soot",
          rx,
          ry,
          baseScale,
          radius: 66 * baseScale,
          sprite,
          activeStrength: 0.18
        });
      }
      const fernCoords = [
        [0.22, 0.44],
        [0.68, 0.68],
        [0.46, 0.48]
      ];
      for (const [rx, ry] of fernCoords) {
        const pos = this.normToWorld(rx, ry);
        const baseScale = 0.54;
        const sprite = this.add.image(pos.x, pos.y, "flora_fern").setDepth(6).setAngle(-20 + Math.random() * 40).setScale(0.01).setAlpha(0);
        this.patches.push({
          id: this.nextEntityId++,
          kind: "fern",
          rx,
          ry,
          baseScale,
          radius: 64 * baseScale,
          sprite,
          activeStrength: 0
        });
      }
    }
    syncPatchPositions() {
      const scaleFactor = import_phaser.default.Math.Clamp(Math.min(this.scale.width, this.scale.height) / 720, 0.65, 1.15);
      for (const p of this.patches) {
        const pos = this.normToWorld(p.rx, p.ry);
        p.sprite.setPosition(pos.x, pos.y);
        const s = p.baseScale * scaleFactor * (0.45 + 0.55 * p.activeStrength);
        p.sprite.setScale(Math.max(0.01, s));
        p.radius = 84 * s;
      }
    }
    syncMothPositions() {
      const baseScale = this.getMothDisplayScale();
      for (const m of this.moths) {
        if (m.isDragging) continue;
        const pos = this.normToWorld(m.rx, m.ry);
        m.sprite.setPosition(pos.x, pos.y);
        m.shadow.setPosition(pos.x + 3, pos.y + 5);
        m.ring.setPosition(pos.x, pos.y);
        m.sprite.setScale(baseScale);
        m.shadow.setScale(baseScale * 1.02);
      }
    }
    spawnMoth(morph, rx, ry) {
      const info = MORPHS[morph];
      const nRx = rx ?? 0.08 + Math.random() * 0.84;
      const nRy = ry ?? 0.08 + Math.random() * 0.84;
      const pos = this.normToWorld(nRx, nRy);
      const scale = this.getMothDisplayScale();
      const rot = -0.7 + Math.random() * 1.4;
      const ring = this.add.image(pos.x, pos.y, "ring_tex").setDepth(9).setScale(0.62).setAlpha(0);
      const shadow = this.add.image(pos.x + 3, pos.y + 5, info.textureKey).setDepth(10).setScale(scale * 1.02).setRotation(rot).setTint(0).setAlpha(0.28);
      const sprite = this.add.image(pos.x, pos.y, info.textureKey).setDepth(12).setScale(scale).setRotation(rot);
      const moth = {
        id: this.nextEntityId++,
        morph,
        rx: nRx,
        ry: nRy,
        rotation: rot,
        age: 0,
        flutterPhase: Math.random() * Math.PI * 2,
        wanderTimer: 4 + Math.random() * 8,
        contrast: 0.2,
        targetedByBirdId: null,
        sprite,
        shadow,
        ring,
        isDragging: false
      };
      this.moths.push(moth);
      return moth;
    }
    setupInput() {
      this.input.on("pointerdown", (pointer) => {
        this.audio?.unlock();
        if (this.screen !== "playing") return;
        let best = null;
        let bestDist = 48;
        for (const m of this.moths) {
          const d = import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, m.sprite.x, m.sprite.y);
          if (d < bestDist) {
            bestDist = d;
            best = m;
          }
        }
        if (best) {
          this.draggedMoth = best;
          best.isDragging = true;
          this.dragStartContrast = best.contrast;
          best.sprite.setDepth(28);
          best.shadow.setDepth(26);
          const s = this.getMothDisplayScale() * 1.24;
          best.sprite.setScale(s);
          this.audio?.playSfx("flutter", 0.45);
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.draggedMoth) return;
        this.draggedMoth.sprite.setPosition(pointer.x, pointer.y);
        this.draggedMoth.shadow.setPosition(pointer.x + 9, pointer.y + 13);
        const norm = this.worldToNorm(pointer.x, pointer.y);
        this.draggedMoth.rx = norm.rx;
        this.draggedMoth.ry = norm.ry;
        this.draggedMoth.contrast = this.computeMothContrast(this.draggedMoth);
      });
      const releaseDrag = () => {
        if (!this.draggedMoth) return;
        const m = this.draggedMoth;
        this.draggedMoth = null;
        m.isDragging = false;
        m.sprite.setDepth(12);
        m.shadow.setDepth(10);
        const pos = this.normToWorld(m.rx, m.ry);
        m.sprite.setPosition(pos.x, pos.y);
        m.shadow.setPosition(pos.x + 3, pos.y + 5);
        const scale = this.getMothDisplayScale();
        m.sprite.setScale(scale);
        m.shadow.setScale(scale * 1.02);
        const newContrast = this.computeMothContrast(m);
        m.contrast = newContrast;
        let rescuedFromBird = false;
        if (m.targetedByBirdId !== null) {
          const bird = this.birds.find((b) => b.id === m.targetedByBirdId);
          if (bird && bird.phase === "telegraph") {
            bird.targetMothId = null;
            m.targetedByBirdId = null;
            rescuedFromBird = true;
          }
        }
        if (rescuedFromBird) {
          this.rescues++;
          this.score += 45;
          this.researchPoints += 8;
          this.spawnFloatingNotice(pos.x, pos.y - 24, "Saved! +45", "#9de8a8");
          this.audio?.playSfx("chime", 0.35);
          this.unlockMilestone("first_rescue");
        } else if (this.dragStartContrast - newContrast >= 0.16) {
          this.rescues++;
          this.score += 20;
          this.researchPoints += 4;
          this.spawnFloatingNotice(pos.x, pos.y - 24, "Camouflaged! +20", "#d8f0c0");
          this.audio?.playSfx("flutter", 0.35);
          this.unlockMilestone("first_rescue");
        }
        this.emitSnapshot();
      };
      this.input.on("pointerup", releaseDrag);
      this.input.on("pointerupoutside", releaseDrag);
    }
    getEffectiveSoot() {
      let s = this.sootLevel;
      if (this.activeDisruption?.type === "wildfire_smoke") {
        s = Math.min(1, s + 0.22);
      } else if (this.activeDisruption?.type === "frost") {
        s = Math.max(0, s - 0.22);
      }
      return s;
    }
    computeLocalBarkTone(x, y) {
      let tone = this.getEffectiveSoot();
      let onLichen = false;
      let onSoot = false;
      let onFern = false;
      for (const p of this.patches) {
        if (p.activeStrength < 0.2) continue;
        const dist = import_phaser.default.Math.Distance.Between(x, y, p.sprite.x, p.sprite.y);
        if (dist < p.radius) {
          const weight = (1 - dist / p.radius) * p.activeStrength;
          if (p.kind === "lichen") {
            tone = import_phaser.default.Math.Linear(tone, 0.08, Math.min(0.88, weight * 1.1));
            if (weight > 0.25) onLichen = true;
          } else if (p.kind === "soot") {
            tone = import_phaser.default.Math.Linear(tone, 0.96, Math.min(0.88, weight * 1.1));
            if (weight > 0.25) onSoot = true;
          } else if (p.kind === "fern") {
            if (weight > 0.2) onFern = true;
          }
        }
      }
      return { tone, onLichen, onSoot, onFern };
    }
    computeMothContrast(m) {
      const info = MORPHS[m.morph];
      const local = this.computeLocalBarkTone(m.sprite.x, m.sprite.y);
      let contrast = Math.abs(info.baseTone - local.tone);
      if (local.onFern) {
        contrast *= 0.45;
      }
      if (m.morph === "mutant_lichen" && (local.onLichen || local.onFern)) {
        contrast *= 0.25;
      }
      if (m.morph === "mutant_ember" && (local.onSoot || this.activeDisruption?.type === "wildfire_smoke")) {
        contrast *= 0.32;
      }
      if (m.morph === "mutant_frost" && this.activeDisruption?.type === "frost") {
        contrast *= 0.22;
      }
      return import_phaser.default.Math.Clamp(contrast, 0.03, 1);
    }
    updateAllMothContrasts() {
      for (const m of this.moths) {
        m.contrast = this.computeMothContrast(m);
      }
    }
    crossMoths(parentA, parentB) {
      if (this.screen !== "playing" || this.breedCooldown > 0) return false;
      if (MORPHS[parentA].isMutant && !this.unlockedMutants.has(parentA)) return false;
      if (MORPHS[parentB].isMutant && !this.unlockedMutants.has(parentB)) return false;
      const probs = getCrossProbabilities(parentA, parentB);
      const offspringCount = 3;
      for (let i = 0; i < offspringCount; i++) {
        if (this.moths.length >= 44) {
          const idx = this.moths.findIndex((m2) => !m2.isDragging && m2.targetedByBirdId === null);
          if (idx >= 0) {
            this.removeMothAt(idx);
          }
        }
        const roll = Math.random() * 100;
        let acc = 0;
        let chosen = probs[0].morph;
        for (const p of probs) {
          acc += p.pct;
          if (roll <= acc) {
            chosen = p.morph;
            break;
          }
        }
        const m = this.spawnMoth(
          chosen,
          0.25 + Math.random() * 0.5,
          0.25 + Math.random() * 0.5
        );
        this.spawnFloatingNotice(
          m.sprite.x,
          m.sprite.y - 18,
          `+ ${MORPHS[chosen].name.split(" ")[0]}`,
          MORPHS[chosen].colorHex
        );
      }
      this.breedCooldown = this.breedMaxCooldown;
      this.crosses++;
      this.score += 30;
      this.audio?.playSfx("breed", 0.5);
      this.unlockMilestone("first_cross");
      this.updateAllMothContrasts();
      this.emitSnapshot();
      return true;
    }
    unlockMutant(morph) {
      const info = MORPHS[morph];
      if (!info.isMutant || this.unlockedMutants.has(morph)) return false;
      if (this.researchPoints < info.unlockCost) return false;
      this.researchPoints -= info.unlockCost;
      this.unlockedMutants.add(morph);
      this.score += 80;
      this.audio?.playSfx("chime", 0.55);
      for (let i = 0; i < 2; i++) {
        const m = this.spawnMoth(morph);
        this.spawnFloatingNotice(m.sprite.x, m.sprite.y - 20, `${info.name}!`, info.colorHex);
      }
      this.addLog(
        Math.floor(this.year),
        `Mutation Unlocked: ${info.name}`,
        info.traitSummary,
        "milestone"
      );
      this.unlockMilestone("mutant_unlocked");
      this.updateAllMothContrasts();
      this.emitSnapshot();
      return true;
    }
    spliceMutant(morph) {
      if (!this.unlockedMutants.has(morph) || this.researchPoints < 15) return false;
      this.researchPoints -= 15;
      for (let i = 0; i < 2; i++) {
        if (this.moths.length < 44) {
          const m = this.spawnMoth(morph);
          this.spawnFloatingNotice(m.sprite.x, m.sprite.y - 18, `Spliced!`, MORPHS[morph].colorHex);
        }
      }
      this.audio?.playSfx("breed", 0.45);
      this.emitSnapshot();
      return true;
    }
    unlockMilestone(id) {
      if (this.unlockedMilestones.has(id)) return;
      const def = MILESTONES.find((m) => m.id === id);
      if (!def) return;
      this.unlockedMilestones.add(id);
      this.researchPoints += def.rewardResearch;
      this.score += 100;
      this.audio?.playSfx("chime", 0.5);
      this.addLog(
        Math.floor(this.year),
        `Milestone: ${def.title}`,
        `${def.description} (+${def.rewardResearch} Research)`,
        "milestone"
      );
      this.bus.emit("milestone", id);
    }
    addLog(year, title, detail, kind) {
      this.logs.unshift({ year, title, detail, kind });
      if (this.logs.length > 40) {
        this.logs.pop();
      }
      this.bus.emit("toast", { title, detail, kind });
    }
    removeMothAt(index) {
      const m = this.moths[index];
      if (!m) return;
      if (this.draggedMoth === m) {
        this.draggedMoth = null;
      }
      m.sprite.destroy();
      m.shadow.destroy();
      this.moths.splice(index, 1);
    }
    spawnFloatingNotice(x, y, label, color) {
      const text = this.add.text(x, y, label, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        color,
        stroke: "#14110e",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(38);
      this.notices.push({
        x,
        y,
        vy: -26,
        life: 0,
        maxLife: 1.35,
        text
      });
    }
    update(_time, delta) {
      const rawDt = Math.min(0.05, delta / 1e3);
      this.sunDrift += rawDt * 0.35;
      this.renderCanopyLighting();
      if (this.screen === "title") {
        this.animateMothFlutter(rawDt);
        return;
      }
      if (this.screen !== "playing" || this.speed === 0) {
        this.renderIndicators();
        return;
      }
      this.stepSimulation(rawDt * this.speed);
    }
    /**
     * Deterministic simulation step used both by real-time update() and window.game.sim(seconds).
     */
    stepSimulation(simDt) {
      if (this.screen !== "playing" || simDt <= 0) return;
      const maxStep = 0.25;
      let remaining = simDt;
      while (remaining > 0) {
        const dt = Math.min(maxStep, remaining);
        remaining -= dt;
        this.stepCore(dt);
        if (this.screen !== "playing") break;
      }
      this.renderIndicators();
      this.renderWeather(simDt);
      this.emitSnapshot();
    }
    stepCore(dt) {
      this.yearFrac += dt / SECONDS_PER_YEAR;
      const prevIntYear = Math.floor(this.year);
      this.year = START_YEAR + this.yearFrac;
      const currIntYear = Math.floor(this.year);
      if (currIntYear > prevIntYear) {
        this.score += Math.max(5, Math.round(this.moths.length * 0.8));
        this.researchPoints += 3;
        this.recordHistoryPoint();
        this.checkEraAndDominoEvents(currIntYear);
      }
      const targetSoot = getTargetSootForYear(this.year);
      this.sootLevel = import_phaser.default.Math.Linear(this.sootLevel, targetSoot, Math.min(1, dt * 0.65));
      const effSoot = this.getEffectiveSoot();
      this.barkSoot.setAlpha(import_phaser.default.Math.Clamp(effSoot, 0, 1));
      const acidActive = this.activeDisruption?.type === "acid_rain";
      const fernActive = this.dominoesActive.has("ferns");
      const lichenBoost = this.dominoesActive.has("lichen_resurgence") ? 0.18 : 0;
      for (const p of this.patches) {
        if (p.kind === "lichen") {
          let target = import_phaser.default.Math.Clamp(1.05 - this.sootLevel * 1.12 + lichenBoost, 0.08, 0.96);
          if (acidActive) target *= 0.42;
          p.activeStrength = import_phaser.default.Math.Linear(p.activeStrength, target, Math.min(1, dt * 1.2));
          p.sprite.setAlpha(p.activeStrength);
        } else if (p.kind === "soot") {
          const target = import_phaser.default.Math.Clamp(this.sootLevel * 1.05, 0.12, 0.95);
          p.activeStrength = import_phaser.default.Math.Linear(p.activeStrength, target, Math.min(1, dt * 1.2));
          p.sprite.setAlpha(p.activeStrength * 0.88);
        } else if (p.kind === "fern") {
          const target = fernActive ? import_phaser.default.Math.Clamp(0.85 - this.sootLevel * 0.35, 0.32, 0.92) : 0;
          p.activeStrength = import_phaser.default.Math.Linear(p.activeStrength, target, Math.min(1, dt * 0.9));
          p.sprite.setAlpha(p.activeStrength);
        }
      }
      this.syncPatchPositions();
      if (this.breedCooldown > 0) {
        this.breedCooldown = Math.max(0, this.breedCooldown - dt);
      }
      if (this.activeDisruption) {
        this.activeDisruption.remainingSec -= dt;
        if (this.activeDisruption.remainingSec <= 0) {
          const ended = this.activeDisruption.name;
          this.activeDisruption = null;
          this.addLog(
            Math.floor(this.year),
            `${ended} Subsided`,
            "Canopy conditions stabilize after the disruption.",
            "disruption"
          );
          this.unlockMilestone("survive_disruption");
        }
      } else {
        this.disruptionTimer -= dt;
        if (this.disruptionTimer <= 0 && this.year >= 1862) {
          this.triggerRandomDisruption();
          this.disruptionTimer = 42 + Math.random() * 16;
        }
      }
      this.animateMothFlutter(dt);
      for (const m of this.moths) {
        m.age += dt;
        if (!m.isDragging && m.targetedByBirdId === null) {
          m.wanderTimer -= dt;
          if (m.wanderTimer <= 0) {
            m.wanderTimer = 6 + Math.random() * 9;
            m.rx = import_phaser.default.Math.Clamp(m.rx + (Math.random() - 0.5) * 0.14, 0.05, 0.95);
            m.ry = import_phaser.default.Math.Clamp(m.ry + (Math.random() - 0.5) * 0.14, 0.05, 0.95);
            m.rotation = -0.65 + Math.random() * 1.3;
            const pos = this.normToWorld(m.rx, m.ry);
            m.sprite.setPosition(pos.x, pos.y).setRotation(m.rotation);
            m.shadow.setPosition(pos.x + 3, pos.y + 5).setRotation(m.rotation);
          }
        }
        m.contrast = this.computeMothContrast(m);
      }
      this.birdTimer -= dt;
      if (this.birdTimer <= 0 && this.moths.length > 0 && this.birds.length < 2) {
        this.spawnPredatorBird();
        const owlBonus = this.dominoesActive.has("owl") ? 0.72 : 1;
        this.birdTimer = (2.6 + Math.random() * 1.6) * owlBonus;
      }
      this.updateBirds(dt);
      this.reproduceTimer -= dt;
      if (this.reproduceTimer <= 0 && this.moths.length > 0) {
        const frostSlow = this.activeDisruption?.type === "frost" ? 1.55 : 1;
        this.reproduceTimer = (3.1 + Math.random() * 1.4) * frostSlow;
        this.runNaturalReproduction();
      }
      for (let i = this.notices.length - 1; i >= 0; i--) {
        const n = this.notices[i];
        n.life += dt;
        n.y += n.vy * dt;
        n.text.setPosition(n.x, n.y);
        n.text.setAlpha(Math.max(0, 1 - n.life / n.maxLife));
        if (n.life >= n.maxLife) {
          n.text.destroy();
          this.notices.splice(i, 1);
        }
      }
      this.checkDynamicMilestones();
      if (this.moths.length === 0) {
        this.screen = "gameover";
        this.speed = 0;
        this.audio?.playSfx("disruption", 0.6);
        this.emitSnapshot();
        return;
      }
      if (!this.centuryCompleted && this.year >= CENTURY_END_YEAR) {
        this.centuryCompleted = true;
        this.unlockMilestone("century_guardian");
        this.screen = "victory";
        this.speed = 0;
        this.emitSnapshot();
        return;
      }
      this.snapshotTimer += dt;
      if (this.snapshotTimer >= 0.25) {
        this.snapshotTimer = 0;
        this.emitSnapshot();
      }
    }
    animateMothFlutter(dt) {
      const baseScale = this.getMothDisplayScale();
      for (const m of this.moths) {
        m.flutterPhase += dt * (m.isDragging ? 18 : 2.6);
        if (!m.isDragging) {
          const breath = 1 + Math.sin(m.flutterPhase) * 0.032;
          m.sprite.setScale(baseScale * breath, baseScale);
        }
      }
    }
    checkEraAndDominoEvents(intYear) {
      const era = getEraForYear(intYear);
      if (era.id !== this.currentEraId) {
        this.currentEraId = era.id;
        this.addLog(intYear, `New Era: ${era.name}`, era.summary, "era");
        this.audio?.playSfx("chime", 0.4);
      }
      if (intYear >= 1868 && !this.dominoesActive.has("ferns")) {
        this.dominoesActive.add("ferns");
        this.addLog(
          intYear,
          "Ecosystem Domino: Epiphytic Ferns",
          "Woodland polypody ferns sprout along birch trunks, creating sheltered camouflage pockets.",
          "domino"
        );
        this.audio?.playSfx("chime", 0.42);
      }
      if (intYear >= 1905 && !this.dominoesActive.has("owl")) {
        this.dominoesActive.add("owl");
        this.addLog(
          intYear,
          "Ecosystem Domino: Tawny Owl",
          "A secondary nocturnal predator glides into the canopy, intensifying visual selection.",
          "domino"
        );
        this.audio?.playSfx("swoop", 0.55);
      }
      if (intYear >= 1962 && !this.dominoesActive.has("lichen_resurgence")) {
        this.dominoesActive.add("lichen_resurgence");
        this.addLog(
          intYear,
          "Ecosystem Domino: Lichen Resurgence",
          "Cleaner air sparks rapid recolonization of pale foliose lichen across the trunks.",
          "domino"
        );
        this.audio?.playSfx("chime", 0.45);
      }
    }
    triggerRandomDisruption() {
      const types = ["acid_rain", "wildfire_smoke", "frost"];
      let chosen;
      if (this.sootLevel > 0.55) {
        chosen = Math.random() < 0.5 ? "acid_rain" : "wildfire_smoke";
      } else {
        chosen = types[Math.floor(Math.random() * types.length)];
      }
      const info = DISRUPTION_INFO[chosen];
      this.activeDisruption = {
        type: chosen,
        name: info.name,
        description: info.description,
        remainingSec: info.durationSec,
        durationSec: info.durationSec
      };
      this.audio?.playSfx("disruption", 0.55);
      this.addLog(Math.floor(this.year), `Disruption: ${info.name}`, info.description, "disruption");
    }
    spawnPredatorBird() {
      const candidates = this.moths.filter((m) => !m.isDragging && m.targetedByBirdId === null);
      if (candidates.length === 0) return;
      let totalWeight = 0;
      const weights = candidates.map((m) => {
        const w2 = Math.pow(m.contrast + 0.06, 3.2);
        totalWeight += w2;
        return w2;
      });
      let roll = Math.random() * totalWeight;
      let target = candidates[0];
      for (let i = 0; i < candidates.length; i++) {
        roll -= weights[i];
        if (roll <= 0) {
          target = candidates[i];
          break;
        }
      }
      const useOwl = this.dominoesActive.has("owl") && Math.random() < 0.38;
      const kind = useOwl ? "owl" : "thrush";
      const w = this.scale.width;
      const h = this.scale.height;
      const fromLeft = Math.random() < 0.5;
      const startX = fromLeft ? -110 : w + 110;
      const startY = Math.random() * h * 0.45;
      const exitX = fromLeft ? w + 140 : -140;
      const exitY = -120;
      const id = this.nextEntityId++;
      target.targetedByBirdId = id;
      const shadow = this.add.ellipse(startX, startY, kind === "owl" ? 110 : 76, 46, 591878, 0.32).setDepth(22);
      const sprite = this.add.image(startX, startY, kind === "owl" ? "owl_predator" : "bird_predator").setDepth(25).setScale(kind === "owl" ? 0.56 : 0.48).setAlpha(0);
      const angle = import_phaser.default.Math.Angle.Between(startX, startY, target.sprite.x, target.sprite.y) + Math.PI / 2;
      sprite.setRotation(angle);
      this.birds.push({
        id,
        kind,
        targetMothId: target.id,
        startX,
        startY,
        targetX: target.sprite.x,
        targetY: target.sprite.y,
        exitX,
        exitY,
        phase: "telegraph",
        elapsed: 0,
        telegraphDur: kind === "owl" ? 1.15 : 1.05,
        diveDur: 0.48,
        exitDur: 0.65,
        sprite,
        shadow
      });
    }
    updateBirds(dt) {
      for (let i = this.birds.length - 1; i >= 0; i--) {
        const b = this.birds[i];
        b.elapsed += dt;
        const targetMoth = b.targetMothId !== null ? this.moths.find((m) => m.id === b.targetMothId) ?? null : null;
        if (targetMoth && b.phase === "telegraph") {
          b.targetX = targetMoth.sprite.x;
          b.targetY = targetMoth.sprite.y;
        }
        if (b.phase === "telegraph") {
          const t = Math.min(1, b.elapsed / b.telegraphDur);
          const sx = import_phaser.default.Math.Linear(b.startX, b.targetX, t * 0.45);
          const sy = import_phaser.default.Math.Linear(b.startY, b.targetY, t * 0.45);
          b.shadow.setPosition(sx, sy).setAlpha(0.15 + t * 0.25);
          if (b.elapsed >= b.telegraphDur) {
            b.phase = "dive";
            b.elapsed = 0;
            b.sprite.setAlpha(1);
            this.audio?.playSfx("swoop", 0.42);
          }
        } else if (b.phase === "dive") {
          const t = Math.min(1, b.elapsed / b.diveDur);
          const ease = t * t * (3 - 2 * t);
          const cx = import_phaser.default.Math.Linear(b.startX, b.targetX, ease);
          const cy = import_phaser.default.Math.Linear(b.startY, b.targetY, ease);
          b.sprite.setPosition(cx, cy);
          b.shadow.setPosition(cx + 16 * (1 - ease), cy + 20 * (1 - ease));
          const diveScale = (b.kind === "owl" ? 0.56 : 0.48) * (1.28 - 0.34 * ease);
          b.sprite.setScale(diveScale);
          if (b.elapsed >= b.diveDur) {
            if (targetMoth && !targetMoth.isDragging) {
              const idx = this.moths.indexOf(targetMoth);
              if (idx >= 0) {
                this.spawnFloatingNotice(
                  targetMoth.sprite.x,
                  targetMoth.sprite.y - 12,
                  "Snatched",
                  "#f08e7a"
                );
                this.removeMothAt(idx);
                this.predations++;
                this.audio?.playSfx("snatch", 0.45);
              }
            }
            b.phase = "exit";
            b.elapsed = 0;
            const exitAngle = import_phaser.default.Math.Angle.Between(b.targetX, b.targetY, b.exitX, b.exitY) + Math.PI / 2;
            b.sprite.setRotation(exitAngle);
          }
        } else if (b.phase === "exit") {
          const t = Math.min(1, b.elapsed / b.exitDur);
          const cx = import_phaser.default.Math.Linear(b.targetX, b.exitX, t);
          const cy = import_phaser.default.Math.Linear(b.targetY, b.exitY, t);
          b.sprite.setPosition(cx, cy).setAlpha(1 - t * 0.7);
          b.shadow.setPosition(cx + 22 * t, cy + 26 * t).setAlpha(0.32 * (1 - t));
          if (b.elapsed >= b.exitDur) {
            b.sprite.destroy();
            b.shadow.destroy();
            this.birds.splice(i, 1);
          }
        }
      }
    }
    runNaturalReproduction() {
      const cap = 36;
      if (this.moths.length >= cap) return;
      const pool = this.moths;
      const pickParent = () => {
        const a = pool[Math.floor(Math.random() * pool.length)];
        const b = pool[Math.floor(Math.random() * pool.length)];
        return a.contrast <= b.contrast ? a : b;
      };
      const p1 = pickParent();
      const p2 = pickParent();
      const probs = getCrossProbabilities(p1.morph, p2.morph);
      const roll = Math.random() * 100;
      let acc = 0;
      let childMorph = probs[0].morph;
      for (const p of probs) {
        acc += p.pct;
        if (roll <= acc) {
          childMorph = p.morph;
          break;
        }
      }
      const typicaCount = this.moths.filter((m) => m.morph === "typica").length;
      const carbCount = this.moths.filter((m) => m.morph === "carbonaria").length;
      if (this.year >= 1952 && this.sootLevel < 0.68 && typicaCount < 4 && Math.random() < 0.22) {
        childMorph = "typica";
      } else if (this.year >= 1875 && this.sootLevel > 0.35 && carbCount < 3 && Math.random() < 0.16) {
        childMorph = "carbonaria";
      } else if (Math.random() < 0.06) {
        childMorph = Math.random() < 0.5 ? "typica" : "carbonaria";
      }
      const offspring = this.moths.length < 12 ? 2 : 1;
      for (let i = 0; i < offspring && this.moths.length < cap; i++) {
        this.spawnMoth(
          childMorph,
          import_phaser.default.Math.Clamp(p1.rx + (Math.random() - 0.5) * 0.16, 0.06, 0.94),
          import_phaser.default.Math.Clamp(p1.ry + (Math.random() - 0.5) * 0.16, 0.06, 0.94)
        );
      }
    }
    checkDynamicMilestones() {
      const stats = this.getCountsAndAlleles();
      if (stats.alleleDarkPct >= 60) {
        this.unlockMilestone("melanic_shift");
      }
      if (this.year >= 1955 && stats.alleleLightPct >= 55) {
        this.unlockMilestone("clean_air_reversal");
      }
    }
    getCountsAndAlleles() {
      const counts = {
        typica: 0,
        carbonaria: 0,
        mutant_lichen: 0,
        mutant_ember: 0,
        mutant_frost: 0
      };
      for (const m of this.moths) {
        counts[m.morph]++;
      }
      const total = Math.max(1, this.moths.length);
      const light = Math.round(counts.typica / total * 100);
      const dark = Math.round(counts.carbonaria / total * 100);
      const mut = Math.max(0, 100 - light - dark);
      return {
        counts,
        alleleLightPct: light,
        alleleDarkPct: dark,
        alleleMutantPct: mut
      };
    }
    recordHistoryPoint() {
      const intYear = Math.floor(this.year);
      if (intYear <= this.historyLastYear) return;
      this.historyLastYear = intYear;
      const stats = this.getCountsAndAlleles();
      this.history.push({
        year: intYear,
        typicaPct: stats.alleleLightPct,
        carbonariaPct: stats.alleleDarkPct,
        mutantPct: stats.alleleMutantPct,
        sootLevel: Math.round(this.sootLevel * 100),
        total: this.moths.length
      });
      if (this.history.length > 160) {
        this.history.shift();
      }
    }
    renderIndicators() {
      const show = this.screen === "playing";
      for (const m of this.moths) {
        m.ring.setPosition(m.sprite.x, m.sprite.y);
        if (!show) {
          m.ring.setAlpha(0);
          continue;
        }
        if (m.isDragging) {
          const matchColor = m.contrast < 0.3 ? 9167499 : m.contrast < 0.55 ? 15913323 : 15890785;
          m.ring.setDepth(27).setTint(matchColor).setScale(0.74).setAlpha(0.92);
        } else if (m.targetedByBirdId !== null) {
          const pulse = 0.62 + Math.sin(this.sunDrift * 24) * 0.1;
          m.ring.setDepth(14).setTint(16739159).setScale(pulse).setAlpha(0.92);
        } else if (m.contrast > 0.58) {
          const alpha = 0.28 + (m.contrast - 0.58) * 0.6;
          m.ring.setDepth(9).setTint(15911275).setScale(0.56).setAlpha(alpha);
        } else {
          m.ring.setAlpha(0);
        }
      }
    }
    renderCanopyLighting() {
      this.canopyOverlay.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      const soot = this.getEffectiveSoot();
      const sunAlpha = import_phaser.default.Math.Clamp(0.09 - soot * 0.06, 0.02, 0.09);
      const swayX = Math.sin(this.sunDrift) * 32;
      const swayY = Math.cos(this.sunDrift * 0.7) * 18;
      this.canopyOverlay.fillStyle(16709596, sunAlpha);
      this.canopyOverlay.fillEllipse(w * 0.28 + swayX, h * 0.32 + swayY, w * 0.34, h * 0.36);
      this.canopyOverlay.fillEllipse(w * 0.74 - swayX * 0.8, h * 0.62 - swayY, w * 0.3, h * 0.34);
      this.canopyOverlay.fillStyle(723464, 0.16 + soot * 0.12);
      this.canopyOverlay.fillRect(0, 0, Math.max(18, w * 0.03), h);
      this.canopyOverlay.fillRect(w - Math.max(18, w * 0.03), 0, Math.max(18, w * 0.03), h);
    }
    initWeatherParticles() {
      this.weatherParticles = [];
      for (let i = 0; i < 42; i++) {
        this.weatherParticles.push({
          x: Math.random(),
          y: Math.random(),
          vx: -0.06 - Math.random() * 0.08,
          vy: 0.25 + Math.random() * 0.35,
          size: 1.5 + Math.random() * 2.5,
          alpha: 0.35 + Math.random() * 0.45
        });
      }
    }
    renderWeather(dt) {
      this.weatherGfx.clear();
      if (!this.activeDisruption) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const type = this.activeDisruption.type;
      if (type === "acid_rain") {
        this.weatherGfx.fillStyle(3822168, 0.14);
        this.weatherGfx.fillRect(0, 0, w, h);
        this.weatherGfx.lineStyle(1.5, 11065552, 0.45);
        for (const p of this.weatherParticles) {
          p.x = (p.x + p.vx * dt + 1) % 1;
          p.y = (p.y + p.vy * dt * 2.2) % 1;
          const px = p.x * w;
          const py = p.y * h;
          this.weatherGfx.beginPath();
          this.weatherGfx.moveTo(px, py);
          this.weatherGfx.lineTo(px - 8, py + 22);
          this.weatherGfx.strokePath();
        }
      } else if (type === "wildfire_smoke") {
        this.weatherGfx.fillStyle(4860180, 0.2);
        this.weatherGfx.fillRect(0, 0, w, h);
        for (const p of this.weatherParticles) {
          p.x = (p.x + p.vx * dt * 1.4 + 1) % 1;
          p.y = (p.y - p.vy * dt * 0.6 + 1) % 1;
          this.weatherGfx.fillStyle(15900491, p.alpha * 0.75);
          this.weatherGfx.fillCircle(p.x * w, p.y * h, p.size);
        }
      } else if (type === "frost") {
        this.weatherGfx.fillStyle(13165813, 0.16);
        this.weatherGfx.fillRect(0, 0, w, h);
        for (const p of this.weatherParticles) {
          p.x = (p.x + Math.sin(this.sunDrift + p.y * 10) * 0.02 * dt + 1) % 1;
          p.y = (p.y + p.vy * dt * 0.45) % 1;
          this.weatherGfx.fillStyle(15267583, p.alpha * 0.8);
          this.weatherGfx.fillCircle(p.x * w, p.y * h, p.size + 0.5);
        }
      }
    }
    getSnapshot() {
      const stats = this.getCountsAndAlleles();
      const lichenAvg = this.patches.filter((p) => p.kind === "lichen").reduce((acc, p) => acc + p.activeStrength, 0) / 6;
      return {
        screen: this.screen,
        year: Math.floor(this.year),
        eraName: getEraForYear(this.year).name,
        sootLevel: Math.round(this.sootLevel * 100),
        lichenCoverage: Math.round(lichenAvg * 100),
        speed: this.speed,
        score: this.score,
        researchPoints: this.researchPoints,
        lives: this.moths.length,
        totalMoths: this.moths.length,
        counts: stats.counts,
        alleleLightPct: stats.alleleLightPct,
        alleleDarkPct: stats.alleleDarkPct,
        alleleMutantPct: stats.alleleMutantPct,
        breedCooldown: this.breedCooldown,
        breedMaxCooldown: this.breedMaxCooldown,
        unlockedMutants: Array.from(this.unlockedMutants),
        unlockedMilestones: Array.from(this.unlockedMilestones),
        activeDisruption: this.activeDisruption ? { ...this.activeDisruption } : null,
        dominoesActive: Array.from(this.dominoesActive),
        history: this.history,
        logs: this.logs,
        rescues: this.rescues,
        predations: this.predations,
        crosses: this.crosses,
        centuryCompleted: this.centuryCompleted
      };
    }
    emitSnapshot() {
      this.bus.emit("snapshot", this.getSnapshot());
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    scene;
    audio;
    activeTab = "none";
    parentA = "typica";
    parentB = "carbonaria";
    graphCollapsed = false;
    toastTimeout = null;
    lastSnap = null;
    // Cached DOM nodes
    titleOverlay = document.getElementById("title-overlay");
    topHud = document.getElementById("top-hud");
    bottomLeft = document.getElementById("graph-panel");
    bottomRight = document.getElementById("tools-dock");
    drawer = document.getElementById("tool-drawer");
    drawerTitle = document.getElementById("drawer-title");
    drawerBody = document.getElementById("drawer-body");
    eventBanner = document.getElementById("event-banner");
    summaryOverlay = document.getElementById("summary-overlay");
    yearEl = document.getElementById("hud-year");
    eraEl = document.getElementById("hud-era");
    sootFill = document.getElementById("soot-fill");
    sootLabel = document.getElementById("soot-label");
    mothCountEl = document.getElementById("hud-moths");
    researchEl = document.getElementById("hud-research");
    scoreEl = document.getElementById("hud-score");
    disruptionBadge = document.getElementById("disruption-badge");
    graphCanvas = document.getElementById("allele-canvas");
    legendLight = document.getElementById("legend-light");
    legendDark = document.getElementById("legend-dark");
    legendMutant = document.getElementById("legend-mutant");
    muteBtn = document.getElementById("btn-mute");
    constructor(scene, audio) {
      this.scene = scene;
      this.audio = audio;
      const isTouch = window.matchMedia("(pointer: coarse)").matches;
      const hintEl = document.getElementById("title-hint");
      if (hintEl) {
        hintEl.textContent = isTouch ? "Drag exposed moths onto matching lichen or soot patches to shield them from swooping birds." : "Click & drag exposed moths onto matching lichen or soot patches to shield them from swooping birds.";
      }
      if (window.innerWidth < 700 || window.innerHeight < 460) {
        this.graphCollapsed = true;
        this.bottomLeft.classList.add("collapsed");
      }
      this.bindEvents();
    }
    bindEvents() {
      const startBtn = document.getElementById("btn-start");
      startBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        this.scene.startGame();
      });
      this.titleOverlay.addEventListener("click", () => {
        if (this.lastSnap?.screen === "title") {
          this.scene.startGame();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.lastSnap?.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
          e.preventDefault();
          this.scene.startGame();
        } else if (this.lastSnap?.screen === "playing" && e.code === "Space") {
          e.preventDefault();
          this.scene.setSpeed(this.scene.getSpeed() === 0 ? 1 : 0);
        }
      });
      document.querySelectorAll("[data-speed]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlock();
          this.audio.playSfx("click", 0.35);
          const spd = Number(btn.dataset.speed ?? "1");
          this.scene.setSpeed(spd);
        });
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.muteBtn.textContent = muted ? "Muted" : "Audio";
        this.muteBtn.classList.toggle("is-muted", muted);
      });
      document.getElementById("btn-toggle-graph")?.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("click", 0.3);
        this.graphCollapsed = !this.graphCollapsed;
        this.bottomLeft.classList.toggle("collapsed", this.graphCollapsed);
        if (!this.graphCollapsed && this.lastSnap) {
          this.drawGraph(this.lastSnap);
        }
      });
      document.querySelectorAll("[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlock();
          this.audio.playSfx("click", 0.35);
          const tab = btn.dataset.tab || "none";
          this.setTab(this.activeTab === tab ? "none" : tab);
        });
      });
      document.getElementById("btn-close-drawer")?.addEventListener("click", () => {
        this.audio.playSfx("click", 0.3);
        this.setTab("none");
      });
      document.getElementById("btn-summary-continue")?.addEventListener("click", () => {
        this.audio.playSfx("click", 0.4);
        this.scene.continueEndless();
      });
      document.getElementById("btn-summary-restart")?.addEventListener("click", () => {
        this.audio.playSfx("click", 0.4);
        this.setTab("none");
        this.scene.resetSimulation("playing");
      });
      this.scene.bus.on("snapshot", (snap) => this.render(snap));
      this.scene.bus.on("toast", (payload) => this.showToast(payload));
    }
    setTab(tab) {
      this.activeTab = tab;
      document.querySelectorAll("[data-tab]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tab === tab);
      });
      if (tab === "none") {
        this.drawer.classList.add("hidden");
      } else {
        this.drawer.classList.remove("hidden");
        if (this.lastSnap) {
          this.renderDrawerContent(this.lastSnap);
        }
      }
    }
    showToast(payload) {
      if (this.lastSnap?.screen === "title") return;
      this.eventBanner.innerHTML = `<span class="toast-kind kind-${payload.kind}">${payload.title}</span><span class="toast-detail">${payload.detail}</span>`;
      this.eventBanner.classList.remove("hidden");
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.eventBanner.classList.add("hidden");
        this.toastTimeout = null;
      }, 5200);
    }
    render(snap) {
      this.lastSnap = snap;
      const isTitle = snap.screen === "title";
      const isPlaying = snap.screen === "playing";
      const isEnd = snap.screen === "gameover" || snap.screen === "victory";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.topHud.classList.toggle("hidden", isTitle);
      this.bottomLeft.classList.toggle("hidden", isTitle);
      this.bottomRight.classList.toggle("hidden", isTitle);
      if (!isPlaying) {
        this.drawer.classList.add("hidden");
      }
      this.yearEl.textContent = String(snap.year);
      this.eraEl.textContent = snap.eraName;
      this.sootFill.style.width = `${snap.sootLevel}%`;
      this.sootLabel.textContent = `Soot ${snap.sootLevel}% \xB7 Lichen ${snap.lichenCoverage}%`;
      this.mothCountEl.textContent = String(snap.totalMoths);
      this.researchEl.textContent = String(snap.researchPoints);
      this.scoreEl.textContent = String(snap.score);
      document.querySelectorAll("[data-speed]").forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.speed) === snap.speed);
      });
      if (snap.activeDisruption) {
        this.disruptionBadge.textContent = `${snap.activeDisruption.name} (${Math.ceil(snap.activeDisruption.remainingSec)}s)`;
        this.disruptionBadge.classList.remove("hidden");
      } else {
        this.disruptionBadge.classList.add("hidden");
      }
      this.legendLight.textContent = `Light ${snap.alleleLightPct}%`;
      this.legendDark.textContent = `Dark ${snap.alleleDarkPct}%`;
      this.legendMutant.textContent = `Mutant ${snap.alleleMutantPct}%`;
      if (!isTitle && !this.graphCollapsed) {
        this.drawGraph(snap);
      }
      if (isPlaying && this.activeTab !== "none") {
        this.renderDrawerContent(snap);
      }
      this.summaryOverlay.classList.toggle("hidden", !isEnd);
      if (isEnd) {
        const title = document.getElementById("summary-title");
        const subtitle = document.getElementById("summary-subtitle");
        const stats = document.getElementById("summary-stats");
        const continueBtn = document.getElementById("btn-summary-continue");
        if (snap.screen === "victory") {
          title.textContent = "Century Survey Complete (1850\u20132000)";
          subtitle.textContent = "Your peppered moth lineage endured industrial soot, ecological shocks, and clean-air recovery.";
          continueBtn.classList.remove("hidden");
        } else {
          title.textContent = `Population Extinct (${snap.year})`;
          subtitle.textContent = "Selective predation outpaced reproduction. Try relocating exposed moths or breeding matching morphs earlier.";
          continueBtn.classList.add("hidden");
        }
        stats.innerHTML = `
        <div class="stat-pill"><span>Score</span><strong>${snap.score}</strong></div>
        <div class="stat-pill"><span>Rescues</span><strong>${snap.rescues}</strong></div>
        <div class="stat-pill"><span>Crosses</span><strong>${snap.crosses}</strong></div>
        <div class="stat-pill"><span>Milestones</span><strong>${snap.unlockedMilestones.length}/${MILESTONES.length}</strong></div>
      `;
      }
    }
    drawGraph(snap) {
      const canvas = this.graphCanvas;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(18, 16, 13, 0.55)";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(220, 210, 185, 0.14)";
      ctx.lineWidth = 1;
      for (let y = 0.25; y <= 0.75; y += 0.25) {
        ctx.beginPath();
        ctx.moveTo(0, h * y);
        ctx.lineTo(w, h * y);
        ctx.stroke();
      }
      const pts = snap.history;
      if (pts.length < 2) return;
      const drawSeries = (getter, color, width = 2, dashed = false) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        if (dashed) ctx.setLineDash([4, 3]);
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const x = i / Math.max(1, pts.length - 1) * (w - 8) + 4;
          const val = getter(pts[i]);
          const y = h - 6 - val / 100 * (h - 12);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      };
      drawSeries((p) => p.sootLevel, "rgba(214, 152, 76, 0.5)", 1.5, true);
      drawSeries((p) => p.typicaPct, "#efe8d5", 2.2);
      drawSeries((p) => p.carbonariaPct, "#7c8796", 2.2);
      drawSeries((p) => p.mutantPct, "#7ed192", 2);
    }
    renderDrawerContent(snap) {
      if (this.activeTab === "breed") {
        this.drawerTitle.textContent = "Trait-Breeding & Crossing";
        const available = ["typica", "carbonaria", ...snap.unlockedMutants];
        if (!available.includes(this.parentA)) this.parentA = "typica";
        if (!available.includes(this.parentB)) this.parentB = "carbonaria";
        const probs = getCrossProbabilities(this.parentA, this.parentB);
        const ready = snap.breedCooldown <= 0;
        const makeOptions = (selected, slot) => available.map((m) => {
          const info = MORPHS[m];
          return `<button class="morph-chip ${selected === m ? "selected" : ""}" data-pick="${slot}:${m}">
              <span class="swatch" style="background:${info.colorHex}"></span>${info.name.split(" ")[0]}
            </button>`;
        }).join("");
        const oddsHtml = probs.map(
          (p) => `<span class="odds-pill"><span class="swatch" style="background:${MORPHS[p.morph].colorHex}"></span>${MORPHS[p.morph].name.split(" ")[0]} ${p.pct}%</span>`
        ).join("");
        this.drawerBody.innerHTML = `
        <p class="drawer-note">Cross two parent lines to release 3 offspring moths and shift canopy allele frequencies.</p>
        <div class="breed-row">
          <div class="breed-col"><label>Parent A</label><div class="chip-group">${makeOptions(this.parentA, "A")}</div></div>
          <div class="breed-col"><label>Parent B</label><div class="chip-group">${makeOptions(this.parentB, "B")}</div></div>
        </div>
        <div class="odds-box"><span class="odds-label">Predicted Offspring:</span> ${oddsHtml}</div>
        <button id="btn-do-cross" class="primary-btn" ${ready ? "" : "disabled"}>
          ${ready ? "Cross & Release 3 Moths" : `Recharging (${Math.ceil(snap.breedCooldown)}s)`}
        </button>
      `;
        this.drawerBody.querySelectorAll("[data-pick]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const [slot, morph] = (btn.dataset.pick || "").split(":");
            if (slot === "A") this.parentA = morph;
            else this.parentB = morph;
            this.audio.playSfx("click", 0.3);
            this.renderDrawerContent(snap);
          });
        });
        this.drawerBody.querySelector("#btn-do-cross")?.addEventListener("click", () => {
          this.scene.crossMoths(this.parentA, this.parentB);
        });
      } else if (this.activeTab === "lab") {
        this.drawerTitle.textContent = `Genetic Mutation Lab (${snap.researchPoints} RP)`;
        const mutants = ["mutant_lichen", "mutant_ember", "mutant_frost"];
        const cards = mutants.map((m) => {
          const info = MORPHS[m];
          const unlocked = snap.unlockedMutants.includes(m);
          const canUnlock = snap.researchPoints >= info.unlockCost;
          const canSplice = snap.researchPoints >= 15;
          return `
            <div class="lab-card ${unlocked ? "unlocked" : ""}">
              <div class="lab-head">
                <span class="swatch-lg" style="background:${info.colorHex}"></span>
                <div>
                  <strong>${info.name}</strong>
                  <div class="sci-name">${info.scientificName}</div>
                </div>
              </div>
              <p>${info.traitSummary}</p>
              ${unlocked ? `<button class="secondary-btn" data-splice="${m}" ${canSplice ? "" : "disabled"}>Splice 2 Moths (15 RP)</button>` : `<button class="primary-btn" data-unlock="${m}" ${canUnlock ? "" : "disabled"}>Unlock Pattern (${info.unlockCost} RP)</button>`}
            </div>
          `;
        }).join("");
        this.drawerBody.innerHTML = `<div class="lab-grid">${cards}</div>`;
        this.drawerBody.querySelectorAll("[data-unlock]").forEach((btn) => {
          btn.addEventListener("click", () => {
            this.scene.unlockMutant(btn.dataset.unlock);
          });
        });
        this.drawerBody.querySelectorAll("[data-splice]").forEach((btn) => {
          btn.addEventListener("click", () => {
            this.scene.spliceMutant(btn.dataset.splice);
          });
        });
      } else if (this.activeTab === "log") {
        this.drawerTitle.textContent = "Field Log, Badges & Encyclopedia";
        const badgesHtml = MILESTONES.map((m) => {
          const done = snap.unlockedMilestones.includes(m.id);
          return `<div class="badge-item ${done ? "done" : ""}">
          <strong>${done ? "\u2713 " : "\u25CB "}${m.title}</strong>
          <span>${m.description}</span>
        </div>`;
        }).join("");
        const encycHtml = MILESTONES.filter((m) => snap.unlockedMilestones.includes(m.id)).map((m) => {
          const e = ENCYCLOPEDIA[m.encyclopediaId];
          if (!e) return "";
          return `<div class="encyc-card">
            <div class="encyc-tag">${e.tag}</div>
            <strong>${e.title}</strong>
            <p>${e.body}</p>
          </div>`;
        }).join("");
        const logsHtml = snap.logs.slice(0, 12).map(
          (l) => `<div class="log-entry kind-${l.kind}"><span class="log-yr">${l.year}</span><div><strong>${l.title}</strong><p>${l.detail}</p></div></div>`
        ).join("");
        this.drawerBody.innerHTML = `
        <div class="log-section">
          <h4>Milestone Badges (${snap.unlockedMilestones.length}/${MILESTONES.length})</h4>
          <div class="badge-grid">${badgesHtml}</div>
        </div>
        <div class="log-section">
          <h4>Unlocked Encyclopedia</h4>
          ${encycHtml || '<p class="drawer-note">Earn milestone badges to unlock scientific field notes.</p>'}
        </div>
        <div class="log-section">
          <h4>Climate & Ecosystem Logs</h4>
          <div class="log-list">${logsHtml}</div>
        </div>
      `;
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
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    const audio = new AudioManager(false);
    const canopyScene = new CanopyScene();
    canopyScene.attachAudio(audio);
    const hud = new HudController(canopyScene, audio);
    let lifetimeSave = {
      schemaVersion: 1,
      bestScore: 0,
      completedCenturies: 0,
      unlockedMilestones: [],
      muted: false
    };
    void loadSaveData().then((loaded) => {
      lifetimeSave = loaded;
      if (loaded.muted) {
        audio.setMuted(true);
        const muteBtn = document.getElementById("btn-mute");
        if (muteBtn) {
          muteBtn.textContent = "Muted";
          muteBtn.classList.add("is-muted");
        }
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1b1915",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [canopyScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const syncWindowState = () => {
      const snap = canopyScene.getSnapshot();
      if (window.game) {
        window.game.state = {
          screen: snap.screen,
          score: snap.score,
          lives: snap.lives,
          year: snap.year,
          sootLevel: snap.sootLevel,
          totalMoths: snap.totalMoths,
          speed: snap.speed,
          alleleLightPct: snap.alleleLightPct,
          alleleDarkPct: snap.alleleDarkPct,
          alleleMutantPct: snap.alleleMutantPct,
          player: {
            rescues: snap.rescues,
            researchPoints: snap.researchPoints,
            crosses: snap.crosses
          }
        };
      }
      if (snap.score > lifetimeSave.bestScore) {
        lifetimeSave.bestScore = snap.score;
      }
    };
    canopyScene.bus.on("snapshot", syncWindowState);
    canopyScene.bus.on("milestone", (id) => {
      if (!lifetimeSave.unlockedMilestones.includes(id)) {
        lifetimeSave.unlockedMilestones.push(id);
      }
      lifetimeSave.muted = audio.isMuted();
      saveProgress(lifetimeSave);
    });
    registerAutoSave(() => {
      lifetimeSave.muted = audio.isMuted();
      return lifetimeSave;
    });
    window.game = {
      state: {
        screen: "title",
        score: 0,
        lives: 22,
        year: 1850,
        sootLevel: 6,
        totalMoths: 22,
        speed: 1,
        alleleLightPct: 86,
        alleleDarkPct: 14,
        alleleMutantPct: 0,
        player: { rescues: 0, researchPoints: 25, crosses: 0 }
      },
      sim(seconds) {
        canopyScene.stepSimulation(seconds);
        syncWindowState();
      },
      pause() {
        canopyScene.setSpeed(0);
      },
      resume() {
        canopyScene.setSpeed(1);
      },
      setSpeed(speed) {
        canopyScene.setSpeed(speed);
      },
      startGame() {
        canopyScene.startGame();
      },
      restartGame() {
        hud.setTab("none");
        canopyScene.resetSimulation("playing");
      },
      crossMoths(a, b) {
        return canopyScene.crossMoths(a, b);
      },
      unlockMutant(m) {
        return canopyScene.unlockMutant(m);
      },
      spliceMutant(m) {
        return canopyScene.spliceMutant(m);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTNKckhzdS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zaW0vQ2Fub3B5U2NlbmUudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU2F2ZURhdGEsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVQcm9ncmVzcyB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgQ2Fub3B5U2NlbmUgfSBmcm9tICcuL3NpbS9DYW5vcHlTY2VuZSc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcbmltcG9ydCB0eXBlIHsgTW9ycGhUeXBlLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG4vKipcbiAqIFBoYXNlciA0IHNhZmVndWFyZDogaGFyZHdhcmUtcmVwZWF0IFVWcyBvbiBmdWxsLWZyYW1lIFRpbGVTcHJpdGVzXG4gKiBzbyB0cmlsaW5lYXIgbWlwbWFwcGluZyByZW5kZXJzIHdpdGhvdXQgMXB4IHRpbGUtYm9yZGVyIHNlYW1zLlxuICovXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAoazogc3RyaW5nKSA9PiBhbnkgfSB9KVxuICAgID8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyBDYW52YXMvSFVEIHR5cG9ncmFwaHkgaXMgY3Jpc3BcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgIF0pO1xuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKGZhbHNlKTtcbiAgY29uc3QgY2Fub3B5U2NlbmUgPSBuZXcgQ2Fub3B5U2NlbmUoKTtcbiAgY2Fub3B5U2NlbmUuYXR0YWNoQXVkaW8oYXVkaW8pO1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKGNhbm9weVNjZW5lLCBhdWRpbyk7XG5cbiAgbGV0IGxpZmV0aW1lU2F2ZTogU2F2ZURhdGEgPSB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBiZXN0U2NvcmU6IDAsXG4gICAgY29tcGxldGVkQ2VudHVyaWVzOiAwLFxuICAgIHVubG9ja2VkTWlsZXN0b25lczogW10sXG4gICAgbXV0ZWQ6IGZhbHNlLFxuICB9O1xuXG4gIHZvaWQgbG9hZFNhdmVEYXRhKCkudGhlbigobG9hZGVkKSA9PiB7XG4gICAgbGlmZXRpbWVTYXZlID0gbG9hZGVkO1xuICAgIGlmIChsb2FkZWQubXV0ZWQpIHtcbiAgICAgIGF1ZGlvLnNldE11dGVkKHRydWUpO1xuICAgICAgY29uc3QgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpO1xuICAgICAgaWYgKG11dGVCdG4pIHtcbiAgICAgICAgbXV0ZUJ0bi50ZXh0Q29udGVudCA9ICdNdXRlZCc7XG4gICAgICAgIG11dGVCdG4uY2xhc3NMaXN0LmFkZCgnaXMtbXV0ZWQnKTtcbiAgICAgIH1cbiAgICB9XG4gIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzFiMTkxNScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgfSxcbiAgICBzY2VuZTogW2Nhbm9weVNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIFJlZ2lzdGVyIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlXG4gIGNvbnN0IHN5bmNXaW5kb3dTdGF0ZSA9ICgpID0+IHtcbiAgICBjb25zdCBzbmFwID0gY2Fub3B5U2NlbmUuZ2V0U25hcHNob3QoKTtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgICAgICBzY3JlZW46IHNuYXAuc2NyZWVuLFxuICAgICAgICBzY29yZTogc25hcC5zY29yZSxcbiAgICAgICAgbGl2ZXM6IHNuYXAubGl2ZXMsXG4gICAgICAgIHllYXI6IHNuYXAueWVhcixcbiAgICAgICAgc29vdExldmVsOiBzbmFwLnNvb3RMZXZlbCxcbiAgICAgICAgdG90YWxNb3Roczogc25hcC50b3RhbE1vdGhzLFxuICAgICAgICBzcGVlZDogc25hcC5zcGVlZCxcbiAgICAgICAgYWxsZWxlTGlnaHRQY3Q6IHNuYXAuYWxsZWxlTGlnaHRQY3QsXG4gICAgICAgIGFsbGVsZURhcmtQY3Q6IHNuYXAuYWxsZWxlRGFya1BjdCxcbiAgICAgICAgYWxsZWxlTXV0YW50UGN0OiBzbmFwLmFsbGVsZU11dGFudFBjdCxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgcmVzY3Vlczogc25hcC5yZXNjdWVzLFxuICAgICAgICAgIHJlc2VhcmNoUG9pbnRzOiBzbmFwLnJlc2VhcmNoUG9pbnRzLFxuICAgICAgICAgIGNyb3NzZXM6IHNuYXAuY3Jvc3NlcyxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfVxuICAgIGlmIChzbmFwLnNjb3JlID4gbGlmZXRpbWVTYXZlLmJlc3RTY29yZSkge1xuICAgICAgbGlmZXRpbWVTYXZlLmJlc3RTY29yZSA9IHNuYXAuc2NvcmU7XG4gICAgfVxuICB9O1xuXG4gIGNhbm9weVNjZW5lLmJ1cy5vbignc25hcHNob3QnLCBzeW5jV2luZG93U3RhdGUpO1xuICBjYW5vcHlTY2VuZS5idXMub24oJ21pbGVzdG9uZScsIChpZCkgPT4ge1xuICAgIGlmICghbGlmZXRpbWVTYXZlLnVubG9ja2VkTWlsZXN0b25lcy5pbmNsdWRlcyhpZCkpIHtcbiAgICAgIGxpZmV0aW1lU2F2ZS51bmxvY2tlZE1pbGVzdG9uZXMucHVzaChpZCk7XG4gICAgfVxuICAgIGxpZmV0aW1lU2F2ZS5tdXRlZCA9IGF1ZGlvLmlzTXV0ZWQoKTtcbiAgICBzYXZlUHJvZ3Jlc3MobGlmZXRpbWVTYXZlKTtcbiAgfSk7XG5cbiAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB7XG4gICAgbGlmZXRpbWVTYXZlLm11dGVkID0gYXVkaW8uaXNNdXRlZCgpO1xuICAgIHJldHVybiBsaWZldGltZVNhdmU7XG4gIH0pO1xuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIHN0YXRlOiB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGxpdmVzOiAyMixcbiAgICAgIHllYXI6IDE4NTAsXG4gICAgICBzb290TGV2ZWw6IDYsXG4gICAgICB0b3RhbE1vdGhzOiAyMixcbiAgICAgIHNwZWVkOiAxLFxuICAgICAgYWxsZWxlTGlnaHRQY3Q6IDg2LFxuICAgICAgYWxsZWxlRGFya1BjdDogMTQsXG4gICAgICBhbGxlbGVNdXRhbnRQY3Q6IDAsXG4gICAgICBwbGF5ZXI6IHsgcmVzY3VlczogMCwgcmVzZWFyY2hQb2ludHM6IDI1LCBjcm9zc2VzOiAwIH0sXG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjYW5vcHlTY2VuZS5zdGVwU2ltdWxhdGlvbihzZWNvbmRzKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBjYW5vcHlTY2VuZS5zZXRTcGVlZCgwKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGNhbm9weVNjZW5lLnNldFNwZWVkKDEpO1xuICAgIH0sXG4gICAgc2V0U3BlZWQoc3BlZWQ6IG51bWJlcikge1xuICAgICAgY2Fub3B5U2NlbmUuc2V0U3BlZWQoc3BlZWQpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgY2Fub3B5U2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICByZXN0YXJ0R2FtZSgpIHtcbiAgICAgIGh1ZC5zZXRUYWIoJ25vbmUnKTtcbiAgICAgIGNhbm9weVNjZW5lLnJlc2V0U2ltdWxhdGlvbigncGxheWluZycpO1xuICAgIH0sXG4gICAgY3Jvc3NNb3RocyhhOiBNb3JwaFR5cGUsIGI6IE1vcnBoVHlwZSkge1xuICAgICAgcmV0dXJuIGNhbm9weVNjZW5lLmNyb3NzTW90aHMoYSwgYik7XG4gICAgfSxcbiAgICB1bmxvY2tNdXRhbnQobTogTW9ycGhUeXBlKSB7XG4gICAgICByZXR1cm4gY2Fub3B5U2NlbmUudW5sb2NrTXV0YW50KG0pO1xuICAgIH0sXG4gICAgc3BsaWNlTXV0YW50KG06IE1vcnBoVHlwZSkge1xuICAgICAgcmV0dXJuIGNhbm9weVNjZW5lLnNwbGljZU11dGFudChtKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJleHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdzd29vcCdcbiAgfCAnc25hdGNoJ1xuICB8ICdmbHV0dGVyJ1xuICB8ICdjbGljaydcbiAgfCAnYnJlZWQnXG4gIHwgJ2NoaW1lJ1xuICB8ICdkaXNydXB0aW9uJztcblxuY29uc3QgU0ZYX1VSTFM6IFJlY29yZDxTZnhLZXksIHN0cmluZz4gPSB7XG4gIHN3b29wOiAnYXNzZXRzL2F1ZGlvL3NmeF9zd29vcC53YXYnLFxuICBzbmF0Y2g6ICdhc3NldHMvYXVkaW8vc2Z4X3NuYXRjaC53YXYnLFxuICBmbHV0dGVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9mbHV0dGVyLndhdicsXG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICBicmVlZDogJ2Fzc2V0cy9hdWRpby9zZnhfYnJlZWQud2F2JyxcbiAgY2hpbWU6ICdhc3NldHMvYXVkaW8vc2Z4X2NoaW1lLndhdicsXG4gIGRpc3J1cHRpb246ICdhc3NldHMvYXVkaW8vc2Z4X2Rpc3J1cHRpb24ud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVmZmVycyA9IG5ldyBNYXA8U2Z4S2V5LCBBdWRpb0J1ZmZlcj4oKTtcbiAgcHJpdmF0ZSBiZ206IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1N0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuY3R4ICYmIHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdm9pZCB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5sb2FkaW5nU3RhcnRlZCkge1xuICAgICAgdGhpcy5sb2FkaW5nU3RhcnRlZCA9IHRydWU7XG4gICAgICB2b2lkIHRoaXMucHJlbG9hZFNmeCgpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtKSB7XG4gICAgICBjb25zdCBlbCA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2Nhbm9weV90aGVtZS5tcDMnKTtcbiAgICAgIGVsLmxvb3AgPSB0cnVlO1xuICAgICAgZWwudm9sdW1lID0gdGhpcy5tdXRlZCA/IDAgOiAwLjI4O1xuICAgICAgdGhpcy5iZ20gPSBlbDtcbiAgICB9XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMuYmdtICYmIHRoaXMuYmdtLnBhdXNlZCkge1xuICAgICAgdm9pZCB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcHJlbG9hZFNmeCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3QgZW50cmllcyA9IE9iamVjdC5lbnRyaWVzKFNGWF9VUkxTKSBhcyBBcnJheTxbU2Z4S2V5LCBzdHJpbmddPjtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIGVudHJpZXMubWFwKGFzeW5jIChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2godXJsKTtcbiAgICAgICAgICBpZiAoIXJlcy5vaykgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGFyciA9IGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgICAgICAgIGlmICh0aGlzLmN0eCkge1xuICAgICAgICAgICAgY29uc3QgZGVjb2RlZCA9IGF3YWl0IHRoaXMuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnIpO1xuICAgICAgICAgICAgdGhpcy5idWZmZXJzLnNldChrZXksIGRlY29kZWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgLy8gSWdub3JlIGF1ZGlvIGRlY29kZSBmYWlsdXJlcyBpbiBoZWFkbGVzcyBicm93c2Vyc1xuICAgICAgICB9XG4gICAgICB9KVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlO1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20udm9sdW1lID0gdGhpcy5tdXRlZCA/IDAgOiAwLjI4O1xuICAgICAgaWYgKHRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGF1c2UoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgICB2b2lkIHRoaXMuYmdtLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IFNmeEtleSwgdm9sdW1lID0gMC41NSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IGJ1ZiA9IHRoaXMuYnVmZmVycy5nZXQoa2V5KTtcbiAgICBpZiAoIWJ1ZikgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzcmMgPSB0aGlzLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgICAgLy8gU2xpZ2h0IHBpdGNoIHZhcmlhdGlvbiBmb3Igb3JnYW5pYyBmZWVsXG4gICAgICBzcmMucGxheWJhY2tSYXRlLnZhbHVlID0gMC45NCArIE1hdGgucmFuZG9tKCkgKiAwLjEyO1xuICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdm9sdW1lO1xuICAgICAgc3JjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgc3JjLnN0YXJ0KDApO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU2FmZSBuby1vcFxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnd2luZ2VkX2Nhbm9weV9zaGlmdF9zYXZlX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFNjb3JlOiAwLFxuICBjb21wbGV0ZWRDZW50dXJpZXM6IDAsXG4gIHVubG9ja2VkTWlsZXN0b25lczogW10sXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmNvbnN0IG1lbW9yeVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbEdldChrZXk6IHN0cmluZyk6IHVua25vd24ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICAgIHJldHVybiByYXcgPyBKU09OLnBhcnNlKHJhdykgOiBudWxsO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbWVtb3J5U3RvcmUuZ2V0KGtleSkgPz8gbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiBzYWZlTG9jYWxTZXQoa2V5OiBzdHJpbmcsIHZhbDogdW5rbm93bik6IHZvaWQge1xuICBtZW1vcnlTdG9yZS5zZXQoa2V5LCB2YWwpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIEpTT04uc3RyaW5naWZ5KHZhbCkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIGZhbGxiYWNrIHN0YXlzIGluIG1lbW9yeVN0b3JlXG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGxldCByYXc6IHVua25vd24gPSBudWxsO1xuICB0cnkge1xuICAgIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAoc3RvcmFnZSkge1xuICAgICAgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQoU1RPUkFHRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgIH0gZWxzZSB7XG4gICAgICByYXcgPSBzYWZlTG9jYWxHZXQoU1RPUkFHRV9LRVkpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgcmF3ID0gc2FmZUxvY2FsR2V0KFNUT1JBR0VfS0VZKTtcbiAgfVxuXG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCB1bmxvY2tlZE1pbGVzdG9uZXM6IFtdIH07XG4gIH1cblxuICBjb25zdCBvYmogPSByYXcgYXMgUGFydGlhbDxTYXZlRGF0YT47XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShvYmouYmVzdFNjb3JlKSA/IE51bWJlcihvYmouYmVzdFNjb3JlKSA6IDAsXG4gICAgY29tcGxldGVkQ2VudHVyaWVzOiBOdW1iZXIuaXNGaW5pdGUob2JqLmNvbXBsZXRlZENlbnR1cmllcylcbiAgICAgID8gTnVtYmVyKG9iai5jb21wbGV0ZWRDZW50dXJpZXMpXG4gICAgICA6IDAsXG4gICAgdW5sb2NrZWRNaWxlc3RvbmVzOiBBcnJheS5pc0FycmF5KG9iai51bmxvY2tlZE1pbGVzdG9uZXMpXG4gICAgICA/IG9iai51bmxvY2tlZE1pbGVzdG9uZXMuZmlsdGVyKChtKTogbSBpcyBzdHJpbmcgPT4gdHlwZW9mIG0gPT09ICdzdHJpbmcnKVxuICAgICAgOiBbXSxcbiAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2F2ZVByb2dyZXNzKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChzdG9yYWdlKSB7XG4gICAgICB2b2lkIHN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBkYXRhKTtcbiAgICB9IGVsc2Uge1xuICAgICAgc2FmZUxvY2FsU2V0KFNUT1JBR0VfS0VZLCBkYXRhKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIHNhZmVMb2NhbFNldChTVE9SQUdFX0tFWSwgZGF0YSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0RGF0YTogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoeyBbU1RPUkFHRV9LRVldOiBnZXREYXRhKCkgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgQ0VOVFVSWV9FTkRfWUVBUixcbiAgRElTUlVQVElPTl9JTkZPLFxuICBFUkFTLFxuICBNSUxFU1RPTkVTLFxuICBNT1JQSFMsXG4gIFNFQ09ORFNfUEVSX1lFQVIsXG4gIFNUQVJUX1lFQVIsXG4gIGdldENyb3NzUHJvYmFiaWxpdGllcyxcbiAgZ2V0RXJhRm9yWWVhcixcbiAgZ2V0VGFyZ2V0U29vdEZvclllYXIsXG59IGZyb20gJy4uL2RhdGEnO1xuaW1wb3J0IHR5cGUge1xuICBBY3RpdmVEaXNydXB0aW9uLFxuICBDbGltYXRlTG9nRW50cnksXG4gIERpc3J1cHRpb25UeXBlLFxuICBIaXN0b3J5UG9pbnQsXG4gIE1vcnBoVHlwZSxcbiAgU2NyZWVuU3RhdGUsXG4gIFNpbVNuYXBzaG90LFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBQYXRjaEVudGl0eSB7XG4gIGlkOiBudW1iZXI7XG4gIGtpbmQ6ICdsaWNoZW4nIHwgJ3Nvb3QnIHwgJ2Zlcm4nO1xuICByeDogbnVtYmVyOyAvLyBub3JtYWxpemVkIDAuLjEgYWNyb3NzIHBsYXlmaWVsZFxuICByeTogbnVtYmVyO1xuICBiYXNlU2NhbGU6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBhY3RpdmVTdHJlbmd0aDogbnVtYmVyOyAvLyAwLi4xXG59XG5cbmludGVyZmFjZSBNb3RoRW50aXR5IHtcbiAgaWQ6IG51bWJlcjtcbiAgbW9ycGg6IE1vcnBoVHlwZTtcbiAgcng6IG51bWJlcjsgLy8gbm9ybWFsaXplZCAwLjA2Li4wLjk0XG4gIHJ5OiBudW1iZXI7IC8vIG5vcm1hbGl6ZWQgMC4xNC4uMC44NlxuICByb3RhdGlvbjogbnVtYmVyO1xuICBhZ2U6IG51bWJlcjtcbiAgZmx1dHRlclBoYXNlOiBudW1iZXI7XG4gIHdhbmRlclRpbWVyOiBudW1iZXI7XG4gIGNvbnRyYXN0OiBudW1iZXI7IC8vIDAgKGludmlzaWJsZSkgLi4gMSAoaGlnaGx5IGV4cG9zZWQpXG4gIHRhcmdldGVkQnlCaXJkSWQ6IG51bWJlciB8IG51bGw7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBzaGFkb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBpc0RyYWdnaW5nOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgQmlyZEVudGl0eSB7XG4gIGlkOiBudW1iZXI7XG4gIGtpbmQ6ICd0aHJ1c2gnIHwgJ293bCc7XG4gIHRhcmdldE1vdGhJZDogbnVtYmVyIHwgbnVsbDtcbiAgc3RhcnRYOiBudW1iZXI7XG4gIHN0YXJ0WTogbnVtYmVyO1xuICB0YXJnZXRYOiBudW1iZXI7XG4gIHRhcmdldFk6IG51bWJlcjtcbiAgZXhpdFg6IG51bWJlcjtcbiAgZXhpdFk6IG51bWJlcjtcbiAgcGhhc2U6ICd0ZWxlZ3JhcGgnIHwgJ2RpdmUnIHwgJ2V4aXQnO1xuICBlbGFwc2VkOiBudW1iZXI7XG4gIHRlbGVncmFwaER1cjogbnVtYmVyO1xuICBkaXZlRHVyOiBudW1iZXI7XG4gIGV4aXREdXI6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHNoYWRvdzogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U7XG59XG5cbmludGVyZmFjZSBXZWF0aGVyUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdOb3RpY2Uge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIENhbm9weVNjZW5lRXZlbnRzIHtcbiAgc25hcHNob3Q6IChzbmFwOiBTaW1TbmFwc2hvdCkgPT4gdm9pZDtcbiAgdG9hc3Q6IChwYXlsb2FkOiB7IHRpdGxlOiBzdHJpbmc7IGRldGFpbDogc3RyaW5nOyBraW5kOiBDbGltYXRlTG9nRW50cnlbJ2tpbmQnXSB9KSA9PiB2b2lkO1xuICBtaWxlc3RvbmU6IChpZDogc3RyaW5nKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgQ2Fub3B5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgcmVhZG9ubHkgYnVzID0gbmV3IEV2ZW50RW1pdHRlcjxDYW5vcHlTY2VuZUV2ZW50cz4oKTtcbiAgcHJpdmF0ZSBhdWRpbyE6IEF1ZGlvTWFuYWdlcjtcblxuICAvLyBWaXN1YWwgbGF5ZXJzXG4gIHByaXZhdGUgYmFya1BhbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBiYXJrU29vdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGNhbm9weU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2VhdGhlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBFbnRpdGllc1xuICBwcml2YXRlIHBhdGNoZXM6IFBhdGNoRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBtb3RoczogTW90aEVudGl0eVtdID0gW107XG4gIHByaXZhdGUgYmlyZHM6IEJpcmRFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIG5vdGljZXM6IEZsb2F0aW5nTm90aWNlW10gPSBbXTtcbiAgcHJpdmF0ZSB3ZWF0aGVyUGFydGljbGVzOiBXZWF0aGVyUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIG5leHRFbnRpdHlJZCA9IDE7XG5cbiAgLy8gRHJhZ2dpbmcgc3RhdGVcbiAgcHJpdmF0ZSBkcmFnZ2VkTW90aDogTW90aEVudGl0eSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdTdGFydENvbnRyYXN0ID0gMDtcblxuICAvLyBTaW11bGF0aW9uIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgeWVhciA9IFNUQVJUX1lFQVI7XG4gIHByaXZhdGUgeWVhckZyYWMgPSAwO1xuICBwcml2YXRlIGN1cnJlbnRFcmFJZCA9IEVSQVNbMF0uaWQ7XG4gIHByaXZhdGUgc29vdExldmVsID0gRVJBU1swXS5zdGFydFNvb3Q7XG4gIHByaXZhdGUgc3BlZWQgPSAxO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSByZXNlYXJjaFBvaW50cyA9IDI1O1xuICBwcml2YXRlIHJlc2N1ZXMgPSAwO1xuICBwcml2YXRlIHByZWRhdGlvbnMgPSAwO1xuICBwcml2YXRlIGNyb3NzZXMgPSAwO1xuICBwcml2YXRlIGNlbnR1cnlDb21wbGV0ZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIGJyZWVkQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHJlYWRvbmx5IGJyZWVkTWF4Q29vbGRvd24gPSA4LjA7XG4gIHByaXZhdGUgYmlyZFRpbWVyID0gMi44O1xuICBwcml2YXRlIHJlcHJvZHVjZVRpbWVyID0gNC41O1xuICBwcml2YXRlIGRpc3J1cHRpb25UaW1lciA9IDM0O1xuICBwcml2YXRlIGhpc3RvcnlMYXN0WWVhciA9IFNUQVJUX1lFQVIgLSAxO1xuICBwcml2YXRlIHNuYXBzaG90VGltZXIgPSAwO1xuICBwcml2YXRlIHN1bkRyaWZ0ID0gMDtcblxuICBwcml2YXRlIHVubG9ja2VkTXV0YW50cyA9IG5ldyBTZXQ8TW9ycGhUeXBlPigpO1xuICBwcml2YXRlIHVubG9ja2VkTWlsZXN0b25lcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIGRvbWlub2VzQWN0aXZlID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgYWN0aXZlRGlzcnVwdGlvbjogQWN0aXZlRGlzcnVwdGlvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhpc3Rvcnk6IEhpc3RvcnlQb2ludFtdID0gW107XG4gIHByaXZhdGUgbG9nczogQ2xpbWF0ZUxvZ0VudHJ5W10gPSBbXTtcblxuICBwcml2YXRlIGJvdW5kUmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdDYW5vcHlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYXR0YWNoQXVkaW8oYXVkaW86IEF1ZGlvTWFuYWdlcik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFya19wYWxlJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9iYXJrX3BhbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiYXJrX3Nvb3QnLCAnYXNzZXRzL2JhY2tncm91bmRzL2Jhcmtfc29vdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21vdGhfdHlwaWNhJywgJ2Fzc2V0cy9zcHJpdGVzL21vdGhfdHlwaWNhLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW90aF9jYXJib25hcmlhJywgJ2Fzc2V0cy9zcHJpdGVzL21vdGhfY2FyYm9uYXJpYS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21vdGhfbXV0YW50X2xpY2hlbicsICdhc3NldHMvc3ByaXRlcy9tb3RoX211dGFudF9saWNoZW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtb3RoX211dGFudF9lbWJlcicsICdhc3NldHMvc3ByaXRlcy9tb3RoX211dGFudF9lbWJlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21vdGhfbXV0YW50X2Zyb3N0JywgJ2Fzc2V0cy9zcHJpdGVzL21vdGhfbXV0YW50X2Zyb3N0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmlyZF9wcmVkYXRvcicsICdhc3NldHMvc3ByaXRlcy9iaXJkX3ByZWRhdG9yLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb3dsX3ByZWRhdG9yJywgJ2Fzc2V0cy9zcHJpdGVzL293bF9wcmVkYXRvci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xpY2hlbl9wYXRjaCcsICdhc3NldHMvc3ByaXRlcy9saWNoZW5fcGF0Y2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzb290X3BhdGNoJywgJ2Fzc2V0cy9zcHJpdGVzL3Nvb3RfcGF0Y2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmbG9yYV9mZXJuJywgJ2Fzc2V0cy9zcHJpdGVzL2Zsb3JhX2Zlcm4ucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMuYmFya1BhbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHcsIGgsICdiYXJrX3BhbGUnKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5iYXJrU29vdCA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCB3LCBoLCAnYmFya19zb290JylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCgxKVxuICAgICAgLnNldEFscGhhKHRoaXMuc29vdExldmVsKTtcblxuICAgIHRoaXMuZW5zdXJlUmluZ1RleHR1cmUoKTtcbiAgICB0aGlzLmNhbm9weU92ZXJsYXkgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMyKTtcbiAgICB0aGlzLndlYXRoZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDM2KTtcblxuICAgIHRoaXMuaW5pdFdlYXRoZXJQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLnNldHVwSW5wdXQoKTtcbiAgICB0aGlzLnJlc2V0U2ltdWxhdGlvbigndGl0bGUnKTtcblxuICAgIHRoaXMuYm91bmRSZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5ib3VuZFJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBpZiAodGhpcy5iYXJrUGFsZSkge1xuICAgICAgdGhpcy5iYXJrUGFsZS5zZXRTaXplKHcsIGgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5iYXJrU29vdCkge1xuICAgICAgdGhpcy5iYXJrU29vdC5zZXRTaXplKHcsIGgpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNQYXRjaFBvc2l0aW9ucygpO1xuICAgIHRoaXMuc3luY01vdGhQb3NpdGlvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0UGxheUJvdW5kcygpOiB7IGxlZnQ6IG51bWJlcjsgcmlnaHQ6IG51bWJlcjsgdG9wOiBudW1iZXI7IGJvdHRvbTogbnVtYmVyOyB3OiBudW1iZXI7IGg6IG51bWJlciB9IHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgcGFkWCA9IE1hdGgubWF4KDQwLCBNYXRoLm1pbig4MCwgdyAqIDAuMDYpKTtcbiAgICBjb25zdCBwYWRUb3AgPSBNYXRoLm1heCg3NiwgaCAqIDAuMTIpO1xuICAgIGNvbnN0IHBhZEJvdHRvbSA9IE1hdGgubWF4KDkyLCBoICogMC4xNik7XG4gICAgcmV0dXJuIHtcbiAgICAgIGxlZnQ6IHBhZFgsXG4gICAgICByaWdodDogTWF0aC5tYXgocGFkWCArIDEwMCwgdyAtIHBhZFgpLFxuICAgICAgdG9wOiBwYWRUb3AsXG4gICAgICBib3R0b206IE1hdGgubWF4KHBhZFRvcCArIDEwMCwgaCAtIHBhZEJvdHRvbSksXG4gICAgICB3LFxuICAgICAgaCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBub3JtVG9Xb3JsZChyeDogbnVtYmVyLCByeTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBiID0gdGhpcy5nZXRQbGF5Qm91bmRzKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IGIubGVmdCArIHJ4ICogKGIucmlnaHQgLSBiLmxlZnQpLFxuICAgICAgeTogYi50b3AgKyByeSAqIChiLmJvdHRvbSAtIGIudG9wKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSB3b3JsZFRvTm9ybSh4OiBudW1iZXIsIHk6IG51bWJlcik6IHsgcng6IG51bWJlcjsgcnk6IG51bWJlciB9IHtcbiAgICBjb25zdCBiID0gdGhpcy5nZXRQbGF5Qm91bmRzKCk7XG4gICAgY29uc3QgcnggPSBQaGFzZXIuTWF0aC5DbGFtcCgoeCAtIGIubGVmdCkgLyBNYXRoLm1heCgxLCBiLnJpZ2h0IC0gYi5sZWZ0KSwgMC4wMiwgMC45OCk7XG4gICAgY29uc3QgcnkgPSBQaGFzZXIuTWF0aC5DbGFtcCgoeSAtIGIudG9wKSAvIE1hdGgubWF4KDEsIGIuYm90dG9tIC0gYi50b3ApLCAwLjAyLCAwLjk4KTtcbiAgICByZXR1cm4geyByeCwgcnkgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlUmluZ1RleHR1cmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudGV4dHVyZXMuZXhpc3RzKCdyaW5nX3RleCcpKSByZXR1cm47XG4gICAgY29uc3Qgc2l6ZSA9IDk2O1xuICAgIGNvbnN0IGNhbnZhc1RleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdyaW5nX3RleCcsIHNpemUsIHNpemUpO1xuICAgIGlmICghY2FudmFzVGV4KSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gY2FudmFzVGV4LmdldENvbnRleHQoKTtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHNpemUsIHNpemUpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZmZmZmJztcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhzaXplIC8gMiwgc2l6ZSAvIDIsIHNpemUgLyAyIC0gNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjYW52YXNUZXgucmVmcmVzaCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRNb3RoRGlzcGxheVNjYWxlKCk6IG51bWJlciB7XG4gICAgY29uc3QgbWluRGltID0gTWF0aC5taW4odGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIC8vIENyaXNwIH41Mi02NnB4IG1vdGhzIG9uIGRlc2t0b3AsIHNsaWdodGx5IHNtYWxsZXIgb24gY29tcGFjdCBwaG9uZXNcbiAgICByZXR1cm4gUGhhc2VyLk1hdGguQ2xhbXAobWluRGltIC8gMjYwMCwgMC4xNywgMC4yNyk7XG4gIH1cblxuICBwdWJsaWMgcmVzZXRTaW11bGF0aW9uKGluaXRpYWxTY3JlZW46IFNjcmVlblN0YXRlID0gJ3BsYXlpbmcnKTogdm9pZCB7XG4gICAgLy8gRGVzdHJveSBvbGQgZW50aXRpZXNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rocykge1xuICAgICAgbS5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgbS5zaGFkb3cuZGVzdHJveSgpO1xuICAgICAgbS5yaW5nLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGF0Y2hlcykge1xuICAgICAgcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5iaXJkcykge1xuICAgICAgYi5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgYi5zaGFkb3cuZGVzdHJveSgpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub3RpY2VzKSB7XG4gICAgICBuLnRleHQuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIHRoaXMubW90aHMgPSBbXTtcbiAgICB0aGlzLnBhdGNoZXMgPSBbXTtcbiAgICB0aGlzLmJpcmRzID0gW107XG4gICAgdGhpcy5ub3RpY2VzID0gW107XG4gICAgdGhpcy5kcmFnZ2VkTW90aCA9IG51bGw7XG5cbiAgICB0aGlzLnNjcmVlbiA9IGluaXRpYWxTY3JlZW47XG4gICAgdGhpcy55ZWFyID0gU1RBUlRfWUVBUjtcbiAgICB0aGlzLnllYXJGcmFjID0gMDtcbiAgICB0aGlzLmN1cnJlbnRFcmFJZCA9IEVSQVNbMF0uaWQ7XG4gICAgdGhpcy5zb290TGV2ZWwgPSBFUkFTWzBdLnN0YXJ0U29vdDtcbiAgICB0aGlzLnNwZWVkID0gMTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnJlc2VhcmNoUG9pbnRzID0gMjU7XG4gICAgdGhpcy5yZXNjdWVzID0gMDtcbiAgICB0aGlzLnByZWRhdGlvbnMgPSAwO1xuICAgIHRoaXMuY3Jvc3NlcyA9IDA7XG4gICAgdGhpcy5jZW50dXJ5Q29tcGxldGVkID0gZmFsc2U7XG4gICAgdGhpcy5icmVlZENvb2xkb3duID0gMDtcbiAgICB0aGlzLmJpcmRUaW1lciA9IDIuNjtcbiAgICB0aGlzLnJlcHJvZHVjZVRpbWVyID0gNC4yO1xuICAgIHRoaXMuZGlzcnVwdGlvblRpbWVyID0gMzA7XG4gICAgdGhpcy5oaXN0b3J5TGFzdFllYXIgPSBTVEFSVF9ZRUFSIC0gMTtcbiAgICB0aGlzLnVubG9ja2VkTXV0YW50cy5jbGVhcigpO1xuICAgIHRoaXMuZG9taW5vZXNBY3RpdmUuY2xlYXIoKTtcbiAgICB0aGlzLmFjdGl2ZURpc3J1cHRpb24gPSBudWxsO1xuICAgIHRoaXMuaGlzdG9yeSA9IFtdO1xuICAgIHRoaXMubG9ncyA9IFtcbiAgICAgIHtcbiAgICAgICAgeWVhcjogU1RBUlRfWUVBUixcbiAgICAgICAgdGl0bGU6ICdGaWVsZCBTdXJ2ZXkgT3BlbmVkICgxODUwKScsXG4gICAgICAgIGRldGFpbDogJ1NpbHZlciBiaXJjaCBiYXJrIGlzIGx1c2ggd2l0aCBwYWxlIGxpY2hlbi4gTGlnaHQgdHlwaWNhIG1vdGhzIGRvbWluYXRlIHRoZSBjYW5vcHkuJyxcbiAgICAgICAga2luZDogJ2VyYScsXG4gICAgICB9LFxuICAgIF07XG5cbiAgICB0aGlzLmNyZWF0ZU1pY3JvSGFiaXRhdHMoKTtcblxuICAgIC8vIFNlZWQgaW5pdGlhbCAyMiBtb3RoczogMTkgdHlwaWNhICh+ODYlKSwgMyBjYXJib25hcmlhICh+MTQlKVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTk7IGkrKykge1xuICAgICAgdGhpcy5zcGF3bk1vdGgoJ3R5cGljYScpO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgdGhpcy5zcGF3bk1vdGgoJ2NhcmJvbmFyaWEnKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZUFsbE1vdGhDb250cmFzdHMoKTtcbiAgICB0aGlzLnJlY29yZEhpc3RvcnlQb2ludCgpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLnNwZWVkID0gMTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2NsaWNrJywgMC40NSk7XG4gICAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicgfHwgdGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgdGhpcy5yZXNldFNpbXVsYXRpb24oJ3BsYXlpbmcnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY29udGludWVFbmRsZXNzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuc3BlZWQgPSAxO1xuICAgICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0U3BlZWQobmV3U3BlZWQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3BlZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbig0LCBuZXdTcGVlZCkpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U3BlZWQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5zcGVlZDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTY3JlZW4oKTogU2NyZWVuU3RhdGUge1xuICAgIHJldHVybiB0aGlzLnNjcmVlbjtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlTWljcm9IYWJpdGF0cygpOiB2b2lkIHtcbiAgICAvLyA2IExpY2hlbiBwYXRjaGVzIChwYWxlIHJlZnVnZXMpXG4gICAgY29uc3QgbGljaGVuQ29vcmRzID0gW1xuICAgICAgWzAuMTYsIDAuMjRdLFxuICAgICAgWzAuNDIsIDAuMThdLFxuICAgICAgWzAuNzQsIDAuMjhdLFxuICAgICAgWzAuMjQsIDAuNzJdLFxuICAgICAgWzAuNTgsIDAuNjRdLFxuICAgICAgWzAuODQsIDAuNzZdLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBbcngsIHJ5XSBvZiBsaWNoZW5Db29yZHMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMubm9ybVRvV29ybGQocngsIHJ5KTtcbiAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC4yNTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShwb3MueCwgcG9zLnksICdsaWNoZW5fcGF0Y2gnKVxuICAgICAgICAuc2V0RGVwdGgoNClcbiAgICAgICAgLnNldEFuZ2xlKE1hdGgucmFuZG9tKCkgKiAzNjApXG4gICAgICAgIC5zZXRTY2FsZShiYXNlU2NhbGUpO1xuICAgICAgdGhpcy5wYXRjaGVzLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5uZXh0RW50aXR5SWQrKyxcbiAgICAgICAga2luZDogJ2xpY2hlbicsXG4gICAgICAgIHJ4LFxuICAgICAgICByeSxcbiAgICAgICAgYmFzZVNjYWxlLFxuICAgICAgICByYWRpdXM6IDY4ICogYmFzZVNjYWxlLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIGFjdGl2ZVN0cmVuZ3RoOiAwLjksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyA2IFNvb3QgaG9sbG93cyAoZGFyayByZWZ1Z2VzIHRoYXQgZ3JvdyB3aXRoIGluZHVzdHJpYWwgc29vdClcbiAgICBjb25zdCBzb290Q29vcmRzID0gW1xuICAgICAgWzAuMzAsIDAuNDJdLFxuICAgICAgWzAuNjQsIDAuMzZdLFxuICAgICAgWzAuMTQsIDAuNTZdLFxuICAgICAgWzAuNDgsIDAuNzhdLFxuICAgICAgWzAuNzgsIDAuNTRdLFxuICAgICAgWzAuNTIsIDAuMzBdLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBbcngsIHJ5XSBvZiBzb290Q29vcmRzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1Ub1dvcmxkKHJ4LCByeSk7XG4gICAgICBjb25zdCBiYXNlU2NhbGUgPSAwLjUyICsgTWF0aC5yYW5kb20oKSAqIDAuMjQ7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UocG9zLngsIHBvcy55LCAnc29vdF9wYXRjaCcpXG4gICAgICAgIC5zZXREZXB0aCg1KVxuICAgICAgICAuc2V0QW5nbGUoTWF0aC5yYW5kb20oKSAqIDM2MClcbiAgICAgICAgLnNldFNjYWxlKGJhc2VTY2FsZSlcbiAgICAgICAgLnNldEFscGhhKDAuMTgpO1xuICAgICAgdGhpcy5wYXRjaGVzLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5uZXh0RW50aXR5SWQrKyxcbiAgICAgICAga2luZDogJ3Nvb3QnLFxuICAgICAgICByeCxcbiAgICAgICAgcnksXG4gICAgICAgIGJhc2VTY2FsZSxcbiAgICAgICAgcmFkaXVzOiA2NiAqIGJhc2VTY2FsZSxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBhY3RpdmVTdHJlbmd0aDogMC4xOCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDMgRXBpcGh5dGljIEZlcm4gY2x1c3RlcnMgKEVjb3N5c3RlbSBEb21pbm8gdW5sb2NrZWQgYXQgMTg2OClcbiAgICBjb25zdCBmZXJuQ29vcmRzID0gW1xuICAgICAgWzAuMjIsIDAuNDRdLFxuICAgICAgWzAuNjgsIDAuNjhdLFxuICAgICAgWzAuNDYsIDAuNDhdLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBbcngsIHJ5XSBvZiBmZXJuQ29vcmRzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1Ub1dvcmxkKHJ4LCByeSk7XG4gICAgICBjb25zdCBiYXNlU2NhbGUgPSAwLjU0O1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHBvcy54LCBwb3MueSwgJ2Zsb3JhX2Zlcm4nKVxuICAgICAgICAuc2V0RGVwdGgoNilcbiAgICAgICAgLnNldEFuZ2xlKC0yMCArIE1hdGgucmFuZG9tKCkgKiA0MClcbiAgICAgICAgLnNldFNjYWxlKDAuMDEpXG4gICAgICAgIC5zZXRBbHBoYSgwKTtcbiAgICAgIHRoaXMucGF0Y2hlcy5wdXNoKHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dEVudGl0eUlkKyssXG4gICAgICAgIGtpbmQ6ICdmZXJuJyxcbiAgICAgICAgcngsXG4gICAgICAgIHJ5LFxuICAgICAgICBiYXNlU2NhbGUsXG4gICAgICAgIHJhZGl1czogNjQgKiBiYXNlU2NhbGUsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgYWN0aXZlU3RyZW5ndGg6IDAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNQYXRjaFBvc2l0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBzY2FsZUZhY3RvciA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KSAvIDcyMCwgMC42NSwgMS4xNSk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGF0Y2hlcykge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5ub3JtVG9Xb3JsZChwLnJ4LCBwLnJ5KTtcbiAgICAgIHAuc3ByaXRlLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgICBjb25zdCBzID0gcC5iYXNlU2NhbGUgKiBzY2FsZUZhY3RvciAqICgwLjQ1ICsgMC41NSAqIHAuYWN0aXZlU3RyZW5ndGgpO1xuICAgICAgcC5zcHJpdGUuc2V0U2NhbGUoTWF0aC5tYXgoMC4wMSwgcykpO1xuICAgICAgcC5yYWRpdXMgPSA4NCAqIHM7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jTW90aFBvc2l0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlU2NhbGUgPSB0aGlzLmdldE1vdGhEaXNwbGF5U2NhbGUoKTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rocykge1xuICAgICAgaWYgKG0uaXNEcmFnZ2luZykgY29udGludWU7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1Ub1dvcmxkKG0ucngsIG0ucnkpO1xuICAgICAgbS5zcHJpdGUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgIG0uc2hhZG93LnNldFBvc2l0aW9uKHBvcy54ICsgMywgcG9zLnkgKyA1KTtcbiAgICAgIG0ucmluZy5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgbS5zcHJpdGUuc2V0U2NhbGUoYmFzZVNjYWxlKTtcbiAgICAgIG0uc2hhZG93LnNldFNjYWxlKGJhc2VTY2FsZSAqIDEuMDIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Nb3RoKG1vcnBoOiBNb3JwaFR5cGUsIHJ4PzogbnVtYmVyLCByeT86IG51bWJlcik6IE1vdGhFbnRpdHkge1xuICAgIGNvbnN0IGluZm8gPSBNT1JQSFNbbW9ycGhdO1xuICAgIGNvbnN0IG5SeCA9IHJ4ID8/IDAuMDggKyBNYXRoLnJhbmRvbSgpICogMC44NDtcbiAgICBjb25zdCBuUnkgPSByeSA/PyAwLjA4ICsgTWF0aC5yYW5kb20oKSAqIDAuODQ7XG4gICAgY29uc3QgcG9zID0gdGhpcy5ub3JtVG9Xb3JsZChuUngsIG5SeSk7XG4gICAgY29uc3Qgc2NhbGUgPSB0aGlzLmdldE1vdGhEaXNwbGF5U2NhbGUoKTtcbiAgICBjb25zdCByb3QgPSAtMC43ICsgTWF0aC5yYW5kb20oKSAqIDEuNDtcblxuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHBvcy54LCBwb3MueSwgJ3JpbmdfdGV4JylcbiAgICAgIC5zZXREZXB0aCg5KVxuICAgICAgLnNldFNjYWxlKDAuNjIpXG4gICAgICAuc2V0QWxwaGEoMCk7XG5cbiAgICBjb25zdCBzaGFkb3cgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHBvcy54ICsgMywgcG9zLnkgKyA1LCBpbmZvLnRleHR1cmVLZXkpXG4gICAgICAuc2V0RGVwdGgoMTApXG4gICAgICAuc2V0U2NhbGUoc2NhbGUgKiAxLjAyKVxuICAgICAgLnNldFJvdGF0aW9uKHJvdClcbiAgICAgIC5zZXRUaW50KDB4MDAwMDAwKVxuICAgICAgLnNldEFscGhhKDAuMjgpO1xuXG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShwb3MueCwgcG9zLnksIGluZm8udGV4dHVyZUtleSlcbiAgICAgIC5zZXREZXB0aCgxMilcbiAgICAgIC5zZXRTY2FsZShzY2FsZSlcbiAgICAgIC5zZXRSb3RhdGlvbihyb3QpO1xuXG4gICAgY29uc3QgbW90aDogTW90aEVudGl0eSA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRFbnRpdHlJZCsrLFxuICAgICAgbW9ycGgsXG4gICAgICByeDogblJ4LFxuICAgICAgcnk6IG5SeSxcbiAgICAgIHJvdGF0aW9uOiByb3QsXG4gICAgICBhZ2U6IDAsXG4gICAgICBmbHV0dGVyUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIHdhbmRlclRpbWVyOiA0ICsgTWF0aC5yYW5kb20oKSAqIDgsXG4gICAgICBjb250cmFzdDogMC4yLFxuICAgICAgdGFyZ2V0ZWRCeUJpcmRJZDogbnVsbCxcbiAgICAgIHNwcml0ZSxcbiAgICAgIHNoYWRvdyxcbiAgICAgIHJpbmcsXG4gICAgICBpc0RyYWdnaW5nOiBmYWxzZSxcbiAgICB9O1xuICAgIHRoaXMubW90aHMucHVzaChtb3RoKTtcbiAgICByZXR1cm4gbW90aDtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnB1dCgpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5hdWRpbz8udW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICAvLyBGaW5kIG5lYXJlc3QgbW90aCB3aXRoaW4gY29tZm9ydGFibGUgdG91Y2ggcmFkaXVzICg0NHB4KVxuICAgICAgbGV0IGJlc3Q6IE1vdGhFbnRpdHkgfCBudWxsID0gbnVsbDtcbiAgICAgIGxldCBiZXN0RGlzdCA9IDQ4O1xuICAgICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90aHMpIHtcbiAgICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocG9pbnRlci54LCBwb2ludGVyLnksIG0uc3ByaXRlLngsIG0uc3ByaXRlLnkpO1xuICAgICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICAgIGJlc3QgPSBtO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChiZXN0KSB7XG4gICAgICAgIHRoaXMuZHJhZ2dlZE1vdGggPSBiZXN0O1xuICAgICAgICBiZXN0LmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgICB0aGlzLmRyYWdTdGFydENvbnRyYXN0ID0gYmVzdC5jb250cmFzdDtcbiAgICAgICAgYmVzdC5zcHJpdGUuc2V0RGVwdGgoMjgpO1xuICAgICAgICBiZXN0LnNoYWRvdy5zZXREZXB0aCgyNik7XG4gICAgICAgIGNvbnN0IHMgPSB0aGlzLmdldE1vdGhEaXNwbGF5U2NhbGUoKSAqIDEuMjQ7XG4gICAgICAgIGJlc3Quc3ByaXRlLnNldFNjYWxlKHMpO1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdmbHV0dGVyJywgMC40NSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnZWRNb3RoKSByZXR1cm47XG4gICAgICB0aGlzLmRyYWdnZWRNb3RoLnNwcml0ZS5zZXRQb3NpdGlvbihwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLmRyYWdnZWRNb3RoLnNoYWRvdy5zZXRQb3NpdGlvbihwb2ludGVyLnggKyA5LCBwb2ludGVyLnkgKyAxMyk7XG4gICAgICBjb25zdCBub3JtID0gdGhpcy53b3JsZFRvTm9ybShwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLmRyYWdnZWRNb3RoLnJ4ID0gbm9ybS5yeDtcbiAgICAgIHRoaXMuZHJhZ2dlZE1vdGgucnkgPSBub3JtLnJ5O1xuICAgICAgdGhpcy5kcmFnZ2VkTW90aC5jb250cmFzdCA9IHRoaXMuY29tcHV0ZU1vdGhDb250cmFzdCh0aGlzLmRyYWdnZWRNb3RoKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IHJlbGVhc2VEcmFnID0gKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnZWRNb3RoKSByZXR1cm47XG4gICAgICBjb25zdCBtID0gdGhpcy5kcmFnZ2VkTW90aDtcbiAgICAgIHRoaXMuZHJhZ2dlZE1vdGggPSBudWxsO1xuICAgICAgbS5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgICBtLnNwcml0ZS5zZXREZXB0aCgxMik7XG4gICAgICBtLnNoYWRvdy5zZXREZXB0aCgxMCk7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1Ub1dvcmxkKG0ucngsIG0ucnkpO1xuICAgICAgbS5zcHJpdGUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgIG0uc2hhZG93LnNldFBvc2l0aW9uKHBvcy54ICsgMywgcG9zLnkgKyA1KTtcbiAgICAgIGNvbnN0IHNjYWxlID0gdGhpcy5nZXRNb3RoRGlzcGxheVNjYWxlKCk7XG4gICAgICBtLnNwcml0ZS5zZXRTY2FsZShzY2FsZSk7XG4gICAgICBtLnNoYWRvdy5zZXRTY2FsZShzY2FsZSAqIDEuMDIpO1xuXG4gICAgICBjb25zdCBuZXdDb250cmFzdCA9IHRoaXMuY29tcHV0ZU1vdGhDb250cmFzdChtKTtcbiAgICAgIG0uY29udHJhc3QgPSBuZXdDb250cmFzdDtcblxuICAgICAgLy8gQ2hlY2sgaWYgcmVzY3VlZCBmcm9tIGFjdGl2ZSBiaXJkIHRhcmdldCFcbiAgICAgIGxldCByZXNjdWVkRnJvbUJpcmQgPSBmYWxzZTtcbiAgICAgIGlmIChtLnRhcmdldGVkQnlCaXJkSWQgIT09IG51bGwpIHtcbiAgICAgICAgY29uc3QgYmlyZCA9IHRoaXMuYmlyZHMuZmluZCgoYikgPT4gYi5pZCA9PT0gbS50YXJnZXRlZEJ5QmlyZElkKTtcbiAgICAgICAgaWYgKGJpcmQgJiYgYmlyZC5waGFzZSA9PT0gJ3RlbGVncmFwaCcpIHtcbiAgICAgICAgICBiaXJkLnRhcmdldE1vdGhJZCA9IG51bGw7XG4gICAgICAgICAgbS50YXJnZXRlZEJ5QmlyZElkID0gbnVsbDtcbiAgICAgICAgICByZXNjdWVkRnJvbUJpcmQgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChyZXNjdWVkRnJvbUJpcmQpIHtcbiAgICAgICAgdGhpcy5yZXNjdWVzKys7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gNDU7XG4gICAgICAgIHRoaXMucmVzZWFyY2hQb2ludHMgKz0gODtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nTm90aWNlKHBvcy54LCBwb3MueSAtIDI0LCAnU2F2ZWQhICs0NScsICcjOWRlOGE4Jyk7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2NoaW1lJywgMC4zNSk7XG4gICAgICAgIHRoaXMudW5sb2NrTWlsZXN0b25lKCdmaXJzdF9yZXNjdWUnKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5kcmFnU3RhcnRDb250cmFzdCAtIG5ld0NvbnRyYXN0ID49IDAuMTYpIHtcbiAgICAgICAgdGhpcy5yZXNjdWVzKys7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMjA7XG4gICAgICAgIHRoaXMucmVzZWFyY2hQb2ludHMgKz0gNDtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nTm90aWNlKHBvcy54LCBwb3MueSAtIDI0LCAnQ2Ftb3VmbGFnZWQhICsyMCcsICcjZDhmMGMwJyk7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2ZsdXR0ZXInLCAwLjM1KTtcbiAgICAgICAgdGhpcy51bmxvY2tNaWxlc3RvbmUoJ2ZpcnN0X3Jlc2N1ZScpO1xuICAgICAgfVxuICAgICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgICB9O1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgcmVsZWFzZURyYWcpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cG91dHNpZGUnLCByZWxlYXNlRHJhZyk7XG4gIH1cblxuICBwcml2YXRlIGdldEVmZmVjdGl2ZVNvb3QoKTogbnVtYmVyIHtcbiAgICBsZXQgcyA9IHRoaXMuc29vdExldmVsO1xuICAgIGlmICh0aGlzLmFjdGl2ZURpc3J1cHRpb24/LnR5cGUgPT09ICd3aWxkZmlyZV9zbW9rZScpIHtcbiAgICAgIHMgPSBNYXRoLm1pbigxLCBzICsgMC4yMik7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZURpc3J1cHRpb24/LnR5cGUgPT09ICdmcm9zdCcpIHtcbiAgICAgIHMgPSBNYXRoLm1heCgwLCBzIC0gMC4yMik7XG4gICAgfVxuICAgIHJldHVybiBzO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTG9jYWxCYXJrVG9uZSh4OiBudW1iZXIsIHk6IG51bWJlcik6IHtcbiAgICB0b25lOiBudW1iZXI7XG4gICAgb25MaWNoZW46IGJvb2xlYW47XG4gICAgb25Tb290OiBib29sZWFuO1xuICAgIG9uRmVybjogYm9vbGVhbjtcbiAgfSB7XG4gICAgbGV0IHRvbmUgPSB0aGlzLmdldEVmZmVjdGl2ZVNvb3QoKTtcbiAgICBsZXQgb25MaWNoZW4gPSBmYWxzZTtcbiAgICBsZXQgb25Tb290ID0gZmFsc2U7XG4gICAgbGV0IG9uRmVybiA9IGZhbHNlO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGF0Y2hlcykge1xuICAgICAgaWYgKHAuYWN0aXZlU3RyZW5ndGggPCAwLjIpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oeCwgeSwgcC5zcHJpdGUueCwgcC5zcHJpdGUueSk7XG4gICAgICBpZiAoZGlzdCA8IHAucmFkaXVzKSB7XG4gICAgICAgIGNvbnN0IHdlaWdodCA9ICgxIC0gZGlzdCAvIHAucmFkaXVzKSAqIHAuYWN0aXZlU3RyZW5ndGg7XG4gICAgICAgIGlmIChwLmtpbmQgPT09ICdsaWNoZW4nKSB7XG4gICAgICAgICAgdG9uZSA9IFBoYXNlci5NYXRoLkxpbmVhcih0b25lLCAwLjA4LCBNYXRoLm1pbigwLjg4LCB3ZWlnaHQgKiAxLjEpKTtcbiAgICAgICAgICBpZiAod2VpZ2h0ID4gMC4yNSkgb25MaWNoZW4gPSB0cnVlO1xuICAgICAgICB9IGVsc2UgaWYgKHAua2luZCA9PT0gJ3Nvb3QnKSB7XG4gICAgICAgICAgdG9uZSA9IFBoYXNlci5NYXRoLkxpbmVhcih0b25lLCAwLjk2LCBNYXRoLm1pbigwLjg4LCB3ZWlnaHQgKiAxLjEpKTtcbiAgICAgICAgICBpZiAod2VpZ2h0ID4gMC4yNSkgb25Tb290ID0gdHJ1ZTtcbiAgICAgICAgfSBlbHNlIGlmIChwLmtpbmQgPT09ICdmZXJuJykge1xuICAgICAgICAgIGlmICh3ZWlnaHQgPiAwLjIpIG9uRmVybiA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4geyB0b25lLCBvbkxpY2hlbiwgb25Tb290LCBvbkZlcm4gfTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZU1vdGhDb250cmFzdChtOiBNb3RoRW50aXR5KTogbnVtYmVyIHtcbiAgICBjb25zdCBpbmZvID0gTU9SUEhTW20ubW9ycGhdO1xuICAgIGNvbnN0IGxvY2FsID0gdGhpcy5jb21wdXRlTG9jYWxCYXJrVG9uZShtLnNwcml0ZS54LCBtLnNwcml0ZS55KTtcbiAgICBsZXQgY29udHJhc3QgPSBNYXRoLmFicyhpbmZvLmJhc2VUb25lIC0gbG9jYWwudG9uZSk7XG5cbiAgICAvLyBTcGVjaWFsaXplZCBmbG9yYSBzaGVsdGVyIGJvbnVzXG4gICAgaWYgKGxvY2FsLm9uRmVybikge1xuICAgICAgY29udHJhc3QgKj0gMC40NTtcbiAgICB9XG5cbiAgICAvLyBNdXRhbnQgc3BlY2lhbCBhZGFwdGF0aW9uc1xuICAgIGlmIChtLm1vcnBoID09PSAnbXV0YW50X2xpY2hlbicgJiYgKGxvY2FsLm9uTGljaGVuIHx8IGxvY2FsLm9uRmVybikpIHtcbiAgICAgIGNvbnRyYXN0ICo9IDAuMjU7XG4gICAgfVxuICAgIGlmIChtLm1vcnBoID09PSAnbXV0YW50X2VtYmVyJyAmJiAobG9jYWwub25Tb290IHx8IHRoaXMuYWN0aXZlRGlzcnVwdGlvbj8udHlwZSA9PT0gJ3dpbGRmaXJlX3Ntb2tlJykpIHtcbiAgICAgIGNvbnRyYXN0ICo9IDAuMzI7XG4gICAgfVxuICAgIGlmIChtLm1vcnBoID09PSAnbXV0YW50X2Zyb3N0JyAmJiB0aGlzLmFjdGl2ZURpc3J1cHRpb24/LnR5cGUgPT09ICdmcm9zdCcpIHtcbiAgICAgIGNvbnRyYXN0ICo9IDAuMjI7XG4gICAgfVxuXG4gICAgcmV0dXJuIFBoYXNlci5NYXRoLkNsYW1wKGNvbnRyYXN0LCAwLjAzLCAxKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQWxsTW90aENvbnRyYXN0cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rocykge1xuICAgICAgbS5jb250cmFzdCA9IHRoaXMuY29tcHV0ZU1vdGhDb250cmFzdChtKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY3Jvc3NNb3RocyhwYXJlbnRBOiBNb3JwaFR5cGUsIHBhcmVudEI6IE1vcnBoVHlwZSk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYnJlZWRDb29sZG93biA+IDApIHJldHVybiBmYWxzZTtcbiAgICBpZiAoTU9SUEhTW3BhcmVudEFdLmlzTXV0YW50ICYmICF0aGlzLnVubG9ja2VkTXV0YW50cy5oYXMocGFyZW50QSkpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoTU9SUEhTW3BhcmVudEJdLmlzTXV0YW50ICYmICF0aGlzLnVubG9ja2VkTXV0YW50cy5oYXMocGFyZW50QikpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IHByb2JzID0gZ2V0Q3Jvc3NQcm9iYWJpbGl0aWVzKHBhcmVudEEsIHBhcmVudEIpO1xuICAgIGNvbnN0IG9mZnNwcmluZ0NvdW50ID0gMztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG9mZnNwcmluZ0NvdW50OyBpKyspIHtcbiAgICAgIGlmICh0aGlzLm1vdGhzLmxlbmd0aCA+PSA0NCkge1xuICAgICAgICAvLyBSZXBsYWNlIG9sZGVzdCBub24tZHJhZ2dlZCBtb3RoIHRvIGtlZXAgY2Fub3B5IGNyaXNwXG4gICAgICAgIGNvbnN0IGlkeCA9IHRoaXMubW90aHMuZmluZEluZGV4KChtKSA9PiAhbS5pc0RyYWdnaW5nICYmIG0udGFyZ2V0ZWRCeUJpcmRJZCA9PT0gbnVsbCk7XG4gICAgICAgIGlmIChpZHggPj0gMCkge1xuICAgICAgICAgIHRoaXMucmVtb3ZlTW90aEF0KGlkeCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGNvbnN0IHJvbGwgPSBNYXRoLnJhbmRvbSgpICogMTAwO1xuICAgICAgbGV0IGFjYyA9IDA7XG4gICAgICBsZXQgY2hvc2VuOiBNb3JwaFR5cGUgPSBwcm9ic1swXS5tb3JwaDtcbiAgICAgIGZvciAoY29uc3QgcCBvZiBwcm9icykge1xuICAgICAgICBhY2MgKz0gcC5wY3Q7XG4gICAgICAgIGlmIChyb2xsIDw9IGFjYykge1xuICAgICAgICAgIGNob3NlbiA9IHAubW9ycGg7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGNvbnN0IG0gPSB0aGlzLnNwYXduTW90aChcbiAgICAgICAgY2hvc2VuLFxuICAgICAgICAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNSxcbiAgICAgICAgMC4yNSArIE1hdGgucmFuZG9tKCkgKiAwLjVcbiAgICAgICk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdOb3RpY2UoXG4gICAgICAgIG0uc3ByaXRlLngsXG4gICAgICAgIG0uc3ByaXRlLnkgLSAxOCxcbiAgICAgICAgYCsgJHtNT1JQSFNbY2hvc2VuXS5uYW1lLnNwbGl0KCcgJylbMF19YCxcbiAgICAgICAgTU9SUEhTW2Nob3Nlbl0uY29sb3JIZXhcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy5icmVlZENvb2xkb3duID0gdGhpcy5icmVlZE1heENvb2xkb3duO1xuICAgIHRoaXMuY3Jvc3NlcysrO1xuICAgIHRoaXMuc2NvcmUgKz0gMzA7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnYnJlZWQnLCAwLjUpO1xuICAgIHRoaXMudW5sb2NrTWlsZXN0b25lKCdmaXJzdF9jcm9zcycpO1xuICAgIHRoaXMudXBkYXRlQWxsTW90aENvbnRyYXN0cygpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrTXV0YW50KG1vcnBoOiBNb3JwaFR5cGUpOiBib29sZWFuIHtcbiAgICBjb25zdCBpbmZvID0gTU9SUEhTW21vcnBoXTtcbiAgICBpZiAoIWluZm8uaXNNdXRhbnQgfHwgdGhpcy51bmxvY2tlZE11dGFudHMuaGFzKG1vcnBoKSkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnJlc2VhcmNoUG9pbnRzIDwgaW5mby51bmxvY2tDb3N0KSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLnJlc2VhcmNoUG9pbnRzIC09IGluZm8udW5sb2NrQ29zdDtcbiAgICB0aGlzLnVubG9ja2VkTXV0YW50cy5hZGQobW9ycGgpO1xuICAgIHRoaXMuc2NvcmUgKz0gODA7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnY2hpbWUnLCAwLjU1KTtcblxuICAgIC8vIEltbWVkaWF0ZWx5IHJlbGVhc2UgMiBtdXRhbnQgbW90aHMgaW50byB0aGUgY2Fub3B5XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLnNwYXduTW90aChtb3JwaCk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdOb3RpY2UobS5zcHJpdGUueCwgbS5zcHJpdGUueSAtIDIwLCBgJHtpbmZvLm5hbWV9IWAsIGluZm8uY29sb3JIZXgpO1xuICAgIH1cblxuICAgIHRoaXMuYWRkTG9nKFxuICAgICAgTWF0aC5mbG9vcih0aGlzLnllYXIpLFxuICAgICAgYE11dGF0aW9uIFVubG9ja2VkOiAke2luZm8ubmFtZX1gLFxuICAgICAgaW5mby50cmFpdFN1bW1hcnksXG4gICAgICAnbWlsZXN0b25lJ1xuICAgICk7XG4gICAgdGhpcy51bmxvY2tNaWxlc3RvbmUoJ211dGFudF91bmxvY2tlZCcpO1xuICAgIHRoaXMudXBkYXRlQWxsTW90aENvbnRyYXN0cygpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgc3BsaWNlTXV0YW50KG1vcnBoOiBNb3JwaFR5cGUpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWRNdXRhbnRzLmhhcyhtb3JwaCkgfHwgdGhpcy5yZXNlYXJjaFBvaW50cyA8IDE1KSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5yZXNlYXJjaFBvaW50cyAtPSAxNTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgaWYgKHRoaXMubW90aHMubGVuZ3RoIDwgNDQpIHtcbiAgICAgICAgY29uc3QgbSA9IHRoaXMuc3Bhd25Nb3RoKG1vcnBoKTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nTm90aWNlKG0uc3ByaXRlLngsIG0uc3ByaXRlLnkgLSAxOCwgYFNwbGljZWQhYCwgTU9SUEhTW21vcnBoXS5jb2xvckhleCk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2JyZWVkJywgMC40NSk7XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgdW5sb2NrTWlsZXN0b25lKGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZE1pbGVzdG9uZXMuaGFzKGlkKSkgcmV0dXJuO1xuICAgIGNvbnN0IGRlZiA9IE1JTEVTVE9ORVMuZmluZCgobSkgPT4gbS5pZCA9PT0gaWQpO1xuICAgIGlmICghZGVmKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tlZE1pbGVzdG9uZXMuYWRkKGlkKTtcbiAgICB0aGlzLnJlc2VhcmNoUG9pbnRzICs9IGRlZi5yZXdhcmRSZXNlYXJjaDtcbiAgICB0aGlzLnNjb3JlICs9IDEwMDtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdjaGltZScsIDAuNSk7XG4gICAgdGhpcy5hZGRMb2coXG4gICAgICBNYXRoLmZsb29yKHRoaXMueWVhciksXG4gICAgICBgTWlsZXN0b25lOiAke2RlZi50aXRsZX1gLFxuICAgICAgYCR7ZGVmLmRlc2NyaXB0aW9ufSAoKyR7ZGVmLnJld2FyZFJlc2VhcmNofSBSZXNlYXJjaClgLFxuICAgICAgJ21pbGVzdG9uZSdcbiAgICApO1xuICAgIHRoaXMuYnVzLmVtaXQoJ21pbGVzdG9uZScsIGlkKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkTG9nKFxuICAgIHllYXI6IG51bWJlcixcbiAgICB0aXRsZTogc3RyaW5nLFxuICAgIGRldGFpbDogc3RyaW5nLFxuICAgIGtpbmQ6IENsaW1hdGVMb2dFbnRyeVsna2luZCddXG4gICk6IHZvaWQge1xuICAgIHRoaXMubG9ncy51bnNoaWZ0KHsgeWVhciwgdGl0bGUsIGRldGFpbCwga2luZCB9KTtcbiAgICBpZiAodGhpcy5sb2dzLmxlbmd0aCA+IDQwKSB7XG4gICAgICB0aGlzLmxvZ3MucG9wKCk7XG4gICAgfVxuICAgIHRoaXMuYnVzLmVtaXQoJ3RvYXN0JywgeyB0aXRsZSwgZGV0YWlsLCBraW5kIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW1vdmVNb3RoQXQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG0gPSB0aGlzLm1vdGhzW2luZGV4XTtcbiAgICBpZiAoIW0pIHJldHVybjtcbiAgICBpZiAodGhpcy5kcmFnZ2VkTW90aCA9PT0gbSkge1xuICAgICAgdGhpcy5kcmFnZ2VkTW90aCA9IG51bGw7XG4gICAgfVxuICAgIG0uc3ByaXRlLmRlc3Ryb3koKTtcbiAgICBtLnNoYWRvdy5kZXN0cm95KCk7XG4gICAgdGhpcy5tb3Rocy5zcGxpY2UoaW5kZXgsIDEpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nTm90aWNlKHg6IG51bWJlciwgeTogbnVtYmVyLCBsYWJlbDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMTQxMTBlJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDM4KTtcbiAgICB0aGlzLm5vdGljZXMucHVzaCh7XG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHZ5OiAtMjYsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMS4zNSxcbiAgICAgIHRleHQsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByYXdEdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgLy8gR2VudGxlIGJhY2tncm91bmQgY2Fub3B5IGFuaW1hdGlvbiBldmVuIG9uIHRpdGxlIHNjcmVlblxuICAgIHRoaXMuc3VuRHJpZnQgKz0gcmF3RHQgKiAwLjM1O1xuICAgIHRoaXMucmVuZGVyQ2Fub3B5TGlnaHRpbmcoKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5hbmltYXRlTW90aEZsdXR0ZXIocmF3RHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3BlZWQgPT09IDApIHtcbiAgICAgIHRoaXMucmVuZGVySW5kaWNhdG9ycygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24ocmF3RHQgKiB0aGlzLnNwZWVkKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBEZXRlcm1pbmlzdGljIHNpbXVsYXRpb24gc3RlcCB1c2VkIGJvdGggYnkgcmVhbC10aW1lIHVwZGF0ZSgpIGFuZCB3aW5kb3cuZ2FtZS5zaW0oc2Vjb25kcykuXG4gICAqL1xuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oc2ltRHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHNpbUR0IDw9IDApIHJldHVybjtcblxuICAgIC8vIFN1Yi1zdGVwIGxhcmdlIHNpbSBqdW1wcyBzbyBiaXJkcywgcmVwcm9kdWN0aW9uLCBhbmQgZXJhIGV2ZW50cyBzdGF5IGFjY3VyYXRlXG4gICAgY29uc3QgbWF4U3RlcCA9IDAuMjU7XG4gICAgbGV0IHJlbWFpbmluZyA9IHNpbUR0O1xuICAgIHdoaWxlIChyZW1haW5pbmcgPiAwKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKG1heFN0ZXAsIHJlbWFpbmluZyk7XG4gICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgICB0aGlzLnN0ZXBDb3JlKGR0KTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSBicmVhaztcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckluZGljYXRvcnMoKTtcbiAgICB0aGlzLnJlbmRlcldlYXRoZXIoc2ltRHQpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBDb3JlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyAxLiBBZHZhbmNlIFllYXIgJiBFcmFcbiAgICB0aGlzLnllYXJGcmFjICs9IGR0IC8gU0VDT05EU19QRVJfWUVBUjtcbiAgICBjb25zdCBwcmV2SW50WWVhciA9IE1hdGguZmxvb3IodGhpcy55ZWFyKTtcbiAgICB0aGlzLnllYXIgPSBTVEFSVF9ZRUFSICsgdGhpcy55ZWFyRnJhYztcbiAgICBjb25zdCBjdXJySW50WWVhciA9IE1hdGguZmxvb3IodGhpcy55ZWFyKTtcblxuICAgIGlmIChjdXJySW50WWVhciA+IHByZXZJbnRZZWFyKSB7XG4gICAgICAvLyBQYXNzaXZlIHJlc2VhcmNoICYgc3Vydml2YWwgc2NvcmUgZWFjaCB5ZWFyXG4gICAgICB0aGlzLnNjb3JlICs9IE1hdGgubWF4KDUsIE1hdGgucm91bmQodGhpcy5tb3Rocy5sZW5ndGggKiAwLjgpKTtcbiAgICAgIHRoaXMucmVzZWFyY2hQb2ludHMgKz0gMztcbiAgICAgIHRoaXMucmVjb3JkSGlzdG9yeVBvaW50KCk7XG4gICAgICB0aGlzLmNoZWNrRXJhQW5kRG9taW5vRXZlbnRzKGN1cnJJbnRZZWFyKTtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGhseSBzaGlmdCBzb290IGxldmVsIHRvd2FyZCBoaXN0b3JpY2FsIHRhcmdldFxuICAgIGNvbnN0IHRhcmdldFNvb3QgPSBnZXRUYXJnZXRTb290Rm9yWWVhcih0aGlzLnllYXIpO1xuICAgIHRoaXMuc29vdExldmVsID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuc29vdExldmVsLCB0YXJnZXRTb290LCBNYXRoLm1pbigxLCBkdCAqIDAuNjUpKTtcblxuICAgIGNvbnN0IGVmZlNvb3QgPSB0aGlzLmdldEVmZmVjdGl2ZVNvb3QoKTtcbiAgICB0aGlzLmJhcmtTb290LnNldEFscGhhKFBoYXNlci5NYXRoLkNsYW1wKGVmZlNvb3QsIDAsIDEpKTtcblxuICAgIC8vIFVwZGF0ZSBtaWNyby1oYWJpdGF0IHBhdGNoIHZpc2liaWxpdHkgJiBzY2FsZVxuICAgIGNvbnN0IGFjaWRBY3RpdmUgPSB0aGlzLmFjdGl2ZURpc3J1cHRpb24/LnR5cGUgPT09ICdhY2lkX3JhaW4nO1xuICAgIGNvbnN0IGZlcm5BY3RpdmUgPSB0aGlzLmRvbWlub2VzQWN0aXZlLmhhcygnZmVybnMnKTtcbiAgICBjb25zdCBsaWNoZW5Cb29zdCA9IHRoaXMuZG9taW5vZXNBY3RpdmUuaGFzKCdsaWNoZW5fcmVzdXJnZW5jZScpID8gMC4xOCA6IDA7XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXRjaGVzKSB7XG4gICAgICBpZiAocC5raW5kID09PSAnbGljaGVuJykge1xuICAgICAgICBsZXQgdGFyZ2V0ID0gUGhhc2VyLk1hdGguQ2xhbXAoMS4wNSAtIHRoaXMuc29vdExldmVsICogMS4xMiArIGxpY2hlbkJvb3N0LCAwLjA4LCAwLjk2KTtcbiAgICAgICAgaWYgKGFjaWRBY3RpdmUpIHRhcmdldCAqPSAwLjQyO1xuICAgICAgICBwLmFjdGl2ZVN0cmVuZ3RoID0gUGhhc2VyLk1hdGguTGluZWFyKHAuYWN0aXZlU3RyZW5ndGgsIHRhcmdldCwgTWF0aC5taW4oMSwgZHQgKiAxLjIpKTtcbiAgICAgICAgcC5zcHJpdGUuc2V0QWxwaGEocC5hY3RpdmVTdHJlbmd0aCk7XG4gICAgICB9IGVsc2UgaWYgKHAua2luZCA9PT0gJ3Nvb3QnKSB7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuc29vdExldmVsICogMS4wNSwgMC4xMiwgMC45NSk7XG4gICAgICAgIHAuYWN0aXZlU3RyZW5ndGggPSBQaGFzZXIuTWF0aC5MaW5lYXIocC5hY3RpdmVTdHJlbmd0aCwgdGFyZ2V0LCBNYXRoLm1pbigxLCBkdCAqIDEuMikpO1xuICAgICAgICBwLnNwcml0ZS5zZXRBbHBoYShwLmFjdGl2ZVN0cmVuZ3RoICogMC44OCk7XG4gICAgICB9IGVsc2UgaWYgKHAua2luZCA9PT0gJ2Zlcm4nKSB7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IGZlcm5BY3RpdmUgPyBQaGFzZXIuTWF0aC5DbGFtcCgwLjg1IC0gdGhpcy5zb290TGV2ZWwgKiAwLjM1LCAwLjMyLCAwLjkyKSA6IDA7XG4gICAgICAgIHAuYWN0aXZlU3RyZW5ndGggPSBQaGFzZXIuTWF0aC5MaW5lYXIocC5hY3RpdmVTdHJlbmd0aCwgdGFyZ2V0LCBNYXRoLm1pbigxLCBkdCAqIDAuOSkpO1xuICAgICAgICBwLnNwcml0ZS5zZXRBbHBoYShwLmFjdGl2ZVN0cmVuZ3RoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zeW5jUGF0Y2hQb3NpdGlvbnMoKTtcblxuICAgIC8vIDIuIENvb2xkb3ducyAmIERpc3J1cHRpb25zXG4gICAgaWYgKHRoaXMuYnJlZWRDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuYnJlZWRDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuYnJlZWRDb29sZG93biAtIGR0KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVEaXNydXB0aW9uKSB7XG4gICAgICB0aGlzLmFjdGl2ZURpc3J1cHRpb24ucmVtYWluaW5nU2VjIC09IGR0O1xuICAgICAgaWYgKHRoaXMuYWN0aXZlRGlzcnVwdGlvbi5yZW1haW5pbmdTZWMgPD0gMCkge1xuICAgICAgICBjb25zdCBlbmRlZCA9IHRoaXMuYWN0aXZlRGlzcnVwdGlvbi5uYW1lO1xuICAgICAgICB0aGlzLmFjdGl2ZURpc3J1cHRpb24gPSBudWxsO1xuICAgICAgICB0aGlzLmFkZExvZyhcbiAgICAgICAgICBNYXRoLmZsb29yKHRoaXMueWVhciksXG4gICAgICAgICAgYCR7ZW5kZWR9IFN1YnNpZGVkYCxcbiAgICAgICAgICAnQ2Fub3B5IGNvbmRpdGlvbnMgc3RhYmlsaXplIGFmdGVyIHRoZSBkaXNydXB0aW9uLicsXG4gICAgICAgICAgJ2Rpc3J1cHRpb24nXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMudW5sb2NrTWlsZXN0b25lKCdzdXJ2aXZlX2Rpc3J1cHRpb24nKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kaXNydXB0aW9uVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5kaXNydXB0aW9uVGltZXIgPD0gMCAmJiB0aGlzLnllYXIgPj0gMTg2Mikge1xuICAgICAgICB0aGlzLnRyaWdnZXJSYW5kb21EaXNydXB0aW9uKCk7XG4gICAgICAgIHRoaXMuZGlzcnVwdGlvblRpbWVyID0gNDIgKyBNYXRoLnJhbmRvbSgpICogMTY7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gTW90aHMgZmx1dHRlciwgd2FuZGVyICYgdXBkYXRlIGNvbnRyYXN0XG4gICAgdGhpcy5hbmltYXRlTW90aEZsdXR0ZXIoZHQpO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGhzKSB7XG4gICAgICBtLmFnZSArPSBkdDtcbiAgICAgIGlmICghbS5pc0RyYWdnaW5nICYmIG0udGFyZ2V0ZWRCeUJpcmRJZCA9PT0gbnVsbCkge1xuICAgICAgICBtLndhbmRlclRpbWVyIC09IGR0O1xuICAgICAgICBpZiAobS53YW5kZXJUaW1lciA8PSAwKSB7XG4gICAgICAgICAgbS53YW5kZXJUaW1lciA9IDYgKyBNYXRoLnJhbmRvbSgpICogOTtcbiAgICAgICAgICBtLnJ4ID0gUGhhc2VyLk1hdGguQ2xhbXAobS5yeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMTQsIDAuMDUsIDAuOTUpO1xuICAgICAgICAgIG0ucnkgPSBQaGFzZXIuTWF0aC5DbGFtcChtLnJ5ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4xNCwgMC4wNSwgMC45NSk7XG4gICAgICAgICAgbS5yb3RhdGlvbiA9IC0wLjY1ICsgTWF0aC5yYW5kb20oKSAqIDEuMztcbiAgICAgICAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1Ub1dvcmxkKG0ucngsIG0ucnkpO1xuICAgICAgICAgIG0uc3ByaXRlLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSkuc2V0Um90YXRpb24obS5yb3RhdGlvbik7XG4gICAgICAgICAgbS5zaGFkb3cuc2V0UG9zaXRpb24ocG9zLnggKyAzLCBwb3MueSArIDUpLnNldFJvdGF0aW9uKG0ucm90YXRpb24pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBtLmNvbnRyYXN0ID0gdGhpcy5jb21wdXRlTW90aENvbnRyYXN0KG0pO1xuICAgIH1cblxuICAgIC8vIDQuIFByZWRhdG9yeSBCaXJkc1xuICAgIHRoaXMuYmlyZFRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLmJpcmRUaW1lciA8PSAwICYmIHRoaXMubW90aHMubGVuZ3RoID4gMCAmJiB0aGlzLmJpcmRzLmxlbmd0aCA8IDIpIHtcbiAgICAgIHRoaXMuc3Bhd25QcmVkYXRvckJpcmQoKTtcbiAgICAgIGNvbnN0IG93bEJvbnVzID0gdGhpcy5kb21pbm9lc0FjdGl2ZS5oYXMoJ293bCcpID8gMC43MiA6IDEuMDtcbiAgICAgIHRoaXMuYmlyZFRpbWVyID0gKDIuNiArIE1hdGgucmFuZG9tKCkgKiAxLjYpICogb3dsQm9udXM7XG4gICAgfVxuICAgIHRoaXMudXBkYXRlQmlyZHMoZHQpO1xuXG4gICAgLy8gNS4gTmF0dXJhbCBSZXByb2R1Y3Rpb24gKE1lbmRlbGlhbiBkaXJlY3Rpb25hbCBpbmhlcml0YW5jZSlcbiAgICB0aGlzLnJlcHJvZHVjZVRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLnJlcHJvZHVjZVRpbWVyIDw9IDAgJiYgdGhpcy5tb3Rocy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBmcm9zdFNsb3cgPSB0aGlzLmFjdGl2ZURpc3J1cHRpb24/LnR5cGUgPT09ICdmcm9zdCcgPyAxLjU1IDogMS4wO1xuICAgICAgdGhpcy5yZXByb2R1Y2VUaW1lciA9ICgzLjEgKyBNYXRoLnJhbmRvbSgpICogMS40KSAqIGZyb3N0U2xvdztcbiAgICAgIHRoaXMucnVuTmF0dXJhbFJlcHJvZHVjdGlvbigpO1xuICAgIH1cblxuICAgIC8vIDYuIEZsb2F0aW5nIG5vdGljZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5ub3RpY2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBuID0gdGhpcy5ub3RpY2VzW2ldO1xuICAgICAgbi5saWZlICs9IGR0O1xuICAgICAgbi55ICs9IG4udnkgKiBkdDtcbiAgICAgIG4udGV4dC5zZXRQb3NpdGlvbihuLngsIG4ueSk7XG4gICAgICBuLnRleHQuc2V0QWxwaGEoTWF0aC5tYXgoMCwgMSAtIG4ubGlmZSAvIG4ubWF4TGlmZSkpO1xuICAgICAgaWYgKG4ubGlmZSA+PSBuLm1heExpZmUpIHtcbiAgICAgICAgbi50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5ub3RpY2VzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA3LiBNaWxlc3RvbmUgJiBXaW4vTG9zcyBDaGVja3NcbiAgICB0aGlzLmNoZWNrRHluYW1pY01pbGVzdG9uZXMoKTtcblxuICAgIGlmICh0aGlzLm1vdGhzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5zcGVlZCA9IDA7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdkaXNydXB0aW9uJywgMC42KTtcbiAgICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmNlbnR1cnlDb21wbGV0ZWQgJiYgdGhpcy55ZWFyID49IENFTlRVUllfRU5EX1lFQVIpIHtcbiAgICAgIHRoaXMuY2VudHVyeUNvbXBsZXRlZCA9IHRydWU7XG4gICAgICB0aGlzLnVubG9ja01pbGVzdG9uZSgnY2VudHVyeV9ndWFyZGlhbicpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLnNwZWVkID0gMDtcbiAgICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zbmFwc2hvdFRpbWVyICs9IGR0O1xuICAgIGlmICh0aGlzLnNuYXBzaG90VGltZXIgPj0gMC4yNSkge1xuICAgICAgdGhpcy5zbmFwc2hvdFRpbWVyID0gMDtcbiAgICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhbmltYXRlTW90aEZsdXR0ZXIoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJhc2VTY2FsZSA9IHRoaXMuZ2V0TW90aERpc3BsYXlTY2FsZSgpO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGhzKSB7XG4gICAgICBtLmZsdXR0ZXJQaGFzZSArPSBkdCAqIChtLmlzRHJhZ2dpbmcgPyAxOCA6IDIuNik7XG4gICAgICBpZiAoIW0uaXNEcmFnZ2luZykge1xuICAgICAgICBjb25zdCBicmVhdGggPSAxICsgTWF0aC5zaW4obS5mbHV0dGVyUGhhc2UpICogMC4wMzI7XG4gICAgICAgIG0uc3ByaXRlLnNldFNjYWxlKGJhc2VTY2FsZSAqIGJyZWF0aCwgYmFzZVNjYWxlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrRXJhQW5kRG9taW5vRXZlbnRzKGludFllYXI6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGVyYSA9IGdldEVyYUZvclllYXIoaW50WWVhcik7XG4gICAgaWYgKGVyYS5pZCAhPT0gdGhpcy5jdXJyZW50RXJhSWQpIHtcbiAgICAgIHRoaXMuY3VycmVudEVyYUlkID0gZXJhLmlkO1xuICAgICAgdGhpcy5hZGRMb2coaW50WWVhciwgYE5ldyBFcmE6ICR7ZXJhLm5hbWV9YCwgZXJhLnN1bW1hcnksICdlcmEnKTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2NoaW1lJywgMC40KTtcbiAgICB9XG5cbiAgICBpZiAoaW50WWVhciA+PSAxODY4ICYmICF0aGlzLmRvbWlub2VzQWN0aXZlLmhhcygnZmVybnMnKSkge1xuICAgICAgdGhpcy5kb21pbm9lc0FjdGl2ZS5hZGQoJ2Zlcm5zJyk7XG4gICAgICB0aGlzLmFkZExvZyhcbiAgICAgICAgaW50WWVhcixcbiAgICAgICAgJ0Vjb3N5c3RlbSBEb21pbm86IEVwaXBoeXRpYyBGZXJucycsXG4gICAgICAgICdXb29kbGFuZCBwb2x5cG9keSBmZXJucyBzcHJvdXQgYWxvbmcgYmlyY2ggdHJ1bmtzLCBjcmVhdGluZyBzaGVsdGVyZWQgY2Ftb3VmbGFnZSBwb2NrZXRzLicsXG4gICAgICAgICdkb21pbm8nXG4gICAgICApO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnY2hpbWUnLCAwLjQyKTtcbiAgICB9XG5cbiAgICBpZiAoaW50WWVhciA+PSAxOTA1ICYmICF0aGlzLmRvbWlub2VzQWN0aXZlLmhhcygnb3dsJykpIHtcbiAgICAgIHRoaXMuZG9taW5vZXNBY3RpdmUuYWRkKCdvd2wnKTtcbiAgICAgIHRoaXMuYWRkTG9nKFxuICAgICAgICBpbnRZZWFyLFxuICAgICAgICAnRWNvc3lzdGVtIERvbWlubzogVGF3bnkgT3dsJyxcbiAgICAgICAgJ0Egc2Vjb25kYXJ5IG5vY3R1cm5hbCBwcmVkYXRvciBnbGlkZXMgaW50byB0aGUgY2Fub3B5LCBpbnRlbnNpZnlpbmcgdmlzdWFsIHNlbGVjdGlvbi4nLFxuICAgICAgICAnZG9taW5vJ1xuICAgICAgKTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ3N3b29wJywgMC41NSk7XG4gICAgfVxuXG4gICAgaWYgKGludFllYXIgPj0gMTk2MiAmJiAhdGhpcy5kb21pbm9lc0FjdGl2ZS5oYXMoJ2xpY2hlbl9yZXN1cmdlbmNlJykpIHtcbiAgICAgIHRoaXMuZG9taW5vZXNBY3RpdmUuYWRkKCdsaWNoZW5fcmVzdXJnZW5jZScpO1xuICAgICAgdGhpcy5hZGRMb2coXG4gICAgICAgIGludFllYXIsXG4gICAgICAgICdFY29zeXN0ZW0gRG9taW5vOiBMaWNoZW4gUmVzdXJnZW5jZScsXG4gICAgICAgICdDbGVhbmVyIGFpciBzcGFya3MgcmFwaWQgcmVjb2xvbml6YXRpb24gb2YgcGFsZSBmb2xpb3NlIGxpY2hlbiBhY3Jvc3MgdGhlIHRydW5rcy4nLFxuICAgICAgICAnZG9taW5vJ1xuICAgICAgKTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2NoaW1lJywgMC40NSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyUmFuZG9tRGlzcnVwdGlvbigpOiB2b2lkIHtcbiAgICBjb25zdCB0eXBlczogRGlzcnVwdGlvblR5cGVbXSA9IFsnYWNpZF9yYWluJywgJ3dpbGRmaXJlX3Ntb2tlJywgJ2Zyb3N0J107XG4gICAgLy8gV2VpZ2h0IGJ5IGVyYSBzbyBhY2lkIHJhaW4vd2lsZGZpcmUgYXBwZWFyIGR1cmluZyBzbW9nLCBmcm9zdCBhbnl0aW1lXG4gICAgbGV0IGNob3NlbjogRGlzcnVwdGlvblR5cGU7XG4gICAgaWYgKHRoaXMuc29vdExldmVsID4gMC41NSkge1xuICAgICAgY2hvc2VuID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/ICdhY2lkX3JhaW4nIDogJ3dpbGRmaXJlX3Ntb2tlJztcbiAgICB9IGVsc2Uge1xuICAgICAgY2hvc2VuID0gdHlwZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogdHlwZXMubGVuZ3RoKV07XG4gICAgfVxuICAgIGNvbnN0IGluZm8gPSBESVNSVVBUSU9OX0lORk9bY2hvc2VuXTtcbiAgICB0aGlzLmFjdGl2ZURpc3J1cHRpb24gPSB7XG4gICAgICB0eXBlOiBjaG9zZW4sXG4gICAgICBuYW1lOiBpbmZvLm5hbWUsXG4gICAgICBkZXNjcmlwdGlvbjogaW5mby5kZXNjcmlwdGlvbixcbiAgICAgIHJlbWFpbmluZ1NlYzogaW5mby5kdXJhdGlvblNlYyxcbiAgICAgIGR1cmF0aW9uU2VjOiBpbmZvLmR1cmF0aW9uU2VjLFxuICAgIH07XG4gICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnZGlzcnVwdGlvbicsIDAuNTUpO1xuICAgIHRoaXMuYWRkTG9nKE1hdGguZmxvb3IodGhpcy55ZWFyKSwgYERpc3J1cHRpb246ICR7aW5mby5uYW1lfWAsIGluZm8uZGVzY3JpcHRpb24sICdkaXNydXB0aW9uJyk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUHJlZGF0b3JCaXJkKCk6IHZvaWQge1xuICAgIC8vIFBpY2sgdGFyZ2V0IG1vdGggd2VpZ2h0ZWQgc3Ryb25nbHkgYnkgY29udHJhc3ReMyAoZGlyZWN0aW9uYWwgc2VsZWN0aW9uISlcbiAgICBjb25zdCBjYW5kaWRhdGVzID0gdGhpcy5tb3Rocy5maWx0ZXIoKG0pID0+ICFtLmlzRHJhZ2dpbmcgJiYgbS50YXJnZXRlZEJ5QmlyZElkID09PSBudWxsKTtcbiAgICBpZiAoY2FuZGlkYXRlcy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIGxldCB0b3RhbFdlaWdodCA9IDA7XG4gICAgY29uc3Qgd2VpZ2h0cyA9IGNhbmRpZGF0ZXMubWFwKChtKSA9PiB7XG4gICAgICBjb25zdCB3ID0gTWF0aC5wb3cobS5jb250cmFzdCArIDAuMDYsIDMuMik7XG4gICAgICB0b3RhbFdlaWdodCArPSB3O1xuICAgICAgcmV0dXJuIHc7XG4gICAgfSk7XG5cbiAgICBsZXQgcm9sbCA9IE1hdGgucmFuZG9tKCkgKiB0b3RhbFdlaWdodDtcbiAgICBsZXQgdGFyZ2V0ID0gY2FuZGlkYXRlc1swXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNhbmRpZGF0ZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHJvbGwgLT0gd2VpZ2h0c1tpXTtcbiAgICAgIGlmIChyb2xsIDw9IDApIHtcbiAgICAgICAgdGFyZ2V0ID0gY2FuZGlkYXRlc1tpXTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgdXNlT3dsID0gdGhpcy5kb21pbm9lc0FjdGl2ZS5oYXMoJ293bCcpICYmIE1hdGgucmFuZG9tKCkgPCAwLjM4O1xuICAgIGNvbnN0IGtpbmQ6ICd0aHJ1c2gnIHwgJ293bCcgPSB1c2VPd2wgPyAnb3dsJyA6ICd0aHJ1c2gnO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGNvbnN0IGZyb21MZWZ0ID0gTWF0aC5yYW5kb20oKSA8IDAuNTtcbiAgICBjb25zdCBzdGFydFggPSBmcm9tTGVmdCA/IC0xMTAgOiB3ICsgMTEwO1xuICAgIGNvbnN0IHN0YXJ0WSA9IE1hdGgucmFuZG9tKCkgKiBoICogMC40NTtcbiAgICBjb25zdCBleGl0WCA9IGZyb21MZWZ0ID8gdyArIDE0MCA6IC0xNDA7XG4gICAgY29uc3QgZXhpdFkgPSAtMTIwO1xuXG4gICAgY29uc3QgaWQgPSB0aGlzLm5leHRFbnRpdHlJZCsrO1xuICAgIHRhcmdldC50YXJnZXRlZEJ5QmlyZElkID0gaWQ7XG5cbiAgICBjb25zdCBzaGFkb3cgPSB0aGlzLmFkZFxuICAgICAgLmVsbGlwc2Uoc3RhcnRYLCBzdGFydFksIGtpbmQgPT09ICdvd2wnID8gMTEwIDogNzYsIDQ2LCAweDA5MDgwNiwgMC4zMilcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHN0YXJ0WCwgc3RhcnRZLCBraW5kID09PSAnb3dsJyA/ICdvd2xfcHJlZGF0b3InIDogJ2JpcmRfcHJlZGF0b3InKVxuICAgICAgLnNldERlcHRoKDI1KVxuICAgICAgLnNldFNjYWxlKGtpbmQgPT09ICdvd2wnID8gMC41NiA6IDAuNDgpXG4gICAgICAuc2V0QWxwaGEoMCk7XG5cbiAgICBjb25zdCBhbmdsZSA9IFBoYXNlci5NYXRoLkFuZ2xlLkJldHdlZW4oc3RhcnRYLCBzdGFydFksIHRhcmdldC5zcHJpdGUueCwgdGFyZ2V0LnNwcml0ZS55KSArIE1hdGguUEkgLyAyO1xuICAgIHNwcml0ZS5zZXRSb3RhdGlvbihhbmdsZSk7XG5cbiAgICB0aGlzLmJpcmRzLnB1c2goe1xuICAgICAgaWQsXG4gICAgICBraW5kLFxuICAgICAgdGFyZ2V0TW90aElkOiB0YXJnZXQuaWQsXG4gICAgICBzdGFydFgsXG4gICAgICBzdGFydFksXG4gICAgICB0YXJnZXRYOiB0YXJnZXQuc3ByaXRlLngsXG4gICAgICB0YXJnZXRZOiB0YXJnZXQuc3ByaXRlLnksXG4gICAgICBleGl0WCxcbiAgICAgIGV4aXRZLFxuICAgICAgcGhhc2U6ICd0ZWxlZ3JhcGgnLFxuICAgICAgZWxhcHNlZDogMCxcbiAgICAgIHRlbGVncmFwaER1cjoga2luZCA9PT0gJ293bCcgPyAxLjE1IDogMS4wNSxcbiAgICAgIGRpdmVEdXI6IDAuNDgsXG4gICAgICBleGl0RHVyOiAwLjY1LFxuICAgICAgc3ByaXRlLFxuICAgICAgc2hhZG93LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVCaXJkcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYmlyZHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmJpcmRzW2ldO1xuICAgICAgYi5lbGFwc2VkICs9IGR0O1xuXG4gICAgICBjb25zdCB0YXJnZXRNb3RoID1cbiAgICAgICAgYi50YXJnZXRNb3RoSWQgIT09IG51bGxcbiAgICAgICAgICA/IHRoaXMubW90aHMuZmluZCgobSkgPT4gbS5pZCA9PT0gYi50YXJnZXRNb3RoSWQpID8/IG51bGxcbiAgICAgICAgICA6IG51bGw7XG5cbiAgICAgIGlmICh0YXJnZXRNb3RoICYmIGIucGhhc2UgPT09ICd0ZWxlZ3JhcGgnKSB7XG4gICAgICAgIGIudGFyZ2V0WCA9IHRhcmdldE1vdGguc3ByaXRlLng7XG4gICAgICAgIGIudGFyZ2V0WSA9IHRhcmdldE1vdGguc3ByaXRlLnk7XG4gICAgICB9XG5cbiAgICAgIGlmIChiLnBoYXNlID09PSAndGVsZWdyYXBoJykge1xuICAgICAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgYi5lbGFwc2VkIC8gYi50ZWxlZ3JhcGhEdXIpO1xuICAgICAgICAvLyBHbGlkZSBzaGFkb3cgcGFydHdheSBhY3Jvc3MgY2Fub3B5IGFzIGEgY2xlYXIgd2FybmluZ1xuICAgICAgICBjb25zdCBzeCA9IFBoYXNlci5NYXRoLkxpbmVhcihiLnN0YXJ0WCwgYi50YXJnZXRYLCB0ICogMC40NSk7XG4gICAgICAgIGNvbnN0IHN5ID0gUGhhc2VyLk1hdGguTGluZWFyKGIuc3RhcnRZLCBiLnRhcmdldFksIHQgKiAwLjQ1KTtcbiAgICAgICAgYi5zaGFkb3cuc2V0UG9zaXRpb24oc3gsIHN5KS5zZXRBbHBoYSgwLjE1ICsgdCAqIDAuMjUpO1xuXG4gICAgICAgIGlmIChiLmVsYXBzZWQgPj0gYi50ZWxlZ3JhcGhEdXIpIHtcbiAgICAgICAgICBiLnBoYXNlID0gJ2RpdmUnO1xuICAgICAgICAgIGIuZWxhcHNlZCA9IDA7XG4gICAgICAgICAgYi5zcHJpdGUuc2V0QWxwaGEoMSk7XG4gICAgICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnc3dvb3AnLCAwLjQyKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChiLnBoYXNlID09PSAnZGl2ZScpIHtcbiAgICAgICAgY29uc3QgdCA9IE1hdGgubWluKDEsIGIuZWxhcHNlZCAvIGIuZGl2ZUR1cik7XG4gICAgICAgIGNvbnN0IGVhc2UgPSB0ICogdCAqICgzIC0gMiAqIHQpO1xuICAgICAgICBjb25zdCBjeCA9IFBoYXNlci5NYXRoLkxpbmVhcihiLnN0YXJ0WCwgYi50YXJnZXRYLCBlYXNlKTtcbiAgICAgICAgY29uc3QgY3kgPSBQaGFzZXIuTWF0aC5MaW5lYXIoYi5zdGFydFksIGIudGFyZ2V0WSwgZWFzZSk7XG4gICAgICAgIGIuc3ByaXRlLnNldFBvc2l0aW9uKGN4LCBjeSk7XG4gICAgICAgIGIuc2hhZG93LnNldFBvc2l0aW9uKGN4ICsgMTYgKiAoMSAtIGVhc2UpLCBjeSArIDIwICogKDEgLSBlYXNlKSk7XG4gICAgICAgIGNvbnN0IGRpdmVTY2FsZSA9IChiLmtpbmQgPT09ICdvd2wnID8gMC41NiA6IDAuNDgpICogKDEuMjggLSAwLjM0ICogZWFzZSk7XG4gICAgICAgIGIuc3ByaXRlLnNldFNjYWxlKGRpdmVTY2FsZSk7XG5cbiAgICAgICAgaWYgKGIuZWxhcHNlZCA+PSBiLmRpdmVEdXIpIHtcbiAgICAgICAgICAvLyBTdHJpa2UhXG4gICAgICAgICAgaWYgKHRhcmdldE1vdGggJiYgIXRhcmdldE1vdGguaXNEcmFnZ2luZykge1xuICAgICAgICAgICAgY29uc3QgaWR4ID0gdGhpcy5tb3Rocy5pbmRleE9mKHRhcmdldE1vdGgpO1xuICAgICAgICAgICAgaWYgKGlkeCA+PSAwKSB7XG4gICAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ05vdGljZShcbiAgICAgICAgICAgICAgICB0YXJnZXRNb3RoLnNwcml0ZS54LFxuICAgICAgICAgICAgICAgIHRhcmdldE1vdGguc3ByaXRlLnkgLSAxMixcbiAgICAgICAgICAgICAgICAnU25hdGNoZWQnLFxuICAgICAgICAgICAgICAgICcjZjA4ZTdhJ1xuICAgICAgICAgICAgICApO1xuICAgICAgICAgICAgICB0aGlzLnJlbW92ZU1vdGhBdChpZHgpO1xuICAgICAgICAgICAgICB0aGlzLnByZWRhdGlvbnMrKztcbiAgICAgICAgICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnc25hdGNoJywgMC40NSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIGIucGhhc2UgPSAnZXhpdCc7XG4gICAgICAgICAgYi5lbGFwc2VkID0gMDtcbiAgICAgICAgICBjb25zdCBleGl0QW5nbGUgPVxuICAgICAgICAgICAgUGhhc2VyLk1hdGguQW5nbGUuQmV0d2VlbihiLnRhcmdldFgsIGIudGFyZ2V0WSwgYi5leGl0WCwgYi5leGl0WSkgKyBNYXRoLlBJIC8gMjtcbiAgICAgICAgICBiLnNwcml0ZS5zZXRSb3RhdGlvbihleGl0QW5nbGUpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGIucGhhc2UgPT09ICdleGl0Jykge1xuICAgICAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgYi5lbGFwc2VkIC8gYi5leGl0RHVyKTtcbiAgICAgICAgY29uc3QgY3ggPSBQaGFzZXIuTWF0aC5MaW5lYXIoYi50YXJnZXRYLCBiLmV4aXRYLCB0KTtcbiAgICAgICAgY29uc3QgY3kgPSBQaGFzZXIuTWF0aC5MaW5lYXIoYi50YXJnZXRZLCBiLmV4aXRZLCB0KTtcbiAgICAgICAgYi5zcHJpdGUuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRBbHBoYSgxIC0gdCAqIDAuNyk7XG4gICAgICAgIGIuc2hhZG93LnNldFBvc2l0aW9uKGN4ICsgMjIgKiB0LCBjeSArIDI2ICogdCkuc2V0QWxwaGEoMC4zMiAqICgxIC0gdCkpO1xuICAgICAgICBpZiAoYi5lbGFwc2VkID49IGIuZXhpdER1cikge1xuICAgICAgICAgIGIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgICBiLnNoYWRvdy5kZXN0cm95KCk7XG4gICAgICAgICAgdGhpcy5iaXJkcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJ1bk5hdHVyYWxSZXByb2R1Y3Rpb24oKTogdm9pZCB7XG4gICAgY29uc3QgY2FwID0gMzY7XG4gICAgaWYgKHRoaXMubW90aHMubGVuZ3RoID49IGNhcCkgcmV0dXJuO1xuXG4gICAgLy8gUGljayAyIHN1cnZpdmluZyBwYXJlbnRzIChmYXZvcmluZyB3ZWxsLWNhbW91ZmxhZ2VkIGFkdWx0cylcbiAgICBjb25zdCBwb29sID0gdGhpcy5tb3RocztcbiAgICBjb25zdCBwaWNrUGFyZW50ID0gKCk6IE1vdGhFbnRpdHkgPT4ge1xuICAgICAgY29uc3QgYSA9IHBvb2xbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcG9vbC5sZW5ndGgpXTtcbiAgICAgIGNvbnN0IGIgPSBwb29sW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHBvb2wubGVuZ3RoKV07XG4gICAgICByZXR1cm4gYS5jb250cmFzdCA8PSBiLmNvbnRyYXN0ID8gYSA6IGI7XG4gICAgfTtcblxuICAgIGNvbnN0IHAxID0gcGlja1BhcmVudCgpO1xuICAgIGNvbnN0IHAyID0gcGlja1BhcmVudCgpO1xuICAgIGNvbnN0IHByb2JzID0gZ2V0Q3Jvc3NQcm9iYWJpbGl0aWVzKHAxLm1vcnBoLCBwMi5tb3JwaCk7XG5cbiAgICBjb25zdCByb2xsID0gTWF0aC5yYW5kb20oKSAqIDEwMDtcbiAgICBsZXQgYWNjID0gMDtcbiAgICBsZXQgY2hpbGRNb3JwaDogTW9ycGhUeXBlID0gcHJvYnNbMF0ubW9ycGg7XG4gICAgZm9yIChjb25zdCBwIG9mIHByb2JzKSB7XG4gICAgICBhY2MgKz0gcC5wY3Q7XG4gICAgICBpZiAocm9sbCA8PSBhY2MpIHtcbiAgICAgICAgY2hpbGRNb3JwaCA9IHAubW9ycGg7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNtYWxsIHNwb250YW5lb3VzIG11dGF0aW9uL21pZ3JhdGlvbiBrZWVwcyBib3RoIGNsYXNzaWMgYWxsZWxlcyBhbGl2ZSBpbiB0aGUgZ2VuZSBwb29sXG4gICAgY29uc3QgdHlwaWNhQ291bnQgPSB0aGlzLm1vdGhzLmZpbHRlcigobSkgPT4gbS5tb3JwaCA9PT0gJ3R5cGljYScpLmxlbmd0aDtcbiAgICBjb25zdCBjYXJiQ291bnQgPSB0aGlzLm1vdGhzLmZpbHRlcigobSkgPT4gbS5tb3JwaCA9PT0gJ2NhcmJvbmFyaWEnKS5sZW5ndGg7XG4gICAgaWYgKHRoaXMueWVhciA+PSAxOTUyICYmIHRoaXMuc29vdExldmVsIDwgMC42OCAmJiB0eXBpY2FDb3VudCA8IDQgJiYgTWF0aC5yYW5kb20oKSA8IDAuMjIpIHtcbiAgICAgIGNoaWxkTW9ycGggPSAndHlwaWNhJztcbiAgICB9IGVsc2UgaWYgKHRoaXMueWVhciA+PSAxODc1ICYmIHRoaXMuc29vdExldmVsID4gMC4zNSAmJiBjYXJiQ291bnQgPCAzICYmIE1hdGgucmFuZG9tKCkgPCAwLjE2KSB7XG4gICAgICBjaGlsZE1vcnBoID0gJ2NhcmJvbmFyaWEnO1xuICAgIH0gZWxzZSBpZiAoTWF0aC5yYW5kb20oKSA8IDAuMDYpIHtcbiAgICAgIGNoaWxkTW9ycGggPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gJ3R5cGljYScgOiAnY2FyYm9uYXJpYSc7XG4gICAgfVxuXG4gICAgY29uc3Qgb2Zmc3ByaW5nID0gdGhpcy5tb3Rocy5sZW5ndGggPCAxMiA/IDIgOiAxO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgb2Zmc3ByaW5nICYmIHRoaXMubW90aHMubGVuZ3RoIDwgY2FwOyBpKyspIHtcbiAgICAgIHRoaXMuc3Bhd25Nb3RoKFxuICAgICAgICBjaGlsZE1vcnBoLFxuICAgICAgICBQaGFzZXIuTWF0aC5DbGFtcChwMS5yeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMTYsIDAuMDYsIDAuOTQpLFxuICAgICAgICBQaGFzZXIuTWF0aC5DbGFtcChwMS5yeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMTYsIDAuMDYsIDAuOTQpXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tEeW5hbWljTWlsZXN0b25lcygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGF0cyA9IHRoaXMuZ2V0Q291bnRzQW5kQWxsZWxlcygpO1xuICAgIGlmIChzdGF0cy5hbGxlbGVEYXJrUGN0ID49IDYwKSB7XG4gICAgICB0aGlzLnVubG9ja01pbGVzdG9uZSgnbWVsYW5pY19zaGlmdCcpO1xuICAgIH1cbiAgICBpZiAodGhpcy55ZWFyID49IDE5NTUgJiYgc3RhdHMuYWxsZWxlTGlnaHRQY3QgPj0gNTUpIHtcbiAgICAgIHRoaXMudW5sb2NrTWlsZXN0b25lKCdjbGVhbl9haXJfcmV2ZXJzYWwnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldENvdW50c0FuZEFsbGVsZXMoKToge1xuICAgIGNvdW50czogUmVjb3JkPE1vcnBoVHlwZSwgbnVtYmVyPjtcbiAgICBhbGxlbGVMaWdodFBjdDogbnVtYmVyO1xuICAgIGFsbGVsZURhcmtQY3Q6IG51bWJlcjtcbiAgICBhbGxlbGVNdXRhbnRQY3Q6IG51bWJlcjtcbiAgfSB7XG4gICAgY29uc3QgY291bnRzOiBSZWNvcmQ8TW9ycGhUeXBlLCBudW1iZXI+ID0ge1xuICAgICAgdHlwaWNhOiAwLFxuICAgICAgY2FyYm9uYXJpYTogMCxcbiAgICAgIG11dGFudF9saWNoZW46IDAsXG4gICAgICBtdXRhbnRfZW1iZXI6IDAsXG4gICAgICBtdXRhbnRfZnJvc3Q6IDAsXG4gICAgfTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rocykge1xuICAgICAgY291bnRzW20ubW9ycGhdKys7XG4gICAgfVxuICAgIGNvbnN0IHRvdGFsID0gTWF0aC5tYXgoMSwgdGhpcy5tb3Rocy5sZW5ndGgpO1xuICAgIGNvbnN0IGxpZ2h0ID0gTWF0aC5yb3VuZCgoY291bnRzLnR5cGljYSAvIHRvdGFsKSAqIDEwMCk7XG4gICAgY29uc3QgZGFyayA9IE1hdGgucm91bmQoKGNvdW50cy5jYXJib25hcmlhIC8gdG90YWwpICogMTAwKTtcbiAgICBjb25zdCBtdXQgPSBNYXRoLm1heCgwLCAxMDAgLSBsaWdodCAtIGRhcmspO1xuICAgIHJldHVybiB7XG4gICAgICBjb3VudHMsXG4gICAgICBhbGxlbGVMaWdodFBjdDogbGlnaHQsXG4gICAgICBhbGxlbGVEYXJrUGN0OiBkYXJrLFxuICAgICAgYWxsZWxlTXV0YW50UGN0OiBtdXQsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb3JkSGlzdG9yeVBvaW50KCk6IHZvaWQge1xuICAgIGNvbnN0IGludFllYXIgPSBNYXRoLmZsb29yKHRoaXMueWVhcik7XG4gICAgaWYgKGludFllYXIgPD0gdGhpcy5oaXN0b3J5TGFzdFllYXIpIHJldHVybjtcbiAgICB0aGlzLmhpc3RvcnlMYXN0WWVhciA9IGludFllYXI7XG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLmdldENvdW50c0FuZEFsbGVsZXMoKTtcbiAgICB0aGlzLmhpc3RvcnkucHVzaCh7XG4gICAgICB5ZWFyOiBpbnRZZWFyLFxuICAgICAgdHlwaWNhUGN0OiBzdGF0cy5hbGxlbGVMaWdodFBjdCxcbiAgICAgIGNhcmJvbmFyaWFQY3Q6IHN0YXRzLmFsbGVsZURhcmtQY3QsXG4gICAgICBtdXRhbnRQY3Q6IHN0YXRzLmFsbGVsZU11dGFudFBjdCxcbiAgICAgIHNvb3RMZXZlbDogTWF0aC5yb3VuZCh0aGlzLnNvb3RMZXZlbCAqIDEwMCksXG4gICAgICB0b3RhbDogdGhpcy5tb3Rocy5sZW5ndGgsXG4gICAgfSk7XG4gICAgaWYgKHRoaXMuaGlzdG9yeS5sZW5ndGggPiAxNjApIHtcbiAgICAgIHRoaXMuaGlzdG9yeS5zaGlmdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySW5kaWNhdG9ycygpOiB2b2lkIHtcbiAgICBjb25zdCBzaG93ID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rocykge1xuICAgICAgbS5yaW5nLnNldFBvc2l0aW9uKG0uc3ByaXRlLngsIG0uc3ByaXRlLnkpO1xuICAgICAgaWYgKCFzaG93KSB7XG4gICAgICAgIG0ucmluZy5zZXRBbHBoYSgwKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBpZiAobS5pc0RyYWdnaW5nKSB7XG4gICAgICAgIGNvbnN0IG1hdGNoQ29sb3IgPSBtLmNvbnRyYXN0IDwgMC4zID8gMHg4YmUyOGIgOiBtLmNvbnRyYXN0IDwgMC41NSA/IDB4ZjJkMTZiIDogMHhmMjc5NjE7XG4gICAgICAgIG0ucmluZy5zZXREZXB0aCgyNykuc2V0VGludChtYXRjaENvbG9yKS5zZXRTY2FsZSgwLjc0KS5zZXRBbHBoYSgwLjkyKTtcbiAgICAgIH0gZWxzZSBpZiAobS50YXJnZXRlZEJ5QmlyZElkICE9PSBudWxsKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC42MiArIE1hdGguc2luKHRoaXMuc3VuRHJpZnQgKiAyNCkgKiAwLjE7XG4gICAgICAgIG0ucmluZy5zZXREZXB0aCgxNCkuc2V0VGludCgweGZmNmI1Nykuc2V0U2NhbGUocHVsc2UpLnNldEFscGhhKDAuOTIpO1xuICAgICAgfSBlbHNlIGlmIChtLmNvbnRyYXN0ID4gMC41OCkge1xuICAgICAgICBjb25zdCBhbHBoYSA9IDAuMjggKyAobS5jb250cmFzdCAtIDAuNTgpICogMC42O1xuICAgICAgICBtLnJpbmcuc2V0RGVwdGgoOSkuc2V0VGludCgweGYyYzk2Yikuc2V0U2NhbGUoMC41Nikuc2V0QWxwaGEoYWxwaGEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbS5yaW5nLnNldEFscGhhKDApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ2Fub3B5TGlnaHRpbmcoKTogdm9pZCB7XG4gICAgdGhpcy5jYW5vcHlPdmVybGF5LmNsZWFyKCk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gRGFwcGxlZCBzb2Z0IGNhbm9weSBzaGFkb3cgJiB3YXJtIHN1bmxpZ2h0IHNoYWZ0c1xuICAgIGNvbnN0IHNvb3QgPSB0aGlzLmdldEVmZmVjdGl2ZVNvb3QoKTtcbiAgICBjb25zdCBzdW5BbHBoYSA9IFBoYXNlci5NYXRoLkNsYW1wKDAuMDkgLSBzb290ICogMC4wNiwgMC4wMiwgMC4wOSk7XG4gICAgY29uc3Qgc3dheVggPSBNYXRoLnNpbih0aGlzLnN1bkRyaWZ0KSAqIDMyO1xuICAgIGNvbnN0IHN3YXlZID0gTWF0aC5jb3ModGhpcy5zdW5EcmlmdCAqIDAuNykgKiAxODtcblxuICAgIHRoaXMuY2Fub3B5T3ZlcmxheS5maWxsU3R5bGUoMHhmZWY3ZGMsIHN1bkFscGhhKTtcbiAgICB0aGlzLmNhbm9weU92ZXJsYXkuZmlsbEVsbGlwc2UodyAqIDAuMjggKyBzd2F5WCwgaCAqIDAuMzIgKyBzd2F5WSwgdyAqIDAuMzQsIGggKiAwLjM2KTtcbiAgICB0aGlzLmNhbm9weU92ZXJsYXkuZmlsbEVsbGlwc2UodyAqIDAuNzQgLSBzd2F5WCAqIDAuOCwgaCAqIDAuNjIgLSBzd2F5WSwgdyAqIDAuMzAsIGggKiAwLjM0KTtcblxuICAgIC8vIFN1YnRsZSBlZGdlIHZpZ25ldHRlIHNvIHRoZSB0cnVuayBmZWVscyByb3VuZGVkIGFuZCBhdG1vc3BoZXJpY1xuICAgIHRoaXMuY2Fub3B5T3ZlcmxheS5maWxsU3R5bGUoMHgwYjBhMDgsIDAuMTYgKyBzb290ICogMC4xMik7XG4gICAgdGhpcy5jYW5vcHlPdmVybGF5LmZpbGxSZWN0KDAsIDAsIE1hdGgubWF4KDE4LCB3ICogMC4wMyksIGgpO1xuICAgIHRoaXMuY2Fub3B5T3ZlcmxheS5maWxsUmVjdCh3IC0gTWF0aC5tYXgoMTgsIHcgKiAwLjAzKSwgMCwgTWF0aC5tYXgoMTgsIHcgKiAwLjAzKSwgaCk7XG4gIH1cblxuICBwcml2YXRlIGluaXRXZWF0aGVyUGFydGljbGVzKCk6IHZvaWQge1xuICAgIHRoaXMud2VhdGhlclBhcnRpY2xlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDI7IGkrKykge1xuICAgICAgdGhpcy53ZWF0aGVyUGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB2eDogLTAuMDYgLSBNYXRoLnJhbmRvbSgpICogMC4wOCxcbiAgICAgICAgdnk6IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgc2l6ZTogMS41ICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgICAgYWxwaGE6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyV2VhdGhlcihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy53ZWF0aGVyR2Z4LmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZURpc3J1cHRpb24pIHJldHVybjtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCB0eXBlID0gdGhpcy5hY3RpdmVEaXNydXB0aW9uLnR5cGU7XG5cbiAgICBpZiAodHlwZSA9PT0gJ2FjaWRfcmFpbicpIHtcbiAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsU3R5bGUoMHgzYTUyNTgsIDAuMTQpO1xuICAgICAgdGhpcy53ZWF0aGVyR2Z4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgICAgdGhpcy53ZWF0aGVyR2Z4LmxpbmVTdHlsZSgxLjUsIDB4YThkOGQwLCAwLjQ1KTtcbiAgICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLndlYXRoZXJQYXJ0aWNsZXMpIHtcbiAgICAgICAgcC54ID0gKHAueCArIHAudnggKiBkdCArIDEpICUgMTtcbiAgICAgICAgcC55ID0gKHAueSArIHAudnkgKiBkdCAqIDIuMikgJSAxO1xuICAgICAgICBjb25zdCBweCA9IHAueCAqIHc7XG4gICAgICAgIGNvbnN0IHB5ID0gcC55ICogaDtcbiAgICAgICAgdGhpcy53ZWF0aGVyR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLndlYXRoZXJHZngubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5saW5lVG8ocHggLSA4LCBweSArIDIyKTtcbiAgICAgICAgdGhpcy53ZWF0aGVyR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICd3aWxkZmlyZV9zbW9rZScpIHtcbiAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsU3R5bGUoMHg0YTI5MTQsIDAuMik7XG4gICAgICB0aGlzLndlYXRoZXJHZnguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy53ZWF0aGVyUGFydGljbGVzKSB7XG4gICAgICAgIHAueCA9IChwLnggKyBwLnZ4ICogZHQgKiAxLjQgKyAxKSAlIDE7XG4gICAgICAgIHAueSA9IChwLnkgLSBwLnZ5ICogZHQgKiAwLjYgKyAxKSAlIDE7XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsU3R5bGUoMHhmMjlmNGIsIHAuYWxwaGEgKiAwLjc1KTtcbiAgICAgICAgdGhpcy53ZWF0aGVyR2Z4LmZpbGxDaXJjbGUocC54ICogdywgcC55ICogaCwgcC5zaXplKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdmcm9zdCcpIHtcbiAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsU3R5bGUoMHhjOGU0ZjUsIDAuMTYpO1xuICAgICAgdGhpcy53ZWF0aGVyR2Z4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMud2VhdGhlclBhcnRpY2xlcykge1xuICAgICAgICBwLnggPSAocC54ICsgTWF0aC5zaW4odGhpcy5zdW5EcmlmdCArIHAueSAqIDEwKSAqIDAuMDIgKiBkdCArIDEpICUgMTtcbiAgICAgICAgcC55ID0gKHAueSArIHAudnkgKiBkdCAqIDAuNDUpICUgMTtcbiAgICAgICAgdGhpcy53ZWF0aGVyR2Z4LmZpbGxTdHlsZSgweGU4ZjZmZiwgcC5hbHBoYSAqIDAuOCk7XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsQ2lyY2xlKHAueCAqIHcsIHAueSAqIGgsIHAuc2l6ZSArIDAuNSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IFNpbVNuYXBzaG90IHtcbiAgICBjb25zdCBzdGF0cyA9IHRoaXMuZ2V0Q291bnRzQW5kQWxsZWxlcygpO1xuICAgIGNvbnN0IGxpY2hlbkF2ZyA9XG4gICAgICB0aGlzLnBhdGNoZXNcbiAgICAgICAgLmZpbHRlcigocCkgPT4gcC5raW5kID09PSAnbGljaGVuJylcbiAgICAgICAgLnJlZHVjZSgoYWNjLCBwKSA9PiBhY2MgKyBwLmFjdGl2ZVN0cmVuZ3RoLCAwKSAvIDY7XG5cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHllYXI6IE1hdGguZmxvb3IodGhpcy55ZWFyKSxcbiAgICAgIGVyYU5hbWU6IGdldEVyYUZvclllYXIodGhpcy55ZWFyKS5uYW1lLFxuICAgICAgc29vdExldmVsOiBNYXRoLnJvdW5kKHRoaXMuc29vdExldmVsICogMTAwKSxcbiAgICAgIGxpY2hlbkNvdmVyYWdlOiBNYXRoLnJvdW5kKGxpY2hlbkF2ZyAqIDEwMCksXG4gICAgICBzcGVlZDogdGhpcy5zcGVlZCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgcmVzZWFyY2hQb2ludHM6IHRoaXMucmVzZWFyY2hQb2ludHMsXG4gICAgICBsaXZlczogdGhpcy5tb3Rocy5sZW5ndGgsXG4gICAgICB0b3RhbE1vdGhzOiB0aGlzLm1vdGhzLmxlbmd0aCxcbiAgICAgIGNvdW50czogc3RhdHMuY291bnRzLFxuICAgICAgYWxsZWxlTGlnaHRQY3Q6IHN0YXRzLmFsbGVsZUxpZ2h0UGN0LFxuICAgICAgYWxsZWxlRGFya1BjdDogc3RhdHMuYWxsZWxlRGFya1BjdCxcbiAgICAgIGFsbGVsZU11dGFudFBjdDogc3RhdHMuYWxsZWxlTXV0YW50UGN0LFxuICAgICAgYnJlZWRDb29sZG93bjogdGhpcy5icmVlZENvb2xkb3duLFxuICAgICAgYnJlZWRNYXhDb29sZG93bjogdGhpcy5icmVlZE1heENvb2xkb3duLFxuICAgICAgdW5sb2NrZWRNdXRhbnRzOiBBcnJheS5mcm9tKHRoaXMudW5sb2NrZWRNdXRhbnRzKSxcbiAgICAgIHVubG9ja2VkTWlsZXN0b25lczogQXJyYXkuZnJvbSh0aGlzLnVubG9ja2VkTWlsZXN0b25lcyksXG4gICAgICBhY3RpdmVEaXNydXB0aW9uOiB0aGlzLmFjdGl2ZURpc3J1cHRpb24gPyB7IC4uLnRoaXMuYWN0aXZlRGlzcnVwdGlvbiB9IDogbnVsbCxcbiAgICAgIGRvbWlub2VzQWN0aXZlOiBBcnJheS5mcm9tKHRoaXMuZG9taW5vZXNBY3RpdmUpLFxuICAgICAgaGlzdG9yeTogdGhpcy5oaXN0b3J5LFxuICAgICAgbG9nczogdGhpcy5sb2dzLFxuICAgICAgcmVzY3VlczogdGhpcy5yZXNjdWVzLFxuICAgICAgcHJlZGF0aW9uczogdGhpcy5wcmVkYXRpb25zLFxuICAgICAgY3Jvc3NlczogdGhpcy5jcm9zc2VzLFxuICAgICAgY2VudHVyeUNvbXBsZXRlZDogdGhpcy5jZW50dXJ5Q29tcGxldGVkLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRTbmFwc2hvdCgpOiB2b2lkIHtcbiAgICB0aGlzLmJ1cy5lbWl0KCdzbmFwc2hvdCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgdHlwZSB7XG4gIERpc3J1cHRpb25UeXBlLFxuICBFbmN5Y2xvcGVkaWFFbnRyeSxcbiAgRXJhQ29uZmlnLFxuICBNaWxlc3RvbmVEZWYsXG4gIE1vcnBoSW5mbyxcbiAgTW9ycGhUeXBlLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNUQVJUX1lFQVIgPSAxODUwO1xuZXhwb3J0IGNvbnN0IENFTlRVUllfRU5EX1lFQVIgPSAyMDAwO1xuZXhwb3J0IGNvbnN0IFNFQ09ORFNfUEVSX1lFQVIgPSAyLjA7IC8vIEF0IDF4IHNwZWVkOiAxNTAgeWVhcnMgPSA1IG1pbnV0ZXM7IGF0IDR4ID0gNzUgc2Vjb25kc1xuXG5leHBvcnQgY29uc3QgRVJBUzogRXJhQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ3ByZV9pbmR1c3RyaWFsJyxcbiAgICBuYW1lOiAnUHJlLUluZHVzdHJpYWwgQmlyY2gnLFxuICAgIHN0YXJ0WWVhcjogMTg1MCxcbiAgICBlbmRZZWFyOiAxODc0LFxuICAgIHN0YXJ0U29vdDogMC4wNixcbiAgICBlbmRTb290OiAwLjE2LFxuICAgIHN1bW1hcnk6ICdQYWxlIHNpbHZlciBiaXJjaCB0cnVua3MgY2xvYWtlZCBpbiBmb2xpb3NlIGxpY2hlbiBmYXZvciBsaWdodC1zcGVja2xlZCB0eXBpY2EgbW90aHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29hbF9leHBhbnNpb24nLFxuICAgIG5hbWU6ICdDb2FsICYgU3RlYW0gRXhwYW5zaW9uJyxcbiAgICBzdGFydFllYXI6IDE4NzUsXG4gICAgZW5kWWVhcjogMTkwOSxcbiAgICBzdGFydFNvb3Q6IDAuMTYsXG4gICAgZW5kU29vdDogMC42OCxcbiAgICBzdW1tYXJ5OiAnRmFjdG9yeSBjaGltbmV5cyBjb2F0IHdvb2RsYW5kIHRydW5rcyB3aXRoIGNvYWwgYXNoLCBraWxsaW5nIHNlbnNpdGl2ZSBsaWNoZW5zLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BlYWtfc21vZycsXG4gICAgbmFtZTogJ1BlYWsgSW5kdXN0cmlhbCBTbW9nJyxcbiAgICBzdGFydFllYXI6IDE5MTAsXG4gICAgZW5kWWVhcjogMTk0OSxcbiAgICBzdGFydFNvb3Q6IDAuNjgsXG4gICAgZW5kU29vdDogMC45NCxcbiAgICBzdW1tYXJ5OiAnQ2hhcmNvYWwtYmxhY2tlbmVkIGJhcmsgY29uY2VhbHMgbWVsYW5pYyBjYXJib25hcmlhIG1vdGhzIHdoaWxlIGV4cG9zaW5nIHBhbGUgd2luZ3MuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2xlYW5fYWlyX2FjdCcsXG4gICAgbmFtZTogJ0NsZWFuIEFpciBUcmFuc2l0aW9uJyxcbiAgICBzdGFydFllYXI6IDE5NTAsXG4gICAgZW5kWWVhcjogMTk3NCxcbiAgICBzdGFydFNvb3Q6IDAuOTQsXG4gICAgZW5kU29vdDogMC40MixcbiAgICBzdW1tYXJ5OiAnU21va2UtY29udHJvbCBsYXdzIGNsZWFyIHRoZSBza2llczsgcmFpbiB3YXNoZXMgc29vdCBmcm9tIGJhcmsgYW5kIHBhbGUgbGljaGVucyByZXR1cm4uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2Fub3B5X3JlY292ZXJ5JyxcbiAgICBuYW1lOiAnQ2Fub3B5IFJlY292ZXJ5JyxcbiAgICBzdGFydFllYXI6IDE5NzUsXG4gICAgZW5kWWVhcjogMjEwMCxcbiAgICBzdGFydFNvb3Q6IDAuNDIsXG4gICAgZW5kU29vdDogMC4xMCxcbiAgICBzdW1tYXJ5OiAnU2lsdmVyIGJpcmNoIHRydW5rcyBhbmQgbHVzaCBsaWNoZW5zIHJlYm91bmQsIHJldmVyc2luZyBkaXJlY3Rpb25hbCBzZWxlY3Rpb24gYmFjayB0byB0eXBpY2EuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBNT1JQSFM6IFJlY29yZDxNb3JwaFR5cGUsIE1vcnBoSW5mbz4gPSB7XG4gIHR5cGljYToge1xuICAgIGlkOiAndHlwaWNhJyxcbiAgICBuYW1lOiAnVHlwaWNhIChMaWdodCknLFxuICAgIHNjaWVudGlmaWNOYW1lOiAnQi4gYmV0dWxhcmlhIGYuIHR5cGljYScsXG4gICAgdGV4dHVyZUtleTogJ21vdGhfdHlwaWNhJyxcbiAgICBiYXNlVG9uZTogMC4xMCxcbiAgICBjb2xvckhleDogJyNlOGUyZDAnLFxuICAgIGlzTXV0YW50OiBmYWxzZSxcbiAgICB1bmxvY2tDb3N0OiAwLFxuICAgIHRyYWl0U3VtbWFyeTogJ1JlY2Vzc2l2ZSBwYWxlLXNwZWNrbGVkIG1vcnBoIChjYykuIE1hc3RlcnMgY2Ftb3VmbGFnZSBvbiBsaWNoZW4tc2lsdmVyIGJpcmNoIGJhcmsuJyxcbiAgfSxcbiAgY2FyYm9uYXJpYToge1xuICAgIGlkOiAnY2FyYm9uYXJpYScsXG4gICAgbmFtZTogJ0NhcmJvbmFyaWEgKERhcmspJyxcbiAgICBzY2llbnRpZmljTmFtZTogJ0IuIGJldHVsYXJpYSBmLiBjYXJib25hcmlhJyxcbiAgICB0ZXh0dXJlS2V5OiAnbW90aF9jYXJib25hcmlhJyxcbiAgICBiYXNlVG9uZTogMC45MixcbiAgICBjb2xvckhleDogJyM0ZjU2NjAnLFxuICAgIGlzTXV0YW50OiBmYWxzZSxcbiAgICB1bmxvY2tDb3N0OiAwLFxuICAgIHRyYWl0U3VtbWFyeTogJ0RvbWluYW50IG1lbGFuaWMgbW9ycGggKENDIC8gQ2MpLiBCbGVuZHMgaW52aXNpYmx5IGludG8gY2hhcmNvYWwtc29vdCB0cnVua3MuJyxcbiAgfSxcbiAgbXV0YW50X2xpY2hlbjoge1xuICAgIGlkOiAnbXV0YW50X2xpY2hlbicsXG4gICAgbmFtZTogJ0xpY2hlbiBXZWF2ZXInLFxuICAgIHNjaWVudGlmaWNOYW1lOiAnQi4gYmV0dWxhcmlhIHZhci4gdmlyaWRpcycsXG4gICAgdGV4dHVyZUtleTogJ21vdGhfbXV0YW50X2xpY2hlbicsXG4gICAgYmFzZVRvbmU6IDAuMjQsXG4gICAgY29sb3JIZXg6ICcjN2NiNTg0JyxcbiAgICBpc011dGFudDogdHJ1ZSxcbiAgICB1bmxvY2tDb3N0OiAzNSxcbiAgICB0cmFpdFN1bW1hcnk6ICdFeG90aWMgbW9zcy12ZWluIG11dGFudC4gR2FpbnMgNzUlIHN0ZWFsdGggYm9udXMgb24gbGljaGVuIHBhdGNoZXMgYW5kIGVwaXBoeXRpYyBmZXJucy4nLFxuICB9LFxuICBtdXRhbnRfZW1iZXI6IHtcbiAgICBpZDogJ211dGFudF9lbWJlcicsXG4gICAgbmFtZTogJ0VtYmVyIFZlaW4nLFxuICAgIHNjaWVudGlmaWNOYW1lOiAnQi4gYmV0dWxhcmlhIHZhci4gaWduaXMnLFxuICAgIHRleHR1cmVLZXk6ICdtb3RoX211dGFudF9lbWJlcicsXG4gICAgYmFzZVRvbmU6IDAuNzgsXG4gICAgY29sb3JIZXg6ICcjZDQ4NzQyJyxcbiAgICBpc011dGFudDogdHJ1ZSxcbiAgICB1bmxvY2tDb3N0OiA1NSxcbiAgICB0cmFpdFN1bW1hcnk6ICdFeG90aWMgY29wcGVyLWNoYXJjb2FsIG11dGFudC4gVGhyaXZlcyBvbiBkYXJrIHNvb3QgYW5kIHJlc2lzdHMgV2lsZGZpcmUgU21va2Ugc3RyZXNzLicsXG4gIH0sXG4gIG11dGFudF9mcm9zdDoge1xuICAgIGlkOiAnbXV0YW50X2Zyb3N0JyxcbiAgICBuYW1lOiAnR2xhY2lhbCBGcm9zdCcsXG4gICAgc2NpZW50aWZpY05hbWU6ICdCLiBiZXR1bGFyaWEgdmFyLiBuaXZpcycsXG4gICAgdGV4dHVyZUtleTogJ21vdGhfbXV0YW50X2Zyb3N0JyxcbiAgICBiYXNlVG9uZTogMC4xNixcbiAgICBjb2xvckhleDogJyM5YWM2ZGYnLFxuICAgIGlzTXV0YW50OiB0cnVlLFxuICAgIHVubG9ja0Nvc3Q6IDc1LFxuICAgIHRyYWl0U3VtbWFyeTogJ0V4b3RpYyBwYWxlIGNyeXN0YWxsaW5lIG11dGFudC4gSW1tdW5lIHRvIFVuc2Vhc29uYWJsZSBGcm9zdCBhbmQgYmxlbmRzIG9uIHBhbGUgYmFyay4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IE1JTEVTVE9ORVM6IE1pbGVzdG9uZURlZltdID0gW1xuICB7XG4gICAgaWQ6ICdmaXJzdF9yZXNjdWUnLFxuICAgIHRpdGxlOiAnU3RlYWR5IEhhbmQnLFxuICAgIGRlc2NyaXB0aW9uOiAnUmVsb2NhdGUgYSBtb3RoIG9udG8gYmV0dGVyLWNhbW91ZmxhZ2VkIGJhcmsgb3IgYXdheSBmcm9tIGEgc3dvb3BpbmcgYmlyZC4nLFxuICAgIGVuY3ljbG9wZWRpYUlkOiAnY2Ftb3VmbGFnZScsXG4gICAgcmV3YXJkUmVzZWFyY2g6IDIwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmaXJzdF9jcm9zcycsXG4gICAgdGl0bGU6ICdGaWVsZCBHZW5ldGljaXN0JyxcbiAgICBkZXNjcmlwdGlvbjogJ1BlcmZvcm0geW91ciBmaXJzdCBzZWxlY3RpdmUgdHJhaXQgY3Jvc3MgaW4gdGhlIEJyZWVkaW5nIHBhbmVsLicsXG4gICAgZW5jeWNsb3BlZGlhSWQ6ICdtZW5kZWxpYW4nLFxuICAgIHJld2FyZFJlc2VhcmNoOiAyMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWVsYW5pY19zaGlmdCcsXG4gICAgdGl0bGU6ICdJbmR1c3RyaWFsIE1lbGFuaXNtJyxcbiAgICBkZXNjcmlwdGlvbjogJ09ic2VydmUgZGFyayBjYXJib25hcmlhIG1vdGhzIHN1cnBhc3MgNjAlIG9mIHRoZSBjYW5vcHkgcG9wdWxhdGlvbi4nLFxuICAgIGVuY3ljbG9wZWRpYUlkOiAnZGlyZWN0aW9uYWxfc2VsZWN0aW9uJyxcbiAgICByZXdhcmRSZXNlYXJjaDogMzAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ211dGFudF91bmxvY2tlZCcsXG4gICAgdGl0bGU6ICdOb3ZlbCBWYXJpYW50JyxcbiAgICBkZXNjcmlwdGlvbjogJ1VubG9jayBhbmQgc3BsaWNlIGFuIGV4b3RpYyB3aW5nIHBhdHRlcm4gaW4gdGhlIEdlbmV0aWMgTXV0YXRpb24gTGFiLicsXG4gICAgZW5jeWNsb3BlZGlhSWQ6ICdtdXRhdGlvbicsXG4gICAgcmV3YXJkUmVzZWFyY2g6IDI1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdXJ2aXZlX2Rpc3J1cHRpb24nLFxuICAgIHRpdGxlOiAnV2VhdGhlcmluZyB0aGUgU3Rvcm0nLFxuICAgIGRlc2NyaXB0aW9uOiAnR3VpZGUgdGhlIHBvcHVsYXRpb24gc2FmZWx5IHRocm91Z2ggYW4gZW52aXJvbm1lbnRhbCBkaXNydXB0aW9uLicsXG4gICAgZW5jeWNsb3BlZGlhSWQ6ICdkaXNydXB0aW9ucycsXG4gICAgcmV3YXJkUmVzZWFyY2g6IDI1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjbGVhbl9haXJfcmV2ZXJzYWwnLFxuICAgIHRpdGxlOiAnUmV2ZXJzZSBTZWxlY3Rpb24nLFxuICAgIGRlc2NyaXB0aW9uOiAnV2l0bmVzcyBsaWdodCB0eXBpY2EgbW90aHMgcmVjbGFpbSA1NSUrIGFmdGVyIENsZWFuIEFpciBSZWNvdmVyeSBiZWdpbnMgKDE5NTUrKS4nLFxuICAgIGVuY3ljbG9wZWRpYUlkOiAnY2xlYW5fYWlyJyxcbiAgICByZXdhcmRSZXNlYXJjaDogNDAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NlbnR1cnlfZ3VhcmRpYW4nLFxuICAgIHRpdGxlOiAnQ2VudHVyeSBOYXR1cmFsaXN0JyxcbiAgICBkZXNjcmlwdGlvbjogJ1N1c3RhaW4gYSBsaXZpbmcgcGVwcGVyZWQgbW90aCBsaW5lYWdlIGZyb20gMTg1MCBhbGwgdGhlIHdheSB0byB0aGUgeWVhciAyMDAwLicsXG4gICAgZW5jeWNsb3BlZGlhSWQ6ICdkb21pbm9lcycsXG4gICAgcmV3YXJkUmVzZWFyY2g6IDUwLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEVOQ1lDTE9QRURJQTogUmVjb3JkPHN0cmluZywgRW5jeWNsb3BlZGlhRW50cnk+ID0ge1xuICBjYW1vdWZsYWdlOiB7XG4gICAgaWQ6ICdjYW1vdWZsYWdlJyxcbiAgICB0aXRsZTogJ0NyeXB0aWMgQ29sb3JhdGlvbiAmIFZpc3VhbCBQcmVkYXRpb24nLFxuICAgIHRhZzogJ0Vjb2xvZ3knLFxuICAgIGJvZHk6ICdQZXBwZXJlZCBtb3RocyByZXN0IG1vdGlvbmxlc3Mgb24gdHJlZSB0cnVua3MgYnkgZGF5LiBJbnNlY3Rpdm9yb3VzIGJpcmRzIGh1bnQgYnkgc2lnaHQsIHNwb3R0aW5nIHdpbmdzIHRoYXQgY29udHJhc3Qgc2hhcnBseSBhZ2FpbnN0IGxvY2FsIGJhcmsgYW5kIGxpY2hlbiB0b25lcy4nLFxuICB9LFxuICBtZW5kZWxpYW46IHtcbiAgICBpZDogJ21lbmRlbGlhbicsXG4gICAgdGl0bGU6ICdEb21pbmFudCAmIFJlY2Vzc2l2ZSBXaW5nIEFsbGVsZXMnLFxuICAgIHRhZzogJ0dlbmV0aWNzJyxcbiAgICBib2R5OiAnVGhlIGRhcmsgY2FyYm9uYXJpYSB0cmFpdCBpcyBjb250cm9sbGVkIGJ5IGEgZG9taW5hbnQgYWxsZWxlIChDKSwgd2hpbGUgbGlnaHQgdHlwaWNhIGlzIHJlY2Vzc2l2ZSAoY2MpLiBDcm9zc2luZyB0d28gZGFyayBjYXJyaWVycyAoQ2MgXHUwMEQ3IENjKSBjYW4gc3RpbGwgeWllbGQgcGFsZSBvZmZzcHJpbmcuJyxcbiAgfSxcbiAgZGlyZWN0aW9uYWxfc2VsZWN0aW9uOiB7XG4gICAgaWQ6ICdkaXJlY3Rpb25hbF9zZWxlY3Rpb24nLFxuICAgIHRpdGxlOiAnRGlyZWN0aW9uYWwgU2VsZWN0aW9uICYgSW5kdXN0cmlhbCBNZWxhbmlzbScsXG4gICAgdGFnOiAnRXZvbHV0aW9uJyxcbiAgICBib2R5OiAnV2hlbiBjb2FsIHNvb3QgYmxhY2tlbmVkIDE5dGgtY2VudHVyeSBiaXJjaCB3b29kcywgc3Vydml2YWwgb2RkcyBmbGlwcGVkIHJhcGlkbHkuIERhcmsgbW90aHMgc3Vydml2ZWQgdG8gcmVwcm9kdWNlIGZhciBtb3JlIG9mdGVuLCBkcml2aW5nIHRoZSBtZWxhbmljIGFsbGVsZSBmcm9tIDwyJSB0byA+OTAlLicsXG4gIH0sXG4gIG11dGF0aW9uOiB7XG4gICAgaWQ6ICdtdXRhdGlvbicsXG4gICAgdGl0bGU6ICdHZW5ldGljIE11dGF0aW9uICYgUGhlbm90eXBpYyBEaXZlcnNpdHknLFxuICAgIHRhZzogJ011dGF0aW9uIExhYicsXG4gICAgYm9keTogJ1JhbmRvbSBETkEgbXV0YXRpb25zIGludHJvZHVjZSBub3ZlbCB3aW5nIHBpZ21lbnRzIGFuZCBtaWNyby1oYWJpdGF0IGFkYXB0YXRpb25zLiBXaGlsZSByYXJlIGF0IGZpcnN0LCBiZW5lZmljaWFsIG11dGF0aW9ucyBjYW4gYnVmZmVyIGEgcG9wdWxhdGlvbiBhZ2FpbnN0IHN1ZGRlbiBzaG9ja3MuJyxcbiAgfSxcbiAgZGlzcnVwdGlvbnM6IHtcbiAgICBpZDogJ2Rpc3J1cHRpb25zJyxcbiAgICB0aXRsZTogJ0FiaW90aWMgU2hvY2tzICYgRWNvbG9naWNhbCBCb3R0bGVuZWNrcycsXG4gICAgdGFnOiAnQ2xpbWF0ZScsXG4gICAgYm9keTogJ0FjaWQgcmFpbiBzdHJpcHMgZGVsaWNhdGUgbGljaGVucywgd2lsZGZpcmUgc21va2UgZGFya2VucyBza2llcywgYW5kIHVuc2Vhc29uYWJsZSBmcm9zdHMgY2hpbGwgYnJlZWRpbmcgY3ljbGVzXHUyMDE0dGVzdGluZyB3aGV0aGVyIGdlbmV0aWMgZGl2ZXJzaXR5IGNhbiBwcmV2ZW50IGV4dGluY3Rpb24uJyxcbiAgfSxcbiAgY2xlYW5fYWlyOiB7XG4gICAgaWQ6ICdjbGVhbl9haXInLFxuICAgIHRpdGxlOiAnQ2xlYW4gQWlyIFJlY292ZXJ5ICYgU2VsZWN0aW9uIFJldmVyc2FsJyxcbiAgICB0YWc6ICdDb25zZXJ2YXRpb24nLFxuICAgIGJvZHk6ICdGb2xsb3dpbmcgbWlkLTIwdGgtY2VudHVyeSBDbGVhbiBBaXIgbGVnaXNsYXRpb24sIHNvb3Qgd2FzaGVkIGF3YXkgYW5kIHNpbHZlciBsaWNoZW5zIHJlY29sb25pemVkIGJpcmNoIGJhcmsuIFByZWRhdG9yeSBiaXJkcyBzaGlmdGVkIGJhY2sgdG8gZWF0aW5nIGRhcmsgbW90aHMsIHJlc3RvcmluZyB0eXBpY2EuJyxcbiAgfSxcbiAgZG9taW5vZXM6IHtcbiAgICBpZDogJ2RvbWlub2VzJyxcbiAgICB0aXRsZTogJ1Ryb3BoaWMgQ2FzY2FkZXMgJiBFY29zeXN0ZW0gRG9taW5vZXMnLFxuICAgIHRhZzogJ0Vjb3N5c3RlbScsXG4gICAgYm9keTogJ05vIHNwZWNpZXMgZXZvbHZlcyBpbiBpc29sYXRpb24uIEV4cGFuZGluZyBlcGlwaHl0aWMgZmVybnMgY3JlYXRlIG5ldyBtaWNyby1zaGVsdGVycywgd2hpbGUgc2Vjb25kYXJ5IHByZWRhdG9ycyBsaWtlIHRhd255IG93bHMgcmVzaGFwZSBjYW5vcHkgaHVudGluZyBwcmVzc3VyZS4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IERJU1JVUFRJT05fSU5GTzogUmVjb3JkPFxuICBEaXNydXB0aW9uVHlwZSxcbiAgeyBuYW1lOiBzdHJpbmc7IGRlc2NyaXB0aW9uOiBzdHJpbmc7IGR1cmF0aW9uU2VjOiBudW1iZXIgfVxuPiA9IHtcbiAgYWNpZF9yYWluOiB7XG4gICAgbmFtZTogJ0FjaWQgUmFpbicsXG4gICAgZGVzY3JpcHRpb246ICdDb3Jyb3NpdmUgcmFpbmZhbGwgc2hyaW5rcyBwYWxlIGxpY2hlbiBwYXRjaGVzIGFuZCBleHBvc2VzIHBhbGUgd2luZ3MuJyxcbiAgICBkdXJhdGlvblNlYzogMTUsXG4gIH0sXG4gIHdpbGRmaXJlX3Ntb2tlOiB7XG4gICAgbmFtZTogJ1dpbGRmaXJlIFNtb2tlJyxcbiAgICBkZXNjcmlwdGlvbjogJ1RoaWNrIGRyaWZ0aW5nIHNtb2tlICYgYXNoIGRhcmtlbiB0aGUgY2Fub3B5IHRlbXBvcmFyaWx5LiBFbWJlciBWZWluIHRocml2ZXMuJyxcbiAgICBkdXJhdGlvblNlYzogMTUsXG4gIH0sXG4gIGZyb3N0OiB7XG4gICAgbmFtZTogJ1Vuc2Vhc29uYWJsZSBGcm9zdCcsXG4gICAgZGVzY3JpcHRpb246ICdTdWRkZW4gcmltZSBmcm9zdCBjaGlsbHMgYnJlZWRpbmcgYW5kIHBhbGVzIGJhcmsuIEdsYWNpYWwgRnJvc3QgaXMgaW1tdW5lLicsXG4gICAgZHVyYXRpb25TZWM6IDE1LFxuICB9LFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldEVyYUZvclllYXIoeWVhcjogbnVtYmVyKTogRXJhQ29uZmlnIHtcbiAgZm9yIChsZXQgaSA9IEVSQVMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICBpZiAoeWVhciA+PSBFUkFTW2ldLnN0YXJ0WWVhcikgcmV0dXJuIEVSQVNbaV07XG4gIH1cbiAgcmV0dXJuIEVSQVNbMF07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRUYXJnZXRTb290Rm9yWWVhcih5ZWFyOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBlcmEgPSBnZXRFcmFGb3JZZWFyKHllYXIpO1xuICBjb25zdCBzcGFuID0gTWF0aC5tYXgoMSwgZXJhLmVuZFllYXIgLSBlcmEuc3RhcnRZZWFyKTtcbiAgY29uc3QgdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsICh5ZWFyIC0gZXJhLnN0YXJ0WWVhcikgLyBzcGFuKSk7XG4gIC8vIFNtb290aHN0ZXAgaW50ZXJwb2xhdGlvbiB3aXRoaW4gZXJhXG4gIGNvbnN0IHNtb290aCA9IHQgKiB0ICogKDMgLSAyICogdCk7XG4gIHJldHVybiBlcmEuc3RhcnRTb290ICsgKGVyYS5lbmRTb290IC0gZXJhLnN0YXJ0U29vdCkgKiBzbW9vdGg7XG59XG5cbi8qKlxuICogUHJlZGljdCBNZW5kZWxpYW4taW5zcGlyZWQgb2Zmc3ByaW5nIHByb2JhYmlsaXRpZXMgZm9yIGNyb3NzaW5nIHR3byBtb3JwaHMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRDcm9zc1Byb2JhYmlsaXRpZXMoXG4gIGE6IE1vcnBoVHlwZSxcbiAgYjogTW9ycGhUeXBlXG4pOiBBcnJheTx7IG1vcnBoOiBNb3JwaFR5cGU7IHBjdDogbnVtYmVyIH0+IHtcbiAgaWYgKGEgPT09IGIpIHtcbiAgICBpZiAoYSA9PT0gJ2NhcmJvbmFyaWEnKSB7XG4gICAgICAvLyBBc3N1bWUgaGV0ZXJvenlnb3VzIG1peCBpbiBwb3B1bGF0aW9uOiA4NSUgY2FyYm9uYXJpYSwgMTUlIHR5cGljYVxuICAgICAgcmV0dXJuIFtcbiAgICAgICAgeyBtb3JwaDogJ2NhcmJvbmFyaWEnLCBwY3Q6IDg1IH0sXG4gICAgICAgIHsgbW9ycGg6ICd0eXBpY2EnLCBwY3Q6IDE1IH0sXG4gICAgICBdO1xuICAgIH1cbiAgICBpZiAoYSA9PT0gJ3R5cGljYScpIHtcbiAgICAgIHJldHVybiBbeyBtb3JwaDogJ3R5cGljYScsIHBjdDogMTAwIH1dO1xuICAgIH1cbiAgICByZXR1cm4gW1xuICAgICAgeyBtb3JwaDogYSwgcGN0OiA4MCB9LFxuICAgICAgeyBtb3JwaDogJ3R5cGljYScsIHBjdDogMTAgfSxcbiAgICAgIHsgbW9ycGg6ICdjYXJib25hcmlhJywgcGN0OiAxMCB9LFxuICAgIF07XG4gIH1cblxuICAvLyBEaXN0aW5jdCBwYXJlbnRzXG4gIGNvbnN0IHBhaXIgPSBbYSwgYl07XG4gIGlmIChwYWlyLmluY2x1ZGVzKCd0eXBpY2EnKSAmJiBwYWlyLmluY2x1ZGVzKCdjYXJib25hcmlhJykpIHtcbiAgICByZXR1cm4gW1xuICAgICAgeyBtb3JwaDogJ2NhcmJvbmFyaWEnLCBwY3Q6IDYwIH0sXG4gICAgICB7IG1vcnBoOiAndHlwaWNhJywgcGN0OiA0MCB9LFxuICAgIF07XG4gIH1cbiAgLy8gT25lIG9yIGJvdGggYXJlIG11dGFudHNcbiAgcmV0dXJuIFtcbiAgICB7IG1vcnBoOiBhLCBwY3Q6IDUwIH0sXG4gICAgeyBtb3JwaDogYiwgcGN0OiA1MCB9LFxuICBdO1xufVxuIiwgImltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IEVOQ1lDTE9QRURJQSwgTUlMRVNUT05FUywgTU9SUEhTLCBnZXRDcm9zc1Byb2JhYmlsaXRpZXMgfSBmcm9tICcuLi9kYXRhJztcbmltcG9ydCB0eXBlIHsgQ2Fub3B5U2NlbmUgfSBmcm9tICcuLi9zaW0vQ2Fub3B5U2NlbmUnO1xuaW1wb3J0IHR5cGUgeyBDbGltYXRlTG9nRW50cnksIE1vcnBoVHlwZSwgUGFuZWxUYWIsIFNpbVNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2NlbmU6IENhbm9weVNjZW5lO1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYWN0aXZlVGFiOiBQYW5lbFRhYiA9ICdub25lJztcbiAgcHJpdmF0ZSBwYXJlbnRBOiBNb3JwaFR5cGUgPSAndHlwaWNhJztcbiAgcHJpdmF0ZSBwYXJlbnRCOiBNb3JwaFR5cGUgPSAnY2FyYm9uYXJpYSc7XG4gIHByaXZhdGUgZ3JhcGhDb2xsYXBzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RTbmFwOiBTaW1TbmFwc2hvdCB8IG51bGwgPSBudWxsO1xuXG4gIC8vIENhY2hlZCBET00gbm9kZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB0b3BIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWh1ZCcpITtcbiAgcHJpdmF0ZSBib3R0b21MZWZ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dyYXBoLXBhbmVsJykhO1xuICBwcml2YXRlIGJvdHRvbVJpZ2h0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2xzLWRvY2snKSE7XG4gIHByaXZhdGUgZHJhd2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtZHJhd2VyJykhO1xuICBwcml2YXRlIGRyYXdlclRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyYXdlci10aXRsZScpITtcbiAgcHJpdmF0ZSBkcmF3ZXJCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyYXdlci1ib2R5JykhO1xuICBwcml2YXRlIGV2ZW50QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2ZW50LWJhbm5lcicpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW92ZXJsYXknKSE7XG5cbiAgcHJpdmF0ZSB5ZWFyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXllYXInKSE7XG4gIHByaXZhdGUgZXJhRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWVyYScpITtcbiAgcHJpdmF0ZSBzb290RmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzb290LWZpbGwnKSE7XG4gIHByaXZhdGUgc29vdExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nvb3QtbGFiZWwnKSE7XG4gIHByaXZhdGUgbW90aENvdW50RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1vdGhzJykhO1xuICBwcml2YXRlIHJlc2VhcmNoRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJlc2VhcmNoJykhO1xuICBwcml2YXRlIHNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGRpc3J1cHRpb25CYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNydXB0aW9uLWJhZGdlJykhO1xuICBwcml2YXRlIGdyYXBoQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FsbGVsZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBsZWdlbmRMaWdodCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZWdlbmQtbGlnaHQnKSE7XG4gIHByaXZhdGUgbGVnZW5kRGFyayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZWdlbmQtZGFyaycpITtcbiAgcHJpdmF0ZSBsZWdlbmRNdXRhbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGVnZW5kLW11dGFudCcpITtcbiAgcHJpdmF0ZSBtdXRlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBDYW5vcHlTY2VuZSwgYXVkaW86IEF1ZGlvTWFuYWdlcikge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG5cbiAgICAvLyBEZXZpY2UtYXdhcmUgY29udHJvbCBoaW50IG9uIHRpdGxlIHNjcmVlblxuICAgIGNvbnN0IGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYSgnKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGNvbnN0IGhpbnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1oaW50Jyk7XG4gICAgaWYgKGhpbnRFbCkge1xuICAgICAgaGludEVsLnRleHRDb250ZW50ID0gaXNUb3VjaFxuICAgICAgICA/ICdEcmFnIGV4cG9zZWQgbW90aHMgb250byBtYXRjaGluZyBsaWNoZW4gb3Igc29vdCBwYXRjaGVzIHRvIHNoaWVsZCB0aGVtIGZyb20gc3dvb3BpbmcgYmlyZHMuJ1xuICAgICAgICA6ICdDbGljayAmIGRyYWcgZXhwb3NlZCBtb3RocyBvbnRvIG1hdGNoaW5nIGxpY2hlbiBvciBzb290IHBhdGNoZXMgdG8gc2hpZWxkIHRoZW0gZnJvbSBzd29vcGluZyBiaXJkcy4nO1xuICAgIH1cblxuICAgIC8vIEF1dG8tY29sbGFwc2UgZ3JhcGggb24gdmVyeSBjb21wYWN0IHBob25lcyBzbyBjYW5vcHkgc3RheXMgb3BlblxuICAgIGlmICh3aW5kb3cuaW5uZXJXaWR0aCA8IDcwMCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQgPCA0NjApIHtcbiAgICAgIHRoaXMuZ3JhcGhDb2xsYXBzZWQgPSB0cnVlO1xuICAgICAgdGhpcy5ib3R0b21MZWZ0LmNsYXNzTGlzdC5hZGQoJ2NvbGxhcHNlZCcpO1xuICAgIH1cblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpO1xuICAgIHN0YXJ0QnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIC8vIEFsc28gYWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aGUgdGl0bGUgb3ZlcmxheSBjYXJkIG9yIHByZXNzaW5nIFNwYWNlL0VudGVyXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5sYXN0U25hcD8uc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMuc2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5sYXN0U25hcD8uc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMubGFzdFNuYXA/LnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc2NlbmUuc2V0U3BlZWQodGhpcy5zY2VuZS5nZXRTcGVlZCgpID09PSAwID8gMSA6IDApO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gU3BlZWQgYnV0dG9uc1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1zcGVlZF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIDAuMzUpO1xuICAgICAgICBjb25zdCBzcGQgPSBOdW1iZXIoYnRuLmRhdGFzZXQuc3BlZWQgPz8gJzEnKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRTcGVlZChzcGQpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ0F1ZGlvJztcbiAgICAgIHRoaXMubXV0ZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdpcy1tdXRlZCcsIG11dGVkKTtcbiAgICB9KTtcblxuICAgIC8vIEdyYXBoIGNvbGxhcHNlIHRvZ2dsZVxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdG9nZ2xlLWdyYXBoJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCAwLjMpO1xuICAgICAgdGhpcy5ncmFwaENvbGxhcHNlZCA9ICF0aGlzLmdyYXBoQ29sbGFwc2VkO1xuICAgICAgdGhpcy5ib3R0b21MZWZ0LmNsYXNzTGlzdC50b2dnbGUoJ2NvbGxhcHNlZCcsIHRoaXMuZ3JhcGhDb2xsYXBzZWQpO1xuICAgICAgaWYgKCF0aGlzLmdyYXBoQ29sbGFwc2VkICYmIHRoaXMubGFzdFNuYXApIHtcbiAgICAgICAgdGhpcy5kcmF3R3JhcGgodGhpcy5sYXN0U25hcCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBEb2NrIHRvb2wgdGFic1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS10YWJdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCAwLjM1KTtcbiAgICAgICAgY29uc3QgdGFiID0gKGJ0bi5kYXRhc2V0LnRhYiBhcyBQYW5lbFRhYikgfHwgJ25vbmUnO1xuICAgICAgICB0aGlzLnNldFRhYih0aGlzLmFjdGl2ZVRhYiA9PT0gdGFiID8gJ25vbmUnIDogdGFiKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1kcmF3ZXInKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgMC4zKTtcbiAgICAgIHRoaXMuc2V0VGFiKCdub25lJyk7XG4gICAgfSk7XG5cbiAgICAvLyBTdW1tYXJ5IG92ZXJsYXkgYnV0dG9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3VtbWFyeS1jb250aW51ZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCAwLjQpO1xuICAgICAgdGhpcy5zY2VuZS5jb250aW51ZUVuZGxlc3MoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3VtbWFyeS1yZXN0YXJ0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIDAuNCk7XG4gICAgICB0aGlzLnNldFRhYignbm9uZScpO1xuICAgICAgdGhpcy5zY2VuZS5yZXNldFNpbXVsYXRpb24oJ3BsYXlpbmcnKTtcbiAgICB9KTtcblxuICAgIC8vIFN1YnNjcmliZSB0byBzY2VuZSB1cGRhdGVzXG4gICAgdGhpcy5zY2VuZS5idXMub24oJ3NuYXBzaG90JywgKHNuYXApID0+IHRoaXMucmVuZGVyKHNuYXApKTtcbiAgICB0aGlzLnNjZW5lLmJ1cy5vbigndG9hc3QnLCAocGF5bG9hZCkgPT4gdGhpcy5zaG93VG9hc3QocGF5bG9hZCkpO1xuICB9XG5cbiAgcHVibGljIHNldFRhYih0YWI6IFBhbmVsVGFiKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVUYWIgPSB0YWI7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXRhYl0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBidG4uZGF0YXNldC50YWIgPT09IHRhYik7XG4gICAgfSk7XG4gICAgaWYgKHRhYiA9PT0gJ25vbmUnKSB7XG4gICAgICB0aGlzLmRyYXdlci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kcmF3ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBpZiAodGhpcy5sYXN0U25hcCkge1xuICAgICAgICB0aGlzLnJlbmRlckRyYXdlckNvbnRlbnQodGhpcy5sYXN0U25hcCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QocGF5bG9hZDoge1xuICAgIHRpdGxlOiBzdHJpbmc7XG4gICAgZGV0YWlsOiBzdHJpbmc7XG4gICAga2luZDogQ2xpbWF0ZUxvZ0VudHJ5WydraW5kJ107XG4gIH0pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sYXN0U25hcD8uc2NyZWVuID09PSAndGl0bGUnKSByZXR1cm47XG4gICAgdGhpcy5ldmVudEJhbm5lci5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJ0b2FzdC1raW5kIGtpbmQtJHtwYXlsb2FkLmtpbmR9XCI+JHtwYXlsb2FkLnRpdGxlfTwvc3Bhbj48c3BhbiBjbGFzcz1cInRvYXN0LWRldGFpbFwiPiR7cGF5bG9hZC5kZXRhaWx9PC9zcGFuPmA7XG4gICAgdGhpcy5ldmVudEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnRvYXN0VGltZW91dCA9IG51bGw7XG4gICAgfSwgNTIwMCk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHNuYXA6IFNpbVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5sYXN0U25hcCA9IHNuYXA7XG5cbiAgICBjb25zdCBpc1RpdGxlID0gc25hcC5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICBjb25zdCBpc0VuZCA9IHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInIHx8IHNuYXAuc2NyZWVuID09PSAndmljdG9yeSc7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy50b3BIdWQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG4gICAgdGhpcy5ib3R0b21MZWZ0LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMuYm90dG9tUmlnaHQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG4gICAgaWYgKCFpc1BsYXlpbmcpIHtcbiAgICAgIHRoaXMuZHJhd2VyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIFRvcCBiYXIgbWV0cmljc1xuICAgIHRoaXMueWVhckVsLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAueWVhcik7XG4gICAgdGhpcy5lcmFFbC50ZXh0Q29udGVudCA9IHNuYXAuZXJhTmFtZTtcbiAgICB0aGlzLnNvb3RGaWxsLnN0eWxlLndpZHRoID0gYCR7c25hcC5zb290TGV2ZWx9JWA7XG4gICAgdGhpcy5zb290TGFiZWwudGV4dENvbnRlbnQgPSBgU29vdCAke3NuYXAuc29vdExldmVsfSUgXHUwMEI3IExpY2hlbiAke3NuYXAubGljaGVuQ292ZXJhZ2V9JWA7XG4gICAgdGhpcy5tb3RoQ291bnRFbC50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnRvdGFsTW90aHMpO1xuICAgIHRoaXMucmVzZWFyY2hFbC50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnJlc2VhcmNoUG9pbnRzKTtcbiAgICB0aGlzLnNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG5cbiAgICAvLyBTcGVlZCBidXR0b25zIGFjdGl2ZSBzdGF0ZVxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1zcGVlZF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBOdW1iZXIoYnRuLmRhdGFzZXQuc3BlZWQpID09PSBzbmFwLnNwZWVkKTtcbiAgICB9KTtcblxuICAgIC8vIEFjdGl2ZSBkaXNydXB0aW9uIGluZGljYXRvclxuICAgIGlmIChzbmFwLmFjdGl2ZURpc3J1cHRpb24pIHtcbiAgICAgIHRoaXMuZGlzcnVwdGlvbkJhZGdlLnRleHRDb250ZW50ID0gYCR7c25hcC5hY3RpdmVEaXNydXB0aW9uLm5hbWV9ICgke01hdGguY2VpbChzbmFwLmFjdGl2ZURpc3J1cHRpb24ucmVtYWluaW5nU2VjKX1zKWA7XG4gICAgICB0aGlzLmRpc3J1cHRpb25CYWRnZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kaXNydXB0aW9uQmFkZ2UuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gR3JhcGggbGVnZW5kXG4gICAgdGhpcy5sZWdlbmRMaWdodC50ZXh0Q29udGVudCA9IGBMaWdodCAke3NuYXAuYWxsZWxlTGlnaHRQY3R9JWA7XG4gICAgdGhpcy5sZWdlbmREYXJrLnRleHRDb250ZW50ID0gYERhcmsgJHtzbmFwLmFsbGVsZURhcmtQY3R9JWA7XG4gICAgdGhpcy5sZWdlbmRNdXRhbnQudGV4dENvbnRlbnQgPSBgTXV0YW50ICR7c25hcC5hbGxlbGVNdXRhbnRQY3R9JWA7XG5cbiAgICBpZiAoIWlzVGl0bGUgJiYgIXRoaXMuZ3JhcGhDb2xsYXBzZWQpIHtcbiAgICAgIHRoaXMuZHJhd0dyYXBoKHNuYXApO1xuICAgIH1cblxuICAgIGlmIChpc1BsYXlpbmcgJiYgdGhpcy5hY3RpdmVUYWIgIT09ICdub25lJykge1xuICAgICAgdGhpcy5yZW5kZXJEcmF3ZXJDb250ZW50KHNuYXApO1xuICAgIH1cblxuICAgIC8vIEVuZCBzdW1tYXJ5IG1vZGFsXG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNFbmQpO1xuICAgIGlmIChpc0VuZCkge1xuICAgICAgY29uc3QgdGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS10aXRsZScpITtcbiAgICAgIGNvbnN0IHN1YnRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc3VidGl0bGUnKSE7XG4gICAgICBjb25zdCBzdGF0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXN0YXRzJykhO1xuICAgICAgY29uc3QgY29udGludWVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN1bW1hcnktY29udGludWUnKSE7XG5cbiAgICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICAgIHRpdGxlLnRleHRDb250ZW50ID0gJ0NlbnR1cnkgU3VydmV5IENvbXBsZXRlICgxODUwXHUyMDEzMjAwMCknO1xuICAgICAgICBzdWJ0aXRsZS50ZXh0Q29udGVudCA9XG4gICAgICAgICAgJ1lvdXIgcGVwcGVyZWQgbW90aCBsaW5lYWdlIGVuZHVyZWQgaW5kdXN0cmlhbCBzb290LCBlY29sb2dpY2FsIHNob2NrcywgYW5kIGNsZWFuLWFpciByZWNvdmVyeS4nO1xuICAgICAgICBjb250aW51ZUJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRpdGxlLnRleHRDb250ZW50ID0gYFBvcHVsYXRpb24gRXh0aW5jdCAoJHtzbmFwLnllYXJ9KWA7XG4gICAgICAgIHN1YnRpdGxlLnRleHRDb250ZW50ID1cbiAgICAgICAgICAnU2VsZWN0aXZlIHByZWRhdGlvbiBvdXRwYWNlZCByZXByb2R1Y3Rpb24uIFRyeSByZWxvY2F0aW5nIGV4cG9zZWQgbW90aHMgb3IgYnJlZWRpbmcgbWF0Y2hpbmcgbW9ycGhzIGVhcmxpZXIuJztcbiAgICAgICAgY29udGludWVCdG4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9XG5cbiAgICAgIHN0YXRzLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbFwiPjxzcGFuPlNjb3JlPC9zcGFuPjxzdHJvbmc+JHtzbmFwLnNjb3JlfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsXCI+PHNwYW4+UmVzY3Vlczwvc3Bhbj48c3Ryb25nPiR7c25hcC5yZXNjdWVzfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsXCI+PHNwYW4+Q3Jvc3Nlczwvc3Bhbj48c3Ryb25nPiR7c25hcC5jcm9zc2VzfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsXCI+PHNwYW4+TWlsZXN0b25lczwvc3Bhbj48c3Ryb25nPiR7c25hcC51bmxvY2tlZE1pbGVzdG9uZXMubGVuZ3RofS8ke01JTEVTVE9ORVMubGVuZ3RofTwvc3Ryb25nPjwvZGl2PlxuICAgICAgYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdHcmFwaChzbmFwOiBTaW1TbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbnZhcyA9IHRoaXMuZ3JhcGhDYW52YXM7XG4gICAgaWYgKCFjYW52YXMpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuXG4gICAgY29uc3QgdyA9IGNhbnZhcy53aWR0aDtcbiAgICBjb25zdCBoID0gY2FudmFzLmhlaWdodDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gQmFja2dyb3VuZCBncmlkXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE4LCAxNiwgMTMsIDAuNTUpJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjIwLCAyMTAsIDE4NSwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAobGV0IHkgPSAwLjI1OyB5IDw9IDAuNzU7IHkgKz0gMC4yNSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCBoICogeSk7XG4gICAgICBjdHgubGluZVRvKHcsIGggKiB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjb25zdCBwdHMgPSBzbmFwLmhpc3Rvcnk7XG4gICAgaWYgKHB0cy5sZW5ndGggPCAyKSByZXR1cm47XG5cbiAgICBjb25zdCBkcmF3U2VyaWVzID0gKGdldHRlcjogKHA6ICh0eXBlb2YgcHRzKVswXSkgPT4gbnVtYmVyLCBjb2xvcjogc3RyaW5nLCB3aWR0aCA9IDIsIGRhc2hlZCA9IGZhbHNlKSA9PiB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gd2lkdGg7XG4gICAgICBpZiAoZGFzaGVkKSBjdHguc2V0TGluZURhc2goWzQsIDNdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHggPSAoaSAvIE1hdGgubWF4KDEsIHB0cy5sZW5ndGggLSAxKSkgKiAodyAtIDgpICsgNDtcbiAgICAgICAgY29uc3QgdmFsID0gZ2V0dGVyKHB0c1tpXSk7XG4gICAgICAgIGNvbnN0IHkgPSBoIC0gNiAtICh2YWwgLyAxMDApICogKGggLSAxMik7XG4gICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH07XG5cbiAgICAvLyBTb290IGN1cnZlIChzdWJ0bGUgZGFzaGVkIGFtYmVyKVxuICAgIGRyYXdTZXJpZXMoKHApID0+IHAuc29vdExldmVsLCAncmdiYSgyMTQsIDE1MiwgNzYsIDAuNSknLCAxLjUsIHRydWUpO1xuICAgIC8vIExpZ2h0IHR5cGljYVxuICAgIGRyYXdTZXJpZXMoKHApID0+IHAudHlwaWNhUGN0LCAnI2VmZThkNScsIDIuMik7XG4gICAgLy8gRGFyayBjYXJib25hcmlhXG4gICAgZHJhd1NlcmllcygocCkgPT4gcC5jYXJib25hcmlhUGN0LCAnIzdjODc5NicsIDIuMik7XG4gICAgLy8gTXV0YW50XG4gICAgZHJhd1NlcmllcygocCkgPT4gcC5tdXRhbnRQY3QsICcjN2VkMTkyJywgMi4wKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRHJhd2VyQ29udGVudChzbmFwOiBTaW1TbmFwc2hvdCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZVRhYiA9PT0gJ2JyZWVkJykge1xuICAgICAgdGhpcy5kcmF3ZXJUaXRsZS50ZXh0Q29udGVudCA9ICdUcmFpdC1CcmVlZGluZyAmIENyb3NzaW5nJztcbiAgICAgIGNvbnN0IGF2YWlsYWJsZTogTW9ycGhUeXBlW10gPSBbJ3R5cGljYScsICdjYXJib25hcmlhJywgLi4uc25hcC51bmxvY2tlZE11dGFudHNdO1xuICAgICAgaWYgKCFhdmFpbGFibGUuaW5jbHVkZXModGhpcy5wYXJlbnRBKSkgdGhpcy5wYXJlbnRBID0gJ3R5cGljYSc7XG4gICAgICBpZiAoIWF2YWlsYWJsZS5pbmNsdWRlcyh0aGlzLnBhcmVudEIpKSB0aGlzLnBhcmVudEIgPSAnY2FyYm9uYXJpYSc7XG5cbiAgICAgIGNvbnN0IHByb2JzID0gZ2V0Q3Jvc3NQcm9iYWJpbGl0aWVzKHRoaXMucGFyZW50QSwgdGhpcy5wYXJlbnRCKTtcbiAgICAgIGNvbnN0IHJlYWR5ID0gc25hcC5icmVlZENvb2xkb3duIDw9IDA7XG5cbiAgICAgIGNvbnN0IG1ha2VPcHRpb25zID0gKHNlbGVjdGVkOiBNb3JwaFR5cGUsIHNsb3Q6ICdBJyB8ICdCJykgPT5cbiAgICAgICAgYXZhaWxhYmxlXG4gICAgICAgICAgLm1hcCgobSkgPT4ge1xuICAgICAgICAgICAgY29uc3QgaW5mbyA9IE1PUlBIU1ttXTtcbiAgICAgICAgICAgIHJldHVybiBgPGJ1dHRvbiBjbGFzcz1cIm1vcnBoLWNoaXAgJHtzZWxlY3RlZCA9PT0gbSA/ICdzZWxlY3RlZCcgOiAnJ31cIiBkYXRhLXBpY2s9XCIke3Nsb3R9OiR7bX1cIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzd2F0Y2hcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtpbmZvLmNvbG9ySGV4fVwiPjwvc3Bhbj4ke2luZm8ubmFtZS5zcGxpdCgnICcpWzBdfVxuICAgICAgICAgICAgPC9idXR0b24+YDtcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5qb2luKCcnKTtcblxuICAgICAgY29uc3Qgb2Rkc0h0bWwgPSBwcm9ic1xuICAgICAgICAubWFwKFxuICAgICAgICAgIChwKSA9PlxuICAgICAgICAgICAgYDxzcGFuIGNsYXNzPVwib2Rkcy1waWxsXCI+PHNwYW4gY2xhc3M9XCJzd2F0Y2hcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtNT1JQSFNbcC5tb3JwaF0uY29sb3JIZXh9XCI+PC9zcGFuPiR7TU9SUEhTW3AubW9ycGhdLm5hbWUuc3BsaXQoJyAnKVswXX0gJHtwLnBjdH0lPC9zcGFuPmBcbiAgICAgICAgKVxuICAgICAgICAuam9pbignJyk7XG5cbiAgICAgIHRoaXMuZHJhd2VyQm9keS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxwIGNsYXNzPVwiZHJhd2VyLW5vdGVcIj5Dcm9zcyB0d28gcGFyZW50IGxpbmVzIHRvIHJlbGVhc2UgMyBvZmZzcHJpbmcgbW90aHMgYW5kIHNoaWZ0IGNhbm9weSBhbGxlbGUgZnJlcXVlbmNpZXMuPC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiYnJlZWQtcm93XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJyZWVkLWNvbFwiPjxsYWJlbD5QYXJlbnQgQTwvbGFiZWw+PGRpdiBjbGFzcz1cImNoaXAtZ3JvdXBcIj4ke21ha2VPcHRpb25zKHRoaXMucGFyZW50QSwgJ0EnKX08L2Rpdj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnJlZWQtY29sXCI+PGxhYmVsPlBhcmVudCBCPC9sYWJlbD48ZGl2IGNsYXNzPVwiY2hpcC1ncm91cFwiPiR7bWFrZU9wdGlvbnModGhpcy5wYXJlbnRCLCAnQicpfTwvZGl2PjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm9kZHMtYm94XCI+PHNwYW4gY2xhc3M9XCJvZGRzLWxhYmVsXCI+UHJlZGljdGVkIE9mZnNwcmluZzo8L3NwYW4+ICR7b2Rkc0h0bWx9PC9kaXY+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tZG8tY3Jvc3NcIiBjbGFzcz1cInByaW1hcnktYnRuXCIgJHtyZWFkeSA/ICcnIDogJ2Rpc2FibGVkJ30+XG4gICAgICAgICAgJHtyZWFkeSA/ICdDcm9zcyAmIFJlbGVhc2UgMyBNb3RocycgOiBgUmVjaGFyZ2luZyAoJHtNYXRoLmNlaWwoc25hcC5icmVlZENvb2xkb3duKX1zKWB9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgYDtcblxuICAgICAgdGhpcy5kcmF3ZXJCb2R5LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1waWNrXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgY29uc3QgW3Nsb3QsIG1vcnBoXSA9IChidG4uZGF0YXNldC5waWNrIHx8ICcnKS5zcGxpdCgnOicpIGFzIFsnQScgfCAnQicsIE1vcnBoVHlwZV07XG4gICAgICAgICAgaWYgKHNsb3QgPT09ICdBJykgdGhpcy5wYXJlbnRBID0gbW9ycGg7XG4gICAgICAgICAgZWxzZSB0aGlzLnBhcmVudEIgPSBtb3JwaDtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgMC4zKTtcbiAgICAgICAgICB0aGlzLnJlbmRlckRyYXdlckNvbnRlbnQoc25hcCk7XG4gICAgICAgIH0pO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuZHJhd2VyQm9keS5xdWVyeVNlbGVjdG9yKCcjYnRuLWRvLWNyb3NzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNjZW5lLmNyb3NzTW90aHModGhpcy5wYXJlbnRBLCB0aGlzLnBhcmVudEIpO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZVRhYiA9PT0gJ2xhYicpIHtcbiAgICAgIHRoaXMuZHJhd2VyVGl0bGUudGV4dENvbnRlbnQgPSBgR2VuZXRpYyBNdXRhdGlvbiBMYWIgKCR7c25hcC5yZXNlYXJjaFBvaW50c30gUlApYDtcbiAgICAgIGNvbnN0IG11dGFudHM6IE1vcnBoVHlwZVtdID0gWydtdXRhbnRfbGljaGVuJywgJ211dGFudF9lbWJlcicsICdtdXRhbnRfZnJvc3QnXTtcbiAgICAgIGNvbnN0IGNhcmRzID0gbXV0YW50c1xuICAgICAgICAubWFwKChtKSA9PiB7XG4gICAgICAgICAgY29uc3QgaW5mbyA9IE1PUlBIU1ttXTtcbiAgICAgICAgICBjb25zdCB1bmxvY2tlZCA9IHNuYXAudW5sb2NrZWRNdXRhbnRzLmluY2x1ZGVzKG0pO1xuICAgICAgICAgIGNvbnN0IGNhblVubG9jayA9IHNuYXAucmVzZWFyY2hQb2ludHMgPj0gaW5mby51bmxvY2tDb3N0O1xuICAgICAgICAgIGNvbnN0IGNhblNwbGljZSA9IHNuYXAucmVzZWFyY2hQb2ludHMgPj0gMTU7XG4gICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJsYWItY2FyZCAke3VubG9ja2VkID8gJ3VubG9ja2VkJyA6ICcnfVwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibGFiLWhlYWRcIj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN3YXRjaC1sZ1wiIHN0eWxlPVwiYmFja2dyb3VuZDoke2luZm8uY29sb3JIZXh9XCI+PC9zcGFuPlxuICAgICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgICA8c3Ryb25nPiR7aW5mby5uYW1lfTwvc3Ryb25nPlxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNjaS1uYW1lXCI+JHtpbmZvLnNjaWVudGlmaWNOYW1lfTwvZGl2PlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPHA+JHtpbmZvLnRyYWl0U3VtbWFyeX08L3A+XG4gICAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgICAgdW5sb2NrZWRcbiAgICAgICAgICAgICAgICAgID8gYDxidXR0b24gY2xhc3M9XCJzZWNvbmRhcnktYnRuXCIgZGF0YS1zcGxpY2U9XCIke219XCIgJHtjYW5TcGxpY2UgPyAnJyA6ICdkaXNhYmxlZCd9PlNwbGljZSAyIE1vdGhzICgxNSBSUCk8L2J1dHRvbj5gXG4gICAgICAgICAgICAgICAgICA6IGA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1idG5cIiBkYXRhLXVubG9jaz1cIiR7bX1cIiAke2NhblVubG9jayA/ICcnIDogJ2Rpc2FibGVkJ30+VW5sb2NrIFBhdHRlcm4gKCR7aW5mby51bmxvY2tDb3N0fSBSUCk8L2J1dHRvbj5gXG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIGA7XG4gICAgICAgIH0pXG4gICAgICAgIC5qb2luKCcnKTtcblxuICAgICAgdGhpcy5kcmF3ZXJCb2R5LmlubmVySFRNTCA9IGA8ZGl2IGNsYXNzPVwibGFiLWdyaWRcIj4ke2NhcmRzfTwvZGl2PmA7XG5cbiAgICAgIHRoaXMuZHJhd2VyQm9keS5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtdW5sb2NrXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zY2VuZS51bmxvY2tNdXRhbnQoYnRuLmRhdGFzZXQudW5sb2NrIGFzIE1vcnBoVHlwZSk7XG4gICAgICAgIH0pO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmRyYXdlckJvZHkucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXNwbGljZV0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuc2NlbmUuc3BsaWNlTXV0YW50KGJ0bi5kYXRhc2V0LnNwbGljZSBhcyBNb3JwaFR5cGUpO1xuICAgICAgICB9KTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVUYWIgPT09ICdsb2cnKSB7XG4gICAgICB0aGlzLmRyYXdlclRpdGxlLnRleHRDb250ZW50ID0gJ0ZpZWxkIExvZywgQmFkZ2VzICYgRW5jeWNsb3BlZGlhJztcblxuICAgICAgY29uc3QgYmFkZ2VzSHRtbCA9IE1JTEVTVE9ORVMubWFwKChtKSA9PiB7XG4gICAgICAgIGNvbnN0IGRvbmUgPSBzbmFwLnVubG9ja2VkTWlsZXN0b25lcy5pbmNsdWRlcyhtLmlkKTtcbiAgICAgICAgcmV0dXJuIGA8ZGl2IGNsYXNzPVwiYmFkZ2UtaXRlbSAke2RvbmUgPyAnZG9uZScgOiAnJ31cIj5cbiAgICAgICAgICA8c3Ryb25nPiR7ZG9uZSA/ICdcdTI3MTMgJyA6ICdcdTI1Q0IgJ30ke20udGl0bGV9PC9zdHJvbmc+XG4gICAgICAgICAgPHNwYW4+JHttLmRlc2NyaXB0aW9ufTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+YDtcbiAgICAgIH0pLmpvaW4oJycpO1xuXG4gICAgICBjb25zdCBlbmN5Y0h0bWwgPSBNSUxFU1RPTkVTLmZpbHRlcigobSkgPT4gc25hcC51bmxvY2tlZE1pbGVzdG9uZXMuaW5jbHVkZXMobS5pZCkpXG4gICAgICAgIC5tYXAoKG0pID0+IHtcbiAgICAgICAgICBjb25zdCBlID0gRU5DWUNMT1BFRElBW20uZW5jeWNsb3BlZGlhSWRdO1xuICAgICAgICAgIGlmICghZSkgcmV0dXJuICcnO1xuICAgICAgICAgIHJldHVybiBgPGRpdiBjbGFzcz1cImVuY3ljLWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJlbmN5Yy10YWdcIj4ke2UudGFnfTwvZGl2PlxuICAgICAgICAgICAgPHN0cm9uZz4ke2UudGl0bGV9PC9zdHJvbmc+XG4gICAgICAgICAgICA8cD4ke2UuYm9keX08L3A+XG4gICAgICAgICAgPC9kaXY+YDtcbiAgICAgICAgfSlcbiAgICAgICAgLmpvaW4oJycpO1xuXG4gICAgICBjb25zdCBsb2dzSHRtbCA9IHNuYXAubG9nc1xuICAgICAgICAuc2xpY2UoMCwgMTIpXG4gICAgICAgIC5tYXAoXG4gICAgICAgICAgKGwpID0+XG4gICAgICAgICAgICBgPGRpdiBjbGFzcz1cImxvZy1lbnRyeSBraW5kLSR7bC5raW5kfVwiPjxzcGFuIGNsYXNzPVwibG9nLXlyXCI+JHtsLnllYXJ9PC9zcGFuPjxkaXY+PHN0cm9uZz4ke2wudGl0bGV9PC9zdHJvbmc+PHA+JHtsLmRldGFpbH08L3A+PC9kaXY+PC9kaXY+YFxuICAgICAgICApXG4gICAgICAgIC5qb2luKCcnKTtcblxuICAgICAgdGhpcy5kcmF3ZXJCb2R5LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImxvZy1zZWN0aW9uXCI+XG4gICAgICAgICAgPGg0Pk1pbGVzdG9uZSBCYWRnZXMgKCR7c25hcC51bmxvY2tlZE1pbGVzdG9uZXMubGVuZ3RofS8ke01JTEVTVE9ORVMubGVuZ3RofSk8L2g0PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJiYWRnZS1ncmlkXCI+JHtiYWRnZXNIdG1sfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImxvZy1zZWN0aW9uXCI+XG4gICAgICAgICAgPGg0PlVubG9ja2VkIEVuY3ljbG9wZWRpYTwvaDQ+XG4gICAgICAgICAgJHtlbmN5Y0h0bWwgfHwgJzxwIGNsYXNzPVwiZHJhd2VyLW5vdGVcIj5FYXJuIG1pbGVzdG9uZSBiYWRnZXMgdG8gdW5sb2NrIHNjaWVudGlmaWMgZmllbGQgbm90ZXMuPC9wPid9XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibG9nLXNlY3Rpb25cIj5cbiAgICAgICAgICA8aDQ+Q2xpbWF0ZSAmIEVjb3N5c3RlbSBMb2dzPC9oND5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibG9nLWxpc3RcIj4ke2xvZ3NIdG1sfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxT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QztBQUVELFdBQU8sT0FBTztBQUFBLE1BQ1osT0FBTztBQUFBLFFBQ0wsUUFBUTtBQUFBLFFBQ1IsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsTUFBTTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsWUFBWTtBQUFBLFFBQ1osT0FBTztBQUFBLFFBQ1AsZ0JBQWdCO0FBQUEsUUFDaEIsZUFBZTtBQUFBLFFBQ2YsaUJBQWlCO0FBQUEsUUFDakIsUUFBUSxFQUFFLFNBQVMsR0FBRyxnQkFBZ0IsSUFBSSxTQUFTLEVBQUU7QUFBQSxNQUN2RDtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixvQkFBWSxlQUFlLE9BQU87QUFDbEMsd0JBQWdCO0FBQUEsTUFDbEI7QUFBQSxNQUNBLFFBQVE7QUFDTixvQkFBWSxTQUFTLENBQUM7QUFBQSxNQUN4QjtBQUFBLE1BQ0EsU0FBUztBQUNQLG9CQUFZLFNBQVMsQ0FBQztBQUFBLE1BQ3hCO0FBQUEsTUFDQSxTQUFTLE9BQWU7QUFDdEIsb0JBQVksU0FBUyxLQUFLO0FBQUEsTUFDNUI7QUFBQSxNQUNBLFlBQVk7QUFDVixvQkFBWSxVQUFVO0FBQUEsTUFDeEI7QUFBQSxNQUNBLGNBQWM7QUFDWixZQUFJLE9BQU8sTUFBTTtBQUNqQixvQkFBWSxnQkFBZ0IsU0FBUztBQUFBLE1BQ3ZDO0FBQUEsTUFDQSxXQUFXLEdBQWMsR0FBYztBQUNyQyxlQUFPLFlBQVksV0FBVyxHQUFHLENBQUM7QUFBQSxNQUNwQztBQUFBLE1BQ0EsYUFBYSxHQUFjO0FBQ3pCLGVBQU8sWUFBWSxhQUFhLENBQUM7QUFBQSxNQUNuQztBQUFBLE1BQ0EsYUFBYSxHQUFjO0FBQ3pCLGVBQU8sWUFBWSxhQUFhLENBQUM7QUFBQSxNQUNuQztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgIm0iLCAidyIsICJQaGFzZXIiXQp9Cg==
