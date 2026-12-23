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

  // ../tmp/pf-build-phaser-shim-8o328w/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-8o328w/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/config.ts
  var COLORS = {
    bgDeep: 264980,
    panelBg: 464164,
    panelBorder: 62932,
    teal: 62932,
    tealBright: 6619114,
    tealDim: 736068,
    cyan: 55807,
    amber: 16758531,
    amberHot: 16739072,
    danger: 16726832,
    textMain: "#e8fdf8",
    textMuted: "#89b7c2",
    textTeal: "#00f5d4",
    textAmber: "#ffb703",
    textDanger: "#ff5c4d"
  };
  var PUMP_CONSTANTS = {
    BPM: 118,
    BEAT_INTERVAL_SEC: 60 / 118,
    SYNC_WINDOW_RATIO: 0.24,
    BASE_FLIP_OUT_SEC: 0.34,
    BASE_FLIP_IN_SEC: 0.32,
    BASE_VOLTAGE_RESTORE_MV: 14.5,
    // Each 3 Na+ out / 2 K+ in cycle pulls voltage -14.5 mV toward resting potential
    SYNC_BONUS_MULT: 1.2,
    MIN_VOLTAGE_MV: -84,
    COLLAPSE_VOLTAGE_MV: -2,
    RESTING_CHARGE_RATE: 0.24,
    // Fills stability bar in ~4.2s while held at/below target
    RESTING_DECAY_RATE: 0.06
  };
  function createDefaultMods() {
    return {
      maxAtp: 8,
      atpRegenMult: 1,
      flipSpeedMult: 1,
      voltagePowerMult: 1,
      leakDampingMult: 1,
      shieldCharges: 1,
      shieldDurationSec: 5.5,
      startShieldSec: 0
    };
  }
  function getRoundConfig(round) {
    const r = Math.max(1, round);
    const durationSec = Math.min(30, 22 + (r - 1) * 1.5);
    const startVoltage = Math.min(-28, -44 + (r - 1) * 2.5);
    const targetVoltage = r === 1 ? -65 : r === 2 ? -68 : r === 3 ? -70 : Math.max(-75, -70 - (r - 3) * 1.2);
    const passiveLeakMvPerSec = 2.6 + (r - 1) * 0.52;
    const atpRegenPerSec = Math.max(0.28, 0.56 - (r - 1) * 0.042);
    const surgeIntervalSec = Math.max(6, 10.5 - (r - 1) * 0.75);
    const surgeDurationSec = Math.min(5.2, 3.4 + (r - 1) * 0.28);
    const surgeExtraLeakMv = 2.4 + (r - 1) * 0.55;
    const thresholdShiftEnabled = r >= 2;
    const shiftAmountMv = r === 2 ? 3 : Math.min(6, 3 + (r - 2));
    return {
      round: r,
      durationSec,
      startVoltage,
      targetVoltage,
      passiveLeakMvPerSec,
      atpRegenPerSec,
      surgeIntervalSec,
      surgeDurationSec,
      surgeExtraLeakMv,
      thresholdShiftEnabled,
      shiftAmountMv
    };
  }
  var PERK_POOL = [
    {
      id: "mito_overdrive",
      title: "Mitochondrial Surge",
      category: "atp",
      tag: "ATP BOOSTER",
      description: "+2 Max ATP capacity, instant +3 ATP refill, and +15% faster ATP regeneration.",
      accentColor: COLORS.amber,
      accentHex: "#ffb703"
    },
    {
      id: "atp_synthase",
      title: "ATP Synthase Overclock",
      category: "atp",
      tag: "METABOLIC REGEN",
      description: "+28% permanent metabolic ATP regeneration speed and +1 Max ATP.",
      accentColor: COLORS.amberHot,
      accentHex: "#ff8c00"
    },
    {
      id: "speed_gears",
      title: "Allosteric Speed-Gears",
      category: "speed",
      tag: "SPEED GEARS",
      description: "+35% faster conformation gate flips and +12% stronger voltage pull per cycle.",
      accentColor: COLORS.teal,
      accentHex: "#00f5d4"
    },
    {
      id: "gradient_amp",
      title: "Electro-Gradient Amp",
      category: "speed",
      tag: "HIGH OUTPUT",
      description: "+24% membrane voltage restored per 3 Na\u207A/2 K\u207A pump cycle and +15% flip speed.",
      accentColor: COLORS.cyan,
      accentHex: "#00d9ff"
    },
    {
      id: "ion_shield",
      title: "Selective Ion Shielding",
      category: "shield",
      tag: "ION SHIELD",
      description: "+2 Shield Charges (blocks all leak channels for 6s) plus a 4s shield at round start.",
      accentColor: 3718648,
      accentHex: "#38bdf8"
    },
    {
      id: "pore_damper",
      title: "Leak Pore Damper",
      category: "shield",
      tag: "LEAK DAMPING",
      description: "-20% passive leak channel drift permanently and +1 Ion Shield charge.",
      accentColor: 4906624,
      accentHex: "#4ade80"
    }
  ];
  function pickThreePerks() {
    const byCat = {
      atp: PERK_POOL.filter((p) => p.category === "atp"),
      speed: PERK_POOL.filter((p) => p.category === "speed"),
      shield: PERK_POOL.filter((p) => p.category === "shield")
    };
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    return [pick(byCat.atp), pick(byCat.speed), pick(byCat.shield)];
  }
  function applyPerk(perkId, mods, currentAtp) {
    const next = { ...mods };
    let atp = currentAtp;
    switch (perkId) {
      case "mito_overdrive":
        next.maxAtp += 2;
        next.atpRegenMult *= 1.15;
        atp = Math.min(next.maxAtp, atp + 3);
        break;
      case "atp_synthase":
        next.maxAtp += 1;
        next.atpRegenMult *= 1.28;
        atp = Math.min(next.maxAtp, atp + 2);
        break;
      case "speed_gears":
        next.flipSpeedMult *= 1.35;
        next.voltagePowerMult *= 1.12;
        break;
      case "gradient_amp":
        next.voltagePowerMult *= 1.24;
        next.flipSpeedMult *= 1.15;
        break;
      case "ion_shield":
        next.shieldCharges += 2;
        next.shieldDurationSec = Math.max(next.shieldDurationSec, 6);
        next.startShieldSec = Math.max(next.startShieldSec, 4);
        break;
      case "pore_damper":
        next.leakDampingMult *= 0.8;
        next.shieldCharges += 1;
        break;
    }
    return { mods: next, atp };
  }

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    fontsReady = false;
    assetsLoaded = false;
    startedNext = false;
    constructor() {
      super({ key: "BootScene" });
    }
    init() {
      this.fontsReady = false;
      this.assetsLoaded = false;
      this.startedNext = false;
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor(COLORS.bgDeep);
      const barW = Math.min(320, width * 0.65);
      const barH = 10;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const frame = this.add.rectangle(cx, cy, barW + 8, barH + 8, 464164, 0.95);
      frame.setStrokeStyle(1.5, COLORS.teal, 0.7);
      const fill = this.add.rectangle(cx - barW * 0.5, cy, 4, barH, COLORS.teal, 1).setOrigin(0, 0.5);
      this.load.on("progress", (val) => {
        fill.width = Math.max(4, barW * val);
      });
      this.load.image("cytoplasm_bg", "assets/backgrounds/cytoplasm_bg.png");
      this.load.image("phospholipid_tile", "assets/sprites/phospholipid_tile.png");
      this.load.spritesheet("pump_states", "assets/sprites/pump_states_2x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("leak_channel_na", "assets/sprites/leak_channel_na.png");
      this.load.image("leak_channel_k", "assets/sprites/leak_channel_k.png");
      this.load.image("ion_na", "assets/sprites/ion_na.png");
      this.load.image("ion_k", "assets/sprites/ion_k.png");
      this.load.image("atp_molecule", "assets/sprites/atp_molecule.png");
      this.load.audio("bgm_molecular", "assets/audio/bgm_molecular.mp3");
      this.load.audio("sfx_bind_na", "assets/audio/sfx_bind_na.wav");
      this.load.audio("sfx_bind_k", "assets/audio/sfx_bind_k.wav");
      this.load.audio("sfx_atp_snap", "assets/audio/sfx_atp_snap.wav");
      this.load.audio("sfx_flip", "assets/audio/sfx_flip.wav");
      this.load.audio("sfx_surge", "assets/audio/sfx_surge.wav");
      this.load.audio("sfx_crackle", "assets/audio/sfx_crackle.wav");
      this.load.audio("sfx_round_clear", "assets/audio/sfx_round_clear.wav");
      this.load.audio("sfx_gameover", "assets/audio/sfx_gameover.wav");
      this.load.audio("sfx_shield", "assets/audio/sfx_shield.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
      const fontLoads = document.fonts ? Promise.all([
        document.fonts.load("700 32px ChakraPetch"),
        document.fonts.load("400 16px ChakraPetch"),
        document.fonts.load("700 20px SpaceMono"),
        document.fonts.ready
      ]) : Promise.resolve();
      Promise.race([
        fontLoads,
        new Promise((resolve) => setTimeout(resolve, 1200))
      ]).then(() => {
        this.fontsReady = true;
        this.tryAdvance();
      });
    }
    create() {
      this.assetsLoaded = true;
      this.tryAdvance();
    }
    tryAdvance() {
      if (this.startedNext || !this.assetsLoaded || !this.fontsReady) return;
      this.startedNext = true;
      this.scene.start("GameScene");
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioController = class {
    scene;
    bgm = null;
    crackle = null;
    unlocked = false;
    muted = false;
    constructor(scene, initialMuted = false) {
      this.scene = scene;
      this.muted = initialMuted;
      this.scene.sound.mute = initialMuted;
    }
    unlockAndStartBgm() {
      if (this.unlocked) {
        if (this.bgm && !this.bgm.isPlaying) {
          this.bgm.play();
        }
        return;
      }
      this.unlocked = true;
      try {
        const ctx = this.scene.sound.context;
        if (ctx && ctx.state === "suspended") {
          ctx.resume().catch(() => {
          });
        }
      } catch {
      }
      if (this.scene.cache.audio.exists("bgm_molecular")) {
        this.bgm = this.scene.sound.add("bgm_molecular", {
          loop: true,
          volume: 0.36
        });
        this.bgm.play();
      }
      if (this.scene.cache.audio.exists("sfx_crackle")) {
        this.crackle = this.scene.sound.add("sfx_crackle", {
          loop: true,
          volume: 0
        });
        this.crackle.play();
      }
    }
    setMuted(muted) {
      this.muted = muted;
      this.scene.sound.mute = muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    playSfx(key, volume = 0.65, rate = 1) {
      if (!this.unlocked || this.muted) return;
      if (!this.scene.cache.audio.exists(key)) return;
      try {
        this.scene.sound.play(key, { volume, rate });
      } catch {
      }
    }
    updateDangerCrackle(dangerLevel) {
      if (!this.crackle || !this.unlocked) return;
      const targetVol = dangerLevel > 0.15 ? Math.min(0.42, (dangerLevel - 0.15) * 0.5) : 0;
      const soundObj = this.crackle;
      if (typeof soundObj.setVolume === "function") {
        soundObj.setVolume(targetVol);
      }
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = null;
      }
      if (this.crackle) {
        this.crackle.stop();
        this.crackle.destroy();
        this.crackle = null;
      }
    }
  };

  // src/platform.ts
  var SAVE_KEY = "membrane_ion_pump_records_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    bestRound: 1,
    totalCycles: 0,
    muted: false
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function readLocalFallback(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      const raw = memoryFallback.get(key);
      return raw ? JSON.parse(raw) : null;
    }
  }
  function writeLocalFallback(key, value) {
    const serialized = JSON.stringify(value);
    try {
      window.localStorage.setItem(key, serialized);
    } catch {
      memoryFallback.set(key, serialized);
    }
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      bestScore: typeof obj.bestScore === "number" && Number.isFinite(obj.bestScore) && obj.bestScore >= 0 ? Math.floor(obj.bestScore) : DEFAULT_SAVE.bestScore,
      bestRound: typeof obj.bestRound === "number" && Number.isFinite(obj.bestRound) && obj.bestRound >= 1 ? Math.floor(obj.bestRound) : DEFAULT_SAVE.bestRound,
      totalCycles: typeof obj.totalCycles === "number" && Number.isFinite(obj.totalCycles) && obj.totalCycles >= 0 ? Math.floor(obj.totalCycles) : DEFAULT_SAVE.totalCycles,
      muted: typeof obj.muted === "boolean" ? obj.muted : DEFAULT_SAVE.muted
    };
  }
  async function loadRecords() {
    const storage = window.pillowfort?.storage;
    if (storage?.get) {
      try {
        const result = await Promise.race([
          storage.get(SAVE_KEY, DEFAULT_SAVE),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (result) {
          return sanitizeSave(result);
        }
      } catch {
      }
    }
    return sanitizeSave(readLocalFallback(SAVE_KEY));
  }
  function saveRecords(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      storage.set(SAVE_KEY, clean).catch(() => {
      });
    } else {
      writeLocalFallback(SAVE_KEY, clean);
    }
  }
  function registerAutoSave(getData) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(() => ({ [SAVE_KEY]: sanitizeSave(getData()) }), {
        intervalMs: 1e4
      });
    }
    return () => {
    };
  }
  function isCoarsePointer() {
    try {
      return window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
    } catch {
      return false;
    }
  }
  function vibratePulse(ms = 12) {
    try {
      navigator.vibrate?.(ms);
    } catch {
    }
  }

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser2.default.Scene {
    // Core state
    screen = "title";
    paused = false;
    records = { ...DEFAULT_SAVE };
    mods = createDefaultMods();
    roundConfig = getRoundConfig(1);
    score = 0;
    round = 1;
    voltage = -44;
    effectiveTargetVoltage = -65;
    atp = 8;
    atpRegenProgress = 0;
    phase = "E1_BIND_NA";
    phaseTimer = 0;
    boundNa = 0;
    boundK = 0;
    cyclesCompleted = 0;
    totalIonsPumped = 0;
    roundTimer = 22;
    chargeProgress = 0;
    overtimeActive = false;
    shieldActiveSec = 0;
    // Surges & shifting thresholds
    activeSurge = null;
    surgeCooldown = 7;
    surgeRemaining = 0;
    thresholdShiftTimer = 9;
    thresholdOffsetMv = 0;
    // Rhythm & juice
    beatClock = 0;
    dangerLevel = 0;
    lastGameOverReason = "";
    simTime = 0;
    leakSpawnTimer = 0.5;
    roundClearLockTimer = 0;
    currentPerks = [];
    // Input / gamepad state
    prevGamepadPump = false;
    prevGamepadShield = false;
    prevGamepadStart = false;
    coarsePointer = false;
    // Audio & cleanup
    audio;
    unsubAutoSave = null;
    resizeHandler = null;
    // Layout
    layout;
    // World display objects
    bgImage;
    bilayerTile;
    membraneGlowGfx;
    leakChannelsNa = [];
    leakChannelsK = [];
    shieldGfx;
    beatRingGfx;
    pumpSprite;
    pumpPocketGfx;
    pumpHitZone;
    actionWaveGfx;
    actionWaveProgress = -1;
    // Dynamic pools
    ambientIons = [];
    leakIons = [];
    floatingLabels = [];
    boundIonSprites = [];
    // Zone labels
    extraLabel;
    intraLabel;
    surgeBannerContainer;
    surgeBannerBg;
    surgeBannerText;
    // HUD objects
    hudContainer;
    hudGfx;
    crackleGfx;
    atpTitleText;
    atpCountText;
    atpWarnText;
    roundScoreText;
    timerText;
    chargeLabelText;
    voltageTitleText;
    voltageValueText;
    voltageTargetText;
    // Interactive HUD buttons
    muteBtnContainer;
    muteBtnBg;
    muteBtnText;
    actionDockContainer;
    pumpBtnBg;
    pumpBtnLabel;
    pumpBtnSub;
    pumpBtnZone;
    shieldBtnBg;
    shieldBtnLabel;
    shieldBtnSub;
    shieldBtnZone;
    // Overlays
    titleOverlay;
    perkOverlay;
    gameOverOverlay;
    constructor() {
      super({ key: "GameScene" });
    }
    init() {
      this.screen = "title";
      this.paused = false;
      this.mods = createDefaultMods();
      this.round = 1;
      this.roundConfig = getRoundConfig(1);
      this.score = 0;
      this.voltage = this.roundConfig.startVoltage;
      this.effectiveTargetVoltage = this.roundConfig.targetVoltage;
      this.atp = this.mods.maxAtp;
      this.atpRegenProgress = 0;
      this.phase = "E1_BIND_NA";
      this.phaseTimer = 0;
      this.boundNa = 0;
      this.boundK = 0;
      this.cyclesCompleted = 0;
      this.totalIonsPumped = 0;
      this.roundTimer = this.roundConfig.durationSec;
      this.chargeProgress = 0;
      this.overtimeActive = false;
      this.shieldActiveSec = 0;
      this.activeSurge = null;
      this.surgeCooldown = 7;
      this.surgeRemaining = 0;
      this.thresholdShiftTimer = 9;
      this.thresholdOffsetMv = 0;
      this.beatClock = 0;
      this.dangerLevel = 0;
      this.simTime = 0;
      this.actionWaveProgress = -1;
      this.roundClearLockTimer = 0;
      this.ambientIons = [];
      this.leakIons = [];
      this.floatingLabels = [];
      this.boundIonSprites = [];
      this.leakChannelsNa = [];
      this.leakChannelsK = [];
      this.coarsePointer = isCoarsePointer();
    }
    create() {
      this.cameras.main.setBackgroundColor(COLORS.bgDeep);
      this.audio = new AudioController(this, this.records.muted);
      loadRecords().then((loaded) => {
        this.records = loaded;
        this.audio?.setMuted(loaded.muted);
        this.refreshMuteButton();
        if (this.screen === "title") {
          this.rebuildTitleOverlay();
        }
      });
      this.unsubAutoSave = registerAutoSave(() => ({
        ...this.records,
        bestScore: Math.max(this.records.bestScore, this.score),
        bestRound: Math.max(this.records.bestRound, this.round),
        muted: this.audio?.muted ?? false
      }));
      this.layout = this.computeLayout(this.scale.width, this.scale.height);
      this.buildWorld();
      this.buildHud();
      this.buildOverlays();
      this.bindInputs();
      this.applyLayout();
      this.showScreen("title");
      this.resizeHandler = (gameSize) => {
        if (!this.sys || !this.sys.isActive()) return;
        this.layout = this.computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = null;
        }
        if (this.unsubAutoSave) {
          this.unsubAutoSave();
          this.unsubAutoSave = null;
        }
        this.audio?.destroy();
      });
      window.game = {
        get state() {
          return gameSceneRef.getSnapshot();
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startGame: () => {
          this.startNewRun();
        },
        triggerPumpAction: () => {
          this.handlePumpAction();
        },
        triggerShield: () => {
          this.handleShieldAction();
        },
        selectPerk: (index) => {
          this.choosePerk(index);
        }
      };
      const gameSceneRef = this;
    }
    computeLayout(w, h) {
      const safeW = Math.max(320, w);
      const safeH = Math.max(300, h);
      const isCompact = safeH < 500 || safeW < 880;
      const safeTop = isCompact ? 10 : 16;
      const safeLeft = isCompact ? 54 : 20;
      const safeRight = isCompact ? 12 : 20;
      const safeBottom = isCompact ? 8 : 14;
      const membraneY = Math.round(safeH * (isCompact ? 0.51 : 0.52));
      const pumpX = Math.round(safeW * 0.5);
      const bilayerH = Math.round(import_phaser2.default.Math.Clamp(safeH * 0.22, 74, 148));
      const pumpSize = Math.round(import_phaser2.default.Math.Clamp(safeH * 0.42, 144, 268));
      const leakScale = pumpSize / 460;
      const innerOff = Math.min(safeW * 0.21, isCompact ? 155 : 245);
      const outerOff = Math.min(safeW * 0.37, isCompact ? 268 : 420);
      return {
        w: safeW,
        h: safeH,
        isCompact,
        safeTop,
        safeLeft,
        safeRight,
        safeBottom,
        membraneY,
        pumpX,
        bilayerH,
        pumpSize,
        leakScale,
        naLeakXs: [pumpX - outerOff, pumpX - innerOff],
        kLeakXs: [pumpX + innerOff, pumpX + outerOff]
      };
    }
    buildWorld() {
      const { w, h, membraneY, pumpX, bilayerH } = this.layout;
      this.bgImage = this.add.image(w * 0.5, h * 0.5, "cytoplasm_bg").setDepth(0);
      this.membraneGlowGfx = this.add.graphics().setDepth(3);
      this.bilayerTile = this.add.tileSprite(w * 0.5, membraneY, w, bilayerH, "phospholipid_tile").setDepth(5);
      for (let i = 0; i < 2; i++) {
        const naCh = this.add.image(this.layout.naLeakXs[i], membraneY, "leak_channel_na").setDepth(7);
        this.leakChannelsNa.push(naCh);
        const kCh = this.add.image(this.layout.kLeakXs[i], membraneY, "leak_channel_k").setDepth(7);
        this.leakChannelsK.push(kCh);
      }
      this.shieldGfx = this.add.graphics().setDepth(9);
      this.beatRingGfx = this.add.graphics().setDepth(8);
      this.pumpSprite = this.add.sprite(pumpX, membraneY, "pump_states", 0).setOrigin(0.5, 0.68).setDepth(10);
      this.pumpPocketGfx = this.add.graphics().setDepth(12);
      this.pumpHitZone = this.add.zone(pumpX, membraneY, 220, 220).setOrigin(0.5, 0.5).setDepth(15).setInteractive({ useHandCursor: true });
      this.pumpHitZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        if (this.screen === "playing") {
          this.handlePumpAction();
        }
      });
      this.actionWaveGfx = this.add.graphics().setDepth(18);
      this.extraLabel = this.add.text(pumpX, membraneY - 120, "\u25B2 EXTRACELLULAR SPACE   \u2022   HIGH Na\u207A  /  LOW K\u207A", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: "13px",
        color: "#64ffea",
        stroke: "#040b14",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setAlpha(0.85).setDepth(11);
      this.intraLabel = this.add.text(pumpX, membraneY + 120, "\u25BC INTRACELLULAR CYTOPLASM   \u2022   LOW Na\u207A  /  HIGH K\u207A", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: "13px",
        color: "#ffb703",
        stroke: "#040b14",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setAlpha(0.85).setDepth(11);
      this.surgeBannerContainer = this.add.container(pumpX, membraneY - 150).setDepth(22).setVisible(false);
      this.surgeBannerBg = this.add.graphics();
      this.surgeBannerText = this.add.text(0, 0, "\u26A1 Na\u207A INFLUX SURGE!", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: "16px",
        color: "#ffb703"
      }).setOrigin(0.5, 0.5);
      this.surgeBannerContainer.add([this.surgeBannerBg, this.surgeBannerText]);
      this.spawnAmbientIons();
    }
    spawnAmbientIons() {
      const { w, h, membraneY } = this.layout;
      for (let i = 0; i < 12; i++) {
        this.createAmbientIon("na", "extra", import_phaser2.default.Math.Between(40, w - 40), import_phaser2.default.Math.Between(75, Math.max(85, membraneY - 75)));
      }
      for (let i = 0; i < 5; i++) {
        this.createAmbientIon("na", "intra", import_phaser2.default.Math.Between(60, w - 60), import_phaser2.default.Math.Between(Math.min(h - 90, membraneY + 75), h - 75));
      }
      for (let i = 0; i < 5; i++) {
        this.createAmbientIon("k", "extra", import_phaser2.default.Math.Between(40, w - 40), import_phaser2.default.Math.Between(75, Math.max(85, membraneY - 75)));
      }
      for (let i = 0; i < 12; i++) {
        this.createAmbientIon("k", "intra", import_phaser2.default.Math.Between(60, w - 60), import_phaser2.default.Math.Between(Math.min(h - 90, membraneY + 75), h - 75));
      }
    }
    createAmbientIon(kind, zone, x, y) {
      const key = kind === "na" ? "ion_na" : "ion_k";
      const baseScale = import_phaser2.default.Math.FloatBetween(0.085, 0.125);
      const sprite = this.add.image(x, y, key).setScale(baseScale).setAlpha(0.72).setDepth(4);
      this.ambientIons.push({
        sprite,
        kind,
        zone,
        vx: import_phaser2.default.Math.FloatBetween(-22, 22),
        vy: import_phaser2.default.Math.FloatBetween(-12, 12),
        baseScale,
        phase: import_phaser2.default.Math.FloatBetween(0, Math.PI * 2)
      });
    }
    buildHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(30);
      this.hudGfx = this.add.graphics();
      this.crackleGfx = this.add.graphics();
      this.atpTitleText = this.add.text(0, 0, "ATP FUEL", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: "13px",
        color: COLORS.textAmber
      });
      this.atpCountText = this.add.text(0, 0, "8 / 8", {
        fontFamily: "SpaceMono",
        fontStyle: "bold",
        fontSize: "16px",
        color: COLORS.textMain
      }).setOrigin(1, 0);
      this.atpWarnText = this.add.text(0, 0, "LOW ATP!", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: "12px",
        color: COLORS.textDanger
      }).setVisible(false);
      this.roundScoreText = this.add.text(0, 0, "ROUND 1   \u2022   SCORE 0", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: "14px",
        color: COLORS.textMain
      }).setOrigin(0.5, 0);
      this.timerText = this.add.text(0, 0, "NEXT SIGNAL: 22.0s", {
        fontFamily: "SpaceMono",
        fontStyle: "bold",
        fontSize: "14px",
        color: COLORS.textTeal
      }).setOrigin(0.5, 0);
      this.chargeLabelText = this.add.text(0, 0, "RECHARGE NEURON TO -65 mV", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: "11px",
        color: COLORS.textMuted
      }).setOrigin(0.5, 0);
      this.voltageTitleText = this.add.text(0, 0, "MEMBRANE VOLTAGE", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: "12px",
        color: COLORS.textTeal
      });
      this.voltageValueText = this.add.text(0, 0, "-44.0 mV", {
        fontFamily: "SpaceMono",
        fontStyle: "bold",
        fontSize: "20px",
        color: COLORS.textMain
      }).setOrigin(1, 0);
      this.voltageTargetText = this.add.text(0, 0, "TARGET: -65 mV", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: "12px",
        color: COLORS.textAmber
      });
      this.muteBtnContainer = this.add.container(0, 0).setDepth(35);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "\u{1F50A}", {
        fontFamily: "ChakraPetch",
        fontSize: "18px",
        color: COLORS.textMain
      }).setOrigin(0.5, 0.5);
      const muteZone = this.add.zone(0, 0, 44, 44).setInteractive({ useHandCursor: true });
      muteZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.records.muted = muted;
        saveRecords(this.records);
        this.refreshMuteButton();
        if (!muted) this.audio.playSfx("sfx_click", 0.45);
      });
      this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText, muteZone]);
      this.actionDockContainer = this.add.container(0, 0).setDepth(32);
      this.pumpBtnBg = this.add.graphics();
      this.pumpBtnLabel = this.add.text(0, -8, "BIND Na\u207A (0/3)", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: "17px",
        color: "#040b14"
      }).setOrigin(0.5, 0.5);
      this.pumpBtnSub = this.add.text(0, 12, "SPACE / TAP PUMP", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: "11px",
        color: "#040b14"
      }).setOrigin(0.5, 0.5);
      this.pumpBtnZone = this.add.zone(0, 0, 240, 54).setInteractive({ useHandCursor: true });
      this.pumpBtnZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        if (this.screen === "playing") {
          this.handlePumpAction();
        }
      });
      this.shieldBtnBg = this.add.graphics();
      this.shieldBtnLabel = this.add.text(0, -7, "SHIELD \xD71", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: "14px",
        color: COLORS.textMain
      }).setOrigin(0.5, 0.5);
      this.shieldBtnSub = this.add.text(0, 11, "[E] SEAL LEAKS", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: "11px",
        color: COLORS.textTeal
      }).setOrigin(0.5, 0.5);
      this.shieldBtnZone = this.add.zone(0, 0, 136, 54).setInteractive({ useHandCursor: true });
      this.shieldBtnZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        if (this.screen === "playing") {
          this.handleShieldAction();
        }
      });
      this.actionDockContainer.add([
        this.pumpBtnBg,
        this.pumpBtnLabel,
        this.pumpBtnSub,
        this.pumpBtnZone,
        this.shieldBtnBg,
        this.shieldBtnLabel,
        this.shieldBtnSub,
        this.shieldBtnZone
      ]);
      this.hudContainer.add([
        this.hudGfx,
        this.crackleGfx,
        this.atpTitleText,
        this.atpCountText,
        this.atpWarnText,
        this.roundScoreText,
        this.timerText,
        this.chargeLabelText,
        this.voltageTitleText,
        this.voltageValueText,
        this.voltageTargetText
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
      this.muteBtnContainer.setScrollFactor(0, 0, true);
      this.actionDockContainer.setScrollFactor(0, 0, true);
      this.refreshMuteButton();
    }
    refreshMuteButton() {
      if (!this.muteBtnBg || !this.muteBtnText) return;
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(COLORS.panelBg, 0.9);
      this.muteBtnBg.fillRoundedRect(-22, -22, 44, 44, 10);
      this.muteBtnBg.lineStyle(1.5, this.audio.muted ? 6583435 : COLORS.teal, 0.85);
      this.muteBtnBg.strokeRoundedRect(-22, -22, 44, 44, 10);
      this.muteBtnText.setText(this.audio.muted ? "\u{1F507}" : "\u{1F50A}");
    }
    buildOverlays() {
      this.titleOverlay = this.add.container(0, 0).setDepth(50);
      this.perkOverlay = this.add.container(0, 0).setDepth(50);
      this.gameOverOverlay = this.add.container(0, 0).setDepth(50);
      this.rebuildTitleOverlay();
    }
    rebuildTitleOverlay() {
      this.titleOverlay.removeAll(true);
      const { w, h, isCompact } = this.layout;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const backdrop = this.add.rectangle(cx, cy, w, h, 264980, 0.62);
      const cardW = Math.min(w - 32, isCompact ? 560 : 650);
      const cardH = Math.min(h - 24, isCompact ? 320 : 410);
      const panel = this.add.graphics();
      panel.fillStyle(398113, 0.92);
      panel.fillRoundedRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 16);
      panel.lineStyle(2, COLORS.teal, 0.85);
      panel.strokeRoundedRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 16);
      panel.lineStyle(1, COLORS.amber, 0.35);
      panel.strokeRoundedRect(cx - cardW * 0.5 + 6, cy - cardH * 0.5 + 6, cardW - 12, cardH - 12, 12);
      const topY = cy - cardH * 0.5;
      const badge = this.add.text(cx, topY + (isCompact ? 22 : 30), "ACTIVE TRANSPORT  \u2022  ATP HYDROLYSIS", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: isCompact ? "11px" : "13px",
        color: COLORS.textAmber,
        letterSpacing: 2
      }).setOrigin(0.5, 0.5);
      const title = this.add.text(cx, topY + (isCompact ? 54 : 74), "MEMBRANE ION PUMP", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: isCompact ? "32px" : "46px",
        color: COLORS.textTeal,
        stroke: "#031520",
        strokeThickness: 6
      }).setOrigin(0.5, 0.5);
      const subtitle = this.add.text(
        cx,
        topY + (isCompact ? 88 : 118),
        "Recharge the neuron to -70 mV before the next nerve signal fires.\nPump 3 Na\u207A out and 2 K\u207A in uphill using limited ATP fuel.",
        {
          fontFamily: "ChakraPetch",
          fontSize: isCompact ? "13px" : "15px",
          color: COLORS.textMain,
          align: "center",
          lineSpacing: 4,
          wordWrap: { width: cardW - 44 }
        }
      ).setOrigin(0.5, 0.5);
      const stripY = topY + (isCompact ? 150 : 196);
      const stepW = (cardW - 56) / 3;
      const steps = [
        { num: "1", label: "BIND 3 Na\u207A", sub: "Inside \u2192 Pump", color: COLORS.amber, hex: "#ffb703" },
        { num: "2", label: "SPEND 1 ATP", sub: "Flip & Eject 3 Na\u207A", color: COLORS.amberHot, hex: "#ff8c00" },
        { num: "3", label: "BIND 2 K\u207A", sub: "Flip & Restore -mV", color: COLORS.teal, hex: "#00f5d4" }
      ];
      const stepItems = [];
      steps.forEach((s, idx) => {
        const sx = cx - stepW + idx * stepW;
        const box = this.add.graphics();
        box.fillStyle(597294, 0.95);
        box.fillRoundedRect(sx - stepW * 0.46, stripY - (isCompact ? 28 : 34), stepW * 0.92, isCompact ? 56 : 68, 10);
        box.lineStyle(1.5, s.color, 0.8);
        box.strokeRoundedRect(sx - stepW * 0.46, stripY - (isCompact ? 28 : 34), stepW * 0.92, isCompact ? 56 : 68, 10);
        const t1 = this.add.text(sx, stripY - (isCompact ? 9 : 11), `${s.num}. ${s.label}`, {
          fontFamily: "ChakraPetch",
          fontStyle: "bold",
          fontSize: isCompact ? "12px" : "14px",
          color: s.hex
        }).setOrigin(0.5, 0.5);
        const t2 = this.add.text(sx, stripY + (isCompact ? 11 : 14), s.sub, {
          fontFamily: "ChakraPetch",
          fontSize: isCompact ? "11px" : "12px",
          color: COLORS.textMuted
        }).setOrigin(0.5, 0.5);
        stepItems.push(box, t1, t2);
      });
      const hintY = topY + (isCompact ? 204 : 264);
      const controlHint = this.coarsePointer ? "Tap the Pump or Action Button to cycle \u2022 Tap Shield to block leaks" : "SPACE / Click Pump to cycle \u2022 E / SHIFT for Ion Shield \u2022 M to Mute";
      const hint = this.add.text(cx, hintY, controlHint, {
        fontFamily: "ChakraPetch",
        fontSize: isCompact ? "11px" : "13px",
        color: COLORS.textMuted,
        align: "center"
      }).setOrigin(0.5, 0.5);
      const bestText = this.add.text(
        cx,
        hintY + (isCompact ? 20 : 24),
        this.records.bestScore > 0 ? `BEST SCORE: ${this.records.bestScore}   \u2022   HIGHEST ROUND: ${this.records.bestRound}` : "WATCH PASSIVE LEAK CHANNELS & ION SURGES!",
        {
          fontFamily: "SpaceMono",
          fontStyle: "bold",
          fontSize: isCompact ? "11px" : "12px",
          color: COLORS.textAmber
        }
      ).setOrigin(0.5, 0.5);
      const btnY = cy + cardH * 0.5 - (isCompact ? 38 : 48);
      const btnW = isCompact ? 220 : 260;
      const btnH = isCompact ? 46 : 54;
      const btnBg = this.add.graphics();
      const drawStartBtn = (hovered) => {
        btnBg.clear();
        btnBg.fillStyle(hovered ? COLORS.tealBright : COLORS.teal, 1);
        btnBg.fillRoundedRect(cx - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 12);
        btnBg.lineStyle(2, 16777215, hovered ? 0.9 : 0.45);
        btnBg.strokeRoundedRect(cx - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 12);
      };
      drawStartBtn(false);
      const btnLabel = this.add.text(cx, btnY, "START PUMPING", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: isCompact ? "18px" : "21px",
        color: "#040b14"
      }).setOrigin(0.5, 0.5);
      const btnZone = this.add.zone(cx, btnY, btnW, btnH).setInteractive({ useHandCursor: true });
      btnZone.on("pointerover", () => drawStartBtn(true));
      btnZone.on("pointerout", () => drawStartBtn(false));
      btnZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.6);
        this.startNewRun();
      });
      this.titleOverlay.add([
        backdrop,
        panel,
        badge,
        title,
        subtitle,
        ...stepItems,
        hint,
        bestText,
        btnBg,
        btnLabel,
        btnZone
      ]);
      this.titleOverlay.setScrollFactor(0, 0, true);
    }
    rebuildPerkOverlay() {
      this.perkOverlay.removeAll(true);
      const { w, h, isCompact } = this.layout;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const backdrop = this.add.rectangle(cx, cy, w, h, 264980, 0.78);
      const headerY = isCompact ? 38 : Math.max(66, cy - 175);
      const header = this.add.text(cx, headerY, `NERVE SIGNAL FIRED!  \u2022  ROUND ${this.round} CLEARED`, {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: isCompact ? "22px" : "30px",
        color: COLORS.textTeal,
        stroke: "#031520",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5);
      const sub = this.add.text(
        cx,
        headerY + (isCompact ? 26 : 34),
        `Select 1 Molecular Upgrade for Round ${this.round + 1}  (Click or press 1 / 2 / 3)`,
        {
          fontFamily: "ChakraPetch",
          fontSize: isCompact ? "13px" : "15px",
          color: COLORS.textMain
        }
      ).setOrigin(0.5, 0.5);
      const gap = isCompact ? 12 : 20;
      const maxTotalW = Math.min(w - 32, 900);
      const cardW = Math.floor((maxTotalW - gap * 2) / 3);
      const cardH = isCompact ? Math.min(h - 115, 224) : 258;
      const cardsY = cy + (isCompact ? 26 : 24);
      const elements = [backdrop, header, sub];
      this.currentPerks.forEach((perk, idx) => {
        const cardX = cx + (idx - 1) * (cardW + gap);
        const cardBg = this.add.graphics();
        const drawCard = (hover) => {
          cardBg.clear();
          cardBg.fillStyle(hover ? 730424 : 464678, 0.96);
          cardBg.fillRoundedRect(cardX - cardW * 0.5, cardsY - cardH * 0.5, cardW, cardH, 14);
          cardBg.lineStyle(hover ? 2.5 : 1.8, perk.accentColor, hover ? 1 : 0.8);
          cardBg.strokeRoundedRect(cardX - cardW * 0.5, cardsY - cardH * 0.5, cardW, cardH, 14);
        };
        drawCard(false);
        const topCard = cardsY - cardH * 0.5;
        const tag = this.add.text(cardX, topCard + (isCompact ? 20 : 24), `[${idx + 1}]  ${perk.tag}`, {
          fontFamily: "SpaceMono",
          fontStyle: "bold",
          fontSize: isCompact ? "11px" : "12px",
          color: perk.accentHex
        }).setOrigin(0.5, 0.5);
        const iconKey = perk.category === "atp" ? "atp_molecule" : perk.category === "speed" ? "ion_k" : "leak_channel_k";
        const icon = this.add.image(cardX, topCard + (isCompact ? 56 : 70), iconKey).setScale(isCompact ? 0.16 : 0.21);
        const title = this.add.text(cardX, topCard + (isCompact ? 96 : 118), perk.title, {
          fontFamily: "ChakraPetch",
          fontStyle: "bold",
          fontSize: isCompact ? "15px" : "18px",
          color: COLORS.textMain,
          align: "center",
          wordWrap: { width: cardW - 22 }
        }).setOrigin(0.5, 0.5);
        const desc = this.add.text(cardX, topCard + (isCompact ? 142 : 172), perk.description, {
          fontFamily: "ChakraPetch",
          fontSize: isCompact ? "12px" : "14px",
          color: COLORS.textMuted,
          align: "center",
          lineSpacing: 3,
          wordWrap: { width: cardW - 24 }
        }).setOrigin(0.5, 0.5);
        const selectPill = this.add.text(cardX, cardsY + cardH * 0.5 - (isCompact ? 20 : 24), "SELECT UPGRADE", {
          fontFamily: "ChakraPetch",
          fontStyle: "bold",
          fontSize: isCompact ? "12px" : "13px",
          color: perk.accentHex
        }).setOrigin(0.5, 0.5);
        const zone = this.add.zone(cardX, cardsY, cardW, cardH).setInteractive({ useHandCursor: true });
        zone.on("pointerover", () => drawCard(true));
        zone.on("pointerout", () => drawCard(false));
        zone.on("pointerdown", () => {
          this.audio.unlockAndStartBgm();
          this.choosePerk(idx);
        });
        elements.push(cardBg, tag, icon, title, desc, selectPill, zone);
      });
      this.perkOverlay.add(elements);
      this.perkOverlay.setScrollFactor(0, 0, true);
    }
    rebuildGameOverOverlay() {
      this.gameOverOverlay.removeAll(true);
      const { w, h, isCompact } = this.layout;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const backdrop = this.add.rectangle(cx, cy, w, h, 264980, 0.78);
      const cardW = Math.min(w - 32, isCompact ? 480 : 540);
      const cardH = Math.min(h - 28, isCompact ? 290 : 350);
      const panel = this.add.graphics();
      panel.fillStyle(1247756, 0.94);
      panel.fillRoundedRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 16);
      panel.lineStyle(2, COLORS.amberHot, 0.9);
      panel.strokeRoundedRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 16);
      const topY = cy - cardH * 0.5;
      const title = this.add.text(cx, topY + (isCompact ? 36 : 48), "MEMBRANE COLLAPSED", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: isCompact ? "28px" : "36px",
        color: COLORS.textDanger
      }).setOrigin(0.5, 0.5);
      const reason = this.add.text(cx, topY + (isCompact ? 68 : 88), this.lastGameOverReason || "ATP depleted \u2014 resting gradient lost.", {
        fontFamily: "ChakraPetch",
        fontSize: isCompact ? "13px" : "15px",
        color: COLORS.textAmber,
        align: "center",
        wordWrap: { width: cardW - 40 }
      }).setOrigin(0.5, 0.5);
      const stats = this.add.text(
        cx,
        topY + (isCompact ? 136 : 168),
        `SCORE: ${this.score}   \u2022   BEST: ${this.records.bestScore}
ROUNDS REACHED: ${this.round}   \u2022   PUMP CYCLES: ${this.cyclesCompleted}
IONS PUMPED UPHILL: ${this.totalIonsPumped}`,
        {
          fontFamily: "SpaceMono",
          fontStyle: "bold",
          fontSize: isCompact ? "13px" : "15px",
          color: COLORS.textMain,
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5, 0.5);
      const btnY = cy + cardH * 0.5 - (isCompact ? 42 : 52);
      const btnW = 220;
      const btnH = isCompact ? 46 : 52;
      const btnBg = this.add.graphics();
      const drawRetry = (hover) => {
        btnBg.clear();
        btnBg.fillStyle(hover ? COLORS.amber : COLORS.teal, 1);
        btnBg.fillRoundedRect(cx - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 12);
      };
      drawRetry(false);
      const btnLabel = this.add.text(cx, btnY, "RETRY MEMBRANE", {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: isCompact ? "17px" : "19px",
        color: "#040b14"
      }).setOrigin(0.5, 0.5);
      const btnZone = this.add.zone(cx, btnY, btnW, btnH).setInteractive({ useHandCursor: true });
      btnZone.on("pointerover", () => drawRetry(true));
      btnZone.on("pointerout", () => drawRetry(false));
      btnZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.6);
        this.startNewRun();
      });
      this.gameOverOverlay.add([backdrop, panel, title, reason, stats, btnBg, btnLabel, btnZone]);
      this.gameOverOverlay.setScrollFactor(0, 0, true);
    }
    bindInputs() {
      this.input.keyboard?.on("keydown", (event) => {
        this.audio.unlockAndStartBgm();
        const code = event.code;
        if (code === "KeyM") {
          const muted = this.audio.toggleMute();
          this.records.muted = muted;
          saveRecords(this.records);
          this.refreshMuteButton();
          return;
        }
        if (this.screen === "title") {
          if (code === "Space" || code === "Enter") {
            event.preventDefault();
            this.audio.playSfx("sfx_click", 0.6);
            this.startNewRun();
          }
          return;
        }
        if (this.screen === "perk") {
          if (code === "Digit1") this.choosePerk(0);
          else if (code === "Digit2") this.choosePerk(1);
          else if (code === "Digit3") this.choosePerk(2);
          return;
        }
        if (this.screen === "gameover") {
          if (code === "Space" || code === "Enter" || code === "KeyR") {
            event.preventDefault();
            this.audio.playSfx("sfx_click", 0.6);
            this.startNewRun();
          }
          return;
        }
        if (code === "Space" || code === "Enter" || code === "KeyA" || code === "KeyD" || code === "KeyW" || code === "ArrowLeft" || code === "ArrowRight" || code === "ArrowUp" || code === "Digit1" || code === "Digit2" || code === "Digit3") {
          event.preventDefault();
          this.handlePumpAction();
        } else if (code === "KeyE" || code === "ShiftLeft" || code === "ShiftRight") {
          event.preventDefault();
          this.handleShieldAction();
        }
      });
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      let pumpDown = false;
      let shieldDown = false;
      let startDown = false;
      for (const pad of pads) {
        if (!pad) continue;
        if (pad.buttons[0]?.pressed) pumpDown = true;
        if (pad.buttons[1]?.pressed || pad.buttons[5]?.pressed) shieldDown = true;
        if (pad.buttons[9]?.pressed) startDown = true;
      }
      if (pumpDown && !this.prevGamepadPump || startDown && !this.prevGamepadStart) {
        this.audio.unlockAndStartBgm();
        if (this.screen === "title" || this.screen === "gameover") {
          this.startNewRun();
        } else if (this.screen === "playing") {
          this.handlePumpAction();
        } else if (this.screen === "perk") {
          this.choosePerk(0);
        }
      }
      if (shieldDown && !this.prevGamepadShield && this.screen === "playing") {
        this.handleShieldAction();
      }
      this.prevGamepadPump = pumpDown;
      this.prevGamepadShield = shieldDown;
      this.prevGamepadStart = startDown;
    }
    showScreen(next) {
      this.screen = next;
      this.titleOverlay.setVisible(next === "title");
      this.perkOverlay.setVisible(next === "perk");
      this.gameOverOverlay.setVisible(next === "gameover");
      this.hudContainer.setVisible(next !== "title");
      this.actionDockContainer.setVisible(next === "playing");
      if (next !== "playing") {
        this.surgeBannerContainer.setVisible(false);
      }
    }
    startNewRun() {
      this.mods = createDefaultMods();
      this.score = 0;
      this.round = 1;
      this.cyclesCompleted = 0;
      this.totalIonsPumped = 0;
      this.atp = this.mods.maxAtp;
      this.beginRound(1);
      this.showScreen("playing");
    }
    beginRound(roundNum) {
      this.round = roundNum;
      this.roundConfig = getRoundConfig(roundNum);
      this.voltage = this.roundConfig.startVoltage;
      this.thresholdOffsetMv = 0;
      this.effectiveTargetVoltage = this.roundConfig.targetVoltage;
      this.roundTimer = this.roundConfig.durationSec;
      this.chargeProgress = 0;
      this.overtimeActive = false;
      this.atpRegenProgress = 0;
      this.atp = Math.min(this.mods.maxAtp, Math.max(this.atp, Math.ceil(this.mods.maxAtp * 0.75)));
      this.phase = "E1_BIND_NA";
      this.phaseTimer = 0;
      this.boundNa = 0;
      this.boundK = 0;
      this.clearBoundIonSprites();
      this.pumpSprite.setFrame(0);
      this.activeSurge = null;
      this.surgeRemaining = 0;
      this.surgeCooldown = Math.max(4.5, this.roundConfig.surgeIntervalSec * 0.65);
      this.thresholdShiftTimer = 7.5;
      this.shieldActiveSec = this.mods.startShieldSec;
      this.roundClearLockTimer = 0;
      this.surgeBannerContainer.setVisible(false);
      this.spawnFloatingText(
        this.layout.pumpX,
        this.layout.membraneY - this.layout.pumpSize * 0.56,
        `ROUND ${roundNum} \u2014 TARGET ${Math.round(this.effectiveTargetVoltage)} mV`,
        COLORS.textTeal,
        18
      );
    }
    choosePerk(index) {
      if (this.screen !== "perk") return;
      const perk = this.currentPerks[index];
      if (!perk) return;
      this.audio.playSfx("sfx_click", 0.65);
      const applied = applyPerk(perk.id, this.mods, this.atp);
      this.mods = applied.mods;
      this.atp = applied.atp;
      this.beginRound(this.round + 1);
      this.showScreen("playing");
    }
    clearBoundIonSprites() {
      for (const s of this.boundIonSprites) {
        s.destroy();
      }
      this.boundIonSprites = [];
    }
    isOnBeatSync() {
      const beatPos = this.beatClock % PUMP_CONSTANTS.BEAT_INTERVAL_SEC / PUMP_CONSTANTS.BEAT_INTERVAL_SEC;
      return beatPos <= PUMP_CONSTANTS.SYNC_WINDOW_RATIO || beatPos >= 1 - PUMP_CONSTANTS.SYNC_WINDOW_RATIO;
    }
    handlePumpAction() {
      if (this.screen !== "playing" || this.paused || this.roundClearLockTimer > 0) return;
      const synced = this.isOnBeatSync();
      const { pumpX, membraneY, pumpSize } = this.layout;
      if (this.phase === "E1_BIND_NA") {
        if (this.boundNa < 3) {
          this.boundNa++;
          this.audio.playSfx("sfx_bind_na", 0.6, 0.92 + this.boundNa * 0.12);
          vibratePulse(10);
          this.animateBindIon("na", this.boundNa - 1);
          this.pulsePumpSquash(1.06, 0.95);
          if (synced) {
            this.score += 15;
            this.spawnFloatingText(pumpX + 68, membraneY + 26, "SYNC +15", COLORS.textAmber, 13);
          }
          if (this.boundNa >= 3) {
            this.phase = "E1_HYDROLYZE";
          }
        }
        return;
      }
      if (this.phase === "E1_HYDROLYZE") {
        if (this.atp < 1) {
          this.audio.playSfx("sfx_crackle", 0.7);
          this.cameras.main.shake(120, 8e-3);
          this.spawnFloatingText(pumpX, membraneY - 24, "NO ATP FUEL!", COLORS.textDanger, 18);
          if (this.voltage > this.effectiveTargetVoltage + 12) {
            this.triggerGameOver("ATP depleted! Active transport stalled and membrane potential collapsed.");
          }
          return;
        }
        this.atp = Math.max(0, this.atp - 1);
        this.audio.playSfx("sfx_atp_snap", 0.78);
        vibratePulse(18);
        this.cameras.main.shake(90, 45e-4);
        this.animateAtpHydrolysis();
        this.phase = "FLIPPING_OUT";
        this.phaseTimer = PUMP_CONSTANTS.BASE_FLIP_OUT_SEC / this.mods.flipSpeedMult;
        this.ejectBoundIons("na");
        this.totalIonsPumped += 3;
        this.score += synced ? 75 : 50;
        this.spawnFloatingText(
          pumpX,
          membraneY - pumpSize * 0.36,
          synced ? "3 Na\u207A OUT!  ATP SYNC!" : "3 Na\u207A OUT  (1 ATP \u2192 ADP+P\u1D62)",
          COLORS.textAmber,
          15
        );
        this.pulsePumpSquash(0.84, 1.15);
        return;
      }
      if (this.phase === "E2_BIND_K") {
        if (this.boundK < 2) {
          this.boundK++;
          this.audio.playSfx("sfx_bind_k", 0.62, 0.95 + this.boundK * 0.14);
          vibratePulse(10);
          this.animateBindIon("k", this.boundK - 1);
          this.pulsePumpSquash(1.06, 0.95);
          if (this.boundK >= 2) {
            this.phase = "FLIPPING_IN";
            this.phaseTimer = PUMP_CONSTANTS.BASE_FLIP_IN_SEC / this.mods.flipSpeedMult;
            this.audio.playSfx("sfx_flip", 0.72);
            this.ejectBoundIons("k");
            this.totalIonsPumped += 2;
            this.cyclesCompleted++;
            const syncMult = synced ? PUMP_CONSTANTS.SYNC_BONUS_MULT : 1;
            const restoreMv = PUMP_CONSTANTS.BASE_VOLTAGE_RESTORE_MV * this.mods.voltagePowerMult * syncMult;
            this.voltage = Math.max(PUMP_CONSTANTS.MIN_VOLTAGE_MV, this.voltage - restoreMv);
            const cyclePoints = Math.round((synced ? 160 : 120) * (1 + (this.round - 1) * 0.15));
            this.score += cyclePoints;
            this.spawnFloatingText(
              pumpX,
              membraneY + pumpSize * 0.36,
              synced ? `2 K\u207A IN!  -${restoreMv.toFixed(1)} mV SYNC!` : `2 K\u207A IN!  -${restoreMv.toFixed(1)} mV`,
              COLORS.textTeal,
              16
            );
            this.pulsePumpSquash(1.16, 0.86);
            if (this.score > this.records.bestScore) {
              this.records.bestScore = this.score;
            }
            this.records.totalCycles++;
          }
        }
        return;
      }
    }
    handleShieldAction() {
      if (this.screen !== "playing" || this.paused) return;
      if (this.shieldActiveSec > 0 || this.mods.shieldCharges <= 0) return;
      this.mods.shieldCharges--;
      this.shieldActiveSec = this.mods.shieldDurationSec;
      this.audio.playSfx("sfx_shield", 0.72);
      vibratePulse(16);
      this.spawnFloatingText(
        this.layout.pumpX,
        this.layout.membraneY - this.layout.pumpSize * 0.48,
        `ION SHIELD ACTIVE (${this.mods.shieldDurationSec.toFixed(1)}s)`,
        "#38bdf8",
        17
      );
    }
    pulsePumpSquash(sx, sy) {
      const baseScale = this.layout.pumpSize / 512;
      this.tweens.killTweensOf(this.pumpSprite);
      this.pumpSprite.setScale(baseScale * sx, baseScale * sy);
      this.tweens.add({
        targets: this.pumpSprite,
        scaleX: baseScale,
        scaleY: baseScale,
        duration: 180,
        ease: "Back.easeOut"
      });
    }
    getPocketPosition(kind, slot) {
      const { pumpX, membraneY, pumpSize } = this.layout;
      if (kind === "na") {
        const offsets2 = [
          { dx: -0.11, dy: 0.12 },
          { dx: 0, dy: 0.04 },
          { dx: 0.11, dy: 0.12 }
        ];
        const o2 = offsets2[slot % 3];
        return { x: pumpX + o2.dx * pumpSize, y: membraneY + o2.dy * pumpSize };
      }
      const offsets = [
        { dx: -0.09, dy: -0.14 },
        { dx: 0.09, dy: -0.14 }
      ];
      const o = offsets[slot % 2];
      return { x: pumpX + o.dx * pumpSize, y: membraneY + o.dy * pumpSize };
    }
    animateBindIon(kind, slot) {
      const { pumpX, membraneY, pumpSize } = this.layout;
      const startY = kind === "na" ? membraneY + pumpSize * 0.52 : membraneY - pumpSize * 0.52;
      const startX = pumpX + import_phaser2.default.Math.Between(-50, 50);
      const target = this.getPocketPosition(kind, slot);
      const ionScale = pumpSize / 260 * 0.13;
      const spr = this.add.image(startX, startY, kind === "na" ? "ion_na" : "ion_k").setScale(ionScale * 0.7).setDepth(13);
      this.boundIonSprites.push(spr);
      this.tweens.add({
        targets: spr,
        x: target.x,
        y: target.y,
        scale: ionScale,
        duration: 130,
        ease: "Cubic.easeOut"
      });
    }
    ejectBoundIons(kind) {
      const { pumpX, membraneY, pumpSize } = this.layout;
      const toEject = [...this.boundIonSprites];
      this.boundIonSprites = [];
      const targetY = kind === "na" ? membraneY - pumpSize * 0.68 : membraneY + pumpSize * 0.68;
      toEject.forEach((spr, idx) => {
        const spreadX = (idx - (toEject.length - 1) * 0.5) * 44;
        this.tweens.add({
          targets: spr,
          x: pumpX + spreadX,
          y: targetY,
          alpha: 0,
          scale: spr.scale * 1.25,
          duration: 340,
          ease: "Cubic.easeOut",
          onComplete: () => spr.destroy()
        });
      });
    }
    animateAtpHydrolysis() {
      const { pumpX, membraneY, pumpSize } = this.layout;
      const atpSpr = this.add.image(pumpX + pumpSize * 0.34, membraneY + pumpSize * 0.28, "atp_molecule").setScale(pumpSize / 260 * 0.24).setDepth(14);
      this.tweens.add({
        targets: atpSpr,
        x: pumpX + pumpSize * 0.12,
        y: membraneY + pumpSize * 0.08,
        scale: atpSpr.scale * 1.35,
        alpha: 0,
        angle: 65,
        duration: 280,
        ease: "Cubic.easeIn",
        onComplete: () => atpSpr.destroy()
      });
    }
    spawnFloatingText(x, y, msg, color, size = 15) {
      const txt = this.add.text(x, y, msg, {
        fontFamily: "ChakraPetch",
        fontStyle: "bold",
        fontSize: `${size}px`,
        color,
        stroke: "#040b14",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(26);
      this.floatingLabels.push({ text: txt, vy: -36, life: 0, maxLife: 0.95 });
    }
    spawnLeakParticle(kind, fast = false) {
      const { membraneY, bilayerH, pumpSize } = this.layout;
      const xs = kind === "na" ? this.layout.naLeakXs : this.layout.kLeakXs;
      const chX = xs[import_phaser2.default.Math.Between(0, 1)];
      const span = bilayerH * 0.95;
      const startY = kind === "na" ? membraneY - span : membraneY + span;
      const endY = kind === "na" ? membraneY + span : membraneY - span;
      const spr = this.add.image(chX + import_phaser2.default.Math.FloatBetween(-5, 5), startY, kind === "na" ? "ion_na" : "ion_k").setScale(pumpSize / 260 * 0.115).setDepth(8);
      this.leakIons.push({
        sprite: spr,
        kind,
        startX: spr.x,
        startY,
        endY,
        t: 0,
        duration: fast ? 0.55 : 1.05
      });
    }
    triggerRoundClear() {
      this.audio.playSfx("sfx_round_clear", 0.8);
      this.actionWaveProgress = 0;
      this.roundClearLockTimer = 0.85;
      const bonus = 250 + this.round * 100;
      this.score += bonus;
      this.records.bestScore = Math.max(this.records.bestScore, this.score);
      this.records.bestRound = Math.max(this.records.bestRound, this.round + 1);
      saveRecords(this.records);
      this.spawnFloatingText(
        this.layout.pumpX,
        this.layout.membraneY - 12,
        `ACTION POTENTIAL FIRED!  +${bonus}`,
        COLORS.textTeal,
        22
      );
    }
    triggerGameOver(reason) {
      if (this.screen === "gameover") return;
      this.lastGameOverReason = reason;
      this.audio.playSfx("sfx_gameover", 0.78);
      this.audio.updateDangerCrackle(0);
      this.records.bestScore = Math.max(this.records.bestScore, this.score);
      this.records.bestRound = Math.max(this.records.bestRound, this.round);
      saveRecords(this.records);
      this.rebuildGameOverOverlay();
      this.showScreen("gameover");
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.pollGamepad();
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      this.renderDynamicVisuals();
    }
    stepSimulation(dt) {
      this.simTime += dt;
      this.beatClock += dt;
      this.bilayerTile.tilePositionX += dt * 10;
      this.updateAmbientIons(dt);
      this.updateLeakIons(dt);
      this.updateFloatingLabels(dt);
      if (this.actionWaveProgress >= 0) {
        this.actionWaveProgress += dt * 1.6;
        if (this.actionWaveProgress > 1.2) {
          this.actionWaveProgress = -1;
        }
      }
      if (this.screen !== "playing") {
        this.audio.updateDangerCrackle(0);
        this.leakSpawnTimer -= dt;
        if (this.leakSpawnTimer <= 0) {
          this.leakSpawnTimer = 1.1;
          this.spawnLeakParticle(Math.random() < 0.5 ? "na" : "k", false);
        }
        return;
      }
      if (this.roundClearLockTimer > 0) {
        this.roundClearLockTimer -= dt;
        if (this.roundClearLockTimer <= 0) {
          this.currentPerks = pickThreePerks();
          this.rebuildPerkOverlay();
          this.showScreen("perk");
        }
        return;
      }
      if (this.phase === "FLIPPING_OUT") {
        this.phaseTimer -= dt;
        if (this.phaseTimer <= 0) {
          this.pumpSprite.setFrame(1);
          this.boundNa = 0;
          this.boundK = 0;
          this.phase = "E2_BIND_K";
        }
      } else if (this.phase === "FLIPPING_IN") {
        this.phaseTimer -= dt;
        if (this.phaseTimer <= 0) {
          this.pumpSprite.setFrame(0);
          this.boundK = 0;
          this.boundNa = 0;
          this.phase = "E1_BIND_NA";
        }
      }
      const regenRate = this.roundConfig.atpRegenPerSec * this.mods.atpRegenMult;
      if (this.atp < this.mods.maxAtp) {
        this.atpRegenProgress += regenRate * dt;
        if (this.atpRegenProgress >= 1) {
          const gained = Math.floor(this.atpRegenProgress);
          this.atp = Math.min(this.mods.maxAtp, this.atp + gained);
          this.atpRegenProgress -= gained;
        }
      } else {
        this.atpRegenProgress = 0;
      }
      if (this.shieldActiveSec > 0) {
        this.shieldActiveSec = Math.max(0, this.shieldActiveSec - dt);
      }
      if (this.activeSurge) {
        this.surgeRemaining -= dt;
        if (this.surgeRemaining <= 0) {
          this.activeSurge = null;
          this.surgeCooldown = this.roundConfig.surgeIntervalSec;
          this.surgeBannerContainer.setVisible(false);
        }
      } else {
        this.surgeCooldown -= dt;
        if (this.surgeCooldown <= 0) {
          this.activeSurge = Math.random() < 0.55 ? "NA_INFLUX" : "K_EFFLUX";
          this.surgeRemaining = this.roundConfig.surgeDurationSec;
          this.audio.playSfx("sfx_surge", 0.65);
          this.surgeBannerText.setText(
            this.activeSurge === "NA_INFLUX" ? "\u26A1 Na\u207A INFLUX SURGE \u2014 PUMP RAPIDLY!" : "\u26A1 K\u207A EFFLUX SURGE \u2014 RESTORE GRADIENT!"
          );
          this.surgeBannerText.setColor(this.activeSurge === "NA_INFLUX" ? COLORS.textAmber : COLORS.textTeal);
          this.surgeBannerContainer.setVisible(true);
        }
      }
      if (this.roundConfig.thresholdShiftEnabled) {
        this.thresholdShiftTimer -= dt;
        if (this.thresholdShiftTimer <= 0) {
          this.thresholdShiftTimer = 8.5;
          this.thresholdOffsetMv = this.thresholdOffsetMv === 0 ? -this.roundConfig.shiftAmountMv : 0;
          this.effectiveTargetVoltage = this.roundConfig.targetVoltage + this.thresholdOffsetMv;
          this.spawnFloatingText(
            this.layout.w - this.layout.safeRight - 110,
            this.layout.safeTop + 82,
            `THRESHOLD SHIFT \u2192 ${Math.round(this.effectiveTargetVoltage)} mV`,
            COLORS.textAmber,
            13
          );
        }
      }
      const shieldMult = this.shieldActiveSec > 0 ? 0.08 : 1;
      const baseLeak = this.roundConfig.passiveLeakMvPerSec * this.mods.leakDampingMult;
      const surgeLeak = this.activeSurge ? this.roundConfig.surgeExtraLeakMv : 0;
      const totalDrift = (baseLeak + surgeLeak) * shieldMult;
      this.voltage = Math.min(0, this.voltage + totalDrift * dt);
      this.leakSpawnTimer -= dt;
      if (this.leakSpawnTimer <= 0) {
        if (this.shieldActiveSec <= 0) {
          this.leakSpawnTimer = this.activeSurge ? 0.24 : 0.72;
          if (this.activeSurge === "NA_INFLUX") {
            this.spawnLeakParticle("na", true);
          } else if (this.activeSurge === "K_EFFLUX") {
            this.spawnLeakParticle("k", true);
          } else {
            this.spawnLeakParticle(Math.random() < 0.55 ? "na" : "k", false);
          }
        } else {
          this.leakSpawnTimer = 0.5;
        }
      }
      const atTarget = this.voltage <= this.effectiveTargetVoltage;
      if (atTarget) {
        this.chargeProgress = Math.min(1, this.chargeProgress + PUMP_CONSTANTS.RESTING_CHARGE_RATE * dt);
        if (this.chargeProgress >= 1) {
          this.triggerRoundClear();
          return;
        }
      } else {
        this.chargeProgress = Math.max(0, this.chargeProgress - PUMP_CONSTANTS.RESTING_DECAY_RATE * dt);
      }
      this.roundTimer -= dt;
      if (this.roundTimer <= 0) {
        if (atTarget) {
          this.triggerRoundClear();
          return;
        } else if (!this.overtimeActive) {
          this.overtimeActive = true;
          this.roundTimer = 5;
          this.atp = Math.max(0, this.atp - 1);
          this.cameras.main.shake(180, 0.01);
          this.audio.playSfx("sfx_surge", 0.8);
          this.spawnFloatingText(
            this.layout.pumpX,
            this.layout.membraneY - 50,
            "SIGNAL MISFIRE! 5s OVERTIME!",
            COLORS.textDanger,
            19
          );
        } else {
          this.triggerGameOver("Nerve signal misfired \u2014 membrane failed to reach resting potential in time.");
          return;
        }
      }
      if (this.voltage >= PUMP_CONSTANTS.COLLAPSE_VOLTAGE_MV) {
        this.triggerGameOver("Membrane depolarized to 0 mV! Passive leaks overwhelmed active transport.");
        return;
      }
      if (this.atp <= 0 && this.atpRegenProgress < 0.05 && this.voltage > -14) {
        this.triggerGameOver("ATP fuel exhausted while membrane collapsed!");
        return;
      }
      const lowAtpFactor = this.atp <= 2 ? (3 - this.atp) / 3 : 0;
      const highVoltFactor = this.voltage > -30 ? import_phaser2.default.Math.Clamp((this.voltage + 30) / 28, 0, 1) : 0;
      this.dangerLevel = Math.max(lowAtpFactor, highVoltFactor, this.overtimeActive ? 0.75 : 0);
      this.audio.updateDangerCrackle(this.dangerLevel);
    }
    updateAmbientIons(dt) {
      const { w, h, membraneY, bilayerH } = this.layout;
      const topMin = 68;
      const topMax = Math.max(topMin + 24, membraneY - bilayerH * 0.65);
      const botMin = Math.min(h - 90, membraneY + bilayerH * 0.65);
      const botMax = Math.max(botMin + 24, h - 78);
      for (const ion of this.ambientIons) {
        ion.phase += dt * 2.2;
        ion.sprite.x += ion.vx * dt;
        ion.sprite.y += (ion.vy + Math.sin(ion.phase) * 8) * dt;
        if (ion.sprite.x < 24) {
          ion.sprite.x = 24;
          ion.vx = Math.abs(ion.vx);
        } else if (ion.sprite.x > w - 24) {
          ion.sprite.x = w - 24;
          ion.vx = -Math.abs(ion.vx);
        }
        const minY = ion.zone === "extra" ? topMin : botMin;
        const maxY = ion.zone === "extra" ? topMax : botMax;
        if (ion.sprite.y < minY) {
          ion.sprite.y = minY;
          ion.vy = Math.abs(ion.vy);
        } else if (ion.sprite.y > maxY) {
          ion.sprite.y = maxY;
          ion.vy = -Math.abs(ion.vy);
        }
      }
    }
    updateLeakIons(dt) {
      for (let i = this.leakIons.length - 1; i >= 0; i--) {
        const li = this.leakIons[i];
        li.t += dt / li.duration;
        if (li.t >= 1) {
          li.sprite.destroy();
          this.leakIons.splice(i, 1);
        } else {
          li.sprite.y = import_phaser2.default.Math.Linear(li.startY, li.endY, li.t);
          li.sprite.x = li.startX + Math.sin(li.t * Math.PI * 3) * 3;
          li.sprite.setAlpha(Math.sin(li.t * Math.PI));
        }
      }
    }
    updateFloatingLabels(dt) {
      for (let i = this.floatingLabels.length - 1; i >= 0; i--) {
        const fl = this.floatingLabels[i];
        fl.life += dt;
        if (fl.life >= fl.maxLife) {
          fl.text.destroy();
          this.floatingLabels.splice(i, 1);
        } else {
          fl.text.y += fl.vy * dt;
          fl.text.setAlpha(1 - fl.life / fl.maxLife);
        }
      }
    }
    applyLayout() {
      const { w, h, membraneY, pumpX, bilayerH, pumpSize, leakScale, isCompact } = this.layout;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const tileScaleY = bilayerH / 410;
      this.bilayerTile.setPosition(w * 0.5, membraneY).setSize(w / tileScaleY, 1024).setScale(tileScaleY);
      for (let i = 0; i < 2; i++) {
        this.leakChannelsNa[i].setPosition(this.layout.naLeakXs[i], membraneY).setScale(leakScale);
        this.leakChannelsK[i].setPosition(this.layout.kLeakXs[i], membraneY).setScale(leakScale);
      }
      const pumpScale = pumpSize / 512;
      this.pumpSprite.setPosition(pumpX, membraneY).setScale(pumpScale);
      this.pumpHitZone.setPosition(pumpX, membraneY).setSize(pumpSize * 0.9, pumpSize * 0.95);
      const extraY = Math.max(isCompact ? 76 : 98, membraneY - bilayerH * 0.72 - 18);
      const intraY = Math.min(h - (isCompact ? 76 : 92), membraneY + bilayerH * 0.72 + 18);
      this.extraLabel.setPosition(pumpX, extraY).setFontSize(isCompact ? "11px" : "13px");
      this.intraLabel.setPosition(pumpX, intraY).setFontSize(isCompact ? "11px" : "13px");
      this.surgeBannerContainer.setPosition(pumpX, extraY + (isCompact ? 20 : 26));
      this.muteBtnContainer.setPosition(w - this.layout.safeRight - 22, this.layout.safeTop + 22);
      const dockY = h - this.layout.safeBottom - (isCompact ? 27 : 31);
      this.actionDockContainer.setPosition(pumpX, dockY);
      const pumpBtnW = isCompact ? 210 : 252;
      const shieldBtnW = isCompact ? 124 : 142;
      const btnH = isCompact ? 48 : 54;
      const totalW = pumpBtnW + 14 + shieldBtnW;
      const pumpBtnX = -totalW * 0.5 + pumpBtnW * 0.5;
      const shieldBtnX = totalW * 0.5 - shieldBtnW * 0.5;
      this.pumpBtnLabel.setPosition(pumpBtnX, -7).setFontSize(isCompact ? "15px" : "17px");
      this.pumpBtnSub.setPosition(pumpBtnX, 11).setFontSize(isCompact ? "10px" : "11px");
      this.pumpBtnZone.setPosition(pumpBtnX, 0).setSize(pumpBtnW, btnH);
      this.shieldBtnLabel.setPosition(shieldBtnX, -7).setFontSize(isCompact ? "13px" : "14px");
      this.shieldBtnSub.setPosition(shieldBtnX, 11).setFontSize(isCompact ? "10px" : "11px");
      this.shieldBtnZone.setPosition(shieldBtnX, 0).setSize(shieldBtnW, btnH);
      if (this.screen === "title") this.rebuildTitleOverlay();
      else if (this.screen === "perk") this.rebuildPerkOverlay();
      else if (this.screen === "gameover") this.rebuildGameOverOverlay();
    }
    renderDynamicVisuals() {
      const { w, h, membraneY, pumpX, bilayerH, pumpSize, safeTop, safeLeft, safeRight, isCompact } = this.layout;
      this.membraneGlowGfx.clear();
      if (this.dangerLevel > 0.05 && this.screen === "playing") {
        const pulse = 0.5 + 0.5 * Math.sin(this.simTime * (6 + this.dangerLevel * 8));
        const alpha = this.dangerLevel * (0.14 + pulse * 0.22);
        this.membraneGlowGfx.fillStyle(COLORS.amberHot, alpha);
        this.membraneGlowGfx.fillRect(0, membraneY - bilayerH * 0.72, w, bilayerH * 1.44);
        this.membraneGlowGfx.lineStyle(4, COLORS.amber, alpha * 1.4);
        this.membraneGlowGfx.strokeRect(2, 2, w - 4, h - 4);
      } else if (this.activeSurge && this.screen === "playing") {
        const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 10);
        const col = this.activeSurge === "NA_INFLUX" ? COLORS.amber : COLORS.teal;
        this.membraneGlowGfx.fillStyle(col, 0.08 + pulse * 0.1);
        this.membraneGlowGfx.fillRect(0, membraneY - bilayerH * 0.6, w, bilayerH * 1.2);
      }
      this.shieldGfx.clear();
      if (this.shieldActiveSec > 0 && this.screen === "playing") {
        const pulse = 0.65 + 0.35 * Math.sin(this.simTime * 9);
        const allXs = [...this.layout.naLeakXs, ...this.layout.kLeakXs];
        for (const lx of allXs) {
          this.shieldGfx.fillStyle(3718648, 0.22 * pulse);
          this.shieldGfx.fillCircle(lx, membraneY, bilayerH * 0.58);
          this.shieldGfx.lineStyle(2.5, COLORS.tealBright, 0.85 * pulse);
          this.shieldGfx.strokeCircle(lx, membraneY, bilayerH * 0.58);
        }
      }
      this.beatRingGfx.clear();
      if (this.screen === "playing") {
        const beatFrac = this.beatClock % PUMP_CONSTANTS.BEAT_INTERVAL_SEC / PUMP_CONSTANTS.BEAT_INTERVAL_SEC;
        const ringR = pumpSize * (0.64 - beatFrac * 0.24);
        const isSweet = this.isOnBeatSync();
        const ringColor = this.phase === "E2_BIND_K" ? COLORS.teal : COLORS.amber;
        this.beatRingGfx.lineStyle(isSweet ? 3.5 : 1.5, ringColor, isSweet ? 0.85 : 0.28 + (1 - beatFrac) * 0.25);
        this.beatRingGfx.strokeCircle(pumpX, membraneY, ringR);
      }
      this.pumpPocketGfx.clear();
      if (this.screen === "playing") {
        if (this.phase === "E1_BIND_NA" || this.phase === "E1_HYDROLYZE") {
          for (let i = 0; i < 3; i++) {
            const pos = this.getPocketPosition("na", i);
            const filled = i < this.boundNa;
            this.pumpPocketGfx.lineStyle(2, COLORS.amber, filled ? 1 : 0.45);
            this.pumpPocketGfx.strokeCircle(pos.x, pos.y, pumpSize * 0.045);
          }
          if (this.phase === "E1_HYDROLYZE") {
            const pulse = 0.6 + 0.4 * Math.sin(this.simTime * 14);
            this.pumpPocketGfx.lineStyle(3, this.atp >= 1 ? COLORS.amber : COLORS.danger, pulse);
            this.pumpPocketGfx.strokeCircle(pumpX, membraneY, pumpSize * 0.42);
          }
        } else if (this.phase === "E2_BIND_K") {
          for (let i = 0; i < 2; i++) {
            const pos = this.getPocketPosition("k", i);
            const filled = i < this.boundK;
            this.pumpPocketGfx.lineStyle(2, COLORS.tealBright, filled ? 1 : 0.5);
            this.pumpPocketGfx.strokeCircle(pos.x, pos.y, pumpSize * 0.048);
          }
        }
      }
      this.actionWaveGfx.clear();
      if (this.actionWaveProgress >= 0) {
        const waveX = this.actionWaveProgress * w;
        this.actionWaveGfx.fillStyle(COLORS.tealBright, 0.35);
        this.actionWaveGfx.fillRect(waveX - 60, membraneY - bilayerH * 0.85, 120, bilayerH * 1.7);
        this.actionWaveGfx.lineStyle(4, 16777215, 0.9);
        this.actionWaveGfx.beginPath();
        this.actionWaveGfx.moveTo(waveX, membraneY - bilayerH * 0.95);
        this.actionWaveGfx.lineTo(waveX + 18, membraneY - bilayerH * 0.25);
        this.actionWaveGfx.lineTo(waveX - 14, membraneY + bilayerH * 0.25);
        this.actionWaveGfx.lineTo(waveX + 8, membraneY + bilayerH * 0.95);
        this.actionWaveGfx.strokePath();
      }
      if (this.surgeBannerContainer.visible) {
        this.surgeBannerBg.clear();
        const bw = this.surgeBannerText.width + 28;
        const bh = 28;
        const col = this.activeSurge === "NA_INFLUX" ? COLORS.amber : COLORS.teal;
        this.surgeBannerBg.fillStyle(464164, 0.92);
        this.surgeBannerBg.fillRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 8);
        this.surgeBannerBg.lineStyle(1.5, col, 0.9);
        this.surgeBannerBg.strokeRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 8);
      }
      if (this.hudContainer.visible) {
        this.drawHudPanels(w, safeTop, safeLeft, safeRight, isCompact);
      }
      if (this.actionDockContainer.visible) {
        this.drawActionDock(isCompact);
      }
    }
    drawHudPanels(w, safeTop, safeLeft, safeRight, isCompact) {
      this.hudGfx.clear();
      this.crackleGfx.clear();
      const panelH = isCompact ? 58 : 70;
      const atpW = isCompact ? 176 : 226;
      const atpX = safeLeft;
      const atpY = safeTop;
      const lowAtp = this.atp <= 2;
      this.hudGfx.fillStyle(COLORS.panelBg, 0.9);
      this.hudGfx.fillRoundedRect(atpX, atpY, atpW, panelH, 10);
      this.hudGfx.lineStyle(1.5, lowAtp ? COLORS.danger : COLORS.amber, lowAtp ? 0.95 : 0.78);
      this.hudGfx.strokeRoundedRect(atpX, atpY, atpW, panelH, 10);
      this.atpTitleText.setPosition(atpX + 10, atpY + 6).setFontSize(isCompact ? "11px" : "12px");
      this.atpCountText.setPosition(atpX + atpW - 10, atpY + 4).setFontSize(isCompact ? "14px" : "16px").setText(`${this.atp} / ${this.mods.maxAtp}`).setColor(lowAtp ? COLORS.textDanger : COLORS.textMain);
      const pipAreaW = atpW - 20;
      const pips = this.mods.maxAtp;
      const pipGap = 3;
      const pipW = Math.max(4, (pipAreaW - pipGap * (pips - 1)) / pips);
      const pipY = atpY + (isCompact ? 26 : 31);
      const pipH = isCompact ? 12 : 14;
      for (let i = 0; i < pips; i++) {
        const px = atpX + 10 + i * (pipW + pipGap);
        const filled = i < this.atp;
        this.hudGfx.fillStyle(filled ? lowAtp ? COLORS.danger : COLORS.amber : 1452346, filled ? 0.95 : 0.7);
        this.hudGfx.fillRoundedRect(px, pipY, pipW, pipH, 3);
      }
      const regenY = pipY + pipH + 6;
      this.hudGfx.fillStyle(1057330, 0.9);
      this.hudGfx.fillRoundedRect(atpX + 10, regenY, pipAreaW, 6, 3);
      this.hudGfx.fillStyle(COLORS.teal, 0.9);
      this.hudGfx.fillRoundedRect(atpX + 10, regenY, Math.max(2, pipAreaW * this.atpRegenProgress), 6, 3);
      this.atpWarnText.setPosition(atpX + 10, atpY + panelH + 3).setVisible(lowAtp && Math.sin(this.simTime * 14) > -0.2);
      const midW = isCompact ? 210 : 254;
      const midX = w * 0.5 - midW * 0.5;
      const midY = safeTop;
      this.hudGfx.fillStyle(COLORS.panelBg, 0.9);
      this.hudGfx.fillRoundedRect(midX, midY, midW, panelH, 10);
      this.hudGfx.lineStyle(1.5, this.overtimeActive ? COLORS.danger : COLORS.teal, 0.78);
      this.hudGfx.strokeRoundedRect(midX, midY, midW, panelH, 10);
      this.roundScoreText.setPosition(w * 0.5, midY + 5).setFontSize(isCompact ? "12px" : "13px").setText(`ROUND ${this.round}   \u2022   SCORE ${this.score}`);
      this.timerText.setPosition(w * 0.5, midY + (isCompact ? 21 : 24)).setFontSize(isCompact ? "12px" : "14px").setText(
        this.overtimeActive ? `OVERTIME: ${Math.max(0, this.roundTimer).toFixed(1)}s` : `NEXT SIGNAL: ${Math.max(0, this.roundTimer).toFixed(1)}s`
      ).setColor(this.overtimeActive ? COLORS.textDanger : COLORS.textTeal);
      const chBarW = midW - 24;
      const chBarX = w * 0.5 - chBarW * 0.5;
      const chBarY = midY + (isCompact ? 42 : 48);
      this.hudGfx.fillStyle(1057330, 0.95);
      this.hudGfx.fillRoundedRect(chBarX, chBarY, chBarW, 8, 4);
      const atTarget = this.voltage <= this.effectiveTargetVoltage;
      if (this.chargeProgress > 0.01) {
        this.hudGfx.fillStyle(atTarget ? COLORS.teal : COLORS.amber, 0.95);
        this.hudGfx.fillRoundedRect(chBarX, chBarY, Math.max(8, chBarW * this.chargeProgress), 8, 4);
      }
      this.chargeLabelText.setPosition(w * 0.5, midY + panelH + 3).setText(
        atTarget ? `HOLDING RESTING CHARGE (${Math.round(this.chargeProgress * 100)}%)` : `PUMP TO REACH ${Math.round(this.effectiveTargetVoltage)} mV`
      ).setColor(atTarget ? COLORS.textTeal : COLORS.textMuted);
      const voltW = isCompact ? 190 : 244;
      const voltX = w - safeRight - 52 - voltW;
      const voltY = safeTop;
      const voltDanger = this.voltage > -30 || this.dangerLevel > 0.35;
      this.hudGfx.fillStyle(COLORS.panelBg, 0.9);
      this.hudGfx.fillRoundedRect(voltX, voltY, voltW, panelH, 10);
      this.hudGfx.lineStyle(1.5, atTarget ? COLORS.teal : voltDanger ? COLORS.danger : COLORS.amber, 0.85);
      this.hudGfx.strokeRoundedRect(voltX, voltY, voltW, panelH, 10);
      this.voltageTitleText.setPosition(voltX + 10, voltY + 6).setFontSize(isCompact ? "10px" : "11px").setText(isCompact ? "VOLTAGE" : "MEMBRANE VOLTAGE");
      const flicker = voltDanger && Math.random() < 0.16 ? 0.55 : 1;
      this.voltageValueText.setPosition(voltX + voltW - 10, voltY + 3).setFontSize(isCompact ? "16px" : "19px").setAlpha(flicker).setText(`${this.voltage.toFixed(1)} mV`).setColor(atTarget ? COLORS.textTeal : voltDanger ? COLORS.textDanger : COLORS.textAmber);
      const barX = voltX + 10;
      const barY = voltY + (isCompact ? 30 : 34);
      const barW = voltW - 20;
      const barH = isCompact ? 10 : 12;
      const normVolt = import_phaser2.default.Math.Clamp(-this.voltage / 85, 0, 1);
      const normTarget = import_phaser2.default.Math.Clamp(-this.effectiveTargetVoltage / 85, 0, 1);
      this.hudGfx.fillStyle(1057330, 0.95);
      this.hudGfx.fillRoundedRect(barX, barY, barW, barH, 4);
      this.hudGfx.fillStyle(atTarget ? COLORS.teal : voltDanger ? COLORS.danger : COLORS.amber, 0.95);
      this.hudGfx.fillRoundedRect(barX, barY, Math.max(4, barW * normVolt), barH, 4);
      const notchX = barX + barW * normTarget;
      this.hudGfx.lineStyle(2.5, 16777215, 0.95);
      this.hudGfx.lineBetween(notchX, barY - 3, notchX, barY + barH + 3);
      this.voltageTargetText.setPosition(voltX + 10, barY + barH + 3).setFontSize(isCompact ? "10px" : "11px").setText(`TARGET: ${Math.round(this.effectiveTargetVoltage)} mV`).setColor(this.thresholdOffsetMv !== 0 ? COLORS.textAmber : COLORS.textMuted);
      if (this.dangerLevel > 0.15 || this.activeSurge) {
        const arcCol = this.dangerLevel > 0.3 ? COLORS.amber : COLORS.tealBright;
        this.crackleGfx.lineStyle(1.5, arcCol, 0.75);
        this.crackleGfx.beginPath();
        const startX = barX;
        const endX = barX + barW * Math.max(0.25, normVolt);
        const segs = 6;
        this.crackleGfx.moveTo(startX, barY + barH * 0.5);
        for (let i = 1; i <= segs; i++) {
          const px = import_phaser2.default.Math.Linear(startX, endX, i / segs);
          const py = barY + barH * 0.5 + import_phaser2.default.Math.FloatBetween(-7, 7);
          this.crackleGfx.lineTo(px, py);
        }
        this.crackleGfx.strokePath();
      }
    }
    drawActionDock(isCompact) {
      const pumpBtnW = isCompact ? 210 : 252;
      const shieldBtnW = isCompact ? 124 : 142;
      const btnH = isCompact ? 48 : 54;
      const totalW = pumpBtnW + 14 + shieldBtnW;
      const pumpBtnX = -totalW * 0.5 + pumpBtnW * 0.5;
      const shieldBtnX = totalW * 0.5 - shieldBtnW * 0.5;
      let fillColor = COLORS.amber;
      let label = `BIND Na\u207A (${this.boundNa}/3)`;
      let sub = this.coarsePointer ? "TAP PUMP OR HERE" : "SPACE / CLICK PUMP";
      if (this.phase === "E1_HYDROLYZE") {
        fillColor = this.atp >= 1 ? COLORS.amberHot : COLORS.danger;
        label = this.atp >= 1 ? "HYDROLYZE 1 ATP!" : "NO ATP \u2014 REGEN...";
        sub = "FLIP E1 \u2192 E2  \u2022  EJECT 3 Na\u207A";
      } else if (this.phase === "FLIPPING_OUT" || this.phase === "FLIPPING_IN") {
        fillColor = COLORS.tealDim;
        label = "FLIPPING GATE...";
        sub = "CONFORMATION SHIFT";
      } else if (this.phase === "E2_BIND_K") {
        fillColor = COLORS.teal;
        label = `BIND K\u207A (${this.boundK}/2)`;
        sub = "RELEASE 2 K\u207A  \u2022  RESTORE -mV";
      }
      this.pumpBtnBg.clear();
      this.pumpBtnBg.fillStyle(fillColor, 0.96);
      this.pumpBtnBg.fillRoundedRect(pumpBtnX - pumpBtnW * 0.5, -btnH * 0.5, pumpBtnW, btnH, 12);
      this.pumpBtnBg.lineStyle(2, 16777215, this.isOnBeatSync() ? 0.9 : 0.35);
      this.pumpBtnBg.strokeRoundedRect(pumpBtnX - pumpBtnW * 0.5, -btnH * 0.5, pumpBtnW, btnH, 12);
      this.pumpBtnLabel.setText(label).setColor(fillColor === COLORS.tealDim ? COLORS.textMain : "#040b14");
      this.pumpBtnSub.setText(sub).setColor(fillColor === COLORS.tealDim ? COLORS.textTeal : "#040b14");
      const shieldReady = this.mods.shieldCharges > 0 && this.shieldActiveSec <= 0;
      this.shieldBtnBg.clear();
      this.shieldBtnBg.fillStyle(
        this.shieldActiveSec > 0 ? 805486 : shieldReady ? COLORS.panelBg : 660252,
        0.95
      );
      this.shieldBtnBg.fillRoundedRect(shieldBtnX - shieldBtnW * 0.5, -btnH * 0.5, shieldBtnW, btnH, 12);
      this.shieldBtnBg.lineStyle(
        1.8,
        this.shieldActiveSec > 0 ? COLORS.tealBright : shieldReady ? 3718648 : 3359061,
        0.9
      );
      this.shieldBtnBg.strokeRoundedRect(shieldBtnX - shieldBtnW * 0.5, -btnH * 0.5, shieldBtnW, btnH, 12);
      if (this.shieldActiveSec > 0) {
        this.shieldBtnLabel.setText(`SHIELD ${this.shieldActiveSec.toFixed(1)}s`).setColor("#7dd3fc");
        this.shieldBtnSub.setText("LEAKS SEALED").setColor(COLORS.textTeal);
      } else {
        this.shieldBtnLabel.setText(`SHIELD \xD7${this.mods.shieldCharges}`).setColor(shieldReady ? COLORS.textMain : "#64748b");
        this.shieldBtnSub.setText(this.coarsePointer ? "TAP TO SEAL" : "[E] SEAL LEAKS").setColor(shieldReady ? "#38bdf8" : "#475569");
      }
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.records.bestScore,
        lives: this.atp,
        round: this.round,
        voltage: Math.round(this.voltage * 10) / 10,
        targetVoltage: Math.round(this.effectiveTargetVoltage * 10) / 10,
        atp: this.atp,
        maxAtp: this.mods.maxAtp,
        phase: this.phase,
        boundNa: this.boundNa,
        boundK: this.boundK,
        cyclesCompleted: this.cyclesCompleted,
        roundTimer: Math.round(this.roundTimer * 10) / 10,
        chargeProgress: Math.round(this.chargeProgress * 100) / 100,
        shieldActiveSec: Math.round(this.shieldActiveSec * 10) / 10,
        shieldCharges: this.mods.shieldCharges,
        activeSurge: this.activeSurge,
        dangerLevel: Math.round(this.dangerLevel * 100) / 100,
        muted: this.audio?.muted ?? false,
        player: {
          x: this.layout?.pumpX ?? 0,
          y: this.layout?.membraneY ?? 0,
          phase: this.phase,
          atp: this.atp
        }
      };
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
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-root",
    backgroundColor: COLORS.bgDeep,
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    scene: [BootScene, GameScene],
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        const canvas = game.canvas;
        if (canvas) {
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      }
    }
  };
  new import_phaser3.default.Game(config);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLThvMzI4dy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9jb25maWcudHMiLCAiLi4vc3JjL3NjZW5lcy9Cb290U2NlbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDT0xPUlMgfSBmcm9tICcuL2NvbmZpZyc7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKGs6IHN0cmluZykgPT4gYW55IH0gfSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gIGJhY2tncm91bmRDb2xvcjogQ09MT1JTLmJnRGVlcCxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIEdhbWVTY2VuZV0sXG4gIGNhbGxiYWNrczoge1xuICAgIHBvc3RCb290OiAoZ2FtZSkgPT4ge1xuICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0sXG4gIH0sXG59O1xuXG5uZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbiIsICJpbXBvcnQgdHlwZSB7IFBlcmtEZWYsIFBsYXllck1vZHMsIFJvdW5kQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDT0xPUlMgPSB7XG4gIGJnRGVlcDogMHgwNDBiMTQsXG4gIHBhbmVsQmc6IDB4MDcxNTI0LFxuICBwYW5lbEJvcmRlcjogMHgwMGY1ZDQsXG4gIHRlYWw6IDB4MDBmNWQ0LFxuICB0ZWFsQnJpZ2h0OiAweDY0ZmZlYSxcbiAgdGVhbERpbTogMHgwYjNiNDQsXG4gIGN5YW46IDB4MDBkOWZmLFxuICBhbWJlcjogMHhmZmI3MDMsXG4gIGFtYmVySG90OiAweGZmNmIwMCxcbiAgZGFuZ2VyOiAweGZmM2IzMCxcbiAgdGV4dE1haW46ICcjZThmZGY4JyxcbiAgdGV4dE11dGVkOiAnIzg5YjdjMicsXG4gIHRleHRUZWFsOiAnIzAwZjVkNCcsXG4gIHRleHRBbWJlcjogJyNmZmI3MDMnLFxuICB0ZXh0RGFuZ2VyOiAnI2ZmNWM0ZCcsXG59O1xuXG5leHBvcnQgY29uc3QgUFVNUF9DT05TVEFOVFMgPSB7XG4gIEJQTTogMTE4LFxuICBCRUFUX0lOVEVSVkFMX1NFQzogNjAgLyAxMTgsXG4gIFNZTkNfV0lORE9XX1JBVElPOiAwLjI0LFxuICBCQVNFX0ZMSVBfT1VUX1NFQzogMC4zNCxcbiAgQkFTRV9GTElQX0lOX1NFQzogMC4zMixcbiAgQkFTRV9WT0xUQUdFX1JFU1RPUkVfTVY6IDE0LjUsIC8vIEVhY2ggMyBOYSsgb3V0IC8gMiBLKyBpbiBjeWNsZSBwdWxscyB2b2x0YWdlIC0xNC41IG1WIHRvd2FyZCByZXN0aW5nIHBvdGVudGlhbFxuICBTWU5DX0JPTlVTX01VTFQ6IDEuMixcbiAgTUlOX1ZPTFRBR0VfTVY6IC04NCxcbiAgQ09MTEFQU0VfVk9MVEFHRV9NVjogLTIsXG4gIFJFU1RJTkdfQ0hBUkdFX1JBVEU6IDAuMjQsIC8vIEZpbGxzIHN0YWJpbGl0eSBiYXIgaW4gfjQuMnMgd2hpbGUgaGVsZCBhdC9iZWxvdyB0YXJnZXRcbiAgUkVTVElOR19ERUNBWV9SQVRFOiAwLjA2LFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZURlZmF1bHRNb2RzKCk6IFBsYXllck1vZHMge1xuICByZXR1cm4ge1xuICAgIG1heEF0cDogOCxcbiAgICBhdHBSZWdlbk11bHQ6IDEuMCxcbiAgICBmbGlwU3BlZWRNdWx0OiAxLjAsXG4gICAgdm9sdGFnZVBvd2VyTXVsdDogMS4wLFxuICAgIGxlYWtEYW1waW5nTXVsdDogMS4wLFxuICAgIHNoaWVsZENoYXJnZXM6IDEsXG4gICAgc2hpZWxkRHVyYXRpb25TZWM6IDUuNSxcbiAgICBzdGFydFNoaWVsZFNlYzogMCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFJvdW5kQ29uZmlnKHJvdW5kOiBudW1iZXIpOiBSb3VuZENvbmZpZyB7XG4gIGNvbnN0IHIgPSBNYXRoLm1heCgxLCByb3VuZCk7XG4gIGNvbnN0IGR1cmF0aW9uU2VjID0gTWF0aC5taW4oMzAsIDIyICsgKHIgLSAxKSAqIDEuNSk7XG4gIGNvbnN0IHN0YXJ0Vm9sdGFnZSA9IE1hdGgubWluKC0yOCwgLTQ0ICsgKHIgLSAxKSAqIDIuNSk7XG4gIGNvbnN0IHRhcmdldFZvbHRhZ2UgPSByID09PSAxID8gLTY1IDogciA9PT0gMiA/IC02OCA6IHIgPT09IDMgPyAtNzAgOiBNYXRoLm1heCgtNzUsIC03MCAtIChyIC0gMykgKiAxLjIpO1xuICBjb25zdCBwYXNzaXZlTGVha012UGVyU2VjID0gMi42ICsgKHIgLSAxKSAqIDAuNTI7XG4gIC8vIE1ldGFib2xpYyBBVFAgcmVnZW5lcmF0aW9uIHNsb3dzIGdlbnRseSBhY3Jvc3Mgcm91bmRzXG4gIGNvbnN0IGF0cFJlZ2VuUGVyU2VjID0gTWF0aC5tYXgoMC4yOCwgMC41NiAtIChyIC0gMSkgKiAwLjA0Mik7XG4gIGNvbnN0IHN1cmdlSW50ZXJ2YWxTZWMgPSBNYXRoLm1heCg2LjAsIDEwLjUgLSAociAtIDEpICogMC43NSk7XG4gIGNvbnN0IHN1cmdlRHVyYXRpb25TZWMgPSBNYXRoLm1pbig1LjIsIDMuNCArIChyIC0gMSkgKiAwLjI4KTtcbiAgY29uc3Qgc3VyZ2VFeHRyYUxlYWtNdiA9IDIuNCArIChyIC0gMSkgKiAwLjU1O1xuICBjb25zdCB0aHJlc2hvbGRTaGlmdEVuYWJsZWQgPSByID49IDI7XG4gIGNvbnN0IHNoaWZ0QW1vdW50TXYgPSByID09PSAyID8gMyA6IE1hdGgubWluKDYsIDMgKyAociAtIDIpKTtcblxuICByZXR1cm4ge1xuICAgIHJvdW5kOiByLFxuICAgIGR1cmF0aW9uU2VjLFxuICAgIHN0YXJ0Vm9sdGFnZSxcbiAgICB0YXJnZXRWb2x0YWdlLFxuICAgIHBhc3NpdmVMZWFrTXZQZXJTZWMsXG4gICAgYXRwUmVnZW5QZXJTZWMsXG4gICAgc3VyZ2VJbnRlcnZhbFNlYyxcbiAgICBzdXJnZUR1cmF0aW9uU2VjLFxuICAgIHN1cmdlRXh0cmFMZWFrTXYsXG4gICAgdGhyZXNob2xkU2hpZnRFbmFibGVkLFxuICAgIHNoaWZ0QW1vdW50TXYsXG4gIH07XG59XG5cbmV4cG9ydCBjb25zdCBQRVJLX1BPT0w6IFBlcmtEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnbWl0b19vdmVyZHJpdmUnLFxuICAgIHRpdGxlOiAnTWl0b2Nob25kcmlhbCBTdXJnZScsXG4gICAgY2F0ZWdvcnk6ICdhdHAnLFxuICAgIHRhZzogJ0FUUCBCT09TVEVSJyxcbiAgICBkZXNjcmlwdGlvbjogJysyIE1heCBBVFAgY2FwYWNpdHksIGluc3RhbnQgKzMgQVRQIHJlZmlsbCwgYW5kICsxNSUgZmFzdGVyIEFUUCByZWdlbmVyYXRpb24uJyxcbiAgICBhY2NlbnRDb2xvcjogQ09MT1JTLmFtYmVyLFxuICAgIGFjY2VudEhleDogJyNmZmI3MDMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhdHBfc3ludGhhc2UnLFxuICAgIHRpdGxlOiAnQVRQIFN5bnRoYXNlIE92ZXJjbG9jaycsXG4gICAgY2F0ZWdvcnk6ICdhdHAnLFxuICAgIHRhZzogJ01FVEFCT0xJQyBSRUdFTicsXG4gICAgZGVzY3JpcHRpb246ICcrMjglIHBlcm1hbmVudCBtZXRhYm9saWMgQVRQIHJlZ2VuZXJhdGlvbiBzcGVlZCBhbmQgKzEgTWF4IEFUUC4nLFxuICAgIGFjY2VudENvbG9yOiBDT0xPUlMuYW1iZXJIb3QsXG4gICAgYWNjZW50SGV4OiAnI2ZmOGMwMCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NwZWVkX2dlYXJzJyxcbiAgICB0aXRsZTogJ0FsbG9zdGVyaWMgU3BlZWQtR2VhcnMnLFxuICAgIGNhdGVnb3J5OiAnc3BlZWQnLFxuICAgIHRhZzogJ1NQRUVEIEdFQVJTJyxcbiAgICBkZXNjcmlwdGlvbjogJyszNSUgZmFzdGVyIGNvbmZvcm1hdGlvbiBnYXRlIGZsaXBzIGFuZCArMTIlIHN0cm9uZ2VyIHZvbHRhZ2UgcHVsbCBwZXIgY3ljbGUuJyxcbiAgICBhY2NlbnRDb2xvcjogQ09MT1JTLnRlYWwsXG4gICAgYWNjZW50SGV4OiAnIzAwZjVkNCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dyYWRpZW50X2FtcCcsXG4gICAgdGl0bGU6ICdFbGVjdHJvLUdyYWRpZW50IEFtcCcsXG4gICAgY2F0ZWdvcnk6ICdzcGVlZCcsXG4gICAgdGFnOiAnSElHSCBPVVRQVVQnLFxuICAgIGRlc2NyaXB0aW9uOiAnKzI0JSBtZW1icmFuZSB2b2x0YWdlIHJlc3RvcmVkIHBlciAzIE5hXHUyMDdBLzIgS1x1MjA3QSBwdW1wIGN5Y2xlIGFuZCArMTUlIGZsaXAgc3BlZWQuJyxcbiAgICBhY2NlbnRDb2xvcjogQ09MT1JTLmN5YW4sXG4gICAgYWNjZW50SGV4OiAnIzAwZDlmZicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2lvbl9zaGllbGQnLFxuICAgIHRpdGxlOiAnU2VsZWN0aXZlIElvbiBTaGllbGRpbmcnLFxuICAgIGNhdGVnb3J5OiAnc2hpZWxkJyxcbiAgICB0YWc6ICdJT04gU0hJRUxEJyxcbiAgICBkZXNjcmlwdGlvbjogJysyIFNoaWVsZCBDaGFyZ2VzIChibG9ja3MgYWxsIGxlYWsgY2hhbm5lbHMgZm9yIDZzKSBwbHVzIGEgNHMgc2hpZWxkIGF0IHJvdW5kIHN0YXJ0LicsXG4gICAgYWNjZW50Q29sb3I6IDB4MzhiZGY4LFxuICAgIGFjY2VudEhleDogJyMzOGJkZjgnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwb3JlX2RhbXBlcicsXG4gICAgdGl0bGU6ICdMZWFrIFBvcmUgRGFtcGVyJyxcbiAgICBjYXRlZ29yeTogJ3NoaWVsZCcsXG4gICAgdGFnOiAnTEVBSyBEQU1QSU5HJyxcbiAgICBkZXNjcmlwdGlvbjogJy0yMCUgcGFzc2l2ZSBsZWFrIGNoYW5uZWwgZHJpZnQgcGVybWFuZW50bHkgYW5kICsxIElvbiBTaGllbGQgY2hhcmdlLicsXG4gICAgYWNjZW50Q29sb3I6IDB4NGFkZTgwLFxuICAgIGFjY2VudEhleDogJyM0YWRlODAnLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHBpY2tUaHJlZVBlcmtzKCk6IFBlcmtEZWZbXSB7XG4gIGNvbnN0IGJ5Q2F0OiBSZWNvcmQ8c3RyaW5nLCBQZXJrRGVmW10+ID0ge1xuICAgIGF0cDogUEVSS19QT09MLmZpbHRlcigocCkgPT4gcC5jYXRlZ29yeSA9PT0gJ2F0cCcpLFxuICAgIHNwZWVkOiBQRVJLX1BPT0wuZmlsdGVyKChwKSA9PiBwLmNhdGVnb3J5ID09PSAnc3BlZWQnKSxcbiAgICBzaGllbGQ6IFBFUktfUE9PTC5maWx0ZXIoKHApID0+IHAuY2F0ZWdvcnkgPT09ICdzaGllbGQnKSxcbiAgfTtcbiAgY29uc3QgcGljayA9IChhcnI6IFBlcmtEZWZbXSkgPT4gYXJyW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGFyci5sZW5ndGgpXTtcbiAgcmV0dXJuIFtwaWNrKGJ5Q2F0LmF0cCksIHBpY2soYnlDYXQuc3BlZWQpLCBwaWNrKGJ5Q2F0LnNoaWVsZCldO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYXBwbHlQZXJrKHBlcmtJZDogc3RyaW5nLCBtb2RzOiBQbGF5ZXJNb2RzLCBjdXJyZW50QXRwOiBudW1iZXIpOiB7IG1vZHM6IFBsYXllck1vZHM7IGF0cDogbnVtYmVyIH0ge1xuICBjb25zdCBuZXh0ID0geyAuLi5tb2RzIH07XG4gIGxldCBhdHAgPSBjdXJyZW50QXRwO1xuICBzd2l0Y2ggKHBlcmtJZCkge1xuICAgIGNhc2UgJ21pdG9fb3ZlcmRyaXZlJzpcbiAgICAgIG5leHQubWF4QXRwICs9IDI7XG4gICAgICBuZXh0LmF0cFJlZ2VuTXVsdCAqPSAxLjE1O1xuICAgICAgYXRwID0gTWF0aC5taW4obmV4dC5tYXhBdHAsIGF0cCArIDMpO1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAnYXRwX3N5bnRoYXNlJzpcbiAgICAgIG5leHQubWF4QXRwICs9IDE7XG4gICAgICBuZXh0LmF0cFJlZ2VuTXVsdCAqPSAxLjI4O1xuICAgICAgYXRwID0gTWF0aC5taW4obmV4dC5tYXhBdHAsIGF0cCArIDIpO1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAnc3BlZWRfZ2VhcnMnOlxuICAgICAgbmV4dC5mbGlwU3BlZWRNdWx0ICo9IDEuMzU7XG4gICAgICBuZXh0LnZvbHRhZ2VQb3dlck11bHQgKj0gMS4xMjtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ2dyYWRpZW50X2FtcCc6XG4gICAgICBuZXh0LnZvbHRhZ2VQb3dlck11bHQgKj0gMS4yNDtcbiAgICAgIG5leHQuZmxpcFNwZWVkTXVsdCAqPSAxLjE1O1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAnaW9uX3NoaWVsZCc6XG4gICAgICBuZXh0LnNoaWVsZENoYXJnZXMgKz0gMjtcbiAgICAgIG5leHQuc2hpZWxkRHVyYXRpb25TZWMgPSBNYXRoLm1heChuZXh0LnNoaWVsZER1cmF0aW9uU2VjLCA2LjApO1xuICAgICAgbmV4dC5zdGFydFNoaWVsZFNlYyA9IE1hdGgubWF4KG5leHQuc3RhcnRTaGllbGRTZWMsIDQuMCk7XG4gICAgICBicmVhaztcbiAgICBjYXNlICdwb3JlX2RhbXBlcic6XG4gICAgICBuZXh0LmxlYWtEYW1waW5nTXVsdCAqPSAwLjg7XG4gICAgICBuZXh0LnNoaWVsZENoYXJnZXMgKz0gMTtcbiAgICAgIGJyZWFrO1xuICB9XG4gIHJldHVybiB7IG1vZHM6IG5leHQsIGF0cCB9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IENPTE9SUyB9IGZyb20gJy4uL2NvbmZpZyc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGZvbnRzUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhc3NldHNMb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzdGFydGVkTmV4dCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuZm9udHNSZWFkeSA9IGZhbHNlO1xuICAgIHRoaXMuYXNzZXRzTG9hZGVkID0gZmFsc2U7XG4gICAgdGhpcy5zdGFydGVkTmV4dCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcihDT0xPUlMuYmdEZWVwKTtcblxuICAgIGNvbnN0IGJhclcgPSBNYXRoLm1pbigzMjAsIHdpZHRoICogMC42NSk7XG4gICAgY29uc3QgYmFySCA9IDEwO1xuICAgIGNvbnN0IGN4ID0gd2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoZWlnaHQgKiAwLjU7XG5cbiAgICBjb25zdCBmcmFtZSA9IHRoaXMuYWRkLnJlY3RhbmdsZShjeCwgY3ksIGJhclcgKyA4LCBiYXJIICsgOCwgMHgwNzE1MjQsIDAuOTUpO1xuICAgIGZyYW1lLnNldFN0cm9rZVN0eWxlKDEuNSwgQ09MT1JTLnRlYWwsIDAuNyk7XG4gICAgY29uc3QgZmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZShjeCAtIGJhclcgKiAwLjUsIGN5LCA0LCBiYXJILCBDT0xPUlMudGVhbCwgMSkuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ3Byb2dyZXNzJywgKHZhbDogbnVtYmVyKSA9PiB7XG4gICAgICBmaWxsLndpZHRoID0gTWF0aC5tYXgoNCwgYmFyVyAqIHZhbCk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kcyAmIHNwcml0ZXNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2N5dG9wbGFzbV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvY3l0b3BsYXNtX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGhvc3Bob2xpcGlkX3RpbGUnLCAnYXNzZXRzL3Nwcml0ZXMvcGhvc3Bob2xpcGlkX3RpbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdwdW1wX3N0YXRlcycsICdhc3NldHMvc3ByaXRlcy9wdW1wX3N0YXRlc18yeDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xlYWtfY2hhbm5lbF9uYScsICdhc3NldHMvc3ByaXRlcy9sZWFrX2NoYW5uZWxfbmEucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsZWFrX2NoYW5uZWxfaycsICdhc3NldHMvc3ByaXRlcy9sZWFrX2NoYW5uZWxfay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2lvbl9uYScsICdhc3NldHMvc3ByaXRlcy9pb25fbmEucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpb25faycsICdhc3NldHMvc3ByaXRlcy9pb25fay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2F0cF9tb2xlY3VsZScsICdhc3NldHMvc3ByaXRlcy9hdHBfbW9sZWN1bGUucG5nJyk7XG5cbiAgICAvLyBBdWRpb1xuICAgIHRoaXMubG9hZC5hdWRpbygnYmdtX21vbGVjdWxhcicsICdhc3NldHMvYXVkaW8vYmdtX21vbGVjdWxhci5tcDMnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9iaW5kX25hJywgJ2Fzc2V0cy9hdWRpby9zZnhfYmluZF9uYS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9iaW5kX2snLCAnYXNzZXRzL2F1ZGlvL3NmeF9iaW5kX2sud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfYXRwX3NuYXAnLCAnYXNzZXRzL2F1ZGlvL3NmeF9hdHBfc25hcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9mbGlwJywgJ2Fzc2V0cy9hdWRpby9zZnhfZmxpcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zdXJnZScsICdhc3NldHMvYXVkaW8vc2Z4X3N1cmdlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NyYWNrbGUnLCAnYXNzZXRzL2F1ZGlvL3NmeF9jcmFja2xlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3JvdW5kX2NsZWFyJywgJ2Fzc2V0cy9hdWRpby9zZnhfcm91bmRfY2xlYXIud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZ2FtZW92ZXInLCAnYXNzZXRzL2F1ZGlvL3NmeF9nYW1lb3Zlci53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zaGllbGQnLCAnYXNzZXRzL2F1ZGlvL3NmeF9zaGllbGQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY2xpY2snLCAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnKTtcblxuICAgIC8vIEV4cGxpY2l0bHkgbG9hZCBvZmZsaW5lIEBmb250LWZhY2UgZm9udHMgc28gZnJhbWUgMSBvZiBUaXRsZSBTY3JlZW4gdXNlcyBjdXN0b20gdHlwb2dyYXBoeVxuICAgIGNvbnN0IGZvbnRMb2FkcyA9IGRvY3VtZW50LmZvbnRzXG4gICAgICA/IFByb21pc2UuYWxsKFtcbiAgICAgICAgICBkb2N1bWVudC5mb250cy5sb2FkKCc3MDAgMzJweCBDaGFrcmFQZXRjaCcpLFxuICAgICAgICAgIGRvY3VtZW50LmZvbnRzLmxvYWQoJzQwMCAxNnB4IENoYWtyYVBldGNoJyksXG4gICAgICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnNzAwIDIwcHggU3BhY2VNb25vJyksXG4gICAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIF0pXG4gICAgICA6IFByb21pc2UucmVzb2x2ZSgpO1xuXG4gICAgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGZvbnRMb2FkcyxcbiAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDEyMDApKSxcbiAgICBdKS50aGVuKCgpID0+IHtcbiAgICAgIHRoaXMuZm9udHNSZWFkeSA9IHRydWU7XG4gICAgICB0aGlzLnRyeUFkdmFuY2UoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5hc3NldHNMb2FkZWQgPSB0cnVlO1xuICAgIHRoaXMudHJ5QWR2YW5jZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cnlBZHZhbmNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXJ0ZWROZXh0IHx8ICF0aGlzLmFzc2V0c0xvYWRlZCB8fCAhdGhpcy5mb250c1JlYWR5KSByZXR1cm47XG4gICAgdGhpcy5zdGFydGVkTmV4dCA9IHRydWU7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnR2FtZVNjZW5lJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb0NvbnRyb2xsZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBhcHBseVBlcmssXG4gIENPTE9SUyxcbiAgY3JlYXRlRGVmYXVsdE1vZHMsXG4gIGdldFJvdW5kQ29uZmlnLFxuICBwaWNrVGhyZWVQZXJrcyxcbiAgUFVNUF9DT05TVEFOVFMsXG59IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQge1xuICBERUZBVUxUX1NBVkUsXG4gIGlzQ29hcnNlUG9pbnRlcixcbiAgbG9hZFJlY29yZHMsXG4gIHJlZ2lzdGVyQXV0b1NhdmUsXG4gIHNhdmVSZWNvcmRzLFxuICB2aWJyYXRlUHVsc2UsXG59IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHtcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFBlcmtEZWYsXG4gIFBsYXllck1vZHMsXG4gIFB1bXBQaGFzZSxcbiAgUm91bmRDb25maWcsXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5TdGF0ZSxcbiAgU3VyZ2VUeXBlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBBbWJpZW50SW9uIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGtpbmQ6ICduYScgfCAnayc7XG4gIHpvbmU6ICdleHRyYScgfCAnaW50cmEnO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBiYXNlU2NhbGU6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIExlYWtJb24ge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAga2luZDogJ25hJyB8ICdrJztcbiAgc3RhcnRYOiBudW1iZXI7XG4gIHN0YXJ0WTogbnVtYmVyO1xuICBlbmRZOiBudW1iZXI7XG4gIHQ6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nTGFiZWwge1xuICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBMYXlvdXRNZXRyaWNzIHtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGlzQ29tcGFjdDogYm9vbGVhbjtcbiAgc2FmZVRvcDogbnVtYmVyO1xuICBzYWZlTGVmdDogbnVtYmVyO1xuICBzYWZlUmlnaHQ6IG51bWJlcjtcbiAgc2FmZUJvdHRvbTogbnVtYmVyO1xuICBtZW1icmFuZVk6IG51bWJlcjtcbiAgcHVtcFg6IG51bWJlcjtcbiAgYmlsYXllckg6IG51bWJlcjtcbiAgcHVtcFNpemU6IG51bWJlcjtcbiAgbGVha1NjYWxlOiBudW1iZXI7XG4gIG5hTGVha1hzOiBbbnVtYmVyLCBudW1iZXJdO1xuICBrTGVha1hzOiBbbnVtYmVyLCBudW1iZXJdO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgLy8gQ29yZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHJlY29yZHM6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgcHJpdmF0ZSBtb2RzOiBQbGF5ZXJNb2RzID0gY3JlYXRlRGVmYXVsdE1vZHMoKTtcbiAgcHJpdmF0ZSByb3VuZENvbmZpZzogUm91bmRDb25maWcgPSBnZXRSb3VuZENvbmZpZygxKTtcblxuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSByb3VuZCA9IDE7XG4gIHByaXZhdGUgdm9sdGFnZSA9IC00NDtcbiAgcHJpdmF0ZSBlZmZlY3RpdmVUYXJnZXRWb2x0YWdlID0gLTY1O1xuICBwcml2YXRlIGF0cCA9IDg7XG4gIHByaXZhdGUgYXRwUmVnZW5Qcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgcGhhc2U6IFB1bXBQaGFzZSA9ICdFMV9CSU5EX05BJztcbiAgcHJpdmF0ZSBwaGFzZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBib3VuZE5hID0gMDtcbiAgcHJpdmF0ZSBib3VuZEsgPSAwO1xuICBwcml2YXRlIGN5Y2xlc0NvbXBsZXRlZCA9IDA7XG4gIHByaXZhdGUgdG90YWxJb25zUHVtcGVkID0gMDtcbiAgcHJpdmF0ZSByb3VuZFRpbWVyID0gMjI7XG4gIHByaXZhdGUgY2hhcmdlUHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIG92ZXJ0aW1lQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgc2hpZWxkQWN0aXZlU2VjID0gMDtcblxuICAvLyBTdXJnZXMgJiBzaGlmdGluZyB0aHJlc2hvbGRzXG4gIHByaXZhdGUgYWN0aXZlU3VyZ2U6IFN1cmdlVHlwZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHN1cmdlQ29vbGRvd24gPSA3O1xuICBwcml2YXRlIHN1cmdlUmVtYWluaW5nID0gMDtcbiAgcHJpdmF0ZSB0aHJlc2hvbGRTaGlmdFRpbWVyID0gOTtcbiAgcHJpdmF0ZSB0aHJlc2hvbGRPZmZzZXRNdiA9IDA7XG5cbiAgLy8gUmh5dGhtICYganVpY2VcbiAgcHJpdmF0ZSBiZWF0Q2xvY2sgPSAwO1xuICBwcml2YXRlIGRhbmdlckxldmVsID0gMDtcbiAgcHJpdmF0ZSBsYXN0R2FtZU92ZXJSZWFzb24gPSAnJztcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBsZWFrU3Bhd25UaW1lciA9IDAuNTtcbiAgcHJpdmF0ZSByb3VuZENsZWFyTG9ja1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50UGVya3M6IFBlcmtEZWZbXSA9IFtdO1xuXG4gIC8vIElucHV0IC8gZ2FtZXBhZCBzdGF0ZVxuICBwcml2YXRlIHByZXZHYW1lcGFkUHVtcCA9IGZhbHNlO1xuICBwcml2YXRlIHByZXZHYW1lcGFkU2hpZWxkID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkdhbWVwYWRTdGFydCA9IGZhbHNlO1xuICBwcml2YXRlIGNvYXJzZVBvaW50ZXIgPSBmYWxzZTtcblxuICAvLyBBdWRpbyAmIGNsZWFudXBcbiAgcHJpdmF0ZSBhdWRpbyE6IEF1ZGlvQ29udHJvbGxlcjtcbiAgcHJpdmF0ZSB1bnN1YkF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyOiAoKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIExheW91dFxuICBwcml2YXRlIGxheW91dCE6IExheW91dE1ldHJpY3M7XG5cbiAgLy8gV29ybGQgZGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiaWxheWVyVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIG1lbWJyYW5lR2xvd0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsZWFrQ2hhbm5lbHNOYTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBsZWFrQ2hhbm5lbHNLOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIHNoaWVsZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiZWF0UmluZ0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwdW1wU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBwdW1wUG9ja2V0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHB1bXBIaXRab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgYWN0aW9uV2F2ZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhY3Rpb25XYXZlUHJvZ3Jlc3MgPSAtMTtcblxuICAvLyBEeW5hbWljIHBvb2xzXG4gIHByaXZhdGUgYW1iaWVudElvbnM6IEFtYmllbnRJb25bXSA9IFtdO1xuICBwcml2YXRlIGxlYWtJb25zOiBMZWFrSW9uW10gPSBbXTtcbiAgcHJpdmF0ZSBmbG9hdGluZ0xhYmVsczogRmxvYXRpbmdMYWJlbFtdID0gW107XG4gIHByaXZhdGUgYm91bmRJb25TcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuXG4gIC8vIFpvbmUgbGFiZWxzXG4gIHByaXZhdGUgZXh0cmFMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGludHJhTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdXJnZUJhbm5lckNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3VyZ2VCYW5uZXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdXJnZUJhbm5lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBIVUQgb2JqZWN0c1xuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNyYWNrbGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYXRwVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYXRwQ291bnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYXRwV2FyblRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByb3VuZFNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpbWVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNoYXJnZUxhYmVsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHZvbHRhZ2VUaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2b2x0YWdlVmFsdWVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdm9sdGFnZVRhcmdldFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBJbnRlcmFjdGl2ZSBIVUQgYnV0dG9uc1xuICBwcml2YXRlIG11dGVCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtdXRlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgYWN0aW9uRG9ja0NvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcHVtcEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHB1bXBCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHB1bXBCdG5TdWIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwdW1wQnRuWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuXG4gIHByaXZhdGUgc2hpZWxkQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2hpZWxkQnRuTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzaGllbGRCdG5TdWIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzaGllbGRCdG5ab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgLy8gT3ZlcmxheXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHBlcmtPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBnYW1lT3Zlck92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FtZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMubW9kcyA9IGNyZWF0ZURlZmF1bHRNb2RzKCk7XG4gICAgdGhpcy5yb3VuZCA9IDE7XG4gICAgdGhpcy5yb3VuZENvbmZpZyA9IGdldFJvdW5kQ29uZmlnKDEpO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMudm9sdGFnZSA9IHRoaXMucm91bmRDb25maWcuc3RhcnRWb2x0YWdlO1xuICAgIHRoaXMuZWZmZWN0aXZlVGFyZ2V0Vm9sdGFnZSA9IHRoaXMucm91bmRDb25maWcudGFyZ2V0Vm9sdGFnZTtcbiAgICB0aGlzLmF0cCA9IHRoaXMubW9kcy5tYXhBdHA7XG4gICAgdGhpcy5hdHBSZWdlblByb2dyZXNzID0gMDtcbiAgICB0aGlzLnBoYXNlID0gJ0UxX0JJTkRfTkEnO1xuICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG4gICAgdGhpcy5ib3VuZE5hID0gMDtcbiAgICB0aGlzLmJvdW5kSyA9IDA7XG4gICAgdGhpcy5jeWNsZXNDb21wbGV0ZWQgPSAwO1xuICAgIHRoaXMudG90YWxJb25zUHVtcGVkID0gMDtcbiAgICB0aGlzLnJvdW5kVGltZXIgPSB0aGlzLnJvdW5kQ29uZmlnLmR1cmF0aW9uU2VjO1xuICAgIHRoaXMuY2hhcmdlUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMub3ZlcnRpbWVBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnNoaWVsZEFjdGl2ZVNlYyA9IDA7XG4gICAgdGhpcy5hY3RpdmVTdXJnZSA9IG51bGw7XG4gICAgdGhpcy5zdXJnZUNvb2xkb3duID0gNztcbiAgICB0aGlzLnN1cmdlUmVtYWluaW5nID0gMDtcbiAgICB0aGlzLnRocmVzaG9sZFNoaWZ0VGltZXIgPSA5O1xuICAgIHRoaXMudGhyZXNob2xkT2Zmc2V0TXYgPSAwO1xuICAgIHRoaXMuYmVhdENsb2NrID0gMDtcbiAgICB0aGlzLmRhbmdlckxldmVsID0gMDtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuICAgIHRoaXMuYWN0aW9uV2F2ZVByb2dyZXNzID0gLTE7XG4gICAgdGhpcy5yb3VuZENsZWFyTG9ja1RpbWVyID0gMDtcbiAgICB0aGlzLmFtYmllbnRJb25zID0gW107XG4gICAgdGhpcy5sZWFrSW9ucyA9IFtdO1xuICAgIHRoaXMuZmxvYXRpbmdMYWJlbHMgPSBbXTtcbiAgICB0aGlzLmJvdW5kSW9uU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMubGVha0NoYW5uZWxzTmEgPSBbXTtcbiAgICB0aGlzLmxlYWtDaGFubmVsc0sgPSBbXTtcbiAgICB0aGlzLmNvYXJzZVBvaW50ZXIgPSBpc0NvYXJzZVBvaW50ZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKENPTE9SUy5iZ0RlZXApO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgQXVkaW9Db250cm9sbGVyKHRoaXMsIHRoaXMucmVjb3Jkcy5tdXRlZCk7XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIHJlY29yZHMgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gICAgbG9hZFJlY29yZHMoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICAgIHRoaXMucmVjb3JkcyA9IGxvYWRlZDtcbiAgICAgIHRoaXMuYXVkaW8/LnNldE11dGVkKGxvYWRlZC5tdXRlZCk7XG4gICAgICB0aGlzLnJlZnJlc2hNdXRlQnV0dG9uKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5yZWJ1aWxkVGl0bGVPdmVybGF5KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnVuc3ViQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7XG4gICAgICAuLi50aGlzLnJlY29yZHMsXG4gICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KHRoaXMucmVjb3Jkcy5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgYmVzdFJvdW5kOiBNYXRoLm1heCh0aGlzLnJlY29yZHMuYmVzdFJvdW5kLCB0aGlzLnJvdW5kKSxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvPy5tdXRlZCA/PyBmYWxzZSxcbiAgICB9KSk7XG5cbiAgICB0aGlzLmxheW91dCA9IHRoaXMuY29tcHV0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5idWlsZFdvcmxkKCk7XG4gICAgdGhpcy5idWlsZEh1ZCgpO1xuICAgIHRoaXMuYnVpbGRPdmVybGF5cygpO1xuICAgIHRoaXMuYmluZElucHV0cygpO1xuICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICB0aGlzLnNob3dTY3JlZW4oJ3RpdGxlJyk7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIGlmICghdGhpcy5zeXMgfHwgIXRoaXMuc3lzLmlzQWN0aXZlKCkpIHJldHVybjtcbiAgICAgIHRoaXMubGF5b3V0ID0gdGhpcy5jb21wdXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgICAgdGhpcy5hcHBseUxheW91dCgpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnVuc3ViQXV0b1NhdmUpIHtcbiAgICAgICAgdGhpcy51bnN1YkF1dG9TYXZlKCk7XG4gICAgICAgIHRoaXMudW5zdWJBdXRvU2F2ZSA9IG51bGw7XG4gICAgICB9XG4gICAgICB0aGlzLmF1ZGlvPy5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICAvLyBSZWdpc3RlciBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIGdhbWVTY2VuZVJlZi5nZXRTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJQdW1wQWN0aW9uOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuaGFuZGxlUHVtcEFjdGlvbigpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJTaGllbGQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5oYW5kbGVTaGllbGRBY3Rpb24oKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RQZXJrOiAoaW5kZXg6IG51bWJlcikgPT4ge1xuICAgICAgICB0aGlzLmNob29zZVBlcmsoaW5kZXgpO1xuICAgICAgfSxcbiAgICB9O1xuICAgIGNvbnN0IGdhbWVTY2VuZVJlZiA9IHRoaXM7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVMYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiBMYXlvdXRNZXRyaWNzIHtcbiAgICBjb25zdCBzYWZlVyA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgY29uc3Qgc2FmZUggPSBNYXRoLm1heCgzMDAsIGgpO1xuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHNhZmVIIDwgNTAwIHx8IHNhZmVXIDwgODgwO1xuICAgIGNvbnN0IHNhZmVUb3AgPSBpc0NvbXBhY3QgPyAxMCA6IDE2O1xuICAgIGNvbnN0IHNhZmVMZWZ0ID0gaXNDb21wYWN0ID8gNTQgOiAyMDtcbiAgICBjb25zdCBzYWZlUmlnaHQgPSBpc0NvbXBhY3QgPyAxMiA6IDIwO1xuICAgIGNvbnN0IHNhZmVCb3R0b20gPSBpc0NvbXBhY3QgPyA4IDogMTQ7XG4gICAgY29uc3QgbWVtYnJhbmVZID0gTWF0aC5yb3VuZChzYWZlSCAqIChpc0NvbXBhY3QgPyAwLjUxIDogMC41MikpO1xuICAgIGNvbnN0IHB1bXBYID0gTWF0aC5yb3VuZChzYWZlVyAqIDAuNSk7XG4gICAgY29uc3QgYmlsYXllckggPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKHNhZmVIICogMC4yMiwgNzQsIDE0OCkpO1xuICAgIGNvbnN0IHB1bXBTaXplID0gTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5DbGFtcChzYWZlSCAqIDAuNDIsIDE0NCwgMjY4KSk7XG4gICAgY29uc3QgbGVha1NjYWxlID0gcHVtcFNpemUgLyA0NjA7XG5cbiAgICBjb25zdCBpbm5lck9mZiA9IE1hdGgubWluKHNhZmVXICogMC4yMSwgaXNDb21wYWN0ID8gMTU1IDogMjQ1KTtcbiAgICBjb25zdCBvdXRlck9mZiA9IE1hdGgubWluKHNhZmVXICogMC4zNywgaXNDb21wYWN0ID8gMjY4IDogNDIwKTtcblxuICAgIHJldHVybiB7XG4gICAgICB3OiBzYWZlVyxcbiAgICAgIGg6IHNhZmVILFxuICAgICAgaXNDb21wYWN0LFxuICAgICAgc2FmZVRvcCxcbiAgICAgIHNhZmVMZWZ0LFxuICAgICAgc2FmZVJpZ2h0LFxuICAgICAgc2FmZUJvdHRvbSxcbiAgICAgIG1lbWJyYW5lWSxcbiAgICAgIHB1bXBYLFxuICAgICAgYmlsYXllckgsXG4gICAgICBwdW1wU2l6ZSxcbiAgICAgIGxlYWtTY2FsZSxcbiAgICAgIG5hTGVha1hzOiBbcHVtcFggLSBvdXRlck9mZiwgcHVtcFggLSBpbm5lck9mZl0sXG4gICAgICBrTGVha1hzOiBbcHVtcFggKyBpbm5lck9mZiwgcHVtcFggKyBvdXRlck9mZl0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRXb3JsZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHcsIGgsIG1lbWJyYW5lWSwgcHVtcFgsIGJpbGF5ZXJIIH0gPSB0aGlzLmxheW91dDtcblxuICAgIC8vIDEuIEJhY2tncm91bmRcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSh3ICogMC41LCBoICogMC41LCAnY3l0b3BsYXNtX2JnJykuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBNZW1icmFuZSBnbG93ICYgZGFuZ2VyIHB1bHNlIGxheWVyXG4gICAgdGhpcy5tZW1icmFuZUdsb3dHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuXG4gICAgLy8gMy4gUGhvc3Bob2xpcGlkIGJpbGF5ZXIgKHNlYW1sZXNzIGhvcml6b250YWwgVGlsZVNwcml0ZSlcbiAgICB0aGlzLmJpbGF5ZXJUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSh3ICogMC41LCBtZW1icmFuZVksIHcsIGJpbGF5ZXJILCAncGhvc3Bob2xpcGlkX3RpbGUnKS5zZXREZXB0aCg1KTtcblxuICAgIC8vIDQuIFBhc3NpdmUgTGVhayBDaGFubmVscyAoMiBOYSsgbGVmdCwgMiBLKyByaWdodClcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3QgbmFDaCA9IHRoaXMuYWRkLmltYWdlKHRoaXMubGF5b3V0Lm5hTGVha1hzW2ldLCBtZW1icmFuZVksICdsZWFrX2NoYW5uZWxfbmEnKS5zZXREZXB0aCg3KTtcbiAgICAgIHRoaXMubGVha0NoYW5uZWxzTmEucHVzaChuYUNoKTtcbiAgICAgIGNvbnN0IGtDaCA9IHRoaXMuYWRkLmltYWdlKHRoaXMubGF5b3V0LmtMZWFrWHNbaV0sIG1lbWJyYW5lWSwgJ2xlYWtfY2hhbm5lbF9rJykuc2V0RGVwdGgoNyk7XG4gICAgICB0aGlzLmxlYWtDaGFubmVsc0sucHVzaChrQ2gpO1xuICAgIH1cblxuICAgIC8vIDUuIElvbiBzaGllbGQgZW5lcmd5IGJhcnJpZXJzIG92ZXJsYXlcbiAgICB0aGlzLnNoaWVsZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOSk7XG5cbiAgICAvLyA2LiBNb2xlY3VsYXIgcHVsc2Ugcmh5dGhtIHJpbmcgYmVoaW5kIHB1bXBcbiAgICB0aGlzLmJlYXRSaW5nR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg4KTtcblxuICAgIC8vIDcuIENlbnRlcnBpZWNlIE5hKy9LKyBBVFBhc2UgUHVtcCAob3JpZ2luIDAuNSwgMC42OCBjZW50ZXJzIHRoZSBwcm90ZWluIGJvZHkgYWNyb3NzIHRoZSBiaWxheWVyKVxuICAgIHRoaXMucHVtcFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKHB1bXBYLCBtZW1icmFuZVksICdwdW1wX3N0YXRlcycsIDApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC42OClcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLnB1bXBQb2NrZXRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMucHVtcEhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUocHVtcFgsIG1lbWJyYW5lWSwgMjIwLCAyMjApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDE1KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMucHVtcEhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVQdW1wQWN0aW9uKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyA4LiBBY3Rpb24gcG90ZW50aWFsIHdhdmUgb3ZlcmxheVxuICAgIHRoaXMuYWN0aW9uV2F2ZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTgpO1xuXG4gICAgLy8gOS4gWm9uZSBsYWJlbHMgKEV4dHJhY2VsbHVsYXIgLyBJbnRyYWNlbGx1bGFyKVxuICAgIHRoaXMuZXh0cmFMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChwdW1wWCwgbWVtYnJhbmVZIC0gMTIwLCAnXHUyNUIyIEVYVFJBQ0VMTFVMQVIgU1BBQ0UgICBcdTIwMjIgICBISUdIIE5hXHUyMDdBICAvICBMT1cgS1x1MjA3QScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzY0ZmZlYScsXG4gICAgICAgIHN0cm9rZTogJyMwNDBiMTQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRBbHBoYSgwLjg1KVxuICAgICAgLnNldERlcHRoKDExKTtcblxuICAgIHRoaXMuaW50cmFMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChwdW1wWCwgbWVtYnJhbmVZICsgMTIwLCAnXHUyNUJDIElOVFJBQ0VMTFVMQVIgQ1lUT1BMQVNNICAgXHUyMDIyICAgTE9XIE5hXHUyMDdBICAvICBISUdIIEtcdTIwN0EnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmI3MDMnLFxuICAgICAgICBzdHJva2U6ICcjMDQwYjE0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0QWxwaGEoMC44NSlcbiAgICAgIC5zZXREZXB0aCgxMSk7XG5cbiAgICAvLyAxMC4gU3VyZ2UgV2FybmluZyBCYW5uZXJcbiAgICB0aGlzLnN1cmdlQmFubmVyQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHB1bXBYLCBtZW1icmFuZVkgLSAxNTApLnNldERlcHRoKDIyKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN1cmdlQmFubmVyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc3VyZ2VCYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTI2QTEgTmFcdTIwN0EgSU5GTFVYIFNVUkdFIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmYjcwMycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5zdXJnZUJhbm5lckNvbnRhaW5lci5hZGQoW3RoaXMuc3VyZ2VCYW5uZXJCZywgdGhpcy5zdXJnZUJhbm5lclRleHRdKTtcblxuICAgIC8vIDExLiBTcGF3biBhbWJpZW50IGZsb2F0aW5nIE5hKyBhbmQgSysgaW9ucyByZWZsZWN0aW5nIHJlYWwgYmlvbG9naWNhbCBjb25jZW50cmF0aW9uIGdyYWRpZW50c1xuICAgIHRoaXMuc3Bhd25BbWJpZW50SW9ucygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkFtYmllbnRJb25zKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgdywgaCwgbWVtYnJhbmVZIH0gPSB0aGlzLmxheW91dDtcbiAgICAvLyBIaWdoIE5hKyBvdXRzaWRlICgxMiksIGxvdyBOYSsgaW5zaWRlICg1KVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgdGhpcy5jcmVhdGVBbWJpZW50SW9uKCduYScsICdleHRyYScsIFBoYXNlci5NYXRoLkJldHdlZW4oNDAsIHcgLSA0MCksIFBoYXNlci5NYXRoLkJldHdlZW4oNzUsIE1hdGgubWF4KDg1LCBtZW1icmFuZVkgLSA3NSkpKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1OyBpKyspIHtcbiAgICAgIHRoaXMuY3JlYXRlQW1iaWVudElvbignbmEnLCAnaW50cmEnLCBQaGFzZXIuTWF0aC5CZXR3ZWVuKDYwLCB3IC0gNjApLCBQaGFzZXIuTWF0aC5CZXR3ZWVuKE1hdGgubWluKGggLSA5MCwgbWVtYnJhbmVZICsgNzUpLCBoIC0gNzUpKTtcbiAgICB9XG4gICAgLy8gTG93IEsrIG91dHNpZGUgKDUpLCBoaWdoIEsrIGluc2lkZSAoMTIpXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1OyBpKyspIHtcbiAgICAgIHRoaXMuY3JlYXRlQW1iaWVudElvbignaycsICdleHRyYScsIFBoYXNlci5NYXRoLkJldHdlZW4oNDAsIHcgLSA0MCksIFBoYXNlci5NYXRoLkJldHdlZW4oNzUsIE1hdGgubWF4KDg1LCBtZW1icmFuZVkgLSA3NSkpKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMjsgaSsrKSB7XG4gICAgICB0aGlzLmNyZWF0ZUFtYmllbnRJb24oJ2snLCAnaW50cmEnLCBQaGFzZXIuTWF0aC5CZXR3ZWVuKDYwLCB3IC0gNjApLCBQaGFzZXIuTWF0aC5CZXR3ZWVuKE1hdGgubWluKGggLSA5MCwgbWVtYnJhbmVZICsgNzUpLCBoIC0gNzUpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUFtYmllbnRJb24oa2luZDogJ25hJyB8ICdrJywgem9uZTogJ2V4dHJhJyB8ICdpbnRyYScsIHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qga2V5ID0ga2luZCA9PT0gJ25hJyA/ICdpb25fbmEnIDogJ2lvbl9rJztcbiAgICBjb25zdCBiYXNlU2NhbGUgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4wODUsIDAuMTI1KTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCBrZXkpLnNldFNjYWxlKGJhc2VTY2FsZSkuc2V0QWxwaGEoMC43Mikuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5hbWJpZW50SW9ucy5wdXNoKHtcbiAgICAgIHNwcml0ZSxcbiAgICAgIGtpbmQsXG4gICAgICB6b25lLFxuICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMjIsIDIyKSxcbiAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTEyLCAxMiksXG4gICAgICBiYXNlU2NhbGUsXG4gICAgICBwaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzApO1xuICAgIHRoaXMuaHVkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmNyYWNrbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gVG9wLUxlZnQ6IEFUUCBGdWVsXG4gICAgdGhpcy5hdHBUaXRsZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdBVFAgRlVFTCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBjb2xvcjogQ09MT1JTLnRleHRBbWJlcixcbiAgICB9KTtcbiAgICB0aGlzLmF0cENvdW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnOCAvIDgnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8nLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6IENPTE9SUy50ZXh0TWFpbixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDApO1xuICAgIHRoaXMuYXRwV2FyblRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0xPVyBBVFAhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6IENPTE9SUy50ZXh0RGFuZ2VyLFxuICAgICAgfSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIFRvcC1DZW50ZXI6IFJvdW5kLCBTY29yZSwgU2lnbmFsIFRpbWVyXG4gICAgdGhpcy5yb3VuZFNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUk9VTkQgMSAgIFx1MjAyMiAgIFNDT1JFIDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogQ09MT1JTLnRleHRNYWluLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKTtcbiAgICB0aGlzLnRpbWVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTkVYVCBTSUdOQUw6IDIyLjBzJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMudGV4dFRlYWwsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApO1xuICAgIHRoaXMuY2hhcmdlTGFiZWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdSRUNIQVJHRSBORVVST04gVE8gLTY1IG1WJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6IENPTE9SUy50ZXh0TXV0ZWQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApO1xuXG4gICAgLy8gVG9wLVJpZ2h0OiBDcmFja2xpbmcgTWVtYnJhbmUgVm9sdGFnZSBNZXRlclxuICAgIHRoaXMudm9sdGFnZVRpdGxlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ01FTUJSQU5FIFZPTFRBR0UnLCB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgY29sb3I6IENPTE9SUy50ZXh0VGVhbCxcbiAgICB9KTtcbiAgICB0aGlzLnZvbHRhZ2VWYWx1ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJy00NC4wIG1WJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMudGV4dE1haW4sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKTtcbiAgICB0aGlzLnZvbHRhZ2VUYXJnZXRUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnVEFSR0VUOiAtNjUgbVYnLCB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgY29sb3I6IENPTE9SUy50ZXh0QW1iZXIsXG4gICAgfSk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvbiAoNDR4NDQgdGFwIHRhcmdldClcbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzUpO1xuICAgIHRoaXMubXV0ZUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdUQ4M0RcdUREMEEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMudGV4dE1haW4sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgY29uc3QgbXV0ZVpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDQ0LCA0NCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIG11dGVab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnJlY29yZHMubXV0ZWQgPSBtdXRlZDtcbiAgICAgIHNhdmVSZWNvcmRzKHRoaXMucmVjb3Jkcyk7XG4gICAgICB0aGlzLnJlZnJlc2hNdXRlQnV0dG9uKCk7XG4gICAgICBpZiAoIW11dGVkKSB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9jbGljaycsIDAuNDUpO1xuICAgIH0pO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5hZGQoW3RoaXMubXV0ZUJ0bkJnLCB0aGlzLm11dGVCdG5UZXh0LCBtdXRlWm9uZV0pO1xuXG4gICAgLy8gQm90dG9tIEludGVyYWN0aXZlIEFjdGlvbiBEb2NrXG4gICAgdGhpcy5hY3Rpb25Eb2NrQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDMyKTtcbiAgICB0aGlzLnB1bXBCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5wdW1wQnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTgsICdCSU5EIE5hXHUyMDdBICgwLzMpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgY29sb3I6ICcjMDQwYjE0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnB1bXBCdG5TdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTIsICdTUEFDRSAvIFRBUCBQVU1QJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjMDQwYjE0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnB1bXBCdG5ab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAyNDAsIDU0KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5wdW1wQnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLmhhbmRsZVB1bXBBY3Rpb24oKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc2hpZWxkQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc2hpZWxkQnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTcsICdTSElFTEQgXHUwMEQ3MScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMudGV4dE1haW4sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5zaGllbGRCdG5TdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTEsICdbRV0gU0VBTCBMRUFLUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMudGV4dFRlYWwsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5zaGllbGRCdG5ab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAxMzYsIDU0KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5zaGllbGRCdG5ab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlU2hpZWxkQWN0aW9uKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmFjdGlvbkRvY2tDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMucHVtcEJ0bkJnLFxuICAgICAgdGhpcy5wdW1wQnRuTGFiZWwsXG4gICAgICB0aGlzLnB1bXBCdG5TdWIsXG4gICAgICB0aGlzLnB1bXBCdG5ab25lLFxuICAgICAgdGhpcy5zaGllbGRCdG5CZyxcbiAgICAgIHRoaXMuc2hpZWxkQnRuTGFiZWwsXG4gICAgICB0aGlzLnNoaWVsZEJ0blN1YixcbiAgICAgIHRoaXMuc2hpZWxkQnRuWm9uZSxcbiAgICBdKTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmh1ZEdmeCxcbiAgICAgIHRoaXMuY3JhY2tsZUdmeCxcbiAgICAgIHRoaXMuYXRwVGl0bGVUZXh0LFxuICAgICAgdGhpcy5hdHBDb3VudFRleHQsXG4gICAgICB0aGlzLmF0cFdhcm5UZXh0LFxuICAgICAgdGhpcy5yb3VuZFNjb3JlVGV4dCxcbiAgICAgIHRoaXMudGltZXJUZXh0LFxuICAgICAgdGhpcy5jaGFyZ2VMYWJlbFRleHQsXG4gICAgICB0aGlzLnZvbHRhZ2VUaXRsZVRleHQsXG4gICAgICB0aGlzLnZvbHRhZ2VWYWx1ZVRleHQsXG4gICAgICB0aGlzLnZvbHRhZ2VUYXJnZXRUZXh0LFxuICAgIF0pO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICAgIHRoaXMuYWN0aW9uRG9ja0NvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gICAgdGhpcy5yZWZyZXNoTXV0ZUJ1dHRvbigpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubXV0ZUJ0bkJnIHx8ICF0aGlzLm11dGVCdG5UZXh0KSByZXR1cm47XG4gICAgdGhpcy5tdXRlQnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsU3R5bGUoQ09MT1JTLnBhbmVsQmcsIDAuOSk7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC0yMiwgLTIyLCA0NCwgNDQsIDEwKTtcbiAgICB0aGlzLm11dGVCdG5CZy5saW5lU3R5bGUoMS41LCB0aGlzLmF1ZGlvLm11dGVkID8gMHg2NDc0OGIgOiBDT0xPUlMudGVhbCwgMC44NSk7XG4gICAgdGhpcy5tdXRlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTIyLCAtMjIsIDQ0LCA0NCwgMTApO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dCh0aGlzLmF1ZGlvLm11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJyk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkT3ZlcmxheXMoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTApO1xuICAgIHRoaXMucGVya092ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTApO1xuICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUwKTtcbiAgICB0aGlzLnJlYnVpbGRUaXRsZU92ZXJsYXkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZFRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgeyB3LCBoLCBpc0NvbXBhY3QgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGggKiAwLjU7XG5cbiAgICBjb25zdCBiYWNrZHJvcCA9IHRoaXMuYWRkLnJlY3RhbmdsZShjeCwgY3ksIHcsIGgsIDB4MDQwYjE0LCAwLjYyKTtcblxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odyAtIDMyLCBpc0NvbXBhY3QgPyA1NjAgOiA2NTApO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oaCAtIDI0LCBpc0NvbXBhY3QgPyAzMjAgOiA0MTApO1xuXG4gICAgY29uc3QgcGFuZWwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBhbmVsLmZpbGxTdHlsZSgweDA2MTMyMSwgMC45Mik7XG4gICAgcGFuZWwuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgKiAwLjUsIGN5IC0gY2FyZEggKiAwLjUsIGNhcmRXLCBjYXJkSCwgMTYpO1xuICAgIHBhbmVsLmxpbmVTdHlsZSgyLCBDT0xPUlMudGVhbCwgMC44NSk7XG4gICAgcGFuZWwuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAqIDAuNSwgY3kgLSBjYXJkSCAqIDAuNSwgY2FyZFcsIGNhcmRILCAxNik7XG4gICAgcGFuZWwubGluZVN0eWxlKDEsIENPTE9SUy5hbWJlciwgMC4zNSk7XG4gICAgcGFuZWwuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAqIDAuNSArIDYsIGN5IC0gY2FyZEggKiAwLjUgKyA2LCBjYXJkVyAtIDEyLCBjYXJkSCAtIDEyLCAxMik7XG5cbiAgICBjb25zdCB0b3BZID0gY3kgLSBjYXJkSCAqIDAuNTtcbiAgICBjb25zdCBiYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgdG9wWSArIChpc0NvbXBhY3QgPyAyMiA6IDMwKSwgJ0FDVElWRSBUUkFOU1BPUlQgIFx1MjAyMiAgQVRQIEhZRFJPTFlTSVMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICBjb2xvcjogQ09MT1JTLnRleHRBbWJlcixcbiAgICAgICAgbGV0dGVyU3BhY2luZzogMixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCB0b3BZICsgKGlzQ29tcGFjdCA/IDU0IDogNzQpLCAnTUVNQlJBTkUgSU9OIFBVTVAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzMycHgnIDogJzQ2cHgnLFxuICAgICAgICBjb2xvcjogQ09MT1JTLnRleHRUZWFsLFxuICAgICAgICBzdHJva2U6ICcjMDMxNTIwJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3Qgc3VidGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICB0b3BZICsgKGlzQ29tcGFjdCA/IDg4IDogMTE4KSxcbiAgICAgICAgJ1JlY2hhcmdlIHRoZSBuZXVyb24gdG8gLTcwIG1WIGJlZm9yZSB0aGUgbmV4dCBuZXJ2ZSBzaWduYWwgZmlyZXMuXFxuUHVtcCAzIE5hXHUyMDdBIG91dCBhbmQgMiBLXHUyMDdBIGluIHVwaGlsbCB1c2luZyBsaW1pdGVkIEFUUCBmdWVsLicsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6IENPTE9SUy50ZXh0TWFpbixcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDQsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gNDQgfSxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBDb21wYWN0IDMtc3RlcCBjeWNsZSBzdHJpcFxuICAgIGNvbnN0IHN0cmlwWSA9IHRvcFkgKyAoaXNDb21wYWN0ID8gMTUwIDogMTk2KTtcbiAgICBjb25zdCBzdGVwVyA9IChjYXJkVyAtIDU2KSAvIDM7XG4gICAgY29uc3Qgc3RlcHMgPSBbXG4gICAgICB7IG51bTogJzEnLCBsYWJlbDogJ0JJTkQgMyBOYVx1MjA3QScsIHN1YjogJ0luc2lkZSBcdTIxOTIgUHVtcCcsIGNvbG9yOiBDT0xPUlMuYW1iZXIsIGhleDogJyNmZmI3MDMnIH0sXG4gICAgICB7IG51bTogJzInLCBsYWJlbDogJ1NQRU5EIDEgQVRQJywgc3ViOiAnRmxpcCAmIEVqZWN0IDMgTmFcdTIwN0EnLCBjb2xvcjogQ09MT1JTLmFtYmVySG90LCBoZXg6ICcjZmY4YzAwJyB9LFxuICAgICAgeyBudW06ICczJywgbGFiZWw6ICdCSU5EIDIgS1x1MjA3QScsIHN1YjogJ0ZsaXAgJiBSZXN0b3JlIC1tVicsIGNvbG9yOiBDT0xPUlMudGVhbCwgaGV4OiAnIzAwZjVkNCcgfSxcbiAgICBdO1xuICAgIGNvbnN0IHN0ZXBJdGVtczogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSA9IFtdO1xuICAgIHN0ZXBzLmZvckVhY2goKHMsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3ggPSBjeCAtIHN0ZXBXICsgaWR4ICogc3RlcFc7XG4gICAgICBjb25zdCBib3ggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgYm94LmZpbGxTdHlsZSgweDA5MWQyZSwgMC45NSk7XG4gICAgICBib3guZmlsbFJvdW5kZWRSZWN0KHN4IC0gc3RlcFcgKiAwLjQ2LCBzdHJpcFkgLSAoaXNDb21wYWN0ID8gMjggOiAzNCksIHN0ZXBXICogMC45MiwgaXNDb21wYWN0ID8gNTYgOiA2OCwgMTApO1xuICAgICAgYm94LmxpbmVTdHlsZSgxLjUsIHMuY29sb3IsIDAuOCk7XG4gICAgICBib3guc3Ryb2tlUm91bmRlZFJlY3Qoc3ggLSBzdGVwVyAqIDAuNDYsIHN0cmlwWSAtIChpc0NvbXBhY3QgPyAyOCA6IDM0KSwgc3RlcFcgKiAwLjkyLCBpc0NvbXBhY3QgPyA1NiA6IDY4LCAxMCk7XG5cbiAgICAgIGNvbnN0IHQxID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoc3gsIHN0cmlwWSAtIChpc0NvbXBhY3QgPyA5IDogMTEpLCBgJHtzLm51bX0uICR7cy5sYWJlbH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiBzLmhleCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICBjb25zdCB0MiA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHN4LCBzdHJpcFkgKyAoaXNDb21wYWN0ID8gMTEgOiAxNCksIHMuc3ViLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzExcHgnIDogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiBDT0xPUlMudGV4dE11dGVkLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIHN0ZXBJdGVtcy5wdXNoKGJveCwgdDEsIHQyKTtcbiAgICB9KTtcblxuICAgIC8vIENvbnRyb2xzIGhpbnQgKyBCZXN0IFNjb3JlXG4gICAgY29uc3QgaGludFkgPSB0b3BZICsgKGlzQ29tcGFjdCA/IDIwNCA6IDI2NCk7XG4gICAgY29uc3QgY29udHJvbEhpbnQgPSB0aGlzLmNvYXJzZVBvaW50ZXJcbiAgICAgID8gJ1RhcCB0aGUgUHVtcCBvciBBY3Rpb24gQnV0dG9uIHRvIGN5Y2xlIFx1MjAyMiBUYXAgU2hpZWxkIHRvIGJsb2NrIGxlYWtzJ1xuICAgICAgOiAnU1BBQ0UgLyBDbGljayBQdW1wIHRvIGN5Y2xlIFx1MjAyMiBFIC8gU0hJRlQgZm9yIElvbiBTaGllbGQgXHUyMDIyIE0gdG8gTXV0ZSc7XG4gICAgY29uc3QgaGludCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgaGludFksIGNvbnRyb2xIaW50LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMudGV4dE11dGVkLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBiZXN0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY3gsXG4gICAgICAgIGhpbnRZICsgKGlzQ29tcGFjdCA/IDIwIDogMjQpLFxuICAgICAgICB0aGlzLnJlY29yZHMuYmVzdFNjb3JlID4gMFxuICAgICAgICAgID8gYEJFU1QgU0NPUkU6ICR7dGhpcy5yZWNvcmRzLmJlc3RTY29yZX0gICBcdTIwMjIgICBISUdIRVNUIFJPVU5EOiAke3RoaXMucmVjb3Jkcy5iZXN0Um91bmR9YFxuICAgICAgICAgIDogJ1dBVENIIFBBU1NJVkUgTEVBSyBDSEFOTkVMUyAmIElPTiBTVVJHRVMhJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8nLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6IENPTE9SUy50ZXh0QW1iZXIsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgLy8gUHJpbWFyeSBTdGFydCBDVEEgYnV0dG9uXG4gICAgY29uc3QgYnRuWSA9IGN5ICsgY2FyZEggKiAwLjUgLSAoaXNDb21wYWN0ID8gMzggOiA0OCk7XG4gICAgY29uc3QgYnRuVyA9IGlzQ29tcGFjdCA/IDIyMCA6IDI2MDtcbiAgICBjb25zdCBidG5IID0gaXNDb21wYWN0ID8gNDYgOiA1NDtcbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhd1N0YXJ0QnRuID0gKGhvdmVyZWQ6IGJvb2xlYW4pID0+IHtcbiAgICAgIGJ0bkJnLmNsZWFyKCk7XG4gICAgICBidG5CZy5maWxsU3R5bGUoaG92ZXJlZCA/IENPTE9SUy50ZWFsQnJpZ2h0IDogQ09MT1JTLnRlYWwsIDEpO1xuICAgICAgYnRuQmcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gYnRuVyAqIDAuNSwgYnRuWSAtIGJ0bkggKiAwLjUsIGJ0blcsIGJ0bkgsIDEyKTtcbiAgICAgIGJ0bkJnLmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgaG92ZXJlZCA/IDAuOSA6IDAuNDUpO1xuICAgICAgYnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBidG5XICogMC41LCBidG5ZIC0gYnRuSCAqIDAuNSwgYnRuVywgYnRuSCwgMTIpO1xuICAgIH07XG4gICAgZHJhd1N0YXJ0QnRuKGZhbHNlKTtcblxuICAgIGNvbnN0IGJ0bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBidG5ZLCAnU1RBUlQgUFVNUElORycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMThweCcgOiAnMjFweCcsXG4gICAgICAgIGNvbG9yOiAnIzA0MGIxNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBidG5ab25lID0gdGhpcy5hZGQuem9uZShjeCwgYnRuWSwgYnRuVywgYnRuSCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGJ0blpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gZHJhd1N0YXJ0QnRuKHRydWUpKTtcbiAgICBidG5ab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gZHJhd1N0YXJ0QnRuKGZhbHNlKSk7XG4gICAgYnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9jbGljaycsIDAuNik7XG4gICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGQoW1xuICAgICAgYmFja2Ryb3AsXG4gICAgICBwYW5lbCxcbiAgICAgIGJhZGdlLFxuICAgICAgdGl0bGUsXG4gICAgICBzdWJ0aXRsZSxcbiAgICAgIC4uLnN0ZXBJdGVtcyxcbiAgICAgIGhpbnQsXG4gICAgICBiZXN0VGV4dCxcbiAgICAgIGJ0bkJnLFxuICAgICAgYnRuTGFiZWwsXG4gICAgICBidG5ab25lLFxuICAgIF0pO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZFBlcmtPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMucGVya092ZXJsYXkucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHsgdywgaCwgaXNDb21wYWN0IH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBjeCA9IHcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoICogMC41O1xuXG4gICAgY29uc3QgYmFja2Ryb3AgPSB0aGlzLmFkZC5yZWN0YW5nbGUoY3gsIGN5LCB3LCBoLCAweDA0MGIxNCwgMC43OCk7XG5cbiAgICBjb25zdCBoZWFkZXJZID0gaXNDb21wYWN0ID8gMzggOiBNYXRoLm1heCg2NiwgY3kgLSAxNzUpO1xuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgaGVhZGVyWSwgYE5FUlZFIFNJR05BTCBGSVJFRCEgIFx1MjAyMiAgUk9VTkQgJHt0aGlzLnJvdW5kfSBDTEVBUkVEYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcyMnB4JyA6ICczMHB4JyxcbiAgICAgICAgY29sb3I6IENPTE9SUy50ZXh0VGVhbCxcbiAgICAgICAgc3Ryb2tlOiAnIzAzMTUyMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IHN1YiA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY3gsXG4gICAgICAgIGhlYWRlclkgKyAoaXNDb21wYWN0ID8gMjYgOiAzNCksXG4gICAgICAgIGBTZWxlY3QgMSBNb2xlY3VsYXIgVXBncmFkZSBmb3IgUm91bmQgJHt0aGlzLnJvdW5kICsgMX0gIChDbGljayBvciBwcmVzcyAxIC8gMiAvIDMpYCxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogQ09MT1JTLnRleHRNYWluLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IGdhcCA9IGlzQ29tcGFjdCA/IDEyIDogMjA7XG4gICAgY29uc3QgbWF4VG90YWxXID0gTWF0aC5taW4odyAtIDMyLCA5MDApO1xuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5mbG9vcigobWF4VG90YWxXIC0gZ2FwICogMikgLyAzKTtcbiAgICBjb25zdCBjYXJkSCA9IGlzQ29tcGFjdCA/IE1hdGgubWluKGggLSAxMTUsIDIyNCkgOiAyNTg7XG4gICAgY29uc3QgY2FyZHNZID0gY3kgKyAoaXNDb21wYWN0ID8gMjYgOiAyNCk7XG5cbiAgICBjb25zdCBlbGVtZW50czogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSA9IFtiYWNrZHJvcCwgaGVhZGVyLCBzdWJdO1xuXG4gICAgdGhpcy5jdXJyZW50UGVya3MuZm9yRWFjaCgocGVyaywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjYXJkWCA9IGN4ICsgKGlkeCAtIDEpICogKGNhcmRXICsgZ2FwKTtcbiAgICAgIGNvbnN0IGNhcmRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBkcmF3Q2FyZCA9IChob3ZlcjogYm9vbGVhbikgPT4ge1xuICAgICAgICBjYXJkQmcuY2xlYXIoKTtcbiAgICAgICAgY2FyZEJnLmZpbGxTdHlsZShob3ZlciA/IDB4MGIyNTM4IDogMHgwNzE3MjYsIDAuOTYpO1xuICAgICAgICBjYXJkQmcuZmlsbFJvdW5kZWRSZWN0KGNhcmRYIC0gY2FyZFcgKiAwLjUsIGNhcmRzWSAtIGNhcmRIICogMC41LCBjYXJkVywgY2FyZEgsIDE0KTtcbiAgICAgICAgY2FyZEJnLmxpbmVTdHlsZShob3ZlciA/IDIuNSA6IDEuOCwgcGVyay5hY2NlbnRDb2xvciwgaG92ZXIgPyAxIDogMC44KTtcbiAgICAgICAgY2FyZEJnLnN0cm9rZVJvdW5kZWRSZWN0KGNhcmRYIC0gY2FyZFcgKiAwLjUsIGNhcmRzWSAtIGNhcmRIICogMC41LCBjYXJkVywgY2FyZEgsIDE0KTtcbiAgICAgIH07XG4gICAgICBkcmF3Q2FyZChmYWxzZSk7XG5cbiAgICAgIGNvbnN0IHRvcENhcmQgPSBjYXJkc1kgLSBjYXJkSCAqIDAuNTtcbiAgICAgIGNvbnN0IHRhZyA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGNhcmRYLCB0b3BDYXJkICsgKGlzQ29tcGFjdCA/IDIwIDogMjQpLCBgWyR7aWR4ICsgMX1dICAke3BlcmsudGFnfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vJyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzExcHgnIDogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiBwZXJrLmFjY2VudEhleCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGljb25LZXkgPSBwZXJrLmNhdGVnb3J5ID09PSAnYXRwJyA/ICdhdHBfbW9sZWN1bGUnIDogcGVyay5jYXRlZ29yeSA9PT0gJ3NwZWVkJyA/ICdpb25faycgOiAnbGVha19jaGFubmVsX2snO1xuICAgICAgY29uc3QgaWNvbiA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShjYXJkWCwgdG9wQ2FyZCArIChpc0NvbXBhY3QgPyA1NiA6IDcwKSwgaWNvbktleSlcbiAgICAgICAgLnNldFNjYWxlKGlzQ29tcGFjdCA/IDAuMTYgOiAwLjIxKTtcblxuICAgICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjYXJkWCwgdG9wQ2FyZCArIChpc0NvbXBhY3QgPyA5NiA6IDExOCksIHBlcmsudGl0bGUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTVweCcgOiAnMThweCcsXG4gICAgICAgICAgY29sb3I6IENPTE9SUy50ZXh0TWFpbixcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gMjIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGRlc2MgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjYXJkWCwgdG9wQ2FyZCArIChpc0NvbXBhY3QgPyAxNDIgOiAxNzIpLCBwZXJrLmRlc2NyaXB0aW9uLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiBDT0xPUlMudGV4dE11dGVkLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogMyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogY2FyZFcgLSAyNCB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgY29uc3Qgc2VsZWN0UGlsbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGNhcmRYLCBjYXJkc1kgKyBjYXJkSCAqIDAuNSAtIChpc0NvbXBhY3QgPyAyMCA6IDI0KSwgJ1NFTEVDVCBVUEdSQURFJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxMnB4JyA6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogcGVyay5hY2NlbnRIZXgsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb25zdCB6b25lID0gdGhpcy5hZGQuem9uZShjYXJkWCwgY2FyZHNZLCBjYXJkVywgY2FyZEgpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIHpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gZHJhd0NhcmQodHJ1ZSkpO1xuICAgICAgem9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdDYXJkKGZhbHNlKSk7XG4gICAgICB6b25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmNob29zZVBlcmsoaWR4KTtcbiAgICAgIH0pO1xuXG4gICAgICBlbGVtZW50cy5wdXNoKGNhcmRCZywgdGFnLCBpY29uLCB0aXRsZSwgZGVzYywgc2VsZWN0UGlsbCwgem9uZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnBlcmtPdmVybGF5LmFkZChlbGVtZW50cyk7XG4gICAgdGhpcy5wZXJrT3ZlcmxheS5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRHYW1lT3Zlck92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lT3Zlck92ZXJsYXkucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHsgdywgaCwgaXNDb21wYWN0IH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBjeCA9IHcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoICogMC41O1xuXG4gICAgY29uc3QgYmFja2Ryb3AgPSB0aGlzLmFkZC5yZWN0YW5nbGUoY3gsIGN5LCB3LCBoLCAweDA0MGIxNCwgMC43OCk7XG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbih3IC0gMzIsIGlzQ29tcGFjdCA/IDQ4MCA6IDU0MCk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihoIC0gMjgsIGlzQ29tcGFjdCA/IDI5MCA6IDM1MCk7XG5cbiAgICBjb25zdCBwYW5lbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGFuZWwuZmlsbFN0eWxlKDB4MTMwYTBjLCAwLjk0KTtcbiAgICBwYW5lbC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAqIDAuNSwgY3kgLSBjYXJkSCAqIDAuNSwgY2FyZFcsIGNhcmRILCAxNik7XG4gICAgcGFuZWwubGluZVN0eWxlKDIsIENPTE9SUy5hbWJlckhvdCwgMC45KTtcbiAgICBwYW5lbC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXICogMC41LCBjeSAtIGNhcmRIICogMC41LCBjYXJkVywgY2FyZEgsIDE2KTtcblxuICAgIGNvbnN0IHRvcFkgPSBjeSAtIGNhcmRIICogMC41O1xuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCB0b3BZICsgKGlzQ29tcGFjdCA/IDM2IDogNDgpLCAnTUVNQlJBTkUgQ09MTEFQU0VEJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcyOHB4JyA6ICczNnB4JyxcbiAgICAgICAgY29sb3I6IENPTE9SUy50ZXh0RGFuZ2VyLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgcmVhc29uID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCB0b3BZICsgKGlzQ29tcGFjdCA/IDY4IDogODgpLCB0aGlzLmxhc3RHYW1lT3ZlclJlYXNvbiB8fCAnQVRQIGRlcGxldGVkIFx1MjAxNCByZXN0aW5nIGdyYWRpZW50IGxvc3QuJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBjb2xvcjogQ09MT1JTLnRleHRBbWJlcixcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogY2FyZFcgLSA0MCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICB0b3BZICsgKGlzQ29tcGFjdCA/IDEzNiA6IDE2OCksXG4gICAgICAgIGBTQ09SRTogJHt0aGlzLnNjb3JlfSAgIFx1MjAyMiAgIEJFU1Q6ICR7dGhpcy5yZWNvcmRzLmJlc3RTY29yZX1cXG5ST1VORFMgUkVBQ0hFRDogJHt0aGlzLnJvdW5kfSAgIFx1MjAyMiAgIFBVTVAgQ1lDTEVTOiAke3RoaXMuY3ljbGVzQ29tcGxldGVkfVxcbklPTlMgUFVNUEVEIFVQSElMTDogJHt0aGlzLnRvdGFsSW9uc1B1bXBlZH1gLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubycsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogQ09MT1JTLnRleHRNYWluLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogOCxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBidG5ZID0gY3kgKyBjYXJkSCAqIDAuNSAtIChpc0NvbXBhY3QgPyA0MiA6IDUyKTtcbiAgICBjb25zdCBidG5XID0gMjIwO1xuICAgIGNvbnN0IGJ0bkggPSBpc0NvbXBhY3QgPyA0NiA6IDUyO1xuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3UmV0cnkgPSAoaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgIGJ0bkJnLmNsZWFyKCk7XG4gICAgICBidG5CZy5maWxsU3R5bGUoaG92ZXIgPyBDT0xPUlMuYW1iZXIgOiBDT0xPUlMudGVhbCwgMSk7XG4gICAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoY3ggLSBidG5XICogMC41LCBidG5ZIC0gYnRuSCAqIDAuNSwgYnRuVywgYnRuSCwgMTIpO1xuICAgIH07XG4gICAgZHJhd1JldHJ5KGZhbHNlKTtcblxuICAgIGNvbnN0IGJ0bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBidG5ZLCAnUkVUUlkgTUVNQlJBTkUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzE3cHgnIDogJzE5cHgnLFxuICAgICAgICBjb2xvcjogJyMwNDBiMTQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgYnRuWm9uZSA9IHRoaXMuYWRkLnpvbmUoY3gsIGJ0blksIGJ0blcsIGJ0bkgpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBidG5ab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXdSZXRyeSh0cnVlKSk7XG4gICAgYnRuWm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdSZXRyeShmYWxzZSkpO1xuICAgIGJ0blpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfY2xpY2snLCAwLjYpO1xuICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5nYW1lT3Zlck92ZXJsYXkuYWRkKFtiYWNrZHJvcCwgcGFuZWwsIHRpdGxlLCByZWFzb24sIHN0YXRzLCBidG5CZywgYnRuTGFiZWwsIGJ0blpvbmVdKTtcbiAgICB0aGlzLmdhbWVPdmVyT3ZlcmxheS5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dHMoKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24nLCAoZXZlbnQ6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IGNvZGUgPSBldmVudC5jb2RlO1xuXG4gICAgICBpZiAoY29kZSA9PT0gJ0tleU0nKSB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMucmVjb3Jkcy5tdXRlZCA9IG11dGVkO1xuICAgICAgICBzYXZlUmVjb3Jkcyh0aGlzLnJlY29yZHMpO1xuICAgICAgICB0aGlzLnJlZnJlc2hNdXRlQnV0dG9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChjb2RlID09PSAnU3BhY2UnIHx8IGNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2NsaWNrJywgMC42KTtcbiAgICAgICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwZXJrJykge1xuICAgICAgICBpZiAoY29kZSA9PT0gJ0RpZ2l0MScpIHRoaXMuY2hvb3NlUGVyaygwKTtcbiAgICAgICAgZWxzZSBpZiAoY29kZSA9PT0gJ0RpZ2l0MicpIHRoaXMuY2hvb3NlUGVyaygxKTtcbiAgICAgICAgZWxzZSBpZiAoY29kZSA9PT0gJ0RpZ2l0MycpIHRoaXMuY2hvb3NlUGVyaygyKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgaWYgKGNvZGUgPT09ICdTcGFjZScgfHwgY29kZSA9PT0gJ0VudGVyJyB8fCBjb2RlID09PSAnS2V5UicpIHtcbiAgICAgICAgICBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2NsaWNrJywgMC42KTtcbiAgICAgICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBQbGF5aW5nIHN0YXRlIGNvbnRyb2xzXG4gICAgICBpZiAoXG4gICAgICAgIGNvZGUgPT09ICdTcGFjZScgfHxcbiAgICAgICAgY29kZSA9PT0gJ0VudGVyJyB8fFxuICAgICAgICBjb2RlID09PSAnS2V5QScgfHxcbiAgICAgICAgY29kZSA9PT0gJ0tleUQnIHx8XG4gICAgICAgIGNvZGUgPT09ICdLZXlXJyB8fFxuICAgICAgICBjb2RlID09PSAnQXJyb3dMZWZ0JyB8fFxuICAgICAgICBjb2RlID09PSAnQXJyb3dSaWdodCcgfHxcbiAgICAgICAgY29kZSA9PT0gJ0Fycm93VXAnIHx8XG4gICAgICAgIGNvZGUgPT09ICdEaWdpdDEnIHx8XG4gICAgICAgIGNvZGUgPT09ICdEaWdpdDInIHx8XG4gICAgICAgIGNvZGUgPT09ICdEaWdpdDMnXG4gICAgICApIHtcbiAgICAgICAgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5oYW5kbGVQdW1wQWN0aW9uKCk7XG4gICAgICB9IGVsc2UgaWYgKGNvZGUgPT09ICdLZXlFJyB8fCBjb2RlID09PSAnU2hpZnRMZWZ0JyB8fCBjb2RlID09PSAnU2hpZnRSaWdodCcpIHtcbiAgICAgICAgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5oYW5kbGVTaGllbGRBY3Rpb24oKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgbGV0IHB1bXBEb3duID0gZmFsc2U7XG4gICAgbGV0IHNoaWVsZERvd24gPSBmYWxzZTtcbiAgICBsZXQgc3RhcnREb3duID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBwYWQgb2YgcGFkcykge1xuICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKSBwdW1wRG93biA9IHRydWU7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbNV0/LnByZXNzZWQpIHNoaWVsZERvd24gPSB0cnVlO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzldPy5wcmVzc2VkKSBzdGFydERvd24gPSB0cnVlO1xuICAgIH1cblxuICAgIGlmICgocHVtcERvd24gJiYgIXRoaXMucHJldkdhbWVwYWRQdW1wKSB8fCAoc3RhcnREb3duICYmICF0aGlzLnByZXZHYW1lcGFkU3RhcnQpKSB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlUHVtcEFjdGlvbigpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BlcmsnKSB7XG4gICAgICAgIHRoaXMuY2hvb3NlUGVyaygwKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHNoaWVsZERvd24gJiYgIXRoaXMucHJldkdhbWVwYWRTaGllbGQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5oYW5kbGVTaGllbGRBY3Rpb24oKTtcbiAgICB9XG5cbiAgICB0aGlzLnByZXZHYW1lcGFkUHVtcCA9IHB1bXBEb3duO1xuICAgIHRoaXMucHJldkdhbWVwYWRTaGllbGQgPSBzaGllbGREb3duO1xuICAgIHRoaXMucHJldkdhbWVwYWRTdGFydCA9IHN0YXJ0RG93bjtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1NjcmVlbihuZXh0OiBTY3JlZW5TdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gbmV4dDtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5zZXRWaXNpYmxlKG5leHQgPT09ICd0aXRsZScpO1xuICAgIHRoaXMucGVya092ZXJsYXkuc2V0VmlzaWJsZShuZXh0ID09PSAncGVyaycpO1xuICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5LnNldFZpc2libGUobmV4dCA9PT0gJ2dhbWVvdmVyJyk7XG4gICAgdGhpcy5odWRDb250YWluZXIuc2V0VmlzaWJsZShuZXh0ICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmFjdGlvbkRvY2tDb250YWluZXIuc2V0VmlzaWJsZShuZXh0ID09PSAncGxheWluZycpO1xuICAgIGlmIChuZXh0ICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc3VyZ2VCYW5uZXJDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3UnVuKCk6IHZvaWQge1xuICAgIHRoaXMubW9kcyA9IGNyZWF0ZURlZmF1bHRNb2RzKCk7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5yb3VuZCA9IDE7XG4gICAgdGhpcy5jeWNsZXNDb21wbGV0ZWQgPSAwO1xuICAgIHRoaXMudG90YWxJb25zUHVtcGVkID0gMDtcbiAgICB0aGlzLmF0cCA9IHRoaXMubW9kcy5tYXhBdHA7XG4gICAgdGhpcy5iZWdpblJvdW5kKDEpO1xuICAgIHRoaXMuc2hvd1NjcmVlbigncGxheWluZycpO1xuICB9XG5cbiAgcHJpdmF0ZSBiZWdpblJvdW5kKHJvdW5kTnVtOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJvdW5kID0gcm91bmROdW07XG4gICAgdGhpcy5yb3VuZENvbmZpZyA9IGdldFJvdW5kQ29uZmlnKHJvdW5kTnVtKTtcbiAgICB0aGlzLnZvbHRhZ2UgPSB0aGlzLnJvdW5kQ29uZmlnLnN0YXJ0Vm9sdGFnZTtcbiAgICB0aGlzLnRocmVzaG9sZE9mZnNldE12ID0gMDtcbiAgICB0aGlzLmVmZmVjdGl2ZVRhcmdldFZvbHRhZ2UgPSB0aGlzLnJvdW5kQ29uZmlnLnRhcmdldFZvbHRhZ2U7XG4gICAgdGhpcy5yb3VuZFRpbWVyID0gdGhpcy5yb3VuZENvbmZpZy5kdXJhdGlvblNlYztcbiAgICB0aGlzLmNoYXJnZVByb2dyZXNzID0gMDtcbiAgICB0aGlzLm92ZXJ0aW1lQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5hdHBSZWdlblByb2dyZXNzID0gMDtcbiAgICB0aGlzLmF0cCA9IE1hdGgubWluKHRoaXMubW9kcy5tYXhBdHAsIE1hdGgubWF4KHRoaXMuYXRwLCBNYXRoLmNlaWwodGhpcy5tb2RzLm1heEF0cCAqIDAuNzUpKSk7XG4gICAgdGhpcy5waGFzZSA9ICdFMV9CSU5EX05BJztcbiAgICB0aGlzLnBoYXNlVGltZXIgPSAwO1xuICAgIHRoaXMuYm91bmROYSA9IDA7XG4gICAgdGhpcy5ib3VuZEsgPSAwO1xuICAgIHRoaXMuY2xlYXJCb3VuZElvblNwcml0ZXMoKTtcbiAgICB0aGlzLnB1bXBTcHJpdGUuc2V0RnJhbWUoMCk7XG4gICAgdGhpcy5hY3RpdmVTdXJnZSA9IG51bGw7XG4gICAgdGhpcy5zdXJnZVJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5zdXJnZUNvb2xkb3duID0gTWF0aC5tYXgoNC41LCB0aGlzLnJvdW5kQ29uZmlnLnN1cmdlSW50ZXJ2YWxTZWMgKiAwLjY1KTtcbiAgICB0aGlzLnRocmVzaG9sZFNoaWZ0VGltZXIgPSA3LjU7XG4gICAgdGhpcy5zaGllbGRBY3RpdmVTZWMgPSB0aGlzLm1vZHMuc3RhcnRTaGllbGRTZWM7XG4gICAgdGhpcy5yb3VuZENsZWFyTG9ja1RpbWVyID0gMDtcbiAgICB0aGlzLnN1cmdlQmFubmVyQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICB0aGlzLmxheW91dC5wdW1wWCxcbiAgICAgIHRoaXMubGF5b3V0Lm1lbWJyYW5lWSAtIHRoaXMubGF5b3V0LnB1bXBTaXplICogMC41NixcbiAgICAgIGBST1VORCAke3JvdW5kTnVtfSBcdTIwMTQgVEFSR0VUICR7TWF0aC5yb3VuZCh0aGlzLmVmZmVjdGl2ZVRhcmdldFZvbHRhZ2UpfSBtVmAsXG4gICAgICBDT0xPUlMudGV4dFRlYWwsXG4gICAgICAxOFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGNob29zZVBlcmsoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BlcmsnKSByZXR1cm47XG4gICAgY29uc3QgcGVyayA9IHRoaXMuY3VycmVudFBlcmtzW2luZGV4XTtcbiAgICBpZiAoIXBlcmspIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9jbGljaycsIDAuNjUpO1xuICAgIGNvbnN0IGFwcGxpZWQgPSBhcHBseVBlcmsocGVyay5pZCwgdGhpcy5tb2RzLCB0aGlzLmF0cCk7XG4gICAgdGhpcy5tb2RzID0gYXBwbGllZC5tb2RzO1xuICAgIHRoaXMuYXRwID0gYXBwbGllZC5hdHA7XG4gICAgdGhpcy5iZWdpblJvdW5kKHRoaXMucm91bmQgKyAxKTtcbiAgICB0aGlzLnNob3dTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJCb3VuZElvblNwcml0ZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuYm91bmRJb25TcHJpdGVzKSB7XG4gICAgICBzLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5ib3VuZElvblNwcml0ZXMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgaXNPbkJlYXRTeW5jKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGJlYXRQb3MgPSAodGhpcy5iZWF0Q2xvY2sgJSBQVU1QX0NPTlNUQU5UUy5CRUFUX0lOVEVSVkFMX1NFQykgLyBQVU1QX0NPTlNUQU5UUy5CRUFUX0lOVEVSVkFMX1NFQztcbiAgICByZXR1cm4gYmVhdFBvcyA8PSBQVU1QX0NPTlNUQU5UUy5TWU5DX1dJTkRPV19SQVRJTyB8fCBiZWF0UG9zID49IDEgLSBQVU1QX0NPTlNUQU5UUy5TWU5DX1dJTkRPV19SQVRJTztcbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVQdW1wQWN0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkIHx8IHRoaXMucm91bmRDbGVhckxvY2tUaW1lciA+IDApIHJldHVybjtcblxuICAgIGNvbnN0IHN5bmNlZCA9IHRoaXMuaXNPbkJlYXRTeW5jKCk7XG4gICAgY29uc3QgeyBwdW1wWCwgbWVtYnJhbmVZLCBwdW1wU2l6ZSB9ID0gdGhpcy5sYXlvdXQ7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ0UxX0JJTkRfTkEnKSB7XG4gICAgICBpZiAodGhpcy5ib3VuZE5hIDwgMykge1xuICAgICAgICB0aGlzLmJvdW5kTmErKztcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfYmluZF9uYScsIDAuNiwgMC45MiArIHRoaXMuYm91bmROYSAqIDAuMTIpO1xuICAgICAgICB2aWJyYXRlUHVsc2UoMTApO1xuICAgICAgICB0aGlzLmFuaW1hdGVCaW5kSW9uKCduYScsIHRoaXMuYm91bmROYSAtIDEpO1xuICAgICAgICB0aGlzLnB1bHNlUHVtcFNxdWFzaCgxLjA2LCAwLjk1KTtcblxuICAgICAgICBpZiAoc3luY2VkKSB7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAxNTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHB1bXBYICsgNjgsIG1lbWJyYW5lWSArIDI2LCAnU1lOQyArMTUnLCBDT0xPUlMudGV4dEFtYmVyLCAxMyk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuYm91bmROYSA+PSAzKSB7XG4gICAgICAgICAgdGhpcy5waGFzZSA9ICdFMV9IWURST0xZWkUnO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdFMV9IWURST0xZWkUnKSB7XG4gICAgICBpZiAodGhpcy5hdHAgPCAxKSB7XG4gICAgICAgIC8vIEF0dGVtcHRpbmcgdG8gaHlkcm9seXplIHdpdGggMCBBVFAhXG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2NyYWNrbGUnLCAwLjcpO1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxMjAsIDAuMDA4KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChwdW1wWCwgbWVtYnJhbmVZIC0gMjQsICdOTyBBVFAgRlVFTCEnLCBDT0xPUlMudGV4dERhbmdlciwgMTgpO1xuICAgICAgICBpZiAodGhpcy52b2x0YWdlID4gdGhpcy5lZmZlY3RpdmVUYXJnZXRWb2x0YWdlICsgMTIpIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcignQVRQIGRlcGxldGVkISBBY3RpdmUgdHJhbnNwb3J0IHN0YWxsZWQgYW5kIG1lbWJyYW5lIHBvdGVudGlhbCBjb2xsYXBzZWQuJyk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBIeWRyb2x5emUgMSBBVFAgLT4gQURQICsgUGkgYW5kIGZsaXAgRTEgLT4gRTIhXG4gICAgICB0aGlzLmF0cCA9IE1hdGgubWF4KDAsIHRoaXMuYXRwIC0gMSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9hdHBfc25hcCcsIDAuNzgpO1xuICAgICAgdmlicmF0ZVB1bHNlKDE4KTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDkwLCAwLjAwNDUpO1xuXG4gICAgICAvLyBBbmltYXRlIEFUUCBkb2NraW5nIGJ1cnN0XG4gICAgICB0aGlzLmFuaW1hdGVBdHBIeWRyb2x5c2lzKCk7XG4gICAgICB0aGlzLnBoYXNlID0gJ0ZMSVBQSU5HX09VVCc7XG4gICAgICB0aGlzLnBoYXNlVGltZXIgPSBQVU1QX0NPTlNUQU5UUy5CQVNFX0ZMSVBfT1VUX1NFQyAvIHRoaXMubW9kcy5mbGlwU3BlZWRNdWx0O1xuXG4gICAgICAvLyBFamVjdCAzIE5hKyB1cGhpbGwgaW50byBFeHRyYWNlbGx1bGFyIHNwYWNlXG4gICAgICB0aGlzLmVqZWN0Qm91bmRJb25zKCduYScpO1xuICAgICAgdGhpcy50b3RhbElvbnNQdW1wZWQgKz0gMztcbiAgICAgIHRoaXMuc2NvcmUgKz0gc3luY2VkID8gNzUgOiA1MDtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHB1bXBYLFxuICAgICAgICBtZW1icmFuZVkgLSBwdW1wU2l6ZSAqIDAuMzYsXG4gICAgICAgIHN5bmNlZCA/ICczIE5hXHUyMDdBIE9VVCEgIEFUUCBTWU5DIScgOiAnMyBOYVx1MjA3QSBPVVQgICgxIEFUUCBcdTIxOTIgQURQK1BcdTFENjIpJyxcbiAgICAgICAgQ09MT1JTLnRleHRBbWJlcixcbiAgICAgICAgMTVcbiAgICAgICk7XG4gICAgICB0aGlzLnB1bHNlUHVtcFNxdWFzaCgwLjg0LCAxLjE1KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ0UyX0JJTkRfSycpIHtcbiAgICAgIGlmICh0aGlzLmJvdW5kSyA8IDIpIHtcbiAgICAgICAgdGhpcy5ib3VuZEsrKztcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfYmluZF9rJywgMC42MiwgMC45NSArIHRoaXMuYm91bmRLICogMC4xNCk7XG4gICAgICAgIHZpYnJhdGVQdWxzZSgxMCk7XG4gICAgICAgIHRoaXMuYW5pbWF0ZUJpbmRJb24oJ2snLCB0aGlzLmJvdW5kSyAtIDEpO1xuICAgICAgICB0aGlzLnB1bHNlUHVtcFNxdWFzaCgxLjA2LCAwLjk1KTtcblxuICAgICAgICBpZiAodGhpcy5ib3VuZEsgPj0gMikge1xuICAgICAgICAgIC8vIEF1dG8tZmxpcCBFMiAtPiBFMSBhbmQgY29tcGxldGUgdGhlIDMgTmErIC8gMiBLKyBjeWNsZSFcbiAgICAgICAgICB0aGlzLnBoYXNlID0gJ0ZMSVBQSU5HX0lOJztcbiAgICAgICAgICB0aGlzLnBoYXNlVGltZXIgPSBQVU1QX0NPTlNUQU5UUy5CQVNFX0ZMSVBfSU5fU0VDIC8gdGhpcy5tb2RzLmZsaXBTcGVlZE11bHQ7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfZmxpcCcsIDAuNzIpO1xuICAgICAgICAgIHRoaXMuZWplY3RCb3VuZElvbnMoJ2snKTtcbiAgICAgICAgICB0aGlzLnRvdGFsSW9uc1B1bXBlZCArPSAyO1xuICAgICAgICAgIHRoaXMuY3ljbGVzQ29tcGxldGVkKys7XG5cbiAgICAgICAgICBjb25zdCBzeW5jTXVsdCA9IHN5bmNlZCA/IFBVTVBfQ09OU1RBTlRTLlNZTkNfQk9OVVNfTVVMVCA6IDEuMDtcbiAgICAgICAgICBjb25zdCByZXN0b3JlTXYgPSBQVU1QX0NPTlNUQU5UUy5CQVNFX1ZPTFRBR0VfUkVTVE9SRV9NViAqIHRoaXMubW9kcy52b2x0YWdlUG93ZXJNdWx0ICogc3luY011bHQ7XG4gICAgICAgICAgdGhpcy52b2x0YWdlID0gTWF0aC5tYXgoUFVNUF9DT05TVEFOVFMuTUlOX1ZPTFRBR0VfTVYsIHRoaXMudm9sdGFnZSAtIHJlc3RvcmVNdik7XG4gICAgICAgICAgY29uc3QgY3ljbGVQb2ludHMgPSBNYXRoLnJvdW5kKChzeW5jZWQgPyAxNjAgOiAxMjApICogKDEgKyAodGhpcy5yb3VuZCAtIDEpICogMC4xNSkpO1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gY3ljbGVQb2ludHM7XG5cbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICAgICAgcHVtcFgsXG4gICAgICAgICAgICBtZW1icmFuZVkgKyBwdW1wU2l6ZSAqIDAuMzYsXG4gICAgICAgICAgICBzeW5jZWQgPyBgMiBLXHUyMDdBIElOISAgLSR7cmVzdG9yZU12LnRvRml4ZWQoMSl9IG1WIFNZTkMhYCA6IGAyIEtcdTIwN0EgSU4hICAtJHtyZXN0b3JlTXYudG9GaXhlZCgxKX0gbVZgLFxuICAgICAgICAgICAgQ09MT1JTLnRleHRUZWFsLFxuICAgICAgICAgICAgMTZcbiAgICAgICAgICApO1xuICAgICAgICAgIHRoaXMucHVsc2VQdW1wU3F1YXNoKDEuMTYsIDAuODYpO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHJlY29yZHMgaWYgbmV3IGJlc3RcbiAgICAgICAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMucmVjb3Jkcy5iZXN0U2NvcmUpIHtcbiAgICAgICAgICAgIHRoaXMucmVjb3Jkcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLnJlY29yZHMudG90YWxDeWNsZXMrKztcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVTaGllbGRBY3Rpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5zaGllbGRBY3RpdmVTZWMgPiAwIHx8IHRoaXMubW9kcy5zaGllbGRDaGFyZ2VzIDw9IDApIHJldHVybjtcblxuICAgIHRoaXMubW9kcy5zaGllbGRDaGFyZ2VzLS07XG4gICAgdGhpcy5zaGllbGRBY3RpdmVTZWMgPSB0aGlzLm1vZHMuc2hpZWxkRHVyYXRpb25TZWM7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfc2hpZWxkJywgMC43Mik7XG4gICAgdmlicmF0ZVB1bHNlKDE2KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgdGhpcy5sYXlvdXQucHVtcFgsXG4gICAgICB0aGlzLmxheW91dC5tZW1icmFuZVkgLSB0aGlzLmxheW91dC5wdW1wU2l6ZSAqIDAuNDgsXG4gICAgICBgSU9OIFNISUVMRCBBQ1RJVkUgKCR7dGhpcy5tb2RzLnNoaWVsZER1cmF0aW9uU2VjLnRvRml4ZWQoMSl9cylgLFxuICAgICAgJyMzOGJkZjgnLFxuICAgICAgMTdcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBwdWxzZVB1bXBTcXVhc2goc3g6IG51bWJlciwgc3k6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJhc2VTY2FsZSA9IHRoaXMubGF5b3V0LnB1bXBTaXplIC8gNTEyO1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnB1bXBTcHJpdGUpO1xuICAgIHRoaXMucHVtcFNwcml0ZS5zZXRTY2FsZShiYXNlU2NhbGUgKiBzeCwgYmFzZVNjYWxlICogc3kpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnB1bXBTcHJpdGUsXG4gICAgICBzY2FsZVg6IGJhc2VTY2FsZSxcbiAgICAgIHNjYWxlWTogYmFzZVNjYWxlLFxuICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRQb2NrZXRQb3NpdGlvbihraW5kOiAnbmEnIHwgJ2snLCBzbG90OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHsgcHVtcFgsIG1lbWJyYW5lWSwgcHVtcFNpemUgfSA9IHRoaXMubGF5b3V0O1xuICAgIGlmIChraW5kID09PSAnbmEnKSB7XG4gICAgICBjb25zdCBvZmZzZXRzID0gW1xuICAgICAgICB7IGR4OiAtMC4xMSwgZHk6IDAuMTIgfSxcbiAgICAgICAgeyBkeDogMC4wLCBkeTogMC4wNCB9LFxuICAgICAgICB7IGR4OiAwLjExLCBkeTogMC4xMiB9LFxuICAgICAgXTtcbiAgICAgIGNvbnN0IG8gPSBvZmZzZXRzW3Nsb3QgJSAzXTtcbiAgICAgIHJldHVybiB7IHg6IHB1bXBYICsgby5keCAqIHB1bXBTaXplLCB5OiBtZW1icmFuZVkgKyBvLmR5ICogcHVtcFNpemUgfTtcbiAgICB9XG4gICAgY29uc3Qgb2Zmc2V0cyA9IFtcbiAgICAgIHsgZHg6IC0wLjA5LCBkeTogLTAuMTQgfSxcbiAgICAgIHsgZHg6IDAuMDksIGR5OiAtMC4xNCB9LFxuICAgIF07XG4gICAgY29uc3QgbyA9IG9mZnNldHNbc2xvdCAlIDJdO1xuICAgIHJldHVybiB7IHg6IHB1bXBYICsgby5keCAqIHB1bXBTaXplLCB5OiBtZW1icmFuZVkgKyBvLmR5ICogcHVtcFNpemUgfTtcbiAgfVxuXG4gIHByaXZhdGUgYW5pbWF0ZUJpbmRJb24oa2luZDogJ25hJyB8ICdrJywgc2xvdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgeyBwdW1wWCwgbWVtYnJhbmVZLCBwdW1wU2l6ZSB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3Qgc3RhcnRZID0ga2luZCA9PT0gJ25hJyA/IG1lbWJyYW5lWSArIHB1bXBTaXplICogMC41MiA6IG1lbWJyYW5lWSAtIHB1bXBTaXplICogMC41MjtcbiAgICBjb25zdCBzdGFydFggPSBwdW1wWCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTUwLCA1MCk7XG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5nZXRQb2NrZXRQb3NpdGlvbihraW5kLCBzbG90KTtcbiAgICBjb25zdCBpb25TY2FsZSA9IChwdW1wU2l6ZSAvIDI2MCkgKiAwLjEzO1xuXG4gICAgY29uc3Qgc3ByID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShzdGFydFgsIHN0YXJ0WSwga2luZCA9PT0gJ25hJyA/ICdpb25fbmEnIDogJ2lvbl9rJylcbiAgICAgIC5zZXRTY2FsZShpb25TY2FsZSAqIDAuNylcbiAgICAgIC5zZXREZXB0aCgxMyk7XG4gICAgdGhpcy5ib3VuZElvblNwcml0ZXMucHVzaChzcHIpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHNwcixcbiAgICAgIHg6IHRhcmdldC54LFxuICAgICAgeTogdGFyZ2V0LnksXG4gICAgICBzY2FsZTogaW9uU2NhbGUsXG4gICAgICBkdXJhdGlvbjogMTMwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlamVjdEJvdW5kSW9ucyhraW5kOiAnbmEnIHwgJ2snKTogdm9pZCB7XG4gICAgY29uc3QgeyBwdW1wWCwgbWVtYnJhbmVZLCBwdW1wU2l6ZSB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgdG9FamVjdCA9IFsuLi50aGlzLmJvdW5kSW9uU3ByaXRlc107XG4gICAgdGhpcy5ib3VuZElvblNwcml0ZXMgPSBbXTtcbiAgICBjb25zdCB0YXJnZXRZID0ga2luZCA9PT0gJ25hJyA/IG1lbWJyYW5lWSAtIHB1bXBTaXplICogMC42OCA6IG1lbWJyYW5lWSArIHB1bXBTaXplICogMC42ODtcblxuICAgIHRvRWplY3QuZm9yRWFjaCgoc3ByLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHNwcmVhZFggPSAoaWR4IC0gKHRvRWplY3QubGVuZ3RoIC0gMSkgKiAwLjUpICogNDQ7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzcHIsXG4gICAgICAgIHg6IHB1bXBYICsgc3ByZWFkWCxcbiAgICAgICAgeTogdGFyZ2V0WSxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiBzcHIuc2NhbGUgKiAxLjI1LFxuICAgICAgICBkdXJhdGlvbjogMzQwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHNwci5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYW5pbWF0ZUF0cEh5ZHJvbHlzaXMoKTogdm9pZCB7XG4gICAgY29uc3QgeyBwdW1wWCwgbWVtYnJhbmVZLCBwdW1wU2l6ZSB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgYXRwU3ByID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShwdW1wWCArIHB1bXBTaXplICogMC4zNCwgbWVtYnJhbmVZICsgcHVtcFNpemUgKiAwLjI4LCAnYXRwX21vbGVjdWxlJylcbiAgICAgIC5zZXRTY2FsZSgocHVtcFNpemUgLyAyNjApICogMC4yNClcbiAgICAgIC5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGF0cFNwcixcbiAgICAgIHg6IHB1bXBYICsgcHVtcFNpemUgKiAwLjEyLFxuICAgICAgeTogbWVtYnJhbmVZICsgcHVtcFNpemUgKiAwLjA4LFxuICAgICAgc2NhbGU6IGF0cFNwci5zY2FsZSAqIDEuMzUsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGFuZ2xlOiA2NSxcbiAgICAgIGR1cmF0aW9uOiAyODAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZUluJyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGF0cFNwci5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCBtc2c6IHN0cmluZywgY29sb3I6IHN0cmluZywgc2l6ZSA9IDE1KTogdm9pZCB7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIG1zZywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgZm9udFNpemU6IGAke3NpemV9cHhgLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA0MGIxNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDI2KTtcbiAgICB0aGlzLmZsb2F0aW5nTGFiZWxzLnB1c2goeyB0ZXh0OiB0eHQsIHZ5OiAtMzYsIGxpZmU6IDAsIG1heExpZmU6IDAuOTUgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduTGVha1BhcnRpY2xlKGtpbmQ6ICduYScgfCAnaycsIGZhc3QgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IHsgbWVtYnJhbmVZLCBiaWxheWVySCwgcHVtcFNpemUgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHhzID0ga2luZCA9PT0gJ25hJyA/IHRoaXMubGF5b3V0Lm5hTGVha1hzIDogdGhpcy5sYXlvdXQua0xlYWtYcztcbiAgICBjb25zdCBjaFggPSB4c1tQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIDEpXTtcbiAgICBjb25zdCBzcGFuID0gYmlsYXllckggKiAwLjk1O1xuICAgIC8vIE5hKyBsZWFrcyBkb3duaGlsbCBFeHRyYSAodG9wKSAtPiBJbnRyYSAoYm90dG9tKTsgSysgbGVha3MgZG93bmhpbGwgSW50cmEgKGJvdHRvbSkgLT4gRXh0cmEgKHRvcClcbiAgICBjb25zdCBzdGFydFkgPSBraW5kID09PSAnbmEnID8gbWVtYnJhbmVZIC0gc3BhbiA6IG1lbWJyYW5lWSArIHNwYW47XG4gICAgY29uc3QgZW5kWSA9IGtpbmQgPT09ICduYScgPyBtZW1icmFuZVkgKyBzcGFuIDogbWVtYnJhbmVZIC0gc3BhbjtcbiAgICBjb25zdCBzcHIgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKGNoWCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtNSwgNSksIHN0YXJ0WSwga2luZCA9PT0gJ25hJyA/ICdpb25fbmEnIDogJ2lvbl9rJylcbiAgICAgIC5zZXRTY2FsZSgocHVtcFNpemUgLyAyNjApICogMC4xMTUpXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLmxlYWtJb25zLnB1c2goe1xuICAgICAgc3ByaXRlOiBzcHIsXG4gICAgICBraW5kLFxuICAgICAgc3RhcnRYOiBzcHIueCxcbiAgICAgIHN0YXJ0WSxcbiAgICAgIGVuZFksXG4gICAgICB0OiAwLFxuICAgICAgZHVyYXRpb246IGZhc3QgPyAwLjU1IDogMS4wNSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclJvdW5kQ2xlYXIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfcm91bmRfY2xlYXInLCAwLjgpO1xuICAgIHRoaXMuYWN0aW9uV2F2ZVByb2dyZXNzID0gMDtcbiAgICB0aGlzLnJvdW5kQ2xlYXJMb2NrVGltZXIgPSAwLjg1O1xuICAgIGNvbnN0IGJvbnVzID0gMjUwICsgdGhpcy5yb3VuZCAqIDEwMDtcbiAgICB0aGlzLnNjb3JlICs9IGJvbnVzO1xuICAgIHRoaXMucmVjb3Jkcy5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnJlY29yZHMuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnJlY29yZHMuYmVzdFJvdW5kID0gTWF0aC5tYXgodGhpcy5yZWNvcmRzLmJlc3RSb3VuZCwgdGhpcy5yb3VuZCArIDEpO1xuICAgIHNhdmVSZWNvcmRzKHRoaXMucmVjb3Jkcyk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgIHRoaXMubGF5b3V0LnB1bXBYLFxuICAgICAgdGhpcy5sYXlvdXQubWVtYnJhbmVZIC0gMTIsXG4gICAgICBgQUNUSU9OIFBPVEVOVElBTCBGSVJFRCEgICske2JvbnVzfWAsXG4gICAgICBDT0xPUlMudGV4dFRlYWwsXG4gICAgICAyMlxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcihyZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykgcmV0dXJuO1xuICAgIHRoaXMubGFzdEdhbWVPdmVyUmVhc29uID0gcmVhc29uO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2dhbWVvdmVyJywgMC43OCk7XG4gICAgdGhpcy5hdWRpby51cGRhdGVEYW5nZXJDcmFja2xlKDApO1xuICAgIHRoaXMucmVjb3Jkcy5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnJlY29yZHMuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnJlY29yZHMuYmVzdFJvdW5kID0gTWF0aC5tYXgodGhpcy5yZWNvcmRzLmJlc3RSb3VuZCwgdGhpcy5yb3VuZCk7XG4gICAgc2F2ZVJlY29yZHModGhpcy5yZWNvcmRzKTtcbiAgICB0aGlzLnJlYnVpbGRHYW1lT3Zlck92ZXJsYXkoKTtcbiAgICB0aGlzLnNob3dTY3JlZW4oJ2dhbWVvdmVyJyk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5wb2xsR2FtZXBhZCgpO1xuICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlckR5bmFtaWNWaXN1YWxzKCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG4gICAgdGhpcy5iZWF0Q2xvY2sgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgYmlsYXllciBzaGltbWVyIHNjcm9sbFxuICAgIHRoaXMuYmlsYXllclRpbGUudGlsZVBvc2l0aW9uWCArPSBkdCAqIDEwO1xuXG4gICAgLy8gQW5pbWF0ZSBhbWJpZW50IGlvbnNcbiAgICB0aGlzLnVwZGF0ZUFtYmllbnRJb25zKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUxlYWtJb25zKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUZsb2F0aW5nTGFiZWxzKGR0KTtcblxuICAgIC8vIEFuaW1hdGUgYWN0aW9uIHBvdGVudGlhbCB3YXZlIGlmIGFjdGl2ZVxuICAgIGlmICh0aGlzLmFjdGlvbldhdmVQcm9ncmVzcyA+PSAwKSB7XG4gICAgICB0aGlzLmFjdGlvbldhdmVQcm9ncmVzcyArPSBkdCAqIDEuNjtcbiAgICAgIGlmICh0aGlzLmFjdGlvbldhdmVQcm9ncmVzcyA+IDEuMikge1xuICAgICAgICB0aGlzLmFjdGlvbldhdmVQcm9ncmVzcyA9IC0xO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmF1ZGlvLnVwZGF0ZURhbmdlckNyYWNrbGUoMCk7XG4gICAgICAvLyBHZW50bGUgZGVjb3JhdGl2ZSBwYXNzaXZlIGxlYWtzIG9uIHRpdGxlIHNjcmVlblxuICAgICAgdGhpcy5sZWFrU3Bhd25UaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmxlYWtTcGF3blRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5sZWFrU3Bhd25UaW1lciA9IDEuMTtcbiAgICAgICAgdGhpcy5zcGF3bkxlYWtQYXJ0aWNsZShNYXRoLnJhbmRvbSgpIDwgMC41ID8gJ25hJyA6ICdrJywgZmFsc2UpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFJvdW5kIGNsZWFyIGNlbGVicmF0aW9uIHRyYW5zaXRpb25cbiAgICBpZiAodGhpcy5yb3VuZENsZWFyTG9ja1RpbWVyID4gMCkge1xuICAgICAgdGhpcy5yb3VuZENsZWFyTG9ja1RpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMucm91bmRDbGVhckxvY2tUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuY3VycmVudFBlcmtzID0gcGlja1RocmVlUGVya3MoKTtcbiAgICAgICAgdGhpcy5yZWJ1aWxkUGVya092ZXJsYXkoKTtcbiAgICAgICAgdGhpcy5zaG93U2NyZWVuKCdwZXJrJyk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMS4gQ29uZm9ybWF0aW9uIGZsaXAgdGltZXJzXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdGTElQUElOR19PVVQnKSB7XG4gICAgICB0aGlzLnBoYXNlVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5waGFzZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5wdW1wU3ByaXRlLnNldEZyYW1lKDEpO1xuICAgICAgICB0aGlzLmJvdW5kTmEgPSAwO1xuICAgICAgICB0aGlzLmJvdW5kSyA9IDA7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnRTJfQklORF9LJztcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdGTElQUElOR19JTicpIHtcbiAgICAgIHRoaXMucGhhc2VUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnBoYXNlVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnB1bXBTcHJpdGUuc2V0RnJhbWUoMCk7XG4gICAgICAgIHRoaXMuYm91bmRLID0gMDtcbiAgICAgICAgdGhpcy5ib3VuZE5hID0gMDtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdFMV9CSU5EX05BJztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBNZXRhYm9saWMgQVRQIHJlZ2VuZXJhdGlvblxuICAgIGNvbnN0IHJlZ2VuUmF0ZSA9IHRoaXMucm91bmRDb25maWcuYXRwUmVnZW5QZXJTZWMgKiB0aGlzLm1vZHMuYXRwUmVnZW5NdWx0O1xuICAgIGlmICh0aGlzLmF0cCA8IHRoaXMubW9kcy5tYXhBdHApIHtcbiAgICAgIHRoaXMuYXRwUmVnZW5Qcm9ncmVzcyArPSByZWdlblJhdGUgKiBkdDtcbiAgICAgIGlmICh0aGlzLmF0cFJlZ2VuUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICBjb25zdCBnYWluZWQgPSBNYXRoLmZsb29yKHRoaXMuYXRwUmVnZW5Qcm9ncmVzcyk7XG4gICAgICAgIHRoaXMuYXRwID0gTWF0aC5taW4odGhpcy5tb2RzLm1heEF0cCwgdGhpcy5hdHAgKyBnYWluZWQpO1xuICAgICAgICB0aGlzLmF0cFJlZ2VuUHJvZ3Jlc3MgLT0gZ2FpbmVkO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF0cFJlZ2VuUHJvZ3Jlc3MgPSAwO1xuICAgIH1cblxuICAgIC8vIDMuIElvbiBTaGllbGQgY291bnRkb3duXG4gICAgaWYgKHRoaXMuc2hpZWxkQWN0aXZlU2VjID4gMCkge1xuICAgICAgdGhpcy5zaGllbGRBY3RpdmVTZWMgPSBNYXRoLm1heCgwLCB0aGlzLnNoaWVsZEFjdGl2ZVNlYyAtIGR0KTtcbiAgICB9XG5cbiAgICAvLyA0LiBJb24gU3VyZ2VzXG4gICAgaWYgKHRoaXMuYWN0aXZlU3VyZ2UpIHtcbiAgICAgIHRoaXMuc3VyZ2VSZW1haW5pbmcgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5zdXJnZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlU3VyZ2UgPSBudWxsO1xuICAgICAgICB0aGlzLnN1cmdlQ29vbGRvd24gPSB0aGlzLnJvdW5kQ29uZmlnLnN1cmdlSW50ZXJ2YWxTZWM7XG4gICAgICAgIHRoaXMuc3VyZ2VCYW5uZXJDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3VyZ2VDb29sZG93biAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnN1cmdlQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLmFjdGl2ZVN1cmdlID0gTWF0aC5yYW5kb20oKSA8IDAuNTUgPyAnTkFfSU5GTFVYJyA6ICdLX0VGRkxVWCc7XG4gICAgICAgIHRoaXMuc3VyZ2VSZW1haW5pbmcgPSB0aGlzLnJvdW5kQ29uZmlnLnN1cmdlRHVyYXRpb25TZWM7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X3N1cmdlJywgMC42NSk7XG4gICAgICAgIHRoaXMuc3VyZ2VCYW5uZXJUZXh0LnNldFRleHQoXG4gICAgICAgICAgdGhpcy5hY3RpdmVTdXJnZSA9PT0gJ05BX0lORkxVWCdcbiAgICAgICAgICAgID8gJ1x1MjZBMSBOYVx1MjA3QSBJTkZMVVggU1VSR0UgXHUyMDE0IFBVTVAgUkFQSURMWSEnXG4gICAgICAgICAgICA6ICdcdTI2QTEgS1x1MjA3QSBFRkZMVVggU1VSR0UgXHUyMDE0IFJFU1RPUkUgR1JBRElFTlQhJ1xuICAgICAgICApO1xuICAgICAgICB0aGlzLnN1cmdlQmFubmVyVGV4dC5zZXRDb2xvcih0aGlzLmFjdGl2ZVN1cmdlID09PSAnTkFfSU5GTFVYJyA/IENPTE9SUy50ZXh0QW1iZXIgOiBDT0xPUlMudGV4dFRlYWwpO1xuICAgICAgICB0aGlzLnN1cmdlQmFubmVyQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gU2hpZnRpbmcgVm9sdGFnZSBUaHJlc2hvbGRzIChSb3VuZCAyKylcbiAgICBpZiAodGhpcy5yb3VuZENvbmZpZy50aHJlc2hvbGRTaGlmdEVuYWJsZWQpIHtcbiAgICAgIHRoaXMudGhyZXNob2xkU2hpZnRUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnRocmVzaG9sZFNoaWZ0VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnRocmVzaG9sZFNoaWZ0VGltZXIgPSA4LjU7XG4gICAgICAgIHRoaXMudGhyZXNob2xkT2Zmc2V0TXYgPSB0aGlzLnRocmVzaG9sZE9mZnNldE12ID09PSAwID8gLXRoaXMucm91bmRDb25maWcuc2hpZnRBbW91bnRNdiA6IDA7XG4gICAgICAgIHRoaXMuZWZmZWN0aXZlVGFyZ2V0Vm9sdGFnZSA9IHRoaXMucm91bmRDb25maWcudGFyZ2V0Vm9sdGFnZSArIHRoaXMudGhyZXNob2xkT2Zmc2V0TXY7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgICAgdGhpcy5sYXlvdXQudyAtIHRoaXMubGF5b3V0LnNhZmVSaWdodCAtIDExMCxcbiAgICAgICAgICB0aGlzLmxheW91dC5zYWZlVG9wICsgODIsXG4gICAgICAgICAgYFRIUkVTSE9MRCBTSElGVCBcdTIxOTIgJHtNYXRoLnJvdW5kKHRoaXMuZWZmZWN0aXZlVGFyZ2V0Vm9sdGFnZSl9IG1WYCxcbiAgICAgICAgICBDT0xPUlMudGV4dEFtYmVyLFxuICAgICAgICAgIDEzXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gUGFzc2l2ZSBMZWFrIENoYW5uZWwgVm9sdGFnZSBEcmlmdCAoYmxvY2tlZCB3aGlsZSBJb24gU2hpZWxkIGlzIGFjdGl2ZSEpXG4gICAgY29uc3Qgc2hpZWxkTXVsdCA9IHRoaXMuc2hpZWxkQWN0aXZlU2VjID4gMCA/IDAuMDggOiAxLjA7XG4gICAgY29uc3QgYmFzZUxlYWsgPSB0aGlzLnJvdW5kQ29uZmlnLnBhc3NpdmVMZWFrTXZQZXJTZWMgKiB0aGlzLm1vZHMubGVha0RhbXBpbmdNdWx0O1xuICAgIGNvbnN0IHN1cmdlTGVhayA9IHRoaXMuYWN0aXZlU3VyZ2UgPyB0aGlzLnJvdW5kQ29uZmlnLnN1cmdlRXh0cmFMZWFrTXYgOiAwO1xuICAgIGNvbnN0IHRvdGFsRHJpZnQgPSAoYmFzZUxlYWsgKyBzdXJnZUxlYWspICogc2hpZWxkTXVsdDtcbiAgICB0aGlzLnZvbHRhZ2UgPSBNYXRoLm1pbigwLCB0aGlzLnZvbHRhZ2UgKyB0b3RhbERyaWZ0ICogZHQpO1xuXG4gICAgLy8gU3Bhd24gdmlzdWFsIGxlYWsgcGFydGljbGVzIHRocm91Z2ggbGVhayBjaGFubmVsc1xuICAgIHRoaXMubGVha1NwYXduVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMubGVha1NwYXduVGltZXIgPD0gMCkge1xuICAgICAgaWYgKHRoaXMuc2hpZWxkQWN0aXZlU2VjIDw9IDApIHtcbiAgICAgICAgdGhpcy5sZWFrU3Bhd25UaW1lciA9IHRoaXMuYWN0aXZlU3VyZ2UgPyAwLjI0IDogMC43MjtcbiAgICAgICAgaWYgKHRoaXMuYWN0aXZlU3VyZ2UgPT09ICdOQV9JTkZMVVgnKSB7XG4gICAgICAgICAgdGhpcy5zcGF3bkxlYWtQYXJ0aWNsZSgnbmEnLCB0cnVlKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZVN1cmdlID09PSAnS19FRkZMVVgnKSB7XG4gICAgICAgICAgdGhpcy5zcGF3bkxlYWtQYXJ0aWNsZSgnaycsIHRydWUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc3Bhd25MZWFrUGFydGljbGUoTWF0aC5yYW5kb20oKSA8IDAuNTUgPyAnbmEnIDogJ2snLCBmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubGVha1NwYXduVGltZXIgPSAwLjU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNy4gUmVzdGluZyBQb3RlbnRpYWwgU3RhYmlsaXR5ICYgUm91bmQgVGltZXJcbiAgICBjb25zdCBhdFRhcmdldCA9IHRoaXMudm9sdGFnZSA8PSB0aGlzLmVmZmVjdGl2ZVRhcmdldFZvbHRhZ2U7XG4gICAgaWYgKGF0VGFyZ2V0KSB7XG4gICAgICB0aGlzLmNoYXJnZVByb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5jaGFyZ2VQcm9ncmVzcyArIFBVTVBfQ09OU1RBTlRTLlJFU1RJTkdfQ0hBUkdFX1JBVEUgKiBkdCk7XG4gICAgICBpZiAodGhpcy5jaGFyZ2VQcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclJvdW5kQ2xlYXIoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNoYXJnZVByb2dyZXNzID0gTWF0aC5tYXgoMCwgdGhpcy5jaGFyZ2VQcm9ncmVzcyAtIFBVTVBfQ09OU1RBTlRTLlJFU1RJTkdfREVDQVlfUkFURSAqIGR0KTtcbiAgICB9XG5cbiAgICB0aGlzLnJvdW5kVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMucm91bmRUaW1lciA8PSAwKSB7XG4gICAgICBpZiAoYXRUYXJnZXQpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyUm91bmRDbGVhcigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9IGVsc2UgaWYgKCF0aGlzLm92ZXJ0aW1lQWN0aXZlKSB7XG4gICAgICAgIC8vIE1pc2ZpcmUgc2hvY2s6IDVzIG92ZXJ0aW1lIHBhbmljIHdpbmRvd1xuICAgICAgICB0aGlzLm92ZXJ0aW1lQWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5yb3VuZFRpbWVyID0gNS4wO1xuICAgICAgICB0aGlzLmF0cCA9IE1hdGgubWF4KDAsIHRoaXMuYXRwIC0gMSk7XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X3N1cmdlJywgMC44KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgICB0aGlzLmxheW91dC5wdW1wWCxcbiAgICAgICAgICB0aGlzLmxheW91dC5tZW1icmFuZVkgLSA1MCxcbiAgICAgICAgICAnU0lHTkFMIE1JU0ZJUkUhIDVzIE9WRVJUSU1FIScsXG4gICAgICAgICAgQ09MT1JTLnRleHREYW5nZXIsXG4gICAgICAgICAgMTlcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCdOZXJ2ZSBzaWduYWwgbWlzZmlyZWQgXHUyMDE0IG1lbWJyYW5lIGZhaWxlZCB0byByZWFjaCByZXN0aW5nIHBvdGVudGlhbCBpbiB0aW1lLicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gOC4gQ29sbGFwc2UgQ2hlY2tcbiAgICBpZiAodGhpcy52b2x0YWdlID49IFBVTVBfQ09OU1RBTlRTLkNPTExBUFNFX1ZPTFRBR0VfTVYpIHtcbiAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCdNZW1icmFuZSBkZXBvbGFyaXplZCB0byAwIG1WISBQYXNzaXZlIGxlYWtzIG92ZXJ3aGVsbWVkIGFjdGl2ZSB0cmFuc3BvcnQuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLmF0cCA8PSAwICYmIHRoaXMuYXRwUmVnZW5Qcm9ncmVzcyA8IDAuMDUgJiYgdGhpcy52b2x0YWdlID4gLTE0KSB7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcignQVRQIGZ1ZWwgZXhoYXVzdGVkIHdoaWxlIG1lbWJyYW5lIGNvbGxhcHNlZCEnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyA5LiBEYW5nZXIgTGV2ZWwgKExvdyBBVFAgb3IgSGlnaCBEZXBvbGFyaXphdGlvbilcbiAgICBjb25zdCBsb3dBdHBGYWN0b3IgPSB0aGlzLmF0cCA8PSAyID8gKDMgLSB0aGlzLmF0cCkgLyAzIDogMDtcbiAgICBjb25zdCBoaWdoVm9sdEZhY3RvciA9IHRoaXMudm9sdGFnZSA+IC0zMCA/IFBoYXNlci5NYXRoLkNsYW1wKCh0aGlzLnZvbHRhZ2UgKyAzMCkgLyAyOCwgMCwgMSkgOiAwO1xuICAgIHRoaXMuZGFuZ2VyTGV2ZWwgPSBNYXRoLm1heChsb3dBdHBGYWN0b3IsIGhpZ2hWb2x0RmFjdG9yLCB0aGlzLm92ZXJ0aW1lQWN0aXZlID8gMC43NSA6IDApO1xuICAgIHRoaXMuYXVkaW8udXBkYXRlRGFuZ2VyQ3JhY2tsZSh0aGlzLmRhbmdlckxldmVsKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQW1iaWVudElvbnMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHsgdywgaCwgbWVtYnJhbmVZLCBiaWxheWVySCB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgdG9wTWluID0gNjg7XG4gICAgY29uc3QgdG9wTWF4ID0gTWF0aC5tYXgodG9wTWluICsgMjQsIG1lbWJyYW5lWSAtIGJpbGF5ZXJIICogMC42NSk7XG4gICAgY29uc3QgYm90TWluID0gTWF0aC5taW4oaCAtIDkwLCBtZW1icmFuZVkgKyBiaWxheWVySCAqIDAuNjUpO1xuICAgIGNvbnN0IGJvdE1heCA9IE1hdGgubWF4KGJvdE1pbiArIDI0LCBoIC0gNzgpO1xuXG4gICAgZm9yIChjb25zdCBpb24gb2YgdGhpcy5hbWJpZW50SW9ucykge1xuICAgICAgaW9uLnBoYXNlICs9IGR0ICogMi4yO1xuICAgICAgaW9uLnNwcml0ZS54ICs9IGlvbi52eCAqIGR0O1xuICAgICAgaW9uLnNwcml0ZS55ICs9IChpb24udnkgKyBNYXRoLnNpbihpb24ucGhhc2UpICogOCkgKiBkdDtcblxuICAgICAgaWYgKGlvbi5zcHJpdGUueCA8IDI0KSB7XG4gICAgICAgIGlvbi5zcHJpdGUueCA9IDI0O1xuICAgICAgICBpb24udnggPSBNYXRoLmFicyhpb24udngpO1xuICAgICAgfSBlbHNlIGlmIChpb24uc3ByaXRlLnggPiB3IC0gMjQpIHtcbiAgICAgICAgaW9uLnNwcml0ZS54ID0gdyAtIDI0O1xuICAgICAgICBpb24udnggPSAtTWF0aC5hYnMoaW9uLnZ4KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgbWluWSA9IGlvbi56b25lID09PSAnZXh0cmEnID8gdG9wTWluIDogYm90TWluO1xuICAgICAgY29uc3QgbWF4WSA9IGlvbi56b25lID09PSAnZXh0cmEnID8gdG9wTWF4IDogYm90TWF4O1xuICAgICAgaWYgKGlvbi5zcHJpdGUueSA8IG1pblkpIHtcbiAgICAgICAgaW9uLnNwcml0ZS55ID0gbWluWTtcbiAgICAgICAgaW9uLnZ5ID0gTWF0aC5hYnMoaW9uLnZ5KTtcbiAgICAgIH0gZWxzZSBpZiAoaW9uLnNwcml0ZS55ID4gbWF4WSkge1xuICAgICAgICBpb24uc3ByaXRlLnkgPSBtYXhZO1xuICAgICAgICBpb24udnkgPSAtTWF0aC5hYnMoaW9uLnZ5KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxlYWtJb25zKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5sZWFrSW9ucy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgbGkgPSB0aGlzLmxlYWtJb25zW2ldO1xuICAgICAgbGkudCArPSBkdCAvIGxpLmR1cmF0aW9uO1xuICAgICAgaWYgKGxpLnQgPj0gMSkge1xuICAgICAgICBsaS5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmxlYWtJb25zLnNwbGljZShpLCAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGxpLnNwcml0ZS55ID0gUGhhc2VyLk1hdGguTGluZWFyKGxpLnN0YXJ0WSwgbGkuZW5kWSwgbGkudCk7XG4gICAgICAgIGxpLnNwcml0ZS54ID0gbGkuc3RhcnRYICsgTWF0aC5zaW4obGkudCAqIE1hdGguUEkgKiAzKSAqIDM7XG4gICAgICAgIGxpLnNwcml0ZS5zZXRBbHBoYShNYXRoLnNpbihsaS50ICogTWF0aC5QSSkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRmxvYXRpbmdMYWJlbHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmZsb2F0aW5nTGFiZWxzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBmbCA9IHRoaXMuZmxvYXRpbmdMYWJlbHNbaV07XG4gICAgICBmbC5saWZlICs9IGR0O1xuICAgICAgaWYgKGZsLmxpZmUgPj0gZmwubWF4TGlmZSkge1xuICAgICAgICBmbC50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5mbG9hdGluZ0xhYmVscy5zcGxpY2UoaSwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBmbC50ZXh0LnkgKz0gZmwudnkgKiBkdDtcbiAgICAgICAgZmwudGV4dC5zZXRBbHBoYSgxIC0gZmwubGlmZSAvIGZsLm1heExpZmUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3LCBoLCBtZW1icmFuZVksIHB1bXBYLCBiaWxheWVySCwgcHVtcFNpemUsIGxlYWtTY2FsZSwgaXNDb21wYWN0IH0gPSB0aGlzLmxheW91dDtcblxuICAgIC8vIEJhY2tncm91bmQgY292ZXJcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBQaG9zcGhvbGlwaWQgYmlsYXllclxuICAgIGNvbnN0IHRpbGVTY2FsZVkgPSBiaWxheWVySCAvIDQxMDtcbiAgICB0aGlzLmJpbGF5ZXJUaWxlXG4gICAgICAuc2V0UG9zaXRpb24odyAqIDAuNSwgbWVtYnJhbmVZKVxuICAgICAgLnNldFNpemUodyAvIHRpbGVTY2FsZVksIDEwMjQpXG4gICAgICAuc2V0U2NhbGUodGlsZVNjYWxlWSk7XG5cbiAgICAvLyBMZWFrIGNoYW5uZWxzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgIHRoaXMubGVha0NoYW5uZWxzTmFbaV0uc2V0UG9zaXRpb24odGhpcy5sYXlvdXQubmFMZWFrWHNbaV0sIG1lbWJyYW5lWSkuc2V0U2NhbGUobGVha1NjYWxlKTtcbiAgICAgIHRoaXMubGVha0NoYW5uZWxzS1tpXS5zZXRQb3NpdGlvbih0aGlzLmxheW91dC5rTGVha1hzW2ldLCBtZW1icmFuZVkpLnNldFNjYWxlKGxlYWtTY2FsZSk7XG4gICAgfVxuXG4gICAgLy8gUHVtcFxuICAgIGNvbnN0IHB1bXBTY2FsZSA9IHB1bXBTaXplIC8gNTEyO1xuICAgIHRoaXMucHVtcFNwcml0ZS5zZXRQb3NpdGlvbihwdW1wWCwgbWVtYnJhbmVZKS5zZXRTY2FsZShwdW1wU2NhbGUpO1xuICAgIHRoaXMucHVtcEhpdFpvbmUuc2V0UG9zaXRpb24ocHVtcFgsIG1lbWJyYW5lWSkuc2V0U2l6ZShwdW1wU2l6ZSAqIDAuOSwgcHVtcFNpemUgKiAwLjk1KTtcblxuICAgIC8vIFpvbmUgbGFiZWxzXG4gICAgY29uc3QgZXh0cmFZID0gTWF0aC5tYXgoaXNDb21wYWN0ID8gNzYgOiA5OCwgbWVtYnJhbmVZIC0gYmlsYXllckggKiAwLjcyIC0gMTgpO1xuICAgIGNvbnN0IGludHJhWSA9IE1hdGgubWluKGggLSAoaXNDb21wYWN0ID8gNzYgOiA5MiksIG1lbWJyYW5lWSArIGJpbGF5ZXJIICogMC43MiArIDE4KTtcbiAgICB0aGlzLmV4dHJhTGFiZWwuc2V0UG9zaXRpb24ocHVtcFgsIGV4dHJhWSkuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLmludHJhTGFiZWwuc2V0UG9zaXRpb24ocHVtcFgsIGludHJhWSkuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLnN1cmdlQmFubmVyQ29udGFpbmVyLnNldFBvc2l0aW9uKHB1bXBYLCBleHRyYVkgKyAoaXNDb21wYWN0ID8gMjAgOiAyNikpO1xuXG4gICAgLy8gTXV0ZSBidXR0b24gdG9wLXJpZ2h0XG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyLnNldFBvc2l0aW9uKHcgLSB0aGlzLmxheW91dC5zYWZlUmlnaHQgLSAyMiwgdGhpcy5sYXlvdXQuc2FmZVRvcCArIDIyKTtcblxuICAgIC8vIEFjdGlvbiBEb2NrIGJvdHRvbS1jZW50ZXJcbiAgICBjb25zdCBkb2NrWSA9IGggLSB0aGlzLmxheW91dC5zYWZlQm90dG9tIC0gKGlzQ29tcGFjdCA/IDI3IDogMzEpO1xuICAgIHRoaXMuYWN0aW9uRG9ja0NvbnRhaW5lci5zZXRQb3NpdGlvbihwdW1wWCwgZG9ja1kpO1xuXG4gICAgY29uc3QgcHVtcEJ0blcgPSBpc0NvbXBhY3QgPyAyMTAgOiAyNTI7XG4gICAgY29uc3Qgc2hpZWxkQnRuVyA9IGlzQ29tcGFjdCA/IDEyNCA6IDE0MjtcbiAgICBjb25zdCBidG5IID0gaXNDb21wYWN0ID8gNDggOiA1NDtcbiAgICBjb25zdCB0b3RhbFcgPSBwdW1wQnRuVyArIDE0ICsgc2hpZWxkQnRuVztcbiAgICBjb25zdCBwdW1wQnRuWCA9IC10b3RhbFcgKiAwLjUgKyBwdW1wQnRuVyAqIDAuNTtcbiAgICBjb25zdCBzaGllbGRCdG5YID0gdG90YWxXICogMC41IC0gc2hpZWxkQnRuVyAqIDAuNTtcblxuICAgIHRoaXMucHVtcEJ0bkxhYmVsLnNldFBvc2l0aW9uKHB1bXBCdG5YLCAtNykuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzE1cHgnIDogJzE3cHgnKTtcbiAgICB0aGlzLnB1bXBCdG5TdWIuc2V0UG9zaXRpb24ocHVtcEJ0blgsIDExKS5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcpO1xuICAgIHRoaXMucHVtcEJ0blpvbmUuc2V0UG9zaXRpb24ocHVtcEJ0blgsIDApLnNldFNpemUocHVtcEJ0blcsIGJ0bkgpO1xuXG4gICAgdGhpcy5zaGllbGRCdG5MYWJlbC5zZXRQb3NpdGlvbihzaGllbGRCdG5YLCAtNykuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzEzcHgnIDogJzE0cHgnKTtcbiAgICB0aGlzLnNoaWVsZEJ0blN1Yi5zZXRQb3NpdGlvbihzaGllbGRCdG5YLCAxMSkuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzEwcHgnIDogJzExcHgnKTtcbiAgICB0aGlzLnNoaWVsZEJ0blpvbmUuc2V0UG9zaXRpb24oc2hpZWxkQnRuWCwgMCkuc2V0U2l6ZShzaGllbGRCdG5XLCBidG5IKTtcblxuICAgIC8vIFJlYnVpbGQgdmlzaWJsZSBvdmVybGF5cyBjbGVhbmx5IG9uIHJlc2l6ZVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5yZWJ1aWxkVGl0bGVPdmVybGF5KCk7XG4gICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwZXJrJykgdGhpcy5yZWJ1aWxkUGVya092ZXJsYXkoKTtcbiAgICBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykgdGhpcy5yZWJ1aWxkR2FtZU92ZXJPdmVybGF5KCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckR5bmFtaWNWaXN1YWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgdywgaCwgbWVtYnJhbmVZLCBwdW1wWCwgYmlsYXllckgsIHB1bXBTaXplLCBzYWZlVG9wLCBzYWZlTGVmdCwgc2FmZVJpZ2h0LCBpc0NvbXBhY3QgfSA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gMS4gUHVsc2luZyBhbWJlciBtZW1icmFuZSBkYW5nZXIgZ2xvdyArIHN1cmdlIHRpbnRcbiAgICB0aGlzLm1lbWJyYW5lR2xvd0dmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLmRhbmdlckxldmVsID4gMC4wNSAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqICg2ICsgdGhpcy5kYW5nZXJMZXZlbCAqIDgpKTtcbiAgICAgIGNvbnN0IGFscGhhID0gdGhpcy5kYW5nZXJMZXZlbCAqICgwLjE0ICsgcHVsc2UgKiAwLjIyKTtcbiAgICAgIHRoaXMubWVtYnJhbmVHbG93R2Z4LmZpbGxTdHlsZShDT0xPUlMuYW1iZXJIb3QsIGFscGhhKTtcbiAgICAgIHRoaXMubWVtYnJhbmVHbG93R2Z4LmZpbGxSZWN0KDAsIG1lbWJyYW5lWSAtIGJpbGF5ZXJIICogMC43MiwgdywgYmlsYXllckggKiAxLjQ0KTtcbiAgICAgIC8vIEVkZ2Ugd2FybmluZyB2aWduZXR0ZSBsaW5lc1xuICAgICAgdGhpcy5tZW1icmFuZUdsb3dHZngubGluZVN0eWxlKDQsIENPTE9SUy5hbWJlciwgYWxwaGEgKiAxLjQpO1xuICAgICAgdGhpcy5tZW1icmFuZUdsb3dHZnguc3Ryb2tlUmVjdCgyLCAyLCB3IC0gNCwgaCAtIDQpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVTdXJnZSAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDEwKTtcbiAgICAgIGNvbnN0IGNvbCA9IHRoaXMuYWN0aXZlU3VyZ2UgPT09ICdOQV9JTkZMVVgnID8gQ09MT1JTLmFtYmVyIDogQ09MT1JTLnRlYWw7XG4gICAgICB0aGlzLm1lbWJyYW5lR2xvd0dmeC5maWxsU3R5bGUoY29sLCAwLjA4ICsgcHVsc2UgKiAwLjEpO1xuICAgICAgdGhpcy5tZW1icmFuZUdsb3dHZnguZmlsbFJlY3QoMCwgbWVtYnJhbmVZIC0gYmlsYXllckggKiAwLjYsIHcsIGJpbGF5ZXJIICogMS4yKTtcbiAgICB9XG5cbiAgICAvLyAyLiBJb24gU2hpZWxkIGJhcnJpZXJzIGFyb3VuZCBsZWFrIGNoYW5uZWxzXG4gICAgdGhpcy5zaGllbGRHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5zaGllbGRBY3RpdmVTZWMgPiAwICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC42NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA5KTtcbiAgICAgIGNvbnN0IGFsbFhzID0gWy4uLnRoaXMubGF5b3V0Lm5hTGVha1hzLCAuLi50aGlzLmxheW91dC5rTGVha1hzXTtcbiAgICAgIGZvciAoY29uc3QgbHggb2YgYWxsWHMpIHtcbiAgICAgICAgdGhpcy5zaGllbGRHZnguZmlsbFN0eWxlKDB4MzhiZGY4LCAwLjIyICogcHVsc2UpO1xuICAgICAgICB0aGlzLnNoaWVsZEdmeC5maWxsQ2lyY2xlKGx4LCBtZW1icmFuZVksIGJpbGF5ZXJIICogMC41OCk7XG4gICAgICAgIHRoaXMuc2hpZWxkR2Z4LmxpbmVTdHlsZSgyLjUsIENPTE9SUy50ZWFsQnJpZ2h0LCAwLjg1ICogcHVsc2UpO1xuICAgICAgICB0aGlzLnNoaWVsZEdmeC5zdHJva2VDaXJjbGUobHgsIG1lbWJyYW5lWSwgYmlsYXllckggKiAwLjU4KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBNb2xlY3VsYXIgcHVsc2Ugcmh5dGhtIHJpbmcgYXJvdW5kIHB1bXBcbiAgICB0aGlzLmJlYXRSaW5nR2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IGJlYXRGcmFjID0gKHRoaXMuYmVhdENsb2NrICUgUFVNUF9DT05TVEFOVFMuQkVBVF9JTlRFUlZBTF9TRUMpIC8gUFVNUF9DT05TVEFOVFMuQkVBVF9JTlRFUlZBTF9TRUM7XG4gICAgICBjb25zdCByaW5nUiA9IHB1bXBTaXplICogKDAuNjQgLSBiZWF0RnJhYyAqIDAuMjQpO1xuICAgICAgY29uc3QgaXNTd2VldCA9IHRoaXMuaXNPbkJlYXRTeW5jKCk7XG4gICAgICBjb25zdCByaW5nQ29sb3IgPSB0aGlzLnBoYXNlID09PSAnRTJfQklORF9LJyA/IENPTE9SUy50ZWFsIDogQ09MT1JTLmFtYmVyO1xuICAgICAgdGhpcy5iZWF0UmluZ0dmeC5saW5lU3R5bGUoaXNTd2VldCA/IDMuNSA6IDEuNSwgcmluZ0NvbG9yLCBpc1N3ZWV0ID8gMC44NSA6IDAuMjggKyAoMSAtIGJlYXRGcmFjKSAqIDAuMjUpO1xuICAgICAgdGhpcy5iZWF0UmluZ0dmeC5zdHJva2VDaXJjbGUocHVtcFgsIG1lbWJyYW5lWSwgcmluZ1IpO1xuICAgIH1cblxuICAgIC8vIDQuIFB1bXAgYmluZGluZyBwb2NrZXQgaGlnaGxpZ2h0cyAmIEFUUCBkb2NraW5nIGhhbG9cbiAgICB0aGlzLnB1bXBQb2NrZXRHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdFMV9CSU5EX05BJyB8fCB0aGlzLnBoYXNlID09PSAnRTFfSFlEUk9MWVpFJykge1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0UG9ja2V0UG9zaXRpb24oJ25hJywgaSk7XG4gICAgICAgICAgY29uc3QgZmlsbGVkID0gaSA8IHRoaXMuYm91bmROYTtcbiAgICAgICAgICB0aGlzLnB1bXBQb2NrZXRHZngubGluZVN0eWxlKDIsIENPTE9SUy5hbWJlciwgZmlsbGVkID8gMSA6IDAuNDUpO1xuICAgICAgICAgIHRoaXMucHVtcFBvY2tldEdmeC5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCBwdW1wU2l6ZSAqIDAuMDQ1KTtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ0UxX0hZRFJPTFlaRScpIHtcbiAgICAgICAgICBjb25zdCBwdWxzZSA9IDAuNiArIDAuNCAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDE0KTtcbiAgICAgICAgICB0aGlzLnB1bXBQb2NrZXRHZngubGluZVN0eWxlKDMsIHRoaXMuYXRwID49IDEgPyBDT0xPUlMuYW1iZXIgOiBDT0xPUlMuZGFuZ2VyLCBwdWxzZSk7XG4gICAgICAgICAgdGhpcy5wdW1wUG9ja2V0R2Z4LnN0cm9rZUNpcmNsZShwdW1wWCwgbWVtYnJhbmVZLCBwdW1wU2l6ZSAqIDAuNDIpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdFMl9CSU5EX0snKSB7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRQb2NrZXRQb3NpdGlvbignaycsIGkpO1xuICAgICAgICAgIGNvbnN0IGZpbGxlZCA9IGkgPCB0aGlzLmJvdW5kSztcbiAgICAgICAgICB0aGlzLnB1bXBQb2NrZXRHZngubGluZVN0eWxlKDIsIENPTE9SUy50ZWFsQnJpZ2h0LCBmaWxsZWQgPyAxIDogMC41KTtcbiAgICAgICAgICB0aGlzLnB1bXBQb2NrZXRHZnguc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgcHVtcFNpemUgKiAwLjA0OCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBBY3Rpb24gcG90ZW50aWFsIHdhdmUgYWNyb3NzIG1lbWJyYW5lIG9uIHJvdW5kIGNsZWFyXG4gICAgdGhpcy5hY3Rpb25XYXZlR2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuYWN0aW9uV2F2ZVByb2dyZXNzID49IDApIHtcbiAgICAgIGNvbnN0IHdhdmVYID0gdGhpcy5hY3Rpb25XYXZlUHJvZ3Jlc3MgKiB3O1xuICAgICAgdGhpcy5hY3Rpb25XYXZlR2Z4LmZpbGxTdHlsZShDT0xPUlMudGVhbEJyaWdodCwgMC4zNSk7XG4gICAgICB0aGlzLmFjdGlvbldhdmVHZnguZmlsbFJlY3Qod2F2ZVggLSA2MCwgbWVtYnJhbmVZIC0gYmlsYXllckggKiAwLjg1LCAxMjAsIGJpbGF5ZXJIICogMS43KTtcbiAgICAgIHRoaXMuYWN0aW9uV2F2ZUdmeC5saW5lU3R5bGUoNCwgMHhmZmZmZmYsIDAuOSk7XG4gICAgICB0aGlzLmFjdGlvbldhdmVHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmFjdGlvbldhdmVHZngubW92ZVRvKHdhdmVYLCBtZW1icmFuZVkgLSBiaWxheWVySCAqIDAuOTUpO1xuICAgICAgdGhpcy5hY3Rpb25XYXZlR2Z4LmxpbmVUbyh3YXZlWCArIDE4LCBtZW1icmFuZVkgLSBiaWxheWVySCAqIDAuMjUpO1xuICAgICAgdGhpcy5hY3Rpb25XYXZlR2Z4LmxpbmVUbyh3YXZlWCAtIDE0LCBtZW1icmFuZVkgKyBiaWxheWVySCAqIDAuMjUpO1xuICAgICAgdGhpcy5hY3Rpb25XYXZlR2Z4LmxpbmVUbyh3YXZlWCArIDgsIG1lbWJyYW5lWSArIGJpbGF5ZXJIICogMC45NSk7XG4gICAgICB0aGlzLmFjdGlvbldhdmVHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIDYuIFN1cmdlIGJhbm5lciBwbGF0ZVxuICAgIGlmICh0aGlzLnN1cmdlQmFubmVyQ29udGFpbmVyLnZpc2libGUpIHtcbiAgICAgIHRoaXMuc3VyZ2VCYW5uZXJCZy5jbGVhcigpO1xuICAgICAgY29uc3QgYncgPSB0aGlzLnN1cmdlQmFubmVyVGV4dC53aWR0aCArIDI4O1xuICAgICAgY29uc3QgYmggPSAyODtcbiAgICAgIGNvbnN0IGNvbCA9IHRoaXMuYWN0aXZlU3VyZ2UgPT09ICdOQV9JTkZMVVgnID8gQ09MT1JTLmFtYmVyIDogQ09MT1JTLnRlYWw7XG4gICAgICB0aGlzLnN1cmdlQmFubmVyQmcuZmlsbFN0eWxlKDB4MDcxNTI0LCAwLjkyKTtcbiAgICAgIHRoaXMuc3VyZ2VCYW5uZXJCZy5maWxsUm91bmRlZFJlY3QoLWJ3ICogMC41LCAtYmggKiAwLjUsIGJ3LCBiaCwgOCk7XG4gICAgICB0aGlzLnN1cmdlQmFubmVyQmcubGluZVN0eWxlKDEuNSwgY29sLCAwLjkpO1xuICAgICAgdGhpcy5zdXJnZUJhbm5lckJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAqIDAuNSwgLWJoICogMC41LCBidywgYmgsIDgpO1xuICAgIH1cblxuICAgIC8vIDcuIEhVRCBQYW5lbHMgJiBDcmFja2xpbmcgVm9sdGFnZSBNZXRlclxuICAgIGlmICh0aGlzLmh1ZENvbnRhaW5lci52aXNpYmxlKSB7XG4gICAgICB0aGlzLmRyYXdIdWRQYW5lbHModywgc2FmZVRvcCwgc2FmZUxlZnQsIHNhZmVSaWdodCwgaXNDb21wYWN0KTtcbiAgICB9XG5cbiAgICAvLyA4LiBBY3Rpb24gRG9jayBCdXR0b24gdmlzdWFsc1xuICAgIGlmICh0aGlzLmFjdGlvbkRvY2tDb250YWluZXIudmlzaWJsZSkge1xuICAgICAgdGhpcy5kcmF3QWN0aW9uRG9jayhpc0NvbXBhY3QpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0h1ZFBhbmVscyh3OiBudW1iZXIsIHNhZmVUb3A6IG51bWJlciwgc2FmZUxlZnQ6IG51bWJlciwgc2FmZVJpZ2h0OiBudW1iZXIsIGlzQ29tcGFjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaHVkR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5jcmFja2xlR2Z4LmNsZWFyKCk7XG5cbiAgICBjb25zdCBwYW5lbEggPSBpc0NvbXBhY3QgPyA1OCA6IDcwO1xuXG4gICAgLy8gLS0tIFRPUC1MRUZUOiBBVFAgRlVFTCBQQU5FTCAtLS1cbiAgICBjb25zdCBhdHBXID0gaXNDb21wYWN0ID8gMTc2IDogMjI2O1xuICAgIGNvbnN0IGF0cFggPSBzYWZlTGVmdDtcbiAgICBjb25zdCBhdHBZID0gc2FmZVRvcDtcbiAgICBjb25zdCBsb3dBdHAgPSB0aGlzLmF0cCA8PSAyO1xuXG4gICAgdGhpcy5odWRHZnguZmlsbFN0eWxlKENPTE9SUy5wYW5lbEJnLCAwLjkpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxSb3VuZGVkUmVjdChhdHBYLCBhdHBZLCBhdHBXLCBwYW5lbEgsIDEwKTtcbiAgICB0aGlzLmh1ZEdmeC5saW5lU3R5bGUoMS41LCBsb3dBdHAgPyBDT0xPUlMuZGFuZ2VyIDogQ09MT1JTLmFtYmVyLCBsb3dBdHAgPyAwLjk1IDogMC43OCk7XG4gICAgdGhpcy5odWRHZnguc3Ryb2tlUm91bmRlZFJlY3QoYXRwWCwgYXRwWSwgYXRwVywgcGFuZWxILCAxMCk7XG5cbiAgICB0aGlzLmF0cFRpdGxlVGV4dC5zZXRQb3NpdGlvbihhdHBYICsgMTAsIGF0cFkgKyA2KS5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcpO1xuICAgIHRoaXMuYXRwQ291bnRUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oYXRwWCArIGF0cFcgLSAxMCwgYXRwWSArIDQpXG4gICAgICAuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzE0cHgnIDogJzE2cHgnKVxuICAgICAgLnNldFRleHQoYCR7dGhpcy5hdHB9IC8gJHt0aGlzLm1vZHMubWF4QXRwfWApXG4gICAgICAuc2V0Q29sb3IobG93QXRwID8gQ09MT1JTLnRleHREYW5nZXIgOiBDT0xPUlMudGV4dE1haW4pO1xuXG4gICAgLy8gQVRQIFBpcCBjZWxsc1xuICAgIGNvbnN0IHBpcEFyZWFXID0gYXRwVyAtIDIwO1xuICAgIGNvbnN0IHBpcHMgPSB0aGlzLm1vZHMubWF4QXRwO1xuICAgIGNvbnN0IHBpcEdhcCA9IDM7XG4gICAgY29uc3QgcGlwVyA9IE1hdGgubWF4KDQsIChwaXBBcmVhVyAtIHBpcEdhcCAqIChwaXBzIC0gMSkpIC8gcGlwcyk7XG4gICAgY29uc3QgcGlwWSA9IGF0cFkgKyAoaXNDb21wYWN0ID8gMjYgOiAzMSk7XG4gICAgY29uc3QgcGlwSCA9IGlzQ29tcGFjdCA/IDEyIDogMTQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwaXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHB4ID0gYXRwWCArIDEwICsgaSAqIChwaXBXICsgcGlwR2FwKTtcbiAgICAgIGNvbnN0IGZpbGxlZCA9IGkgPCB0aGlzLmF0cDtcbiAgICAgIHRoaXMuaHVkR2Z4LmZpbGxTdHlsZShmaWxsZWQgPyAobG93QXRwID8gQ09MT1JTLmRhbmdlciA6IENPTE9SUy5hbWJlcikgOiAweDE2MjkzYSwgZmlsbGVkID8gMC45NSA6IDAuNyk7XG4gICAgICB0aGlzLmh1ZEdmeC5maWxsUm91bmRlZFJlY3QocHgsIHBpcFksIHBpcFcsIHBpcEgsIDMpO1xuICAgIH1cblxuICAgIC8vIE1ldGFib2xpYyByZWdlbiBwcm9ncmVzcyBiYXJcbiAgICBjb25zdCByZWdlblkgPSBwaXBZICsgcGlwSCArIDY7XG4gICAgdGhpcy5odWRHZnguZmlsbFN0eWxlKDB4MTAyMjMyLCAwLjkpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxSb3VuZGVkUmVjdChhdHBYICsgMTAsIHJlZ2VuWSwgcGlwQXJlYVcsIDYsIDMpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxTdHlsZShDT0xPUlMudGVhbCwgMC45KTtcbiAgICB0aGlzLmh1ZEdmeC5maWxsUm91bmRlZFJlY3QoYXRwWCArIDEwLCByZWdlblksIE1hdGgubWF4KDIsIHBpcEFyZWFXICogdGhpcy5hdHBSZWdlblByb2dyZXNzKSwgNiwgMyk7XG5cbiAgICB0aGlzLmF0cFdhcm5UZXh0XG4gICAgICAuc2V0UG9zaXRpb24oYXRwWCArIDEwLCBhdHBZICsgcGFuZWxIICsgMylcbiAgICAgIC5zZXRWaXNpYmxlKGxvd0F0cCAmJiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxNCkgPiAtMC4yKTtcblxuICAgIC8vIC0tLSBUT1AtQ0VOVEVSOiBST1VORCwgU0NPUkUgJiBORVJWRSBTSUdOQUwgQ09VTlRET1dOIC0tLVxuICAgIGNvbnN0IG1pZFcgPSBpc0NvbXBhY3QgPyAyMTAgOiAyNTQ7XG4gICAgY29uc3QgbWlkWCA9IHcgKiAwLjUgLSBtaWRXICogMC41O1xuICAgIGNvbnN0IG1pZFkgPSBzYWZlVG9wO1xuXG4gICAgdGhpcy5odWRHZnguZmlsbFN0eWxlKENPTE9SUy5wYW5lbEJnLCAwLjkpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxSb3VuZGVkUmVjdChtaWRYLCBtaWRZLCBtaWRXLCBwYW5lbEgsIDEwKTtcbiAgICB0aGlzLmh1ZEdmeC5saW5lU3R5bGUoMS41LCB0aGlzLm92ZXJ0aW1lQWN0aXZlID8gQ09MT1JTLmRhbmdlciA6IENPTE9SUy50ZWFsLCAwLjc4KTtcbiAgICB0aGlzLmh1ZEdmeC5zdHJva2VSb3VuZGVkUmVjdChtaWRYLCBtaWRZLCBtaWRXLCBwYW5lbEgsIDEwKTtcblxuICAgIHRoaXMucm91bmRTY29yZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbih3ICogMC41LCBtaWRZICsgNSlcbiAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcpXG4gICAgICAuc2V0VGV4dChgUk9VTkQgJHt0aGlzLnJvdW5kfSAgIFx1MjAyMiAgIFNDT1JFICR7dGhpcy5zY29yZX1gKTtcblxuICAgIHRoaXMudGltZXJUZXh0XG4gICAgICAuc2V0UG9zaXRpb24odyAqIDAuNSwgbWlkWSArIChpc0NvbXBhY3QgPyAyMSA6IDI0KSlcbiAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpXG4gICAgICAuc2V0VGV4dChcbiAgICAgICAgdGhpcy5vdmVydGltZUFjdGl2ZVxuICAgICAgICAgID8gYE9WRVJUSU1FOiAke01hdGgubWF4KDAsIHRoaXMucm91bmRUaW1lcikudG9GaXhlZCgxKX1zYFxuICAgICAgICAgIDogYE5FWFQgU0lHTkFMOiAke01hdGgubWF4KDAsIHRoaXMucm91bmRUaW1lcikudG9GaXhlZCgxKX1zYFxuICAgICAgKVxuICAgICAgLnNldENvbG9yKHRoaXMub3ZlcnRpbWVBY3RpdmUgPyBDT0xPUlMudGV4dERhbmdlciA6IENPTE9SUy50ZXh0VGVhbCk7XG5cbiAgICAvLyBOZXVyb24gUmVjaGFyZ2UgU3RhYmlsaXR5IEJhclxuICAgIGNvbnN0IGNoQmFyVyA9IG1pZFcgLSAyNDtcbiAgICBjb25zdCBjaEJhclggPSB3ICogMC41IC0gY2hCYXJXICogMC41O1xuICAgIGNvbnN0IGNoQmFyWSA9IG1pZFkgKyAoaXNDb21wYWN0ID8gNDIgOiA0OCk7XG4gICAgdGhpcy5odWRHZnguZmlsbFN0eWxlKDB4MTAyMjMyLCAwLjk1KTtcbiAgICB0aGlzLmh1ZEdmeC5maWxsUm91bmRlZFJlY3QoY2hCYXJYLCBjaEJhclksIGNoQmFyVywgOCwgNCk7XG4gICAgY29uc3QgYXRUYXJnZXQgPSB0aGlzLnZvbHRhZ2UgPD0gdGhpcy5lZmZlY3RpdmVUYXJnZXRWb2x0YWdlO1xuICAgIGlmICh0aGlzLmNoYXJnZVByb2dyZXNzID4gMC4wMSkge1xuICAgICAgdGhpcy5odWRHZnguZmlsbFN0eWxlKGF0VGFyZ2V0ID8gQ09MT1JTLnRlYWwgOiBDT0xPUlMuYW1iZXIsIDAuOTUpO1xuICAgICAgdGhpcy5odWRHZnguZmlsbFJvdW5kZWRSZWN0KGNoQmFyWCwgY2hCYXJZLCBNYXRoLm1heCg4LCBjaEJhclcgKiB0aGlzLmNoYXJnZVByb2dyZXNzKSwgOCwgNCk7XG4gICAgfVxuXG4gICAgdGhpcy5jaGFyZ2VMYWJlbFRleHRcbiAgICAgIC5zZXRQb3NpdGlvbih3ICogMC41LCBtaWRZICsgcGFuZWxIICsgMylcbiAgICAgIC5zZXRUZXh0KFxuICAgICAgICBhdFRhcmdldFxuICAgICAgICAgID8gYEhPTERJTkcgUkVTVElORyBDSEFSR0UgKCR7TWF0aC5yb3VuZCh0aGlzLmNoYXJnZVByb2dyZXNzICogMTAwKX0lKWBcbiAgICAgICAgICA6IGBQVU1QIFRPIFJFQUNIICR7TWF0aC5yb3VuZCh0aGlzLmVmZmVjdGl2ZVRhcmdldFZvbHRhZ2UpfSBtVmBcbiAgICAgIClcbiAgICAgIC5zZXRDb2xvcihhdFRhcmdldCA/IENPTE9SUy50ZXh0VGVhbCA6IENPTE9SUy50ZXh0TXV0ZWQpO1xuXG4gICAgLy8gLS0tIFRPUC1SSUdIVDogQ1JBQ0tMSU5HIE1FTUJSQU5FIFZPTFRBR0UgTUVURVIgLS0tXG4gICAgY29uc3Qgdm9sdFcgPSBpc0NvbXBhY3QgPyAxOTAgOiAyNDQ7XG4gICAgY29uc3Qgdm9sdFggPSB3IC0gc2FmZVJpZ2h0IC0gNTIgLSB2b2x0VzsgLy8gTGVhdmUgY2xlYW4gZ2FwIGZvciA0NHg0NCBtdXRlIGJ1dHRvblxuICAgIGNvbnN0IHZvbHRZID0gc2FmZVRvcDtcbiAgICBjb25zdCB2b2x0RGFuZ2VyID0gdGhpcy52b2x0YWdlID4gLTMwIHx8IHRoaXMuZGFuZ2VyTGV2ZWwgPiAwLjM1O1xuXG4gICAgdGhpcy5odWRHZnguZmlsbFN0eWxlKENPTE9SUy5wYW5lbEJnLCAwLjkpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxSb3VuZGVkUmVjdCh2b2x0WCwgdm9sdFksIHZvbHRXLCBwYW5lbEgsIDEwKTtcbiAgICB0aGlzLmh1ZEdmeC5saW5lU3R5bGUoMS41LCBhdFRhcmdldCA/IENPTE9SUy50ZWFsIDogdm9sdERhbmdlciA/IENPTE9SUy5kYW5nZXIgOiBDT0xPUlMuYW1iZXIsIDAuODUpO1xuICAgIHRoaXMuaHVkR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHZvbHRYLCB2b2x0WSwgdm9sdFcsIHBhbmVsSCwgMTApO1xuXG4gICAgdGhpcy52b2x0YWdlVGl0bGVUZXh0XG4gICAgICAuc2V0UG9zaXRpb24odm9sdFggKyAxMCwgdm9sdFkgKyA2KVxuICAgICAgLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4JylcbiAgICAgIC5zZXRUZXh0KGlzQ29tcGFjdCA/ICdWT0xUQUdFJyA6ICdNRU1CUkFORSBWT0xUQUdFJyk7XG5cbiAgICAvLyBGbGlja2VyIGVmZmVjdCB3aGVuIHZvbHRhZ2UgaXMgdW5zdGFibGUgLyBsb3cgQVRQXG4gICAgY29uc3QgZmxpY2tlciA9IHZvbHREYW5nZXIgJiYgTWF0aC5yYW5kb20oKSA8IDAuMTYgPyAwLjU1IDogMS4wO1xuICAgIHRoaXMudm9sdGFnZVZhbHVlVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHZvbHRYICsgdm9sdFcgLSAxMCwgdm9sdFkgKyAzKVxuICAgICAgLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxNnB4JyA6ICcxOXB4JylcbiAgICAgIC5zZXRBbHBoYShmbGlja2VyKVxuICAgICAgLnNldFRleHQoYCR7dGhpcy52b2x0YWdlLnRvRml4ZWQoMSl9IG1WYClcbiAgICAgIC5zZXRDb2xvcihhdFRhcmdldCA/IENPTE9SUy50ZXh0VGVhbCA6IHZvbHREYW5nZXIgPyBDT0xPUlMudGV4dERhbmdlciA6IENPTE9SUy50ZXh0QW1iZXIpO1xuXG4gICAgLy8gVm9sdGFnZSBnYXVnZSBiYXIgKC04NSBtViBsZWZ0IC0+IDAgbVYgcmlnaHQsIG9yIDAgbVYgbGVmdCAtPiAtODUgbVYgcmlnaHQgc28gZmlsbGluZyBsZWZ0LXRvLXJpZ2h0IGZlZWxzIGxpa2UgcmVjaGFyZ2luZyEpXG4gICAgY29uc3QgYmFyWCA9IHZvbHRYICsgMTA7XG4gICAgY29uc3QgYmFyWSA9IHZvbHRZICsgKGlzQ29tcGFjdCA/IDMwIDogMzQpO1xuICAgIGNvbnN0IGJhclcgPSB2b2x0VyAtIDIwO1xuICAgIGNvbnN0IGJhckggPSBpc0NvbXBhY3QgPyAxMCA6IDEyO1xuICAgIGNvbnN0IG5vcm1Wb2x0ID0gUGhhc2VyLk1hdGguQ2xhbXAoLXRoaXMudm9sdGFnZSAvIDg1LCAwLCAxKTtcbiAgICBjb25zdCBub3JtVGFyZ2V0ID0gUGhhc2VyLk1hdGguQ2xhbXAoLXRoaXMuZWZmZWN0aXZlVGFyZ2V0Vm9sdGFnZSAvIDg1LCAwLCAxKTtcblxuICAgIHRoaXMuaHVkR2Z4LmZpbGxTdHlsZSgweDEwMjIzMiwgMC45NSk7XG4gICAgdGhpcy5odWRHZnguZmlsbFJvdW5kZWRSZWN0KGJhclgsIGJhclksIGJhclcsIGJhckgsIDQpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxTdHlsZShhdFRhcmdldCA/IENPTE9SUy50ZWFsIDogdm9sdERhbmdlciA/IENPTE9SUy5kYW5nZXIgOiBDT0xPUlMuYW1iZXIsIDAuOTUpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxSb3VuZGVkUmVjdChiYXJYLCBiYXJZLCBNYXRoLm1heCg0LCBiYXJXICogbm9ybVZvbHQpLCBiYXJILCA0KTtcblxuICAgIC8vIFRhcmdldCB0aHJlc2hvbGQgbm90Y2hcbiAgICBjb25zdCBub3RjaFggPSBiYXJYICsgYmFyVyAqIG5vcm1UYXJnZXQ7XG4gICAgdGhpcy5odWRHZngubGluZVN0eWxlKDIuNSwgMHhmZmZmZmYsIDAuOTUpO1xuICAgIHRoaXMuaHVkR2Z4LmxpbmVCZXR3ZWVuKG5vdGNoWCwgYmFyWSAtIDMsIG5vdGNoWCwgYmFyWSArIGJhckggKyAzKTtcblxuICAgIHRoaXMudm9sdGFnZVRhcmdldFRleHRcbiAgICAgIC5zZXRQb3NpdGlvbih2b2x0WCArIDEwLCBiYXJZICsgYmFySCArIDMpXG4gICAgICAuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzEwcHgnIDogJzExcHgnKVxuICAgICAgLnNldFRleHQoYFRBUkdFVDogJHtNYXRoLnJvdW5kKHRoaXMuZWZmZWN0aXZlVGFyZ2V0Vm9sdGFnZSl9IG1WYClcbiAgICAgIC5zZXRDb2xvcih0aGlzLnRocmVzaG9sZE9mZnNldE12ICE9PSAwID8gQ09MT1JTLnRleHRBbWJlciA6IENPTE9SUy50ZXh0TXV0ZWQpO1xuXG4gICAgLy8gQ3JhY2tsaW5nIGxpZ2h0bmluZyBhcmNzIG9uIHRoZSB2b2x0YWdlIG1ldGVyIGR1cmluZyBkYW5nZXIgb3Igc3VyZ2VzXG4gICAgaWYgKHRoaXMuZGFuZ2VyTGV2ZWwgPiAwLjE1IHx8IHRoaXMuYWN0aXZlU3VyZ2UpIHtcbiAgICAgIGNvbnN0IGFyY0NvbCA9IHRoaXMuZGFuZ2VyTGV2ZWwgPiAwLjMgPyBDT0xPUlMuYW1iZXIgOiBDT0xPUlMudGVhbEJyaWdodDtcbiAgICAgIHRoaXMuY3JhY2tsZUdmeC5saW5lU3R5bGUoMS41LCBhcmNDb2wsIDAuNzUpO1xuICAgICAgdGhpcy5jcmFja2xlR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3Qgc3RhcnRYID0gYmFyWDtcbiAgICAgIGNvbnN0IGVuZFggPSBiYXJYICsgYmFyVyAqIE1hdGgubWF4KDAuMjUsIG5vcm1Wb2x0KTtcbiAgICAgIGNvbnN0IHNlZ3MgPSA2O1xuICAgICAgdGhpcy5jcmFja2xlR2Z4Lm1vdmVUbyhzdGFydFgsIGJhclkgKyBiYXJIICogMC41KTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IHNlZ3M7IGkrKykge1xuICAgICAgICBjb25zdCBweCA9IFBoYXNlci5NYXRoLkxpbmVhcihzdGFydFgsIGVuZFgsIGkgLyBzZWdzKTtcbiAgICAgICAgY29uc3QgcHkgPSBiYXJZICsgYmFySCAqIDAuNSArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtNywgNyk7XG4gICAgICAgIHRoaXMuY3JhY2tsZUdmeC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY3JhY2tsZUdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QWN0aW9uRG9jayhpc0NvbXBhY3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBwdW1wQnRuVyA9IGlzQ29tcGFjdCA/IDIxMCA6IDI1MjtcbiAgICBjb25zdCBzaGllbGRCdG5XID0gaXNDb21wYWN0ID8gMTI0IDogMTQyO1xuICAgIGNvbnN0IGJ0bkggPSBpc0NvbXBhY3QgPyA0OCA6IDU0O1xuICAgIGNvbnN0IHRvdGFsVyA9IHB1bXBCdG5XICsgMTQgKyBzaGllbGRCdG5XO1xuICAgIGNvbnN0IHB1bXBCdG5YID0gLXRvdGFsVyAqIDAuNSArIHB1bXBCdG5XICogMC41O1xuICAgIGNvbnN0IHNoaWVsZEJ0blggPSB0b3RhbFcgKiAwLjUgLSBzaGllbGRCdG5XICogMC41O1xuXG4gICAgLy8gUHVtcCBidXR0b24gc3RhdGUgc3R5bGluZ1xuICAgIGxldCBmaWxsQ29sb3IgPSBDT0xPUlMuYW1iZXI7XG4gICAgbGV0IGxhYmVsID0gYEJJTkQgTmFcdTIwN0EgKCR7dGhpcy5ib3VuZE5hfS8zKWA7XG4gICAgbGV0IHN1YiA9IHRoaXMuY29hcnNlUG9pbnRlciA/ICdUQVAgUFVNUCBPUiBIRVJFJyA6ICdTUEFDRSAvIENMSUNLIFBVTVAnO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdFMV9IWURST0xZWkUnKSB7XG4gICAgICBmaWxsQ29sb3IgPSB0aGlzLmF0cCA+PSAxID8gQ09MT1JTLmFtYmVySG90IDogQ09MT1JTLmRhbmdlcjtcbiAgICAgIGxhYmVsID0gdGhpcy5hdHAgPj0gMSA/ICdIWURST0xZWkUgMSBBVFAhJyA6ICdOTyBBVFAgXHUyMDE0IFJFR0VOLi4uJztcbiAgICAgIHN1YiA9ICdGTElQIEUxIFx1MjE5MiBFMiAgXHUyMDIyICBFSkVDVCAzIE5hXHUyMDdBJztcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdGTElQUElOR19PVVQnIHx8IHRoaXMucGhhc2UgPT09ICdGTElQUElOR19JTicpIHtcbiAgICAgIGZpbGxDb2xvciA9IENPTE9SUy50ZWFsRGltO1xuICAgICAgbGFiZWwgPSAnRkxJUFBJTkcgR0FURS4uLic7XG4gICAgICBzdWIgPSAnQ09ORk9STUFUSU9OIFNISUZUJztcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdFMl9CSU5EX0snKSB7XG4gICAgICBmaWxsQ29sb3IgPSBDT0xPUlMudGVhbDtcbiAgICAgIGxhYmVsID0gYEJJTkQgS1x1MjA3QSAoJHt0aGlzLmJvdW5kS30vMilgO1xuICAgICAgc3ViID0gJ1JFTEVBU0UgMiBLXHUyMDdBICBcdTIwMjIgIFJFU1RPUkUgLW1WJztcbiAgICB9XG5cbiAgICB0aGlzLnB1bXBCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMucHVtcEJ0bkJnLmZpbGxTdHlsZShmaWxsQ29sb3IsIDAuOTYpO1xuICAgIHRoaXMucHVtcEJ0bkJnLmZpbGxSb3VuZGVkUmVjdChwdW1wQnRuWCAtIHB1bXBCdG5XICogMC41LCAtYnRuSCAqIDAuNSwgcHVtcEJ0blcsIGJ0bkgsIDEyKTtcbiAgICB0aGlzLnB1bXBCdG5CZy5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIHRoaXMuaXNPbkJlYXRTeW5jKCkgPyAwLjkgOiAwLjM1KTtcbiAgICB0aGlzLnB1bXBCdG5CZy5zdHJva2VSb3VuZGVkUmVjdChwdW1wQnRuWCAtIHB1bXBCdG5XICogMC41LCAtYnRuSCAqIDAuNSwgcHVtcEJ0blcsIGJ0bkgsIDEyKTtcbiAgICB0aGlzLnB1bXBCdG5MYWJlbC5zZXRUZXh0KGxhYmVsKS5zZXRDb2xvcihmaWxsQ29sb3IgPT09IENPTE9SUy50ZWFsRGltID8gQ09MT1JTLnRleHRNYWluIDogJyMwNDBiMTQnKTtcbiAgICB0aGlzLnB1bXBCdG5TdWIuc2V0VGV4dChzdWIpLnNldENvbG9yKGZpbGxDb2xvciA9PT0gQ09MT1JTLnRlYWxEaW0gPyBDT0xPUlMudGV4dFRlYWwgOiAnIzA0MGIxNCcpO1xuXG4gICAgLy8gU2hpZWxkIGJ1dHRvbiBzdHlsaW5nXG4gICAgY29uc3Qgc2hpZWxkUmVhZHkgPSB0aGlzLm1vZHMuc2hpZWxkQ2hhcmdlcyA+IDAgJiYgdGhpcy5zaGllbGRBY3RpdmVTZWMgPD0gMDtcbiAgICB0aGlzLnNoaWVsZEJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5zaGllbGRCdG5CZy5maWxsU3R5bGUoXG4gICAgICB0aGlzLnNoaWVsZEFjdGl2ZVNlYyA+IDAgPyAweDBjNGE2ZSA6IHNoaWVsZFJlYWR5ID8gQ09MT1JTLnBhbmVsQmcgOiAweDBhMTMxYyxcbiAgICAgIDAuOTVcbiAgICApO1xuICAgIHRoaXMuc2hpZWxkQnRuQmcuZmlsbFJvdW5kZWRSZWN0KHNoaWVsZEJ0blggLSBzaGllbGRCdG5XICogMC41LCAtYnRuSCAqIDAuNSwgc2hpZWxkQnRuVywgYnRuSCwgMTIpO1xuICAgIHRoaXMuc2hpZWxkQnRuQmcubGluZVN0eWxlKFxuICAgICAgMS44LFxuICAgICAgdGhpcy5zaGllbGRBY3RpdmVTZWMgPiAwID8gQ09MT1JTLnRlYWxCcmlnaHQgOiBzaGllbGRSZWFkeSA/IDB4MzhiZGY4IDogMHgzMzQxNTUsXG4gICAgICAwLjlcbiAgICApO1xuICAgIHRoaXMuc2hpZWxkQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3Qoc2hpZWxkQnRuWCAtIHNoaWVsZEJ0blcgKiAwLjUsIC1idG5IICogMC41LCBzaGllbGRCdG5XLCBidG5ILCAxMik7XG5cbiAgICBpZiAodGhpcy5zaGllbGRBY3RpdmVTZWMgPiAwKSB7XG4gICAgICB0aGlzLnNoaWVsZEJ0bkxhYmVsLnNldFRleHQoYFNISUVMRCAke3RoaXMuc2hpZWxkQWN0aXZlU2VjLnRvRml4ZWQoMSl9c2ApLnNldENvbG9yKCcjN2RkM2ZjJyk7XG4gICAgICB0aGlzLnNoaWVsZEJ0blN1Yi5zZXRUZXh0KCdMRUFLUyBTRUFMRUQnKS5zZXRDb2xvcihDT0xPUlMudGV4dFRlYWwpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNoaWVsZEJ0bkxhYmVsXG4gICAgICAgIC5zZXRUZXh0KGBTSElFTEQgXHUwMEQ3JHt0aGlzLm1vZHMuc2hpZWxkQ2hhcmdlc31gKVxuICAgICAgICAuc2V0Q29sb3Ioc2hpZWxkUmVhZHkgPyBDT0xPUlMudGV4dE1haW4gOiAnIzY0NzQ4YicpO1xuICAgICAgdGhpcy5zaGllbGRCdG5TdWJcbiAgICAgICAgLnNldFRleHQodGhpcy5jb2Fyc2VQb2ludGVyID8gJ1RBUCBUTyBTRUFMJyA6ICdbRV0gU0VBTCBMRUFLUycpXG4gICAgICAgIC5zZXRDb2xvcihzaGllbGRSZWFkeSA/ICcjMzhiZGY4JyA6ICcjNDc1NTY5Jyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgYmVzdFNjb3JlOiB0aGlzLnJlY29yZHMuYmVzdFNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMuYXRwLFxuICAgICAgcm91bmQ6IHRoaXMucm91bmQsXG4gICAgICB2b2x0YWdlOiBNYXRoLnJvdW5kKHRoaXMudm9sdGFnZSAqIDEwKSAvIDEwLFxuICAgICAgdGFyZ2V0Vm9sdGFnZTogTWF0aC5yb3VuZCh0aGlzLmVmZmVjdGl2ZVRhcmdldFZvbHRhZ2UgKiAxMCkgLyAxMCxcbiAgICAgIGF0cDogdGhpcy5hdHAsXG4gICAgICBtYXhBdHA6IHRoaXMubW9kcy5tYXhBdHAsXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIGJvdW5kTmE6IHRoaXMuYm91bmROYSxcbiAgICAgIGJvdW5kSzogdGhpcy5ib3VuZEssXG4gICAgICBjeWNsZXNDb21wbGV0ZWQ6IHRoaXMuY3ljbGVzQ29tcGxldGVkLFxuICAgICAgcm91bmRUaW1lcjogTWF0aC5yb3VuZCh0aGlzLnJvdW5kVGltZXIgKiAxMCkgLyAxMCxcbiAgICAgIGNoYXJnZVByb2dyZXNzOiBNYXRoLnJvdW5kKHRoaXMuY2hhcmdlUHJvZ3Jlc3MgKiAxMDApIC8gMTAwLFxuICAgICAgc2hpZWxkQWN0aXZlU2VjOiBNYXRoLnJvdW5kKHRoaXMuc2hpZWxkQWN0aXZlU2VjICogMTApIC8gMTAsXG4gICAgICBzaGllbGRDaGFyZ2VzOiB0aGlzLm1vZHMuc2hpZWxkQ2hhcmdlcyxcbiAgICAgIGFjdGl2ZVN1cmdlOiB0aGlzLmFjdGl2ZVN1cmdlLFxuICAgICAgZGFuZ2VyTGV2ZWw6IE1hdGgucm91bmQodGhpcy5kYW5nZXJMZXZlbCAqIDEwMCkgLyAxMDAsXG4gICAgICBtdXRlZDogdGhpcy5hdWRpbz8ubXV0ZWQgPz8gZmFsc2UsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogdGhpcy5sYXlvdXQ/LnB1bXBYID8/IDAsXG4gICAgICAgIHk6IHRoaXMubGF5b3V0Py5tZW1icmFuZVkgPz8gMCxcbiAgICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICAgIGF0cDogdGhpcy5hdHAsXG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb0NvbnRyb2xsZXIge1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgYmdtOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY3JhY2tsZTogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHB1YmxpYyBtdXRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGluaXRpYWxNdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gICAgdGhpcy5zY2VuZS5zb3VuZC5tdXRlID0gaW5pdGlhbE11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBjdHggPSAodGhpcy5zY2VuZS5zb3VuZCBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZE1hbmFnZXIpLmNvbnRleHQ7XG4gICAgICBpZiAoY3R4ICYmIGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBjb250ZXh0IGVycm9ycyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ2JnbV9tb2xlY3VsYXInKSkge1xuICAgICAgdGhpcy5iZ20gPSB0aGlzLnNjZW5lLnNvdW5kLmFkZCgnYmdtX21vbGVjdWxhcicsIHtcbiAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgdm9sdW1lOiAwLjM2LFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cygnc2Z4X2NyYWNrbGUnKSkge1xuICAgICAgdGhpcy5jcmFja2xlID0gdGhpcy5zY2VuZS5zb3VuZC5hZGQoJ3NmeF9jcmFja2xlJywge1xuICAgICAgICBsb29wOiB0cnVlLFxuICAgICAgICB2b2x1bWU6IDAsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuY3JhY2tsZS5wbGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIHRoaXMuc2NlbmUuc291bmQubXV0ZSA9IG11dGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IHN0cmluZywgdm9sdW1lID0gMC42NSwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCB8fCB0aGlzLm11dGVkKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cyhrZXkpKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuc2NlbmUuc291bmQucGxheShrZXksIHsgdm9sdW1lLCByYXRlIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHBsYXliYWNrIGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVEYW5nZXJDcmFja2xlKGRhbmdlckxldmVsOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3JhY2tsZSB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHRhcmdldFZvbCA9IGRhbmdlckxldmVsID4gMC4xNSA/IE1hdGgubWluKDAuNDIsIChkYW5nZXJMZXZlbCAtIDAuMTUpICogMC41KSA6IDA7XG4gICAgY29uc3Qgc291bmRPYmogPSB0aGlzLmNyYWNrbGUgYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmQ7XG4gICAgaWYgKHR5cGVvZiBzb3VuZE9iai5zZXRWb2x1bWUgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgIHNvdW5kT2JqLnNldFZvbHVtZSh0YXJnZXRWb2wpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20uc3RvcCgpO1xuICAgICAgdGhpcy5iZ20uZGVzdHJveSgpO1xuICAgICAgdGhpcy5iZ20gPSBudWxsO1xuICAgIH1cbiAgICBpZiAodGhpcy5jcmFja2xlKSB7XG4gICAgICB0aGlzLmNyYWNrbGUuc3RvcCgpO1xuICAgICAgdGhpcy5jcmFja2xlLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuY3JhY2tsZSA9IG51bGw7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdtZW1icmFuZV9pb25fcHVtcF9yZWNvcmRzX3YxJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGJlc3RTY29yZTogMCxcbiAgYmVzdFJvdW5kOiAxLFxuICB0b3RhbEN5Y2xlczogMCxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5mdW5jdGlvbiByZWFkTG9jYWxGYWxsYmFjayhrZXk6IHN0cmluZyk6IHVua25vd24gfCBudWxsIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICByZXR1cm4gcmF3ID8gSlNPTi5wYXJzZShyYXcpIDogbnVsbDtcbiAgfSBjYXRjaCB7XG4gICAgY29uc3QgcmF3ID0gbWVtb3J5RmFsbGJhY2suZ2V0KGtleSk7XG4gICAgcmV0dXJuIHJhdyA/IEpTT04ucGFyc2UocmF3KSA6IG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbEZhbGxiYWNrKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICB9IGNhdGNoIHtcbiAgICBtZW1vcnlGYWxsYmFjay5zZXQoa2V5LCBzZXJpYWxpemVkKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGJlc3RTY29yZTpcbiAgICAgIHR5cGVvZiBvYmouYmVzdFNjb3JlID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RTY29yZSkgJiYgb2JqLmJlc3RTY29yZSA+PSAwXG4gICAgICAgID8gTWF0aC5mbG9vcihvYmouYmVzdFNjb3JlKVxuICAgICAgICA6IERFRkFVTFRfU0FWRS5iZXN0U2NvcmUsXG4gICAgYmVzdFJvdW5kOlxuICAgICAgdHlwZW9mIG9iai5iZXN0Um91bmQgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShvYmouYmVzdFJvdW5kKSAmJiBvYmouYmVzdFJvdW5kID49IDFcbiAgICAgICAgPyBNYXRoLmZsb29yKG9iai5iZXN0Um91bmQpXG4gICAgICAgIDogREVGQVVMVF9TQVZFLmJlc3RSb3VuZCxcbiAgICB0b3RhbEN5Y2xlczpcbiAgICAgIHR5cGVvZiBvYmoudG90YWxDeWNsZXMgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShvYmoudG90YWxDeWNsZXMpICYmIG9iai50b3RhbEN5Y2xlcyA+PSAwXG4gICAgICAgID8gTWF0aC5mbG9vcihvYmoudG90YWxDeWNsZXMpXG4gICAgICAgIDogREVGQVVMVF9TQVZFLnRvdGFsQ3ljbGVzLFxuICAgIG11dGVkOiB0eXBlb2Ygb2JqLm11dGVkID09PSAnYm9vbGVhbicgPyBvYmoubXV0ZWQgOiBERUZBVUxUX1NBVkUubXV0ZWQsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUmVjb3JkcygpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldDxTYXZlRGF0YT4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICBpZiAocmVzdWx0KSB7XG4gICAgICAgIHJldHVybiBzYW5pdGl6ZVNhdmUocmVzdWx0KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBkZWZhdWx0XG4gICAgfVxuICB9XG4gIHJldHVybiBzYW5pdGl6ZVNhdmUocmVhZExvY2FsRmFsbGJhY2soU0FWRV9LRVkpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhdmVSZWNvcmRzKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGNvbnN0IGNsZWFuID0gc2FuaXRpemVTYXZlKGRhdGEpO1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICBzdG9yYWdlLnNldChTQVZFX0tFWSwgY2xlYW4pLmNhdGNoKCgpID0+IHt9KTtcbiAgfSBlbHNlIHtcbiAgICB3cml0ZUxvY2FsRmFsbGJhY2soU0FWRV9LRVksIGNsZWFuKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXREYXRhOiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiBzYW5pdGl6ZVNhdmUoZ2V0RGF0YSgpKSB9KSwge1xuICAgICAgaW50ZXJ2YWxNczogMTAwMDAsXG4gICAgfSk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNDb2Fyc2VQb2ludGVyKCk6IGJvb2xlYW4ge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzID8/IGZhbHNlO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHZpYnJhdGVQdWxzZShtcyA9IDEyKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/Lihtcyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBvbiB1bnN1cHBvcnRlZCBkZXZpY2VzXG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDRVosTUFBTSxTQUFTO0FBQUEsSUFDcEIsUUFBUTtBQUFBLElBQ1IsU0FBUztBQUFBLElBQ1QsYUFBYTtBQUFBLElBQ2IsTUFBTTtBQUFBLElBQ04sWUFBWTtBQUFBLElBQ1osU0FBUztBQUFBLElBQ1QsTUFBTTtBQUFBLElBQ04sT0FBTztBQUFBLElBQ1AsVUFBVTtBQUFBLElBQ1YsUUFBUTtBQUFBLElBQ1IsVUFBVTtBQUFBLElBQ1YsV0FBVztBQUFBLElBQ1gsVUFBVTtBQUFBLElBQ1YsV0FBVztBQUFBLElBQ1gsWUFBWTtBQUFBLEVBQ2Q7QUFFTyxNQUFNLGlCQUFpQjtBQUFBLElBQzVCLEtBQUs7QUFBQSxJQUNMLG1CQUFtQixLQUFLO0FBQUEsSUFDeEIsbUJBQW1CO0FBQUEsSUFDbkIsbUJBQW1CO0FBQUEsSUFDbkIsa0JBQWtCO0FBQUEsSUFDbEIseUJBQXlCO0FBQUE7QUFBQSxJQUN6QixpQkFBaUI7QUFBQSxJQUNqQixnQkFBZ0I7QUFBQSxJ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UyxLQUFLLFVBQTRFO0FBQ2hHLFVBQU0sWUFBWSxPQUFPLFVBQVUscUJBQXFCO0FBQ3hELFVBQU0sV0FBVyxPQUFPLFVBQVUsb0JBQW9CO0FBQ3RELFFBQUksQ0FBQyxhQUFhLENBQUMsWUFBWSxTQUFTLGlCQUFrQjtBQUMxRCxhQUFTLG1CQUFtQjtBQUM1QixVQUFNLFVBQVUsU0FBUztBQUN6QixhQUFTLE1BQU0sU0FBcUIsS0FBVSxJQUFTLElBQVM7QUFDOUQsY0FBUSxLQUFLLE1BQU0sS0FBSyxJQUFJLEVBQUU7QUFDOUIsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFFBQVEsR0FBRyxRQUFRO0FBQ3pCLFlBQU0sV0FDSixDQUFDLEdBQUcsYUFDSixPQUFPLFVBQVUsZUFBQUcsUUFBTyxTQUFTLFNBQVMsVUFDMUMsT0FBTyxVQUFVLGVBQUFBLFFBQU8sU0FBUyxTQUFTLFVBQzFDLEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTztBQUNYLGdCQUFVLGVBQWUsWUFBWSxDQUFDO0FBQ3RDLFVBQUksVUFBVTtBQUNaLGNBQU0sSUFBSSxLQUFLLFNBQVM7QUFDeEIsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsTUFBTSxTQUF1QztBQUFBLElBQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsaUJBQWlCLE9BQU87QUFBQSxJQUN4QixPQUFPO0FBQUEsTUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQ25CLE9BQU8sT0FBTztBQUFBLE1BQ2QsUUFBUSxPQUFPO0FBQUEsSUFDakI7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0EsT0FBTyxDQUFDLFdBQVcsU0FBUztBQUFBLElBQzVCLFdBQVc7QUFBQSxNQUNULFVBQVUsQ0FBQyxTQUFTO0FBQ2xCLHVDQUErQixJQUFJO0FBQ25DLGNBQU0sU0FBUyxLQUFLO0FBQ3BCLFlBQUksUUFBUTtBQUNWLGlCQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELGNBQUUsZUFBZTtBQUFBLFVBQ25CLENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsTUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAib2Zmc2V0cyIsICJvIiwgIlBoYXNlciJdCn0K
