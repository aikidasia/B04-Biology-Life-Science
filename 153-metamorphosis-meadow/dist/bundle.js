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

  // ../tmp/pf-build-phaser-shim-BOz4o4/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-BOz4o4/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_PATHS = {
    nibble: "assets/audio/sfx_nibble.wav",
    splash: "assets/audio/sfx_splash.wav",
    metamorphosis: "assets/audio/sfx_metamorphosis.wav",
    badge: "assets/audio/sfx_badge.wav",
    rain: "assets/audio/sfx_rain.wav",
    frog_leap: "assets/audio/sfx_frog_leap.wav",
    mirror: "assets/audio/sfx_mirror.wav",
    ui: "assets/audio/sfx_ui.wav"
  };
  var MeadowAudio = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    unlocked = false;
    muted = false;
    loadingPromise = null;
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          if (this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {
            });
          }
        }
      } catch {
        this.ctx = null;
      }
      if (!this.bgmEl) {
        this.bgmEl = new Audio("assets/audio/meadow_bgm.mp3");
        this.bgmEl.loop = true;
        this.bgmEl.volume = 0.28;
      }
      if (!this.muted) {
        this.bgmEl.play().catch(() => {
        });
      }
      this.preloadSfx();
    }
    preloadSfx() {
      if (!this.ctx || this.loadingPromise) return;
      const ctx = this.ctx;
      this.loadingPromise = Promise.all(
        Object.keys(SFX_PATHS).map(async (key) => {
          try {
            const resp = await fetch(SFX_PATHS[key]);
            if (!resp.ok) return;
            const arr = await resp.arrayBuffer();
            const decoded = await ctx.decodeAudioData(arr);
            this.buffers.set(key, decoded);
          } catch {
          }
        })
      ).then(() => {
      });
    }
    playSfx(key, volume = 0.55) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      const buf = this.buffers.get(key);
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        gain.gain.value = volume;
        src.buffer = buf;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.bgmEl) {
        if (this.muted) {
          this.bgmEl.pause();
        } else if (this.unlocked) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
  };
  var meadowAudio = new MeadowAudio();

  // src/gameData.ts
  var WORLD_WIDTH = 1600;
  var WORLD_HEIGHT = 1e3;
  var POND_MAX_X = 680;
  var SHORE_MIN_X = 610;
  var SHORE_MAX_X = 870;
  var MEADOW_MIN_X = 780;
  var SPECIES_ORDER = ["monarch", "frog", "dragonfly", "grasshopper"];
  var SPECIES_CONFIGS = {
    monarch: {
      id: "monarch",
      name: "Monarch Butterfly",
      shortName: "Monarch",
      metamorphosis: "complete",
      metamorphosisLabel: "Complete Metamorphosis",
      accentColor: "#d97b29",
      startPos: { x: 1120, y: 420 },
      stages: [
        {
          id: "egg",
          label: "Egg",
          spriteKey: "milkweed_leaf",
          scale: 0.19,
          habitat: "meadow",
          foodNeeded: null,
          foodCount: 0,
          shelterNeeded: "none",
          isEgg: true,
          instruction: "Move or tap to hatch on the milkweed leaf!",
          journalNote: "Monarchs lay tiny pearly eggs directly on milkweed leaves."
        },
        {
          id: "caterpillar",
          label: "Caterpillar",
          spriteKey: "monarch_caterpillar",
          scale: 0.34,
          habitat: "meadow",
          foodNeeded: "milkweed",
          foodCount: 3,
          shelterNeeded: "branch",
          instruction: "Forage 3 Milkweed Leaves, then climb a Chrysalis Branch.",
          journalNote: "Larva stage: caterpillars munch milkweed to store energy for pupation."
        },
        {
          id: "chrysalis",
          label: "Chrysalis",
          spriteKey: "monarch_chrysalis",
          scale: 0.29,
          habitat: "meadow",
          foodNeeded: null,
          foodCount: 0,
          shelterNeeded: "none",
          isPupa: true,
          instruction: "Pupating safely in the jade chrysalis...",
          journalNote: "Pupa stage: inside the gold-flecked chrysalis, wings and antennae form."
        },
        {
          id: "adult",
          label: "Adult",
          spriteKey: "monarch_adult",
          scale: 0.33,
          habitat: "any",
          foodNeeded: null,
          foodCount: 0,
          shelterNeeded: "none",
          isAdult: true,
          instruction: "Adult Monarch complete! Roam freely or guide another creature.",
          journalNote: "Adult butterflies sip nectar and migrate south before winter frost."
        }
      ]
    },
    frog: {
      id: "frog",
      name: "Pond Frog",
      shortName: "Frog",
      metamorphosis: "amphibian",
      metamorphosisLabel: "Amphibian Metamorphosis",
      accentColor: "#3d8b57",
      startPos: { x: 340, y: 540 },
      stages: [
        {
          id: "egg",
          label: "Egg",
          spriteKey: "aquatic_algae",
          scale: 0.19,
          habitat: "pond",
          foodNeeded: null,
          foodCount: 0,
          shelterNeeded: "none",
          isEgg: true,
          instruction: "Move or tap to hatch in the warm pond water!",
          journalNote: "Frog eggs float in jelly clusters among calm pond plants."
        },
        {
          id: "tadpole",
          label: "Tadpole",
          spriteKey: "frog_tadpole",
          scale: 0.3,
          habitat: "pond",
          foodNeeded: "algae",
          foodCount: 3,
          shelterNeeded: "none",
          instruction: "Gather 3 Aquatic Algae tufts in the Pond to grow legs & lungs.",
          journalNote: "Tadpoles breathe with gills and graze on aquatic algae."
        },
        {
          id: "froglet",
          label: "Froglet",
          spriteKey: "frog_adult",
          scale: 0.22,
          habitat: "any",
          foodNeeded: "pond_bug",
          foodCount: 2,
          shelterNeeded: "shoreline",
          instruction: "Catch 2 Pond Bugs and hop to the Shoreline to finish lungs!",
          journalNote: "Froglets develop lungs and legs as their swimming tail shrinks."
        },
        {
          id: "adult",
          label: "Adult",
          spriteKey: "frog_adult",
          scale: 0.3,
          habitat: "any",
          foodNeeded: null,
          foodCount: 0,
          shelterNeeded: "none",
          isAdult: true,
          instruction: "Adult Pond Frog complete! Ready to rest snugly for winter.",
          journalNote: "Adult frogs breathe air and hibernate beneath muddy pond banks."
        }
      ]
    },
    dragonfly: {
      id: "dragonfly",
      name: "Dragonfly",
      shortName: "Dragonfly",
      metamorphosis: "incomplete",
      metamorphosisLabel: "Incomplete Metamorphosis",
      accentColor: "#2a7b9b",
      startPos: { x: 420, y: 310 },
      stages: [
        {
          id: "egg",
          label: "Egg",
          spriteKey: "aquatic_algae",
          scale: 0.17,
          habitat: "pond",
          foodNeeded: null,
          foodCount: 0,
          shelterNeeded: "none",
          isEgg: true,
          instruction: "Move or tap to hatch into an aquatic nymph!",
          journalNote: "Dragonfly eggs are tucked onto underwater stems."
        },
        {
          id: "nymph",
          label: "Nymph",
          spriteKey: "dragonfly_nymph",
          scale: 0.3,
          habitat: "pond",
          foodNeeded: "pond_bug",
          foodCount: 3,
          shelterNeeded: "reeds",
          instruction: "Hunt 3 Pond Bugs, then climb Pond Reeds to molt directly!",
          journalNote: "Incomplete metamorphosis: no pupa! Nymphs climb reeds and shed their skin."
        },
        {
          id: "adult",
          label: "Adult",
          spriteKey: "dragonfly_adult",
          scale: 0.33,
          habitat: "any",
          foodNeeded: null,
          foodCount: 0,
          shelterNeeded: "none",
          isAdult: true,
          instruction: "Adult Dragonfly complete! Soar over pond and meadow.",
          journalNote: "Adult dragonflies emerge directly from their nymph exoskeleton with four wings."
        }
      ]
    },
    grasshopper: {
      id: "grasshopper",
      name: "Grasshopper",
      shortName: "Hopper",
      metamorphosis: "incomplete",
      metamorphosisLabel: "Incomplete Metamorphosis",
      accentColor: "#769933",
      startPos: { x: 1240, y: 690 },
      stages: [
        {
          id: "egg",
          label: "Egg",
          spriteKey: "meadow_clover",
          scale: 0.18,
          habitat: "meadow",
          foodNeeded: null,
          foodCount: 0,
          shelterNeeded: "none",
          isEgg: true,
          instruction: "Move or tap to hatch in the sunny meadow!",
          journalNote: "Grasshopper eggs rest in warm meadow soil until spring."
        },
        {
          id: "nymph",
          label: "Nymph",
          spriteKey: "grasshopper_nymph",
          scale: 0.29,
          habitat: "meadow",
          foodNeeded: "clover",
          foodCount: 3,
          shelterNeeded: "none",
          instruction: "Forage 3 Meadow Clovers to molt directly into an adult!",
          journalNote: "Incomplete metamorphosis: nymphs look like tiny wingless adults and molt as they grow."
        },
        {
          id: "adult",
          label: "Adult",
          spriteKey: "grasshopper_adult",
          scale: 0.31,
          habitat: "any",
          foodNeeded: null,
          foodCount: 0,
          shelterNeeded: "none",
          isAdult: true,
          instruction: "Adult Grasshopper complete! Leap freely across the meadow.",
          journalNote: "After its final molt, the adult grasshopper unfolds full meadow wings."
        }
      ]
    }
  };
  var BADGES = [
    {
      id: "complete_meta",
      name: "Chrysalis Keeper",
      description: "Completed Monarch Complete Metamorphosis (Egg \u2192 Larva \u2192 Pupa \u2192 Adult). Reveals hidden food!"
    },
    {
      id: "incomplete_meta",
      name: "Molt Observer",
      description: "Completed Dragonfly or Grasshopper Incomplete Metamorphosis (Egg \u2192 Nymph \u2192 Adult)."
    },
    {
      id: "amphibian_cycle",
      name: "Pondside Biologist",
      description: "Guided a Tadpole through Froglet lungs to Adult Frog."
    },
    {
      id: "rare_sighting",
      name: "Deck Naturalist",
      description: "Attracted a rare Luna Moth from the Observation Deck."
    },
    {
      id: "before_frost",
      name: "Before First Frost",
      description: "Completed all 4 life cycles before winter arrived!"
    }
  ];
  var SHELTER_SPOTS = {
    branches: [
      { x: 1380, y: 210 },
      { x: 1410, y: 780 }
    ],
    reeds: [
      { x: 675, y: 245 },
      { x: 690, y: 760 }
    ],
    observationDeck: { x: 755, y: 495 }
  };

  // src/platform.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    seasonsCompleted: 0,
    unlockedBadges: [],
    rareSightings: []
  };
  var memoryStore = /* @__PURE__ */ new Map();
  function safeLocalGet(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return memoryStore.get(key) ?? fallback;
    }
  }
  function safeLocalSet(key, value) {
    memoryStore.set(key, value);
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  async function loadPersistentSave() {
    const storage = window.pillowfort?.storage;
    let raw = null;
    if (storage) {
      try {
        raw = await Promise.race([
          storage.get("metamorphosis_meadow_v1", null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } catch {
        raw = null;
      }
    } else {
      raw = safeLocalGet("metamorphosis_meadow_v1", null);
    }
    if (!raw || typeof raw !== "object") {
      return {
        ...DEFAULT_SAVE,
        unlockedBadges: [],
        rareSightings: []
      };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      bestScore: Number.isFinite(obj.bestScore) ? Number(obj.bestScore) : 0,
      seasonsCompleted: Number.isFinite(obj.seasonsCompleted) ? Number(obj.seasonsCompleted) : 0,
      unlockedBadges: Array.isArray(obj.unlockedBadges) ? obj.unlockedBadges.filter((x) => typeof x === "string") : [],
      rareSightings: Array.isArray(obj.rareSightings) ? obj.rareSightings.filter((x) => typeof x === "string") : []
    };
  }
  function savePersistentSave(data) {
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set("metamorphosis_meadow_v1", data).catch(() => {
      });
    } else {
      safeLocalSet("metamorphosis_meadow_v1", data);
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ metamorphosis_meadow_v1: getSnapshot() }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }
  function hideTouchGamepad() {
    try {
      window.pillowfort?.gamepad?.setControls({ visible: false });
    } catch {
    }
  }

  // src/scenes/MeadowScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var HEADING_OFFSETS = {
    monarch_caterpillar: 0,
    monarch_adult: Math.PI / 2,
    monarch_chrysalis: 0,
    frog_tadpole: Math.PI / 2,
    frog_adult: 0,
    curious_frog: 0,
    dragonfly_nymph: Math.PI,
    dragonfly_adult: 0,
    grasshopper_nymph: 0,
    grasshopper_adult: 0,
    pond_insect_prey: Math.PI / 2,
    rare_luna_moth: 0,
    milkweed_leaf: 0,
    aquatic_algae: 0,
    meadow_clover: 0
  };
  var MeadowScene = class extends import_phaser.default.Scene {
    bridge;
    isPlaying = false;
    isPaused = false;
    score = 0;
    activeSpecies = "monarch";
    magnifyingGlass = false;
    seasonElapsed = 0;
    seasonDuration = 105;
    // seconds from Spring to First Frost
    rainTimer = 0;
    rainCooldown = 26;
    mirrorTimer = 0;
    mirrorCooldown = 40;
    creatures = {};
    unlockedBadges = /* @__PURE__ */ new Set();
    rareSightings = /* @__PURE__ */ new Set();
    creatureSprites = /* @__PURE__ */ new Map();
    creatureShadows = /* @__PURE__ */ new Map();
    creatureLabels = /* @__PURE__ */ new Map();
    selectionRing;
    beaconRing;
    deckRing;
    lensOverlay;
    weatherOverlay;
    rainDrops = [];
    foods = [];
    curiousFrogs = [];
    rareMoth;
    deckCooldown = 0;
    pointerTarget = null;
    pointerDown = false;
    cursors;
    wasd;
    hudSyncAccum = 0;
    winterTriggered = false;
    resizeHandler;
    constructor() {
      super({ key: "MeadowScene" });
    }
    preload() {
      if (!this.textures.exists("meadow_pond")) {
        this.load.image("meadow_pond", "assets/backgrounds/meadow_pond.png");
      }
      if (!this.textures.exists("frost_scramble")) {
        this.load.image("frost_scramble", "assets/backgrounds/frost_scramble.png");
      }
      const sprites = [
        "monarch_caterpillar",
        "monarch_chrysalis",
        "monarch_adult",
        "frog_tadpole",
        "frog_adult",
        "curious_frog",
        "dragonfly_nymph",
        "dragonfly_adult",
        "grasshopper_nymph",
        "grasshopper_adult",
        "milkweed_leaf",
        "aquatic_algae",
        "meadow_clover",
        "pond_insect_prey",
        "chrysalis_branch",
        "reed_clump",
        "observation_deck",
        "rare_luna_moth"
      ];
      for (const key of sprites) {
        if (!this.textures.exists(key)) {
          this.load.image(key, `assets/sprites/${key}.png`);
        }
      }
    }
    init() {
      this.isPaused = false;
      this.winterTriggered = false;
      this.score = 0;
      this.activeSpecies = "monarch";
      this.magnifyingGlass = false;
      this.seasonElapsed = 0;
      this.rainTimer = 0;
      this.rainCooldown = 26;
      this.mirrorTimer = 0;
      this.mirrorCooldown = 40;
      this.deckCooldown = 0;
      this.pointerTarget = null;
      this.pointerDown = false;
      this.foods = [];
      this.curiousFrogs = [];
      this.creatureSprites.clear();
      this.creatureShadows.clear();
      this.creatureLabels.clear();
    }
    create() {
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      const bg = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, "meadow_pond");
      bg.setDisplaySize(WORLD_WIDTH, WORLD_HEIGHT);
      bg.setDepth(0);
      const zoneLabelStyle = {
        fontFamily: "Spectral, serif",
        fontSize: "20px",
        fontStyle: "italic",
        color: "#2d4a3e",
        stroke: "#faf3e0",
        strokeThickness: 4
      };
      this.add.text(190, 56, "Pond Zone", zoneLabelStyle).setAlpha(0.75).setDepth(2);
      this.add.text(685, 56, "Shoreline & Reeds", zoneLabelStyle).setAlpha(0.75).setDepth(2);
      this.add.text(1190, 56, "Sunny Meadow", zoneLabelStyle).setAlpha(0.75).setDepth(2);
      for (const pos of SHELTER_SPOTS.branches) {
        const br = this.add.image(pos.x, pos.y, "chrysalis_branch").setScale(0.56).setDepth(18);
        this.tweens.add({
          targets: br,
          angle: { from: -2.2, to: 2.2 },
          duration: 2800,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut"
        });
      }
      for (const pos of SHELTER_SPOTS.reeds) {
        const rd = this.add.image(pos.x, pos.y, "reed_clump").setScale(0.52).setDepth(16);
        this.tweens.add({
          targets: rd,
          angle: { from: -3, to: 3 },
          duration: 2400,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut"
        });
      }
      const deckPos = SHELTER_SPOTS.observationDeck;
      this.deckRing = this.add.circle(deckPos.x, deckPos.y, 70, 15911244, 0.16).setDepth(4);
      this.deckRing.setStrokeStyle(3, 14261030, 0.7);
      this.add.image(deckPos.x, deckPos.y, "observation_deck").setScale(0.46).setDepth(6);
      this.add.text(deckPos.x, deckPos.y + 66, "Observation Deck", {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "14px",
        color: "#3b2e1e",
        backgroundColor: "rgba(250,243,224,0.85)",
        padding: { x: 7, y: 3 }
      }).setOrigin(0.5).setDepth(9);
      this.selectionRing = this.add.circle(0, 0, 34, 16642242, 0.18).setDepth(11);
      this.selectionRing.setStrokeStyle(3, 4881497, 0.95);
      this.beaconRing = this.add.circle(-500, -500, 48, 16176476, 0.14).setDepth(9).setVisible(false);
      this.beaconRing.setStrokeStyle(3, 14261030, 0.9);
      for (const id of SPECIES_ORDER) {
        const cfg = SPECIES_CONFIGS[id];
        const stage0 = cfg.stages[0];
        this.creatures[id] = {
          speciesId: id,
          stageIndex: 0,
          foodCollected: 0,
          x: cfg.startPos.x,
          y: cfg.startPos.y,
          vx: 0,
          vy: 0,
          metamorphosingTimer: 0,
          stunTimer: 0,
          completedBeforeFrost: false,
          isAdult: false
        };
        const shadow = this.add.ellipse(cfg.startPos.x, cfg.startPos.y + 18, 38, 16, 2109480, 0.24).setDepth(10);
        const sprite = this.add.image(cfg.startPos.x, cfg.startPos.y, stage0.spriteKey).setScale(stage0.scale).setDepth(12).setInteractive({ useHandCursor: true });
        sprite.on("pointerdown", (pointer) => {
          if (!this.isPlaying) return;
          meadowAudio.unlock();
          if (this.activeSpecies !== id) {
            this.selectSpecies(id);
            pointer.event?.stopPropagation?.();
          } else {
            this.tryHatchEgg(id);
          }
        });
        const label = this.add.text(cfg.startPos.x, cfg.startPos.y + 34, `${cfg.shortName}: ${stage0.label}`, {
          fontFamily: "Varela Round, sans-serif",
          fontSize: "13px",
          color: "#2c241b",
          backgroundColor: "rgba(250,243,224,0.88)",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5).setDepth(15);
        this.creatureShadows.set(id, shadow);
        this.creatureSprites.set(id, sprite);
        this.creatureLabels.set(id, label);
      }
      this.spawnInitialFoods();
      this.spawnCuriousFrog(560, 390);
      this.spawnCuriousFrog(920, 620);
      const mothGlow = this.add.circle(-300, -300, 38, 13957084, 0.35).setDepth(21).setVisible(false);
      const mothSprite = this.add.image(-300, -300, "rare_luna_moth").setScale(0.32).setDepth(22).setVisible(false);
      this.rareMoth = {
        sprite: mothSprite,
        glow: mothGlow,
        active: false,
        x: -300,
        y: -300,
        vx: 0,
        vy: 0,
        captured: false
      };
      this.weatherOverlay = this.add.graphics().setScrollFactor(0).setDepth(40);
      this.lensOverlay = this.add.graphics().setScrollFactor(0).setDepth(42);
      for (let i = 0; i < 65; i++) {
        this.rainDrops.push({
          x: Math.random() * 1400,
          y: Math.random() * 900,
          len: 14 + Math.random() * 14,
          speed: 440 + Math.random() * 220
        });
      }
      this.setupInputs();
      this.updateCameraLayout();
      this.resizeHandler = () => this.updateCameraLayout();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      const activeSprite = this.creatureSprites.get(this.activeSpecies);
      this.cameras.main.startFollow(activeSprite, true, 0.1, 0.1);
      this.bridge?.onHudSync();
    }
    setupInputs() {
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D)
        };
        this.input.keyboard.on("keydown-ONE", () => this.isPlaying && this.selectSpecies("monarch"));
        this.input.keyboard.on("keydown-TWO", () => this.isPlaying && this.selectSpecies("frog"));
        this.input.keyboard.on("keydown-THREE", () => this.isPlaying && this.selectSpecies("dragonfly"));
        this.input.keyboard.on("keydown-FOUR", () => this.isPlaying && this.selectSpecies("grasshopper"));
        this.input.keyboard.on("keydown-M", () => this.isPlaying && this.toggleMagnifyingGlass());
        this.input.keyboard.on("keydown-SPACE", () => {
          if (this.isPlaying) {
            this.tryHatchEgg(this.activeSpecies);
          }
        });
      }
      this.input.on("pointerdown", (pointer) => {
        if (!this.isPlaying || this.isPaused) return;
        meadowAudio.unlock();
        this.pointerDown = true;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.pointerTarget = { x: worldPt.x, y: worldPt.y };
        this.tryHatchEgg(this.activeSpecies);
        this.spawnRipple(worldPt.x, worldPt.y, worldPt.x < POND_MAX_X ? 10216160 : 16049057);
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isPlaying || this.isPaused || !this.pointerDown) return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.pointerTarget = { x: worldPt.x, y: worldPt.y };
      });
      this.input.on("pointerup", () => {
        this.pointerDown = false;
      });
    }
    updateCameraLayout() {
      const cam = this.cameras?.main;
      if (!cam) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const baseZoom = Math.max(0.72, Math.min(1.12, Math.min(w / 1180, h / 680)));
      const targetZoom = this.magnifyingGlass ? baseZoom * 1.35 : baseZoom;
      cam.setZoom(targetZoom);
    }
    startSeason() {
      meadowAudio.unlock();
      this.isPlaying = true;
      this.isPaused = false;
      this.bridge?.onToast("Guide each creature through its life cycle before First Frost!", 3200);
      this.bridge?.onHudSync();
    }
    selectSpecies(id) {
      if (this.activeSpecies === id) return;
      this.activeSpecies = id;
      this.pointerTarget = null;
      meadowAudio.playSfx("ui", 0.45);
      const sp = this.creatureSprites.get(id);
      if (sp) {
        this.cameras.main.startFollow(sp, true, 0.1, 0.1);
      }
      this.bridge?.onHudSync();
    }
    toggleMagnifyingGlass() {
      this.magnifyingGlass = !this.magnifyingGlass;
      meadowAudio.playSfx("ui", 0.5);
      const w = this.scale.width;
      const h = this.scale.height;
      const baseZoom = Math.max(0.72, Math.min(1.12, Math.min(w / 1180, h / 680)));
      const targetZoom = this.magnifyingGlass ? baseZoom * 1.35 : baseZoom;
      this.tweens.add({
        targets: this.cameras.main,
        zoom: targetZoom,
        duration: 280,
        ease: "Sine.easeOut"
      });
      this.bridge?.onToast(
        this.magnifyingGlass ? "Magnifying Glass ON \u2014 2x faster foraging & hidden food sight!" : "Magnifying Glass OFF",
        2e3
      );
      this.bridge?.onHudSync();
    }
    getSeasonName() {
      const p = this.seasonElapsed / this.seasonDuration;
      if (p < 0.34) return "Spring";
      if (p < 0.68) return "Summer";
      if (p < 0.96) return "Autumn";
      return "First Frost";
    }
    getSeasonProgress() {
      return Math.min(1, this.seasonElapsed / this.seasonDuration);
    }
    getAdultsCompletedCount() {
      let count = 0;
      for (const id of SPECIES_ORDER) {
        if (this.creatures[id]?.isAdult) count++;
      }
      return count;
    }
    spawnInitialFoods() {
      for (let i = 0; i < 6; i++) this.spawnFood("milkweed", i === 5);
      for (let i = 0; i < 6; i++) this.spawnFood("algae", i === 5);
      for (let i = 0; i < 6; i++) this.spawnFood("pond_bug", i === 5);
      for (let i = 0; i < 6; i++) this.spawnFood("clover", i === 5);
    }
    spawnFood(kind, hidden = false) {
      let x = 300;
      let y = 500;
      let spriteKey = "milkweed_leaf";
      let scale = 0.21;
      if (kind === "milkweed") {
        x = import_phaser.default.Math.Between(MEADOW_MIN_X + 70, WORLD_WIDTH - 120);
        y = import_phaser.default.Math.Between(120, WORLD_HEIGHT - 120);
        spriteKey = "milkweed_leaf";
        scale = 0.22;
      } else if (kind === "clover") {
        x = import_phaser.default.Math.Between(MEADOW_MIN_X + 70, WORLD_WIDTH - 120);
        y = import_phaser.default.Math.Between(130, WORLD_HEIGHT - 120);
        spriteKey = "meadow_clover";
        scale = 0.22;
      } else if (kind === "algae") {
        x = import_phaser.default.Math.Between(95, POND_MAX_X - 65);
        y = import_phaser.default.Math.Between(120, WORLD_HEIGHT - 120);
        spriteKey = "aquatic_algae";
        scale = 0.21;
      } else {
        x = import_phaser.default.Math.Between(120, SHORE_MAX_X - 80);
        y = import_phaser.default.Math.Between(120, WORLD_HEIGHT - 120);
        spriteKey = "pond_insect_prey";
        scale = 0.19;
      }
      const glow = this.add.circle(x, y, 22, hidden ? 16769126 : 16777215, hidden ? 0.22 : 0.1).setDepth(7);
      const sprite = this.add.image(x, y, spriteKey).setScale(scale).setDepth(8);
      if (hidden) {
        sprite.setAlpha(0.32);
      }
      this.foods.push({
        kind,
        sprite,
        glow,
        x,
        y,
        hidden,
        washingAway: false,
        vx: 0,
        vy: 0,
        baseScale: scale,
        bobPhase: Math.random() * Math.PI * 2
      });
    }
    spawnCuriousFrog(x, y) {
      const shadow = this.add.ellipse(x, y + 20, 52, 22, 1977378, 0.28).setDepth(10);
      const ring = this.add.circle(x, y, 42, 12077625, 0.08).setDepth(9).setVisible(false);
      ring.setStrokeStyle(3, 12077625, 0.75);
      const sprite = this.add.image(x, y, "curious_frog").setScale(0.32).setDepth(14);
      this.curiousFrogs.push({
        sprite,
        shadow,
        ring,
        x,
        y,
        targetX: x,
        targetY: y,
        state: "idle",
        timer: 2.2 + Math.random() * 1.5,
        leapStartX: x,
        leapStartY: y,
        leapProgress: 0
      });
    }
    tryHatchEgg(id) {
      const rt = this.creatures[id];
      const cfg = SPECIES_CONFIGS[id];
      const stage = cfg.stages[rt.stageIndex];
      if (stage.isEgg && rt.metamorphosingTimer <= 0) {
        this.advanceStage(id);
      }
    }
    advanceStage(id) {
      const rt = this.creatures[id];
      const cfg = SPECIES_CONFIGS[id];
      if (rt.stageIndex >= cfg.stages.length - 1) return;
      rt.stageIndex += 1;
      rt.foodCollected = 0;
      const nextStage = cfg.stages[rt.stageIndex];
      const sprite = this.creatureSprites.get(id);
      this.playMetamorphosisEffect(rt.x, rt.y, cfg.accentColor);
      meadowAudio.playSfx("metamorphosis", 0.65);
      sprite.setTexture(nextStage.spriteKey);
      sprite.setScale(nextStage.scale * 0.45);
      this.tweens.add({
        targets: sprite,
        scale: nextStage.scale,
        duration: 420,
        ease: "Back.easeOut"
      });
      this.score += 120;
      if (nextStage.isPupa) {
        rt.metamorphosingTimer = 2.6;
        this.bridge?.onToast(`${cfg.shortName} formed a Chrysalis! Pupating safely...`, 2500);
      } else if (nextStage.isAdult) {
        rt.isAdult = true;
        rt.completedBeforeFrost = this.seasonElapsed < this.seasonDuration;
        this.score += 200;
        this.bridge?.onToast(`${cfg.name} reached Adult stage!`, 2800);
        if (cfg.metamorphosis === "complete") this.unlockBadge("complete_meta");
        if (cfg.metamorphosis === "incomplete") this.unlockBadge("incomplete_meta");
        if (cfg.metamorphosis === "amphibian") this.unlockBadge("amphibian_cycle");
        if (this.getAdultsCompletedCount() === SPECIES_ORDER.length && !this.winterTriggered) {
          this.unlockBadge("before_frost");
          this.score += 400;
          this.bridge?.onToast("All 4 life cycles completed before First Frost! Bonus badge earned!", 3200);
          this.winterTriggered = true;
          this.time.delayedCall(2200, () => {
            this.bridge?.onWinterArrive(true, this.score);
          });
        }
      } else {
        this.bridge?.onToast(`${cfg.shortName} grew into a ${nextStage.label}!`, 2200);
      }
      this.bridge?.onHudSync();
    }
    unlockBadge(badgeId) {
      if (this.unlockedBadges.has(badgeId)) return;
      this.unlockedBadges.add(badgeId);
      meadowAudio.playSfx("badge", 0.65);
      this.bridge?.onBadgeUnlock(badgeId);
    }
    playMetamorphosisEffect(x, y, accentHex) {
      const colorNum = import_phaser.default.Display.Color.HexStringToColor(accentHex).color;
      const ring = this.add.circle(x, y, 16, colorNum, 0.25).setDepth(25);
      ring.setStrokeStyle(4, 16642242, 0.95);
      this.tweens.add({
        targets: ring,
        scale: 3.1,
        alpha: 0,
        duration: 620,
        ease: "Cubic.easeOut",
        onComplete: () => ring.destroy()
      });
      for (let i = 0; i < 10; i++) {
        const ang = Math.PI * 2 * i / 10;
        const dot = this.add.circle(x, y, 5, i % 2 === 0 ? 16642242 : colorNum, 0.95).setDepth(26);
        this.tweens.add({
          targets: dot,
          x: x + Math.cos(ang) * 58,
          y: y + Math.sin(ang) * 58,
          alpha: 0,
          scale: 0.2,
          duration: 560,
          ease: "Quad.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    spawnRipple(x, y, color) {
      const r = this.add.circle(x, y, 8, color, 0.15).setDepth(5);
      r.setStrokeStyle(2, color, 0.75);
      this.tweens.add({
        targets: r,
        scale: 3.2,
        alpha: 0,
        duration: 420,
        onComplete: () => r.destroy()
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.updateFoodVisuals(dt);
      this.updateWeatherOverlay(dt);
      if (!this.isPlaying || this.isPaused) {
        this.updateAmbientTitleLife(dt);
        return;
      }
      if (!this.winterTriggered) {
        this.seasonElapsed += dt;
        if (this.seasonElapsed >= this.seasonDuration) {
          this.winterTriggered = true;
          this.bridge?.onToast("First Frost has arrived! Guiding adults to Winter Sanctuary...", 2600);
          this.time.delayedCall(1500, () => {
            this.bridge?.onWinterArrive(false, this.score);
          });
        }
      }
      if (this.rainTimer > 0) {
        this.rainTimer -= dt;
        if (this.rainTimer <= 0) {
          this.rainCooldown = 28 + Math.random() * 10;
          this.spawnFood("milkweed", false);
          this.spawnFood("algae", false);
          this.spawnFood("pond_bug", false);
          this.spawnFood("clover", false);
        }
      } else {
        this.rainCooldown -= dt;
        if (this.rainCooldown <= 0) {
          this.triggerRainstorm();
        }
      }
      if (this.mirrorTimer > 0) {
        this.mirrorTimer -= dt;
        if (this.mirrorTimer <= 0) {
          this.mirrorCooldown = 38 + Math.random() * 12;
          this.bridge?.onToast("Pond reflection settled \u2014 controls back to normal!", 1800);
        }
      } else {
        this.mirrorCooldown -= dt;
        if (this.mirrorCooldown <= 0) {
          this.triggerMirrorShimmer();
        }
      }
      if (this.deckCooldown > 0) this.deckCooldown -= dt;
      this.updateActiveMovement(dt);
      this.updateCreaturesState(dt);
      this.updateCuriousFrogs(dt);
      this.updateRareMoth(dt);
      this.updateShelterBeacon();
      this.hudSyncAccum += dt;
      if (this.hudSyncAccum >= 0.2) {
        this.hudSyncAccum = 0;
        this.bridge?.onHudSync();
      }
    }
    updateAmbientTitleLife(dt) {
      const t = this.time.now * 15e-4;
      for (const id of SPECIES_ORDER) {
        const sp = this.creatureSprites.get(id);
        const rt = this.creatures[id];
        if (!sp || !rt) continue;
        sp.y = rt.y + Math.sin(t + rt.x * 0.01) * 3;
      }
      this.updateCuriousFrogs(dt * 0.5);
    }
    triggerRainstorm() {
      this.rainTimer = 6.5;
      meadowAudio.playSfx("rain", 0.55);
      this.bridge?.onToast("Sudden Rainstorm! Loose food items are washing away!", 2800);
      for (const f of this.foods) {
        if (!f.hidden && Math.random() < 0.38) {
          f.washingAway = true;
          f.vx = -65 - Math.random() * 45;
          f.vy = 28 + Math.random() * 22;
        }
      }
    }
    triggerMirrorShimmer() {
      this.mirrorTimer = 6.5;
      meadowAudio.playSfx("mirror", 0.6);
      this.bridge?.onToast("Mirror Shimmer! Steering controls are temporarily flipped!", 3e3);
    }
    updateActiveMovement(dt) {
      const id = this.activeSpecies;
      const rt = this.creatures[id];
      const cfg = SPECIES_CONFIGS[id];
      const stage = cfg.stages[rt.stageIndex];
      if (rt.stunTimer > 0) {
        rt.stunTimer -= dt;
        return;
      }
      if (stage.isPupa) {
        rt.vx = 0;
        rt.vy = 0;
        return;
      }
      let ix = 0;
      let iy = 0;
      if (this.cursors?.left?.isDown || this.wasd?.A?.isDown) ix -= 1;
      if (this.cursors?.right?.isDown || this.wasd?.D?.isDown) ix += 1;
      if (this.cursors?.up?.isDown || this.wasd?.W?.isDown) iy -= 1;
      if (this.cursors?.down?.isDown || this.wasd?.S?.isDown) iy += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const pad of pads) {
        if (!pad) continue;
        if (Math.abs(pad.axes[0] ?? 0) > 0.2) ix += pad.axes[0];
        if (Math.abs(pad.axes[1] ?? 0) > 0.2) iy += pad.axes[1];
        break;
      }
      if (ix === 0 && iy === 0 && this.pointerTarget) {
        const dx = this.pointerTarget.x - rt.x;
        const dy = this.pointerTarget.y - rt.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          ix = dx / dist;
          iy = dy / dist;
        } else {
          this.pointerTarget = null;
        }
      } else if (ix !== 0 || iy !== 0) {
        this.pointerTarget = null;
      }
      if (stage.isEgg && (Math.abs(ix) > 0.1 || Math.abs(iy) > 0.1)) {
        this.tryHatchEgg(id);
        return;
      }
      if (this.mirrorTimer > 0) {
        ix = -ix;
        iy = -iy;
      }
      const len = Math.hypot(ix, iy);
      if (len > 0.01) {
        ix /= Math.max(1, len);
        iy /= Math.max(1, len);
      }
      const baseSpeed = stage.isAdult ? 245 : this.magnifyingGlass ? 225 : 190;
      rt.vx = import_phaser.default.Math.Linear(rt.vx, ix * baseSpeed, Math.min(1, dt * 10));
      rt.vy = import_phaser.default.Math.Linear(rt.vy, iy * baseSpeed, Math.min(1, dt * 10));
      let nx = import_phaser.default.Math.Clamp(rt.x + rt.vx * dt, 58, WORLD_WIDTH - 58);
      let ny = import_phaser.default.Math.Clamp(rt.y + rt.vy * dt, 78, WORLD_HEIGHT - 78);
      if (stage.habitat === "pond" && nx > POND_MAX_X + 25) {
        nx = POND_MAX_X + 25;
        rt.vx = -30;
      } else if (stage.habitat === "meadow" && nx < MEADOW_MIN_X - 25) {
        nx = MEADOW_MIN_X - 25;
        rt.vx = 30;
      }
      rt.x = nx;
      rt.y = ny;
    }
    updateCreaturesState(dt) {
      const t = this.time.now * 5e-3;
      const speedMult = this.magnifyingGlass ? 2 : 1;
      for (const id of SPECIES_ORDER) {
        const rt = this.creatures[id];
        const cfg = SPECIES_CONFIGS[id];
        const stage = cfg.stages[rt.stageIndex];
        const sprite = this.creatureSprites.get(id);
        const shadow = this.creatureShadows.get(id);
        const label = this.creatureLabels.get(id);
        if (stage.isPupa && rt.metamorphosingTimer > 0) {
          rt.metamorphosingTimer -= dt * speedMult;
          sprite.setAngle(Math.sin(t * 2.5) * 6);
          if (rt.metamorphosingTimer <= 0) {
            this.advanceStage(id);
          }
        }
        if (id !== this.activeSpecies && rt.isAdult) {
          rt.x = import_phaser.default.Math.Clamp(rt.x + Math.cos(t * 0.35 + cfg.startPos.x) * 28 * dt, 90, WORLD_WIDTH - 90);
          rt.y = import_phaser.default.Math.Clamp(rt.y + Math.sin(t * 0.42 + cfg.startPos.y) * 24 * dt, 100, WORLD_HEIGHT - 100);
        }
        const bob = stage.isAdult ? Math.sin(t * 2.2) * 4 : Math.sin(t * 1.4) * 1.5;
        sprite.setPosition(rt.x, rt.y + bob);
        shadow.setPosition(rt.x, rt.y + (stage.isAdult ? 26 : 16));
        label.setPosition(rt.x, rt.y + 38);
        const speed = Math.hypot(rt.vx, rt.vy);
        if (speed > 18 && !stage.isPupa && !stage.isEgg) {
          const offset = HEADING_OFFSETS[stage.spriteKey] ?? 0;
          const targetRot = Math.atan2(rt.vy, rt.vx) + offset;
          sprite.rotation = import_phaser.default.Math.Angle.RotateTo(sprite.rotation, targetRot, dt * 8);
        }
        if (rt.stunTimer > 0) {
          sprite.setTint(16763305);
        } else {
          sprite.clearTint();
        }
        if (stage.foodNeeded && rt.foodCollected < stage.foodCount) {
          label.setText(`${cfg.shortName}: ${rt.foodCollected}/${stage.foodCount}`);
        } else if (stage.shelterNeeded === "branch") {
          label.setText(`${cfg.shortName}: Find Branch!`);
        } else if (stage.shelterNeeded === "reeds") {
          label.setText(`${cfg.shortName}: Climb Reeds!`);
        } else if (stage.shelterNeeded === "shoreline") {
          label.setText(`${cfg.shortName}: Hop to Shore!`);
        } else {
          label.setText(`${cfg.shortName}: ${stage.label}`);
        }
        if (id === this.activeSpecies) {
          this.selectionRing.setPosition(rt.x, rt.y);
          this.selectionRing.setScale(1 + Math.sin(t * 1.6) * 0.07);
        }
      }
      this.checkActiveInteractions();
    }
    checkActiveInteractions() {
      const id = this.activeSpecies;
      const rt = this.creatures[id];
      const cfg = SPECIES_CONFIGS[id];
      const stage = cfg.stages[rt.stageIndex];
      const forageRadius = this.magnifyingGlass ? 64 : 48;
      if (stage.foodNeeded && rt.foodCollected < stage.foodCount) {
        const revealHidden = this.unlockedBadges.size > 0 || this.magnifyingGlass;
        for (let i = this.foods.length - 1; i >= 0; i--) {
          const f = this.foods[i];
          if (f.kind !== stage.foodNeeded) continue;
          if (f.hidden && !revealHidden) continue;
          if (import_phaser.default.Math.Distance.Between(rt.x, rt.y, f.x, f.y) <= forageRadius) {
            rt.foodCollected += 1;
            this.score += f.hidden ? 90 : 50;
            meadowAudio.playSfx(f.kind === "algae" || f.kind === "pond_bug" ? "splash" : "nibble", 0.55);
            this.spawnRipple(f.x, f.y, 16769126);
            f.sprite.destroy();
            f.glow.destroy();
            this.foods.splice(i, 1);
            const respawnKind = f.kind;
            const wasHidden = f.hidden;
            this.time.delayedCall(3500, () => {
              if (this.scene.isActive()) this.spawnFood(respawnKind, wasHidden);
            });
            if (rt.foodCollected >= stage.foodCount && stage.shelterNeeded === "none") {
              this.advanceStage(id);
            } else {
              this.bridge?.onHudSync();
            }
            break;
          }
        }
      }
      if (rt.foodCollected >= stage.foodCount) {
        if (stage.shelterNeeded === "branch") {
          for (const b of SHELTER_SPOTS.branches) {
            if (import_phaser.default.Math.Distance.Between(rt.x, rt.y, b.x, b.y) < 76) {
              rt.x = b.x;
              rt.y = b.y + 16;
              this.advanceStage(id);
              break;
            }
          }
        } else if (stage.shelterNeeded === "reeds") {
          for (const r of SHELTER_SPOTS.reeds) {
            if (import_phaser.default.Math.Distance.Between(rt.x, rt.y, r.x, r.y) < 76) {
              this.advanceStage(id);
              break;
            }
          }
        } else if (stage.shelterNeeded === "shoreline") {
          if (rt.x >= SHORE_MIN_X && rt.x <= SHORE_MAX_X) {
            this.advanceStage(id);
          }
        }
      }
      const deck = SHELTER_SPOTS.observationDeck;
      if (this.deckCooldown <= 0 && !this.rareMoth.active && import_phaser.default.Math.Distance.Between(rt.x, rt.y, deck.x, deck.y) < 82) {
        this.deckCooldown = 22;
        this.spawnRareMoth();
      }
      if (this.rareMoth.active && !this.rareMoth.captured && import_phaser.default.Math.Distance.Between(rt.x, rt.y, this.rareMoth.x, this.rareMoth.y) < 68) {
        this.rareMoth.captured = true;
        this.rareMoth.active = false;
        this.rareMoth.sprite.setVisible(false);
        this.rareMoth.glow.setVisible(false);
        this.score += 250;
        this.rareSightings.add("Luna Moth");
        this.unlockBadge("rare_sighting");
        this.bridge?.onRareSighting("Luna Moth");
        this.bridge?.onToast("Rare Luna Moth sketched in Field Journal! (+250 pts)", 3e3);
        this.playMetamorphosisEffect(this.rareMoth.x, this.rareMoth.y, "#9be5b4");
      }
    }
    spawnRareMoth() {
      this.rareMoth.active = true;
      this.rareMoth.captured = false;
      this.rareMoth.x = 120;
      this.rareMoth.y = import_phaser.default.Math.Between(220, 760);
      this.rareMoth.vx = 95;
      this.rareMoth.vy = 0;
      this.rareMoth.sprite.setPosition(this.rareMoth.x, this.rareMoth.y).setVisible(true);
      this.rareMoth.glow.setPosition(this.rareMoth.x, this.rareMoth.y).setVisible(true);
      meadowAudio.playSfx("badge", 0.5);
      this.bridge?.onToast("Observation Deck: A rare Luna Moth is gliding across the meadow!", 3e3);
    }
    updateRareMoth(dt) {
      if (!this.rareMoth.active) return;
      this.rareMoth.x += this.rareMoth.vx * dt;
      this.rareMoth.y += Math.sin(this.time.now * 4e-3) * 58 * dt;
      this.rareMoth.sprite.setPosition(this.rareMoth.x, this.rareMoth.y);
      this.rareMoth.glow.setPosition(this.rareMoth.x, this.rareMoth.y);
      if (this.rareMoth.x > WORLD_WIDTH + 80) {
        this.rareMoth.active = false;
        this.rareMoth.sprite.setVisible(false);
        this.rareMoth.glow.setVisible(false);
      }
    }
    updateCuriousFrogs(dt) {
      const activeRt = this.creatures[this.activeSpecies];
      const activeStage = SPECIES_CONFIGS[this.activeSpecies].stages[activeRt.stageIndex];
      for (const frog of this.curiousFrogs) {
        frog.timer -= dt;
        if (frog.state === "idle") {
          if (frog.timer <= 0) {
            frog.state = "telegraph";
            frog.timer = 0.75;
            frog.leapStartX = frog.x;
            frog.leapStartY = frog.y;
            frog.targetX = import_phaser.default.Math.Clamp(frog.x + import_phaser.default.Math.Between(-210, 210), 420, 1180);
            frog.targetY = import_phaser.default.Math.Clamp(frog.y + import_phaser.default.Math.Between(-180, 180), 150, WORLD_HEIGHT - 150);
            frog.sprite.rotation = Math.atan2(frog.targetY - frog.y, frog.targetX - frog.x);
            frog.ring.setPosition(frog.targetX, frog.targetY).setVisible(true);
          }
        } else if (frog.state === "telegraph") {
          frog.ring.setScale(0.75 + Math.sin(this.time.now * 0.02) * 0.15);
          if (frog.timer <= 0) {
            frog.state = "leaping";
            frog.leapProgress = 0;
            if (this.isPlaying) meadowAudio.playSfx("frog_leap", 0.35);
          }
        } else if (frog.state === "leaping") {
          frog.leapProgress += dt * 1.65;
          const p = Math.min(1, frog.leapProgress);
          frog.x = import_phaser.default.Math.Linear(frog.leapStartX, frog.targetX, p);
          frog.y = import_phaser.default.Math.Linear(frog.leapStartY, frog.targetY, p);
          const arc = Math.sin(p * Math.PI) * 38;
          frog.sprite.setPosition(frog.x, frog.y - arc);
          frog.sprite.setScale(0.32 + Math.sin(p * Math.PI) * 0.07);
          frog.shadow.setPosition(frog.x, frog.y + 20);
          if (p >= 1) {
            frog.state = "idle";
            frog.timer = 2.4 + Math.random() * 1.8;
            frog.ring.setVisible(false);
            frog.sprite.setScale(0.32);
            if (this.isPlaying) {
              this.spawnRipple(frog.x, frog.y, 14205854);
            }
          }
        }
        if (this.isPlaying && !activeStage.isAdult && !activeStage.isPupa && activeRt.stunTimer <= 0 && import_phaser.default.Math.Distance.Between(activeRt.x, activeRt.y, frog.x, frog.y) < 52) {
          activeRt.stunTimer = 0.85;
          const pushAng = Math.atan2(activeRt.y - frog.y, activeRt.x - frog.x);
          activeRt.x = import_phaser.default.Math.Clamp(activeRt.x + Math.cos(pushAng) * 58, 60, WORLD_WIDTH - 60);
          activeRt.y = import_phaser.default.Math.Clamp(activeRt.y + Math.sin(pushAng) * 58, 80, WORLD_HEIGHT - 80);
          this.pointerTarget = null;
          meadowAudio.playSfx("frog_leap", 0.5);
          this.bridge?.onToast("Startled by a curious bullfrog! Sneak around its leap ring.", 2e3);
        }
      }
    }
    updateFoodVisuals(dt) {
      const revealHidden = this.unlockedBadges.size > 0 || this.magnifyingGlass;
      const t = this.time.now * 3e-3;
      for (let i = this.foods.length - 1; i >= 0; i--) {
        const f = this.foods[i];
        if (f.washingAway) {
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          f.sprite.setPosition(f.x, f.y).setAlpha(Math.max(0, f.sprite.alpha - dt * 0.32));
          f.glow.setPosition(f.x, f.y).setAlpha(0);
          if (f.sprite.alpha <= 0.05 || f.x < -40) {
            f.sprite.destroy();
            f.glow.destroy();
            this.foods.splice(i, 1);
          }
          continue;
        }
        const bob = Math.sin(t + f.bobPhase) * 2.5;
        f.sprite.setPosition(f.x, f.y + bob);
        f.glow.setPosition(f.x, f.y + bob);
        if (f.hidden) {
          if (revealHidden) {
            f.sprite.setAlpha(0.95);
            f.glow.setAlpha(0.38 + Math.sin(t * 2 + f.bobPhase) * 0.16);
            f.glow.setScale(1.15);
          } else {
            f.sprite.setAlpha(0.24);
            f.glow.setAlpha(0.06);
          }
        } else {
          f.glow.setAlpha(0.12 + Math.sin(t + f.bobPhase) * 0.06);
        }
      }
    }
    updateShelterBeacon() {
      const rt = this.creatures[this.activeSpecies];
      const stage = SPECIES_CONFIGS[this.activeSpecies].stages[rt.stageIndex];
      if (rt.foodCollected >= stage.foodCount && stage.shelterNeeded === "branch") {
        const spot = SHELTER_SPOTS.branches[0];
        this.beaconRing.setPosition(spot.x, spot.y).setVisible(true);
        this.beaconRing.setScale(1 + Math.sin(this.time.now * 7e-3) * 0.14);
      } else if (rt.foodCollected >= stage.foodCount && stage.shelterNeeded === "reeds") {
        const spot = SHELTER_SPOTS.reeds[0];
        this.beaconRing.setPosition(spot.x, spot.y).setVisible(true);
        this.beaconRing.setScale(1 + Math.sin(this.time.now * 7e-3) * 0.14);
      } else {
        this.beaconRing.setVisible(false);
      }
    }
    updateWeatherOverlay(dt) {
      const w = this.scale.width;
      const h = this.scale.height;
      this.weatherOverlay.clear();
      const prog = this.getSeasonProgress();
      if (prog > 0.65) {
        const autumnAlpha = Math.min(0.14, (prog - 0.65) * 0.4);
        this.weatherOverlay.fillStyle(prog > 0.9 ? 11195637 : 14916932, autumnAlpha);
        this.weatherOverlay.fillRect(0, 0, w, h);
      }
      if (this.rainTimer > 0) {
        this.weatherOverlay.fillStyle(2839656, 0.14);
        this.weatherOverlay.fillRect(0, 0, w, h);
        this.weatherOverlay.lineStyle(2, 14217727, 0.65);
        for (const drop of this.rainDrops) {
          drop.x -= drop.speed * 0.25 * dt;
          drop.y += drop.speed * dt;
          if (drop.y > h + 20) {
            drop.y = -20;
            drop.x = Math.random() * (w + 160);
          }
          this.weatherOverlay.lineBetween(drop.x, drop.y, drop.x - drop.len * 0.25, drop.y + drop.len);
        }
      }
      if (this.mirrorTimer > 0) {
        const pulse = 0.22 + Math.sin(this.time.now * 0.01) * 0.08;
        this.weatherOverlay.lineStyle(12, 13211381, pulse);
        this.weatherOverlay.strokeRect(6, 6, w - 12, h - 12);
      }
      this.lensOverlay.clear();
      if (this.magnifyingGlass) {
        const r = Math.min(w, h) * 0.44;
        this.lensOverlay.lineStyle(6, 13210427, 0.55);
        this.lensOverlay.strokeCircle(w / 2, h / 2, r);
        this.lensOverlay.lineStyle(2, 16774084, 0.4);
        this.lensOverlay.strokeCircle(w / 2, h / 2, r - 6);
      }
    }
  };

  // src/scenes/WinterScrambleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var WinterScrambleScene = class extends import_phaser2.default.Scene {
    initData;
    bgTile;
    player;
    hazards = [];
    elapsed = 0;
    duration = 12;
    // concise, breezy 12-second frost scramble to sanctuary
    bonusScore = 0;
    targetY = 360;
    pointerActive = false;
    cursors;
    wasd;
    spawnTimer = 0.6;
    invulnTimer = 0;
    finished = false;
    resizeHandler;
    constructor() {
      super({ key: "WinterScrambleScene" });
    }
    init(data) {
      this.initData = data;
      this.elapsed = 0;
      this.bonusScore = 0;
      this.hazards = [];
      this.spawnTimer = 0.6;
      this.invulnTimer = 0;
      this.finished = false;
      this.pointerActive = false;
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgTile = this.add.tileSprite(w / 2, h / 2, w, h, "frost_scramble").setDepth(0);
      const scaleY = h / 1024;
      this.bgTile.setTileScale(scaleY, scaleY);
      const spriteKey = this.initData.speciesId === "monarch" ? "monarch_adult" : this.initData.speciesId === "dragonfly" ? "dragonfly_adult" : this.initData.speciesId === "grasshopper" ? "grasshopper_adult" : "frog_adult";
      this.targetY = h * 0.52;
      this.player = this.add.image(w * 0.2, this.targetY, spriteKey).setScale(0.32).setDepth(10);
      if (spriteKey === "monarch_adult") {
        this.player.setRotation(Math.PI / 2);
      }
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
          W: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.W),
          S: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.S)
        };
      }
      this.input.on("pointerdown", (p) => {
        this.pointerActive = true;
        this.targetY = p.y;
      });
      this.input.on("pointermove", (p) => {
        if (this.pointerActive) this.targetY = p.y;
      });
      this.input.on("pointerup", () => {
        this.pointerActive = false;
      });
      this.resizeHandler = () => {
        const nw = this.scale.width;
        const nh = this.scale.height;
        this.bgTile.setPosition(nw / 2, nh / 2).setSize(nw, nh);
        const sy = nh / 1024;
        this.bgTile.setTileScale(sy, sy);
        this.player.x = nw * 0.2;
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (this.finished) return;
      const w = this.scale.width;
      const h = this.scale.height;
      this.elapsed += dt;
      this.bgTile.tilePositionX += 240 * dt;
      let dy = 0;
      if (this.cursors?.up?.isDown || this.wasd?.W?.isDown) dy -= 1;
      if (this.cursors?.down?.isDown || this.wasd?.S?.isDown) dy += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const pad of pads) {
        if (pad && Math.abs(pad.axes[1] ?? 0) > 0.2) {
          dy += pad.axes[1];
          break;
        }
      }
      if (Math.abs(dy) > 0.05) {
        this.targetY = import_phaser2.default.Math.Clamp(this.player.y + dy * 340 * dt, 90, h - 80);
      }
      this.player.y = import_phaser2.default.Math.Linear(this.player.y, import_phaser2.default.Math.Clamp(this.targetY, 90, h - 80), Math.min(1, dt * 10));
      if (this.invulnTimer > 0) {
        this.invulnTimer -= dt;
        this.player.setAlpha(Math.sin(this.time.now * 0.03) > 0 ? 0.5 : 1);
      } else {
        this.player.setAlpha(1);
      }
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnTimer = 0.72;
        const isSunbeam = Math.random() < 0.45;
        const y = import_phaser2.default.Math.Between(110, Math.max(150, h - 100));
        if (isSunbeam) {
          const orb = this.add.circle(w + 40, y, 20, 16769126, 0.85).setDepth(8);
          orb.setStrokeStyle(3, 16775382, 0.95);
          this.hazards.push({ sprite: orb, x: w + 40, y, vx: -280, vy: 0, isSunbeam: true, radius: 24 });
        } else {
          const frog = this.add.image(w + 50, y, "curious_frog").setScale(0.28).setFlipX(true).setDepth(9);
          this.hazards.push({
            sprite: frog,
            x: w + 50,
            y,
            vx: -310,
            vy: (Math.random() - 0.5) * 70,
            isSunbeam: false,
            radius: 32
          });
        }
      }
      for (let i = this.hazards.length - 1; i >= 0; i--) {
        const hz = this.hazards[i];
        hz.x += hz.vx * dt;
        hz.y = import_phaser2.default.Math.Clamp(hz.y + hz.vy * dt, 95, h - 85);
        hz.sprite.setPosition(hz.x, hz.y);
        if (import_phaser2.default.Math.Distance.Between(this.player.x, this.player.y, hz.x, hz.y) < hz.radius + 26) {
          if (hz.isSunbeam) {
            this.bonusScore += 60;
            meadowAudio.playSfx("nibble", 0.5);
            hz.sprite.destroy();
            this.hazards.splice(i, 1);
            continue;
          } else if (this.invulnTimer <= 0) {
            this.invulnTimer = 0.9;
            meadowAudio.playSfx("frog_leap", 0.45);
          }
        }
        if (hz.x < -80) {
          hz.sprite.destroy();
          this.hazards.splice(i, 1);
        }
      }
      if (this.elapsed >= this.duration) {
        this.finished = true;
        meadowAudio.playSfx("metamorphosis", 0.6);
        this.initData.onFinish(this.bonusScore, true);
      }
    }
  };

  // src/ui.ts
  var MeadowUI = class {
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.buildCreatureDock();
      this.bindEvents();
      this.updateDeviceControlCopy();
    }
    callbacks;
    hudLayer = document.getElementById("hud-layer");
    titleOverlay = document.getElementById("title-overlay");
    journalOverlay = document.getElementById("journal-overlay");
    summaryOverlay = document.getElementById("summary-overlay");
    seasonEl = document.getElementById("hud-season");
    seasonBarEl = document.getElementById("hud-season-bar");
    scoreEl = document.getElementById("hud-score");
    objTitleEl = document.getElementById("hud-objective-title");
    objSubEl = document.getElementById("hud-objective-sub");
    badgeCountEl = document.getElementById("hud-badge-count");
    dockEl = document.getElementById("creature-dock");
    toastEl = document.getElementById("event-toast");
    magnifyBtn = document.getElementById("btn-magnify");
    journalBtn = document.getElementById("btn-journal");
    muteBtn = document.getElementById("btn-mute");
    muteLabel = document.getElementById("mute-label");
    startBtn = document.getElementById("btn-start");
    closeJournalBtn = document.getElementById("btn-close-journal");
    nextSeasonBtn = document.getElementById("btn-next-season");
    summaryJournalBtn = document.getElementById("btn-summary-journal");
    titleControlsEl = document.getElementById("title-controls");
    toastTimeout = null;
    slotEls = /* @__PURE__ */ new Map();
    lastHudSnapshot = null;
    updateDeviceControlCopy() {
      const isTouch = window.matchMedia?.("(pointer: coarse)")?.matches;
      if (isTouch) {
        this.titleControlsEl.textContent = "Tap or drag to guide \u2022 Tap creatures below to switch \u2022 Use Zoom & Journal";
      }
    }
    buildCreatureDock() {
      this.dockEl.innerHTML = "";
      for (const id of SPECIES_ORDER) {
        const cfg = SPECIES_CONFIGS[id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "creature-slot";
        btn.dataset.species = id;
        btn.innerHTML = `
        <span class="slot-name">${cfg.shortName}</span>
        <span class="slot-stage">${cfg.stages[0].label}</span>
        <span class="slot-dots"></span>
      `;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.callbacks.onSelectSpecies(id);
        });
        this.dockEl.appendChild(btn);
        this.slotEls.set(id, btn);
      }
    }
    bindEvents() {
      this.startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onStart();
      });
      this.titleOverlay.addEventListener("click", () => {
        this.callbacks.onStart();
      });
      this.magnifyBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onToggleMagnify();
      });
      this.journalBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.openJournal();
      });
      this.closeJournalBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.closeJournal();
      });
      this.muteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const muted = this.callbacks.onToggleMute();
        this.muteLabel.textContent = muted ? "Muted" : "SFX";
        this.muteBtn.classList.toggle("active", muted);
      });
      this.nextSeasonBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onNextSeason();
      });
      this.summaryJournalBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.openJournal();
      });
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudLayer.classList.add("hidden");
      this.journalOverlay.classList.add("hidden");
      this.summaryOverlay.classList.add("hidden");
    }
    showHud() {
      this.titleOverlay.classList.add("hidden");
      this.summaryOverlay.classList.add("hidden");
      this.journalOverlay.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
    }
    showScrambleHud(title, subtitle) {
      this.titleOverlay.classList.add("hidden");
      this.summaryOverlay.classList.add("hidden");
      this.journalOverlay.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
      this.seasonEl.textContent = "First Frost";
      this.seasonBarEl.style.width = "100%";
      this.objTitleEl.textContent = title;
      this.objSubEl.textContent = subtitle;
      this.dockEl.style.visibility = "hidden";
    }
    restoreMeadowDock() {
      this.dockEl.style.visibility = "visible";
    }
    updateHud(data) {
      this.lastHudSnapshot = data;
      this.seasonEl.textContent = data.season;
      const pct = Math.max(0, Math.min(100, Math.round(data.seasonProgress * 100)));
      this.seasonBarEl.style.width = `${pct}%`;
      this.scoreEl.textContent = `${data.score} pts`;
      this.badgeCountEl.textContent = `${data.unlockedBadges.length}/${BADGES.length}`;
      this.magnifyBtn.classList.toggle("active", data.magnifyingGlass);
      const activeCfg = SPECIES_CONFIGS[data.activeSpecies];
      const activeRt = data.creatures[data.activeSpecies];
      const stage = activeCfg.stages[activeRt.stageIndex];
      this.objTitleEl.textContent = `${activeCfg.name} \u2014 ${stage.label} (${activeCfg.metamorphosisLabel})`;
      if (stage.foodNeeded && activeRt.foodCollected < stage.foodCount) {
        const foodLabel = stage.foodNeeded === "milkweed" ? "Milkweed Leaves" : stage.foodNeeded === "algae" ? "Aquatic Algae" : stage.foodNeeded === "pond_bug" ? "Pond Bugs" : "Meadow Clovers";
        this.objSubEl.textContent = `Forage ${activeRt.foodCollected}/${stage.foodCount} ${foodLabel}`;
      } else if (stage.shelterNeeded === "branch") {
        this.objSubEl.textContent = "Climb a Chrysalis Branch in the Meadow to pupate!";
      } else if (stage.shelterNeeded === "reeds") {
        this.objSubEl.textContent = "Climb Pond Reeds along the shore to molt into an Adult!";
      } else if (stage.shelterNeeded === "shoreline") {
        this.objSubEl.textContent = "Hop onto the Shoreline to complete lung development!";
      } else {
        this.objSubEl.textContent = stage.instruction;
      }
      for (const id of SPECIES_ORDER) {
        const btn = this.slotEls.get(id);
        if (!btn) continue;
        const cfg = SPECIES_CONFIGS[id];
        const rt = data.creatures[id];
        const st = cfg.stages[rt.stageIndex];
        btn.classList.toggle("selected", id === data.activeSpecies);
        btn.classList.toggle("done", rt.isAdult);
        const stageSpan = btn.querySelector(".slot-stage");
        stageSpan.textContent = rt.isAdult ? "Adult \u2713" : st.label;
        const dotsWrap = btn.querySelector(".slot-dots");
        if (dotsWrap.childElementCount !== cfg.stages.length) {
          dotsWrap.innerHTML = cfg.stages.map(() => '<span class="slot-dot"></span>').join("");
        }
        const dots = dotsWrap.children;
        for (let i = 0; i < dots.length; i++) {
          dots[i].classList.toggle("filled", i <= rt.stageIndex);
        }
      }
    }
    showToast(message, durationMs = 2600) {
      this.toastEl.textContent = message;
      this.toastEl.classList.add("visible");
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.toastEl.classList.remove("visible");
        this.toastTimeout = null;
      }, durationMs);
    }
    openJournal() {
      const data = this.lastHudSnapshot;
      const badgesWrap = document.getElementById("journal-badges");
      const entriesWrap = document.getElementById("journal-entries");
      const rareWrap = document.getElementById("journal-rare");
      const unlocked = new Set(data?.unlockedBadges ?? []);
      badgesWrap.innerHTML = BADGES.map(
        (b) => `<span class="badge-chip ${unlocked.has(b.id) ? "unlocked" : ""}" title="${b.description}">${unlocked.has(b.id) ? "\u2605 " : "\u25CB "}${b.name}</span>`
      ).join("");
      entriesWrap.innerHTML = SPECIES_ORDER.map((id) => {
        const cfg = SPECIES_CONFIGS[id];
        const rt = data?.creatures[id];
        const stageIdx = rt ? rt.stageIndex : 0;
        const stage = cfg.stages[stageIdx];
        const chain = cfg.stages.map((s, idx) => idx <= stageIdx ? `<b>${s.label}</b>` : s.label).join(" \u2192 ");
        return `
        <div class="journal-entry">
          <h4>${cfg.name}</h4>
          <span class="journal-tag">${cfg.metamorphosisLabel}</span>
          <p style="margin-bottom:4px;">${chain}</p>
          <p>${stage.journalNote}</p>
        </div>
      `;
      }).join("");
      const sightings = data?.rareSightings ?? [];
      rareWrap.innerHTML = sightings.length > 0 ? `<strong>Observation Deck Sightings:</strong> ${sightings.join(", ")} (Hidden food shimmer active!)` : `<strong>Observation Deck:</strong> Visit the wooden pondside deck to attract rare wandering species!`;
      this.journalOverlay.classList.remove("hidden");
      this.callbacks.onToggleJournal(true);
    }
    closeJournal() {
      this.journalOverlay.classList.add("hidden");
      this.callbacks.onToggleJournal(false);
    }
    showSummary(opts) {
      this.hudLayer.classList.add("hidden");
      this.journalOverlay.classList.add("hidden");
      document.getElementById("summary-eyebrow").textContent = opts.eyebrow;
      document.getElementById("summary-title").textContent = opts.title;
      document.getElementById("summary-body").textContent = opts.body;
      const unlocked = new Set(opts.unlockedBadges);
      document.getElementById("summary-badges").innerHTML = BADGES.map(
        (b) => `<span class="badge-chip ${unlocked.has(b.id) ? "unlocked" : ""}">${unlocked.has(b.id) ? "\u2605 " : "\u25CB "}${b.name}</span>`
      ).join("");
      this.summaryOverlay.classList.remove("hidden");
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser3.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser3.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
    }
    hideTouchGamepad();
    let screenState = "title";
    const persistent = await loadPersistentSave();
    const meadowScene = new MeadowScene();
    const winterScene = new WinterScrambleScene();
    for (const b of persistent.unlockedBadges) meadowScene.unlockedBadges.add(b);
    for (const r of persistent.rareSightings) meadowScene.rareSightings.add(r);
    const persistNow = () => {
      persistent.bestScore = Math.max(persistent.bestScore, meadowScene.score);
      persistent.unlockedBadges = Array.from(meadowScene.unlockedBadges);
      persistent.rareSightings = Array.from(meadowScene.rareSightings);
      savePersistentSave(persistent);
    };
    registerAutoSave(() => {
      persistent.bestScore = Math.max(persistent.bestScore, meadowScene.score);
      persistent.unlockedBadges = Array.from(meadowScene.unlockedBadges);
      persistent.rareSightings = Array.from(meadowScene.rareSightings);
      return persistent;
    });
    const ui = new MeadowUI({
      onStart: () => {
        if (screenState !== "title") return;
        screenState = "playing";
        ui.showHud();
        ui.restoreMeadowDock();
        meadowScene.startSeason();
        syncWindowGame();
      },
      onSelectSpecies: (id) => {
        if (screenState !== "playing") return;
        meadowScene.selectSpecies(id);
        syncWindowGame();
      },
      onToggleMagnify: () => {
        if (screenState !== "playing") return;
        meadowScene.toggleMagnifyingGlass();
        syncWindowGame();
      },
      onToggleJournal: (open) => {
        meadowScene.isPaused = open;
        meadowAudio.playSfx("ui", 0.45);
      },
      onToggleMute: () => meadowAudio.toggleMute(),
      onNextSeason: () => {
        meadowAudio.playSfx("ui", 0.5);
        screenState = "playing";
        ui.showHud();
        ui.restoreMeadowDock();
        if (game.scene.isActive("WinterScrambleScene")) {
          game.scene.stop("WinterScrambleScene");
        }
        game.scene.start("MeadowScene");
        meadowScene.events.once("create", () => {
          for (const b of persistent.unlockedBadges) meadowScene.unlockedBadges.add(b);
          for (const r of persistent.rareSightings) meadowScene.rareSightings.add(r);
          meadowScene.startSeason();
          syncWindowGame();
        });
      }
    });
    meadowScene.bridge = {
      onHudSync: () => {
        if (screenState === "playing") {
          ui.updateHud({
            season: meadowScene.getSeasonName(),
            seasonProgress: meadowScene.getSeasonProgress(),
            score: meadowScene.score,
            activeSpecies: meadowScene.activeSpecies,
            creatures: meadowScene.creatures,
            magnifyingGlass: meadowScene.magnifyingGlass,
            unlockedBadges: Array.from(meadowScene.unlockedBadges),
            rareSightings: Array.from(meadowScene.rareSightings)
          });
        }
        syncWindowGame();
      },
      onToast: (msg, durationMs) => ui.showToast(msg, durationMs),
      onBadgeUnlock: () => {
        persistNow();
        syncWindowGame();
      },
      onRareSighting: () => {
        persistNow();
        syncWindowGame();
      },
      onWinterArrive: (completedEarly, baseScore) => {
        const adults = meadowScene.getAdultsCompletedCount();
        screenState = "scramble";
        persistNow();
        ui.showScrambleHud(
          "First Frost Scramble!",
          "Guide your adult creature to the Winter Sanctuary \u2014 gather warm sunbeams & dodge bullfrogs!"
        );
        meadowScene.scene.pause();
        meadowScene.scene.launch("WinterScrambleScene", {
          speciesId: meadowScene.activeSpecies,
          adultsCompleted: adults,
          baseScore,
          completedEarly,
          onFinish: (bonusScore) => {
            const totalScore = baseScore + bonusScore;
            meadowScene.score = totalScore;
            persistent.seasonsCompleted += 1;
            persistNow();
            screenState = "gameover";
            game.scene.stop("WinterScrambleScene");
            ui.showSummary({
              eyebrow: completedEarly ? "Finished Before First Frost!" : "Winter Sanctuary Reached",
              title: `${adults}/4 Life Cycles Completed`,
              body: completedEarly ? `Every creature completed metamorphosis before frost arrived and rested safely until spring! Total Score: ${totalScore} pts (Best: ${persistent.bestScore} pts).` : `${adults} creature(s) completed metamorphosis and rested safely without penalty, while the remaining adults scrambled to sanctuary! Total Score: ${totalScore} pts.`,
              unlockedBadges: Array.from(meadowScene.unlockedBadges)
            });
            syncWindowGame();
          }
        });
        syncWindowGame();
      }
    };
    const game = new import_phaser3.default.Game({
      type: import_phaser3.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2f5d50",
      scale: {
        mode: import_phaser3.default.Scale.RESIZE,
        autoCenter: import_phaser3.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [meadowScene, winterScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      meadowScene.isPaused = true;
    });
    game.canvas?.addEventListener("webglcontextrestored", () => {
      meadowScene.isPaused = false;
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "j" || e.key === "J") {
        if (screenState === "playing") {
          if (meadowScene.isPaused) {
            ui.closeJournal();
          } else {
            ui.openJournal();
          }
        }
      }
    });
    const syncWindowGame = () => {
      const rt = meadowScene.creatures[meadowScene.activeSpecies];
      const stageLabel = rt ? SPECIES_CONFIGS[meadowScene.activeSpecies].stages[rt.stageIndex]?.label ?? "Egg" : "Egg";
      if (window.game) {
        window.game.state = {
          screen: screenState,
          score: meadowScene.score,
          lives: 4,
          season: meadowScene.getSeasonName(),
          seasonProgress: Number(meadowScene.getSeasonProgress().toFixed(3)),
          activeSpecies: meadowScene.activeSpecies,
          adultsCompleted: meadowScene.getAdultsCompletedCount(),
          magnifyingGlass: meadowScene.magnifyingGlass,
          mirrorActive: meadowScene.mirrorTimer > 0,
          rainActive: meadowScene.rainTimer > 0,
          badgesUnlocked: meadowScene.unlockedBadges.size,
          player: {
            x: Math.round(rt?.x ?? 0),
            y: Math.round(rt?.y ?? 0),
            stage: stageLabel,
            species: meadowScene.activeSpecies
          }
        };
      }
    };
    window.game = {
      state: {
        screen: "title",
        score: 0,
        lives: 4,
        season: "Spring",
        seasonProgress: 0,
        activeSpecies: "monarch",
        adultsCompleted: 0,
        magnifyingGlass: false,
        mirrorActive: false,
        rainActive: false,
        badgesUnlocked: persistent.unlockedBadges.length,
        player: { x: 1120, y: 420, stage: "Egg", species: "monarch" }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          if (screenState === "playing") {
            meadowScene.stepSimulation(dt);
          } else if (screenState === "scramble") {
            winterScene.stepSimulation(dt);
          }
        }
        syncWindowGame();
      },
      pause() {
        meadowScene.isPaused = true;
      },
      resume() {
        meadowScene.isPaused = false;
      },
      startGame() {
        if (screenState === "title") {
          screenState = "playing";
          ui.showHud();
          ui.restoreMeadowDock();
          meadowScene.startSeason();
          syncWindowGame();
        }
      },
      triggerWinter() {
        if (screenState === "playing") {
          meadowScene.seasonElapsed = meadowScene.seasonDuration;
          meadowScene.stepSimulation(0.05);
        }
      }
    };
    ui.showTitle();
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUJPejRvNC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZ2FtZURhdGEudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zY2VuZXMvTWVhZG93U2NlbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9XaW50ZXJTY3JhbWJsZVNjZW5lLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBtZWFkb3dBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgU1BFQ0lFU19DT05GSUdTIH0gZnJvbSAnLi9nYW1lRGF0YSc7XG5pbXBvcnQgeyBoaWRlVG91Y2hHYW1lcGFkLCBsb2FkUGVyc2lzdGVudFNhdmUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVQZXJzaXN0ZW50U2F2ZSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgTWVhZG93U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9NZWFkb3dTY2VuZSc7XG5pbXBvcnQgeyBXaW50ZXJTY3JhbWJsZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvV2ludGVyU2NyYW1ibGVTY2VuZSc7XG5pbXBvcnQgeyBQZXJzaXN0ZW50U2F2ZSwgU2NyZWVuU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuaW1wb3J0IHsgTWVhZG93VUkgfSBmcm9tICcuL3VpJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKGs6IHN0cmluZykgPT4gYW55IH0gfSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW2RvY3VtZW50LmZvbnRzLnJlYWR5LCBuZXcgUHJvbWlzZSgocikgPT4gc2V0VGltZW91dChyLCA4MDApKV0pO1xuICB9XG5cbiAgaGlkZVRvdWNoR2FtZXBhZCgpO1xuXG4gIGxldCBzY3JlZW5TdGF0ZTogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBjb25zdCBwZXJzaXN0ZW50OiBQZXJzaXN0ZW50U2F2ZSA9IGF3YWl0IGxvYWRQZXJzaXN0ZW50U2F2ZSgpO1xuXG4gIGNvbnN0IG1lYWRvd1NjZW5lID0gbmV3IE1lYWRvd1NjZW5lKCk7XG4gIGNvbnN0IHdpbnRlclNjZW5lID0gbmV3IFdpbnRlclNjcmFtYmxlU2NlbmUoKTtcblxuICAvLyBIeWRyYXRlIHBlcnNpc3RlbnQgdW5sb2NrcyBpbnRvIHNjZW5lXG4gIGZvciAoY29uc3QgYiBvZiBwZXJzaXN0ZW50LnVubG9ja2VkQmFkZ2VzKSBtZWFkb3dTY2VuZS51bmxvY2tlZEJhZGdlcy5hZGQoYik7XG4gIGZvciAoY29uc3QgciBvZiBwZXJzaXN0ZW50LnJhcmVTaWdodGluZ3MpIG1lYWRvd1NjZW5lLnJhcmVTaWdodGluZ3MuYWRkKHIpO1xuXG4gIGNvbnN0IHBlcnNpc3ROb3cgPSAoKSA9PiB7XG4gICAgcGVyc2lzdGVudC5iZXN0U2NvcmUgPSBNYXRoLm1heChwZXJzaXN0ZW50LmJlc3RTY29yZSwgbWVhZG93U2NlbmUuc2NvcmUpO1xuICAgIHBlcnNpc3RlbnQudW5sb2NrZWRCYWRnZXMgPSBBcnJheS5mcm9tKG1lYWRvd1NjZW5lLnVubG9ja2VkQmFkZ2VzKTtcbiAgICBwZXJzaXN0ZW50LnJhcmVTaWdodGluZ3MgPSBBcnJheS5mcm9tKG1lYWRvd1NjZW5lLnJhcmVTaWdodGluZ3MpO1xuICAgIHNhdmVQZXJzaXN0ZW50U2F2ZShwZXJzaXN0ZW50KTtcbiAgfTtcblxuICByZWdpc3RlckF1dG9TYXZlKCgpID0+IHtcbiAgICBwZXJzaXN0ZW50LmJlc3RTY29yZSA9IE1hdGgubWF4KHBlcnNpc3RlbnQuYmVzdFNjb3JlLCBtZWFkb3dTY2VuZS5zY29yZSk7XG4gICAgcGVyc2lzdGVudC51bmxvY2tlZEJhZGdlcyA9IEFycmF5LmZyb20obWVhZG93U2NlbmUudW5sb2NrZWRCYWRnZXMpO1xuICAgIHBlcnNpc3RlbnQucmFyZVNpZ2h0aW5ncyA9IEFycmF5LmZyb20obWVhZG93U2NlbmUucmFyZVNpZ2h0aW5ncyk7XG4gICAgcmV0dXJuIHBlcnNpc3RlbnQ7XG4gIH0pO1xuXG4gIGNvbnN0IHVpID0gbmV3IE1lYWRvd1VJKHtcbiAgICBvblN0YXJ0OiAoKSA9PiB7XG4gICAgICBpZiAoc2NyZWVuU3RhdGUgIT09ICd0aXRsZScpIHJldHVybjtcbiAgICAgIHNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgICAgdWkuc2hvd0h1ZCgpO1xuICAgICAgdWkucmVzdG9yZU1lYWRvd0RvY2soKTtcbiAgICAgIG1lYWRvd1NjZW5lLnN0YXJ0U2Vhc29uKCk7XG4gICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgIH0sXG4gICAgb25TZWxlY3RTcGVjaWVzOiAoaWQpID0+IHtcbiAgICAgIGlmIChzY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBtZWFkb3dTY2VuZS5zZWxlY3RTcGVjaWVzKGlkKTtcbiAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU1hZ25pZnk6ICgpID0+IHtcbiAgICAgIGlmIChzY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBtZWFkb3dTY2VuZS50b2dnbGVNYWduaWZ5aW5nR2xhc3MoKTtcbiAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgfSxcbiAgICBvblRvZ2dsZUpvdXJuYWw6IChvcGVuKSA9PiB7XG4gICAgICBtZWFkb3dTY2VuZS5pc1BhdXNlZCA9IG9wZW47XG4gICAgICBtZWFkb3dBdWRpby5wbGF5U2Z4KCd1aScsIDAuNDUpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiBtZWFkb3dBdWRpby50b2dnbGVNdXRlKCksXG4gICAgb25OZXh0U2Vhc29uOiAoKSA9PiB7XG4gICAgICBtZWFkb3dBdWRpby5wbGF5U2Z4KCd1aScsIDAuNSk7XG4gICAgICBzY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcbiAgICAgIHVpLnNob3dIdWQoKTtcbiAgICAgIHVpLnJlc3RvcmVNZWFkb3dEb2NrKCk7XG4gICAgICBpZiAoZ2FtZS5zY2VuZS5pc0FjdGl2ZSgnV2ludGVyU2NyYW1ibGVTY2VuZScpKSB7XG4gICAgICAgIGdhbWUuc2NlbmUuc3RvcCgnV2ludGVyU2NyYW1ibGVTY2VuZScpO1xuICAgICAgfVxuICAgICAgZ2FtZS5zY2VuZS5zdGFydCgnTWVhZG93U2NlbmUnKTtcbiAgICAgIC8vIEVuc3VyZSBNZWFkb3dTY2VuZSBzdGFydHMgcGxheWluZyBpbW1lZGlhdGVseSBvbiBOZXh0IFNwcmluZ1xuICAgICAgbWVhZG93U2NlbmUuZXZlbnRzLm9uY2UoJ2NyZWF0ZScsICgpID0+IHtcbiAgICAgICAgZm9yIChjb25zdCBiIG9mIHBlcnNpc3RlbnQudW5sb2NrZWRCYWRnZXMpIG1lYWRvd1NjZW5lLnVubG9ja2VkQmFkZ2VzLmFkZChiKTtcbiAgICAgICAgZm9yIChjb25zdCByIG9mIHBlcnNpc3RlbnQucmFyZVNpZ2h0aW5ncykgbWVhZG93U2NlbmUucmFyZVNpZ2h0aW5ncy5hZGQocik7XG4gICAgICAgIG1lYWRvd1NjZW5lLnN0YXJ0U2Vhc29uKCk7XG4gICAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgICB9KTtcbiAgICB9LFxuICB9KTtcblxuICBtZWFkb3dTY2VuZS5icmlkZ2UgPSB7XG4gICAgb25IdWRTeW5jOiAoKSA9PiB7XG4gICAgICBpZiAoc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgICB1aS51cGRhdGVIdWQoe1xuICAgICAgICAgIHNlYXNvbjogbWVhZG93U2NlbmUuZ2V0U2Vhc29uTmFtZSgpLFxuICAgICAgICAgIHNlYXNvblByb2dyZXNzOiBtZWFkb3dTY2VuZS5nZXRTZWFzb25Qcm9ncmVzcygpLFxuICAgICAgICAgIHNjb3JlOiBtZWFkb3dTY2VuZS5zY29yZSxcbiAgICAgICAgICBhY3RpdmVTcGVjaWVzOiBtZWFkb3dTY2VuZS5hY3RpdmVTcGVjaWVzLFxuICAgICAgICAgIGNyZWF0dXJlczogbWVhZG93U2NlbmUuY3JlYXR1cmVzLFxuICAgICAgICAgIG1hZ25pZnlpbmdHbGFzczogbWVhZG93U2NlbmUubWFnbmlmeWluZ0dsYXNzLFxuICAgICAgICAgIHVubG9ja2VkQmFkZ2VzOiBBcnJheS5mcm9tKG1lYWRvd1NjZW5lLnVubG9ja2VkQmFkZ2VzKSxcbiAgICAgICAgICByYXJlU2lnaHRpbmdzOiBBcnJheS5mcm9tKG1lYWRvd1NjZW5lLnJhcmVTaWdodGluZ3MpLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgfSxcbiAgICBvblRvYXN0OiAobXNnLCBkdXJhdGlvbk1zKSA9PiB1aS5zaG93VG9hc3QobXNnLCBkdXJhdGlvbk1zKSxcbiAgICBvbkJhZGdlVW5sb2NrOiAoKSA9PiB7XG4gICAgICBwZXJzaXN0Tm93KCk7XG4gICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgIH0sXG4gICAgb25SYXJlU2lnaHRpbmc6ICgpID0+IHtcbiAgICAgIHBlcnNpc3ROb3coKTtcbiAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgfSxcbiAgICBvbldpbnRlckFycml2ZTogKGNvbXBsZXRlZEVhcmx5LCBiYXNlU2NvcmUpID0+IHtcbiAgICAgIGNvbnN0IGFkdWx0cyA9IG1lYWRvd1NjZW5lLmdldEFkdWx0c0NvbXBsZXRlZENvdW50KCk7XG4gICAgICBzY3JlZW5TdGF0ZSA9ICdzY3JhbWJsZSc7XG4gICAgICBwZXJzaXN0Tm93KCk7XG4gICAgICB1aS5zaG93U2NyYW1ibGVIdWQoXG4gICAgICAgICdGaXJzdCBGcm9zdCBTY3JhbWJsZSEnLFxuICAgICAgICAnR3VpZGUgeW91ciBhZHVsdCBjcmVhdHVyZSB0byB0aGUgV2ludGVyIFNhbmN0dWFyeSBcdTIwMTQgZ2F0aGVyIHdhcm0gc3VuYmVhbXMgJiBkb2RnZSBidWxsZnJvZ3MhJ1xuICAgICAgKTtcbiAgICAgIG1lYWRvd1NjZW5lLnNjZW5lLnBhdXNlKCk7XG4gICAgICBtZWFkb3dTY2VuZS5zY2VuZS5sYXVuY2goJ1dpbnRlclNjcmFtYmxlU2NlbmUnLCB7XG4gICAgICAgIHNwZWNpZXNJZDogbWVhZG93U2NlbmUuYWN0aXZlU3BlY2llcyxcbiAgICAgICAgYWR1bHRzQ29tcGxldGVkOiBhZHVsdHMsXG4gICAgICAgIGJhc2VTY29yZSxcbiAgICAgICAgY29tcGxldGVkRWFybHksXG4gICAgICAgIG9uRmluaXNoOiAoYm9udXNTY29yZTogbnVtYmVyKSA9PiB7XG4gICAgICAgICAgY29uc3QgdG90YWxTY29yZSA9IGJhc2VTY29yZSArIGJvbnVzU2NvcmU7XG4gICAgICAgICAgbWVhZG93U2NlbmUuc2NvcmUgPSB0b3RhbFNjb3JlO1xuICAgICAgICAgIHBlcnNpc3RlbnQuc2Vhc29uc0NvbXBsZXRlZCArPSAxO1xuICAgICAgICAgIHBlcnNpc3ROb3coKTtcbiAgICAgICAgICBzY3JlZW5TdGF0ZSA9ICdnYW1lb3Zlcic7XG4gICAgICAgICAgZ2FtZS5zY2VuZS5zdG9wKCdXaW50ZXJTY3JhbWJsZVNjZW5lJyk7XG5cbiAgICAgICAgICB1aS5zaG93U3VtbWFyeSh7XG4gICAgICAgICAgICBleWVicm93OiBjb21wbGV0ZWRFYXJseSA/ICdGaW5pc2hlZCBCZWZvcmUgRmlyc3QgRnJvc3QhJyA6ICdXaW50ZXIgU2FuY3R1YXJ5IFJlYWNoZWQnLFxuICAgICAgICAgICAgdGl0bGU6IGAke2FkdWx0c30vNCBMaWZlIEN5Y2xlcyBDb21wbGV0ZWRgLFxuICAgICAgICAgICAgYm9keTogY29tcGxldGVkRWFybHlcbiAgICAgICAgICAgICAgPyBgRXZlcnkgY3JlYXR1cmUgY29tcGxldGVkIG1ldGFtb3JwaG9zaXMgYmVmb3JlIGZyb3N0IGFycml2ZWQgYW5kIHJlc3RlZCBzYWZlbHkgdW50aWwgc3ByaW5nISBUb3RhbCBTY29yZTogJHt0b3RhbFNjb3JlfSBwdHMgKEJlc3Q6ICR7cGVyc2lzdGVudC5iZXN0U2NvcmV9IHB0cykuYFxuICAgICAgICAgICAgICA6IGAke2FkdWx0c30gY3JlYXR1cmUocykgY29tcGxldGVkIG1ldGFtb3JwaG9zaXMgYW5kIHJlc3RlZCBzYWZlbHkgd2l0aG91dCBwZW5hbHR5LCB3aGlsZSB0aGUgcmVtYWluaW5nIGFkdWx0cyBzY3JhbWJsZWQgdG8gc2FuY3R1YXJ5ISBUb3RhbCBTY29yZTogJHt0b3RhbFNjb3JlfSBwdHMuYCxcbiAgICAgICAgICAgIHVubG9ja2VkQmFkZ2VzOiBBcnJheS5mcm9tKG1lYWRvd1NjZW5lLnVubG9ja2VkQmFkZ2VzKSxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgIH0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMmY1ZDUwJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdCxcbiAgICB9LFxuICAgIHNjZW5lOiBbbWVhZG93U2NlbmUsIHdpbnRlclNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgbWVhZG93U2NlbmUuaXNQYXVzZWQgPSB0cnVlO1xuICB9KTtcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgIG1lYWRvd1NjZW5lLmlzUGF1c2VkID0gZmFsc2U7XG4gIH0pO1xuXG4gIC8vIEdsb2JhbCBrZXlib2FyZCBzaG9ydGN1dCBmb3IgRmllbGQgSm91cm5hbFxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGUua2V5ID09PSAnaicgfHwgZS5rZXkgPT09ICdKJykge1xuICAgICAgaWYgKHNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgICAgaWYgKG1lYWRvd1NjZW5lLmlzUGF1c2VkKSB7XG4gICAgICAgICAgdWkuY2xvc2VKb3VybmFsKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdWkub3BlbkpvdXJuYWwoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgY29uc3Qgc3luY1dpbmRvd0dhbWUgPSAoKSA9PiB7XG4gICAgY29uc3QgcnQgPSBtZWFkb3dTY2VuZS5jcmVhdHVyZXNbbWVhZG93U2NlbmUuYWN0aXZlU3BlY2llc107XG4gICAgY29uc3Qgc3RhZ2VMYWJlbCA9IHJ0XG4gICAgICA/IFNQRUNJRVNfQ09ORklHU1ttZWFkb3dTY2VuZS5hY3RpdmVTcGVjaWVzXS5zdGFnZXNbcnQuc3RhZ2VJbmRleF0/LmxhYmVsID8/ICdFZ2cnXG4gICAgICA6ICdFZ2cnO1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICAgIHNjcmVlbjogc2NyZWVuU3RhdGUsXG4gICAgICAgIHNjb3JlOiBtZWFkb3dTY2VuZS5zY29yZSxcbiAgICAgICAgbGl2ZXM6IDQsXG4gICAgICAgIHNlYXNvbjogbWVhZG93U2NlbmUuZ2V0U2Vhc29uTmFtZSgpLFxuICAgICAgICBzZWFzb25Qcm9ncmVzczogTnVtYmVyKG1lYWRvd1NjZW5lLmdldFNlYXNvblByb2dyZXNzKCkudG9GaXhlZCgzKSksXG4gICAgICAgIGFjdGl2ZVNwZWNpZXM6IG1lYWRvd1NjZW5lLmFjdGl2ZVNwZWNpZXMsXG4gICAgICAgIGFkdWx0c0NvbXBsZXRlZDogbWVhZG93U2NlbmUuZ2V0QWR1bHRzQ29tcGxldGVkQ291bnQoKSxcbiAgICAgICAgbWFnbmlmeWluZ0dsYXNzOiBtZWFkb3dTY2VuZS5tYWduaWZ5aW5nR2xhc3MsXG4gICAgICAgIG1pcnJvckFjdGl2ZTogbWVhZG93U2NlbmUubWlycm9yVGltZXIgPiAwLFxuICAgICAgICByYWluQWN0aXZlOiBtZWFkb3dTY2VuZS5yYWluVGltZXIgPiAwLFxuICAgICAgICBiYWRnZXNVbmxvY2tlZDogbWVhZG93U2NlbmUudW5sb2NrZWRCYWRnZXMuc2l6ZSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgeDogTWF0aC5yb3VuZChydD8ueCA/PyAwKSxcbiAgICAgICAgICB5OiBNYXRoLnJvdW5kKHJ0Py55ID8/IDApLFxuICAgICAgICAgIHN0YWdlOiBzdGFnZUxhYmVsLFxuICAgICAgICAgIHNwZWNpZXM6IG1lYWRvd1NjZW5lLmFjdGl2ZVNwZWNpZXMsXG4gICAgICAgIH0sXG4gICAgICB9O1xuICAgIH1cbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBzdGF0ZToge1xuICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBsaXZlczogNCxcbiAgICAgIHNlYXNvbjogJ1NwcmluZycsXG4gICAgICBzZWFzb25Qcm9ncmVzczogMCxcbiAgICAgIGFjdGl2ZVNwZWNpZXM6ICdtb25hcmNoJyxcbiAgICAgIGFkdWx0c0NvbXBsZXRlZDogMCxcbiAgICAgIG1hZ25pZnlpbmdHbGFzczogZmFsc2UsXG4gICAgICBtaXJyb3JBY3RpdmU6IGZhbHNlLFxuICAgICAgcmFpbkFjdGl2ZTogZmFsc2UsXG4gICAgICBiYWRnZXNVbmxvY2tlZDogcGVyc2lzdGVudC51bmxvY2tlZEJhZGdlcy5sZW5ndGgsXG4gICAgICBwbGF5ZXI6IHsgeDogMTEyMCwgeTogNDIwLCBzdGFnZTogJ0VnZycsIHNwZWNpZXM6ICdtb25hcmNoJyB9LFxuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgaWYgKHNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgICAgICBtZWFkb3dTY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2NyZWVuU3RhdGUgPT09ICdzY3JhbWJsZScpIHtcbiAgICAgICAgICB3aW50ZXJTY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIG1lYWRvd1NjZW5lLmlzUGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIG1lYWRvd1NjZW5lLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBpZiAoc2NyZWVuU3RhdGUgPT09ICd0aXRsZScpIHtcbiAgICAgICAgc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG4gICAgICAgIHVpLnNob3dIdWQoKTtcbiAgICAgICAgdWkucmVzdG9yZU1lYWRvd0RvY2soKTtcbiAgICAgICAgbWVhZG93U2NlbmUuc3RhcnRTZWFzb24oKTtcbiAgICAgICAgc3luY1dpbmRvd0dhbWUoKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHRyaWdnZXJXaW50ZXIoKSB7XG4gICAgICBpZiAoc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgICBtZWFkb3dTY2VuZS5zZWFzb25FbGFwc2VkID0gbWVhZG93U2NlbmUuc2Vhc29uRHVyYXRpb247XG4gICAgICAgIG1lYWRvd1NjZW5lLnN0ZXBTaW11bGF0aW9uKDAuMDUpO1xuICAgICAgfVxuICAgIH0sXG4gIH07XG5cbiAgdWkuc2hvd1RpdGxlKCk7XG59XG5cbmJvb3QoKTtcbiIsICJleHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICduaWJibGUnXG4gIHwgJ3NwbGFzaCdcbiAgfCAnbWV0YW1vcnBob3NpcydcbiAgfCAnYmFkZ2UnXG4gIHwgJ3JhaW4nXG4gIHwgJ2Zyb2dfbGVhcCdcbiAgfCAnbWlycm9yJ1xuICB8ICd1aSc7XG5cbmNvbnN0IFNGWF9QQVRIUzogUmVjb3JkPFNmeEtleSwgc3RyaW5nPiA9IHtcbiAgbmliYmxlOiAnYXNzZXRzL2F1ZGlvL3NmeF9uaWJibGUud2F2JyxcbiAgc3BsYXNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9zcGxhc2gud2F2JyxcbiAgbWV0YW1vcnBob3NpczogJ2Fzc2V0cy9hdWRpby9zZnhfbWV0YW1vcnBob3Npcy53YXYnLFxuICBiYWRnZTogJ2Fzc2V0cy9hdWRpby9zZnhfYmFkZ2Uud2F2JyxcbiAgcmFpbjogJ2Fzc2V0cy9hdWRpby9zZnhfcmFpbi53YXYnLFxuICBmcm9nX2xlYXA6ICdhc3NldHMvYXVkaW8vc2Z4X2Zyb2dfbGVhcC53YXYnLFxuICBtaXJyb3I6ICdhc3NldHMvYXVkaW8vc2Z4X21pcnJvci53YXYnLFxuICB1aTogJ2Fzc2V0cy9hdWRpby9zZnhfdWkud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBNZWFkb3dBdWRpbyB7XG4gIHByaXZhdGUgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBidWZmZXJzID0gbmV3IE1hcDxTZnhLZXksIEF1ZGlvQnVmZmVyPigpO1xuICBwcml2YXRlIGJnbUVsOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQcm9taXNlOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgaWYgKEF1ZGlvQ3R4KSB7XG4gICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuY3R4ID0gbnVsbDtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuYmdtRWwpIHtcbiAgICAgIHRoaXMuYmdtRWwgPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9tZWFkb3dfYmdtLm1wMycpO1xuICAgICAgdGhpcy5iZ21FbC5sb29wID0gdHJ1ZTtcbiAgICAgIHRoaXMuYmdtRWwudm9sdW1lID0gMC4yODtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgIHRoaXMuYmdtRWwucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG5cbiAgICB0aGlzLnByZWxvYWRTZngoKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJlbG9hZFNmeCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8IHRoaXMubG9hZGluZ1Byb21pc2UpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICB0aGlzLmxvYWRpbmdQcm9taXNlID0gUHJvbWlzZS5hbGwoXG4gICAgICAoT2JqZWN0LmtleXMoU0ZYX1BBVEhTKSBhcyBTZnhLZXlbXSkubWFwKGFzeW5jIChrZXkpID0+IHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICBjb25zdCByZXNwID0gYXdhaXQgZmV0Y2goU0ZYX1BBVEhTW2tleV0pO1xuICAgICAgICAgIGlmICghcmVzcC5vaykgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGFyciA9IGF3YWl0IHJlc3AuYXJyYXlCdWZmZXIoKTtcbiAgICAgICAgICBjb25zdCBkZWNvZGVkID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShhcnIpO1xuICAgICAgICAgIHRoaXMuYnVmZmVycy5zZXQoa2V5LCBkZWNvZGVkKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgLy8gR3JhY2VmdWwgZmFsbGJhY2sgaWYgYXVkaW8gZGVjb2RlIHVuYXZhaWxhYmxlXG4gICAgICAgIH1cbiAgICAgIH0pXG4gICAgKS50aGVuKCgpID0+IHt9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjU1KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICBjb25zdCBidWYgPSB0aGlzLmJ1ZmZlcnMuZ2V0KGtleSk7XG4gICAgaWYgKCFidWYpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdm9sdW1lO1xuICAgICAgc3JjLmJ1ZmZlciA9IGJ1ZjtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSB0cmFuc2llbnQgV2ViQXVkaW8gZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIGlmICh0aGlzLmJnbUVsKSB7XG4gICAgICBpZiAodGhpcy5tdXRlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBhdXNlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBtZWFkb3dBdWRpbyA9IG5ldyBNZWFkb3dBdWRpbygpO1xuIiwgImltcG9ydCB7IEJhZGdlQ29uZmlnLCBTcGVjaWVzQ29uZmlnLCBTcGVjaWVzSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX1dJRFRIID0gMTYwMDtcbmV4cG9ydCBjb25zdCBXT1JMRF9IRUlHSFQgPSAxMDAwO1xuXG4vLyBIYWJpdGF0IHgtYm91bmRhcmllcyBvbiB0aGUgcG9uZC10by1tZWFkb3cgbWFwXG5leHBvcnQgY29uc3QgUE9ORF9NQVhfWCA9IDY4MDtcbmV4cG9ydCBjb25zdCBTSE9SRV9NSU5fWCA9IDYxMDtcbmV4cG9ydCBjb25zdCBTSE9SRV9NQVhfWCA9IDg3MDtcbmV4cG9ydCBjb25zdCBNRUFET1dfTUlOX1ggPSA3ODA7XG5cbmV4cG9ydCBjb25zdCBTUEVDSUVTX09SREVSOiBTcGVjaWVzSWRbXSA9IFsnbW9uYXJjaCcsICdmcm9nJywgJ2RyYWdvbmZseScsICdncmFzc2hvcHBlciddO1xuXG5leHBvcnQgY29uc3QgU1BFQ0lFU19DT05GSUdTOiBSZWNvcmQ8U3BlY2llc0lkLCBTcGVjaWVzQ29uZmlnPiA9IHtcbiAgbW9uYXJjaDoge1xuICAgIGlkOiAnbW9uYXJjaCcsXG4gICAgbmFtZTogJ01vbmFyY2ggQnV0dGVyZmx5JyxcbiAgICBzaG9ydE5hbWU6ICdNb25hcmNoJyxcbiAgICBtZXRhbW9ycGhvc2lzOiAnY29tcGxldGUnLFxuICAgIG1ldGFtb3JwaG9zaXNMYWJlbDogJ0NvbXBsZXRlIE1ldGFtb3JwaG9zaXMnLFxuICAgIGFjY2VudENvbG9yOiAnI2Q5N2IyOScsXG4gICAgc3RhcnRQb3M6IHsgeDogMTEyMCwgeTogNDIwIH0sXG4gICAgc3RhZ2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZWdnJyxcbiAgICAgICAgbGFiZWw6ICdFZ2cnLFxuICAgICAgICBzcHJpdGVLZXk6ICdtaWxrd2VlZF9sZWFmJyxcbiAgICAgICAgc2NhbGU6IDAuMTksXG4gICAgICAgIGhhYml0YXQ6ICdtZWFkb3cnLFxuICAgICAgICBmb29kTmVlZGVkOiBudWxsLFxuICAgICAgICBmb29kQ291bnQ6IDAsXG4gICAgICAgIHNoZWx0ZXJOZWVkZWQ6ICdub25lJyxcbiAgICAgICAgaXNFZ2c6IHRydWUsXG4gICAgICAgIGluc3RydWN0aW9uOiAnTW92ZSBvciB0YXAgdG8gaGF0Y2ggb24gdGhlIG1pbGt3ZWVkIGxlYWYhJyxcbiAgICAgICAgam91cm5hbE5vdGU6ICdNb25hcmNocyBsYXkgdGlueSBwZWFybHkgZWdncyBkaXJlY3RseSBvbiBtaWxrd2VlZCBsZWF2ZXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2F0ZXJwaWxsYXInLFxuICAgICAgICBsYWJlbDogJ0NhdGVycGlsbGFyJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnbW9uYXJjaF9jYXRlcnBpbGxhcicsXG4gICAgICAgIHNjYWxlOiAwLjM0LFxuICAgICAgICBoYWJpdGF0OiAnbWVhZG93JyxcbiAgICAgICAgZm9vZE5lZWRlZDogJ21pbGt3ZWVkJyxcbiAgICAgICAgZm9vZENvdW50OiAzLFxuICAgICAgICBzaGVsdGVyTmVlZGVkOiAnYnJhbmNoJyxcbiAgICAgICAgaW5zdHJ1Y3Rpb246ICdGb3JhZ2UgMyBNaWxrd2VlZCBMZWF2ZXMsIHRoZW4gY2xpbWIgYSBDaHJ5c2FsaXMgQnJhbmNoLicsXG4gICAgICAgIGpvdXJuYWxOb3RlOiAnTGFydmEgc3RhZ2U6IGNhdGVycGlsbGFycyBtdW5jaCBtaWxrd2VlZCB0byBzdG9yZSBlbmVyZ3kgZm9yIHB1cGF0aW9uLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NocnlzYWxpcycsXG4gICAgICAgIGxhYmVsOiAnQ2hyeXNhbGlzJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnbW9uYXJjaF9jaHJ5c2FsaXMnLFxuICAgICAgICBzY2FsZTogMC4yOSxcbiAgICAgICAgaGFiaXRhdDogJ21lYWRvdycsXG4gICAgICAgIGZvb2ROZWVkZWQ6IG51bGwsXG4gICAgICAgIGZvb2RDb3VudDogMCxcbiAgICAgICAgc2hlbHRlck5lZWRlZDogJ25vbmUnLFxuICAgICAgICBpc1B1cGE6IHRydWUsXG4gICAgICAgIGluc3RydWN0aW9uOiAnUHVwYXRpbmcgc2FmZWx5IGluIHRoZSBqYWRlIGNocnlzYWxpcy4uLicsXG4gICAgICAgIGpvdXJuYWxOb3RlOiAnUHVwYSBzdGFnZTogaW5zaWRlIHRoZSBnb2xkLWZsZWNrZWQgY2hyeXNhbGlzLCB3aW5ncyBhbmQgYW50ZW5uYWUgZm9ybS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhZHVsdCcsXG4gICAgICAgIGxhYmVsOiAnQWR1bHQnLFxuICAgICAgICBzcHJpdGVLZXk6ICdtb25hcmNoX2FkdWx0JyxcbiAgICAgICAgc2NhbGU6IDAuMzMsXG4gICAgICAgIGhhYml0YXQ6ICdhbnknLFxuICAgICAgICBmb29kTmVlZGVkOiBudWxsLFxuICAgICAgICBmb29kQ291bnQ6IDAsXG4gICAgICAgIHNoZWx0ZXJOZWVkZWQ6ICdub25lJyxcbiAgICAgICAgaXNBZHVsdDogdHJ1ZSxcbiAgICAgICAgaW5zdHJ1Y3Rpb246ICdBZHVsdCBNb25hcmNoIGNvbXBsZXRlISBSb2FtIGZyZWVseSBvciBndWlkZSBhbm90aGVyIGNyZWF0dXJlLicsXG4gICAgICAgIGpvdXJuYWxOb3RlOiAnQWR1bHQgYnV0dGVyZmxpZXMgc2lwIG5lY3RhciBhbmQgbWlncmF0ZSBzb3V0aCBiZWZvcmUgd2ludGVyIGZyb3N0LicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIGZyb2c6IHtcbiAgICBpZDogJ2Zyb2cnLFxuICAgIG5hbWU6ICdQb25kIEZyb2cnLFxuICAgIHNob3J0TmFtZTogJ0Zyb2cnLFxuICAgIG1ldGFtb3JwaG9zaXM6ICdhbXBoaWJpYW4nLFxuICAgIG1ldGFtb3JwaG9zaXNMYWJlbDogJ0FtcGhpYmlhbiBNZXRhbW9ycGhvc2lzJyxcbiAgICBhY2NlbnRDb2xvcjogJyMzZDhiNTcnLFxuICAgIHN0YXJ0UG9zOiB7IHg6IDM0MCwgeTogNTQwIH0sXG4gICAgc3RhZ2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZWdnJyxcbiAgICAgICAgbGFiZWw6ICdFZ2cnLFxuICAgICAgICBzcHJpdGVLZXk6ICdhcXVhdGljX2FsZ2FlJyxcbiAgICAgICAgc2NhbGU6IDAuMTksXG4gICAgICAgIGhhYml0YXQ6ICdwb25kJyxcbiAgICAgICAgZm9vZE5lZWRlZDogbnVsbCxcbiAgICAgICAgZm9vZENvdW50OiAwLFxuICAgICAgICBzaGVsdGVyTmVlZGVkOiAnbm9uZScsXG4gICAgICAgIGlzRWdnOiB0cnVlLFxuICAgICAgICBpbnN0cnVjdGlvbjogJ01vdmUgb3IgdGFwIHRvIGhhdGNoIGluIHRoZSB3YXJtIHBvbmQgd2F0ZXIhJyxcbiAgICAgICAgam91cm5hbE5vdGU6ICdGcm9nIGVnZ3MgZmxvYXQgaW4gamVsbHkgY2x1c3RlcnMgYW1vbmcgY2FsbSBwb25kIHBsYW50cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0YWRwb2xlJyxcbiAgICAgICAgbGFiZWw6ICdUYWRwb2xlJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnZnJvZ190YWRwb2xlJyxcbiAgICAgICAgc2NhbGU6IDAuMzAsXG4gICAgICAgIGhhYml0YXQ6ICdwb25kJyxcbiAgICAgICAgZm9vZE5lZWRlZDogJ2FsZ2FlJyxcbiAgICAgICAgZm9vZENvdW50OiAzLFxuICAgICAgICBzaGVsdGVyTmVlZGVkOiAnbm9uZScsXG4gICAgICAgIGluc3RydWN0aW9uOiAnR2F0aGVyIDMgQXF1YXRpYyBBbGdhZSB0dWZ0cyBpbiB0aGUgUG9uZCB0byBncm93IGxlZ3MgJiBsdW5ncy4nLFxuICAgICAgICBqb3VybmFsTm90ZTogJ1RhZHBvbGVzIGJyZWF0aGUgd2l0aCBnaWxscyBhbmQgZ3JhemUgb24gYXF1YXRpYyBhbGdhZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmcm9nbGV0JyxcbiAgICAgICAgbGFiZWw6ICdGcm9nbGV0JyxcbiAgICAgICAgc3ByaXRlS2V5OiAnZnJvZ19hZHVsdCcsXG4gICAgICAgIHNjYWxlOiAwLjIyLFxuICAgICAgICBoYWJpdGF0OiAnYW55JyxcbiAgICAgICAgZm9vZE5lZWRlZDogJ3BvbmRfYnVnJyxcbiAgICAgICAgZm9vZENvdW50OiAyLFxuICAgICAgICBzaGVsdGVyTmVlZGVkOiAnc2hvcmVsaW5lJyxcbiAgICAgICAgaW5zdHJ1Y3Rpb246ICdDYXRjaCAyIFBvbmQgQnVncyBhbmQgaG9wIHRvIHRoZSBTaG9yZWxpbmUgdG8gZmluaXNoIGx1bmdzIScsXG4gICAgICAgIGpvdXJuYWxOb3RlOiAnRnJvZ2xldHMgZGV2ZWxvcCBsdW5ncyBhbmQgbGVncyBhcyB0aGVpciBzd2ltbWluZyB0YWlsIHNocmlua3MuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWR1bHQnLFxuICAgICAgICBsYWJlbDogJ0FkdWx0JyxcbiAgICAgICAgc3ByaXRlS2V5OiAnZnJvZ19hZHVsdCcsXG4gICAgICAgIHNjYWxlOiAwLjMwLFxuICAgICAgICBoYWJpdGF0OiAnYW55JyxcbiAgICAgICAgZm9vZE5lZWRlZDogbnVsbCxcbiAgICAgICAgZm9vZENvdW50OiAwLFxuICAgICAgICBzaGVsdGVyTmVlZGVkOiAnbm9uZScsXG4gICAgICAgIGlzQWR1bHQ6IHRydWUsXG4gICAgICAgIGluc3RydWN0aW9uOiAnQWR1bHQgUG9uZCBGcm9nIGNvbXBsZXRlISBSZWFkeSB0byByZXN0IHNudWdseSBmb3Igd2ludGVyLicsXG4gICAgICAgIGpvdXJuYWxOb3RlOiAnQWR1bHQgZnJvZ3MgYnJlYXRoZSBhaXIgYW5kIGhpYmVybmF0ZSBiZW5lYXRoIG11ZGR5IHBvbmQgYmFua3MuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAgZHJhZ29uZmx5OiB7XG4gICAgaWQ6ICdkcmFnb25mbHknLFxuICAgIG5hbWU6ICdEcmFnb25mbHknLFxuICAgIHNob3J0TmFtZTogJ0RyYWdvbmZseScsXG4gICAgbWV0YW1vcnBob3NpczogJ2luY29tcGxldGUnLFxuICAgIG1ldGFtb3JwaG9zaXNMYWJlbDogJ0luY29tcGxldGUgTWV0YW1vcnBob3NpcycsXG4gICAgYWNjZW50Q29sb3I6ICcjMmE3YjliJyxcbiAgICBzdGFydFBvczogeyB4OiA0MjAsIHk6IDMxMCB9LFxuICAgIHN0YWdlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2VnZycsXG4gICAgICAgIGxhYmVsOiAnRWdnJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnYXF1YXRpY19hbGdhZScsXG4gICAgICAgIHNjYWxlOiAwLjE3LFxuICAgICAgICBoYWJpdGF0OiAncG9uZCcsXG4gICAgICAgIGZvb2ROZWVkZWQ6IG51bGwsXG4gICAgICAgIGZvb2RDb3VudDogMCxcbiAgICAgICAgc2hlbHRlck5lZWRlZDogJ25vbmUnLFxuICAgICAgICBpc0VnZzogdHJ1ZSxcbiAgICAgICAgaW5zdHJ1Y3Rpb246ICdNb3ZlIG9yIHRhcCB0byBoYXRjaCBpbnRvIGFuIGFxdWF0aWMgbnltcGghJyxcbiAgICAgICAgam91cm5hbE5vdGU6ICdEcmFnb25mbHkgZWdncyBhcmUgdHVja2VkIG9udG8gdW5kZXJ3YXRlciBzdGVtcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdueW1waCcsXG4gICAgICAgIGxhYmVsOiAnTnltcGgnLFxuICAgICAgICBzcHJpdGVLZXk6ICdkcmFnb25mbHlfbnltcGgnLFxuICAgICAgICBzY2FsZTogMC4zMCxcbiAgICAgICAgaGFiaXRhdDogJ3BvbmQnLFxuICAgICAgICBmb29kTmVlZGVkOiAncG9uZF9idWcnLFxuICAgICAgICBmb29kQ291bnQ6IDMsXG4gICAgICAgIHNoZWx0ZXJOZWVkZWQ6ICdyZWVkcycsXG4gICAgICAgIGluc3RydWN0aW9uOiAnSHVudCAzIFBvbmQgQnVncywgdGhlbiBjbGltYiBQb25kIFJlZWRzIHRvIG1vbHQgZGlyZWN0bHkhJyxcbiAgICAgICAgam91cm5hbE5vdGU6ICdJbmNvbXBsZXRlIG1ldGFtb3JwaG9zaXM6IG5vIHB1cGEhIE55bXBocyBjbGltYiByZWVkcyBhbmQgc2hlZCB0aGVpciBza2luLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FkdWx0JyxcbiAgICAgICAgbGFiZWw6ICdBZHVsdCcsXG4gICAgICAgIHNwcml0ZUtleTogJ2RyYWdvbmZseV9hZHVsdCcsXG4gICAgICAgIHNjYWxlOiAwLjMzLFxuICAgICAgICBoYWJpdGF0OiAnYW55JyxcbiAgICAgICAgZm9vZE5lZWRlZDogbnVsbCxcbiAgICAgICAgZm9vZENvdW50OiAwLFxuICAgICAgICBzaGVsdGVyTmVlZGVkOiAnbm9uZScsXG4gICAgICAgIGlzQWR1bHQ6IHRydWUsXG4gICAgICAgIGluc3RydWN0aW9uOiAnQWR1bHQgRHJhZ29uZmx5IGNvbXBsZXRlISBTb2FyIG92ZXIgcG9uZCBhbmQgbWVhZG93LicsXG4gICAgICAgIGpvdXJuYWxOb3RlOiAnQWR1bHQgZHJhZ29uZmxpZXMgZW1lcmdlIGRpcmVjdGx5IGZyb20gdGhlaXIgbnltcGggZXhvc2tlbGV0b24gd2l0aCBmb3VyIHdpbmdzLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIGdyYXNzaG9wcGVyOiB7XG4gICAgaWQ6ICdncmFzc2hvcHBlcicsXG4gICAgbmFtZTogJ0dyYXNzaG9wcGVyJyxcbiAgICBzaG9ydE5hbWU6ICdIb3BwZXInLFxuICAgIG1ldGFtb3JwaG9zaXM6ICdpbmNvbXBsZXRlJyxcbiAgICBtZXRhbW9ycGhvc2lzTGFiZWw6ICdJbmNvbXBsZXRlIE1ldGFtb3JwaG9zaXMnLFxuICAgIGFjY2VudENvbG9yOiAnIzc2OTkzMycsXG4gICAgc3RhcnRQb3M6IHsgeDogMTI0MCwgeTogNjkwIH0sXG4gICAgc3RhZ2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZWdnJyxcbiAgICAgICAgbGFiZWw6ICdFZ2cnLFxuICAgICAgICBzcHJpdGVLZXk6ICdtZWFkb3dfY2xvdmVyJyxcbiAgICAgICAgc2NhbGU6IDAuMTgsXG4gICAgICAgIGhhYml0YXQ6ICdtZWFkb3cnLFxuICAgICAgICBmb29kTmVlZGVkOiBudWxsLFxuICAgICAgICBmb29kQ291bnQ6IDAsXG4gICAgICAgIHNoZWx0ZXJOZWVkZWQ6ICdub25lJyxcbiAgICAgICAgaXNFZ2c6IHRydWUsXG4gICAgICAgIGluc3RydWN0aW9uOiAnTW92ZSBvciB0YXAgdG8gaGF0Y2ggaW4gdGhlIHN1bm55IG1lYWRvdyEnLFxuICAgICAgICBqb3VybmFsTm90ZTogJ0dyYXNzaG9wcGVyIGVnZ3MgcmVzdCBpbiB3YXJtIG1lYWRvdyBzb2lsIHVudGlsIHNwcmluZy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdueW1waCcsXG4gICAgICAgIGxhYmVsOiAnTnltcGgnLFxuICAgICAgICBzcHJpdGVLZXk6ICdncmFzc2hvcHBlcl9ueW1waCcsXG4gICAgICAgIHNjYWxlOiAwLjI5LFxuICAgICAgICBoYWJpdGF0OiAnbWVhZG93JyxcbiAgICAgICAgZm9vZE5lZWRlZDogJ2Nsb3ZlcicsXG4gICAgICAgIGZvb2RDb3VudDogMyxcbiAgICAgICAgc2hlbHRlck5lZWRlZDogJ25vbmUnLFxuICAgICAgICBpbnN0cnVjdGlvbjogJ0ZvcmFnZSAzIE1lYWRvdyBDbG92ZXJzIHRvIG1vbHQgZGlyZWN0bHkgaW50byBhbiBhZHVsdCEnLFxuICAgICAgICBqb3VybmFsTm90ZTogJ0luY29tcGxldGUgbWV0YW1vcnBob3NpczogbnltcGhzIGxvb2sgbGlrZSB0aW55IHdpbmdsZXNzIGFkdWx0cyBhbmQgbW9sdCBhcyB0aGV5IGdyb3cuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWR1bHQnLFxuICAgICAgICBsYWJlbDogJ0FkdWx0JyxcbiAgICAgICAgc3ByaXRlS2V5OiAnZ3Jhc3Nob3BwZXJfYWR1bHQnLFxuICAgICAgICBzY2FsZTogMC4zMSxcbiAgICAgICAgaGFiaXRhdDogJ2FueScsXG4gICAgICAgIGZvb2ROZWVkZWQ6IG51bGwsXG4gICAgICAgIGZvb2RDb3VudDogMCxcbiAgICAgICAgc2hlbHRlck5lZWRlZDogJ25vbmUnLFxuICAgICAgICBpc0FkdWx0OiB0cnVlLFxuICAgICAgICBpbnN0cnVjdGlvbjogJ0FkdWx0IEdyYXNzaG9wcGVyIGNvbXBsZXRlISBMZWFwIGZyZWVseSBhY3Jvc3MgdGhlIG1lYWRvdy4nLFxuICAgICAgICBqb3VybmFsTm90ZTogJ0FmdGVyIGl0cyBmaW5hbCBtb2x0LCB0aGUgYWR1bHQgZ3Jhc3Nob3BwZXIgdW5mb2xkcyBmdWxsIG1lYWRvdyB3aW5ncy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEJBREdFUzogQmFkZ2VDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAnY29tcGxldGVfbWV0YScsXG4gICAgbmFtZTogJ0NocnlzYWxpcyBLZWVwZXInLFxuICAgIGRlc2NyaXB0aW9uOiAnQ29tcGxldGVkIE1vbmFyY2ggQ29tcGxldGUgTWV0YW1vcnBob3NpcyAoRWdnIFx1MjE5MiBMYXJ2YSBcdTIxOTIgUHVwYSBcdTIxOTIgQWR1bHQpLiBSZXZlYWxzIGhpZGRlbiBmb29kIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2luY29tcGxldGVfbWV0YScsXG4gICAgbmFtZTogJ01vbHQgT2JzZXJ2ZXInLFxuICAgIGRlc2NyaXB0aW9uOiAnQ29tcGxldGVkIERyYWdvbmZseSBvciBHcmFzc2hvcHBlciBJbmNvbXBsZXRlIE1ldGFtb3JwaG9zaXMgKEVnZyBcdTIxOTIgTnltcGggXHUyMTkyIEFkdWx0KS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhbXBoaWJpYW5fY3ljbGUnLFxuICAgIG5hbWU6ICdQb25kc2lkZSBCaW9sb2dpc3QnLFxuICAgIGRlc2NyaXB0aW9uOiAnR3VpZGVkIGEgVGFkcG9sZSB0aHJvdWdoIEZyb2dsZXQgbHVuZ3MgdG8gQWR1bHQgRnJvZy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyYXJlX3NpZ2h0aW5nJyxcbiAgICBuYW1lOiAnRGVjayBOYXR1cmFsaXN0JyxcbiAgICBkZXNjcmlwdGlvbjogJ0F0dHJhY3RlZCBhIHJhcmUgTHVuYSBNb3RoIGZyb20gdGhlIE9ic2VydmF0aW9uIERlY2suJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYmVmb3JlX2Zyb3N0JyxcbiAgICBuYW1lOiAnQmVmb3JlIEZpcnN0IEZyb3N0JyxcbiAgICBkZXNjcmlwdGlvbjogJ0NvbXBsZXRlZCBhbGwgNCBsaWZlIGN5Y2xlcyBiZWZvcmUgd2ludGVyIGFycml2ZWQhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTSEVMVEVSX1NQT1RTID0ge1xuICBicmFuY2hlczogW1xuICAgIHsgeDogMTM4MCwgeTogMjEwIH0sXG4gICAgeyB4OiAxNDEwLCB5OiA3ODAgfSxcbiAgXSxcbiAgcmVlZHM6IFtcbiAgICB7IHg6IDY3NSwgeTogMjQ1IH0sXG4gICAgeyB4OiA2OTAsIHk6IDc2MCB9LFxuICBdLFxuICBvYnNlcnZhdGlvbkRlY2s6IHsgeDogNzU1LCB5OiA0OTUgfSxcbn07XG4iLCAiaW1wb3J0IHsgUGVyc2lzdGVudFNhdmUgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBQZXJzaXN0ZW50U2F2ZSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFNjb3JlOiAwLFxuICBzZWFzb25zQ29tcGxldGVkOiAwLFxuICB1bmxvY2tlZEJhZGdlczogW10sXG4gIHJhcmVTaWdodGluZ3M6IFtdLFxufTtcblxuY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgdW5rbm93bj4oKTtcblxuZnVuY3Rpb24gc2FmZUxvY2FsR2V0PFQ+KGtleTogc3RyaW5nLCBmYWxsYmFjazogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICAgIGlmICghcmF3KSByZXR1cm4gZmFsbGJhY2s7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gKG1lbW9yeVN0b3JlLmdldChrZXkpIGFzIFQpID8/IGZhbGxiYWNrO1xuICB9XG59XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbFNldChrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgbWVtb3J5U3RvcmUuc2V0KGtleSwgdmFsdWUpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIEpTT04uc3RyaW5naWZ5KHZhbHVlKSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgZmFsbGJhY2sgdXNlcyBtZW1vcnlTdG9yZSBzaWxlbnRseVxuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUGVyc2lzdGVudFNhdmUoKTogUHJvbWlzZTxQZXJzaXN0ZW50U2F2ZT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGxldCByYXc6IHVua25vd24gPSBudWxsO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldDx1bmtub3duPignbWV0YW1vcnBob3Npc19tZWFkb3dfdjEnLCBudWxsKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJhdyA9IG51bGw7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIHJhdyA9IHNhZmVMb2NhbEdldDx1bmtub3duPignbWV0YW1vcnBob3Npc19tZWFkb3dfdjEnLCBudWxsKTtcbiAgfVxuXG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIC4uLkRFRkFVTFRfU0FWRSxcbiAgICAgIHVubG9ja2VkQmFkZ2VzOiBbXSxcbiAgICAgIHJhcmVTaWdodGluZ3M6IFtdLFxuICAgIH07XG4gIH1cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFBhcnRpYWw8UGVyc2lzdGVudFNhdmU+O1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RTY29yZSkgPyBOdW1iZXIob2JqLmJlc3RTY29yZSkgOiAwLFxuICAgIHNlYXNvbnNDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShvYmouc2Vhc29uc0NvbXBsZXRlZCkgPyBOdW1iZXIob2JqLnNlYXNvbnNDb21wbGV0ZWQpIDogMCxcbiAgICB1bmxvY2tlZEJhZGdlczogQXJyYXkuaXNBcnJheShvYmoudW5sb2NrZWRCYWRnZXMpID8gb2JqLnVubG9ja2VkQmFkZ2VzLmZpbHRlcigoeCkgPT4gdHlwZW9mIHggPT09ICdzdHJpbmcnKSA6IFtdLFxuICAgIHJhcmVTaWdodGluZ3M6IEFycmF5LmlzQXJyYXkob2JqLnJhcmVTaWdodGluZ3MpID8gb2JqLnJhcmVTaWdodGluZ3MuZmlsdGVyKCh4KSA9PiB0eXBlb2YgeCA9PT0gJ3N0cmluZycpIDogW10sXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYXZlUGVyc2lzdGVudFNhdmUoZGF0YTogUGVyc2lzdGVudFNhdmUpOiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHN0b3JhZ2Uuc2V0KCdtZXRhbW9ycGhvc2lzX21lYWRvd192MScsIGRhdGEpLmNhdGNoKCgpID0+IHt9KTtcbiAgfSBlbHNlIHtcbiAgICBzYWZlTG9jYWxTZXQoJ21ldGFtb3JwaG9zaXNfbWVhZG93X3YxJywgZGF0YSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFBlcnNpc3RlbnRTYXZlKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHsgbWV0YW1vcnBob3Npc19tZWFkb3dfdjE6IGdldFNuYXBzaG90KCkgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGhpZGVUb3VjaEdhbWVwYWQoKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKHsgdmlzaWJsZTogZmFsc2UgfSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIERpcmVjdCB0b3VjaCBjb250cm9scyBhcmUgdXNlZCBuYXRpdmVseVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbWVhZG93QXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBNRUFET1dfTUlOX1gsXG4gIFBPTkRfTUFYX1gsXG4gIFNIRUxURVJfU1BPVFMsXG4gIFNIT1JFX01BWF9YLFxuICBTSE9SRV9NSU5fWCxcbiAgU1BFQ0lFU19DT05GSUdTLFxuICBTUEVDSUVTX09SREVSLFxuICBXT1JMRF9IRUlHSFQsXG4gIFdPUkxEX1dJRFRILFxufSBmcm9tICcuLi9nYW1lRGF0YSc7XG5pbXBvcnQgeyBDcmVhdHVyZVJ1bnRpbWUsIEZvb2RLaW5kLCBTZWFzb25OYW1lLCBTcGVjaWVzSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IEhFQURJTkdfT0ZGU0VUUzogUmVjb3JkPHN0cmluZywgbnVtYmVyPiA9IHtcbiAgbW9uYXJjaF9jYXRlcnBpbGxhcjogMCxcbiAgbW9uYXJjaF9hZHVsdDogTWF0aC5QSSAvIDIsXG4gIG1vbmFyY2hfY2hyeXNhbGlzOiAwLFxuICBmcm9nX3RhZHBvbGU6IE1hdGguUEkgLyAyLFxuICBmcm9nX2FkdWx0OiAwLFxuICBjdXJpb3VzX2Zyb2c6IDAsXG4gIGRyYWdvbmZseV9ueW1waDogTWF0aC5QSSxcbiAgZHJhZ29uZmx5X2FkdWx0OiAwLFxuICBncmFzc2hvcHBlcl9ueW1waDogMCxcbiAgZ3Jhc3Nob3BwZXJfYWR1bHQ6IDAsXG4gIHBvbmRfaW5zZWN0X3ByZXk6IE1hdGguUEkgLyAyLFxuICByYXJlX2x1bmFfbW90aDogMCxcbiAgbWlsa3dlZWRfbGVhZjogMCxcbiAgYXF1YXRpY19hbGdhZTogMCxcbiAgbWVhZG93X2Nsb3ZlcjogMCxcbn07XG5cbmludGVyZmFjZSBGb29kRW50aXR5IHtcbiAga2luZDogRm9vZEtpbmQ7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBnbG93OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgaGlkZGVuOiBib29sZWFuO1xuICB3YXNoaW5nQXdheTogYm9vbGVhbjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG4gIGJvYlBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDdXJpb3VzRnJvZ0VudGl0eSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBzaGFkb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICByaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdGFyZ2V0WDogbnVtYmVyO1xuICB0YXJnZXRZOiBudW1iZXI7XG4gIHN0YXRlOiAnaWRsZScgfCAndGVsZWdyYXBoJyB8ICdsZWFwaW5nJztcbiAgdGltZXI6IG51bWJlcjtcbiAgbGVhcFN0YXJ0WDogbnVtYmVyO1xuICBsZWFwU3RhcnRZOiBudW1iZXI7XG4gIGxlYXBQcm9ncmVzczogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUmFyZU1vdGhFbnRpdHkge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgZ2xvdzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgYWN0aXZlOiBib29sZWFuO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgY2FwdHVyZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgTWVhZG93U2NlbmVCcmlkZ2Uge1xuICBvbkh1ZFN5bmM6ICgpID0+IHZvaWQ7XG4gIG9uVG9hc3Q6IChtc2c6IHN0cmluZywgZHVyYXRpb25Ncz86IG51bWJlcikgPT4gdm9pZDtcbiAgb25CYWRnZVVubG9jazogKGJhZGdlSWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25SYXJlU2lnaHRpbmc6IChzcGVjaWVzTmFtZTogc3RyaW5nKSA9PiB2b2lkO1xuICBvbldpbnRlckFycml2ZTogKGNvbXBsZXRlZEVhcmx5OiBib29sZWFuLCBzY29yZTogbnVtYmVyKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgTWVhZG93U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgYnJpZGdlITogTWVhZG93U2NlbmVCcmlkZ2U7XG5cbiAgcHVibGljIGlzUGxheWluZyA9IGZhbHNlO1xuICBwdWJsaWMgaXNQYXVzZWQgPSBmYWxzZTtcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIGFjdGl2ZVNwZWNpZXM6IFNwZWNpZXNJZCA9ICdtb25hcmNoJztcbiAgcHVibGljIG1hZ25pZnlpbmdHbGFzcyA9IGZhbHNlO1xuICBwdWJsaWMgc2Vhc29uRWxhcHNlZCA9IDA7XG4gIHB1YmxpYyByZWFkb25seSBzZWFzb25EdXJhdGlvbiA9IDEwNTsgLy8gc2Vjb25kcyBmcm9tIFNwcmluZyB0byBGaXJzdCBGcm9zdFxuXG4gIHB1YmxpYyByYWluVGltZXIgPSAwO1xuICBwdWJsaWMgcmFpbkNvb2xkb3duID0gMjY7XG4gIHB1YmxpYyBtaXJyb3JUaW1lciA9IDA7XG4gIHB1YmxpYyBtaXJyb3JDb29sZG93biA9IDQwO1xuXG4gIHB1YmxpYyBjcmVhdHVyZXM6IFJlY29yZDxTcGVjaWVzSWQsIENyZWF0dXJlUnVudGltZT4gPSB7fSBhcyBSZWNvcmQ8U3BlY2llc0lkLCBDcmVhdHVyZVJ1bnRpbWU+O1xuICBwdWJsaWMgdW5sb2NrZWRCYWRnZXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHVibGljIHJhcmVTaWdodGluZ3MgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICBwcml2YXRlIGNyZWF0dXJlU3ByaXRlcyA9IG5ldyBNYXA8U3BlY2llc0lkLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG4gIHByaXZhdGUgY3JlYXR1cmVTaGFkb3dzID0gbmV3IE1hcDxTcGVjaWVzSWQsIFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlPigpO1xuICBwcml2YXRlIGNyZWF0dXJlTGFiZWxzID0gbmV3IE1hcDxTcGVjaWVzSWQsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PigpO1xuICBwcml2YXRlIHNlbGVjdGlvblJpbmchOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIGJlYWNvblJpbmchOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIGRlY2tSaW5nITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcHJpdmF0ZSBsZW5zT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3ZWF0aGVyT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByYWluRHJvcHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGxlbjogbnVtYmVyOyBzcGVlZDogbnVtYmVyIH1bXSA9IFtdO1xuXG4gIHByaXZhdGUgZm9vZHM6IEZvb2RFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIGN1cmlvdXNGcm9nczogQ3VyaW91c0Zyb2dFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIHJhcmVNb3RoITogUmFyZU1vdGhFbnRpdHk7XG4gIHByaXZhdGUgZGVja0Nvb2xkb3duID0gMDtcblxuICBwcml2YXRlIHBvaW50ZXJUYXJnZXQ6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBvaW50ZXJEb3duID0gZmFsc2U7XG4gIHByaXZhdGUgY3Vyc29ycyE6IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIHdhc2QhOiB7IFc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7IEE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7IFM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7IEQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXkgfTtcblxuICBwcml2YXRlIGh1ZFN5bmNBY2N1bSA9IDA7XG4gIHByaXZhdGUgd2ludGVyVHJpZ2dlcmVkID0gZmFsc2U7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdNZWFkb3dTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdtZWFkb3dfcG9uZCcpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ21lYWRvd19wb25kJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9tZWFkb3dfcG9uZC5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnZnJvc3Rfc2NyYW1ibGUnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdmcm9zdF9zY3JhbWJsZScsICdhc3NldHMvYmFja2dyb3VuZHMvZnJvc3Rfc2NyYW1ibGUucG5nJyk7XG4gICAgfVxuXG4gICAgY29uc3Qgc3ByaXRlcyA9IFtcbiAgICAgICdtb25hcmNoX2NhdGVycGlsbGFyJyxcbiAgICAgICdtb25hcmNoX2NocnlzYWxpcycsXG4gICAgICAnbW9uYXJjaF9hZHVsdCcsXG4gICAgICAnZnJvZ190YWRwb2xlJyxcbiAgICAgICdmcm9nX2FkdWx0JyxcbiAgICAgICdjdXJpb3VzX2Zyb2cnLFxuICAgICAgJ2RyYWdvbmZseV9ueW1waCcsXG4gICAgICAnZHJhZ29uZmx5X2FkdWx0JyxcbiAgICAgICdncmFzc2hvcHBlcl9ueW1waCcsXG4gICAgICAnZ3Jhc3Nob3BwZXJfYWR1bHQnLFxuICAgICAgJ21pbGt3ZWVkX2xlYWYnLFxuICAgICAgJ2FxdWF0aWNfYWxnYWUnLFxuICAgICAgJ21lYWRvd19jbG92ZXInLFxuICAgICAgJ3BvbmRfaW5zZWN0X3ByZXknLFxuICAgICAgJ2NocnlzYWxpc19icmFuY2gnLFxuICAgICAgJ3JlZWRfY2x1bXAnLFxuICAgICAgJ29ic2VydmF0aW9uX2RlY2snLFxuICAgICAgJ3JhcmVfbHVuYV9tb3RoJyxcbiAgICBdO1xuICAgIGZvciAoY29uc3Qga2V5IG9mIHNwcml0ZXMpIHtcbiAgICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoa2V5KSkge1xuICAgICAgICB0aGlzLmxvYWQuaW1hZ2Uoa2V5LCBgYXNzZXRzL3Nwcml0ZXMvJHtrZXl9LnBuZ2ApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLndpbnRlclRyaWdnZXJlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuYWN0aXZlU3BlY2llcyA9ICdtb25hcmNoJztcbiAgICB0aGlzLm1hZ25pZnlpbmdHbGFzcyA9IGZhbHNlO1xuICAgIHRoaXMuc2Vhc29uRWxhcHNlZCA9IDA7XG4gICAgdGhpcy5yYWluVGltZXIgPSAwO1xuICAgIHRoaXMucmFpbkNvb2xkb3duID0gMjY7XG4gICAgdGhpcy5taXJyb3JUaW1lciA9IDA7XG4gICAgdGhpcy5taXJyb3JDb29sZG93biA9IDQwO1xuICAgIHRoaXMuZGVja0Nvb2xkb3duID0gMDtcbiAgICB0aGlzLnBvaW50ZXJUYXJnZXQgPSBudWxsO1xuICAgIHRoaXMucG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICB0aGlzLmZvb2RzID0gW107XG4gICAgdGhpcy5jdXJpb3VzRnJvZ3MgPSBbXTtcbiAgICB0aGlzLmNyZWF0dXJlU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMuY3JlYXR1cmVTaGFkb3dzLmNsZWFyKCk7XG4gICAgdGhpcy5jcmVhdHVyZUxhYmVscy5jbGVhcigpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCb3VuZHMoMCwgMCwgV09STERfV0lEVEgsIFdPUkxEX0hFSUdIVCk7XG5cbiAgICAvLyBGdWxsLWJsZWVkIHdhdGVyY29sb3IgcG9uZCAmIG1lYWRvdyBtYXBcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmltYWdlKFdPUkxEX1dJRFRIIC8gMiwgV09STERfSEVJR0hUIC8gMiwgJ21lYWRvd19wb25kJyk7XG4gICAgYmcuc2V0RGlzcGxheVNpemUoV09STERfV0lEVEgsIFdPUkxEX0hFSUdIVCk7XG4gICAgYmcuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBTdWJ0bGUgem9uZSB3YXRlcmNvbG9yIGxhYmVscyBkaXJlY3RseSBwYWludGVkIG9uIHRoZSBtYXBcbiAgICBjb25zdCB6b25lTGFiZWxTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgZm9udFN0eWxlOiAnaXRhbGljJyxcbiAgICAgIGNvbG9yOiAnIzJkNGEzZScsXG4gICAgICBzdHJva2U6ICcjZmFmM2UwJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICB9O1xuICAgIHRoaXMuYWRkLnRleHQoMTkwLCA1NiwgJ1BvbmQgWm9uZScsIHpvbmVMYWJlbFN0eWxlKS5zZXRBbHBoYSgwLjc1KS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmFkZC50ZXh0KDY4NSwgNTYsICdTaG9yZWxpbmUgJiBSZWVkcycsIHpvbmVMYWJlbFN0eWxlKS5zZXRBbHBoYSgwLjc1KS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmFkZC50ZXh0KDExOTAsIDU2LCAnU3VubnkgTWVhZG93Jywgem9uZUxhYmVsU3R5bGUpLnNldEFscGhhKDAuNzUpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gU2hlbHRlcnM6IENocnlzYWxpcyBCcmFuY2hlc1xuICAgIGZvciAoY29uc3QgcG9zIG9mIFNIRUxURVJfU1BPVFMuYnJhbmNoZXMpIHtcbiAgICAgIGNvbnN0IGJyID0gdGhpcy5hZGQuaW1hZ2UocG9zLngsIHBvcy55LCAnY2hyeXNhbGlzX2JyYW5jaCcpLnNldFNjYWxlKDAuNTYpLnNldERlcHRoKDE4KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGJyLFxuICAgICAgICBhbmdsZTogeyBmcm9tOiAtMi4yLCB0bzogMi4yIH0sXG4gICAgICAgIGR1cmF0aW9uOiAyODAwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU2hlbHRlcnM6IFBvbmQgUmVlZHNcbiAgICBmb3IgKGNvbnN0IHBvcyBvZiBTSEVMVEVSX1NQT1RTLnJlZWRzKSB7XG4gICAgICBjb25zdCByZCA9IHRoaXMuYWRkLmltYWdlKHBvcy54LCBwb3MueSwgJ3JlZWRfY2x1bXAnKS5zZXRTY2FsZSgwLjUyKS5zZXREZXB0aCgxNik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiByZCxcbiAgICAgICAgYW5nbGU6IHsgZnJvbTogLTMsIHRvOiAzIH0sXG4gICAgICAgIGR1cmF0aW9uOiAyNDAwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gT2JzZXJ2YXRpb24gRGVja1xuICAgIGNvbnN0IGRlY2tQb3MgPSBTSEVMVEVSX1NQT1RTLm9ic2VydmF0aW9uRGVjaztcbiAgICB0aGlzLmRlY2tSaW5nID0gdGhpcy5hZGQuY2lyY2xlKGRlY2tQb3MueCwgZGVja1Bvcy55LCA3MCwgMHhmMmM5NGMsIDAuMTYpLnNldERlcHRoKDQpO1xuICAgIHRoaXMuZGVja1Jpbmcuc2V0U3Ryb2tlU3R5bGUoMywgMHhkOTliMjYsIDAuNyk7XG4gICAgdGhpcy5hZGQuaW1hZ2UoZGVja1Bvcy54LCBkZWNrUG9zLnksICdvYnNlcnZhdGlvbl9kZWNrJykuc2V0U2NhbGUoMC40Nikuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5hZGRcbiAgICAgIC50ZXh0KGRlY2tQb3MueCwgZGVja1Bvcy55ICsgNjYsICdPYnNlcnZhdGlvbiBEZWNrJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhIFJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjM2IyZTFlJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyNTAsMjQzLDIyNCwwLjg1KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNywgeTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDkpO1xuXG4gICAgLy8gU2VsZWN0aW9uICYgc2hlbHRlciBiZWFjb24gcmluZ3NcbiAgICB0aGlzLnNlbGVjdGlvblJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMzQsIDB4ZmRmMGMyLCAwLjE4KS5zZXREZXB0aCgxMSk7XG4gICAgdGhpcy5zZWxlY3Rpb25SaW5nLnNldFN0cm9rZVN0eWxlKDMsIDB4NGE3YzU5LCAwLjk1KTtcblxuICAgIHRoaXMuYmVhY29uUmluZyA9IHRoaXMuYWRkLmNpcmNsZSgtNTAwLCAtNTAwLCA0OCwgMHhmNmQ1NWMsIDAuMTQpLnNldERlcHRoKDkpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuYmVhY29uUmluZy5zZXRTdHJva2VTdHlsZSgzLCAweGQ5OWIyNiwgMC45KTtcblxuICAgIC8vIEluaXRpYWxpemUgYWxsIDQgY3JlYXR1cmVzXG4gICAgZm9yIChjb25zdCBpZCBvZiBTUEVDSUVTX09SREVSKSB7XG4gICAgICBjb25zdCBjZmcgPSBTUEVDSUVTX0NPTkZJR1NbaWRdO1xuICAgICAgY29uc3Qgc3RhZ2UwID0gY2ZnLnN0YWdlc1swXTtcbiAgICAgIHRoaXMuY3JlYXR1cmVzW2lkXSA9IHtcbiAgICAgICAgc3BlY2llc0lkOiBpZCxcbiAgICAgICAgc3RhZ2VJbmRleDogMCxcbiAgICAgICAgZm9vZENvbGxlY3RlZDogMCxcbiAgICAgICAgeDogY2ZnLnN0YXJ0UG9zLngsXG4gICAgICAgIHk6IGNmZy5zdGFydFBvcy55LFxuICAgICAgICB2eDogMCxcbiAgICAgICAgdnk6IDAsXG4gICAgICAgIG1ldGFtb3JwaG9zaW5nVGltZXI6IDAsXG4gICAgICAgIHN0dW5UaW1lcjogMCxcbiAgICAgICAgY29tcGxldGVkQmVmb3JlRnJvc3Q6IGZhbHNlLFxuICAgICAgICBpc0FkdWx0OiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIGNvbnN0IHNoYWRvdyA9IHRoaXMuYWRkLmVsbGlwc2UoY2ZnLnN0YXJ0UG9zLngsIGNmZy5zdGFydFBvcy55ICsgMTgsIDM4LCAxNiwgMHgyMDMwMjgsIDAuMjQpLnNldERlcHRoKDEwKTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShjZmcuc3RhcnRQb3MueCwgY2ZnLnN0YXJ0UG9zLnksIHN0YWdlMC5zcHJpdGVLZXkpXG4gICAgICAgIC5zZXRTY2FsZShzdGFnZTAuc2NhbGUpXG4gICAgICAgIC5zZXREZXB0aCgxMilcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgc3ByaXRlLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuaXNQbGF5aW5nKSByZXR1cm47XG4gICAgICAgIG1lYWRvd0F1ZGlvLnVubG9jaygpO1xuICAgICAgICBpZiAodGhpcy5hY3RpdmVTcGVjaWVzICE9PSBpZCkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0U3BlY2llcyhpZCk7XG4gICAgICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBUYXBwaW5nIGFjdGl2ZSBjcmVhdHVyZSBoYXRjaGVzIGVnZyBpbW1lZGlhdGVseSBpZiBpbiBlZ2cgc3RhZ2VcbiAgICAgICAgICB0aGlzLnRyeUhhdGNoRWdnKGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY2ZnLnN0YXJ0UG9zLngsIGNmZy5zdGFydFBvcy55ICsgMzQsIGAke2NmZy5zaG9ydE5hbWV9OiAke3N0YWdlMC5sYWJlbH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYSBSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyMyYzI0MWInLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMjUwLDI0MywyMjQsMC44OCknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldERlcHRoKDE1KTtcblxuICAgICAgdGhpcy5jcmVhdHVyZVNoYWRvd3Muc2V0KGlkLCBzaGFkb3cpO1xuICAgICAgdGhpcy5jcmVhdHVyZVNwcml0ZXMuc2V0KGlkLCBzcHJpdGUpO1xuICAgICAgdGhpcy5jcmVhdHVyZUxhYmVscy5zZXQoaWQsIGxhYmVsKTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBpbml0aWFsIGZvb2QgaXRlbXMgYWNyb3NzIHpvbmVzXG4gICAgdGhpcy5zcGF3bkluaXRpYWxGb29kcygpO1xuXG4gICAgLy8gU3Bhd24gMiBDdXJpb3VzIExlYXBpbmcgQnVsbGZyb2dzIChOUEMgaGF6YXJkcylcbiAgICB0aGlzLnNwYXduQ3VyaW91c0Zyb2coNTYwLCAzOTApO1xuICAgIHRoaXMuc3Bhd25DdXJpb3VzRnJvZyg5MjAsIDYyMCk7XG5cbiAgICAvLyBSYXJlIHdhbmRlcmluZyBMdW5hIE1vdGggKGluYWN0aXZlIHVudGlsIE9ic2VydmF0aW9uIERlY2sgdmlzaXRlZClcbiAgICBjb25zdCBtb3RoR2xvdyA9IHRoaXMuYWRkLmNpcmNsZSgtMzAwLCAtMzAwLCAzOCwgMHhkNGY3ZGMsIDAuMzUpLnNldERlcHRoKDIxKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb25zdCBtb3RoU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoLTMwMCwgLTMwMCwgJ3JhcmVfbHVuYV9tb3RoJykuc2V0U2NhbGUoMC4zMikuc2V0RGVwdGgoMjIpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucmFyZU1vdGggPSB7XG4gICAgICBzcHJpdGU6IG1vdGhTcHJpdGUsXG4gICAgICBnbG93OiBtb3RoR2xvdyxcbiAgICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgICB4OiAtMzAwLFxuICAgICAgeTogLTMwMCxcbiAgICAgIHZ4OiAwLFxuICAgICAgdnk6IDAsXG4gICAgICBjYXB0dXJlZDogZmFsc2UsXG4gICAgfTtcblxuICAgIC8vIFdlYXRoZXIgJiBNYWduaWZ5aW5nIEdsYXNzIHNjcmVlbiBvdmVybGF5cyAoc2Nyb2xsRmFjdG9yIDApXG4gICAgdGhpcy53ZWF0aGVyT3ZlcmxheSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKDQwKTtcbiAgICB0aGlzLmxlbnNPdmVybGF5ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXRTY3JvbGxGYWN0b3IoMCkuc2V0RGVwdGgoNDIpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjU7IGkrKykge1xuICAgICAgdGhpcy5yYWluRHJvcHMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiAxNDAwLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogOTAwLFxuICAgICAgICBsZW46IDE0ICsgTWF0aC5yYW5kb20oKSAqIDE0LFxuICAgICAgICBzcGVlZDogNDQwICsgTWF0aC5yYW5kb20oKSAqIDIyMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIElucHV0IHNldHVwXG4gICAgdGhpcy5zZXR1cElucHV0cygpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBmcmFtaW5nICYgY2FtZXJhIGZvbGxvd1xuICAgIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy51cGRhdGVDYW1lcmFMYXlvdXQoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IGFjdGl2ZVNwcml0ZSA9IHRoaXMuY3JlYXR1cmVTcHJpdGVzLmdldCh0aGlzLmFjdGl2ZVNwZWNpZXMpITtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zdGFydEZvbGxvdyhhY3RpdmVTcHJpdGUsIHRydWUsIDAuMSwgMC4xKTtcbiAgICB0aGlzLmJyaWRnZT8ub25IdWRTeW5jKCk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwSW5wdXRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMud2FzZCA9IHtcbiAgICAgICAgVzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBBOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIFM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgRDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgfTtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQub24oJ2tleWRvd24tT05FJywgKCkgPT4gdGhpcy5pc1BsYXlpbmcgJiYgdGhpcy5zZWxlY3RTcGVjaWVzKCdtb25hcmNoJykpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZC5vbigna2V5ZG93bi1UV08nLCAoKSA9PiB0aGlzLmlzUGxheWluZyAmJiB0aGlzLnNlbGVjdFNwZWNpZXMoJ2Zyb2cnKSk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLVRIUkVFJywgKCkgPT4gdGhpcy5pc1BsYXlpbmcgJiYgdGhpcy5zZWxlY3RTcGVjaWVzKCdkcmFnb25mbHknKSk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLUZPVVInLCAoKSA9PiB0aGlzLmlzUGxheWluZyAmJiB0aGlzLnNlbGVjdFNwZWNpZXMoJ2dyYXNzaG9wcGVyJykpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZC5vbigna2V5ZG93bi1NJywgKCkgPT4gdGhpcy5pc1BsYXlpbmcgJiYgdGhpcy50b2dnbGVNYWduaWZ5aW5nR2xhc3MoKSk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5pc1BsYXlpbmcpIHtcbiAgICAgICAgICB0aGlzLnRyeUhhdGNoRWdnKHRoaXMuYWN0aXZlU3BlY2llcyk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNQbGF5aW5nIHx8IHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICAgIG1lYWRvd0F1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5wb2ludGVyRG93biA9IHRydWU7XG4gICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLnBvaW50ZXJUYXJnZXQgPSB7IHg6IHdvcmxkUHQueCwgeTogd29ybGRQdC55IH07XG4gICAgICB0aGlzLnRyeUhhdGNoRWdnKHRoaXMuYWN0aXZlU3BlY2llcyk7XG4gICAgICB0aGlzLnNwYXduUmlwcGxlKHdvcmxkUHQueCwgd29ybGRQdC55LCB3b3JsZFB0LnggPCBQT05EX01BWF9YID8gMHg5YmUyZTAgOiAweGY0ZTNhMSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzUGxheWluZyB8fCB0aGlzLmlzUGF1c2VkIHx8ICF0aGlzLnBvaW50ZXJEb3duKSByZXR1cm47XG4gICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLnBvaW50ZXJUYXJnZXQgPSB7IHg6IHdvcmxkUHQueCwgeTogd29ybGRQdC55IH07XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJEb3duID0gZmFsc2U7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlQ2FtZXJhTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcz8ubWFpbjtcbiAgICBpZiAoIWNhbSkgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBiYXNlWm9vbSA9IE1hdGgubWF4KDAuNzIsIE1hdGgubWluKDEuMTIsIE1hdGgubWluKHcgLyAxMTgwLCBoIC8gNjgwKSkpO1xuICAgIGNvbnN0IHRhcmdldFpvb20gPSB0aGlzLm1hZ25pZnlpbmdHbGFzcyA/IGJhc2Vab29tICogMS4zNSA6IGJhc2Vab29tO1xuICAgIGNhbS5zZXRab29tKHRhcmdldFpvb20pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0U2Vhc29uKCk6IHZvaWQge1xuICAgIG1lYWRvd0F1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuaXNQbGF5aW5nID0gdHJ1ZTtcbiAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5icmlkZ2U/Lm9uVG9hc3QoJ0d1aWRlIGVhY2ggY3JlYXR1cmUgdGhyb3VnaCBpdHMgbGlmZSBjeWNsZSBiZWZvcmUgRmlyc3QgRnJvc3QhJywgMzIwMCk7XG4gICAgdGhpcy5icmlkZ2U/Lm9uSHVkU3luYygpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFNwZWNpZXMoaWQ6IFNwZWNpZXNJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZVNwZWNpZXMgPT09IGlkKSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVTcGVjaWVzID0gaWQ7XG4gICAgdGhpcy5wb2ludGVyVGFyZ2V0ID0gbnVsbDtcbiAgICBtZWFkb3dBdWRpby5wbGF5U2Z4KCd1aScsIDAuNDUpO1xuICAgIGNvbnN0IHNwID0gdGhpcy5jcmVhdHVyZVNwcml0ZXMuZ2V0KGlkKTtcbiAgICBpZiAoc3ApIHtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnN0YXJ0Rm9sbG93KHNwLCB0cnVlLCAwLjEsIDAuMSk7XG4gICAgfVxuICAgIHRoaXMuYnJpZGdlPy5vbkh1ZFN5bmMoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNYWduaWZ5aW5nR2xhc3MoKTogdm9pZCB7XG4gICAgdGhpcy5tYWduaWZ5aW5nR2xhc3MgPSAhdGhpcy5tYWduaWZ5aW5nR2xhc3M7XG4gICAgbWVhZG93QXVkaW8ucGxheVNmeCgndWknLCAwLjUpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBiYXNlWm9vbSA9IE1hdGgubWF4KDAuNzIsIE1hdGgubWluKDEuMTIsIE1hdGgubWluKHcgLyAxMTgwLCBoIC8gNjgwKSkpO1xuICAgIGNvbnN0IHRhcmdldFpvb20gPSB0aGlzLm1hZ25pZnlpbmdHbGFzcyA/IGJhc2Vab29tICogMS4zNSA6IGJhc2Vab29tO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmNhbWVyYXMubWFpbixcbiAgICAgIHpvb206IHRhcmdldFpvb20sXG4gICAgICBkdXJhdGlvbjogMjgwLFxuICAgICAgZWFzZTogJ1NpbmUuZWFzZU91dCcsXG4gICAgfSk7XG4gICAgdGhpcy5icmlkZ2U/Lm9uVG9hc3QoXG4gICAgICB0aGlzLm1hZ25pZnlpbmdHbGFzcyA/ICdNYWduaWZ5aW5nIEdsYXNzIE9OIFx1MjAxNCAyeCBmYXN0ZXIgZm9yYWdpbmcgJiBoaWRkZW4gZm9vZCBzaWdodCEnIDogJ01hZ25pZnlpbmcgR2xhc3MgT0ZGJyxcbiAgICAgIDIwMDBcbiAgICApO1xuICAgIHRoaXMuYnJpZGdlPy5vbkh1ZFN5bmMoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTZWFzb25OYW1lKCk6IFNlYXNvbk5hbWUge1xuICAgIGNvbnN0IHAgPSB0aGlzLnNlYXNvbkVsYXBzZWQgLyB0aGlzLnNlYXNvbkR1cmF0aW9uO1xuICAgIGlmIChwIDwgMC4zNCkgcmV0dXJuICdTcHJpbmcnO1xuICAgIGlmIChwIDwgMC42OCkgcmV0dXJuICdTdW1tZXInO1xuICAgIGlmIChwIDwgMC45NikgcmV0dXJuICdBdXR1bW4nO1xuICAgIHJldHVybiAnRmlyc3QgRnJvc3QnO1xuICB9XG5cbiAgcHVibGljIGdldFNlYXNvblByb2dyZXNzKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIE1hdGgubWluKDEsIHRoaXMuc2Vhc29uRWxhcHNlZCAvIHRoaXMuc2Vhc29uRHVyYXRpb24pO1xuICB9XG5cbiAgcHVibGljIGdldEFkdWx0c0NvbXBsZXRlZENvdW50KCk6IG51bWJlciB7XG4gICAgbGV0IGNvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIFNQRUNJRVNfT1JERVIpIHtcbiAgICAgIGlmICh0aGlzLmNyZWF0dXJlc1tpZF0/LmlzQWR1bHQpIGNvdW50Kys7XG4gICAgfVxuICAgIHJldHVybiBjb3VudDtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Jbml0aWFsRm9vZHMoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHRoaXMuc3Bhd25Gb29kKCdtaWxrd2VlZCcsIGkgPT09IDUpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB0aGlzLnNwYXduRm9vZCgnYWxnYWUnLCBpID09PSA1KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykgdGhpcy5zcGF3bkZvb2QoJ3BvbmRfYnVnJywgaSA9PT0gNSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHRoaXMuc3Bhd25Gb29kKCdjbG92ZXInLCBpID09PSA1KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Gb29kKGtpbmQ6IEZvb2RLaW5kLCBoaWRkZW4gPSBmYWxzZSk6IHZvaWQge1xuICAgIGxldCB4ID0gMzAwO1xuICAgIGxldCB5ID0gNTAwO1xuICAgIGxldCBzcHJpdGVLZXkgPSAnbWlsa3dlZWRfbGVhZic7XG4gICAgbGV0IHNjYWxlID0gMC4yMTtcblxuICAgIGlmIChraW5kID09PSAnbWlsa3dlZWQnKSB7XG4gICAgICB4ID0gUGhhc2VyLk1hdGguQmV0d2VlbihNRUFET1dfTUlOX1ggKyA3MCwgV09STERfV0lEVEggLSAxMjApO1xuICAgICAgeSA9IFBoYXNlci5NYXRoLkJldHdlZW4oMTIwLCBXT1JMRF9IRUlHSFQgLSAxMjApO1xuICAgICAgc3ByaXRlS2V5ID0gJ21pbGt3ZWVkX2xlYWYnO1xuICAgICAgc2NhbGUgPSAwLjIyO1xuICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ2Nsb3ZlcicpIHtcbiAgICAgIHggPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKE1FQURPV19NSU5fWCArIDcwLCBXT1JMRF9XSURUSCAtIDEyMCk7XG4gICAgICB5ID0gUGhhc2VyLk1hdGguQmV0d2VlbigxMzAsIFdPUkxEX0hFSUdIVCAtIDEyMCk7XG4gICAgICBzcHJpdGVLZXkgPSAnbWVhZG93X2Nsb3Zlcic7XG4gICAgICBzY2FsZSA9IDAuMjI7XG4gICAgfSBlbHNlIGlmIChraW5kID09PSAnYWxnYWUnKSB7XG4gICAgICB4ID0gUGhhc2VyLk1hdGguQmV0d2Vlbig5NSwgUE9ORF9NQVhfWCAtIDY1KTtcbiAgICAgIHkgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDEyMCwgV09STERfSEVJR0hUIC0gMTIwKTtcbiAgICAgIHNwcml0ZUtleSA9ICdhcXVhdGljX2FsZ2FlJztcbiAgICAgIHNjYWxlID0gMC4yMTtcbiAgICB9IGVsc2Uge1xuICAgICAgeCA9IFBoYXNlci5NYXRoLkJldHdlZW4oMTIwLCBTSE9SRV9NQVhfWCAtIDgwKTtcbiAgICAgIHkgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDEyMCwgV09STERfSEVJR0hUIC0gMTIwKTtcbiAgICAgIHNwcml0ZUtleSA9ICdwb25kX2luc2VjdF9wcmV5JztcbiAgICAgIHNjYWxlID0gMC4xOTtcbiAgICB9XG5cbiAgICBjb25zdCBnbG93ID0gdGhpcy5hZGQuY2lyY2xlKHgsIHksIDIyLCBoaWRkZW4gPyAweGZmZTA2NiA6IDB4ZmZmZmZmLCBoaWRkZW4gPyAwLjIyIDogMC4xKS5zZXREZXB0aCg3KTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCBzcHJpdGVLZXkpLnNldFNjYWxlKHNjYWxlKS5zZXREZXB0aCg4KTtcbiAgICBpZiAoaGlkZGVuKSB7XG4gICAgICBzcHJpdGUuc2V0QWxwaGEoMC4zMik7XG4gICAgfVxuXG4gICAgdGhpcy5mb29kcy5wdXNoKHtcbiAgICAgIGtpbmQsXG4gICAgICBzcHJpdGUsXG4gICAgICBnbG93LFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICBoaWRkZW4sXG4gICAgICB3YXNoaW5nQXdheTogZmFsc2UsXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgYmFzZVNjYWxlOiBzY2FsZSxcbiAgICAgIGJvYlBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ3VyaW91c0Zyb2coeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzaGFkb3cgPSB0aGlzLmFkZC5lbGxpcHNlKHgsIHkgKyAyMCwgNTIsIDIyLCAweDFlMmMyMiwgMC4yOCkuc2V0RGVwdGgoMTApO1xuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgNDIsIDB4Yjg0YTM5LCAwLjA4KS5zZXREZXB0aCg5KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICByaW5nLnNldFN0cm9rZVN0eWxlKDMsIDB4Yjg0YTM5LCAwLjc1KTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCAnY3VyaW91c19mcm9nJykuc2V0U2NhbGUoMC4zMikuc2V0RGVwdGgoMTQpO1xuICAgIHRoaXMuY3VyaW91c0Zyb2dzLnB1c2goe1xuICAgICAgc3ByaXRlLFxuICAgICAgc2hhZG93LFxuICAgICAgcmluZyxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdGFyZ2V0WDogeCxcbiAgICAgIHRhcmdldFk6IHksXG4gICAgICBzdGF0ZTogJ2lkbGUnLFxuICAgICAgdGltZXI6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAxLjUsXG4gICAgICBsZWFwU3RhcnRYOiB4LFxuICAgICAgbGVhcFN0YXJ0WTogeSxcbiAgICAgIGxlYXBQcm9ncmVzczogMCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5SGF0Y2hFZ2coaWQ6IFNwZWNpZXNJZCk6IHZvaWQge1xuICAgIGNvbnN0IHJ0ID0gdGhpcy5jcmVhdHVyZXNbaWRdO1xuICAgIGNvbnN0IGNmZyA9IFNQRUNJRVNfQ09ORklHU1tpZF07XG4gICAgY29uc3Qgc3RhZ2UgPSBjZmcuc3RhZ2VzW3J0LnN0YWdlSW5kZXhdO1xuICAgIGlmIChzdGFnZS5pc0VnZyAmJiBydC5tZXRhbW9ycGhvc2luZ1RpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMuYWR2YW5jZVN0YWdlKGlkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VTdGFnZShpZDogU3BlY2llc0lkKTogdm9pZCB7XG4gICAgY29uc3QgcnQgPSB0aGlzLmNyZWF0dXJlc1tpZF07XG4gICAgY29uc3QgY2ZnID0gU1BFQ0lFU19DT05GSUdTW2lkXTtcbiAgICBpZiAocnQuc3RhZ2VJbmRleCA+PSBjZmcuc3RhZ2VzLmxlbmd0aCAtIDEpIHJldHVybjtcblxuICAgIHJ0LnN0YWdlSW5kZXggKz0gMTtcbiAgICBydC5mb29kQ29sbGVjdGVkID0gMDtcbiAgICBjb25zdCBuZXh0U3RhZ2UgPSBjZmcuc3RhZ2VzW3J0LnN0YWdlSW5kZXhdO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuY3JlYXR1cmVTcHJpdGVzLmdldChpZCkhO1xuXG4gICAgLy8gQ2hhcm1pbmcgd2F0ZXJjb2xvciBtZXRhbW9ycGhvc2lzIGJ1cnN0XG4gICAgdGhpcy5wbGF5TWV0YW1vcnBob3Npc0VmZmVjdChydC54LCBydC55LCBjZmcuYWNjZW50Q29sb3IpO1xuICAgIG1lYWRvd0F1ZGlvLnBsYXlTZngoJ21ldGFtb3JwaG9zaXMnLCAwLjY1KTtcblxuICAgIHNwcml0ZS5zZXRUZXh0dXJlKG5leHRTdGFnZS5zcHJpdGVLZXkpO1xuICAgIHNwcml0ZS5zZXRTY2FsZShuZXh0U3RhZ2Uuc2NhbGUgKiAwLjQ1KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogc3ByaXRlLFxuICAgICAgc2NhbGU6IG5leHRTdGFnZS5zY2FsZSxcbiAgICAgIGR1cmF0aW9uOiA0MjAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMuc2NvcmUgKz0gMTIwO1xuXG4gICAgaWYgKG5leHRTdGFnZS5pc1B1cGEpIHtcbiAgICAgIHJ0Lm1ldGFtb3JwaG9zaW5nVGltZXIgPSAyLjY7XG4gICAgICB0aGlzLmJyaWRnZT8ub25Ub2FzdChgJHtjZmcuc2hvcnROYW1lfSBmb3JtZWQgYSBDaHJ5c2FsaXMhIFB1cGF0aW5nIHNhZmVseS4uLmAsIDI1MDApO1xuICAgIH0gZWxzZSBpZiAobmV4dFN0YWdlLmlzQWR1bHQpIHtcbiAgICAgIHJ0LmlzQWR1bHQgPSB0cnVlO1xuICAgICAgcnQuY29tcGxldGVkQmVmb3JlRnJvc3QgPSB0aGlzLnNlYXNvbkVsYXBzZWQgPCB0aGlzLnNlYXNvbkR1cmF0aW9uO1xuICAgICAgdGhpcy5zY29yZSArPSAyMDA7XG4gICAgICB0aGlzLmJyaWRnZT8ub25Ub2FzdChgJHtjZmcubmFtZX0gcmVhY2hlZCBBZHVsdCBzdGFnZSFgLCAyODAwKTtcblxuICAgICAgLy8gVW5sb2NrIHJlbGV2YW50IGxpZmUtY3ljbGUgYmFkZ2VcbiAgICAgIGlmIChjZmcubWV0YW1vcnBob3NpcyA9PT0gJ2NvbXBsZXRlJykgdGhpcy51bmxvY2tCYWRnZSgnY29tcGxldGVfbWV0YScpO1xuICAgICAgaWYgKGNmZy5tZXRhbW9ycGhvc2lzID09PSAnaW5jb21wbGV0ZScpIHRoaXMudW5sb2NrQmFkZ2UoJ2luY29tcGxldGVfbWV0YScpO1xuICAgICAgaWYgKGNmZy5tZXRhbW9ycGhvc2lzID09PSAnYW1waGliaWFuJykgdGhpcy51bmxvY2tCYWRnZSgnYW1waGliaWFuX2N5Y2xlJyk7XG5cbiAgICAgIC8vIENoZWNrIGlmIGFsbCA0IGNvbXBsZXRlZCBiZWZvcmUgRmlyc3QgRnJvc3QhXG4gICAgICBpZiAodGhpcy5nZXRBZHVsdHNDb21wbGV0ZWRDb3VudCgpID09PSBTUEVDSUVTX09SREVSLmxlbmd0aCAmJiAhdGhpcy53aW50ZXJUcmlnZ2VyZWQpIHtcbiAgICAgICAgdGhpcy51bmxvY2tCYWRnZSgnYmVmb3JlX2Zyb3N0Jyk7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gNDAwO1xuICAgICAgICB0aGlzLmJyaWRnZT8ub25Ub2FzdCgnQWxsIDQgbGlmZSBjeWNsZXMgY29tcGxldGVkIGJlZm9yZSBGaXJzdCBGcm9zdCEgQm9udXMgYmFkZ2UgZWFybmVkIScsIDMyMDApO1xuICAgICAgICB0aGlzLndpbnRlclRyaWdnZXJlZCA9IHRydWU7XG4gICAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyMjAwLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5icmlkZ2U/Lm9uV2ludGVyQXJyaXZlKHRydWUsIHRoaXMuc2NvcmUpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5icmlkZ2U/Lm9uVG9hc3QoYCR7Y2ZnLnNob3J0TmFtZX0gZ3JldyBpbnRvIGEgJHtuZXh0U3RhZ2UubGFiZWx9IWAsIDIyMDApO1xuICAgIH1cblxuICAgIHRoaXMuYnJpZGdlPy5vbkh1ZFN5bmMoKTtcbiAgfVxuXG4gIHByaXZhdGUgdW5sb2NrQmFkZ2UoYmFkZ2VJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWRCYWRnZXMuaGFzKGJhZGdlSWQpKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tlZEJhZGdlcy5hZGQoYmFkZ2VJZCk7XG4gICAgbWVhZG93QXVkaW8ucGxheVNmeCgnYmFkZ2UnLCAwLjY1KTtcbiAgICB0aGlzLmJyaWRnZT8ub25CYWRnZVVubG9jayhiYWRnZUlkKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheU1ldGFtb3JwaG9zaXNFZmZlY3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGFjY2VudEhleDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgY29sb3JOdW0gPSBQaGFzZXIuRGlzcGxheS5Db2xvci5IZXhTdHJpbmdUb0NvbG9yKGFjY2VudEhleCkuY29sb3I7XG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCAxNiwgY29sb3JOdW0sIDAuMjUpLnNldERlcHRoKDI1KTtcbiAgICByaW5nLnNldFN0cm9rZVN0eWxlKDQsIDB4ZmRmMGMyLCAwLjk1KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogcmluZyxcbiAgICAgIHNjYWxlOiAzLjEsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA2MjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICB9KTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTA7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyAxMDtcbiAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCA1LCBpICUgMiA9PT0gMCA/IDB4ZmRmMGMyIDogY29sb3JOdW0sIDAuOTUpLnNldERlcHRoKDI2KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGRvdCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZykgKiA1OCxcbiAgICAgICAgeTogeSArIE1hdGguc2luKGFuZykgKiA1OCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjIsXG4gICAgICAgIGR1cmF0aW9uOiA1NjAsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBkb3QuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blJpcHBsZSh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgOCwgY29sb3IsIDAuMTUpLnNldERlcHRoKDUpO1xuICAgIHIuc2V0U3Ryb2tlU3R5bGUoMiwgY29sb3IsIDAuNzUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiByLFxuICAgICAgc2NhbGU6IDMuMixcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDQyMCxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHIuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBHZW50bGUgYW1iaWVudCBhbmltYXRpb24gZXZlbiBvbiB0aXRsZSBzY3JlZW5cbiAgICB0aGlzLnVwZGF0ZUZvb2RWaXN1YWxzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVdlYXRoZXJPdmVybGF5KGR0KTtcblxuICAgIGlmICghdGhpcy5pc1BsYXlpbmcgfHwgdGhpcy5pc1BhdXNlZCkge1xuICAgICAgdGhpcy51cGRhdGVBbWJpZW50VGl0bGVMaWZlKGR0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTZWFzb25hbCBjbG9ja1xuICAgIGlmICghdGhpcy53aW50ZXJUcmlnZ2VyZWQpIHtcbiAgICAgIHRoaXMuc2Vhc29uRWxhcHNlZCArPSBkdDtcbiAgICAgIGlmICh0aGlzLnNlYXNvbkVsYXBzZWQgPj0gdGhpcy5zZWFzb25EdXJhdGlvbikge1xuICAgICAgICB0aGlzLndpbnRlclRyaWdnZXJlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuYnJpZGdlPy5vblRvYXN0KCdGaXJzdCBGcm9zdCBoYXMgYXJyaXZlZCEgR3VpZGluZyBhZHVsdHMgdG8gV2ludGVyIFNhbmN0dWFyeS4uLicsIDI2MDApO1xuICAgICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTUwMCwgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYnJpZGdlPy5vbldpbnRlckFycml2ZShmYWxzZSwgdGhpcy5zY29yZSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIER5bmFtaWMgSGF6YXJkIDE6IFJhaW5zdG9ybVxuICAgIGlmICh0aGlzLnJhaW5UaW1lciA+IDApIHtcbiAgICAgIHRoaXMucmFpblRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMucmFpblRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5yYWluQ29vbGRvd24gPSAyOCArIE1hdGgucmFuZG9tKCkgKiAxMDtcbiAgICAgICAgLy8gU3Byb3V0IGZyZXNoIGZvb2QgYWZ0ZXIgc3Rvcm1cbiAgICAgICAgdGhpcy5zcGF3bkZvb2QoJ21pbGt3ZWVkJywgZmFsc2UpO1xuICAgICAgICB0aGlzLnNwYXduRm9vZCgnYWxnYWUnLCBmYWxzZSk7XG4gICAgICAgIHRoaXMuc3Bhd25Gb29kKCdwb25kX2J1ZycsIGZhbHNlKTtcbiAgICAgICAgdGhpcy5zcGF3bkZvb2QoJ2Nsb3ZlcicsIGZhbHNlKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yYWluQ29vbGRvd24gLT0gZHQ7XG4gICAgICBpZiAodGhpcy5yYWluQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJSYWluc3Rvcm0oKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEeW5hbWljIEhhemFyZCAyOiBNaXJyb3IgRGltZW5zaW9uIFNoaW1tZXJcbiAgICBpZiAodGhpcy5taXJyb3JUaW1lciA+IDApIHtcbiAgICAgIHRoaXMubWlycm9yVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5taXJyb3JUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMubWlycm9yQ29vbGRvd24gPSAzOCArIE1hdGgucmFuZG9tKCkgKiAxMjtcbiAgICAgICAgdGhpcy5icmlkZ2U/Lm9uVG9hc3QoJ1BvbmQgcmVmbGVjdGlvbiBzZXR0bGVkIFx1MjAxNCBjb250cm9scyBiYWNrIHRvIG5vcm1hbCEnLCAxODAwKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5taXJyb3JDb29sZG93biAtPSBkdDtcbiAgICAgIGlmICh0aGlzLm1pcnJvckNvb2xkb3duIDw9IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyTWlycm9yU2hpbW1lcigpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE9ic2VydmF0aW9uIGRlY2sgY29vbGRvd25cbiAgICBpZiAodGhpcy5kZWNrQ29vbGRvd24gPiAwKSB0aGlzLmRlY2tDb29sZG93biAtPSBkdDtcblxuICAgIC8vIFVwZGF0ZSBhY3RpdmUgY3JlYXR1cmUgbW92ZW1lbnQgJiBhbGwgY3JlYXR1cmVzJyB0aW1lcnNcbiAgICB0aGlzLnVwZGF0ZUFjdGl2ZU1vdmVtZW50KGR0KTtcbiAgICB0aGlzLnVwZGF0ZUNyZWF0dXJlc1N0YXRlKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUN1cmlvdXNGcm9ncyhkdCk7XG4gICAgdGhpcy51cGRhdGVSYXJlTW90aChkdCk7XG4gICAgdGhpcy51cGRhdGVTaGVsdGVyQmVhY29uKCk7XG5cbiAgICB0aGlzLmh1ZFN5bmNBY2N1bSArPSBkdDtcbiAgICBpZiAodGhpcy5odWRTeW5jQWNjdW0gPj0gMC4yKSB7XG4gICAgICB0aGlzLmh1ZFN5bmNBY2N1bSA9IDA7XG4gICAgICB0aGlzLmJyaWRnZT8ub25IdWRTeW5jKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBbWJpZW50VGl0bGVMaWZlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy50aW1lLm5vdyAqIDAuMDAxNTtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIFNQRUNJRVNfT1JERVIpIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5jcmVhdHVyZVNwcml0ZXMuZ2V0KGlkKTtcbiAgICAgIGNvbnN0IHJ0ID0gdGhpcy5jcmVhdHVyZXNbaWRdO1xuICAgICAgaWYgKCFzcCB8fCAhcnQpIGNvbnRpbnVlO1xuICAgICAgc3AueSA9IHJ0LnkgKyBNYXRoLnNpbih0ICsgcnQueCAqIDAuMDEpICogMztcbiAgICB9XG4gICAgdGhpcy51cGRhdGVDdXJpb3VzRnJvZ3MoZHQgKiAwLjUpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyUmFpbnN0b3JtKCk6IHZvaWQge1xuICAgIHRoaXMucmFpblRpbWVyID0gNi41O1xuICAgIG1lYWRvd0F1ZGlvLnBsYXlTZngoJ3JhaW4nLCAwLjU1KTtcbiAgICB0aGlzLmJyaWRnZT8ub25Ub2FzdCgnU3VkZGVuIFJhaW5zdG9ybSEgTG9vc2UgZm9vZCBpdGVtcyBhcmUgd2FzaGluZyBhd2F5IScsIDI4MDApO1xuICAgIC8vIFdhc2ggYXdheSB+MzUlIG9mIHVuaGlkZGVuIGZvb2QgaXRlbXNcbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mb29kcykge1xuICAgICAgaWYgKCFmLmhpZGRlbiAmJiBNYXRoLnJhbmRvbSgpIDwgMC4zOCkge1xuICAgICAgICBmLndhc2hpbmdBd2F5ID0gdHJ1ZTtcbiAgICAgICAgZi52eCA9IC02NSAtIE1hdGgucmFuZG9tKCkgKiA0NTtcbiAgICAgICAgZi52eSA9IDI4ICsgTWF0aC5yYW5kb20oKSAqIDIyO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlck1pcnJvclNoaW1tZXIoKTogdm9pZCB7XG4gICAgdGhpcy5taXJyb3JUaW1lciA9IDYuNTtcbiAgICBtZWFkb3dBdWRpby5wbGF5U2Z4KCdtaXJyb3InLCAwLjYpO1xuICAgIHRoaXMuYnJpZGdlPy5vblRvYXN0KCdNaXJyb3IgU2hpbW1lciEgU3RlZXJpbmcgY29udHJvbHMgYXJlIHRlbXBvcmFyaWx5IGZsaXBwZWQhJywgMzAwMCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFjdGl2ZU1vdmVtZW50KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBpZCA9IHRoaXMuYWN0aXZlU3BlY2llcztcbiAgICBjb25zdCBydCA9IHRoaXMuY3JlYXR1cmVzW2lkXTtcbiAgICBjb25zdCBjZmcgPSBTUEVDSUVTX0NPTkZJR1NbaWRdO1xuICAgIGNvbnN0IHN0YWdlID0gY2ZnLnN0YWdlc1tydC5zdGFnZUluZGV4XTtcblxuICAgIGlmIChydC5zdHVuVGltZXIgPiAwKSB7XG4gICAgICBydC5zdHVuVGltZXIgLT0gZHQ7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHN0YWdlLmlzUHVwYSkge1xuICAgICAgcnQudnggPSAwO1xuICAgICAgcnQudnkgPSAwO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGxldCBpeCA9IDA7XG4gICAgbGV0IGl5ID0gMDtcblxuICAgIC8vIEtleWJvYXJkIGlucHV0XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdD8uaXNEb3duIHx8IHRoaXMud2FzZD8uQT8uaXNEb3duKSBpeCAtPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LnJpZ2h0Py5pc0Rvd24gfHwgdGhpcy53YXNkPy5EPy5pc0Rvd24pIGl4ICs9IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8udXA/LmlzRG93biB8fCB0aGlzLndhc2Q/Llc/LmlzRG93bikgaXkgLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5kb3duPy5pc0Rvd24gfHwgdGhpcy53YXNkPy5TPy5pc0Rvd24pIGl5ICs9IDE7XG5cbiAgICAvLyBIYXJkd2FyZSBHYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICBpZiAoIXBhZCkgY29udGludWU7XG4gICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjIpIGl4ICs9IHBhZC5heGVzWzBdO1xuICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzFdID8/IDApID4gMC4yKSBpeSArPSBwYWQuYXhlc1sxXTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIC8vIFBvaW50ZXIgLyBUb3VjaCBndWlkYW5jZVxuICAgIGlmIChpeCA9PT0gMCAmJiBpeSA9PT0gMCAmJiB0aGlzLnBvaW50ZXJUYXJnZXQpIHtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5wb2ludGVyVGFyZ2V0LnggLSBydC54O1xuICAgICAgY29uc3QgZHkgPSB0aGlzLnBvaW50ZXJUYXJnZXQueSAtIHJ0Lnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGRpc3QgPiAxNCkge1xuICAgICAgICBpeCA9IGR4IC8gZGlzdDtcbiAgICAgICAgaXkgPSBkeSAvIGRpc3Q7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnBvaW50ZXJUYXJnZXQgPSBudWxsO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoaXggIT09IDAgfHwgaXkgIT09IDApIHtcbiAgICAgIHRoaXMucG9pbnRlclRhcmdldCA9IG51bGw7XG4gICAgfVxuXG4gICAgLy8gSGF0Y2ggZWdnIGFzIHNvb24gYXMgcGxheWVyIGd1aWRlcyBpdCFcbiAgICBpZiAoc3RhZ2UuaXNFZ2cgJiYgKE1hdGguYWJzKGl4KSA+IDAuMSB8fCBNYXRoLmFicyhpeSkgPiAwLjEpKSB7XG4gICAgICB0aGlzLnRyeUhhdGNoRWdnKGlkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBNaXJyb3IgRGltZW5zaW9uIGZsaXBzIHN0ZWVyaW5nIVxuICAgIGlmICh0aGlzLm1pcnJvclRpbWVyID4gMCkge1xuICAgICAgaXggPSAtaXg7XG4gICAgICBpeSA9IC1peTtcbiAgICB9XG5cbiAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGl4LCBpeSk7XG4gICAgaWYgKGxlbiA+IDAuMDEpIHtcbiAgICAgIGl4IC89IE1hdGgubWF4KDEsIGxlbik7XG4gICAgICBpeSAvPSBNYXRoLm1heCgxLCBsZW4pO1xuICAgIH1cblxuICAgIGNvbnN0IGJhc2VTcGVlZCA9IHN0YWdlLmlzQWR1bHQgPyAyNDUgOiB0aGlzLm1hZ25pZnlpbmdHbGFzcyA/IDIyNSA6IDE5MDtcbiAgICBydC52eCA9IFBoYXNlci5NYXRoLkxpbmVhcihydC52eCwgaXggKiBiYXNlU3BlZWQsIE1hdGgubWluKDEsIGR0ICogMTApKTtcbiAgICBydC52eSA9IFBoYXNlci5NYXRoLkxpbmVhcihydC52eSwgaXkgKiBiYXNlU3BlZWQsIE1hdGgubWluKDEsIGR0ICogMTApKTtcblxuICAgIGxldCBueCA9IFBoYXNlci5NYXRoLkNsYW1wKHJ0LnggKyBydC52eCAqIGR0LCA1OCwgV09STERfV0lEVEggLSA1OCk7XG4gICAgbGV0IG55ID0gUGhhc2VyLk1hdGguQ2xhbXAocnQueSArIHJ0LnZ5ICogZHQsIDc4LCBXT1JMRF9IRUlHSFQgLSA3OCk7XG5cbiAgICAvLyBFbmZvcmNlIGhhYml0YXQgYm91bmRhcmllcyBnZW50bHlcbiAgICBpZiAoc3RhZ2UuaGFiaXRhdCA9PT0gJ3BvbmQnICYmIG54ID4gUE9ORF9NQVhfWCArIDI1KSB7XG4gICAgICBueCA9IFBPTkRfTUFYX1ggKyAyNTtcbiAgICAgIHJ0LnZ4ID0gLTMwO1xuICAgIH0gZWxzZSBpZiAoc3RhZ2UuaGFiaXRhdCA9PT0gJ21lYWRvdycgJiYgbnggPCBNRUFET1dfTUlOX1ggLSAyNSkge1xuICAgICAgbnggPSBNRUFET1dfTUlOX1ggLSAyNTtcbiAgICAgIHJ0LnZ4ID0gMzA7XG4gICAgfVxuXG4gICAgcnQueCA9IG54O1xuICAgIHJ0LnkgPSBueTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ3JlYXR1cmVzU3RhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHQgPSB0aGlzLnRpbWUubm93ICogMC4wMDU7XG4gICAgY29uc3Qgc3BlZWRNdWx0ID0gdGhpcy5tYWduaWZ5aW5nR2xhc3MgPyAyLjAgOiAxLjA7XG5cbiAgICBmb3IgKGNvbnN0IGlkIG9mIFNQRUNJRVNfT1JERVIpIHtcbiAgICAgIGNvbnN0IHJ0ID0gdGhpcy5jcmVhdHVyZXNbaWRdO1xuICAgICAgY29uc3QgY2ZnID0gU1BFQ0lFU19DT05GSUdTW2lkXTtcbiAgICAgIGNvbnN0IHN0YWdlID0gY2ZnLnN0YWdlc1tydC5zdGFnZUluZGV4XTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuY3JlYXR1cmVTcHJpdGVzLmdldChpZCkhO1xuICAgICAgY29uc3Qgc2hhZG93ID0gdGhpcy5jcmVhdHVyZVNoYWRvd3MuZ2V0KGlkKSE7XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuY3JlYXR1cmVMYWJlbHMuZ2V0KGlkKSE7XG5cbiAgICAgIC8vIFB1cGF0aW9uIHRpbWVyIChNb25hcmNoIGNocnlzYWxpcylcbiAgICAgIGlmIChzdGFnZS5pc1B1cGEgJiYgcnQubWV0YW1vcnBob3NpbmdUaW1lciA+IDApIHtcbiAgICAgICAgcnQubWV0YW1vcnBob3NpbmdUaW1lciAtPSBkdCAqIHNwZWVkTXVsdDtcbiAgICAgICAgc3ByaXRlLnNldEFuZ2xlKE1hdGguc2luKHQgKiAyLjUpICogNik7XG4gICAgICAgIGlmIChydC5tZXRhbW9ycGhvc2luZ1RpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLmFkdmFuY2VTdGFnZShpZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGFzc2l2ZSBnZW50bGUgd2FuZGVyaW5nIGZvciBjb21wbGV0ZWQgYWR1bHRzIHdoZW4gbm90IHNlbGVjdGVkXG4gICAgICBpZiAoaWQgIT09IHRoaXMuYWN0aXZlU3BlY2llcyAmJiBydC5pc0FkdWx0KSB7XG4gICAgICAgIHJ0LnggPSBQaGFzZXIuTWF0aC5DbGFtcChydC54ICsgTWF0aC5jb3ModCAqIDAuMzUgKyBjZmcuc3RhcnRQb3MueCkgKiAyOCAqIGR0LCA5MCwgV09STERfV0lEVEggLSA5MCk7XG4gICAgICAgIHJ0LnkgPSBQaGFzZXIuTWF0aC5DbGFtcChydC55ICsgTWF0aC5zaW4odCAqIDAuNDIgKyBjZmcuc3RhcnRQb3MueSkgKiAyNCAqIGR0LCAxMDAsIFdPUkxEX0hFSUdIVCAtIDEwMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFN5bmMgZGlzcGxheSBvYmplY3RzXG4gICAgICBjb25zdCBib2IgPSBzdGFnZS5pc0FkdWx0ID8gTWF0aC5zaW4odCAqIDIuMikgKiA0IDogTWF0aC5zaW4odCAqIDEuNCkgKiAxLjU7XG4gICAgICBzcHJpdGUuc2V0UG9zaXRpb24ocnQueCwgcnQueSArIGJvYik7XG4gICAgICBzaGFkb3cuc2V0UG9zaXRpb24ocnQueCwgcnQueSArIChzdGFnZS5pc0FkdWx0ID8gMjYgOiAxNikpO1xuICAgICAgbGFiZWwuc2V0UG9zaXRpb24ocnQueCwgcnQueSArIDM4KTtcblxuICAgICAgY29uc3Qgc3BlZWQgPSBNYXRoLmh5cG90KHJ0LnZ4LCBydC52eSk7XG4gICAgICBpZiAoc3BlZWQgPiAxOCAmJiAhc3RhZ2UuaXNQdXBhICYmICFzdGFnZS5pc0VnZykge1xuICAgICAgICBjb25zdCBvZmZzZXQgPSBIRUFESU5HX09GRlNFVFNbc3RhZ2Uuc3ByaXRlS2V5XSA/PyAwO1xuICAgICAgICBjb25zdCB0YXJnZXRSb3QgPSBNYXRoLmF0YW4yKHJ0LnZ5LCBydC52eCkgKyBvZmZzZXQ7XG4gICAgICAgIHNwcml0ZS5yb3RhdGlvbiA9IFBoYXNlci5NYXRoLkFuZ2xlLlJvdGF0ZVRvKHNwcml0ZS5yb3RhdGlvbiwgdGFyZ2V0Um90LCBkdCAqIDgpO1xuICAgICAgfVxuXG4gICAgICBpZiAocnQuc3R1blRpbWVyID4gMCkge1xuICAgICAgICBzcHJpdGUuc2V0VGludCgweGZmYzlhOSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSBmbG9hdGluZyBzdGFnZSBsYWJlbFxuICAgICAgaWYgKHN0YWdlLmZvb2ROZWVkZWQgJiYgcnQuZm9vZENvbGxlY3RlZCA8IHN0YWdlLmZvb2RDb3VudCkge1xuICAgICAgICBsYWJlbC5zZXRUZXh0KGAke2NmZy5zaG9ydE5hbWV9OiAke3J0LmZvb2RDb2xsZWN0ZWR9LyR7c3RhZ2UuZm9vZENvdW50fWApO1xuICAgICAgfSBlbHNlIGlmIChzdGFnZS5zaGVsdGVyTmVlZGVkID09PSAnYnJhbmNoJykge1xuICAgICAgICBsYWJlbC5zZXRUZXh0KGAke2NmZy5zaG9ydE5hbWV9OiBGaW5kIEJyYW5jaCFgKTtcbiAgICAgIH0gZWxzZSBpZiAoc3RhZ2Uuc2hlbHRlck5lZWRlZCA9PT0gJ3JlZWRzJykge1xuICAgICAgICBsYWJlbC5zZXRUZXh0KGAke2NmZy5zaG9ydE5hbWV9OiBDbGltYiBSZWVkcyFgKTtcbiAgICAgIH0gZWxzZSBpZiAoc3RhZ2Uuc2hlbHRlck5lZWRlZCA9PT0gJ3Nob3JlbGluZScpIHtcbiAgICAgICAgbGFiZWwuc2V0VGV4dChgJHtjZmcuc2hvcnROYW1lfTogSG9wIHRvIFNob3JlIWApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbGFiZWwuc2V0VGV4dChgJHtjZmcuc2hvcnROYW1lfTogJHtzdGFnZS5sYWJlbH1gKTtcbiAgICAgIH1cblxuICAgICAgaWYgKGlkID09PSB0aGlzLmFjdGl2ZVNwZWNpZXMpIHtcbiAgICAgICAgdGhpcy5zZWxlY3Rpb25SaW5nLnNldFBvc2l0aW9uKHJ0LngsIHJ0LnkpO1xuICAgICAgICB0aGlzLnNlbGVjdGlvblJpbmcuc2V0U2NhbGUoMSArIE1hdGguc2luKHQgKiAxLjYpICogMC4wNyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZm9yYWdpbmcsIHNoZWx0ZXJzLCBhbmQgT2JzZXJ2YXRpb24gRGVjayBmb3IgdGhlIGFjdGl2ZSBjcmVhdHVyZVxuICAgIHRoaXMuY2hlY2tBY3RpdmVJbnRlcmFjdGlvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tBY3RpdmVJbnRlcmFjdGlvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgaWQgPSB0aGlzLmFjdGl2ZVNwZWNpZXM7XG4gICAgY29uc3QgcnQgPSB0aGlzLmNyZWF0dXJlc1tpZF07XG4gICAgY29uc3QgY2ZnID0gU1BFQ0lFU19DT05GSUdTW2lkXTtcbiAgICBjb25zdCBzdGFnZSA9IGNmZy5zdGFnZXNbcnQuc3RhZ2VJbmRleF07XG4gICAgY29uc3QgZm9yYWdlUmFkaXVzID0gdGhpcy5tYWduaWZ5aW5nR2xhc3MgPyA2NCA6IDQ4O1xuXG4gICAgLy8gMS4gRm9vZCBmb3JhZ2luZ1xuICAgIGlmIChzdGFnZS5mb29kTmVlZGVkICYmIHJ0LmZvb2RDb2xsZWN0ZWQgPCBzdGFnZS5mb29kQ291bnQpIHtcbiAgICAgIGNvbnN0IHJldmVhbEhpZGRlbiA9IHRoaXMudW5sb2NrZWRCYWRnZXMuc2l6ZSA+IDAgfHwgdGhpcy5tYWduaWZ5aW5nR2xhc3M7XG4gICAgICBmb3IgKGxldCBpID0gdGhpcy5mb29kcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgICBjb25zdCBmID0gdGhpcy5mb29kc1tpXTtcbiAgICAgICAgaWYgKGYua2luZCAhPT0gc3RhZ2UuZm9vZE5lZWRlZCkgY29udGludWU7XG4gICAgICAgIGlmIChmLmhpZGRlbiAmJiAhcmV2ZWFsSGlkZGVuKSBjb250aW51ZTtcbiAgICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocnQueCwgcnQueSwgZi54LCBmLnkpIDw9IGZvcmFnZVJhZGl1cykge1xuICAgICAgICAgIHJ0LmZvb2RDb2xsZWN0ZWQgKz0gMTtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IGYuaGlkZGVuID8gOTAgOiA1MDtcbiAgICAgICAgICBtZWFkb3dBdWRpby5wbGF5U2Z4KGYua2luZCA9PT0gJ2FsZ2FlJyB8fCBmLmtpbmQgPT09ICdwb25kX2J1ZycgPyAnc3BsYXNoJyA6ICduaWJibGUnLCAwLjU1KTtcbiAgICAgICAgICB0aGlzLnNwYXduUmlwcGxlKGYueCwgZi55LCAweGZmZTA2Nik7XG4gICAgICAgICAgZi5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICAgIGYuZ2xvdy5kZXN0cm95KCk7XG4gICAgICAgICAgdGhpcy5mb29kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgLy8gUmVzcGF3biByZXBsYWNlbWVudCBmb29kIGFmdGVyIGEgc2hvcnQgZGVsYXlcbiAgICAgICAgICBjb25zdCByZXNwYXduS2luZCA9IGYua2luZDtcbiAgICAgICAgICBjb25zdCB3YXNIaWRkZW4gPSBmLmhpZGRlbjtcbiAgICAgICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMzUwMCwgKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgdGhpcy5zcGF3bkZvb2QocmVzcGF3bktpbmQsIHdhc0hpZGRlbik7XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICAvLyBJZiBubyBzaGVsdGVyIHJlcXVpcmVkIGFuZCBmb29kIGNvbXBsZXRlIC0+IGFkdmFuY2UgaW1tZWRpYXRlbHkhXG4gICAgICAgICAgaWYgKHJ0LmZvb2RDb2xsZWN0ZWQgPj0gc3RhZ2UuZm9vZENvdW50ICYmIHN0YWdlLnNoZWx0ZXJOZWVkZWQgPT09ICdub25lJykge1xuICAgICAgICAgICAgdGhpcy5hZHZhbmNlU3RhZ2UoaWQpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLmJyaWRnZT8ub25IdWRTeW5jKCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gU2hlbHRlciB0cmlnZ2VycyBvbmNlIGZvb2QgY291bnQgaXMgbWV0XG4gICAgaWYgKHJ0LmZvb2RDb2xsZWN0ZWQgPj0gc3RhZ2UuZm9vZENvdW50KSB7XG4gICAgICBpZiAoc3RhZ2Uuc2hlbHRlck5lZWRlZCA9PT0gJ2JyYW5jaCcpIHtcbiAgICAgICAgZm9yIChjb25zdCBiIG9mIFNIRUxURVJfU1BPVFMuYnJhbmNoZXMpIHtcbiAgICAgICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihydC54LCBydC55LCBiLngsIGIueSkgPCA3Nikge1xuICAgICAgICAgICAgcnQueCA9IGIueDtcbiAgICAgICAgICAgIHJ0LnkgPSBiLnkgKyAxNjtcbiAgICAgICAgICAgIHRoaXMuYWR2YW5jZVN0YWdlKGlkKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChzdGFnZS5zaGVsdGVyTmVlZGVkID09PSAncmVlZHMnKSB7XG4gICAgICAgIGZvciAoY29uc3QgciBvZiBTSEVMVEVSX1NQT1RTLnJlZWRzKSB7XG4gICAgICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocnQueCwgcnQueSwgci54LCByLnkpIDwgNzYpIHtcbiAgICAgICAgICAgIHRoaXMuYWR2YW5jZVN0YWdlKGlkKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChzdGFnZS5zaGVsdGVyTmVlZGVkID09PSAnc2hvcmVsaW5lJykge1xuICAgICAgICBpZiAocnQueCA+PSBTSE9SRV9NSU5fWCAmJiBydC54IDw9IFNIT1JFX01BWF9YKSB7XG4gICAgICAgICAgdGhpcy5hZHZhbmNlU3RhZ2UoaWQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gT2JzZXJ2YXRpb24gRGVjayB2aXNpdCAtPiBhdHRyYWN0IHJhcmUgTHVuYSBNb3RoIVxuICAgIGNvbnN0IGRlY2sgPSBTSEVMVEVSX1NQT1RTLm9ic2VydmF0aW9uRGVjaztcbiAgICBpZiAoXG4gICAgICB0aGlzLmRlY2tDb29sZG93biA8PSAwICYmXG4gICAgICAhdGhpcy5yYXJlTW90aC5hY3RpdmUgJiZcbiAgICAgIFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocnQueCwgcnQueSwgZGVjay54LCBkZWNrLnkpIDwgODJcbiAgICApIHtcbiAgICAgIHRoaXMuZGVja0Nvb2xkb3duID0gMjI7XG4gICAgICB0aGlzLnNwYXduUmFyZU1vdGgoKTtcbiAgICB9XG5cbiAgICAvLyA0LiBDYXRjaC9Ta2V0Y2ggUmFyZSBMdW5hIE1vdGhcbiAgICBpZiAoXG4gICAgICB0aGlzLnJhcmVNb3RoLmFjdGl2ZSAmJlxuICAgICAgIXRoaXMucmFyZU1vdGguY2FwdHVyZWQgJiZcbiAgICAgIFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocnQueCwgcnQueSwgdGhpcy5yYXJlTW90aC54LCB0aGlzLnJhcmVNb3RoLnkpIDwgNjhcbiAgICApIHtcbiAgICAgIHRoaXMucmFyZU1vdGguY2FwdHVyZWQgPSB0cnVlO1xuICAgICAgdGhpcy5yYXJlTW90aC5hY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMucmFyZU1vdGguc3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5yYXJlTW90aC5nbG93LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5zY29yZSArPSAyNTA7XG4gICAgICB0aGlzLnJhcmVTaWdodGluZ3MuYWRkKCdMdW5hIE1vdGgnKTtcbiAgICAgIHRoaXMudW5sb2NrQmFkZ2UoJ3JhcmVfc2lnaHRpbmcnKTtcbiAgICAgIHRoaXMuYnJpZGdlPy5vblJhcmVTaWdodGluZygnTHVuYSBNb3RoJyk7XG4gICAgICB0aGlzLmJyaWRnZT8ub25Ub2FzdCgnUmFyZSBMdW5hIE1vdGggc2tldGNoZWQgaW4gRmllbGQgSm91cm5hbCEgKCsyNTAgcHRzKScsIDMwMDApO1xuICAgICAgdGhpcy5wbGF5TWV0YW1vcnBob3Npc0VmZmVjdCh0aGlzLnJhcmVNb3RoLngsIHRoaXMucmFyZU1vdGgueSwgJyM5YmU1YjQnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduUmFyZU1vdGgoKTogdm9pZCB7XG4gICAgdGhpcy5yYXJlTW90aC5hY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMucmFyZU1vdGguY2FwdHVyZWQgPSBmYWxzZTtcbiAgICB0aGlzLnJhcmVNb3RoLnggPSAxMjA7XG4gICAgdGhpcy5yYXJlTW90aC55ID0gUGhhc2VyLk1hdGguQmV0d2VlbigyMjAsIDc2MCk7XG4gICAgdGhpcy5yYXJlTW90aC52eCA9IDk1O1xuICAgIHRoaXMucmFyZU1vdGgudnkgPSAwO1xuICAgIHRoaXMucmFyZU1vdGguc3ByaXRlLnNldFBvc2l0aW9uKHRoaXMucmFyZU1vdGgueCwgdGhpcy5yYXJlTW90aC55KS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMucmFyZU1vdGguZ2xvdy5zZXRQb3NpdGlvbih0aGlzLnJhcmVNb3RoLngsIHRoaXMucmFyZU1vdGgueSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICBtZWFkb3dBdWRpby5wbGF5U2Z4KCdiYWRnZScsIDAuNSk7XG4gICAgdGhpcy5icmlkZ2U/Lm9uVG9hc3QoJ09ic2VydmF0aW9uIERlY2s6IEEgcmFyZSBMdW5hIE1vdGggaXMgZ2xpZGluZyBhY3Jvc3MgdGhlIG1lYWRvdyEnLCAzMDAwKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUmFyZU1vdGgoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5yYXJlTW90aC5hY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLnJhcmVNb3RoLnggKz0gdGhpcy5yYXJlTW90aC52eCAqIGR0O1xuICAgIHRoaXMucmFyZU1vdGgueSArPSBNYXRoLnNpbih0aGlzLnRpbWUubm93ICogMC4wMDQpICogNTggKiBkdDtcbiAgICB0aGlzLnJhcmVNb3RoLnNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnJhcmVNb3RoLngsIHRoaXMucmFyZU1vdGgueSk7XG4gICAgdGhpcy5yYXJlTW90aC5nbG93LnNldFBvc2l0aW9uKHRoaXMucmFyZU1vdGgueCwgdGhpcy5yYXJlTW90aC55KTtcbiAgICBpZiAodGhpcy5yYXJlTW90aC54ID4gV09STERfV0lEVEggKyA4MCkge1xuICAgICAgdGhpcy5yYXJlTW90aC5hY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMucmFyZU1vdGguc3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5yYXJlTW90aC5nbG93LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ3VyaW91c0Zyb2dzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVSdCA9IHRoaXMuY3JlYXR1cmVzW3RoaXMuYWN0aXZlU3BlY2llc107XG4gICAgY29uc3QgYWN0aXZlU3RhZ2UgPSBTUEVDSUVTX0NPTkZJR1NbdGhpcy5hY3RpdmVTcGVjaWVzXS5zdGFnZXNbYWN0aXZlUnQuc3RhZ2VJbmRleF07XG5cbiAgICBmb3IgKGNvbnN0IGZyb2cgb2YgdGhpcy5jdXJpb3VzRnJvZ3MpIHtcbiAgICAgIGZyb2cudGltZXIgLT0gZHQ7XG4gICAgICBpZiAoZnJvZy5zdGF0ZSA9PT0gJ2lkbGUnKSB7XG4gICAgICAgIGlmIChmcm9nLnRpbWVyIDw9IDApIHtcbiAgICAgICAgICBmcm9nLnN0YXRlID0gJ3RlbGVncmFwaCc7XG4gICAgICAgICAgZnJvZy50aW1lciA9IDAuNzU7XG4gICAgICAgICAgZnJvZy5sZWFwU3RhcnRYID0gZnJvZy54O1xuICAgICAgICAgIGZyb2cubGVhcFN0YXJ0WSA9IGZyb2cueTtcbiAgICAgICAgICBmcm9nLnRhcmdldFggPSBQaGFzZXIuTWF0aC5DbGFtcChmcm9nLnggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0yMTAsIDIxMCksIDQyMCwgMTE4MCk7XG4gICAgICAgICAgZnJvZy50YXJnZXRZID0gUGhhc2VyLk1hdGguQ2xhbXAoZnJvZy55ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMTgwLCAxODApLCAxNTAsIFdPUkxEX0hFSUdIVCAtIDE1MCk7XG4gICAgICAgICAgZnJvZy5zcHJpdGUucm90YXRpb24gPSBNYXRoLmF0YW4yKGZyb2cudGFyZ2V0WSAtIGZyb2cueSwgZnJvZy50YXJnZXRYIC0gZnJvZy54KTtcbiAgICAgICAgICBmcm9nLnJpbmcuc2V0UG9zaXRpb24oZnJvZy50YXJnZXRYLCBmcm9nLnRhcmdldFkpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZnJvZy5zdGF0ZSA9PT0gJ3RlbGVncmFwaCcpIHtcbiAgICAgICAgZnJvZy5yaW5nLnNldFNjYWxlKDAuNzUgKyBNYXRoLnNpbih0aGlzLnRpbWUubm93ICogMC4wMikgKiAwLjE1KTtcbiAgICAgICAgaWYgKGZyb2cudGltZXIgPD0gMCkge1xuICAgICAgICAgIGZyb2cuc3RhdGUgPSAnbGVhcGluZyc7XG4gICAgICAgICAgZnJvZy5sZWFwUHJvZ3Jlc3MgPSAwO1xuICAgICAgICAgIGlmICh0aGlzLmlzUGxheWluZykgbWVhZG93QXVkaW8ucGxheVNmeCgnZnJvZ19sZWFwJywgMC4zNSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZnJvZy5zdGF0ZSA9PT0gJ2xlYXBpbmcnKSB7XG4gICAgICAgIGZyb2cubGVhcFByb2dyZXNzICs9IGR0ICogMS42NTtcbiAgICAgICAgY29uc3QgcCA9IE1hdGgubWluKDEsIGZyb2cubGVhcFByb2dyZXNzKTtcbiAgICAgICAgZnJvZy54ID0gUGhhc2VyLk1hdGguTGluZWFyKGZyb2cubGVhcFN0YXJ0WCwgZnJvZy50YXJnZXRYLCBwKTtcbiAgICAgICAgZnJvZy55ID0gUGhhc2VyLk1hdGguTGluZWFyKGZyb2cubGVhcFN0YXJ0WSwgZnJvZy50YXJnZXRZLCBwKTtcbiAgICAgICAgY29uc3QgYXJjID0gTWF0aC5zaW4ocCAqIE1hdGguUEkpICogMzg7XG4gICAgICAgIGZyb2cuc3ByaXRlLnNldFBvc2l0aW9uKGZyb2cueCwgZnJvZy55IC0gYXJjKTtcbiAgICAgICAgZnJvZy5zcHJpdGUuc2V0U2NhbGUoMC4zMiArIE1hdGguc2luKHAgKiBNYXRoLlBJKSAqIDAuMDcpO1xuICAgICAgICBmcm9nLnNoYWRvdy5zZXRQb3NpdGlvbihmcm9nLngsIGZyb2cueSArIDIwKTtcbiAgICAgICAgaWYgKHAgPj0gMSkge1xuICAgICAgICAgIGZyb2cuc3RhdGUgPSAnaWRsZSc7XG4gICAgICAgICAgZnJvZy50aW1lciA9IDIuNCArIE1hdGgucmFuZG9tKCkgKiAxLjg7XG4gICAgICAgICAgZnJvZy5yaW5nLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICAgIGZyb2cuc3ByaXRlLnNldFNjYWxlKDAuMzIpO1xuICAgICAgICAgIGlmICh0aGlzLmlzUGxheWluZykge1xuICAgICAgICAgICAgdGhpcy5zcGF3blJpcHBsZShmcm9nLngsIGZyb2cueSwgMHhkOGMzOWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBzdGFydGxlIGJ1bXAgb24gYWN0aXZlIGp1dmVuaWxlIGNyZWF0dXJlXG4gICAgICBpZiAoXG4gICAgICAgIHRoaXMuaXNQbGF5aW5nICYmXG4gICAgICAgICFhY3RpdmVTdGFnZS5pc0FkdWx0ICYmXG4gICAgICAgICFhY3RpdmVTdGFnZS5pc1B1cGEgJiZcbiAgICAgICAgYWN0aXZlUnQuc3R1blRpbWVyIDw9IDAgJiZcbiAgICAgICAgUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihhY3RpdmVSdC54LCBhY3RpdmVSdC55LCBmcm9nLngsIGZyb2cueSkgPCA1MlxuICAgICAgKSB7XG4gICAgICAgIGFjdGl2ZVJ0LnN0dW5UaW1lciA9IDAuODU7XG4gICAgICAgIGNvbnN0IHB1c2hBbmcgPSBNYXRoLmF0YW4yKGFjdGl2ZVJ0LnkgLSBmcm9nLnksIGFjdGl2ZVJ0LnggLSBmcm9nLngpO1xuICAgICAgICBhY3RpdmVSdC54ID0gUGhhc2VyLk1hdGguQ2xhbXAoYWN0aXZlUnQueCArIE1hdGguY29zKHB1c2hBbmcpICogNTgsIDYwLCBXT1JMRF9XSURUSCAtIDYwKTtcbiAgICAgICAgYWN0aXZlUnQueSA9IFBoYXNlci5NYXRoLkNsYW1wKGFjdGl2ZVJ0LnkgKyBNYXRoLnNpbihwdXNoQW5nKSAqIDU4LCA4MCwgV09STERfSEVJR0hUIC0gODApO1xuICAgICAgICB0aGlzLnBvaW50ZXJUYXJnZXQgPSBudWxsO1xuICAgICAgICBtZWFkb3dBdWRpby5wbGF5U2Z4KCdmcm9nX2xlYXAnLCAwLjUpO1xuICAgICAgICB0aGlzLmJyaWRnZT8ub25Ub2FzdCgnU3RhcnRsZWQgYnkgYSBjdXJpb3VzIGJ1bGxmcm9nISBTbmVhayBhcm91bmQgaXRzIGxlYXAgcmluZy4nLCAyMDAwKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZvb2RWaXN1YWxzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByZXZlYWxIaWRkZW4gPSB0aGlzLnVubG9ja2VkQmFkZ2VzLnNpemUgPiAwIHx8IHRoaXMubWFnbmlmeWluZ0dsYXNzO1xuICAgIGNvbnN0IHQgPSB0aGlzLnRpbWUubm93ICogMC4wMDM7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5mb29kcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZiA9IHRoaXMuZm9vZHNbaV07XG4gICAgICBpZiAoZi53YXNoaW5nQXdheSkge1xuICAgICAgICBmLnggKz0gZi52eCAqIGR0O1xuICAgICAgICBmLnkgKz0gZi52eSAqIGR0O1xuICAgICAgICBmLnNwcml0ZS5zZXRQb3NpdGlvbihmLngsIGYueSkuc2V0QWxwaGEoTWF0aC5tYXgoMCwgZi5zcHJpdGUuYWxwaGEgLSBkdCAqIDAuMzIpKTtcbiAgICAgICAgZi5nbG93LnNldFBvc2l0aW9uKGYueCwgZi55KS5zZXRBbHBoYSgwKTtcbiAgICAgICAgaWYgKGYuc3ByaXRlLmFscGhhIDw9IDAuMDUgfHwgZi54IDwgLTQwKSB7XG4gICAgICAgICAgZi5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICAgIGYuZ2xvdy5kZXN0cm95KCk7XG4gICAgICAgICAgdGhpcy5mb29kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHQgKyBmLmJvYlBoYXNlKSAqIDIuNTtcbiAgICAgIGYuc3ByaXRlLnNldFBvc2l0aW9uKGYueCwgZi55ICsgYm9iKTtcbiAgICAgIGYuZ2xvdy5zZXRQb3NpdGlvbihmLngsIGYueSArIGJvYik7XG5cbiAgICAgIGlmIChmLmhpZGRlbikge1xuICAgICAgICBpZiAocmV2ZWFsSGlkZGVuKSB7XG4gICAgICAgICAgZi5zcHJpdGUuc2V0QWxwaGEoMC45NSk7XG4gICAgICAgICAgZi5nbG93LnNldEFscGhhKDAuMzggKyBNYXRoLnNpbih0ICogMiArIGYuYm9iUGhhc2UpICogMC4xNik7XG4gICAgICAgICAgZi5nbG93LnNldFNjYWxlKDEuMTUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGYuc3ByaXRlLnNldEFscGhhKDAuMjQpO1xuICAgICAgICAgIGYuZ2xvdy5zZXRBbHBoYSgwLjA2KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZi5nbG93LnNldEFscGhhKDAuMTIgKyBNYXRoLnNpbih0ICsgZi5ib2JQaGFzZSkgKiAwLjA2KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNoZWx0ZXJCZWFjb24oKTogdm9pZCB7XG4gICAgY29uc3QgcnQgPSB0aGlzLmNyZWF0dXJlc1t0aGlzLmFjdGl2ZVNwZWNpZXNdO1xuICAgIGNvbnN0IHN0YWdlID0gU1BFQ0lFU19DT05GSUdTW3RoaXMuYWN0aXZlU3BlY2llc10uc3RhZ2VzW3J0LnN0YWdlSW5kZXhdO1xuICAgIGlmIChydC5mb29kQ29sbGVjdGVkID49IHN0YWdlLmZvb2RDb3VudCAmJiBzdGFnZS5zaGVsdGVyTmVlZGVkID09PSAnYnJhbmNoJykge1xuICAgICAgY29uc3Qgc3BvdCA9IFNIRUxURVJfU1BPVFMuYnJhbmNoZXNbMF07XG4gICAgICB0aGlzLmJlYWNvblJpbmcuc2V0UG9zaXRpb24oc3BvdC54LCBzcG90LnkpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmJlYWNvblJpbmcuc2V0U2NhbGUoMSArIE1hdGguc2luKHRoaXMudGltZS5ub3cgKiAwLjAwNykgKiAwLjE0KTtcbiAgICB9IGVsc2UgaWYgKHJ0LmZvb2RDb2xsZWN0ZWQgPj0gc3RhZ2UuZm9vZENvdW50ICYmIHN0YWdlLnNoZWx0ZXJOZWVkZWQgPT09ICdyZWVkcycpIHtcbiAgICAgIGNvbnN0IHNwb3QgPSBTSEVMVEVSX1NQT1RTLnJlZWRzWzBdO1xuICAgICAgdGhpcy5iZWFjb25SaW5nLnNldFBvc2l0aW9uKHNwb3QueCwgc3BvdC55KS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5iZWFjb25SaW5nLnNldFNjYWxlKDEgKyBNYXRoLnNpbih0aGlzLnRpbWUubm93ICogMC4wMDcpICogMC4xNCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYmVhY29uUmluZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVdlYXRoZXJPdmVybGF5KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICB0aGlzLndlYXRoZXJPdmVybGF5LmNsZWFyKCk7XG5cbiAgICAvLyBTdWJ0bGUgc2Vhc29uYWwgbGlnaHQgd2FzaFxuICAgIGNvbnN0IHByb2cgPSB0aGlzLmdldFNlYXNvblByb2dyZXNzKCk7XG4gICAgaWYgKHByb2cgPiAwLjY1KSB7XG4gICAgICBjb25zdCBhdXR1bW5BbHBoYSA9IE1hdGgubWluKDAuMTQsIChwcm9nIC0gMC42NSkgKiAwLjQpO1xuICAgICAgdGhpcy53ZWF0aGVyT3ZlcmxheS5maWxsU3R5bGUocHJvZyA+IDAuOSA/IDB4YWFkNGY1IDogMHhlMzlkNDQsIGF1dHVtbkFscGhhKTtcbiAgICAgIHRoaXMud2VhdGhlck92ZXJsYXkuZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuXG4gICAgLy8gUmFpbnN0b3JtIHN0cmVha3NcbiAgICBpZiAodGhpcy5yYWluVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLndlYXRoZXJPdmVybGF5LmZpbGxTdHlsZSgweDJiNTQ2OCwgMC4xNCk7XG4gICAgICB0aGlzLndlYXRoZXJPdmVybGF5LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgICAgdGhpcy53ZWF0aGVyT3ZlcmxheS5saW5lU3R5bGUoMiwgMHhkOGYxZmYsIDAuNjUpO1xuICAgICAgZm9yIChjb25zdCBkcm9wIG9mIHRoaXMucmFpbkRyb3BzKSB7XG4gICAgICAgIGRyb3AueCAtPSBkcm9wLnNwZWVkICogMC4yNSAqIGR0O1xuICAgICAgICBkcm9wLnkgKz0gZHJvcC5zcGVlZCAqIGR0O1xuICAgICAgICBpZiAoZHJvcC55ID4gaCArIDIwKSB7XG4gICAgICAgICAgZHJvcC55ID0gLTIwO1xuICAgICAgICAgIGRyb3AueCA9IE1hdGgucmFuZG9tKCkgKiAodyArIDE2MCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy53ZWF0aGVyT3ZlcmxheS5saW5lQmV0d2Vlbihkcm9wLngsIGRyb3AueSwgZHJvcC54IC0gZHJvcC5sZW4gKiAwLjI1LCBkcm9wLnkgKyBkcm9wLmxlbik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTWlycm9yIERpbWVuc2lvbiBzaGltbWVyIGJvcmRlclxuICAgIGlmICh0aGlzLm1pcnJvclRpbWVyID4gMCkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjIyICsgTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDEpICogMC4wODtcbiAgICAgIHRoaXMud2VhdGhlck92ZXJsYXkubGluZVN0eWxlKDEyLCAweGM5OTZmNSwgcHVsc2UpO1xuICAgICAgdGhpcy53ZWF0aGVyT3ZlcmxheS5zdHJva2VSZWN0KDYsIDYsIHcgLSAxMiwgaCAtIDEyKTtcbiAgICB9XG5cbiAgICAvLyBNYWduaWZ5aW5nIEdsYXNzIHdhcm0gYnJhc3MgbGVucyByaW5nXG4gICAgdGhpcy5sZW5zT3ZlcmxheS5jbGVhcigpO1xuICAgIGlmICh0aGlzLm1hZ25pZnlpbmdHbGFzcykge1xuICAgICAgY29uc3QgciA9IE1hdGgubWluKHcsIGgpICogMC40NDtcbiAgICAgIHRoaXMubGVuc092ZXJsYXkubGluZVN0eWxlKDYsIDB4Yzk5MzNiLCAwLjU1KTtcbiAgICAgIHRoaXMubGVuc092ZXJsYXkuc3Ryb2tlQ2lyY2xlKHcgLyAyLCBoIC8gMiwgcik7XG4gICAgICB0aGlzLmxlbnNPdmVybGF5LmxpbmVTdHlsZSgyLCAweGZmZjNjNCwgMC40KTtcbiAgICAgIHRoaXMubGVuc092ZXJsYXkuc3Ryb2tlQ2lyY2xlKHcgLyAyLCBoIC8gMiwgciAtIDYpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IG1lYWRvd0F1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgU3BlY2llc0lkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFdpbnRlclNjcmFtYmxlRGF0YSB7XG4gIHNwZWNpZXNJZDogU3BlY2llc0lkO1xuICBhZHVsdHNDb21wbGV0ZWQ6IG51bWJlcjtcbiAgYmFzZVNjb3JlOiBudW1iZXI7XG4gIGNvbXBsZXRlZEVhcmx5OiBib29sZWFuO1xuICBvbkZpbmlzaDogKGJvbnVzU2NvcmU6IG51bWJlciwgcmVhY2hlZFNhbmN0dWFyeTogYm9vbGVhbikgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIEZyb3N0SGF6YXJkIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgaXNTdW5iZWFtOiBib29sZWFuO1xuICByYWRpdXM6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFdpbnRlclNjcmFtYmxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGluaXREYXRhITogV2ludGVyU2NyYW1ibGVEYXRhO1xuICBwcml2YXRlIGJnVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHBsYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBoYXphcmRzOiBGcm9zdEhhemFyZFtdID0gW107XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgcmVhZG9ubHkgZHVyYXRpb24gPSAxMjsgLy8gY29uY2lzZSwgYnJlZXp5IDEyLXNlY29uZCBmcm9zdCBzY3JhbWJsZSB0byBzYW5jdHVhcnlcbiAgcHJpdmF0ZSBib251c1Njb3JlID0gMDtcbiAgcHJpdmF0ZSB0YXJnZXRZID0gMzYwO1xuICBwcml2YXRlIHBvaW50ZXJBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjdXJzb3JzITogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUgd2FzZCE6IHsgVzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTsgUzogUGhhc2VyLklucHV0LktleWJvYXJkLktleSB9O1xuICBwcml2YXRlIHNwYXduVGltZXIgPSAwLjY7XG4gIHByaXZhdGUgaW52dWxuVGltZXIgPSAwO1xuICBwcml2YXRlIGZpbmlzaGVkID0gZmFsc2U7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdXaW50ZXJTY3JhbWJsZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE6IFdpbnRlclNjcmFtYmxlRGF0YSk6IHZvaWQge1xuICAgIHRoaXMuaW5pdERhdGEgPSBkYXRhO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5ib251c1Njb3JlID0gMDtcbiAgICB0aGlzLmhhemFyZHMgPSBbXTtcbiAgICB0aGlzLnNwYXduVGltZXIgPSAwLjY7XG4gICAgdGhpcy5pbnZ1bG5UaW1lciA9IDA7XG4gICAgdGhpcy5maW5pc2hlZCA9IGZhbHNlO1xuICAgIHRoaXMucG9pbnRlckFjdGl2ZSA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICB0aGlzLmJnVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUodyAvIDIsIGggLyAyLCB3LCBoLCAnZnJvc3Rfc2NyYW1ibGUnKS5zZXREZXB0aCgwKTtcbiAgICBjb25zdCBzY2FsZVkgPSBoIC8gMTAyNDtcbiAgICB0aGlzLmJnVGlsZS5zZXRUaWxlU2NhbGUoc2NhbGVZLCBzY2FsZVkpO1xuXG4gICAgY29uc3Qgc3ByaXRlS2V5ID1cbiAgICAgIHRoaXMuaW5pdERhdGEuc3BlY2llc0lkID09PSAnbW9uYXJjaCdcbiAgICAgICAgPyAnbW9uYXJjaF9hZHVsdCdcbiAgICAgICAgOiB0aGlzLmluaXREYXRhLnNwZWNpZXNJZCA9PT0gJ2RyYWdvbmZseSdcbiAgICAgICAgICA/ICdkcmFnb25mbHlfYWR1bHQnXG4gICAgICAgICAgOiB0aGlzLmluaXREYXRhLnNwZWNpZXNJZCA9PT0gJ2dyYXNzaG9wcGVyJ1xuICAgICAgICAgICAgPyAnZ3Jhc3Nob3BwZXJfYWR1bHQnXG4gICAgICAgICAgICA6ICdmcm9nX2FkdWx0JztcblxuICAgIHRoaXMudGFyZ2V0WSA9IGggKiAwLjUyO1xuICAgIHRoaXMucGxheWVyID0gdGhpcy5hZGQuaW1hZ2UodyAqIDAuMiwgdGhpcy50YXJnZXRZLCBzcHJpdGVLZXkpLnNldFNjYWxlKDAuMzIpLnNldERlcHRoKDEwKTtcbiAgICBpZiAoc3ByaXRlS2V5ID09PSAnbW9uYXJjaF9hZHVsdCcpIHtcbiAgICAgIHRoaXMucGxheWVyLnNldFJvdGF0aW9uKE1hdGguUEkgLyAyKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLndhc2QgPSB7XG4gICAgICAgIFc6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgICAgUzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMudGFyZ2V0WSA9IHAueTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMucG9pbnRlckFjdGl2ZSkgdGhpcy50YXJnZXRZID0gcC55O1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlckFjdGl2ZSA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4ge1xuICAgICAgY29uc3QgbncgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgICAgY29uc3QgbmggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICAgIHRoaXMuYmdUaWxlLnNldFBvc2l0aW9uKG53IC8gMiwgbmggLyAyKS5zZXRTaXplKG53LCBuaCk7XG4gICAgICBjb25zdCBzeSA9IG5oIC8gMTAyNDtcbiAgICAgIHRoaXMuYmdUaWxlLnNldFRpbGVTY2FsZShzeSwgc3kpO1xuICAgICAgdGhpcy5wbGF5ZXIueCA9IG53ICogMC4yO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5maW5pc2hlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcbiAgICB0aGlzLmJnVGlsZS50aWxlUG9zaXRpb25YICs9IDI0MCAqIGR0O1xuXG4gICAgbGV0IGR5ID0gMDtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy51cD8uaXNEb3duIHx8IHRoaXMud2FzZD8uVz8uaXNEb3duKSBkeSAtPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LmRvd24/LmlzRG93biB8fCB0aGlzLndhc2Q/LlM/LmlzRG93bikgZHkgKz0gMTtcblxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgIGlmIChwYWQgJiYgTWF0aC5hYnMocGFkLmF4ZXNbMV0gPz8gMCkgPiAwLjIpIHtcbiAgICAgICAgZHkgKz0gcGFkLmF4ZXNbMV07XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChNYXRoLmFicyhkeSkgPiAwLjA1KSB7XG4gICAgICB0aGlzLnRhcmdldFkgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnBsYXllci55ICsgZHkgKiAzNDAgKiBkdCwgOTAsIGggLSA4MCk7XG4gICAgfVxuICAgIHRoaXMucGxheWVyLnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5wbGF5ZXIueSwgUGhhc2VyLk1hdGguQ2xhbXAodGhpcy50YXJnZXRZLCA5MCwgaCAtIDgwKSwgTWF0aC5taW4oMSwgZHQgKiAxMCkpO1xuXG4gICAgaWYgKHRoaXMuaW52dWxuVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmludnVsblRpbWVyIC09IGR0O1xuICAgICAgdGhpcy5wbGF5ZXIuc2V0QWxwaGEoTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDMpID4gMCA/IDAuNSA6IDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYXllci5zZXRBbHBoYSgxKTtcbiAgICB9XG5cbiAgICB0aGlzLnNwYXduVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuc3Bhd25UaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLnNwYXduVGltZXIgPSAwLjcyO1xuICAgICAgY29uc3QgaXNTdW5iZWFtID0gTWF0aC5yYW5kb20oKSA8IDAuNDU7XG4gICAgICBjb25zdCB5ID0gUGhhc2VyLk1hdGguQmV0d2VlbigxMTAsIE1hdGgubWF4KDE1MCwgaCAtIDEwMCkpO1xuICAgICAgaWYgKGlzU3VuYmVhbSkge1xuICAgICAgICBjb25zdCBvcmIgPSB0aGlzLmFkZC5jaXJjbGUodyArIDQwLCB5LCAyMCwgMHhmZmUwNjYsIDAuODUpLnNldERlcHRoKDgpO1xuICAgICAgICBvcmIuc2V0U3Ryb2tlU3R5bGUoMywgMHhmZmY4ZDYsIDAuOTUpO1xuICAgICAgICB0aGlzLmhhemFyZHMucHVzaCh7IHNwcml0ZTogb3JiLCB4OiB3ICsgNDAsIHksIHZ4OiAtMjgwLCB2eTogMCwgaXNTdW5iZWFtOiB0cnVlLCByYWRpdXM6IDI0IH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgZnJvZyA9IHRoaXMuYWRkLmltYWdlKHcgKyA1MCwgeSwgJ2N1cmlvdXNfZnJvZycpLnNldFNjYWxlKDAuMjgpLnNldEZsaXBYKHRydWUpLnNldERlcHRoKDkpO1xuICAgICAgICB0aGlzLmhhemFyZHMucHVzaCh7XG4gICAgICAgICAgc3ByaXRlOiBmcm9nLFxuICAgICAgICAgIHg6IHcgKyA1MCxcbiAgICAgICAgICB5LFxuICAgICAgICAgIHZ4OiAtMzEwLFxuICAgICAgICAgIHZ5OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA3MCxcbiAgICAgICAgICBpc1N1bmJlYW06IGZhbHNlLFxuICAgICAgICAgIHJhZGl1czogMzIsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmhhemFyZHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGh6ID0gdGhpcy5oYXphcmRzW2ldO1xuICAgICAgaHoueCArPSBoei52eCAqIGR0O1xuICAgICAgaHoueSA9IFBoYXNlci5NYXRoLkNsYW1wKGh6LnkgKyBoei52eSAqIGR0LCA5NSwgaCAtIDg1KTtcbiAgICAgIGh6LnNwcml0ZS5zZXRQb3NpdGlvbihoei54LCBoei55KTtcblxuICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wbGF5ZXIueCwgdGhpcy5wbGF5ZXIueSwgaHoueCwgaHoueSkgPCBoei5yYWRpdXMgKyAyNikge1xuICAgICAgICBpZiAoaHouaXNTdW5iZWFtKSB7XG4gICAgICAgICAgdGhpcy5ib251c1Njb3JlICs9IDYwO1xuICAgICAgICAgIG1lYWRvd0F1ZGlvLnBsYXlTZngoJ25pYmJsZScsIDAuNSk7XG4gICAgICAgICAgaHouc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgICB0aGlzLmhhemFyZHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuaW52dWxuVGltZXIgPD0gMCkge1xuICAgICAgICAgIHRoaXMuaW52dWxuVGltZXIgPSAwLjk7XG4gICAgICAgICAgbWVhZG93QXVkaW8ucGxheVNmeCgnZnJvZ19sZWFwJywgMC40NSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGh6LnggPCAtODApIHtcbiAgICAgICAgaHouc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5oYXphcmRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5lbGFwc2VkID49IHRoaXMuZHVyYXRpb24pIHtcbiAgICAgIHRoaXMuZmluaXNoZWQgPSB0cnVlO1xuICAgICAgbWVhZG93QXVkaW8ucGxheVNmeCgnbWV0YW1vcnBob3NpcycsIDAuNik7XG4gICAgICB0aGlzLmluaXREYXRhLm9uRmluaXNoKHRoaXMuYm9udXNTY29yZSwgdHJ1ZSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgQkFER0VTLCBTUEVDSUVTX0NPTkZJR1MsIFNQRUNJRVNfT1JERVIgfSBmcm9tICcuL2dhbWVEYXRhJztcbmltcG9ydCB7IENyZWF0dXJlUnVudGltZSwgU2Vhc29uTmFtZSwgU3BlY2llc0lkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkVXBkYXRlRGF0YSB7XG4gIHNlYXNvbjogU2Vhc29uTmFtZTtcbiAgc2Vhc29uUHJvZ3Jlc3M6IG51bWJlcjtcbiAgc2NvcmU6IG51bWJlcjtcbiAgYWN0aXZlU3BlY2llczogU3BlY2llc0lkO1xuICBjcmVhdHVyZXM6IFJlY29yZDxTcGVjaWVzSWQsIENyZWF0dXJlUnVudGltZT47XG4gIG1hZ25pZnlpbmdHbGFzczogYm9vbGVhbjtcbiAgdW5sb2NrZWRCYWRnZXM6IHN0cmluZ1tdO1xuICByYXJlU2lnaHRpbmdzOiBzdHJpbmdbXTtcbn1cblxuZXhwb3J0IGNsYXNzIE1lYWRvd1VJIHtcbiAgcHJpdmF0ZSBodWRMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGF5ZXInKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgam91cm5hbE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnam91cm5hbC1vdmVybGF5JykhO1xuICBwcml2YXRlIHN1bW1hcnlPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktb3ZlcmxheScpITtcblxuICBwcml2YXRlIHNlYXNvbkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zZWFzb24nKSE7XG4gIHByaXZhdGUgc2Vhc29uQmFyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNlYXNvbi1iYXInKSE7XG4gIHByaXZhdGUgc2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgb2JqVGl0bGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtb2JqZWN0aXZlLXRpdGxlJykhO1xuICBwcml2YXRlIG9ialN1YkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1vYmplY3RpdmUtc3ViJykhO1xuICBwcml2YXRlIGJhZGdlQ291bnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYmFkZ2UtY291bnQnKSE7XG4gIHByaXZhdGUgZG9ja0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NyZWF0dXJlLWRvY2snKSE7XG4gIHByaXZhdGUgdG9hc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC10b2FzdCcpITtcbiAgcHJpdmF0ZSBtYWduaWZ5QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tYWduaWZ5JykhO1xuICBwcml2YXRlIGpvdXJuYWxCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWpvdXJuYWwnKSE7XG4gIHByaXZhdGUgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcbiAgcHJpdmF0ZSBtdXRlTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1sYWJlbCcpITtcbiAgcHJpdmF0ZSBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSE7XG4gIHByaXZhdGUgY2xvc2VKb3VybmFsQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1qb3VybmFsJykhO1xuICBwcml2YXRlIG5leHRTZWFzb25CdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtc2Vhc29uJykhO1xuICBwcml2YXRlIHN1bW1hcnlKb3VybmFsQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdW1tYXJ5LWpvdXJuYWwnKSE7XG4gIHByaXZhdGUgdGl0bGVDb250cm9sc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvbnRyb2xzJykhO1xuXG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzbG90RWxzID0gbmV3IE1hcDxTcGVjaWVzSWQsIEhUTUxCdXR0b25FbGVtZW50PigpO1xuICBwcml2YXRlIGxhc3RIdWRTbmFwc2hvdDogSHVkVXBkYXRlRGF0YSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgY2FsbGJhY2tzOiB7XG4gICAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgICBvblNlbGVjdFNwZWNpZXM6IChpZDogU3BlY2llc0lkKSA9PiB2b2lkO1xuICAgIG9uVG9nZ2xlTWFnbmlmeTogKCkgPT4gdm9pZDtcbiAgICBvblRvZ2dsZUpvdXJuYWw6IChvcGVuOiBib29sZWFuKSA9PiB2b2lkO1xuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgICBvbk5leHRTZWFzb246ICgpID0+IHZvaWQ7XG4gIH0pIHtcbiAgICB0aGlzLmJ1aWxkQ3JlYXR1cmVEb2NrKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVEZXZpY2VDb250cm9sQ29weSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEZXZpY2VDb250cm9sQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcztcbiAgICBpZiAoaXNUb3VjaCkge1xuICAgICAgdGhpcy50aXRsZUNvbnRyb2xzRWwudGV4dENvbnRlbnQgPSAnVGFwIG9yIGRyYWcgdG8gZ3VpZGUgXHUyMDIyIFRhcCBjcmVhdHVyZXMgYmVsb3cgdG8gc3dpdGNoIFx1MjAyMiBVc2UgWm9vbSAmIEpvdXJuYWwnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDcmVhdHVyZURvY2soKTogdm9pZCB7XG4gICAgdGhpcy5kb2NrRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpZCBvZiBTUEVDSUVTX09SREVSKSB7XG4gICAgICBjb25zdCBjZmcgPSBTUEVDSUVTX0NPTkZJR1NbaWRdO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjcmVhdHVyZS1zbG90JztcbiAgICAgIGJ0bi5kYXRhc2V0LnNwZWNpZXMgPSBpZDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwic2xvdC1uYW1lXCI+JHtjZmcuc2hvcnROYW1lfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJzbG90LXN0YWdlXCI+JHtjZmcuc3RhZ2VzWzBdLmxhYmVsfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJzbG90LWRvdHNcIj48L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RTcGVjaWVzKGlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5kb2NrRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMuc2xvdEVscy5zZXQoaWQsIGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnQoKTtcbiAgICB9KTtcbiAgICAvLyBBbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRpdGxlIGJhY2tkcm9wIG9uIHRvdWNoL21vYmlsZSB0byBzdGFydCBzbW9vdGhseVxuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tYWduaWZ5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU1hZ25pZnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuam91cm5hbEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5vcGVuSm91cm5hbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jbG9zZUpvdXJuYWxCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuY2xvc2VKb3VybmFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVMYWJlbC50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdTRlgnO1xuICAgICAgdGhpcy5tdXRlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIG11dGVkKTtcbiAgICB9KTtcblxuICAgIHRoaXMubmV4dFNlYXNvbkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25OZXh0U2Vhc29uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnN1bW1hcnlKb3VybmFsQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLm9wZW5Kb3VybmFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5qb3VybmFsT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dIdWQoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmpvdXJuYWxPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1NjcmFtYmxlSHVkKHRpdGxlOiBzdHJpbmcsIHN1YnRpdGxlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuam91cm5hbE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNlYXNvbkVsLnRleHRDb250ZW50ID0gJ0ZpcnN0IEZyb3N0JztcbiAgICB0aGlzLnNlYXNvbkJhckVsLnN0eWxlLndpZHRoID0gJzEwMCUnO1xuICAgIHRoaXMub2JqVGl0bGVFbC50ZXh0Q29udGVudCA9IHRpdGxlO1xuICAgIHRoaXMub2JqU3ViRWwudGV4dENvbnRlbnQgPSBzdWJ0aXRsZTtcbiAgICB0aGlzLmRvY2tFbC5zdHlsZS52aXNpYmlsaXR5ID0gJ2hpZGRlbic7XG4gIH1cblxuICBwdWJsaWMgcmVzdG9yZU1lYWRvd0RvY2soKTogdm9pZCB7XG4gICAgdGhpcy5kb2NrRWwuc3R5bGUudmlzaWJpbGl0eSA9ICd2aXNpYmxlJztcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVIdWQoZGF0YTogSHVkVXBkYXRlRGF0YSk6IHZvaWQge1xuICAgIHRoaXMubGFzdEh1ZFNuYXBzaG90ID0gZGF0YTtcbiAgICB0aGlzLnNlYXNvbkVsLnRleHRDb250ZW50ID0gZGF0YS5zZWFzb247XG4gICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKGRhdGEuc2Vhc29uUHJvZ3Jlc3MgKiAxMDApKSk7XG4gICAgdGhpcy5zZWFzb25CYXJFbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLnNjb3JlRWwudGV4dENvbnRlbnQgPSBgJHtkYXRhLnNjb3JlfSBwdHNgO1xuICAgIHRoaXMuYmFkZ2VDb3VudEVsLnRleHRDb250ZW50ID0gYCR7ZGF0YS51bmxvY2tlZEJhZGdlcy5sZW5ndGh9LyR7QkFER0VTLmxlbmd0aH1gO1xuICAgIHRoaXMubWFnbmlmeUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBkYXRhLm1hZ25pZnlpbmdHbGFzcyk7XG5cbiAgICBjb25zdCBhY3RpdmVDZmcgPSBTUEVDSUVTX0NPTkZJR1NbZGF0YS5hY3RpdmVTcGVjaWVzXTtcbiAgICBjb25zdCBhY3RpdmVSdCA9IGRhdGEuY3JlYXR1cmVzW2RhdGEuYWN0aXZlU3BlY2llc107XG4gICAgY29uc3Qgc3RhZ2UgPSBhY3RpdmVDZmcuc3RhZ2VzW2FjdGl2ZVJ0LnN0YWdlSW5kZXhdO1xuXG4gICAgdGhpcy5vYmpUaXRsZUVsLnRleHRDb250ZW50ID0gYCR7YWN0aXZlQ2ZnLm5hbWV9IFx1MjAxNCAke3N0YWdlLmxhYmVsfSAoJHthY3RpdmVDZmcubWV0YW1vcnBob3Npc0xhYmVsfSlgO1xuICAgIGlmIChzdGFnZS5mb29kTmVlZGVkICYmIGFjdGl2ZVJ0LmZvb2RDb2xsZWN0ZWQgPCBzdGFnZS5mb29kQ291bnQpIHtcbiAgICAgIGNvbnN0IGZvb2RMYWJlbCA9XG4gICAgICAgIHN0YWdlLmZvb2ROZWVkZWQgPT09ICdtaWxrd2VlZCdcbiAgICAgICAgICA/ICdNaWxrd2VlZCBMZWF2ZXMnXG4gICAgICAgICAgOiBzdGFnZS5mb29kTmVlZGVkID09PSAnYWxnYWUnXG4gICAgICAgICAgICA/ICdBcXVhdGljIEFsZ2FlJ1xuICAgICAgICAgICAgOiBzdGFnZS5mb29kTmVlZGVkID09PSAncG9uZF9idWcnXG4gICAgICAgICAgICAgID8gJ1BvbmQgQnVncydcbiAgICAgICAgICAgICAgOiAnTWVhZG93IENsb3ZlcnMnO1xuICAgICAgdGhpcy5vYmpTdWJFbC50ZXh0Q29udGVudCA9IGBGb3JhZ2UgJHthY3RpdmVSdC5mb29kQ29sbGVjdGVkfS8ke3N0YWdlLmZvb2RDb3VudH0gJHtmb29kTGFiZWx9YDtcbiAgICB9IGVsc2UgaWYgKHN0YWdlLnNoZWx0ZXJOZWVkZWQgPT09ICdicmFuY2gnKSB7XG4gICAgICB0aGlzLm9ialN1YkVsLnRleHRDb250ZW50ID0gJ0NsaW1iIGEgQ2hyeXNhbGlzIEJyYW5jaCBpbiB0aGUgTWVhZG93IHRvIHB1cGF0ZSEnO1xuICAgIH0gZWxzZSBpZiAoc3RhZ2Uuc2hlbHRlck5lZWRlZCA9PT0gJ3JlZWRzJykge1xuICAgICAgdGhpcy5vYmpTdWJFbC50ZXh0Q29udGVudCA9ICdDbGltYiBQb25kIFJlZWRzIGFsb25nIHRoZSBzaG9yZSB0byBtb2x0IGludG8gYW4gQWR1bHQhJztcbiAgICB9IGVsc2UgaWYgKHN0YWdlLnNoZWx0ZXJOZWVkZWQgPT09ICdzaG9yZWxpbmUnKSB7XG4gICAgICB0aGlzLm9ialN1YkVsLnRleHRDb250ZW50ID0gJ0hvcCBvbnRvIHRoZSBTaG9yZWxpbmUgdG8gY29tcGxldGUgbHVuZyBkZXZlbG9wbWVudCEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm9ialN1YkVsLnRleHRDb250ZW50ID0gc3RhZ2UuaW5zdHJ1Y3Rpb247XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBpZCBvZiBTUEVDSUVTX09SREVSKSB7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLnNsb3RFbHMuZ2V0KGlkKTtcbiAgICAgIGlmICghYnRuKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGNmZyA9IFNQRUNJRVNfQ09ORklHU1tpZF07XG4gICAgICBjb25zdCBydCA9IGRhdGEuY3JlYXR1cmVzW2lkXTtcbiAgICAgIGNvbnN0IHN0ID0gY2ZnLnN0YWdlc1tydC5zdGFnZUluZGV4XTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIGlkID09PSBkYXRhLmFjdGl2ZVNwZWNpZXMpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2RvbmUnLCBydC5pc0FkdWx0KTtcbiAgICAgIGNvbnN0IHN0YWdlU3BhbiA9IGJ0bi5xdWVyeVNlbGVjdG9yKCcuc2xvdC1zdGFnZScpIGFzIEhUTUxFbGVtZW50O1xuICAgICAgc3RhZ2VTcGFuLnRleHRDb250ZW50ID0gcnQuaXNBZHVsdCA/ICdBZHVsdCBcdTI3MTMnIDogc3QubGFiZWw7XG4gICAgICBjb25zdCBkb3RzV3JhcCA9IGJ0bi5xdWVyeVNlbGVjdG9yKCcuc2xvdC1kb3RzJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgICBpZiAoZG90c1dyYXAuY2hpbGRFbGVtZW50Q291bnQgIT09IGNmZy5zdGFnZXMubGVuZ3RoKSB7XG4gICAgICAgIGRvdHNXcmFwLmlubmVySFRNTCA9IGNmZy5zdGFnZXMubWFwKCgpID0+ICc8c3BhbiBjbGFzcz1cInNsb3QtZG90XCI+PC9zcGFuPicpLmpvaW4oJycpO1xuICAgICAgfVxuICAgICAgY29uc3QgZG90cyA9IGRvdHNXcmFwLmNoaWxkcmVuO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBkb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGRvdHNbaV0uY2xhc3NMaXN0LnRvZ2dsZSgnZmlsbGVkJywgaSA8PSBydC5zdGFnZUluZGV4KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywgZHVyYXRpb25NcyA9IDI2MDApOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0RWwudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lb3V0KTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy50b2FzdFRpbWVvdXQgPSBudWxsO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG5cbiAgcHVibGljIG9wZW5Kb3VybmFsKCk6IHZvaWQge1xuICAgIGNvbnN0IGRhdGEgPSB0aGlzLmxhc3RIdWRTbmFwc2hvdDtcbiAgICBjb25zdCBiYWRnZXNXcmFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2pvdXJuYWwtYmFkZ2VzJykhO1xuICAgIGNvbnN0IGVudHJpZXNXcmFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2pvdXJuYWwtZW50cmllcycpITtcbiAgICBjb25zdCByYXJlV3JhcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdqb3VybmFsLXJhcmUnKSE7XG5cbiAgICBjb25zdCB1bmxvY2tlZCA9IG5ldyBTZXQoZGF0YT8udW5sb2NrZWRCYWRnZXMgPz8gW10pO1xuICAgIGJhZGdlc1dyYXAuaW5uZXJIVE1MID0gQkFER0VTLm1hcChcbiAgICAgIChiKSA9PlxuICAgICAgICBgPHNwYW4gY2xhc3M9XCJiYWRnZS1jaGlwICR7dW5sb2NrZWQuaGFzKGIuaWQpID8gJ3VubG9ja2VkJyA6ICcnfVwiIHRpdGxlPVwiJHtiLmRlc2NyaXB0aW9ufVwiPiR7dW5sb2NrZWQuaGFzKGIuaWQpID8gJ1x1MjYwNSAnIDogJ1x1MjVDQiAnfSR7Yi5uYW1lfTwvc3Bhbj5gXG4gICAgKS5qb2luKCcnKTtcblxuICAgIGVudHJpZXNXcmFwLmlubmVySFRNTCA9IFNQRUNJRVNfT1JERVIubWFwKChpZCkgPT4ge1xuICAgICAgY29uc3QgY2ZnID0gU1BFQ0lFU19DT05GSUdTW2lkXTtcbiAgICAgIGNvbnN0IHJ0ID0gZGF0YT8uY3JlYXR1cmVzW2lkXTtcbiAgICAgIGNvbnN0IHN0YWdlSWR4ID0gcnQgPyBydC5zdGFnZUluZGV4IDogMDtcbiAgICAgIGNvbnN0IHN0YWdlID0gY2ZnLnN0YWdlc1tzdGFnZUlkeF07XG4gICAgICBjb25zdCBjaGFpbiA9IGNmZy5zdGFnZXMubWFwKChzLCBpZHgpID0+IChpZHggPD0gc3RhZ2VJZHggPyBgPGI+JHtzLmxhYmVsfTwvYj5gIDogcy5sYWJlbCkpLmpvaW4oJyBcdTIxOTIgJyk7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiam91cm5hbC1lbnRyeVwiPlxuICAgICAgICAgIDxoND4ke2NmZy5uYW1lfTwvaDQ+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJqb3VybmFsLXRhZ1wiPiR7Y2ZnLm1ldGFtb3JwaG9zaXNMYWJlbH08L3NwYW4+XG4gICAgICAgICAgPHAgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjRweDtcIj4ke2NoYWlufTwvcD5cbiAgICAgICAgICA8cD4ke3N0YWdlLmpvdXJuYWxOb3RlfTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgY29uc3Qgc2lnaHRpbmdzID0gZGF0YT8ucmFyZVNpZ2h0aW5ncyA/PyBbXTtcbiAgICByYXJlV3JhcC5pbm5lckhUTUwgPVxuICAgICAgc2lnaHRpbmdzLmxlbmd0aCA+IDBcbiAgICAgICAgPyBgPHN0cm9uZz5PYnNlcnZhdGlvbiBEZWNrIFNpZ2h0aW5nczo8L3N0cm9uZz4gJHtzaWdodGluZ3Muam9pbignLCAnKX0gKEhpZGRlbiBmb29kIHNoaW1tZXIgYWN0aXZlISlgXG4gICAgICAgIDogYDxzdHJvbmc+T2JzZXJ2YXRpb24gRGVjazo8L3N0cm9uZz4gVmlzaXQgdGhlIHdvb2RlbiBwb25kc2lkZSBkZWNrIHRvIGF0dHJhY3QgcmFyZSB3YW5kZXJpbmcgc3BlY2llcyFgO1xuXG4gICAgdGhpcy5qb3VybmFsT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZUpvdXJuYWwodHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VKb3VybmFsKCk6IHZvaWQge1xuICAgIHRoaXMuam91cm5hbE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVKb3VybmFsKGZhbHNlKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93U3VtbWFyeShvcHRzOiB7XG4gICAgZXllYnJvdzogc3RyaW5nO1xuICAgIHRpdGxlOiBzdHJpbmc7XG4gICAgYm9keTogc3RyaW5nO1xuICAgIHVubG9ja2VkQmFkZ2VzOiBzdHJpbmdbXTtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5qb3VybmFsT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1leWVicm93JykhLnRleHRDb250ZW50ID0gb3B0cy5leWVicm93O1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXRpdGxlJykhLnRleHRDb250ZW50ID0gb3B0cy50aXRsZTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1ib2R5JykhLnRleHRDb250ZW50ID0gb3B0cy5ib2R5O1xuXG4gICAgY29uc3QgdW5sb2NrZWQgPSBuZXcgU2V0KG9wdHMudW5sb2NrZWRCYWRnZXMpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWJhZGdlcycpIS5pbm5lckhUTUwgPSBCQURHRVMubWFwKFxuICAgICAgKGIpID0+XG4gICAgICAgIGA8c3BhbiBjbGFzcz1cImJhZGdlLWNoaXAgJHt1bmxvY2tlZC5oYXMoYi5pZCkgPyAndW5sb2NrZWQnIDogJyd9XCI+JHt1bmxvY2tlZC5oYXMoYi5pZCkgPyAnXHUyNjA1ICcgOiAnXHUyNUNCICd9JHtiLm5hbWV9PC9zcGFuPmBcbiAgICApLmpvaW4oJycpO1xuXG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNVbkIsTUFBTSxZQUFvQztBQUFBLElBQ3hDLFFBQVE7QUFBQSxJQUNSLFFBQVE7QUFBQSxJQUNSLGVBQWU7QUFBQSxJQUNmLE9BQU87QUFBQSxJQUNQLE1BQU07QUFBQSxJQUNOLFdBQVc7QUFBQSxJQUNYLFFBQVE7QUFBQSxJQUNSLElBQUk7QUFBQSxFQUNOO0FBRU8sTUFBTSxjQUFOLE1BQWtCO0FBQUEsSUFDZixNQUEyQjtBQUFBLElBQzNCLFVBQVUsb0JBQUksSUFBeUI7QUFBQSxJQUN2QyxRQUFpQztBQUFBLElBQ2pDLFdBQVc7QUFBQSxJQUNYLFFBQVE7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LFFBQ1osZ0JBQWdCLFdBQVcsZUFBZTtBQUFBLFFBQzFDLFFBQVEsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLLE9BQU8sT0FBTyxTQUFTLFVBQVU7QUFBQSxNQUM5RDtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLGdCQUFnQixXQUFXO0FBQzdCLHdCQUFZLGVBQWUsRUFBRTtBQUFBLFVBQy9CLFdBQVcsZ0JBQWdCLFlBQVk7QUFDckMsd0JBQVksZUFBZSxFQUFFO0FBQUEsVUFDL0I7QUFBQSxRQUNGO0FBQ0EsdUJBQWU7QUFBQSxNQUNqQjtBQUFBLE1BQ0EsUUFBUTtBQUNOLG9CQUFZLFdBQVc7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsU0FBUztBQUNQLG9CQUFZLFdBQVc7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsWUFBWTtBQUNWLFlBQUksZ0JBQWdCLFNBQVM7QUFDM0Isd0JBQWM7QUFDZCxhQUFHLFFBQVE7QUFDWCxhQUFHLGtCQUFrQjtBQUNyQixzQkFBWSxZQUFZO0FBQ3hCLHlCQUFlO0FBQUEsUUFDakI7QUFBQSxNQUNGO0FBQUEsTUFDQSxnQkFBZ0I7QUFDZCxZQUFJLGdCQUFnQixXQUFXO0FBQzdCLHNCQUFZLGdCQUFnQixZQUFZO0FBQ3hDLHNCQUFZLGVBQWUsSUFBSTtBQUFBLFFBQ2pDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxPQUFHLFVBQVU7QUFBQSxFQUNmO0FBRUEsT0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
