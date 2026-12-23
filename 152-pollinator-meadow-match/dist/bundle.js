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

  // ../tmp/pf-build-phaser-shim-C0KhTH/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-C0KhTH/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#1f3322");
      const barW = Math.min(340, width * 0.65);
      const barH = 16;
      const barBg = this.add.rectangle(width / 2, height / 2 + 12, barW, barH, 3033649).setStrokeStyle(2, 13939562);
      const barFill = this.add.rectangle(width / 2 - barW / 2 + 3, height / 2 + 12, 4, barH - 6, 16172101).setOrigin(0, 0.5);
      const label = this.add.text(width / 2, height / 2 - 22, "Preparing the Spring Greenhouse...", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: "#f7efd8"
      }).setOrigin(0.5);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(4, (barW - 6) * val);
      });
      this.load.on("complete", () => {
        barBg.destroy();
        barFill.destroy();
        label.destroy();
      });
      this.load.image("bg_meadow", "assets/backgrounds/meadow_orchard.png");
      this.load.image("bee", "assets/sprites/bee.png");
      this.load.image("hummingbird", "assets/sprites/hummingbird.png");
      this.load.image("moth", "assets/sprites/moth.png");
      this.load.image("bat", "assets/sprites/bat.png");
      this.load.image("flower_bee", "assets/sprites/flower_bee.png");
      this.load.image("flower_hummingbird", "assets/sprites/flower_hummingbird.png");
      this.load.image("flower_moth", "assets/sprites/flower_moth.png");
      this.load.image("flower_bat", "assets/sprites/flower_bat.png");
      this.load.image("fruit_orchard", "assets/sprites/fruit_orchard.png");
      this.load.image("fruit_rare", "assets/sprites/fruit_rare.png");
      this.load.image("ladybug", "assets/sprites/ladybug.png");
      this.load.image("aphid", "assets/sprites/aphid.png");
      this.load.image("beetle", "assets/sprites/beetle.png");
      this.load.image("shrub", "assets/sprites/shrub.png");
      this.load.image("amber_trap", "assets/sprites/amber_trap.png");
      this.load.audio("bgm_meadow", "assets/audio/meadow_theme.mp3");
      this.load.audio("sfx_pollen", "assets/audio/sfx_pollen.wav");
      this.load.audio("sfx_fertilize", "assets/audio/sfx_fertilize.wav");
      this.load.audio("sfx_bloom", "assets/audio/sfx_bloom.wav");
      this.load.audio("sfx_nudge", "assets/audio/sfx_nudge.wav");
      this.load.audio("sfx_glass", "assets/audio/sfx_glass.wav");
      this.load.audio("sfx_smoke", "assets/audio/sfx_smoke.wav");
      this.load.audio("sfx_ladybug", "assets/audio/sfx_ladybug.wav");
      this.load.audio("sfx_wind", "assets/audio/sfx_wind.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
    }
    create() {
      this.createParticleTextures();
      const startMeadow = () => {
        if (this.scene.isActive("BootScene")) {
          this.scene.start("MeadowScene");
        }
      };
      if (document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]).then(startMeadow);
      } else {
        startMeadow();
      }
    }
    createParticleTextures() {
      if (!this.textures.exists("pollen_mote")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16769385, 0.35);
        g.fillCircle(8, 8, 8);
        g.fillStyle(16774320, 1);
        g.fillCircle(8, 8, 4);
        g.generateTexture("pollen_mote", 16, 16);
        g.destroy();
      }
      if (!this.textures.exists("smoke_puff")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(14283485, 0.45);
        g.fillCircle(16, 16, 15);
        g.fillStyle(15858414, 0.35);
        g.fillCircle(14, 14, 9);
        g.generateTexture("smoke_puff", 32, 32);
        g.destroy();
      }
      if (!this.textures.exists("rain_drop")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(12116223, 0.8);
        g.fillRoundedRect(0, 0, 3, 14, 1.5);
        g.generateTexture("rain_drop", 4, 16);
        g.destroy();
      }
    }
  };

  // src/scenes/MeadowScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioController = class {
    scene;
    bgm;
    unlocked = false;
    muted = false;
    constructor(scene, initialMuted = false) {
      this.scene = scene;
      this.muted = initialMuted;
    }
    unlockAndStartBgm() {
      if (this.unlocked) {
        if (this.bgm && !this.bgm.isPlaying && !this.muted) {
          try {
            this.bgm.play();
          } catch {
          }
        }
        return;
      }
      this.unlocked = true;
      try {
        const ctx = this.scene.sound?.context;
        if (ctx && ctx.state === "suspended") {
          void ctx.resume();
        }
        if (!this.bgm && this.scene.cache.audio.exists("bgm_meadow")) {
          this.bgm = this.scene.sound.add("bgm_meadow", {
            loop: true,
            volume: this.muted ? 0 : 0.34
          });
          if (!this.muted) {
            this.bgm.play();
          }
        }
      } catch {
      }
    }
    play(key, volume = 0.55, rate = 1) {
      if (this.muted) return;
      try {
        if (!this.scene.cache.audio.exists(key)) return;
        this.scene.sound.play(key, { volume, rate });
      } catch {
      }
    }
    setMuted(muted) {
      this.muted = muted;
      try {
        this.scene.sound.mute = muted;
        if (this.bgm) {
          if (muted && this.bgm.isPlaying) {
            this.bgm.pause();
          } else if (!muted && this.unlocked) {
            if (this.bgm.isPaused) {
              this.bgm.resume();
            } else if (!this.bgm.isPlaying) {
              this.bgm.play();
            }
          }
        }
      } catch {
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    destroy() {
      try {
        if (this.bgm) {
          this.bgm.stop();
          this.bgm.destroy();
          this.bgm = void 0;
        }
      } catch {
      }
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "pollinator_meadow_match_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_PROGRESS = {
    bestScore: 0,
    totalRibbons: 0,
    highestDay: 1,
    muted: false
  };
  function safeLocalGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  function safeLocalSet(key, value) {
    memoryStore.set(key, value);
    try {
      window.localStorage.setItem(key, value);
    } catch {
    }
  }
  async function loadProgress() {
    try {
      let raw = null;
      if (window.pillowfort?.storage) {
        raw = await Promise.race([
          window.pillowfort.storage.get(STORAGE_KEY),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } else {
        raw = safeLocalGet(STORAGE_KEY);
      }
      if (!raw) return { ...DEFAULT_PROGRESS };
      const parsed = JSON.parse(raw);
      return {
        bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
        totalRibbons: typeof parsed.totalRibbons === "number" ? parsed.totalRibbons : 0,
        highestDay: typeof parsed.highestDay === "number" ? parsed.highestDay : 1,
        muted: Boolean(parsed.muted)
      };
    } catch {
      return { ...DEFAULT_PROGRESS };
    }
  }
  async function saveProgress(progress) {
    const payload = JSON.stringify(progress);
    try {
      if (window.pillowfort?.storage) {
        await window.pillowfort.storage.set(STORAGE_KEY, payload);
      } else {
        safeLocalSet(STORAGE_KEY, payload);
      }
    } catch {
      safeLocalSet(STORAGE_KEY, payload);
    }
  }
  function isCoarsePointer() {
    try {
      return window.matchMedia("(pointer: coarse)").matches;
    } catch {
      return false;
    }
  }
  function hapticTap(ms = 12) {
    try {
      navigator.vibrate?.(ms);
    } catch {
    }
  }

  // src/types.ts
  var POLLINATOR_SPECS = {
    bee: {
      kind: "bee",
      label: "Bumblebee",
      spriteKey: "bee",
      flowerKey: "flower_bee",
      flowerName: "Sun-Cup Blossom",
      activePhases: ["day", "dusk"],
      speed: 235,
      accentColor: 16172101,
      accentHex: "#f6c445",
      fact: "Bees see bright yellow & violet open-cup blooms and carry pollen on fuzzy legs."
    },
    hummingbird: {
      kind: "hummingbird",
      label: "Hummingbird",
      spriteKey: "hummingbird",
      flowerKey: "flower_hummingbird",
      flowerName: "Ruby Trumpet",
      activePhases: ["day", "dusk"],
      speed: 310,
      accentColor: 15223363,
      accentHex: "#e84a43",
      fact: "Hummingbirds spot bright red tubular flowers and reach deep nectar with long beaks."
    },
    moth: {
      kind: "moth",
      label: "Luna Moth",
      spriteKey: "moth",
      flowerKey: "flower_moth",
      flowerName: "Moonflower Star",
      activePhases: ["dusk", "night"],
      speed: 245,
      accentColor: 14283494,
      accentHex: "#d9f2e6",
      fact: "Moths follow sweet night scents to pale star-shaped blooms after sunset."
    },
    bat: {
      kind: "bat",
      label: "Nectar Bat",
      spriteKey: "bat",
      flowerKey: "flower_bat",
      flowerName: "Orchard Bell",
      activePhases: ["night"],
      speed: 270,
      accentColor: 15327429,
      accentHex: "#e9e0c5",
      fact: "Bats visit large pale wide-mouthed night blossoms to pollinate orchard trees."
    }
  };
  var GALA_BLUEPRINTS = [
    {
      id: "golden_pollen",
      name: "Golden Pollen Lens",
      description: "+15% Rare Gala Fruit mutation chance on every bloom."
    },
    {
      id: "warm_rails",
      name: "Heated Glass Rails",
      description: "Rolling glass panes stay active 50% longer against chilly winds."
    },
    {
      id: "nectar_lantern",
      name: "Lantern Nectar Boost",
      description: "Pollinators fly 20% faster during Dusk & Night lantern walks."
    },
    {
      id: "clover_border",
      name: "Clover Hedgerow",
      description: "Start each spring day with 2 extra native windbreak shrubs."
    }
  ];

  // src/scenes/MeadowScene.ts
  var FLOWER_SLOTS = [
    { nx: 0.19, ny: 0.27 },
    { nx: 0.39, ny: 0.24 },
    { nx: 0.61, ny: 0.24 },
    { nx: 0.81, ny: 0.27 },
    { nx: 0.25, ny: 0.54 },
    { nx: 0.5, ny: 0.49 },
    { nx: 0.75, ny: 0.54 },
    { nx: 0.36, ny: 0.78 },
    { nx: 0.64, ny: 0.78 }
  ];
  var SHRUB_SLOTS = [
    { nx: 0.06, ny: 0.28 },
    { nx: 0.06, ny: 0.55 },
    { nx: 0.06, ny: 0.79 },
    { nx: 0.94, ny: 0.28 },
    { nx: 0.94, ny: 0.55 },
    { nx: 0.94, ny: 0.79 }
  ];
  var DAY_DURATION = 78;
  var MeadowScene = class extends import_phaser2.default.Scene {
    audio;
    saved = { bestScore: 0, totalRibbons: 0, highestDay: 1, muted: false };
    // World & layout
    bgImage;
    lightingOverlay;
    lanternGlowGfx;
    weatherGfx;
    dragPathGfx;
    shrubHintGfx;
    playRect = new import_phaser2.default.Geom.Rectangle(0, 0, 1280, 720);
    spriteScale = 0.32;
    // Game state
    screen = "title";
    paused = false;
    score = 0;
    lives = 5;
    day = 1;
    dayClock = 0;
    phase = "day";
    fruits = 0;
    rareFruits = 0;
    ribbons = 0;
    dayFruits = 0;
    dayRareFruits = 0;
    dayGoal = 7;
    combo = 0;
    activeTool = "guide";
    unlockedBlueprints = /* @__PURE__ */ new Set();
    // Weather & nocturnal salvage
    stormWarning = false;
    stormActive = false;
    stormTimer = 0;
    stormCooldown = 26;
    nocturnalCalledEarly = false;
    rainDrops = [];
    // Entities
    nextId = 1;
    flowers = [];
    pollinators = [];
    pests = [];
    ladybugs = [];
    shrubs = [];
    traps = [];
    motes = [];
    pestSpawnTimer = 11;
    // Interaction
    selectedPollinatorId = null;
    draggingPollinatorId = null;
    dragWaypoints = [];
    pointerX = 640;
    pointerY = 360;
    toolCooldowns = {
      guide: 0,
      glass: 0,
      shrub: 0,
      ladybug: 0,
      trap: 0,
      smokehorn: 0
    };
    // HUD
    hudContainer;
    topLeftPlate;
    phaseText;
    phaseBarBg;
    phaseBarFill;
    livesText;
    topRightPlate;
    statsText;
    muteBtnBg;
    muteBtnText;
    bannerBg;
    bannerText;
    bannerTimer = 0;
    lanternBtnContainer;
    lanternBtnBg;
    lanternBtnText;
    dockBg;
    toolButtons = [];
    // Overlays
    titleOverlay;
    modalOverlay;
    // Resize handler reference
    onResizeBound;
    // Gamepad cursor
    gamepadCursor;
    gpX = 640;
    gpY = 360;
    gpButtonPrev = false;
    constructor() {
      super("MeadowScene");
    }
    create() {
      this.resetAllState();
      this.audio = new AudioController(this, this.saved.muted);
      loadProgress().then((p) => {
        this.saved = p;
        this.audio.setMuted(p.muted);
        this.updateMuteLabel();
      });
      const { width, height } = this.scale;
      this.bgImage = this.add.image(width / 2, height / 2, "bg_meadow").setDepth(0);
      this.lightingOverlay = this.add.rectangle(width / 2, height / 2, width, height, 726320, 0).setDepth(40);
      this.lanternGlowGfx = this.add.graphics().setDepth(41);
      this.shrubHintGfx = this.add.graphics().setDepth(5);
      this.dragPathGfx = this.add.graphics().setDepth(35);
      this.weatherGfx = this.add.graphics().setDepth(45);
      for (let i = 0; i < 24; i++) {
        const m = this.add.image(import_phaser2.default.Math.Between(0, width), import_phaser2.default.Math.Between(0, height), "pollen_mote").setDepth(38).setAlpha(import_phaser2.default.Math.FloatBetween(0.25, 0.7)).setScale(import_phaser2.default.Math.FloatBetween(0.45, 1.05));
        this.motes.push({
          sprite: m,
          vx: import_phaser2.default.Math.FloatBetween(-10, 14),
          vy: import_phaser2.default.Math.FloatBetween(-12, -3),
          phase: import_phaser2.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      for (let i = 0; i < 65; i++) {
        this.rainDrops.push({
          x: Math.random() * width,
          y: Math.random() * height,
          len: 14 + Math.random() * 14,
          speed: 360 + Math.random() * 200
        });
      }
      this.buildHUD();
      this.updateLayout(width, height);
      this.populateLiveMeadow(true);
      this.buildTitleOverlay();
      this.bindInputs();
      this.onResizeBound = (gameSize) => {
        this.updateLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        this.audio?.destroy();
      });
      window.game = {
        state: this.getStateSnapshot(),
        sim: (seconds) => this.simulateDeterministic(seconds),
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startGame: () => this.startNewRun(),
        setTool: (tool) => this.selectTool(tool)
      };
    }
    resetAllState() {
      this.screen = "title";
      this.paused = false;
      this.score = 0;
      this.lives = 5;
      this.day = 1;
      this.dayClock = 0;
      this.phase = "day";
      this.fruits = 0;
      this.rareFruits = 0;
      this.ribbons = 0;
      this.dayFruits = 0;
      this.dayRareFruits = 0;
      this.dayGoal = 7;
      this.combo = 0;
      this.activeTool = "guide";
      this.unlockedBlueprints.clear();
      this.stormWarning = false;
      this.stormActive = false;
      this.stormTimer = 0;
      this.stormCooldown = 26;
      this.nocturnalCalledEarly = false;
      this.nextId = 1;
      this.flowers = [];
      this.pollinators = [];
      this.pests = [];
      this.ladybugs = [];
      this.shrubs = [];
      this.traps = [];
      this.motes = [];
      this.rainDrops = [];
      this.pestSpawnTimer = 11;
      this.selectedPollinatorId = null;
      this.draggingPollinatorId = null;
      this.dragWaypoints = [];
      this.toolButtons = [];
      this.toolCooldowns = {
        guide: 0,
        glass: 0,
        shrub: 0,
        ladybug: 0,
        trap: 0,
        smokehorn: 0
      };
    }
    buildHUD() {
      this.hudContainer = this.add.container(0, 0).setDepth(70);
      this.topLeftPlate = this.add.rectangle(0, 0, 290, 62, 2110755, 0.88).setOrigin(0, 0).setStrokeStyle(2, 13939562);
      this.phaseText = this.add.text(0, 0, "Day 1 \xB7 Sunlit Day", {
        fontFamily: "Spectral, serif",
        fontSize: "18px",
        color: "#fdf5dc"
      });
      this.phaseBarBg = this.add.rectangle(0, 0, 150, 8, 1253397).setOrigin(0, 0.5);
      this.phaseBarFill = this.add.rectangle(0, 0, 20, 8, 16172101).setOrigin(0, 0.5);
      this.livesText = this.add.text(0, 0, "Vitality: 5/5", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#a7e8a1"
      });
      this.topRightPlate = this.add.rectangle(0, 0, 310, 56, 2110755, 0.88).setOrigin(0, 0).setStrokeStyle(2, 13939562);
      this.statsText = this.add.text(0, 0, "Fruit 0/7  \xB7  Ribbons 0  \xB7  0 pts", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#fdf5dc"
      }).setOrigin(1, 0.5);
      this.muteBtnBg = this.add.rectangle(0, 0, 44, 44, 3099443, 0.95).setStrokeStyle(2, 13939562).setInteractive({ useHandCursor: true });
      this.muteBtnText = this.add.text(0, 0, "SFX", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#fdf5dc"
      }).setOrigin(0.5);
      this.muteBtnBg.on("pointerdown", (_p, _x, _y, ev) => {
        ev.stopPropagation();
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.saved.muted = muted;
        void saveProgress(this.saved);
        this.updateMuteLabel();
      });
      this.bannerBg = this.add.rectangle(0, 0, 460, 34, 2374440, 0.92).setStrokeStyle(1.5, 16172101).setVisible(false);
      this.bannerText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#fff7de"
      }).setOrigin(0.5).setVisible(false);
      this.lanternBtnContainer = this.add.container(0, 0).setVisible(false);
      this.lanternBtnBg = this.add.rectangle(0, 0, 174, 42, 3878748, 0.95).setStrokeStyle(2, 16176501).setInteractive({ useHandCursor: true });
      this.lanternBtnText = this.add.text(0, 0, "Call Night Moths", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#fff3c4"
      }).setOrigin(0.5);
      this.lanternBtnContainer.add([this.lanternBtnBg, this.lanternBtnText]);
      this.lanternBtnBg.on("pointerdown", (_p, _x, _y, ev) => {
        ev.stopPropagation();
        this.callNocturnalEarly();
      });
      this.dockBg = this.add.rectangle(0, 0, 560, 66, 2242084, 0.92).setStrokeStyle(2, 13939562);
      this.hudContainer.add([
        this.topLeftPlate,
        this.phaseText,
        this.phaseBarBg,
        this.phaseBarFill,
        this.livesText,
        this.topRightPlate,
        this.statsText,
        this.muteBtnBg,
        this.muteBtnText,
        this.bannerBg,
        this.bannerText,
        this.lanternBtnContainer,
        this.dockBg
      ]);
      const toolDefs = [
        { tool: "guide", label: "Guide", hotkey: "1", sprite: "bee" },
        { tool: "glass", label: "Glass", hotkey: "2", glyph: "[]" },
        { tool: "shrub", label: "Shrub", hotkey: "3", sprite: "shrub" },
        { tool: "ladybug", label: "Ladybug", hotkey: "4", sprite: "ladybug" },
        { tool: "trap", label: "Trap", hotkey: "5", sprite: "amber_trap" },
        { tool: "smokehorn", label: "Smoke", hotkey: "6", glyph: "~~" }
      ];
      for (const def of toolDefs) {
        const bg = this.add.rectangle(0, 0, 82, 52, 3231285, 0.95).setStrokeStyle(2, 9349511).setInteractive({ useHandCursor: true });
        let icon;
        if (def.sprite) {
          icon = this.add.image(0, 0, def.sprite).setDisplaySize(28, 28);
        } else {
          icon = this.add.text(0, 0, def.glyph ?? "*", {
            fontFamily: "Spectral, serif",
            fontSize: "18px",
            color: def.tool === "glass" ? "#bfe8ff" : "#d8f5d6"
          }).setOrigin(0.5);
        }
        const text = this.add.text(0, 0, def.label, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          color: "#fdf5dc"
        }).setOrigin(0.5);
        const cdOverlay = this.add.rectangle(0, 0, 82, 52, 923920, 0.65).setVisible(false);
        const cdText = this.add.text(0, 0, "", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "15px",
          color: "#ffe38a"
        }).setOrigin(0.5).setVisible(false);
        bg.on("pointerdown", (_p, _x, _y, ev) => {
          ev.stopPropagation();
          this.audio.unlockAndStartBgm();
          this.selectTool(def.tool);
        });
        this.hudContainer.add([bg, icon, text, cdOverlay, cdText]);
        this.toolButtons.push({
          tool: def.tool,
          label: def.label,
          hotkey: def.hotkey,
          bg,
          icon,
          text,
          cdOverlay,
          cdText
        });
      }
      this.hudContainer.setScrollFactor(0, 0, true);
      this.hudContainer.setVisible(false);
      this.refreshToolButtons();
    }
    buildTitleOverlay() {
      if (this.titleOverlay) {
        this.titleOverlay.destroy();
      }
      const { width, height } = this.scale;
      const compact = height < 480 || width < 680;
      const c = this.add.container(width / 2, height / 2).setDepth(90);
      const cardW = Math.min(620, width - 28);
      const cardH = compact ? Math.min(330, height - 24) : Math.min(440, height - 48);
      const backdrop = this.add.rectangle(0, 0, width, height, 1056788, 0.42);
      const card = this.add.rectangle(0, 0, cardW, cardH, 2176548, 0.94).setStrokeStyle(3, 14991727);
      const innerBorder = this.add.rectangle(0, 0, cardW - 14, cardH - 14, 2176548, 0).setStrokeStyle(1, 8299639, 0.65);
      const titleY = -cardH / 2 + (compact ? 38 : 54);
      const title = this.add.text(0, titleY, "Pollinator Meadow Match", {
        fontFamily: "Spectral, serif",
        fontSize: compact ? "28px" : "40px",
        color: "#fff3cf",
        stroke: "#162417",
        strokeThickness: 5
      }).setOrigin(0.5);
      const sub = this.add.text(
        0,
        titleY + (compact ? 34 : 44),
        isCoarsePointer() ? "Drag pollinators from ANTHER to STIGMA to grow Spring Gala fruit!" : "Drag or tap pollinators from ANTHER to STIGMA to grow Spring Gala fruit!",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "13px" : "15px",
          color: "#cfe8c8",
          align: "center",
          wordWrap: { width: cardW - 44 }
        }
      ).setOrigin(0.5);
      c.add([backdrop, card, innerBorder, title, sub]);
      const legendItems = [
        { kind: "bee", caption: "Day \xB7 Yellow Cup" },
        { kind: "hummingbird", caption: "Day \xB7 Red Tube" },
        { kind: "moth", caption: "Dusk/Night \xB7 Pale Star" },
        { kind: "bat", caption: "Night \xB7 Large Bell" }
      ];
      const rowY = compact ? 8 : 16;
      const colStep = (cardW - 48) / 4;
      legendItems.forEach((item, idx) => {
        const lx = -((cardW - 48) / 2) + colStep * (idx + 0.5);
        const spec = POLLINATOR_SPECS[item.kind];
        const pill = this.add.rectangle(lx, rowY, colStep - 10, compact ? 92 : 114, 2835759, 0.9).setStrokeStyle(1.5, spec.accentColor, 0.75);
        const pIcon = this.add.image(lx - 18, rowY - (compact ? 14 : 18), spec.spriteKey).setDisplaySize(compact ? 36 : 46, compact ? 36 : 46);
        const fIcon = this.add.image(lx + 18, rowY - (compact ? 14 : 18), spec.flowerKey).setDisplaySize(compact ? 36 : 46, compact ? 36 : 46);
        const nameTxt = this.add.text(lx, rowY + (compact ? 16 : 20), spec.label, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "13px",
          color: "#fff4d4"
        }).setOrigin(0.5);
        const capTxt = this.add.text(lx, rowY + (compact ? 33 : 39), item.caption, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "10px" : "11px",
          color: "#bcd9b6"
        }).setOrigin(0.5);
        c.add([pill, pIcon, fIcon, nameTxt, capTxt]);
      });
      const btnY = cardH / 2 - (compact ? 44 : 62);
      const startBtn = this.add.rectangle(0, btnY, 236, compact ? 48 : 54, 15250492, 1).setStrokeStyle(3, 16774084).setInteractive({ useHandCursor: true });
      const startLabel = this.add.text(0, btnY, "Start Gardening", {
        fontFamily: "Spectral, serif",
        fontSize: compact ? "21px" : "24px",
        color: "#20321c"
      }).setOrigin(0.5);
      startBtn.on("pointerover", () => startBtn.setFillStyle(16107601));
      startBtn.on("pointerout", () => startBtn.setFillStyle(15250492));
      startBtn.on("pointerdown", (_p, _x, _y, ev) => {
        ev.stopPropagation();
        this.startNewRun();
      });
      backdrop.setInteractive().on("pointerdown", () => {
        if (this.screen === "title") {
          this.startNewRun();
        }
      });
      c.add([startBtn, startLabel]);
      this.titleOverlay = c;
    }
    buildSummaryOrGameOverOverlay(isGameOver) {
      if (this.modalOverlay) {
        this.modalOverlay.destroy();
      }
      const { width, height } = this.scale;
      const compact = height < 480 || width < 680;
      const cardW = Math.min(520, width - 28);
      const cardH = compact ? Math.min(320, height - 24) : Math.min(390, height - 48);
      const c = this.add.container(width / 2, height / 2).setDepth(95);
      const backdrop = this.add.rectangle(0, 0, width, height, 726542, 0.62).setInteractive();
      const card = this.add.rectangle(0, 0, cardW, cardH, 2176548, 0.96).setStrokeStyle(3, 14991727);
      const heading = isGameOver ? "Orchard Resting for Tonight" : `Day ${this.day} Spring Bloom Gala!`;
      const title = this.add.text(0, -cardH / 2 + (compact ? 36 : 48), heading, {
        fontFamily: "Spectral, serif",
        fontSize: compact ? "26px" : "32px",
        color: "#fff3cf"
      }).setOrigin(0.5);
      const summaryLines = isGameOver ? [
        `Total Fruits Grown: ${this.fruits}  (Rare Mutations: ${this.rareFruits})`,
        `Gala Ribbons Earned: ${this.ribbons}  \xB7  Score: ${this.score}`,
        `Best Score: ${Math.max(this.score, this.saved.bestScore)}`
      ] : [
        `Day ${this.day} Harvest: ${this.dayFruits} Fruits  (${this.dayRareFruits} Rare Gala Mutations)`,
        `Total Gala Ribbons: ${this.ribbons}  \xB7  Score: ${this.score}`
      ];
      const stats = this.add.text(0, -cardH / 2 + (compact ? 94 : 118), summaryLines.join("\n"), {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "14px" : "16px",
        color: "#d9efd3",
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5);
      c.add([backdrop, card, title, stats]);
      if (!isGameOver) {
        const nextBp = GALA_BLUEPRINTS[(this.day - 1) % GALA_BLUEPRINTS.length];
        this.unlockedBlueprints.add(nextBp.id);
        const bpBox = this.add.rectangle(0, compact ? 22 : 24, cardW - 44, compact ? 74 : 86, 2968113, 0.95).setStrokeStyle(2, 16172101);
        const bpTitle = this.add.text(0, compact ? 4 : 4, `Blueprint Unlocked: ${nextBp.name}`, {
          fontFamily: "Spectral, serif",
          fontSize: compact ? "16px" : "18px",
          color: "#ffe58f"
        }).setOrigin(0.5);
        const bpDesc = this.add.text(0, compact ? 32 : 36, nextBp.description, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "14px",
          color: "#e6f5e1",
          align: "center",
          wordWrap: { width: cardW - 68 }
        }).setOrigin(0.5);
        c.add([bpBox, bpTitle, bpDesc]);
      }
      const btnY = cardH / 2 - (compact ? 42 : 52);
      const btn = this.add.rectangle(0, btnY, 224, compact ? 46 : 52, 15250492, 1).setStrokeStyle(3, 16774084).setInteractive({ useHandCursor: true });
      const btnText = this.add.text(0, btnY, isGameOver ? "Play Again" : `Start Day ${this.day + 1}`, {
        fontFamily: "Spectral, serif",
        fontSize: compact ? "20px" : "22px",
        color: "#20321c"
      }).setOrigin(0.5);
      btn.on("pointerdown", (_p, _x, _y, ev) => {
        ev.stopPropagation();
        this.audio.play("sfx_click", 0.5);
        if (isGameOver) {
          this.startNewRun();
        } else {
          this.advanceToNextDay();
        }
      });
      c.add([btn, btnText]);
      this.modalOverlay = c;
    }
    startNewRun() {
      this.audio.unlockAndStartBgm();
      this.audio.play("sfx_click", 0.55);
      hapticTap(15);
      if (this.titleOverlay) {
        this.titleOverlay.destroy();
        this.titleOverlay = void 0;
      }
      if (this.modalOverlay) {
        this.modalOverlay.destroy();
        this.modalOverlay = void 0;
      }
      this.screen = "playing";
      this.paused = false;
      this.score = 0;
      this.lives = 5;
      this.day = 1;
      this.dayClock = 0;
      this.phase = "day";
      this.fruits = 0;
      this.rareFruits = 0;
      this.ribbons = 0;
      this.dayFruits = 0;
      this.dayRareFruits = 0;
      this.dayGoal = 7;
      this.combo = 0;
      this.activeTool = "guide";
      this.unlockedBlueprints.clear();
      this.stormWarning = false;
      this.stormActive = false;
      this.stormTimer = 0;
      this.stormCooldown = 24;
      this.nocturnalCalledEarly = false;
      this.pestSpawnTimer = 11;
      this.selectedPollinatorId = null;
      this.draggingPollinatorId = null;
      this.dragWaypoints = [];
      this.toolCooldowns = {
        guide: 0,
        glass: 0,
        shrub: 0,
        ladybug: 0,
        trap: 0,
        smokehorn: 0
      };
      this.hudContainer.setVisible(true);
      this.populateLiveMeadow(false);
      this.refreshToolButtons();
      this.refreshHUD();
      this.showBanner("Guide a Bee or Hummingbird from ANTHER to STIGMA of its matching flower!", 5.5);
    }
    advanceToNextDay() {
      if (this.modalOverlay) {
        this.modalOverlay.destroy();
        this.modalOverlay = void 0;
      }
      this.day += 1;
      this.dayClock = 0;
      this.phase = "day";
      this.dayFruits = 0;
      this.dayRareFruits = 0;
      this.dayGoal = 7 + (this.day - 1) * 2;
      this.lives = Math.min(5, this.lives + 1);
      this.stormWarning = false;
      this.stormActive = false;
      this.stormTimer = 0;
      this.stormCooldown = Math.max(15, 24 - this.day * 2);
      this.nocturnalCalledEarly = false;
      this.pestSpawnTimer = Math.max(6, 11 - this.day);
      this.screen = "playing";
      this.populateLiveMeadow(false);
      if (this.unlockedBlueprints.has("clover_border")) {
        this.plantShrubAtSlot(0, true);
        this.plantShrubAtSlot(3, true);
      }
      this.refreshHUD();
      this.showBanner(`Day ${this.day} begins! Grow ${this.dayGoal} fruits for the Spring Bloom Gala.`, 4.5);
    }
    clearMeadowEntities() {
      for (const f of this.flowers) f.container.destroy();
      for (const p of this.pollinators) p.container.destroy();
      for (const pest of this.pests) pest.sprite.destroy();
      for (const lb of this.ladybugs) lb.sprite.destroy();
      for (const sh of this.shrubs) sh.sprite.destroy();
      for (const tr of this.traps) {
        tr.sprite.destroy();
        tr.glow.destroy();
      }
      this.flowers = [];
      this.pollinators = [];
      this.pests = [];
      this.ladybugs = [];
      this.shrubs = [];
      this.traps = [];
      this.selectedPollinatorId = null;
      this.draggingPollinatorId = null;
      this.dragWaypoints = [];
    }
    populateLiveMeadow(isTitlePreview) {
      this.clearMeadowEntities();
      const initialSpecies = [
        { species: "bee", role: "anther" },
        { species: "bee", role: "stigma" },
        { species: "hummingbird", role: "anther" },
        { species: "hummingbird", role: "stigma" },
        { species: "bee", role: "anther" },
        { species: "hummingbird", role: "stigma" },
        { species: "bee", role: "stigma" },
        { species: "hummingbird", role: "anther" }
      ];
      initialSpecies.forEach((cfg, idx) => {
        const slot = FLOWER_SLOTS[idx];
        this.spawnFlower(idx, slot.nx, slot.ny, cfg.species, cfg.role);
      });
      this.spawnPollinator("bee", 0.28, 0.38);
      this.spawnPollinator("bee", 0.68, 0.62);
      this.spawnPollinator("hummingbird", 0.52, 0.34);
      this.spawnPollinator("hummingbird", 0.34, 0.68);
      this.spawnPollinator("moth", 0.16, 0.48);
      this.spawnPollinator("bat", 0.84, 0.48);
      this.syncPollinatorPhaseVisibility(isTitlePreview);
    }
    spawnFlower(slotIndex, nx, ny, species, role) {
      const x = this.playRect.x + nx * this.playRect.width;
      const y = this.playRect.y + ny * this.playRect.height;
      const spec = POLLINATOR_SPECS[species];
      const container = this.add.container(x, y).setDepth(15);
      const haloColor = role === "anther" ? 16172101 : 7594663;
      const halo = this.add.circle(0, 0, 44, haloColor, 0.24).setStrokeStyle(2.5, haloColor, 0.85);
      const sprite = this.add.image(0, -4, spec.flowerKey).setScale(this.spriteScale);
      const pillColor = role === "anther" ? 7030540 : 1462838;
      const rolePillBg = this.add.rectangle(0, 38, 66, 20, pillColor, 0.92).setStrokeStyle(1.5, haloColor);
      const rolePillText = this.add.text(0, 38, role === "anther" ? "ANTHER" : "STIGMA", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "11px",
        color: "#fff8e2"
      }).setOrigin(0.5);
      const glassPane = this.add.rectangle(0, -2, 86, 86, 12577023, 0.32).setStrokeStyle(2.5, 15268095, 0.9).setVisible(false);
      const glassGlint = this.add.line(0, 0, -28, -28, 20, 20, 16777215, 0.55).setLineWidth(2).setVisible(false);
      const chillBarBg = this.add.rectangle(0, -46, 56, 7, 1516588, 0.85).setVisible(false);
      const chillBarFill = this.add.rectangle(-28, -46, 0, 5, 7653375, 1).setOrigin(0, 0.5).setVisible(false);
      container.add([halo, sprite, glassPane, glassGlint, rolePillBg, rolePillText, chillBarBg, chillBarFill]);
      const flower = {
        id: this.nextId++,
        slotIndex,
        nx,
        ny,
        x,
        y,
        species,
        role,
        container,
        halo,
        sprite,
        rolePillBg,
        rolePillText,
        glassPane,
        glassGlint,
        glassTimer: 0,
        chillMeter: 0,
        chillBarBg,
        chillBarFill,
        pestAttached: null,
        fruitTimer: 0,
        isRareFruit: false,
        swayPhase: Math.random() * Math.PI * 2,
        pollenPulse: Math.random() * Math.PI * 2
      };
      this.flowers.push(flower);
      return flower;
    }
    morphFlower(flower, species, role) {
      flower.species = species;
      flower.role = role;
      flower.isRareFruit = false;
      flower.fruitTimer = 0;
      flower.chillMeter = 0;
      flower.chillBarBg.setVisible(false);
      flower.chillBarFill.setVisible(false);
      const spec = POLLINATOR_SPECS[species];
      flower.sprite.setTexture(spec.flowerKey);
      flower.sprite.setScale(this.spriteScale * 0.2);
      this.tweens.add({
        targets: flower.sprite,
        scale: this.spriteScale,
        duration: 320,
        ease: "Back.easeOut"
      });
      const haloColor = role === "anther" ? 16172101 : 7594663;
      const pillColor = role === "anther" ? 7030540 : 1462838;
      flower.halo.setFillStyle(haloColor, 0.24).setStrokeStyle(2.5, haloColor, 0.85);
      flower.rolePillBg.setFillStyle(pillColor, 0.92).setStrokeStyle(1.5, haloColor).setVisible(true);
      flower.rolePillText.setText(role === "anther" ? "ANTHER" : "STIGMA").setVisible(true);
    }
    spawnPollinator(kind, nx, ny) {
      const x = this.playRect.x + nx * this.playRect.width;
      const y = this.playRect.y + ny * this.playRect.height;
      const spec = POLLINATOR_SPECS[kind];
      const container = this.add.container(x, y).setDepth(30);
      const selectRing = this.add.circle(0, 0, 38, spec.accentColor, 0.16).setStrokeStyle(3, 16774056, 1).setVisible(false);
      const pollenAura = this.add.circle(0, 0, 32, 16172101, 0.34).setStrokeStyle(2, 16771453, 0.95).setVisible(false);
      const sprite = this.add.image(0, 0, spec.spriteKey).setScale(this.spriteScale * 0.92);
      const pollenBadge = this.add.circle(18, 16, 9, 16766269, 1).setStrokeStyle(2, 6373384).setVisible(false);
      container.add([selectRing, pollenAura, sprite, pollenBadge]);
      const p = {
        id: this.nextId++,
        kind,
        x,
        y,
        homeX: x,
        homeY: y,
        container,
        selectRing,
        pollenAura,
        sprite,
        pollenBadge,
        carryingPollen: null,
        queue: [],
        state: "idle",
        visitTimer: 0,
        bobPhase: Math.random() * Math.PI * 2,
        active: true
      };
      this.pollinators.push(p);
      return p;
    }
    syncPollinatorPhaseVisibility(isTitlePreview) {
      for (const p of this.pollinators) {
        const spec = POLLINATOR_SPECS[p.kind];
        const allowedByPhase = spec.activePhases.includes(this.phase) || this.nocturnalCalledEarly && (p.kind === "moth" || p.kind === "bat");
        p.active = isTitlePreview ? p.kind === "bee" || p.kind === "hummingbird" : allowedByPhase;
        p.container.setVisible(p.active);
        if (!p.active) {
          p.queue = [];
          p.state = "idle";
          if (this.selectedPollinatorId === p.id) this.selectedPollinatorId = null;
        }
      }
    }
    bindInputs() {
      this.input.on("pointerdown", (pointer) => {
        this.pointerX = pointer.x;
        this.pointerY = pointer.y;
        if (this.screen !== "playing" || this.paused) return;
        this.audio.unlockAndStartBgm();
        this.handleWorldPointerDown(pointer.x, pointer.y);
      });
      this.input.on("pointermove", (pointer) => {
        this.pointerX = pointer.x;
        this.pointerY = pointer.y;
        if (this.screen !== "playing" || this.paused) return;
        if (this.draggingPollinatorId !== null) {
          const hitFlower = this.findFlowerAt(pointer.x, pointer.y, 58);
          if (hitFlower && hitFlower.role !== "fruiting") {
            const last = this.dragWaypoints[this.dragWaypoints.length - 1];
            if (last !== hitFlower.id && this.dragWaypoints.length < 3) {
              this.dragWaypoints.push(hitFlower.id);
              hapticTap(8);
            }
          }
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (this.screen !== "playing" || this.paused) return;
        if (this.draggingPollinatorId !== null) {
          const p = this.pollinators.find((e) => e.id === this.draggingPollinatorId);
          const endFlower = this.findFlowerAt(pointer.x, pointer.y, 62);
          if (endFlower && endFlower.role !== "fruiting") {
            const last = this.dragWaypoints[this.dragWaypoints.length - 1];
            if (last !== endFlower.id) {
              this.dragWaypoints.push(endFlower.id);
            }
          }
          if (p && this.dragWaypoints.length > 0) {
            this.dispatchPollinator(p, [...this.dragWaypoints]);
          }
          this.draggingPollinatorId = null;
          this.dragWaypoints = [];
        }
      });
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.screen === "title" && (ev.code === "Space" || ev.code === "Enter")) {
          this.startNewRun();
          return;
        }
        if (this.screen !== "playing") return;
        if (ev.key === "1") this.selectTool("guide");
        else if (ev.key === "2") this.selectTool("glass");
        else if (ev.key === "3") this.selectTool("shrub");
        else if (ev.key === "4") this.selectTool("ladybug");
        else if (ev.key === "5") this.selectTool("trap");
        else if (ev.key === "6") this.selectTool("smokehorn");
        else if (ev.key === "m" || ev.key === "M") {
          const muted = this.audio.toggleMute();
          this.saved.muted = muted;
          void saveProgress(this.saved);
          this.updateMuteLabel();
        } else if (ev.code === "Space") {
          this.quickMatchDispatch();
        }
      });
    }
    handleWorldPointerDown(x, y) {
      if (y < 76 || y > this.scale.height - 82) return;
      if (this.activeTool === "glass") {
        const f = this.findFlowerAt(x, y, 70);
        if (f) {
          this.applyGlassPane(f);
        } else {
          this.showBanner("Tap any flower bed to roll a protective glass pane over it.", 2.2);
        }
        return;
      }
      if (this.activeTool === "shrub") {
        this.tryPlantShrubNear(x, y);
        return;
      }
      if (this.activeTool === "ladybug") {
        this.releaseLadybugs(x, y);
        return;
      }
      if (this.activeTool === "trap") {
        this.placeAmberTrap(x, y);
        return;
      }
      if (this.activeTool === "smokehorn") {
        this.blowSmokehorn(x, y);
        return;
      }
      const hitP = this.findPollinatorAt(x, y, 54);
      if (hitP) {
        this.selectedPollinatorId = hitP.id;
        this.draggingPollinatorId = hitP.id;
        this.dragWaypoints = [];
        this.audio.play("sfx_click", 0.35, 1.15);
        hapticTap(10);
        return;
      }
      const hitFlower = this.findFlowerAt(x, y, 62);
      if (hitFlower && hitFlower.role !== "fruiting") {
        let chosen = this.pollinators.find((p) => p.active && p.id === this.selectedPollinatorId);
        if (!chosen) {
          chosen = this.pickBestPollinatorForFlower(hitFlower);
        }
        if (chosen) {
          this.dispatchPollinator(chosen, [hitFlower.id]);
        } else {
          const spec = POLLINATOR_SPECS[hitFlower.species];
          this.audio.play("sfx_nudge", 0.4);
          this.showBanner(`${spec.flowerName} attracts ${spec.label}s (${spec.activePhases.join("/")}).`, 3.2);
        }
      }
    }
    pickBestPollinatorForFlower(flower) {
      const matching = this.pollinators.filter((p) => p.active && p.kind === flower.species);
      if (matching.length === 0) return void 0;
      if (flower.role === "stigma") {
        const withPollen = matching.filter((p) => p.carryingPollen === flower.species);
        if (withPollen.length > 0) {
          return withPollen.sort(
            (a, b) => import_phaser2.default.Math.Distance.Between(a.x, a.y, flower.x, flower.y) - import_phaser2.default.Math.Distance.Between(b.x, b.y, flower.x, flower.y)
          )[0];
        }
      } else if (flower.role === "anther") {
        const empty = matching.filter((p) => p.carryingPollen === null);
        if (empty.length > 0) {
          return empty.sort(
            (a, b) => import_phaser2.default.Math.Distance.Between(a.x, a.y, flower.x, flower.y) - import_phaser2.default.Math.Distance.Between(b.x, b.y, flower.x, flower.y)
          )[0];
        }
      }
      return matching.sort(
        (a, b) => import_phaser2.default.Math.Distance.Between(a.x, a.y, flower.x, flower.y) - import_phaser2.default.Math.Distance.Between(b.x, b.y, flower.x, flower.y)
      )[0];
    }
    quickMatchDispatch() {
      const idleP = this.pollinators.find((p) => p.active && p.state === "idle");
      if (!idleP) return;
      const stigma = this.flowers.find((f) => f.species === idleP.kind && f.role === "stigma");
      const anther = this.flowers.find((f) => f.species === idleP.kind && f.role === "anther");
      if (idleP.carryingPollen === idleP.kind && stigma) {
        this.dispatchPollinator(idleP, [stigma.id]);
      } else if (anther && stigma) {
        this.dispatchPollinator(idleP, [anther.id, stigma.id]);
      } else if (anther) {
        this.dispatchPollinator(idleP, [anther.id]);
      }
    }
    dispatchPollinator(p, flowerIds) {
      p.queue = flowerIds;
      p.state = "flying";
      this.selectedPollinatorId = p.id;
      this.audio.play("sfx_click", 0.35, 1.25);
    }
    selectTool(tool) {
      this.activeTool = tool;
      this.draggingPollinatorId = null;
      this.dragWaypoints = [];
      this.audio.play("sfx_click", 0.45);
      this.refreshToolButtons();
      const hints = {
        guide: "Guide Tool: Drag pollinators from ANTHER to STIGMA, or tap matching flowers.",
        glass: "Rolling Glass Pane: Tap a flower to shield it from chilly winds and rain.",
        shrub: "Native Shrub: Tap a glowing perimeter spot on the left/right edge to slow storms.",
        ladybug: "Beneficial Ladybugs: Tap anywhere in the meadow to release aphid-chasing ladybugs!",
        trap: "Amber Nectar Trap: Place on the meadow to slow and catch crawling beetles.",
        smokehorn: "Herbal Smokehorn: Tap near pests to blow a gentle puff that shoos them away."
      };
      this.showBanner(hints[tool], 3.2);
    }
    applyGlassPane(flower) {
      if (this.toolCooldowns.glass > 0) return;
      const duration = this.unlockedBlueprints.has("warm_rails") ? 21 : 14;
      flower.glassTimer = duration;
      flower.glassPane.setVisible(true);
      flower.glassGlint.setVisible(true);
      flower.chillMeter = Math.max(0, flower.chillMeter - 35);
      this.toolCooldowns.glass = 2;
      this.audio.play("sfx_glass", 0.55);
      hapticTap(12);
      this.spawnFloatingText(flower.x, flower.y - 36, "Glass Shield!", "#bfe8ff");
      this.activeTool = "guide";
      this.refreshToolButtons();
    }
    tryPlantShrubNear(x, y) {
      if (this.toolCooldowns.shrub > 0) return;
      let bestIdx = -1;
      let bestDist = 110;
      SHRUB_SLOTS.forEach((slot, idx) => {
        if (this.shrubs.some((s) => s.slotIndex === idx)) return;
        const sx = this.playRect.x + slot.nx * this.playRect.width;
        const sy = this.playRect.y + slot.ny * this.playRect.height;
        const d = import_phaser2.default.Math.Distance.Between(x, y, sx, sy);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      if (bestIdx === -1) {
        bestIdx = SHRUB_SLOTS.findIndex((_, idx) => !this.shrubs.some((s) => s.slotIndex === idx));
      }
      if (bestIdx === -1) {
        this.showBanner("Perimeter hedgerow is full! Your windbreak is at max strength.", 2.5);
        return;
      }
      this.plantShrubAtSlot(bestIdx, false);
      this.toolCooldowns.shrub = 4.5;
      this.activeTool = "guide";
      this.refreshToolButtons();
    }
    plantShrubAtSlot(slotIndex, silent) {
      if (this.shrubs.some((s) => s.slotIndex === slotIndex)) return;
      const slot = SHRUB_SLOTS[slotIndex];
      const x = this.playRect.x + slot.nx * this.playRect.width;
      const y = this.playRect.y + slot.ny * this.playRect.height;
      const sprite = this.add.image(x, y, "shrub").setDepth(14).setScale(this.spriteScale * 0.95);
      this.shrubs.push({ slotIndex, nx: slot.nx, ny: slot.ny, x, y, sprite });
      if (!silent) {
        this.audio.play("sfx_fertilize", 0.4, 0.9);
        hapticTap(14);
        this.spawnFloatingText(x, y - 36, "Windbreak +15%", "#a8f0a4");
      }
    }
    releaseLadybugs(x, y) {
      if (this.toolCooldowns.ladybug > 0) return;
      this.toolCooldowns.ladybug = 5.5;
      this.audio.play("sfx_ladybug", 0.6);
      hapticTap(12);
      for (let i = 0; i < 3; i++) {
        const ang = i / 3 * Math.PI * 2;
        const lx = x + Math.cos(ang) * 24;
        const ly = y + Math.sin(ang) * 24;
        const sprite = this.add.image(lx, ly, "ladybug").setDepth(32).setScale(this.spriteScale * 0.62);
        this.ladybugs.push({ x: lx, y: ly, sprite, targetPestId: null, life: 12 });
      }
      this.spawnFloatingText(x, y - 28, "Ladybugs Away!", "#ff9b94");
      this.activeTool = "guide";
      this.refreshToolButtons();
    }
    placeAmberTrap(x, y) {
      if (this.toolCooldowns.trap > 0) return;
      this.toolCooldowns.trap = 6;
      this.audio.play("sfx_pollen", 0.5, 0.8);
      hapticTap(12);
      const glow = this.add.circle(x, y, 42, 16168251, 0.22).setDepth(12);
      const sprite = this.add.image(x, y, "amber_trap").setDepth(13).setScale(this.spriteScale * 0.78);
      this.traps.push({ x, y, sprite, glow, life: 22 });
      this.spawnFloatingText(x, y - 28, "Amber Trap Set!", "#ffd875");
      this.activeTool = "guide";
      this.refreshToolButtons();
    }
    blowSmokehorn(x, y) {
      if (this.toolCooldowns.smokehorn > 0) return;
      this.toolCooldowns.smokehorn = 4.5;
      this.audio.play("sfx_smoke", 0.65);
      hapticTap(15);
      for (let i = 0; i < 10; i++) {
        const puff = this.add.image(x + import_phaser2.default.Math.Between(-20, 20), y + import_phaser2.default.Math.Between(-20, 20), "smoke_puff").setDepth(39).setScale(0.7).setAlpha(0.75);
        const ang = i / 10 * Math.PI * 2;
        this.tweens.add({
          targets: puff,
          x: x + Math.cos(ang) * 95,
          y: y + Math.sin(ang) * 95,
          scale: 2.3,
          alpha: 0,
          duration: 750,
          onComplete: () => puff.destroy()
        });
      }
      let affected = 0;
      for (const pest of this.pests) {
        const d = import_phaser2.default.Math.Distance.Between(x, y, pest.x, pest.y);
        if (d < 155) {
          pest.confusedTimer = 4.5;
          if (pest.targetFlowerId !== null) {
            const fl = this.flowers.find((f) => f.id === pest.targetFlowerId);
            if (fl && fl.pestAttached === pest.id) fl.pestAttached = null;
            pest.targetFlowerId = null;
          }
          const awayAngle = Math.atan2(pest.y - y, pest.x - x);
          pest.vx = Math.cos(awayAngle) * 145;
          pest.vy = Math.sin(awayAngle) * 145;
          affected++;
        }
      }
      this.spawnFloatingText(x, y - 34, affected > 0 ? `Herbal Puff! (${affected} shooed)` : "Herbal Mist!", "#d8f5d6");
      this.activeTool = "guide";
      this.refreshToolButtons();
    }
    callNocturnalEarly() {
      if (this.nocturnalCalledEarly) return;
      this.nocturnalCalledEarly = true;
      this.audio.play("sfx_bloom", 0.55, 1.05);
      hapticTap(18);
      this.lanternBtnContainer.setVisible(false);
      this.ensureNocturnalBlooms();
      this.syncPollinatorPhaseVisibility(false);
      this.showBanner("Lanterns lit! Moths & Bats arrived early to salvage night blooms!", 4.2);
    }
    ensureNocturnalBlooms() {
      const nightFlowers = this.flowers.filter((f) => (f.species === "moth" || f.species === "bat") && f.role !== "fruiting");
      if (nightFlowers.length >= 4) return;
      const candidates = this.flowers.filter((f) => f.role !== "fruiting" && f.species !== "moth" && f.species !== "bat");
      const targets = [
        { species: "moth", role: "anther" },
        { species: "moth", role: "stigma" },
        { species: "bat", role: "anther" },
        { species: "bat", role: "stigma" }
      ];
      for (let i = 0; i < Math.min(candidates.length, targets.length); i++) {
        this.morphFlower(candidates[i], targets[i].species, targets[i].role);
      }
    }
    handleFlowerVisit(p, f) {
      if (f.role === "fruiting") return;
      const pSpec = POLLINATOR_SPECS[p.kind];
      const fSpec = POLLINATOR_SPECS[f.species];
      if (p.kind !== f.species) {
        this.audio.play("sfx_nudge", 0.45);
        this.combo = 0;
        this.spawnFloatingText(f.x, f.y - 40, "Mismatch!", "#ffcf91");
        this.showBanner(fSpec.fact, 3.6);
        return;
      }
      if (f.role === "anther") {
        p.carryingPollen = p.kind;
        p.pollenAura.setVisible(true);
        p.pollenBadge.setVisible(true);
        this.audio.play("sfx_pollen", 0.6);
        hapticTap(10);
        this.spawnPollenBurst(f.x, f.y, 16769385, 10);
        this.spawnFloatingText(f.x, f.y - 40, "+Pollen!", "#ffe57a");
        return;
      }
      if (f.role === "stigma") {
        if (p.carryingPollen !== f.species) {
          this.audio.play("sfx_nudge", 0.45);
          this.spawnFloatingText(f.x, f.y - 40, "Visit ANTHER first!", "#ffdf9e");
          this.showBanner(`Brush a ${pSpec.flowerName} ANTHER first to collect golden pollen!`, 3.5);
          return;
        }
        p.carryingPollen = null;
        p.pollenAura.setVisible(false);
        p.pollenBadge.setVisible(false);
        this.combo += 1;
        const rareChance = 0.24 + (this.unlockedBlueprints.has("golden_pollen") ? 0.15 : 0) + Math.min(0.15, this.combo * 0.03);
        const isRare = Math.random() < rareChance;
        f.role = "fruiting";
        f.isRareFruit = isRare;
        f.fruitTimer = 3.2;
        f.chillMeter = 0;
        f.chillBarBg.setVisible(false);
        f.chillBarFill.setVisible(false);
        f.rolePillBg.setVisible(false);
        f.rolePillText.setVisible(false);
        f.halo.setFillStyle(isRare ? 16765426 : 16769149, 0.32).setStrokeStyle(2.5, isRare ? 16757734 : 16765527, 0.9);
        f.sprite.setTexture(isRare ? "fruit_rare" : "fruit_orchard");
        f.sprite.setScale(this.spriteScale * 0.3);
        this.tweens.add({
          targets: f.sprite,
          scale: this.spriteScale * (isRare ? 1.08 : 0.98),
          duration: 420,
          ease: "Back.easeOut"
        });
        this.fruits += 1;
        this.dayFruits += 1;
        const pts = (isRare ? 250 : 100) + Math.min(100, this.combo * 15);
        this.score += pts;
        if (isRare) {
          this.rareFruits += 1;
          this.dayRareFruits += 1;
          this.ribbons += 1;
          this.audio.play("sfx_bloom", 0.65);
          hapticTap(22);
          this.spawnPollenBurst(f.x, f.y, 16766710, 18);
          this.spawnFloatingText(f.x, f.y - 44, `Rare Gala Fruit! +1 Ribbon`, "#ffe6ff");
        } else {
          this.audio.play("sfx_fertilize", 0.6);
          hapticTap(14);
          this.spawnPollenBurst(f.x, f.y, 16770168, 12);
          this.spawnFloatingText(f.x, f.y - 42, `Fruit Grown! +${pts}`, "#fff3a8");
        }
        this.refreshHUD();
        if (this.dayFruits >= this.dayGoal && this.screen === "playing") {
          this.completeCurrentDay();
        }
      }
    }
    completeCurrentDay() {
      this.screen = "summary";
      this.ribbons += 1;
      this.score += 300;
      this.audio.play("sfx_bloom", 0.7, 1.05);
      this.saved.bestScore = Math.max(this.saved.bestScore, this.score);
      this.saved.totalRibbons += this.dayRareFruits + 1;
      this.saved.highestDay = Math.max(this.saved.highestDay, this.day);
      void saveProgress(this.saved);
      this.refreshHUD();
      this.buildSummaryOrGameOverOverlay(false);
    }
    triggerGameOver() {
      this.screen = "gameover";
      this.saved.bestScore = Math.max(this.saved.bestScore, this.score);
      void saveProgress(this.saved);
      this.refreshHUD();
      this.buildSummaryOrGameOverOverlay(true);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    simulateDeterministic(seconds) {
      const step = 1 / 60;
      const count = Math.max(1, Math.round(seconds / step));
      for (let i = 0; i < count; i++) {
        this.stepSimulation(step);
      }
    }
    stepSimulation(dt) {
      this.updateAmbientMotes(dt);
      if (this.screen === "title") {
        this.updateTitleAmbient(dt);
        this.syncWindowHandle();
        return;
      }
      if (this.screen !== "playing" || this.paused) {
        this.syncWindowHandle();
        return;
      }
      this.pollGamepad(dt);
      this.dayClock += dt;
      const prevPhase = this.phase;
      const progress = this.dayClock / DAY_DURATION;
      if (progress < 0.48) this.phase = "day";
      else if (progress < 0.7) this.phase = "dusk";
      else this.phase = "night";
      if (this.phase !== prevPhase) {
        this.onPhaseChanged(this.phase);
      }
      if (this.dayClock >= DAY_DURATION) {
        this.completeCurrentDay();
        this.syncWindowHandle();
        return;
      }
      Object.keys(this.toolCooldowns).forEach((k) => {
        if (this.toolCooldowns[k] > 0) {
          this.toolCooldowns[k] = Math.max(0, this.toolCooldowns[k] - dt);
        }
      });
      this.refreshToolButtons();
      if (this.bannerTimer > 0) {
        this.bannerTimer -= dt;
        if (this.bannerTimer <= 0) {
          this.bannerBg.setVisible(false);
          this.bannerText.setVisible(false);
        }
      }
      this.updateWeather(dt);
      this.updateFlowers(dt);
      this.updatePollinators(dt);
      this.updatePestsAndHelpers(dt);
      this.renderAtmosphereAndGuides();
      this.refreshHUD();
      this.syncWindowHandle();
    }
    onPhaseChanged(newPhase) {
      if (newPhase === "dusk") {
        this.ensureNocturnalBlooms();
        this.syncPollinatorPhaseVisibility(false);
        this.showBanner("Dusk falls! Pale Moonflowers open for Moths \u2014 watch for chilly breezes!", 4.2);
      } else if (newPhase === "night") {
        this.lanternBtnContainer.setVisible(false);
        this.ensureNocturnalBlooms();
        this.syncPollinatorPhaseVisibility(false);
        this.showBanner("Night Lantern Walk! Guide Moths & Bats between pale night blossoms!", 4.2);
      }
    }
    updateWeather(dt) {
      const shrubFactor = Math.max(0.25, 1 - this.shrubs.length * 0.14);
      if (!this.stormWarning && !this.stormActive) {
        this.stormCooldown -= dt * shrubFactor;
        if (this.stormCooldown <= 0) {
          this.stormWarning = true;
          this.stormTimer = 6;
          this.audio.play("sfx_wind", 0.45);
          this.showBanner("Chilly wind front approaching! Pull Glass Panes or Call Night Moths early!", 4.5);
          if (!this.nocturnalCalledEarly && this.phase !== "night") {
            this.lanternBtnContainer.setVisible(true);
          }
        }
      } else if (this.stormWarning) {
        this.stormTimer -= dt;
        if (this.stormTimer <= 0) {
          this.stormWarning = false;
          this.stormActive = true;
          this.stormTimer = 11 * shrubFactor;
          this.audio.play("sfx_wind", 0.65);
        }
      } else if (this.stormActive) {
        this.stormTimer -= dt;
        if (this.stormTimer <= 0) {
          this.stormActive = false;
          this.stormCooldown = Math.max(16, 26 - this.day * 2);
          this.showBanner("The spring shower passes \u2014 warm sunshine returns!", 3);
        }
      }
    }
    updateFlowers(dt) {
      const shrubFactor = Math.max(0.3, 1 - this.shrubs.length * 0.12);
      for (const f of this.flowers) {
        f.swayPhase += dt * (this.stormActive ? 7.5 : 2.2);
        f.pollenPulse += dt * 3.5;
        const swayAmt = this.stormActive && f.glassTimer <= 0 ? 0.12 : 0.03;
        f.sprite.setRotation(Math.sin(f.swayPhase) * swayAmt);
        if (f.role !== "fruiting") {
          const pulseScale = 1 + Math.sin(f.pollenPulse) * 0.06;
          f.halo.setScale(pulseScale);
        }
        if (f.glassTimer > 0) {
          f.glassTimer = Math.max(0, f.glassTimer - dt);
          if (f.glassTimer <= 0) {
            f.glassPane.setVisible(false);
            f.glassGlint.setVisible(false);
          }
        }
        if (f.role === "fruiting") {
          f.fruitTimer -= dt;
          if (f.fruitTimer <= 0) {
            const nextSpecies = this.pickBalancedSpeciesForPhase();
            const nextRole = this.pickBalancedRole(nextSpecies);
            this.morphFlower(f, nextSpecies, nextRole);
          }
          continue;
        }
        let stressRate = 0;
        if (this.stormActive && f.glassTimer <= 0) {
          stressRate += 7.5 * shrubFactor;
        }
        if (f.pestAttached !== null) {
          stressRate += 8.5;
        }
        if (stressRate > 0) {
          f.chillMeter = Math.min(100, f.chillMeter + stressRate * dt);
          f.chillBarBg.setVisible(true);
          f.chillBarFill.setVisible(true);
          f.chillBarFill.width = 56 * f.chillMeter / 100;
          f.chillBarFill.setFillStyle(f.pestAttached !== null ? 16743275 : 7653375);
          if (f.chillMeter >= 100) {
            f.chillMeter = 0;
            f.chillBarBg.setVisible(false);
            f.chillBarFill.setVisible(false);
            this.lives = Math.max(0, this.lives - 1);
            this.combo = 0;
            this.audio.play("sfx_nudge", 0.6, 0.75);
            this.spawnFloatingText(f.x, f.y - 36, "Bloom Withered!", "#ff8c82");
            if (this.lives <= 0) {
              this.triggerGameOver();
              return;
            }
            const nextSpecies = this.pickBalancedSpeciesForPhase();
            const nextRole = this.pickBalancedRole(nextSpecies);
            this.morphFlower(f, nextSpecies, nextRole);
          }
        } else if (f.chillMeter > 0) {
          f.chillMeter = Math.max(0, f.chillMeter - 14 * dt);
          f.chillBarFill.width = 56 * f.chillMeter / 100;
          if (f.chillMeter <= 0) {
            f.chillBarBg.setVisible(false);
            f.chillBarFill.setVisible(false);
          }
        }
      }
    }
    pickBalancedSpeciesForPhase() {
      let pool;
      if (this.phase === "day" && !this.nocturnalCalledEarly) {
        pool = ["bee", "hummingbird"];
      } else if (this.phase === "dusk" || this.nocturnalCalledEarly) {
        pool = ["bee", "hummingbird", "moth", "bat"];
      } else {
        pool = ["moth", "bat"];
      }
      pool.sort((a, b) => {
        const ca = this.flowers.filter((f) => f.species === a && f.role !== "fruiting").length;
        const cb = this.flowers.filter((f) => f.species === b && f.role !== "fruiting").length;
        return ca - cb;
      });
      return pool[0];
    }
    pickBalancedRole(species) {
      const anthers = this.flowers.filter((f) => f.species === species && f.role === "anther").length;
      const stigmas = this.flowers.filter((f) => f.species === species && f.role === "stigma").length;
      return anthers <= stigmas ? "anther" : "stigma";
    }
    updatePollinators(dt) {
      const lanternBoost = this.unlockedBlueprints.has("nectar_lantern") && (this.phase === "dusk" || this.phase === "night") ? 1.2 : 1;
      for (const p of this.pollinators) {
        if (!p.active) continue;
        p.bobPhase += dt * 7.5;
        p.selectRing.setVisible(this.selectedPollinatorId === p.id);
        p.sprite.y = Math.sin(p.bobPhase) * 4.5;
        p.sprite.setScale(
          this.spriteScale * 0.92 * (1 + Math.sin(p.bobPhase * 2) * 0.03),
          this.spriteScale * 0.92 * (1 - Math.sin(p.bobPhase * 2) * 0.03)
        );
        if (p.state === "visiting") {
          p.visitTimer -= dt;
          if (p.visitTimer <= 0) {
            p.state = p.queue.length > 0 ? "flying" : "idle";
          }
        } else if (p.state === "flying" && p.queue.length > 0) {
          const target = this.flowers.find((f) => f.id === p.queue[0]);
          if (!target || target.role === "fruiting") {
            p.queue.shift();
            if (p.queue.length === 0) p.state = "idle";
          } else {
            const dx = target.x - p.x;
            const dy = target.y - p.y;
            const dist = Math.hypot(dx, dy);
            const speed = POLLINATOR_SPECS[p.kind].speed * lanternBoost;
            if (Math.abs(dx) > 4) {
              p.sprite.setFlipX(dx < 0);
            }
            if (dist < 18) {
              p.x = target.x;
              p.y = target.y;
              p.queue.shift();
              p.state = "visiting";
              p.visitTimer = 0.25;
              this.handleFlowerVisit(p, target);
            } else {
              p.x += dx / dist * speed * dt;
              p.y += dy / dist * speed * dt;
            }
          }
        } else {
          p.x += Math.cos(p.bobPhase * 0.22) * 14 * dt;
          p.y += Math.sin(p.bobPhase * 0.34) * 10 * dt;
          p.x = import_phaser2.default.Math.Clamp(p.x, this.playRect.x + 36, this.playRect.right - 36);
          p.y = import_phaser2.default.Math.Clamp(p.y, this.playRect.y + 28, this.playRect.bottom - 28);
        }
        p.container.setPosition(p.x, p.y);
      }
    }
    updatePestsAndHelpers(dt) {
      this.pestSpawnTimer -= dt;
      if (this.pestSpawnTimer <= 0 && this.pests.length < 3 + Math.floor(this.day / 2)) {
        this.spawnPest();
        this.pestSpawnTimer = Math.max(7, 13 - this.day * 1.1);
      }
      for (let i = this.traps.length - 1; i >= 0; i--) {
        const tr = this.traps[i];
        tr.life -= dt;
        tr.glow.setAlpha(0.18 + Math.sin(this.dayClock * 4 + i) * 0.08);
        if (tr.life <= 0) {
          tr.sprite.destroy();
          tr.glow.destroy();
          this.traps.splice(i, 1);
        }
      }
      for (let i = this.pests.length - 1; i >= 0; i--) {
        const pest = this.pests[i];
        if (pest.confusedTimer > 0) {
          pest.confusedTimer -= dt;
          pest.x += pest.vx * dt;
          pest.y += pest.vy * dt;
          pest.sprite.setRotation(pest.sprite.rotation + 6 * dt);
          pest.sprite.setPosition(pest.x, pest.y);
          if (pest.confusedTimer <= 0 || pest.x < -30 || pest.x > this.scale.width + 30 || pest.y < -30 || pest.y > this.scale.height + 30) {
            pest.sprite.destroy();
            this.pests.splice(i, 1);
          }
          continue;
        }
        let speedMult = 1;
        if (pest.kind === "beetle") {
          for (const tr of this.traps) {
            if (import_phaser2.default.Math.Distance.Between(pest.x, pest.y, tr.x, tr.y) < 58) {
              speedMult = 0.22;
              pest.hp -= dt * 0.45;
              break;
            }
          }
        }
        if (pest.hp <= 0) {
          this.spawnFloatingText(pest.x, pest.y - 24, "Trapped!", "#ffd875");
          this.score += 40;
          if (pest.targetFlowerId !== null) {
            const fl = this.flowers.find((f) => f.id === pest.targetFlowerId);
            if (fl && fl.pestAttached === pest.id) fl.pestAttached = null;
          }
          pest.sprite.destroy();
          this.pests.splice(i, 1);
          continue;
        }
        let target = this.flowers.find((f) => f.id === pest.targetFlowerId && f.role !== "fruiting");
        if (!target) {
          target = this.flowers.find((f) => f.role !== "fruiting" && f.pestAttached === null);
          pest.targetFlowerId = target ? target.id : null;
        }
        if (target) {
          const dx = target.x - pest.x;
          const dy = target.y - pest.y;
          const dist = Math.hypot(dx, dy);
          const baseSpeed = pest.kind === "aphid" ? 68 : 48;
          if (Math.abs(dx) > 3) pest.sprite.setFlipX(dx < 0);
          if (dist < 22) {
            target.pestAttached = pest.id;
          } else {
            pest.x += dx / dist * baseSpeed * speedMult * dt;
            pest.y += dy / dist * baseSpeed * speedMult * dt;
          }
        }
        pest.sprite.setPosition(pest.x, pest.y);
      }
      for (let i = this.ladybugs.length - 1; i >= 0; i--) {
        const lb = this.ladybugs[i];
        lb.life -= dt;
        if (lb.life <= 0) {
          lb.sprite.destroy();
          this.ladybugs.splice(i, 1);
          continue;
        }
        let target = this.pests.find((p) => p.kind === "aphid" && p.confusedTimer <= 0);
        if (!target) target = this.pests.find((p) => p.confusedTimer <= 0);
        if (target) {
          const dx = target.x - lb.x;
          const dy = target.y - lb.y;
          const dist = Math.hypot(dx, dy);
          if (Math.abs(dx) > 3) lb.sprite.setFlipX(dx < 0);
          if (dist < 24) {
            target.confusedTimer = 2;
            const ang = Math.atan2(target.y - this.scale.height / 2, target.x - this.scale.width / 2);
            target.vx = Math.cos(ang) * 190;
            target.vy = Math.sin(ang) * 190;
            if (target.targetFlowerId !== null) {
              const fl = this.flowers.find((f) => f.id === target.targetFlowerId);
              if (fl && fl.pestAttached === target.id) fl.pestAttached = null;
            }
            this.score += 50;
            this.audio.play("sfx_ladybug", 0.45, 1.2);
            this.spawnFloatingText(target.x, target.y - 26, "Pest Shooed! +50", "#ffada6");
          } else {
            lb.x += dx / dist * 175 * dt;
            lb.y += dy / dist * 175 * dt;
          }
        } else {
          lb.x += Math.cos(lb.life * 3 + i) * 55 * dt;
          lb.y += Math.sin(lb.life * 4 + i) * 45 * dt;
        }
        lb.sprite.setPosition(lb.x, lb.y);
      }
    }
    spawnPest() {
      const kind = Math.random() < 0.55 ? "aphid" : "beetle";
      const fromLeft = Math.random() < 0.5;
      const x = fromLeft ? this.playRect.x - 16 : this.playRect.right + 16;
      const y = import_phaser2.default.Math.FloatBetween(this.playRect.y + 40, this.playRect.bottom - 40);
      const sprite = this.add.image(x, y, kind).setDepth(28).setScale(this.spriteScale * (kind === "aphid" ? 0.58 : 0.72));
      this.pests.push({
        id: this.nextId++,
        kind,
        x,
        y,
        vx: 0,
        vy: 0,
        targetFlowerId: null,
        sprite,
        slowTimer: 0,
        confusedTimer: 0,
        hp: 1
      });
      if (this.pests.length === 1) {
        this.showBanner(
          kind === "aphid" ? "An Aphid arrived! Release Ladybugs or use the Smokehorn!" : "A Crawling Beetle approaches! Place an Amber Trap or use the Smokehorn!",
          3.5
        );
      }
    }
    updateAmbientMotes(dt) {
      const { width, height } = this.scale;
      for (const m of this.motes) {
        m.phase += dt * 1.8;
        const windPush = this.stormActive ? 130 : 0;
        m.sprite.x += (m.vx + windPush + Math.sin(m.phase) * 8) * dt;
        m.sprite.y += m.vy * dt;
        if (m.sprite.x > width + 20) m.sprite.x = -10;
        if (m.sprite.x < -20) m.sprite.x = width + 10;
        if (m.sprite.y < -20) m.sprite.y = height + 10;
      }
    }
    updateTitleAmbient(dt) {
      for (const f of this.flowers) {
        f.swayPhase += dt * 2;
        f.sprite.setRotation(Math.sin(f.swayPhase) * 0.03);
      }
      for (const p of this.pollinators) {
        if (!p.active) continue;
        p.bobPhase += dt * 4.5;
        p.x = p.homeX + Math.cos(p.bobPhase * 0.3) * 32;
        p.y = p.homeY + Math.sin(p.bobPhase * 0.45) * 18;
        p.sprite.setFlipX(Math.sin(p.bobPhase * 0.3) > 0);
        p.container.setPosition(p.x, p.y);
      }
    }
    renderAtmosphereAndGuides() {
      const p = this.dayClock / DAY_DURATION;
      if (p < 0.44) {
        this.lightingOverlay.setFillStyle(726320, 0);
      } else if (p < 0.68) {
        const t = (p - 0.44) / 0.24;
        this.lightingOverlay.setFillStyle(7024406, t * 0.22);
      } else {
        const t = Math.min(1, (p - 0.68) / 0.14);
        this.lightingOverlay.setFillStyle(726582, 0.22 + t * 0.24);
      }
      this.lanternGlowGfx.clear();
      if (this.phase === "dusk" || this.phase === "night") {
        const alpha = this.phase === "night" ? 0.18 : 0.1;
        for (const f of this.flowers) {
          if (f.species === "moth" || f.species === "bat") {
            this.lanternGlowGfx.fillStyle(16773557, alpha);
            this.lanternGlowGfx.fillCircle(f.x, f.y, 58);
          }
        }
      }
      this.shrubHintGfx.clear();
      if (this.activeTool === "shrub") {
        SHRUB_SLOTS.forEach((slot, idx) => {
          if (this.shrubs.some((s) => s.slotIndex === idx)) return;
          const sx = this.playRect.x + slot.nx * this.playRect.width;
          const sy = this.playRect.y + slot.ny * this.playRect.height;
          this.shrubHintGfx.lineStyle(2.5, 11071652, 0.9);
          this.shrubHintGfx.fillStyle(6932336, 0.22);
          this.shrubHintGfx.fillCircle(sx, sy, 28);
          this.shrubHintGfx.strokeCircle(sx, sy, 28);
        });
      }
      this.dragPathGfx.clear();
      if (this.draggingPollinatorId !== null) {
        const poly = this.pollinators.find((e) => e.id === this.draggingPollinatorId);
        if (poly) {
          this.dragPathGfx.lineStyle(4, 16770168, 0.9);
          let prevX = poly.x;
          let prevY = poly.y;
          for (const fid of this.dragWaypoints) {
            const fl = this.flowers.find((f) => f.id === fid);
            if (!fl) continue;
            this.dragPathGfx.lineBetween(prevX, prevY, fl.x, fl.y);
            this.dragPathGfx.fillStyle(16770168, 0.9);
            this.dragPathGfx.fillCircle(fl.x, fl.y, 8);
            prevX = fl.x;
            prevY = fl.y;
          }
          this.dragPathGfx.lineBetween(prevX, prevY, this.pointerX, this.pointerY);
        }
      }
      this.weatherGfx.clear();
      if (this.stormActive || this.stormWarning) {
        const alpha = this.stormActive ? 0.62 : 0.25;
        const { width, height } = this.scale;
        this.weatherGfx.lineStyle(2, 13101311, alpha);
        for (const r of this.rainDrops) {
          r.x += r.speed * 0.45 * 0.016;
          r.y += r.speed * 0.016;
          if (r.y > height) {
            r.y = -20;
            r.x = Math.random() * width;
          }
          if (r.x > width) r.x -= width;
          this.weatherGfx.lineBetween(r.x, r.y, r.x + r.len * 0.45, r.y + r.len);
        }
      }
    }
    pollGamepad(dt) {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = pads && pads[0];
      if (!gp) return;
      if (!this.gamepadCursor) {
        this.gamepadCursor = this.add.circle(this.gpX, this.gpY, 14, 16770168, 0.35).setStrokeStyle(2, 16774592).setDepth(85);
      }
      const ax = Math.abs(gp.axes[0] ?? 0) > 0.2 ? gp.axes[0] : 0;
      const ay = Math.abs(gp.axes[1] ?? 0) > 0.2 ? gp.axes[1] : 0;
      this.gpX = import_phaser2.default.Math.Clamp(this.gpX + ax * 420 * dt, 24, this.scale.width - 24);
      this.gpY = import_phaser2.default.Math.Clamp(this.gpY + ay * 420 * dt, 76, this.scale.height - 84);
      this.gamepadCursor.setPosition(this.gpX, this.gpY);
      const aPressed = Boolean(gp.buttons[0]?.pressed);
      if (aPressed && !this.gpButtonPrev) {
        this.handleWorldPointerDown(this.gpX, this.gpY);
      }
      this.gpButtonPrev = aPressed;
    }
    spawnPollenBurst(x, y, tint, count) {
      for (let i = 0; i < count; i++) {
        const m = this.add.image(x, y, "pollen_mote").setDepth(42).setTint(tint).setScale(0.95);
        const ang = i / count * Math.PI * 2 + Math.random() * 0.4;
        const dist = 34 + Math.random() * 44;
        this.tweens.add({
          targets: m,
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist - 14,
          alpha: 0,
          scale: 0.2,
          duration: 540,
          ease: "Cubic.easeOut",
          onComplete: () => m.destroy()
        });
      }
    }
    spawnFloatingText(x, y, message, color) {
      const t = this.add.text(x, y, message, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color,
        stroke: "#152417",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(65);
      this.tweens.add({
        targets: t,
        y: y - 34,
        alpha: 0,
        duration: 1050,
        ease: "Cubic.easeOut",
        onComplete: () => t.destroy()
      });
    }
    showBanner(msg, duration = 3.2) {
      this.bannerText.setText(msg).setVisible(true);
      const w = Math.min(this.scale.width - 32, Math.max(300, this.bannerText.width + 32));
      this.bannerBg.setSize(w, 34).setVisible(true);
      this.bannerTimer = duration;
    }
    refreshHUD() {
      const phaseLabel = this.phase === "day" ? "Sunlit Day" : this.phase === "dusk" ? "Golden Dusk" : "Night Lanterns";
      this.phaseText.setText(`Day ${this.day} \xB7 ${phaseLabel}`);
      this.phaseBarFill.width = Math.max(4, 150 * import_phaser2.default.Math.Clamp(this.dayClock / DAY_DURATION, 0, 1));
      this.phaseBarFill.setFillStyle(
        this.phase === "day" ? 16172101 : this.phase === "dusk" ? 15764555 : 10734079
      );
      this.livesText.setText(`Vitality: ${this.lives}/5`);
      this.livesText.setColor(this.lives <= 2 ? "#ff9b8f" : "#a7e8a1");
      this.statsText.setText(`Fruit ${this.dayFruits}/${this.dayGoal}  \xB7  Ribbons ${this.ribbons}  \xB7  ${this.score}`);
    }
    refreshToolButtons() {
      for (const btn of this.toolButtons) {
        const selected = this.activeTool === btn.tool;
        btn.bg.setFillStyle(selected ? 4945734 : 2901808, 0.96);
        btn.bg.setStrokeStyle(selected ? 3 : 1.5, selected ? 16770168 : 9349511);
        const cd = this.toolCooldowns[btn.tool];
        if (cd > 0.05) {
          btn.cdOverlay.setVisible(true);
          btn.cdText.setText(`${Math.ceil(cd)}s`).setVisible(true);
        } else {
          btn.cdOverlay.setVisible(false);
          btn.cdText.setVisible(false);
        }
      }
    }
    updateMuteLabel() {
      if (!this.muteBtnText) return;
      this.muteBtnText.setText(this.audio?.muted ? "OFF" : "SFX");
      this.muteBtnText.setColor(this.audio?.muted ? "#ff9f94" : "#fdf5dc");
    }
    findFlowerAt(x, y, radius) {
      let best;
      let bestD = radius;
      for (const f of this.flowers) {
        const d = import_phaser2.default.Math.Distance.Between(x, y, f.x, f.y);
        if (d < bestD) {
          bestD = d;
          best = f;
        }
      }
      return best;
    }
    findPollinatorAt(x, y, radius) {
      let best;
      let bestD = radius;
      for (const p of this.pollinators) {
        if (!p.active) continue;
        const d = import_phaser2.default.Math.Distance.Between(x, y, p.x, p.y);
        if (d < bestD) {
          bestD = d;
          best = p;
        }
      }
      return best;
    }
    updateLayout(w, h) {
      const compact = h < 480 || w < 700;
      const safeTop = compact ? 10 : 14;
      const safeLeft = compact ? 54 : 16;
      const safeRight = compact ? 12 : 16;
      if (this.bgImage) {
        this.bgImage.setPosition(w / 2, h / 2);
        const scaleX = w / this.bgImage.width;
        const scaleY = h / this.bgImage.height;
        this.bgImage.setScale(Math.max(scaleX, scaleY));
      }
      if (this.lightingOverlay) {
        this.lightingOverlay.setPosition(w / 2, h / 2).setSize(w, h);
      }
      const topMargin = compact ? 66 : 82;
      const bottomMargin = compact ? 74 : 92;
      this.playRect.setTo(16, topMargin, Math.max(260, w - 32), Math.max(180, h - topMargin - bottomMargin));
      const refDim = Math.min(this.playRect.width / 10, this.playRect.height / 5.2);
      this.spriteScale = import_phaser2.default.Math.Clamp(refDim / 256, 0.2, 0.36);
      for (const f of this.flowers) {
        f.x = this.playRect.x + f.nx * this.playRect.width;
        f.y = this.playRect.y + f.ny * this.playRect.height;
        f.container.setPosition(f.x, f.y);
        f.sprite.setScale(this.spriteScale);
      }
      for (const sh of this.shrubs) {
        sh.x = this.playRect.x + sh.nx * this.playRect.width;
        sh.y = this.playRect.y + sh.ny * this.playRect.height;
        sh.sprite.setPosition(sh.x, sh.y).setScale(this.spriteScale * 0.95);
      }
      const leftW = compact ? 228 : 276;
      const leftH = compact ? 52 : 60;
      this.topLeftPlate.setPosition(safeLeft, safeTop).setSize(leftW, leftH);
      this.phaseText.setPosition(safeLeft + 12, safeTop + (compact ? 6 : 8)).setFontSize(compact ? "15px" : "18px");
      this.phaseBarBg.setPosition(safeLeft + 12, safeTop + (compact ? 32 : 36));
      this.phaseBarFill.setPosition(safeLeft + 12, safeTop + (compact ? 32 : 36));
      this.livesText.setPosition(safeLeft + 12, safeTop + (compact ? 36 : 42)).setFontSize(compact ? "12px" : "13px");
      if (compact) {
        this.phaseBarBg.setSize(108, 7);
        this.livesText.setPosition(safeLeft + 128, safeTop + 26);
      } else {
        this.phaseBarBg.setSize(150, 8);
        this.livesText.setPosition(safeLeft + 170, safeTop + 29);
      }
      const muteSize = 44;
      const muteX = w - safeRight - muteSize / 2;
      const muteY = safeTop + leftH / 2;
      this.muteBtnBg.setPosition(muteX, muteY).setSize(muteSize, muteSize);
      this.muteBtnText.setPosition(muteX, muteY);
      const rightW = Math.max(170, compact ? Math.min(240, w - leftW - safeLeft - muteSize - 32) : 292);
      const rightLeftX = muteX - muteSize / 2 - 8 - rightW;
      this.topRightPlate.setPosition(rightLeftX, safeTop).setSize(rightW, leftH);
      this.statsText.setPosition(rightLeftX + rightW - 12, safeTop + leftH / 2).setFontSize(compact ? "13px" : "15px");
      const dockH = compact ? 56 : 64;
      const dockY = h - dockH / 2 - (compact ? 8 : 12);
      this.bannerBg.setPosition(w / 2, dockY - dockH / 2 - 22);
      this.bannerText.setPosition(w / 2, dockY - dockH / 2 - 22);
      this.lanternBtnContainer.setPosition(w - safeRight - 94, topMargin + 24);
      const btnW = compact ? Math.min(74, Math.floor((w - 36) / 6) - 6) : 84;
      const btnH = compact ? 46 : 52;
      const gap = compact ? 6 : 10;
      const totalDockW = this.toolButtons.length * btnW + (this.toolButtons.length - 1) * gap + 20;
      this.dockBg.setPosition(w / 2, dockY).setSize(totalDockW, dockH);
      const startX = w / 2 - (this.toolButtons.length - 1) * (btnW + gap) / 2;
      this.toolButtons.forEach((btn, idx) => {
        const bx = startX + idx * (btnW + gap);
        btn.bg.setPosition(bx, dockY).setSize(btnW, btnH);
        btn.icon.setPosition(bx, dockY - (compact ? 7 : 8));
        btn.text.setPosition(bx, dockY + (compact ? 14 : 15)).setFontSize(compact ? "11px" : "12px");
        btn.cdOverlay.setPosition(bx, dockY).setSize(btnW, btnH);
        btn.cdText.setPosition(bx, dockY);
      });
      if (this.titleOverlay) {
        this.buildTitleOverlay();
      }
      if (this.modalOverlay && (this.screen === "summary" || this.screen === "gameover")) {
        this.buildSummaryOrGameOverOverlay(this.screen === "gameover");
      }
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        day: this.day,
        phase: this.phase,
        phaseProgress: Number((this.dayClock / DAY_DURATION).toFixed(3)),
        fruits: this.fruits,
        rareFruits: this.rareFruits,
        ribbons: this.ribbons,
        dayGoal: this.dayGoal,
        activeTool: this.activeTool,
        stormActive: this.stormActive,
        stormWarning: this.stormWarning,
        shrubCount: this.shrubs.length,
        pollinatorCount: this.pollinators.filter((p) => p.active).length,
        flowerCount: this.flowers.length,
        pestCount: this.pests.length,
        player: { x: Math.round(this.pointerX), y: Math.round(this.pointerY), activeTool: this.activeTool }
      };
    }
    syncWindowHandle() {
      if (window.game) {
        window.game.state = this.getStateSnapshot();
      }
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    backgroundColor: "#1f3322",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
      autoCenter: import_phaser3.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    scene: [BootScene, MeadowScene]
  };
  var game = new import_phaser3.default.Game(config);
  game.events.once(import_phaser3.default.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUMwS2hUSC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvTWVhZG93U2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvdHlwZXMudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IE1lYWRvd1NjZW5lIH0gZnJvbSAnLi9zY2VuZXMvTWVhZG93U2NlbmUnO1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIGJhY2tncm91bmRDb2xvcjogJyMxZjMzMjInLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgcm91bmRQaXhlbHM6IGZhbHNlLFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgTWVhZG93U2NlbmVdLFxufTtcblxuY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG5nYW1lLmV2ZW50cy5vbmNlKFBoYXNlci5Db3JlLkV2ZW50cy5SRUFEWSwgKCkgPT4ge1xuICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgaWYgKGNhbnZhcykge1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfVxufSk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0Jvb3RTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzFmMzMyMicpO1xuXG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWluKDM0MCwgd2lkdGggKiAwLjY1KTtcbiAgICBjb25zdCBiYXJIID0gMTY7XG4gICAgY29uc3QgYmFyQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggLyAyLCBoZWlnaHQgLyAyICsgMTIsIGJhclcsIGJhckgsIDB4MmU0YTMxKS5zZXRTdHJva2VTdHlsZSgyLCAweGQ0YjM2YSk7XG4gICAgY29uc3QgYmFyRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3aWR0aCAvIDIgLSBiYXJXIC8gMiArIDMsIGhlaWdodCAvIDIgKyAxMiwgNCwgYmFySCAtIDYsIDB4ZjZjNDQ1KS5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIgLSAyMiwgJ1ByZXBhcmluZyB0aGUgU3ByaW5nIEdyZWVuaG91c2UuLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y3ZWZkOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsICh2YWw6IG51bWJlcikgPT4ge1xuICAgICAgYmFyRmlsbC53aWR0aCA9IE1hdGgubWF4KDQsIChiYXJXIC0gNikgKiB2YWwpO1xuICAgIH0pO1xuICAgIHRoaXMubG9hZC5vbignY29tcGxldGUnLCAoKSA9PiB7XG4gICAgICBiYXJCZy5kZXN0cm95KCk7XG4gICAgICBiYXJGaWxsLmRlc3Ryb3koKTtcbiAgICAgIGxhYmVsLmRlc3Ryb3koKTtcbiAgICB9KTtcblxuICAgIC8vIEJhY2tncm91bmRcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX21lYWRvdycsICdhc3NldHMvYmFja2dyb3VuZHMvbWVhZG93X29yY2hhcmQucG5nJyk7XG5cbiAgICAvLyBQb2xsaW5hdG9yc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmVlJywgJ2Fzc2V0cy9zcHJpdGVzL2JlZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2h1bW1pbmdiaXJkJywgJ2Fzc2V0cy9zcHJpdGVzL2h1bW1pbmdiaXJkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW90aCcsICdhc3NldHMvc3ByaXRlcy9tb3RoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmF0JywgJ2Fzc2V0cy9zcHJpdGVzL2JhdC5wbmcnKTtcblxuICAgIC8vIEZsb3dlcnNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zsb3dlcl9iZWUnLCAnYXNzZXRzL3Nwcml0ZXMvZmxvd2VyX2JlZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zsb3dlcl9odW1taW5nYmlyZCcsICdhc3NldHMvc3ByaXRlcy9mbG93ZXJfaHVtbWluZ2JpcmQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmbG93ZXJfbW90aCcsICdhc3NldHMvc3ByaXRlcy9mbG93ZXJfbW90aC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zsb3dlcl9iYXQnLCAnYXNzZXRzL3Nwcml0ZXMvZmxvd2VyX2JhdC5wbmcnKTtcblxuICAgIC8vIEZydWl0c1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZnJ1aXRfb3JjaGFyZCcsICdhc3NldHMvc3ByaXRlcy9mcnVpdF9vcmNoYXJkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZnJ1aXRfcmFyZScsICdhc3NldHMvc3ByaXRlcy9mcnVpdF9yYXJlLnBuZycpO1xuXG4gICAgLy8gSGVscGVycywgUGVzdHMsIERlZmVuc2VzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdsYWR5YnVnJywgJ2Fzc2V0cy9zcHJpdGVzL2xhZHlidWcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhcGhpZCcsICdhc3NldHMvc3ByaXRlcy9hcGhpZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JlZXRsZScsICdhc3NldHMvc3ByaXRlcy9iZWV0bGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzaHJ1YicsICdhc3NldHMvc3ByaXRlcy9zaHJ1Yi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FtYmVyX3RyYXAnLCAnYXNzZXRzL3Nwcml0ZXMvYW1iZXJfdHJhcC5wbmcnKTtcblxuICAgIC8vIEF1ZGlvXG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdiZ21fbWVhZG93JywgJ2Fzc2V0cy9hdWRpby9tZWFkb3dfdGhlbWUubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfcG9sbGVuJywgJ2Fzc2V0cy9hdWRpby9zZnhfcG9sbGVuLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2ZlcnRpbGl6ZScsICdhc3NldHMvYXVkaW8vc2Z4X2ZlcnRpbGl6ZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9ibG9vbScsICdhc3NldHMvYXVkaW8vc2Z4X2Jsb29tLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X251ZGdlJywgJ2Fzc2V0cy9hdWRpby9zZnhfbnVkZ2Uud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZ2xhc3MnLCAnYXNzZXRzL2F1ZGlvL3NmeF9nbGFzcy53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zbW9rZScsICdhc3NldHMvYXVkaW8vc2Z4X3Ntb2tlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2xhZHlidWcnLCAnYXNzZXRzL2F1ZGlvL3NmeF9sYWR5YnVnLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3dpbmQnLCAnYXNzZXRzL2F1ZGlvL3NmeF93aW5kLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NsaWNrJywgJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2Jyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY3JlYXRlUGFydGljbGVUZXh0dXJlcygpO1xuXG4gICAgY29uc3Qgc3RhcnRNZWFkb3cgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY2VuZS5pc0FjdGl2ZSgnQm9vdFNjZW5lJykpIHtcbiAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnTWVhZG93U2NlbmUnKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgICBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgICBdKS50aGVuKHN0YXJ0TWVhZG93KTtcbiAgICB9IGVsc2Uge1xuICAgICAgc3RhcnRNZWFkb3coKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVBhcnRpY2xlVGV4dHVyZXMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygncG9sbGVuX21vdGUnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMubWFrZS5ncmFwaGljcyh7IHg6IDAsIHk6IDAgfSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZTE2OSwgMC4zNSk7XG4gICAgICBnLmZpbGxDaXJjbGUoOCwgOCwgOCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZjRiMCwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoOCwgOCwgNCk7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgncG9sbGVuX21vdGUnLCAxNiwgMTYpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc21va2VfcHVmZicpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZDlmMmRkLCAwLjQ1KTtcbiAgICAgIGcuZmlsbENpcmNsZSgxNiwgMTYsIDE1KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZjFmYWVlLCAwLjM1KTtcbiAgICAgIGcuZmlsbENpcmNsZSgxNCwgMTQsIDkpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3Ntb2tlX3B1ZmYnLCAzMiwgMzIpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygncmFpbl9kcm9wJykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0pO1xuICAgICAgZy5maWxsU3R5bGUoMHhiOGUwZmYsIDAuOCk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgwLCAwLCAzLCAxNCwgMS41KTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdyYWluX2Ryb3AnLCA0LCAxNik7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb0NvbnRyb2xsZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBoYXB0aWNUYXAsIGlzQ29hcnNlUG9pbnRlciwgbG9hZFByb2dyZXNzLCBzYXZlUHJvZ3Jlc3MgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBEYXlQaGFzZSxcbiAgRmxvd2VyUm9sZSxcbiAgR0FMQV9CTFVFUFJJTlRTLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgUGVzdEtpbmQsXG4gIFBPTExJTkFUT1JfU1BFQ1MsXG4gIFBvbGxpbmF0b3JLaW5kLFxuICBTYXZlZFByb2dyZXNzLFxuICBUb29sS2luZCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgRmxvd2VyRW50aXR5IHtcbiAgaWQ6IG51bWJlcjtcbiAgc2xvdEluZGV4OiBudW1iZXI7XG4gIG54OiBudW1iZXI7IC8vIG5vcm1hbGl6ZWQgcGxheWZpZWxkIFggWzAuLjFdXG4gIG55OiBudW1iZXI7IC8vIG5vcm1hbGl6ZWQgcGxheWZpZWxkIFkgWzAuLjFdXG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBzcGVjaWVzOiBQb2xsaW5hdG9yS2luZDtcbiAgcm9sZTogRmxvd2VyUm9sZTtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBoYWxvOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcm9sZVBpbGxCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcm9sZVBpbGxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgZ2xhc3NQYW5lOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBnbGFzc0dsaW50OiBQaGFzZXIuR2FtZU9iamVjdHMuTGluZTtcbiAgZ2xhc3NUaW1lcjogbnVtYmVyO1xuICBjaGlsbE1ldGVyOiBudW1iZXI7IC8vIDAuLjEwMDsgYXQgMTAwIGJsb29tIHdpdGhlcnNcbiAgY2hpbGxCYXJCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgY2hpbGxCYXJGaWxsOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwZXN0QXR0YWNoZWQ6IG51bWJlciB8IG51bGw7XG4gIGZydWl0VGltZXI6IG51bWJlcjtcbiAgaXNSYXJlRnJ1aXQ6IGJvb2xlYW47XG4gIHN3YXlQaGFzZTogbnVtYmVyO1xuICBwb2xsZW5QdWxzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUG9sbGluYXRvckVudGl0eSB7XG4gIGlkOiBudW1iZXI7XG4gIGtpbmQ6IFBvbGxpbmF0b3JLaW5kO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgaG9tZVg6IG51bWJlcjtcbiAgaG9tZVk6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzZWxlY3RSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwb2xsZW5BdXJhOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcG9sbGVuQmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGNhcnJ5aW5nUG9sbGVuOiBQb2xsaW5hdG9yS2luZCB8IG51bGw7XG4gIHF1ZXVlOiBudW1iZXJbXTsgLy8gZmxvd2VyIElEcyBxdWV1ZWQgdG8gdmlzaXRcbiAgc3RhdGU6ICdpZGxlJyB8ICdmbHlpbmcnIHwgJ3Zpc2l0aW5nJztcbiAgdmlzaXRUaW1lcjogbnVtYmVyO1xuICBib2JQaGFzZTogbnVtYmVyO1xuICBhY3RpdmU6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBQZXN0RW50aXR5IHtcbiAgaWQ6IG51bWJlcjtcbiAga2luZDogUGVzdEtpbmQ7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICB0YXJnZXRGbG93ZXJJZDogbnVtYmVyIHwgbnVsbDtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHNsb3dUaW1lcjogbnVtYmVyO1xuICBjb25mdXNlZFRpbWVyOiBudW1iZXI7XG4gIGhwOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBMYWR5YnVnRW50aXR5IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB0YXJnZXRQZXN0SWQ6IG51bWJlciB8IG51bGw7XG4gIGxpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNocnViRW50aXR5IHtcbiAgc2xvdEluZGV4OiBudW1iZXI7XG4gIG54OiBudW1iZXI7XG4gIG55OiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbn1cblxuaW50ZXJmYWNlIFRyYXBFbnRpdHkge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGdsb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGxpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nTW90ZSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgVG9vbEJ1dHRvblVJIHtcbiAgdG9vbDogVG9vbEtpbmQ7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIGhvdGtleTogc3RyaW5nO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgaWNvbjogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBjZE92ZXJsYXk6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIGNkVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmNvbnN0IEZMT1dFUl9TTE9UUzogQXJyYXk8eyBueDogbnVtYmVyOyBueTogbnVtYmVyIH0+ID0gW1xuICB7IG54OiAwLjE5LCBueTogMC4yNyB9LFxuICB7IG54OiAwLjM5LCBueTogMC4yNCB9LFxuICB7IG54OiAwLjYxLCBueTogMC4yNCB9LFxuICB7IG54OiAwLjgxLCBueTogMC4yNyB9LFxuICB7IG54OiAwLjI1LCBueTogMC41NCB9LFxuICB7IG54OiAwLjUwLCBueTogMC40OSB9LFxuICB7IG54OiAwLjc1LCBueTogMC41NCB9LFxuICB7IG54OiAwLjM2LCBueTogMC43OCB9LFxuICB7IG54OiAwLjY0LCBueTogMC43OCB9LFxuXTtcblxuY29uc3QgU0hSVUJfU0xPVFM6IEFycmF5PHsgbng6IG51bWJlcjsgbnk6IG51bWJlciB9PiA9IFtcbiAgeyBueDogMC4wNiwgbnk6IDAuMjggfSxcbiAgeyBueDogMC4wNiwgbnk6IDAuNTUgfSxcbiAgeyBueDogMC4wNiwgbnk6IDAuNzkgfSxcbiAgeyBueDogMC45NCwgbnk6IDAuMjggfSxcbiAgeyBueDogMC45NCwgbnk6IDAuNTUgfSxcbiAgeyBueDogMC45NCwgbnk6IDAuNzkgfSxcbl07XG5cbmNvbnN0IERBWV9EVVJBVElPTiA9IDc4OyAvLyBzZWNvbmRzIHBlciBmdWxsIERheSAtPiBEdXNrIC0+IE5pZ2h0IGN5Y2xlXG5cbmV4cG9ydCBjbGFzcyBNZWFkb3dTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYXVkaW8hOiBBdWRpb0NvbnRyb2xsZXI7XG4gIHByaXZhdGUgc2F2ZWQ6IFNhdmVkUHJvZ3Jlc3MgPSB7IGJlc3RTY29yZTogMCwgdG90YWxSaWJib25zOiAwLCBoaWdoZXN0RGF5OiAxLCBtdXRlZDogZmFsc2UgfTtcblxuICAvLyBXb3JsZCAmIGxheW91dFxuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGlnaHRpbmdPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBsYW50ZXJuR2xvd0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3ZWF0aGVyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRyYWdQYXRoR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNocnViSGludEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwbGF5UmVjdCA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoMCwgMCwgMTI4MCwgNzIwKTtcbiAgcHJpdmF0ZSBzcHJpdGVTY2FsZSA9IDAuMzI7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gNTtcbiAgcHJpdmF0ZSBkYXkgPSAxO1xuICBwcml2YXRlIGRheUNsb2NrID0gMDtcbiAgcHJpdmF0ZSBwaGFzZTogRGF5UGhhc2UgPSAnZGF5JztcbiAgcHJpdmF0ZSBmcnVpdHMgPSAwO1xuICBwcml2YXRlIHJhcmVGcnVpdHMgPSAwO1xuICBwcml2YXRlIHJpYmJvbnMgPSAwO1xuICBwcml2YXRlIGRheUZydWl0cyA9IDA7XG4gIHByaXZhdGUgZGF5UmFyZUZydWl0cyA9IDA7XG4gIHByaXZhdGUgZGF5R29hbCA9IDc7XG4gIHByaXZhdGUgY29tYm8gPSAwO1xuICBwcml2YXRlIGFjdGl2ZVRvb2w6IFRvb2xLaW5kID0gJ2d1aWRlJztcbiAgcHJpdmF0ZSB1bmxvY2tlZEJsdWVwcmludHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICAvLyBXZWF0aGVyICYgbm9jdHVybmFsIHNhbHZhZ2VcbiAgcHJpdmF0ZSBzdG9ybVdhcm5pbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzdG9ybUFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHN0b3JtVGltZXIgPSAwO1xuICBwcml2YXRlIHN0b3JtQ29vbGRvd24gPSAyNjtcbiAgcHJpdmF0ZSBub2N0dXJuYWxDYWxsZWRFYXJseSA9IGZhbHNlO1xuICBwcml2YXRlIHJhaW5Ecm9wczogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgbGVuOiBudW1iZXI7IHNwZWVkOiBudW1iZXIgfT4gPSBbXTtcblxuICAvLyBFbnRpdGllc1xuICBwcml2YXRlIG5leHRJZCA9IDE7XG4gIHByaXZhdGUgZmxvd2VyczogRmxvd2VyRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBwb2xsaW5hdG9yczogUG9sbGluYXRvckVudGl0eVtdID0gW107XG4gIHByaXZhdGUgcGVzdHM6IFBlc3RFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIGxhZHlidWdzOiBMYWR5YnVnRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBzaHJ1YnM6IFNocnViRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSB0cmFwczogVHJhcEVudGl0eVtdID0gW107XG4gIHByaXZhdGUgbW90ZXM6IEZsb2F0aW5nTW90ZVtdID0gW107XG4gIHByaXZhdGUgcGVzdFNwYXduVGltZXIgPSAxMTtcblxuICAvLyBJbnRlcmFjdGlvblxuICBwcml2YXRlIHNlbGVjdGVkUG9sbGluYXRvcklkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnZ2luZ1BvbGxpbmF0b3JJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1dheXBvaW50czogbnVtYmVyW10gPSBbXTtcbiAgcHJpdmF0ZSBwb2ludGVyWCA9IDY0MDtcbiAgcHJpdmF0ZSBwb2ludGVyWSA9IDM2MDtcbiAgcHJpdmF0ZSB0b29sQ29vbGRvd25zOiBSZWNvcmQ8VG9vbEtpbmQsIG51bWJlcj4gPSB7XG4gICAgZ3VpZGU6IDAsXG4gICAgZ2xhc3M6IDAsXG4gICAgc2hydWI6IDAsXG4gICAgbGFkeWJ1ZzogMCxcbiAgICB0cmFwOiAwLFxuICAgIHNtb2tlaG9ybjogMCxcbiAgfTtcblxuICAvLyBIVURcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRvcExlZnRQbGF0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgcGhhc2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGhhc2VCYXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgcGhhc2VCYXJGaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBsaXZlc1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0b3BSaWdodFBsYXRlITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBzdGF0c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmFubmVyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGJhbm5lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBiYW5uZXJUaW1lciA9IDA7XG4gIHByaXZhdGUgbGFudGVybkJ0bkNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbGFudGVybkJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBsYW50ZXJuQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRvY2tCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgdG9vbEJ1dHRvbnM6IFRvb2xCdXR0b25VSVtdID0gW107XG5cbiAgLy8gT3ZlcmxheXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk/OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG1vZGFsT3ZlcmxheT86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gUmVzaXplIGhhbmRsZXIgcmVmZXJlbmNlXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICAvLyBHYW1lcGFkIGN1cnNvclxuICBwcml2YXRlIGdhbWVwYWRDdXJzb3I/OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIGdwWCA9IDY0MDtcbiAgcHJpdmF0ZSBncFkgPSAzNjA7XG4gIHByaXZhdGUgZ3BCdXR0b25QcmV2ID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ01lYWRvd1NjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucmVzZXRBbGxTdGF0ZSgpO1xuXG4gICAgdGhpcy5hdWRpbyA9IG5ldyBBdWRpb0NvbnRyb2xsZXIodGhpcywgdGhpcy5zYXZlZC5tdXRlZCk7XG4gICAgbG9hZFByb2dyZXNzKCkudGhlbigocCkgPT4ge1xuICAgICAgdGhpcy5zYXZlZCA9IHA7XG4gICAgICB0aGlzLmF1ZGlvLnNldE11dGVkKHAubXV0ZWQpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcblxuICAgIC8vIDEuIEJhY2tncm91bmQgJiBhdG1vc3BoZXJlIGxheWVyc1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiwgJ2JnX21lYWRvdycpLnNldERlcHRoKDApO1xuICAgIHRoaXMubGlnaHRpbmdPdmVybGF5ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUod2lkdGggLyAyLCBoZWlnaHQgLyAyLCB3aWR0aCwgaGVpZ2h0LCAweDBiMTUzMCwgMClcbiAgICAgIC5zZXREZXB0aCg0MCk7XG4gICAgdGhpcy5sYW50ZXJuR2xvd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNDEpO1xuICAgIHRoaXMuc2hydWJIaW50R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmRyYWdQYXRoR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzNSk7XG4gICAgdGhpcy53ZWF0aGVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0NSk7XG5cbiAgICAvLyBBbWJpZW50IGZsb2F0aW5nIGdvbGRlbiBwb2xsZW4gbW90ZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoUGhhc2VyLk1hdGguQmV0d2VlbigwLCB3aWR0aCksIFBoYXNlci5NYXRoLkJldHdlZW4oMCwgaGVpZ2h0KSwgJ3BvbGxlbl9tb3RlJylcbiAgICAgICAgLnNldERlcHRoKDM4KVxuICAgICAgICAuc2V0QWxwaGEoUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMjUsIDAuNykpXG4gICAgICAgIC5zZXRTY2FsZShQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC40NSwgMS4wNSkpO1xuICAgICAgdGhpcy5tb3Rlcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBtLFxuICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0xMCwgMTQpLFxuICAgICAgICB2eTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0xMiwgLTMpLFxuICAgICAgICBwaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFJhaW4gcG9vbFxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjU7IGkrKykge1xuICAgICAgdGhpcy5yYWluRHJvcHMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB3aWR0aCxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIGhlaWdodCxcbiAgICAgICAgbGVuOiAxNCArIE1hdGgucmFuZG9tKCkgKiAxNCxcbiAgICAgICAgc3BlZWQ6IDM2MCArIE1hdGgucmFuZG9tKCkgKiAyMDAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyAyLiBCdWlsZCBIVUQgJiBUaXRsZSBTY3JlZW5cbiAgICB0aGlzLmJ1aWxkSFVEKCk7XG4gICAgdGhpcy51cGRhdGVMYXlvdXQod2lkdGgsIGhlaWdodCk7XG4gICAgdGhpcy5wb3B1bGF0ZUxpdmVNZWFkb3codHJ1ZSk7XG4gICAgdGhpcy5idWlsZFRpdGxlT3ZlcmxheSgpO1xuXG4gICAgLy8gMy4gSW5wdXQgJiBLZXlib2FyZFxuICAgIHRoaXMuYmluZElucHV0cygpO1xuXG4gICAgLy8gNC4gUmVzaXplIGxpc3RlbmVyXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLnVwZGF0ZUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICB9XG4gICAgICB0aGlzLmF1ZGlvPy5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICAvLyA1LiBFeHBvc2Ugd2luZG93LmdhbWUgaGFuZGxlIGZvciBkZXRlcm1pbmlzdGljIHRlc3RpbmdcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLmdldFN0YXRlU25hcHNob3QoKSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4gdGhpcy5zaW11bGF0ZURldGVybWluaXN0aWMoc2Vjb25kcyksXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0TmV3UnVuKCksXG4gICAgICBzZXRUb29sOiAodG9vbDogVG9vbEtpbmQpID0+IHRoaXMuc2VsZWN0VG9vbCh0b29sKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldEFsbFN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSA1O1xuICAgIHRoaXMuZGF5ID0gMTtcbiAgICB0aGlzLmRheUNsb2NrID0gMDtcbiAgICB0aGlzLnBoYXNlID0gJ2RheSc7XG4gICAgdGhpcy5mcnVpdHMgPSAwO1xuICAgIHRoaXMucmFyZUZydWl0cyA9IDA7XG4gICAgdGhpcy5yaWJib25zID0gMDtcbiAgICB0aGlzLmRheUZydWl0cyA9IDA7XG4gICAgdGhpcy5kYXlSYXJlRnJ1aXRzID0gMDtcbiAgICB0aGlzLmRheUdvYWwgPSA3O1xuICAgIHRoaXMuY29tYm8gPSAwO1xuICAgIHRoaXMuYWN0aXZlVG9vbCA9ICdndWlkZSc7XG4gICAgdGhpcy51bmxvY2tlZEJsdWVwcmludHMuY2xlYXIoKTtcbiAgICB0aGlzLnN0b3JtV2FybmluZyA9IGZhbHNlO1xuICAgIHRoaXMuc3Rvcm1BY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnN0b3JtVGltZXIgPSAwO1xuICAgIHRoaXMuc3Rvcm1Db29sZG93biA9IDI2O1xuICAgIHRoaXMubm9jdHVybmFsQ2FsbGVkRWFybHkgPSBmYWxzZTtcbiAgICB0aGlzLm5leHRJZCA9IDE7XG4gICAgdGhpcy5mbG93ZXJzID0gW107XG4gICAgdGhpcy5wb2xsaW5hdG9ycyA9IFtdO1xuICAgIHRoaXMucGVzdHMgPSBbXTtcbiAgICB0aGlzLmxhZHlidWdzID0gW107XG4gICAgdGhpcy5zaHJ1YnMgPSBbXTtcbiAgICB0aGlzLnRyYXBzID0gW107XG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuICAgIHRoaXMucmFpbkRyb3BzID0gW107XG4gICAgdGhpcy5wZXN0U3Bhd25UaW1lciA9IDExO1xuICAgIHRoaXMuc2VsZWN0ZWRQb2xsaW5hdG9ySWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ2dpbmdQb2xsaW5hdG9ySWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ1dheXBvaW50cyA9IFtdO1xuICAgIHRoaXMudG9vbEJ1dHRvbnMgPSBbXTtcbiAgICB0aGlzLnRvb2xDb29sZG93bnMgPSB7XG4gICAgICBndWlkZTogMCxcbiAgICAgIGdsYXNzOiAwLFxuICAgICAgc2hydWI6IDAsXG4gICAgICBsYWR5YnVnOiAwLFxuICAgICAgdHJhcDogMCxcbiAgICAgIHNtb2tlaG9ybjogMCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEhVRCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg3MCk7XG5cbiAgICAvLyBUb3AtbGVmdCBwbGF0ZTogRGF5IC8gUGhhc2UgKyBQcm9ncmVzcyBCYXIgKyBWaXRhbGl0eVxuICAgIHRoaXMudG9wTGVmdFBsYXRlID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMjkwLCA2MiwgMHgyMDM1MjMsIDAuODgpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhkNGIzNmEpO1xuICAgIHRoaXMucGhhc2VUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnRGF5IDEgXHUwMEI3IFN1bmxpdCBEYXknLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICBjb2xvcjogJyNmZGY1ZGMnLFxuICAgIH0pO1xuICAgIHRoaXMucGhhc2VCYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxNTAsIDgsIDB4MTMyMDE1KS5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLnBoYXNlQmFyRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAyMCwgOCwgMHhmNmM0NDUpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMubGl2ZXNUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnVml0YWxpdHk6IDUvNScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgY29sb3I6ICcjYTdlOGExJyxcbiAgICB9KTtcblxuICAgIC8vIFRvcC1yaWdodCBwbGF0ZTogRnJ1aXRzLCBSaWJib25zLCBTY29yZSwgTXV0ZVxuICAgIHRoaXMudG9wUmlnaHRQbGF0ZSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDMxMCwgNTYsIDB4MjAzNTIzLCAwLjg4KVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZDRiMzZhKTtcbiAgICB0aGlzLnN0YXRzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRnJ1aXQgMC83ICBcdTAwQjcgIFJpYmJvbnMgMCAgXHUwMEI3ICAwIHB0cycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmRmNWRjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICB0aGlzLm11dGVCdG5CZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDQ0LCA0NCwgMHgyZjRiMzMsIDAuOTUpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhkNGIzNmEpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NGWCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmRmNWRjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuQmcub24oJ3BvaW50ZXJkb3duJywgKF9wOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX3g6IG51bWJlciwgX3k6IG51bWJlciwgZXY6IFBoYXNlci5UeXBlcy5JbnB1dC5FdmVudERhdGEpID0+IHtcbiAgICAgIGV2LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2F2ZWQubXV0ZWQgPSBtdXRlZDtcbiAgICAgIHZvaWQgc2F2ZVByb2dyZXNzKHRoaXMuc2F2ZWQpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIC8vIENvbnRleHR1YWwgdGlwIC8gc3Rvcm0gYmFubmVyXG4gICAgdGhpcy5iYW5uZXJCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDQ2MCwgMzQsIDB4MjQzYjI4LCAwLjkyKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHhmNmM0NDUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5iYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjdkZScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBFYXJseSBOb2N0dXJuYWwgU2FsdmFnZSBMYW50ZXJuIGJ1dHRvbiAoc2hvd24gZHVyaW5nIER1c2sgb3IgU3Rvcm0gV2FybmluZylcbiAgICB0aGlzLmxhbnRlcm5CdG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5sYW50ZXJuQnRuQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxNzQsIDQyLCAweDNiMmY1YywgMC45NSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGY2ZDU3NSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5sYW50ZXJuQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ2FsbCBOaWdodCBNb3RocycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmM2M0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5sYW50ZXJuQnRuQ29udGFpbmVyLmFkZChbdGhpcy5sYW50ZXJuQnRuQmcsIHRoaXMubGFudGVybkJ0blRleHRdKTtcbiAgICB0aGlzLmxhbnRlcm5CdG5CZy5vbigncG9pbnRlcmRvd24nLCAoX3A6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBfeDogbnVtYmVyLCBfeTogbnVtYmVyLCBldjogUGhhc2VyLlR5cGVzLklucHV0LkV2ZW50RGF0YSkgPT4ge1xuICAgICAgZXYuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLmNhbGxOb2N0dXJuYWxFYXJseSgpO1xuICAgIH0pO1xuXG4gICAgLy8gQm90dG9tIEJvdGFuaWNhbCBUb29sIERvY2tcbiAgICB0aGlzLmRvY2tCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDU2MCwgNjYsIDB4MjIzNjI0LCAwLjkyKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZDRiMzZhKTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLnRvcExlZnRQbGF0ZSxcbiAgICAgIHRoaXMucGhhc2VUZXh0LFxuICAgICAgdGhpcy5waGFzZUJhckJnLFxuICAgICAgdGhpcy5waGFzZUJhckZpbGwsXG4gICAgICB0aGlzLmxpdmVzVGV4dCxcbiAgICAgIHRoaXMudG9wUmlnaHRQbGF0ZSxcbiAgICAgIHRoaXMuc3RhdHNUZXh0LFxuICAgICAgdGhpcy5tdXRlQnRuQmcsXG4gICAgICB0aGlzLm11dGVCdG5UZXh0LFxuICAgICAgdGhpcy5iYW5uZXJCZyxcbiAgICAgIHRoaXMuYmFubmVyVGV4dCxcbiAgICAgIHRoaXMubGFudGVybkJ0bkNvbnRhaW5lcixcbiAgICAgIHRoaXMuZG9ja0JnLFxuICAgIF0pO1xuXG4gICAgY29uc3QgdG9vbERlZnM6IEFycmF5PHsgdG9vbDogVG9vbEtpbmQ7IGxhYmVsOiBzdHJpbmc7IGhvdGtleTogc3RyaW5nOyBzcHJpdGU/OiBzdHJpbmc7IGdseXBoPzogc3RyaW5nIH0+ID0gW1xuICAgICAgeyB0b29sOiAnZ3VpZGUnLCBsYWJlbDogJ0d1aWRlJywgaG90a2V5OiAnMScsIHNwcml0ZTogJ2JlZScgfSxcbiAgICAgIHsgdG9vbDogJ2dsYXNzJywgbGFiZWw6ICdHbGFzcycsIGhvdGtleTogJzInLCBnbHlwaDogJ1tdJyB9LFxuICAgICAgeyB0b29sOiAnc2hydWInLCBsYWJlbDogJ1NocnViJywgaG90a2V5OiAnMycsIHNwcml0ZTogJ3NocnViJyB9LFxuICAgICAgeyB0b29sOiAnbGFkeWJ1ZycsIGxhYmVsOiAnTGFkeWJ1ZycsIGhvdGtleTogJzQnLCBzcHJpdGU6ICdsYWR5YnVnJyB9LFxuICAgICAgeyB0b29sOiAndHJhcCcsIGxhYmVsOiAnVHJhcCcsIGhvdGtleTogJzUnLCBzcHJpdGU6ICdhbWJlcl90cmFwJyB9LFxuICAgICAgeyB0b29sOiAnc21va2Vob3JuJywgbGFiZWw6ICdTbW9rZScsIGhvdGtleTogJzYnLCBnbHlwaDogJ35+JyB9LFxuICAgIF07XG5cbiAgICBmb3IgKGNvbnN0IGRlZiBvZiB0b29sRGVmcykge1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDAsIDgyLCA1MiwgMHgzMTRlMzUsIDAuOTUpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDhlYTk4NylcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgbGV0IGljb246IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB8IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgICAgaWYgKGRlZi5zcHJpdGUpIHtcbiAgICAgICAgaWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIGRlZi5zcHJpdGUpLnNldERpc3BsYXlTaXplKDI4LCAyOCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBpY29uID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgwLCAwLCBkZWYuZ2x5cGggPz8gJyonLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIHNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgICAgICBjb2xvcjogZGVmLnRvb2wgPT09ICdnbGFzcycgPyAnI2JmZThmZicgOiAnI2Q4ZjVkNicsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBkZWYubGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmRmNWRjJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBjZE92ZXJsYXkgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDAsIDgyLCA1MiwgMHgwZTE5MTAsIDAuNjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGNvbnN0IGNkVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZTM4YScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIGJnLm9uKCdwb2ludGVyZG93bicsIChfcDogUGhhc2VyLklucHV0LlBvaW50ZXIsIF94OiBudW1iZXIsIF95OiBudW1iZXIsIGV2OiBQaGFzZXIuVHlwZXMuSW5wdXQuRXZlbnREYXRhKSA9PiB7XG4gICAgICAgIGV2LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc2VsZWN0VG9vbChkZWYudG9vbCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtiZywgaWNvbiwgdGV4dCwgY2RPdmVybGF5LCBjZFRleHRdKTtcbiAgICAgIHRoaXMudG9vbEJ1dHRvbnMucHVzaCh7XG4gICAgICAgIHRvb2w6IGRlZi50b29sLFxuICAgICAgICBsYWJlbDogZGVmLmxhYmVsLFxuICAgICAgICBob3RrZXk6IGRlZi5ob3RrZXksXG4gICAgICAgIGJnLFxuICAgICAgICBpY29uLFxuICAgICAgICB0ZXh0LFxuICAgICAgICBjZE92ZXJsYXksXG4gICAgICAgIGNkVGV4dCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnJlZnJlc2hUb29sQnV0dG9ucygpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50aXRsZU92ZXJsYXkpIHtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmRlc3Ryb3koKTtcbiAgICB9XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoZWlnaHQgPCA0ODAgfHwgd2lkdGggPCA2ODA7XG5cbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMikuc2V0RGVwdGgoOTApO1xuXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbig2MjAsIHdpZHRoIC0gMjgpO1xuICAgIGNvbnN0IGNhcmRIID0gY29tcGFjdCA/IE1hdGgubWluKDMzMCwgaGVpZ2h0IC0gMjQpIDogTWF0aC5taW4oNDQwLCBoZWlnaHQgLSA0OCk7XG5cbiAgICBjb25zdCBiYWNrZHJvcCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCB3aWR0aCwgaGVpZ2h0LCAweDEwMjAxNCwgMC40Mik7XG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIGNhcmRXLCBjYXJkSCwgMHgyMTM2MjQsIDAuOTQpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhlNGMxNmYpO1xuICAgIGNvbnN0IGlubmVyQm9yZGVyID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgY2FyZFcgLSAxNCwgY2FyZEggLSAxNCwgMHgyMTM2MjQsIDApXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMSwgMHg3ZWE0NzcsIDAuNjUpO1xuXG4gICAgY29uc3QgdGl0bGVZID0gLWNhcmRIIC8gMiArIChjb21wYWN0ID8gMzggOiA1NCk7XG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgdGl0bGVZLCAnUG9sbGluYXRvciBNZWFkb3cgTWF0Y2gnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcyOHB4JyA6ICc0MHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmM2NmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzE2MjQxNycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIHRpdGxlWSArIChjb21wYWN0ID8gMzQgOiA0NCksXG4gICAgICAgIGlzQ29hcnNlUG9pbnRlcigpXG4gICAgICAgICAgPyAnRHJhZyBwb2xsaW5hdG9ycyBmcm9tIEFOVEhFUiB0byBTVElHTUEgdG8gZ3JvdyBTcHJpbmcgR2FsYSBmcnVpdCEnXG4gICAgICAgICAgOiAnRHJhZyBvciB0YXAgcG9sbGluYXRvcnMgZnJvbSBBTlRIRVIgdG8gU1RJR01BIHRvIGdyb3cgU3ByaW5nIEdhbGEgZnJ1aXQhJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjY2ZlOGM4JyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gNDQgfSxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYy5hZGQoW2JhY2tkcm9wLCBjYXJkLCBpbm5lckJvcmRlciwgdGl0bGUsIHN1Yl0pO1xuXG4gICAgLy8gNC1wb2xsaW5hdG9yIHZpc3VhbCBib3RhbmljYWwgbGVnZW5kXG4gICAgY29uc3QgbGVnZW5kSXRlbXM6IEFycmF5PHsga2luZDogUG9sbGluYXRvcktpbmQ7IGNhcHRpb246IHN0cmluZyB9PiA9IFtcbiAgICAgIHsga2luZDogJ2JlZScsIGNhcHRpb246ICdEYXkgXHUwMEI3IFllbGxvdyBDdXAnIH0sXG4gICAgICB7IGtpbmQ6ICdodW1taW5nYmlyZCcsIGNhcHRpb246ICdEYXkgXHUwMEI3IFJlZCBUdWJlJyB9LFxuICAgICAgeyBraW5kOiAnbW90aCcsIGNhcHRpb246ICdEdXNrL05pZ2h0IFx1MDBCNyBQYWxlIFN0YXInIH0sXG4gICAgICB7IGtpbmQ6ICdiYXQnLCBjYXB0aW9uOiAnTmlnaHQgXHUwMEI3IExhcmdlIEJlbGwnIH0sXG4gICAgXTtcbiAgICBjb25zdCByb3dZID0gY29tcGFjdCA/IDggOiAxNjtcbiAgICBjb25zdCBjb2xTdGVwID0gKGNhcmRXIC0gNDgpIC8gNDtcbiAgICBsZWdlbmRJdGVtcy5mb3JFYWNoKChpdGVtLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGx4ID0gLSgoY2FyZFcgLSA0OCkgLyAyKSArIGNvbFN0ZXAgKiAoaWR4ICsgMC41KTtcbiAgICAgIGNvbnN0IHNwZWMgPSBQT0xMSU5BVE9SX1NQRUNTW2l0ZW0ua2luZF07XG4gICAgICBjb25zdCBwaWxsID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZShseCwgcm93WSwgY29sU3RlcCAtIDEwLCBjb21wYWN0ID8gOTIgOiAxMTQsIDB4MmI0NTJmLCAwLjkpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIHNwZWMuYWNjZW50Q29sb3IsIDAuNzUpO1xuICAgICAgY29uc3QgcEljb24gPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UobHggLSAxOCwgcm93WSAtIChjb21wYWN0ID8gMTQgOiAxOCksIHNwZWMuc3ByaXRlS2V5KVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoY29tcGFjdCA/IDM2IDogNDYsIGNvbXBhY3QgPyAzNiA6IDQ2KTtcbiAgICAgIGNvbnN0IGZJY29uID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGx4ICsgMTgsIHJvd1kgLSAoY29tcGFjdCA/IDE0IDogMTgpLCBzcGVjLmZsb3dlcktleSlcbiAgICAgICAgLnNldERpc3BsYXlTaXplKGNvbXBhY3QgPyAzNiA6IDQ2LCBjb21wYWN0ID8gMzYgOiA0Nik7XG4gICAgICBjb25zdCBuYW1lVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQobHgsIHJvd1kgKyAoY29tcGFjdCA/IDE2IDogMjApLCBzcGVjLmxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY0ZDQnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjb25zdCBjYXBUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChseCwgcm93WSArIChjb21wYWN0ID8gMzMgOiAzOSksIGl0ZW0uY2FwdGlvbiwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6ICcjYmNkOWI2JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgYy5hZGQoW3BpbGwsIHBJY29uLCBmSWNvbiwgbmFtZVR4dCwgY2FwVHh0XSk7XG4gICAgfSk7XG5cbiAgICAvLyBQcmltYXJ5IFN0YXJ0IEJ1dHRvblxuICAgIGNvbnN0IGJ0blkgPSBjYXJkSCAvIDIgLSAoY29tcGFjdCA/IDQ0IDogNjIpO1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgYnRuWSwgMjM2LCBjb21wYWN0ID8gNDggOiA1NCwgMHhlOGI0M2MsIDEpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhmZmYzYzQpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGNvbnN0IHN0YXJ0TGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgYnRuWSwgJ1N0YXJ0IEdhcmRlbmluZycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzIxcHgnIDogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyMyMDMyMWMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHN0YXJ0QnRuLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHN0YXJ0QnRuLnNldEZpbGxTdHlsZSgweGY1Yzg1MSkpO1xuICAgIHN0YXJ0QnRuLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gc3RhcnRCdG4uc2V0RmlsbFN0eWxlKDB4ZThiNDNjKSk7XG4gICAgc3RhcnRCdG4ub24oJ3BvaW50ZXJkb3duJywgKF9wOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX3g6IG51bWJlciwgX3k6IG51bWJlciwgZXY6IFBoYXNlci5UeXBlcy5JbnB1dC5FdmVudERhdGEpID0+IHtcbiAgICAgIGV2LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgIH0pO1xuXG4gICAgLy8gQWxzbyBhbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRoZSBiYWNrZHJvcCB0byBzdGFydCBvbiB0b3VjaCBkZXZpY2VzXG4gICAgYmFja2Ryb3Auc2V0SW50ZXJhY3RpdmUoKS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgYy5hZGQoW3N0YXJ0QnRuLCBzdGFydExhYmVsXSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBjO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFN1bW1hcnlPckdhbWVPdmVyT3ZlcmxheShpc0dhbWVPdmVyOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubW9kYWxPdmVybGF5KSB7XG4gICAgICB0aGlzLm1vZGFsT3ZlcmxheS5kZXN0cm95KCk7XG4gICAgfVxuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICBjb25zdCBjb21wYWN0ID0gaGVpZ2h0IDwgNDgwIHx8IHdpZHRoIDwgNjgwO1xuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4oNTIwLCB3aWR0aCAtIDI4KTtcbiAgICBjb25zdCBjYXJkSCA9IGNvbXBhY3QgPyBNYXRoLm1pbigzMjAsIGhlaWdodCAtIDI0KSA6IE1hdGgubWluKDM5MCwgaGVpZ2h0IC0gNDgpO1xuXG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcih3aWR0aCAvIDIsIGhlaWdodCAvIDIpLnNldERlcHRoKDk1KTtcbiAgICBjb25zdCBiYWNrZHJvcCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCB3aWR0aCwgaGVpZ2h0LCAweDBiMTYwZSwgMC42Mikuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgY2FyZFcsIGNhcmRILCAweDIxMzYyNCwgMC45NilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGU0YzE2Zik7XG5cbiAgICBjb25zdCBoZWFkaW5nID0gaXNHYW1lT3ZlclxuICAgICAgPyAnT3JjaGFyZCBSZXN0aW5nIGZvciBUb25pZ2h0J1xuICAgICAgOiBgRGF5ICR7dGhpcy5kYXl9IFNwcmluZyBCbG9vbSBHYWxhIWA7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtY2FyZEggLyAyICsgKGNvbXBhY3QgPyAzNiA6IDQ4KSwgaGVhZGluZywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjZweCcgOiAnMzJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjNjZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3VtbWFyeUxpbmVzID0gaXNHYW1lT3ZlclxuICAgICAgPyBbXG4gICAgICAgICAgYFRvdGFsIEZydWl0cyBHcm93bjogJHt0aGlzLmZydWl0c30gIChSYXJlIE11dGF0aW9uczogJHt0aGlzLnJhcmVGcnVpdHN9KWAsXG4gICAgICAgICAgYEdhbGEgUmliYm9ucyBFYXJuZWQ6ICR7dGhpcy5yaWJib25zfSAgXHUwMEI3ICBTY29yZTogJHt0aGlzLnNjb3JlfWAsXG4gICAgICAgICAgYEJlc3QgU2NvcmU6ICR7TWF0aC5tYXgodGhpcy5zY29yZSwgdGhpcy5zYXZlZC5iZXN0U2NvcmUpfWAsXG4gICAgICAgIF1cbiAgICAgIDogW1xuICAgICAgICAgIGBEYXkgJHt0aGlzLmRheX0gSGFydmVzdDogJHt0aGlzLmRheUZydWl0c30gRnJ1aXRzICAoJHt0aGlzLmRheVJhcmVGcnVpdHN9IFJhcmUgR2FsYSBNdXRhdGlvbnMpYCxcbiAgICAgICAgICBgVG90YWwgR2FsYSBSaWJib25zOiAke3RoaXMucmliYm9uc30gIFx1MDBCNyAgU2NvcmU6ICR7dGhpcy5zY29yZX1gLFxuICAgICAgICBdO1xuXG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLWNhcmRIIC8gMiArIChjb21wYWN0ID8gOTQgOiAxMTgpLCBzdW1tYXJ5TGluZXMuam9pbignXFxuJyksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2Q5ZWZkMycsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDgsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYy5hZGQoW2JhY2tkcm9wLCBjYXJkLCB0aXRsZSwgc3RhdHNdKTtcblxuICAgIC8vIEJsdWVwcmludCB1bmxvY2sgc2hvd2Nhc2Ugb24gZGF5IGNsZWFyXG4gICAgaWYgKCFpc0dhbWVPdmVyKSB7XG4gICAgICBjb25zdCBuZXh0QnAgPSBHQUxBX0JMVUVQUklOVFNbKHRoaXMuZGF5IC0gMSkgJSBHQUxBX0JMVUVQUklOVFMubGVuZ3RoXTtcbiAgICAgIHRoaXMudW5sb2NrZWRCbHVlcHJpbnRzLmFkZChuZXh0QnAuaWQpO1xuXG4gICAgICBjb25zdCBicEJveCA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoMCwgY29tcGFjdCA/IDIyIDogMjQsIGNhcmRXIC0gNDQsIGNvbXBhY3QgPyA3NCA6IDg2LCAweDJkNGEzMSwgMC45NSlcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZjZjNDQ1KTtcbiAgICAgIGNvbnN0IGJwVGl0bGUgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCBjb21wYWN0ID8gNCA6IDQsIGBCbHVlcHJpbnQgVW5sb2NrZWQ6ICR7bmV4dEJwLm5hbWV9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE2cHgnIDogJzE4cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZTU4ZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IGJwRGVzYyA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIGNvbXBhY3QgPyAzMiA6IDM2LCBuZXh0QnAuZGVzY3JpcHRpb24sIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2U2ZjVlMScsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBjYXJkVyAtIDY4IH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGMuYWRkKFticEJveCwgYnBUaXRsZSwgYnBEZXNjXSk7XG4gICAgfVxuXG4gICAgY29uc3QgYnRuWSA9IGNhcmRIIC8gMiAtIChjb21wYWN0ID8gNDIgOiA1Mik7XG4gICAgY29uc3QgYnRuID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgYnRuWSwgMjI0LCBjb21wYWN0ID8gNDYgOiA1MiwgMHhlOGI0M2MsIDEpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhmZmYzYzQpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGNvbnN0IGJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgYnRuWSwgaXNHYW1lT3ZlciA/ICdQbGF5IEFnYWluJyA6IGBTdGFydCBEYXkgJHt0aGlzLmRheSArIDF9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjBweCcgOiAnMjJweCcsXG4gICAgICAgIGNvbG9yOiAnIzIwMzIxYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYnRuLm9uKCdwb2ludGVyZG93bicsIChfcDogUGhhc2VyLklucHV0LlBvaW50ZXIsIF94OiBudW1iZXIsIF95OiBudW1iZXIsIGV2OiBQaGFzZXIuVHlwZXMuSW5wdXQuRXZlbnREYXRhKSA9PiB7XG4gICAgICBldi5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X2NsaWNrJywgMC41KTtcbiAgICAgIGlmIChpc0dhbWVPdmVyKSB7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYWR2YW5jZVRvTmV4dERheSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgYy5hZGQoW2J0biwgYnRuVGV4dF0pO1xuICAgIHRoaXMubW9kYWxPdmVybGF5ID0gYztcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld1J1bigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfY2xpY2snLCAwLjU1KTtcbiAgICBoYXB0aWNUYXAoMTUpO1xuXG4gICAgaWYgKHRoaXMudGl0bGVPdmVybGF5KSB7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5kZXN0cm95KCk7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHVuZGVmaW5lZDtcbiAgICB9XG4gICAgaWYgKHRoaXMubW9kYWxPdmVybGF5KSB7XG4gICAgICB0aGlzLm1vZGFsT3ZlcmxheS5kZXN0cm95KCk7XG4gICAgICB0aGlzLm1vZGFsT3ZlcmxheSA9IHVuZGVmaW5lZDtcbiAgICB9XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSA1O1xuICAgIHRoaXMuZGF5ID0gMTtcbiAgICB0aGlzLmRheUNsb2NrID0gMDtcbiAgICB0aGlzLnBoYXNlID0gJ2RheSc7XG4gICAgdGhpcy5mcnVpdHMgPSAwO1xuICAgIHRoaXMucmFyZUZydWl0cyA9IDA7XG4gICAgdGhpcy5yaWJib25zID0gMDtcbiAgICB0aGlzLmRheUZydWl0cyA9IDA7XG4gICAgdGhpcy5kYXlSYXJlRnJ1aXRzID0gMDtcbiAgICB0aGlzLmRheUdvYWwgPSA3O1xuICAgIHRoaXMuY29tYm8gPSAwO1xuICAgIHRoaXMuYWN0aXZlVG9vbCA9ICdndWlkZSc7XG4gICAgdGhpcy51bmxvY2tlZEJsdWVwcmludHMuY2xlYXIoKTtcbiAgICB0aGlzLnN0b3JtV2FybmluZyA9IGZhbHNlO1xuICAgIHRoaXMuc3Rvcm1BY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnN0b3JtVGltZXIgPSAwO1xuICAgIHRoaXMuc3Rvcm1Db29sZG93biA9IDI0O1xuICAgIHRoaXMubm9jdHVybmFsQ2FsbGVkRWFybHkgPSBmYWxzZTtcbiAgICB0aGlzLnBlc3RTcGF3blRpbWVyID0gMTE7XG4gICAgdGhpcy5zZWxlY3RlZFBvbGxpbmF0b3JJZCA9IG51bGw7XG4gICAgdGhpcy5kcmFnZ2luZ1BvbGxpbmF0b3JJZCA9IG51bGw7XG4gICAgdGhpcy5kcmFnV2F5cG9pbnRzID0gW107XG4gICAgdGhpcy50b29sQ29vbGRvd25zID0ge1xuICAgICAgZ3VpZGU6IDAsXG4gICAgICBnbGFzczogMCxcbiAgICAgIHNocnViOiAwLFxuICAgICAgbGFkeWJ1ZzogMCxcbiAgICAgIHRyYXA6IDAsXG4gICAgICBzbW9rZWhvcm46IDAsXG4gICAgfTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5wb3B1bGF0ZUxpdmVNZWFkb3coZmFsc2UpO1xuICAgIHRoaXMucmVmcmVzaFRvb2xCdXR0b25zKCk7XG4gICAgdGhpcy5yZWZyZXNoSFVEKCk7XG4gICAgdGhpcy5zaG93QmFubmVyKCdHdWlkZSBhIEJlZSBvciBIdW1taW5nYmlyZCBmcm9tIEFOVEhFUiB0byBTVElHTUEgb2YgaXRzIG1hdGNoaW5nIGZsb3dlciEnLCA1LjUpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVG9OZXh0RGF5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vZGFsT3ZlcmxheSkge1xuICAgICAgdGhpcy5tb2RhbE92ZXJsYXkuZGVzdHJveSgpO1xuICAgICAgdGhpcy5tb2RhbE92ZXJsYXkgPSB1bmRlZmluZWQ7XG4gICAgfVxuICAgIHRoaXMuZGF5ICs9IDE7XG4gICAgdGhpcy5kYXlDbG9jayA9IDA7XG4gICAgdGhpcy5waGFzZSA9ICdkYXknO1xuICAgIHRoaXMuZGF5RnJ1aXRzID0gMDtcbiAgICB0aGlzLmRheVJhcmVGcnVpdHMgPSAwO1xuICAgIHRoaXMuZGF5R29hbCA9IDcgKyAodGhpcy5kYXkgLSAxKSAqIDI7XG4gICAgdGhpcy5saXZlcyA9IE1hdGgubWluKDUsIHRoaXMubGl2ZXMgKyAxKTtcbiAgICB0aGlzLnN0b3JtV2FybmluZyA9IGZhbHNlO1xuICAgIHRoaXMuc3Rvcm1BY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnN0b3JtVGltZXIgPSAwO1xuICAgIHRoaXMuc3Rvcm1Db29sZG93biA9IE1hdGgubWF4KDE1LCAyNCAtIHRoaXMuZGF5ICogMik7XG4gICAgdGhpcy5ub2N0dXJuYWxDYWxsZWRFYXJseSA9IGZhbHNlO1xuICAgIHRoaXMucGVzdFNwYXduVGltZXIgPSBNYXRoLm1heCg2LCAxMSAtIHRoaXMuZGF5KTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcblxuICAgIHRoaXMucG9wdWxhdGVMaXZlTWVhZG93KGZhbHNlKTtcbiAgICBpZiAodGhpcy51bmxvY2tlZEJsdWVwcmludHMuaGFzKCdjbG92ZXJfYm9yZGVyJykpIHtcbiAgICAgIHRoaXMucGxhbnRTaHJ1YkF0U2xvdCgwLCB0cnVlKTtcbiAgICAgIHRoaXMucGxhbnRTaHJ1YkF0U2xvdCgzLCB0cnVlKTtcbiAgICB9XG4gICAgdGhpcy5yZWZyZXNoSFVEKCk7XG4gICAgdGhpcy5zaG93QmFubmVyKGBEYXkgJHt0aGlzLmRheX0gYmVnaW5zISBHcm93ICR7dGhpcy5kYXlHb2FsfSBmcnVpdHMgZm9yIHRoZSBTcHJpbmcgQmxvb20gR2FsYS5gLCA0LjUpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhck1lYWRvd0VudGl0aWVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZsb3dlcnMpIGYuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wb2xsaW5hdG9ycykgcC5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgcGVzdCBvZiB0aGlzLnBlc3RzKSBwZXN0LnNwcml0ZS5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCBsYiBvZiB0aGlzLmxhZHlidWdzKSBsYi5zcHJpdGUuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3Qgc2ggb2YgdGhpcy5zaHJ1YnMpIHNoLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCB0ciBvZiB0aGlzLnRyYXBzKSB7XG4gICAgICB0ci5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgdHIuZ2xvdy5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuZmxvd2VycyA9IFtdO1xuICAgIHRoaXMucG9sbGluYXRvcnMgPSBbXTtcbiAgICB0aGlzLnBlc3RzID0gW107XG4gICAgdGhpcy5sYWR5YnVncyA9IFtdO1xuICAgIHRoaXMuc2hydWJzID0gW107XG4gICAgdGhpcy50cmFwcyA9IFtdO1xuICAgIHRoaXMuc2VsZWN0ZWRQb2xsaW5hdG9ySWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ2dpbmdQb2xsaW5hdG9ySWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ1dheXBvaW50cyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3B1bGF0ZUxpdmVNZWFkb3coaXNUaXRsZVByZXZpZXc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyTWVhZG93RW50aXRpZXMoKTtcblxuICAgIC8vIENyZWF0ZSA4IGRheXRpbWUgZmxvd2VyIGJlZHMgKGJhbGFuY2VkIHBhaXJzIG9mIEFudGhlciAmIFN0aWdtYSBmb3IgQmVlIGFuZCBIdW1taW5nYmlyZClcbiAgICBjb25zdCBpbml0aWFsU3BlY2llczogQXJyYXk8eyBzcGVjaWVzOiBQb2xsaW5hdG9yS2luZDsgcm9sZTogRmxvd2VyUm9sZSB9PiA9IFtcbiAgICAgIHsgc3BlY2llczogJ2JlZScsIHJvbGU6ICdhbnRoZXInIH0sXG4gICAgICB7IHNwZWNpZXM6ICdiZWUnLCByb2xlOiAnc3RpZ21hJyB9LFxuICAgICAgeyBzcGVjaWVzOiAnaHVtbWluZ2JpcmQnLCByb2xlOiAnYW50aGVyJyB9LFxuICAgICAgeyBzcGVjaWVzOiAnaHVtbWluZ2JpcmQnLCByb2xlOiAnc3RpZ21hJyB9LFxuICAgICAgeyBzcGVjaWVzOiAnYmVlJywgcm9sZTogJ2FudGhlcicgfSxcbiAgICAgIHsgc3BlY2llczogJ2h1bW1pbmdiaXJkJywgcm9sZTogJ3N0aWdtYScgfSxcbiAgICAgIHsgc3BlY2llczogJ2JlZScsIHJvbGU6ICdzdGlnbWEnIH0sXG4gICAgICB7IHNwZWNpZXM6ICdodW1taW5nYmlyZCcsIHJvbGU6ICdhbnRoZXInIH0sXG4gICAgXTtcblxuICAgIGluaXRpYWxTcGVjaWVzLmZvckVhY2goKGNmZywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBzbG90ID0gRkxPV0VSX1NMT1RTW2lkeF07XG4gICAgICB0aGlzLnNwYXduRmxvd2VyKGlkeCwgc2xvdC5ueCwgc2xvdC5ueSwgY2ZnLnNwZWNpZXMsIGNmZy5yb2xlKTtcbiAgICB9KTtcblxuICAgIC8vIFNwYXduIDIgQmVlcyArIDIgSHVtbWluZ2JpcmRzIChkYXl0aW1lKSArIDEgTW90aCArIDEgQmF0IChyZXN0aW5nIHVudGlsIER1c2svTmlnaHQpXG4gICAgdGhpcy5zcGF3blBvbGxpbmF0b3IoJ2JlZScsIDAuMjgsIDAuMzgpO1xuICAgIHRoaXMuc3Bhd25Qb2xsaW5hdG9yKCdiZWUnLCAwLjY4LCAwLjYyKTtcbiAgICB0aGlzLnNwYXduUG9sbGluYXRvcignaHVtbWluZ2JpcmQnLCAwLjUyLCAwLjM0KTtcbiAgICB0aGlzLnNwYXduUG9sbGluYXRvcignaHVtbWluZ2JpcmQnLCAwLjM0LCAwLjY4KTtcbiAgICB0aGlzLnNwYXduUG9sbGluYXRvcignbW90aCcsIDAuMTYsIDAuNDgpO1xuICAgIHRoaXMuc3Bhd25Qb2xsaW5hdG9yKCdiYXQnLCAwLjg0LCAwLjQ4KTtcblxuICAgIHRoaXMuc3luY1BvbGxpbmF0b3JQaGFzZVZpc2liaWxpdHkoaXNUaXRsZVByZXZpZXcpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb3dlcihcbiAgICBzbG90SW5kZXg6IG51bWJlcixcbiAgICBueDogbnVtYmVyLFxuICAgIG55OiBudW1iZXIsXG4gICAgc3BlY2llczogUG9sbGluYXRvcktpbmQsXG4gICAgcm9sZTogRmxvd2VyUm9sZVxuICApOiBGbG93ZXJFbnRpdHkge1xuICAgIGNvbnN0IHggPSB0aGlzLnBsYXlSZWN0LnggKyBueCAqIHRoaXMucGxheVJlY3Qud2lkdGg7XG4gICAgY29uc3QgeSA9IHRoaXMucGxheVJlY3QueSArIG55ICogdGhpcy5wbGF5UmVjdC5oZWlnaHQ7XG4gICAgY29uc3Qgc3BlYyA9IFBPTExJTkFUT1JfU1BFQ1Nbc3BlY2llc107XG5cbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSkuc2V0RGVwdGgoMTUpO1xuXG4gICAgY29uc3QgaGFsb0NvbG9yID0gcm9sZSA9PT0gJ2FudGhlcicgPyAweGY2YzQ0NSA6IDB4NzNlMmE3O1xuICAgIGNvbnN0IGhhbG8gPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgNDQsIGhhbG9Db2xvciwgMC4yNCkuc2V0U3Ryb2tlU3R5bGUoMi41LCBoYWxvQ29sb3IsIDAuODUpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIC00LCBzcGVjLmZsb3dlcktleSkuc2V0U2NhbGUodGhpcy5zcHJpdGVTY2FsZSk7XG5cbiAgICAvLyBDbGVhciBib3RhbmljYWwgYW5hdG9teSB0YWdcbiAgICBjb25zdCBwaWxsQ29sb3IgPSByb2xlID09PSAnYW50aGVyJyA/IDB4NmI0NzBjIDogMHgxNjUyMzY7XG4gICAgY29uc3Qgcm9sZVBpbGxCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDM4LCA2NiwgMjAsIHBpbGxDb2xvciwgMC45MilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIGhhbG9Db2xvcik7XG4gICAgY29uc3Qgcm9sZVBpbGxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDM4LCByb2xlID09PSAnYW50aGVyJyA/ICdBTlRIRVInIDogJ1NUSUdNQScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmOGUyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBSb2xsaW5nIGdsYXNzIHBhbmUgY292ZXIgKGhpZGRlbiB1bnRpbCBhY3RpdmF0ZWQpXG4gICAgY29uc3QgZ2xhc3NQYW5lID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgLTIsIDg2LCA4NiwgMHhiZmU4ZmYsIDAuMzIpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMi41LCAweGU4ZjhmZiwgMC45KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnN0IGdsYXNzR2xpbnQgPSB0aGlzLmFkZFxuICAgICAgLmxpbmUoMCwgMCwgLTI4LCAtMjgsIDIwLCAyMCwgMHhmZmZmZmYsIDAuNTUpXG4gICAgICAuc2V0TGluZVdpZHRoKDIpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBDaGlsbCBtZXRlciBiYXIgKHNob3duIHdoZW4gY2hpbGx5IHdpbmQgYWZmZWN0cyBhbiB1bmNvdmVyZWQgZmxvd2VyKVxuICAgIGNvbnN0IGNoaWxsQmFyQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgLTQ2LCA1NiwgNywgMHgxNzI0MmMsIDAuODUpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnN0IGNoaWxsQmFyRmlsbCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKC0yOCwgLTQ2LCAwLCA1LCAweDc0YzdmZiwgMSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29udGFpbmVyLmFkZChbaGFsbywgc3ByaXRlLCBnbGFzc1BhbmUsIGdsYXNzR2xpbnQsIHJvbGVQaWxsQmcsIHJvbGVQaWxsVGV4dCwgY2hpbGxCYXJCZywgY2hpbGxCYXJGaWxsXSk7XG5cbiAgICBjb25zdCBmbG93ZXI6IEZsb3dlckVudGl0eSA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgc2xvdEluZGV4LFxuICAgICAgbngsXG4gICAgICBueSxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgc3BlY2llcyxcbiAgICAgIHJvbGUsXG4gICAgICBjb250YWluZXIsXG4gICAgICBoYWxvLFxuICAgICAgc3ByaXRlLFxuICAgICAgcm9sZVBpbGxCZyxcbiAgICAgIHJvbGVQaWxsVGV4dCxcbiAgICAgIGdsYXNzUGFuZSxcbiAgICAgIGdsYXNzR2xpbnQsXG4gICAgICBnbGFzc1RpbWVyOiAwLFxuICAgICAgY2hpbGxNZXRlcjogMCxcbiAgICAgIGNoaWxsQmFyQmcsXG4gICAgICBjaGlsbEJhckZpbGwsXG4gICAgICBwZXN0QXR0YWNoZWQ6IG51bGwsXG4gICAgICBmcnVpdFRpbWVyOiAwLFxuICAgICAgaXNSYXJlRnJ1aXQ6IGZhbHNlLFxuICAgICAgc3dheVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICBwb2xsZW5QdWxzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgIH07XG5cbiAgICB0aGlzLmZsb3dlcnMucHVzaChmbG93ZXIpO1xuICAgIHJldHVybiBmbG93ZXI7XG4gIH1cblxuICBwcml2YXRlIG1vcnBoRmxvd2VyKGZsb3dlcjogRmxvd2VyRW50aXR5LCBzcGVjaWVzOiBQb2xsaW5hdG9yS2luZCwgcm9sZTogRmxvd2VyUm9sZSk6IHZvaWQge1xuICAgIGZsb3dlci5zcGVjaWVzID0gc3BlY2llcztcbiAgICBmbG93ZXIucm9sZSA9IHJvbGU7XG4gICAgZmxvd2VyLmlzUmFyZUZydWl0ID0gZmFsc2U7XG4gICAgZmxvd2VyLmZydWl0VGltZXIgPSAwO1xuICAgIGZsb3dlci5jaGlsbE1ldGVyID0gMDtcbiAgICBmbG93ZXIuY2hpbGxCYXJCZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBmbG93ZXIuY2hpbGxCYXJGaWxsLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3Qgc3BlYyA9IFBPTExJTkFUT1JfU1BFQ1Nbc3BlY2llc107XG4gICAgZmxvd2VyLnNwcml0ZS5zZXRUZXh0dXJlKHNwZWMuZmxvd2VyS2V5KTtcbiAgICBmbG93ZXIuc3ByaXRlLnNldFNjYWxlKHRoaXMuc3ByaXRlU2NhbGUgKiAwLjIpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBmbG93ZXIuc3ByaXRlLFxuICAgICAgc2NhbGU6IHRoaXMuc3ByaXRlU2NhbGUsXG4gICAgICBkdXJhdGlvbjogMzIwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICBjb25zdCBoYWxvQ29sb3IgPSByb2xlID09PSAnYW50aGVyJyA/IDB4ZjZjNDQ1IDogMHg3M2UyYTc7XG4gICAgY29uc3QgcGlsbENvbG9yID0gcm9sZSA9PT0gJ2FudGhlcicgPyAweDZiNDcwYyA6IDB4MTY1MjM2O1xuICAgIGZsb3dlci5oYWxvLnNldEZpbGxTdHlsZShoYWxvQ29sb3IsIDAuMjQpLnNldFN0cm9rZVN0eWxlKDIuNSwgaGFsb0NvbG9yLCAwLjg1KTtcbiAgICBmbG93ZXIucm9sZVBpbGxCZy5zZXRGaWxsU3R5bGUocGlsbENvbG9yLCAwLjkyKS5zZXRTdHJva2VTdHlsZSgxLjUsIGhhbG9Db2xvcikuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICBmbG93ZXIucm9sZVBpbGxUZXh0LnNldFRleHQocm9sZSA9PT0gJ2FudGhlcicgPyAnQU5USEVSJyA6ICdTVElHTUEnKS5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBvbGxpbmF0b3Ioa2luZDogUG9sbGluYXRvcktpbmQsIG54OiBudW1iZXIsIG55OiBudW1iZXIpOiBQb2xsaW5hdG9yRW50aXR5IHtcbiAgICBjb25zdCB4ID0gdGhpcy5wbGF5UmVjdC54ICsgbnggKiB0aGlzLnBsYXlSZWN0LndpZHRoO1xuICAgIGNvbnN0IHkgPSB0aGlzLnBsYXlSZWN0LnkgKyBueSAqIHRoaXMucGxheVJlY3QuaGVpZ2h0O1xuICAgIGNvbnN0IHNwZWMgPSBQT0xMSU5BVE9SX1NQRUNTW2tpbmRdO1xuXG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpLnNldERlcHRoKDMwKTtcbiAgICBjb25zdCBzZWxlY3RSaW5nID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoMCwgMCwgMzgsIHNwZWMuYWNjZW50Q29sb3IsIDAuMTYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhmZmYzYTgsIDEpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgY29uc3QgcG9sbGVuQXVyYSA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKDAsIDAsIDMyLCAweGY2YzQ0NSwgMC4zNClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGZmZTk3ZCwgMC45NSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBzcGVjLnNwcml0ZUtleSkuc2V0U2NhbGUodGhpcy5zcHJpdGVTY2FsZSAqIDAuOTIpO1xuICAgIGNvbnN0IHBvbGxlbkJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoMTgsIDE2LCA5LCAweGZmZDUzZCwgMSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDYxNDAwOClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnRhaW5lci5hZGQoW3NlbGVjdFJpbmcsIHBvbGxlbkF1cmEsIHNwcml0ZSwgcG9sbGVuQmFkZ2VdKTtcblxuICAgIGNvbnN0IHA6IFBvbGxpbmF0b3JFbnRpdHkgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgIGtpbmQsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIGhvbWVYOiB4LFxuICAgICAgaG9tZVk6IHksXG4gICAgICBjb250YWluZXIsXG4gICAgICBzZWxlY3RSaW5nLFxuICAgICAgcG9sbGVuQXVyYSxcbiAgICAgIHNwcml0ZSxcbiAgICAgIHBvbGxlbkJhZGdlLFxuICAgICAgY2FycnlpbmdQb2xsZW46IG51bGwsXG4gICAgICBxdWV1ZTogW10sXG4gICAgICBzdGF0ZTogJ2lkbGUnLFxuICAgICAgdmlzaXRUaW1lcjogMCxcbiAgICAgIGJvYlBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICBhY3RpdmU6IHRydWUsXG4gICAgfTtcbiAgICB0aGlzLnBvbGxpbmF0b3JzLnB1c2gocCk7XG4gICAgcmV0dXJuIHA7XG4gIH1cblxuICBwcml2YXRlIHN5bmNQb2xsaW5hdG9yUGhhc2VWaXNpYmlsaXR5KGlzVGl0bGVQcmV2aWV3OiBib29sZWFuKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucG9sbGluYXRvcnMpIHtcbiAgICAgIGNvbnN0IHNwZWMgPSBQT0xMSU5BVE9SX1NQRUNTW3Aua2luZF07XG4gICAgICBjb25zdCBhbGxvd2VkQnlQaGFzZSA9XG4gICAgICAgIHNwZWMuYWN0aXZlUGhhc2VzLmluY2x1ZGVzKHRoaXMucGhhc2UpIHx8XG4gICAgICAgICh0aGlzLm5vY3R1cm5hbENhbGxlZEVhcmx5ICYmIChwLmtpbmQgPT09ICdtb3RoJyB8fCBwLmtpbmQgPT09ICdiYXQnKSk7XG4gICAgICBwLmFjdGl2ZSA9IGlzVGl0bGVQcmV2aWV3ID8gcC5raW5kID09PSAnYmVlJyB8fCBwLmtpbmQgPT09ICdodW1taW5nYmlyZCcgOiBhbGxvd2VkQnlQaGFzZTtcbiAgICAgIHAuY29udGFpbmVyLnNldFZpc2libGUocC5hY3RpdmUpO1xuICAgICAgaWYgKCFwLmFjdGl2ZSkge1xuICAgICAgICBwLnF1ZXVlID0gW107XG4gICAgICAgIHAuc3RhdGUgPSAnaWRsZSc7XG4gICAgICAgIGlmICh0aGlzLnNlbGVjdGVkUG9sbGluYXRvcklkID09PSBwLmlkKSB0aGlzLnNlbGVjdGVkUG9sbGluYXRvcklkID0gbnVsbDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dHMoKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlclggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLnBvaW50ZXJZID0gcG9pbnRlci55O1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuaGFuZGxlV29ybGRQb2ludGVyRG93bihwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyWCA9IHBvaW50ZXIueDtcbiAgICAgIHRoaXMucG9pbnRlclkgPSBwb2ludGVyLnk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuZHJhZ2dpbmdQb2xsaW5hdG9ySWQgIT09IG51bGwpIHtcbiAgICAgICAgY29uc3QgaGl0Rmxvd2VyID0gdGhpcy5maW5kRmxvd2VyQXQocG9pbnRlci54LCBwb2ludGVyLnksIDU4KTtcbiAgICAgICAgaWYgKGhpdEZsb3dlciAmJiBoaXRGbG93ZXIucm9sZSAhPT0gJ2ZydWl0aW5nJykge1xuICAgICAgICAgIGNvbnN0IGxhc3QgPSB0aGlzLmRyYWdXYXlwb2ludHNbdGhpcy5kcmFnV2F5cG9pbnRzLmxlbmd0aCAtIDFdO1xuICAgICAgICAgIGlmIChsYXN0ICE9PSBoaXRGbG93ZXIuaWQgJiYgdGhpcy5kcmFnV2F5cG9pbnRzLmxlbmd0aCA8IDMpIHtcbiAgICAgICAgICAgIHRoaXMuZHJhZ1dheXBvaW50cy5wdXNoKGhpdEZsb3dlci5pZCk7XG4gICAgICAgICAgICBoYXB0aWNUYXAoOCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5kcmFnZ2luZ1BvbGxpbmF0b3JJZCAhPT0gbnVsbCkge1xuICAgICAgICBjb25zdCBwID0gdGhpcy5wb2xsaW5hdG9ycy5maW5kKChlKSA9PiBlLmlkID09PSB0aGlzLmRyYWdnaW5nUG9sbGluYXRvcklkKTtcbiAgICAgICAgY29uc3QgZW5kRmxvd2VyID0gdGhpcy5maW5kRmxvd2VyQXQocG9pbnRlci54LCBwb2ludGVyLnksIDYyKTtcbiAgICAgICAgaWYgKGVuZEZsb3dlciAmJiBlbmRGbG93ZXIucm9sZSAhPT0gJ2ZydWl0aW5nJykge1xuICAgICAgICAgIGNvbnN0IGxhc3QgPSB0aGlzLmRyYWdXYXlwb2ludHNbdGhpcy5kcmFnV2F5cG9pbnRzLmxlbmd0aCAtIDFdO1xuICAgICAgICAgIGlmIChsYXN0ICE9PSBlbmRGbG93ZXIuaWQpIHtcbiAgICAgICAgICAgIHRoaXMuZHJhZ1dheXBvaW50cy5wdXNoKGVuZEZsb3dlci5pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChwICYmIHRoaXMuZHJhZ1dheXBvaW50cy5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgdGhpcy5kaXNwYXRjaFBvbGxpbmF0b3IocCwgWy4uLnRoaXMuZHJhZ1dheXBvaW50c10pO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdQb2xsaW5hdG9ySWQgPSBudWxsO1xuICAgICAgICB0aGlzLmRyYWdXYXlwb2ludHMgPSBbXTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGV2LmNvZGUgPT09ICdTcGFjZScgfHwgZXYuY29kZSA9PT0gJ0VudGVyJykpIHtcbiAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKGV2LmtleSA9PT0gJzEnKSB0aGlzLnNlbGVjdFRvb2woJ2d1aWRlJyk7XG4gICAgICBlbHNlIGlmIChldi5rZXkgPT09ICcyJykgdGhpcy5zZWxlY3RUb29sKCdnbGFzcycpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnMycpIHRoaXMuc2VsZWN0VG9vbCgnc2hydWInKTtcbiAgICAgIGVsc2UgaWYgKGV2LmtleSA9PT0gJzQnKSB0aGlzLnNlbGVjdFRvb2woJ2xhZHlidWcnKTtcbiAgICAgIGVsc2UgaWYgKGV2LmtleSA9PT0gJzUnKSB0aGlzLnNlbGVjdFRvb2woJ3RyYXAnKTtcbiAgICAgIGVsc2UgaWYgKGV2LmtleSA9PT0gJzYnKSB0aGlzLnNlbGVjdFRvb2woJ3Ntb2tlaG9ybicpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnbScgfHwgZXYua2V5ID09PSAnTScpIHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5zYXZlZC5tdXRlZCA9IG11dGVkO1xuICAgICAgICB2b2lkIHNhdmVQcm9ncmVzcyh0aGlzLnNhdmVkKTtcbiAgICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICB0aGlzLnF1aWNrTWF0Y2hEaXNwYXRjaCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVXb3JsZFBvaW50ZXJEb3duKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gSWdub3JlIGNsaWNrcyBpbiB0aGUgSFVEIGJhcnNcbiAgICBpZiAoeSA8IDc2IHx8IHkgPiB0aGlzLnNjYWxlLmhlaWdodCAtIDgyKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5hY3RpdmVUb29sID09PSAnZ2xhc3MnKSB7XG4gICAgICBjb25zdCBmID0gdGhpcy5maW5kRmxvd2VyQXQoeCwgeSwgNzApO1xuICAgICAgaWYgKGYpIHtcbiAgICAgICAgdGhpcy5hcHBseUdsYXNzUGFuZShmKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2hvd0Jhbm5lcignVGFwIGFueSBmbG93ZXIgYmVkIHRvIHJvbGwgYSBwcm90ZWN0aXZlIGdsYXNzIHBhbmUgb3ZlciBpdC4nLCAyLjIpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmFjdGl2ZVRvb2wgPT09ICdzaHJ1YicpIHtcbiAgICAgIHRoaXMudHJ5UGxhbnRTaHJ1Yk5lYXIoeCwgeSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYWN0aXZlVG9vbCA9PT0gJ2xhZHlidWcnKSB7XG4gICAgICB0aGlzLnJlbGVhc2VMYWR5YnVncyh4LCB5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVUb29sID09PSAndHJhcCcpIHtcbiAgICAgIHRoaXMucGxhY2VBbWJlclRyYXAoeCwgeSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYWN0aXZlVG9vbCA9PT0gJ3Ntb2tlaG9ybicpIHtcbiAgICAgIHRoaXMuYmxvd1Ntb2tlaG9ybih4LCB5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBEZWZhdWx0ICdndWlkZScgdG9vbDogZHJhZyBwb2xsaW5hdG9yIE9SIHRhcCBwb2xsaW5hdG9yIC0+IHRhcCBmbG93ZXIgT1IgZGlyZWN0LXRhcCBmbG93ZXJcbiAgICBjb25zdCBoaXRQID0gdGhpcy5maW5kUG9sbGluYXRvckF0KHgsIHksIDU0KTtcbiAgICBpZiAoaGl0UCkge1xuICAgICAgdGhpcy5zZWxlY3RlZFBvbGxpbmF0b3JJZCA9IGhpdFAuaWQ7XG4gICAgICB0aGlzLmRyYWdnaW5nUG9sbGluYXRvcklkID0gaGl0UC5pZDtcbiAgICAgIHRoaXMuZHJhZ1dheXBvaW50cyA9IFtdO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfY2xpY2snLCAwLjM1LCAxLjE1KTtcbiAgICAgIGhhcHRpY1RhcCgxMCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgaGl0Rmxvd2VyID0gdGhpcy5maW5kRmxvd2VyQXQoeCwgeSwgNjIpO1xuICAgIGlmIChoaXRGbG93ZXIgJiYgaGl0Rmxvd2VyLnJvbGUgIT09ICdmcnVpdGluZycpIHtcbiAgICAgIGxldCBjaG9zZW4gPSB0aGlzLnBvbGxpbmF0b3JzLmZpbmQoKHApID0+IHAuYWN0aXZlICYmIHAuaWQgPT09IHRoaXMuc2VsZWN0ZWRQb2xsaW5hdG9ySWQpO1xuICAgICAgaWYgKCFjaG9zZW4pIHtcbiAgICAgICAgLy8gU21hcnQgYXV0by1kaXNwYXRjaCBmb3IgZWZmb3J0bGVzcyBvbmUtdGh1bWIgbW9iaWxlICYgcXVpY2sgZGVza3RvcCBwbGF5XG4gICAgICAgIGNob3NlbiA9IHRoaXMucGlja0Jlc3RQb2xsaW5hdG9yRm9yRmxvd2VyKGhpdEZsb3dlcik7XG4gICAgICB9XG4gICAgICBpZiAoY2hvc2VuKSB7XG4gICAgICAgIHRoaXMuZGlzcGF0Y2hQb2xsaW5hdG9yKGNob3NlbiwgW2hpdEZsb3dlci5pZF0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgc3BlYyA9IFBPTExJTkFUT1JfU1BFQ1NbaGl0Rmxvd2VyLnNwZWNpZXNdO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9udWRnZScsIDAuNCk7XG4gICAgICAgIHRoaXMuc2hvd0Jhbm5lcihgJHtzcGVjLmZsb3dlck5hbWV9IGF0dHJhY3RzICR7c3BlYy5sYWJlbH1zICgke3NwZWMuYWN0aXZlUGhhc2VzLmpvaW4oJy8nKX0pLmAsIDMuMik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwaWNrQmVzdFBvbGxpbmF0b3JGb3JGbG93ZXIoZmxvd2VyOiBGbG93ZXJFbnRpdHkpOiBQb2xsaW5hdG9yRW50aXR5IHwgdW5kZWZpbmVkIHtcbiAgICBjb25zdCBtYXRjaGluZyA9IHRoaXMucG9sbGluYXRvcnMuZmlsdGVyKChwKSA9PiBwLmFjdGl2ZSAmJiBwLmtpbmQgPT09IGZsb3dlci5zcGVjaWVzKTtcbiAgICBpZiAobWF0Y2hpbmcubGVuZ3RoID09PSAwKSByZXR1cm4gdW5kZWZpbmVkO1xuXG4gICAgaWYgKGZsb3dlci5yb2xlID09PSAnc3RpZ21hJykge1xuICAgICAgY29uc3Qgd2l0aFBvbGxlbiA9IG1hdGNoaW5nLmZpbHRlcigocCkgPT4gcC5jYXJyeWluZ1BvbGxlbiA9PT0gZmxvd2VyLnNwZWNpZXMpO1xuICAgICAgaWYgKHdpdGhQb2xsZW4ubGVuZ3RoID4gMCkge1xuICAgICAgICByZXR1cm4gd2l0aFBvbGxlbi5zb3J0KFxuICAgICAgICAgIChhLCBiKSA9PiBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGEueCwgYS55LCBmbG93ZXIueCwgZmxvd2VyLnkpIC0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihiLngsIGIueSwgZmxvd2VyLngsIGZsb3dlci55KVxuICAgICAgICApWzBdO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoZmxvd2VyLnJvbGUgPT09ICdhbnRoZXInKSB7XG4gICAgICBjb25zdCBlbXB0eSA9IG1hdGNoaW5nLmZpbHRlcigocCkgPT4gcC5jYXJyeWluZ1BvbGxlbiA9PT0gbnVsbCk7XG4gICAgICBpZiAoZW1wdHkubGVuZ3RoID4gMCkge1xuICAgICAgICByZXR1cm4gZW1wdHkuc29ydChcbiAgICAgICAgICAoYSwgYikgPT4gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihhLngsIGEueSwgZmxvd2VyLngsIGZsb3dlci55KSAtIFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oYi54LCBiLnksIGZsb3dlci54LCBmbG93ZXIueSlcbiAgICAgICAgKVswXTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gbWF0Y2hpbmcuc29ydChcbiAgICAgIChhLCBiKSA9PiBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGEueCwgYS55LCBmbG93ZXIueCwgZmxvd2VyLnkpIC0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihiLngsIGIueSwgZmxvd2VyLngsIGZsb3dlci55KVxuICAgIClbMF07XG4gIH1cblxuICBwcml2YXRlIHF1aWNrTWF0Y2hEaXNwYXRjaCgpOiB2b2lkIHtcbiAgICAvLyBIZWxwZnVsIFNwYWNlYmFyIHNob3J0Y3V0OiBzZW5kcyBhbiBpZGxlIGFjdGl2ZSBwb2xsaW5hdG9yIHRvIGEgbWF0Y2hpbmcgQW50aGVyIC0+IFN0aWdtYSBwYWlyXG4gICAgY29uc3QgaWRsZVAgPSB0aGlzLnBvbGxpbmF0b3JzLmZpbmQoKHApID0+IHAuYWN0aXZlICYmIHAuc3RhdGUgPT09ICdpZGxlJyk7XG4gICAgaWYgKCFpZGxlUCkgcmV0dXJuO1xuICAgIGNvbnN0IHN0aWdtYSA9IHRoaXMuZmxvd2Vycy5maW5kKChmKSA9PiBmLnNwZWNpZXMgPT09IGlkbGVQLmtpbmQgJiYgZi5yb2xlID09PSAnc3RpZ21hJyk7XG4gICAgY29uc3QgYW50aGVyID0gdGhpcy5mbG93ZXJzLmZpbmQoKGYpID0+IGYuc3BlY2llcyA9PT0gaWRsZVAua2luZCAmJiBmLnJvbGUgPT09ICdhbnRoZXInKTtcbiAgICBpZiAoaWRsZVAuY2FycnlpbmdQb2xsZW4gPT09IGlkbGVQLmtpbmQgJiYgc3RpZ21hKSB7XG4gICAgICB0aGlzLmRpc3BhdGNoUG9sbGluYXRvcihpZGxlUCwgW3N0aWdtYS5pZF0pO1xuICAgIH0gZWxzZSBpZiAoYW50aGVyICYmIHN0aWdtYSkge1xuICAgICAgdGhpcy5kaXNwYXRjaFBvbGxpbmF0b3IoaWRsZVAsIFthbnRoZXIuaWQsIHN0aWdtYS5pZF0pO1xuICAgIH0gZWxzZSBpZiAoYW50aGVyKSB7XG4gICAgICB0aGlzLmRpc3BhdGNoUG9sbGluYXRvcihpZGxlUCwgW2FudGhlci5pZF0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZGlzcGF0Y2hQb2xsaW5hdG9yKHA6IFBvbGxpbmF0b3JFbnRpdHksIGZsb3dlcklkczogbnVtYmVyW10pOiB2b2lkIHtcbiAgICBwLnF1ZXVlID0gZmxvd2VySWRzO1xuICAgIHAuc3RhdGUgPSAnZmx5aW5nJztcbiAgICB0aGlzLnNlbGVjdGVkUG9sbGluYXRvcklkID0gcC5pZDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9jbGljaycsIDAuMzUsIDEuMjUpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFRvb2wodG9vbDogVG9vbEtpbmQpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZVRvb2wgPSB0b29sO1xuICAgIHRoaXMuZHJhZ2dpbmdQb2xsaW5hdG9ySWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ1dheXBvaW50cyA9IFtdO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X2NsaWNrJywgMC40NSk7XG4gICAgdGhpcy5yZWZyZXNoVG9vbEJ1dHRvbnMoKTtcblxuICAgIGNvbnN0IGhpbnRzOiBSZWNvcmQ8VG9vbEtpbmQsIHN0cmluZz4gPSB7XG4gICAgICBndWlkZTogJ0d1aWRlIFRvb2w6IERyYWcgcG9sbGluYXRvcnMgZnJvbSBBTlRIRVIgdG8gU1RJR01BLCBvciB0YXAgbWF0Y2hpbmcgZmxvd2Vycy4nLFxuICAgICAgZ2xhc3M6ICdSb2xsaW5nIEdsYXNzIFBhbmU6IFRhcCBhIGZsb3dlciB0byBzaGllbGQgaXQgZnJvbSBjaGlsbHkgd2luZHMgYW5kIHJhaW4uJyxcbiAgICAgIHNocnViOiAnTmF0aXZlIFNocnViOiBUYXAgYSBnbG93aW5nIHBlcmltZXRlciBzcG90IG9uIHRoZSBsZWZ0L3JpZ2h0IGVkZ2UgdG8gc2xvdyBzdG9ybXMuJyxcbiAgICAgIGxhZHlidWc6ICdCZW5lZmljaWFsIExhZHlidWdzOiBUYXAgYW55d2hlcmUgaW4gdGhlIG1lYWRvdyB0byByZWxlYXNlIGFwaGlkLWNoYXNpbmcgbGFkeWJ1Z3MhJyxcbiAgICAgIHRyYXA6ICdBbWJlciBOZWN0YXIgVHJhcDogUGxhY2Ugb24gdGhlIG1lYWRvdyB0byBzbG93IGFuZCBjYXRjaCBjcmF3bGluZyBiZWV0bGVzLicsXG4gICAgICBzbW9rZWhvcm46ICdIZXJiYWwgU21va2Vob3JuOiBUYXAgbmVhciBwZXN0cyB0byBibG93IGEgZ2VudGxlIHB1ZmYgdGhhdCBzaG9vcyB0aGVtIGF3YXkuJyxcbiAgICB9O1xuICAgIHRoaXMuc2hvd0Jhbm5lcihoaW50c1t0b29sXSwgMy4yKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlHbGFzc1BhbmUoZmxvd2VyOiBGbG93ZXJFbnRpdHkpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50b29sQ29vbGRvd25zLmdsYXNzID4gMCkgcmV0dXJuO1xuICAgIGNvbnN0IGR1cmF0aW9uID0gdGhpcy51bmxvY2tlZEJsdWVwcmludHMuaGFzKCd3YXJtX3JhaWxzJykgPyAyMSA6IDE0O1xuICAgIGZsb3dlci5nbGFzc1RpbWVyID0gZHVyYXRpb247XG4gICAgZmxvd2VyLmdsYXNzUGFuZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIGZsb3dlci5nbGFzc0dsaW50LnNldFZpc2libGUodHJ1ZSk7XG4gICAgZmxvd2VyLmNoaWxsTWV0ZXIgPSBNYXRoLm1heCgwLCBmbG93ZXIuY2hpbGxNZXRlciAtIDM1KTtcbiAgICB0aGlzLnRvb2xDb29sZG93bnMuZ2xhc3MgPSAyLjA7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfZ2xhc3MnLCAwLjU1KTtcbiAgICBoYXB0aWNUYXAoMTIpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoZmxvd2VyLngsIGZsb3dlci55IC0gMzYsICdHbGFzcyBTaGllbGQhJywgJyNiZmU4ZmYnKTtcbiAgICB0aGlzLmFjdGl2ZVRvb2wgPSAnZ3VpZGUnO1xuICAgIHRoaXMucmVmcmVzaFRvb2xCdXR0b25zKCk7XG4gIH1cblxuICBwcml2YXRlIHRyeVBsYW50U2hydWJOZWFyKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudG9vbENvb2xkb3ducy5zaHJ1YiA+IDApIHJldHVybjtcbiAgICBsZXQgYmVzdElkeCA9IC0xO1xuICAgIGxldCBiZXN0RGlzdCA9IDExMDtcbiAgICBTSFJVQl9TTE9UUy5mb3JFYWNoKChzbG90LCBpZHgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNocnVicy5zb21lKChzKSA9PiBzLnNsb3RJbmRleCA9PT0gaWR4KSkgcmV0dXJuO1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLnBsYXlSZWN0LnggKyBzbG90Lm54ICogdGhpcy5wbGF5UmVjdC53aWR0aDtcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy5wbGF5UmVjdC55ICsgc2xvdC5ueSAqIHRoaXMucGxheVJlY3QuaGVpZ2h0O1xuICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oeCwgeSwgc3gsIHN5KTtcbiAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0SWR4ID0gaWR4O1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgaWYgKGJlc3RJZHggPT09IC0xKSB7XG4gICAgICAvLyBQaWNrIGFueSBvcGVuIHBlcmltZXRlciBzbG90IGlmIHVzZXIgdGFwcGVkIG5lYXIgYW4gZWRnZVxuICAgICAgYmVzdElkeCA9IFNIUlVCX1NMT1RTLmZpbmRJbmRleCgoXywgaWR4KSA9PiAhdGhpcy5zaHJ1YnMuc29tZSgocykgPT4gcy5zbG90SW5kZXggPT09IGlkeCkpO1xuICAgIH1cblxuICAgIGlmIChiZXN0SWR4ID09PSAtMSkge1xuICAgICAgdGhpcy5zaG93QmFubmVyKCdQZXJpbWV0ZXIgaGVkZ2Vyb3cgaXMgZnVsbCEgWW91ciB3aW5kYnJlYWsgaXMgYXQgbWF4IHN0cmVuZ3RoLicsIDIuNSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5wbGFudFNocnViQXRTbG90KGJlc3RJZHgsIGZhbHNlKTtcbiAgICB0aGlzLnRvb2xDb29sZG93bnMuc2hydWIgPSA0LjU7XG4gICAgdGhpcy5hY3RpdmVUb29sID0gJ2d1aWRlJztcbiAgICB0aGlzLnJlZnJlc2hUb29sQnV0dG9ucygpO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGFudFNocnViQXRTbG90KHNsb3RJbmRleDogbnVtYmVyLCBzaWxlbnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaHJ1YnMuc29tZSgocykgPT4gcy5zbG90SW5kZXggPT09IHNsb3RJbmRleCkpIHJldHVybjtcbiAgICBjb25zdCBzbG90ID0gU0hSVUJfU0xPVFNbc2xvdEluZGV4XTtcbiAgICBjb25zdCB4ID0gdGhpcy5wbGF5UmVjdC54ICsgc2xvdC5ueCAqIHRoaXMucGxheVJlY3Qud2lkdGg7XG4gICAgY29uc3QgeSA9IHRoaXMucGxheVJlY3QueSArIHNsb3QubnkgKiB0aGlzLnBsYXlSZWN0LmhlaWdodDtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCAnc2hydWInKS5zZXREZXB0aCgxNCkuc2V0U2NhbGUodGhpcy5zcHJpdGVTY2FsZSAqIDAuOTUpO1xuICAgIHRoaXMuc2hydWJzLnB1c2goeyBzbG90SW5kZXgsIG54OiBzbG90Lm54LCBueTogc2xvdC5ueSwgeCwgeSwgc3ByaXRlIH0pO1xuICAgIGlmICghc2lsZW50KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9mZXJ0aWxpemUnLCAwLjQsIDAuOSk7XG4gICAgICBoYXB0aWNUYXAoMTQpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh4LCB5IC0gMzYsICdXaW5kYnJlYWsgKzE1JScsICcjYThmMGE0Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWxlYXNlTGFkeWJ1Z3MoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50b29sQ29vbGRvd25zLmxhZHlidWcgPiAwKSByZXR1cm47XG4gICAgdGhpcy50b29sQ29vbGRvd25zLmxhZHlidWcgPSA1LjU7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfbGFkeWJ1ZycsIDAuNik7XG4gICAgaGFwdGljVGFwKDEyKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoaSAvIDMpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBseCA9IHggKyBNYXRoLmNvcyhhbmcpICogMjQ7XG4gICAgICBjb25zdCBseSA9IHkgKyBNYXRoLnNpbihhbmcpICogMjQ7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShseCwgbHksICdsYWR5YnVnJykuc2V0RGVwdGgoMzIpLnNldFNjYWxlKHRoaXMuc3ByaXRlU2NhbGUgKiAwLjYyKTtcbiAgICAgIHRoaXMubGFkeWJ1Z3MucHVzaCh7IHg6IGx4LCB5OiBseSwgc3ByaXRlLCB0YXJnZXRQZXN0SWQ6IG51bGwsIGxpZmU6IDEyIH0pO1xuICAgIH1cbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHgsIHkgLSAyOCwgJ0xhZHlidWdzIEF3YXkhJywgJyNmZjliOTQnKTtcbiAgICB0aGlzLmFjdGl2ZVRvb2wgPSAnZ3VpZGUnO1xuICAgIHRoaXMucmVmcmVzaFRvb2xCdXR0b25zKCk7XG4gIH1cblxuICBwcml2YXRlIHBsYWNlQW1iZXJUcmFwKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudG9vbENvb2xkb3ducy50cmFwID4gMCkgcmV0dXJuO1xuICAgIHRoaXMudG9vbENvb2xkb3ducy50cmFwID0gNi4wO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3BvbGxlbicsIDAuNSwgMC44KTtcbiAgICBoYXB0aWNUYXAoMTIpO1xuXG4gICAgY29uc3QgZ2xvdyA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCA0MiwgMHhmNmI1M2IsIDAuMjIpLnNldERlcHRoKDEyKTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCAnYW1iZXJfdHJhcCcpLnNldERlcHRoKDEzKS5zZXRTY2FsZSh0aGlzLnNwcml0ZVNjYWxlICogMC43OCk7XG4gICAgdGhpcy50cmFwcy5wdXNoKHsgeCwgeSwgc3ByaXRlLCBnbG93LCBsaWZlOiAyMiB9KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHgsIHkgLSAyOCwgJ0FtYmVyIFRyYXAgU2V0IScsICcjZmZkODc1Jyk7XG4gICAgdGhpcy5hY3RpdmVUb29sID0gJ2d1aWRlJztcbiAgICB0aGlzLnJlZnJlc2hUb29sQnV0dG9ucygpO1xuICB9XG5cbiAgcHJpdmF0ZSBibG93U21va2Vob3JuKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudG9vbENvb2xkb3ducy5zbW9rZWhvcm4gPiAwKSByZXR1cm47XG4gICAgdGhpcy50b29sQ29vbGRvd25zLnNtb2tlaG9ybiA9IDQuNTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9zbW9rZScsIDAuNjUpO1xuICAgIGhhcHRpY1RhcCgxNSk7XG5cbiAgICAvLyBWaXN1YWwgaGVyYmFsIHNtb2tlIHB1ZmZzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMDsgaSsrKSB7XG4gICAgICBjb25zdCBwdWZmID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0yMCwgMjApLCB5ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMjAsIDIwKSwgJ3Ntb2tlX3B1ZmYnKVxuICAgICAgICAuc2V0RGVwdGgoMzkpXG4gICAgICAgIC5zZXRTY2FsZSgwLjcpXG4gICAgICAgIC5zZXRBbHBoYSgwLjc1KTtcbiAgICAgIGNvbnN0IGFuZyA9IChpIC8gMTApICogTWF0aC5QSSAqIDI7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBwdWZmLFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nKSAqIDk1LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nKSAqIDk1LFxuICAgICAgICBzY2FsZTogMi4zLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDc1MCxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcHVmZi5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBEaXNvcmllbnQgYW5kIGdlbnRseSBzaG9vIGF3YXkgcGVzdHMgaW4gcmFkaXVzXG4gICAgbGV0IGFmZmVjdGVkID0gMDtcbiAgICBmb3IgKGNvbnN0IHBlc3Qgb2YgdGhpcy5wZXN0cykge1xuICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oeCwgeSwgcGVzdC54LCBwZXN0LnkpO1xuICAgICAgaWYgKGQgPCAxNTUpIHtcbiAgICAgICAgcGVzdC5jb25mdXNlZFRpbWVyID0gNC41O1xuICAgICAgICBpZiAocGVzdC50YXJnZXRGbG93ZXJJZCAhPT0gbnVsbCkge1xuICAgICAgICAgIGNvbnN0IGZsID0gdGhpcy5mbG93ZXJzLmZpbmQoKGYpID0+IGYuaWQgPT09IHBlc3QudGFyZ2V0Rmxvd2VySWQpO1xuICAgICAgICAgIGlmIChmbCAmJiBmbC5wZXN0QXR0YWNoZWQgPT09IHBlc3QuaWQpIGZsLnBlc3RBdHRhY2hlZCA9IG51bGw7XG4gICAgICAgICAgcGVzdC50YXJnZXRGbG93ZXJJZCA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXdheUFuZ2xlID0gTWF0aC5hdGFuMihwZXN0LnkgLSB5LCBwZXN0LnggLSB4KTtcbiAgICAgICAgcGVzdC52eCA9IE1hdGguY29zKGF3YXlBbmdsZSkgKiAxNDU7XG4gICAgICAgIHBlc3QudnkgPSBNYXRoLnNpbihhd2F5QW5nbGUpICogMTQ1O1xuICAgICAgICBhZmZlY3RlZCsrO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHgsIHkgLSAzNCwgYWZmZWN0ZWQgPiAwID8gYEhlcmJhbCBQdWZmISAoJHthZmZlY3RlZH0gc2hvb2VkKWAgOiAnSGVyYmFsIE1pc3QhJywgJyNkOGY1ZDYnKTtcbiAgICB0aGlzLmFjdGl2ZVRvb2wgPSAnZ3VpZGUnO1xuICAgIHRoaXMucmVmcmVzaFRvb2xCdXR0b25zKCk7XG4gIH1cblxuICBwcml2YXRlIGNhbGxOb2N0dXJuYWxFYXJseSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5ub2N0dXJuYWxDYWxsZWRFYXJseSkgcmV0dXJuO1xuICAgIHRoaXMubm9jdHVybmFsQ2FsbGVkRWFybHkgPSB0cnVlO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X2Jsb29tJywgMC41NSwgMS4wNSk7XG4gICAgaGFwdGljVGFwKDE4KTtcbiAgICB0aGlzLmxhbnRlcm5CdG5Db250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBFbnN1cmUgbmlnaHQgYmxvb21zIGV4aXN0IHNvIG1vdGhzICYgYmF0cyBjYW4gc2FsdmFnZSByaWdodCBhd2F5XG4gICAgdGhpcy5lbnN1cmVOb2N0dXJuYWxCbG9vbXMoKTtcbiAgICB0aGlzLnN5bmNQb2xsaW5hdG9yUGhhc2VWaXNpYmlsaXR5KGZhbHNlKTtcbiAgICB0aGlzLnNob3dCYW5uZXIoJ0xhbnRlcm5zIGxpdCEgTW90aHMgJiBCYXRzIGFycml2ZWQgZWFybHkgdG8gc2FsdmFnZSBuaWdodCBibG9vbXMhJywgNC4yKTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlTm9jdHVybmFsQmxvb21zKCk6IHZvaWQge1xuICAgIGNvbnN0IG5pZ2h0Rmxvd2VycyA9IHRoaXMuZmxvd2Vycy5maWx0ZXIoKGYpID0+IChmLnNwZWNpZXMgPT09ICdtb3RoJyB8fCBmLnNwZWNpZXMgPT09ICdiYXQnKSAmJiBmLnJvbGUgIT09ICdmcnVpdGluZycpO1xuICAgIGlmIChuaWdodEZsb3dlcnMubGVuZ3RoID49IDQpIHJldHVybjtcblxuICAgIGNvbnN0IGNhbmRpZGF0ZXMgPSB0aGlzLmZsb3dlcnMuZmlsdGVyKChmKSA9PiBmLnJvbGUgIT09ICdmcnVpdGluZycgJiYgZi5zcGVjaWVzICE9PSAnbW90aCcgJiYgZi5zcGVjaWVzICE9PSAnYmF0Jyk7XG4gICAgY29uc3QgdGFyZ2V0czogQXJyYXk8eyBzcGVjaWVzOiBQb2xsaW5hdG9yS2luZDsgcm9sZTogRmxvd2VyUm9sZSB9PiA9IFtcbiAgICAgIHsgc3BlY2llczogJ21vdGgnLCByb2xlOiAnYW50aGVyJyB9LFxuICAgICAgeyBzcGVjaWVzOiAnbW90aCcsIHJvbGU6ICdzdGlnbWEnIH0sXG4gICAgICB7IHNwZWNpZXM6ICdiYXQnLCByb2xlOiAnYW50aGVyJyB9LFxuICAgICAgeyBzcGVjaWVzOiAnYmF0Jywgcm9sZTogJ3N0aWdtYScgfSxcbiAgICBdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgTWF0aC5taW4oY2FuZGlkYXRlcy5sZW5ndGgsIHRhcmdldHMubGVuZ3RoKTsgaSsrKSB7XG4gICAgICB0aGlzLm1vcnBoRmxvd2VyKGNhbmRpZGF0ZXNbaV0sIHRhcmdldHNbaV0uc3BlY2llcywgdGFyZ2V0c1tpXS5yb2xlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUZsb3dlclZpc2l0KHA6IFBvbGxpbmF0b3JFbnRpdHksIGY6IEZsb3dlckVudGl0eSk6IHZvaWQge1xuICAgIGlmIChmLnJvbGUgPT09ICdmcnVpdGluZycpIHJldHVybjtcbiAgICBjb25zdCBwU3BlYyA9IFBPTExJTkFUT1JfU1BFQ1NbcC5raW5kXTtcbiAgICBjb25zdCBmU3BlYyA9IFBPTExJTkFUT1JfU1BFQ1NbZi5zcGVjaWVzXTtcblxuICAgIC8vIDEuIENoZWNrIHNwZWNpZXMgbWF0Y2ggKGNvbG9yIHZpc2lvbiAmIG5lY3RhciBkZXB0aClcbiAgICBpZiAocC5raW5kICE9PSBmLnNwZWNpZXMpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X251ZGdlJywgMC40NSk7XG4gICAgICB0aGlzLmNvbWJvID0gMDtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoZi54LCBmLnkgLSA0MCwgJ01pc21hdGNoIScsICcjZmZjZjkxJyk7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoZlNwZWMuZmFjdCwgMy42KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAyLiBBbnRoZXIgdmlzaXQgLT4gY29sbGVjdCBwb2xsZW5cbiAgICBpZiAoZi5yb2xlID09PSAnYW50aGVyJykge1xuICAgICAgcC5jYXJyeWluZ1BvbGxlbiA9IHAua2luZDtcbiAgICAgIHAucG9sbGVuQXVyYS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgcC5wb2xsZW5CYWRnZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfcG9sbGVuJywgMC42KTtcbiAgICAgIGhhcHRpY1RhcCgxMCk7XG4gICAgICB0aGlzLnNwYXduUG9sbGVuQnVyc3QoZi54LCBmLnksIDB4ZmZlMTY5LCAxMCk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGYueCwgZi55IC0gNDAsICcrUG9sbGVuIScsICcjZmZlNTdhJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMy4gU3RpZ21hIHZpc2l0IC0+IG11c3QgaGF2ZSBwb2xsZW4gZnJvbSBtYXRjaGluZyBBbnRoZXIhXG4gICAgaWYgKGYucm9sZSA9PT0gJ3N0aWdtYScpIHtcbiAgICAgIGlmIChwLmNhcnJ5aW5nUG9sbGVuICE9PSBmLnNwZWNpZXMpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfbnVkZ2UnLCAwLjQ1KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChmLngsIGYueSAtIDQwLCAnVmlzaXQgQU5USEVSIGZpcnN0IScsICcjZmZkZjllJyk7XG4gICAgICAgIHRoaXMuc2hvd0Jhbm5lcihgQnJ1c2ggYSAke3BTcGVjLmZsb3dlck5hbWV9IEFOVEhFUiBmaXJzdCB0byBjb2xsZWN0IGdvbGRlbiBwb2xsZW4hYCwgMy41KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBGZXJ0aWxpemF0aW9uIHN1Y2Nlc3MhXG4gICAgICBwLmNhcnJ5aW5nUG9sbGVuID0gbnVsbDtcbiAgICAgIHAucG9sbGVuQXVyYS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHAucG9sbGVuQmFkZ2Uuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmNvbWJvICs9IDE7XG5cbiAgICAgIGNvbnN0IHJhcmVDaGFuY2UgPSAwLjI0ICsgKHRoaXMudW5sb2NrZWRCbHVlcHJpbnRzLmhhcygnZ29sZGVuX3BvbGxlbicpID8gMC4xNSA6IDApICsgTWF0aC5taW4oMC4xNSwgdGhpcy5jb21ibyAqIDAuMDMpO1xuICAgICAgY29uc3QgaXNSYXJlID0gTWF0aC5yYW5kb20oKSA8IHJhcmVDaGFuY2U7XG5cbiAgICAgIGYucm9sZSA9ICdmcnVpdGluZyc7XG4gICAgICBmLmlzUmFyZUZydWl0ID0gaXNSYXJlO1xuICAgICAgZi5mcnVpdFRpbWVyID0gMy4yO1xuICAgICAgZi5jaGlsbE1ldGVyID0gMDtcbiAgICAgIGYuY2hpbGxCYXJCZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGYuY2hpbGxCYXJGaWxsLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgZi5yb2xlUGlsbEJnLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgZi5yb2xlUGlsbFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBmLmhhbG8uc2V0RmlsbFN0eWxlKGlzUmFyZSA/IDB4ZmZkMWYyIDogMHhmZmUwN2QsIDAuMzIpLnNldFN0cm9rZVN0eWxlKDIuNSwgaXNSYXJlID8gMHhmZmIzZTYgOiAweGZmZDI1NywgMC45KTtcbiAgICAgIGYuc3ByaXRlLnNldFRleHR1cmUoaXNSYXJlID8gJ2ZydWl0X3JhcmUnIDogJ2ZydWl0X29yY2hhcmQnKTtcbiAgICAgIGYuc3ByaXRlLnNldFNjYWxlKHRoaXMuc3ByaXRlU2NhbGUgKiAwLjMpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZi5zcHJpdGUsXG4gICAgICAgIHNjYWxlOiB0aGlzLnNwcml0ZVNjYWxlICogKGlzUmFyZSA/IDEuMDggOiAwLjk4KSxcbiAgICAgICAgZHVyYXRpb246IDQyMCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcblxuICAgICAgdGhpcy5mcnVpdHMgKz0gMTtcbiAgICAgIHRoaXMuZGF5RnJ1aXRzICs9IDE7XG4gICAgICBjb25zdCBwdHMgPSAoaXNSYXJlID8gMjUwIDogMTAwKSArIE1hdGgubWluKDEwMCwgdGhpcy5jb21ibyAqIDE1KTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gcHRzO1xuXG4gICAgICBpZiAoaXNSYXJlKSB7XG4gICAgICAgIHRoaXMucmFyZUZydWl0cyArPSAxO1xuICAgICAgICB0aGlzLmRheVJhcmVGcnVpdHMgKz0gMTtcbiAgICAgICAgdGhpcy5yaWJib25zICs9IDE7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X2Jsb29tJywgMC42NSk7XG4gICAgICAgIGhhcHRpY1RhcCgyMik7XG4gICAgICAgIHRoaXMuc3Bhd25Qb2xsZW5CdXJzdChmLngsIGYueSwgMHhmZmQ2ZjYsIDE4KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChmLngsIGYueSAtIDQ0LCBgUmFyZSBHYWxhIEZydWl0ISArMSBSaWJib25gLCAnI2ZmZTZmZicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfZmVydGlsaXplJywgMC42KTtcbiAgICAgICAgaGFwdGljVGFwKDE0KTtcbiAgICAgICAgdGhpcy5zcGF3blBvbGxlbkJ1cnN0KGYueCwgZi55LCAweGZmZTQ3OCwgMTIpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGYueCwgZi55IC0gNDIsIGBGcnVpdCBHcm93biEgKyR7cHRzfWAsICcjZmZmM2E4Jyk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMucmVmcmVzaEhVRCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBkYXkgZ29hbCByZWFjaGVkIVxuICAgICAgaWYgKHRoaXMuZGF5RnJ1aXRzID49IHRoaXMuZGF5R29hbCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuY29tcGxldGVDdXJyZW50RGF5KCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZUN1cnJlbnREYXkoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnc3VtbWFyeSc7XG4gICAgdGhpcy5yaWJib25zICs9IDE7XG4gICAgdGhpcy5zY29yZSArPSAzMDA7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfYmxvb20nLCAwLjcsIDEuMDUpO1xuXG4gICAgdGhpcy5zYXZlZC5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmVkLmJlc3RTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgdGhpcy5zYXZlZC50b3RhbFJpYmJvbnMgKz0gdGhpcy5kYXlSYXJlRnJ1aXRzICsgMTtcbiAgICB0aGlzLnNhdmVkLmhpZ2hlc3REYXkgPSBNYXRoLm1heCh0aGlzLnNhdmVkLmhpZ2hlc3REYXksIHRoaXMuZGF5KTtcbiAgICB2b2lkIHNhdmVQcm9ncmVzcyh0aGlzLnNhdmVkKTtcblxuICAgIHRoaXMucmVmcmVzaEhVRCgpO1xuICAgIHRoaXMuYnVpbGRTdW1tYXJ5T3JHYW1lT3Zlck92ZXJsYXkoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuc2F2ZWQuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlZC5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHZvaWQgc2F2ZVByb2dyZXNzKHRoaXMuc2F2ZWQpO1xuICAgIHRoaXMucmVmcmVzaEhVRCgpO1xuICAgIHRoaXMuYnVpbGRTdW1tYXJ5T3JHYW1lT3Zlck92ZXJsYXkodHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwcml2YXRlIHNpbXVsYXRlRGV0ZXJtaW5pc3RpYyhzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGNvbnN0IGNvdW50ID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gc3RlcCkpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihzdGVwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBBbHdheXMgYW5pbWF0ZSBhbWJpZW50IG1vdGVzICYgZmxvd2VyIGdlbnRsZSBzd2F5IGV2ZW4gb24gVGl0bGUgc2NyZWVuXG4gICAgdGhpcy51cGRhdGVBbWJpZW50TW90ZXMoZHQpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnVwZGF0ZVRpdGxlQW1iaWVudChkdCk7XG4gICAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMS4gUG9sbCBoYXJkd2FyZSBnYW1lcGFkIGlmIGNvbm5lY3RlZFxuICAgIHRoaXMucG9sbEdhbWVwYWQoZHQpO1xuXG4gICAgLy8gMi4gRGF5LXRvLU5pZ2h0IGNsb2NrICYgcGhhc2UgdHJhbnNpdGlvbnNcbiAgICB0aGlzLmRheUNsb2NrICs9IGR0O1xuICAgIGNvbnN0IHByZXZQaGFzZSA9IHRoaXMucGhhc2U7XG4gICAgY29uc3QgcHJvZ3Jlc3MgPSB0aGlzLmRheUNsb2NrIC8gREFZX0RVUkFUSU9OO1xuICAgIGlmIChwcm9ncmVzcyA8IDAuNDgpIHRoaXMucGhhc2UgPSAnZGF5JztcbiAgICBlbHNlIGlmIChwcm9ncmVzcyA8IDAuNykgdGhpcy5waGFzZSA9ICdkdXNrJztcbiAgICBlbHNlIHRoaXMucGhhc2UgPSAnbmlnaHQnO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgIT09IHByZXZQaGFzZSkge1xuICAgICAgdGhpcy5vblBoYXNlQ2hhbmdlZCh0aGlzLnBoYXNlKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5kYXlDbG9jayA+PSBEQVlfRFVSQVRJT04pIHtcbiAgICAgIC8vIFN1cnZpdmVkIHRoZSBmdWxsIGRheS1uaWdodCBjeWNsZVxuICAgICAgdGhpcy5jb21wbGV0ZUN1cnJlbnREYXkoKTtcbiAgICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDMuIFRvb2wgY29vbGRvd25zICYgYmFubmVyIHRpbWVyXG4gICAgKE9iamVjdC5rZXlzKHRoaXMudG9vbENvb2xkb3ducykgYXMgVG9vbEtpbmRbXSkuZm9yRWFjaCgoaykgPT4ge1xuICAgICAgaWYgKHRoaXMudG9vbENvb2xkb3duc1trXSA+IDApIHtcbiAgICAgICAgdGhpcy50b29sQ29vbGRvd25zW2tdID0gTWF0aC5tYXgoMCwgdGhpcy50b29sQ29vbGRvd25zW2tdIC0gZHQpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMucmVmcmVzaFRvb2xCdXR0b25zKCk7XG5cbiAgICBpZiAodGhpcy5iYW5uZXJUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuYmFubmVyVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5iYW5uZXJUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYmFubmVyQmcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMuYmFubmVyVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBXZWF0aGVyIC8gQ2hpbGx5IFdpbmQgJiBTdG9ybSBsaWZlY3ljbGVcbiAgICB0aGlzLnVwZGF0ZVdlYXRoZXIoZHQpO1xuXG4gICAgLy8gNS4gRmxvd2VycyAoZnJ1aXRpbmcgcmVzcGF3biwgZ2xhc3MgcGFuZSB0aW1lcnMsIHdpbmQgY2hpbGwpXG4gICAgdGhpcy51cGRhdGVGbG93ZXJzKGR0KTtcblxuICAgIC8vIDYuIFBvbGxpbmF0b3JzIG1vdmVtZW50ICYgdmlzaXRzXG4gICAgdGhpcy51cGRhdGVQb2xsaW5hdG9ycyhkdCk7XG5cbiAgICAvLyA3LiBQZXN0cywgTGFkeWJ1Z3MsIEFtYmVyIFRyYXBzXG4gICAgdGhpcy51cGRhdGVQZXN0c0FuZEhlbHBlcnMoZHQpO1xuXG4gICAgLy8gOC4gVmlzdWFsIG92ZXJsYXlzIChkYXkvZHVzay9uaWdodCB0aW50LCBsYW50ZXJucywgZHJhZyBwYXRoLCBzaHJ1YiBoaW50cylcbiAgICB0aGlzLnJlbmRlckF0bW9zcGhlcmVBbmRHdWlkZXMoKTtcblxuICAgIHRoaXMucmVmcmVzaEhVRCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblBoYXNlQ2hhbmdlZChuZXdQaGFzZTogRGF5UGhhc2UpOiB2b2lkIHtcbiAgICBpZiAobmV3UGhhc2UgPT09ICdkdXNrJykge1xuICAgICAgdGhpcy5lbnN1cmVOb2N0dXJuYWxCbG9vbXMoKTtcbiAgICAgIHRoaXMuc3luY1BvbGxpbmF0b3JQaGFzZVZpc2liaWxpdHkoZmFsc2UpO1xuICAgICAgdGhpcy5zaG93QmFubmVyKCdEdXNrIGZhbGxzISBQYWxlIE1vb25mbG93ZXJzIG9wZW4gZm9yIE1vdGhzIFx1MjAxNCB3YXRjaCBmb3IgY2hpbGx5IGJyZWV6ZXMhJywgNC4yKTtcbiAgICB9IGVsc2UgaWYgKG5ld1BoYXNlID09PSAnbmlnaHQnKSB7XG4gICAgICB0aGlzLmxhbnRlcm5CdG5Db250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmVuc3VyZU5vY3R1cm5hbEJsb29tcygpO1xuICAgICAgdGhpcy5zeW5jUG9sbGluYXRvclBoYXNlVmlzaWJpbGl0eShmYWxzZSk7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoJ05pZ2h0IExhbnRlcm4gV2FsayEgR3VpZGUgTW90aHMgJiBCYXRzIGJldHdlZW4gcGFsZSBuaWdodCBibG9zc29tcyEnLCA0LjIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlV2VhdGhlcihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2hydWJGYWN0b3IgPSBNYXRoLm1heCgwLjI1LCAxIC0gdGhpcy5zaHJ1YnMubGVuZ3RoICogMC4xNCk7XG5cbiAgICBpZiAoIXRoaXMuc3Rvcm1XYXJuaW5nICYmICF0aGlzLnN0b3JtQWN0aXZlKSB7XG4gICAgICB0aGlzLnN0b3JtQ29vbGRvd24gLT0gZHQgKiBzaHJ1YkZhY3RvcjtcbiAgICAgIGlmICh0aGlzLnN0b3JtQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLnN0b3JtV2FybmluZyA9IHRydWU7XG4gICAgICAgIHRoaXMuc3Rvcm1UaW1lciA9IDYuMDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfd2luZCcsIDAuNDUpO1xuICAgICAgICB0aGlzLnNob3dCYW5uZXIoJ0NoaWxseSB3aW5kIGZyb250IGFwcHJvYWNoaW5nISBQdWxsIEdsYXNzIFBhbmVzIG9yIENhbGwgTmlnaHQgTW90aHMgZWFybHkhJywgNC41KTtcbiAgICAgICAgaWYgKCF0aGlzLm5vY3R1cm5hbENhbGxlZEVhcmx5ICYmIHRoaXMucGhhc2UgIT09ICduaWdodCcpIHtcbiAgICAgICAgICB0aGlzLmxhbnRlcm5CdG5Db250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zdG9ybVdhcm5pbmcpIHtcbiAgICAgIHRoaXMuc3Rvcm1UaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnN0b3JtVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnN0b3JtV2FybmluZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLnN0b3JtQWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zdG9ybVRpbWVyID0gMTEuMCAqIHNocnViRmFjdG9yO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF93aW5kJywgMC42NSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0b3JtQWN0aXZlKSB7XG4gICAgICB0aGlzLnN0b3JtVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5zdG9ybVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zdG9ybUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLnN0b3JtQ29vbGRvd24gPSBNYXRoLm1heCgxNiwgMjYgLSB0aGlzLmRheSAqIDIpO1xuICAgICAgICB0aGlzLnNob3dCYW5uZXIoJ1RoZSBzcHJpbmcgc2hvd2VyIHBhc3NlcyBcdTIwMTQgd2FybSBzdW5zaGluZSByZXR1cm5zIScsIDMuMCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVGbG93ZXJzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzaHJ1YkZhY3RvciA9IE1hdGgubWF4KDAuMywgMSAtIHRoaXMuc2hydWJzLmxlbmd0aCAqIDAuMTIpO1xuXG4gICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZmxvd2Vycykge1xuICAgICAgZi5zd2F5UGhhc2UgKz0gZHQgKiAodGhpcy5zdG9ybUFjdGl2ZSA/IDcuNSA6IDIuMik7XG4gICAgICBmLnBvbGxlblB1bHNlICs9IGR0ICogMy41O1xuXG4gICAgICBjb25zdCBzd2F5QW10ID0gdGhpcy5zdG9ybUFjdGl2ZSAmJiBmLmdsYXNzVGltZXIgPD0gMCA/IDAuMTIgOiAwLjAzO1xuICAgICAgZi5zcHJpdGUuc2V0Um90YXRpb24oTWF0aC5zaW4oZi5zd2F5UGhhc2UpICogc3dheUFtdCk7XG5cbiAgICAgIGlmIChmLnJvbGUgIT09ICdmcnVpdGluZycpIHtcbiAgICAgICAgY29uc3QgcHVsc2VTY2FsZSA9IDEgKyBNYXRoLnNpbihmLnBvbGxlblB1bHNlKSAqIDAuMDY7XG4gICAgICAgIGYuaGFsby5zZXRTY2FsZShwdWxzZVNjYWxlKTtcbiAgICAgIH1cblxuICAgICAgaWYgKGYuZ2xhc3NUaW1lciA+IDApIHtcbiAgICAgICAgZi5nbGFzc1RpbWVyID0gTWF0aC5tYXgoMCwgZi5nbGFzc1RpbWVyIC0gZHQpO1xuICAgICAgICBpZiAoZi5nbGFzc1RpbWVyIDw9IDApIHtcbiAgICAgICAgICBmLmdsYXNzUGFuZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICBmLmdsYXNzR2xpbnQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gRnJ1aXRpbmcgYmxvb20gLT4gcmUtYmxvb21zIGludG8gYSBmcmVzaCBmbG93ZXIgbWF0Y2hpbmcgY3VycmVudCBwaGFzZVxuICAgICAgaWYgKGYucm9sZSA9PT0gJ2ZydWl0aW5nJykge1xuICAgICAgICBmLmZydWl0VGltZXIgLT0gZHQ7XG4gICAgICAgIGlmIChmLmZydWl0VGltZXIgPD0gMCkge1xuICAgICAgICAgIGNvbnN0IG5leHRTcGVjaWVzID0gdGhpcy5waWNrQmFsYW5jZWRTcGVjaWVzRm9yUGhhc2UoKTtcbiAgICAgICAgICBjb25zdCBuZXh0Um9sZSA9IHRoaXMucGlja0JhbGFuY2VkUm9sZShuZXh0U3BlY2llcyk7XG4gICAgICAgICAgdGhpcy5tb3JwaEZsb3dlcihmLCBuZXh0U3BlY2llcywgbmV4dFJvbGUpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGlsbCAmIHBlc3QgZGFtYWdlIG9uIHVucHJvdGVjdGVkIGJsb29tc1xuICAgICAgbGV0IHN0cmVzc1JhdGUgPSAwO1xuICAgICAgaWYgKHRoaXMuc3Rvcm1BY3RpdmUgJiYgZi5nbGFzc1RpbWVyIDw9IDApIHtcbiAgICAgICAgc3RyZXNzUmF0ZSArPSA3LjUgKiBzaHJ1YkZhY3RvcjtcbiAgICAgIH1cbiAgICAgIGlmIChmLnBlc3RBdHRhY2hlZCAhPT0gbnVsbCkge1xuICAgICAgICBzdHJlc3NSYXRlICs9IDguNTtcbiAgICAgIH1cblxuICAgICAgaWYgKHN0cmVzc1JhdGUgPiAwKSB7XG4gICAgICAgIGYuY2hpbGxNZXRlciA9IE1hdGgubWluKDEwMCwgZi5jaGlsbE1ldGVyICsgc3RyZXNzUmF0ZSAqIGR0KTtcbiAgICAgICAgZi5jaGlsbEJhckJnLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIGYuY2hpbGxCYXJGaWxsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIGYuY2hpbGxCYXJGaWxsLndpZHRoID0gKDU2ICogZi5jaGlsbE1ldGVyKSAvIDEwMDtcbiAgICAgICAgZi5jaGlsbEJhckZpbGwuc2V0RmlsbFN0eWxlKGYucGVzdEF0dGFjaGVkICE9PSBudWxsID8gMHhmZjdiNmIgOiAweDc0YzdmZik7XG5cbiAgICAgICAgaWYgKGYuY2hpbGxNZXRlciA+PSAxMDApIHtcbiAgICAgICAgICBmLmNoaWxsTWV0ZXIgPSAwO1xuICAgICAgICAgIGYuY2hpbGxCYXJCZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICBmLmNoaWxsQmFyRmlsbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgICAgIHRoaXMuY29tYm8gPSAwO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X251ZGdlJywgMC42LCAwLjc1KTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGYueCwgZi55IC0gMzYsICdCbG9vbSBXaXRoZXJlZCEnLCAnI2ZmOGM4MicpO1xuICAgICAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICAgIGNvbnN0IG5leHRTcGVjaWVzID0gdGhpcy5waWNrQmFsYW5jZWRTcGVjaWVzRm9yUGhhc2UoKTtcbiAgICAgICAgICBjb25zdCBuZXh0Um9sZSA9IHRoaXMucGlja0JhbGFuY2VkUm9sZShuZXh0U3BlY2llcyk7XG4gICAgICAgICAgdGhpcy5tb3JwaEZsb3dlcihmLCBuZXh0U3BlY2llcywgbmV4dFJvbGUpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGYuY2hpbGxNZXRlciA+IDApIHtcbiAgICAgICAgZi5jaGlsbE1ldGVyID0gTWF0aC5tYXgoMCwgZi5jaGlsbE1ldGVyIC0gMTQgKiBkdCk7XG4gICAgICAgIGYuY2hpbGxCYXJGaWxsLndpZHRoID0gKDU2ICogZi5jaGlsbE1ldGVyKSAvIDEwMDtcbiAgICAgICAgaWYgKGYuY2hpbGxNZXRlciA8PSAwKSB7XG4gICAgICAgICAgZi5jaGlsbEJhckJnLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICAgIGYuY2hpbGxCYXJGaWxsLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwaWNrQmFsYW5jZWRTcGVjaWVzRm9yUGhhc2UoKTogUG9sbGluYXRvcktpbmQge1xuICAgIGxldCBwb29sOiBQb2xsaW5hdG9yS2luZFtdO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnZGF5JyAmJiAhdGhpcy5ub2N0dXJuYWxDYWxsZWRFYXJseSkge1xuICAgICAgcG9vbCA9IFsnYmVlJywgJ2h1bW1pbmdiaXJkJ107XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnZHVzaycgfHwgdGhpcy5ub2N0dXJuYWxDYWxsZWRFYXJseSkge1xuICAgICAgcG9vbCA9IFsnYmVlJywgJ2h1bW1pbmdiaXJkJywgJ21vdGgnLCAnYmF0J107XG4gICAgfSBlbHNlIHtcbiAgICAgIHBvb2wgPSBbJ21vdGgnLCAnYmF0J107XG4gICAgfVxuXG4gICAgLy8gUHJlZmVyIHdoaWNoZXZlciBzcGVjaWVzIGluIHBvb2wgY3VycmVudGx5IGhhcyBmZXdlciBibG9vbXNcbiAgICBwb29sLnNvcnQoKGEsIGIpID0+IHtcbiAgICAgIGNvbnN0IGNhID0gdGhpcy5mbG93ZXJzLmZpbHRlcigoZikgPT4gZi5zcGVjaWVzID09PSBhICYmIGYucm9sZSAhPT0gJ2ZydWl0aW5nJykubGVuZ3RoO1xuICAgICAgY29uc3QgY2IgPSB0aGlzLmZsb3dlcnMuZmlsdGVyKChmKSA9PiBmLnNwZWNpZXMgPT09IGIgJiYgZi5yb2xlICE9PSAnZnJ1aXRpbmcnKS5sZW5ndGg7XG4gICAgICByZXR1cm4gY2EgLSBjYjtcbiAgICB9KTtcbiAgICByZXR1cm4gcG9vbFswXTtcbiAgfVxuXG4gIHByaXZhdGUgcGlja0JhbGFuY2VkUm9sZShzcGVjaWVzOiBQb2xsaW5hdG9yS2luZCk6IEZsb3dlclJvbGUge1xuICAgIGNvbnN0IGFudGhlcnMgPSB0aGlzLmZsb3dlcnMuZmlsdGVyKChmKSA9PiBmLnNwZWNpZXMgPT09IHNwZWNpZXMgJiYgZi5yb2xlID09PSAnYW50aGVyJykubGVuZ3RoO1xuICAgIGNvbnN0IHN0aWdtYXMgPSB0aGlzLmZsb3dlcnMuZmlsdGVyKChmKSA9PiBmLnNwZWNpZXMgPT09IHNwZWNpZXMgJiYgZi5yb2xlID09PSAnc3RpZ21hJykubGVuZ3RoO1xuICAgIHJldHVybiBhbnRoZXJzIDw9IHN0aWdtYXMgPyAnYW50aGVyJyA6ICdzdGlnbWEnO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQb2xsaW5hdG9ycyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbGFudGVybkJvb3N0ID1cbiAgICAgIHRoaXMudW5sb2NrZWRCbHVlcHJpbnRzLmhhcygnbmVjdGFyX2xhbnRlcm4nKSAmJiAodGhpcy5waGFzZSA9PT0gJ2R1c2snIHx8IHRoaXMucGhhc2UgPT09ICduaWdodCcpXG4gICAgICAgID8gMS4yXG4gICAgICAgIDogMS4wO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucG9sbGluYXRvcnMpIHtcbiAgICAgIGlmICghcC5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgcC5ib2JQaGFzZSArPSBkdCAqIDcuNTtcbiAgICAgIHAuc2VsZWN0UmluZy5zZXRWaXNpYmxlKHRoaXMuc2VsZWN0ZWRQb2xsaW5hdG9ySWQgPT09IHAuaWQpO1xuXG4gICAgICAvLyBHZW50bGUgaG92ZXJpbmcgd2luZyBib2JcbiAgICAgIHAuc3ByaXRlLnkgPSBNYXRoLnNpbihwLmJvYlBoYXNlKSAqIDQuNTtcbiAgICAgIHAuc3ByaXRlLnNldFNjYWxlKFxuICAgICAgICB0aGlzLnNwcml0ZVNjYWxlICogMC45MiAqICgxICsgTWF0aC5zaW4ocC5ib2JQaGFzZSAqIDIpICogMC4wMyksXG4gICAgICAgIHRoaXMuc3ByaXRlU2NhbGUgKiAwLjkyICogKDEgLSBNYXRoLnNpbihwLmJvYlBoYXNlICogMikgKiAwLjAzKVxuICAgICAgKTtcblxuICAgICAgaWYgKHAuc3RhdGUgPT09ICd2aXNpdGluZycpIHtcbiAgICAgICAgcC52aXNpdFRpbWVyIC09IGR0O1xuICAgICAgICBpZiAocC52aXNpdFRpbWVyIDw9IDApIHtcbiAgICAgICAgICBwLnN0YXRlID0gcC5xdWV1ZS5sZW5ndGggPiAwID8gJ2ZseWluZycgOiAnaWRsZSc7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAocC5zdGF0ZSA9PT0gJ2ZseWluZycgJiYgcC5xdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZmxvd2Vycy5maW5kKChmKSA9PiBmLmlkID09PSBwLnF1ZXVlWzBdKTtcbiAgICAgICAgaWYgKCF0YXJnZXQgfHwgdGFyZ2V0LnJvbGUgPT09ICdmcnVpdGluZycpIHtcbiAgICAgICAgICBwLnF1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgaWYgKHAucXVldWUubGVuZ3RoID09PSAwKSBwLnN0YXRlID0gJ2lkbGUnO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGR4ID0gdGFyZ2V0LnggLSBwLng7XG4gICAgICAgICAgY29uc3QgZHkgPSB0YXJnZXQueSAtIHAueTtcbiAgICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgICAgIGNvbnN0IHNwZWVkID0gUE9MTElOQVRPUl9TUEVDU1twLmtpbmRdLnNwZWVkICogbGFudGVybkJvb3N0O1xuXG4gICAgICAgICAgaWYgKE1hdGguYWJzKGR4KSA+IDQpIHtcbiAgICAgICAgICAgIHAuc3ByaXRlLnNldEZsaXBYKGR4IDwgMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGRpc3QgPCAxOCkge1xuICAgICAgICAgICAgcC54ID0gdGFyZ2V0Lng7XG4gICAgICAgICAgICBwLnkgPSB0YXJnZXQueTtcbiAgICAgICAgICAgIHAucXVldWUuc2hpZnQoKTtcbiAgICAgICAgICAgIHAuc3RhdGUgPSAndmlzaXRpbmcnO1xuICAgICAgICAgICAgcC52aXNpdFRpbWVyID0gMC4yNTtcbiAgICAgICAgICAgIHRoaXMuaGFuZGxlRmxvd2VyVmlzaXQocCwgdGFyZ2V0KTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcC54ICs9IChkeCAvIGRpc3QpICogc3BlZWQgKiBkdDtcbiAgICAgICAgICAgIHAueSArPSAoZHkgLyBkaXN0KSAqIHNwZWVkICogZHQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBHZW50bGUgaWRsZSBmaWd1cmUtZWlnaHQgaG92ZXIgYXJvdW5kIGN1cnJlbnQgcmVzdGluZyBzcG90XG4gICAgICAgIHAueCArPSBNYXRoLmNvcyhwLmJvYlBoYXNlICogMC4yMikgKiAxNCAqIGR0O1xuICAgICAgICBwLnkgKz0gTWF0aC5zaW4ocC5ib2JQaGFzZSAqIDAuMzQpICogMTAgKiBkdDtcbiAgICAgICAgcC54ID0gUGhhc2VyLk1hdGguQ2xhbXAocC54LCB0aGlzLnBsYXlSZWN0LnggKyAzNiwgdGhpcy5wbGF5UmVjdC5yaWdodCAtIDM2KTtcbiAgICAgICAgcC55ID0gUGhhc2VyLk1hdGguQ2xhbXAocC55LCB0aGlzLnBsYXlSZWN0LnkgKyAyOCwgdGhpcy5wbGF5UmVjdC5ib3R0b20gLSAyOCk7XG4gICAgICB9XG5cbiAgICAgIHAuY29udGFpbmVyLnNldFBvc2l0aW9uKHAueCwgcC55KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBlc3RzQW5kSGVscGVycyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gU3Bhd24gcGVzdHMgcGVyaW9kaWNhbGx5XG4gICAgdGhpcy5wZXN0U3Bhd25UaW1lciAtPSBkdDtcbiAgICBpZiAodGhpcy5wZXN0U3Bhd25UaW1lciA8PSAwICYmIHRoaXMucGVzdHMubGVuZ3RoIDwgMyArIE1hdGguZmxvb3IodGhpcy5kYXkgLyAyKSkge1xuICAgICAgdGhpcy5zcGF3blBlc3QoKTtcbiAgICAgIHRoaXMucGVzdFNwYXduVGltZXIgPSBNYXRoLm1heCg3LCAxMyAtIHRoaXMuZGF5ICogMS4xKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYW1iZXIgdHJhcHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy50cmFwcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgdHIgPSB0aGlzLnRyYXBzW2ldO1xuICAgICAgdHIubGlmZSAtPSBkdDtcbiAgICAgIHRyLmdsb3cuc2V0QWxwaGEoMC4xOCArIE1hdGguc2luKHRoaXMuZGF5Q2xvY2sgKiA0ICsgaSkgKiAwLjA4KTtcbiAgICAgIGlmICh0ci5saWZlIDw9IDApIHtcbiAgICAgICAgdHIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdHIuZ2xvdy5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMudHJhcHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwZXN0c1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBlc3RzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwZXN0ID0gdGhpcy5wZXN0c1tpXTtcblxuICAgICAgaWYgKHBlc3QuY29uZnVzZWRUaW1lciA+IDApIHtcbiAgICAgICAgcGVzdC5jb25mdXNlZFRpbWVyIC09IGR0O1xuICAgICAgICBwZXN0LnggKz0gcGVzdC52eCAqIGR0O1xuICAgICAgICBwZXN0LnkgKz0gcGVzdC52eSAqIGR0O1xuICAgICAgICBwZXN0LnNwcml0ZS5zZXRSb3RhdGlvbihwZXN0LnNwcml0ZS5yb3RhdGlvbiArIDYgKiBkdCk7XG4gICAgICAgIHBlc3Quc3ByaXRlLnNldFBvc2l0aW9uKHBlc3QueCwgcGVzdC55KTtcbiAgICAgICAgaWYgKFxuICAgICAgICAgIHBlc3QuY29uZnVzZWRUaW1lciA8PSAwIHx8XG4gICAgICAgICAgcGVzdC54IDwgLTMwIHx8XG4gICAgICAgICAgcGVzdC54ID4gdGhpcy5zY2FsZS53aWR0aCArIDMwIHx8XG4gICAgICAgICAgcGVzdC55IDwgLTMwIHx8XG4gICAgICAgICAgcGVzdC55ID4gdGhpcy5zY2FsZS5oZWlnaHQgKyAzMFxuICAgICAgICApIHtcbiAgICAgICAgICBwZXN0LnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgICAgdGhpcy5wZXN0cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGFtYmVyIHRyYXAgc2xvdy9jYXRjaCBmb3IgYmVldGxlc1xuICAgICAgbGV0IHNwZWVkTXVsdCA9IDEuMDtcbiAgICAgIGlmIChwZXN0LmtpbmQgPT09ICdiZWV0bGUnKSB7XG4gICAgICAgIGZvciAoY29uc3QgdHIgb2YgdGhpcy50cmFwcykge1xuICAgICAgICAgIGlmIChQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHBlc3QueCwgcGVzdC55LCB0ci54LCB0ci55KSA8IDU4KSB7XG4gICAgICAgICAgICBzcGVlZE11bHQgPSAwLjIyO1xuICAgICAgICAgICAgcGVzdC5ocCAtPSBkdCAqIDAuNDU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHBlc3QuaHAgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHBlc3QueCwgcGVzdC55IC0gMjQsICdUcmFwcGVkIScsICcjZmZkODc1Jyk7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gNDA7XG4gICAgICAgIGlmIChwZXN0LnRhcmdldEZsb3dlcklkICE9PSBudWxsKSB7XG4gICAgICAgICAgY29uc3QgZmwgPSB0aGlzLmZsb3dlcnMuZmluZCgoZikgPT4gZi5pZCA9PT0gcGVzdC50YXJnZXRGbG93ZXJJZCk7XG4gICAgICAgICAgaWYgKGZsICYmIGZsLnBlc3RBdHRhY2hlZCA9PT0gcGVzdC5pZCkgZmwucGVzdEF0dGFjaGVkID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgICBwZXN0LnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMucGVzdHMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgbGV0IHRhcmdldCA9IHRoaXMuZmxvd2Vycy5maW5kKChmKSA9PiBmLmlkID09PSBwZXN0LnRhcmdldEZsb3dlcklkICYmIGYucm9sZSAhPT0gJ2ZydWl0aW5nJyk7XG4gICAgICBpZiAoIXRhcmdldCkge1xuICAgICAgICB0YXJnZXQgPSB0aGlzLmZsb3dlcnMuZmluZCgoZikgPT4gZi5yb2xlICE9PSAnZnJ1aXRpbmcnICYmIGYucGVzdEF0dGFjaGVkID09PSBudWxsKTtcbiAgICAgICAgcGVzdC50YXJnZXRGbG93ZXJJZCA9IHRhcmdldCA/IHRhcmdldC5pZCA6IG51bGw7XG4gICAgICB9XG5cbiAgICAgIGlmICh0YXJnZXQpIHtcbiAgICAgICAgY29uc3QgZHggPSB0YXJnZXQueCAtIHBlc3QueDtcbiAgICAgICAgY29uc3QgZHkgPSB0YXJnZXQueSAtIHBlc3QueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgY29uc3QgYmFzZVNwZWVkID0gcGVzdC5raW5kID09PSAnYXBoaWQnID8gNjggOiA0ODtcbiAgICAgICAgaWYgKE1hdGguYWJzKGR4KSA+IDMpIHBlc3Quc3ByaXRlLnNldEZsaXBYKGR4IDwgMCk7XG5cbiAgICAgICAgaWYgKGRpc3QgPCAyMikge1xuICAgICAgICAgIHRhcmdldC5wZXN0QXR0YWNoZWQgPSBwZXN0LmlkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHBlc3QueCArPSAoZHggLyBkaXN0KSAqIGJhc2VTcGVlZCAqIHNwZWVkTXVsdCAqIGR0O1xuICAgICAgICAgIHBlc3QueSArPSAoZHkgLyBkaXN0KSAqIGJhc2VTcGVlZCAqIHNwZWVkTXVsdCAqIGR0O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBwZXN0LnNwcml0ZS5zZXRQb3NpdGlvbihwZXN0LngsIHBlc3QueSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGJlbmVmaWNpYWwgbGFkeWJ1Z3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5sYWR5YnVncy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgbGIgPSB0aGlzLmxhZHlidWdzW2ldO1xuICAgICAgbGIubGlmZSAtPSBkdDtcbiAgICAgIGlmIChsYi5saWZlIDw9IDApIHtcbiAgICAgICAgbGIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5sYWR5YnVncy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBQcmVmZXIgYXBoaWRzIGZpcnN0LCB0aGVuIGJlZXRsZXNcbiAgICAgIGxldCB0YXJnZXQgPSB0aGlzLnBlc3RzLmZpbmQoKHApID0+IHAua2luZCA9PT0gJ2FwaGlkJyAmJiBwLmNvbmZ1c2VkVGltZXIgPD0gMCk7XG4gICAgICBpZiAoIXRhcmdldCkgdGFyZ2V0ID0gdGhpcy5wZXN0cy5maW5kKChwKSA9PiBwLmNvbmZ1c2VkVGltZXIgPD0gMCk7XG5cbiAgICAgIGlmICh0YXJnZXQpIHtcbiAgICAgICAgY29uc3QgZHggPSB0YXJnZXQueCAtIGxiLng7XG4gICAgICAgIGNvbnN0IGR5ID0gdGFyZ2V0LnkgLSBsYi55O1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgICBpZiAoTWF0aC5hYnMoZHgpID4gMykgbGIuc3ByaXRlLnNldEZsaXBYKGR4IDwgMCk7XG4gICAgICAgIGlmIChkaXN0IDwgMjQpIHtcbiAgICAgICAgICB0YXJnZXQuY29uZnVzZWRUaW1lciA9IDIuMDtcbiAgICAgICAgICBjb25zdCBhbmcgPSBNYXRoLmF0YW4yKHRhcmdldC55IC0gdGhpcy5zY2FsZS5oZWlnaHQgLyAyLCB0YXJnZXQueCAtIHRoaXMuc2NhbGUud2lkdGggLyAyKTtcbiAgICAgICAgICB0YXJnZXQudnggPSBNYXRoLmNvcyhhbmcpICogMTkwO1xuICAgICAgICAgIHRhcmdldC52eSA9IE1hdGguc2luKGFuZykgKiAxOTA7XG4gICAgICAgICAgaWYgKHRhcmdldC50YXJnZXRGbG93ZXJJZCAhPT0gbnVsbCkge1xuICAgICAgICAgICAgY29uc3QgZmwgPSB0aGlzLmZsb3dlcnMuZmluZCgoZikgPT4gZi5pZCA9PT0gdGFyZ2V0LnRhcmdldEZsb3dlcklkKTtcbiAgICAgICAgICAgIGlmIChmbCAmJiBmbC5wZXN0QXR0YWNoZWQgPT09IHRhcmdldC5pZCkgZmwucGVzdEF0dGFjaGVkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5zY29yZSArPSA1MDtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9sYWR5YnVnJywgMC40NSwgMS4yKTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRhcmdldC54LCB0YXJnZXQueSAtIDI2LCAnUGVzdCBTaG9vZWQhICs1MCcsICcjZmZhZGE2Jyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgbGIueCArPSAoZHggLyBkaXN0KSAqIDE3NSAqIGR0O1xuICAgICAgICAgIGxiLnkgKz0gKGR5IC8gZGlzdCkgKiAxNzUgKiBkdDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbGIueCArPSBNYXRoLmNvcyhsYi5saWZlICogMyArIGkpICogNTUgKiBkdDtcbiAgICAgICAgbGIueSArPSBNYXRoLnNpbihsYi5saWZlICogNCArIGkpICogNDUgKiBkdDtcbiAgICAgIH1cbiAgICAgIGxiLnNwcml0ZS5zZXRQb3NpdGlvbihsYi54LCBsYi55KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGVzdCgpOiB2b2lkIHtcbiAgICBjb25zdCBraW5kOiBQZXN0S2luZCA9IE1hdGgucmFuZG9tKCkgPCAwLjU1ID8gJ2FwaGlkJyA6ICdiZWV0bGUnO1xuICAgIGNvbnN0IGZyb21MZWZ0ID0gTWF0aC5yYW5kb20oKSA8IDAuNTtcbiAgICBjb25zdCB4ID0gZnJvbUxlZnQgPyB0aGlzLnBsYXlSZWN0LnggLSAxNiA6IHRoaXMucGxheVJlY3QucmlnaHQgKyAxNjtcbiAgICBjb25zdCB5ID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKHRoaXMucGxheVJlY3QueSArIDQwLCB0aGlzLnBsYXlSZWN0LmJvdHRvbSAtIDQwKTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHgsIHksIGtpbmQpXG4gICAgICAuc2V0RGVwdGgoMjgpXG4gICAgICAuc2V0U2NhbGUodGhpcy5zcHJpdGVTY2FsZSAqIChraW5kID09PSAnYXBoaWQnID8gMC41OCA6IDAuNzIpKTtcblxuICAgIHRoaXMucGVzdHMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgIGtpbmQsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHZ4OiAwLFxuICAgICAgdnk6IDAsXG4gICAgICB0YXJnZXRGbG93ZXJJZDogbnVsbCxcbiAgICAgIHNwcml0ZSxcbiAgICAgIHNsb3dUaW1lcjogMCxcbiAgICAgIGNvbmZ1c2VkVGltZXI6IDAsXG4gICAgICBocDogMS4wLFxuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMucGVzdHMubGVuZ3RoID09PSAxKSB7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoXG4gICAgICAgIGtpbmQgPT09ICdhcGhpZCdcbiAgICAgICAgICA/ICdBbiBBcGhpZCBhcnJpdmVkISBSZWxlYXNlIExhZHlidWdzIG9yIHVzZSB0aGUgU21va2Vob3JuISdcbiAgICAgICAgICA6ICdBIENyYXdsaW5nIEJlZXRsZSBhcHByb2FjaGVzISBQbGFjZSBhbiBBbWJlciBUcmFwIG9yIHVzZSB0aGUgU21va2Vob3JuIScsXG4gICAgICAgIDMuNVxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFtYmllbnRNb3RlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBtLnBoYXNlICs9IGR0ICogMS44O1xuICAgICAgY29uc3Qgd2luZFB1c2ggPSB0aGlzLnN0b3JtQWN0aXZlID8gMTMwIDogMDtcbiAgICAgIG0uc3ByaXRlLnggKz0gKG0udnggKyB3aW5kUHVzaCArIE1hdGguc2luKG0ucGhhc2UpICogOCkgKiBkdDtcbiAgICAgIG0uc3ByaXRlLnkgKz0gbS52eSAqIGR0O1xuICAgICAgaWYgKG0uc3ByaXRlLnggPiB3aWR0aCArIDIwKSBtLnNwcml0ZS54ID0gLTEwO1xuICAgICAgaWYgKG0uc3ByaXRlLnggPCAtMjApIG0uc3ByaXRlLnggPSB3aWR0aCArIDEwO1xuICAgICAgaWYgKG0uc3ByaXRlLnkgPCAtMjApIG0uc3ByaXRlLnkgPSBoZWlnaHQgKyAxMDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRpdGxlQW1iaWVudChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZmxvd2Vycykge1xuICAgICAgZi5zd2F5UGhhc2UgKz0gZHQgKiAyLjA7XG4gICAgICBmLnNwcml0ZS5zZXRSb3RhdGlvbihNYXRoLnNpbihmLnN3YXlQaGFzZSkgKiAwLjAzKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucG9sbGluYXRvcnMpIHtcbiAgICAgIGlmICghcC5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgcC5ib2JQaGFzZSArPSBkdCAqIDQuNTtcbiAgICAgIHAueCA9IHAuaG9tZVggKyBNYXRoLmNvcyhwLmJvYlBoYXNlICogMC4zKSAqIDMyO1xuICAgICAgcC55ID0gcC5ob21lWSArIE1hdGguc2luKHAuYm9iUGhhc2UgKiAwLjQ1KSAqIDE4O1xuICAgICAgcC5zcHJpdGUuc2V0RmxpcFgoTWF0aC5zaW4ocC5ib2JQaGFzZSAqIDAuMykgPiAwKTtcbiAgICAgIHAuY29udGFpbmVyLnNldFBvc2l0aW9uKHAueCwgcC55KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckF0bW9zcGhlcmVBbmRHdWlkZXMoKTogdm9pZCB7XG4gICAgLy8gRGF5IC0+IER1c2sgLT4gTmlnaHQgdGludFxuICAgIGNvbnN0IHAgPSB0aGlzLmRheUNsb2NrIC8gREFZX0RVUkFUSU9OO1xuICAgIGlmIChwIDwgMC40NCkge1xuICAgICAgdGhpcy5saWdodGluZ092ZXJsYXkuc2V0RmlsbFN0eWxlKDB4MGIxNTMwLCAwKTtcbiAgICB9IGVsc2UgaWYgKHAgPCAwLjY4KSB7XG4gICAgICBjb25zdCB0ID0gKHAgLSAwLjQ0KSAvIDAuMjQ7XG4gICAgICB0aGlzLmxpZ2h0aW5nT3ZlcmxheS5zZXRGaWxsU3R5bGUoMHg2YjJmMTYsIHQgKiAwLjIyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgdCA9IE1hdGgubWluKDEsIChwIC0gMC42OCkgLyAwLjE0KTtcbiAgICAgIHRoaXMubGlnaHRpbmdPdmVybGF5LnNldEZpbGxTdHlsZSgweDBiMTYzNiwgMC4yMiArIHQgKiAwLjI0KTtcbiAgICB9XG5cbiAgICAvLyBXYXJtIGxhbnRlcm4gaGFsb3MgZHVyaW5nIER1c2sgJiBOaWdodFxuICAgIHRoaXMubGFudGVybkdsb3dHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2R1c2snIHx8IHRoaXMucGhhc2UgPT09ICduaWdodCcpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gdGhpcy5waGFzZSA9PT0gJ25pZ2h0JyA/IDAuMTggOiAwLjE7XG4gICAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mbG93ZXJzKSB7XG4gICAgICAgIGlmIChmLnNwZWNpZXMgPT09ICdtb3RoJyB8fCBmLnNwZWNpZXMgPT09ICdiYXQnKSB7XG4gICAgICAgICAgdGhpcy5sYW50ZXJuR2xvd0dmeC5maWxsU3R5bGUoMHhmZmYxYjUsIGFscGhhKTtcbiAgICAgICAgICB0aGlzLmxhbnRlcm5HbG93R2Z4LmZpbGxDaXJjbGUoZi54LCBmLnksIDU4KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBlcmltZXRlciBzaHJ1YiBwbGFjZW1lbnQgaGludHMgd2hlbiBTaHJ1YiB0b29sIGlzIHNlbGVjdGVkXG4gICAgdGhpcy5zaHJ1YkhpbnRHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5hY3RpdmVUb29sID09PSAnc2hydWInKSB7XG4gICAgICBTSFJVQl9TTE9UUy5mb3JFYWNoKChzbG90LCBpZHgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2hydWJzLnNvbWUoKHMpID0+IHMuc2xvdEluZGV4ID09PSBpZHgpKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHN4ID0gdGhpcy5wbGF5UmVjdC54ICsgc2xvdC5ueCAqIHRoaXMucGxheVJlY3Qud2lkdGg7XG4gICAgICAgIGNvbnN0IHN5ID0gdGhpcy5wbGF5UmVjdC55ICsgc2xvdC5ueSAqIHRoaXMucGxheVJlY3QuaGVpZ2h0O1xuICAgICAgICB0aGlzLnNocnViSGludEdmeC5saW5lU3R5bGUoMi41LCAweGE4ZjBhNCwgMC45KTtcbiAgICAgICAgdGhpcy5zaHJ1YkhpbnRHZnguZmlsbFN0eWxlKDB4NjljNzcwLCAwLjIyKTtcbiAgICAgICAgdGhpcy5zaHJ1YkhpbnRHZnguZmlsbENpcmNsZShzeCwgc3ksIDI4KTtcbiAgICAgICAgdGhpcy5zaHJ1YkhpbnRHZnguc3Ryb2tlQ2lyY2xlKHN4LCBzeSwgMjgpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gRHJhZy1hbmQtZ3VpZGUgZ2xvd2luZyBmbGlnaHQgcGF0aFxuICAgIHRoaXMuZHJhZ1BhdGhHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5kcmFnZ2luZ1BvbGxpbmF0b3JJZCAhPT0gbnVsbCkge1xuICAgICAgY29uc3QgcG9seSA9IHRoaXMucG9sbGluYXRvcnMuZmluZCgoZSkgPT4gZS5pZCA9PT0gdGhpcy5kcmFnZ2luZ1BvbGxpbmF0b3JJZCk7XG4gICAgICBpZiAocG9seSkge1xuICAgICAgICB0aGlzLmRyYWdQYXRoR2Z4LmxpbmVTdHlsZSg0LCAweGZmZTQ3OCwgMC45KTtcbiAgICAgICAgbGV0IHByZXZYID0gcG9seS54O1xuICAgICAgICBsZXQgcHJldlkgPSBwb2x5Lnk7XG4gICAgICAgIGZvciAoY29uc3QgZmlkIG9mIHRoaXMuZHJhZ1dheXBvaW50cykge1xuICAgICAgICAgIGNvbnN0IGZsID0gdGhpcy5mbG93ZXJzLmZpbmQoKGYpID0+IGYuaWQgPT09IGZpZCk7XG4gICAgICAgICAgaWYgKCFmbCkgY29udGludWU7XG4gICAgICAgICAgdGhpcy5kcmFnUGF0aEdmeC5saW5lQmV0d2VlbihwcmV2WCwgcHJldlksIGZsLngsIGZsLnkpO1xuICAgICAgICAgIHRoaXMuZHJhZ1BhdGhHZnguZmlsbFN0eWxlKDB4ZmZlNDc4LCAwLjkpO1xuICAgICAgICAgIHRoaXMuZHJhZ1BhdGhHZnguZmlsbENpcmNsZShmbC54LCBmbC55LCA4KTtcbiAgICAgICAgICBwcmV2WCA9IGZsLng7XG4gICAgICAgICAgcHJldlkgPSBmbC55O1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZHJhZ1BhdGhHZngubGluZUJldHdlZW4ocHJldlgsIHByZXZZLCB0aGlzLnBvaW50ZXJYLCB0aGlzLnBvaW50ZXJZKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSYWluIC8gd2luZCBzdHJlYWtzIGR1cmluZyBzdG9ybVxuICAgIHRoaXMud2VhdGhlckdmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLnN0b3JtQWN0aXZlIHx8IHRoaXMuc3Rvcm1XYXJuaW5nKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IHRoaXMuc3Rvcm1BY3RpdmUgPyAwLjYyIDogMC4yNTtcbiAgICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICAgIHRoaXMud2VhdGhlckdmeC5saW5lU3R5bGUoMiwgMHhjN2U4ZmYsIGFscGhhKTtcbiAgICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJhaW5Ecm9wcykge1xuICAgICAgICByLnggKz0gci5zcGVlZCAqIDAuNDUgKiAwLjAxNjtcbiAgICAgICAgci55ICs9IHIuc3BlZWQgKiAwLjAxNjtcbiAgICAgICAgaWYgKHIueSA+IGhlaWdodCkge1xuICAgICAgICAgIHIueSA9IC0yMDtcbiAgICAgICAgICByLnggPSBNYXRoLnJhbmRvbSgpICogd2lkdGg7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHIueCA+IHdpZHRoKSByLnggLT0gd2lkdGg7XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5saW5lQmV0d2VlbihyLngsIHIueSwgci54ICsgci5sZW4gKiAwLjQ1LCByLnkgKyByLmxlbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgZ3AgPSBwYWRzICYmIHBhZHNbMF07XG4gICAgaWYgKCFncCkgcmV0dXJuO1xuXG4gICAgaWYgKCF0aGlzLmdhbWVwYWRDdXJzb3IpIHtcbiAgICAgIHRoaXMuZ2FtZXBhZEN1cnNvciA9IHRoaXMuYWRkLmNpcmNsZSh0aGlzLmdwWCwgdGhpcy5ncFksIDE0LCAweGZmZTQ3OCwgMC4zNSkuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmZmY1YzApLnNldERlcHRoKDg1KTtcbiAgICB9XG4gICAgY29uc3QgYXggPSBNYXRoLmFicyhncC5heGVzWzBdID8/IDApID4gMC4yID8gZ3AuYXhlc1swXSA6IDA7XG4gICAgY29uc3QgYXkgPSBNYXRoLmFicyhncC5heGVzWzFdID8/IDApID4gMC4yID8gZ3AuYXhlc1sxXSA6IDA7XG4gICAgdGhpcy5ncFggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmdwWCArIGF4ICogNDIwICogZHQsIDI0LCB0aGlzLnNjYWxlLndpZHRoIC0gMjQpO1xuICAgIHRoaXMuZ3BZID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5ncFkgKyBheSAqIDQyMCAqIGR0LCA3NiwgdGhpcy5zY2FsZS5oZWlnaHQgLSA4NCk7XG4gICAgdGhpcy5nYW1lcGFkQ3Vyc29yLnNldFBvc2l0aW9uKHRoaXMuZ3BYLCB0aGlzLmdwWSk7XG5cbiAgICBjb25zdCBhUHJlc3NlZCA9IEJvb2xlYW4oZ3AuYnV0dG9uc1swXT8ucHJlc3NlZCk7XG4gICAgaWYgKGFQcmVzc2VkICYmICF0aGlzLmdwQnV0dG9uUHJldikge1xuICAgICAgdGhpcy5oYW5kbGVXb3JsZFBvaW50ZXJEb3duKHRoaXMuZ3BYLCB0aGlzLmdwWSk7XG4gICAgfVxuICAgIHRoaXMuZ3BCdXR0b25QcmV2ID0gYVByZXNzZWQ7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUG9sbGVuQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRpbnQ6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgbSA9IHRoaXMuYWRkLmltYWdlKHgsIHksICdwb2xsZW5fbW90ZScpLnNldERlcHRoKDQyKS5zZXRUaW50KHRpbnQpLnNldFNjYWxlKDAuOTUpO1xuICAgICAgY29uc3QgYW5nID0gKGkgLyBjb3VudCkgKiBNYXRoLlBJICogMiArIE1hdGgucmFuZG9tKCkgKiAwLjQ7XG4gICAgICBjb25zdCBkaXN0ID0gMzQgKyBNYXRoLnJhbmRvbSgpICogNDQ7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBtLFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmcpICogZGlzdCAtIDE0LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDAuMixcbiAgICAgICAgZHVyYXRpb246IDU0MCxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBtLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1lc3NhZ2U6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbWVzc2FnZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzE1MjQxNycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg2NSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHQsXG4gICAgICB5OiB5IC0gMzQsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAxMDUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dCYW5uZXIobXNnOiBzdHJpbmcsIGR1cmF0aW9uID0gMy4yKTogdm9pZCB7XG4gICAgdGhpcy5iYW5uZXJUZXh0LnNldFRleHQobXNnKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1pbih0aGlzLnNjYWxlLndpZHRoIC0gMzIsIE1hdGgubWF4KDMwMCwgdGhpcy5iYW5uZXJUZXh0LndpZHRoICsgMzIpKTtcbiAgICB0aGlzLmJhbm5lckJnLnNldFNpemUodywgMzQpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5iYW5uZXJUaW1lciA9IGR1cmF0aW9uO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSFVEKCk6IHZvaWQge1xuICAgIGNvbnN0IHBoYXNlTGFiZWwgPVxuICAgICAgdGhpcy5waGFzZSA9PT0gJ2RheScgPyAnU3VubGl0IERheScgOiB0aGlzLnBoYXNlID09PSAnZHVzaycgPyAnR29sZGVuIER1c2snIDogJ05pZ2h0IExhbnRlcm5zJztcbiAgICB0aGlzLnBoYXNlVGV4dC5zZXRUZXh0KGBEYXkgJHt0aGlzLmRheX0gXHUwMEI3ICR7cGhhc2VMYWJlbH1gKTtcbiAgICB0aGlzLnBoYXNlQmFyRmlsbC53aWR0aCA9IE1hdGgubWF4KDQsIDE1MCAqIFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuZGF5Q2xvY2sgLyBEQVlfRFVSQVRJT04sIDAsIDEpKTtcbiAgICB0aGlzLnBoYXNlQmFyRmlsbC5zZXRGaWxsU3R5bGUoXG4gICAgICB0aGlzLnBoYXNlID09PSAnZGF5JyA/IDB4ZjZjNDQ1IDogdGhpcy5waGFzZSA9PT0gJ2R1c2snID8gMHhmMDhjNGIgOiAweGEzYzlmZlxuICAgICk7XG4gICAgdGhpcy5saXZlc1RleHQuc2V0VGV4dChgVml0YWxpdHk6ICR7dGhpcy5saXZlc30vNWApO1xuICAgIHRoaXMubGl2ZXNUZXh0LnNldENvbG9yKHRoaXMubGl2ZXMgPD0gMiA/ICcjZmY5YjhmJyA6ICcjYTdlOGExJyk7XG4gICAgdGhpcy5zdGF0c1RleHQuc2V0VGV4dChgRnJ1aXQgJHt0aGlzLmRheUZydWl0c30vJHt0aGlzLmRheUdvYWx9ICBcdTAwQjcgIFJpYmJvbnMgJHt0aGlzLnJpYmJvbnN9ICBcdTAwQjcgICR7dGhpcy5zY29yZX1gKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFRvb2xCdXR0b25zKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMudG9vbEJ1dHRvbnMpIHtcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gdGhpcy5hY3RpdmVUb29sID09PSBidG4udG9vbDtcbiAgICAgIGJ0bi5iZy5zZXRGaWxsU3R5bGUoc2VsZWN0ZWQgPyAweDRiNzc0NiA6IDB4MmM0NzMwLCAwLjk2KTtcbiAgICAgIGJ0bi5iZy5zZXRTdHJva2VTdHlsZShzZWxlY3RlZCA/IDMgOiAxLjUsIHNlbGVjdGVkID8gMHhmZmU0NzggOiAweDhlYTk4Nyk7XG5cbiAgICAgIGNvbnN0IGNkID0gdGhpcy50b29sQ29vbGRvd25zW2J0bi50b29sXTtcbiAgICAgIGlmIChjZCA+IDAuMDUpIHtcbiAgICAgICAgYnRuLmNkT3ZlcmxheS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICBidG4uY2RUZXh0LnNldFRleHQoYCR7TWF0aC5jZWlsKGNkKX1zYCkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGJ0bi5jZE92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIGJ0bi5jZFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm11dGVCdG5UZXh0KSByZXR1cm47XG4gICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KHRoaXMuYXVkaW8/Lm11dGVkID8gJ09GRicgOiAnU0ZYJyk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRDb2xvcih0aGlzLmF1ZGlvPy5tdXRlZCA/ICcjZmY5Zjk0JyA6ICcjZmRmNWRjJyk7XG4gIH1cblxuICBwcml2YXRlIGZpbmRGbG93ZXJBdCh4OiBudW1iZXIsIHk6IG51bWJlciwgcmFkaXVzOiBudW1iZXIpOiBGbG93ZXJFbnRpdHkgfCB1bmRlZmluZWQge1xuICAgIGxldCBiZXN0OiBGbG93ZXJFbnRpdHkgfCB1bmRlZmluZWQ7XG4gICAgbGV0IGJlc3REID0gcmFkaXVzO1xuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZsb3dlcnMpIHtcbiAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHgsIHksIGYueCwgZi55KTtcbiAgICAgIGlmIChkIDwgYmVzdEQpIHtcbiAgICAgICAgYmVzdEQgPSBkO1xuICAgICAgICBiZXN0ID0gZjtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwcml2YXRlIGZpbmRQb2xsaW5hdG9yQXQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHJhZGl1czogbnVtYmVyKTogUG9sbGluYXRvckVudGl0eSB8IHVuZGVmaW5lZCB7XG4gICAgbGV0IGJlc3Q6IFBvbGxpbmF0b3JFbnRpdHkgfCB1bmRlZmluZWQ7XG4gICAgbGV0IGJlc3REID0gcmFkaXVzO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBvbGxpbmF0b3JzKSB7XG4gICAgICBpZiAoIXAuYWN0aXZlKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHgsIHksIHAueCwgcC55KTtcbiAgICAgIGlmIChkIDwgYmVzdEQpIHtcbiAgICAgICAgYmVzdEQgPSBkO1xuICAgICAgICBiZXN0ID0gcDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3MDA7XG4gICAgY29uc3Qgc2FmZVRvcCA9IGNvbXBhY3QgPyAxMCA6IDE0O1xuICAgIGNvbnN0IHNhZmVMZWZ0ID0gY29tcGFjdCA/IDU0IDogMTY7IC8vIGNsZWFyIG9mIHRvcC1sZWZ0IGhvc3QgUGxheSBtZW51IG9uIHBob25lc1xuICAgIGNvbnN0IHNhZmVSaWdodCA9IGNvbXBhY3QgPyAxMiA6IDE2O1xuXG4gICAgLy8gQ292ZXIgdmlld3BvcnQgd2l0aCBiYWNrZ3JvdW5kIGltYWdlXG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgICBjb25zdCBzY2FsZVggPSB3IC8gdGhpcy5iZ0ltYWdlLndpZHRoO1xuICAgICAgY29uc3Qgc2NhbGVZID0gaCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpKTtcbiAgICB9XG4gICAgaWYgKHRoaXMubGlnaHRpbmdPdmVybGF5KSB7XG4gICAgICB0aGlzLmxpZ2h0aW5nT3ZlcmxheS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNpemUodywgaCk7XG4gICAgfVxuXG4gICAgLy8gUGxheWZpZWxkIHJlY3Qgc3RheXMgY2xlYXIgb2YgdG9wIEhVRCAmIGJvdHRvbSBkb2NrXG4gICAgY29uc3QgdG9wTWFyZ2luID0gY29tcGFjdCA/IDY2IDogODI7XG4gICAgY29uc3QgYm90dG9tTWFyZ2luID0gY29tcGFjdCA/IDc0IDogOTI7XG4gICAgdGhpcy5wbGF5UmVjdC5zZXRUbygxNiwgdG9wTWFyZ2luLCBNYXRoLm1heCgyNjAsIHcgLSAzMiksIE1hdGgubWF4KDE4MCwgaCAtIHRvcE1hcmdpbiAtIGJvdHRvbU1hcmdpbikpO1xuXG4gICAgLy8gRHluYW1pYyBzcHJpdGUgc2NhbGUgYmFzZWQgb24gdmlld3BvcnRcbiAgICBjb25zdCByZWZEaW0gPSBNYXRoLm1pbih0aGlzLnBsYXlSZWN0LndpZHRoIC8gMTAsIHRoaXMucGxheVJlY3QuaGVpZ2h0IC8gNS4yKTtcbiAgICB0aGlzLnNwcml0ZVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAocmVmRGltIC8gMjU2LCAwLjIsIDAuMzYpO1xuXG4gICAgLy8gUmVwb3NpdGlvbiBleGlzdGluZyBmbG93ZXJzICYgc2hydWJzIHByb3BvcnRpb25hbGx5XG4gICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZmxvd2Vycykge1xuICAgICAgZi54ID0gdGhpcy5wbGF5UmVjdC54ICsgZi5ueCAqIHRoaXMucGxheVJlY3Qud2lkdGg7XG4gICAgICBmLnkgPSB0aGlzLnBsYXlSZWN0LnkgKyBmLm55ICogdGhpcy5wbGF5UmVjdC5oZWlnaHQ7XG4gICAgICBmLmNvbnRhaW5lci5zZXRQb3NpdGlvbihmLngsIGYueSk7XG4gICAgICBmLnNwcml0ZS5zZXRTY2FsZSh0aGlzLnNwcml0ZVNjYWxlKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBzaCBvZiB0aGlzLnNocnVicykge1xuICAgICAgc2gueCA9IHRoaXMucGxheVJlY3QueCArIHNoLm54ICogdGhpcy5wbGF5UmVjdC53aWR0aDtcbiAgICAgIHNoLnkgPSB0aGlzLnBsYXlSZWN0LnkgKyBzaC5ueSAqIHRoaXMucGxheVJlY3QuaGVpZ2h0O1xuICAgICAgc2guc3ByaXRlLnNldFBvc2l0aW9uKHNoLngsIHNoLnkpLnNldFNjYWxlKHRoaXMuc3ByaXRlU2NhbGUgKiAwLjk1KTtcbiAgICB9XG5cbiAgICAvLyBUb3AtbGVmdCBIVUQgcGxhdGVcbiAgICBjb25zdCBsZWZ0VyA9IGNvbXBhY3QgPyAyMjggOiAyNzY7XG4gICAgY29uc3QgbGVmdEggPSBjb21wYWN0ID8gNTIgOiA2MDtcbiAgICB0aGlzLnRvcExlZnRQbGF0ZS5zZXRQb3NpdGlvbihzYWZlTGVmdCwgc2FmZVRvcCkuc2V0U2l6ZShsZWZ0VywgbGVmdEgpO1xuICAgIHRoaXMucGhhc2VUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oc2FmZUxlZnQgKyAxMiwgc2FmZVRvcCArIChjb21wYWN0ID8gNiA6IDgpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTVweCcgOiAnMThweCcpO1xuICAgIHRoaXMucGhhc2VCYXJCZy5zZXRQb3NpdGlvbihzYWZlTGVmdCArIDEyLCBzYWZlVG9wICsgKGNvbXBhY3QgPyAzMiA6IDM2KSk7XG4gICAgdGhpcy5waGFzZUJhckZpbGwuc2V0UG9zaXRpb24oc2FmZUxlZnQgKyAxMiwgc2FmZVRvcCArIChjb21wYWN0ID8gMzIgOiAzNikpO1xuICAgIHRoaXMubGl2ZXNUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oc2FmZUxlZnQgKyAxMiwgc2FmZVRvcCArIChjb21wYWN0ID8gMzYgOiA0MikpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxM3B4Jyk7XG4gICAgLy8gUHV0IHZpdGFsaXR5IHJpZ2h0IGJlc2lkZSB0aGUgYmFyIG9uIGNvbXBhY3Qgc2NyZWVuc1xuICAgIGlmIChjb21wYWN0KSB7XG4gICAgICB0aGlzLnBoYXNlQmFyQmcuc2V0U2l6ZSgxMDgsIDcpO1xuICAgICAgdGhpcy5saXZlc1RleHQuc2V0UG9zaXRpb24oc2FmZUxlZnQgKyAxMjgsIHNhZmVUb3AgKyAyNik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGhhc2VCYXJCZy5zZXRTaXplKDE1MCwgOCk7XG4gICAgICB0aGlzLmxpdmVzVGV4dC5zZXRQb3NpdGlvbihzYWZlTGVmdCArIDE3MCwgc2FmZVRvcCArIDI5KTtcbiAgICB9XG5cbiAgICAvLyBUb3AtcmlnaHQgSFVEIHBsYXRlICsgTXV0ZSBidXR0b25cbiAgICBjb25zdCBtdXRlU2l6ZSA9IDQ0O1xuICAgIGNvbnN0IG11dGVYID0gdyAtIHNhZmVSaWdodCAtIG11dGVTaXplIC8gMjtcbiAgICBjb25zdCBtdXRlWSA9IHNhZmVUb3AgKyBsZWZ0SCAvIDI7XG4gICAgdGhpcy5tdXRlQnRuQmcuc2V0UG9zaXRpb24obXV0ZVgsIG11dGVZKS5zZXRTaXplKG11dGVTaXplLCBtdXRlU2l6ZSk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRQb3NpdGlvbihtdXRlWCwgbXV0ZVkpO1xuXG4gICAgY29uc3QgcmlnaHRXID0gTWF0aC5tYXgoMTcwLCBjb21wYWN0ID8gTWF0aC5taW4oMjQwLCB3IC0gbGVmdFcgLSBzYWZlTGVmdCAtIG11dGVTaXplIC0gMzIpIDogMjkyKTtcbiAgICBjb25zdCByaWdodExlZnRYID0gbXV0ZVggLSBtdXRlU2l6ZSAvIDIgLSA4IC0gcmlnaHRXO1xuICAgIHRoaXMudG9wUmlnaHRQbGF0ZS5zZXRQb3NpdGlvbihyaWdodExlZnRYLCBzYWZlVG9wKS5zZXRTaXplKHJpZ2h0VywgbGVmdEgpO1xuICAgIHRoaXMuc3RhdHNUZXh0XG4gICAgICAuc2V0UG9zaXRpb24ocmlnaHRMZWZ0WCArIHJpZ2h0VyAtIDEyLCBzYWZlVG9wICsgbGVmdEggLyAyKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcpO1xuXG4gICAgLy8gQmFubmVyIGFib3ZlIGJvdHRvbSBkb2NrXG4gICAgY29uc3QgZG9ja0ggPSBjb21wYWN0ID8gNTYgOiA2NDtcbiAgICBjb25zdCBkb2NrWSA9IGggLSBkb2NrSCAvIDIgLSAoY29tcGFjdCA/IDggOiAxMik7XG4gICAgdGhpcy5iYW5uZXJCZy5zZXRQb3NpdGlvbih3IC8gMiwgZG9ja1kgLSBkb2NrSCAvIDIgLSAyMik7XG4gICAgdGhpcy5iYW5uZXJUZXh0LnNldFBvc2l0aW9uKHcgLyAyLCBkb2NrWSAtIGRvY2tIIC8gMiAtIDIyKTtcblxuICAgIC8vIExhbnRlcm4gZWFybHkgc2FsdmFnZSBidXR0b25cbiAgICB0aGlzLmxhbnRlcm5CdG5Db250YWluZXIuc2V0UG9zaXRpb24odyAtIHNhZmVSaWdodCAtIDk0LCB0b3BNYXJnaW4gKyAyNCk7XG5cbiAgICAvLyBCb3R0b20gVG9vbCBEb2NrXG4gICAgY29uc3QgYnRuVyA9IGNvbXBhY3QgPyBNYXRoLm1pbig3NCwgTWF0aC5mbG9vcigodyAtIDM2KSAvIDYpIC0gNikgOiA4NDtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDQ2IDogNTI7XG4gICAgY29uc3QgZ2FwID0gY29tcGFjdCA/IDYgOiAxMDtcbiAgICBjb25zdCB0b3RhbERvY2tXID0gdGhpcy50b29sQnV0dG9ucy5sZW5ndGggKiBidG5XICsgKHRoaXMudG9vbEJ1dHRvbnMubGVuZ3RoIC0gMSkgKiBnYXAgKyAyMDtcbiAgICB0aGlzLmRvY2tCZy5zZXRQb3NpdGlvbih3IC8gMiwgZG9ja1kpLnNldFNpemUodG90YWxEb2NrVywgZG9ja0gpO1xuXG4gICAgY29uc3Qgc3RhcnRYID0gdyAvIDIgLSAoKHRoaXMudG9vbEJ1dHRvbnMubGVuZ3RoIC0gMSkgKiAoYnRuVyArIGdhcCkpIC8gMjtcbiAgICB0aGlzLnRvb2xCdXR0b25zLmZvckVhY2goKGJ0biwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBieCA9IHN0YXJ0WCArIGlkeCAqIChidG5XICsgZ2FwKTtcbiAgICAgIGJ0bi5iZy5zZXRQb3NpdGlvbihieCwgZG9ja1kpLnNldFNpemUoYnRuVywgYnRuSCk7XG4gICAgICBidG4uaWNvbi5zZXRQb3NpdGlvbihieCwgZG9ja1kgLSAoY29tcGFjdCA/IDcgOiA4KSk7XG4gICAgICBidG4udGV4dC5zZXRQb3NpdGlvbihieCwgZG9ja1kgKyAoY29tcGFjdCA/IDE0IDogMTUpKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEycHgnKTtcbiAgICAgIGJ0bi5jZE92ZXJsYXkuc2V0UG9zaXRpb24oYngsIGRvY2tZKS5zZXRTaXplKGJ0blcsIGJ0bkgpO1xuICAgICAgYnRuLmNkVGV4dC5zZXRQb3NpdGlvbihieCwgZG9ja1kpO1xuICAgIH0pO1xuXG4gICAgLy8gUmVidWlsZCBvdmVybGF5cyBjbGVhbmx5IGlmIHZpc2libGUgZHVyaW5nIHJlc2l6ZVxuICAgIGlmICh0aGlzLnRpdGxlT3ZlcmxheSkge1xuICAgICAgdGhpcy5idWlsZFRpdGxlT3ZlcmxheSgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5tb2RhbE92ZXJsYXkgJiYgKHRoaXMuc2NyZWVuID09PSAnc3VtbWFyeScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpKSB7XG4gICAgICB0aGlzLmJ1aWxkU3VtbWFyeU9yR2FtZU92ZXJPdmVybGF5KHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIGRheTogdGhpcy5kYXksXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIHBoYXNlUHJvZ3Jlc3M6IE51bWJlcigodGhpcy5kYXlDbG9jayAvIERBWV9EVVJBVElPTikudG9GaXhlZCgzKSksXG4gICAgICBmcnVpdHM6IHRoaXMuZnJ1aXRzLFxuICAgICAgcmFyZUZydWl0czogdGhpcy5yYXJlRnJ1aXRzLFxuICAgICAgcmliYm9uczogdGhpcy5yaWJib25zLFxuICAgICAgZGF5R29hbDogdGhpcy5kYXlHb2FsLFxuICAgICAgYWN0aXZlVG9vbDogdGhpcy5hY3RpdmVUb29sLFxuICAgICAgc3Rvcm1BY3RpdmU6IHRoaXMuc3Rvcm1BY3RpdmUsXG4gICAgICBzdG9ybVdhcm5pbmc6IHRoaXMuc3Rvcm1XYXJuaW5nLFxuICAgICAgc2hydWJDb3VudDogdGhpcy5zaHJ1YnMubGVuZ3RoLFxuICAgICAgcG9sbGluYXRvckNvdW50OiB0aGlzLnBvbGxpbmF0b3JzLmZpbHRlcigocCkgPT4gcC5hY3RpdmUpLmxlbmd0aCxcbiAgICAgIGZsb3dlckNvdW50OiB0aGlzLmZsb3dlcnMubGVuZ3RoLFxuICAgICAgcGVzdENvdW50OiB0aGlzLnBlc3RzLmxlbmd0aCxcbiAgICAgIHBsYXllcjogeyB4OiBNYXRoLnJvdW5kKHRoaXMucG9pbnRlclgpLCB5OiBNYXRoLnJvdW5kKHRoaXMucG9pbnRlclkpLCBhY3RpdmVUb29sOiB0aGlzLmFjdGl2ZVRvb2wgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSB0aGlzLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3NmeF9wb2xsZW4nXG4gIHwgJ3NmeF9mZXJ0aWxpemUnXG4gIHwgJ3NmeF9ibG9vbSdcbiAgfCAnc2Z4X251ZGdlJ1xuICB8ICdzZnhfZ2xhc3MnXG4gIHwgJ3NmeF9zbW9rZSdcbiAgfCAnc2Z4X2xhZHlidWcnXG4gIHwgJ3NmeF93aW5kJ1xuICB8ICdzZnhfY2xpY2snO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9Db250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzY2VuZTogUGhhc2VyLlNjZW5lO1xuICBwcml2YXRlIGJnbT86IFBoYXNlci5Tb3VuZC5CYXNlU291bmQ7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHVibGljIG11dGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSwgaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLmJnbS5pc1BsYXlpbmcgJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIC8vIElnbm9yZSBhdXRvcGxheSByZXN0cmljdGlvblxuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBjdHggPSAodGhpcy5zY2VuZS5zb3VuZCBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZE1hbmFnZXIpPy5jb250ZXh0O1xuICAgICAgaWYgKGN0eCAmJiBjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHZvaWQgY3R4LnJlc3VtZSgpO1xuICAgICAgfVxuICAgICAgaWYgKCF0aGlzLmJnbSAmJiB0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cygnYmdtX21lYWRvdycpKSB7XG4gICAgICAgIHRoaXMuYmdtID0gdGhpcy5zY2VuZS5zb3VuZC5hZGQoJ2JnbV9tZWFkb3cnLCB7XG4gICAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgICB2b2x1bWU6IHRoaXMubXV0ZWQgPyAwIDogMC4zNCxcbiAgICAgICAgfSk7XG4gICAgICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU2FmZSBmYWxsYmFjayBpZiBhdWRpbyBkZXZpY2UgdW5hdmFpbGFibGVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgdm9sdW1lID0gMC41NSwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkgcmV0dXJuO1xuICAgICAgdGhpcy5zY2VuZS5zb3VuZC5wbGF5KGtleSwgeyB2b2x1bWUsIHJhdGUgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSBtdXRlZDtcbiAgICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgICBpZiAobXV0ZWQgJiYgdGhpcy5iZ20uaXNQbGF5aW5nKSB7XG4gICAgICAgICAgdGhpcy5iZ20ucGF1c2UoKTtcbiAgICAgICAgfSBlbHNlIGlmICghbXV0ZWQgJiYgdGhpcy51bmxvY2tlZCkge1xuICAgICAgICAgIGlmICh0aGlzLmJnbS5pc1BhdXNlZCkge1xuICAgICAgICAgICAgdGhpcy5iZ20ucmVzdW1lKCk7XG4gICAgICAgICAgfSBlbHNlIGlmICghdGhpcy5iZ20uaXNQbGF5aW5nKSB7XG4gICAgICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIHRyeSB7XG4gICAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgICAgdGhpcy5iZ20uc3RvcCgpO1xuICAgICAgICB0aGlzLmJnbS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuYmdtID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlXG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBTYXZlZFByb2dyZXNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3BvbGxpbmF0b3JfbWVhZG93X21hdGNoX3YxJztcbmNvbnN0IG1lbW9yeVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuY29uc3QgREVGQVVMVF9QUk9HUkVTUzogU2F2ZWRQcm9ncmVzcyA9IHtcbiAgYmVzdFNjb3JlOiAwLFxuICB0b3RhbFJpYmJvbnM6IDAsXG4gIGhpZ2hlc3REYXk6IDEsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbEdldChrZXk6IHN0cmluZyk6IHN0cmluZyB8IG51bGwge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG1lbW9yeVN0b3JlLmdldChrZXkpID8/IG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gc2FmZUxvY2FsU2V0KGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nKTogdm9pZCB7XG4gIG1lbW9yeVN0b3JlLnNldChrZXksIHZhbHVlKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCB2YWx1ZSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBTZWN1cml0eUVycm9yIGluIHNhbmRib3hlZCBpZnJhbWVzXG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRQcm9ncmVzcygpOiBQcm9taXNlPFNhdmVkUHJvZ3Jlc3M+IHtcbiAgdHJ5IHtcbiAgICBsZXQgcmF3OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2UpIHtcbiAgICAgIHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2UuZ2V0KFNUT1JBR0VfS0VZKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmF3ID0gc2FmZUxvY2FsR2V0KFNUT1JBR0VfS0VZKTtcbiAgICB9XG4gICAgaWYgKCFyYXcpIHJldHVybiB7IC4uLkRFRkFVTFRfUFJPR1JFU1MgfTtcbiAgICBjb25zdCBwYXJzZWQgPSBKU09OLnBhcnNlKHJhdykgYXMgUGFydGlhbDxTYXZlZFByb2dyZXNzPjtcbiAgICByZXR1cm4ge1xuICAgICAgYmVzdFNjb3JlOiB0eXBlb2YgcGFyc2VkLmJlc3RTY29yZSA9PT0gJ251bWJlcicgPyBwYXJzZWQuYmVzdFNjb3JlIDogMCxcbiAgICAgIHRvdGFsUmliYm9uczogdHlwZW9mIHBhcnNlZC50b3RhbFJpYmJvbnMgPT09ICdudW1iZXInID8gcGFyc2VkLnRvdGFsUmliYm9ucyA6IDAsXG4gICAgICBoaWdoZXN0RGF5OiB0eXBlb2YgcGFyc2VkLmhpZ2hlc3REYXkgPT09ICdudW1iZXInID8gcGFyc2VkLmhpZ2hlc3REYXkgOiAxLFxuICAgICAgbXV0ZWQ6IEJvb2xlYW4ocGFyc2VkLm11dGVkKSxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1BST0dSRVNTIH07XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVQcm9ncmVzcyhwcm9ncmVzczogU2F2ZWRQcm9ncmVzcyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBwYXlsb2FkID0gSlNPTi5zdHJpbmdpZnkocHJvZ3Jlc3MpO1xuICB0cnkge1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZSkge1xuICAgICAgYXdhaXQgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIHBheWxvYWQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzYWZlTG9jYWxTZXQoU1RPUkFHRV9LRVksIHBheWxvYWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgc2FmZUxvY2FsU2V0KFNUT1JBR0VfS0VZLCBwYXlsb2FkKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNDb2Fyc2VQb2ludGVyKCk6IGJvb2xlYW4ge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubWF0Y2hNZWRpYSgnKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGhhcHRpY1RhcChtcyA9IDEyKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/Lihtcyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIE5vdCBzdXBwb3J0ZWQgb24gaU9TIFNhZmFyaVxuICB9XG59XG4iLCAiZXhwb3J0IHR5cGUgUG9sbGluYXRvcktpbmQgPSAnYmVlJyB8ICdodW1taW5nYmlyZCcgfCAnbW90aCcgfCAnYmF0JztcbmV4cG9ydCB0eXBlIEZsb3dlclJvbGUgPSAnYW50aGVyJyB8ICdzdGlnbWEnIHwgJ2ZydWl0aW5nJztcbmV4cG9ydCB0eXBlIERheVBoYXNlID0gJ2RheScgfCAnZHVzaycgfCAnbmlnaHQnO1xuZXhwb3J0IHR5cGUgVG9vbEtpbmQgPSAnZ3VpZGUnIHwgJ2dsYXNzJyB8ICdzaHJ1YicgfCAnbGFkeWJ1ZycgfCAndHJhcCcgfCAnc21va2Vob3JuJztcbmV4cG9ydCB0eXBlIFBlc3RLaW5kID0gJ2FwaGlkJyB8ICdiZWV0bGUnO1xuZXhwb3J0IHR5cGUgR2FtZVNjcmVlbiA9ICd0aXRsZScgfCAncGxheWluZycgfCAnc3VtbWFyeScgfCAnZ2FtZW92ZXInO1xuXG5leHBvcnQgaW50ZXJmYWNlIFBvbGxpbmF0b3JTcGVjIHtcbiAga2luZDogUG9sbGluYXRvcktpbmQ7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIHNwcml0ZUtleTogc3RyaW5nO1xuICBmbG93ZXJLZXk6IHN0cmluZztcbiAgZmxvd2VyTmFtZTogc3RyaW5nO1xuICBhY3RpdmVQaGFzZXM6IERheVBoYXNlW107XG4gIHNwZWVkOiBudW1iZXI7XG4gIGFjY2VudENvbG9yOiBudW1iZXI7XG4gIGFjY2VudEhleDogc3RyaW5nO1xuICBmYWN0OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBQT0xMSU5BVE9SX1NQRUNTOiBSZWNvcmQ8UG9sbGluYXRvcktpbmQsIFBvbGxpbmF0b3JTcGVjPiA9IHtcbiAgYmVlOiB7XG4gICAga2luZDogJ2JlZScsXG4gICAgbGFiZWw6ICdCdW1ibGViZWUnLFxuICAgIHNwcml0ZUtleTogJ2JlZScsXG4gICAgZmxvd2VyS2V5OiAnZmxvd2VyX2JlZScsXG4gICAgZmxvd2VyTmFtZTogJ1N1bi1DdXAgQmxvc3NvbScsXG4gICAgYWN0aXZlUGhhc2VzOiBbJ2RheScsICdkdXNrJ10sXG4gICAgc3BlZWQ6IDIzNSxcbiAgICBhY2NlbnRDb2xvcjogMHhmNmM0NDUsXG4gICAgYWNjZW50SGV4OiAnI2Y2YzQ0NScsXG4gICAgZmFjdDogJ0JlZXMgc2VlIGJyaWdodCB5ZWxsb3cgJiB2aW9sZXQgb3Blbi1jdXAgYmxvb21zIGFuZCBjYXJyeSBwb2xsZW4gb24gZnV6enkgbGVncy4nLFxuICB9LFxuICBodW1taW5nYmlyZDoge1xuICAgIGtpbmQ6ICdodW1taW5nYmlyZCcsXG4gICAgbGFiZWw6ICdIdW1taW5nYmlyZCcsXG4gICAgc3ByaXRlS2V5OiAnaHVtbWluZ2JpcmQnLFxuICAgIGZsb3dlcktleTogJ2Zsb3dlcl9odW1taW5nYmlyZCcsXG4gICAgZmxvd2VyTmFtZTogJ1J1YnkgVHJ1bXBldCcsXG4gICAgYWN0aXZlUGhhc2VzOiBbJ2RheScsICdkdXNrJ10sXG4gICAgc3BlZWQ6IDMxMCxcbiAgICBhY2NlbnRDb2xvcjogMHhlODRhNDMsXG4gICAgYWNjZW50SGV4OiAnI2U4NGE0MycsXG4gICAgZmFjdDogJ0h1bW1pbmdiaXJkcyBzcG90IGJyaWdodCByZWQgdHVidWxhciBmbG93ZXJzIGFuZCByZWFjaCBkZWVwIG5lY3RhciB3aXRoIGxvbmcgYmVha3MuJyxcbiAgfSxcbiAgbW90aDoge1xuICAgIGtpbmQ6ICdtb3RoJyxcbiAgICBsYWJlbDogJ0x1bmEgTW90aCcsXG4gICAgc3ByaXRlS2V5OiAnbW90aCcsXG4gICAgZmxvd2VyS2V5OiAnZmxvd2VyX21vdGgnLFxuICAgIGZsb3dlck5hbWU6ICdNb29uZmxvd2VyIFN0YXInLFxuICAgIGFjdGl2ZVBoYXNlczogWydkdXNrJywgJ25pZ2h0J10sXG4gICAgc3BlZWQ6IDI0NSxcbiAgICBhY2NlbnRDb2xvcjogMHhkOWYyZTYsXG4gICAgYWNjZW50SGV4OiAnI2Q5ZjJlNicsXG4gICAgZmFjdDogJ01vdGhzIGZvbGxvdyBzd2VldCBuaWdodCBzY2VudHMgdG8gcGFsZSBzdGFyLXNoYXBlZCBibG9vbXMgYWZ0ZXIgc3Vuc2V0LicsXG4gIH0sXG4gIGJhdDoge1xuICAgIGtpbmQ6ICdiYXQnLFxuICAgIGxhYmVsOiAnTmVjdGFyIEJhdCcsXG4gICAgc3ByaXRlS2V5OiAnYmF0JyxcbiAgICBmbG93ZXJLZXk6ICdmbG93ZXJfYmF0JyxcbiAgICBmbG93ZXJOYW1lOiAnT3JjaGFyZCBCZWxsJyxcbiAgICBhY3RpdmVQaGFzZXM6IFsnbmlnaHQnXSxcbiAgICBzcGVlZDogMjcwLFxuICAgIGFjY2VudENvbG9yOiAweGU5ZTBjNSxcbiAgICBhY2NlbnRIZXg6ICcjZTllMGM1JyxcbiAgICBmYWN0OiAnQmF0cyB2aXNpdCBsYXJnZSBwYWxlIHdpZGUtbW91dGhlZCBuaWdodCBibG9zc29tcyB0byBwb2xsaW5hdGUgb3JjaGFyZCB0cmVlcy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBCbHVlcHJpbnRVcGdyYWRlIHtcbiAgaWQ6IHN0cmluZztcbiAgbmFtZTogc3RyaW5nO1xuICBkZXNjcmlwdGlvbjogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgR0FMQV9CTFVFUFJJTlRTOiBCbHVlcHJpbnRVcGdyYWRlW10gPSBbXG4gIHtcbiAgICBpZDogJ2dvbGRlbl9wb2xsZW4nLFxuICAgIG5hbWU6ICdHb2xkZW4gUG9sbGVuIExlbnMnLFxuICAgIGRlc2NyaXB0aW9uOiAnKzE1JSBSYXJlIEdhbGEgRnJ1aXQgbXV0YXRpb24gY2hhbmNlIG9uIGV2ZXJ5IGJsb29tLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dhcm1fcmFpbHMnLFxuICAgIG5hbWU6ICdIZWF0ZWQgR2xhc3MgUmFpbHMnLFxuICAgIGRlc2NyaXB0aW9uOiAnUm9sbGluZyBnbGFzcyBwYW5lcyBzdGF5IGFjdGl2ZSA1MCUgbG9uZ2VyIGFnYWluc3QgY2hpbGx5IHdpbmRzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ25lY3Rhcl9sYW50ZXJuJyxcbiAgICBuYW1lOiAnTGFudGVybiBOZWN0YXIgQm9vc3QnLFxuICAgIGRlc2NyaXB0aW9uOiAnUG9sbGluYXRvcnMgZmx5IDIwJSBmYXN0ZXIgZHVyaW5nIER1c2sgJiBOaWdodCBsYW50ZXJuIHdhbGtzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nsb3Zlcl9ib3JkZXInLFxuICAgIG5hbWU6ICdDbG92ZXIgSGVkZ2Vyb3cnLFxuICAgIGRlc2NyaXB0aW9uOiAnU3RhcnQgZWFjaCBzcHJpbmcgZGF5IHdpdGggMiBleHRyYSBuYXRpdmUgd2luZGJyZWFrIHNocnVicy4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGludGVyZmFjZSBTYXZlZFByb2dyZXNzIHtcbiAgYmVzdFNjb3JlOiBudW1iZXI7XG4gIHRvdGFsUmliYm9uczogbnVtYmVyO1xuICBoaWdoZXN0RGF5OiBudW1iZXI7XG4gIG11dGVkOiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgc2NyZWVuOiBHYW1lU2NyZWVuO1xuICBzY29yZTogbnVtYmVyO1xuICBsaXZlczogbnVtYmVyO1xuICBkYXk6IG51bWJlcjtcbiAgcGhhc2U6IERheVBoYXNlO1xuICBwaGFzZVByb2dyZXNzOiBudW1iZXI7XG4gIGZydWl0czogbnVtYmVyO1xuICByYXJlRnJ1aXRzOiBudW1iZXI7XG4gIHJpYmJvbnM6IG51bWJlcjtcbiAgZGF5R29hbDogbnVtYmVyO1xuICBhY3RpdmVUb29sOiBUb29sS2luZDtcbiAgc3Rvcm1BY3RpdmU6IGJvb2xlYW47XG4gIHN0b3JtV2FybmluZzogYm9vbGVhbjtcbiAgc2hydWJDb3VudDogbnVtYmVyO1xuICBwb2xsaW5hdG9yQ291bnQ6IG51bWJlcjtcbiAgZmxvd2VyQ291bnQ6IG51bWJlcjtcbiAgcGVzdENvdW50OiBudW1iZXI7XG4gIHBsYXllcjogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgYWN0aXZlVG9vbDogVG9vbEtpbmQgfTtcbiAgW2tleTogc3RyaW5nXTogdW5rbm93bjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHYW1lSGFuZGxlIHtcbiAgc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90O1xuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZDtcbiAgcGF1c2UoKTogdm9pZDtcbiAgcmVzdW1lKCk6IHZvaWQ7XG4gIHN0YXJ0R2FtZSgpOiB2b2lkO1xuICBzZXRUb29sKHRvb2w6IFRvb2xLaW5kKTogdm9pZDtcbn1cblxuZGVjbGFyZSBnbG9iYWwge1xuICBpbnRlcmZhY2UgV2luZG93IHtcbiAgICBnYW1lPzogR2FtZUhhbmRsZTtcbiAgICBwaWxsb3dmb3J0Pzoge1xuICAgICAgc3RvcmFnZT86IHtcbiAgICAgICAgZ2V0KGtleTogc3RyaW5nKTogUHJvbWlzZTxzdHJpbmcgfCBudWxsPjtcbiAgICAgICAgc2V0KGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgICAgIH07XG4gICAgICBnYW1lcGFkPzoge1xuICAgICAgICBzZXRDb250cm9scyhjb25maWc6IHVua25vd24pOiB2b2lkO1xuICAgICAgfTtcbiAgICB9O1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7QUFFWixNQUFNLFlBQU4sY0FBd0IsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDMUMsY0FBYztBQUNaLFlBQU0sV0FBVztBQUFBLElBQ25CO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixZQUFNLEVBQUUsT0FBTyxPQUFPLElBQUksS0FBSztBQUMvQixXQUFLLFFBQVEsS0FBSyxtQkFBbUIsU0FBUztBQUU5QyxZQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssUUFBUSxJQUFJO0FBQ3ZDLFlBQU0sT0FBTztBQUNiLFlBQU0sUUFBUSxLQUFLLElBQUksVUFBVSxRQUFRLEdBQUcsU0FBUyxJQUFJLElBQUksTUFBTSxNQUFNLE9BQVEsRUFBRSxlQUFlLEdBQUcsUUFBUTtBQUM3RyxZQUFNLFVBQVUsS0FBSyxJQUFJLFVBQVUsUUFBUSxJQUFJLE9BQU8sSUFBSSxHQUFHLFNBQVMsSUFBSSxJQUFJLEdBQUcsT0FBTyxHQUFHLFFBQVEsRUFBRSxVQUFVLEdBQUcsR0FBRztBQUNySCxZQUFNLFFBQVEsS0FBSyxJQUNoQixLQUFLLFFBQVEsR0FBRyxTQUFTLElBQUksSUFBSSxzQ0FBc0M7QUFBQSxRQUN0RSxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFdBQUssS0FBSyxHQUFHLFlBQVksQ0FBQyxRQUFnQjtBQUN4QyxnQkFBUSxRQUFRLEtBQUssSUFBSSxJQUFJLE9BQU8sS0FBSyxHQUFHO0FBQUEsTUFDOUMsQ0FBQztBQUNELFdBQUssS0FBSyxHQUFHLFlBQVksTUFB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
