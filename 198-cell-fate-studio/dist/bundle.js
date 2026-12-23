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

  // ../tmp/pf-build-phaser-shim-TPgM8T/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-TPgM8T/phaser-global-shim.cjs"(exports, module) {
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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/scenes/StudioScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/protocols.ts
  var UNIVERSAL_GENES = [
    {
      id: "OCT4",
      name: "OCT4",
      role: "Pluripotency Lock",
      color: "#38e8ff",
      colorHex: 3729663
    },
    {
      id: "NKX2-5",
      name: "NKX2-5",
      role: "Cardiac Master Gene",
      color: "#ff5b77",
      colorHex: 16735095
    },
    {
      id: "PDX1",
      name: "PDX1",
      role: "Pancreatic Master Gene",
      color: "#ffbe3b",
      colorHex: 16760379
    },
    {
      id: "PAX6",
      name: "PAX6",
      role: "Retinal Neural Gene",
      color: "#a970ff",
      colorHex: 11104511
    }
  ];
  var ORGAN_PROTOCOLS = [
    {
      id: "heart",
      organName: "DAMAGED HEART",
      tissueName: "CARDIAC MUSCLE",
      accentColor: "#ff5b77",
      accentHex: 16735095,
      matureTexture: "cell_cardiac",
      healedSummary: "Synchronized cardiomyocytes are now beating rhythmically! Turning OCT4 OFF and activating NKX2-5 directed identical stem cells into functional heart muscle.",
      steps: [
        {
          stageName: "Mesoderm",
          shortName: "1. MESODERM",
          requiredGenes: { OCT4: false, "NKX2-5": false, PDX1: false, PAX6: false },
          requiredReagent: "BMP4",
          cueText: "Turn <strong>OCT4 OFF</strong>, then pipette <strong>BMP4</strong> onto the dish",
          biologyNote: "Silencing OCT4 exits pluripotency; BMP4 induces mesoderm."
        },
        {
          stageName: "Cardiac Progenitor",
          shortName: "2. PROGENITOR",
          requiredGenes: { OCT4: false, "NKX2-5": true, PDX1: false, PAX6: false },
          requiredReagent: "WNT-i",
          cueText: "Turn <strong>NKX2-5 ON</strong>, then pipette <strong>WNT-i</strong> onto the dish",
          biologyNote: "NKX2-5 + Wnt inhibition commits cells to the cardiac lineage."
        },
        {
          stageName: "Cardiomyocytes",
          shortName: "3. CARDIOMYOCYTE",
          requiredGenes: { OCT4: false, "NKX2-5": true, PDX1: false, PAX6: false },
          requiredReagent: "FGF2",
          cueText: "Keep <strong>NKX2-5 ON</strong> and pipette <strong>FGF2</strong> to mature muscle",
          biologyNote: "FGF2 matures striated myofibrils for rhythmic contraction."
        }
      ],
      reagents: [
        { id: "BMP4", label: "BMP4", sub: "Mesoderm Cue", color: "#ff6b81", colorHex: 16739201, decayRate: 0.036 },
        { id: "WNT-i", label: "WNT-i", sub: "Wnt Inhibitor", color: "#ff9f43", colorHex: 16752451, decayRate: 0.042 },
        { id: "FGF2", label: "FGF2", sub: "Cardiac Growth", color: "#34f5a8", colorHex: 3470760, decayRate: 0.045 },
        { id: "NOGGIN", label: "NOGGIN", sub: "Neural Cue", color: "#a970ff", colorHex: 11104511, decayRate: 0.038 }
      ]
    },
    {
      id: "pancreas",
      organName: "DAMAGED PANCREAS",
      tissueName: "INSULIN BETA CELLS",
      accentColor: "#ffbe3b",
      accentHex: 16760379,
      matureTexture: "cell_beta",
      healedSummary: "Golden beta cells are secreting insulin granules! Using the exact same DNA genome, switching on PDX1 with endodermal cues engineered pancreatic islet tissue.",
      steps: [
        {
          stageName: "Endoderm",
          shortName: "1. ENDODERM",
          requiredGenes: { OCT4: false, "NKX2-5": false, PDX1: false, PAX6: false },
          requiredReagent: "ACTIVIN",
          cueText: "Turn <strong>OCT4 OFF</strong>, then pipette <strong>ACTIVIN A</strong> onto the dish",
          biologyNote: "High Activin A drives definitive endoderm specification."
        },
        {
          stageName: "Pancreatic Progenitor",
          shortName: "2. PROGENITOR",
          requiredGenes: { OCT4: false, "NKX2-5": false, PDX1: true, PAX6: false },
          requiredReagent: "RA",
          cueText: "Turn <strong>PDX1 ON</strong>, then pipette <strong>RETINOIC ACID</strong> onto the dish",
          biologyNote: "PDX1 + Retinoic Acid activates pancreatic bud development."
        },
        {
          stageName: "Beta Cells",
          shortName: "3. BETA CELLS",
          requiredGenes: { OCT4: false, "NKX2-5": false, PDX1: true, PAX6: false },
          requiredReagent: "GLP-1",
          cueText: "Keep <strong>PDX1 ON</strong> and pipette <strong>GLP-1</strong> for insulin secretion",
          biologyNote: "GLP-1 matures glucose-responsive insulin-making beta cells."
        }
      ],
      reagents: [
        { id: "ACTIVIN", label: "ACTIVIN A", sub: "Endoderm Cue", color: "#ffd166", colorHex: 16765286, decayRate: 0.045 },
        { id: "RA", label: "RETINOIC", sub: "Pancreas Signal", color: "#ff9f43", colorHex: 16752451, decayRate: 0.05 },
        { id: "GLP-1", label: "GLP-1", sub: "Insulin Maturer", color: "#34f5a8", colorHex: 3470760, decayRate: 0.052 },
        { id: "BMP4", label: "BMP4", sub: "Mesoderm Cue", color: "#ff5b77", colorHex: 16735095, decayRate: 0.044 }
      ]
    },
    {
      id: "retina",
      organName: "DAMAGED RETINA",
      tissueName: "RETINAL NEURONS",
      accentColor: "#38e8ff",
      accentHex: 3729663,
      matureTexture: "cell_neuron",
      healedSummary: "Luminous retinal neurons are firing dendritic signals! Turning PAX6 ON with neural induction cues transformed the exact same stem cell DNA into optical nerve tissue.",
      steps: [
        {
          stageName: "Ectoderm",
          shortName: "1. ECTODERM",
          requiredGenes: { OCT4: false, "NKX2-5": false, PDX1: false, PAX6: false },
          requiredReagent: "NOGGIN",
          cueText: "Turn <strong>OCT4 OFF</strong>, then pipette <strong>NOGGIN</strong> onto the dish",
          biologyNote: "Noggin blocks BMP signaling to induce neuroectoderm."
        },
        {
          stageName: "Neural Progenitor",
          shortName: "2. PROGENITOR",
          requiredGenes: { OCT4: false, "NKX2-5": false, PDX1: false, PAX6: true },
          requiredReagent: "FGF8",
          cueText: "Turn <strong>PAX6 ON</strong>, then pipette <strong>FGF8</strong> onto the dish",
          biologyNote: "PAX6 + FGF8 specifies optic-cup retinal progenitors."
        },
        {
          stageName: "Retinal Neurons",
          shortName: "3. NEURONS",
          requiredGenes: { OCT4: false, "NKX2-5": false, PDX1: false, PAX6: true },
          requiredReagent: "DAPT",
          cueText: "Keep <strong>PAX6 ON</strong> and pipette <strong>DAPT</strong> to grow dendrites",
          biologyNote: "DAPT inhibits Notch, triggering mature retinal neurogenesis."
        }
      ],
      reagents: [
        { id: "NOGGIN", label: "NOGGIN", sub: "Ectoderm Cue", color: "#38e8ff", colorHex: 3729663, decayRate: 0.052 },
        { id: "FGF8", label: "FGF8", sub: "Optic Signal", color: "#a970ff", colorHex: 11104511, decayRate: 0.056 },
        { id: "DAPT", label: "DAPT", sub: "Notch Inhibitor", color: "#34f5a8", colorHex: 3470760, decayRate: 0.058 },
        { id: "ACTIVIN", label: "ACTIVIN A", sub: "Endoderm Cue", color: "#ffbe3b", colorHex: 16760379, decayRate: 0.048 }
      ]
    }
  ];

  // src/scenes/StudioScene.ts
  var StudioScene = class extends import_phaser.default.Scene {
    bus;
    audio;
    // Game state
    screen = "title";
    score = 0;
    stability = 100;
    caseIndex = 0;
    organsHealed = 0;
    stageIndex = 0;
    // 0=PSC, 1=GermLayer, 2=Progenitor, 3=Mature
    genes = {
      OCT4: true,
      "NKX2-5": false,
      PDX1: false,
      PAX6: false
    };
    reagents = [];
    selectedReagent = null;
    endlessLoop = 0;
    // Timers & hazards
    elapsed = 0;
    sporeSpawnTimer = 9;
    nextSporeId = 1;
    spores = [];
    surgeTimer = 18;
    powerSurgeActive = false;
    powerSurgeRemaining = 0;
    powerSurgeDuration = 7.5;
    paused = false;
    telemetryId = 1;
    telemetryEntries = [];
    // Visual objects
    bg;
    pathwayGfx;
    fxGfx;
    dishSprite;
    dishHitZone;
    dishPromptText;
    pipetteSprite;
    pipetteDropGlow;
    cells = [];
    shockwaves = [];
    particles = [];
    // Layout metrics
    centerX = 640;
    centerY = 360;
    dishRadius = 148;
    dishScale = 0.62;
    pointerX = 640;
    pointerY = 360;
    pipetteDipProgress = 0;
    screenShakeTimer = 0;
    cardiacBeatPhase = 0;
    // Resize listener ref for cleanup
    resizeHandler;
    constructor() {
      super({ key: "StudioScene" });
    }
    init(data) {
      if (data?.bus) this.bus = data.bus;
      if (data?.audio) this.audio = data.audio;
    }
    preload() {
      this.load.image("lab_workbench", "assets/backgrounds/lab_workbench.png");
      this.load.image("petri_dish", "assets/sprites/petri_dish.png");
      this.load.image("cell_stem", "assets/sprites/cell_stem.png");
      this.load.image("cell_cardiac", "assets/sprites/cell_cardiac.png");
      this.load.image("cell_beta", "assets/sprites/cell_beta.png");
      this.load.image("cell_neuron", "assets/sprites/cell_neuron.png");
      this.load.image("cell_mutated", "assets/sprites/cell_mutated.png");
      this.load.image("spore_hazard", "assets/sprites/spore_hazard.png");
      this.load.image("pipette", "assets/sprites/pipette.png");
    }
    create() {
      this.resetInternalState();
      this.bg = this.add.image(0, 0, "lab_workbench").setOrigin(0.5, 0.5).setDepth(0);
      this.pathwayGfx = this.add.graphics().setDepth(2);
      this.dishSprite = this.add.image(0, 0, "petri_dish").setOrigin(0.5, 0.5).setDepth(5);
      this.dishHitZone = this.add.circle(0, 0, 140, 3729663, 0).setDepth(15).setInteractive({ useHandCursor: true });
      this.dishHitZone.on("pointerdown", (pointer) => {
        this.pointerX = pointer.x;
        this.pointerY = pointer.y;
        if (this.screen === "playing") {
          this.applyPipette();
        }
      });
      this.dishPromptText = this.add.text(0, 0, "CLICK DISH TO PIPETTE", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#a6f6ff",
        stroke: "#04121f",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(18).setAlpha(0);
      this.fxGfx = this.add.graphics().setDepth(20);
      this.pipetteDropGlow = this.add.circle(0, 0, 9, 3729663, 0.85).setDepth(29).setVisible(false);
      this.pipetteSprite = this.add.image(0, 0, "pipette").setOrigin(0.08, 0.92).setScale(0.42).setDepth(30).setVisible(false);
      this.input.on("pointermove", (pointer) => {
        this.pointerX = pointer.x;
        this.pointerY = pointer.y;
      });
      this.loadCase(0, false);
      this.updateLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.updateLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.clearSpores();
        this.clearCells();
      });
      window.game = {
        state: this.getSnapshot(),
        sim: (seconds) => this.stepSimulation(seconds),
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startNewGame: () => this.startNewGame(),
        toggleGene: (gene) => this.toggleGene(gene),
        selectReagent: (id) => this.selectReagent(id),
        applyPipette: () => this.applyPipette(),
        calibrateSurge: () => this.calibrateSurge()
      };
      this.bus.emit("scene:ready");
      this.emitHudSync();
    }
    resetInternalState() {
      this.screen = "title";
      this.score = 0;
      this.stability = 100;
      this.caseIndex = 0;
      this.organsHealed = 0;
      this.stageIndex = 0;
      this.endlessLoop = 0;
      this.paused = false;
      this.powerSurgeActive = false;
      this.powerSurgeRemaining = 0;
      this.telemetryId = 1;
      this.nextSporeId = 1;
      this.pointerX = this.scale.width * 0.5;
      this.pointerY = this.scale.height * 0.5;
      this.telemetryEntries = [];
      this.shockwaves = [];
      this.particles = [];
      this.clearSpores();
      this.clearCells();
    }
    getCurrentProtocol() {
      return ORGAN_PROTOCOLS[this.caseIndex % ORGAN_PROTOCOLS.length];
    }
    startNewGame() {
      this.audio.unlockAndStartBgm();
      this.score = 0;
      this.organsHealed = 0;
      this.endlessLoop = 0;
      this.telemetryEntries = [];
      this.screen = "playing";
      this.loadCase(0, true);
      this.pushLog("Bio-incubator sterile. Identical pluripotent stem cells loaded.", "info");
      this.emitHudSync();
    }
    startNextOrgan() {
      this.audio.unlockAndStartBgm();
      this.caseIndex = (this.caseIndex + 1) % ORGAN_PROTOCOLS.length;
      if (this.caseIndex === 0) {
        this.endlessLoop++;
      }
      this.screen = "playing";
      this.loadCase(this.caseIndex, true);
      this.pushLog(
        `New patient tissue request: ${this.getCurrentProtocol().tissueName}.`,
        "info"
      );
      this.emitHudSync();
    }
    loadCase(index, resetStability) {
      this.caseIndex = index % ORGAN_PROTOCOLS.length;
      this.stageIndex = 0;
      if (resetStability) {
        this.stability = 100;
      }
      this.genes = {
        OCT4: true,
        "NKX2-5": false,
        PDX1: false,
        PAX6: false
      };
      const proto = this.getCurrentProtocol();
      this.reagents = proto.reagents.map((def) => ({
        def,
        freshness: 1,
        expired: false
      }));
      this.selectedReagent = null;
      this.powerSurgeActive = false;
      this.powerSurgeRemaining = 0;
      const diffScale = Math.max(0.55, 1 - this.organsHealed * 0.14);
      this.sporeSpawnTimer = (this.caseIndex === 0 && this.endlessLoop === 0 ? 11 : 6.5) * diffScale;
      this.surgeTimer = (this.caseIndex === 0 && this.endlessLoop === 0 ? 22 : 14) * diffScale;
      this.clearSpores();
      this.spawnStemCellCulture();
      this.spawnShockwave(this.centerX, this.centerY, 3729663, this.dishRadius * 1.15);
      this.emitHudSync();
    }
    clearCells() {
      for (const c of this.cells) {
        c.sprite.destroy();
        c.glow.destroy();
      }
      this.cells = [];
    }
    clearSpores() {
      for (const s of this.spores) {
        s.sprite.destroy();
        s.ring.destroy();
      }
      this.spores = [];
    }
    spawnStemCellCulture() {
      this.clearCells();
      const count = 7;
      for (let i = 0; i < count; i++) {
        const isCenter = i === 0;
        const angle = isCenter ? 0 : (i - 1) / (count - 1) * Math.PI * 2 + 0.3;
        const orbitRadius = isCenter ? 0.06 : 0.48 + i % 2 * 0.12;
        const glow = this.add.circle(this.centerX, this.centerY, 26, 3729663, 0.22).setDepth(7);
        const sprite = this.add.image(this.centerX, this.centerY, "cell_stem").setDepth(9);
        this.cells.push({
          sprite,
          glow,
          angle,
          orbitRadius,
          orbitSpeed: (i % 2 === 0 ? 1 : -1) * (0.18 + i * 0.03),
          baseScale: isCenter ? 0.25 : 0.21 + i % 3 * 0.018,
          phase: i * 1.1,
          isTumor: false,
          apoptosisTimer: 0
        });
      }
      this.positionCells(0);
    }
    toggleGene(gene) {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      this.genes[gene] = !this.genes[gene];
      this.audio.playGeneSwitch(this.genes[gene]);
      const stateStr = this.genes[gene] ? "ON" : "OFF";
      this.pushLog(`Gene switch ${gene} toggled ${stateStr}.`, "info");
      const color = this.genes[gene] ? 3729663 : 6459048;
      this.spawnShockwave(this.centerX, this.centerY, color, this.dishRadius * 0.9, 2);
      this.emitHudSync();
    }
    selectReagent(reagentId) {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      const found = this.reagents.find((r) => r.def.id === reagentId);
      if (!found) return;
      this.selectedReagent = this.selectedReagent === reagentId ? null : reagentId;
      if (this.selectedReagent) {
        this.audio.playPipetteLoad();
        this.pipetteDropGlow.setFillStyle(found.def.colorHex, 0.9);
      }
      this.emitHudSync();
    }
    resynthesizeReagents() {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      let refreshed = 0;
      for (const r of this.reagents) {
        if (r.freshness < 0.95) {
          r.freshness = 1;
          r.expired = false;
          refreshed++;
        }
      }
      if (refreshed > 0) {
        this.audio.playResynth();
        this.pushLog("Reagent vials resynthesized to 100% potency.", "good");
        this.emitHudSync();
      }
    }
    applyPipette() {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      if (!this.selectedReagent) {
        this.pushLog("Load a glowing growth-factor reagent from the dock first!", "warn");
        this.audio.playWarning(false);
        return;
      }
      const reagentState = this.reagents.find((r) => r.def.id === this.selectedReagent);
      if (!reagentState) return;
      this.pipetteDipProgress = 1;
      this.audio.playPipetteDrop();
      this.spawnParticles(this.centerX, this.centerY, reagentState.def.colorHex, 18);
      if (reagentState.expired || reagentState.freshness <= 0.02) {
        this.triggerHazardPenalty(
          "CELL DEATH: Applied degraded reagent! Click RESYNTH first.",
          16,
          16726876,
          "apoptosis"
        );
        return;
      }
      const proto = this.getCurrentProtocol();
      const step = proto.steps[this.stageIndex];
      if (!step) return;
      if (this.genes.OCT4) {
        this.triggerHazardPenalty(
          "TUMOR RISK: OCT4 pluripotency lock is still ON! Switch OCT4 OFF.",
          18,
          16723592,
          "tumor"
        );
        return;
      }
      const wrongGenes = [];
      Object.keys(step.requiredGenes).forEach((g) => {
        if (this.genes[g] !== step.requiredGenes[g]) {
          wrongGenes.push(`${g} should be ${step.requiredGenes[g] ? "ON" : "OFF"}`);
        }
      });
      if (wrongGenes.length > 0) {
        this.triggerHazardPenalty(
          `LINEAGE MUTATION: ${wrongGenes[0]}.`,
          15,
          16739125,
          "mutation"
        );
        return;
      }
      if (reagentState.def.id !== step.requiredReagent) {
        this.triggerHazardPenalty(
          `WRONG SIGNAL: Expected ${step.requiredReagent}, got ${reagentState.def.label}.`,
          14,
          16739125,
          "mutation"
        );
        return;
      }
      this.stageIndex++;
      const bonus = Math.round(150 + reagentState.freshness * 100);
      this.score += bonus;
      this.stability = Math.min(100, this.stability + 8);
      this.selectedReagent = null;
      this.cureTumors();
      this.audio.playPathwayShockwave();
      this.spawnShockwave(this.centerX, this.centerY, proto.accentHex, this.dishRadius * 2.4, 5);
      this.spawnShockwave(this.centerX, this.centerY, 3470760, this.dishRadius * 1.7, 3);
      this.spawnParticles(this.centerX, this.centerY, proto.accentHex, 28);
      this.pushLog(
        `Stage ${this.stageIndex}: ${step.stageName} achieved! (+${bonus} pts) ${step.biologyNote}`,
        "good"
      );
      this.applyStageMorphology();
      if (this.stageIndex >= 3) {
        this.organsHealed++;
        const stabilityBonus = Math.round(this.stability * 5);
        this.score += stabilityBonus;
        this.audio.playOrganHealed();
        this.powerSurgeActive = false;
        this.clearSpores();
        if (this.organsHealed === ORGAN_PROTOCOLS.length && this.endlessLoop === 0) {
          this.screen = "victory";
        } else {
          this.screen = "case_complete";
        }
        this.pushLog(
          `ORGAN HEALED: ${proto.tissueName} ready for transplant! (+${stabilityBonus} stability bonus)`,
          "good"
        );
      }
      this.emitHudSync();
    }
    applyStageMorphology() {
      const proto = this.getCurrentProtocol();
      for (const c of this.cells) {
        if (c.isTumor) continue;
        if (this.stageIndex === 1) {
          c.sprite.setTexture("cell_stem");
          c.sprite.setTint(proto.accentHex);
          c.glow.setFillStyle(proto.accentHex, 0.28);
        } else if (this.stageIndex === 2) {
          c.sprite.setTexture(proto.matureTexture);
          c.sprite.clearTint();
          c.sprite.setAlpha(0.85);
          c.glow.setFillStyle(proto.accentHex, 0.34);
        } else if (this.stageIndex >= 3) {
          c.sprite.setTexture(proto.matureTexture);
          c.sprite.clearTint();
          c.sprite.setAlpha(1);
          c.glow.setFillStyle(proto.accentHex, 0.45);
        }
      }
    }
    triggerHazardPenalty(message, damage, color, kind) {
      this.stability = Math.max(0, this.stability - damage);
      this.screenShakeTimer = 0.28;
      this.audio.playWarning(true);
      this.spawnShockwave(this.centerX, this.centerY, color, this.dishRadius * 1.45, 4);
      this.pushLog(`${message} (-${damage}% stability)`, "danger");
      if (kind === "tumor") {
        const target = this.cells.find((c) => !c.isTumor);
        if (target) {
          target.isTumor = true;
          target.sprite.setTexture("cell_mutated").clearTint();
          target.glow.setFillStyle(16723592, 0.45);
        }
      } else if (kind === "apoptosis") {
        for (const c of this.cells) {
          c.apoptosisTimer = 0.7;
        }
      }
      this.checkCultureFailure();
      this.emitHudSync();
    }
    cureTumors() {
      const proto = this.getCurrentProtocol();
      for (const c of this.cells) {
        if (c.isTumor) {
          c.isTumor = false;
          c.sprite.setTexture(this.stageIndex >= 2 ? proto.matureTexture : "cell_stem");
        }
      }
    }
    checkCultureFailure() {
      if (this.stability <= 0 && this.screen === "playing") {
        this.stability = 0;
        this.screen = "gameover";
        this.powerSurgeActive = false;
        this.audio.playWarning(true);
        this.pushLog("CULTURE LOST: Stability depleted to 0%.", "danger");
      }
    }
    spawnSpore() {
      const w = this.scale.width;
      const h = this.scale.height;
      const edge = Math.floor(Math.random() * 4);
      let x = 0;
      let y = 0;
      if (edge === 0) {
        x = import_phaser.default.Math.Between(120, w - 120);
        y = 74;
      } else if (edge === 1) {
        x = w - 60;
        y = import_phaser.default.Math.Between(100, h - 120);
      } else if (edge === 2) {
        x = import_phaser.default.Math.Between(120, w - 120);
        y = h - 96;
      } else {
        x = 60;
        y = import_phaser.default.Math.Between(100, h - 120);
      }
      const ring = this.add.circle(x, y, 28, 16723592, 0.16).setDepth(16);
      ring.setStrokeStyle(2, 10223419, 0.75);
      const sprite = this.add.image(x, y, "spore_hazard").setScale(0.22).setDepth(17).setInteractive({ useHandCursor: true });
      const id = this.nextSporeId++;
      const spore = {
        id,
        sprite,
        ring,
        x,
        y,
        speed: 36 + this.organsHealed * 7,
        wobblePhase: Math.random() * Math.PI * 2,
        alive: true
      };
      sprite.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        this.sterilizeSpore(spore);
      });
      this.spores.push(spore);
      this.pushLog("Contamination spore detected! Click spore to UV-sterilize.", "warn");
      this.emitHudSync();
    }
    sterilizeSpore(spore) {
      if (!spore.alive || this.screen !== "playing") return;
      spore.alive = false;
      this.audio.playSporeZap();
      this.spawnShockwave(spore.x, spore.y, 3729663, 56, 3);
      this.spawnParticles(spore.x, spore.y, 3470760, 14);
      spore.sprite.destroy();
      spore.ring.destroy();
      this.spores = this.spores.filter((s) => s.id !== spore.id);
      this.score += 50;
      this.stability = Math.min(100, this.stability + 2);
      this.pushLog("Spore sterilized via UV pulse (+50 pts).", "good");
      this.emitHudSync();
    }
    calibrateSurge() {
      if (!this.powerSurgeActive || this.screen !== "playing") return;
      this.powerSurgeActive = false;
      this.powerSurgeRemaining = 0;
      this.score += 75;
      this.stability = Math.min(100, this.stability + 3);
      this.audio.playCalibrateSuccess();
      this.spawnShockwave(this.centerX, this.centerY, 3470760, this.dishRadius * 1.5, 3);
      this.pushLog("Incubator voltage calibrated! (+75 pts)", "good");
      this.emitHudSync();
    }
    spawnShockwave(x, y, color, maxRadius, lineWidth = 3) {
      this.shockwaves.push({
        x,
        y,
        radius: 16,
        maxRadius,
        color,
        alpha: 0.95,
        lineWidth
      });
    }
    spawnParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 140;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0.45 + Math.random() * 0.4,
          maxLife: 0.85,
          color,
          size: 2.5 + Math.random() * 3.5
        });
      }
    }
    pushLog(text, kind) {
      this.telemetryEntries.unshift({
        id: this.telemetryId++,
        text,
        kind
      });
      if (this.telemetryEntries.length > 18) {
        this.telemetryEntries.length = 18;
      }
    }
    updateLayout(width, height) {
      this.centerX = width * 0.5;
      this.centerY = height * 0.51;
      if (this.bg) {
        const texW = 2048;
        const texH = 1024;
        const scale = Math.max(width / texW, height / texH);
        this.bg.setPosition(width * 0.5, height * 0.5).setScale(scale);
      }
      const minDim = Math.min(width * 0.42, height * 0.52);
      this.dishRadius = import_phaser.default.Math.Clamp(minDim * 0.46, 86, 152);
      this.dishScale = this.dishRadius * 2.18 / 512;
      if (this.dishSprite) {
        this.dishSprite.setPosition(this.centerX, this.centerY).setScale(this.dishScale);
      }
      if (this.dishHitZone) {
        this.dishHitZone.setPosition(this.centerX, this.centerY).setRadius(this.dishRadius);
      }
      if (this.dishPromptText) {
        this.dishPromptText.setPosition(this.centerX, this.centerY + this.dishRadius + 18);
      }
    }
    update(_time, deltaMs) {
      if (this.paused) return;
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      this.cardiacBeatPhase += dt * 7.4;
      if (this.screenShakeTimer > 0) {
        this.screenShakeTimer = Math.max(0, this.screenShakeTimer - dt);
        const mag = this.screenShakeTimer * 18;
        this.cameras.main.setScroll(
          (Math.random() - 0.5) * mag,
          (Math.random() - 0.5) * mag
        );
      } else {
        this.cameras.main.setScroll(0, 0);
      }
      if (this.screen === "playing") {
        const diffMult = 1 + this.organsHealed * 0.14;
        let reagentChanged = false;
        for (const r of this.reagents) {
          if (!r.expired) {
            r.freshness = Math.max(0, r.freshness - r.def.decayRate * diffMult * dt);
            if (r.freshness <= 0) {
              r.expired = true;
              reagentChanged = true;
              this.pushLog(`${r.def.label} degraded! Click RESYNTH [R].`, "warn");
            }
          }
        }
        this.sporeSpawnTimer -= dt;
        if (this.sporeSpawnTimer <= 0 && this.spores.length < 3) {
          this.spawnSpore();
          this.sporeSpawnTimer = Math.max(4.8, 10.5 - this.organsHealed * 1.1);
        }
        for (let i = this.spores.length - 1; i >= 0; i--) {
          const s = this.spores[i];
          if (!s.alive) continue;
          const dx = this.centerX - s.x;
          const dy = this.centerY - s.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= this.dishRadius * 0.85) {
            s.alive = false;
            s.sprite.destroy();
            s.ring.destroy();
            this.spores.splice(i, 1);
            this.triggerHazardPenalty(
              "CONTAMINATION: Spore breached sterile dish!",
              12,
              10223419,
              "apoptosis"
            );
            continue;
          }
          const nx = dx / Math.max(1, dist);
          const ny = dy / Math.max(1, dist);
          s.wobblePhase += dt * 4;
          const wobble = Math.sin(s.wobblePhase) * 14 * dt;
          s.x += nx * s.speed * dt - ny * wobble;
          s.y += ny * s.speed * dt + nx * wobble;
          s.sprite.setPosition(s.x, s.y).setRotation(s.wobblePhase * 0.4);
          s.ring.setPosition(s.x, s.y).setScale(1 + Math.sin(s.wobblePhase * 1.5) * 0.12);
        }
        if (!this.powerSurgeActive) {
          this.surgeTimer -= dt;
          if (this.surgeTimer <= 0) {
            this.powerSurgeActive = true;
            this.powerSurgeRemaining = this.powerSurgeDuration;
            this.surgeTimer = Math.max(13, 21 - this.organsHealed * 2);
            this.audio.playPowerSurge();
            this.pushLog("POWER SURGE: Press SPACE or click CALIBRATE!", "warn");
            this.emitHudSync();
          }
        } else {
          this.powerSurgeRemaining -= dt;
          if (this.powerSurgeRemaining <= 0) {
            this.powerSurgeActive = false;
            this.triggerHazardPenalty(
              "POWER SURGE FAILURE: Incubator temperature spiked!",
              14,
              16760379,
              "apoptosis"
            );
          }
        }
        if (reagentChanged) {
          this.emitHudSync();
        }
      }
      if (this.screen === "playing" && this.selectedReagent) {
        this.pipetteSprite.setVisible(true);
        this.pipetteDropGlow.setVisible(true);
        if (this.pipetteDipProgress > 0) {
          this.pipetteDipProgress = Math.max(0, this.pipetteDipProgress - dt * 5);
        }
        const dipOffset = Math.sin(this.pipetteDipProgress * Math.PI) * 14;
        this.pipetteSprite.setPosition(this.pointerX + 4, this.pointerY - 4 + dipOffset);
        this.pipetteDropGlow.setPosition(this.pointerX + 2, this.pointerY + dipOffset);
        this.dishPromptText.setAlpha(0.75 + Math.sin(this.elapsed * 5) * 0.25);
      } else {
        this.pipetteSprite.setVisible(false);
        this.pipetteDropGlow.setVisible(false);
        this.dishPromptText.setAlpha(0);
      }
      this.positionCells(dt);
      this.drawPathwayMap();
      this.updateAndDrawFx(dt);
      this.bus.emit("hud:tick", {
        reagents: this.reagents,
        powerSurgeActive: this.powerSurgeActive,
        powerSurgeFraction: this.powerSurgeActive ? Math.max(0, this.powerSurgeRemaining / this.powerSurgeDuration) : 0
      });
      if (window.game) {
        window.game.state = this.getSnapshot();
      }
    }
    positionCells(dt) {
      const proto = this.getCurrentProtocol();
      const beat = proto.id === "heart" && this.stageIndex >= 2 ? 1 + Math.max(0, Math.sin(this.cardiacBeatPhase)) * 0.14 + Math.max(0, Math.sin(this.cardiacBeatPhase * 2 - 0.6)) * 0.08 : 1;
      const dishScaleFactor = this.dishRadius / 145;
      for (const c of this.cells) {
        c.angle += c.orbitSpeed * dt;
        c.phase += dt * 2.2;
        if (c.apoptosisTimer > 0) {
          c.apoptosisTimer = Math.max(0, c.apoptosisTimer - dt);
        }
        const r = c.orbitRadius * this.dishRadius * 0.84;
        const cx = this.centerX + Math.cos(c.angle) * r;
        const cy = this.centerY + Math.sin(c.angle) * r;
        let pulse = 1 + Math.sin(c.phase) * 0.05;
        if (c.isTumor) {
          pulse = 1.15 + Math.sin(c.phase * 4.5) * 0.14;
        } else if (proto.id === "heart" && this.stageIndex >= 2) {
          pulse = beat;
        }
        const shrink = c.apoptosisTimer > 0 ? 0.72 : 1;
        const finalScale = c.baseScale * dishScaleFactor * pulse * shrink;
        c.sprite.setPosition(cx, cy).setScale(finalScale);
        if (proto.id === "heart" && this.stageIndex >= 2 && !c.isTumor) {
          c.sprite.setRotation(c.angle + Math.PI * 0.25);
        } else {
          c.sprite.setRotation(Math.sin(c.phase * 0.5) * 0.25);
        }
        if (c.apoptosisTimer > 0) {
          c.sprite.setTint(5592422);
        } else if (!c.isTumor && this.stageIndex === 1) {
          c.sprite.setTint(proto.accentHex);
        } else if (!c.isTumor && this.stageIndex !== 1) {
          c.sprite.clearTint();
        }
        c.glow.setPosition(cx, cy).setScale(finalScale * 4.2);
        if (proto.id === "pancreas" && this.stageIndex >= 3 && Math.random() < dt * 2.5) {
          this.particles.push({
            x: cx,
            y: cy,
            vx: (Math.random() - 0.5) * 26,
            vy: (Math.random() - 0.5) * 26,
            life: 0.65,
            maxLife: 0.65,
            color: 16765286,
            size: 3
          });
        }
      }
    }
    drawPathwayMap() {
      const g = this.pathwayGfx;
      g.clear();
      const proto = this.getCurrentProtocol();
      const branches = [
        { id: "heart", angle: -Math.PI * 0.75, color: 16735095 },
        { id: "pancreas", angle: -Math.PI * 0.25, color: 16760379 },
        { id: "retina", angle: Math.PI * 0.25, color: 3729663 }
      ];
      for (const b of branches) {
        const isTarget = b.id === proto.id;
        const baseAlpha = isTarget ? 0.65 : 0.16;
        const r0 = this.dishRadius * 1.04;
        const r1 = this.dishRadius * 1.42;
        const r2 = this.dishRadius * 1.82;
        const r3 = this.dishRadius * 2.15;
        const pts = [r0, r1, r2, r3].map((r, idx) => {
          const bend = idx >= 2 ? b.angle < 0 ? -0.08 : 0.08 : 0;
          return {
            x: this.centerX + Math.cos(b.angle + bend) * r,
            y: this.centerY + Math.sin(b.angle + bend) * r
          };
        });
        for (let seg = 0; seg < 3; seg++) {
          const lit = isTarget && this.stageIndex > seg;
          const alpha = lit ? 0.95 : baseAlpha;
          const width = lit ? 4.5 : 2;
          g.lineStyle(width, b.color, alpha);
          g.beginPath();
          g.moveTo(pts[seg].x, pts[seg].y);
          g.lineTo(pts[seg + 1].x, pts[seg + 1].y);
          g.strokePath();
          const nodeRadius = lit ? 7 : 5;
          g.fillStyle(lit ? 16777215 : b.color, alpha);
          g.fillCircle(pts[seg + 1].x, pts[seg + 1].y, nodeRadius);
          if (lit) {
            g.lineStyle(2, b.color, 0.7);
            g.strokeCircle(
              pts[seg + 1].x,
              pts[seg + 1].y,
              nodeRadius + 4 + Math.sin(this.elapsed * 5 + seg) * 2
            );
          }
        }
      }
      const ringAlpha = 0.25 + Math.sin(this.elapsed * 3) * 0.12;
      g.lineStyle(2, proto.accentHex, ringAlpha);
      g.strokeCircle(this.centerX, this.centerY, this.dishRadius * 1.08);
    }
    updateAndDrawFx(dt) {
      const g = this.fxGfx;
      g.clear();
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.radius += (sw.maxRadius - sw.radius) * Math.min(1, dt * 6.5) + dt * 90;
        sw.alpha -= dt * 1.45;
        if (sw.alpha <= 0) {
          this.shockwaves.splice(i, 1);
          continue;
        }
        g.lineStyle(sw.lineWidth, sw.color, sw.alpha);
        g.strokeCircle(sw.x, sw.y, sw.radius);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        const a = Math.max(0, p.life / p.maxLife);
        g.fillStyle(p.color, a);
        g.fillCircle(p.x, p.y, p.size * a);
      }
      const proto = this.getCurrentProtocol();
      if (proto.id === "retina" && this.stageIndex >= 2 && this.cells.length >= 2) {
        const pulse = 0.35 + Math.sin(this.elapsed * 8) * 0.25;
        g.lineStyle(2, 3729663, pulse);
        for (let i = 0; i < this.cells.length - 1; i++) {
          const a = this.cells[i].sprite;
          const b = this.cells[i + 1].sprite;
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo((a.x + b.x) * 0.5 + Math.sin(this.elapsed * 12 + i) * 6, (a.y + b.y) * 0.5);
          g.lineTo(b.x, b.y);
          g.strokePath();
        }
      }
      if (this.powerSurgeActive) {
        g.lineStyle(3, 16760379, 0.55 + Math.sin(this.elapsed * 24) * 0.35);
        g.strokeCircle(
          this.centerX,
          this.centerY,
          this.dishRadius * (1.03 + Math.sin(this.elapsed * 18) * 0.03)
        );
      }
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: Math.ceil(this.stability / 25),
        stability: Math.round(this.stability),
        caseIndex: this.caseIndex,
        totalCases: ORGAN_PROTOCOLS.length,
        organsHealed: this.organsHealed,
        organId: this.getCurrentProtocol().id,
        stageIndex: this.stageIndex,
        genes: { ...this.genes },
        selectedReagent: this.selectedReagent,
        activeSpores: this.spores.length,
        powerSurgeActive: this.powerSurgeActive,
        player: {
          x: Math.round(this.pointerX),
          y: Math.round(this.pointerY),
          loadedReagent: this.selectedReagent
        }
      };
    }
    emitHudSync() {
      const snap = this.getSnapshot();
      if (window.game) {
        window.game.state = snap;
      }
      this.bus.emit("hud:sync", {
        snapshot: snap,
        protocol: this.getCurrentProtocol(),
        reagents: this.reagents,
        telemetry: this.telemetryEntries
      });
    }
  };

  // src/ui/StudioHUD.ts
  var StudioHUD = class {
    bus;
    audio;
    currentReagentIds = [];
    // DOM references
    topBar = document.getElementById("top-bar");
    middleRow = document.getElementById("middle-row");
    bottomBar = document.getElementById("bottom-bar");
    titleOverlay = document.getElementById("title-overlay");
    resultOverlay = document.getElementById("result-overlay");
    surgeBanner = document.getElementById("surge-banner");
    surgeFill = document.getElementById("surge-fill");
    btnStart = document.getElementById("btn-start");
    btnMute = document.getElementById("btn-mute");
    btnResynth = document.getElementById("btn-resynth");
    btnCalibrate = document.getElementById("btn-calibrate");
    btnResultPrimary = document.getElementById("btn-result-primary");
    btnResultSecondary = document.getElementById("btn-result-secondary");
    organDot = document.getElementById("organ-dot");
    caseCounter = document.getElementById("case-counter");
    organTitle = document.getElementById("organ-title");
    protocolSteps = document.getElementById("protocol-steps");
    cueInstruction = document.getElementById("cue-instruction");
    stabilityVal = document.getElementById("stability-val");
    stabilityFill = document.getElementById("stability-fill");
    scoreVal = document.getElementById("score-val");
    geneList = document.getElementById("gene-list");
    reagentList = document.getElementById("reagent-list");
    telemetryLog = document.getElementById("telemetry-log");
    resultKicker = document.getElementById("result-kicker");
    resultTitle = document.getElementById("result-title");
    resultDesc = document.getElementById("result-desc");
    resStability = document.getElementById("res-stability");
    resScore = document.getElementById("res-score");
    resOrgans = document.getElementById("res-organs");
    lastScreen = "title";
    constructor(bus, audio) {
      this.bus = bus;
      this.audio = audio;
      this.buildGeneButtons();
      this.bindControls();
      this.bindEvents();
      this.syncMuteIcon();
    }
    buildGeneButtons() {
      this.geneList.innerHTML = "";
      for (const g of UNIVERSAL_GENES) {
        const btn = document.createElement("button");
        btn.className = "gene-btn";
        btn.dataset.gene = g.id;
        btn.style.setProperty("--gene-color", g.color);
        btn.innerHTML = `
        <div class="gene-info">
          <span class="gene-code">${g.name}</span>
          <span class="gene-role">${g.role}</span>
        </div>
        <span class="gene-pill">OFF</span>
      `;
        btn.addEventListener("click", () => {
          this.bus.emit("ui:toggleGene", g.id);
        });
        this.geneList.appendChild(btn);
      }
    }
    bindControls() {
      this.btnStart.addEventListener("click", () => {
        if (this.btnStart.disabled) return;
        this.bus.emit("ui:start");
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.syncMuteIcon();
      });
      this.btnResynth.addEventListener("click", () => {
        this.bus.emit("ui:resynth");
      });
      this.btnCalibrate.addEventListener("click", () => {
        this.bus.emit("ui:calibrate");
      });
      this.btnResultPrimary.addEventListener("click", () => {
        if (this.lastScreen === "gameover") {
          this.bus.emit("ui:start");
        } else {
          this.bus.emit("ui:nextOrgan");
        }
      });
      this.btnResultSecondary.addEventListener("click", () => {
        this.bus.emit("ui:start");
      });
      window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        if (e.code === "Space") {
          e.preventDefault();
          this.bus.emit("ui:calibrate");
        } else if (e.code === "KeyR") {
          this.bus.emit("ui:resynth");
        } else if (e.code === "KeyM") {
          this.audio.toggleMute();
          this.syncMuteIcon();
        } else if (["Digit1", "Digit2", "Digit3", "Digit4"].includes(e.code)) {
          const idx = Number(e.code.replace("Digit", "")) - 1;
          const rId = this.currentReagentIds[idx];
          if (rId) this.bus.emit("ui:selectReagent", rId);
        }
      });
    }
    bindEvents() {
      this.bus.on("scene:ready", () => {
        this.btnStart.disabled = false;
        this.btnStart.textContent = "ENTER STUDIO";
      });
      this.bus.on("hud:sync", (payload) => {
        this.renderSync(payload);
      });
      this.bus.on("hud:tick", (payload) => {
        this.renderTick(payload);
      });
    }
    syncMuteIcon() {
      this.btnMute.textContent = this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
    }
    renderSync({ snapshot, protocol, reagents, telemetry }) {
      this.lastScreen = snapshot.screen;
      const isPlaying = snapshot.screen === "playing";
      const isTitle = snapshot.screen === "title";
      this.titleOverlay.classList.toggle("hud-hidden", !isTitle);
      this.topBar.classList.toggle("hud-hidden", isTitle);
      this.middleRow.classList.toggle("hud-hidden", isTitle);
      this.bottomBar.classList.toggle("hud-hidden", isTitle);
      this.organDot.style.background = protocol.accentColor;
      this.organDot.style.color = protocol.accentColor;
      this.caseCounter.textContent = `CASE ${snapshot.caseIndex + 1} / ${snapshot.totalCases}`;
      this.organTitle.textContent = protocol.tissueName;
      this.protocolSteps.innerHTML = protocol.steps.map((s, i) => {
        const cls = i < snapshot.stageIndex ? "p-step done" : i === snapshot.stageIndex ? "p-step active" : "p-step";
        const arrow = i < protocol.steps.length - 1 ? '<span class="p-arrow">\u2192</span>' : "";
        return `<span class="${cls}">${s.shortName}</span>${arrow}`;
      }).join("");
      const currentStep = protocol.steps[snapshot.stageIndex];
      if (currentStep) {
        this.cueInstruction.innerHTML = currentStep.cueText;
      } else {
        this.cueInstruction.innerHTML = `<strong>MATURE TISSUE READY</strong> \u2014 Organ differentiation complete!`;
      }
      this.stabilityVal.textContent = `${snapshot.stability}%`;
      this.stabilityFill.style.width = `${snapshot.stability}%`;
      if (snapshot.stability > 60) {
        this.stabilityVal.style.color = "#34f5a8";
        this.stabilityFill.style.background = "linear-gradient(90deg, #19c9ff, #34f5a8)";
      } else if (snapshot.stability > 30) {
        this.stabilityVal.style.color = "#ffbe3b";
        this.stabilityFill.style.background = "linear-gradient(90deg, #ff9f43, #ffbe3b)";
      } else {
        this.stabilityVal.style.color = "#ff3b5c";
        this.stabilityFill.style.background = "linear-gradient(90deg, #ff2e55, #ff6b6b)";
      }
      this.scoreVal.textContent = String(snapshot.score);
      const showGuide = isPlaying && snapshot.caseIndex === 0 && snapshot.organsHealed === 0;
      let firstNeededGene = null;
      if (showGuide && currentStep) {
        for (const g of UNIVERSAL_GENES) {
          if (snapshot.genes[g.id] !== currentStep.requiredGenes[g.id]) {
            firstNeededGene = g.id;
            break;
          }
        }
      }
      const geneBtns = this.geneList.querySelectorAll(".gene-btn");
      geneBtns.forEach((btn) => {
        const id = btn.dataset.gene;
        const isOn = snapshot.genes[id];
        btn.classList.toggle("is-on", isOn);
        btn.classList.toggle("hint-pulse", firstNeededGene === id);
        const pill = btn.querySelector(".gene-pill");
        if (pill) pill.textContent = isOn ? "ON" : "OFF";
      });
      this.currentReagentIds = reagents.map((r) => r.def.id);
      const shouldHintReagent = showGuide && currentStep && firstNeededGene === null && !snapshot.selectedReagent ? currentStep.requiredReagent : null;
      this.reagentList.innerHTML = "";
      reagents.forEach((r, idx) => {
        const btn = document.createElement("button");
        btn.className = "reagent-btn";
        btn.dataset.reagent = r.def.id;
        btn.style.setProperty("--reagent-color", r.def.color);
        if (snapshot.selectedReagent === r.def.id) btn.classList.add("selected");
        if (r.expired) btn.classList.add("expired");
        if (shouldHintReagent === r.def.id) btn.classList.add("hint-pulse");
        btn.innerHTML = `
        <div class="reagent-top">
          <span class="reagent-swatch"></span>
          <span class="reagent-name">${r.def.label}</span>
          <span class="reagent-key">${idx + 1}</span>
        </div>
        <span class="reagent-sub">${r.expired ? "EXPIRED" : r.def.sub}</span>
        <div class="reagent-timer-track">
          <div class="reagent-timer-fill" style="width:${Math.round(r.freshness * 100)}%"></div>
        </div>
      `;
        btn.addEventListener("click", () => {
          this.bus.emit("ui:selectReagent", r.def.id);
        });
        this.reagentList.appendChild(btn);
      });
      this.telemetryLog.innerHTML = telemetry.map((entry) => `<div class="log-entry ${entry.kind}">${entry.text}</div>`).join("");
      const showModal = snapshot.screen === "case_complete" || snapshot.screen === "victory" || snapshot.screen === "gameover";
      this.resultOverlay.classList.toggle("hud-hidden", !showModal);
      if (showModal) {
        this.resStability.textContent = `${snapshot.stability}%`;
        this.resScore.textContent = String(snapshot.score);
        this.resOrgans.textContent = `${snapshot.organsHealed} / ${snapshot.totalCases}`;
        if (snapshot.screen === "gameover") {
          this.resultKicker.textContent = "CULTURE COMPROMISED";
          this.resultKicker.style.color = "#ff3b5c";
          this.resultTitle.textContent = "STABILITY LOST";
          this.resultDesc.textContent = "Mismanaged transcription signals, contamination, or power surges collapsed the stem cell colony. Reset the sterile incubator and try again.";
          this.btnResultPrimary.textContent = "RETRY SHIFT";
          this.btnResultSecondary.classList.add("hud-hidden");
        } else if (snapshot.screen === "victory") {
          this.resultKicker.textContent = "ALL 3 ORGANS ENGINEERED";
          this.resultKicker.style.color = "#34f5a8";
          this.resultTitle.textContent = "STUDIO MASTERED";
          this.resultDesc.textContent = "You directed identical pluripotent stem cells into beating cardiac muscle, insulin-making beta cells, and luminous retinal neurons!";
          this.btnResultPrimary.textContent = "ENDLESS BIO-SHIFT";
          this.btnResultSecondary.classList.remove("hud-hidden");
        } else {
          this.resultKicker.textContent = "TISSUE TRANSPLANT READY";
          this.resultKicker.style.color = protocol.accentColor;
          this.resultTitle.textContent = `${protocol.organName.replace("DAMAGED ", "")} HEALED`;
          this.resultDesc.textContent = protocol.healedSummary;
          this.btnResultPrimary.textContent = "NEXT ORGAN";
          this.btnResultSecondary.classList.add("hud-hidden");
        }
      }
    }
    renderTick({ reagents, powerSurgeActive, powerSurgeFraction }) {
      const btns = this.reagentList.querySelectorAll(".reagent-btn");
      btns.forEach((btn, idx) => {
        const r = reagents[idx];
        if (!r) return;
        const fill = btn.querySelector(".reagent-timer-fill");
        if (fill) {
          fill.style.width = `${Math.round(r.freshness * 100)}%`;
        }
      });
      this.surgeBanner.classList.toggle("hud-hidden", !powerSurgeActive);
      if (powerSurgeActive) {
        this.surgeFill.style.width = `${Math.round(powerSurgeFraction * 100)}%`;
      }
    }
  };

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

  // src/audio/BiotechAudio.ts
  var BiotechAudio = class {
    audio;
    bgmTimer = null;
    bgmRunning = false;
    stepIndex = 0;
    // C Lydian / lush futuristic biotech ambient chord progression (Hz)
    chords = [
      [130.81, 196, 246.94, 293.66],
      // Cmaj9
      [146.83, 220, 261.63, 329.63],
      // Dm9
      [110, 164.81, 246.94, 329.63],
      // Am9
      [174.61, 220, 261.63, 329.63]
      // Fmaj7
    ];
    arpNotes = [
      523.25,
      587.33,
      659.25,
      739.99,
      783.99,
      987.77,
      783.99,
      659.25
    ];
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "cell_fate_studio_muted"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmRunning) {
        this.startAmbientBgm();
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    startAmbientBgm() {
      if (this.bgmRunning) return;
      this.bgmRunning = true;
      this.scheduleBgmBeat();
      this.bgmTimer = window.setInterval(() => this.scheduleBgmBeat(), 1200);
    }
    scheduleBgmBeat() {
      const ctx = this.audio.context;
      const bgmGain = this.audio.bgmGain;
      if (!ctx || !bgmGain || ctx.state !== "running") return;
      const now = ctx.currentTime;
      if (this.stepIndex % 4 === 0) {
        const chord = this.chords[this.stepIndex / 4 % this.chords.length];
        chord.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          osc.type = idx === 0 ? "sine" : "triangle";
          osc.frequency.setValueAtTime(freq, now);
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(520, now);
          filter.frequency.exponentialRampToValueAtTime(920, now + 2.4);
          filter.frequency.exponentialRampToValueAtTime(420, now + 4.7);
          gain.gain.setValueAtTime(1e-4, now);
          gain.gain.linearRampToValueAtTime(idx === 0 ? 0.12 : 0.055, now + 1.1);
          gain.gain.exponentialRampToValueAtTime(1e-4, now + 4.8);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(bgmGain);
          osc.start(now);
          osc.stop(now + 4.9);
        });
      }
      const note = this.arpNotes[this.stepIndex % this.arpNotes.length];
      const arpOsc = ctx.createOscillator();
      const arpGain = ctx.createGain();
      arpOsc.type = "sine";
      arpOsc.frequency.setValueAtTime(note, now + 0.05);
      arpGain.gain.setValueAtTime(1e-4, now + 0.05);
      arpGain.gain.linearRampToValueAtTime(0.045, now + 0.09);
      arpGain.gain.exponentialRampToValueAtTime(1e-4, now + 0.95);
      arpOsc.connect(arpGain);
      arpGain.connect(bgmGain);
      arpOsc.start(now + 0.05);
      arpOsc.stop(now + 1);
      this.stepIndex++;
    }
    playTone(freqStart, freqEnd, duration, type, volume, delay = 0) {
      const ctx = this.audio.context;
      const sfxGain = this.audio.sfxGain;
      if (!ctx || !sfxGain || ctx.state !== "running") return;
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, start);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + duration);
      }
      gain.gain.setValueAtTime(1e-4, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-4, start + duration);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    }
    playGeneSwitch(isOn) {
      this.audio.unlock();
      if (isOn) {
        this.playTone(523.25, 783.99, 0.16, "sine", 0.24, 0);
        this.playTone(1046.5, 1046.5, 0.22, "triangle", 0.14, 0.05);
      } else {
        this.playTone(659.25, 440, 0.16, "sine", 0.2, 0);
        this.playTone(392, 329.63, 0.18, "triangle", 0.11, 0.04);
      }
    }
    playPipetteLoad() {
      this.audio.unlock();
      this.playTone(340, 680, 0.1, "sine", 0.18, 0);
    }
    playPipetteDrop() {
      this.audio.unlock();
      this.playTone(720, 280, 0.12, "sine", 0.22, 0);
      this.playTone(420, 880, 0.14, "sine", 0.16, 0.06);
    }
    playPathwayShockwave() {
      this.audio.unlock();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this.playTone(n, n * 1.01, 0.42, "sine", 0.2, i * 0.055);
        this.playTone(n * 2, n * 2, 0.26, "triangle", 0.07, i * 0.055 + 0.02);
      });
      this.playTone(130.81, 65.4, 0.45, "sine", 0.26, 0);
    }
    playOrganHealed() {
      this.audio.unlock();
      const fanfare = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
      fanfare.forEach((n, i) => {
        this.playTone(n, n, 0.65, "triangle", 0.18, i * 0.07);
        this.playTone(n * 0.5, n * 0.5, 0.7, "sine", 0.14, i * 0.07);
      });
    }
    playWarning(severe = false) {
      this.audio.unlock();
      if (severe) {
        this.playTone(210, 120, 0.28, "sawtooth", 0.22, 0);
        this.playTone(175, 95, 0.32, "sawtooth", 0.22, 0.16);
      } else {
        this.playTone(280, 180, 0.22, "sawtooth", 0.16, 0);
      }
    }
    playSporeZap() {
      this.audio.unlock();
      this.playTone(1180, 420, 0.12, "triangle", 0.2, 0);
      this.playTone(880, 1320, 0.16, "sine", 0.16, 0.05);
    }
    playPowerSurge() {
      this.audio.unlock();
      this.playTone(140, 260, 0.25, "sawtooth", 0.15, 0);
      this.playTone(260, 140, 0.25, "sawtooth", 0.15, 0.24);
    }
    playCalibrateSuccess() {
      this.audio.unlock();
      this.playTone(440, 880, 0.16, "sine", 0.22, 0);
      this.playTone(880, 1174.66, 0.24, "triangle", 0.18, 0.09);
    }
    playResynth() {
      this.audio.unlock();
      this.playTone(392, 587.33, 0.14, "sine", 0.16, 0);
      this.playTone(587.33, 783.99, 0.18, "sine", 0.14, 0.08);
    }
    dispose() {
      if (this.bgmTimer !== null) {
        window.clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      this.audio.dispose();
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const bus = new eventemitter3_default();
    const audio = new BiotechAudio();
    new StudioHUD(bus, audio);
    const scene = new StudioScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#06101c",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    scene.bus = bus;
    scene.audio = audio;
    bus.on("ui:start", () => scene.startNewGame());
    bus.on("ui:nextOrgan", () => scene.startNextOrgan());
    bus.on("ui:toggleGene", (gene) => scene.toggleGene(gene));
    bus.on("ui:selectReagent", (id) => scene.selectReagent(id));
    bus.on("ui:resynth", () => scene.resynthesizeReagents());
    bus.on("ui:calibrate", () => scene.calibrateSurge());
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (ev) => {
          ev.preventDefault();
        });
      }
    });
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVRQZ004VC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zY2VuZXMvU3R1ZGlvU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvcHJvdG9jb2xzLnRzIiwgIi4uL3NyYy91aS9TdHVkaW9IVUQudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9CaW90ZWNoQXVkaW8udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBTdHVkaW9TY2VuZSB9IGZyb20gJy4vc2NlbmVzL1N0dWRpb1NjZW5lJztcbmltcG9ydCB7IFN0dWRpb0hVRCB9IGZyb20gJy4vdWkvU3R1ZGlvSFVEJztcbmltcG9ydCB7IEJpb3RlY2hBdWRpbyB9IGZyb20gJy4vYXVkaW8vQmlvdGVjaEF1ZGlvJztcbmltcG9ydCB7IEdlbmVJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCBwcm9taXNlIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBidXMgPSBuZXcgRXZlbnRFbWl0dGVyKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEJpb3RlY2hBdWRpbygpO1xuICBuZXcgU3R1ZGlvSFVEKGJ1cywgYXVkaW8pO1xuXG4gIGNvbnN0IHNjZW5lID0gbmV3IFN0dWRpb1NjZW5lKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjEwMWMnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBQYXNzIHNoYXJlZCBidXMgJiBhdWRpbyBpbnRvIHNjZW5lIGJlZm9yZS9hdCBib290XG4gIHNjZW5lLmJ1cyA9IGJ1cztcbiAgc2NlbmUuYXVkaW8gPSBhdWRpbztcblxuICAvLyBXaXJlIFVJIGFjdGlvbnMgLT4gU3R1ZGlvU2NlbmVcbiAgYnVzLm9uKCd1aTpzdGFydCcsICgpID0+IHNjZW5lLnN0YXJ0TmV3R2FtZSgpKTtcbiAgYnVzLm9uKCd1aTpuZXh0T3JnYW4nLCAoKSA9PiBzY2VuZS5zdGFydE5leHRPcmdhbigpKTtcbiAgYnVzLm9uKCd1aTp0b2dnbGVHZW5lJywgKGdlbmU6IEdlbmVJZCkgPT4gc2NlbmUudG9nZ2xlR2VuZShnZW5lKSk7XG4gIGJ1cy5vbigndWk6c2VsZWN0UmVhZ2VudCcsIChpZDogc3RyaW5nKSA9PiBzY2VuZS5zZWxlY3RSZWFnZW50KGlkKSk7XG4gIGJ1cy5vbigndWk6cmVzeW50aCcsICgpID0+IHNjZW5lLnJlc3ludGhlc2l6ZVJlYWdlbnRzKCkpO1xuICBidXMub24oJ3VpOmNhbGlicmF0ZScsICgpID0+IHNjZW5lLmNhbGlicmF0ZVN1cmdlKCkpO1xuXG4gIC8vIEdyYWNlZnVsIFdlYkdMIGNvbnRleHQgbG9zcyBoYW5kbGVyXG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2KSA9PiB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xufVxuXG5ib290KCk7XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBHZW5lSWQsXG4gIE9yZ2FuUHJvdG9jb2wsXG4gIFJlYWdlbnRTdGF0ZSxcbiAgU2NyZWVuU3RhdGUsXG4gIFRlbGVtZXRyeUVudHJ5LFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBPUkdBTl9QUk9UT0NPTFMgfSBmcm9tICcuLi9kYXRhL3Byb3RvY29scyc7XG5pbXBvcnQgeyBCaW90ZWNoQXVkaW8gfSBmcm9tICcuLi9hdWRpby9CaW90ZWNoQXVkaW8nO1xuXG5pbnRlcmZhY2UgTGl2aW5nQ2VsbCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBnbG93OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBhbmdsZTogbnVtYmVyO1xuICBvcmJpdFJhZGl1czogbnVtYmVyO1xuICBvcmJpdFNwZWVkOiBudW1iZXI7XG4gIGJhc2VTY2FsZTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBpc1R1bW9yOiBib29sZWFuO1xuICBhcG9wdG9zaXNUaW1lcjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3BvcmVFbnRpdHkge1xuICBpZDogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHdvYmJsZVBoYXNlOiBudW1iZXI7XG4gIGFsaXZlOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgU2hvY2t3YXZlUmluZyB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpbmVXaWR0aDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgU3R1ZGlvU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgYnVzITogRXZlbnRFbWl0dGVyO1xuICBwdWJsaWMgYXVkaW8hOiBCaW90ZWNoQXVkaW87XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdGFiaWxpdHkgPSAxMDA7XG4gIHByaXZhdGUgY2FzZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBvcmdhbnNIZWFsZWQgPSAwO1xuICBwcml2YXRlIHN0YWdlSW5kZXggPSAwOyAvLyAwPVBTQywgMT1HZXJtTGF5ZXIsIDI9UHJvZ2VuaXRvciwgMz1NYXR1cmVcbiAgcHJpdmF0ZSBnZW5lczogUmVjb3JkPEdlbmVJZCwgYm9vbGVhbj4gPSB7XG4gICAgT0NUNDogdHJ1ZSxcbiAgICAnTktYMi01JzogZmFsc2UsXG4gICAgUERYMTogZmFsc2UsXG4gICAgUEFYNjogZmFsc2UsXG4gIH07XG4gIHByaXZhdGUgcmVhZ2VudHM6IFJlYWdlbnRTdGF0ZVtdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRSZWFnZW50OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBlbmRsZXNzTG9vcCA9IDA7XG5cbiAgLy8gVGltZXJzICYgaGF6YXJkc1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHNwb3JlU3Bhd25UaW1lciA9IDk7XG4gIHByaXZhdGUgbmV4dFNwb3JlSWQgPSAxO1xuICBwcml2YXRlIHNwb3JlczogU3BvcmVFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIHN1cmdlVGltZXIgPSAxODtcbiAgcHJpdmF0ZSBwb3dlclN1cmdlQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgcG93ZXJTdXJnZVJlbWFpbmluZyA9IDA7XG4gIHByaXZhdGUgcmVhZG9ubHkgcG93ZXJTdXJnZUR1cmF0aW9uID0gNy41O1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHRlbGVtZXRyeUlkID0gMTtcbiAgcHJpdmF0ZSB0ZWxlbWV0cnlFbnRyaWVzOiBUZWxlbWV0cnlFbnRyeVtdID0gW107XG5cbiAgLy8gVmlzdWFsIG9iamVjdHNcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwYXRod2F5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRpc2hTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZGlzaEhpdFpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIGRpc2hQcm9tcHRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGlwZXR0ZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwaXBldHRlRHJvcEdsb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIGNlbGxzOiBMaXZpbmdDZWxsW10gPSBbXTtcbiAgcHJpdmF0ZSBzaG9ja3dhdmVzOiBTaG9ja3dhdmVSaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEZsb2F0aW5nUGFydGljbGVbXSA9IFtdO1xuXG4gIC8vIExheW91dCBtZXRyaWNzXG4gIHByaXZhdGUgY2VudGVyWCA9IDY0MDtcbiAgcHJpdmF0ZSBjZW50ZXJZID0gMzYwO1xuICBwcml2YXRlIGRpc2hSYWRpdXMgPSAxNDg7XG4gIHByaXZhdGUgZGlzaFNjYWxlID0gMC42MjtcbiAgcHJpdmF0ZSBwb2ludGVyWCA9IDY0MDtcbiAgcHJpdmF0ZSBwb2ludGVyWSA9IDM2MDtcbiAgcHJpdmF0ZSBwaXBldHRlRGlwUHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIHNjcmVlblNoYWtlVGltZXIgPSAwO1xuICBwcml2YXRlIGNhcmRpYWNCZWF0UGhhc2UgPSAwO1xuXG4gIC8vIFJlc2l6ZSBsaXN0ZW5lciByZWYgZm9yIGNsZWFudXBcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnU3R1ZGlvU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YT86IHsgYnVzPzogRXZlbnRFbWl0dGVyOyBhdWRpbz86IEJpb3RlY2hBdWRpbyB9KTogdm9pZCB7XG4gICAgaWYgKGRhdGE/LmJ1cykgdGhpcy5idXMgPSBkYXRhLmJ1cztcbiAgICBpZiAoZGF0YT8uYXVkaW8pIHRoaXMuYXVkaW8gPSBkYXRhLmF1ZGlvO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsYWJfd29ya2JlbmNoJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9sYWJfd29ya2JlbmNoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGV0cmlfZGlzaCcsICdhc3NldHMvc3ByaXRlcy9wZXRyaV9kaXNoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2VsbF9zdGVtJywgJ2Fzc2V0cy9zcHJpdGVzL2NlbGxfc3RlbS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NlbGxfY2FyZGlhYycsICdhc3NldHMvc3ByaXRlcy9jZWxsX2NhcmRpYWMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjZWxsX2JldGEnLCAnYXNzZXRzL3Nwcml0ZXMvY2VsbF9iZXRhLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2VsbF9uZXVyb24nLCAnYXNzZXRzL3Nwcml0ZXMvY2VsbF9uZXVyb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjZWxsX211dGF0ZWQnLCAnYXNzZXRzL3Nwcml0ZXMvY2VsbF9tdXRhdGVkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3BvcmVfaGF6YXJkJywgJ2Fzc2V0cy9zcHJpdGVzL3Nwb3JlX2hhemFyZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BpcGV0dGUnLCAnYXNzZXRzL3Nwcml0ZXMvcGlwZXR0ZS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5yZXNldEludGVybmFsU3RhdGUoKTtcblxuICAgIC8vIEJhY2tncm91bmQgd29ya2JlbmNoXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsYWJfd29ya2JlbmNoJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIEJyYW5jaGluZyBjZWxsLWZhdGUgcGF0aHdheSBncmFwaGljc1xuICAgIHRoaXMucGF0aHdheUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBDZW50cmFsIGluY3ViYXRvciBwZXRyaSBkaXNoXG4gICAgdGhpcy5kaXNoU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BldHJpX2Rpc2gnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgY2lyY3VsYXIgaGl0IHpvbmUgb24gZGlzaCBmb3IgcGlwZXR0aW5nXG4gICAgdGhpcy5kaXNoSGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKDAsIDAsIDE0MCwgMHgzOGU4ZmYsIDApXG4gICAgICAuc2V0RGVwdGgoMTUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgdGhpcy5kaXNoSGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlclggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLnBvaW50ZXJZID0gcG9pbnRlci55O1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5hcHBseVBpcGV0dGUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFN1YnRsZSBpbi1kaXNoIGN1ZSB0ZXh0XG4gICAgdGhpcy5kaXNoUHJvbXB0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ0xJQ0sgRElTSCBUTyBQSVBFVFRFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2E2ZjZmZicsXG4gICAgICAgIHN0cm9rZTogJyMwNDEyMWYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxOClcbiAgICAgIC5zZXRBbHBoYSgwKTtcblxuICAgIC8vIEZYIG92ZXJsYXkgKHNob2Nrd2F2ZXMsIHN5bmFwdGljIGFyY3MsIGluc3VsaW4gZHJvcGxldHMsIHN1cmdlIGFyY3MpXG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjApO1xuXG4gICAgLy8gRmxvYXRpbmcgcHJlY2lzaW9uIG1pY3JvcGlwZXR0ZVxuICAgIHRoaXMucGlwZXR0ZURyb3BHbG93ID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoMCwgMCwgOSwgMHgzOGU4ZmYsIDAuODUpXG4gICAgICAuc2V0RGVwdGgoMjkpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLnBpcGV0dGVTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdwaXBldHRlJylcbiAgICAgIC5zZXRPcmlnaW4oMC4wOCwgMC45MikgLy8gYW5jaG9yIHJpZ2h0IG5lYXIgdGhlIGRyb3BsZXQgdGlwIChib3R0b20tbGVmdCBvZiBzcHJpdGUpXG4gICAgICAuc2V0U2NhbGUoMC40MilcbiAgICAgIC5zZXREZXB0aCgzMClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIFBvaW50ZXIgdHJhY2tpbmcgZm9yIHBpcGV0dGVcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyWCA9IHBvaW50ZXIueDtcbiAgICAgIHRoaXMucG9pbnRlclkgPSBwb2ludGVyLnk7XG4gICAgfSk7XG5cbiAgICAvLyBTcGF3biBpbml0aWFsIGxpdmUgc3RlbSBjZWxscyBmb3IgdGhlIGFuaW1hdGVkIHRpdGxlIGJhY2tkcm9wXG4gICAgdGhpcy5sb2FkQ2FzZSgwLCBmYWxzZSk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMudXBkYXRlTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMudXBkYXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgdGhpcy5jbGVhclNwb3JlcygpO1xuICAgICAgdGhpcy5jbGVhckNlbGxzKCk7XG4gICAgfSk7XG5cbiAgICAvLyBFeHBvc2Ugd2luZG93LmdhbWUgZGVidWcvYXV0b21hdGlvbiBoYW5kbGVcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLmdldFNuYXBzaG90KCksXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHRoaXMuc3RlcFNpbXVsYXRpb24oc2Vjb25kcyksXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnROZXdHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0TmV3R2FtZSgpLFxuICAgICAgdG9nZ2xlR2VuZTogKGdlbmU6IEdlbmVJZCkgPT4gdGhpcy50b2dnbGVHZW5lKGdlbmUpLFxuICAgICAgc2VsZWN0UmVhZ2VudDogKGlkOiBzdHJpbmcpID0+IHRoaXMuc2VsZWN0UmVhZ2VudChpZCksXG4gICAgICBhcHBseVBpcGV0dGU6ICgpID0+IHRoaXMuYXBwbHlQaXBldHRlKCksXG4gICAgICBjYWxpYnJhdGVTdXJnZTogKCkgPT4gdGhpcy5jYWxpYnJhdGVTdXJnZSgpLFxuICAgIH07XG5cbiAgICB0aGlzLmJ1cy5lbWl0KCdzY2VuZTpyZWFkeScpO1xuICAgIHRoaXMuZW1pdEh1ZFN5bmMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRJbnRlcm5hbFN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0YWJpbGl0eSA9IDEwMDtcbiAgICB0aGlzLmNhc2VJbmRleCA9IDA7XG4gICAgdGhpcy5vcmdhbnNIZWFsZWQgPSAwO1xuICAgIHRoaXMuc3RhZ2VJbmRleCA9IDA7XG4gICAgdGhpcy5lbmRsZXNzTG9vcCA9IDA7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBvd2VyU3VyZ2VBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnBvd2VyU3VyZ2VSZW1haW5pbmcgPSAwO1xuICAgIHRoaXMudGVsZW1ldHJ5SWQgPSAxO1xuICAgIHRoaXMubmV4dFNwb3JlSWQgPSAxO1xuICAgIHRoaXMucG9pbnRlclggPSB0aGlzLnNjYWxlLndpZHRoICogMC41O1xuICAgIHRoaXMucG9pbnRlclkgPSB0aGlzLnNjYWxlLmhlaWdodCAqIDAuNTtcbiAgICB0aGlzLnRlbGVtZXRyeUVudHJpZXMgPSBbXTtcbiAgICB0aGlzLnNob2Nrd2F2ZXMgPSBbXTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuY2xlYXJTcG9yZXMoKTtcbiAgICB0aGlzLmNsZWFyQ2VsbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3VycmVudFByb3RvY29sKCk6IE9yZ2FuUHJvdG9jb2wge1xuICAgIHJldHVybiBPUkdBTl9QUk9UT0NPTFNbdGhpcy5jYXNlSW5kZXggJSBPUkdBTl9QUk9UT0NPTFMubGVuZ3RoXTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld0dhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMub3JnYW5zSGVhbGVkID0gMDtcbiAgICB0aGlzLmVuZGxlc3NMb29wID0gMDtcbiAgICB0aGlzLnRlbGVtZXRyeUVudHJpZXMgPSBbXTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmxvYWRDYXNlKDAsIHRydWUpO1xuICAgIHRoaXMucHVzaExvZygnQmlvLWluY3ViYXRvciBzdGVyaWxlLiBJZGVudGljYWwgcGx1cmlwb3RlbnQgc3RlbSBjZWxscyBsb2FkZWQuJywgJ2luZm8nKTtcbiAgICB0aGlzLmVtaXRIdWRTeW5jKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXh0T3JnYW4oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuY2FzZUluZGV4ID0gKHRoaXMuY2FzZUluZGV4ICsgMSkgJSBPUkdBTl9QUk9UT0NPTFMubGVuZ3RoO1xuICAgIGlmICh0aGlzLmNhc2VJbmRleCA9PT0gMCkge1xuICAgICAgdGhpcy5lbmRsZXNzTG9vcCsrO1xuICAgIH1cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmxvYWRDYXNlKHRoaXMuY2FzZUluZGV4LCB0cnVlKTtcbiAgICB0aGlzLnB1c2hMb2coXG4gICAgICBgTmV3IHBhdGllbnQgdGlzc3VlIHJlcXVlc3Q6ICR7dGhpcy5nZXRDdXJyZW50UHJvdG9jb2woKS50aXNzdWVOYW1lfS5gLFxuICAgICAgJ2luZm8nXG4gICAgKTtcbiAgICB0aGlzLmVtaXRIdWRTeW5jKCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRDYXNlKGluZGV4OiBudW1iZXIsIHJlc2V0U3RhYmlsaXR5OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5jYXNlSW5kZXggPSBpbmRleCAlIE9SR0FOX1BST1RPQ09MUy5sZW5ndGg7XG4gICAgdGhpcy5zdGFnZUluZGV4ID0gMDtcbiAgICBpZiAocmVzZXRTdGFiaWxpdHkpIHtcbiAgICAgIHRoaXMuc3RhYmlsaXR5ID0gMTAwO1xuICAgIH1cbiAgICB0aGlzLmdlbmVzID0ge1xuICAgICAgT0NUNDogdHJ1ZSxcbiAgICAgICdOS1gyLTUnOiBmYWxzZSxcbiAgICAgIFBEWDE6IGZhbHNlLFxuICAgICAgUEFYNjogZmFsc2UsXG4gICAgfTtcbiAgICBjb25zdCBwcm90byA9IHRoaXMuZ2V0Q3VycmVudFByb3RvY29sKCk7XG4gICAgdGhpcy5yZWFnZW50cyA9IHByb3RvLnJlYWdlbnRzLm1hcCgoZGVmKSA9PiAoe1xuICAgICAgZGVmLFxuICAgICAgZnJlc2huZXNzOiAxLFxuICAgICAgZXhwaXJlZDogZmFsc2UsXG4gICAgfSkpO1xuICAgIHRoaXMuc2VsZWN0ZWRSZWFnZW50ID0gbnVsbDtcbiAgICB0aGlzLnBvd2VyU3VyZ2VBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnBvd2VyU3VyZ2VSZW1haW5pbmcgPSAwO1xuICAgIC8vIEdlbnRsZSBwYWNpbmcgb24gQ2FzZSAxLCBlc2NhbGF0aW5nIG9uIENhc2UgMiAmIDNcbiAgICBjb25zdCBkaWZmU2NhbGUgPSBNYXRoLm1heCgwLjU1LCAxIC0gdGhpcy5vcmdhbnNIZWFsZWQgKiAwLjE0KTtcbiAgICB0aGlzLnNwb3JlU3Bhd25UaW1lciA9ICh0aGlzLmNhc2VJbmRleCA9PT0gMCAmJiB0aGlzLmVuZGxlc3NMb29wID09PSAwID8gMTEgOiA2LjUpICogZGlmZlNjYWxlO1xuICAgIHRoaXMuc3VyZ2VUaW1lciA9ICh0aGlzLmNhc2VJbmRleCA9PT0gMCAmJiB0aGlzLmVuZGxlc3NMb29wID09PSAwID8gMjIgOiAxNCkgKiBkaWZmU2NhbGU7XG5cbiAgICB0aGlzLmNsZWFyU3BvcmVzKCk7XG4gICAgdGhpcy5zcGF3blN0ZW1DZWxsQ3VsdHVyZSgpO1xuICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUodGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIDB4MzhlOGZmLCB0aGlzLmRpc2hSYWRpdXMgKiAxLjE1KTtcbiAgICB0aGlzLmVtaXRIdWRTeW5jKCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQ2VsbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2VsbHMpIHtcbiAgICAgIGMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGMuZ2xvdy5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuY2VsbHMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJTcG9yZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BvcmVzKSB7XG4gICAgICBzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICBzLnJpbmcuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnNwb3JlcyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blN0ZW1DZWxsQ3VsdHVyZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyQ2VsbHMoKTtcbiAgICBjb25zdCBjb3VudCA9IDc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBpc0NlbnRlciA9IGkgPT09IDA7XG4gICAgICBjb25zdCBhbmdsZSA9IGlzQ2VudGVyID8gMCA6ICgoaSAtIDEpIC8gKGNvdW50IC0gMSkpICogTWF0aC5QSSAqIDIgKyAwLjM7XG4gICAgICBjb25zdCBvcmJpdFJhZGl1cyA9IGlzQ2VudGVyID8gMC4wNiA6IDAuNDggKyAoaSAlIDIpICogMC4xMjtcbiAgICAgIGNvbnN0IGdsb3cgPSB0aGlzLmFkZC5jaXJjbGUodGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIDI2LCAweDM4ZThmZiwgMC4yMikuc2V0RGVwdGgoNyk7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgJ2NlbGxfc3RlbScpLnNldERlcHRoKDkpO1xuICAgICAgdGhpcy5jZWxscy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBnbG93LFxuICAgICAgICBhbmdsZSxcbiAgICAgICAgb3JiaXRSYWRpdXMsXG4gICAgICAgIG9yYml0U3BlZWQ6IChpICUgMiA9PT0gMCA/IDEgOiAtMSkgKiAoMC4xOCArIGkgKiAwLjAzKSxcbiAgICAgICAgYmFzZVNjYWxlOiBpc0NlbnRlciA/IDAuMjUgOiAwLjIxICsgKGkgJSAzKSAqIDAuMDE4LFxuICAgICAgICBwaGFzZTogaSAqIDEuMSxcbiAgICAgICAgaXNUdW1vcjogZmFsc2UsXG4gICAgICAgIGFwb3B0b3Npc1RpbWVyOiAwLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMucG9zaXRpb25DZWxscygwKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVHZW5lKGdlbmU6IEdlbmVJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuZ2VuZXNbZ2VuZV0gPSAhdGhpcy5nZW5lc1tnZW5lXTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlHZW5lU3dpdGNoKHRoaXMuZ2VuZXNbZ2VuZV0pO1xuXG4gICAgY29uc3Qgc3RhdGVTdHIgPSB0aGlzLmdlbmVzW2dlbmVdID8gJ09OJyA6ICdPRkYnO1xuICAgIHRoaXMucHVzaExvZyhgR2VuZSBzd2l0Y2ggJHtnZW5lfSB0b2dnbGVkICR7c3RhdGVTdHJ9LmAsICdpbmZvJyk7XG5cbiAgICAvLyBWaXN1YWwgZmVlZGJhY2sgcmlwcGxlIG9uIHRoZSBkaXNoXG4gICAgY29uc3QgY29sb3IgPSB0aGlzLmdlbmVzW2dlbmVdID8gMHgzOGU4ZmYgOiAweDYyOGVhODtcbiAgICB0aGlzLnNwYXduU2hvY2t3YXZlKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCBjb2xvciwgdGhpcy5kaXNoUmFkaXVzICogMC45LCAyKTtcbiAgICB0aGlzLmVtaXRIdWRTeW5jKCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0UmVhZ2VudChyZWFnZW50SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IGZvdW5kID0gdGhpcy5yZWFnZW50cy5maW5kKChyKSA9PiByLmRlZi5pZCA9PT0gcmVhZ2VudElkKTtcbiAgICBpZiAoIWZvdW5kKSByZXR1cm47XG5cbiAgICB0aGlzLnNlbGVjdGVkUmVhZ2VudCA9IHRoaXMuc2VsZWN0ZWRSZWFnZW50ID09PSByZWFnZW50SWQgPyBudWxsIDogcmVhZ2VudElkO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkUmVhZ2VudCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5UGlwZXR0ZUxvYWQoKTtcbiAgICAgIHRoaXMucGlwZXR0ZURyb3BHbG93LnNldEZpbGxTdHlsZShmb3VuZC5kZWYuY29sb3JIZXgsIDAuOSk7XG4gICAgfVxuICAgIHRoaXMuZW1pdEh1ZFN5bmMoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN5bnRoZXNpemVSZWFnZW50cygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBsZXQgcmVmcmVzaGVkID0gMDtcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yZWFnZW50cykge1xuICAgICAgaWYgKHIuZnJlc2huZXNzIDwgMC45NSkge1xuICAgICAgICByLmZyZXNobmVzcyA9IDE7XG4gICAgICAgIHIuZXhwaXJlZCA9IGZhbHNlO1xuICAgICAgICByZWZyZXNoZWQrKztcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHJlZnJlc2hlZCA+IDApIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVJlc3ludGgoKTtcbiAgICAgIHRoaXMucHVzaExvZygnUmVhZ2VudCB2aWFscyByZXN5bnRoZXNpemVkIHRvIDEwMCUgcG90ZW5jeS4nLCAnZ29vZCcpO1xuICAgICAgdGhpcy5lbWl0SHVkU3luYygpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBhcHBseVBpcGV0dGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICBpZiAoIXRoaXMuc2VsZWN0ZWRSZWFnZW50KSB7XG4gICAgICB0aGlzLnB1c2hMb2coJ0xvYWQgYSBnbG93aW5nIGdyb3d0aC1mYWN0b3IgcmVhZ2VudCBmcm9tIHRoZSBkb2NrIGZpcnN0IScsICd3YXJuJyk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlXYXJuaW5nKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCByZWFnZW50U3RhdGUgPSB0aGlzLnJlYWdlbnRzLmZpbmQoKHIpID0+IHIuZGVmLmlkID09PSB0aGlzLnNlbGVjdGVkUmVhZ2VudCk7XG4gICAgaWYgKCFyZWFnZW50U3RhdGUpIHJldHVybjtcblxuICAgIHRoaXMucGlwZXR0ZURpcFByb2dyZXNzID0gMTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlQaXBldHRlRHJvcCgpO1xuXG4gICAgLy8gQnVyc3QgY2hlbWljYWwgZHJvcGxldCBwYXJ0aWNsZXMgYXQgZGlzaCBjZW50ZXJcbiAgICB0aGlzLnNwYXduUGFydGljbGVzKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCByZWFnZW50U3RhdGUuZGVmLmNvbG9ySGV4LCAxOCk7XG5cbiAgICAvLyAxLiBDaGVjayBleHBpcmVkIHJlYWdlbnQgLT4gQ2VsbCBEZWF0aCAoQXBvcHRvc2lzKVxuICAgIGlmIChyZWFnZW50U3RhdGUuZXhwaXJlZCB8fCByZWFnZW50U3RhdGUuZnJlc2huZXNzIDw9IDAuMDIpIHtcbiAgICAgIHRoaXMudHJpZ2dlckhhemFyZFBlbmFsdHkoXG4gICAgICAgICdDRUxMIERFQVRIOiBBcHBsaWVkIGRlZ3JhZGVkIHJlYWdlbnQhIENsaWNrIFJFU1lOVEggZmlyc3QuJyxcbiAgICAgICAgMTYsXG4gICAgICAgIDB4ZmYzYjVjLFxuICAgICAgICAnYXBvcHRvc2lzJ1xuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBwcm90byA9IHRoaXMuZ2V0Q3VycmVudFByb3RvY29sKCk7XG4gICAgY29uc3Qgc3RlcCA9IHByb3RvLnN0ZXBzW3RoaXMuc3RhZ2VJbmRleF07XG4gICAgaWYgKCFzdGVwKSByZXR1cm47XG5cbiAgICAvLyAyLiBDaGVjayBPQ1Q0IHN0aWxsIE9OIC0+IFR1bW9yIFJpc2sgKFRlcmF0b21hKVxuICAgIGlmICh0aGlzLmdlbmVzLk9DVDQpIHtcbiAgICAgIHRoaXMudHJpZ2dlckhhemFyZFBlbmFsdHkoXG4gICAgICAgICdUVU1PUiBSSVNLOiBPQ1Q0IHBsdXJpcG90ZW5jeSBsb2NrIGlzIHN0aWxsIE9OISBTd2l0Y2ggT0NUNCBPRkYuJyxcbiAgICAgICAgMTgsXG4gICAgICAgIDB4ZmYyZTg4LFxuICAgICAgICAndHVtb3InXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDMuIENoZWNrIHdyb25nIGdlbmUgY29uZmlndXJhdGlvbiAtPiBMaW5lYWdlIE11dGF0aW9uXG4gICAgY29uc3Qgd3JvbmdHZW5lczogc3RyaW5nW10gPSBbXTtcbiAgICAoT2JqZWN0LmtleXMoc3RlcC5yZXF1aXJlZEdlbmVzKSBhcyBHZW5lSWRbXSkuZm9yRWFjaCgoZykgPT4ge1xuICAgICAgaWYgKHRoaXMuZ2VuZXNbZ10gIT09IHN0ZXAucmVxdWlyZWRHZW5lc1tnXSkge1xuICAgICAgICB3cm9uZ0dlbmVzLnB1c2goYCR7Z30gc2hvdWxkIGJlICR7c3RlcC5yZXF1aXJlZEdlbmVzW2ddID8gJ09OJyA6ICdPRkYnfWApO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgaWYgKHdyb25nR2VuZXMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy50cmlnZ2VySGF6YXJkUGVuYWx0eShcbiAgICAgICAgYExJTkVBR0UgTVVUQVRJT046ICR7d3JvbmdHZW5lc1swXX0uYCxcbiAgICAgICAgMTUsXG4gICAgICAgIDB4ZmY2YjM1LFxuICAgICAgICAnbXV0YXRpb24nXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDQuIENoZWNrIHdyb25nIGNoZW1pY2FsIHRyYW5zY3JpcHRpb24gcmVhZ2VudCAtPiBMaW5lYWdlIE11dGF0aW9uXG4gICAgaWYgKHJlYWdlbnRTdGF0ZS5kZWYuaWQgIT09IHN0ZXAucmVxdWlyZWRSZWFnZW50KSB7XG4gICAgICB0aGlzLnRyaWdnZXJIYXphcmRQZW5hbHR5KFxuICAgICAgICBgV1JPTkcgU0lHTkFMOiBFeHBlY3RlZCAke3N0ZXAucmVxdWlyZWRSZWFnZW50fSwgZ290ICR7cmVhZ2VudFN0YXRlLmRlZi5sYWJlbH0uYCxcbiAgICAgICAgMTQsXG4gICAgICAgIDB4ZmY2YjM1LFxuICAgICAgICAnbXV0YXRpb24nXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFNVQ0NFU1MhIEFkdmFuY2UgZGlmZmVyZW50aWF0aW9uIHN0YWdlIVxuICAgIHRoaXMuc3RhZ2VJbmRleCsrO1xuICAgIGNvbnN0IGJvbnVzID0gTWF0aC5yb3VuZCgxNTAgKyByZWFnZW50U3RhdGUuZnJlc2huZXNzICogMTAwKTtcbiAgICB0aGlzLnNjb3JlICs9IGJvbnVzO1xuICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YWJpbGl0eSArIDgpO1xuICAgIHRoaXMuc2VsZWN0ZWRSZWFnZW50ID0gbnVsbDtcblxuICAgIC8vIENsZWFyIGFueSB0dW1vciBjZWxscyBvbiBzdWNjZXNzZnVsIHN0YWJpbGl6YXRpb25cbiAgICB0aGlzLmN1cmVUdW1vcnMoKTtcblxuICAgIC8vIEJpZyBsdW1pbm91cyBzaG9ja3dhdmUgYWNyb3NzIHBhdGh3YXlcbiAgICB0aGlzLmF1ZGlvLnBsYXlQYXRod2F5U2hvY2t3YXZlKCk7XG4gICAgdGhpcy5zcGF3blNob2Nrd2F2ZSh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgcHJvdG8uYWNjZW50SGV4LCB0aGlzLmRpc2hSYWRpdXMgKiAyLjQsIDUpO1xuICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUodGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIDB4MzRmNWE4LCB0aGlzLmRpc2hSYWRpdXMgKiAxLjcsIDMpO1xuICAgIHRoaXMuc3Bhd25QYXJ0aWNsZXModGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIHByb3RvLmFjY2VudEhleCwgMjgpO1xuXG4gICAgdGhpcy5wdXNoTG9nKFxuICAgICAgYFN0YWdlICR7dGhpcy5zdGFnZUluZGV4fTogJHtzdGVwLnN0YWdlTmFtZX0gYWNoaWV2ZWQhICgrJHtib251c30gcHRzKSAke3N0ZXAuYmlvbG9neU5vdGV9YCxcbiAgICAgICdnb29kJ1xuICAgICk7XG5cbiAgICAvLyBVcGRhdGUgY2VsbCBtb3JwaG9sb2d5IHZpc3VhbGx5XG4gICAgdGhpcy5hcHBseVN0YWdlTW9ycGhvbG9neSgpO1xuXG4gICAgLy8gQ2hlY2sgaWYgb3JnYW4gaXMgZnVsbHkgZGlmZmVyZW50aWF0ZWQgKHN0YWdlIDMpXG4gICAgaWYgKHRoaXMuc3RhZ2VJbmRleCA+PSAzKSB7XG4gICAgICB0aGlzLm9yZ2Fuc0hlYWxlZCsrO1xuICAgICAgY29uc3Qgc3RhYmlsaXR5Qm9udXMgPSBNYXRoLnJvdW5kKHRoaXMuc3RhYmlsaXR5ICogNSk7XG4gICAgICB0aGlzLnNjb3JlICs9IHN0YWJpbGl0eUJvbnVzO1xuICAgICAgdGhpcy5hdWRpby5wbGF5T3JnYW5IZWFsZWQoKTtcbiAgICAgIHRoaXMucG93ZXJTdXJnZUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5jbGVhclNwb3JlcygpO1xuXG4gICAgICBpZiAodGhpcy5vcmdhbnNIZWFsZWQgPT09IE9SR0FOX1BST1RPQ09MUy5sZW5ndGggJiYgdGhpcy5lbmRsZXNzTG9vcCA9PT0gMCkge1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ2Nhc2VfY29tcGxldGUnO1xuICAgICAgfVxuICAgICAgdGhpcy5wdXNoTG9nKFxuICAgICAgICBgT1JHQU4gSEVBTEVEOiAke3Byb3RvLnRpc3N1ZU5hbWV9IHJlYWR5IGZvciB0cmFuc3BsYW50ISAoKyR7c3RhYmlsaXR5Qm9udXN9IHN0YWJpbGl0eSBib251cylgLFxuICAgICAgICAnZ29vZCdcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0SHVkU3luYygpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVN0YWdlTW9ycGhvbG9neSgpOiB2b2lkIHtcbiAgICBjb25zdCBwcm90byA9IHRoaXMuZ2V0Q3VycmVudFByb3RvY29sKCk7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2VsbHMpIHtcbiAgICAgIGlmIChjLmlzVHVtb3IpIGNvbnRpbnVlO1xuICAgICAgaWYgKHRoaXMuc3RhZ2VJbmRleCA9PT0gMSkge1xuICAgICAgICBjLnNwcml0ZS5zZXRUZXh0dXJlKCdjZWxsX3N0ZW0nKTtcbiAgICAgICAgYy5zcHJpdGUuc2V0VGludChwcm90by5hY2NlbnRIZXgpO1xuICAgICAgICBjLmdsb3cuc2V0RmlsbFN0eWxlKHByb3RvLmFjY2VudEhleCwgMC4yOCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc3RhZ2VJbmRleCA9PT0gMikge1xuICAgICAgICBjLnNwcml0ZS5zZXRUZXh0dXJlKHByb3RvLm1hdHVyZVRleHR1cmUpO1xuICAgICAgICBjLnNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICAgICAgYy5zcHJpdGUuc2V0QWxwaGEoMC44NSk7XG4gICAgICAgIGMuZ2xvdy5zZXRGaWxsU3R5bGUocHJvdG8uYWNjZW50SGV4LCAwLjM0KTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zdGFnZUluZGV4ID49IDMpIHtcbiAgICAgICAgYy5zcHJpdGUuc2V0VGV4dHVyZShwcm90by5tYXR1cmVUZXh0dXJlKTtcbiAgICAgICAgYy5zcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgICAgIGMuc3ByaXRlLnNldEFscGhhKDEpO1xuICAgICAgICBjLmdsb3cuc2V0RmlsbFN0eWxlKHByb3RvLmFjY2VudEhleCwgMC40NSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VySGF6YXJkUGVuYWx0eShcbiAgICBtZXNzYWdlOiBzdHJpbmcsXG4gICAgZGFtYWdlOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBraW5kOiAndHVtb3InIHwgJ211dGF0aW9uJyB8ICdhcG9wdG9zaXMnXG4gICk6IHZvaWQge1xuICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5zdGFiaWxpdHkgLSBkYW1hZ2UpO1xuICAgIHRoaXMuc2NyZWVuU2hha2VUaW1lciA9IDAuMjg7XG4gICAgdGhpcy5hdWRpby5wbGF5V2FybmluZyh0cnVlKTtcbiAgICB0aGlzLnNwYXduU2hvY2t3YXZlKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCBjb2xvciwgdGhpcy5kaXNoUmFkaXVzICogMS40NSwgNCk7XG4gICAgdGhpcy5wdXNoTG9nKGAke21lc3NhZ2V9ICgtJHtkYW1hZ2V9JSBzdGFiaWxpdHkpYCwgJ2RhbmdlcicpO1xuXG4gICAgaWYgKGtpbmQgPT09ICd0dW1vcicpIHtcbiAgICAgIC8vIE1vcnBoIG9uZSBub24tdHVtb3IgY2VsbCBpbnRvIGFuIHVuY29udHJvbGxlZCB0dW1vciBjbHVzdGVyXG4gICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmNlbGxzLmZpbmQoKGMpID0+ICFjLmlzVHVtb3IpO1xuICAgICAgaWYgKHRhcmdldCkge1xuICAgICAgICB0YXJnZXQuaXNUdW1vciA9IHRydWU7XG4gICAgICAgIHRhcmdldC5zcHJpdGUuc2V0VGV4dHVyZSgnY2VsbF9tdXRhdGVkJykuY2xlYXJUaW50KCk7XG4gICAgICAgIHRhcmdldC5nbG93LnNldEZpbGxTdHlsZSgweGZmMmU4OCwgMC40NSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChraW5kID09PSAnYXBvcHRvc2lzJykge1xuICAgICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2VsbHMpIHtcbiAgICAgICAgYy5hcG9wdG9zaXNUaW1lciA9IDAuNztcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmNoZWNrQ3VsdHVyZUZhaWx1cmUoKTtcbiAgICB0aGlzLmVtaXRIdWRTeW5jKCk7XG4gIH1cblxuICBwcml2YXRlIGN1cmVUdW1vcnMoKTogdm9pZCB7XG4gICAgY29uc3QgcHJvdG8gPSB0aGlzLmdldEN1cnJlbnRQcm90b2NvbCgpO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNlbGxzKSB7XG4gICAgICBpZiAoYy5pc1R1bW9yKSB7XG4gICAgICAgIGMuaXNUdW1vciA9IGZhbHNlO1xuICAgICAgICBjLnNwcml0ZS5zZXRUZXh0dXJlKHRoaXMuc3RhZ2VJbmRleCA+PSAyID8gcHJvdG8ubWF0dXJlVGV4dHVyZSA6ICdjZWxsX3N0ZW0nKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrQ3VsdHVyZUZhaWx1cmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhYmlsaXR5IDw9IDAgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zdGFiaWxpdHkgPSAwO1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5wb3dlclN1cmdlQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlXYXJuaW5nKHRydWUpO1xuICAgICAgdGhpcy5wdXNoTG9nKCdDVUxUVVJFIExPU1Q6IFN0YWJpbGl0eSBkZXBsZXRlZCB0byAwJS4nLCAnZGFuZ2VyJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwb3JlKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBlZGdlID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNCk7XG4gICAgbGV0IHggPSAwO1xuICAgIGxldCB5ID0gMDtcbiAgICBpZiAoZWRnZSA9PT0gMCkge1xuICAgICAgeCA9IFBoYXNlci5NYXRoLkJldHdlZW4oMTIwLCB3IC0gMTIwKTtcbiAgICAgIHkgPSA3NDtcbiAgICB9IGVsc2UgaWYgKGVkZ2UgPT09IDEpIHtcbiAgICAgIHggPSB3IC0gNjA7XG4gICAgICB5ID0gUGhhc2VyLk1hdGguQmV0d2VlbigxMDAsIGggLSAxMjApO1xuICAgIH0gZWxzZSBpZiAoZWRnZSA9PT0gMikge1xuICAgICAgeCA9IFBoYXNlci5NYXRoLkJldHdlZW4oMTIwLCB3IC0gMTIwKTtcbiAgICAgIHkgPSBoIC0gOTY7XG4gICAgfSBlbHNlIHtcbiAgICAgIHggPSA2MDtcbiAgICAgIHkgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDEwMCwgaCAtIDEyMCk7XG4gICAgfVxuXG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCAyOCwgMHhmZjJlODgsIDAuMTYpLnNldERlcHRoKDE2KTtcbiAgICByaW5nLnNldFN0cm9rZVN0eWxlKDIsIDB4OWJmZjNiLCAwLjc1KTtcblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoeCwgeSwgJ3Nwb3JlX2hhemFyZCcpXG4gICAgICAuc2V0U2NhbGUoMC4yMilcbiAgICAgIC5zZXREZXB0aCgxNylcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBjb25zdCBpZCA9IHRoaXMubmV4dFNwb3JlSWQrKztcbiAgICBjb25zdCBzcG9yZTogU3BvcmVFbnRpdHkgPSB7XG4gICAgICBpZCxcbiAgICAgIHNwcml0ZSxcbiAgICAgIHJpbmcsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHNwZWVkOiAzNiArIHRoaXMub3JnYW5zSGVhbGVkICogNyxcbiAgICAgIHdvYmJsZVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICBhbGl2ZTogdHJ1ZSxcbiAgICB9O1xuXG4gICAgc3ByaXRlLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLnN0ZXJpbGl6ZVNwb3JlKHNwb3JlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3BvcmVzLnB1c2goc3BvcmUpO1xuICAgIHRoaXMucHVzaExvZygnQ29udGFtaW5hdGlvbiBzcG9yZSBkZXRlY3RlZCEgQ2xpY2sgc3BvcmUgdG8gVVYtc3RlcmlsaXplLicsICd3YXJuJyk7XG4gICAgdGhpcy5lbWl0SHVkU3luYygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVyaWxpemVTcG9yZShzcG9yZTogU3BvcmVFbnRpdHkpOiB2b2lkIHtcbiAgICBpZiAoIXNwb3JlLmFsaXZlIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBzcG9yZS5hbGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYXVkaW8ucGxheVNwb3JlWmFwKCk7XG4gICAgdGhpcy5zcGF3blNob2Nrd2F2ZShzcG9yZS54LCBzcG9yZS55LCAweDM4ZThmZiwgNTYsIDMpO1xuICAgIHRoaXMuc3Bhd25QYXJ0aWNsZXMoc3BvcmUueCwgc3BvcmUueSwgMHgzNGY1YTgsIDE0KTtcbiAgICBzcG9yZS5zcHJpdGUuZGVzdHJveSgpO1xuICAgIHNwb3JlLnJpbmcuZGVzdHJveSgpO1xuICAgIHRoaXMuc3BvcmVzID0gdGhpcy5zcG9yZXMuZmlsdGVyKChzKSA9PiBzLmlkICE9PSBzcG9yZS5pZCk7XG5cbiAgICB0aGlzLnNjb3JlICs9IDUwO1xuICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YWJpbGl0eSArIDIpO1xuICAgIHRoaXMucHVzaExvZygnU3BvcmUgc3RlcmlsaXplZCB2aWEgVVYgcHVsc2UgKCs1MCBwdHMpLicsICdnb29kJyk7XG4gICAgdGhpcy5lbWl0SHVkU3luYygpO1xuICB9XG5cbiAgcHVibGljIGNhbGlicmF0ZVN1cmdlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5wb3dlclN1cmdlQWN0aXZlIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnBvd2VyU3VyZ2VBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnBvd2VyU3VyZ2VSZW1haW5pbmcgPSAwO1xuICAgIHRoaXMuc2NvcmUgKz0gNzU7XG4gICAgdGhpcy5zdGFiaWxpdHkgPSBNYXRoLm1pbigxMDAsIHRoaXMuc3RhYmlsaXR5ICsgMyk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2FsaWJyYXRlU3VjY2VzcygpO1xuICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUodGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIDB4MzRmNWE4LCB0aGlzLmRpc2hSYWRpdXMgKiAxLjUsIDMpO1xuICAgIHRoaXMucHVzaExvZygnSW5jdWJhdG9yIHZvbHRhZ2UgY2FsaWJyYXRlZCEgKCs3NSBwdHMpJywgJ2dvb2QnKTtcbiAgICB0aGlzLmVtaXRIdWRTeW5jKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU2hvY2t3YXZlKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBtYXhSYWRpdXM6IG51bWJlcixcbiAgICBsaW5lV2lkdGggPSAzXG4gICk6IHZvaWQge1xuICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgcmFkaXVzOiAxNixcbiAgICAgIG1heFJhZGl1cyxcbiAgICAgIGNvbG9yLFxuICAgICAgYWxwaGE6IDAuOTUsXG4gICAgICBsaW5lV2lkdGgsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGFydGljbGVzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gNDAgKyBNYXRoLnJhbmRvbSgpICogMTQwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGEpICogc3BkLFxuICAgICAgICBsaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgICAgbWF4TGlmZTogMC44NSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHB1c2hMb2codGV4dDogc3RyaW5nLCBraW5kOiBUZWxlbWV0cnlFbnRyeVsna2luZCddKTogdm9pZCB7XG4gICAgdGhpcy50ZWxlbWV0cnlFbnRyaWVzLnVuc2hpZnQoe1xuICAgICAgaWQ6IHRoaXMudGVsZW1ldHJ5SWQrKyxcbiAgICAgIHRleHQsXG4gICAgICBraW5kLFxuICAgIH0pO1xuICAgIGlmICh0aGlzLnRlbGVtZXRyeUVudHJpZXMubGVuZ3RoID4gMTgpIHtcbiAgICAgIHRoaXMudGVsZW1ldHJ5RW50cmllcy5sZW5ndGggPSAxODtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2VudGVyWCA9IHdpZHRoICogMC41O1xuICAgIHRoaXMuY2VudGVyWSA9IGhlaWdodCAqIDAuNTE7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIGNsZWFubHlcbiAgICBpZiAodGhpcy5iZykge1xuICAgICAgY29uc3QgdGV4VyA9IDIwNDg7XG4gICAgICBjb25zdCB0ZXhIID0gMTAyNDtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgod2lkdGggLyB0ZXhXLCBoZWlnaHQgLyB0ZXhIKTtcbiAgICAgIHRoaXMuYmcuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSkuc2V0U2NhbGUoc2NhbGUpO1xuICAgIH1cblxuICAgIC8vIFNjYWxlIHBldHJpIGRpc2ggdG8gZml0IGNvbWZvcnRhYmx5IGJldHdlZW4gbGVmdCBnZW5vbWUgcGFuZWwgYW5kIGJvdHRvbSBkb2NrXG4gICAgY29uc3QgbWluRGltID0gTWF0aC5taW4od2lkdGggKiAwLjQyLCBoZWlnaHQgKiAwLjUyKTtcbiAgICB0aGlzLmRpc2hSYWRpdXMgPSBQaGFzZXIuTWF0aC5DbGFtcChtaW5EaW0gKiAwLjQ2LCA4NiwgMTUyKTtcbiAgICB0aGlzLmRpc2hTY2FsZSA9ICh0aGlzLmRpc2hSYWRpdXMgKiAyLjE4KSAvIDUxMjtcblxuICAgIGlmICh0aGlzLmRpc2hTcHJpdGUpIHtcbiAgICAgIHRoaXMuZGlzaFNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSkuc2V0U2NhbGUodGhpcy5kaXNoU2NhbGUpO1xuICAgIH1cbiAgICBpZiAodGhpcy5kaXNoSGl0Wm9uZSkge1xuICAgICAgdGhpcy5kaXNoSGl0Wm9uZS5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSkuc2V0UmFkaXVzKHRoaXMuZGlzaFJhZGl1cyk7XG4gICAgfVxuICAgIGlmICh0aGlzLmRpc2hQcm9tcHRUZXh0KSB7XG4gICAgICB0aGlzLmRpc2hQcm9tcHRUZXh0LnNldFBvc2l0aW9uKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZICsgdGhpcy5kaXNoUmFkaXVzICsgMTgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YU1zIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcbiAgICB0aGlzLmNhcmRpYWNCZWF0UGhhc2UgKz0gZHQgKiA3LjQ7IC8vIH43MiBCUE0gZG91YmxlLWJlYXQgcmh5dGhtXG5cbiAgICBpZiAodGhpcy5zY3JlZW5TaGFrZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zY3JlZW5TaGFrZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zY3JlZW5TaGFrZVRpbWVyIC0gZHQpO1xuICAgICAgY29uc3QgbWFnID0gdGhpcy5zY3JlZW5TaGFrZVRpbWVyICogMTg7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRTY3JvbGwoXG4gICAgICAgIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIG1hZyxcbiAgICAgICAgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogbWFnXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRTY3JvbGwoMCwgMCk7XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIGdhbWVwbGF5IHRpbWVyc1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBkaWZmTXVsdCA9IDEgKyB0aGlzLm9yZ2Fuc0hlYWxlZCAqIDAuMTQ7XG5cbiAgICAgIC8vIDEuIFRpbWVkIFJlYWdlbnQgRGVncmFkYXRpb25cbiAgICAgIGxldCByZWFnZW50Q2hhbmdlZCA9IGZhbHNlO1xuICAgICAgZm9yIChjb25zdCByIG9mIHRoaXMucmVhZ2VudHMpIHtcbiAgICAgICAgaWYgKCFyLmV4cGlyZWQpIHtcbiAgICAgICAgICByLmZyZXNobmVzcyA9IE1hdGgubWF4KDAsIHIuZnJlc2huZXNzIC0gci5kZWYuZGVjYXlSYXRlICogZGlmZk11bHQgKiBkdCk7XG4gICAgICAgICAgaWYgKHIuZnJlc2huZXNzIDw9IDApIHtcbiAgICAgICAgICAgIHIuZXhwaXJlZCA9IHRydWU7XG4gICAgICAgICAgICByZWFnZW50Q2hhbmdlZCA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLnB1c2hMb2coYCR7ci5kZWYubGFiZWx9IGRlZ3JhZGVkISBDbGljayBSRVNZTlRIIFtSXS5gLCAnd2FybicpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyAyLiBDb250YW1pbmF0aW9uIFNwb3JlIFNwYXduZXIgJiBNb3ZlbWVudFxuICAgICAgdGhpcy5zcG9yZVNwYXduVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5zcG9yZVNwYXduVGltZXIgPD0gMCAmJiB0aGlzLnNwb3Jlcy5sZW5ndGggPCAzKSB7XG4gICAgICAgIHRoaXMuc3Bhd25TcG9yZSgpO1xuICAgICAgICB0aGlzLnNwb3JlU3Bhd25UaW1lciA9IE1hdGgubWF4KDQuOCwgKDEwLjUgLSB0aGlzLm9yZ2Fuc0hlYWxlZCAqIDEuMSkpO1xuICAgICAgfVxuXG4gICAgICBmb3IgKGxldCBpID0gdGhpcy5zcG9yZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgICAgY29uc3QgcyA9IHRoaXMuc3BvcmVzW2ldO1xuICAgICAgICBpZiAoIXMuYWxpdmUpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkeCA9IHRoaXMuY2VudGVyWCAtIHMueDtcbiAgICAgICAgY29uc3QgZHkgPSB0aGlzLmNlbnRlclkgLSBzLnk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICAgIGlmIChkaXN0IDw9IHRoaXMuZGlzaFJhZGl1cyAqIDAuODUpIHtcbiAgICAgICAgICAvLyBTcG9yZSBjb250YW1pbmF0ZWQgdGhlIGRpc2ghXG4gICAgICAgICAgcy5hbGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIHMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgICBzLnJpbmcuZGVzdHJveSgpO1xuICAgICAgICAgIHRoaXMuc3BvcmVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJIYXphcmRQZW5hbHR5KFxuICAgICAgICAgICAgJ0NPTlRBTUlOQVRJT046IFNwb3JlIGJyZWFjaGVkIHN0ZXJpbGUgZGlzaCEnLFxuICAgICAgICAgICAgMTIsXG4gICAgICAgICAgICAweDliZmYzYixcbiAgICAgICAgICAgICdhcG9wdG9zaXMnXG4gICAgICAgICAgKTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBueCA9IGR4IC8gTWF0aC5tYXgoMSwgZGlzdCk7XG4gICAgICAgIGNvbnN0IG55ID0gZHkgLyBNYXRoLm1heCgxLCBkaXN0KTtcbiAgICAgICAgcy53b2JibGVQaGFzZSArPSBkdCAqIDQ7XG4gICAgICAgIGNvbnN0IHdvYmJsZSA9IE1hdGguc2luKHMud29iYmxlUGhhc2UpICogMTQgKiBkdDtcbiAgICAgICAgcy54ICs9IG54ICogcy5zcGVlZCAqIGR0IC0gbnkgKiB3b2JibGU7XG4gICAgICAgIHMueSArPSBueSAqIHMuc3BlZWQgKiBkdCArIG54ICogd29iYmxlO1xuICAgICAgICBzLnNwcml0ZS5zZXRQb3NpdGlvbihzLngsIHMueSkuc2V0Um90YXRpb24ocy53b2JibGVQaGFzZSAqIDAuNCk7XG4gICAgICAgIHMucmluZy5zZXRQb3NpdGlvbihzLngsIHMueSkuc2V0U2NhbGUoMSArIE1hdGguc2luKHMud29iYmxlUGhhc2UgKiAxLjUpICogMC4xMik7XG4gICAgICB9XG5cbiAgICAgIC8vIDMuIFBvd2VyIFN1cmdlIEV2ZW50c1xuICAgICAgaWYgKCF0aGlzLnBvd2VyU3VyZ2VBY3RpdmUpIHtcbiAgICAgICAgdGhpcy5zdXJnZVRpbWVyIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5zdXJnZVRpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnBvd2VyU3VyZ2VBY3RpdmUgPSB0cnVlO1xuICAgICAgICAgIHRoaXMucG93ZXJTdXJnZVJlbWFpbmluZyA9IHRoaXMucG93ZXJTdXJnZUR1cmF0aW9uO1xuICAgICAgICAgIHRoaXMuc3VyZ2VUaW1lciA9IE1hdGgubWF4KDEzLCAyMSAtIHRoaXMub3JnYW5zSGVhbGVkICogMik7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5UG93ZXJTdXJnZSgpO1xuICAgICAgICAgIHRoaXMucHVzaExvZygnUE9XRVIgU1VSR0U6IFByZXNzIFNQQUNFIG9yIGNsaWNrIENBTElCUkFURSEnLCAnd2FybicpO1xuICAgICAgICAgIHRoaXMuZW1pdEh1ZFN5bmMoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wb3dlclN1cmdlUmVtYWluaW5nIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5wb3dlclN1cmdlUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnBvd2VyU3VyZ2VBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJIYXphcmRQZW5hbHR5KFxuICAgICAgICAgICAgJ1BPV0VSIFNVUkdFIEZBSUxVUkU6IEluY3ViYXRvciB0ZW1wZXJhdHVyZSBzcGlrZWQhJyxcbiAgICAgICAgICAgIDE0LFxuICAgICAgICAgICAgMHhmZmJlM2IsXG4gICAgICAgICAgICAnYXBvcHRvc2lzJ1xuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHJlYWdlbnRDaGFuZ2VkKSB7XG4gICAgICAgIHRoaXMuZW1pdEh1ZFN5bmMoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGlwZXR0ZSB2aXN1YWxcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnNlbGVjdGVkUmVhZ2VudCkge1xuICAgICAgdGhpcy5waXBldHRlU3ByaXRlLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLnBpcGV0dGVEcm9wR2xvdy5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgaWYgKHRoaXMucGlwZXR0ZURpcFByb2dyZXNzID4gMCkge1xuICAgICAgICB0aGlzLnBpcGV0dGVEaXBQcm9ncmVzcyA9IE1hdGgubWF4KDAsIHRoaXMucGlwZXR0ZURpcFByb2dyZXNzIC0gZHQgKiA1KTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGRpcE9mZnNldCA9IE1hdGguc2luKHRoaXMucGlwZXR0ZURpcFByb2dyZXNzICogTWF0aC5QSSkgKiAxNDtcbiAgICAgIHRoaXMucGlwZXR0ZVNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnBvaW50ZXJYICsgNCwgdGhpcy5wb2ludGVyWSAtIDQgKyBkaXBPZmZzZXQpO1xuICAgICAgdGhpcy5waXBldHRlRHJvcEdsb3cuc2V0UG9zaXRpb24odGhpcy5wb2ludGVyWCArIDIsIHRoaXMucG9pbnRlclkgKyBkaXBPZmZzZXQpO1xuICAgICAgdGhpcy5kaXNoUHJvbXB0VGV4dC5zZXRBbHBoYSgwLjc1ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNSkgKiAwLjI1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5waXBldHRlU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5waXBldHRlRHJvcEdsb3cuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmRpc2hQcm9tcHRUZXh0LnNldEFscGhhKDApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBsaXZpbmcgY2VsbHNcbiAgICB0aGlzLnBvc2l0aW9uQ2VsbHMoZHQpO1xuXG4gICAgLy8gRHJhdyBsdW1pbm91cyBicmFuY2hpbmcgY2VsbC1mYXRlIHBhdGh3YXkgbWFwXG4gICAgdGhpcy5kcmF3UGF0aHdheU1hcCgpO1xuXG4gICAgLy8gVXBkYXRlICYgZHJhdyBGWCAoc2hvY2t3YXZlcywgcGFydGljbGVzLCBzeW5hcHRpYyBhcmNzLCBzdXJnZSBzcGFya3MpXG4gICAgdGhpcy51cGRhdGVBbmREcmF3RngoZHQpO1xuXG4gICAgLy8gU3luYyBmYXN0LWNoYW5naW5nIHRlbGVtZXRyeSBiYXJzIChyZWFnZW50cywgc3VyZ2UsIHNuYXBzaG90KVxuICAgIHRoaXMuYnVzLmVtaXQoJ2h1ZDp0aWNrJywge1xuICAgICAgcmVhZ2VudHM6IHRoaXMucmVhZ2VudHMsXG4gICAgICBwb3dlclN1cmdlQWN0aXZlOiB0aGlzLnBvd2VyU3VyZ2VBY3RpdmUsXG4gICAgICBwb3dlclN1cmdlRnJhY3Rpb246IHRoaXMucG93ZXJTdXJnZUFjdGl2ZVxuICAgICAgICA/IE1hdGgubWF4KDAsIHRoaXMucG93ZXJTdXJnZVJlbWFpbmluZyAvIHRoaXMucG93ZXJTdXJnZUR1cmF0aW9uKVxuICAgICAgICA6IDAsXG4gICAgfSk7XG5cbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gdGhpcy5nZXRTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9zaXRpb25DZWxscyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcHJvdG8gPSB0aGlzLmdldEN1cnJlbnRQcm90b2NvbCgpO1xuICAgIC8vIEhlYXJ0YmVhdCBkb3VibGUtcHVsc2UgZm9yIG1hdHVyZSBjYXJkaWFjIG11c2NsZVxuICAgIGNvbnN0IGJlYXQgPVxuICAgICAgcHJvdG8uaWQgPT09ICdoZWFydCcgJiYgdGhpcy5zdGFnZUluZGV4ID49IDJcbiAgICAgICAgPyAxICtcbiAgICAgICAgICBNYXRoLm1heCgwLCBNYXRoLnNpbih0aGlzLmNhcmRpYWNCZWF0UGhhc2UpKSAqIDAuMTQgK1xuICAgICAgICAgIE1hdGgubWF4KDAsIE1hdGguc2luKHRoaXMuY2FyZGlhY0JlYXRQaGFzZSAqIDIgLSAwLjYpKSAqIDAuMDhcbiAgICAgICAgOiAxO1xuXG4gICAgY29uc3QgZGlzaFNjYWxlRmFjdG9yID0gdGhpcy5kaXNoUmFkaXVzIC8gMTQ1O1xuXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2VsbHMpIHtcbiAgICAgIGMuYW5nbGUgKz0gYy5vcmJpdFNwZWVkICogZHQ7XG4gICAgICBjLnBoYXNlICs9IGR0ICogMi4yO1xuICAgICAgaWYgKGMuYXBvcHRvc2lzVGltZXIgPiAwKSB7XG4gICAgICAgIGMuYXBvcHRvc2lzVGltZXIgPSBNYXRoLm1heCgwLCBjLmFwb3B0b3Npc1RpbWVyIC0gZHQpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCByID0gYy5vcmJpdFJhZGl1cyAqIHRoaXMuZGlzaFJhZGl1cyAqIDAuODQ7XG4gICAgICBjb25zdCBjeCA9IHRoaXMuY2VudGVyWCArIE1hdGguY29zKGMuYW5nbGUpICogcjtcbiAgICAgIGNvbnN0IGN5ID0gdGhpcy5jZW50ZXJZICsgTWF0aC5zaW4oYy5hbmdsZSkgKiByO1xuXG4gICAgICBsZXQgcHVsc2UgPSAxICsgTWF0aC5zaW4oYy5waGFzZSkgKiAwLjA1O1xuICAgICAgaWYgKGMuaXNUdW1vcikge1xuICAgICAgICBwdWxzZSA9IDEuMTUgKyBNYXRoLnNpbihjLnBoYXNlICogNC41KSAqIDAuMTQ7XG4gICAgICB9IGVsc2UgaWYgKHByb3RvLmlkID09PSAnaGVhcnQnICYmIHRoaXMuc3RhZ2VJbmRleCA+PSAyKSB7XG4gICAgICAgIHB1bHNlID0gYmVhdDtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc2hyaW5rID0gYy5hcG9wdG9zaXNUaW1lciA+IDAgPyAwLjcyIDogMTtcbiAgICAgIGNvbnN0IGZpbmFsU2NhbGUgPSBjLmJhc2VTY2FsZSAqIGRpc2hTY2FsZUZhY3RvciAqIHB1bHNlICogc2hyaW5rO1xuXG4gICAgICBjLnNwcml0ZS5zZXRQb3NpdGlvbihjeCwgY3kpLnNldFNjYWxlKGZpbmFsU2NhbGUpO1xuICAgICAgaWYgKHByb3RvLmlkID09PSAnaGVhcnQnICYmIHRoaXMuc3RhZ2VJbmRleCA+PSAyICYmICFjLmlzVHVtb3IpIHtcbiAgICAgICAgYy5zcHJpdGUuc2V0Um90YXRpb24oYy5hbmdsZSArIE1hdGguUEkgKiAwLjI1KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGMuc3ByaXRlLnNldFJvdGF0aW9uKE1hdGguc2luKGMucGhhc2UgKiAwLjUpICogMC4yNSk7XG4gICAgICB9XG5cbiAgICAgIGlmIChjLmFwb3B0b3Npc1RpbWVyID4gMCkge1xuICAgICAgICBjLnNwcml0ZS5zZXRUaW50KDB4NTU1NTY2KTtcbiAgICAgIH0gZWxzZSBpZiAoIWMuaXNUdW1vciAmJiB0aGlzLnN0YWdlSW5kZXggPT09IDEpIHtcbiAgICAgICAgYy5zcHJpdGUuc2V0VGludChwcm90by5hY2NlbnRIZXgpO1xuICAgICAgfSBlbHNlIGlmICghYy5pc1R1bW9yICYmIHRoaXMuc3RhZ2VJbmRleCAhPT0gMSkge1xuICAgICAgICBjLnNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICAgIH1cblxuICAgICAgYy5nbG93LnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0U2NhbGUoZmluYWxTY2FsZSAqIDQuMik7XG5cbiAgICAgIC8vIEFtYmllbnQgaW5zdWxpbiBncmFudWxlIGVtaXNzaW9uIGZvciBtYXR1cmUgQmV0YSBDZWxsc1xuICAgICAgaWYgKHByb3RvLmlkID09PSAncGFuY3JlYXMnICYmIHRoaXMuc3RhZ2VJbmRleCA+PSAzICYmIE1hdGgucmFuZG9tKCkgPCBkdCAqIDIuNSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiBjeCxcbiAgICAgICAgICB5OiBjeSxcbiAgICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjYsXG4gICAgICAgICAgdnk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI2LFxuICAgICAgICAgIGxpZmU6IDAuNjUsXG4gICAgICAgICAgbWF4TGlmZTogMC42NSxcbiAgICAgICAgICBjb2xvcjogMHhmZmQxNjYsXG4gICAgICAgICAgc2l6ZTogMyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGF0aHdheU1hcCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5wYXRod2F5R2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHByb3RvID0gdGhpcy5nZXRDdXJyZW50UHJvdG9jb2woKTtcbiAgICBjb25zdCBicmFuY2hlcyA9IFtcbiAgICAgIHsgaWQ6ICdoZWFydCcsIGFuZ2xlOiAtTWF0aC5QSSAqIDAuNzUsIGNvbG9yOiAweGZmNWI3NyB9LFxuICAgICAgeyBpZDogJ3BhbmNyZWFzJywgYW5nbGU6IC1NYXRoLlBJICogMC4yNSwgY29sb3I6IDB4ZmZiZTNiIH0sXG4gICAgICB7IGlkOiAncmV0aW5hJywgYW5nbGU6IE1hdGguUEkgKiAwLjI1LCBjb2xvcjogMHgzOGU4ZmYgfSxcbiAgICBdO1xuXG4gICAgLy8gRHJhdyAzIGdsb3dpbmcgYnJhbmNoaW5nIGNlbGwtZmF0ZSBwYXRod2F5cyByYWRpYXRpbmcgZnJvbSB0aGUgaW5jdWJhdG9yXG4gICAgZm9yIChjb25zdCBiIG9mIGJyYW5jaGVzKSB7XG4gICAgICBjb25zdCBpc1RhcmdldCA9IGIuaWQgPT09IHByb3RvLmlkO1xuICAgICAgY29uc3QgYmFzZUFscGhhID0gaXNUYXJnZXQgPyAwLjY1IDogMC4xNjtcbiAgICAgIGNvbnN0IHIwID0gdGhpcy5kaXNoUmFkaXVzICogMS4wNDtcbiAgICAgIGNvbnN0IHIxID0gdGhpcy5kaXNoUmFkaXVzICogMS40MjtcbiAgICAgIGNvbnN0IHIyID0gdGhpcy5kaXNoUmFkaXVzICogMS44MjtcbiAgICAgIGNvbnN0IHIzID0gdGhpcy5kaXNoUmFkaXVzICogMi4xNTtcblxuICAgICAgY29uc3QgcHRzID0gW3IwLCByMSwgcjIsIHIzXS5tYXAoKHIsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBiZW5kID0gaWR4ID49IDIgPyAoYi5hbmdsZSA8IDAgPyAtMC4wOCA6IDAuMDgpIDogMDtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICB4OiB0aGlzLmNlbnRlclggKyBNYXRoLmNvcyhiLmFuZ2xlICsgYmVuZCkgKiByLFxuICAgICAgICAgIHk6IHRoaXMuY2VudGVyWSArIE1hdGguc2luKGIuYW5nbGUgKyBiZW5kKSAqIHIsXG4gICAgICAgIH07XG4gICAgICB9KTtcblxuICAgICAgZm9yIChsZXQgc2VnID0gMDsgc2VnIDwgMzsgc2VnKyspIHtcbiAgICAgICAgY29uc3QgbGl0ID0gaXNUYXJnZXQgJiYgdGhpcy5zdGFnZUluZGV4ID4gc2VnO1xuICAgICAgICBjb25zdCBhbHBoYSA9IGxpdCA/IDAuOTUgOiBiYXNlQWxwaGE7XG4gICAgICAgIGNvbnN0IHdpZHRoID0gbGl0ID8gNC41IDogMjtcbiAgICAgICAgZy5saW5lU3R5bGUod2lkdGgsIGIuY29sb3IsIGFscGhhKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8ocHRzW3NlZ10ueCwgcHRzW3NlZ10ueSk7XG4gICAgICAgIGcubGluZVRvKHB0c1tzZWcgKyAxXS54LCBwdHNbc2VnICsgMV0ueSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIC8vIE5vZGUgY2lyY2xlXG4gICAgICAgIGNvbnN0IG5vZGVSYWRpdXMgPSBsaXQgPyA3IDogNTtcbiAgICAgICAgZy5maWxsU3R5bGUobGl0ID8gMHhmZmZmZmYgOiBiLmNvbG9yLCBhbHBoYSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShwdHNbc2VnICsgMV0ueCwgcHRzW3NlZyArIDFdLnksIG5vZGVSYWRpdXMpO1xuICAgICAgICBpZiAobGl0KSB7XG4gICAgICAgICAgZy5saW5lU3R5bGUoMiwgYi5jb2xvciwgMC43KTtcbiAgICAgICAgICBnLnN0cm9rZUNpcmNsZShcbiAgICAgICAgICAgIHB0c1tzZWcgKyAxXS54LFxuICAgICAgICAgICAgcHRzW3NlZyArIDFdLnksXG4gICAgICAgICAgICBub2RlUmFkaXVzICsgNCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDUgKyBzZWcpICogMlxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgcHVsc2luZyBvdXRlciBpbmN1YmF0b3IgdGFyZ2V0IHJpbmdcbiAgICBjb25zdCByaW5nQWxwaGEgPSAwLjI1ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMykgKiAwLjEyO1xuICAgIGcubGluZVN0eWxlKDIsIHByb3RvLmFjY2VudEhleCwgcmluZ0FscGhhKTtcbiAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgdGhpcy5kaXNoUmFkaXVzICogMS4wOCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFuZERyYXdGeChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gMS4gU2hvY2t3YXZlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNob2Nrd2F2ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHN3ID0gdGhpcy5zaG9ja3dhdmVzW2ldO1xuICAgICAgc3cucmFkaXVzICs9IChzdy5tYXhSYWRpdXMgLSBzdy5yYWRpdXMpICogTWF0aC5taW4oMSwgZHQgKiA2LjUpICsgZHQgKiA5MDtcbiAgICAgIHN3LmFscGhhIC09IGR0ICogMS40NTtcbiAgICAgIGlmIChzdy5hbHBoYSA8PSAwKSB7XG4gICAgICAgIHRoaXMuc2hvY2t3YXZlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgZy5saW5lU3R5bGUoc3cubGluZVdpZHRoLCBzdy5jb2xvciwgc3cuYWxwaGEpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoc3cueCwgc3cueSwgc3cucmFkaXVzKTtcbiAgICB9XG5cbiAgICAvLyAyLiBQYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ4ICo9IDAuOTY7XG4gICAgICBwLnZ5ICo9IDAuOTY7XG4gICAgICBjb25zdCBhID0gTWF0aC5tYXgoMCwgcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIGcuZmlsbFN0eWxlKHAuY29sb3IsIGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiBhKTtcbiAgICB9XG5cbiAgICAvLyAzLiBTeW5hcHRpYyBkZW5kcml0aWMgbGlnaHRuaW5nIGFyY3MgZm9yIG1hdHVyZSBSZXRpbmFsIE5ldXJvbnNcbiAgICBjb25zdCBwcm90byA9IHRoaXMuZ2V0Q3VycmVudFByb3RvY29sKCk7XG4gICAgaWYgKHByb3RvLmlkID09PSAncmV0aW5hJyAmJiB0aGlzLnN0YWdlSW5kZXggPj0gMiAmJiB0aGlzLmNlbGxzLmxlbmd0aCA+PSAyKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuMzUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA4KSAqIDAuMjU7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweDM4ZThmZiwgcHVsc2UpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmNlbGxzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gdGhpcy5jZWxsc1tpXS5zcHJpdGU7XG4gICAgICAgIGNvbnN0IGIgPSB0aGlzLmNlbGxzW2kgKyAxXS5zcHJpdGU7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKGEueCwgYS55KTtcbiAgICAgICAgZy5saW5lVG8oKGEueCArIGIueCkgKiAwLjUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxMiArIGkpICogNiwgKGEueSArIGIueSkgKiAwLjUpO1xuICAgICAgICBnLmxpbmVUbyhiLngsIGIueSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFBvd2VyIHN1cmdlIGFtYmVyIHZvbHRhZ2UgYXJjcyBhcm91bmQgZGlzaFxuICAgIGlmICh0aGlzLnBvd2VyU3VyZ2VBY3RpdmUpIHtcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4ZmZiZTNiLCAwLjU1ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMjQpICogMC4zNSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShcbiAgICAgICAgdGhpcy5jZW50ZXJYLFxuICAgICAgICB0aGlzLmNlbnRlclksXG4gICAgICAgIHRoaXMuZGlzaFJhZGl1cyAqICgxLjAzICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMTgpICogMC4wMylcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IE1hdGguY2VpbCh0aGlzLnN0YWJpbGl0eSAvIDI1KSxcbiAgICAgIHN0YWJpbGl0eTogTWF0aC5yb3VuZCh0aGlzLnN0YWJpbGl0eSksXG4gICAgICBjYXNlSW5kZXg6IHRoaXMuY2FzZUluZGV4LFxuICAgICAgdG90YWxDYXNlczogT1JHQU5fUFJPVE9DT0xTLmxlbmd0aCxcbiAgICAgIG9yZ2Fuc0hlYWxlZDogdGhpcy5vcmdhbnNIZWFsZWQsXG4gICAgICBvcmdhbklkOiB0aGlzLmdldEN1cnJlbnRQcm90b2NvbCgpLmlkLFxuICAgICAgc3RhZ2VJbmRleDogdGhpcy5zdGFnZUluZGV4LFxuICAgICAgZ2VuZXM6IHsgLi4udGhpcy5nZW5lcyB9LFxuICAgICAgc2VsZWN0ZWRSZWFnZW50OiB0aGlzLnNlbGVjdGVkUmVhZ2VudCxcbiAgICAgIGFjdGl2ZVNwb3JlczogdGhpcy5zcG9yZXMubGVuZ3RoLFxuICAgICAgcG93ZXJTdXJnZUFjdGl2ZTogdGhpcy5wb3dlclN1cmdlQWN0aXZlLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5wb2ludGVyWCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5wb2ludGVyWSksXG4gICAgICAgIGxvYWRlZFJlYWdlbnQ6IHRoaXMuc2VsZWN0ZWRSZWFnZW50LFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0SHVkU3luYygpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5nZXRTbmFwc2hvdCgpO1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSBzbmFwO1xuICAgIH1cbiAgICB0aGlzLmJ1cy5lbWl0KCdodWQ6c3luYycsIHtcbiAgICAgIHNuYXBzaG90OiBzbmFwLFxuICAgICAgcHJvdG9jb2w6IHRoaXMuZ2V0Q3VycmVudFByb3RvY29sKCksXG4gICAgICByZWFnZW50czogdGhpcy5yZWFnZW50cyxcbiAgICAgIHRlbGVtZXRyeTogdGhpcy50ZWxlbWV0cnlFbnRyaWVzLFxuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgR2VuZURlZmluaXRpb24sIE9yZ2FuUHJvdG9jb2wgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBVTklWRVJTQUxfR0VORVM6IEdlbmVEZWZpbml0aW9uW10gPSBbXG4gIHtcbiAgICBpZDogJ09DVDQnLFxuICAgIG5hbWU6ICdPQ1Q0JyxcbiAgICByb2xlOiAnUGx1cmlwb3RlbmN5IExvY2snLFxuICAgIGNvbG9yOiAnIzM4ZThmZicsXG4gICAgY29sb3JIZXg6IDB4MzhlOGZmLFxuICB9LFxuICB7XG4gICAgaWQ6ICdOS1gyLTUnLFxuICAgIG5hbWU6ICdOS1gyLTUnLFxuICAgIHJvbGU6ICdDYXJkaWFjIE1hc3RlciBHZW5lJyxcbiAgICBjb2xvcjogJyNmZjViNzcnLFxuICAgIGNvbG9ySGV4OiAweGZmNWI3NyxcbiAgfSxcbiAge1xuICAgIGlkOiAnUERYMScsXG4gICAgbmFtZTogJ1BEWDEnLFxuICAgIHJvbGU6ICdQYW5jcmVhdGljIE1hc3RlciBHZW5lJyxcbiAgICBjb2xvcjogJyNmZmJlM2InLFxuICAgIGNvbG9ySGV4OiAweGZmYmUzYixcbiAgfSxcbiAge1xuICAgIGlkOiAnUEFYNicsXG4gICAgbmFtZTogJ1BBWDYnLFxuICAgIHJvbGU6ICdSZXRpbmFsIE5ldXJhbCBHZW5lJyxcbiAgICBjb2xvcjogJyNhOTcwZmYnLFxuICAgIGNvbG9ySGV4OiAweGE5NzBmZixcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBPUkdBTl9QUk9UT0NPTFM6IE9yZ2FuUHJvdG9jb2xbXSA9IFtcbiAge1xuICAgIGlkOiAnaGVhcnQnLFxuICAgIG9yZ2FuTmFtZTogJ0RBTUFHRUQgSEVBUlQnLFxuICAgIHRpc3N1ZU5hbWU6ICdDQVJESUFDIE1VU0NMRScsXG4gICAgYWNjZW50Q29sb3I6ICcjZmY1Yjc3JyxcbiAgICBhY2NlbnRIZXg6IDB4ZmY1Yjc3LFxuICAgIG1hdHVyZVRleHR1cmU6ICdjZWxsX2NhcmRpYWMnLFxuICAgIGhlYWxlZFN1bW1hcnk6XG4gICAgICAnU3luY2hyb25pemVkIGNhcmRpb215b2N5dGVzIGFyZSBub3cgYmVhdGluZyByaHl0aG1pY2FsbHkhIFR1cm5pbmcgT0NUNCBPRkYgYW5kIGFjdGl2YXRpbmcgTktYMi01IGRpcmVjdGVkIGlkZW50aWNhbCBzdGVtIGNlbGxzIGludG8gZnVuY3Rpb25hbCBoZWFydCBtdXNjbGUuJyxcbiAgICBzdGVwczogW1xuICAgICAge1xuICAgICAgICBzdGFnZU5hbWU6ICdNZXNvZGVybScsXG4gICAgICAgIHNob3J0TmFtZTogJzEuIE1FU09ERVJNJyxcbiAgICAgICAgcmVxdWlyZWRHZW5lczogeyBPQ1Q0OiBmYWxzZSwgJ05LWDItNSc6IGZhbHNlLCBQRFgxOiBmYWxzZSwgUEFYNjogZmFsc2UgfSxcbiAgICAgICAgcmVxdWlyZWRSZWFnZW50OiAnQk1QNCcsXG4gICAgICAgIGN1ZVRleHQ6ICdUdXJuIDxzdHJvbmc+T0NUNCBPRkY8L3N0cm9uZz4sIHRoZW4gcGlwZXR0ZSA8c3Ryb25nPkJNUDQ8L3N0cm9uZz4gb250byB0aGUgZGlzaCcsXG4gICAgICAgIGJpb2xvZ3lOb3RlOiAnU2lsZW5jaW5nIE9DVDQgZXhpdHMgcGx1cmlwb3RlbmN5OyBCTVA0IGluZHVjZXMgbWVzb2Rlcm0uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHN0YWdlTmFtZTogJ0NhcmRpYWMgUHJvZ2VuaXRvcicsXG4gICAgICAgIHNob3J0TmFtZTogJzIuIFBST0dFTklUT1InLFxuICAgICAgICByZXF1aXJlZEdlbmVzOiB7IE9DVDQ6IGZhbHNlLCAnTktYMi01JzogdHJ1ZSwgUERYMTogZmFsc2UsIFBBWDY6IGZhbHNlIH0sXG4gICAgICAgIHJlcXVpcmVkUmVhZ2VudDogJ1dOVC1pJyxcbiAgICAgICAgY3VlVGV4dDogJ1R1cm4gPHN0cm9uZz5OS1gyLTUgT048L3N0cm9uZz4sIHRoZW4gcGlwZXR0ZSA8c3Ryb25nPldOVC1pPC9zdHJvbmc+IG9udG8gdGhlIGRpc2gnLFxuICAgICAgICBiaW9sb2d5Tm90ZTogJ05LWDItNSArIFdudCBpbmhpYml0aW9uIGNvbW1pdHMgY2VsbHMgdG8gdGhlIGNhcmRpYWMgbGluZWFnZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgc3RhZ2VOYW1lOiAnQ2FyZGlvbXlvY3l0ZXMnLFxuICAgICAgICBzaG9ydE5hbWU6ICczLiBDQVJESU9NWU9DWVRFJyxcbiAgICAgICAgcmVxdWlyZWRHZW5lczogeyBPQ1Q0OiBmYWxzZSwgJ05LWDItNSc6IHRydWUsIFBEWDE6IGZhbHNlLCBQQVg2OiBmYWxzZSB9LFxuICAgICAgICByZXF1aXJlZFJlYWdlbnQ6ICdGR0YyJyxcbiAgICAgICAgY3VlVGV4dDogJ0tlZXAgPHN0cm9uZz5OS1gyLTUgT048L3N0cm9uZz4gYW5kIHBpcGV0dGUgPHN0cm9uZz5GR0YyPC9zdHJvbmc+IHRvIG1hdHVyZSBtdXNjbGUnLFxuICAgICAgICBiaW9sb2d5Tm90ZTogJ0ZHRjIgbWF0dXJlcyBzdHJpYXRlZCBteW9maWJyaWxzIGZvciByaHl0aG1pYyBjb250cmFjdGlvbi4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHJlYWdlbnRzOiBbXG4gICAgICB7IGlkOiAnQk1QNCcsIGxhYmVsOiAnQk1QNCcsIHN1YjogJ01lc29kZXJtIEN1ZScsIGNvbG9yOiAnI2ZmNmI4MScsIGNvbG9ySGV4OiAweGZmNmI4MSwgZGVjYXlSYXRlOiAwLjAzNiB9LFxuICAgICAgeyBpZDogJ1dOVC1pJywgbGFiZWw6ICdXTlQtaScsIHN1YjogJ1dudCBJbmhpYml0b3InLCBjb2xvcjogJyNmZjlmNDMnLCBjb2xvckhleDogMHhmZjlmNDMsIGRlY2F5UmF0ZTogMC4wNDIgfSxcbiAgICAgIHsgaWQ6ICdGR0YyJywgbGFiZWw6ICdGR0YyJywgc3ViOiAnQ2FyZGlhYyBHcm93dGgnLCBjb2xvcjogJyMzNGY1YTgnLCBjb2xvckhleDogMHgzNGY1YTgsIGRlY2F5UmF0ZTogMC4wNDUgfSxcbiAgICAgIHsgaWQ6ICdOT0dHSU4nLCBsYWJlbDogJ05PR0dJTicsIHN1YjogJ05ldXJhbCBDdWUnLCBjb2xvcjogJyNhOTcwZmYnLCBjb2xvckhleDogMHhhOTcwZmYsIGRlY2F5UmF0ZTogMC4wMzggfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwYW5jcmVhcycsXG4gICAgb3JnYW5OYW1lOiAnREFNQUdFRCBQQU5DUkVBUycsXG4gICAgdGlzc3VlTmFtZTogJ0lOU1VMSU4gQkVUQSBDRUxMUycsXG4gICAgYWNjZW50Q29sb3I6ICcjZmZiZTNiJyxcbiAgICBhY2NlbnRIZXg6IDB4ZmZiZTNiLFxuICAgIG1hdHVyZVRleHR1cmU6ICdjZWxsX2JldGEnLFxuICAgIGhlYWxlZFN1bW1hcnk6XG4gICAgICAnR29sZGVuIGJldGEgY2VsbHMgYXJlIHNlY3JldGluZyBpbnN1bGluIGdyYW51bGVzISBVc2luZyB0aGUgZXhhY3Qgc2FtZSBETkEgZ2Vub21lLCBzd2l0Y2hpbmcgb24gUERYMSB3aXRoIGVuZG9kZXJtYWwgY3VlcyBlbmdpbmVlcmVkIHBhbmNyZWF0aWMgaXNsZXQgdGlzc3VlLicsXG4gICAgc3RlcHM6IFtcbiAgICAgIHtcbiAgICAgICAgc3RhZ2VOYW1lOiAnRW5kb2Rlcm0nLFxuICAgICAgICBzaG9ydE5hbWU6ICcxLiBFTkRPREVSTScsXG4gICAgICAgIHJlcXVpcmVkR2VuZXM6IHsgT0NUNDogZmFsc2UsICdOS1gyLTUnOiBmYWxzZSwgUERYMTogZmFsc2UsIFBBWDY6IGZhbHNlIH0sXG4gICAgICAgIHJlcXVpcmVkUmVhZ2VudDogJ0FDVElWSU4nLFxuICAgICAgICBjdWVUZXh0OiAnVHVybiA8c3Ryb25nPk9DVDQgT0ZGPC9zdHJvbmc+LCB0aGVuIHBpcGV0dGUgPHN0cm9uZz5BQ1RJVklOIEE8L3N0cm9uZz4gb250byB0aGUgZGlzaCcsXG4gICAgICAgIGJpb2xvZ3lOb3RlOiAnSGlnaCBBY3RpdmluIEEgZHJpdmVzIGRlZmluaXRpdmUgZW5kb2Rlcm0gc3BlY2lmaWNhdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgc3RhZ2VOYW1lOiAnUGFuY3JlYXRpYyBQcm9nZW5pdG9yJyxcbiAgICAgICAgc2hvcnROYW1lOiAnMi4gUFJPR0VOSVRPUicsXG4gICAgICAgIHJlcXVpcmVkR2VuZXM6IHsgT0NUNDogZmFsc2UsICdOS1gyLTUnOiBmYWxzZSwgUERYMTogdHJ1ZSwgUEFYNjogZmFsc2UgfSxcbiAgICAgICAgcmVxdWlyZWRSZWFnZW50OiAnUkEnLFxuICAgICAgICBjdWVUZXh0OiAnVHVybiA8c3Ryb25nPlBEWDEgT048L3N0cm9uZz4sIHRoZW4gcGlwZXR0ZSA8c3Ryb25nPlJFVElOT0lDIEFDSUQ8L3N0cm9uZz4gb250byB0aGUgZGlzaCcsXG4gICAgICAgIGJpb2xvZ3lOb3RlOiAnUERYMSArIFJldGlub2ljIEFjaWQgYWN0aXZhdGVzIHBhbmNyZWF0aWMgYnVkIGRldmVsb3BtZW50LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBzdGFnZU5hbWU6ICdCZXRhIENlbGxzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnMy4gQkVUQSBDRUxMUycsXG4gICAgICAgIHJlcXVpcmVkR2VuZXM6IHsgT0NUNDogZmFsc2UsICdOS1gyLTUnOiBmYWxzZSwgUERYMTogdHJ1ZSwgUEFYNjogZmFsc2UgfSxcbiAgICAgICAgcmVxdWlyZWRSZWFnZW50OiAnR0xQLTEnLFxuICAgICAgICBjdWVUZXh0OiAnS2VlcCA8c3Ryb25nPlBEWDEgT048L3N0cm9uZz4gYW5kIHBpcGV0dGUgPHN0cm9uZz5HTFAtMTwvc3Ryb25nPiBmb3IgaW5zdWxpbiBzZWNyZXRpb24nLFxuICAgICAgICBiaW9sb2d5Tm90ZTogJ0dMUC0xIG1hdHVyZXMgZ2x1Y29zZS1yZXNwb25zaXZlIGluc3VsaW4tbWFraW5nIGJldGEgY2VsbHMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICByZWFnZW50czogW1xuICAgICAgeyBpZDogJ0FDVElWSU4nLCBsYWJlbDogJ0FDVElWSU4gQScsIHN1YjogJ0VuZG9kZXJtIEN1ZScsIGNvbG9yOiAnI2ZmZDE2NicsIGNvbG9ySGV4OiAweGZmZDE2NiwgZGVjYXlSYXRlOiAwLjA0NSB9LFxuICAgICAgeyBpZDogJ1JBJywgbGFiZWw6ICdSRVRJTk9JQycsIHN1YjogJ1BhbmNyZWFzIFNpZ25hbCcsIGNvbG9yOiAnI2ZmOWY0MycsIGNvbG9ySGV4OiAweGZmOWY0MywgZGVjYXlSYXRlOiAwLjA1IH0sXG4gICAgICB7IGlkOiAnR0xQLTEnLCBsYWJlbDogJ0dMUC0xJywgc3ViOiAnSW5zdWxpbiBNYXR1cmVyJywgY29sb3I6ICcjMzRmNWE4JywgY29sb3JIZXg6IDB4MzRmNWE4LCBkZWNheVJhdGU6IDAuMDUyIH0sXG4gICAgICB7IGlkOiAnQk1QNCcsIGxhYmVsOiAnQk1QNCcsIHN1YjogJ01lc29kZXJtIEN1ZScsIGNvbG9yOiAnI2ZmNWI3NycsIGNvbG9ySGV4OiAweGZmNWI3NywgZGVjYXlSYXRlOiAwLjA0NCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JldGluYScsXG4gICAgb3JnYW5OYW1lOiAnREFNQUdFRCBSRVRJTkEnLFxuICAgIHRpc3N1ZU5hbWU6ICdSRVRJTkFMIE5FVVJPTlMnLFxuICAgIGFjY2VudENvbG9yOiAnIzM4ZThmZicsXG4gICAgYWNjZW50SGV4OiAweDM4ZThmZixcbiAgICBtYXR1cmVUZXh0dXJlOiAnY2VsbF9uZXVyb24nLFxuICAgIGhlYWxlZFN1bW1hcnk6XG4gICAgICAnTHVtaW5vdXMgcmV0aW5hbCBuZXVyb25zIGFyZSBmaXJpbmcgZGVuZHJpdGljIHNpZ25hbHMhIFR1cm5pbmcgUEFYNiBPTiB3aXRoIG5ldXJhbCBpbmR1Y3Rpb24gY3VlcyB0cmFuc2Zvcm1lZCB0aGUgZXhhY3Qgc2FtZSBzdGVtIGNlbGwgRE5BIGludG8gb3B0aWNhbCBuZXJ2ZSB0aXNzdWUuJyxcbiAgICBzdGVwczogW1xuICAgICAge1xuICAgICAgICBzdGFnZU5hbWU6ICdFY3RvZGVybScsXG4gICAgICAgIHNob3J0TmFtZTogJzEuIEVDVE9ERVJNJyxcbiAgICAgICAgcmVxdWlyZWRHZW5lczogeyBPQ1Q0OiBmYWxzZSwgJ05LWDItNSc6IGZhbHNlLCBQRFgxOiBmYWxzZSwgUEFYNjogZmFsc2UgfSxcbiAgICAgICAgcmVxdWlyZWRSZWFnZW50OiAnTk9HR0lOJyxcbiAgICAgICAgY3VlVGV4dDogJ1R1cm4gPHN0cm9uZz5PQ1Q0IE9GRjwvc3Ryb25nPiwgdGhlbiBwaXBldHRlIDxzdHJvbmc+Tk9HR0lOPC9zdHJvbmc+IG9udG8gdGhlIGRpc2gnLFxuICAgICAgICBiaW9sb2d5Tm90ZTogJ05vZ2dpbiBibG9ja3MgQk1QIHNpZ25hbGluZyB0byBpbmR1Y2UgbmV1cm9lY3RvZGVybS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgc3RhZ2VOYW1lOiAnTmV1cmFsIFByb2dlbml0b3InLFxuICAgICAgICBzaG9ydE5hbWU6ICcyLiBQUk9HRU5JVE9SJyxcbiAgICAgICAgcmVxdWlyZWRHZW5lczogeyBPQ1Q0OiBmYWxzZSwgJ05LWDItNSc6IGZhbHNlLCBQRFgxOiBmYWxzZSwgUEFYNjogdHJ1ZSB9LFxuICAgICAgICByZXF1aXJlZFJlYWdlbnQ6ICdGR0Y4JyxcbiAgICAgICAgY3VlVGV4dDogJ1R1cm4gPHN0cm9uZz5QQVg2IE9OPC9zdHJvbmc+LCB0aGVuIHBpcGV0dGUgPHN0cm9uZz5GR0Y4PC9zdHJvbmc+IG9udG8gdGhlIGRpc2gnLFxuICAgICAgICBiaW9sb2d5Tm90ZTogJ1BBWDYgKyBGR0Y4IHNwZWNpZmllcyBvcHRpYy1jdXAgcmV0aW5hbCBwcm9nZW5pdG9ycy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgc3RhZ2VOYW1lOiAnUmV0aW5hbCBOZXVyb25zJyxcbiAgICAgICAgc2hvcnROYW1lOiAnMy4gTkVVUk9OUycsXG4gICAgICAgIHJlcXVpcmVkR2VuZXM6IHsgT0NUNDogZmFsc2UsICdOS1gyLTUnOiBmYWxzZSwgUERYMTogZmFsc2UsIFBBWDY6IHRydWUgfSxcbiAgICAgICAgcmVxdWlyZWRSZWFnZW50OiAnREFQVCcsXG4gICAgICAgIGN1ZVRleHQ6ICdLZWVwIDxzdHJvbmc+UEFYNiBPTjwvc3Ryb25nPiBhbmQgcGlwZXR0ZSA8c3Ryb25nPkRBUFQ8L3N0cm9uZz4gdG8gZ3JvdyBkZW5kcml0ZXMnLFxuICAgICAgICBiaW9sb2d5Tm90ZTogJ0RBUFQgaW5oaWJpdHMgTm90Y2gsIHRyaWdnZXJpbmcgbWF0dXJlIHJldGluYWwgbmV1cm9nZW5lc2lzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcmVhZ2VudHM6IFtcbiAgICAgIHsgaWQ6ICdOT0dHSU4nLCBsYWJlbDogJ05PR0dJTicsIHN1YjogJ0VjdG9kZXJtIEN1ZScsIGNvbG9yOiAnIzM4ZThmZicsIGNvbG9ySGV4OiAweDM4ZThmZiwgZGVjYXlSYXRlOiAwLjA1MiB9LFxuICAgICAgeyBpZDogJ0ZHRjgnLCBsYWJlbDogJ0ZHRjgnLCBzdWI6ICdPcHRpYyBTaWduYWwnLCBjb2xvcjogJyNhOTcwZmYnLCBjb2xvckhleDogMHhhOTcwZmYsIGRlY2F5UmF0ZTogMC4wNTYgfSxcbiAgICAgIHsgaWQ6ICdEQVBUJywgbGFiZWw6ICdEQVBUJywgc3ViOiAnTm90Y2ggSW5oaWJpdG9yJywgY29sb3I6ICcjMzRmNWE4JywgY29sb3JIZXg6IDB4MzRmNWE4LCBkZWNheVJhdGU6IDAuMDU4IH0sXG4gICAgICB7IGlkOiAnQUNUSVZJTicsIGxhYmVsOiAnQUNUSVZJTiBBJywgc3ViOiAnRW5kb2Rlcm0gQ3VlJywgY29sb3I6ICcjZmZiZTNiJywgY29sb3JIZXg6IDB4ZmZiZTNiLCBkZWNheVJhdGU6IDAuMDQ4IH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBHZW5lSWQsXG4gIE9yZ2FuUHJvdG9jb2wsXG4gIFJlYWdlbnRTdGF0ZSxcbiAgVGVsZW1ldHJ5RW50cnksXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFVOSVZFUlNBTF9HRU5FUyB9IGZyb20gJy4uL2RhdGEvcHJvdG9jb2xzJztcbmltcG9ydCB7IEJpb3RlY2hBdWRpbyB9IGZyb20gJy4uL2F1ZGlvL0Jpb3RlY2hBdWRpbyc7XG5cbmludGVyZmFjZSBIdWRTeW5jUGF5bG9hZCB7XG4gIHNuYXBzaG90OiBHYW1lU3RhdGVTbmFwc2hvdDtcbiAgcHJvdG9jb2w6IE9yZ2FuUHJvdG9jb2w7XG4gIHJlYWdlbnRzOiBSZWFnZW50U3RhdGVbXTtcbiAgdGVsZW1ldHJ5OiBUZWxlbWV0cnlFbnRyeVtdO1xufVxuXG5pbnRlcmZhY2UgSHVkVGlja1BheWxvYWQge1xuICByZWFnZW50czogUmVhZ2VudFN0YXRlW107XG4gIHBvd2VyU3VyZ2VBY3RpdmU6IGJvb2xlYW47XG4gIHBvd2VyU3VyZ2VGcmFjdGlvbjogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgU3R1ZGlvSFVEIHtcbiAgcHJpdmF0ZSBidXM6IEV2ZW50RW1pdHRlcjtcbiAgcHJpdmF0ZSBhdWRpbzogQmlvdGVjaEF1ZGlvO1xuICBwcml2YXRlIGN1cnJlbnRSZWFnZW50SWRzOiBzdHJpbmdbXSA9IFtdO1xuXG4gIC8vIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdG9wQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1iYXInKSE7XG4gIHByaXZhdGUgbWlkZGxlUm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pZGRsZS1yb3cnKSE7XG4gIHByaXZhdGUgYm90dG9tQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JvdHRvbS1iYXInKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgcmVzdWx0T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBzdXJnZUJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdXJnZS1iYW5uZXInKSE7XG4gIHByaXZhdGUgc3VyZ2VGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1cmdlLWZpbGwnKSE7XG5cbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzeW50aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzeW50aCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNhbGlicmF0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2FsaWJyYXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzdWx0UHJpbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdWx0LXByaW1hcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXN1bHRTZWNvbmRhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3VsdC1zZWNvbmRhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG9yZ2FuRG90ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29yZ2FuLWRvdCcpITtcbiAgcHJpdmF0ZSBjYXNlQ291bnRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXNlLWNvdW50ZXInKSE7XG4gIHByaXZhdGUgb3JnYW5UaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmdhbi10aXRsZScpITtcbiAgcHJpdmF0ZSBwcm90b2NvbFN0ZXBzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb3RvY29sLXN0ZXBzJykhO1xuICBwcml2YXRlIGN1ZUluc3RydWN0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2N1ZS1pbnN0cnVjdGlvbicpITtcbiAgcHJpdmF0ZSBzdGFiaWxpdHlWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhYmlsaXR5LXZhbCcpITtcbiAgcHJpdmF0ZSBzdGFiaWxpdHlGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWJpbGl0eS1maWxsJykhO1xuICBwcml2YXRlIHNjb3JlVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Njb3JlLXZhbCcpITtcblxuICBwcml2YXRlIGdlbmVMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dlbmUtbGlzdCcpITtcbiAgcHJpdmF0ZSByZWFnZW50TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWFnZW50LWxpc3QnKSE7XG4gIHByaXZhdGUgdGVsZW1ldHJ5TG9nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGVtZXRyeS1sb2cnKSE7XG5cbiAgcHJpdmF0ZSByZXN1bHRLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LWtpY2tlcicpITtcbiAgcHJpdmF0ZSByZXN1bHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtdGl0bGUnKSE7XG4gIHByaXZhdGUgcmVzdWx0RGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtZGVzYycpITtcbiAgcHJpdmF0ZSByZXNTdGFiaWxpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXN0YWJpbGl0eScpITtcbiAgcHJpdmF0ZSByZXNTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtc2NvcmUnKSE7XG4gIHByaXZhdGUgcmVzT3JnYW5zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy1vcmdhbnMnKSE7XG5cbiAgcHJpdmF0ZSBsYXN0U2NyZWVuOiBzdHJpbmcgPSAndGl0bGUnO1xuXG4gIGNvbnN0cnVjdG9yKGJ1czogRXZlbnRFbWl0dGVyLCBhdWRpbzogQmlvdGVjaEF1ZGlvKSB7XG4gICAgdGhpcy5idXMgPSBidXM7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuXG4gICAgdGhpcy5idWlsZEdlbmVCdXR0b25zKCk7XG4gICAgdGhpcy5iaW5kQ29udHJvbHMoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnN5bmNNdXRlSWNvbigpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEdlbmVCdXR0b25zKCk6IHZvaWQge1xuICAgIHRoaXMuZ2VuZUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBnIG9mIFVOSVZFUlNBTF9HRU5FUykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2dlbmUtYnRuJztcbiAgICAgIGJ0bi5kYXRhc2V0LmdlbmUgPSBnLmlkO1xuICAgICAgYnRuLnN0eWxlLnNldFByb3BlcnR5KCctLWdlbmUtY29sb3InLCBnLmNvbG9yKTtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJnZW5lLWluZm9cIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImdlbmUtY29kZVwiPiR7Zy5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImdlbmUtcm9sZVwiPiR7Zy5yb2xlfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiZ2VuZS1waWxsXCI+T0ZGPC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5idXMuZW1pdCgndWk6dG9nZ2xlR2VuZScsIGcuaWQgYXMgR2VuZUlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5nZW5lTGlzdC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZENvbnRyb2xzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5idG5TdGFydC5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5idXMuZW1pdCgndWk6c3RhcnQnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jTXV0ZUljb24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzeW50aC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpOnJlc3ludGgnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2FsaWJyYXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5idXMuZW1pdCgndWk6Y2FsaWJyYXRlJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3VsdFByaW1hcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5sYXN0U2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpOnN0YXJ0Jyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmJ1cy5lbWl0KCd1aTpuZXh0T3JnYW4nKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzdWx0U2Vjb25kYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5idXMuZW1pdCgndWk6c3RhcnQnKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyAoMS00IHJlYWdlbnRzLCBSIHJlc3ludGgsIFNwYWNlIGNhbGlicmF0ZSwgTSBtdXRlKVxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGU6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmIChlLnJlcGVhdCkgcmV0dXJuO1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpOmNhbGlicmF0ZScpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlSJykge1xuICAgICAgICB0aGlzLmJ1cy5lbWl0KCd1aTpyZXN5bnRoJyk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleU0nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnN5bmNNdXRlSWNvbigpO1xuICAgICAgfSBlbHNlIGlmIChbJ0RpZ2l0MScsICdEaWdpdDInLCAnRGlnaXQzJywgJ0RpZ2l0NCddLmluY2x1ZGVzKGUuY29kZSkpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGUuY29kZS5yZXBsYWNlKCdEaWdpdCcsICcnKSkgLSAxO1xuICAgICAgICBjb25zdCBySWQgPSB0aGlzLmN1cnJlbnRSZWFnZW50SWRzW2lkeF07XG4gICAgICAgIGlmIChySWQpIHRoaXMuYnVzLmVtaXQoJ3VpOnNlbGVjdFJlYWdlbnQnLCBySWQpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnVzLm9uKCdzY2VuZTpyZWFkeScsICgpID0+IHtcbiAgICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnRU5URVIgU1RVRElPJztcbiAgICB9KTtcblxuICAgIHRoaXMuYnVzLm9uKCdodWQ6c3luYycsIChwYXlsb2FkOiBIdWRTeW5jUGF5bG9hZCkgPT4ge1xuICAgICAgdGhpcy5yZW5kZXJTeW5jKHBheWxvYWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ2h1ZDp0aWNrJywgKHBheWxvYWQ6IEh1ZFRpY2tQYXlsb2FkKSA9PiB7XG4gICAgICB0aGlzLnJlbmRlclRpY2socGF5bG9hZCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNNdXRlSWNvbigpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN5bmMoeyBzbmFwc2hvdCwgcHJvdG9jb2wsIHJlYWdlbnRzLCB0ZWxlbWV0cnkgfTogSHVkU3luY1BheWxvYWQpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RTY3JlZW4gPSBzbmFwc2hvdC5zY3JlZW47XG4gICAgY29uc3QgaXNQbGF5aW5nID0gc25hcHNob3Quc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgY29uc3QgaXNUaXRsZSA9IHNuYXBzaG90LnNjcmVlbiA9PT0gJ3RpdGxlJztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy50b3BCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaHVkLWhpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMubWlkZGxlUm93LmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCBpc1RpdGxlKTtcbiAgICB0aGlzLmJvdHRvbUJhci5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgaXNUaXRsZSk7XG5cbiAgICAvLyBPcmdhbiBiYWRnZVxuICAgIHRoaXMub3JnYW5Eb3Quc3R5bGUuYmFja2dyb3VuZCA9IHByb3RvY29sLmFjY2VudENvbG9yO1xuICAgIHRoaXMub3JnYW5Eb3Quc3R5bGUuY29sb3IgPSBwcm90b2NvbC5hY2NlbnRDb2xvcjtcbiAgICB0aGlzLmNhc2VDb3VudGVyLnRleHRDb250ZW50ID0gYENBU0UgJHtzbmFwc2hvdC5jYXNlSW5kZXggKyAxfSAvICR7c25hcHNob3QudG90YWxDYXNlc31gO1xuICAgIHRoaXMub3JnYW5UaXRsZS50ZXh0Q29udGVudCA9IHByb3RvY29sLnRpc3N1ZU5hbWU7XG5cbiAgICAvLyBQcm90b2NvbCBzdGVwcyBzdHJpcFxuICAgIHRoaXMucHJvdG9jb2xTdGVwcy5pbm5lckhUTUwgPSBwcm90b2NvbC5zdGVwc1xuICAgICAgLm1hcCgocywgaSkgPT4ge1xuICAgICAgICBjb25zdCBjbHMgPVxuICAgICAgICAgIGkgPCBzbmFwc2hvdC5zdGFnZUluZGV4XG4gICAgICAgICAgICA/ICdwLXN0ZXAgZG9uZSdcbiAgICAgICAgICAgIDogaSA9PT0gc25hcHNob3Quc3RhZ2VJbmRleFxuICAgICAgICAgICAgPyAncC1zdGVwIGFjdGl2ZSdcbiAgICAgICAgICAgIDogJ3Atc3RlcCc7XG4gICAgICAgIGNvbnN0IGFycm93ID0gaSA8IHByb3RvY29sLnN0ZXBzLmxlbmd0aCAtIDEgPyAnPHNwYW4gY2xhc3M9XCJwLWFycm93XCI+XHUyMTkyPC9zcGFuPicgOiAnJztcbiAgICAgICAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cIiR7Y2xzfVwiPiR7cy5zaG9ydE5hbWV9PC9zcGFuPiR7YXJyb3d9YDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBjdXJyZW50U3RlcCA9IHByb3RvY29sLnN0ZXBzW3NuYXBzaG90LnN0YWdlSW5kZXhdO1xuICAgIGlmIChjdXJyZW50U3RlcCkge1xuICAgICAgdGhpcy5jdWVJbnN0cnVjdGlvbi5pbm5lckhUTUwgPSBjdXJyZW50U3RlcC5jdWVUZXh0O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmN1ZUluc3RydWN0aW9uLmlubmVySFRNTCA9IGA8c3Ryb25nPk1BVFVSRSBUSVNTVUUgUkVBRFk8L3N0cm9uZz4gXHUyMDE0IE9yZ2FuIGRpZmZlcmVudGlhdGlvbiBjb21wbGV0ZSFgO1xuICAgIH1cblxuICAgIC8vIFN0YWJpbGl0eSAmIHNjb3JlXG4gICAgdGhpcy5zdGFiaWxpdHlWYWwudGV4dENvbnRlbnQgPSBgJHtzbmFwc2hvdC5zdGFiaWxpdHl9JWA7XG4gICAgdGhpcy5zdGFiaWxpdHlGaWxsLnN0eWxlLndpZHRoID0gYCR7c25hcHNob3Quc3RhYmlsaXR5fSVgO1xuICAgIGlmIChzbmFwc2hvdC5zdGFiaWxpdHkgPiA2MCkge1xuICAgICAgdGhpcy5zdGFiaWxpdHlWYWwuc3R5bGUuY29sb3IgPSAnIzM0ZjVhOCc7XG4gICAgICB0aGlzLnN0YWJpbGl0eUZpbGwuc3R5bGUuYmFja2dyb3VuZCA9ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICMxOWM5ZmYsICMzNGY1YTgpJztcbiAgICB9IGVsc2UgaWYgKHNuYXBzaG90LnN0YWJpbGl0eSA+IDMwKSB7XG4gICAgICB0aGlzLnN0YWJpbGl0eVZhbC5zdHlsZS5jb2xvciA9ICcjZmZiZTNiJztcbiAgICAgIHRoaXMuc3RhYmlsaXR5RmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2ZmOWY0MywgI2ZmYmUzYiknO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YWJpbGl0eVZhbC5zdHlsZS5jb2xvciA9ICcjZmYzYjVjJztcbiAgICAgIHRoaXMuc3RhYmlsaXR5RmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2ZmMmU1NSwgI2ZmNmI2YiknO1xuICAgIH1cbiAgICB0aGlzLnNjb3JlVmFsLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXBzaG90LnNjb3JlKTtcblxuICAgIC8vIEdlbmUgc3dpdGNoZXMgKyBzdWJ0bGUgZ3VpZGVkIHR1dG9yaWFsIHB1bHNlIG9uIENhc2UgMVxuICAgIGNvbnN0IHNob3dHdWlkZSA9IGlzUGxheWluZyAmJiBzbmFwc2hvdC5jYXNlSW5kZXggPT09IDAgJiYgc25hcHNob3Qub3JnYW5zSGVhbGVkID09PSAwO1xuICAgIGxldCBmaXJzdE5lZWRlZEdlbmU6IEdlbmVJZCB8IG51bGwgPSBudWxsO1xuICAgIGlmIChzaG93R3VpZGUgJiYgY3VycmVudFN0ZXApIHtcbiAgICAgIGZvciAoY29uc3QgZyBvZiBVTklWRVJTQUxfR0VORVMpIHtcbiAgICAgICAgaWYgKHNuYXBzaG90LmdlbmVzW2cuaWRdICE9PSBjdXJyZW50U3RlcC5yZXF1aXJlZEdlbmVzW2cuaWRdKSB7XG4gICAgICAgICAgZmlyc3ROZWVkZWRHZW5lID0gZy5pZDtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGdlbmVCdG5zID0gdGhpcy5nZW5lTGlzdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmdlbmUtYnRuJyk7XG4gICAgZ2VuZUJ0bnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCBpZCA9IGJ0bi5kYXRhc2V0LmdlbmUgYXMgR2VuZUlkO1xuICAgICAgY29uc3QgaXNPbiA9IHNuYXBzaG90LmdlbmVzW2lkXTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdpcy1vbicsIGlzT24pO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2hpbnQtcHVsc2UnLCBmaXJzdE5lZWRlZEdlbmUgPT09IGlkKTtcbiAgICAgIGNvbnN0IHBpbGwgPSBidG4ucXVlcnlTZWxlY3RvcignLmdlbmUtcGlsbCcpO1xuICAgICAgaWYgKHBpbGwpIHBpbGwudGV4dENvbnRlbnQgPSBpc09uID8gJ09OJyA6ICdPRkYnO1xuICAgIH0pO1xuXG4gICAgLy8gUmVhZ2VudHMgZG9ja1xuICAgIHRoaXMuY3VycmVudFJlYWdlbnRJZHMgPSByZWFnZW50cy5tYXAoKHIpID0+IHIuZGVmLmlkKTtcbiAgICBjb25zdCBzaG91bGRIaW50UmVhZ2VudCA9XG4gICAgICBzaG93R3VpZGUgJiYgY3VycmVudFN0ZXAgJiYgZmlyc3ROZWVkZWRHZW5lID09PSBudWxsICYmICFzbmFwc2hvdC5zZWxlY3RlZFJlYWdlbnRcbiAgICAgICAgPyBjdXJyZW50U3RlcC5yZXF1aXJlZFJlYWdlbnRcbiAgICAgICAgOiBudWxsO1xuXG4gICAgdGhpcy5yZWFnZW50TGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICByZWFnZW50cy5mb3JFYWNoKChyLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdyZWFnZW50LWJ0bic7XG4gICAgICBidG4uZGF0YXNldC5yZWFnZW50ID0gci5kZWYuaWQ7XG4gICAgICBidG4uc3R5bGUuc2V0UHJvcGVydHkoJy0tcmVhZ2VudC1jb2xvcicsIHIuZGVmLmNvbG9yKTtcbiAgICAgIGlmIChzbmFwc2hvdC5zZWxlY3RlZFJlYWdlbnQgPT09IHIuZGVmLmlkKSBidG4uY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQnKTtcbiAgICAgIGlmIChyLmV4cGlyZWQpIGJ0bi5jbGFzc0xpc3QuYWRkKCdleHBpcmVkJyk7XG4gICAgICBpZiAoc2hvdWxkSGludFJlYWdlbnQgPT09IHIuZGVmLmlkKSBidG4uY2xhc3NMaXN0LmFkZCgnaGludC1wdWxzZScpO1xuXG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVhZ2VudC10b3BcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInJlYWdlbnQtc3dhdGNoXCI+PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwicmVhZ2VudC1uYW1lXCI+JHtyLmRlZi5sYWJlbH08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJyZWFnZW50LWtleVwiPiR7aWR4ICsgMX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8c3BhbiBjbGFzcz1cInJlYWdlbnQtc3ViXCI+JHtyLmV4cGlyZWQgPyAnRVhQSVJFRCcgOiByLmRlZi5zdWJ9PC9zcGFuPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVhZ2VudC10aW1lci10cmFja1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZWFnZW50LXRpbWVyLWZpbGxcIiBzdHlsZT1cIndpZHRoOiR7TWF0aC5yb3VuZChyLmZyZXNobmVzcyAqIDEwMCl9JVwiPjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpOnNlbGVjdFJlYWdlbnQnLCByLmRlZi5pZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMucmVhZ2VudExpc3QuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcblxuICAgIC8vIFRlbGVtZXRyeSBzY3JvbGxpbmcgbG9nXG4gICAgdGhpcy50ZWxlbWV0cnlMb2cuaW5uZXJIVE1MID0gdGVsZW1ldHJ5XG4gICAgICAubWFwKChlbnRyeSkgPT4gYDxkaXYgY2xhc3M9XCJsb2ctZW50cnkgJHtlbnRyeS5raW5kfVwiPiR7ZW50cnkudGV4dH08L2Rpdj5gKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgLy8gUmVzdWx0IC8gVmljdG9yeSAvIEdhbWUgT3ZlciBNb2RhbFxuICAgIGNvbnN0IHNob3dNb2RhbCA9XG4gICAgICBzbmFwc2hvdC5zY3JlZW4gPT09ICdjYXNlX2NvbXBsZXRlJyB8fFxuICAgICAgc25hcHNob3Quc2NyZWVuID09PSAndmljdG9yeScgfHxcbiAgICAgIHNuYXBzaG90LnNjcmVlbiA9PT0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnJlc3VsdE92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaHVkLWhpZGRlbicsICFzaG93TW9kYWwpO1xuXG4gICAgaWYgKHNob3dNb2RhbCkge1xuICAgICAgdGhpcy5yZXNTdGFiaWxpdHkudGV4dENvbnRlbnQgPSBgJHtzbmFwc2hvdC5zdGFiaWxpdHl9JWA7XG4gICAgICB0aGlzLnJlc1Njb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXBzaG90LnNjb3JlKTtcbiAgICAgIHRoaXMucmVzT3JnYW5zLnRleHRDb250ZW50ID0gYCR7c25hcHNob3Qub3JnYW5zSGVhbGVkfSAvICR7c25hcHNob3QudG90YWxDYXNlc31gO1xuXG4gICAgICBpZiAoc25hcHNob3Quc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMucmVzdWx0S2lja2VyLnRleHRDb250ZW50ID0gJ0NVTFRVUkUgQ09NUFJPTUlTRUQnO1xuICAgICAgICB0aGlzLnJlc3VsdEtpY2tlci5zdHlsZS5jb2xvciA9ICcjZmYzYjVjJztcbiAgICAgICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9ICdTVEFCSUxJVFkgTE9TVCc7XG4gICAgICAgIHRoaXMucmVzdWx0RGVzYy50ZXh0Q29udGVudCA9XG4gICAgICAgICAgJ01pc21hbmFnZWQgdHJhbnNjcmlwdGlvbiBzaWduYWxzLCBjb250YW1pbmF0aW9uLCBvciBwb3dlciBzdXJnZXMgY29sbGFwc2VkIHRoZSBzdGVtIGNlbGwgY29sb255LiBSZXNldCB0aGUgc3RlcmlsZSBpbmN1YmF0b3IgYW5kIHRyeSBhZ2Fpbi4nO1xuICAgICAgICB0aGlzLmJ0blJlc3VsdFByaW1hcnkudGV4dENvbnRlbnQgPSAnUkVUUlkgU0hJRlQnO1xuICAgICAgICB0aGlzLmJ0blJlc3VsdFNlY29uZGFyeS5jbGFzc0xpc3QuYWRkKCdodWQtaGlkZGVuJyk7XG4gICAgICB9IGVsc2UgaWYgKHNuYXBzaG90LnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICAgIHRoaXMucmVzdWx0S2lja2VyLnRleHRDb250ZW50ID0gJ0FMTCAzIE9SR0FOUyBFTkdJTkVFUkVEJztcbiAgICAgICAgdGhpcy5yZXN1bHRLaWNrZXIuc3R5bGUuY29sb3IgPSAnIzM0ZjVhOCc7XG4gICAgICAgIHRoaXMucmVzdWx0VGl0bGUudGV4dENvbnRlbnQgPSAnU1RVRElPIE1BU1RFUkVEJztcbiAgICAgICAgdGhpcy5yZXN1bHREZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgICAnWW91IGRpcmVjdGVkIGlkZW50aWNhbCBwbHVyaXBvdGVudCBzdGVtIGNlbGxzIGludG8gYmVhdGluZyBjYXJkaWFjIG11c2NsZSwgaW5zdWxpbi1tYWtpbmcgYmV0YSBjZWxscywgYW5kIGx1bWlub3VzIHJldGluYWwgbmV1cm9ucyEnO1xuICAgICAgICB0aGlzLmJ0blJlc3VsdFByaW1hcnkudGV4dENvbnRlbnQgPSAnRU5ETEVTUyBCSU8tU0hJRlQnO1xuICAgICAgICB0aGlzLmJ0blJlc3VsdFNlY29uZGFyeS5jbGFzc0xpc3QucmVtb3ZlKCdodWQtaGlkZGVuJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnJlc3VsdEtpY2tlci50ZXh0Q29udGVudCA9ICdUSVNTVUUgVFJBTlNQTEFOVCBSRUFEWSc7XG4gICAgICAgIHRoaXMucmVzdWx0S2lja2VyLnN0eWxlLmNvbG9yID0gcHJvdG9jb2wuYWNjZW50Q29sb3I7XG4gICAgICAgIHRoaXMucmVzdWx0VGl0bGUudGV4dENvbnRlbnQgPSBgJHtwcm90b2NvbC5vcmdhbk5hbWUucmVwbGFjZSgnREFNQUdFRCAnLCAnJyl9IEhFQUxFRGA7XG4gICAgICAgIHRoaXMucmVzdWx0RGVzYy50ZXh0Q29udGVudCA9IHByb3RvY29sLmhlYWxlZFN1bW1hcnk7XG4gICAgICAgIHRoaXMuYnRuUmVzdWx0UHJpbWFyeS50ZXh0Q29udGVudCA9ICdORVhUIE9SR0FOJztcbiAgICAgICAgdGhpcy5idG5SZXN1bHRTZWNvbmRhcnkuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGljayh7IHJlYWdlbnRzLCBwb3dlclN1cmdlQWN0aXZlLCBwb3dlclN1cmdlRnJhY3Rpb24gfTogSHVkVGlja1BheWxvYWQpOiB2b2lkIHtcbiAgICAvLyBVcGRhdGUgcmVhZ2VudCBmcmVzaG5lc3MgYmFycyBzbW9vdGhseSB3aXRob3V0IHJlY3JlYXRpbmcgRE9NXG4gICAgY29uc3QgYnRucyA9IHRoaXMucmVhZ2VudExpc3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5yZWFnZW50LWJ0bicpO1xuICAgIGJ0bnMuZm9yRWFjaCgoYnRuLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHIgPSByZWFnZW50c1tpZHhdO1xuICAgICAgaWYgKCFyKSByZXR1cm47XG4gICAgICBjb25zdCBmaWxsID0gYnRuLnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KCcucmVhZ2VudC10aW1lci1maWxsJyk7XG4gICAgICBpZiAoZmlsbCkge1xuICAgICAgICBmaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZChyLmZyZXNobmVzcyAqIDEwMCl9JWA7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBQb3dlciBzdXJnZSBiYW5uZXJcbiAgICB0aGlzLnN1cmdlQmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCAhcG93ZXJTdXJnZUFjdGl2ZSk7XG4gICAgaWYgKHBvd2VyU3VyZ2VBY3RpdmUpIHtcbiAgICAgIHRoaXMuc3VyZ2VGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZChwb3dlclN1cmdlRnJhY3Rpb24gKiAxMDApfSVgO1xuICAgIH1cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBCaW90ZWNoQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbVJ1bm5pbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzdGVwSW5kZXggPSAwO1xuXG4gIC8vIEMgTHlkaWFuIC8gbHVzaCBmdXR1cmlzdGljIGJpb3RlY2ggYW1iaWVudCBjaG9yZCBwcm9ncmVzc2lvbiAoSHopXG4gIHByaXZhdGUgcmVhZG9ubHkgY2hvcmRzOiBudW1iZXJbXVtdID0gW1xuICAgIFsxMzAuODEsIDE5Ni4wLCAyNDYuOTQsIDI5My42Nl0sIC8vIENtYWo5XG4gICAgWzE0Ni44MywgMjIwLjAsIDI2MS42MywgMzI5LjYzXSwgLy8gRG05XG4gICAgWzExMC4wLCAxNjQuODEsIDI0Ni45NCwgMzI5LjYzXSwgLy8gQW05XG4gICAgWzE3NC42MSwgMjIwLjAsIDI2MS42MywgMzI5LjYzXSwgLy8gRm1hajdcbiAgXTtcblxuICBwcml2YXRlIHJlYWRvbmx5IGFycE5vdGVzOiBudW1iZXJbXSA9IFtcbiAgICA1MjMuMjUsIDU4Ny4zMywgNjU5LjI1LCA3MzkuOTksIDc4My45OSwgOTg3Ljc3LCA3ODMuOTksIDY1OS4yNSxcbiAgXTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjZWxsX2ZhdGVfc3R1ZGlvX211dGVkJyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21SdW5uaW5nKSB7XG4gICAgICB0aGlzLnN0YXJ0QW1iaWVudEJnbSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRBbWJpZW50QmdtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbVJ1bm5pbmcpIHJldHVybjtcbiAgICB0aGlzLmJnbVJ1bm5pbmcgPSB0cnVlO1xuICAgIHRoaXMuc2NoZWR1bGVCZ21CZWF0KCk7XG4gICAgdGhpcy5iZ21UaW1lciA9IHdpbmRvdy5zZXRJbnRlcnZhbCgoKSA9PiB0aGlzLnNjaGVkdWxlQmdtQmVhdCgpLCAxMjAwKTtcbiAgfVxuXG4gIHByaXZhdGUgc2NoZWR1bGVCZ21CZWF0KCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBiZ21HYWluID0gdGhpcy5hdWRpby5iZ21HYWluO1xuICAgIGlmICghY3R4IHx8ICFiZ21HYWluIHx8IGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBXYXJtIGZpbHRlcmVkIGJpby1wYWQgZXZlcnkgNCBiZWF0cyAoNC44cylcbiAgICBpZiAodGhpcy5zdGVwSW5kZXggJSA0ID09PSAwKSB7XG4gICAgICBjb25zdCBjaG9yZCA9IHRoaXMuY2hvcmRzWyh0aGlzLnN0ZXBJbmRleCAvIDQpICUgdGhpcy5jaG9yZHMubGVuZ3RoXTtcbiAgICAgIGNob3JkLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvc2MudHlwZSA9IGlkeCA9PT0gMCA/ICdzaW5lJyA6ICd0cmlhbmdsZSc7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93KTtcblxuICAgICAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAsIG5vdyk7XG4gICAgICAgIGZpbHRlci5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg5MjAsIG5vdyArIDIuNCk7XG4gICAgICAgIGZpbHRlci5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg0MjAsIG5vdyArIDQuNyk7XG5cbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKGlkeCA9PT0gMCA/IDAuMTIgOiAwLjA1NSwgbm93ICsgMS4xKTtcbiAgICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyA0LjgpO1xuXG4gICAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG5cbiAgICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICAgIG9zYy5zdG9wKG5vdyArIDQuOSk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBTb2Z0IGNyeXN0YWxsaW5lIGJpby1wdWxzZSBhcnBlZ2dpb1xuICAgIGNvbnN0IG5vdGUgPSB0aGlzLmFycE5vdGVzW3RoaXMuc3RlcEluZGV4ICUgdGhpcy5hcnBOb3Rlcy5sZW5ndGhdO1xuICAgIGNvbnN0IGFycE9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgYXJwR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgYXJwT3NjLnR5cGUgPSAnc2luZSc7XG4gICAgYXJwT3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShub3RlLCBub3cgKyAwLjA1KTtcbiAgICBhcnBHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyAwLjA1KTtcbiAgICBhcnBHYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wNDUsIG5vdyArIDAuMDkpO1xuICAgIGFycEdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMC45NSk7XG4gICAgYXJwT3NjLmNvbm5lY3QoYXJwR2Fpbik7XG4gICAgYXJwR2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgIGFycE9zYy5zdGFydChub3cgKyAwLjA1KTtcbiAgICBhcnBPc2Muc3RvcChub3cgKyAxLjApO1xuXG4gICAgdGhpcy5zdGVwSW5kZXgrKztcbiAgfVxuXG4gIHByaXZhdGUgcGxheVRvbmUoXG4gICAgZnJlcVN0YXJ0OiBudW1iZXIsXG4gICAgZnJlcUVuZDogbnVtYmVyLFxuICAgIGR1cmF0aW9uOiBudW1iZXIsXG4gICAgdHlwZTogT3NjaWxsYXRvclR5cGUsXG4gICAgdm9sdW1lOiBudW1iZXIsXG4gICAgZGVsYXkgPSAwXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBzZnhHYWluID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFzZnhHYWluIHx8IGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBzdGFydCA9IGN0eC5jdXJyZW50VGltZSArIGRlbGF5O1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSB0eXBlO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcVN0YXJ0LCBzdGFydCk7XG4gICAgaWYgKGZyZXFFbmQgIT09IGZyZXFTdGFydCkge1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKE1hdGgubWF4KDIwLCBmcmVxRW5kKSwgc3RhcnQgKyBkdXJhdGlvbik7XG4gICAgfVxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIHN0YXJ0KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodm9sdW1lLCBzdGFydCArIDAuMDE1KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHN0YXJ0ICsgZHVyYXRpb24pO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgIG9zYy5zdGFydChzdGFydCk7XG4gICAgb3NjLnN0b3Aoc3RhcnQgKyBkdXJhdGlvbiArIDAuMDIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlHZW5lU3dpdGNoKGlzT246IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmIChpc09uKSB7XG4gICAgICB0aGlzLnBsYXlUb25lKDUyMy4yNSwgNzgzLjk5LCAwLjE2LCAnc2luZScsIDAuMjQsIDApO1xuICAgICAgdGhpcy5wbGF5VG9uZSgxMDQ2LjUsIDEwNDYuNSwgMC4yMiwgJ3RyaWFuZ2xlJywgMC4xNCwgMC4wNSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGxheVRvbmUoNjU5LjI1LCA0NDAuMCwgMC4xNiwgJ3NpbmUnLCAwLjIsIDApO1xuICAgICAgdGhpcy5wbGF5VG9uZSgzOTIuMCwgMzI5LjYzLCAwLjE4LCAndHJpYW5nbGUnLCAwLjExLCAwLjA0KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVBpcGV0dGVMb2FkKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5wbGF5VG9uZSgzNDAsIDY4MCwgMC4xLCAnc2luZScsIDAuMTgsIDApO1xuICB9XG5cbiAgcHVibGljIHBsYXlQaXBldHRlRHJvcCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMucGxheVRvbmUoNzIwLCAyODAsIDAuMTIsICdzaW5lJywgMC4yMiwgMCk7XG4gICAgdGhpcy5wbGF5VG9uZSg0MjAsIDg4MCwgMC4xNCwgJ3NpbmUnLCAwLjE2LCAwLjA2KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UGF0aHdheVNob2Nrd2F2ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgbm90ZXMuZm9yRWFjaCgobiwgaSkgPT4ge1xuICAgICAgdGhpcy5wbGF5VG9uZShuLCBuICogMS4wMSwgMC40MiwgJ3NpbmUnLCAwLjIsIGkgKiAwLjA1NSk7XG4gICAgICB0aGlzLnBsYXlUb25lKG4gKiAyLCBuICogMiwgMC4yNiwgJ3RyaWFuZ2xlJywgMC4wNywgaSAqIDAuMDU1ICsgMC4wMik7XG4gICAgfSk7XG4gICAgdGhpcy5wbGF5VG9uZSgxMzAuODEsIDY1LjQsIDAuNDUsICdzaW5lJywgMC4yNiwgMCk7XG4gIH1cblxuICBwdWJsaWMgcGxheU9yZ2FuSGVhbGVkKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgZmFuZmFyZSA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCA5ODcuNzcsIDEwNDYuNSwgMTMxOC41XTtcbiAgICBmYW5mYXJlLmZvckVhY2goKG4sIGkpID0+IHtcbiAgICAgIHRoaXMucGxheVRvbmUobiwgbiwgMC42NSwgJ3RyaWFuZ2xlJywgMC4xOCwgaSAqIDAuMDcpO1xuICAgICAgdGhpcy5wbGF5VG9uZShuICogMC41LCBuICogMC41LCAwLjcsICdzaW5lJywgMC4xNCwgaSAqIDAuMDcpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlXYXJuaW5nKHNldmVyZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoc2V2ZXJlKSB7XG4gICAgICB0aGlzLnBsYXlUb25lKDIxMCwgMTIwLCAwLjI4LCAnc2F3dG9vdGgnLCAwLjIyLCAwKTtcbiAgICAgIHRoaXMucGxheVRvbmUoMTc1LCA5NSwgMC4zMiwgJ3Nhd3Rvb3RoJywgMC4yMiwgMC4xNik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGxheVRvbmUoMjgwLCAxODAsIDAuMjIsICdzYXd0b290aCcsIDAuMTYsIDApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U3BvcmVaYXAoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLnBsYXlUb25lKDExODAsIDQyMCwgMC4xMiwgJ3RyaWFuZ2xlJywgMC4yLCAwKTtcbiAgICB0aGlzLnBsYXlUb25lKDg4MCwgMTMyMCwgMC4xNiwgJ3NpbmUnLCAwLjE2LCAwLjA1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UG93ZXJTdXJnZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMucGxheVRvbmUoMTQwLCAyNjAsIDAuMjUsICdzYXd0b290aCcsIDAuMTUsIDApO1xuICAgIHRoaXMucGxheVRvbmUoMjYwLCAxNDAsIDAuMjUsICdzYXd0b290aCcsIDAuMTUsIDAuMjQpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDYWxpYnJhdGVTdWNjZXNzKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5wbGF5VG9uZSg0NDAsIDg4MCwgMC4xNiwgJ3NpbmUnLCAwLjIyLCAwKTtcbiAgICB0aGlzLnBsYXlUb25lKDg4MCwgMTE3NC42NiwgMC4yNCwgJ3RyaWFuZ2xlJywgMC4xOCwgMC4wOSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVJlc3ludGgoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLnBsYXlUb25lKDM5MiwgNTg3LjMzLCAwLjE0LCAnc2luZScsIDAuMTYsIDApO1xuICAgIHRoaXMucGxheVRvbmUoNTg3LjMzLCA3ODMuOTksIDAuMTgsICdzaW5lJywgMC4xNCwgMC4wOCk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ21UaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFySW50ZXJ2YWwodGhpcy5iZ21UaW1lcik7XG4gICAgICB0aGlzLmJnbVRpbWVyID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEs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T0FBTyxDQUFDLEtBQUs7QUFBQSxJQUNmLENBQUM7QUFHRCxVQUFNLE1BQU07QUFDWixVQUFNLFFBQVE7QUFHZCxRQUFJLEdBQUcsWUFBWSxNQUFNLE1BQU0sYUFBYSxDQUFDO0FBQzdDLFFBQUksR0FBRyxnQkFBZ0IsTUFBTSxNQUFNLGVBQWUsQ0FBQztBQUNuRCxRQUFJLEdBQUcsaUJBQWlCLENBQUMsU0FBaUIsTUFBTSxXQUFXLElBQUksQ0FBQztBQUNoRSxRQUFJLEdBQUcsb0JBQW9CLENBQUMsT0FBZSxNQUFNLGNBQWMsRUFBRSxDQUFDO0FBQ2xFLFFBQUksR0FBRyxjQUFjLE1BQU0sTUFBTSxxQkFBcUIsQ0FBQztBQUN2RCxRQUFJLEdBQUcsZ0JBQWdCLE1BQU0sTUFBTSxlQUFlLENBQUM7QUFHbkQsU0FBSyxPQUFPLEtBQUssU0FBUyxNQUFNO0FBQzlCLFlBQU0sU0FBUyxLQUFLO0FBQ3BCLFVBQUksUUFBUTtBQUNWLGVBQU8saUJBQWlCLG9CQUFvQixDQUFDLE9BQU87QUFDbEQsYUFBRyxlQUFlO0FBQUEsUUFDcEIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFBQSxFQUNIO0FBRUEsT0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
