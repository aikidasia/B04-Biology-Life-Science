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

  // ../tmp/pf-build-phaser-shim-DcFQqy/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-DcFQqy/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/CellScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/config.ts
  var WORLD_WIDTH = 1280;
  var WORLD_HEIGHT = 720;
  var ORGANELLE_COLORS = {
    nucleus: 14241279,
    rough_er: 2877183,
    golgi: 16755259,
    mitochondrion: 16739138,
    lysosome: 7143250,
    export_port: 4584920
  };
  var ORGANELLE_SPRITE_KEY = {
    nucleus: "org_nucleus",
    rough_er: "org_rough_er",
    golgi: "org_golgi",
    mitochondrion: "org_mitochondrion",
    lysosome: "org_lysosome",
    export_port: "org_export_port"
  };
  var ORGANELLE_BASE_SCALE = {
    nucleus: 0.44,
    rough_er: 0.44,
    golgi: 0.43,
    mitochondrion: 0.4,
    lysosome: 0.36,
    export_port: 0.42
  };
  var INITIAL_ORGANELLES = [
    {
      id: "nucleus_1",
      type: "nucleus",
      label: "NUCLEUS",
      x: 245,
      y: 345,
      processDuration: 4,
      maxInput: 0,
      maxOutput: 4
    },
    {
      id: "rough_er_1",
      type: "rough_er",
      label: "ROUGH ER",
      x: 545,
      y: 235,
      processDuration: 3.4,
      maxInput: 4,
      maxOutput: 4
    },
    {
      id: "golgi_1",
      type: "golgi",
      label: "GOLGI",
      x: 845,
      y: 335,
      processDuration: 3.2,
      maxInput: 4,
      maxOutput: 4
    },
    {
      id: "export_1",
      type: "export_port",
      label: "MEMBRANE PORT",
      x: 1110,
      y: 355,
      processDuration: 0,
      maxInput: 99,
      maxOutput: 0
    },
    {
      id: "mito_1",
      type: "mitochondrion",
      label: "MITOCHONDRION",
      x: 390,
      y: 535,
      processDuration: 2.8,
      maxInput: 0,
      maxOutput: 0
    },
    {
      id: "lyso_1",
      type: "lysosome",
      label: "LYSOSOME",
      x: 780,
      y: 540,
      processDuration: 2.2,
      maxInput: 0,
      maxOutput: 3
    }
  ];
  var EXTRA_EVOLUTION_SLOTS = {
    mito_2: {
      id: "mito_2",
      type: "mitochondrion",
      label: "MITOCHONDRION II",
      x: 560,
      y: 565,
      processDuration: 2.6,
      maxInput: 0,
      maxOutput: 0
    },
    rough_er_2: {
      id: "rough_er_2",
      type: "rough_er",
      label: "ROUGH ER II",
      x: 555,
      y: 410,
      processDuration: 3.2,
      maxInput: 4,
      maxOutput: 4
    },
    lyso_2: {
      id: "lyso_2",
      type: "lysosome",
      label: "LYSOSOME II",
      x: 945,
      y: 525,
      processDuration: 2,
      maxInput: 0,
      maxOutput: 3
    }
  };
  function getShiftGoal(shift) {
    const quotas = [4, 6, 8, 11, 14, 18];
    const quota = shift <= quotas.length ? quotas[shift - 1] : 18 + (shift - quotas.length) * 4;
    return {
      shift,
      proteinQuota: quota,
      title: `Shift ${shift}`,
      wasteRateMultiplier: 1 + (shift - 1) * 0.24,
      moteInterval: Math.max(2.1, 3.6 - (shift - 1) * 0.2)
    };
  }
  function buildUpgradeChoices(flags) {
    const choices = [];
    if (flags.overclockCount % 2 === 0) {
      choices.push({
        id: "overclock_ribosomes",
        category: "overclock",
        title: "Hyper-Ribosome Overclock",
        description: "Rough ER & Golgi work +35% faster, but generate +25% more cellular heat & waste.",
        atpCost: 0
      });
    } else {
      choices.push({
        id: "overclock_cristae",
        category: "overclock",
        title: "Turbo Cristae Surge",
        description: "Mitochondria generate +40% more ATP per cycle, but run hotter under load.",
        atpCost: 0
      });
    }
    if (!flags.autoMrnaToEr) {
      choices.push({
        id: "pathway_mrna_er",
        category: "pathway",
        title: "mRNA Cytoskeleton Rail",
        description: "Automatically routes finished mRNA blueprints from the Nucleus straight to Rough ER.",
        atpCost: 0
      });
    } else if (!flags.autoErToGolgi) {
      choices.push({
        id: "pathway_er_golgi",
        category: "pathway",
        title: "COPII Vesicle Express",
        description: "Automatically shuttles newly folded proteins from Rough ER directly into the Golgi.",
        atpCost: 0
      });
    } else if (!flags.autoLysosome) {
      choices.push({
        id: "pathway_auto_lyso",
        category: "pathway",
        title: "Autophagy Patrol Lane",
        description: "Lysosomes automatically dispatch digestive enzymes toward nearby waste sludge.",
        atpCost: 0
      });
    } else {
      choices.push({
        id: "pathway_rapid_flow",
        category: "pathway",
        title: "Kinesin Super-Highway",
        description: "All vesicles, mRNA strands, and enzyme orbs travel +40% faster across the cytoplasm.",
        atpCost: 0
      });
    }
    if (!flags.hasMito2) {
      choices.push({
        id: "evolve_mito2",
        category: "evolution",
        title: "Mitochondrial Fission",
        description: "Grow a 2nd Mitochondrion inside the cell to double your steady ATP power supply.",
        atpCost: 30
      });
    } else if (!flags.hasEr2) {
      choices.push({
        id: "evolve_er2",
        category: "evolution",
        title: "Expanded Rough ER Cluster",
        description: "Grow a 2nd Rough ER & Ribosome station to synthesize two protein batches at once.",
        atpCost: 35
      });
    } else if (!flags.hasLyso2) {
      choices.push({
        id: "evolve_lyso2",
        category: "evolution",
        title: "Secondary Lysosome Pod",
        description: "Add a 2nd Lysosome station to double cellular waste digestion speed.",
        atpCost: 30
      });
    } else {
      choices.push({
        id: "evolve_membrane_boost",
        category: "evolution",
        title: "Membrane Super-Efficiency",
        description: "Restore +35% Cell Health, clear all current waste, and boost Golgi vesicle output.",
        atpCost: 25
      });
    }
    return choices;
  }

  // src/scenes/CellScene.ts
  var CellScene = class extends import_phaser.default.Scene {
    eventsBus = new eventemitter3_default();
    audio;
    // Game State
    screen = "title";
    score = 0;
    bestScore = 0;
    atp = 65;
    glucose = 55;
    oxygen = 55;
    health = 100;
    toxins = 0;
    shift = 1;
    exportedInShift = 0;
    shiftQuota = 4;
    totalExported = 0;
    glycogenCooldown = 0;
    glycogenMaxCooldown = 18;
    paused = false;
    gameOverReason = "";
    upgrades = [];
    // Upgrade flags & modifiers
    flags = {
      autoMrnaToEr: false,
      autoErToGolgi: false,
      autoLysosome: false,
      hasMito2: false,
      hasEr2: false,
      hasLyso2: false,
      overclockCount: 0,
      golgiCapacityLevel: 0
    };
    processSpeedMult = 1;
    mitoOutputMult = 1;
    heatWasteMult = 1;
    packetSpeedMult = 1;
    // Entities
    organelles = [];
    packets = [];
    wastes = [];
    motes = [];
    sparks = [];
    nextId = 1;
    // Timers
    elapsed = 0;
    moteSpawnTimer = 1.8;
    passiveWasteTimer = 11;
    alarmCooldown = 0;
    alertText = "";
    alertType = "";
    alertTimer = 0;
    tipText = "Route: Nucleus (mRNA) \u2192 Rough ER (Protein) \u2192 Golgi (Vesicle) \u2192 Membrane. Click Mitochondria for ATP!";
    uiEmitAccum = 0;
    // Interaction state
    selectedOrgId = null;
    dragSourceId = null;
    pointerWorld = { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 };
    // Display objects
    bgImage;
    laneGfx;
    packetGfx;
    fxGfx;
    tetherGfx;
    orgVisuals = /* @__PURE__ */ new Map();
    wasteVisuals = /* @__PURE__ */ new Map();
    moteVisuals = /* @__PURE__ */ new Map();
    resizeHandler;
    sceneReady = false;
    pendingStart = false;
    constructor() {
      super({ key: "CellScene" });
    }
    bindAudio(audio, bestScore) {
      this.audio = audio;
      this.bestScore = bestScore;
    }
    preload() {
      this.load.image("cytoplasm_bg", "assets/backgrounds/cytoplasm_bg.png");
      this.load.image("org_nucleus", "assets/sprites/nucleus.png");
      this.load.image("org_rough_er", "assets/sprites/rough_er.png");
      this.load.image("org_golgi", "assets/sprites/golgi.png");
      this.load.image("org_mitochondrion", "assets/sprites/mitochondrion.png");
      this.load.image("org_lysosome", "assets/sprites/lysosome.png");
      this.load.image("org_export_port", "assets/sprites/export_port.png");
      this.load.image("waste_sludge", "assets/sprites/waste_sludge.png");
    }
    create() {
      this.sceneReady = true;
      this.resetInternalState("title");
      this.bgImage = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, "cytoplasm_bg");
      this.bgImage.setDepth(0);
      this.laneGfx = this.add.graphics().setDepth(5);
      this.packetGfx = this.add.graphics().setDepth(24);
      this.fxGfx = this.add.graphics().setDepth(32);
      this.tetherGfx = this.add.graphics().setDepth(35);
      this.spawnInitialOrganelles();
      for (let i = 0; i < 4; i++) {
        this.spawnMote(true);
      }
      this.setupPointerInput();
      this.layoutViewport(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutViewport(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        this.sceneReady = false;
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.eventsBus.emit("ready");
      if (this.pendingStart) {
        this.pendingStart = false;
        this.startGame();
      } else {
        this.emitUIState();
      }
    }
    resetInternalState(targetScreen) {
      this.screen = targetScreen;
      this.score = 0;
      this.atp = 65;
      this.glucose = 55;
      this.oxygen = 55;
      this.health = 100;
      this.toxins = 0;
      this.shift = 1;
      this.exportedInShift = 0;
      this.shiftQuota = getShiftGoal(1).proteinQuota;
      this.totalExported = 0;
      this.glycogenCooldown = 0;
      this.paused = false;
      this.gameOverReason = "";
      this.upgrades = [];
      this.flags = {
        autoMrnaToEr: false,
        autoErToGolgi: false,
        autoLysosome: false,
        hasMito2: false,
        hasEr2: false,
        hasLyso2: false,
        overclockCount: 0,
        golgiCapacityLevel: 0
      };
      this.processSpeedMult = 1;
      this.mitoOutputMult = 1;
      this.heatWasteMult = 1;
      this.packetSpeedMult = 1;
      this.elapsed = 0;
      this.moteSpawnTimer = 2;
      this.passiveWasteTimer = 10;
      this.alarmCooldown = 0;
      this.alertText = "";
      this.alertType = "";
      this.alertTimer = 0;
      this.selectedOrgId = null;
      this.dragSourceId = null;
      this.organelles = [];
      this.packets = [];
      this.wastes = [];
      this.motes = [];
      this.sparks = [];
      this.nextId = 1;
      this.orgVisuals.forEach((v) => v.container.destroy());
      this.orgVisuals.clear();
      this.wasteVisuals.forEach((v) => v.container.destroy());
      this.wasteVisuals.clear();
      this.moteVisuals.forEach((v) => v.container.destroy());
      this.moteVisuals.clear();
    }
    startGame() {
      if (!this.sceneReady) {
        this.pendingStart = true;
        return;
      }
      this.audio?.unlockAndStartBgm();
      this.audio?.play("click");
      if (this.screen === "gameover") {
        this.restartGame();
        return;
      }
      this.screen = "playing";
      this.paused = false;
      const nuc = this.organelles.find((o) => o.type === "nucleus");
      if (nuc && nuc.outputCount === 0) nuc.outputCount = 1;
      this.showAlert("SHIFT 1 STARTED \u2014 Route mRNA from Nucleus \u2192 Rough ER \u2192 Golgi!", "info", 4.5);
      this.emitUIState();
    }
    restartGame() {
      this.audio?.unlockAndStartBgm();
      this.audio?.play("click");
      this.resetInternalState("playing");
      this.spawnInitialOrganelles();
      const nuc = this.organelles.find((o) => o.type === "nucleus");
      if (nuc) nuc.outputCount = 1;
      for (let i = 0; i < 3; i++) this.spawnMote(true);
      this.showAlert("SHIFT 1 STARTED \u2014 Route mRNA from Nucleus \u2192 Rough ER \u2192 Golgi!", "info", 4.5);
      this.emitUIState();
    }
    setPaused(p) {
      this.paused = p;
      this.emitUIState();
    }
    triggerGlycogenReserve() {
      if (this.screen !== "playing" || this.paused || this.glycogenCooldown > 0) return;
      this.glycogenCooldown = this.glycogenMaxCooldown;
      this.atp = Math.min(200, this.atp + 45);
      this.glucose = Math.min(120, this.glucose + 18);
      this.audio?.play("atp", { volume: 0.9, rate: 1.05 });
      this.spawnSparks(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, 16767053, 26, 170);
      this.spawnPopup(WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 20, "+45 ATP  +18 GLUCOSE", "#ffe072");
      this.showAlert("GLYCOGEN RESERVE ACTIVATED!", "info", 2.4);
      this.emitUIState();
    }
    selectUpgrade(index) {
      if (this.screen !== "upgrade") return;
      const upg = this.upgrades[index];
      if (!upg || this.atp < upg.atpCost) return;
      this.atp -= upg.atpCost;
      this.audio?.play("upgrade", { volume: 0.85 });
      switch (upg.id) {
        case "overclock_ribosomes":
          this.flags.overclockCount += 1;
          this.processSpeedMult *= 1.35;
          this.heatWasteMult *= 1.25;
          break;
        case "overclock_cristae":
          this.flags.overclockCount += 1;
          this.mitoOutputMult *= 1.4;
          this.heatWasteMult *= 1.22;
          break;
        case "pathway_mrna_er":
          this.flags.autoMrnaToEr = true;
          break;
        case "pathway_er_golgi":
          this.flags.autoErToGolgi = true;
          break;
        case "pathway_auto_lyso":
          this.flags.autoLysosome = true;
          break;
        case "pathway_rapid_flow":
          this.packetSpeedMult *= 1.4;
          break;
        case "evolve_mito2":
          this.flags.hasMito2 = true;
          this.addOrganelle(EXTRA_EVOLUTION_SLOTS.mito_2);
          break;
        case "evolve_er2":
          this.flags.hasEr2 = true;
          this.addOrganelle(EXTRA_EVOLUTION_SLOTS.rough_er_2);
          break;
        case "evolve_lyso2":
          this.flags.hasLyso2 = true;
          this.addOrganelle(EXTRA_EVOLUTION_SLOTS.lyso_2);
          break;
        case "evolve_membrane_boost":
          this.health = Math.min(100, this.health + 35);
          this.clearAllWaste();
          this.flags.golgiCapacityLevel += 1;
          this.organelles.filter((o) => o.type === "golgi").forEach((g) => {
            g.maxInput += 2;
            g.maxOutput += 2;
          });
          break;
      }
      this.shift += 1;
      this.exportedInShift = 0;
      this.shiftQuota = getShiftGoal(this.shift).proteinQuota;
      this.screen = "playing";
      this.upgrades = [];
      this.glucose = Math.min(120, this.glucose + 20);
      this.oxygen = Math.min(120, this.oxygen + 20);
      this.health = Math.min(100, this.health + 15);
      this.showAlert(`SHIFT ${this.shift} \u2014 Export ${this.shiftQuota} Proteins!`, "info", 4);
      this.emitUIState();
    }
    clearAllWaste() {
      this.wastes.forEach((w) => {
        this.spawnSparks(w.x, w.y, 9305963, 12, 90);
        this.wasteVisuals.get(w.id)?.container.destroy();
        this.wasteVisuals.delete(w.id);
      });
      this.wastes = [];
      this.toxins = 0;
    }
    layoutViewport(width, height) {
      const cam = this.cameras.main;
      if (!cam || width <= 0 || height <= 0) return;
      cam.setViewport(0, 0, width, height);
      const hudReserveY = height < 500 ? 0.09 : 0.095;
      const availW = width * 0.98;
      const availH = height * (1 - hudReserveY * 2);
      const zoom = Math.min(availW / WORLD_WIDTH, availH / WORLD_HEIGHT);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
      if (this.bgImage) {
        const visibleW = width / zoom;
        const visibleH = height / zoom;
        const bgScale = Math.max(visibleW / this.bgImage.width, visibleH / this.bgImage.height) * 1.03;
        this.bgImage.setScale(bgScale);
        this.bgImage.setPosition(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
      }
    }
    spawnInitialOrganelles() {
      for (const def of INITIAL_ORGANELLES) {
        this.addOrganelle(def);
      }
    }
    addOrganelle(def) {
      const org = {
        id: def.id,
        type: def.type,
        label: def.label,
        x: def.x,
        y: def.y,
        baseScale: ORGANELLE_BASE_SCALE[def.type],
        color: ORGANELLE_COLORS[def.type],
        powered: true,
        inputCount: 0,
        maxInput: def.maxInput,
        outputCount: def.type === "lysosome" ? 2 : 0,
        maxOutput: def.maxOutput,
        progress: 0,
        processDuration: def.processDuration,
        heat: 0,
        jammed: false,
        sludged: false,
        pulsePhase: Math.random() * Math.PI * 2,
        flashTimer: 0,
        autoCoolTimer: 0
      };
      this.organelles.push(org);
      const container = this.add.container(org.x, org.y).setDepth(14);
      const glow = this.add.circle(0, 0, 68, org.color, 0.14);
      const ringGfx = this.add.graphics();
      const sprite = this.add.image(0, 0, ORGANELLE_SPRITE_KEY[org.type]);
      sprite.setScale(org.baseScale);
      const labelText = this.add.text(0, -78, org.label, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#ebfdff",
        stroke: "#031d26",
        strokeThickness: 4
      }).setOrigin(0.5);
      const statusText = this.add.text(0, 68, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#ffe68c",
        stroke: "#031d26",
        strokeThickness: 4
      }).setOrigin(0.5);
      const pwrBg = this.add.rectangle(0, 90, 62, 22, 672850, 0.92).setStrokeStyle(1.5, 6221567, 0.8);
      const pwrText = this.add.text(0, 90, "PWR ON", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        color: "#7dffb2"
      }).setOrigin(0.5);
      if (org.type === "export_port") {
        pwrBg.setVisible(false);
        pwrText.setVisible(false);
      } else {
        pwrBg.setInteractive({ useHandCursor: true });
        pwrBg.on("pointerdown", (pointer, _lx, _ly, evt) => {
          evt.stopPropagation();
          if (this.screen !== "playing" || this.paused) return;
          org.powered = !org.powered;
          this.audio?.play("click", { rate: org.powered ? 1.15 : 0.85 });
          this.spawnPopup(org.x, org.y + 62, org.powered ? "POWERED ON" : "POWER RATIONED", org.powered ? "#7dffb2" : "#9ac4cc");
          this.dragSourceId = null;
        });
      }
      const hitZone = this.add.circle(0, 0, 66, 16777215, 1e-3).setInteractive({ useHandCursor: true });
      hitZone.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.paused) return;
        this.audio?.unlockAndStartBgm();
        this.pointerWorld.x = pointer.worldX;
        this.pointerWorld.y = pointer.worldY;
        this.onOrganellePointerDown(org);
      });
      container.add([glow, ringGfx, sprite, labelText, statusText, pwrBg, pwrText, hitZone]);
      this.orgVisuals.set(org.id, {
        container,
        sprite,
        glow,
        ringGfx,
        labelText,
        statusText,
        pwrBg,
        pwrText
      });
    }
    setupPointerInput() {
      this.input.on("pointermove", (pointer) => {
        this.pointerWorld.x = pointer.worldX;
        this.pointerWorld.y = pointer.worldY;
        if (this.screen === "playing" && !this.paused && !this.dragSourceId) {
          for (let i = this.motes.length - 1; i >= 0; i--) {
            const m = this.motes[i];
            const dx = pointer.worldX - m.x;
            const dy = pointer.worldY - m.y;
            if (dx * dx + dy * dy < 34 * 34) {
              this.collectMote(m.id);
            }
          }
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (this.screen !== "playing" || this.paused) {
          this.dragSourceId = null;
          return;
        }
        if (!this.dragSourceId) return;
        const src = this.organelles.find((o) => o.id === this.dragSourceId);
        this.dragSourceId = null;
        if (!src) return;
        const wx = pointer.worldX;
        const wy = pointer.worldY;
        const targetOrg = this.findOrganelleAt(wx, wy, 78);
        if (targetOrg && targetOrg.id !== src.id) {
          if (this.tryRoute(src, targetOrg)) {
            this.selectedOrgId = null;
            return;
          }
        }
        if (src.type === "lysosome") {
          const targetWaste = this.findWasteAt(wx, wy, 68);
          if (targetWaste) {
            this.dispatchEnzymeToWaste(src, targetWaste, 2);
            this.selectedOrgId = null;
            return;
          }
        }
      });
    }
    onOrganellePointerDown(org) {
      if (org.jammed) {
        org.jammed = false;
        org.heat = Math.max(0, org.heat - 55);
        org.flashTimer = 0.25;
        this.audio?.play("steam");
        this.spawnSparks(org.x, org.y - 10, 15269119, 18, 120);
        this.spawnPopup(org.x, org.y - 45, "STEAM VENTED!", "#b7f9ff");
        this.selectedOrgId = null;
        return;
      }
      if (this.selectedOrgId && this.selectedOrgId !== org.id) {
        const prev = this.organelles.find((o) => o.id === this.selectedOrgId);
        if (prev && this.tryRoute(prev, org)) {
          this.selectedOrgId = null;
          return;
        }
      }
      if (org.type === "mitochondrion") {
        if (!org.powered) {
          org.powered = true;
          this.audio?.play("click");
          return;
        }
        if (this.glucose >= 4 && this.oxygen >= 4) {
          this.glucose -= 4;
          this.oxygen -= 4;
          const gain = Math.round(12 * this.mitoOutputMult);
          this.atp = Math.min(200, this.atp + gain);
          org.heat = Math.min(100, org.heat + 10 * this.heatWasteMult);
          org.flashTimer = 0.2;
          this.audio?.play("atp");
          this.spawnSparks(org.x, org.y, 16765516, 12, 115);
          this.spawnPopup(org.x, org.y - 42, `+${gain} ATP`, "#ffe072");
        } else {
          this.audio?.play("alarm", { volume: 0.45 });
          this.spawnPopup(org.x, org.y - 42, "NEED GLUCOSE / O\u2082!", "#ff9b70");
        }
        this.selectedOrgId = null;
        return;
      }
      if (org.type === "nucleus") {
        this.dragSourceId = org.id;
        this.selectedOrgId = org.id;
        if (org.outputCount < org.maxOutput) {
          org.progress += 0.45;
          org.heat = Math.min(100, org.heat + 4 * this.heatWasteMult);
          org.flashTimer = 0.16;
          if (org.progress >= 1) {
            org.progress -= 1;
            org.outputCount = Math.min(org.maxOutput, org.outputCount + 1);
            this.audio?.play("mrna", { rate: 1.15 });
            this.spawnPopup(org.x, org.y - 45, "+1 mRNA READY", "#e88cff");
          } else {
            this.audio?.play("click", { rate: 1.25 });
          }
        } else {
          const er = this.findBestTarget("rough_er");
          if (er) this.tryRoute(org, er);
        }
        this.tipText = "Drag or click Rough ER to send mRNA blueprints for protein synthesis!";
        return;
      }
      if (org.type === "rough_er") {
        this.dragSourceId = org.id;
        this.selectedOrgId = org.id;
        if (org.outputCount > 0) {
          this.tipText = "Drag or click Golgi Apparatus to send raw proteins for packaging!";
        } else {
          this.tipText = "Rough ER needs mRNA from the Nucleus + 10 ATP to build proteins.";
        }
        this.audio?.play("click");
        return;
      }
      if (org.type === "golgi") {
        this.dragSourceId = org.id;
        this.selectedOrgId = org.id;
        if (org.outputCount > 0) {
          const port = this.organelles.find((o) => o.type === "export_port");
          if (port) {
            this.tryRoute(org, port);
            this.selectedOrgId = null;
            return;
          }
        }
        this.audio?.play("click");
        return;
      }
      if (org.type === "lysosome") {
        this.dragSourceId = org.id;
        this.selectedOrgId = org.id;
        if (this.wastes.length > 0 && org.outputCount > 0) {
          const nearest = this.findNearestWaste(org.x, org.y);
          if (nearest) {
            this.dispatchEnzymeToWaste(org, nearest, 1);
            this.selectedOrgId = null;
            return;
          }
        }
        this.audio?.play("click");
        this.tipText = "Drag Lysosome to waste sludge\u2014or tap waste directly to scrub it!";
        return;
      }
    }
    tryRoute(src, dst) {
      if (src.type === "nucleus" && dst.type === "rough_er") {
        if (src.outputCount <= 0) {
          this.spawnPopup(src.x, src.y - 40, "NO mRNA YET", "#d99bff");
          return false;
        }
        if (dst.inputCount >= dst.maxInput) {
          this.spawnPopup(dst.x, dst.y - 40, "ER QUEUE FULL", "#8ff3ff");
          return false;
        }
        src.outputCount -= 1;
        this.spawnPacket("mrna", src.x, src.y, dst.x, dst.y, 15231999, dst.id);
        this.audio?.play("mrna");
        return true;
      }
      if (src.type === "rough_er" && dst.type === "golgi") {
        if (src.outputCount <= 0) {
          this.spawnPopup(src.x, src.y - 40, "NO PROTEIN YET", "#8ff3ff");
          return false;
        }
        if (dst.inputCount >= dst.maxInput) {
          this.spawnPopup(dst.x, dst.y - 40, "GOLGI FULL", "#ffca7a");
          return false;
        }
        src.outputCount -= 1;
        this.spawnPacket("protein", src.x, src.y, dst.x, dst.y, 4124927, dst.id);
        this.audio?.play("vesicle", { rate: 1.15 });
        return true;
      }
      if (src.type === "golgi" && dst.type === "export_port") {
        if (src.outputCount <= 0) return false;
        src.outputCount -= 1;
        this.spawnPacket("vesicle", src.x, src.y, dst.x, dst.y, 16760386, dst.id);
        this.audio?.play("vesicle");
        return true;
      }
      return false;
    }
    dispatchEnzymeToWaste(lyso, waste, power) {
      if (lyso.outputCount <= 0) {
        this.spawnPopup(lyso.x, lyso.y - 40, "RECHARGING ENZYMES", "#9eff8a");
        return;
      }
      lyso.outputCount -= 1;
      lyso.flashTimer = 0.2;
      this.spawnPacket("enzyme", lyso.x, lyso.y, waste.x, waste.y, 7536473, void 0, waste.id, power);
      this.audio?.play("scrub");
    }
    spawnPacket(kind, fromX, fromY, toX, toY, color, targetOrganelleId, targetWasteId, speedBoost = 1) {
      const midX = (fromX + toX) * 0.5;
      const midY = (fromY + toY) * 0.5 - 38;
      const baseSpeed = kind === "enzyme" ? 1.55 : kind === "vesicle" ? 1.15 : 1.25;
      this.packets.push({
        id: this.nextId++,
        kind,
        fromX,
        fromY,
        toX,
        toY,
        targetOrganelleId,
        targetWasteId,
        t: 0,
        speed: baseSpeed * this.packetSpeedMult * (speedBoost > 1 ? 1.2 : 1),
        color,
        ctrlX: midX,
        ctrlY: midY
      });
    }
    findOrganelleAt(x, y, radius) {
      const r2 = radius * radius;
      return this.organelles.find((o) => {
        const dx = o.x - x;
        const dy = o.y - y;
        return dx * dx + dy * dy <= r2;
      });
    }
    findWasteAt(x, y, radius) {
      const r2 = radius * radius;
      return this.wastes.find((w) => {
        const dx = w.x - x;
        const dy = w.y - y;
        return dx * dx + dy * dy <= r2;
      });
    }
    findNearestWaste(x, y) {
      let best;
      let bestD = Infinity;
      for (const w of this.wastes) {
        const d = (w.x - x) ** 2 + (w.y - y) ** 2;
        if (d < bestD) {
          bestD = d;
          best = w;
        }
      }
      return best;
    }
    findBestTarget(type) {
      const candidates = this.organelles.filter(
        (o) => o.type === type && o.powered && !o.jammed && o.inputCount < o.maxInput
      );
      if (candidates.length === 0) return void 0;
      candidates.sort((a, b) => a.inputCount - b.inputCount);
      return candidates[0];
    }
    spawnWasteNear(x, y) {
      if (this.wastes.length >= 9) return;
      const angle = Math.random() * Math.PI * 2;
      const dist = 82 + Math.random() * 48;
      const wx = import_phaser.default.Math.Clamp(x + Math.cos(angle) * dist, 150, WORLD_WIDTH - 180);
      const wy = import_phaser.default.Math.Clamp(y + Math.sin(angle) * dist, 140, WORLD_HEIGHT - 120);
      const maxHp = this.shift >= 3 ? 2 : 1;
      const waste = {
        id: this.nextId++,
        x: wx,
        y: wy,
        hp: maxHp,
        maxHp,
        radius: 40,
        age: 0,
        scale: 0.25
      };
      this.wastes.push(waste);
      const container = this.add.container(wx, wy).setDepth(18);
      const aura = this.add.circle(0, 0, 46, 10170623, 0.22);
      const sprite = this.add.image(0, 0, "waste_sludge").setScale(waste.scale);
      const hpGfx = this.add.graphics();
      const hit = this.add.circle(0, 0, 48, 16777215, 1e-3).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", () => {
        if (this.screen !== "playing" || this.paused) return;
        this.audio?.unlockAndStartBgm();
        this.scrubWasteDirect(waste.id);
      });
      container.add([aura, sprite, hpGfx, hit]);
      this.wasteVisuals.set(waste.id, { container, sprite, aura, hpGfx });
    }
    scrubWasteDirect(wasteId) {
      const waste = this.wastes.find((w) => w.id === wasteId);
      if (!waste) return;
      const lysos = this.organelles.filter((o) => o.type === "lysosome" && o.powered && !o.jammed);
      const readyLyso = lysos.find((l) => l.outputCount > 0);
      if (readyLyso) {
        this.dispatchEnzymeToWaste(readyLyso, waste, 1);
      } else {
        this.damageWaste(waste.id, 1);
        this.audio?.play("scrub", { rate: 1.1 });
      }
    }
    damageWaste(wasteId, amount) {
      const idx = this.wastes.findIndex((w2) => w2.id === wasteId);
      if (idx === -1) return;
      const w = this.wastes[idx];
      w.hp -= amount;
      this.spawnSparks(w.x, w.y, 8257382, 12, 100);
      if (w.hp <= 0) {
        this.wastes.splice(idx, 1);
        this.wasteVisuals.get(w.id)?.container.destroy();
        this.wasteVisuals.delete(w.id);
        this.score += 20;
        this.toxins = Math.max(0, this.toxins - 8);
        this.spawnPopup(w.x, w.y - 24, "CLEANSED! +20", "#96ff7a");
      } else {
        this.spawnPopup(w.x, w.y - 24, "DIGESTING...", "#b2ff96");
      }
    }
    spawnMote(initial = false) {
      if (this.motes.length >= 6) return;
      const kind = Math.random() < 0.5 ? "glucose" : "oxygen";
      const x = initial ? 180 + Math.random() * (WORLD_WIDTH - 360) : 130 + Math.random() * (WORLD_WIDTH - 260);
      const y = initial ? 150 + Math.random() * (WORLD_HEIGHT - 300) : 130 + Math.random() * (WORLD_HEIGHT - 260);
      const angle = Math.random() * Math.PI * 2;
      const speed = 18 + Math.random() * 20;
      const mote = {
        id: this.nextId++,
        kind,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 11,
        maxLife: 11,
        phase: Math.random() * Math.PI * 2
      };
      this.motes.push(mote);
      const color = kind === "glucose" ? 16754744 : 5171455;
      const container = this.add.container(x, y).setDepth(22);
      const outer = this.add.circle(0, 0, 18, color, 0.28).setStrokeStyle(2, color, 0.9);
      const inner = this.add.circle(0, 0, 8, 16777215, 0.9);
      const label = this.add.text(0, 24, kind === "glucose" ? "GLU" : "O\u2082", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        color: kind === "glucose" ? "#ffd085" : "#a8f4ff",
        stroke: "#031d26",
        strokeThickness: 3
      }).setOrigin(0.5);
      const hit = this.add.circle(0, 0, 28, 16777215, 1e-3).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", () => {
        if (this.screen !== "playing" || this.paused) return;
        this.audio?.unlockAndStartBgm();
        this.collectMote(mote.id);
      });
      container.add([outer, inner, label, hit]);
      this.moteVisuals.set(mote.id, { container, outer, inner, label });
    }
    collectMote(moteId) {
      const idx = this.motes.findIndex((m2) => m2.id === moteId);
      if (idx === -1) return;
      const m = this.motes[idx];
      this.motes.splice(idx, 1);
      this.moteVisuals.get(m.id)?.container.destroy();
      this.moteVisuals.delete(m.id);
      if (m.kind === "glucose") {
        this.glucose = Math.min(120, this.glucose + 16);
        this.atp = Math.min(200, this.atp + 4);
        this.spawnSparks(m.x, m.y, 16754744, 10, 95);
        this.spawnPopup(m.x, m.y - 16, "+16 GLUCOSE", "#ffcc70");
      } else {
        this.oxygen = Math.min(120, this.oxygen + 16);
        this.atp = Math.min(200, this.atp + 4);
        this.spawnSparks(m.x, m.y, 5171455, 10, 95);
        this.spawnPopup(m.x, m.y - 16, "+16 O\u2082", "#8cf2ff");
      }
      this.score += 10;
      this.audio?.play("mote");
    }
    spawnSparks(x, y, color, count, speed) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = speed * (0.35 + Math.random() * 0.75);
        this.sparks.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          radius: 2.5 + Math.random() * 3.5,
          color
        });
      }
    }
    spawnPopup(x, y, text, color) {
      const txt = this.add.text(x, y, text, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color,
        stroke: "#031c24",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(40);
      this.tweens.add({
        targets: txt,
        y: y - 42,
        alpha: 0,
        duration: 900,
        ease: "Cubic.Out",
        onComplete: () => txt.destroy()
      });
    }
    showAlert(text, type, duration) {
      this.alertText = text;
      this.alertType = type;
      this.alertTimer = duration;
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      if (this.alertTimer > 0) {
        this.alertTimer -= dt;
        if (this.alertTimer <= 0) {
          this.alertText = "";
          this.alertType = "";
        }
      }
      if (this.alarmCooldown > 0) this.alarmCooldown -= dt;
      if (this.screen === "playing" && !this.paused) {
        this.updateGameplay(dt);
      } else if (this.screen === "title") {
        this.updateMotes(dt);
      }
      this.updateSparks(dt);
      this.renderDynamicLayers();
      this.uiEmitAccum += dt;
      if (this.uiEmitAccum >= 0.08) {
        this.uiEmitAccum = 0;
        this.emitUIState();
      }
    }
    updateGameplay(dt) {
      const goal = getShiftGoal(this.shift);
      if (this.glycogenCooldown > 0) {
        this.glycogenCooldown = Math.max(0, this.glycogenCooldown - dt);
      }
      this.glucose = Math.min(120, this.glucose + 1.15 * dt);
      this.oxygen = Math.min(120, this.oxygen + 1.25 * dt);
      this.moteSpawnTimer -= dt;
      if (this.moteSpawnTimer <= 0) {
        this.moteSpawnTimer = goal.moteInterval;
        this.spawnMote(false);
      }
      this.updateMotes(dt);
      this.passiveWasteTimer -= dt * goal.wasteRateMultiplier;
      if (this.passiveWasteTimer <= 0) {
        this.passiveWasteTimer = 11.5;
        const workingOrgs = this.organelles.filter((o) => o.type !== "export_port" && o.type !== "lysosome");
        if (workingOrgs.length > 0) {
          const pick = workingOrgs[Math.floor(Math.random() * workingOrgs.length)];
          this.spawnWasteNear(pick.x, pick.y);
        }
      }
      let totalWasteWeight = 0;
      for (const w of this.wastes) {
        w.age += dt;
        totalWasteWeight += 1 + Math.min(0.8, w.age * 0.03);
      }
      const targetToxins = Math.min(100, totalWasteWeight * 14);
      this.toxins += (targetToxins - this.toxins) * Math.min(1, dt * 1.4);
      if (this.toxins >= 48) {
        this.health = Math.max(0, this.health - (this.toxins - 42) * 0.14 * dt);
        if (this.alarmCooldown <= 0) {
          this.alarmCooldown = 5.5;
          this.audio?.play("alarm", { volume: 0.5 });
          this.showAlert("TOXIN SURGE \u2014 Scrub waste with Lysosomes!", "danger", 3.2);
        }
      } else if (this.toxins < 20 && this.health < 100) {
        this.health = Math.min(100, this.health + 1.4 * dt);
      }
      for (const org of this.organelles) {
        org.pulsePhase += dt * (org.powered ? 2.6 : 0.7);
        if (org.flashTimer > 0) org.flashTimer -= dt;
        org.sludged = this.wastes.some((w) => {
          const dx = w.x - org.x;
          const dy = w.y - org.y;
          return dx * dx + dy * dy < 145 * 145;
        });
        if (!org.powered) {
          org.heat = Math.max(0, org.heat - 22 * dt);
          if (org.jammed && org.heat < 25) org.jammed = false;
          continue;
        }
        if (org.jammed) {
          if (Math.random() < dt * 4) {
            this.spawnSparks(org.x + (Math.random() - 0.5) * 30, org.y - 25, 15269119, 1, 35);
          }
          continue;
        }
        const sludgeFactor = org.sludged ? 0.55 : 1;
        if (org.type === "nucleus") {
          if (org.outputCount < org.maxOutput) {
            org.progress += dt / org.processDuration * sludgeFactor;
            org.heat = Math.max(0, org.heat - 3 * dt);
            if (org.progress >= 1) {
              org.progress = 0;
              org.outputCount += 1;
              org.flashTimer = 0.2;
            }
          }
          if (this.flags.autoMrnaToEr && org.outputCount > 0) {
            const er = this.findBestTarget("rough_er");
            if (er) this.tryRoute(org, er);
          }
        } else if (org.type === "rough_er") {
          if (org.inputCount > 0 && org.outputCount < org.maxOutput) {
            if (this.atp >= 2) {
              const step = dt / org.processDuration * this.processSpeedMult * sludgeFactor;
              org.progress += step;
              this.atp = Math.max(0, this.atp - 2.6 * dt);
              org.heat = Math.min(100, org.heat + 6.5 * this.heatWasteMult * dt);
              if (org.progress >= 1) {
                org.progress = 0;
                org.inputCount -= 1;
                org.outputCount += 1;
                org.flashTimer = 0.25;
                this.spawnSparks(org.x, org.y, 4124927, 7, 75);
                if (Math.random() < 0.34 * this.heatWasteMult) {
                  this.spawnWasteNear(org.x, org.y);
                }
              }
            }
          } else {
            org.heat = Math.max(0, org.heat - 7 * dt);
          }
          if (this.flags.autoErToGolgi && org.outputCount > 0) {
            const golgi = this.findBestTarget("golgi");
            if (golgi) this.tryRoute(org, golgi);
          }
        } else if (org.type === "golgi") {
          if (org.inputCount > 0 && org.outputCount < org.maxOutput) {
            if (this.atp >= 2) {
              const step = dt / org.processDuration * this.processSpeedMult * sludgeFactor;
              org.progress += step;
              this.atp = Math.max(0, this.atp - 2.5 * dt);
              org.heat = Math.min(100, org.heat + 6 * this.heatWasteMult * dt);
              if (org.progress >= 1) {
                org.progress = 0;
                org.inputCount -= 1;
                org.outputCount += 1;
                org.flashTimer = 0.25;
                this.spawnSparks(org.x, org.y, 16760386, 8, 85);
                const port = this.organelles.find((o) => o.type === "export_port");
                if (port) {
                  this.tryRoute(org, port);
                }
              }
            }
          } else {
            org.heat = Math.max(0, org.heat - 7 * dt);
          }
        } else if (org.type === "mitochondrion") {
          if (this.glucose >= 4 && this.oxygen >= 4 && this.atp < 195) {
            org.progress += dt / org.processDuration * sludgeFactor;
            org.heat = Math.min(100, org.heat + 5.2 * this.heatWasteMult * dt);
            if (org.progress >= 1) {
              org.progress = 0;
              this.glucose = Math.max(0, this.glucose - 4);
              this.oxygen = Math.max(0, this.oxygen - 4);
              const gain = Math.round(14 * this.mitoOutputMult);
              this.atp = Math.min(200, this.atp + gain);
              org.flashTimer = 0.22;
              this.spawnSparks(org.x, org.y, 16765516, 8, 80);
              if (Math.random() < 0.22 * this.heatWasteMult) {
                this.spawnWasteNear(org.x, org.y);
              }
            }
          } else {
            org.heat = Math.max(0, org.heat - 8 * dt);
          }
        } else if (org.type === "lysosome") {
          if (org.outputCount < org.maxOutput) {
            org.progress += dt / org.processDuration * sludgeFactor;
            if (org.progress >= 1) {
              org.progress = 0;
              org.outputCount += 1;
            }
          }
          org.heat = Math.max(0, org.heat - 8 * dt);
          if (this.flags.autoLysosome && org.outputCount > 0 && this.wastes.length > 0) {
            const w = this.findNearestWaste(org.x, org.y);
            if (w) this.dispatchEnzymeToWaste(org, w, 1);
          }
        }
        if (org.heat >= 100 && !org.jammed) {
          org.jammed = true;
          this.audio?.play("steam", { volume: 0.75 });
          this.showAlert(`${org.label} OVERHEATED \u2014 Tap to vent steam!`, "danger", 3);
        }
      }
      for (let i = this.packets.length - 1; i >= 0; i--) {
        const p = this.packets[i];
        p.t += p.speed * dt;
        if (p.t >= 1) {
          this.onPacketArrived(p);
          this.packets.splice(i, 1);
        }
      }
      if (this.health <= 0) {
        this.health = 0;
        this.screen = "gameover";
        this.gameOverReason = "Toxic cellular waste overwhelmed the organelles and stalled homeostasis.";
        if (this.score > this.bestScore) {
          this.bestScore = Math.floor(this.score);
          this.eventsBus.emit("bestScore", this.bestScore);
        }
        this.audio?.play("alarm", { volume: 0.8 });
        this.emitUIState();
      }
    }
    onPacketArrived(p) {
      if (p.kind === "mrna" && p.targetOrganelleId) {
        const dst = this.organelles.find((o) => o.id === p.targetOrganelleId);
        if (dst) {
          dst.inputCount = Math.min(dst.maxInput, dst.inputCount + 1);
          dst.flashTimer = 0.2;
          this.spawnSparks(dst.x, dst.y, 15231999, 8, 70);
        }
      } else if (p.kind === "protein" && p.targetOrganelleId) {
        const dst = this.organelles.find((o) => o.id === p.targetOrganelleId);
        if (dst) {
          dst.inputCount = Math.min(dst.maxInput, dst.inputCount + 1);
          dst.flashTimer = 0.2;
          this.spawnSparks(dst.x, dst.y, 4124927, 8, 70);
        }
      } else if (p.kind === "vesicle" && p.targetOrganelleId) {
        const dst = this.organelles.find((o) => o.id === p.targetOrganelleId);
        const px = dst ? dst.x : p.toX;
        const py = dst ? dst.y : p.toY;
        this.exportedInShift += 1;
        this.totalExported += 1;
        this.score += 100 + this.shift * 25;
        this.health = Math.min(100, this.health + 4);
        this.audio?.play("vesicle", { volume: 0.85, rate: 1.05 });
        this.spawnSparks(px, py, 16765516, 18, 130);
        this.spawnPopup(px - 20, py - 45, `EXPORTED! +${100 + this.shift * 25}`, "#ffe072");
        this.cameras.main.shake(90, 3e-3);
        if (this.exportedInShift >= this.shiftQuota) {
          this.onShiftComplete();
        }
      } else if (p.kind === "enzyme" && p.targetWasteId !== void 0) {
        this.damageWaste(p.targetWasteId, 1);
      }
    }
    onShiftComplete() {
      this.score += 150 * this.shift;
      if (this.score > this.bestScore) {
        this.bestScore = Math.floor(this.score);
        this.eventsBus.emit("bestScore", this.bestScore);
      }
      this.upgrades = buildUpgradeChoices(this.flags);
      this.screen = "upgrade";
      this.selectedOrgId = null;
      this.dragSourceId = null;
      this.audio?.play("upgrade", { volume: 0.9 });
      this.emitUIState();
    }
    updateMotes(dt) {
      for (let i = this.motes.length - 1; i >= 0; i--) {
        const m = this.motes[i];
        m.phase += dt * 3;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.x < 110 || m.x > WORLD_WIDTH - 110) m.vx *= -1;
        if (m.y < 120 || m.y > WORLD_HEIGHT - 110) m.vy *= -1;
        m.life -= dt;
        const vis = this.moteVisuals.get(m.id);
        if (vis) {
          vis.container.setPosition(m.x, m.y + Math.sin(m.phase) * 5);
          const alpha = m.life < 1.5 ? Math.max(0.15, m.life / 1.5) : 1;
          vis.container.setAlpha(alpha);
        }
        if (m.life <= 0) {
          this.motes.splice(i, 1);
          vis?.container.destroy();
          this.moteVisuals.delete(m.id);
        }
      }
    }
    updateSparks(dt) {
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.94;
        s.vy *= 0.94;
        s.life -= dt;
        if (s.life <= 0) this.sparks.splice(i, 1);
      }
    }
    renderDynamicLayers() {
      this.laneGfx.clear();
      const nuc = this.organelles.find((o) => o.type === "nucleus");
      const ers = this.organelles.filter((o) => o.type === "rough_er");
      const golgi = this.organelles.find((o) => o.type === "golgi");
      const port = this.organelles.find((o) => o.type === "export_port");
      if (nuc) {
        for (const er of ers) {
          this.drawLane(nuc.x, nuc.y, er.x, er.y, 14241279, this.flags.autoMrnaToEr);
        }
      }
      if (golgi) {
        for (const er of ers) {
          this.drawLane(er.x, er.y, golgi.x, golgi.y, 2877183, this.flags.autoErToGolgi);
        }
        if (port) {
          this.drawLane(golgi.x, golgi.y, port.x, port.y, 16755259, true);
        }
      }
      for (const org of this.organelles) {
        const vis = this.orgVisuals.get(org.id);
        if (!vis) continue;
        const breath = 1 + Math.sin(org.pulsePhase) * (org.powered ? 0.032 : 8e-3);
        vis.sprite.setScale(org.baseScale * breath);
        if (!org.powered) {
          vis.sprite.setAlpha(0.45);
          vis.glow.setAlpha(0.05);
        } else if (org.flashTimer > 0) {
          vis.sprite.setAlpha(1);
          vis.sprite.setTint(16777215).setTintMode(import_phaser.default.TintModes.FILL);
          vis.glow.setAlpha(0.32);
        } else {
          vis.sprite.setAlpha(1);
          vis.sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          vis.glow.setAlpha(org.sludged ? 0.25 : 0.14);
        }
        vis.glow.setFillStyle(org.jammed ? 16728128 : org.sludged ? 10170623 : org.color, vis.glow.alpha);
        if (org.type !== "export_port") {
          vis.pwrBg.setFillStyle(org.powered ? 672850 : 3874603, 0.92);
          vis.pwrBg.setStrokeStyle(1.5, org.powered ? 6221567 : 16739978, 0.85);
          vis.pwrText.setText(org.powered ? "PWR ON" : "OFF");
          vis.pwrText.setColor(org.powered ? "#7dffb2" : "#ff8ea6");
        }
        const g = vis.ringGfx;
        g.clear();
        const isSelected = this.selectedOrgId === org.id || this.dragSourceId === org.id;
        if (isSelected) {
          g.lineStyle(3.5, 16777215, 0.9);
          g.strokeCircle(0, 0, 72);
        }
        const activeSrcId = this.dragSourceId || this.selectedOrgId;
        if (activeSrcId && activeSrcId !== org.id) {
          const src = this.organelles.find((o) => o.id === activeSrcId);
          if (src && this.isValidRoutePair(src.type, org.type)) {
            const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * 8);
            g.lineStyle(4, 8257514, pulse);
            g.strokeCircle(0, 0, 75);
          }
        }
        g.lineStyle(4, 205357, 0.75);
        g.strokeCircle(0, 0, 64);
        if (org.progress > 0.01) {
          g.lineStyle(4.5, org.color, 0.95);
          g.beginPath();
          g.arc(0, 0, 64, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * org.progress, false);
          g.strokePath();
        }
        if (org.heat > 25) {
          const heatRatio = Math.min(1, org.heat / 100);
          g.lineStyle(3.5, org.jammed ? 16722773 : 16747576, 0.9);
          g.beginPath();
          g.arc(0, 0, 58, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * heatRatio, false);
          g.strokePath();
        }
        for (let i = 0; i < org.inputCount; i++) {
          const a = Math.PI - 0.55 + i * 0.34;
          g.fillStyle(org.type === "rough_er" ? 15231999 : 4124927, 1);
          g.fillCircle(Math.cos(a) * 64, Math.sin(a) * 64, 6);
          g.lineStyle(1.5, 204070, 1);
          g.strokeCircle(Math.cos(a) * 64, Math.sin(a) * 64, 6);
        }
        for (let i = 0; i < org.outputCount; i++) {
          const a = -0.55 + i * 0.34;
          const pipColor = org.type === "nucleus" ? 15231999 : org.type === "rough_er" ? 4124927 : org.type === "golgi" ? 16760386 : 7536473;
          g.fillStyle(pipColor, 1);
          g.fillCircle(Math.cos(a) * 64, Math.sin(a) * 64, 6.5);
          g.lineStyle(1.5, 204070, 1);
          g.strokeCircle(Math.cos(a) * 64, Math.sin(a) * 64, 6.5);
        }
        if (org.jammed) {
          vis.statusText.setText("OVERHEATED! TAP");
          vis.statusText.setColor("#ff7a92");
        } else if (!org.powered) {
          vis.statusText.setText("COOLING...");
          vis.statusText.setColor("#8bb8c2");
        } else if (org.sludged) {
          vis.statusText.setText("SLUDGED (-45%)");
          vis.statusText.setColor("#d88cff");
        } else if (org.type === "nucleus") {
          vis.statusText.setText(`mRNA: ${org.outputCount}/${org.maxOutput}`);
          vis.statusText.setColor("#f0a8ff");
        } else if (org.type === "rough_er") {
          vis.statusText.setText(`IN:${org.inputCount}  PRO:${org.outputCount}`);
          vis.statusText.setColor("#8ff3ff");
        } else if (org.type === "golgi") {
          vis.statusText.setText(`PKG:${org.inputCount}  VES:${org.outputCount}`);
          vis.statusText.setColor("#ffd080");
        } else if (org.type === "mitochondrion") {
          vis.statusText.setText("TAP FOR +ATP");
          vis.statusText.setColor("#ffe072");
        } else if (org.type === "lysosome") {
          vis.statusText.setText(`ENZYMES: ${org.outputCount}/${org.maxOutput}`);
          vis.statusText.setColor("#a6ff94");
        } else {
          vis.statusText.setText(`${this.exportedInShift}/${this.shiftQuota} SENT`);
          vis.statusText.setColor("#8cf7e8");
        }
      }
      for (const w of this.wastes) {
        const vis = this.wasteVisuals.get(w.id);
        if (!vis) continue;
        const wobble = 1 + Math.sin(this.elapsed * 4 + w.id) * 0.05;
        vis.sprite.setScale(w.scale * wobble);
        vis.aura.setScale(0.95 + Math.sin(this.elapsed * 3.5 + w.id) * 0.12);
        vis.hpGfx.clear();
        if (w.maxHp > 1) {
          for (let i = 0; i < w.maxHp; i++) {
            vis.hpGfx.fillStyle(i < w.hp ? 14247679 : 2232364, 1);
            vis.hpGfx.fillCircle(-8 + i * 16, 36, 4.5);
          }
        }
      }
      this.packetGfx.clear();
      for (const p of this.packets) {
        const u = 1 - p.t;
        const x = u * u * p.fromX + 2 * u * p.t * p.ctrlX + p.t * p.t * p.toX;
        const y = u * u * p.fromY + 2 * u * p.t * p.ctrlY + p.t * p.t * p.toY;
        this.packetGfx.fillStyle(p.color, 0.32);
        this.packetGfx.fillCircle(x, y, p.kind === "vesicle" ? 16 : 12);
        this.packetGfx.fillStyle(p.color, 1);
        this.packetGfx.fillCircle(x, y, p.kind === "vesicle" ? 9 : 6.5);
        this.packetGfx.fillStyle(16777215, 0.9);
        this.packetGfx.fillCircle(x - 2, y - 2, 3);
      }
      this.fxGfx.clear();
      for (const s of this.sparks) {
        const a = Math.max(0, s.life / s.maxLife);
        this.fxGfx.fillStyle(s.color, a);
        this.fxGfx.fillCircle(s.x, s.y, s.radius * (0.4 + 0.6 * a));
      }
      this.tetherGfx.clear();
      if (this.dragSourceId) {
        const src = this.organelles.find((o) => o.id === this.dragSourceId);
        if (src) {
          this.tetherGfx.lineStyle(5, src.color, 0.4);
          this.tetherGfx.lineBetween(src.x, src.y, this.pointerWorld.x, this.pointerWorld.y);
          this.tetherGfx.lineStyle(2.5, 16777215, 0.9);
          this.tetherGfx.lineBetween(src.x, src.y, this.pointerWorld.x, this.pointerWorld.y);
          this.tetherGfx.fillStyle(src.color, 0.85);
          this.tetherGfx.fillCircle(this.pointerWorld.x, this.pointerWorld.y, 8);
        }
      }
    }
    drawLane(x1, y1, x2, y2, color, automated) {
      this.laneGfx.lineStyle(automated ? 6 : 4, color, automated ? 0.48 : 0.3);
      this.laneGfx.lineBetween(x1, y1, x2, y2);
      const speed = automated ? 0.65 : 0.35;
      for (let k = 0; k < 2; k++) {
        const t = (this.elapsed * speed + k * 0.5) % 1;
        const px = x1 + (x2 - x1) * t;
        const py = y1 + (y2 - y1) * t;
        this.laneGfx.fillStyle(color, automated ? 0.92 : 0.65);
        this.laneGfx.fillCircle(px, py, automated ? 5 : 3.5);
      }
    }
    isValidRoutePair(src, dst) {
      return src === "nucleus" && dst === "rough_er" || src === "rough_er" && dst === "golgi" || src === "golgi" && dst === "export_port";
    }
    getUIState() {
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.bestScore,
        atp: this.atp,
        glucose: this.glucose,
        oxygen: this.oxygen,
        health: this.health,
        toxins: this.toxins,
        shift: this.shift,
        exportedInShift: this.exportedInShift,
        shiftQuota: this.shiftQuota,
        totalExported: this.totalExported,
        glycogenCooldown: this.glycogenCooldown,
        glycogenMaxCooldown: this.glycogenMaxCooldown,
        alertText: this.alertText,
        alertType: this.alertType,
        tipText: this.tipText,
        paused: this.paused,
        muted: this.audio ? this.audio.isMuted() : false,
        upgrades: this.upgrades,
        gameOverReason: this.gameOverReason
      };
    }
    emitUIState() {
      this.eventsBus.emit("state", this.getUIState());
    }
    getWasteCount() {
      return this.wastes.length;
    }
    getOrganelleCount() {
      return this.organelles.length;
    }
  };

  // src/ui.ts
  var CellUIController = class extends eventemitter3_default {
    uiLayer = document.getElementById("ui-layer");
    titleOverlay = document.getElementById("title-overlay");
    upgradeOverlay = document.getElementById("upgrade-overlay");
    legendOverlay = document.getElementById("legend-overlay");
    gameoverOverlay = document.getElementById("gameover-overlay");
    valAtp = document.getElementById("val-atp");
    valGlucose = document.getElementById("val-glucose");
    valOxygen = document.getElementById("val-oxygen");
    valToxins = document.getElementById("val-toxins");
    barHealth = document.getElementById("bar-health");
    valShift = document.getElementById("val-shift");
    valQuota = document.getElementById("val-quota");
    valScore = document.getElementById("val-score");
    alertBanner = document.getElementById("alert-banner");
    tipStrip = document.getElementById("tip-strip");
    glycogenBtn = document.getElementById("glycogen-btn");
    glycogenCd = document.getElementById("glycogen-cd");
    muteBtn = document.getElementById("btn-mute");
    legendBtn = document.getElementById("btn-legend");
    upgradeHeading = document.getElementById("upgrade-heading");
    upgradeSub = document.getElementById("upgrade-sub");
    upgradeGrid = document.getElementById("upgrade-grid");
    goShift = document.getElementById("go-shift");
    goExported = document.getElementById("go-exported");
    goScore = document.getElementById("go-score");
    goBest = document.getElementById("go-best");
    goReason = document.getElementById("gameover-reason");
    controlsCopy = document.getElementById("controls-copy");
    lastScreen = "";
    lastUpgradeSig = "";
    legendOpen = false;
    constructor() {
      super();
      this.bindEvents();
      this.updateDeviceCopy();
    }
    updateDeviceCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.controlsCopy.textContent = "Tap or drag between organelles to route molecules. Tap waste clumps to scrub toxins, tap steaming stations to vent heat, and tap drifting glucose/O\u2082 motes!";
      }
    }
    bindEvents() {
      const btnStart = document.getElementById("btn-start");
      const btnTitleGuide = document.getElementById("btn-title-guide");
      const btnCloseLegend = document.getElementById("btn-close-legend");
      const btnRestart = document.getElementById("btn-restart");
      btnStart.addEventListener("click", () => this.emit("start"));
      btnTitleGuide.addEventListener("click", () => this.setLegendOpen(true));
      this.legendBtn.addEventListener("click", () => this.setLegendOpen(!this.legendOpen));
      btnCloseLegend.addEventListener("click", () => this.setLegendOpen(false));
      btnRestart.addEventListener("click", () => this.emit("restart"));
      this.glycogenBtn.addEventListener("click", () => this.emit("glycogen"));
      this.muteBtn.addEventListener("click", () => this.emit("toggleMute"));
      window.addEventListener("keydown", (e) => {
        if (e.code === "Space" || e.code === "KeyG") {
          if (this.lastScreen === "playing" && !this.legendOpen) {
            e.preventDefault();
            this.emit("glycogen");
          }
        } else if (e.code === "Escape" && this.legendOpen) {
          this.setLegendOpen(false);
        }
      });
    }
    setReady() {
      const btnStart = document.getElementById("btn-start");
      if (btnStart) {
        btnStart.disabled = false;
        btnStart.textContent = "Launch Cell";
      }
    }
    setLegendOpen(open) {
      this.legendOpen = open;
      this.legendOverlay.classList.toggle("hidden", !open);
      this.emit("toggleLegend", open);
    }
    render(state) {
      if (state.screen !== this.lastScreen) {
        this.lastScreen = state.screen;
        this.uiLayer.classList.toggle("hud-hidden", state.screen === "title");
        this.titleOverlay.classList.toggle("hidden", state.screen !== "title");
        this.upgradeOverlay.classList.toggle("hidden", state.screen !== "upgrade");
        this.gameoverOverlay.classList.toggle("hidden", state.screen !== "gameover");
        if (state.screen !== "playing" && this.legendOpen) {
          this.legendOpen = false;
          this.legendOverlay.classList.add("hidden");
        }
      }
      this.valAtp.textContent = `${Math.floor(state.atp)}`;
      this.valGlucose.textContent = `${Math.floor(state.glucose)}`;
      this.valOxygen.textContent = `${Math.floor(state.oxygen)}`;
      this.valToxins.textContent = `Toxins ${Math.round(state.toxins)}%`;
      const hp = Math.max(0, Math.min(100, state.health));
      this.barHealth.style.width = `${hp}%`;
      this.barHealth.className = "bar-fill" + (hp < 35 ? " crit" : hp < 65 ? " warn" : "");
      this.valShift.textContent = `Shift ${state.shift}`;
      this.valQuota.textContent = `${state.exportedInShift} / ${state.shiftQuota} Proteins`;
      this.valScore.textContent = `${Math.floor(state.score)}`;
      this.muteBtn.textContent = state.muted ? "\u{1F507}" : "\u{1F50A}";
      if (state.alertText) {
        this.alertBanner.textContent = state.alertText;
        this.alertBanner.className = "visible" + (state.alertType === "info" ? " info" : "");
      } else {
        this.alertBanner.className = "";
      }
      if (state.tipText && this.tipStrip.textContent !== state.tipText) {
        this.tipStrip.textContent = state.tipText;
      }
      if (state.glycogenCooldown > 0.05) {
        this.glycogenBtn.disabled = true;
        this.glycogenCd.textContent = `${Math.ceil(state.glycogenCooldown)}s`;
      } else {
        this.glycogenBtn.disabled = false;
        this.glycogenCd.textContent = "READY";
      }
      if (state.screen === "upgrade") {
        const sig = `${state.shift}:${Math.floor(state.atp)}:${state.upgrades.map((u) => u.id).join(",")}`;
        if (sig !== this.lastUpgradeSig) {
          this.lastUpgradeSig = sig;
          this.renderUpgrades(state.shift, state.atp, state.upgrades);
        }
      }
      if (state.screen === "gameover") {
        this.goShift.textContent = `${state.shift}`;
        this.goExported.textContent = `${state.totalExported}`;
        this.goScore.textContent = `${Math.floor(state.score)}`;
        this.goBest.textContent = `${Math.floor(state.bestScore)}`;
        this.goReason.textContent = state.gameOverReason || "Cell homeostasis collapsed.";
      }
    }
    renderUpgrades(shift, atp, upgrades) {
      this.upgradeHeading.textContent = `SHIFT ${shift} COMPLETE!`;
      this.upgradeSub.textContent = `Available ATP: ${Math.floor(atp)} \u2014 Choose one cellular adaptation for Shift ${shift + 1}.`;
      this.upgradeGrid.innerHTML = "";
      upgrades.forEach((upg, idx) => {
        const canAfford = atp >= upg.atpCost;
        const card = document.createElement("button");
        card.type = "button";
        card.className = `upgrade-card cat-${upg.category}`;
        card.disabled = !canAfford;
        const catLabel = upg.category === "overclock" ? "Organelle Overclock" : upg.category === "pathway" ? "Specialized Pathway" : "Cellular Evolution";
        const costText = upg.atpCost > 0 ? canAfford ? `Cost: ${upg.atpCost} ATP` : `Needs ${upg.atpCost} ATP (Have ${Math.floor(atp)})` : "Free Adaptation";
        card.innerHTML = `
        <div>
          <span class="upg-badge">${catLabel}</span>
          <div class="upg-title">${upg.title}</div>
          <p class="upg-desc" style="margin-top:6px;">${upg.description}</p>
        </div>
        <div class="upg-cost">${costText}</div>
      `;
        card.addEventListener("click", () => {
          if (canAfford) {
            this.emit("selectUpgrade", idx);
          }
        });
        this.upgradeGrid.appendChild(card);
      });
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

  // src/audio.ts
  var CellAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.65,
        muteStorageKey: "cell_city_command_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_cell_city.mp3",
        atp: "assets/audio/sfx_atp.wav",
        vesicle: "assets/audio/sfx_vesicle.wav",
        mrna: "assets/audio/sfx_mrna.wav",
        alarm: "assets/audio/sfx_alarm.wav",
        scrub: "assets/audio/sfx_scrub.wav",
        upgrade: "assets/audio/sfx_upgrade.wav",
        steam: "assets/audio/sfx_steam.wav",
        mote: "assets/audio/sfx_mote.wav",
        click: "assets/audio/sfx_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.manager.unlock();
      this.manager.playSfx(key, {
        volume: opts?.volume ?? 0.72,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.06
      });
    }
    toggleMute() {
      this.manager.unlock();
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/main.ts
  var SAVE_KEY = "cell_city_command_v1";
  async function bootstrap() {
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {
      });
    }
    const audio = new CellAudio();
    void audio.preload();
    const saved = await loadState(SAVE_KEY, { bestScore: 0 });
    const ui = new CellUIController();
    const cellScene = new CellScene();
    cellScene.bindAudio(audio, saved.bestScore || 0);
    cellScene.eventsBus.on("ready", () => {
      ui.setReady();
    });
    cellScene.eventsBus.on("state", (uiState) => {
      ui.render(uiState);
    });
    cellScene.eventsBus.on("bestScore", (best) => {
      void saveState(SAVE_KEY, { bestScore: best });
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#031d26",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [cellScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    ui.on("start", () => cellScene.startGame());
    ui.on("restart", () => cellScene.restartGame());
    ui.on("glycogen", () => cellScene.triggerGlycogenReserve());
    ui.on("toggleMute", () => {
      audio.toggleMute();
      ui.render(cellScene.getUIState());
    });
    ui.on("toggleLegend", (open) => {
      audio.play("click");
      cellScene.setPaused(open);
    });
    ui.on("selectUpgrade", (idx) => cellScene.selectUpgrade(idx));
    window.game = {
      get state() {
        return {
          screen: cellScene.screen,
          score: Math.floor(cellScene.score),
          lives: Math.max(0, Math.ceil(cellScene.health / 25)),
          atp: Math.floor(cellScene.atp),
          glucose: Math.floor(cellScene.glucose),
          oxygen: Math.floor(cellScene.oxygen),
          health: Math.round(cellScene.health),
          toxins: Math.round(cellScene.toxins),
          shift: cellScene.shift,
          exportedInShift: cellScene.exportedInShift,
          shiftQuota: cellScene.shiftQuota,
          totalExported: cellScene.totalExported,
          wasteCount: cellScene.getWasteCount(),
          organelleCount: cellScene.getOrganelleCount(),
          player: { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 }
        };
      },
      sim(seconds) {
        const step = 1 / 60;
        let remaining = Math.max(0, seconds);
        while (remaining > 0) {
          const dt = Math.min(step, remaining);
          cellScene.stepSimulation(dt);
          remaining -= dt;
        }
      },
      pause() {
        cellScene.setPaused(true);
      },
      resume() {
        cellScene.setPaused(false);
      },
      startGame() {
        cellScene.startGame();
      },
      triggerGlycogen() {
        cellScene.triggerGlycogenReserve();
      },
      selectUpgrade(index) {
        cellScene.selectUpgrade(index);
      },
      restartGame() {
        cellScene.restartGame();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLURjRlFxeS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ2VsbFNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2NvbmZpZy50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBDZWxsU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9DZWxsU2NlbmUnO1xuaW1wb3J0IHsgQ2VsbFVJQ29udHJvbGxlciB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHsgQ2VsbEF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBXT1JMRF9XSURUSCwgV09STERfSEVJR0hUIH0gZnJvbSAnLi9jb25maWcnO1xuXG5pbnRlcmZhY2UgU2F2ZWRQcm9ncmVzcyB7XG4gIGJlc3RTY29yZTogbnVtYmVyO1xufVxuXG5jb25zdCBTQVZFX0tFWSA9ICdjZWxsX2NpdHlfY29tbWFuZF92MSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5LmNhdGNoKCgpID0+IHt9KTtcbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IENlbGxBdWRpbygpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFByb2dyZXNzPihTQVZFX0tFWSwgeyBiZXN0U2NvcmU6IDAgfSk7XG4gIGNvbnN0IHVpID0gbmV3IENlbGxVSUNvbnRyb2xsZXIoKTtcbiAgY29uc3QgY2VsbFNjZW5lID0gbmV3IENlbGxTY2VuZSgpO1xuICBjZWxsU2NlbmUuYmluZEF1ZGlvKGF1ZGlvLCBzYXZlZC5iZXN0U2NvcmUgfHwgMCk7XG5cbiAgLy8gV2lyZSBVSSA8LT4gU2NlbmUgZXZlbnRzIEJFRk9SRSBQaGFzZXIuR2FtZSBib290cyBzbyByZWFkeS9zdGF0ZSBldmVudHMgYXJlIG5ldmVyIG1pc3NlZFxuICBjZWxsU2NlbmUuZXZlbnRzQnVzLm9uKCdyZWFkeScsICgpID0+IHtcbiAgICB1aS5zZXRSZWFkeSgpO1xuICB9KTtcblxuICBjZWxsU2NlbmUuZXZlbnRzQnVzLm9uKCdzdGF0ZScsICh1aVN0YXRlKSA9PiB7XG4gICAgdWkucmVuZGVyKHVpU3RhdGUpO1xuICB9KTtcblxuICBjZWxsU2NlbmUuZXZlbnRzQnVzLm9uKCdiZXN0U2NvcmUnLCAoYmVzdDogbnVtYmVyKSA9PiB7XG4gICAgdm9pZCBzYXZlU3RhdGU8U2F2ZWRQcm9ncmVzcz4oU0FWRV9LRVksIHsgYmVzdFNjb3JlOiBiZXN0IH0pO1xuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzAzMWQyNicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtjZWxsU2NlbmVdLFxuICB9KTtcblxuICAvLyBXZWJHTCBjb250ZXh0IGxvc3MgcmVzaWxpZW5jZVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICB1aS5vbignc3RhcnQnLCAoKSA9PiBjZWxsU2NlbmUuc3RhcnRHYW1lKCkpO1xuICB1aS5vbigncmVzdGFydCcsICgpID0+IGNlbGxTY2VuZS5yZXN0YXJ0R2FtZSgpKTtcbiAgdWkub24oJ2dseWNvZ2VuJywgKCkgPT4gY2VsbFNjZW5lLnRyaWdnZXJHbHljb2dlblJlc2VydmUoKSk7XG4gIHVpLm9uKCd0b2dnbGVNdXRlJywgKCkgPT4ge1xuICAgIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB1aS5yZW5kZXIoY2VsbFNjZW5lLmdldFVJU3RhdGUoKSk7XG4gIH0pO1xuICB1aS5vbigndG9nZ2xlTGVnZW5kJywgKG9wZW46IGJvb2xlYW4pID0+IHtcbiAgICBhdWRpby5wbGF5KCdjbGljaycpO1xuICAgIGNlbGxTY2VuZS5zZXRQYXVzZWQob3Blbik7XG4gIH0pO1xuICB1aS5vbignc2VsZWN0VXBncmFkZScsIChpZHg6IG51bWJlcikgPT4gY2VsbFNjZW5lLnNlbGVjdFVwZ3JhZGUoaWR4KSk7XG5cbiAgLy8gUmVnaXN0ZXIgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBjZWxsU2NlbmUuc2NyZWVuLFxuICAgICAgICBzY29yZTogTWF0aC5mbG9vcihjZWxsU2NlbmUuc2NvcmUpLFxuICAgICAgICBsaXZlczogTWF0aC5tYXgoMCwgTWF0aC5jZWlsKGNlbGxTY2VuZS5oZWFsdGggLyAyNSkpLFxuICAgICAgICBhdHA6IE1hdGguZmxvb3IoY2VsbFNjZW5lLmF0cCksXG4gICAgICAgIGdsdWNvc2U6IE1hdGguZmxvb3IoY2VsbFNjZW5lLmdsdWNvc2UpLFxuICAgICAgICBveHlnZW46IE1hdGguZmxvb3IoY2VsbFNjZW5lLm94eWdlbiksXG4gICAgICAgIGhlYWx0aDogTWF0aC5yb3VuZChjZWxsU2NlbmUuaGVhbHRoKSxcbiAgICAgICAgdG94aW5zOiBNYXRoLnJvdW5kKGNlbGxTY2VuZS50b3hpbnMpLFxuICAgICAgICBzaGlmdDogY2VsbFNjZW5lLnNoaWZ0LFxuICAgICAgICBleHBvcnRlZEluU2hpZnQ6IGNlbGxTY2VuZS5leHBvcnRlZEluU2hpZnQsXG4gICAgICAgIHNoaWZ0UXVvdGE6IGNlbGxTY2VuZS5zaGlmdFF1b3RhLFxuICAgICAgICB0b3RhbEV4cG9ydGVkOiBjZWxsU2NlbmUudG90YWxFeHBvcnRlZCxcbiAgICAgICAgd2FzdGVDb3VudDogY2VsbFNjZW5lLmdldFdhc3RlQ291bnQoKSxcbiAgICAgICAgb3JnYW5lbGxlQ291bnQ6IGNlbGxTY2VuZS5nZXRPcmdhbmVsbGVDb3VudCgpLFxuICAgICAgICBwbGF5ZXI6IHsgeDogV09STERfV0lEVEggLyAyLCB5OiBXT1JMRF9IRUlHSFQgLyAyIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICAgIHdoaWxlIChyZW1haW5pbmcgPiAwKSB7XG4gICAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtYWluaW5nKTtcbiAgICAgICAgY2VsbFNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBjZWxsU2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgY2VsbFNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBjZWxsU2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyR2x5Y29nZW4oKSB7XG4gICAgICBjZWxsU2NlbmUudHJpZ2dlckdseWNvZ2VuUmVzZXJ2ZSgpO1xuICAgIH0sXG4gICAgc2VsZWN0VXBncmFkZShpbmRleDogbnVtYmVyKSB7XG4gICAgICBjZWxsU2NlbmUuc2VsZWN0VXBncmFkZShpbmRleCk7XG4gICAgfSxcbiAgICByZXN0YXJ0R2FtZSgpIHtcbiAgICAgIGNlbGxTY2VuZS5yZXN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIFdPUkxEX1dJRFRILFxuICBXT1JMRF9IRUlHSFQsXG4gIElOSVRJQUxfT1JHQU5FTExFUyxcbiAgRVhUUkFfRVZPTFVUSU9OX1NMT1RTLFxuICBPUkdBTkVMTEVfQkFTRV9TQ0FMRSxcbiAgT1JHQU5FTExFX0NPTE9SUyxcbiAgT1JHQU5FTExFX1NQUklURV9LRVksXG4gIGdldFNoaWZ0R29hbCxcbiAgYnVpbGRVcGdyYWRlQ2hvaWNlcyxcbiAgVXBncmFkZUZsYWdzLFxufSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHtcbiAgQ2VsbFVJU3RhdGUsXG4gIE1vdGVFbnRpdHksXG4gIE9yZ2FuZWxsZUVudGl0eSxcbiAgT3JnYW5lbGxlVHlwZSxcbiAgUGFja2V0RW50aXR5LFxuICBQYWNrZXRLaW5kLFxuICBTY3JlZW5TdGF0ZSxcbiAgVXBncmFkZU9wdGlvbixcbiAgV2FzdGVFbnRpdHksXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IENlbGxBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcblxuaW50ZXJmYWNlIE9yZ2FuZWxsZVZpc3VhbCB7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGdsb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHJpbmdHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbGFiZWxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3RhdHVzVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHB3ckJnOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwd3JUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIFdhc3RlVmlzdWFsIHtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYXVyYTogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgaHBHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbn1cblxuaW50ZXJmYWNlIE1vdGVWaXN1YWwge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIG91dGVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBpbm5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5pbnRlcmZhY2UgUGFydGljbGVTcGFyayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBDZWxsU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgcmVhZG9ubHkgZXZlbnRzQnVzID0gbmV3IEV2ZW50RW1pdHRlcigpO1xuICBwcml2YXRlIGF1ZGlvITogQ2VsbEF1ZGlvO1xuXG4gIC8vIEdhbWUgU3RhdGVcbiAgcHVibGljIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgYmVzdFNjb3JlID0gMDtcbiAgcHVibGljIGF0cCA9IDY1O1xuICBwdWJsaWMgZ2x1Y29zZSA9IDU1O1xuICBwdWJsaWMgb3h5Z2VuID0gNTU7XG4gIHB1YmxpYyBoZWFsdGggPSAxMDA7XG4gIHB1YmxpYyB0b3hpbnMgPSAwO1xuICBwdWJsaWMgc2hpZnQgPSAxO1xuICBwdWJsaWMgZXhwb3J0ZWRJblNoaWZ0ID0gMDtcbiAgcHVibGljIHNoaWZ0UXVvdGEgPSA0O1xuICBwdWJsaWMgdG90YWxFeHBvcnRlZCA9IDA7XG4gIHB1YmxpYyBnbHljb2dlbkNvb2xkb3duID0gMDtcbiAgcHVibGljIHJlYWRvbmx5IGdseWNvZ2VuTWF4Q29vbGRvd24gPSAxODtcbiAgcHVibGljIHBhdXNlZCA9IGZhbHNlO1xuICBwdWJsaWMgZ2FtZU92ZXJSZWFzb24gPSAnJztcbiAgcHVibGljIHVwZ3JhZGVzOiBVcGdyYWRlT3B0aW9uW10gPSBbXTtcblxuICAvLyBVcGdyYWRlIGZsYWdzICYgbW9kaWZpZXJzXG4gIHByaXZhdGUgZmxhZ3M6IFVwZ3JhZGVGbGFncyA9IHtcbiAgICBhdXRvTXJuYVRvRXI6IGZhbHNlLFxuICAgIGF1dG9FclRvR29sZ2k6IGZhbHNlLFxuICAgIGF1dG9MeXNvc29tZTogZmFsc2UsXG4gICAgaGFzTWl0bzI6IGZhbHNlLFxuICAgIGhhc0VyMjogZmFsc2UsXG4gICAgaGFzTHlzbzI6IGZhbHNlLFxuICAgIG92ZXJjbG9ja0NvdW50OiAwLFxuICAgIGdvbGdpQ2FwYWNpdHlMZXZlbDogMCxcbiAgfTtcbiAgcHJpdmF0ZSBwcm9jZXNzU3BlZWRNdWx0ID0gMS4wO1xuICBwcml2YXRlIG1pdG9PdXRwdXRNdWx0ID0gMS4wO1xuICBwcml2YXRlIGhlYXRXYXN0ZU11bHQgPSAxLjA7XG4gIHByaXZhdGUgcGFja2V0U3BlZWRNdWx0ID0gMS4wO1xuXG4gIC8vIEVudGl0aWVzXG4gIHByaXZhdGUgb3JnYW5lbGxlczogT3JnYW5lbGxlRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBwYWNrZXRzOiBQYWNrZXRFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIHdhc3RlczogV2FzdGVFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIG1vdGVzOiBNb3RlRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IFBhcnRpY2xlU3BhcmtbXSA9IFtdO1xuICBwcml2YXRlIG5leHRJZCA9IDE7XG5cbiAgLy8gVGltZXJzXG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgbW90ZVNwYXduVGltZXIgPSAxLjg7XG4gIHByaXZhdGUgcGFzc2l2ZVdhc3RlVGltZXIgPSAxMTtcbiAgcHJpdmF0ZSBhbGFybUNvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBhbGVydFRleHQgPSAnJztcbiAgcHJpdmF0ZSBhbGVydFR5cGU6ICdkYW5nZXInIHwgJ2luZm8nIHwgJycgPSAnJztcbiAgcHJpdmF0ZSBhbGVydFRpbWVyID0gMDtcbiAgcHJpdmF0ZSB0aXBUZXh0ID1cbiAgICAnUm91dGU6IE51Y2xldXMgKG1STkEpIFx1MjE5MiBSb3VnaCBFUiAoUHJvdGVpbikgXHUyMTkyIEdvbGdpIChWZXNpY2xlKSBcdTIxOTIgTWVtYnJhbmUuIENsaWNrIE1pdG9jaG9uZHJpYSBmb3IgQVRQISc7XG4gIHByaXZhdGUgdWlFbWl0QWNjdW0gPSAwO1xuXG4gIC8vIEludGVyYWN0aW9uIHN0YXRlXG4gIHByaXZhdGUgc2VsZWN0ZWRPcmdJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1NvdXJjZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwb2ludGVyV29ybGQgPSB7IHg6IFdPUkxEX1dJRFRIIC8gMiwgeTogV09STERfSEVJR0hUIC8gMiB9O1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGFuZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwYWNrZXRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGV0aGVyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG9yZ1Zpc3VhbHMgPSBuZXcgTWFwPHN0cmluZywgT3JnYW5lbGxlVmlzdWFsPigpO1xuICBwcml2YXRlIHdhc3RlVmlzdWFscyA9IG5ldyBNYXA8bnVtYmVyLCBXYXN0ZVZpc3VhbD4oKTtcbiAgcHJpdmF0ZSBtb3RlVmlzdWFscyA9IG5ldyBNYXA8bnVtYmVyLCBNb3RlVmlzdWFsPigpO1xuXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBzY2VuZVJlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgcGVuZGluZ1N0YXJ0ID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdDZWxsU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGJpbmRBdWRpbyhhdWRpbzogQ2VsbEF1ZGlvLCBiZXN0U2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmJlc3RTY29yZSA9IGJlc3RTY29yZTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY3l0b3BsYXNtX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jeXRvcGxhc21fYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvcmdfbnVjbGV1cycsICdhc3NldHMvc3ByaXRlcy9udWNsZXVzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb3JnX3JvdWdoX2VyJywgJ2Fzc2V0cy9zcHJpdGVzL3JvdWdoX2VyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb3JnX2dvbGdpJywgJ2Fzc2V0cy9zcHJpdGVzL2dvbGdpLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb3JnX21pdG9jaG9uZHJpb24nLCAnYXNzZXRzL3Nwcml0ZXMvbWl0b2Nob25kcmlvbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ29yZ19seXNvc29tZScsICdhc3NldHMvc3ByaXRlcy9seXNvc29tZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ29yZ19leHBvcnRfcG9ydCcsICdhc3NldHMvc3ByaXRlcy9leHBvcnRfcG9ydC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dhc3RlX3NsdWRnZScsICdhc3NldHMvc3ByaXRlcy93YXN0ZV9zbHVkZ2UucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2NlbmVSZWFkeSA9IHRydWU7XG4gICAgdGhpcy5yZXNldEludGVybmFsU3RhdGUoJ3RpdGxlJyk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGltYWdlIGNlbnRlcmVkIGF0IHdvcmxkIGNlbnRlclxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKFdPUkxEX1dJRFRIIC8gMiwgV09STERfSEVJR0hUIC8gMiwgJ2N5dG9wbGFzbV9iZycpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXREZXB0aCgwKTtcblxuICAgIC8vIEdyYXBoaWNzIGxheWVyc1xuICAgIHRoaXMubGFuZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5wYWNrZXRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI0KTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzMik7XG4gICAgdGhpcy50ZXRoZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDM1KTtcblxuICAgIHRoaXMuc3Bhd25Jbml0aWFsT3JnYW5lbGxlcygpO1xuICAgIC8vIFNlZWQgYSBmZXcgYW1iaWVudCBkcmlmdGluZyBtb3RlcyByaWdodCBhd2F5IHNvIHRpdGxlIHNjcmVlbiBsb29rcyBhbGl2ZVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICB0aGlzLnNwYXduTW90ZSh0cnVlKTtcbiAgICB9XG5cbiAgICB0aGlzLnNldHVwUG9pbnRlcklucHV0KCk7XG5cbiAgICB0aGlzLmxheW91dFZpZXdwb3J0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0Vmlld3BvcnQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZVJlYWR5ID0gZmFsc2U7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdyZWFkeScpO1xuICAgIGlmICh0aGlzLnBlbmRpbmdTdGFydCkge1xuICAgICAgdGhpcy5wZW5kaW5nU3RhcnQgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdFVJU3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlc2V0SW50ZXJuYWxTdGF0ZSh0YXJnZXRTY3JlZW46IFNjcmVlblN0YXRlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSB0YXJnZXRTY3JlZW47XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5hdHAgPSA2NTtcbiAgICB0aGlzLmdsdWNvc2UgPSA1NTtcbiAgICB0aGlzLm94eWdlbiA9IDU1O1xuICAgIHRoaXMuaGVhbHRoID0gMTAwO1xuICAgIHRoaXMudG94aW5zID0gMDtcbiAgICB0aGlzLnNoaWZ0ID0gMTtcbiAgICB0aGlzLmV4cG9ydGVkSW5TaGlmdCA9IDA7XG4gICAgdGhpcy5zaGlmdFF1b3RhID0gZ2V0U2hpZnRHb2FsKDEpLnByb3RlaW5RdW90YTtcbiAgICB0aGlzLnRvdGFsRXhwb3J0ZWQgPSAwO1xuICAgIHRoaXMuZ2x5Y29nZW5Db29sZG93biA9IDA7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmdhbWVPdmVyUmVhc29uID0gJyc7XG4gICAgdGhpcy51cGdyYWRlcyA9IFtdO1xuXG4gICAgdGhpcy5mbGFncyA9IHtcbiAgICAgIGF1dG9Ncm5hVG9FcjogZmFsc2UsXG4gICAgICBhdXRvRXJUb0dvbGdpOiBmYWxzZSxcbiAgICAgIGF1dG9MeXNvc29tZTogZmFsc2UsXG4gICAgICBoYXNNaXRvMjogZmFsc2UsXG4gICAgICBoYXNFcjI6IGZhbHNlLFxuICAgICAgaGFzTHlzbzI6IGZhbHNlLFxuICAgICAgb3ZlcmNsb2NrQ291bnQ6IDAsXG4gICAgICBnb2xnaUNhcGFjaXR5TGV2ZWw6IDAsXG4gICAgfTtcbiAgICB0aGlzLnByb2Nlc3NTcGVlZE11bHQgPSAxLjA7XG4gICAgdGhpcy5taXRvT3V0cHV0TXVsdCA9IDEuMDtcbiAgICB0aGlzLmhlYXRXYXN0ZU11bHQgPSAxLjA7XG4gICAgdGhpcy5wYWNrZXRTcGVlZE11bHQgPSAxLjA7XG5cbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMubW90ZVNwYXduVGltZXIgPSAyLjA7XG4gICAgdGhpcy5wYXNzaXZlV2FzdGVUaW1lciA9IDEwLjA7XG4gICAgdGhpcy5hbGFybUNvb2xkb3duID0gMDtcbiAgICB0aGlzLmFsZXJ0VGV4dCA9ICcnO1xuICAgIHRoaXMuYWxlcnRUeXBlID0gJyc7XG4gICAgdGhpcy5hbGVydFRpbWVyID0gMDtcbiAgICB0aGlzLnNlbGVjdGVkT3JnSWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ1NvdXJjZUlkID0gbnVsbDtcblxuICAgIHRoaXMub3JnYW5lbGxlcyA9IFtdO1xuICAgIHRoaXMucGFja2V0cyA9IFtdO1xuICAgIHRoaXMud2FzdGVzID0gW107XG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5uZXh0SWQgPSAxO1xuXG4gICAgdGhpcy5vcmdWaXN1YWxzLmZvckVhY2goKHYpID0+IHYuY29udGFpbmVyLmRlc3Ryb3koKSk7XG4gICAgdGhpcy5vcmdWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy53YXN0ZVZpc3VhbHMuZm9yRWFjaCgodikgPT4gdi5jb250YWluZXIuZGVzdHJveSgpKTtcbiAgICB0aGlzLndhc3RlVmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMubW90ZVZpc3VhbHMuZm9yRWFjaCgodikgPT4gdi5jb250YWluZXIuZGVzdHJveSgpKTtcbiAgICB0aGlzLm1vdGVWaXN1YWxzLmNsZWFyKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zY2VuZVJlYWR5KSB7XG4gICAgICB0aGlzLnBlbmRpbmdTdGFydCA9IHRydWU7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnY2xpY2snKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMucmVzdGFydEdhbWUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAvLyBHaXZlIE51Y2xldXMgMSByZWFkeSBtUk5BIGltbWVkaWF0ZWx5IHNvIHBsYXllciBjYW4gcm91dGUgcmlnaHQgYXdheSFcbiAgICBjb25zdCBudWMgPSB0aGlzLm9yZ2FuZWxsZXMuZmluZCgobykgPT4gby50eXBlID09PSAnbnVjbGV1cycpO1xuICAgIGlmIChudWMgJiYgbnVjLm91dHB1dENvdW50ID09PSAwKSBudWMub3V0cHV0Q291bnQgPSAxO1xuICAgIHRoaXMuc2hvd0FsZXJ0KCdTSElGVCAxIFNUQVJURUQgXHUyMDE0IFJvdXRlIG1STkEgZnJvbSBOdWNsZXVzIFx1MjE5MiBSb3VnaCBFUiBcdTIxOTIgR29sZ2khJywgJ2luZm8nLCA0LjUpO1xuICAgIHRoaXMuZW1pdFVJU3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5yZXNldEludGVybmFsU3RhdGUoJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnNwYXduSW5pdGlhbE9yZ2FuZWxsZXMoKTtcbiAgICBjb25zdCBudWMgPSB0aGlzLm9yZ2FuZWxsZXMuZmluZCgobykgPT4gby50eXBlID09PSAnbnVjbGV1cycpO1xuICAgIGlmIChudWMpIG51Yy5vdXRwdXRDb3VudCA9IDE7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHRoaXMuc3Bhd25Nb3RlKHRydWUpO1xuICAgIHRoaXMuc2hvd0FsZXJ0KCdTSElGVCAxIFNUQVJURUQgXHUyMDE0IFJvdXRlIG1STkEgZnJvbSBOdWNsZXVzIFx1MjE5MiBSb3VnaCBFUiBcdTIxOTIgR29sZ2khJywgJ2luZm8nLCA0LjUpO1xuICAgIHRoaXMuZW1pdFVJU3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgICB0aGlzLmVtaXRVSVN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckdseWNvZ2VuUmVzZXJ2ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCB8fCB0aGlzLmdseWNvZ2VuQ29vbGRvd24gPiAwKSByZXR1cm47XG4gICAgdGhpcy5nbHljb2dlbkNvb2xkb3duID0gdGhpcy5nbHljb2dlbk1heENvb2xkb3duO1xuICAgIHRoaXMuYXRwID0gTWF0aC5taW4oMjAwLCB0aGlzLmF0cCArIDQ1KTtcbiAgICB0aGlzLmdsdWNvc2UgPSBNYXRoLm1pbigxMjAsIHRoaXMuZ2x1Y29zZSArIDE4KTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdhdHAnLCB7IHZvbHVtZTogMC45LCByYXRlOiAxLjA1IH0pO1xuICAgIHRoaXMuc3Bhd25TcGFya3MoV09STERfV0lEVEggLyAyLCBXT1JMRF9IRUlHSFQgLyAyLCAweGZmZDg0ZCwgMjYsIDE3MCk7XG4gICAgdGhpcy5zcGF3blBvcHVwKFdPUkxEX1dJRFRIIC8gMiwgV09STERfSEVJR0hUIC8gMiAtIDIwLCAnKzQ1IEFUUCAgKzE4IEdMVUNPU0UnLCAnI2ZmZTA3MicpO1xuICAgIHRoaXMuc2hvd0FsZXJ0KCdHTFlDT0dFTiBSRVNFUlZFIEFDVElWQVRFRCEnLCAnaW5mbycsIDIuNCk7XG4gICAgdGhpcy5lbWl0VUlTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFVwZ3JhZGUoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3VwZ3JhZGUnKSByZXR1cm47XG4gICAgY29uc3QgdXBnID0gdGhpcy51cGdyYWRlc1tpbmRleF07XG4gICAgaWYgKCF1cGcgfHwgdGhpcy5hdHAgPCB1cGcuYXRwQ29zdCkgcmV0dXJuO1xuXG4gICAgdGhpcy5hdHAgLT0gdXBnLmF0cENvc3Q7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgndXBncmFkZScsIHsgdm9sdW1lOiAwLjg1IH0pO1xuXG4gICAgc3dpdGNoICh1cGcuaWQpIHtcbiAgICAgIGNhc2UgJ292ZXJjbG9ja19yaWJvc29tZXMnOlxuICAgICAgICB0aGlzLmZsYWdzLm92ZXJjbG9ja0NvdW50ICs9IDE7XG4gICAgICAgIHRoaXMucHJvY2Vzc1NwZWVkTXVsdCAqPSAxLjM1O1xuICAgICAgICB0aGlzLmhlYXRXYXN0ZU11bHQgKj0gMS4yNTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdvdmVyY2xvY2tfY3Jpc3RhZSc6XG4gICAgICAgIHRoaXMuZmxhZ3Mub3ZlcmNsb2NrQ291bnQgKz0gMTtcbiAgICAgICAgdGhpcy5taXRvT3V0cHV0TXVsdCAqPSAxLjQ7XG4gICAgICAgIHRoaXMuaGVhdFdhc3RlTXVsdCAqPSAxLjIyO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3BhdGh3YXlfbXJuYV9lcic6XG4gICAgICAgIHRoaXMuZmxhZ3MuYXV0b01ybmFUb0VyID0gdHJ1ZTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdwYXRod2F5X2VyX2dvbGdpJzpcbiAgICAgICAgdGhpcy5mbGFncy5hdXRvRXJUb0dvbGdpID0gdHJ1ZTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdwYXRod2F5X2F1dG9fbHlzbyc6XG4gICAgICAgIHRoaXMuZmxhZ3MuYXV0b0x5c29zb21lID0gdHJ1ZTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdwYXRod2F5X3JhcGlkX2Zsb3cnOlxuICAgICAgICB0aGlzLnBhY2tldFNwZWVkTXVsdCAqPSAxLjQ7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnZXZvbHZlX21pdG8yJzpcbiAgICAgICAgdGhpcy5mbGFncy5oYXNNaXRvMiA9IHRydWU7XG4gICAgICAgIHRoaXMuYWRkT3JnYW5lbGxlKEVYVFJBX0VWT0xVVElPTl9TTE9UUy5taXRvXzIpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2V2b2x2ZV9lcjInOlxuICAgICAgICB0aGlzLmZsYWdzLmhhc0VyMiA9IHRydWU7XG4gICAgICAgIHRoaXMuYWRkT3JnYW5lbGxlKEVYVFJBX0VWT0xVVElPTl9TTE9UUy5yb3VnaF9lcl8yKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdldm9sdmVfbHlzbzInOlxuICAgICAgICB0aGlzLmZsYWdzLmhhc0x5c28yID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hZGRPcmdhbmVsbGUoRVhUUkFfRVZPTFVUSU9OX1NMT1RTLmx5c29fMik7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnZXZvbHZlX21lbWJyYW5lX2Jvb3N0JzpcbiAgICAgICAgdGhpcy5oZWFsdGggPSBNYXRoLm1pbigxMDAsIHRoaXMuaGVhbHRoICsgMzUpO1xuICAgICAgICB0aGlzLmNsZWFyQWxsV2FzdGUoKTtcbiAgICAgICAgdGhpcy5mbGFncy5nb2xnaUNhcGFjaXR5TGV2ZWwgKz0gMTtcbiAgICAgICAgdGhpcy5vcmdhbmVsbGVzXG4gICAgICAgICAgLmZpbHRlcigobykgPT4gby50eXBlID09PSAnZ29sZ2knKVxuICAgICAgICAgIC5mb3JFYWNoKChnKSA9PiB7XG4gICAgICAgICAgICBnLm1heElucHV0ICs9IDI7XG4gICAgICAgICAgICBnLm1heE91dHB1dCArPSAyO1xuICAgICAgICAgIH0pO1xuICAgICAgICBicmVhaztcbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIHRvIG5leHQgc2hpZnRcbiAgICB0aGlzLnNoaWZ0ICs9IDE7XG4gICAgdGhpcy5leHBvcnRlZEluU2hpZnQgPSAwO1xuICAgIHRoaXMuc2hpZnRRdW90YSA9IGdldFNoaWZ0R29hbCh0aGlzLnNoaWZ0KS5wcm90ZWluUXVvdGE7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy51cGdyYWRlcyA9IFtdO1xuICAgIHRoaXMuZ2x1Y29zZSA9IE1hdGgubWluKDEyMCwgdGhpcy5nbHVjb3NlICsgMjApO1xuICAgIHRoaXMub3h5Z2VuID0gTWF0aC5taW4oMTIwLCB0aGlzLm94eWdlbiArIDIwKTtcbiAgICB0aGlzLmhlYWx0aCA9IE1hdGgubWluKDEwMCwgdGhpcy5oZWFsdGggKyAxNSk7XG5cbiAgICB0aGlzLnNob3dBbGVydChgU0hJRlQgJHt0aGlzLnNoaWZ0fSBcdTIwMTQgRXhwb3J0ICR7dGhpcy5zaGlmdFF1b3RhfSBQcm90ZWlucyFgLCAnaW5mbycsIDQuMCk7XG4gICAgdGhpcy5lbWl0VUlTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckFsbFdhc3RlKCk6IHZvaWQge1xuICAgIHRoaXMud2FzdGVzLmZvckVhY2goKHcpID0+IHtcbiAgICAgIHRoaXMuc3Bhd25TcGFya3Mody54LCB3LnksIDB4OGRmZjZiLCAxMiwgOTApO1xuICAgICAgdGhpcy53YXN0ZVZpc3VhbHMuZ2V0KHcuaWQpPy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgICAgdGhpcy53YXN0ZVZpc3VhbHMuZGVsZXRlKHcuaWQpO1xuICAgIH0pO1xuICAgIHRoaXMud2FzdGVzID0gW107XG4gICAgdGhpcy50b3hpbnMgPSAwO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRWaWV3cG9ydCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGlmICghY2FtIHx8IHdpZHRoIDw9IDAgfHwgaGVpZ2h0IDw9IDApIHJldHVybjtcblxuICAgIGNhbS5zZXRWaWV3cG9ydCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIFJlc2VydmUgZ2VudGxlIGJyZWF0aGluZyByb29tIGZvciB0b3AvYm90dG9tIEhVRCBiYXJzIHdoaWxlIGtlZXBpbmcgb3JnYW5lbGxlcyBsYXJnZVxuICAgIGNvbnN0IGh1ZFJlc2VydmVZID0gaGVpZ2h0IDwgNTAwID8gMC4wOSA6IDAuMDk1O1xuICAgIGNvbnN0IGF2YWlsVyA9IHdpZHRoICogMC45ODtcbiAgICBjb25zdCBhdmFpbEggPSBoZWlnaHQgKiAoMSAtIGh1ZFJlc2VydmVZICogMik7XG4gICAgY29uc3Qgem9vbSA9IE1hdGgubWluKGF2YWlsVyAvIFdPUkxEX1dJRFRILCBhdmFpbEggLyBXT1JMRF9IRUlHSFQpO1xuXG4gICAgY2FtLnNldFpvb20oem9vbSk7XG4gICAgY2FtLmNlbnRlck9uKFdPUkxEX1dJRFRIIC8gMiwgV09STERfSEVJR0hUIC8gMik7XG5cbiAgICAvLyBTY2FsZSBiYWNrZ3JvdW5kIHRvIGFsd2F5cyBjb3ZlciB0aGUgZW50aXJlIHZpZXdwb3J0IGNsZWFubHkgd2l0aCB6ZXJvIGRhcmsgbGV0dGVyYm94IGJhcnNcbiAgICBpZiAodGhpcy5iZ0ltYWdlKSB7XG4gICAgICBjb25zdCB2aXNpYmxlVyA9IHdpZHRoIC8gem9vbTtcbiAgICAgIGNvbnN0IHZpc2libGVIID0gaGVpZ2h0IC8gem9vbTtcbiAgICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh2aXNpYmxlVyAvIHRoaXMuYmdJbWFnZS53aWR0aCwgdmlzaWJsZUggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0KSAqIDEuMDM7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24oV09STERfV0lEVEggLyAyLCBXT1JMRF9IRUlHSFQgLyAyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduSW5pdGlhbE9yZ2FuZWxsZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBkZWYgb2YgSU5JVElBTF9PUkdBTkVMTEVTKSB7XG4gICAgICB0aGlzLmFkZE9yZ2FuZWxsZShkZWYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWRkT3JnYW5lbGxlKGRlZjoge1xuICAgIGlkOiBzdHJpbmc7XG4gICAgdHlwZTogT3JnYW5lbGxlVHlwZTtcbiAgICBsYWJlbDogc3RyaW5nO1xuICAgIHg6IG51bWJlcjtcbiAgICB5OiBudW1iZXI7XG4gICAgcHJvY2Vzc0R1cmF0aW9uOiBudW1iZXI7XG4gICAgbWF4SW5wdXQ6IG51bWJlcjtcbiAgICBtYXhPdXRwdXQ6IG51bWJlcjtcbiAgfSk6IHZvaWQge1xuICAgIGNvbnN0IG9yZzogT3JnYW5lbGxlRW50aXR5ID0ge1xuICAgICAgaWQ6IGRlZi5pZCxcbiAgICAgIHR5cGU6IGRlZi50eXBlLFxuICAgICAgbGFiZWw6IGRlZi5sYWJlbCxcbiAgICAgIHg6IGRlZi54LFxuICAgICAgeTogZGVmLnksXG4gICAgICBiYXNlU2NhbGU6IE9SR0FORUxMRV9CQVNFX1NDQUxFW2RlZi50eXBlXSxcbiAgICAgIGNvbG9yOiBPUkdBTkVMTEVfQ09MT1JTW2RlZi50eXBlXSxcbiAgICAgIHBvd2VyZWQ6IHRydWUsXG4gICAgICBpbnB1dENvdW50OiAwLFxuICAgICAgbWF4SW5wdXQ6IGRlZi5tYXhJbnB1dCxcbiAgICAgIG91dHB1dENvdW50OiBkZWYudHlwZSA9PT0gJ2x5c29zb21lJyA/IDIgOiAwLFxuICAgICAgbWF4T3V0cHV0OiBkZWYubWF4T3V0cHV0LFxuICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICBwcm9jZXNzRHVyYXRpb246IGRlZi5wcm9jZXNzRHVyYXRpb24sXG4gICAgICBoZWF0OiAwLFxuICAgICAgamFtbWVkOiBmYWxzZSxcbiAgICAgIHNsdWRnZWQ6IGZhbHNlLFxuICAgICAgcHVsc2VQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgZmxhc2hUaW1lcjogMCxcbiAgICAgIGF1dG9Db29sVGltZXI6IDAsXG4gICAgfTtcbiAgICB0aGlzLm9yZ2FuZWxsZXMucHVzaChvcmcpO1xuXG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKG9yZy54LCBvcmcueSkuc2V0RGVwdGgoMTQpO1xuICAgIGNvbnN0IGdsb3cgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgNjgsIG9yZy5jb2xvciwgMC4xNCk7XG4gICAgY29uc3QgcmluZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgT1JHQU5FTExFX1NQUklURV9LRVlbb3JnLnR5cGVdKTtcbiAgICBzcHJpdGUuc2V0U2NhbGUob3JnLmJhc2VTY2FsZSk7XG5cbiAgICBjb25zdCBsYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTc4LCBvcmcubGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZWJmZGZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzAzMWQyNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGF0dXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDY4LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNmZmU2OGMnLFxuICAgICAgICBzdHJva2U6ICcjMDMxZDI2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFBvd2VyIFJhdGlvbmluZyBTd2l0Y2ggKG5vdCBuZWVkZWQgb24gRXhwb3J0IFBvcnQpXG4gICAgY29uc3QgcHdyQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgOTAsIDYyLCAyMiwgMHgwYTQ0NTIsIDAuOTIpLnNldFN0cm9rZVN0eWxlKDEuNSwgMHg1ZWVlZmYsIDAuOCk7XG4gICAgY29uc3QgcHdyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA5MCwgJ1BXUiBPTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjN2RmZmIyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBpZiAob3JnLnR5cGUgPT09ICdleHBvcnRfcG9ydCcpIHtcbiAgICAgIHB3ckJnLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgcHdyVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcHdyQmcuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgcHdyQmcub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBfbHg6IG51bWJlciwgX2x5OiBudW1iZXIsIGV2dDogUGhhc2VyLlR5cGVzLklucHV0LkV2ZW50RGF0YSkgPT4ge1xuICAgICAgICBldnQuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICAgIG9yZy5wb3dlcmVkID0gIW9yZy5wb3dlcmVkO1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdjbGljaycsIHsgcmF0ZTogb3JnLnBvd2VyZWQgPyAxLjE1IDogMC44NSB9KTtcbiAgICAgICAgdGhpcy5zcGF3blBvcHVwKG9yZy54LCBvcmcueSArIDYyLCBvcmcucG93ZXJlZCA/ICdQT1dFUkVEIE9OJyA6ICdQT1dFUiBSQVRJT05FRCcsIG9yZy5wb3dlcmVkID8gJyM3ZGZmYjInIDogJyM5YWM0Y2MnKTtcbiAgICAgICAgdGhpcy5kcmFnU291cmNlSWQgPSBudWxsO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gTWFpbiBvcmdhbmVsbGUgaGl0IGFyZWFcbiAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDY2LCAweGZmZmZmZiwgMC4wMDEpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnBvaW50ZXJXb3JsZC54ID0gcG9pbnRlci53b3JsZFg7XG4gICAgICB0aGlzLnBvaW50ZXJXb3JsZC55ID0gcG9pbnRlci53b3JsZFk7XG4gICAgICB0aGlzLm9uT3JnYW5lbGxlUG9pbnRlckRvd24ob3JnKTtcbiAgICB9KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW2dsb3csIHJpbmdHZngsIHNwcml0ZSwgbGFiZWxUZXh0LCBzdGF0dXNUZXh0LCBwd3JCZywgcHdyVGV4dCwgaGl0Wm9uZV0pO1xuICAgIHRoaXMub3JnVmlzdWFscy5zZXQob3JnLmlkLCB7XG4gICAgICBjb250YWluZXIsXG4gICAgICBzcHJpdGUsXG4gICAgICBnbG93LFxuICAgICAgcmluZ0dmeCxcbiAgICAgIGxhYmVsVGV4dCxcbiAgICAgIHN0YXR1c1RleHQsXG4gICAgICBwd3JCZyxcbiAgICAgIHB3clRleHQsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwUG9pbnRlcklucHV0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJXb3JsZC54ID0gcG9pbnRlci53b3JsZFg7XG4gICAgICB0aGlzLnBvaW50ZXJXb3JsZC55ID0gcG9pbnRlci53b3JsZFk7XG5cbiAgICAgIC8vIEhvdmVyLWNvbGxlY3QgZHJpZnRpbmcgbW90ZXMgb24gZGVza3RvcCBmb3IganVpY3kgZmVlbFxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkICYmICF0aGlzLmRyYWdTb3VyY2VJZCkge1xuICAgICAgICBmb3IgKGxldCBpID0gdGhpcy5tb3Rlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgICAgIGNvbnN0IG0gPSB0aGlzLm1vdGVzW2ldO1xuICAgICAgICAgIGNvbnN0IGR4ID0gcG9pbnRlci53b3JsZFggLSBtLng7XG4gICAgICAgICAgY29uc3QgZHkgPSBwb2ludGVyLndvcmxkWSAtIG0ueTtcbiAgICAgICAgICBpZiAoZHggKiBkeCArIGR5ICogZHkgPCAzNCAqIDM0KSB7XG4gICAgICAgICAgICB0aGlzLmNvbGxlY3RNb3RlKG0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLmRyYWdTb3VyY2VJZCA9IG51bGw7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5kcmFnU291cmNlSWQpIHJldHVybjtcblxuICAgICAgY29uc3Qgc3JjID0gdGhpcy5vcmdhbmVsbGVzLmZpbmQoKG8pID0+IG8uaWQgPT09IHRoaXMuZHJhZ1NvdXJjZUlkKTtcbiAgICAgIHRoaXMuZHJhZ1NvdXJjZUlkID0gbnVsbDtcbiAgICAgIGlmICghc3JjKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IHd4ID0gcG9pbnRlci53b3JsZFg7XG4gICAgICBjb25zdCB3eSA9IHBvaW50ZXIud29ybGRZO1xuXG4gICAgICAvLyBDaGVjayBpZiByZWxlYXNlZCBvdmVyIGFub3RoZXIgb3JnYW5lbGxlXG4gICAgICBjb25zdCB0YXJnZXRPcmcgPSB0aGlzLmZpbmRPcmdhbmVsbGVBdCh3eCwgd3ksIDc4KTtcbiAgICAgIGlmICh0YXJnZXRPcmcgJiYgdGFyZ2V0T3JnLmlkICE9PSBzcmMuaWQpIHtcbiAgICAgICAgaWYgKHRoaXMudHJ5Um91dGUoc3JjLCB0YXJnZXRPcmcpKSB7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZE9yZ0lkID0gbnVsbDtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgcmVsZWFzZWQgb3ZlciBhIHdhc3RlIGNsdW1wIChmcm9tIEx5c29zb21lKVxuICAgICAgaWYgKHNyYy50eXBlID09PSAnbHlzb3NvbWUnKSB7XG4gICAgICAgIGNvbnN0IHRhcmdldFdhc3RlID0gdGhpcy5maW5kV2FzdGVBdCh3eCwgd3ksIDY4KTtcbiAgICAgICAgaWYgKHRhcmdldFdhc3RlKSB7XG4gICAgICAgICAgdGhpcy5kaXNwYXRjaEVuenltZVRvV2FzdGUoc3JjLCB0YXJnZXRXYXN0ZSwgMik7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZE9yZ0lkID0gbnVsbDtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb25PcmdhbmVsbGVQb2ludGVyRG93bihvcmc6IE9yZ2FuZWxsZUVudGl0eSk6IHZvaWQge1xuICAgIC8vIDEuIElmIGphbW1lZC9vdmVyaGVhdGVkLCB0YXBwaW5nIHZlbnRzIHN0ZWFtIGltbWVkaWF0ZWx5IVxuICAgIGlmIChvcmcuamFtbWVkKSB7XG4gICAgICBvcmcuamFtbWVkID0gZmFsc2U7XG4gICAgICBvcmcuaGVhdCA9IE1hdGgubWF4KDAsIG9yZy5oZWF0IC0gNTUpO1xuICAgICAgb3JnLmZsYXNoVGltZXIgPSAwLjI1O1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnc3RlYW0nKTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya3Mob3JnLngsIG9yZy55IC0gMTAsIDB4ZThmY2ZmLCAxOCwgMTIwKTtcbiAgICAgIHRoaXMuc3Bhd25Qb3B1cChvcmcueCwgb3JnLnkgLSA0NSwgJ1NURUFNIFZFTlRFRCEnLCAnI2I3ZjlmZicpO1xuICAgICAgdGhpcy5zZWxlY3RlZE9yZ0lkID0gbnVsbDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAyLiBJZiBhbm90aGVyIG9yZ2FuZWxsZSB3YXMgcHJldmlvdXNseSBzZWxlY3RlZCBmb3IgY2xpY2stdGhlbi1jbGljayByb3V0aW5nLCBhdHRlbXB0IHJvdXRlIVxuICAgIGlmICh0aGlzLnNlbGVjdGVkT3JnSWQgJiYgdGhpcy5zZWxlY3RlZE9yZ0lkICE9PSBvcmcuaWQpIHtcbiAgICAgIGNvbnN0IHByZXYgPSB0aGlzLm9yZ2FuZWxsZXMuZmluZCgobykgPT4gby5pZCA9PT0gdGhpcy5zZWxlY3RlZE9yZ0lkKTtcbiAgICAgIGlmIChwcmV2ICYmIHRoaXMudHJ5Um91dGUocHJldiwgb3JnKSkge1xuICAgICAgICB0aGlzLnNlbGVjdGVkT3JnSWQgPSBudWxsO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gRGlyZWN0IGNsaWNrIGFjdGlvbnMgcGVyIG9yZ2FuZWxsZSB0eXBlXG4gICAgaWYgKG9yZy50eXBlID09PSAnbWl0b2Nob25kcmlvbicpIHtcbiAgICAgIGlmICghb3JnLnBvd2VyZWQpIHtcbiAgICAgICAgb3JnLnBvd2VyZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdjbGljaycpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5nbHVjb3NlID49IDQgJiYgdGhpcy5veHlnZW4gPj0gNCkge1xuICAgICAgICB0aGlzLmdsdWNvc2UgLT0gNDtcbiAgICAgICAgdGhpcy5veHlnZW4gLT0gNDtcbiAgICAgICAgY29uc3QgZ2FpbiA9IE1hdGgucm91bmQoMTIgKiB0aGlzLm1pdG9PdXRwdXRNdWx0KTtcbiAgICAgICAgdGhpcy5hdHAgPSBNYXRoLm1pbigyMDAsIHRoaXMuYXRwICsgZ2Fpbik7XG4gICAgICAgIG9yZy5oZWF0ID0gTWF0aC5taW4oMTAwLCBvcmcuaGVhdCArIDEwICogdGhpcy5oZWF0V2FzdGVNdWx0KTtcbiAgICAgICAgb3JnLmZsYXNoVGltZXIgPSAwLjI7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2F0cCcpO1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtzKG9yZy54LCBvcmcueSwgMHhmZmQyNGMsIDEyLCAxMTUpO1xuICAgICAgICB0aGlzLnNwYXduUG9wdXAob3JnLngsIG9yZy55IC0gNDIsIGArJHtnYWlufSBBVFBgLCAnI2ZmZTA3MicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnYWxhcm0nLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgICAgdGhpcy5zcGF3blBvcHVwKG9yZy54LCBvcmcueSAtIDQyLCAnTkVFRCBHTFVDT1NFIC8gT1x1MjA4MiEnLCAnI2ZmOWI3MCcpO1xuICAgICAgfVxuICAgICAgdGhpcy5zZWxlY3RlZE9yZ0lkID0gbnVsbDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAob3JnLnR5cGUgPT09ICdudWNsZXVzJykge1xuICAgICAgdGhpcy5kcmFnU291cmNlSWQgPSBvcmcuaWQ7XG4gICAgICB0aGlzLnNlbGVjdGVkT3JnSWQgPSBvcmcuaWQ7XG4gICAgICBpZiAob3JnLm91dHB1dENvdW50IDwgb3JnLm1heE91dHB1dCkge1xuICAgICAgICBvcmcucHJvZ3Jlc3MgKz0gMC40NTtcbiAgICAgICAgb3JnLmhlYXQgPSBNYXRoLm1pbigxMDAsIG9yZy5oZWF0ICsgNCAqIHRoaXMuaGVhdFdhc3RlTXVsdCk7XG4gICAgICAgIG9yZy5mbGFzaFRpbWVyID0gMC4xNjtcbiAgICAgICAgaWYgKG9yZy5wcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgICAgb3JnLnByb2dyZXNzIC09IDE7XG4gICAgICAgICAgb3JnLm91dHB1dENvdW50ID0gTWF0aC5taW4ob3JnLm1heE91dHB1dCwgb3JnLm91dHB1dENvdW50ICsgMSk7XG4gICAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnbXJuYScsIHsgcmF0ZTogMS4xNSB9KTtcbiAgICAgICAgICB0aGlzLnNwYXduUG9wdXAob3JnLngsIG9yZy55IC0gNDUsICcrMSBtUk5BIFJFQURZJywgJyNlODhjZmYnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdjbGljaycsIHsgcmF0ZTogMS4yNSB9KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUXVpY2sgYXV0by1yb3V0ZSBpZiBmdWxsIGFuZCBwbGF5ZXIgdGFwcyBhZ2FpblxuICAgICAgICBjb25zdCBlciA9IHRoaXMuZmluZEJlc3RUYXJnZXQoJ3JvdWdoX2VyJyk7XG4gICAgICAgIGlmIChlcikgdGhpcy50cnlSb3V0ZShvcmcsIGVyKTtcbiAgICAgIH1cbiAgICAgIHRoaXMudGlwVGV4dCA9ICdEcmFnIG9yIGNsaWNrIFJvdWdoIEVSIHRvIHNlbmQgbVJOQSBibHVlcHJpbnRzIGZvciBwcm90ZWluIHN5bnRoZXNpcyEnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChvcmcudHlwZSA9PT0gJ3JvdWdoX2VyJykge1xuICAgICAgdGhpcy5kcmFnU291cmNlSWQgPSBvcmcuaWQ7XG4gICAgICB0aGlzLnNlbGVjdGVkT3JnSWQgPSBvcmcuaWQ7XG4gICAgICBpZiAob3JnLm91dHB1dENvdW50ID4gMCkge1xuICAgICAgICB0aGlzLnRpcFRleHQgPSAnRHJhZyBvciBjbGljayBHb2xnaSBBcHBhcmF0dXMgdG8gc2VuZCByYXcgcHJvdGVpbnMgZm9yIHBhY2thZ2luZyEnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50aXBUZXh0ID0gJ1JvdWdoIEVSIG5lZWRzIG1STkEgZnJvbSB0aGUgTnVjbGV1cyArIDEwIEFUUCB0byBidWlsZCBwcm90ZWlucy4nO1xuICAgICAgfVxuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnY2xpY2snKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAob3JnLnR5cGUgPT09ICdnb2xnaScpIHtcbiAgICAgIHRoaXMuZHJhZ1NvdXJjZUlkID0gb3JnLmlkO1xuICAgICAgdGhpcy5zZWxlY3RlZE9yZ0lkID0gb3JnLmlkO1xuICAgICAgaWYgKG9yZy5vdXRwdXRDb3VudCA+IDApIHtcbiAgICAgICAgY29uc3QgcG9ydCA9IHRoaXMub3JnYW5lbGxlcy5maW5kKChvKSA9PiBvLnR5cGUgPT09ICdleHBvcnRfcG9ydCcpO1xuICAgICAgICBpZiAocG9ydCkge1xuICAgICAgICAgIHRoaXMudHJ5Um91dGUob3JnLCBwb3J0KTtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkT3JnSWQgPSBudWxsO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnY2xpY2snKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAob3JnLnR5cGUgPT09ICdseXNvc29tZScpIHtcbiAgICAgIHRoaXMuZHJhZ1NvdXJjZUlkID0gb3JnLmlkO1xuICAgICAgdGhpcy5zZWxlY3RlZE9yZ0lkID0gb3JnLmlkO1xuICAgICAgaWYgKHRoaXMud2FzdGVzLmxlbmd0aCA+IDAgJiYgb3JnLm91dHB1dENvdW50ID4gMCkge1xuICAgICAgICAvLyBRdWljayB0YXAgZGlzcGF0Y2hlcyBlbnp5bWUgdG8gbmVhcmVzdCB3YXN0ZVxuICAgICAgICBjb25zdCBuZWFyZXN0ID0gdGhpcy5maW5kTmVhcmVzdFdhc3RlKG9yZy54LCBvcmcueSk7XG4gICAgICAgIGlmIChuZWFyZXN0KSB7XG4gICAgICAgICAgdGhpcy5kaXNwYXRjaEVuenltZVRvV2FzdGUob3JnLCBuZWFyZXN0LCAxKTtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkT3JnSWQgPSBudWxsO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMudGlwVGV4dCA9ICdEcmFnIEx5c29zb21lIHRvIHdhc3RlIHNsdWRnZVx1MjAxNG9yIHRhcCB3YXN0ZSBkaXJlY3RseSB0byBzY3J1YiBpdCEnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJ5Um91dGUoc3JjOiBPcmdhbmVsbGVFbnRpdHksIGRzdDogT3JnYW5lbGxlRW50aXR5KTogYm9vbGVhbiB7XG4gICAgaWYgKHNyYy50eXBlID09PSAnbnVjbGV1cycgJiYgZHN0LnR5cGUgPT09ICdyb3VnaF9lcicpIHtcbiAgICAgIGlmIChzcmMub3V0cHV0Q291bnQgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXduUG9wdXAoc3JjLngsIHNyYy55IC0gNDAsICdOTyBtUk5BIFlFVCcsICcjZDk5YmZmJyk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIGlmIChkc3QuaW5wdXRDb3VudCA+PSBkc3QubWF4SW5wdXQpIHtcbiAgICAgICAgdGhpcy5zcGF3blBvcHVwKGRzdC54LCBkc3QueSAtIDQwLCAnRVIgUVVFVUUgRlVMTCcsICcjOGZmM2ZmJyk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIHNyYy5vdXRwdXRDb3VudCAtPSAxO1xuICAgICAgdGhpcy5zcGF3blBhY2tldCgnbXJuYScsIHNyYy54LCBzcmMueSwgZHN0LngsIGRzdC55LCAweGU4NmJmZiwgZHN0LmlkKTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ21ybmEnKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGlmIChzcmMudHlwZSA9PT0gJ3JvdWdoX2VyJyAmJiBkc3QudHlwZSA9PT0gJ2dvbGdpJykge1xuICAgICAgaWYgKHNyYy5vdXRwdXRDb3VudCA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3Bhd25Qb3B1cChzcmMueCwgc3JjLnkgLSA0MCwgJ05PIFBST1RFSU4gWUVUJywgJyM4ZmYzZmYnKTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgICAgaWYgKGRzdC5pbnB1dENvdW50ID49IGRzdC5tYXhJbnB1dCkge1xuICAgICAgICB0aGlzLnNwYXduUG9wdXAoZHN0LngsIGRzdC55IC0gNDAsICdHT0xHSSBGVUxMJywgJyNmZmNhN2EnKTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgICAgc3JjLm91dHB1dENvdW50IC09IDE7XG4gICAgICB0aGlzLnNwYXduUGFja2V0KCdwcm90ZWluJywgc3JjLngsIHNyYy55LCBkc3QueCwgZHN0LnksIDB4M2VmMGZmLCBkc3QuaWQpO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgndmVzaWNsZScsIHsgcmF0ZTogMS4xNSB9KTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGlmIChzcmMudHlwZSA9PT0gJ2dvbGdpJyAmJiBkc3QudHlwZSA9PT0gJ2V4cG9ydF9wb3J0Jykge1xuICAgICAgaWYgKHNyYy5vdXRwdXRDb3VudCA8PSAwKSByZXR1cm4gZmFsc2U7XG4gICAgICBzcmMub3V0cHV0Q291bnQgLT0gMTtcbiAgICAgIHRoaXMuc3Bhd25QYWNrZXQoJ3Zlc2ljbGUnLCBzcmMueCwgc3JjLnksIGRzdC54LCBkc3QueSwgMHhmZmJlNDIsIGRzdC5pZCk7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCd2ZXNpY2xlJyk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIGRpc3BhdGNoRW56eW1lVG9XYXN0ZShseXNvOiBPcmdhbmVsbGVFbnRpdHksIHdhc3RlOiBXYXN0ZUVudGl0eSwgcG93ZXI6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChseXNvLm91dHB1dENvdW50IDw9IDApIHtcbiAgICAgIHRoaXMuc3Bhd25Qb3B1cChseXNvLngsIGx5c28ueSAtIDQwLCAnUkVDSEFSR0lORyBFTlpZTUVTJywgJyM5ZWZmOGEnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgbHlzby5vdXRwdXRDb3VudCAtPSAxO1xuICAgIGx5c28uZmxhc2hUaW1lciA9IDAuMjtcbiAgICB0aGlzLnNwYXduUGFja2V0KCdlbnp5bWUnLCBseXNvLngsIGx5c28ueSwgd2FzdGUueCwgd2FzdGUueSwgMHg3MmZmNTksIHVuZGVmaW5lZCwgd2FzdGUuaWQsIHBvd2VyKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdzY3J1YicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBhY2tldChcbiAgICBraW5kOiBQYWNrZXRLaW5kLFxuICAgIGZyb21YOiBudW1iZXIsXG4gICAgZnJvbVk6IG51bWJlcixcbiAgICB0b1g6IG51bWJlcixcbiAgICB0b1k6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIHRhcmdldE9yZ2FuZWxsZUlkPzogc3RyaW5nLFxuICAgIHRhcmdldFdhc3RlSWQ/OiBudW1iZXIsXG4gICAgc3BlZWRCb29zdCA9IDFcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbWlkWCA9IChmcm9tWCArIHRvWCkgKiAwLjU7XG4gICAgY29uc3QgbWlkWSA9IChmcm9tWSArIHRvWSkgKiAwLjUgLSAzODtcbiAgICBjb25zdCBiYXNlU3BlZWQgPSBraW5kID09PSAnZW56eW1lJyA/IDEuNTUgOiBraW5kID09PSAndmVzaWNsZScgPyAxLjE1IDogMS4yNTtcbiAgICB0aGlzLnBhY2tldHMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgIGtpbmQsXG4gICAgICBmcm9tWCxcbiAgICAgIGZyb21ZLFxuICAgICAgdG9YLFxuICAgICAgdG9ZLFxuICAgICAgdGFyZ2V0T3JnYW5lbGxlSWQsXG4gICAgICB0YXJnZXRXYXN0ZUlkLFxuICAgICAgdDogMCxcbiAgICAgIHNwZWVkOiBiYXNlU3BlZWQgKiB0aGlzLnBhY2tldFNwZWVkTXVsdCAqIChzcGVlZEJvb3N0ID4gMSA/IDEuMiA6IDEpLFxuICAgICAgY29sb3IsXG4gICAgICBjdHJsWDogbWlkWCxcbiAgICAgIGN0cmxZOiBtaWRZLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kT3JnYW5lbGxlQXQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHJhZGl1czogbnVtYmVyKTogT3JnYW5lbGxlRW50aXR5IHwgdW5kZWZpbmVkIHtcbiAgICBjb25zdCByMiA9IHJhZGl1cyAqIHJhZGl1cztcbiAgICByZXR1cm4gdGhpcy5vcmdhbmVsbGVzLmZpbmQoKG8pID0+IHtcbiAgICAgIGNvbnN0IGR4ID0gby54IC0geDtcbiAgICAgIGNvbnN0IGR5ID0gby55IC0geTtcbiAgICAgIHJldHVybiBkeCAqIGR4ICsgZHkgKiBkeSA8PSByMjtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZFdhc3RlQXQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHJhZGl1czogbnVtYmVyKTogV2FzdGVFbnRpdHkgfCB1bmRlZmluZWQge1xuICAgIGNvbnN0IHIyID0gcmFkaXVzICogcmFkaXVzO1xuICAgIHJldHVybiB0aGlzLndhc3Rlcy5maW5kKCh3KSA9PiB7XG4gICAgICBjb25zdCBkeCA9IHcueCAtIHg7XG4gICAgICBjb25zdCBkeSA9IHcueSAtIHk7XG4gICAgICByZXR1cm4gZHggKiBkeCArIGR5ICogZHkgPD0gcjI7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmROZWFyZXN0V2FzdGUoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBXYXN0ZUVudGl0eSB8IHVuZGVmaW5lZCB7XG4gICAgbGV0IGJlc3Q6IFdhc3RlRW50aXR5IHwgdW5kZWZpbmVkO1xuICAgIGxldCBiZXN0RCA9IEluZmluaXR5O1xuICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLndhc3Rlcykge1xuICAgICAgY29uc3QgZCA9ICh3LnggLSB4KSAqKiAyICsgKHcueSAtIHkpICoqIDI7XG4gICAgICBpZiAoZCA8IGJlc3REKSB7XG4gICAgICAgIGJlc3REID0gZDtcbiAgICAgICAgYmVzdCA9IHc7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kQmVzdFRhcmdldCh0eXBlOiBPcmdhbmVsbGVUeXBlKTogT3JnYW5lbGxlRW50aXR5IHwgdW5kZWZpbmVkIHtcbiAgICBjb25zdCBjYW5kaWRhdGVzID0gdGhpcy5vcmdhbmVsbGVzLmZpbHRlcihcbiAgICAgIChvKSA9PiBvLnR5cGUgPT09IHR5cGUgJiYgby5wb3dlcmVkICYmICFvLmphbW1lZCAmJiBvLmlucHV0Q291bnQgPCBvLm1heElucHV0XG4gICAgKTtcbiAgICBpZiAoY2FuZGlkYXRlcy5sZW5ndGggPT09IDApIHJldHVybiB1bmRlZmluZWQ7XG4gICAgY2FuZGlkYXRlcy5zb3J0KChhLCBiKSA9PiBhLmlucHV0Q291bnQgLSBiLmlucHV0Q291bnQpO1xuICAgIHJldHVybiBjYW5kaWRhdGVzWzBdO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bldhc3RlTmVhcih4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLndhc3Rlcy5sZW5ndGggPj0gOSkgcmV0dXJuO1xuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IGRpc3QgPSA4MiArIE1hdGgucmFuZG9tKCkgKiA0ODtcbiAgICBjb25zdCB3eCA9IFBoYXNlci5NYXRoLkNsYW1wKHggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LCAxNTAsIFdPUkxEX1dJRFRIIC0gMTgwKTtcbiAgICBjb25zdCB3eSA9IFBoYXNlci5NYXRoLkNsYW1wKHkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0LCAxNDAsIFdPUkxEX0hFSUdIVCAtIDEyMCk7XG5cbiAgICBjb25zdCBtYXhIcCA9IHRoaXMuc2hpZnQgPj0gMyA/IDIgOiAxO1xuICAgIGNvbnN0IHdhc3RlOiBXYXN0ZUVudGl0eSA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgeDogd3gsXG4gICAgICB5OiB3eSxcbiAgICAgIGhwOiBtYXhIcCxcbiAgICAgIG1heEhwLFxuICAgICAgcmFkaXVzOiA0MCxcbiAgICAgIGFnZTogMCxcbiAgICAgIHNjYWxlOiAwLjI1LFxuICAgIH07XG4gICAgdGhpcy53YXN0ZXMucHVzaCh3YXN0ZSk7XG5cbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIod3gsIHd5KS5zZXREZXB0aCgxOCk7XG4gICAgY29uc3QgYXVyYSA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA0NiwgMHg5YjMwZmYsIDAuMjIpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd3YXN0ZV9zbHVkZ2UnKS5zZXRTY2FsZSh3YXN0ZS5zY2FsZSk7XG4gICAgY29uc3QgaHBHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgY29uc3QgaGl0ID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDQ4LCAweGZmZmZmZiwgMC4wMDEpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNjcnViV2FzdGVEaXJlY3Qod2FzdGUuaWQpO1xuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLmFkZChbYXVyYSwgc3ByaXRlLCBocEdmeCwgaGl0XSk7XG4gICAgdGhpcy53YXN0ZVZpc3VhbHMuc2V0KHdhc3RlLmlkLCB7IGNvbnRhaW5lciwgc3ByaXRlLCBhdXJhLCBocEdmeCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2NydWJXYXN0ZURpcmVjdCh3YXN0ZUlkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3YXN0ZSA9IHRoaXMud2FzdGVzLmZpbmQoKHcpID0+IHcuaWQgPT09IHdhc3RlSWQpO1xuICAgIGlmICghd2FzdGUpIHJldHVybjtcblxuICAgIC8vIERpc3BhdGNoIGZyb20gbmVhcmVzdCBwb3dlcmVkIGx5c29zb21lIGlmIGF2YWlsYWJsZSwgZWxzZSBkaXJlY3Qgc2NydWJcbiAgICBjb25zdCBseXNvcyA9IHRoaXMub3JnYW5lbGxlcy5maWx0ZXIoKG8pID0+IG8udHlwZSA9PT0gJ2x5c29zb21lJyAmJiBvLnBvd2VyZWQgJiYgIW8uamFtbWVkKTtcbiAgICBjb25zdCByZWFkeUx5c28gPSBseXNvcy5maW5kKChsKSA9PiBsLm91dHB1dENvdW50ID4gMCk7XG4gICAgaWYgKHJlYWR5THlzbykge1xuICAgICAgdGhpcy5kaXNwYXRjaEVuenltZVRvV2FzdGUocmVhZHlMeXNvLCB3YXN0ZSwgMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEVtZXJnZW5jeSBtYW51YWwgc2NydWJcbiAgICAgIHRoaXMuZGFtYWdlV2FzdGUod2FzdGUuaWQsIDEpO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnc2NydWInLCB7IHJhdGU6IDEuMSB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRhbWFnZVdhc3RlKHdhc3RlSWQ6IG51bWJlciwgYW1vdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBpZHggPSB0aGlzLndhc3Rlcy5maW5kSW5kZXgoKHcpID0+IHcuaWQgPT09IHdhc3RlSWQpO1xuICAgIGlmIChpZHggPT09IC0xKSByZXR1cm47XG4gICAgY29uc3QgdyA9IHRoaXMud2FzdGVzW2lkeF07XG4gICAgdy5ocCAtPSBhbW91bnQ7XG4gICAgdGhpcy5zcGF3blNwYXJrcyh3LngsIHcueSwgMHg3ZGZmNjYsIDEyLCAxMDApO1xuXG4gICAgaWYgKHcuaHAgPD0gMCkge1xuICAgICAgdGhpcy53YXN0ZXMuc3BsaWNlKGlkeCwgMSk7XG4gICAgICB0aGlzLndhc3RlVmlzdWFscy5nZXQody5pZCk/LmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICB0aGlzLndhc3RlVmlzdWFscy5kZWxldGUody5pZCk7XG4gICAgICB0aGlzLnNjb3JlICs9IDIwO1xuICAgICAgdGhpcy50b3hpbnMgPSBNYXRoLm1heCgwLCB0aGlzLnRveGlucyAtIDgpO1xuICAgICAgdGhpcy5zcGF3blBvcHVwKHcueCwgdy55IC0gMjQsICdDTEVBTlNFRCEgKzIwJywgJyM5NmZmN2EnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zcGF3blBvcHVwKHcueCwgdy55IC0gMjQsICdESUdFU1RJTkcuLi4nLCAnI2IyZmY5NicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Nb3RlKGluaXRpYWwgPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vdGVzLmxlbmd0aCA+PSA2KSByZXR1cm47XG4gICAgY29uc3Qga2luZDogJ2dsdWNvc2UnIHwgJ294eWdlbicgPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gJ2dsdWNvc2UnIDogJ294eWdlbic7XG4gICAgY29uc3QgeCA9IGluaXRpYWwgPyAxODAgKyBNYXRoLnJhbmRvbSgpICogKFdPUkxEX1dJRFRIIC0gMzYwKSA6IDEzMCArIE1hdGgucmFuZG9tKCkgKiAoV09STERfV0lEVEggLSAyNjApO1xuICAgIGNvbnN0IHkgPSBpbml0aWFsID8gMTUwICsgTWF0aC5yYW5kb20oKSAqIChXT1JMRF9IRUlHSFQgLSAzMDApIDogMTMwICsgTWF0aC5yYW5kb20oKSAqIChXT1JMRF9IRUlHSFQgLSAyNjApO1xuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IHNwZWVkID0gMTggKyBNYXRoLnJhbmRvbSgpICogMjA7XG5cbiAgICBjb25zdCBtb3RlOiBNb3RlRW50aXR5ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICBraW5kLFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICBsaWZlOiAxMSxcbiAgICAgIG1heExpZmU6IDExLFxuICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICB9O1xuICAgIHRoaXMubW90ZXMucHVzaChtb3RlKTtcblxuICAgIGNvbnN0IGNvbG9yID0ga2luZCA9PT0gJ2dsdWNvc2UnID8gMHhmZmE4MzggOiAweDRlZThmZjtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSkuc2V0RGVwdGgoMjIpO1xuICAgIGNvbnN0IG91dGVyID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDE4LCBjb2xvciwgMC4yOCkuc2V0U3Ryb2tlU3R5bGUoMiwgY29sb3IsIDAuOSk7XG4gICAgY29uc3QgaW5uZXIgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgOCwgMHhmZmZmZmYsIDAuOSk7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMjQsIGtpbmQgPT09ICdnbHVjb3NlJyA/ICdHTFUnIDogJ09cdTIwODInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiBraW5kID09PSAnZ2x1Y29zZScgPyAnI2ZmZDA4NScgOiAnI2E4ZjRmZicsXG4gICAgICAgIHN0cm9rZTogJyMwMzFkMjYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaGl0ID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDI4LCAweGZmZmZmZiwgMC4wMDEpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmNvbGxlY3RNb3RlKG1vdGUuaWQpO1xuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLmFkZChbb3V0ZXIsIGlubmVyLCBsYWJlbCwgaGl0XSk7XG4gICAgdGhpcy5tb3RlVmlzdWFscy5zZXQobW90ZS5pZCwgeyBjb250YWluZXIsIG91dGVyLCBpbm5lciwgbGFiZWwgfSk7XG4gIH1cblxuICBwcml2YXRlIGNvbGxlY3RNb3RlKG1vdGVJZDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5tb3Rlcy5maW5kSW5kZXgoKG0pID0+IG0uaWQgPT09IG1vdGVJZCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybjtcbiAgICBjb25zdCBtID0gdGhpcy5tb3Rlc1tpZHhdO1xuICAgIHRoaXMubW90ZXMuc3BsaWNlKGlkeCwgMSk7XG4gICAgdGhpcy5tb3RlVmlzdWFscy5nZXQobS5pZCk/LmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgdGhpcy5tb3RlVmlzdWFscy5kZWxldGUobS5pZCk7XG5cbiAgICBpZiAobS5raW5kID09PSAnZ2x1Y29zZScpIHtcbiAgICAgIHRoaXMuZ2x1Y29zZSA9IE1hdGgubWluKDEyMCwgdGhpcy5nbHVjb3NlICsgMTYpO1xuICAgICAgdGhpcy5hdHAgPSBNYXRoLm1pbigyMDAsIHRoaXMuYXRwICsgNCk7XG4gICAgICB0aGlzLnNwYXduU3BhcmtzKG0ueCwgbS55LCAweGZmYTgzOCwgMTAsIDk1KTtcbiAgICAgIHRoaXMuc3Bhd25Qb3B1cChtLngsIG0ueSAtIDE2LCAnKzE2IEdMVUNPU0UnLCAnI2ZmY2M3MCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm94eWdlbiA9IE1hdGgubWluKDEyMCwgdGhpcy5veHlnZW4gKyAxNik7XG4gICAgICB0aGlzLmF0cCA9IE1hdGgubWluKDIwMCwgdGhpcy5hdHAgKyA0KTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya3MobS54LCBtLnksIDB4NGVlOGZmLCAxMCwgOTUpO1xuICAgICAgdGhpcy5zcGF3blBvcHVwKG0ueCwgbS55IC0gMTYsICcrMTYgT1x1MjA4MicsICcjOGNmMmZmJyk7XG4gICAgfVxuICAgIHRoaXMuc2NvcmUgKz0gMTA7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnbW90ZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlciwgc3BlZWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHMgPSBzcGVlZCAqICgwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuNzUpO1xuICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhKSAqIHMsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhKSAqIHMsXG4gICAgICAgIGxpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgbWF4TGlmZTogMC44LFxuICAgICAgICByYWRpdXM6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBvcHVwKHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgdGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzAzMWMyNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg0MCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHh0LFxuICAgICAgeTogeSAtIDQyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogOTAwLFxuICAgICAgZWFzZTogJ0N1YmljLk91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93QWxlcnQodGV4dDogc3RyaW5nLCB0eXBlOiAnZGFuZ2VyJyB8ICdpbmZvJywgZHVyYXRpb246IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYWxlcnRUZXh0ID0gdGV4dDtcbiAgICB0aGlzLmFsZXJ0VHlwZSA9IHR5cGU7XG4gICAgdGhpcy5hbGVydFRpbWVyID0gZHVyYXRpb247XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIGlmICh0aGlzLmFsZXJ0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmFsZXJ0VGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5hbGVydFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5hbGVydFRleHQgPSAnJztcbiAgICAgICAgdGhpcy5hbGVydFR5cGUgPSAnJztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5hbGFybUNvb2xkb3duID4gMCkgdGhpcy5hbGFybUNvb2xkb3duIC09IGR0O1xuXG4gICAgLy8gRXZlbiBvbiB0aXRsZSBzY3JlZW4sIGFuaW1hdGUgZ2VudGxlIGN5dG9wbGFzbSBsaWZlXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnVwZGF0ZUdhbWVwbGF5KGR0KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnVwZGF0ZU1vdGVzKGR0KTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVNwYXJrcyhkdCk7XG4gICAgdGhpcy5yZW5kZXJEeW5hbWljTGF5ZXJzKCk7XG5cbiAgICB0aGlzLnVpRW1pdEFjY3VtICs9IGR0O1xuICAgIGlmICh0aGlzLnVpRW1pdEFjY3VtID49IDAuMDgpIHtcbiAgICAgIHRoaXMudWlFbWl0QWNjdW0gPSAwO1xuICAgICAgdGhpcy5lbWl0VUlTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlR2FtZXBsYXkoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGdvYWwgPSBnZXRTaGlmdEdvYWwodGhpcy5zaGlmdCk7XG5cbiAgICAvLyBDb29sZG93bnMgJiBnZW50bGUgYW1iaWVudCBnbHVjb3NlL08yIGluZmxvd1xuICAgIGlmICh0aGlzLmdseWNvZ2VuQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLmdseWNvZ2VuQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmdseWNvZ2VuQ29vbGRvd24gLSBkdCk7XG4gICAgfVxuICAgIHRoaXMuZ2x1Y29zZSA9IE1hdGgubWluKDEyMCwgdGhpcy5nbHVjb3NlICsgMS4xNSAqIGR0KTtcbiAgICB0aGlzLm94eWdlbiA9IE1hdGgubWluKDEyMCwgdGhpcy5veHlnZW4gKyAxLjI1ICogZHQpO1xuXG4gICAgLy8gU3Bhd24gY3l0b3BsYXNtIG1vdGVzXG4gICAgdGhpcy5tb3RlU3Bhd25UaW1lciAtPSBkdDtcbiAgICBpZiAodGhpcy5tb3RlU3Bhd25UaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLm1vdGVTcGF3blRpbWVyID0gZ29hbC5tb3RlSW50ZXJ2YWw7XG4gICAgICB0aGlzLnNwYXduTW90ZShmYWxzZSk7XG4gICAgfVxuICAgIHRoaXMudXBkYXRlTW90ZXMoZHQpO1xuXG4gICAgLy8gUGFzc2l2ZSBtZXRhYm9saWMgd2FzdGUgb3ZlciB0aW1lXG4gICAgdGhpcy5wYXNzaXZlV2FzdGVUaW1lciAtPSBkdCAqIGdvYWwud2FzdGVSYXRlTXVsdGlwbGllcjtcbiAgICBpZiAodGhpcy5wYXNzaXZlV2FzdGVUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLnBhc3NpdmVXYXN0ZVRpbWVyID0gMTEuNTtcbiAgICAgIGNvbnN0IHdvcmtpbmdPcmdzID0gdGhpcy5vcmdhbmVsbGVzLmZpbHRlcigobykgPT4gby50eXBlICE9PSAnZXhwb3J0X3BvcnQnICYmIG8udHlwZSAhPT0gJ2x5c29zb21lJyk7XG4gICAgICBpZiAod29ya2luZ09yZ3MubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCBwaWNrID0gd29ya2luZ09yZ3NbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogd29ya2luZ09yZ3MubGVuZ3RoKV07XG4gICAgICAgIHRoaXMuc3Bhd25XYXN0ZU5lYXIocGljay54LCBwaWNrLnkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB3YXN0ZSBzbHVkZ2UgJiBjb21wdXRlIHRveGluc1xuICAgIGxldCB0b3RhbFdhc3RlV2VpZ2h0ID0gMDtcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy53YXN0ZXMpIHtcbiAgICAgIHcuYWdlICs9IGR0O1xuICAgICAgdG90YWxXYXN0ZVdlaWdodCArPSAxICsgTWF0aC5taW4oMC44LCB3LmFnZSAqIDAuMDMpO1xuICAgIH1cbiAgICBjb25zdCB0YXJnZXRUb3hpbnMgPSBNYXRoLm1pbigxMDAsIHRvdGFsV2FzdGVXZWlnaHQgKiAxNCk7XG4gICAgdGhpcy50b3hpbnMgKz0gKHRhcmdldFRveGlucyAtIHRoaXMudG94aW5zKSAqIE1hdGgubWluKDEsIGR0ICogMS40KTtcblxuICAgIGlmICh0aGlzLnRveGlucyA+PSA0OCkge1xuICAgICAgdGhpcy5oZWFsdGggPSBNYXRoLm1heCgwLCB0aGlzLmhlYWx0aCAtICh0aGlzLnRveGlucyAtIDQyKSAqIDAuMTQgKiBkdCk7XG4gICAgICBpZiAodGhpcy5hbGFybUNvb2xkb3duIDw9IDApIHtcbiAgICAgICAgdGhpcy5hbGFybUNvb2xkb3duID0gNS41O1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdhbGFybScsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgICAgIHRoaXMuc2hvd0FsZXJ0KCdUT1hJTiBTVVJHRSBcdTIwMTQgU2NydWIgd2FzdGUgd2l0aCBMeXNvc29tZXMhJywgJ2RhbmdlcicsIDMuMik7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnRveGlucyA8IDIwICYmIHRoaXMuaGVhbHRoIDwgMTAwKSB7XG4gICAgICB0aGlzLmhlYWx0aCA9IE1hdGgubWluKDEwMCwgdGhpcy5oZWFsdGggKyAxLjQgKiBkdCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGVhY2ggb3JnYW5lbGxlXG4gICAgZm9yIChjb25zdCBvcmcgb2YgdGhpcy5vcmdhbmVsbGVzKSB7XG4gICAgICBvcmcucHVsc2VQaGFzZSArPSBkdCAqIChvcmcucG93ZXJlZCA/IDIuNiA6IDAuNyk7XG4gICAgICBpZiAob3JnLmZsYXNoVGltZXIgPiAwKSBvcmcuZmxhc2hUaW1lciAtPSBkdDtcblxuICAgICAgLy8gQ2hlY2sgaWYgc2x1ZGdlZCBieSBuZWFyYnkgd2FzdGVcbiAgICAgIG9yZy5zbHVkZ2VkID0gdGhpcy53YXN0ZXMuc29tZSgodykgPT4ge1xuICAgICAgICBjb25zdCBkeCA9IHcueCAtIG9yZy54O1xuICAgICAgICBjb25zdCBkeSA9IHcueSAtIG9yZy55O1xuICAgICAgICByZXR1cm4gZHggKiBkeCArIGR5ICogZHkgPCAxNDUgKiAxNDU7XG4gICAgICB9KTtcblxuICAgICAgLy8gQ29vbGluZyB3aGVuIHBvd2VyZWQgb2ZmIG9yIGlkbGVcbiAgICAgIGlmICghb3JnLnBvd2VyZWQpIHtcbiAgICAgICAgb3JnLmhlYXQgPSBNYXRoLm1heCgwLCBvcmcuaGVhdCAtIDIyICogZHQpO1xuICAgICAgICBpZiAob3JnLmphbW1lZCAmJiBvcmcuaGVhdCA8IDI1KSBvcmcuamFtbWVkID0gZmFsc2U7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAob3JnLmphbW1lZCkge1xuICAgICAgICAvLyBFbWl0IG9jY2FzaW9uYWwgc3RlYW0gcHVmZlxuICAgICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IGR0ICogNCkge1xuICAgICAgICAgIHRoaXMuc3Bhd25TcGFya3Mob3JnLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzMCwgb3JnLnkgLSAyNSwgMHhlOGZjZmYsIDEsIDM1KTtcbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc2x1ZGdlRmFjdG9yID0gb3JnLnNsdWRnZWQgPyAwLjU1IDogMS4wO1xuXG4gICAgICBpZiAob3JnLnR5cGUgPT09ICdudWNsZXVzJykge1xuICAgICAgICBpZiAob3JnLm91dHB1dENvdW50IDwgb3JnLm1heE91dHB1dCkge1xuICAgICAgICAgIG9yZy5wcm9ncmVzcyArPSAoZHQgLyBvcmcucHJvY2Vzc0R1cmF0aW9uKSAqIHNsdWRnZUZhY3RvcjtcbiAgICAgICAgICBvcmcuaGVhdCA9IE1hdGgubWF4KDAsIG9yZy5oZWF0IC0gMyAqIGR0KTtcbiAgICAgICAgICBpZiAob3JnLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICAgIG9yZy5wcm9ncmVzcyA9IDA7XG4gICAgICAgICAgICBvcmcub3V0cHV0Q291bnQgKz0gMTtcbiAgICAgICAgICAgIG9yZy5mbGFzaFRpbWVyID0gMC4yO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICAvLyBTcGVjaWFsaXplZCBQYXRod2F5IGF1dG8tcm91dGUgbVJOQSBcdTIxOTIgUm91Z2ggRVJcbiAgICAgICAgaWYgKHRoaXMuZmxhZ3MuYXV0b01ybmFUb0VyICYmIG9yZy5vdXRwdXRDb3VudCA+IDApIHtcbiAgICAgICAgICBjb25zdCBlciA9IHRoaXMuZmluZEJlc3RUYXJnZXQoJ3JvdWdoX2VyJyk7XG4gICAgICAgICAgaWYgKGVyKSB0aGlzLnRyeVJvdXRlKG9yZywgZXIpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKG9yZy50eXBlID09PSAncm91Z2hfZXInKSB7XG4gICAgICAgIGlmIChvcmcuaW5wdXRDb3VudCA+IDAgJiYgb3JnLm91dHB1dENvdW50IDwgb3JnLm1heE91dHB1dCkge1xuICAgICAgICAgIGlmICh0aGlzLmF0cCA+PSAyKSB7XG4gICAgICAgICAgICBjb25zdCBzdGVwID0gKGR0IC8gb3JnLnByb2Nlc3NEdXJhdGlvbikgKiB0aGlzLnByb2Nlc3NTcGVlZE11bHQgKiBzbHVkZ2VGYWN0b3I7XG4gICAgICAgICAgICBvcmcucHJvZ3Jlc3MgKz0gc3RlcDtcbiAgICAgICAgICAgIHRoaXMuYXRwID0gTWF0aC5tYXgoMCwgdGhpcy5hdHAgLSAyLjYgKiBkdCk7XG4gICAgICAgICAgICBvcmcuaGVhdCA9IE1hdGgubWluKDEwMCwgb3JnLmhlYXQgKyA2LjUgKiB0aGlzLmhlYXRXYXN0ZU11bHQgKiBkdCk7XG4gICAgICAgICAgICBpZiAob3JnLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICAgICAgb3JnLnByb2dyZXNzID0gMDtcbiAgICAgICAgICAgICAgb3JnLmlucHV0Q291bnQgLT0gMTtcbiAgICAgICAgICAgICAgb3JnLm91dHB1dENvdW50ICs9IDE7XG4gICAgICAgICAgICAgIG9yZy5mbGFzaFRpbWVyID0gMC4yNTtcbiAgICAgICAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhvcmcueCwgb3JnLnksIDB4M2VmMGZmLCA3LCA3NSk7XG4gICAgICAgICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC4zNCAqIHRoaXMuaGVhdFdhc3RlTXVsdCkge1xuICAgICAgICAgICAgICAgIHRoaXMuc3Bhd25XYXN0ZU5lYXIob3JnLngsIG9yZy55KTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBvcmcuaGVhdCA9IE1hdGgubWF4KDAsIG9yZy5oZWF0IC0gNyAqIGR0KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmICh0aGlzLmZsYWdzLmF1dG9FclRvR29sZ2kgJiYgb3JnLm91dHB1dENvdW50ID4gMCkge1xuICAgICAgICAgIGNvbnN0IGdvbGdpID0gdGhpcy5maW5kQmVzdFRhcmdldCgnZ29sZ2knKTtcbiAgICAgICAgICBpZiAoZ29sZ2kpIHRoaXMudHJ5Um91dGUob3JnLCBnb2xnaSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAob3JnLnR5cGUgPT09ICdnb2xnaScpIHtcbiAgICAgICAgaWYgKG9yZy5pbnB1dENvdW50ID4gMCAmJiBvcmcub3V0cHV0Q291bnQgPCBvcmcubWF4T3V0cHV0KSB7XG4gICAgICAgICAgaWYgKHRoaXMuYXRwID49IDIpIHtcbiAgICAgICAgICAgIGNvbnN0IHN0ZXAgPSAoZHQgLyBvcmcucHJvY2Vzc0R1cmF0aW9uKSAqIHRoaXMucHJvY2Vzc1NwZWVkTXVsdCAqIHNsdWRnZUZhY3RvcjtcbiAgICAgICAgICAgIG9yZy5wcm9ncmVzcyArPSBzdGVwO1xuICAgICAgICAgICAgdGhpcy5hdHAgPSBNYXRoLm1heCgwLCB0aGlzLmF0cCAtIDIuNSAqIGR0KTtcbiAgICAgICAgICAgIG9yZy5oZWF0ID0gTWF0aC5taW4oMTAwLCBvcmcuaGVhdCArIDYuMCAqIHRoaXMuaGVhdFdhc3RlTXVsdCAqIGR0KTtcbiAgICAgICAgICAgIGlmIChvcmcucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICAgICAgICBvcmcucHJvZ3Jlc3MgPSAwO1xuICAgICAgICAgICAgICBvcmcuaW5wdXRDb3VudCAtPSAxO1xuICAgICAgICAgICAgICBvcmcub3V0cHV0Q291bnQgKz0gMTtcbiAgICAgICAgICAgICAgb3JnLmZsYXNoVGltZXIgPSAwLjI1O1xuICAgICAgICAgICAgICB0aGlzLnNwYXduU3BhcmtzKG9yZy54LCBvcmcueSwgMHhmZmJlNDIsIDgsIDg1KTtcbiAgICAgICAgICAgICAgLy8gQXV0b21hdGljYWxseSBsYXVuY2ggcGFja2FnZWQgdmVzaWNsZSB0byBDZWxsIE1lbWJyYW5lIEV4cG9ydCBQb3J0IVxuICAgICAgICAgICAgICBjb25zdCBwb3J0ID0gdGhpcy5vcmdhbmVsbGVzLmZpbmQoKG8pID0+IG8udHlwZSA9PT0gJ2V4cG9ydF9wb3J0Jyk7XG4gICAgICAgICAgICAgIGlmIChwb3J0KSB7XG4gICAgICAgICAgICAgICAgdGhpcy50cnlSb3V0ZShvcmcsIHBvcnQpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIG9yZy5oZWF0ID0gTWF0aC5tYXgoMCwgb3JnLmhlYXQgLSA3ICogZHQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKG9yZy50eXBlID09PSAnbWl0b2Nob25kcmlvbicpIHtcbiAgICAgICAgaWYgKHRoaXMuZ2x1Y29zZSA+PSA0ICYmIHRoaXMub3h5Z2VuID49IDQgJiYgdGhpcy5hdHAgPCAxOTUpIHtcbiAgICAgICAgICBvcmcucHJvZ3Jlc3MgKz0gKGR0IC8gb3JnLnByb2Nlc3NEdXJhdGlvbikgKiBzbHVkZ2VGYWN0b3I7XG4gICAgICAgICAgb3JnLmhlYXQgPSBNYXRoLm1pbigxMDAsIG9yZy5oZWF0ICsgNS4yICogdGhpcy5oZWF0V2FzdGVNdWx0ICogZHQpO1xuICAgICAgICAgIGlmIChvcmcucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICAgICAgb3JnLnByb2dyZXNzID0gMDtcbiAgICAgICAgICAgIHRoaXMuZ2x1Y29zZSA9IE1hdGgubWF4KDAsIHRoaXMuZ2x1Y29zZSAtIDQpO1xuICAgICAgICAgICAgdGhpcy5veHlnZW4gPSBNYXRoLm1heCgwLCB0aGlzLm94eWdlbiAtIDQpO1xuICAgICAgICAgICAgY29uc3QgZ2FpbiA9IE1hdGgucm91bmQoMTQgKiB0aGlzLm1pdG9PdXRwdXRNdWx0KTtcbiAgICAgICAgICAgIHRoaXMuYXRwID0gTWF0aC5taW4oMjAwLCB0aGlzLmF0cCArIGdhaW4pO1xuICAgICAgICAgICAgb3JnLmZsYXNoVGltZXIgPSAwLjIyO1xuICAgICAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhvcmcueCwgb3JnLnksIDB4ZmZkMjRjLCA4LCA4MCk7XG4gICAgICAgICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuMjIgKiB0aGlzLmhlYXRXYXN0ZU11bHQpIHtcbiAgICAgICAgICAgICAgdGhpcy5zcGF3bldhc3RlTmVhcihvcmcueCwgb3JnLnkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBvcmcuaGVhdCA9IE1hdGgubWF4KDAsIG9yZy5oZWF0IC0gOCAqIGR0KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChvcmcudHlwZSA9PT0gJ2x5c29zb21lJykge1xuICAgICAgICBpZiAob3JnLm91dHB1dENvdW50IDwgb3JnLm1heE91dHB1dCkge1xuICAgICAgICAgIG9yZy5wcm9ncmVzcyArPSAoZHQgLyBvcmcucHJvY2Vzc0R1cmF0aW9uKSAqIHNsdWRnZUZhY3RvcjtcbiAgICAgICAgICBpZiAob3JnLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICAgIG9yZy5wcm9ncmVzcyA9IDA7XG4gICAgICAgICAgICBvcmcub3V0cHV0Q291bnQgKz0gMTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgb3JnLmhlYXQgPSBNYXRoLm1heCgwLCBvcmcuaGVhdCAtIDggKiBkdCk7XG4gICAgICAgIGlmICh0aGlzLmZsYWdzLmF1dG9MeXNvc29tZSAmJiBvcmcub3V0cHV0Q291bnQgPiAwICYmIHRoaXMud2FzdGVzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgICBjb25zdCB3ID0gdGhpcy5maW5kTmVhcmVzdFdhc3RlKG9yZy54LCBvcmcueSk7XG4gICAgICAgICAgaWYgKHcpIHRoaXMuZGlzcGF0Y2hFbnp5bWVUb1dhc3RlKG9yZywgdywgMSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgb3ZlcmhlYXQgamFtXG4gICAgICBpZiAob3JnLmhlYXQgPj0gMTAwICYmICFvcmcuamFtbWVkKSB7XG4gICAgICAgIG9yZy5qYW1tZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdzdGVhbScsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICAgICAgICB0aGlzLnNob3dBbGVydChgJHtvcmcubGFiZWx9IE9WRVJIRUFURUQgXHUyMDE0IFRhcCB0byB2ZW50IHN0ZWFtIWAsICdkYW5nZXInLCAzLjApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBmbHlpbmcgcmVzb3VyY2UgcGFja2V0c1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhY2tldHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhY2tldHNbaV07XG4gICAgICBwLnQgKz0gcC5zcGVlZCAqIGR0O1xuICAgICAgaWYgKHAudCA+PSAxKSB7XG4gICAgICAgIHRoaXMub25QYWNrZXRBcnJpdmVkKHApO1xuICAgICAgICB0aGlzLnBhY2tldHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIEdhbWUgT3ZlclxuICAgIGlmICh0aGlzLmhlYWx0aCA8PSAwKSB7XG4gICAgICB0aGlzLmhlYWx0aCA9IDA7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmdhbWVPdmVyUmVhc29uID0gJ1RveGljIGNlbGx1bGFyIHdhc3RlIG92ZXJ3aGVsbWVkIHRoZSBvcmdhbmVsbGVzIGFuZCBzdGFsbGVkIGhvbWVvc3Rhc2lzLic7XG4gICAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5mbG9vcih0aGlzLnNjb3JlKTtcbiAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnYmVzdFNjb3JlJywgdGhpcy5iZXN0U2NvcmUpO1xuICAgICAgfVxuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnYWxhcm0nLCB7IHZvbHVtZTogMC44IH0pO1xuICAgICAgdGhpcy5lbWl0VUlTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25QYWNrZXRBcnJpdmVkKHA6IFBhY2tldEVudGl0eSk6IHZvaWQge1xuICAgIGlmIChwLmtpbmQgPT09ICdtcm5hJyAmJiBwLnRhcmdldE9yZ2FuZWxsZUlkKSB7XG4gICAgICBjb25zdCBkc3QgPSB0aGlzLm9yZ2FuZWxsZXMuZmluZCgobykgPT4gby5pZCA9PT0gcC50YXJnZXRPcmdhbmVsbGVJZCk7XG4gICAgICBpZiAoZHN0KSB7XG4gICAgICAgIGRzdC5pbnB1dENvdW50ID0gTWF0aC5taW4oZHN0Lm1heElucHV0LCBkc3QuaW5wdXRDb3VudCArIDEpO1xuICAgICAgICBkc3QuZmxhc2hUaW1lciA9IDAuMjtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhkc3QueCwgZHN0LnksIDB4ZTg2YmZmLCA4LCA3MCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChwLmtpbmQgPT09ICdwcm90ZWluJyAmJiBwLnRhcmdldE9yZ2FuZWxsZUlkKSB7XG4gICAgICBjb25zdCBkc3QgPSB0aGlzLm9yZ2FuZWxsZXMuZmluZCgobykgPT4gby5pZCA9PT0gcC50YXJnZXRPcmdhbmVsbGVJZCk7XG4gICAgICBpZiAoZHN0KSB7XG4gICAgICAgIGRzdC5pbnB1dENvdW50ID0gTWF0aC5taW4oZHN0Lm1heElucHV0LCBkc3QuaW5wdXRDb3VudCArIDEpO1xuICAgICAgICBkc3QuZmxhc2hUaW1lciA9IDAuMjtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhkc3QueCwgZHN0LnksIDB4M2VmMGZmLCA4LCA3MCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChwLmtpbmQgPT09ICd2ZXNpY2xlJyAmJiBwLnRhcmdldE9yZ2FuZWxsZUlkKSB7XG4gICAgICBjb25zdCBkc3QgPSB0aGlzLm9yZ2FuZWxsZXMuZmluZCgobykgPT4gby5pZCA9PT0gcC50YXJnZXRPcmdhbmVsbGVJZCk7XG4gICAgICBjb25zdCBweCA9IGRzdCA/IGRzdC54IDogcC50b1g7XG4gICAgICBjb25zdCBweSA9IGRzdCA/IGRzdC55IDogcC50b1k7XG4gICAgICB0aGlzLmV4cG9ydGVkSW5TaGlmdCArPSAxO1xuICAgICAgdGhpcy50b3RhbEV4cG9ydGVkICs9IDE7XG4gICAgICB0aGlzLnNjb3JlICs9IDEwMCArIHRoaXMuc2hpZnQgKiAyNTtcbiAgICAgIHRoaXMuaGVhbHRoID0gTWF0aC5taW4oMTAwLCB0aGlzLmhlYWx0aCArIDQpO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgndmVzaWNsZScsIHsgdm9sdW1lOiAwLjg1LCByYXRlOiAxLjA1IH0pO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyhweCwgcHksIDB4ZmZkMjRjLCAxOCwgMTMwKTtcbiAgICAgIHRoaXMuc3Bhd25Qb3B1cChweCAtIDIwLCBweSAtIDQ1LCBgRVhQT1JURUQhICskezEwMCArIHRoaXMuc2hpZnQgKiAyNX1gLCAnI2ZmZTA3MicpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoOTAsIDAuMDAzKTtcblxuICAgICAgLy8gQ2hlY2sgU2hpZnQgUXVvdGEgQ29tcGxldGUhXG4gICAgICBpZiAodGhpcy5leHBvcnRlZEluU2hpZnQgPj0gdGhpcy5zaGlmdFF1b3RhKSB7XG4gICAgICAgIHRoaXMub25TaGlmdENvbXBsZXRlKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChwLmtpbmQgPT09ICdlbnp5bWUnICYmIHAudGFyZ2V0V2FzdGVJZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICB0aGlzLmRhbWFnZVdhc3RlKHAudGFyZ2V0V2FzdGVJZCwgMSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvblNoaWZ0Q29tcGxldGUoKTogdm9pZCB7XG4gICAgdGhpcy5zY29yZSArPSAxNTAgKiB0aGlzLnNoaWZ0O1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5mbG9vcih0aGlzLnNjb3JlKTtcbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2Jlc3RTY29yZScsIHRoaXMuYmVzdFNjb3JlKTtcbiAgICB9XG4gICAgdGhpcy51cGdyYWRlcyA9IGJ1aWxkVXBncmFkZUNob2ljZXModGhpcy5mbGFncyk7XG4gICAgdGhpcy5zY3JlZW4gPSAndXBncmFkZSc7XG4gICAgdGhpcy5zZWxlY3RlZE9yZ0lkID0gbnVsbDtcbiAgICB0aGlzLmRyYWdTb3VyY2VJZCA9IG51bGw7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgndXBncmFkZScsIHsgdm9sdW1lOiAwLjkgfSk7XG4gICAgdGhpcy5lbWl0VUlTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNb3RlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMubW90ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLm1vdGVzW2ldO1xuICAgICAgbS5waGFzZSArPSBkdCAqIDM7XG4gICAgICBtLnggKz0gbS52eCAqIGR0O1xuICAgICAgbS55ICs9IG0udnkgKiBkdDtcbiAgICAgIGlmIChtLnggPCAxMTAgfHwgbS54ID4gV09STERfV0lEVEggLSAxMTApIG0udnggKj0gLTE7XG4gICAgICBpZiAobS55IDwgMTIwIHx8IG0ueSA+IFdPUkxEX0hFSUdIVCAtIDExMCkgbS52eSAqPSAtMTtcbiAgICAgIG0ubGlmZSAtPSBkdDtcblxuICAgICAgY29uc3QgdmlzID0gdGhpcy5tb3RlVmlzdWFscy5nZXQobS5pZCk7XG4gICAgICBpZiAodmlzKSB7XG4gICAgICAgIHZpcy5jb250YWluZXIuc2V0UG9zaXRpb24obS54LCBtLnkgKyBNYXRoLnNpbihtLnBoYXNlKSAqIDUpO1xuICAgICAgICBjb25zdCBhbHBoYSA9IG0ubGlmZSA8IDEuNSA/IE1hdGgubWF4KDAuMTUsIG0ubGlmZSAvIDEuNSkgOiAxO1xuICAgICAgICB2aXMuY29udGFpbmVyLnNldEFscGhhKGFscGhhKTtcbiAgICAgIH1cblxuICAgICAgaWYgKG0ubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMubW90ZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICB2aXM/LmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMubW90ZVZpc3VhbHMuZGVsZXRlKG0uaWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3BhcmtzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy52eCAqPSAwLjk0O1xuICAgICAgcy52eSAqPSAwLjk0O1xuICAgICAgcy5saWZlIC09IGR0O1xuICAgICAgaWYgKHMubGlmZSA8PSAwKSB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEeW5hbWljTGF5ZXJzKCk6IHZvaWQge1xuICAgIC8vIDEuIEN5dG9za2VsZXRvbiB0cmFuc3BvcnQgbGFuZXNcbiAgICB0aGlzLmxhbmVHZnguY2xlYXIoKTtcbiAgICBjb25zdCBudWMgPSB0aGlzLm9yZ2FuZWxsZXMuZmluZCgobykgPT4gby50eXBlID09PSAnbnVjbGV1cycpO1xuICAgIGNvbnN0IGVycyA9IHRoaXMub3JnYW5lbGxlcy5maWx0ZXIoKG8pID0+IG8udHlwZSA9PT0gJ3JvdWdoX2VyJyk7XG4gICAgY29uc3QgZ29sZ2kgPSB0aGlzLm9yZ2FuZWxsZXMuZmluZCgobykgPT4gby50eXBlID09PSAnZ29sZ2knKTtcbiAgICBjb25zdCBwb3J0ID0gdGhpcy5vcmdhbmVsbGVzLmZpbmQoKG8pID0+IG8udHlwZSA9PT0gJ2V4cG9ydF9wb3J0Jyk7XG5cbiAgICBpZiAobnVjKSB7XG4gICAgICBmb3IgKGNvbnN0IGVyIG9mIGVycykge1xuICAgICAgICB0aGlzLmRyYXdMYW5lKG51Yy54LCBudWMueSwgZXIueCwgZXIueSwgMHhkOTRkZmYsIHRoaXMuZmxhZ3MuYXV0b01ybmFUb0VyKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGdvbGdpKSB7XG4gICAgICBmb3IgKGNvbnN0IGVyIG9mIGVycykge1xuICAgICAgICB0aGlzLmRyYXdMYW5lKGVyLngsIGVyLnksIGdvbGdpLngsIGdvbGdpLnksIDB4MmJlNmZmLCB0aGlzLmZsYWdzLmF1dG9FclRvR29sZ2kpO1xuICAgICAgfVxuICAgICAgaWYgKHBvcnQpIHtcbiAgICAgICAgdGhpcy5kcmF3TGFuZShnb2xnaS54LCBnb2xnaS55LCBwb3J0LngsIHBvcnQueSwgMHhmZmFhM2IsIHRydWUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIE9yZ2FuZWxsZSByaW5ncywgcXVldWUgcGlwcywgcHVsc2UgJiBoZWF0IHN0YXRlc1xuICAgIGZvciAoY29uc3Qgb3JnIG9mIHRoaXMub3JnYW5lbGxlcykge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy5vcmdWaXN1YWxzLmdldChvcmcuaWQpO1xuICAgICAgaWYgKCF2aXMpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBicmVhdGggPSAxICsgTWF0aC5zaW4ob3JnLnB1bHNlUGhhc2UpICogKG9yZy5wb3dlcmVkID8gMC4wMzIgOiAwLjAwOCk7XG4gICAgICB2aXMuc3ByaXRlLnNldFNjYWxlKG9yZy5iYXNlU2NhbGUgKiBicmVhdGgpO1xuXG4gICAgICBpZiAoIW9yZy5wb3dlcmVkKSB7XG4gICAgICAgIHZpcy5zcHJpdGUuc2V0QWxwaGEoMC40NSk7XG4gICAgICAgIHZpcy5nbG93LnNldEFscGhhKDAuMDUpO1xuICAgICAgfSBlbHNlIGlmIChvcmcuZmxhc2hUaW1lciA+IDApIHtcbiAgICAgICAgdmlzLnNwcml0ZS5zZXRBbHBoYSgxKTtcbiAgICAgICAgdmlzLnNwcml0ZS5zZXRUaW50KDB4ZmZmZmZmKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgICAgICB2aXMuZ2xvdy5zZXRBbHBoYSgwLjMyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZpcy5zcHJpdGUuc2V0QWxwaGEoMSk7XG4gICAgICAgIHZpcy5zcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICAgIHZpcy5nbG93LnNldEFscGhhKG9yZy5zbHVkZ2VkID8gMC4yNSA6IDAuMTQpO1xuICAgICAgfVxuICAgICAgdmlzLmdsb3cuc2V0RmlsbFN0eWxlKG9yZy5qYW1tZWQgPyAweGZmNDA0MCA6IG9yZy5zbHVkZ2VkID8gMHg5YjMwZmYgOiBvcmcuY29sb3IsIHZpcy5nbG93LmFscGhhKTtcblxuICAgICAgLy8gUG93ZXIgYnV0dG9uIHN0eWxpbmdcbiAgICAgIGlmIChvcmcudHlwZSAhPT0gJ2V4cG9ydF9wb3J0Jykge1xuICAgICAgICB2aXMucHdyQmcuc2V0RmlsbFN0eWxlKG9yZy5wb3dlcmVkID8gMHgwYTQ0NTIgOiAweDNiMWYyYiwgMC45Mik7XG4gICAgICAgIHZpcy5wd3JCZy5zZXRTdHJva2VTdHlsZSgxLjUsIG9yZy5wb3dlcmVkID8gMHg1ZWVlZmYgOiAweGZmNmU4YSwgMC44NSk7XG4gICAgICAgIHZpcy5wd3JUZXh0LnNldFRleHQob3JnLnBvd2VyZWQgPyAnUFdSIE9OJyA6ICdPRkYnKTtcbiAgICAgICAgdmlzLnB3clRleHQuc2V0Q29sb3Iob3JnLnBvd2VyZWQgPyAnIzdkZmZiMicgOiAnI2ZmOGVhNicpO1xuICAgICAgfVxuXG4gICAgICAvLyBEaWVnZXRpYyBwcm9ncmVzcyAmIGhlYXQgcmluZ3NcbiAgICAgIGNvbnN0IGcgPSB2aXMucmluZ0dmeDtcbiAgICAgIGcuY2xlYXIoKTtcblxuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHRoaXMuc2VsZWN0ZWRPcmdJZCA9PT0gb3JnLmlkIHx8IHRoaXMuZHJhZ1NvdXJjZUlkID09PSBvcmcuaWQ7XG4gICAgICBpZiAoaXNTZWxlY3RlZCkge1xuICAgICAgICBnLmxpbmVTdHlsZSgzLjUsIDB4ZmZmZmZmLCAwLjkpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZSgwLCAwLCA3Mik7XG4gICAgICB9XG5cbiAgICAgIC8vIEhpZ2hsaWdodCB2YWxpZCBkcm9wIHRhcmdldHMgd2hpbGUgZHJhZ2dpbmcvc2VsZWN0ZWRcbiAgICAgIGNvbnN0IGFjdGl2ZVNyY0lkID0gdGhpcy5kcmFnU291cmNlSWQgfHwgdGhpcy5zZWxlY3RlZE9yZ0lkO1xuICAgICAgaWYgKGFjdGl2ZVNyY0lkICYmIGFjdGl2ZVNyY0lkICE9PSBvcmcuaWQpIHtcbiAgICAgICAgY29uc3Qgc3JjID0gdGhpcy5vcmdhbmVsbGVzLmZpbmQoKG8pID0+IG8uaWQgPT09IGFjdGl2ZVNyY0lkKTtcbiAgICAgICAgaWYgKHNyYyAmJiB0aGlzLmlzVmFsaWRSb3V0ZVBhaXIoc3JjLnR5cGUsIG9yZy50eXBlKSkge1xuICAgICAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA4KTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSg0LCAweDdkZmZlYSwgcHVsc2UpO1xuICAgICAgICAgIGcuc3Ryb2tlQ2lyY2xlKDAsIDAsIDc1KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBCYXNlIHN1YnRsZSB0cmFja1xuICAgICAgZy5saW5lU3R5bGUoNCwgMHgwMzIyMmQsIDAuNzUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoMCwgMCwgNjQpO1xuXG4gICAgICAvLyBXb3JrIHByb2dyZXNzIGFyY1xuICAgICAgaWYgKG9yZy5wcm9ncmVzcyA+IDAuMDEpIHtcbiAgICAgICAgZy5saW5lU3R5bGUoNC41LCBvcmcuY29sb3IsIDAuOTUpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLmFyYygwLCAwLCA2NCwgLU1hdGguUEkgLyAyLCAtTWF0aC5QSSAvIDIgKyBNYXRoLlBJICogMiAqIG9yZy5wcm9ncmVzcywgZmFsc2UpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cblxuICAgICAgLy8gSGVhdCBnYXVnZSBhcmMgKG91dGVyIHJlZC1vcmFuZ2UpXG4gICAgICBpZiAob3JnLmhlYXQgPiAyNSkge1xuICAgICAgICBjb25zdCBoZWF0UmF0aW8gPSBNYXRoLm1pbigxLCBvcmcuaGVhdCAvIDEwMCk7XG4gICAgICAgIGcubGluZVN0eWxlKDMuNSwgb3JnLmphbW1lZCA/IDB4ZmYyYjU1IDogMHhmZjhjMzgsIDAuOSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcuYXJjKDAsIDAsIDU4LCBNYXRoLlBJICogMC43NSwgTWF0aC5QSSAqIDAuNzUgKyBNYXRoLlBJICogMS41ICogaGVhdFJhdGlvLCBmYWxzZSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBJbnB1dCBxdWV1ZSBwaXBzIChsZWZ0KSAmIE91dHB1dCByZWFkeSBwaXBzIChyaWdodClcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgb3JnLmlucHV0Q291bnQ7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gTWF0aC5QSSAtIDAuNTUgKyBpICogMC4zNDtcbiAgICAgICAgZy5maWxsU3R5bGUob3JnLnR5cGUgPT09ICdyb3VnaF9lcicgPyAweGU4NmJmZiA6IDB4M2VmMGZmLCAxKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKE1hdGguY29zKGEpICogNjQsIE1hdGguc2luKGEpICogNjQsIDYpO1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4MDMxZDI2LCAxKTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUoTWF0aC5jb3MoYSkgKiA2NCwgTWF0aC5zaW4oYSkgKiA2NCwgNik7XG4gICAgICB9XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IG9yZy5vdXRwdXRDb3VudDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAtMC41NSArIGkgKiAwLjM0O1xuICAgICAgICBjb25zdCBwaXBDb2xvciA9XG4gICAgICAgICAgb3JnLnR5cGUgPT09ICdudWNsZXVzJ1xuICAgICAgICAgICAgPyAweGU4NmJmZlxuICAgICAgICAgICAgOiBvcmcudHlwZSA9PT0gJ3JvdWdoX2VyJ1xuICAgICAgICAgICAgICA/IDB4M2VmMGZmXG4gICAgICAgICAgICAgIDogb3JnLnR5cGUgPT09ICdnb2xnaSdcbiAgICAgICAgICAgICAgICA/IDB4ZmZiZTQyXG4gICAgICAgICAgICAgICAgOiAweDcyZmY1OTtcbiAgICAgICAgZy5maWxsU3R5bGUocGlwQ29sb3IsIDEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoTWF0aC5jb3MoYSkgKiA2NCwgTWF0aC5zaW4oYSkgKiA2NCwgNi41KTtcbiAgICAgICAgZy5saW5lU3R5bGUoMS41LCAweDAzMWQyNiwgMSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKE1hdGguY29zKGEpICogNjQsIE1hdGguc2luKGEpICogNjQsIDYuNSk7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbmNpc2UgZGllZ2V0aWMgc3RhdHVzIGxpbmVcbiAgICAgIGlmIChvcmcuamFtbWVkKSB7XG4gICAgICAgIHZpcy5zdGF0dXNUZXh0LnNldFRleHQoJ09WRVJIRUFURUQhIFRBUCcpO1xuICAgICAgICB2aXMuc3RhdHVzVGV4dC5zZXRDb2xvcignI2ZmN2E5MicpO1xuICAgICAgfSBlbHNlIGlmICghb3JnLnBvd2VyZWQpIHtcbiAgICAgICAgdmlzLnN0YXR1c1RleHQuc2V0VGV4dCgnQ09PTElORy4uLicpO1xuICAgICAgICB2aXMuc3RhdHVzVGV4dC5zZXRDb2xvcignIzhiYjhjMicpO1xuICAgICAgfSBlbHNlIGlmIChvcmcuc2x1ZGdlZCkge1xuICAgICAgICB2aXMuc3RhdHVzVGV4dC5zZXRUZXh0KCdTTFVER0VEICgtNDUlKScpO1xuICAgICAgICB2aXMuc3RhdHVzVGV4dC5zZXRDb2xvcignI2Q4OGNmZicpO1xuICAgICAgfSBlbHNlIGlmIChvcmcudHlwZSA9PT0gJ251Y2xldXMnKSB7XG4gICAgICAgIHZpcy5zdGF0dXNUZXh0LnNldFRleHQoYG1STkE6ICR7b3JnLm91dHB1dENvdW50fS8ke29yZy5tYXhPdXRwdXR9YCk7XG4gICAgICAgIHZpcy5zdGF0dXNUZXh0LnNldENvbG9yKCcjZjBhOGZmJyk7XG4gICAgICB9IGVsc2UgaWYgKG9yZy50eXBlID09PSAncm91Z2hfZXInKSB7XG4gICAgICAgIHZpcy5zdGF0dXNUZXh0LnNldFRleHQoYElOOiR7b3JnLmlucHV0Q291bnR9ICBQUk86JHtvcmcub3V0cHV0Q291bnR9YCk7XG4gICAgICAgIHZpcy5zdGF0dXNUZXh0LnNldENvbG9yKCcjOGZmM2ZmJyk7XG4gICAgICB9IGVsc2UgaWYgKG9yZy50eXBlID09PSAnZ29sZ2knKSB7XG4gICAgICAgIHZpcy5zdGF0dXNUZXh0LnNldFRleHQoYFBLRzoke29yZy5pbnB1dENvdW50fSAgVkVTOiR7b3JnLm91dHB1dENvdW50fWApO1xuICAgICAgICB2aXMuc3RhdHVzVGV4dC5zZXRDb2xvcignI2ZmZDA4MCcpO1xuICAgICAgfSBlbHNlIGlmIChvcmcudHlwZSA9PT0gJ21pdG9jaG9uZHJpb24nKSB7XG4gICAgICAgIHZpcy5zdGF0dXNUZXh0LnNldFRleHQoJ1RBUCBGT1IgK0FUUCcpO1xuICAgICAgICB2aXMuc3RhdHVzVGV4dC5zZXRDb2xvcignI2ZmZTA3MicpO1xuICAgICAgfSBlbHNlIGlmIChvcmcudHlwZSA9PT0gJ2x5c29zb21lJykge1xuICAgICAgICB2aXMuc3RhdHVzVGV4dC5zZXRUZXh0KGBFTlpZTUVTOiAke29yZy5vdXRwdXRDb3VudH0vJHtvcmcubWF4T3V0cHV0fWApO1xuICAgICAgICB2aXMuc3RhdHVzVGV4dC5zZXRDb2xvcignI2E2ZmY5NCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdmlzLnN0YXR1c1RleHQuc2V0VGV4dChgJHt0aGlzLmV4cG9ydGVkSW5TaGlmdH0vJHt0aGlzLnNoaWZ0UXVvdGF9IFNFTlRgKTtcbiAgICAgICAgdmlzLnN0YXR1c1RleHQuc2V0Q29sb3IoJyM4Y2Y3ZTgnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBXYXN0ZSB2aXN1YWxzXG4gICAgZm9yIChjb25zdCB3IG9mIHRoaXMud2FzdGVzKSB7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLndhc3RlVmlzdWFscy5nZXQody5pZCk7XG4gICAgICBpZiAoIXZpcykgY29udGludWU7XG4gICAgICBjb25zdCB3b2JibGUgPSAxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNCArIHcuaWQpICogMC4wNTtcbiAgICAgIHZpcy5zcHJpdGUuc2V0U2NhbGUody5zY2FsZSAqIHdvYmJsZSk7XG4gICAgICB2aXMuYXVyYS5zZXRTY2FsZSgwLjk1ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy41ICsgdy5pZCkgKiAwLjEyKTtcbiAgICAgIHZpcy5ocEdmeC5jbGVhcigpO1xuICAgICAgaWYgKHcubWF4SHAgPiAxKSB7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdy5tYXhIcDsgaSsrKSB7XG4gICAgICAgICAgdmlzLmhwR2Z4LmZpbGxTdHlsZShpIDwgdy5ocCA/IDB4ZDk2NmZmIDogMHgyMjEwMmMsIDEpO1xuICAgICAgICAgIHZpcy5ocEdmeC5maWxsQ2lyY2xlKC04ICsgaSAqIDE2LCAzNiwgNC41KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIEZseWluZyBwYWNrZXRzXG4gICAgdGhpcy5wYWNrZXRHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYWNrZXRzKSB7XG4gICAgICBjb25zdCB1ID0gMSAtIHAudDtcbiAgICAgIGNvbnN0IHggPSB1ICogdSAqIHAuZnJvbVggKyAyICogdSAqIHAudCAqIHAuY3RybFggKyBwLnQgKiBwLnQgKiBwLnRvWDtcbiAgICAgIGNvbnN0IHkgPSB1ICogdSAqIHAuZnJvbVkgKyAyICogdSAqIHAudCAqIHAuY3RybFkgKyBwLnQgKiBwLnQgKiBwLnRvWTtcblxuICAgICAgdGhpcy5wYWNrZXRHZnguZmlsbFN0eWxlKHAuY29sb3IsIDAuMzIpO1xuICAgICAgdGhpcy5wYWNrZXRHZnguZmlsbENpcmNsZSh4LCB5LCBwLmtpbmQgPT09ICd2ZXNpY2xlJyA/IDE2IDogMTIpO1xuICAgICAgdGhpcy5wYWNrZXRHZnguZmlsbFN0eWxlKHAuY29sb3IsIDEpO1xuICAgICAgdGhpcy5wYWNrZXRHZnguZmlsbENpcmNsZSh4LCB5LCBwLmtpbmQgPT09ICd2ZXNpY2xlJyA/IDkgOiA2LjUpO1xuICAgICAgdGhpcy5wYWNrZXRHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjkpO1xuICAgICAgdGhpcy5wYWNrZXRHZnguZmlsbENpcmNsZSh4IC0gMiwgeSAtIDIsIDMpO1xuICAgIH1cblxuICAgIC8vIDUuIFNwYXJrc1xuICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1heCgwLCBzLmxpZmUgLyBzLm1heExpZmUpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUocy5jb2xvciwgYSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUocy54LCBzLnksIHMucmFkaXVzICogKDAuNCArIDAuNiAqIGEpKTtcbiAgICB9XG5cbiAgICAvLyA2LiBEcmFnIHRldGhlciBiZWFtXG4gICAgdGhpcy50ZXRoZXJHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5kcmFnU291cmNlSWQpIHtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMub3JnYW5lbGxlcy5maW5kKChvKSA9PiBvLmlkID09PSB0aGlzLmRyYWdTb3VyY2VJZCk7XG4gICAgICBpZiAoc3JjKSB7XG4gICAgICAgIHRoaXMudGV0aGVyR2Z4LmxpbmVTdHlsZSg1LCBzcmMuY29sb3IsIDAuNCk7XG4gICAgICAgIHRoaXMudGV0aGVyR2Z4LmxpbmVCZXR3ZWVuKHNyYy54LCBzcmMueSwgdGhpcy5wb2ludGVyV29ybGQueCwgdGhpcy5wb2ludGVyV29ybGQueSk7XG4gICAgICAgIHRoaXMudGV0aGVyR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmZmZmZmLCAwLjkpO1xuICAgICAgICB0aGlzLnRldGhlckdmeC5saW5lQmV0d2VlbihzcmMueCwgc3JjLnksIHRoaXMucG9pbnRlcldvcmxkLngsIHRoaXMucG9pbnRlcldvcmxkLnkpO1xuICAgICAgICB0aGlzLnRldGhlckdmeC5maWxsU3R5bGUoc3JjLmNvbG9yLCAwLjg1KTtcbiAgICAgICAgdGhpcy50ZXRoZXJHZnguZmlsbENpcmNsZSh0aGlzLnBvaW50ZXJXb3JsZC54LCB0aGlzLnBvaW50ZXJXb3JsZC55LCA4KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdMYW5lKHgxOiBudW1iZXIsIHkxOiBudW1iZXIsIHgyOiBudW1iZXIsIHkyOiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGF1dG9tYXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubGFuZUdmeC5saW5lU3R5bGUoYXV0b21hdGVkID8gNiA6IDQsIGNvbG9yLCBhdXRvbWF0ZWQgPyAwLjQ4IDogMC4zKTtcbiAgICB0aGlzLmxhbmVHZngubGluZUJldHdlZW4oeDEsIHkxLCB4MiwgeTIpO1xuXG4gICAgLy8gRmxvd2luZyBkaXJlY3Rpb25hbCBwdWxzZSBiZWFkc1xuICAgIGNvbnN0IHNwZWVkID0gYXV0b21hdGVkID8gMC42NSA6IDAuMzU7XG4gICAgZm9yIChsZXQgayA9IDA7IGsgPCAyOyBrKyspIHtcbiAgICAgIGNvbnN0IHQgPSAodGhpcy5lbGFwc2VkICogc3BlZWQgKyBrICogMC41KSAlIDE7XG4gICAgICBjb25zdCBweCA9IHgxICsgKHgyIC0geDEpICogdDtcbiAgICAgIGNvbnN0IHB5ID0geTEgKyAoeTIgLSB5MSkgKiB0O1xuICAgICAgdGhpcy5sYW5lR2Z4LmZpbGxTdHlsZShjb2xvciwgYXV0b21hdGVkID8gMC45MiA6IDAuNjUpO1xuICAgICAgdGhpcy5sYW5lR2Z4LmZpbGxDaXJjbGUocHgsIHB5LCBhdXRvbWF0ZWQgPyA1IDogMy41KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGlzVmFsaWRSb3V0ZVBhaXIoc3JjOiBPcmdhbmVsbGVUeXBlLCBkc3Q6IE9yZ2FuZWxsZVR5cGUpOiBib29sZWFuIHtcbiAgICByZXR1cm4gKFxuICAgICAgKHNyYyA9PT0gJ251Y2xldXMnICYmIGRzdCA9PT0gJ3JvdWdoX2VyJykgfHxcbiAgICAgIChzcmMgPT09ICdyb3VnaF9lcicgJiYgZHN0ID09PSAnZ29sZ2knKSB8fFxuICAgICAgKHNyYyA9PT0gJ2dvbGdpJyAmJiBkc3QgPT09ICdleHBvcnRfcG9ydCcpXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRVSVN0YXRlKCk6IENlbGxVSVN0YXRlIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgIGF0cDogdGhpcy5hdHAsXG4gICAgICBnbHVjb3NlOiB0aGlzLmdsdWNvc2UsXG4gICAgICBveHlnZW46IHRoaXMub3h5Z2VuLFxuICAgICAgaGVhbHRoOiB0aGlzLmhlYWx0aCxcbiAgICAgIHRveGluczogdGhpcy50b3hpbnMsXG4gICAgICBzaGlmdDogdGhpcy5zaGlmdCxcbiAgICAgIGV4cG9ydGVkSW5TaGlmdDogdGhpcy5leHBvcnRlZEluU2hpZnQsXG4gICAgICBzaGlmdFF1b3RhOiB0aGlzLnNoaWZ0UXVvdGEsXG4gICAgICB0b3RhbEV4cG9ydGVkOiB0aGlzLnRvdGFsRXhwb3J0ZWQsXG4gICAgICBnbHljb2dlbkNvb2xkb3duOiB0aGlzLmdseWNvZ2VuQ29vbGRvd24sXG4gICAgICBnbHljb2dlbk1heENvb2xkb3duOiB0aGlzLmdseWNvZ2VuTWF4Q29vbGRvd24sXG4gICAgICBhbGVydFRleHQ6IHRoaXMuYWxlcnRUZXh0LFxuICAgICAgYWxlcnRUeXBlOiB0aGlzLmFsZXJ0VHlwZSxcbiAgICAgIHRpcFRleHQ6IHRoaXMudGlwVGV4dCxcbiAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQsXG4gICAgICBtdXRlZDogdGhpcy5hdWRpbyA/IHRoaXMuYXVkaW8uaXNNdXRlZCgpIDogZmFsc2UsXG4gICAgICB1cGdyYWRlczogdGhpcy51cGdyYWRlcyxcbiAgICAgIGdhbWVPdmVyUmVhc29uOiB0aGlzLmdhbWVPdmVyUmVhc29uLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRVSVN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRVSVN0YXRlKCkpO1xuICB9XG5cbiAgcHVibGljIGdldFdhc3RlQ291bnQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy53YXN0ZXMubGVuZ3RoO1xuICB9XG5cbiAgcHVibGljIGdldE9yZ2FuZWxsZUNvdW50KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMub3JnYW5lbGxlcy5sZW5ndGg7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgeyBPcmdhbmVsbGVUeXBlLCBTaGlmdEdvYWwsIFVwZ3JhZGVPcHRpb24gfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX1dJRFRIID0gMTI4MDtcbmV4cG9ydCBjb25zdCBXT1JMRF9IRUlHSFQgPSA3MjA7XG5cbmV4cG9ydCBjb25zdCBPUkdBTkVMTEVfQ09MT1JTOiBSZWNvcmQ8T3JnYW5lbGxlVHlwZSwgbnVtYmVyPiA9IHtcbiAgbnVjbGV1czogMHhkOTRkZmYsXG4gIHJvdWdoX2VyOiAweDJiZTZmZixcbiAgZ29sZ2k6IDB4ZmZhYTNiLFxuICBtaXRvY2hvbmRyaW9uOiAweGZmNmI0MixcbiAgbHlzb3NvbWU6IDB4NmNmZjUyLFxuICBleHBvcnRfcG9ydDogMHg0NWY1ZDgsXG59O1xuXG5leHBvcnQgY29uc3QgT1JHQU5FTExFX1NQUklURV9LRVk6IFJlY29yZDxPcmdhbmVsbGVUeXBlLCBzdHJpbmc+ID0ge1xuICBudWNsZXVzOiAnb3JnX251Y2xldXMnLFxuICByb3VnaF9lcjogJ29yZ19yb3VnaF9lcicsXG4gIGdvbGdpOiAnb3JnX2dvbGdpJyxcbiAgbWl0b2Nob25kcmlvbjogJ29yZ19taXRvY2hvbmRyaW9uJyxcbiAgbHlzb3NvbWU6ICdvcmdfbHlzb3NvbWUnLFxuICBleHBvcnRfcG9ydDogJ29yZ19leHBvcnRfcG9ydCcsXG59O1xuXG4vLyBCYXNlIHNjYWxlIGNhbGlicmF0ZWQgZnJvbSBnZW5lcmF0ZWQgc3ByaXRlIGJvZHkgYm91bmRpbmcgYm94ZXMgc28gZXZlcnkgb3JnYW5lbGxlXG4vLyBsb29rcyBiYWxhbmNlZCBpbnNpZGUgdGhlIDEyODB4NzIwIGNlbGwgaW50ZXJpb3IuXG5leHBvcnQgY29uc3QgT1JHQU5FTExFX0JBU0VfU0NBTEU6IFJlY29yZDxPcmdhbmVsbGVUeXBlLCBudW1iZXI+ID0ge1xuICBudWNsZXVzOiAwLjQ0LFxuICByb3VnaF9lcjogMC40NCxcbiAgZ29sZ2k6IDAuNDMsXG4gIG1pdG9jaG9uZHJpb246IDAuNDAsXG4gIGx5c29zb21lOiAwLjM2LFxuICBleHBvcnRfcG9ydDogMC40Mixcbn07XG5cbmV4cG9ydCBpbnRlcmZhY2UgSW5pdGlhbE9yZ2FuZWxsZVBsYWNlbWVudCB7XG4gIGlkOiBzdHJpbmc7XG4gIHR5cGU6IE9yZ2FuZWxsZVR5cGU7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBwcm9jZXNzRHVyYXRpb246IG51bWJlcjtcbiAgbWF4SW5wdXQ6IG51bWJlcjtcbiAgbWF4T3V0cHV0OiBudW1iZXI7XG59XG5cbmV4cG9ydCBjb25zdCBJTklUSUFMX09SR0FORUxMRVM6IEluaXRpYWxPcmdhbmVsbGVQbGFjZW1lbnRbXSA9IFtcbiAge1xuICAgIGlkOiAnbnVjbGV1c18xJyxcbiAgICB0eXBlOiAnbnVjbGV1cycsXG4gICAgbGFiZWw6ICdOVUNMRVVTJyxcbiAgICB4OiAyNDUsXG4gICAgeTogMzQ1LFxuICAgIHByb2Nlc3NEdXJhdGlvbjogNC4wLFxuICAgIG1heElucHV0OiAwLFxuICAgIG1heE91dHB1dDogNCxcbiAgfSxcbiAge1xuICAgIGlkOiAncm91Z2hfZXJfMScsXG4gICAgdHlwZTogJ3JvdWdoX2VyJyxcbiAgICBsYWJlbDogJ1JPVUdIIEVSJyxcbiAgICB4OiA1NDUsXG4gICAgeTogMjM1LFxuICAgIHByb2Nlc3NEdXJhdGlvbjogMy40LFxuICAgIG1heElucHV0OiA0LFxuICAgIG1heE91dHB1dDogNCxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ29sZ2lfMScsXG4gICAgdHlwZTogJ2dvbGdpJyxcbiAgICBsYWJlbDogJ0dPTEdJJyxcbiAgICB4OiA4NDUsXG4gICAgeTogMzM1LFxuICAgIHByb2Nlc3NEdXJhdGlvbjogMy4yLFxuICAgIG1heElucHV0OiA0LFxuICAgIG1heE91dHB1dDogNCxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXhwb3J0XzEnLFxuICAgIHR5cGU6ICdleHBvcnRfcG9ydCcsXG4gICAgbGFiZWw6ICdNRU1CUkFORSBQT1JUJyxcbiAgICB4OiAxMTEwLFxuICAgIHk6IDM1NSxcbiAgICBwcm9jZXNzRHVyYXRpb246IDAsXG4gICAgbWF4SW5wdXQ6IDk5LFxuICAgIG1heE91dHB1dDogMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWl0b18xJyxcbiAgICB0eXBlOiAnbWl0b2Nob25kcmlvbicsXG4gICAgbGFiZWw6ICdNSVRPQ0hPTkRSSU9OJyxcbiAgICB4OiAzOTAsXG4gICAgeTogNTM1LFxuICAgIHByb2Nlc3NEdXJhdGlvbjogMi44LFxuICAgIG1heElucHV0OiAwLFxuICAgIG1heE91dHB1dDogMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnbHlzb18xJyxcbiAgICB0eXBlOiAnbHlzb3NvbWUnLFxuICAgIGxhYmVsOiAnTFlTT1NPTUUnLFxuICAgIHg6IDc4MCxcbiAgICB5OiA1NDAsXG4gICAgcHJvY2Vzc0R1cmF0aW9uOiAyLjIsXG4gICAgbWF4SW5wdXQ6IDAsXG4gICAgbWF4T3V0cHV0OiAzLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEVYVFJBX0VWT0xVVElPTl9TTE9UUyA9IHtcbiAgbWl0b18yOiB7XG4gICAgaWQ6ICdtaXRvXzInLFxuICAgIHR5cGU6ICdtaXRvY2hvbmRyaW9uJyBhcyBPcmdhbmVsbGVUeXBlLFxuICAgIGxhYmVsOiAnTUlUT0NIT05EUklPTiBJSScsXG4gICAgeDogNTYwLFxuICAgIHk6IDU2NSxcbiAgICBwcm9jZXNzRHVyYXRpb246IDIuNixcbiAgICBtYXhJbnB1dDogMCxcbiAgICBtYXhPdXRwdXQ6IDAsXG4gIH0sXG4gIHJvdWdoX2VyXzI6IHtcbiAgICBpZDogJ3JvdWdoX2VyXzInLFxuICAgIHR5cGU6ICdyb3VnaF9lcicgYXMgT3JnYW5lbGxlVHlwZSxcbiAgICBsYWJlbDogJ1JPVUdIIEVSIElJJyxcbiAgICB4OiA1NTUsXG4gICAgeTogNDEwLFxuICAgIHByb2Nlc3NEdXJhdGlvbjogMy4yLFxuICAgIG1heElucHV0OiA0LFxuICAgIG1heE91dHB1dDogNCxcbiAgfSxcbiAgbHlzb18yOiB7XG4gICAgaWQ6ICdseXNvXzInLFxuICAgIHR5cGU6ICdseXNvc29tZScgYXMgT3JnYW5lbGxlVHlwZSxcbiAgICBsYWJlbDogJ0xZU09TT01FIElJJyxcbiAgICB4OiA5NDUsXG4gICAgeTogNTI1LFxuICAgIHByb2Nlc3NEdXJhdGlvbjogMi4wLFxuICAgIG1heElucHV0OiAwLFxuICAgIG1heE91dHB1dDogMyxcbiAgfSxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTaGlmdEdvYWwoc2hpZnQ6IG51bWJlcik6IFNoaWZ0R29hbCB7XG4gIGNvbnN0IHF1b3RhcyA9IFs0LCA2LCA4LCAxMSwgMTQsIDE4XTtcbiAgY29uc3QgcXVvdGEgPSBzaGlmdCA8PSBxdW90YXMubGVuZ3RoID8gcXVvdGFzW3NoaWZ0IC0gMV0gOiAxOCArIChzaGlmdCAtIHF1b3Rhcy5sZW5ndGgpICogNDtcbiAgcmV0dXJuIHtcbiAgICBzaGlmdCxcbiAgICBwcm90ZWluUXVvdGE6IHF1b3RhLFxuICAgIHRpdGxlOiBgU2hpZnQgJHtzaGlmdH1gLFxuICAgIHdhc3RlUmF0ZU11bHRpcGxpZXI6IDEgKyAoc2hpZnQgLSAxKSAqIDAuMjQsXG4gICAgbW90ZUludGVydmFsOiBNYXRoLm1heCgyLjEsIDMuNiAtIChzaGlmdCAtIDEpICogMC4yKSxcbiAgfTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBVcGdyYWRlRmxhZ3Mge1xuICBhdXRvTXJuYVRvRXI6IGJvb2xlYW47XG4gIGF1dG9FclRvR29sZ2k6IGJvb2xlYW47XG4gIGF1dG9MeXNvc29tZTogYm9vbGVhbjtcbiAgaGFzTWl0bzI6IGJvb2xlYW47XG4gIGhhc0VyMjogYm9vbGVhbjtcbiAgaGFzTHlzbzI6IGJvb2xlYW47XG4gIG92ZXJjbG9ja0NvdW50OiBudW1iZXI7XG4gIGdvbGdpQ2FwYWNpdHlMZXZlbDogbnVtYmVyO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRVcGdyYWRlQ2hvaWNlcyhmbGFnczogVXBncmFkZUZsYWdzKTogVXBncmFkZU9wdGlvbltdIHtcbiAgY29uc3QgY2hvaWNlczogVXBncmFkZU9wdGlvbltdID0gW107XG5cbiAgLy8gMS4gT3JnYW5lbGxlIE92ZXJjbG9jayAoc3BlZWQgYXQgdGhlIGNvc3Qgb2Ygd2FzdGUvaGVhdClcbiAgaWYgKGZsYWdzLm92ZXJjbG9ja0NvdW50ICUgMiA9PT0gMCkge1xuICAgIGNob2ljZXMucHVzaCh7XG4gICAgICBpZDogJ292ZXJjbG9ja19yaWJvc29tZXMnLFxuICAgICAgY2F0ZWdvcnk6ICdvdmVyY2xvY2snLFxuICAgICAgdGl0bGU6ICdIeXBlci1SaWJvc29tZSBPdmVyY2xvY2snLFxuICAgICAgZGVzY3JpcHRpb246ICdSb3VnaCBFUiAmIEdvbGdpIHdvcmsgKzM1JSBmYXN0ZXIsIGJ1dCBnZW5lcmF0ZSArMjUlIG1vcmUgY2VsbHVsYXIgaGVhdCAmIHdhc3RlLicsXG4gICAgICBhdHBDb3N0OiAwLFxuICAgIH0pO1xuICB9IGVsc2Uge1xuICAgIGNob2ljZXMucHVzaCh7XG4gICAgICBpZDogJ292ZXJjbG9ja19jcmlzdGFlJyxcbiAgICAgIGNhdGVnb3J5OiAnb3ZlcmNsb2NrJyxcbiAgICAgIHRpdGxlOiAnVHVyYm8gQ3Jpc3RhZSBTdXJnZScsXG4gICAgICBkZXNjcmlwdGlvbjogJ01pdG9jaG9uZHJpYSBnZW5lcmF0ZSArNDAlIG1vcmUgQVRQIHBlciBjeWNsZSwgYnV0IHJ1biBob3R0ZXIgdW5kZXIgbG9hZC4nLFxuICAgICAgYXRwQ29zdDogMCxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIDIuIFNwZWNpYWxpemVkIFBhdGh3YXkgKGF1dG9tYXRlZCB0cmFuc3BvcnQpXG4gIGlmICghZmxhZ3MuYXV0b01ybmFUb0VyKSB7XG4gICAgY2hvaWNlcy5wdXNoKHtcbiAgICAgIGlkOiAncGF0aHdheV9tcm5hX2VyJyxcbiAgICAgIGNhdGVnb3J5OiAncGF0aHdheScsXG4gICAgICB0aXRsZTogJ21STkEgQ3l0b3NrZWxldG9uIFJhaWwnLFxuICAgICAgZGVzY3JpcHRpb246ICdBdXRvbWF0aWNhbGx5IHJvdXRlcyBmaW5pc2hlZCBtUk5BIGJsdWVwcmludHMgZnJvbSB0aGUgTnVjbGV1cyBzdHJhaWdodCB0byBSb3VnaCBFUi4nLFxuICAgICAgYXRwQ29zdDogMCxcbiAgICB9KTtcbiAgfSBlbHNlIGlmICghZmxhZ3MuYXV0b0VyVG9Hb2xnaSkge1xuICAgIGNob2ljZXMucHVzaCh7XG4gICAgICBpZDogJ3BhdGh3YXlfZXJfZ29sZ2knLFxuICAgICAgY2F0ZWdvcnk6ICdwYXRod2F5JyxcbiAgICAgIHRpdGxlOiAnQ09QSUkgVmVzaWNsZSBFeHByZXNzJyxcbiAgICAgIGRlc2NyaXB0aW9uOiAnQXV0b21hdGljYWxseSBzaHV0dGxlcyBuZXdseSBmb2xkZWQgcHJvdGVpbnMgZnJvbSBSb3VnaCBFUiBkaXJlY3RseSBpbnRvIHRoZSBHb2xnaS4nLFxuICAgICAgYXRwQ29zdDogMCxcbiAgICB9KTtcbiAgfSBlbHNlIGlmICghZmxhZ3MuYXV0b0x5c29zb21lKSB7XG4gICAgY2hvaWNlcy5wdXNoKHtcbiAgICAgIGlkOiAncGF0aHdheV9hdXRvX2x5c28nLFxuICAgICAgY2F0ZWdvcnk6ICdwYXRod2F5JyxcbiAgICAgIHRpdGxlOiAnQXV0b3BoYWd5IFBhdHJvbCBMYW5lJyxcbiAgICAgIGRlc2NyaXB0aW9uOiAnTHlzb3NvbWVzIGF1dG9tYXRpY2FsbHkgZGlzcGF0Y2ggZGlnZXN0aXZlIGVuenltZXMgdG93YXJkIG5lYXJieSB3YXN0ZSBzbHVkZ2UuJyxcbiAgICAgIGF0cENvc3Q6IDAsXG4gICAgfSk7XG4gIH0gZWxzZSB7XG4gICAgY2hvaWNlcy5wdXNoKHtcbiAgICAgIGlkOiAncGF0aHdheV9yYXBpZF9mbG93JyxcbiAgICAgIGNhdGVnb3J5OiAncGF0aHdheScsXG4gICAgICB0aXRsZTogJ0tpbmVzaW4gU3VwZXItSGlnaHdheScsXG4gICAgICBkZXNjcmlwdGlvbjogJ0FsbCB2ZXNpY2xlcywgbVJOQSBzdHJhbmRzLCBhbmQgZW56eW1lIG9yYnMgdHJhdmVsICs0MCUgZmFzdGVyIGFjcm9zcyB0aGUgY3l0b3BsYXNtLicsXG4gICAgICBhdHBDb3N0OiAwLFxuICAgIH0pO1xuICB9XG5cbiAgLy8gMy4gQ2VsbHVsYXIgRXZvbHV0aW9uIChzcGVuZCBBVFAgZm9yIG5ldyBvcmdhbmVsbGVzIC8gY2FwYWNpdHkpXG4gIGlmICghZmxhZ3MuaGFzTWl0bzIpIHtcbiAgICBjaG9pY2VzLnB1c2goe1xuICAgICAgaWQ6ICdldm9sdmVfbWl0bzInLFxuICAgICAgY2F0ZWdvcnk6ICdldm9sdXRpb24nLFxuICAgICAgdGl0bGU6ICdNaXRvY2hvbmRyaWFsIEZpc3Npb24nLFxuICAgICAgZGVzY3JpcHRpb246ICdHcm93IGEgMm5kIE1pdG9jaG9uZHJpb24gaW5zaWRlIHRoZSBjZWxsIHRvIGRvdWJsZSB5b3VyIHN0ZWFkeSBBVFAgcG93ZXIgc3VwcGx5LicsXG4gICAgICBhdHBDb3N0OiAzMCxcbiAgICB9KTtcbiAgfSBlbHNlIGlmICghZmxhZ3MuaGFzRXIyKSB7XG4gICAgY2hvaWNlcy5wdXNoKHtcbiAgICAgIGlkOiAnZXZvbHZlX2VyMicsXG4gICAgICBjYXRlZ29yeTogJ2V2b2x1dGlvbicsXG4gICAgICB0aXRsZTogJ0V4cGFuZGVkIFJvdWdoIEVSIENsdXN0ZXInLFxuICAgICAgZGVzY3JpcHRpb246ICdHcm93IGEgMm5kIFJvdWdoIEVSICYgUmlib3NvbWUgc3RhdGlvbiB0byBzeW50aGVzaXplIHR3byBwcm90ZWluIGJhdGNoZXMgYXQgb25jZS4nLFxuICAgICAgYXRwQ29zdDogMzUsXG4gICAgfSk7XG4gIH0gZWxzZSBpZiAoIWZsYWdzLmhhc0x5c28yKSB7XG4gICAgY2hvaWNlcy5wdXNoKHtcbiAgICAgIGlkOiAnZXZvbHZlX2x5c28yJyxcbiAgICAgIGNhdGVnb3J5OiAnZXZvbHV0aW9uJyxcbiAgICAgIHRpdGxlOiAnU2Vjb25kYXJ5IEx5c29zb21lIFBvZCcsXG4gICAgICBkZXNjcmlwdGlvbjogJ0FkZCBhIDJuZCBMeXNvc29tZSBzdGF0aW9uIHRvIGRvdWJsZSBjZWxsdWxhciB3YXN0ZSBkaWdlc3Rpb24gc3BlZWQuJyxcbiAgICAgIGF0cENvc3Q6IDMwLFxuICAgIH0pO1xuICB9IGVsc2Uge1xuICAgIGNob2ljZXMucHVzaCh7XG4gICAgICBpZDogJ2V2b2x2ZV9tZW1icmFuZV9ib29zdCcsXG4gICAgICBjYXRlZ29yeTogJ2V2b2x1dGlvbicsXG4gICAgICB0aXRsZTogJ01lbWJyYW5lIFN1cGVyLUVmZmljaWVuY3knLFxuICAgICAgZGVzY3JpcHRpb246ICdSZXN0b3JlICszNSUgQ2VsbCBIZWFsdGgsIGNsZWFyIGFsbCBjdXJyZW50IHdhc3RlLCBhbmQgYm9vc3QgR29sZ2kgdmVzaWNsZSBvdXRwdXQuJyxcbiAgICAgIGF0cENvc3Q6IDI1LFxuICAgIH0pO1xuICB9XG5cbiAgcmV0dXJuIGNob2ljZXM7XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IENlbGxVSVN0YXRlLCBVcGdyYWRlT3B0aW9uIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlFdmVudHMge1xuICBzdGFydDogKCkgPT4gdm9pZDtcbiAgcmVzdGFydDogKCkgPT4gdm9pZDtcbiAgZ2x5Y29nZW46ICgpID0+IHZvaWQ7XG4gIHRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIHRvZ2dsZUxlZ2VuZDogKG9wZW46IGJvb2xlYW4pID0+IHZvaWQ7XG4gIHNlbGVjdFVwZ3JhZGU6IChpbmRleDogbnVtYmVyKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgQ2VsbFVJQ29udHJvbGxlciBleHRlbmRzIEV2ZW50RW1pdHRlcjxVSUV2ZW50cz4ge1xuICBwcml2YXRlIHVpTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktbGF5ZXInKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgdXBncmFkZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGxlZ2VuZE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGVnZW5kLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZ2FtZW92ZXJPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW92ZXJsYXknKSE7XG5cbiAgcHJpdmF0ZSB2YWxBdHAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWF0cCcpITtcbiAgcHJpdmF0ZSB2YWxHbHVjb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1nbHVjb3NlJykhO1xuICBwcml2YXRlIHZhbE94eWdlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtb3h5Z2VuJykhO1xuICBwcml2YXRlIHZhbFRveGlucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtdG94aW5zJykhO1xuICBwcml2YXRlIGJhckhlYWx0aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItaGVhbHRoJykhO1xuICBwcml2YXRlIHZhbFNoaWZ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1zaGlmdCcpITtcbiAgcHJpdmF0ZSB2YWxRdW90YSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcXVvdGEnKSE7XG4gIHByaXZhdGUgdmFsU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXNjb3JlJykhO1xuXG4gIHByaXZhdGUgYWxlcnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxlcnQtYmFubmVyJykhO1xuICBwcml2YXRlIHRpcFN0cmlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpcC1zdHJpcCcpITtcbiAgcHJpdmF0ZSBnbHljb2dlbkJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbHljb2dlbi1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBnbHljb2dlbkNkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dseWNvZ2VuLWNkJykhO1xuICBwcml2YXRlIG11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBsZWdlbmRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxlZ2VuZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdXBncmFkZUhlYWRpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1oZWFkaW5nJykhO1xuICBwcml2YXRlIHVwZ3JhZGVTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1zdWInKSE7XG4gIHByaXZhdGUgdXBncmFkZUdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1ncmlkJykhO1xuXG4gIHByaXZhdGUgZ29TaGlmdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1zaGlmdCcpITtcbiAgcHJpdmF0ZSBnb0V4cG9ydGVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWV4cG9ydGVkJykhO1xuICBwcml2YXRlIGdvU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc2NvcmUnKSE7XG4gIHByaXZhdGUgZ29CZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWJlc3QnKSE7XG4gIHByaXZhdGUgZ29SZWFzb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItcmVhc29uJykhO1xuXG4gIHByaXZhdGUgY29udHJvbHNDb3B5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2xzLWNvcHknKSE7XG5cbiAgcHJpdmF0ZSBsYXN0U2NyZWVuID0gJyc7XG4gIHByaXZhdGUgbGFzdFVwZ3JhZGVTaWcgPSAnJztcbiAgcHJpdmF0ZSBsZWdlbmRPcGVuID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZURldmljZUNvcHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRGV2aWNlQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBpZiAoaXNDb2Fyc2UpIHtcbiAgICAgIHRoaXMuY29udHJvbHNDb3B5LnRleHRDb250ZW50ID1cbiAgICAgICAgJ1RhcCBvciBkcmFnIGJldHdlZW4gb3JnYW5lbGxlcyB0byByb3V0ZSBtb2xlY3VsZXMuIFRhcCB3YXN0ZSBjbHVtcHMgdG8gc2NydWIgdG94aW5zLCB0YXAgc3RlYW1pbmcgc3RhdGlvbnMgdG8gdmVudCBoZWF0LCBhbmQgdGFwIGRyaWZ0aW5nIGdsdWNvc2UvT1x1MjA4MiBtb3RlcyEnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSE7XG4gICAgY29uc3QgYnRuVGl0bGVHdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGl0bGUtZ3VpZGUnKSE7XG4gICAgY29uc3QgYnRuQ2xvc2VMZWdlbmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWxlZ2VuZCcpITtcbiAgICBjb25zdCBidG5SZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykhO1xuXG4gICAgYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVtaXQoJ3N0YXJ0JykpO1xuICAgIGJ0blRpdGxlR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNldExlZ2VuZE9wZW4odHJ1ZSkpO1xuICAgIHRoaXMubGVnZW5kQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zZXRMZWdlbmRPcGVuKCF0aGlzLmxlZ2VuZE9wZW4pKTtcbiAgICBidG5DbG9zZUxlZ2VuZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2V0TGVnZW5kT3BlbihmYWxzZSkpO1xuICAgIGJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVtaXQoJ3Jlc3RhcnQnKSk7XG4gICAgdGhpcy5nbHljb2dlbkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW1pdCgnZ2x5Y29nZW4nKSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbWl0KCd0b2dnbGVNdXRlJykpO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdLZXlHJykge1xuICAgICAgICBpZiAodGhpcy5sYXN0U2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMubGVnZW5kT3Blbikge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2dseWNvZ2VuJyk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRXNjYXBlJyAmJiB0aGlzLmxlZ2VuZE9wZW4pIHtcbiAgICAgICAgdGhpcy5zZXRMZWdlbmRPcGVuKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRSZWFkeSgpOiB2b2lkIHtcbiAgICBjb25zdCBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGw7XG4gICAgaWYgKGJ0blN0YXJ0KSB7XG4gICAgICBidG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnTGF1bmNoIENlbGwnO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRMZWdlbmRPcGVuKG9wZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmxlZ2VuZE9wZW4gPSBvcGVuO1xuICAgIHRoaXMubGVnZW5kT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhb3Blbik7XG4gICAgdGhpcy5lbWl0KCd0b2dnbGVMZWdlbmQnLCBvcGVuKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc3RhdGU6IENlbGxVSVN0YXRlKTogdm9pZCB7XG4gICAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gdGhpcy5sYXN0U2NyZWVuKSB7XG4gICAgICB0aGlzLmxhc3RTY3JlZW4gPSBzdGF0ZS5zY3JlZW47XG4gICAgICB0aGlzLnVpTGF5ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaHVkLWhpZGRlbicsIHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgICAgdGhpcy51cGdyYWRlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zY3JlZW4gIT09ICd1cGdyYWRlJyk7XG4gICAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuICAgICAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnICYmIHRoaXMubGVnZW5kT3Blbikge1xuICAgICAgICB0aGlzLmxlZ2VuZE9wZW4gPSBmYWxzZTtcbiAgICAgICAgdGhpcy5sZWdlbmRPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudmFsQXRwLnRleHRDb250ZW50ID0gYCR7TWF0aC5mbG9vcihzdGF0ZS5hdHApfWA7XG4gICAgdGhpcy52YWxHbHVjb3NlLnRleHRDb250ZW50ID0gYCR7TWF0aC5mbG9vcihzdGF0ZS5nbHVjb3NlKX1gO1xuICAgIHRoaXMudmFsT3h5Z2VuLnRleHRDb250ZW50ID0gYCR7TWF0aC5mbG9vcihzdGF0ZS5veHlnZW4pfWA7XG4gICAgdGhpcy52YWxUb3hpbnMudGV4dENvbnRlbnQgPSBgVG94aW5zICR7TWF0aC5yb3VuZChzdGF0ZS50b3hpbnMpfSVgO1xuXG4gICAgY29uc3QgaHAgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHN0YXRlLmhlYWx0aCkpO1xuICAgIHRoaXMuYmFySGVhbHRoLnN0eWxlLndpZHRoID0gYCR7aHB9JWA7XG4gICAgdGhpcy5iYXJIZWFsdGguY2xhc3NOYW1lID0gJ2Jhci1maWxsJyArIChocCA8IDM1ID8gJyBjcml0JyA6IGhwIDwgNjUgPyAnIHdhcm4nIDogJycpO1xuXG4gICAgdGhpcy52YWxTaGlmdC50ZXh0Q29udGVudCA9IGBTaGlmdCAke3N0YXRlLnNoaWZ0fWA7XG4gICAgdGhpcy52YWxRdW90YS50ZXh0Q29udGVudCA9IGAke3N0YXRlLmV4cG9ydGVkSW5TaGlmdH0gLyAke3N0YXRlLnNoaWZ0UXVvdGF9IFByb3RlaW5zYDtcbiAgICB0aGlzLnZhbFNjb3JlLnRleHRDb250ZW50ID0gYCR7TWF0aC5mbG9vcihzdGF0ZS5zY29yZSl9YDtcblxuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IHN0YXRlLm11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcblxuICAgIC8vIEFsZXJ0IGJhbm5lclxuICAgIGlmIChzdGF0ZS5hbGVydFRleHQpIHtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIudGV4dENvbnRlbnQgPSBzdGF0ZS5hbGVydFRleHQ7XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTmFtZSA9XG4gICAgICAgICd2aXNpYmxlJyArIChzdGF0ZS5hbGVydFR5cGUgPT09ICdpbmZvJyA/ICcgaW5mbycgOiAnJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NOYW1lID0gJyc7XG4gICAgfVxuXG4gICAgLy8gVGlwIHN0cmlwXG4gICAgaWYgKHN0YXRlLnRpcFRleHQgJiYgdGhpcy50aXBTdHJpcC50ZXh0Q29udGVudCAhPT0gc3RhdGUudGlwVGV4dCkge1xuICAgICAgdGhpcy50aXBTdHJpcC50ZXh0Q29udGVudCA9IHN0YXRlLnRpcFRleHQ7XG4gICAgfVxuXG4gICAgLy8gR2x5Y29nZW4gYnV0dG9uXG4gICAgaWYgKHN0YXRlLmdseWNvZ2VuQ29vbGRvd24gPiAwLjA1KSB7XG4gICAgICB0aGlzLmdseWNvZ2VuQnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZ2x5Y29nZW5DZC50ZXh0Q29udGVudCA9IGAke01hdGguY2VpbChzdGF0ZS5nbHljb2dlbkNvb2xkb3duKX1zYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5nbHljb2dlbkJ0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5nbHljb2dlbkNkLnRleHRDb250ZW50ID0gJ1JFQURZJztcbiAgICB9XG5cbiAgICAvLyBVcGdyYWRlcyBtb2RhbFxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd1cGdyYWRlJykge1xuICAgICAgY29uc3Qgc2lnID0gYCR7c3RhdGUuc2hpZnR9OiR7TWF0aC5mbG9vcihzdGF0ZS5hdHApfToke3N0YXRlLnVwZ3JhZGVzLm1hcCgodSkgPT4gdS5pZCkuam9pbignLCcpfWA7XG4gICAgICBpZiAoc2lnICE9PSB0aGlzLmxhc3RVcGdyYWRlU2lnKSB7XG4gICAgICAgIHRoaXMubGFzdFVwZ3JhZGVTaWcgPSBzaWc7XG4gICAgICAgIHRoaXMucmVuZGVyVXBncmFkZXMoc3RhdGUuc2hpZnQsIHN0YXRlLmF0cCwgc3RhdGUudXBncmFkZXMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEdhbWUgT3ZlciBzdGF0c1xuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMuZ29TaGlmdC50ZXh0Q29udGVudCA9IGAke3N0YXRlLnNoaWZ0fWA7XG4gICAgICB0aGlzLmdvRXhwb3J0ZWQudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS50b3RhbEV4cG9ydGVkfWA7XG4gICAgICB0aGlzLmdvU2NvcmUudGV4dENvbnRlbnQgPSBgJHtNYXRoLmZsb29yKHN0YXRlLnNjb3JlKX1gO1xuICAgICAgdGhpcy5nb0Jlc3QudGV4dENvbnRlbnQgPSBgJHtNYXRoLmZsb29yKHN0YXRlLmJlc3RTY29yZSl9YDtcbiAgICAgIHRoaXMuZ29SZWFzb24udGV4dENvbnRlbnQgPSBzdGF0ZS5nYW1lT3ZlclJlYXNvbiB8fCAnQ2VsbCBob21lb3N0YXNpcyBjb2xsYXBzZWQuJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclVwZ3JhZGVzKHNoaWZ0OiBudW1iZXIsIGF0cDogbnVtYmVyLCB1cGdyYWRlczogVXBncmFkZU9wdGlvbltdKTogdm9pZCB7XG4gICAgdGhpcy51cGdyYWRlSGVhZGluZy50ZXh0Q29udGVudCA9IGBTSElGVCAke3NoaWZ0fSBDT01QTEVURSFgO1xuICAgIHRoaXMudXBncmFkZVN1Yi50ZXh0Q29udGVudCA9IGBBdmFpbGFibGUgQVRQOiAke01hdGguZmxvb3IoYXRwKX0gXHUyMDE0IENob29zZSBvbmUgY2VsbHVsYXIgYWRhcHRhdGlvbiBmb3IgU2hpZnQgJHtzaGlmdCArIDF9LmA7XG4gICAgdGhpcy51cGdyYWRlR3JpZC5pbm5lckhUTUwgPSAnJztcblxuICAgIHVwZ3JhZGVzLmZvckVhY2goKHVwZywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjYW5BZmZvcmQgPSBhdHAgPj0gdXBnLmF0cENvc3Q7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjYXJkLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYHVwZ3JhZGUtY2FyZCBjYXQtJHt1cGcuY2F0ZWdvcnl9YDtcbiAgICAgIGNhcmQuZGlzYWJsZWQgPSAhY2FuQWZmb3JkO1xuXG4gICAgICBjb25zdCBjYXRMYWJlbCA9XG4gICAgICAgIHVwZy5jYXRlZ29yeSA9PT0gJ292ZXJjbG9jaydcbiAgICAgICAgICA/ICdPcmdhbmVsbGUgT3ZlcmNsb2NrJ1xuICAgICAgICAgIDogdXBnLmNhdGVnb3J5ID09PSAncGF0aHdheSdcbiAgICAgICAgICAgID8gJ1NwZWNpYWxpemVkIFBhdGh3YXknXG4gICAgICAgICAgICA6ICdDZWxsdWxhciBFdm9sdXRpb24nO1xuXG4gICAgICBjb25zdCBjb3N0VGV4dCA9XG4gICAgICAgIHVwZy5hdHBDb3N0ID4gMFxuICAgICAgICAgID8gY2FuQWZmb3JkXG4gICAgICAgICAgICA/IGBDb3N0OiAke3VwZy5hdHBDb3N0fSBBVFBgXG4gICAgICAgICAgICA6IGBOZWVkcyAke3VwZy5hdHBDb3N0fSBBVFAgKEhhdmUgJHtNYXRoLmZsb29yKGF0cCl9KWBcbiAgICAgICAgICA6ICdGcmVlIEFkYXB0YXRpb24nO1xuXG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInVwZy1iYWRnZVwiPiR7Y2F0TGFiZWx9PC9zcGFuPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGctdGl0bGVcIj4ke3VwZy50aXRsZX08L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cInVwZy1kZXNjXCIgc3R5bGU9XCJtYXJnaW4tdG9wOjZweDtcIj4ke3VwZy5kZXNjcmlwdGlvbn08L3A+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidXBnLWNvc3RcIj4ke2Nvc3RUZXh0fTwvZGl2PlxuICAgICAgYDtcblxuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKGNhbkFmZm9yZCkge1xuICAgICAgICAgIHRoaXMuZW1pdCgnc2VsZWN0VXBncmFkZScsIGlkeCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnVwZ3JhZGVHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH0pO1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgQ2VsbEF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY2VsbF9jaXR5X2NvbW1hbmRfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2NlbGxfY2l0eS5tcDMnLFxuICAgICAgYXRwOiAnYXNzZXRzL2F1ZGlvL3NmeF9hdHAud2F2JyxcbiAgICAgIHZlc2ljbGU6ICdhc3NldHMvYXVkaW8vc2Z4X3Zlc2ljbGUud2F2JyxcbiAgICAgIG1ybmE6ICdhc3NldHMvYXVkaW8vc2Z4X21ybmEud2F2JyxcbiAgICAgIGFsYXJtOiAnYXNzZXRzL2F1ZGlvL3NmeF9hbGFybS53YXYnLFxuICAgICAgc2NydWI6ICdhc3NldHMvYXVkaW8vc2Z4X3NjcnViLndhdicsXG4gICAgICB1cGdyYWRlOiAnYXNzZXRzL2F1ZGlvL3NmeF91cGdyYWRlLndhdicsXG4gICAgICBzdGVhbTogJ2Fzc2V0cy9hdWRpby9zZnhfc3RlYW0ud2F2JyxcbiAgICAgIG1vdGU6ICdhc3NldHMvYXVkaW8vc2Z4X21vdGUud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBzdHJpbmcsIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCB7XG4gICAgICB2b2x1bWU6IG9wdHM/LnZvbHVtZSA/PyAwLjcyLFxuICAgICAgcmF0ZTogb3B0cz8ucmF0ZSA/PyAxLFxuICAgICAgaml0dGVyOiBvcHRzPy5qaXR0ZXIgPz8gMC4wNixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FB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
