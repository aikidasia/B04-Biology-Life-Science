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

  // ../tmp/pf-build-phaser-shim-TFrIZP/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-TFrIZP/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioManager = class {
    scene;
    bgm = null;
    muted = false;
    unlocked = false;
    constructor(scene) {
      this.scene = scene;
    }
    unlockAndStartBgm() {
      this.unlocked = true;
      try {
        const ctx = this.scene.sound.context;
        if (ctx && ctx.state === "suspended") {
          void ctx.resume();
        }
      } catch {
      }
      if (!this.bgm && this.scene.cache.audio.exists("lab_bgm")) {
        this.bgm = this.scene.sound.add("lab_bgm", {
          loop: true,
          volume: this.muted ? 0 : 0.34
        });
        this.bgm.play();
      } else if (this.bgm && !this.bgm.isPlaying && !this.muted) {
        this.bgm.play();
      }
    }
    playSfx(key, volume = 0.65) {
      if (this.muted || !this.unlocked) return;
      if (!this.scene.cache.audio.exists(key)) return;
      try {
        this.scene.sound.play(key, { volume });
      } catch {
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      this.scene.sound.mute = this.muted;
      if (this.bgm && "setVolume" in this.bgm) {
        this.bgm.setVolume(this.muted ? 0 : 0.34);
      }
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = null;
      }
    }
  };

  // src/genetics.ts
  var BLOOD_PROFILES = {
    A: {
      type: "A",
      genotypes: ["I\u1D2C I\u1D2C", "I\u1D2C i"],
      antigens: ["A"],
      antibodies: ["Anti-B"],
      antigenLabel: "Antigen A",
      antibodyLabel: "Anti-B",
      roleTag: "Accepts A, O"
    },
    B: {
      type: "B",
      genotypes: ["I\u1D2E I\u1D2E", "I\u1D2E i"],
      antigens: ["B"],
      antibodies: ["Anti-A"],
      antigenLabel: "Antigen B",
      antibodyLabel: "Anti-A",
      roleTag: "Accepts B, O"
    },
    AB: {
      type: "AB",
      genotypes: ["I\u1D2C I\u1D2E"],
      antigens: ["A", "B"],
      antibodies: [],
      antigenLabel: "A & B (Codom.)",
      antibodyLabel: "None",
      roleTag: "Universal Recipient"
    },
    O: {
      type: "O",
      genotypes: ["i i"],
      antigens: [],
      antibodies: ["Anti-A", "Anti-B"],
      antigenLabel: "None",
      antibodyLabel: "Anti-A & Anti-B",
      roleTag: "Universal Donor"
    }
  };
  var BLOOD_TYPES = ["A", "B", "AB", "O"];
  function pickRandomGenotype(type) {
    const list = BLOOD_PROFILES[type].genotypes;
    return list[Math.floor(Math.random() * list.length)];
  }
  function checkTransfusion(donor, recipient) {
    const donorProfile = BLOOD_PROFILES[donor];
    const recProfile = BLOOD_PROFILES[recipient];
    const attacked = [];
    const antibodies = [];
    for (const ag of donorProfile.antigens) {
      const matchingAb = `Anti-${ag}`;
      if (recProfile.antibodies.includes(matchingAb)) {
        attacked.push(ag);
        antibodies.push(matchingAb);
      }
    }
    if (attacked.length === 0) {
      if (donor === "O" && recipient !== "O") {
        return {
          safe: true,
          reason: `Safe! Type O (ii) has no A/B antigens \u2014 universal red-cell donor.`
        };
      }
      if (recipient === "AB" && donor !== "AB") {
        return {
          safe: true,
          reason: `Safe! Type AB (I\u1D2CI\u1D2E) has no plasma antibodies \u2014 universal recipient.`
        };
      }
      return {
        safe: true,
        reason: `Safe exact match! Donor ${donor} matches Recipient ${recipient}.`
      };
    }
    const abStr = antibodies.join(" & ");
    const agStr = attacked.join(" & ");
    return {
      safe: false,
      clumpingAntibody: abStr,
      attackedAntigen: agStr,
      reason: `Recipient Type ${recipient} has ${abStr} antibodies that clumped Donor ${donor}'s ${agStr} antigen(s)!`
    };
  }
  var FLOWER_META = {
    red: {
      variety: "red",
      name: "Crimson Red",
      genotype: "RR",
      alleles: ["R", "R"],
      frame: 0,
      accentColor: 14100029,
      hexColor: "#d7263d"
    },
    white: {
      variety: "white",
      name: "Snow White",
      genotype: "WW",
      alleles: ["W", "W"],
      frame: 1,
      accentColor: 8165286,
      hexColor: "#6d8a99"
    },
    pink: {
      variety: "pink",
      name: "Blended Pink",
      genotype: "RW",
      alleles: ["R", "W"],
      frame: 2,
      accentColor: 15494038,
      hexColor: "#d95380"
    },
    mutant: {
      variety: "mutant",
      name: "Codominant Spotted",
      genotype: "C\u1D3FC\u1D42",
      alleles: ["R", "W"],
      frame: 3,
      accentColor: 10166850,
      hexColor: "#9b2242"
    }
  };
  function crossSnapdragons(p1, p2, geneSpliced) {
    const a1 = FLOWER_META[p1].alleles;
    const a2 = FLOWER_META[p2].alleles;
    const punnett = [];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const pair = [a1[r], a2[c]].sort();
        if (pair[0] === "R" && pair[1] === "R") {
          punnett.push({ genotype: "RR", variety: "red" });
        } else if (pair[0] === "W" && pair[1] === "W") {
          punnett.push({ genotype: "WW", variety: "white" });
        } else if (geneSpliced) {
          punnett.push({ genotype: "C\u1D3FC\u1D42", variety: "mutant" });
        } else {
          punnett.push({ genotype: "RW", variety: "pink" });
        }
      }
    }
    const chosen = punnett[Math.floor(Math.random() * punnett.length)];
    const counts = { red: 0, white: 0, pink: 0, mutant: 0 };
    for (const cell of punnett) counts[cell.variety]++;
    const parts = [];
    if (counts.red) parts.push(`${counts.red * 25}% Red`);
    if (counts.pink) parts.push(`${counts.pink * 25}% Pink`);
    if (counts.mutant) parts.push(`${counts.mutant * 25}% Codom. Spotted`);
    if (counts.white) parts.push(`${counts.white * 25}% White`);
    return {
      punnett,
      chosen,
      summary: parts.join(" \xB7 ")
    };
  }
  var FLOWER_ORDERS = [
    {
      target: "pink",
      label: "Breed Blended Pink (RW)",
      genotypeHint: "Cross RR \xD7 WW (Incomplete Dominance)",
      rewardScore: 180,
      rewardTrust: 20
    },
    {
      target: "mutant",
      label: "Splice Codominant Spotted (C\u1D3FC\u1D42)",
      genotypeHint: "Enable Gene Splicer + Cross R & W alleles",
      rewardScore: 320,
      rewardTrust: 35
    },
    {
      target: "red",
      label: "Cultivate Pure Crimson (RR)",
      genotypeHint: "Cross RR \xD7 RR or RW \xD7 RW",
      rewardScore: 140,
      rewardTrust: 15
    },
    {
      target: "white",
      label: "Cultivate Pure White (WW)",
      genotypeHint: "Cross WW \xD7 WW or RW \xD7 RW",
      rewardScore: 140,
      rewardTrust: 15
    }
  ];
  var PATIENT_NAMES = [
    "Maya Lin",
    "Arthur Reyes",
    "Devon Patel",
    "Elena Vance",
    "Samira Okafor",
    "Lucas Meyer",
    "Nadia Chen",
    "Owen Brooks"
  ];

  // src/platform.ts
  var memoryFallback = /* @__PURE__ */ new Map();
  var STORAGE_KEY = "blood_bank_genetics_best_score";
  async function loadBestScore() {
    try {
      if (window.pillowfort?.storage) {
        const val = await Promise.race([
          window.pillowfort.storage.get(STORAGE_KEY, 0),
          new Promise((resolve) => setTimeout(() => resolve(0), 600))
        ]);
        const parsed = typeof val === "number" ? val : Number(val ?? 0);
        return Number.isFinite(parsed) ? parsed : 0;
      }
    } catch {
    }
    try {
      const val = window.localStorage.getItem(STORAGE_KEY);
      const parsed = val ? parseInt(val, 10) : 0;
      return Number.isFinite(parsed) ? parsed : 0;
    } catch {
      return memoryFallback.get(STORAGE_KEY) ?? 0;
    }
  }
  async function saveBestScore(score) {
    const clean = Math.floor(score);
    memoryFallback.set(STORAGE_KEY, clean);
    try {
      if (window.pillowfort?.storage) {
        await window.pillowfort.storage.set(STORAGE_KEY, clean);
        return;
      }
    } catch {
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, String(clean));
    } catch {
    }
  }

  // src/ui.ts
  var UIController = class {
    titleOverlay;
    chartModal;
    gameOverOverlay;
    clumpBanner;
    clumpTitle;
    clumpDetail;
    startBtn;
    closeChartBtn;
    restartBtn;
    statScore;
    statBest;
    statTransfusions;
    statBlooms;
    gameOverReason;
    clumpTimeout = null;
    chartOpen = false;
    hooks;
    constructor(hooks) {
      this.hooks = hooks;
      this.titleOverlay = document.getElementById("title-overlay");
      this.chartModal = document.getElementById("chart-modal");
      this.gameOverOverlay = document.getElementById("gameover-overlay");
      this.clumpBanner = document.getElementById("clump-banner");
      this.clumpTitle = document.getElementById("clump-title");
      this.clumpDetail = document.getElementById("clump-detail");
      this.startBtn = document.getElementById("start-btn");
      this.closeChartBtn = document.getElementById("close-chart-btn");
      this.restartBtn = document.getElementById("restart-btn");
      this.statScore = document.getElementById("stat-score");
      this.statBest = document.getElementById("stat-best");
      this.statTransfusions = document.getElementById("stat-transfusions");
      this.statBlooms = document.getElementById("stat-blooms");
      this.gameOverReason = document.getElementById("gameover-reason");
      this.startBtn.addEventListener("click", () => {
        this.hideTitle();
        this.hooks.onStart();
      });
      this.closeChartBtn.addEventListener("click", () => {
        this.setChartOpen(false);
      });
      this.restartBtn.addEventListener("click", () => {
        this.hideGameOver();
        this.hooks.onRestart();
      });
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.gameOverOverlay.classList.add("hidden");
      this.setChartOpen(false);
      this.hideClumpBanner();
    }
    hideTitle() {
      this.titleOverlay.classList.add("hidden");
    }
    isChartOpen() {
      return this.chartOpen;
    }
    setChartOpen(open) {
      this.chartOpen = open;
      if (open) {
        this.chartModal.classList.remove("hidden");
      } else {
        this.chartModal.classList.add("hidden");
      }
      this.hooks.onChartToggle(open);
    }
    showClumpWarning(title, detail, durationMs = 4200) {
      this.clumpTitle.textContent = title;
      this.clumpDetail.textContent = detail;
      this.clumpBanner.classList.remove("hidden");
      if (this.clumpTimeout !== null) {
        window.clearTimeout(this.clumpTimeout);
      }
      this.clumpTimeout = window.setTimeout(() => {
        this.clumpBanner.classList.add("hidden");
        this.clumpTimeout = null;
      }, durationMs);
    }
    hideClumpBanner() {
      this.clumpBanner.classList.add("hidden");
      if (this.clumpTimeout !== null) {
        window.clearTimeout(this.clumpTimeout);
        this.clumpTimeout = null;
      }
    }
    showGameOver(stats) {
      this.hideClumpBanner();
      this.setChartOpen(false);
      this.statScore.textContent = String(stats.score);
      this.statBest.textContent = String(stats.bestScore);
      this.statTransfusions.textContent = String(stats.transfusions);
      this.statBlooms.textContent = `${stats.blooms} (${stats.mutants} rare)`;
      this.gameOverReason.textContent = stats.reason;
      this.gameOverOverlay.classList.remove("hidden");
    }
    hideGameOver() {
      this.gameOverOverlay.classList.add("hidden");
    }
  };

  // src/scenes/LabScene.ts
  var FONT_FAMILY = '"Chakra Petch", sans-serif';
  var LabScene = class extends import_phaser.default.Scene {
    audio;
    ui;
    // Game State
    screen = "title";
    paused = false;
    station = "blood_bank";
    score = 0;
    bestScore = 0;
    trust = 20;
    lives = 3;
    wave = 1;
    combo = 0;
    transfusions = 0;
    blooms = 0;
    mutants = 0;
    elapsedPlayTime = 0;
    // Disaster State
    disaster = "none";
    disasterTimeLeft = 0;
    nextDisasterTimer = 24;
    disasterCycleIndex = 0;
    // Blood Bank Entities
    nextEntityId = 1;
    patients = [null, null, null];
    donorBags = [];
    selectedBagId = null;
    patientSpawnTimer = 2;
    // Greenhouse Entities
    parent1 = "red";
    parent2 = "white";
    unlockedPinkSeed = false;
    geneSplicerArmed = false;
    currentOrderIndex = 0;
    currentOrder = FLOWER_ORDERS[0];
    lastHarvested = null;
    weeds = [];
    // Visual Layers
    labBg;
    greenhouseBg;
    bloodBankRoot;
    greenhouseRoot;
    hudRoot;
    disasterBannerRoot;
    fxRoot;
    // HUD Elements
    hudBarBg;
    tabBloodBtn;
    tabBloodBg;
    tabBloodLabel;
    tabGreenBtn;
    tabGreenBg;
    tabGreenLabel;
    scoreText;
    trustText;
    livesText;
    waveText;
    chartBtn;
    chartBtnBg;
    muteBtn;
    muteBtnBg;
    muteBtnLabel;
    // Disaster Banner Elements
    disasterBg;
    disasterText;
    ambulanceSprite;
    ambulanceX = -100;
    // Flashlight Blackout Overlay
    flashlightImage;
    flashlightCanvasTex;
    pointerX = 640;
    pointerY = 360;
    lastFlashDrawX = -999;
    lastFlashDrawY = -999;
    // Greenhouse UI Containers (rebuilt on layout/state update)
    ghOrderBg;
    ghOrderText;
    ghOrderSubText;
    ghParentPanel;
    ghBenchPanel;
    ghWeedRoot;
    // Blood bank guidance prompt
    counterHintText;
    // Layout cache
    viewW = 1280;
    viewH = 720;
    resizeHandler;
    constructor() {
      super({ key: "LabScene" });
    }
    init() {
      this.screen = "title";
      this.paused = false;
      this.station = "blood_bank";
      this.score = 0;
      this.trust = 20;
      this.lives = 3;
      this.wave = 1;
      this.combo = 0;
      this.transfusions = 0;
      this.blooms = 0;
      this.mutants = 0;
      this.elapsedPlayTime = 0;
      this.disaster = "none";
      this.disasterTimeLeft = 0;
      this.nextDisasterTimer = 24;
      this.disasterCycleIndex = 0;
      this.patients = [null, null, null];
      this.donorBags = [];
      this.selectedBagId = null;
      this.patientSpawnTimer = 1.8;
      this.parent1 = "red";
      this.parent2 = "white";
      this.unlockedPinkSeed = false;
      this.geneSplicerArmed = false;
      this.currentOrderIndex = 0;
      this.currentOrder = FLOWER_ORDERS[0];
      this.lastHarvested = null;
      this.weeds = [];
    }
    preload() {
      this.load.image("lab_bg", "assets/backgrounds/lab_bg.png");
      this.load.image("greenhouse_bg", "assets/backgrounds/greenhouse_bg.png");
      this.load.image("blood_bag", "assets/sprites/blood_bag.png");
      this.load.image("rogue_weed", "assets/sprites/rogue_weed.png");
      this.load.image("ambulance", "assets/sprites/ambulance.png");
      this.load.spritesheet("patients_sheet", "assets/sprites/patients_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("snapdragons_sheet", "assets/sprites/snapdragons_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.audio("lab_bgm", "assets/audio/lab_bgm.mp3");
      this.load.audio("sfx_pickup", "assets/audio/sfx_pickup.wav");
      this.load.audio("sfx_drop", "assets/audio/sfx_drop.wav");
      this.load.audio("sfx_transfuse", "assets/audio/sfx_transfuse.wav");
      this.load.audio("sfx_clump", "assets/audio/sfx_clump.wav");
      this.load.audio("sfx_bloom", "assets/audio/sfx_bloom.wav");
      this.load.audio("sfx_weed", "assets/audio/sfx_weed.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
      this.load.audio("sfx_siren", "assets/audio/sfx_siren.wav");
    }
    create() {
      this.viewW = this.scale.width || window.innerWidth || 1280;
      this.viewH = this.scale.height || window.innerHeight || 720;
      this.pointerX = this.viewW * 0.5;
      this.pointerY = this.viewH * 0.5;
      this.audio = new AudioManager(this);
      void loadBestScore().then((val) => {
        if (val > this.bestScore) this.bestScore = val;
      });
      this.labBg = this.add.image(this.viewW * 0.5, this.viewH * 0.5, "lab_bg").setDepth(0);
      this.greenhouseBg = this.add.image(this.viewW * 0.5, this.viewH * 0.5, "greenhouse_bg").setDepth(0).setVisible(false);
      this.bloodBankRoot = this.add.container(0, 0).setDepth(10);
      this.greenhouseRoot = this.add.container(0, 0).setDepth(10).setVisible(false);
      this.fxRoot = this.add.container(0, 0).setDepth(35);
      this.initFlashlightTexture();
      this.flashlightImage = this.add.image(0, 0, "flashlight_mask").setOrigin(0, 0).setDepth(45).setVisible(false);
      this.buildDisasterBanner();
      this.buildHud();
      this.counterHintText = this.add.text(0, 0, "Drag or tap a ruby donor bag, then tap a compatible patient", {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#133a47",
        backgroundColor: "rgba(244,252,250,0.88)",
        padding: { x: 12, y: 4 }
      }).setOrigin(0.5);
      this.bloodBankRoot.add(this.counterHintText);
      this.ghOrderBg = this.add.graphics();
      this.ghOrderText = this.add.text(0, 0, "", {
        fontFamily: FONT_FAMILY,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#11323f"
      }).setOrigin(0.5, 0.5);
      this.ghOrderSubText = this.add.text(0, 0, "", {
        fontFamily: FONT_FAMILY,
        fontSize: "13px",
        color: "#2e5d6b"
      }).setOrigin(0.5, 0.5);
      this.ghParentPanel = this.add.container(0, 0);
      this.ghBenchPanel = this.add.container(0, 0);
      this.ghWeedRoot = this.add.container(0, 0);
      this.greenhouseRoot.add([
        this.ghOrderBg,
        this.ghOrderText,
        this.ghOrderSubText,
        this.ghParentPanel,
        this.ghBenchPanel,
        this.ghWeedRoot
      ]);
      this.initDonorBags();
      this.spawnPatientInSlot(0, false);
      this.spawnPatientInSlot(1, false);
      this.rebuildGreenhouseUI();
      this.input.on("pointermove", (pointer) => {
        this.pointerX = pointer.x;
        this.pointerY = pointer.y;
      });
      this.input.on("pointerdown", (pointer) => {
        this.pointerX = pointer.x;
        this.pointerY = pointer.y;
      });
      this.input.keyboard?.on("keydown-ONE", () => {
        if (this.screen === "playing") this.switchStation("blood_bank");
      });
      this.input.keyboard?.on("keydown-TWO", () => {
        if (this.screen === "playing") this.switchStation("greenhouse");
      });
      this.input.keyboard?.on("keydown-TAB", (ev) => {
        ev.preventDefault();
        if (this.screen === "playing") {
          this.switchStation(this.station === "blood_bank" ? "greenhouse" : "blood_bank");
        }
      });
      this.input.keyboard?.on("keydown-C", () => {
        if (this.screen === "playing") {
          this.ui.setChartOpen(!this.ui.isChartOpen());
        }
      });
      this.input.keyboard?.on("keydown-M", () => {
        const muted = this.audio.toggleMute();
        this.muteBtnLabel.setText(muted ? "SFX: OFF" : "SFX: ON");
      });
      this.ui = new UIController({
        onStart: () => this.startShift(),
        onRestart: () => this.restartShift(),
        onChartToggle: (open) => {
          this.paused = open;
        }
      });
      this.ui.showTitle();
      this.resizeHandler = (gameSize) => {
        this.viewW = gameSize.width;
        this.viewH = gameSize.height;
        this.applyLayout();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.resizeHandler);
        this.audio.destroy();
      });
      this.applyLayout();
      this.refreshHudText();
      this.registerWindowGameHandle();
    }
    initFlashlightTexture() {
      const texW = 320;
      const texH = 180;
      if (this.textures.exists("flashlight_mask")) {
        this.flashlightCanvasTex = this.textures.get("flashlight_mask");
      } else {
        this.flashlightCanvasTex = this.textures.createCanvas("flashlight_mask", texW, texH);
      }
      this.redrawFlashlight(this.viewW * 0.5, this.viewH * 0.5);
    }
    redrawFlashlight(px, py) {
      const tex = this.flashlightCanvasTex;
      if (!tex) return;
      const cw = tex.width;
      const ch = tex.height;
      const ctx = tex.getContext();
      ctx.clearRect(0, 0, cw, ch);
      ctx.fillStyle = "rgba(6, 15, 24, 0.93)";
      ctx.fillRect(0, 0, cw, ch);
      const gx = px / Math.max(1, this.viewW) * cw;
      const gy = py / Math.max(1, this.viewH) * ch;
      const radius = Math.max(cw, ch) * 0.24;
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      const grad = ctx.createRadialGradient(gx, gy, radius * 0.12, gx, gy, radius);
      grad.addColorStop(0, "rgba(0, 0, 0, 1)");
      grad.addColorStop(0.58, "rgba(0, 0, 0, 0.92)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const rim = ctx.createRadialGradient(gx, gy, radius * 0.4, gx, gy, radius * 1.05);
      rim.addColorStop(0, "rgba(255, 244, 196, 0.08)");
      rim.addColorStop(1, "rgba(255, 244, 196, 0)");
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(gx, gy, radius * 1.05, 0, Math.PI * 2);
      ctx.fill();
      tex.refresh();
    }
    buildHud() {
      this.hudRoot = this.add.container(0, 0).setDepth(60);
      this.hudBarBg = this.add.graphics();
      this.hudRoot.add(this.hudBarBg);
      this.tabBloodBtn = this.add.container(0, 0);
      this.tabBloodBg = this.add.graphics();
      this.tabBloodLabel = this.add.text(0, 0, "BLOOD BANK", {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.tabBloodBtn.add([this.tabBloodBg, this.tabBloodLabel]);
      this.tabBloodBtn.setInteractive(
        new import_phaser.default.Geom.Rectangle(-66, -18, 132, 36),
        import_phaser.default.Geom.Rectangle.Contains
      );
      this.tabBloodBtn.on("pointerdown", () => {
        if (this.screen === "playing") this.switchStation("blood_bank");
      });
      this.tabGreenBtn = this.add.container(0, 0);
      this.tabGreenBg = this.add.graphics();
      this.tabGreenLabel = this.add.text(0, 0, "GREENHOUSE", {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#11323f"
      }).setOrigin(0.5);
      this.tabGreenBtn.add([this.tabGreenBg, this.tabGreenLabel]);
      this.tabGreenBtn.setInteractive(
        new import_phaser.default.Geom.Rectangle(-70, -18, 140, 36),
        import_phaser.default.Geom.Rectangle.Contains
      );
      this.tabGreenBtn.on("pointerdown", () => {
        if (this.screen === "playing") this.switchStation("greenhouse");
      });
      const metricStyle = {
        fontFamily: FONT_FAMILY,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#11323f"
      };
      this.scoreText = this.add.text(0, 0, "SCORE 0", metricStyle).setOrigin(0.5);
      this.trustText = this.add.text(0, 0, "TRUST 20", { ...metricStyle, color: "#0e6b5e" }).setOrigin(0.5);
      this.livesText = this.add.text(0, 0, "\u2665 \u2665 \u2665", { ...metricStyle, color: "#d7263d", fontSize: "18px" }).setOrigin(0.5);
      this.waveText = this.add.text(0, 0, "WAVE 1", { ...metricStyle, color: "#2b5868" }).setOrigin(0.5);
      this.chartBtn = this.add.container(0, 0);
      this.chartBtnBg = this.add.graphics();
      const chartLbl = this.add.text(0, 0, "CHART", {
        fontFamily: FONT_FAMILY,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.chartBtn.add([this.chartBtnBg, chartLbl]);
      this.chartBtn.setInteractive(
        new import_phaser.default.Geom.Rectangle(-38, -17, 76, 34),
        import_phaser.default.Geom.Rectangle.Contains
      );
      this.chartBtn.on("pointerdown", () => {
        if (this.screen === "playing") {
          this.audio.playSfx("sfx_click", 0.45);
          this.ui.setChartOpen(!this.ui.isChartOpen());
        }
      });
      this.muteBtn = this.add.container(0, 0);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnLabel = this.add.text(0, 0, "SFX: ON", {
        fontFamily: FONT_FAMILY,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#11323f"
      }).setOrigin(0.5);
      this.muteBtn.add([this.muteBtnBg, this.muteBtnLabel]);
      this.muteBtn.setInteractive(
        new import_phaser.default.Geom.Rectangle(-40, -17, 80, 34),
        import_phaser.default.Geom.Rectangle.Contains
      );
      this.muteBtn.on("pointerdown", () => {
        const muted = this.audio.toggleMute();
        this.muteBtnLabel.setText(muted ? "SFX: OFF" : "SFX: ON");
      });
      this.hudRoot.add([
        this.tabBloodBtn,
        this.tabGreenBtn,
        this.scoreText,
        this.trustText,
        this.livesText,
        this.waveText,
        this.chartBtn,
        this.muteBtn
      ]);
    }
    buildDisasterBanner() {
      this.disasterBannerRoot = this.add.container(0, 0).setDepth(50).setVisible(false);
      this.disasterBg = this.add.graphics();
      this.disasterText = this.add.text(0, 0, "", {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.ambulanceSprite = this.add.image(-120, 0, "ambulance").setScale(0.16).setVisible(false);
      this.disasterBannerRoot.add([this.disasterBg, this.ambulanceSprite, this.disasterText]);
    }
    startShift() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("sfx_click", 0.5);
      this.screen = "playing";
      this.paused = false;
      this.refreshHudText();
    }
    restartShift() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("sfx_click", 0.5);
      for (let i = 0; i < this.patients.length; i++) {
        this.patients[i]?.container.destroy();
        this.patients[i] = null;
      }
      for (const bag of this.donorBags) {
        bag.container.destroy();
      }
      this.donorBags = [];
      for (const w of this.weeds) {
        w.container.destroy();
      }
      this.weeds = [];
      this.score = 0;
      this.trust = 20;
      this.lives = 3;
      this.wave = 1;
      this.combo = 0;
      this.transfusions = 0;
      this.blooms = 0;
      this.mutants = 0;
      this.elapsedPlayTime = 0;
      this.disaster = "none";
      this.disasterTimeLeft = 0;
      this.nextDisasterTimer = 24;
      this.disasterCycleIndex = 0;
      this.selectedBagId = null;
      this.patientSpawnTimer = 2;
      this.parent1 = "red";
      this.parent2 = "white";
      this.unlockedPinkSeed = false;
      this.geneSplicerArmed = false;
      this.currentOrderIndex = 0;
      this.currentOrder = FLOWER_ORDERS[0];
      this.lastHarvested = null;
      this.flashlightImage.setVisible(false);
      this.disasterBannerRoot.setVisible(false);
      this.ui.hideClumpBanner();
      this.screen = "playing";
      this.paused = false;
      this.switchStation("blood_bank");
      this.initDonorBags();
      this.spawnPatientInSlot(0, false);
      this.spawnPatientInSlot(1, false);
      this.rebuildGreenhouseUI();
      this.applyLayout();
      this.refreshHudText();
    }
    switchStation(target) {
      if (this.station === target) return;
      this.station = target;
      this.selectedBagId = null;
      this.audio.playSfx("sfx_click", 0.4);
      const isBlood = target === "blood_bank";
      this.labBg.setVisible(isBlood);
      this.bloodBankRoot.setVisible(isBlood);
      this.greenhouseBg.setVisible(!isBlood);
      this.greenhouseRoot.setVisible(!isBlood);
      this.updateBagSelectionVisuals();
      this.refreshHudText();
      this.applyLayout();
    }
    // ==================== BLOOD BANK LOGIC ====================
    initDonorBags() {
      const initialTypes = ["A", "B", "AB", "O"];
      for (let i = 0; i < 4; i++) {
        this.createDonorBag(i, initialTypes[i]);
      }
    }
    createDonorBag(slotIndex, forcedType) {
      const type = forcedType ?? this.pickSmartDonorType();
      const genotype = pickRandomGenotype(type);
      const data = {
        id: this.nextEntityId++,
        slotIndex,
        bloodType: type,
        genotype
      };
      const container = this.add.container(0, 0);
      const shadow = this.add.ellipse(0, 56, 74, 18, 730416, 0.22);
      const ring = this.add.graphics();
      const sprite = this.add.image(0, 0, "blood_bag").setOrigin(0.5, 0.65);
      const typeText = this.add.text(0, -4, type, {
        fontFamily: FONT_FAMILY,
        fontSize: "26px",
        fontStyle: "bold",
        color: "#b8132a"
      }).setOrigin(0.5);
      const genoText = this.add.text(0, 17, genotype, {
        fontFamily: FONT_FAMILY,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#193b47"
      }).setOrigin(0.5);
      const agShort = type === "O" ? "No Ag" : type === "AB" ? "Ag: A & B" : `Ag: ${type}`;
      const agText = this.add.text(0, 48, agShort, {
        fontFamily: FONT_FAMILY,
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffffff",
        backgroundColor: "#1b4b5a",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      container.add([shadow, ring, sprite, typeText, genoText, agText]);
      container.setSize(96, 128);
      container.setInteractive({ draggable: true, useHandCursor: true });
      const view = {
        container,
        shadow,
        ring,
        sprite,
        typeText,
        genoText,
        agText,
        homeX: 0,
        homeY: 0,
        data,
        isDragging: false
      };
      let dragMoved = false;
      container.on("pointerdown", () => {
        if (this.screen !== "playing" || this.paused) return;
        dragMoved = false;
        this.audio.playSfx("sfx_pickup", 0.5);
        this.bloodBankRoot.bringToTop(container);
      });
      container.on("dragstart", () => {
        if (this.screen !== "playing" || this.paused) return;
        view.isDragging = true;
        this.selectedBagId = view.data.id;
        this.updateBagSelectionVisuals();
        container.setScale(1.08);
      });
      container.on("drag", (_pointer, dragX, dragY) => {
        if (this.screen !== "playing" || this.paused) return;
        if (import_phaser.default.Math.Distance.Between(dragX, dragY, view.homeX, view.homeY) > 10) {
          dragMoved = true;
        }
        container.x = dragX;
        container.y = dragY;
        this.pointerX = dragX;
        this.pointerY = dragY;
        this.highlightHoveredPatient(dragX, dragY);
      });
      container.on("dragend", () => {
        view.isDragging = false;
        this.clearPatientHighlights();
        if (dragMoved) {
          const hitPatient = this.findPatientAt(container.x, container.y);
          if (hitPatient) {
            this.attemptTransfusion(view, hitPatient);
            return;
          }
          this.audio.playSfx("sfx_drop", 0.4);
          this.tweens.add({
            targets: container,
            x: view.homeX,
            y: view.homeY,
            scale: 1,
            duration: 160,
            ease: "Back.easeOut"
          });
        } else {
          container.setPosition(view.homeX, view.homeY);
          if (this.selectedBagId === view.data.id) {
            this.selectedBagId = view.data.id;
          } else {
            this.selectedBagId = view.data.id;
          }
          this.updateBagSelectionVisuals();
        }
      });
      this.donorBags[slotIndex] = view;
      this.bloodBankRoot.add(container);
    }
    pickSmartDonorType() {
      const activeTypes = this.patients.filter((p) => p !== null).map((p) => p.data.bloodType);
      if (activeTypes.length > 0 && Math.random() < 0.55) {
        const target = activeTypes[Math.floor(Math.random() * activeTypes.length)];
        return Math.random() < 0.35 ? "O" : target;
      }
      return BLOOD_TYPES[Math.floor(Math.random() * BLOOD_TYPES.length)];
    }
    updateBagSelectionVisuals() {
      for (const bag of this.donorBags) {
        if (!bag) continue;
        const selected = bag.data.id === this.selectedBagId;
        bag.ring.clear();
        if (selected) {
          bag.ring.lineStyle(4, 959908, 0.95);
          bag.ring.strokeRoundedRect(-46, -54, 92, 114, 14);
          if (!bag.isDragging) {
            bag.container.setPosition(bag.homeX, bag.homeY - 12);
            bag.container.setScale(1.06);
          }
        } else if (!bag.isDragging) {
          bag.container.setPosition(bag.homeX, bag.homeY);
          bag.container.setScale(1);
        }
      }
    }
    spawnPatientInSlot(slotIndex, forceTrauma) {
      if (this.patients[slotIndex]) return;
      const bloodType = BLOOD_TYPES[Math.floor(Math.random() * BLOOD_TYPES.length)];
      const genotype = pickRandomGenotype(bloodType);
      const isTrauma = forceTrauma || this.wave >= 2 && Math.random() < 0.22;
      const baseTime = isTrauma ? 20 : Math.max(22, 34 - this.wave * 1.4);
      const rushFactor = this.disaster === "ambulance_rush" ? 0.82 : 1;
      const maxTime = Math.round(baseTime * rushFactor);
      const data = {
        id: this.nextEntityId++,
        slotIndex,
        name: PATIENT_NAMES[Math.floor(Math.random() * PATIENT_NAMES.length)],
        portraitFrame: Math.floor(Math.random() * 4),
        bloodType,
        genotype,
        isTrauma,
        timeRemaining: maxTime,
        maxTime
      };
      const profile = BLOOD_PROFILES[bloodType];
      const container = this.add.container(0, 0);
      const bg = this.add.graphics();
      const highlight = this.add.graphics();
      const portrait = this.add.image(0, 0, "patients_sheet", data.portraitFrame).setOrigin(0.5, 0.72);
      const nameText = this.add.text(0, 0, data.name, {
        fontFamily: FONT_FAMILY,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#11323f"
      }).setOrigin(0, 0.5);
      const traumaBadge = this.add.text(0, 0, isTrauma ? "URGENT TRAUMA" : "STABLE INTAKE", {
        fontFamily: FONT_FAMILY,
        fontSize: "11px",
        fontStyle: "bold",
        color: isTrauma ? "#ffffff" : "#186a62",
        backgroundColor: isTrauma ? "#d7263d" : "#dff5f1",
        padding: { x: 6, y: 2 }
      }).setOrigin(0, 0.5);
      const typeBadgeBg = this.add.graphics();
      const typeText = this.add.text(0, 0, bloodType, {
        fontFamily: FONT_FAMILY,
        fontSize: "24px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      const genoText = this.add.text(0, 0, `Genotype: ${genotype}`, {
        fontFamily: FONT_FAMILY,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#184b5c"
      }).setOrigin(0, 0.5);
      const agAbText = this.add.text(0, 0, `RBC: ${profile.antigenLabel}
Plasma: ${profile.antibodyLabel}`, {
        fontFamily: FONT_FAMILY,
        fontSize: "11.5px",
        color: "#345866",
        lineSpacing: 2
      }).setOrigin(0, 0);
      const timerBarBg = this.add.graphics();
      const timerBarFill = this.add.graphics();
      const hitZone = this.add.zone(0, 0, 220, 150).setInteractive({ useHandCursor: true });
      container.add([
        bg,
        highlight,
        portrait,
        nameText,
        traumaBadge,
        typeBadgeBg,
        typeText,
        genoText,
        agAbText,
        timerBarBg,
        timerBarFill,
        hitZone
      ]);
      const cardView = {
        container,
        bg,
        highlight,
        portrait,
        nameText,
        traumaBadge,
        typeBadgeBg,
        typeText,
        genoText,
        agAbText,
        timerBarBg,
        timerBarFill,
        hitZone,
        cardW: 260,
        cardH: 156,
        data
      };
      hitZone.on("pointerdown", () => {
        if (this.screen !== "playing" || this.paused) return;
        if (this.selectedBagId !== null) {
          const bag = this.donorBags.find((b) => b && b.data.id === this.selectedBagId);
          if (bag) {
            this.attemptTransfusion(bag, cardView);
          }
        } else {
          this.tweens.add({
            targets: container,
            scale: 1.03,
            duration: 80,
            yoyo: true
          });
        }
      });
      this.patients[slotIndex] = cardView;
      this.bloodBankRoot.add(container);
      this.layoutPatientCard(cardView, slotIndex);
      container.setScale(0.86);
      container.setAlpha(0);
      this.tweens.add({
        targets: container,
        scale: 1,
        alpha: 1,
        duration: 220,
        ease: "Back.easeOut"
      });
    }
    findPatientAt(x, y) {
      for (const p of this.patients) {
        if (!p) continue;
        const halfW = p.cardW * 0.52;
        const halfH = p.cardH * 0.55;
        if (x >= p.container.x - halfW && x <= p.container.x + halfW && y >= p.container.y - halfH && y <= p.container.y + halfH) {
          return p;
        }
      }
      return null;
    }
    highlightHoveredPatient(x, y) {
      for (const p of this.patients) {
        if (!p) continue;
        p.highlight.clear();
        const halfW = p.cardW * 0.52;
        const halfH = p.cardH * 0.55;
        const over = x >= p.container.x - halfW && x <= p.container.x + halfW && y >= p.container.y - halfH && y <= p.container.y + halfH;
        if (over) {
          p.highlight.lineStyle(4, 959908, 1);
          p.highlight.strokeRoundedRect(-p.cardW / 2 - 2, -p.cardH / 2 - 2, p.cardW + 4, p.cardH + 4, 14);
        }
      }
    }
    clearPatientHighlights() {
      for (const p of this.patients) {
        p?.highlight.clear();
      }
    }
    attemptTransfusion(bag, patient) {
      const result = checkTransfusion(bag.data.bloodType, patient.data.bloodType);
      const px = patient.container.x;
      const py = patient.container.y;
      this.selectedBagId = null;
      if (result.safe) {
        this.audio.playSfx("sfx_transfuse", 0.7);
        this.combo++;
        this.transfusions++;
        const basePts = patient.data.isTrauma ? 160 : 100;
        const rushBonus = this.disaster === "ambulance_rush" ? 1.5 : 1;
        const comboBonus = Math.min(80, (this.combo - 1) * 15);
        const earnedScore = Math.round((basePts + comboBonus) * rushBonus);
        const earnedTrust = patient.data.isTrauma ? 25 : 15;
        this.addScore(earnedScore);
        this.trust += earnedTrust;
        const nextWave = Math.floor(this.transfusions / 5) + 1;
        if (nextWave > this.wave) {
          this.wave = nextWave;
          this.spawnFloatingText(this.viewW * 0.5, this.viewH * 0.22, `SHIFT WAVE ${this.wave}!`, "#0e6b5e", 24);
        }
        this.spawnBurstParticles(px, py, 1096065, 16);
        this.spawnFloatingText(px, py - 24, `+${earnedScore} PTS  +${earnedTrust} TRUST`, "#0b7a68", 18);
        if (bag.data.bloodType === "O" && patient.data.bloodType !== "O") {
          this.spawnFloatingText(px, py + 4, "Universal Donor O (ii)!", "#184b5c", 13);
        } else if (patient.data.bloodType === "AB" && bag.data.bloodType !== "AB") {
          this.spawnFloatingText(px, py + 4, "Universal Recipient AB (I\u1D2CI\u1D2E)!", "#184b5c", 13);
        }
        const pSlot = patient.data.slotIndex;
        const bSlot = bag.data.slotIndex;
        patient.container.destroy();
        this.patients[pSlot] = null;
        bag.container.destroy();
        this.createDonorBag(bSlot);
        this.layoutDonorBags();
        this.rebuildGreenhouseUI();
        this.refreshHudText();
      } else {
        this.audio.playSfx("sfx_clump", 0.8);
        this.combo = 0;
        this.lives = Math.max(0, this.lives - 1);
        this.cameras.main.shake(260, 0.01);
        this.spawnBurstParticles(px, py, 14100029, 22);
        this.spawnFloatingText(px, py - 20, "CLUMPING! AGGLUTINATION!", "#c81e37", 19);
        patient.portrait.setTint(16731501).setTintMode(import_phaser.default.TintModes.FILL);
        this.time.delayedCall(260, () => {
          if (patient.portrait && patient.portrait.active) {
            patient.portrait.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          }
        });
        this.ui.showClumpWarning(
          `ANTIBODY CLUMPING: Donor ${bag.data.bloodType} \u2192 Recipient ${patient.data.bloodType}`,
          result.reason
        );
        this.tweens.add({
          targets: bag.container,
          x: bag.homeX,
          y: bag.homeY,
          scale: 1,
          duration: 180,
          ease: "Back.easeOut"
        });
        this.updateBagSelectionVisuals();
        this.refreshHudText();
        if (this.lives <= 0) {
          this.triggerGameOver("Incompatible transfusions caused critical agglutination.");
        }
      }
    }
    // ==================== GREENHOUSE LOGIC ====================
    rebuildGreenhouseUI() {
      this.ghParentPanel.removeAll(true);
      this.ghBenchPanel.removeAll(true);
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 480 || w < 780;
      const hudH = compact ? 46 : 54;
      const topOffset = hudH + (this.disaster !== "none" ? 38 : 10);
      const orderW = Math.min(w - 28, 720);
      const orderH = compact ? 42 : 52;
      const orderX = w * 0.5;
      const orderY = topOffset + orderH * 0.5;
      this.ghOrderBg.clear();
      this.ghOrderBg.fillStyle(16186619, 0.94);
      this.ghOrderBg.lineStyle(2.5, 1796963, 1);
      this.ghOrderBg.fillRoundedRect(orderX - orderW / 2, orderY - orderH / 2, orderW, orderH, 12);
      this.ghOrderBg.strokeRoundedRect(orderX - orderW / 2, orderY - orderH / 2, orderW, orderH, 12);
      this.ghOrderText.setPosition(orderX, orderY - (compact ? 7 : 9)).setFontSize(compact ? "13px" : "16px").setText(`ORDER: ${this.currentOrder.label}  (+${this.currentOrder.rewardScore} PTS, +${this.currentOrder.rewardTrust} TRUST)`);
      this.ghOrderSubText.setPosition(orderX, orderY + (compact ? 10 : 12)).setFontSize(compact ? "11px" : "13px").setText(this.currentOrder.genotypeHint);
      const bodyTop = orderY + orderH * 0.5 + (compact ? 8 : 16);
      const maxPanelH = compact ? 250 : 340;
      const availH = Math.max(180, h - bodyTop - 16);
      const bodyH = Math.min(maxPanelH, availH);
      const leftW = Math.min(w * 0.37, 370);
      const rightW = Math.min(w * 0.56, 560);
      const totalW = leftW + rightW + 16;
      const startX = (w - totalW) * 0.5;
      const leftX = startX + leftW * 0.5;
      const panelY = bodyTop + availH * 0.5;
      const leftBg = this.add.graphics();
      leftBg.fillStyle(16317948, 0.93);
      leftBg.lineStyle(2.5, 2120811, 1);
      leftBg.fillRoundedRect(-leftW / 2, -bodyH / 2, leftW, bodyH, 14);
      leftBg.strokeRoundedRect(-leftW / 2, -bodyH / 2, leftW, bodyH, 14);
      this.ghParentPanel.setPosition(leftX, panelY);
      this.ghParentPanel.add(leftBg);
      const seedTitle = this.add.text(0, -bodyH / 2 + (compact ? 16 : 20), "PARENT SEED BANK", {
        fontFamily: FONT_FAMILY,
        fontSize: compact ? "13px" : "15px",
        fontStyle: "bold",
        color: "#11323f"
      }).setOrigin(0.5);
      this.ghParentPanel.add(seedTitle);
      const varieties = ["red", "white", "pink"];
      const btnGap = 8;
      const seedBtnW = (leftW - 24 - btnGap * 2) / 3;
      const seedBtnH = compact ? Math.min(96, bodyH * 0.44) : Math.min(130, bodyH * 0.44);
      const seedRowY = -bodyH * 0.12;
      varieties.forEach((v, idx) => {
        const meta = FLOWER_META[v];
        const locked = v === "pink" && !this.unlockedPinkSeed;
        const bx = -leftW / 2 + 12 + seedBtnW * 0.5 + idx * (seedBtnW + btnGap);
        const item = this.add.container(bx, seedRowY);
        const card = this.add.graphics();
        const isP1 = this.parent1 === v;
        const isP2 = this.parent2 === v;
        card.fillStyle(locked ? 15069168 : 16777215, 1);
        card.lineStyle(isP1 || isP2 ? 3 : 2, isP1 || isP2 ? 959908 : 11128784, 1);
        card.fillRoundedRect(-seedBtnW / 2, -seedBtnH / 2, seedBtnW, seedBtnH, 10);
        card.strokeRoundedRect(-seedBtnW / 2, -seedBtnH / 2, seedBtnW, seedBtnH, 10);
        const flowerImg = this.add.image(0, -10, "snapdragons_sheet", meta.frame).setScale(compact ? 0.24 : 0.32).setAlpha(locked ? 0.45 : 1);
        const lbl = this.add.text(0, seedBtnH / 2 - (compact ? 18 : 22), locked ? "UNLOCK\n15 TRUST" : `${meta.genotype}
${v.toUpperCase()}`, {
          fontFamily: FONT_FAMILY,
          fontSize: compact ? "10.5px" : "12px",
          fontStyle: "bold",
          color: locked ? "#5e7a86" : "#11323f",
          align: "center"
        }).setOrigin(0.5);
        item.add([card, flowerImg, lbl]);
        item.setInteractive(
          new import_phaser.default.Geom.Rectangle(-seedBtnW / 2, -seedBtnH / 2, seedBtnW, seedBtnH),
          import_phaser.default.Geom.Rectangle.Contains
        );
        item.on("pointerdown", () => {
          if (this.screen !== "playing" || this.paused) return;
          if (locked) {
            if (this.trust >= 15) {
              this.trust -= 15;
              this.unlockedPinkSeed = true;
              this.audio.playSfx("sfx_bloom", 0.6);
              this.spawnFloatingText(leftX + bx, panelY + seedRowY - 24, "Pink RW Unlocked!", "#d95380", 16);
              this.refreshHudText();
              this.rebuildGreenhouseUI();
            } else {
              this.audio.playSfx("sfx_clump", 0.35);
              this.spawnFloatingText(leftX + bx, panelY + seedRowY - 24, "Need 15 Trust!", "#c81e37", 14);
            }
            return;
          }
          this.audio.playSfx("sfx_click", 0.45);
          this.parent1 = this.parent2;
          this.parent2 = v;
          this.rebuildGreenhouseUI();
        });
        this.ghParentPanel.add(item);
      });
      const spliceW = leftW - 24;
      const spliceH = compact ? 46 : 56;
      const spliceY = bodyH / 2 - spliceH * 0.5 - 12;
      const spliceBtn = this.add.container(0, spliceY);
      const spliceBg = this.add.graphics();
      const canAffordSplice = this.trust >= 25;
      spliceBg.fillStyle(this.geneSplicerArmed ? 8069026 : canAffordSplice ? 1788762 : 9348784, 1);
      spliceBg.lineStyle(2.5, this.geneSplicerArmed ? 16765286 : 1126975, 1);
      spliceBg.fillRoundedRect(-spliceW / 2, -spliceH / 2, spliceW, spliceH, 10);
      spliceBg.strokeRoundedRect(-spliceW / 2, -spliceH / 2, spliceW, spliceH, 10);
      const spliceLbl = this.add.text(
        0,
        0,
        this.geneSplicerArmed ? "GENE SPLICER ARMED! (Codominant)" : "ARM GENE SPLICER (25 TRUST)",
        {
          fontFamily: FONT_FAMILY,
          fontSize: compact ? "11.5px" : "13px",
          fontStyle: "bold",
          color: "#ffffff",
          align: "center"
        }
      ).setOrigin(0.5);
      spliceBtn.add([spliceBg, spliceLbl]);
      spliceBtn.setInteractive(
        new import_phaser.default.Geom.Rectangle(-spliceW / 2, -spliceH / 2, spliceW, spliceH),
        import_phaser.default.Geom.Rectangle.Contains
      );
      spliceBtn.on("pointerdown", () => {
        if (this.screen !== "playing" || this.paused) return;
        if (this.geneSplicerArmed) {
          this.geneSplicerArmed = false;
          this.trust += 25;
          this.audio.playSfx("sfx_click", 0.4);
        } else if (this.trust >= 25) {
          this.trust -= 25;
          this.geneSplicerArmed = true;
          this.audio.playSfx("sfx_bloom", 0.55);
        } else {
          this.audio.playSfx("sfx_clump", 0.35);
          this.spawnFloatingText(leftX, panelY + spliceY - 24, "Earn 25 Trust in Blood Bank!", "#c81e37", 14);
          return;
        }
        this.refreshHudText();
        this.rebuildGreenhouseUI();
      });
      this.ghParentPanel.add(spliceBtn);
      const rightX = startX + leftW + 16 + rightW * 0.5;
      this.ghBenchPanel.setPosition(rightX, panelY);
      const rightBg = this.add.graphics();
      rightBg.fillStyle(16317948, 0.93);
      rightBg.lineStyle(2.5, 2120811, 1);
      rightBg.fillRoundedRect(-rightW / 2, -bodyH / 2, rightW, bodyH, 14);
      rightBg.strokeRoundedRect(-rightW / 2, -bodyH / 2, rightW, bodyH, 14);
      this.ghBenchPanel.add(rightBg);
      const benchTitle = this.add.text(0, -bodyH / 2 + (compact ? 16 : 20), "BREEDING BENCH & PUNNETT SQUARE", {
        fontFamily: FONT_FAMILY,
        fontSize: compact ? "13px" : "15px",
        fontStyle: "bold",
        color: "#11323f"
      }).setOrigin(0.5);
      this.ghBenchPanel.add(benchTitle);
      const previewOutcome = crossSnapdragons(this.parent1, this.parent2, this.geneSplicerArmed);
      const p1Meta = FLOWER_META[this.parent1];
      const p2Meta = FLOWER_META[this.parent2];
      const crossX = -rightW * 0.25;
      const crossY = -bodyH * 0.1;
      const pScale = compact ? 0.28 : 0.38;
      const p1Sprite = this.add.image(crossX - 48, crossY, "snapdragons_sheet", p1Meta.frame).setScale(pScale);
      const timesText = this.add.text(crossX, crossY, "\xD7", {
        fontFamily: FONT_FAMILY,
        fontSize: compact ? "22px" : "28px",
        fontStyle: "bold",
        color: "#1b4b5a"
      }).setOrigin(0.5);
      const p2Sprite = this.add.image(crossX + 48, crossY, "snapdragons_sheet", p2Meta.frame).setScale(pScale);
      const crossFormula = this.add.text(crossX, crossY + (compact ? 38 : 50), `${p1Meta.genotype}  \xD7  ${p2Meta.genotype}`, {
        fontFamily: FONT_FAMILY,
        fontSize: compact ? "13px" : "15px",
        fontStyle: "bold",
        color: "#175466"
      }).setOrigin(0.5);
      this.ghBenchPanel.add([p1Sprite, timesText, p2Sprite, crossFormula]);
      const punnettX = rightW * 0.19;
      const punnettY = -bodyH * 0.08;
      const cell = compact ? 38 : 48;
      const punnettG = this.add.graphics();
      for (let i = 0; i < 2; i++) {
        this.ghBenchPanel.add(
          this.add.text(punnettX - cell * 0.5 + i * cell, punnettY - cell - 12, p2Meta.alleles[i], {
            fontFamily: FONT_FAMILY,
            fontSize: compact ? "12px" : "14px",
            fontStyle: "bold",
            color: "#1b4b5a"
          }).setOrigin(0.5)
        );
        this.ghBenchPanel.add(
          this.add.text(punnettX - cell - 14, punnettY - cell * 0.5 + i * cell, p1Meta.alleles[i], {
            fontFamily: FONT_FAMILY,
            fontSize: compact ? "12px" : "14px",
            fontStyle: "bold",
            color: "#1b4b5a"
          }).setOrigin(0.5)
        );
      }
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const out = previewOutcome.punnett[r * 2 + c];
          const outMeta = FLOWER_META[out.variety];
          const cx = punnettX - cell + c * cell;
          const cy = punnettY - cell + r * cell;
          punnettG.fillStyle(outMeta.accentColor, 0.16);
          punnettG.lineStyle(2, 2120811, 1);
          punnettG.fillRect(cx, cy, cell, cell);
          punnettG.strokeRect(cx, cy, cell, cell);
          this.ghBenchPanel.add(
            this.add.text(cx + cell * 0.5, cy + cell * 0.5, out.genotype, {
              fontFamily: FONT_FAMILY,
              fontSize: compact ? "12px" : "14px",
              fontStyle: "bold",
              color: outMeta.hexColor
            }).setOrigin(0.5)
          );
        }
      }
      this.ghBenchPanel.add(punnettG);
      const ratioText = this.add.text(punnettX, punnettY + cell + (compact ? 14 : 18), previewOutcome.summary, {
        fontFamily: FONT_FAMILY,
        fontSize: compact ? "11px" : "12.5px",
        fontStyle: "bold",
        color: "#2e5d6b"
      }).setOrigin(0.5);
      this.ghBenchPanel.add(ratioText);
      if (this.lastHarvested) {
        const hMeta = FLOWER_META[this.lastHarvested];
        const harvTxt = this.add.text(crossX, crossY + (compact ? 56 : 72), `Last Bloom: ${hMeta.name} (${hMeta.genotype})`, {
          fontFamily: FONT_FAMILY,
          fontSize: compact ? "11px" : "12.5px",
          fontStyle: "bold",
          color: hMeta.hexColor
        }).setOrigin(0.5);
        this.ghBenchPanel.add(harvTxt);
      }
      const breedW = Math.min(260, rightW - 36);
      const breedH = compact ? 42 : 50;
      const breedY = bodyH / 2 - breedH * 0.5 - 12;
      const breedBtn = this.add.container(0, breedY);
      const breedBg = this.add.graphics();
      breedBg.fillStyle(1018487, 1);
      breedBg.lineStyle(2.5, 479815, 1);
      breedBg.fillRoundedRect(-breedW / 2, -breedH / 2, breedW, breedH, 10);
      breedBg.strokeRoundedRect(-breedW / 2, -breedH / 2, breedW, breedH, 10);
      const breedLbl = this.add.text(0, 0, this.geneSplicerArmed ? "SPLICE & BLOOM" : "CROSS & BLOOM", {
        fontFamily: FONT_FAMILY,
        fontSize: compact ? "15px" : "17px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      breedBtn.add([breedBg, breedLbl]);
      breedBtn.setInteractive(
        new import_phaser.default.Geom.Rectangle(-breedW / 2, -breedH / 2, breedW, breedH),
        import_phaser.default.Geom.Rectangle.Contains
      );
      breedBtn.on("pointerdown", () => {
        if (this.screen !== "playing" || this.paused) return;
        this.performSnapdragonCross(rightX, panelY);
      });
      this.ghBenchPanel.add(breedBtn);
    }
    performSnapdragonCross(fxX, fxY) {
      const outcome = crossSnapdragons(this.parent1, this.parent2, this.geneSplicerArmed);
      const result = outcome.chosen;
      const meta = FLOWER_META[result.variety];
      if (this.geneSplicerArmed) {
        this.geneSplicerArmed = false;
      }
      this.lastHarvested = result.variety;
      this.blooms++;
      if (result.variety === "pink" && !this.unlockedPinkSeed) {
        this.unlockedPinkSeed = true;
      }
      if (result.variety === "mutant") {
        this.mutants++;
      }
      this.audio.playSfx("sfx_bloom", 0.72);
      this.spawnBurstParticles(fxX, fxY - 20, meta.accentColor, 20);
      let pts = result.variety === "mutant" ? 220 : result.variety === "pink" ? 95 : 55;
      let trustGain = result.variety === "mutant" ? 20 : 8;
      if (result.variety === this.currentOrder.target) {
        pts += this.currentOrder.rewardScore;
        trustGain += this.currentOrder.rewardTrust;
        this.spawnFloatingText(
          fxX,
          fxY - 46,
          `ORDER COMPLETE! ${meta.name.toUpperCase()} (+${pts})`,
          meta.hexColor,
          19
        );
        this.currentOrderIndex = (this.currentOrderIndex + 1) % FLOWER_ORDERS.length;
        this.currentOrder = FLOWER_ORDERS[this.currentOrderIndex];
      } else {
        this.spawnFloatingText(
          fxX,
          fxY - 40,
          `BLOOMED: ${meta.name} (${result.genotype}) +${pts}`,
          meta.hexColor,
          17
        );
      }
      this.addScore(pts);
      this.trust += trustGain;
      this.refreshHudText();
      this.rebuildGreenhouseUI();
    }
    // ==================== FLASH DISASTERS ====================
    triggerDisaster(type) {
      this.disaster = type;
      if (type === "none") {
        this.disasterTimeLeft = 0;
        this.disasterBannerRoot.setVisible(false);
        this.ambulanceSprite.setVisible(false);
        this.flashlightImage.setVisible(false);
        this.applyLayout();
        return;
      }
      if (type === "ambulance_rush") {
        this.disasterTimeLeft = 18;
        this.ambulanceX = -80;
        this.ambulanceSprite.setVisible(true);
        this.audio.playSfx("sfx_siren", 0.55);
        const openIdx = this.patients.findIndex((p) => p === null);
        if (openIdx >= 0) this.spawnPatientInSlot(openIdx, true);
      } else if (type === "power_outage") {
        this.disasterTimeLeft = 15;
        this.ambulanceSprite.setVisible(false);
        this.audio.playSfx("sfx_click", 0.7);
        this.flashlightImage.setVisible(true);
        this.redrawFlashlight(this.pointerX, this.pointerY);
      } else if (type === "weed_outbreak") {
        this.disasterTimeLeft = 20;
        this.ambulanceSprite.setVisible(false);
        this.audio.playSfx("sfx_weed", 0.6);
        this.spawnRogueWeeds(3);
      }
      this.disasterBannerRoot.setVisible(true);
      this.updateDisasterBannerText();
      this.refreshHudText();
      this.applyLayout();
    }
    spawnRogueWeeds(count) {
      const spots = [
        { x: 0.24, y: 0.52 },
        { x: 0.52, y: 0.44 },
        { x: 0.74, y: 0.58 },
        { x: 0.38, y: 0.68 }
      ];
      for (let i = 0; i < count; i++) {
        if (this.weeds.length >= 4) break;
        const spot = spots[i % spots.length];
        const container = this.add.container(spot.x * this.viewW, spot.y * this.viewH);
        const pulse = this.add.circle(0, 0, 44, 10166998, 0.22);
        const sprite = this.add.image(0, 0, "rogue_weed").setScale(0.36);
        const tapLbl = this.add.text(0, 42, "TAP WEED!", {
          fontFamily: FONT_FAMILY,
          fontSize: "12px",
          fontStyle: "bold",
          color: "#ffffff",
          backgroundColor: "#7b1fa2",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5);
        container.add([pulse, sprite, tapLbl]);
        container.setInteractive(new import_phaser.default.Geom.Circle(0, 0, 52), import_phaser.default.Geom.Circle.Contains);
        const weedView = {
          id: this.nextEntityId++,
          container,
          sprite,
          pulse,
          normX: spot.x,
          normY: spot.y
        };
        container.on("pointerdown", () => {
          if (this.screen !== "playing" || this.paused) return;
          this.audio.playSfx("sfx_weed", 0.7);
          this.spawnBurstParticles(container.x, container.y, 10166998, 14);
          this.spawnFloatingText(container.x, container.y - 24, "WEED CLEARED! +60", "#7b1fa2", 16);
          this.addScore(60);
          this.trust += 5;
          container.destroy();
          this.weeds = this.weeds.filter((w) => w.id !== weedView.id);
          if (this.weeds.length === 0 && this.disaster === "weed_outbreak") {
            this.triggerDisaster("none");
          }
          this.refreshHudText();
        });
        this.weeds.push(weedView);
        this.ghWeedRoot.add(container);
      }
    }
    updateDisasterBannerText() {
      const secs = Math.ceil(this.disasterTimeLeft);
      if (this.disaster === "ambulance_rush") {
        this.disasterText.setText(`AMBULANCE RUSH! +50% BONUS \u2014 ${secs}s`);
      } else if (this.disaster === "power_outage") {
        this.disasterText.setText(`POWER OUTAGE \u2014 SWEEP FLASHLIGHT TO READ LABELS (${secs}s)`);
      } else if (this.disaster === "weed_outbreak") {
        this.disasterText.setText(
          `ROGUE WEED MUTATIONS IN GREENHOUSE! (${this.weeds.length} LEFT \u2014 ${secs}s)`
        );
      }
    }
    // ==================== UPDATE & SIMULATION ====================
    update(_time, delta) {
      if (this.screen !== "playing" || this.paused) return;
      const dt = Math.min(delta / 1e3, 0.1);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (this.screen !== "playing" || this.paused) return;
      this.elapsedPlayTime += dt;
      for (let i = 0; i < this.patients.length; i++) {
        const p = this.patients[i];
        if (!p) continue;
        p.data.timeRemaining -= dt;
        this.redrawPatientTimerBar(p);
        if (p.data.timeRemaining <= 0) {
          this.audio.playSfx("sfx_clump", 0.65);
          this.combo = 0;
          this.lives = Math.max(0, this.lives - 1);
          this.spawnFloatingText(p.container.x, p.container.y, "PATIENT TIMED OUT!", "#c81e37", 17);
          p.container.destroy();
          this.patients[i] = null;
          this.refreshHudText();
          if (this.lives <= 0) {
            this.triggerGameOver("An emergency patient waited too long for a compatible pack.");
            return;
          }
        }
      }
      const activeCount = this.patients.filter((p) => p !== null).length;
      const spawnInterval = this.disaster === "ambulance_rush" ? 3.8 : Math.max(4.5, 8.5 - this.wave * 0.55);
      this.patientSpawnTimer -= dt;
      if (activeCount === 0 || this.patientSpawnTimer <= 0 && activeCount < 3) {
        const freeSlot = this.patients.findIndex((p) => p === null);
        if (freeSlot >= 0) {
          this.spawnPatientInSlot(freeSlot, this.disaster === "ambulance_rush" && Math.random() < 0.45);
          this.patientSpawnTimer = spawnInterval;
        }
      }
      if (this.disaster !== "none") {
        this.disasterTimeLeft -= dt;
        this.updateDisasterBannerText();
        if (this.disaster === "ambulance_rush") {
          this.ambulanceX += dt * 130;
          if (this.ambulanceX > this.viewW + 100) this.ambulanceX = -100;
          this.ambulanceSprite.x = this.ambulanceX;
        }
        if (this.disaster === "power_outage") {
          if (Math.abs(this.pointerX - this.lastFlashDrawX) > 2 || Math.abs(this.pointerY - this.lastFlashDrawY) > 2) {
            this.lastFlashDrawX = this.pointerX;
            this.lastFlashDrawY = this.pointerY;
            this.redrawFlashlight(this.pointerX, this.pointerY);
          }
        }
        if (this.disasterTimeLeft <= 0) {
          if (this.disaster === "weed_outbreak" && this.weeds.length > 0) {
            for (const w of this.weeds) w.container.destroy();
            this.weeds = [];
          }
          this.triggerDisaster("none");
        }
      } else {
        this.nextDisasterTimer -= dt;
        if (this.nextDisasterTimer <= 0) {
          const order = ["ambulance_rush", "power_outage", "weed_outbreak"];
          const chosen = order[this.disasterCycleIndex % order.length];
          this.disasterCycleIndex++;
          this.nextDisasterTimer = 26;
          this.triggerDisaster(chosen);
        }
      }
    }
    addScore(pts) {
      this.score += pts;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        void saveBestScore(this.bestScore);
      }
    }
    triggerGameOver(reason) {
      this.screen = "gameover";
      this.paused = true;
      this.flashlightImage.setVisible(false);
      this.ui.showGameOver({
        score: this.score,
        bestScore: this.bestScore,
        transfusions: this.transfusions,
        blooms: this.blooms,
        mutants: this.mutants,
        reason
      });
    }
    // ==================== VISUAL EFFECTS ====================
    spawnBurstParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + Math.random() * 0.4;
        const dist = 30 + Math.random() * 65;
        const dot = this.add.circle(x, y, 4 + Math.random() * 4, color, 0.95);
        this.fxRoot.add(dot);
        this.tweens.add({
          targets: dot,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          alpha: 0,
          scale: 0.2,
          duration: 420 + Math.random() * 200,
          ease: "Cubic.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    spawnFloatingText(x, y, message, color, fontSize = 18) {
      const txt = this.add.text(x, y, message, {
        fontFamily: FONT_FAMILY,
        fontSize: `${fontSize}px`,
        fontStyle: "bold",
        color,
        stroke: "#ffffff",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.fxRoot.add(txt);
      this.tweens.add({
        targets: txt,
        y: y - 48,
        alpha: 0,
        duration: 1150,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    // ==================== RESPONSIVE LAYOUT ====================
    applyLayout() {
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 480 || w < 780;
      const hudH = compact ? 46 : 54;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.labBg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      this.greenhouseBg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      this.flashlightImage.setDisplaySize(w, h);
      this.hudBarBg.clear();
      this.hudBarBg.fillStyle(16186619, 0.96);
      this.hudBarBg.fillRect(0, 0, w, hudH);
      this.hudBarBg.lineStyle(2, 12245974, 1);
      this.hudBarBg.lineBetween(0, hudH, w, hudH);
      const cy = hudH * 0.5;
      const isBlood = this.station === "blood_bank";
      const tabW = compact ? 106 : 130;
      const tabH = compact ? 32 : 36;
      const leftPad = compact ? 16 : 20;
      this.tabBloodBtn.setPosition(leftPad + tabW * 0.5, cy);
      this.tabBloodBg.clear();
      this.tabBloodBg.fillStyle(isBlood ? 14100029 : 14938864, 1);
      this.tabBloodBg.lineStyle(2, isBlood ? 9375779 : 9091252, 1);
      this.tabBloodBg.fillRoundedRect(-tabW / 2, -tabH / 2, tabW, tabH, 8);
      this.tabBloodBg.strokeRoundedRect(-tabW / 2, -tabH / 2, tabW, tabH, 8);
      this.tabBloodLabel.setFontSize(compact ? "11.5px" : "13.5px").setColor(isBlood ? "#ffffff" : "#163d4a");
      this.tabGreenBtn.setPosition(leftPad + tabW + 8 + tabW * 0.5, cy);
      this.tabGreenBg.clear();
      const weedAlert = this.weeds.length > 0 && isBlood;
      this.tabGreenBg.fillStyle(!isBlood ? 1018487 : weedAlert ? 9315498 : 14938864, 1);
      this.tabGreenBg.lineStyle(2, !isBlood ? 479815 : weedAlert ? 16765286 : 9091252, 1);
      this.tabGreenBg.fillRoundedRect(-tabW / 2, -tabH / 2, tabW, tabH, 8);
      this.tabGreenBg.strokeRoundedRect(-tabW / 2, -tabH / 2, tabW, tabH, 8);
      this.tabGreenLabel.setFontSize(compact ? "11.5px" : "13.5px").setColor(!isBlood || weedAlert ? "#ffffff" : "#163d4a");
      const rightBtnW = compact ? 64 : 74;
      const rightBtnH = compact ? 30 : 34;
      this.muteBtn.setPosition(w - 14 - rightBtnW * 0.5, cy);
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(14938864, 1);
      this.muteBtnBg.lineStyle(2, 2120811, 1);
      this.muteBtnBg.fillRoundedRect(-rightBtnW / 2, -rightBtnH / 2, rightBtnW, rightBtnH, 8);
      this.muteBtnBg.strokeRoundedRect(-rightBtnW / 2, -rightBtnH / 2, rightBtnW, rightBtnH, 8);
      this.muteBtnLabel.setFontSize(compact ? "11px" : "12.5px");
      this.chartBtn.setPosition(w - 14 - rightBtnW - 8 - rightBtnW * 0.5, cy);
      this.chartBtnBg.clear();
      this.chartBtnBg.fillStyle(1788762, 1);
      this.chartBtnBg.lineStyle(2, 994616, 1);
      this.chartBtnBg.fillRoundedRect(-rightBtnW / 2, -rightBtnH / 2, rightBtnW, rightBtnH, 8);
      this.chartBtnBg.strokeRoundedRect(-rightBtnW / 2, -rightBtnH / 2, rightBtnW, rightBtnH, 8);
      const metricsLeft = leftPad + tabW * 2 + 20;
      const metricsRight = w - 14 - rightBtnW * 2 - 20;
      const metricsSpan = Math.max(180, metricsRight - metricsLeft);
      const fontSize = compact ? "12.5px" : "15px";
      this.scoreText.setPosition(metricsLeft + metricsSpan * 0.16, cy).setFontSize(fontSize);
      this.trustText.setPosition(metricsLeft + metricsSpan * 0.44, cy).setFontSize(fontSize);
      this.livesText.setPosition(metricsLeft + metricsSpan * 0.7, cy).setFontSize(compact ? "15px" : "18px");
      this.waveText.setPosition(metricsLeft + metricsSpan * 0.9, cy).setFontSize(fontSize);
      const bannerH = 32;
      this.disasterBannerRoot.setPosition(0, hudH + bannerH * 0.5);
      this.disasterBg.clear();
      const bannerColor = this.disaster === "power_outage" ? 1452342 : this.disaster === "weed_outbreak" ? 8069026 : 13114935;
      this.disasterBg.fillStyle(bannerColor, 0.95);
      this.disasterBg.fillRect(0, -bannerH / 2, w, bannerH);
      this.disasterText.setPosition(w * 0.5, 0).setFontSize(compact ? "12px" : "14px");
      for (let i = 0; i < this.patients.length; i++) {
        const p = this.patients[i];
        if (p) this.layoutPatientCard(p, i);
      }
      this.layoutDonorBags();
      this.counterHintText.setPosition(w * 0.5, h - (compact ? 14 : 18)).setFontSize(compact ? "11.5px" : "13.5px");
      for (const weed of this.weeds) {
        weed.container.setPosition(weed.normX * w, weed.normY * h);
      }
      this.rebuildGreenhouseUI();
    }
    layoutPatientCard(card, slotIndex) {
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 480 || w < 780;
      const hudH = compact ? 46 : 54;
      const topSafe = hudH + (this.disaster !== "none" ? 42 : 16);
      const gap = compact ? 10 : 18;
      const cardW = Math.min(310, Math.floor((w - 32 - gap * 2) / 3));
      const cardH = compact ? Math.min(138, h * 0.36) : Math.min(182, h * 0.3);
      card.cardW = cardW;
      card.cardH = cardH;
      const totalW = cardW * 3 + gap * 2;
      const startX = (w - totalW) * 0.5 + cardW * 0.5;
      const cx = startX + slotIndex * (cardW + gap);
      const cy = topSafe + cardH * 0.5 + (compact ? 4 : 12);
      card.container.setPosition(cx, cy);
      card.hitZone.setSize(cardW, cardH);
      card.bg.clear();
      card.bg.fillStyle(16383485, 0.96);
      card.bg.lineStyle(card.data.isTrauma ? 3.5 : 2.5, card.data.isTrauma ? 14100029 : 2120811, 1);
      card.bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
      card.bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
      const pScale = compact ? 0.13 : 0.18;
      card.portrait.setPosition(-cardW / 2 + (compact ? 36 : 48), -cardH * 0.02).setScale(pScale);
      const tx = -cardW / 2 + (compact ? 72 : 94);
      card.nameText.setPosition(tx, -cardH / 2 + (compact ? 18 : 24)).setFontSize(compact ? "13px" : "16px");
      card.traumaBadge.setPosition(tx, -cardH / 2 + (compact ? 36 : 45)).setFontSize(compact ? "9.5px" : "11px");
      const badgeW = compact ? 42 : 52;
      const badgeH = compact ? 32 : 40;
      const bx = cardW / 2 - badgeW * 0.5 - 10;
      const by = -cardH / 2 + badgeH * 0.5 + 10;
      card.typeBadgeBg.clear();
      card.typeBadgeBg.fillStyle(14100029, 1);
      card.typeBadgeBg.fillRoundedRect(bx - badgeW / 2, by - badgeH / 2, badgeW, badgeH, 8);
      card.typeText.setPosition(bx, by).setFontSize(compact ? "19px" : "24px");
      card.genoText.setPosition(tx, cardH * 0.04).setFontSize(compact ? "11.5px" : "13.5px");
      card.agAbText.setPosition(tx, cardH * 0.15).setFontSize(compact ? "10px" : "11.5px");
      this.redrawPatientTimerBar(card);
    }
    redrawPatientTimerBar(card) {
      const barW = card.cardW - 20;
      const barH = 8;
      const bx = -barW / 2;
      const by = card.cardH / 2 - 14;
      const pct = import_phaser.default.Math.Clamp(card.data.timeRemaining / card.data.maxTime, 0, 1);
      card.timerBarBg.clear();
      card.timerBarBg.fillStyle(14084582, 1);
      card.timerBarBg.fillRoundedRect(bx, by, barW, barH, 4);
      card.timerBarFill.clear();
      const fillColor = pct > 0.5 ? 1096065 : pct > 0.25 ? 16096779 : 14100029;
      card.timerBarFill.fillStyle(fillColor, 1);
      card.timerBarFill.fillRoundedRect(bx, by, Math.max(4, barW * pct), barH, 4);
    }
    layoutDonorBags() {
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 480 || w < 780;
      const count = this.donorBags.length;
      if (count === 0) return;
      const spacing = Math.min(compact ? 116 : 164, (w - 40) / count);
      const totalW = spacing * (count - 1);
      const startX = w * 0.5 - totalW * 0.5;
      const counterY = h * (compact ? 0.74 : 0.76);
      const bagSpriteScale = compact ? 0.34 : 0.46;
      for (let i = 0; i < count; i++) {
        const bag = this.donorBags[i];
        if (!bag) continue;
        bag.homeX = startX + i * spacing;
        bag.homeY = counterY;
        bag.sprite.setScale(bagSpriteScale);
        bag.shadow.setPosition(0, compact ? 42 : 58).setScale(compact ? 0.78 : 1);
        bag.typeText.setPosition(0, compact ? -4 : -6).setFontSize(compact ? "20px" : "26px");
        bag.genoText.setPosition(0, compact ? 12 : 16).setFontSize(compact ? "10px" : "12px");
        bag.agText.setPosition(0, compact ? 36 : 48).setFontSize(compact ? "10px" : "11px");
        if (!bag.isDragging) {
          bag.container.setPosition(
            bag.homeX,
            bag.data.id === this.selectedBagId ? bag.homeY - 12 : bag.homeY
          );
        }
      }
    }
    refreshHudText() {
      this.scoreText.setText(`SCORE ${this.score}`);
      this.trustText.setText(`TRUST ${this.trust}`);
      this.livesText.setText("\u2665 ".repeat(this.lives).trim() || "\u2014");
      this.waveText.setText(`WAVE ${this.wave}`);
      const weedTag = this.weeds.length > 0 ? ` (${this.weeds.length}!)` : "";
      this.tabGreenLabel.setText(`GREENHOUSE${weedTag}`);
    }
    // ==================== WINDOW.GAME HANDLE ====================
    getSnapshotState() {
      const selectedBag = this.donorBags.find((b) => b && b.data.id === this.selectedBagId);
      return {
        screen: this.screen,
        station: this.station,
        score: this.score,
        bestScore: this.bestScore,
        trust: this.trust,
        lives: this.lives,
        wave: this.wave,
        transfusions: this.transfusions,
        blooms: this.blooms,
        mutants: this.mutants,
        disaster: this.disaster,
        disasterTimeLeft: Number(this.disasterTimeLeft.toFixed(1)),
        activePatients: this.patients.filter((p) => p !== null).length,
        activeWeeds: this.weeds.length,
        player: {
          x: Math.round(this.pointerX),
          y: Math.round(this.pointerY),
          selectedBagType: selectedBag ? selectedBag.data.bloodType : null
        }
      };
    }
    registerWindowGameHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshotState();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        switchStation(station) {
          self.switchStation(station);
        },
        triggerDisaster(type) {
          self.triggerDisaster(type);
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
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#e9f5f3",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true
      },
      scene: [LabScene]
    };
    const game = new import_phaser2.default.Game(config);
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (ev) => {
        ev.preventDefault();
      });
    }
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVRGcklaUC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvTGFiU2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9nZW5ldGljcy50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IExhYlNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvTGFiU2NlbmUnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDEyMDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCB3aXRoIGZhbGxiYWNrIGZvbnQgaWYgbmVlZGVkXG4gICAgfVxuICB9XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZTlmNWYzJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgfSxcbiAgICBzY2VuZTogW0xhYlNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfVxufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBCTE9PRF9QUk9GSUxFUyxcbiAgQkxPT0RfVFlQRVMsXG4gIGNoZWNrVHJhbnNmdXNpb24sXG4gIGNyb3NzU25hcGRyYWdvbnMsXG4gIEZMT1dFUl9NRVRBLFxuICBGTE9XRVJfT1JERVJTLFxuICBQQVRJRU5UX05BTUVTLFxuICBwaWNrUmFuZG9tR2Vub3R5cGUsXG59IGZyb20gJy4uL2dlbmV0aWNzJztcbmltcG9ydCB7IGxvYWRCZXN0U2NvcmUsIHNhdmVCZXN0U2NvcmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBCbG9vZFR5cGUsXG4gIERpc2FzdGVyVHlwZSxcbiAgRG9ub3JCYWdEYXRhLFxuICBGbG93ZXJPcmRlcixcbiAgRmxvd2VyVmFyaWV0eSxcbiAgR2FtZUhhbmRsZVN0YXRlLFxuICBQYXRpZW50Q2FzZSxcbiAgU3RhdGlvbklkLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBVSUNvbnRyb2xsZXIgfSBmcm9tICcuLi91aSc7XG5cbmNvbnN0IEZPTlRfRkFNSUxZID0gJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuXG5pbnRlcmZhY2UgUGF0aWVudENhcmRWaWV3IHtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBoaWdobGlnaHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcG9ydHJhaXQ6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbmFtZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB0cmF1bWFCYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHR5cGVCYWRnZUJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHR5cGVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgZ2Vub1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBhZ0FiVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHRpbWVyQmFyQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgdGltZXJCYXJGaWxsOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBjYXJkVzogbnVtYmVyO1xuICBjYXJkSDogbnVtYmVyO1xuICBkYXRhOiBQYXRpZW50Q2FzZTtcbn1cblxuaW50ZXJmYWNlIERvbm9yQmFnVmlldyB7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc2hhZG93OiBQaGFzZXIuR2FtZU9iamVjdHMuRWxsaXBzZTtcbiAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdHlwZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBnZW5vVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGFnVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhvbWVYOiBudW1iZXI7XG4gIGhvbWVZOiBudW1iZXI7XG4gIGRhdGE6IERvbm9yQmFnRGF0YTtcbiAgaXNEcmFnZ2luZzogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIFdlZWRWaWV3IHtcbiAgaWQ6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHVsc2U6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIG5vcm1YOiBudW1iZXI7XG4gIG5vcm1ZOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYXVkaW8hOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgdWkhOiBVSUNvbnRyb2xsZXI7XG5cbiAgLy8gR2FtZSBTdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHN0YXRpb246IFN0YXRpb25JZCA9ICdibG9vZF9iYW5rJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcbiAgcHJpdmF0ZSB0cnVzdCA9IDIwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSB3YXZlID0gMTtcbiAgcHJpdmF0ZSBjb21ibyA9IDA7XG4gIHByaXZhdGUgdHJhbnNmdXNpb25zID0gMDtcbiAgcHJpdmF0ZSBibG9vbXMgPSAwO1xuICBwcml2YXRlIG11dGFudHMgPSAwO1xuICBwcml2YXRlIGVsYXBzZWRQbGF5VGltZSA9IDA7XG5cbiAgLy8gRGlzYXN0ZXIgU3RhdGVcbiAgcHJpdmF0ZSBkaXNhc3RlcjogRGlzYXN0ZXJUeXBlID0gJ25vbmUnO1xuICBwcml2YXRlIGRpc2FzdGVyVGltZUxlZnQgPSAwO1xuICBwcml2YXRlIG5leHREaXNhc3RlclRpbWVyID0gMjQ7XG4gIHByaXZhdGUgZGlzYXN0ZXJDeWNsZUluZGV4ID0gMDtcblxuICAvLyBCbG9vZCBCYW5rIEVudGl0aWVzXG4gIHByaXZhdGUgbmV4dEVudGl0eUlkID0gMTtcbiAgcHJpdmF0ZSBwYXRpZW50czogKFBhdGllbnRDYXJkVmlldyB8IG51bGwpW10gPSBbbnVsbCwgbnVsbCwgbnVsbF07XG4gIHByaXZhdGUgZG9ub3JCYWdzOiBEb25vckJhZ1ZpZXdbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkQmFnSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBhdGllbnRTcGF3blRpbWVyID0gMi4wO1xuXG4gIC8vIEdyZWVuaG91c2UgRW50aXRpZXNcbiAgcHJpdmF0ZSBwYXJlbnQxOiBGbG93ZXJWYXJpZXR5ID0gJ3JlZCc7XG4gIHByaXZhdGUgcGFyZW50MjogRmxvd2VyVmFyaWV0eSA9ICd3aGl0ZSc7XG4gIHByaXZhdGUgdW5sb2NrZWRQaW5rU2VlZCA9IGZhbHNlO1xuICBwcml2YXRlIGdlbmVTcGxpY2VyQXJtZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjdXJyZW50T3JkZXJJbmRleCA9IDA7XG4gIHByaXZhdGUgY3VycmVudE9yZGVyOiBGbG93ZXJPcmRlciA9IEZMT1dFUl9PUkRFUlNbMF07XG4gIHByaXZhdGUgbGFzdEhhcnZlc3RlZDogRmxvd2VyVmFyaWV0eSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdlZWRzOiBXZWVkVmlld1tdID0gW107XG5cbiAgLy8gVmlzdWFsIExheWVyc1xuICBwcml2YXRlIGxhYkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdyZWVuaG91c2VCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBibG9vZEJhbmtSb290ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBncmVlbmhvdXNlUm9vdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkUm9vdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZGlzYXN0ZXJCYW5uZXJSb290ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBmeFJvb3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIEhVRCBFbGVtZW50c1xuICBwcml2YXRlIGh1ZEJhckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRhYkJsb29kQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0YWJCbG9vZEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRhYkJsb29kTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0YWJHcmVlbkJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGFiR3JlZW5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0YWJHcmVlbkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHJ1c3RUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGl2ZXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgd2F2ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjaGFydEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY2hhcnRCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtdXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbXV0ZUJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gRGlzYXN0ZXIgQmFubmVyIEVsZW1lbnRzXG4gIHByaXZhdGUgZGlzYXN0ZXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkaXNhc3RlclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhbWJ1bGFuY2VTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYW1idWxhbmNlWCA9IC0xMDA7XG5cbiAgLy8gRmxhc2hsaWdodCBCbGFja291dCBPdmVybGF5XG4gIHByaXZhdGUgZmxhc2hsaWdodEltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGZsYXNobGlnaHRDYW52YXNUZXghOiBQaGFzZXIuVGV4dHVyZXMuQ2FudmFzVGV4dHVyZTtcbiAgcHJpdmF0ZSBwb2ludGVyWCA9IDY0MDtcbiAgcHJpdmF0ZSBwb2ludGVyWSA9IDM2MDtcbiAgcHJpdmF0ZSBsYXN0Rmxhc2hEcmF3WCA9IC05OTk7XG4gIHByaXZhdGUgbGFzdEZsYXNoRHJhd1kgPSAtOTk5O1xuXG4gIC8vIEdyZWVuaG91c2UgVUkgQ29udGFpbmVycyAocmVidWlsdCBvbiBsYXlvdXQvc3RhdGUgdXBkYXRlKVxuICBwcml2YXRlIGdoT3JkZXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnaE9yZGVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdoT3JkZXJTdWJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZ2hQYXJlbnRQYW5lbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZ2hCZW5jaFBhbmVsITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBnaFdlZWRSb290ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBCbG9vZCBiYW5rIGd1aWRhbmNlIHByb21wdFxuICBwcml2YXRlIGNvdW50ZXJIaW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIExheW91dCBjYWNoZVxuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyITogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTGFiU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0aW9uID0gJ2Jsb29kX2JhbmsnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMudHJ1c3QgPSAyMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLndhdmUgPSAxO1xuICAgIHRoaXMuY29tYm8gPSAwO1xuICAgIHRoaXMudHJhbnNmdXNpb25zID0gMDtcbiAgICB0aGlzLmJsb29tcyA9IDA7XG4gICAgdGhpcy5tdXRhbnRzID0gMDtcbiAgICB0aGlzLmVsYXBzZWRQbGF5VGltZSA9IDA7XG4gICAgdGhpcy5kaXNhc3RlciA9ICdub25lJztcbiAgICB0aGlzLmRpc2FzdGVyVGltZUxlZnQgPSAwO1xuICAgIHRoaXMubmV4dERpc2FzdGVyVGltZXIgPSAyNDtcbiAgICB0aGlzLmRpc2FzdGVyQ3ljbGVJbmRleCA9IDA7XG4gICAgdGhpcy5wYXRpZW50cyA9IFtudWxsLCBudWxsLCBudWxsXTtcbiAgICB0aGlzLmRvbm9yQmFncyA9IFtdO1xuICAgIHRoaXMuc2VsZWN0ZWRCYWdJZCA9IG51bGw7XG4gICAgdGhpcy5wYXRpZW50U3Bhd25UaW1lciA9IDEuODtcbiAgICB0aGlzLnBhcmVudDEgPSAncmVkJztcbiAgICB0aGlzLnBhcmVudDIgPSAnd2hpdGUnO1xuICAgIHRoaXMudW5sb2NrZWRQaW5rU2VlZCA9IGZhbHNlO1xuICAgIHRoaXMuZ2VuZVNwbGljZXJBcm1lZCA9IGZhbHNlO1xuICAgIHRoaXMuY3VycmVudE9yZGVySW5kZXggPSAwO1xuICAgIHRoaXMuY3VycmVudE9yZGVyID0gRkxPV0VSX09SREVSU1swXTtcbiAgICB0aGlzLmxhc3RIYXJ2ZXN0ZWQgPSBudWxsO1xuICAgIHRoaXMud2VlZHMgPSBbXTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbGFiX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9sYWJfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdncmVlbmhvdXNlX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9ncmVlbmhvdXNlX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmxvb2RfYmFnJywgJ2Fzc2V0cy9zcHJpdGVzL2Jsb29kX2JhZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JvZ3VlX3dlZWQnLCAnYXNzZXRzL3Nwcml0ZXMvcm9ndWVfd2VlZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FtYnVsYW5jZScsICdhc3NldHMvc3ByaXRlcy9hbWJ1bGFuY2UucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3BhdGllbnRzX3NoZWV0JywgJ2Fzc2V0cy9zcHJpdGVzL3BhdGllbnRzX3NoZWV0XzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnc25hcGRyYWdvbnNfc2hlZXQnLCAnYXNzZXRzL3Nwcml0ZXMvc25hcGRyYWdvbnNfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2xhYl9iZ20nLCAnYXNzZXRzL2F1ZGlvL2xhYl9iZ20ubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfcGlja3VwJywgJ2Fzc2V0cy9hdWRpby9zZnhfcGlja3VwLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2Ryb3AnLCAnYXNzZXRzL2F1ZGlvL3NmeF9kcm9wLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3RyYW5zZnVzZScsICdhc3NldHMvYXVkaW8vc2Z4X3RyYW5zZnVzZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9jbHVtcCcsICdhc3NldHMvYXVkaW8vc2Z4X2NsdW1wLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2Jsb29tJywgJ2Fzc2V0cy9hdWRpby9zZnhfYmxvb20ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfd2VlZCcsICdhc3NldHMvYXVkaW8vc2Z4X3dlZWQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY2xpY2snLCAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zaXJlbicsICdhc3NldHMvYXVkaW8vc2Z4X3NpcmVuLndhdicpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gdGhpcy5zY2FsZS53aWR0aCB8fCB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwO1xuICAgIHRoaXMudmlld0ggPSB0aGlzLnNjYWxlLmhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwO1xuICAgIHRoaXMucG9pbnRlclggPSB0aGlzLnZpZXdXICogMC41O1xuICAgIHRoaXMucG9pbnRlclkgPSB0aGlzLnZpZXdIICogMC41O1xuXG4gICAgdGhpcy5hdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIodGhpcyk7XG5cbiAgICB2b2lkIGxvYWRCZXN0U2NvcmUoKS50aGVuKCh2YWwpID0+IHtcbiAgICAgIGlmICh2YWwgPiB0aGlzLmJlc3RTY29yZSkgdGhpcy5iZXN0U2NvcmUgPSB2YWw7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kc1xuICAgIHRoaXMubGFiQmcgPSB0aGlzLmFkZC5pbWFnZSh0aGlzLnZpZXdXICogMC41LCB0aGlzLnZpZXdIICogMC41LCAnbGFiX2JnJykuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5ncmVlbmhvdXNlQmcgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHRoaXMudmlld1cgKiAwLjUsIHRoaXMudmlld0ggKiAwLjUsICdncmVlbmhvdXNlX2JnJylcbiAgICAgIC5zZXREZXB0aCgwKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gU3RhdGlvbiBjb250YWluZXJzXG4gICAgdGhpcy5ibG9vZEJhbmtSb290ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmdyZWVuaG91c2VSb290ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmZ4Um9vdCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzNSk7XG5cbiAgICAvLyBGbGFzaGxpZ2h0IGJsYWNrb3V0IG92ZXJsYXkgKGFib3ZlIHN0YXRpb25zLCBiZWxvdyBIVUQpXG4gICAgdGhpcy5pbml0Rmxhc2hsaWdodFRleHR1cmUoKTtcbiAgICB0aGlzLmZsYXNobGlnaHRJbWFnZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2ZsYXNobGlnaHRfbWFzaycpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoNDUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBEaXNhc3RlciBCYW5uZXIgKGRlcHRoIDUwKVxuICAgIHRoaXMuYnVpbGREaXNhc3RlckJhbm5lcigpO1xuXG4gICAgLy8gVG9wIEhVRCAoZGVwdGggNjApXG4gICAgdGhpcy5idWlsZEh1ZCgpO1xuXG4gICAgLy8gQmxvb2QgQmFuayBjb3VudGVyIGhpbnRcbiAgICB0aGlzLmNvdW50ZXJIaW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRHJhZyBvciB0YXAgYSBydWJ5IGRvbm9yIGJhZywgdGhlbiB0YXAgYSBjb21wYXRpYmxlIHBhdGllbnQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMTMzYTQ3JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyNDQsMjUyLDI1MCwwLjg4KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTIsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5ibG9vZEJhbmtSb290LmFkZCh0aGlzLmNvdW50ZXJIaW50VGV4dCk7XG5cbiAgICAvLyBHcmVlbmhvdXNlIHN1Yi1jb250YWluZXJzXG4gICAgdGhpcy5naE9yZGVyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZ2hPcmRlclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMxMTMyM2YnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuZ2hPcmRlclN1YlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzJlNWQ2YicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5naFBhcmVudFBhbmVsID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuZ2hCZW5jaFBhbmVsID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuZ2hXZWVkUm9vdCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmdyZWVuaG91c2VSb290LmFkZChbXG4gICAgICB0aGlzLmdoT3JkZXJCZyxcbiAgICAgIHRoaXMuZ2hPcmRlclRleHQsXG4gICAgICB0aGlzLmdoT3JkZXJTdWJUZXh0LFxuICAgICAgdGhpcy5naFBhcmVudFBhbmVsLFxuICAgICAgdGhpcy5naEJlbmNoUGFuZWwsXG4gICAgICB0aGlzLmdoV2VlZFJvb3QsXG4gICAgXSk7XG5cbiAgICAvLyBQb3B1bGF0ZSBpbml0aWFsIGxpdmUgc2NlbmUgYmVoaW5kIHRoZSB0aXRsZSBvdmVybGF5XG4gICAgdGhpcy5pbml0RG9ub3JCYWdzKCk7XG4gICAgdGhpcy5zcGF3blBhdGllbnRJblNsb3QoMCwgZmFsc2UpO1xuICAgIHRoaXMuc3Bhd25QYXRpZW50SW5TbG90KDEsIGZhbHNlKTtcbiAgICB0aGlzLnJlYnVpbGRHcmVlbmhvdXNlVUkoKTtcblxuICAgIC8vIFdpcmUgcG9pbnRlciB0cmFja2luZyBmb3IgZmxhc2hsaWdodCArIGRyYWctYW5kLWRyb3BcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyWCA9IHBvaW50ZXIueDtcbiAgICAgIHRoaXMucG9pbnRlclkgPSBwb2ludGVyLnk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlclggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLnBvaW50ZXJZID0gcG9pbnRlci55O1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIChUYWIgLyAxIC8gMiAvIEMgLyBNKVxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLU9ORScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLnN3aXRjaFN0YXRpb24oJ2Jsb29kX2JhbmsnKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1UV08nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5zd2l0Y2hTdGF0aW9uKCdncmVlbmhvdXNlJyk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tVEFCJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zd2l0Y2hTdGF0aW9uKHRoaXMuc3RhdGlvbiA9PT0gJ2Jsb29kX2JhbmsnID8gJ2dyZWVuaG91c2UnIDogJ2Jsb29kX2JhbmsnKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1DJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy51aS5zZXRDaGFydE9wZW4oIXRoaXMudWkuaXNDaGFydE9wZW4oKSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tTScsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG5MYWJlbC5zZXRUZXh0KG11dGVkID8gJ1NGWDogT0ZGJyA6ICdTRlg6IE9OJyk7XG4gICAgfSk7XG5cbiAgICAvLyBEaWVnZXRpYyBIVE1MIFVJIENvbnRyb2xsZXJcbiAgICB0aGlzLnVpID0gbmV3IFVJQ29udHJvbGxlcih7XG4gICAgICBvblN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0U2hpZnQoKSxcbiAgICAgIG9uUmVzdGFydDogKCkgPT4gdGhpcy5yZXN0YXJ0U2hpZnQoKSxcbiAgICAgIG9uQ2hhcnRUb2dnbGU6IChvcGVuKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gb3BlbjtcbiAgICAgIH0sXG4gICAgfSk7XG4gICAgdGhpcy51aS5zaG93VGl0bGUoKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLnZpZXdXID0gZ2FtZVNpemUud2lkdGg7XG4gICAgICB0aGlzLnZpZXdIID0gZ2FtZVNpemUuaGVpZ2h0O1xuICAgICAgdGhpcy5hcHBseUxheW91dCgpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgdGhpcy5hdWRpby5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgdGhpcy5yZWZyZXNoSHVkVGV4dCgpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGluaXRGbGFzaGxpZ2h0VGV4dHVyZSgpOiB2b2lkIHtcbiAgICBjb25zdCB0ZXhXID0gMzIwO1xuICAgIGNvbnN0IHRleEggPSAxODA7XG4gICAgaWYgKHRoaXMudGV4dHVyZXMuZXhpc3RzKCdmbGFzaGxpZ2h0X21hc2snKSkge1xuICAgICAgdGhpcy5mbGFzaGxpZ2h0Q2FudmFzVGV4ID0gdGhpcy50ZXh0dXJlcy5nZXQoJ2ZsYXNobGlnaHRfbWFzaycpIGFzIFBoYXNlci5UZXh0dXJlcy5DYW52YXNUZXh0dXJlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZsYXNobGlnaHRDYW52YXNUZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnZmxhc2hsaWdodF9tYXNrJywgdGV4VywgdGV4SCkhO1xuICAgIH1cbiAgICB0aGlzLnJlZHJhd0ZsYXNobGlnaHQodGhpcy52aWV3VyAqIDAuNSwgdGhpcy52aWV3SCAqIDAuNSk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0ZsYXNobGlnaHQocHg6IG51bWJlciwgcHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHRleCA9IHRoaXMuZmxhc2hsaWdodENhbnZhc1RleDtcbiAgICBpZiAoIXRleCkgcmV0dXJuO1xuICAgIGNvbnN0IGN3ID0gdGV4LndpZHRoO1xuICAgIGNvbnN0IGNoID0gdGV4LmhlaWdodDtcbiAgICBjb25zdCBjdHggPSB0ZXguZ2V0Q29udGV4dCgpO1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgY3csIGNoKTtcblxuICAgIC8vIERlZXAgcG93ZXItb3V0YWdlIGRhcmtuZXNzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDYsIDE1LCAyNCwgMC45MyknO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCBjdywgY2gpO1xuXG4gICAgLy8gUmFkaWFsIGZsYXNobGlnaHQgY29uZSBjZW50ZXJlZCBhdCBjdXJzb3IvdG91Y2hcbiAgICBjb25zdCBneCA9IChweCAvIE1hdGgubWF4KDEsIHRoaXMudmlld1cpKSAqIGN3O1xuICAgIGNvbnN0IGd5ID0gKHB5IC8gTWF0aC5tYXgoMSwgdGhpcy52aWV3SCkpICogY2g7XG4gICAgY29uc3QgcmFkaXVzID0gTWF0aC5tYXgoY3csIGNoKSAqIDAuMjQ7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnZGVzdGluYXRpb24tb3V0JztcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGd4LCBneSwgcmFkaXVzICogMC4xMiwgZ3gsIGd5LCByYWRpdXMpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDAsIDAsIDAsIDEpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41OCwgJ3JnYmEoMCwgMCwgMCwgMC45MiknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLCAwLCAwLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGd4LCBneSwgcmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gV2FybSBzdWJ0bGUgZmxhc2hsaWdodCByaW0gdGludFxuICAgIGNvbnN0IHJpbSA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChneCwgZ3ksIHJhZGl1cyAqIDAuNCwgZ3gsIGd5LCByYWRpdXMgKiAxLjA1KTtcbiAgICByaW0uYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjQ0LCAxOTYsIDAuMDgpJyk7XG4gICAgcmltLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDI0NCwgMTk2LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSByaW07XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoZ3gsIGd5LCByYWRpdXMgKiAxLjA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIHRleC5yZWZyZXNoKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkUm9vdCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2MCk7XG4gICAgdGhpcy5odWRCYXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5odWRSb290LmFkZCh0aGlzLmh1ZEJhckJnKTtcblxuICAgIC8vIFN0YXRpb24gU3dpdGNoZXI6IEJsb29kIEJhbmtcbiAgICB0aGlzLnRhYkJsb29kQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMudGFiQmxvb2RCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50YWJCbG9vZExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdCTE9PRCBCQU5LJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudGFiQmxvb2RCdG4uYWRkKFt0aGlzLnRhYkJsb29kQmcsIHRoaXMudGFiQmxvb2RMYWJlbF0pO1xuICAgIHRoaXMudGFiQmxvb2RCdG4uc2V0SW50ZXJhY3RpdmUoXG4gICAgICBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC02NiwgLTE4LCAxMzIsIDM2KSxcbiAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWluc1xuICAgICk7XG4gICAgdGhpcy50YWJCbG9vZEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5zd2l0Y2hTdGF0aW9uKCdibG9vZF9iYW5rJyk7XG4gICAgfSk7XG5cbiAgICAvLyBTdGF0aW9uIFN3aXRjaGVyOiBHcmVlbmhvdXNlXG4gICAgdGhpcy50YWJHcmVlbkJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnRhYkdyZWVuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudGFiR3JlZW5MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnR1JFRU5IT1VTRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMxMTMyM2YnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnRhYkdyZWVuQnRuLmFkZChbdGhpcy50YWJHcmVlbkJnLCB0aGlzLnRhYkdyZWVuTGFiZWxdKTtcbiAgICB0aGlzLnRhYkdyZWVuQnRuLnNldEludGVyYWN0aXZlKFxuICAgICAgbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtNzAsIC0xOCwgMTQwLCAzNiksXG4gICAgICBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnNcbiAgICApO1xuICAgIHRoaXMudGFiR3JlZW5CdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuc3dpdGNoU3RhdGlvbignZ3JlZW5ob3VzZScpO1xuICAgIH0pO1xuXG4gICAgLy8gTWV0cmljc1xuICAgIGNvbnN0IG1ldHJpY1N0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzExMzIzZicsXG4gICAgfTtcbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NDT1JFIDAnLCBtZXRyaWNTdHlsZSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy50cnVzdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1RSVVNUIDIwJywgeyAuLi5tZXRyaWNTdHlsZSwgY29sb3I6ICcjMGU2YjVlJyB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubGl2ZXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTI2NjUgXHUyNjY1IFx1MjY2NScsIHsgLi4ubWV0cmljU3R5bGUsIGNvbG9yOiAnI2Q3MjYzZCcsIGZvbnRTaXplOiAnMThweCcgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLndhdmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdXQVZFIDEnLCB7IC4uLm1ldHJpY1N0eWxlLCBjb2xvcjogJyMyYjU4NjgnIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBDaGFydCBCdXR0b25cbiAgICB0aGlzLmNoYXJ0QnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuY2hhcnRCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgY2hhcnRMYmwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NIQVJUJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuY2hhcnRCdG4uYWRkKFt0aGlzLmNoYXJ0QnRuQmcsIGNoYXJ0TGJsXSk7XG4gICAgdGhpcy5jaGFydEJ0bi5zZXRJbnRlcmFjdGl2ZShcbiAgICAgIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTM4LCAtMTcsIDc2LCAzNCksXG4gICAgICBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnNcbiAgICApO1xuICAgIHRoaXMuY2hhcnRCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfY2xpY2snLCAwLjQ1KTtcbiAgICAgICAgdGhpcy51aS5zZXRDaGFydE9wZW4oIXRoaXMudWkuaXNDaGFydE9wZW4oKSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBNdXRlIEJ1dHRvblxuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLm11dGVCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tdXRlQnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NGWDogT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMTEzMjNmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZChbdGhpcy5tdXRlQnRuQmcsIHRoaXMubXV0ZUJ0bkxhYmVsXSk7XG4gICAgdGhpcy5tdXRlQnRuLnNldEludGVyYWN0aXZlKFxuICAgICAgbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtNDAsIC0xNywgODAsIDM0KSxcbiAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWluc1xuICAgICk7XG4gICAgdGhpcy5tdXRlQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG5MYWJlbC5zZXRUZXh0KG11dGVkID8gJ1NGWDogT0ZGJyA6ICdTRlg6IE9OJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZFJvb3QuYWRkKFtcbiAgICAgIHRoaXMudGFiQmxvb2RCdG4sXG4gICAgICB0aGlzLnRhYkdyZWVuQnRuLFxuICAgICAgdGhpcy5zY29yZVRleHQsXG4gICAgICB0aGlzLnRydXN0VGV4dCxcbiAgICAgIHRoaXMubGl2ZXNUZXh0LFxuICAgICAgdGhpcy53YXZlVGV4dCxcbiAgICAgIHRoaXMuY2hhcnRCdG4sXG4gICAgICB0aGlzLm11dGVCdG4sXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRGlzYXN0ZXJCYW5uZXIoKTogdm9pZCB7XG4gICAgdGhpcy5kaXNhc3RlckJhbm5lclJvb3QgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTApLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZGlzYXN0ZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kaXNhc3RlclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmFtYnVsYW5jZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoLTEyMCwgMCwgJ2FtYnVsYW5jZScpXG4gICAgICAuc2V0U2NhbGUoMC4xNilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuZGlzYXN0ZXJCYW5uZXJSb290LmFkZChbdGhpcy5kaXNhc3RlckJnLCB0aGlzLmFtYnVsYW5jZVNwcml0ZSwgdGhpcy5kaXNhc3RlclRleHRdKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFNoaWZ0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9jbGljaycsIDAuNSk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnJlZnJlc2hIdWRUZXh0KCk7XG4gIH1cblxuICBwdWJsaWMgcmVzdGFydFNoaWZ0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9jbGljaycsIDAuNSk7XG5cbiAgICAvLyBDbGVhciBleGlzdGluZyBwYXRpZW50cyAmIHdlZWRzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnBhdGllbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLnBhdGllbnRzW2ldPy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgICAgdGhpcy5wYXRpZW50c1tpXSA9IG51bGw7XG4gICAgfVxuICAgIGZvciAoY29uc3QgYmFnIG9mIHRoaXMuZG9ub3JCYWdzKSB7XG4gICAgICBiYWcuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5kb25vckJhZ3MgPSBbXTtcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy53ZWVkcykge1xuICAgICAgdy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLndlZWRzID0gW107XG5cbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnRydXN0ID0gMjA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy53YXZlID0gMTtcbiAgICB0aGlzLmNvbWJvID0gMDtcbiAgICB0aGlzLnRyYW5zZnVzaW9ucyA9IDA7XG4gICAgdGhpcy5ibG9vbXMgPSAwO1xuICAgIHRoaXMubXV0YW50cyA9IDA7XG4gICAgdGhpcy5lbGFwc2VkUGxheVRpbWUgPSAwO1xuICAgIHRoaXMuZGlzYXN0ZXIgPSAnbm9uZSc7XG4gICAgdGhpcy5kaXNhc3RlclRpbWVMZWZ0ID0gMDtcbiAgICB0aGlzLm5leHREaXNhc3RlclRpbWVyID0gMjQ7XG4gICAgdGhpcy5kaXNhc3RlckN5Y2xlSW5kZXggPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWRCYWdJZCA9IG51bGw7XG4gICAgdGhpcy5wYXRpZW50U3Bhd25UaW1lciA9IDIuMDtcbiAgICB0aGlzLnBhcmVudDEgPSAncmVkJztcbiAgICB0aGlzLnBhcmVudDIgPSAnd2hpdGUnO1xuICAgIHRoaXMudW5sb2NrZWRQaW5rU2VlZCA9IGZhbHNlO1xuICAgIHRoaXMuZ2VuZVNwbGljZXJBcm1lZCA9IGZhbHNlO1xuICAgIHRoaXMuY3VycmVudE9yZGVySW5kZXggPSAwO1xuICAgIHRoaXMuY3VycmVudE9yZGVyID0gRkxPV0VSX09SREVSU1swXTtcbiAgICB0aGlzLmxhc3RIYXJ2ZXN0ZWQgPSBudWxsO1xuICAgIHRoaXMuZmxhc2hsaWdodEltYWdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZGlzYXN0ZXJCYW5uZXJSb290LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudWkuaGlkZUNsdW1wQmFubmVyKCk7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3dpdGNoU3RhdGlvbignYmxvb2RfYmFuaycpO1xuXG4gICAgdGhpcy5pbml0RG9ub3JCYWdzKCk7XG4gICAgdGhpcy5zcGF3blBhdGllbnRJblNsb3QoMCwgZmFsc2UpO1xuICAgIHRoaXMuc3Bhd25QYXRpZW50SW5TbG90KDEsIGZhbHNlKTtcbiAgICB0aGlzLnJlYnVpbGRHcmVlbmhvdXNlVUkoKTtcbiAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgdGhpcy5yZWZyZXNoSHVkVGV4dCgpO1xuICB9XG5cbiAgcHVibGljIHN3aXRjaFN0YXRpb24odGFyZ2V0OiBTdGF0aW9uSWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0aW9uID09PSB0YXJnZXQpIHJldHVybjtcbiAgICB0aGlzLnN0YXRpb24gPSB0YXJnZXQ7XG4gICAgdGhpcy5zZWxlY3RlZEJhZ0lkID0gbnVsbDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9jbGljaycsIDAuNCk7XG5cbiAgICBjb25zdCBpc0Jsb29kID0gdGFyZ2V0ID09PSAnYmxvb2RfYmFuayc7XG4gICAgdGhpcy5sYWJCZy5zZXRWaXNpYmxlKGlzQmxvb2QpO1xuICAgIHRoaXMuYmxvb2RCYW5rUm9vdC5zZXRWaXNpYmxlKGlzQmxvb2QpO1xuICAgIHRoaXMuZ3JlZW5ob3VzZUJnLnNldFZpc2libGUoIWlzQmxvb2QpO1xuICAgIHRoaXMuZ3JlZW5ob3VzZVJvb3Quc2V0VmlzaWJsZSghaXNCbG9vZCk7XG5cbiAgICB0aGlzLnVwZGF0ZUJhZ1NlbGVjdGlvblZpc3VhbHMoKTtcbiAgICB0aGlzLnJlZnJlc2hIdWRUZXh0KCk7XG4gICAgdGhpcy5hcHBseUxheW91dCgpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gQkxPT0QgQkFOSyBMT0dJQyA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgaW5pdERvbm9yQmFncygpOiB2b2lkIHtcbiAgICBjb25zdCBpbml0aWFsVHlwZXM6IEJsb29kVHlwZVtdID0gWydBJywgJ0InLCAnQUInLCAnTyddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICB0aGlzLmNyZWF0ZURvbm9yQmFnKGksIGluaXRpYWxUeXBlc1tpXSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVEb25vckJhZyhzbG90SW5kZXg6IG51bWJlciwgZm9yY2VkVHlwZT86IEJsb29kVHlwZSk6IHZvaWQge1xuICAgIGNvbnN0IHR5cGUgPSBmb3JjZWRUeXBlID8/IHRoaXMucGlja1NtYXJ0RG9ub3JUeXBlKCk7XG4gICAgY29uc3QgZ2Vub3R5cGUgPSBwaWNrUmFuZG9tR2Vub3R5cGUodHlwZSk7XG4gICAgY29uc3QgZGF0YTogRG9ub3JCYWdEYXRhID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dEVudGl0eUlkKyssXG4gICAgICBzbG90SW5kZXgsXG4gICAgICBibG9vZFR5cGU6IHR5cGUsXG4gICAgICBnZW5vdHlwZSxcbiAgICB9O1xuXG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IHNoYWRvdyA9IHRoaXMuYWRkLmVsbGlwc2UoMCwgNTYsIDc0LCAxOCwgMHgwYjI1MzAsIDAuMjIpO1xuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIC8vIGJsb29kX2JhZy5wbmcgaXMgMjU2eDUxMjsgb3BhcXVlIHBvdWNoIGlzIHk9MTg4Li40NjQsIGxhYmVsIGNlbnRlciB+IHk9MzM2XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Jsb29kX2JhZycpLnNldE9yaWdpbigwLjUsIDAuNjUpO1xuXG4gICAgY29uc3QgdHlwZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTQsIHR5cGUsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNiODEzMmEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGdlbm9UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDE3LCBnZW5vdHlwZSwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzE5M2I0NycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYWdTaG9ydCA9XG4gICAgICB0eXBlID09PSAnTycgPyAnTm8gQWcnIDogdHlwZSA9PT0gJ0FCJyA/ICdBZzogQSAmIEInIDogYEFnOiAke3R5cGV9YDtcbiAgICBjb25zdCBhZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgNDgsIGFnU2hvcnQsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWI0YjVhJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29udGFpbmVyLmFkZChbc2hhZG93LCByaW5nLCBzcHJpdGUsIHR5cGVUZXh0LCBnZW5vVGV4dCwgYWdUZXh0XSk7XG4gICAgY29udGFpbmVyLnNldFNpemUoOTYsIDEyOCk7XG4gICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgZHJhZ2dhYmxlOiB0cnVlLCB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgY29uc3QgdmlldzogRG9ub3JCYWdWaWV3ID0ge1xuICAgICAgY29udGFpbmVyLFxuICAgICAgc2hhZG93LFxuICAgICAgcmluZyxcbiAgICAgIHNwcml0ZSxcbiAgICAgIHR5cGVUZXh0LFxuICAgICAgZ2Vub1RleHQsXG4gICAgICBhZ1RleHQsXG4gICAgICBob21lWDogMCxcbiAgICAgIGhvbWVZOiAwLFxuICAgICAgZGF0YSxcbiAgICAgIGlzRHJhZ2dpbmc6IGZhbHNlLFxuICAgIH07XG5cbiAgICBsZXQgZHJhZ01vdmVkID0gZmFsc2U7XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIGRyYWdNb3ZlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfcGlja3VwJywgMC41KTtcbiAgICAgIHRoaXMuYmxvb2RCYW5rUm9vdC5icmluZ1RvVG9wKGNvbnRhaW5lcik7XG4gICAgfSk7XG5cbiAgICBjb250YWluZXIub24oJ2RyYWdzdGFydCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICB2aWV3LmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5zZWxlY3RlZEJhZ0lkID0gdmlldy5kYXRhLmlkO1xuICAgICAgdGhpcy51cGRhdGVCYWdTZWxlY3Rpb25WaXN1YWxzKCk7XG4gICAgICBjb250YWluZXIuc2V0U2NhbGUoMS4wOCk7XG4gICAgfSk7XG5cbiAgICBjb250YWluZXIub24oJ2RyYWcnLCAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBkcmFnWDogbnVtYmVyLCBkcmFnWTogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oZHJhZ1gsIGRyYWdZLCB2aWV3LmhvbWVYLCB2aWV3LmhvbWVZKSA+IDEwKSB7XG4gICAgICAgIGRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICBjb250YWluZXIueCA9IGRyYWdYO1xuICAgICAgY29udGFpbmVyLnkgPSBkcmFnWTtcbiAgICAgIHRoaXMucG9pbnRlclggPSBkcmFnWDtcbiAgICAgIHRoaXMucG9pbnRlclkgPSBkcmFnWTtcbiAgICAgIHRoaXMuaGlnaGxpZ2h0SG92ZXJlZFBhdGllbnQoZHJhZ1gsIGRyYWdZKTtcbiAgICB9KTtcblxuICAgIGNvbnRhaW5lci5vbignZHJhZ2VuZCcsICgpID0+IHtcbiAgICAgIHZpZXcuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgdGhpcy5jbGVhclBhdGllbnRIaWdobGlnaHRzKCk7XG5cbiAgICAgIGlmIChkcmFnTW92ZWQpIHtcbiAgICAgICAgY29uc3QgaGl0UGF0aWVudCA9IHRoaXMuZmluZFBhdGllbnRBdChjb250YWluZXIueCwgY29udGFpbmVyLnkpO1xuICAgICAgICBpZiAoaGl0UGF0aWVudCkge1xuICAgICAgICAgIHRoaXMuYXR0ZW1wdFRyYW5zZnVzaW9uKHZpZXcsIGhpdFBhdGllbnQpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbmFwIGJhY2sgdG8gY291bnRlclxuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9kcm9wJywgMC40KTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBjb250YWluZXIsXG4gICAgICAgICAgeDogdmlldy5ob21lWCxcbiAgICAgICAgICB5OiB2aWV3LmhvbWVZLFxuICAgICAgICAgIHNjYWxlOiAxLFxuICAgICAgICAgIGR1cmF0aW9uOiAxNjAsXG4gICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gVHJlYXQgYXMgdGFwL2NsaWNrIHRvZ2dsZSBzZWxlY3Rpb25cbiAgICAgICAgY29udGFpbmVyLnNldFBvc2l0aW9uKHZpZXcuaG9tZVgsIHZpZXcuaG9tZVkpO1xuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZEJhZ0lkID09PSB2aWV3LmRhdGEuaWQpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkQmFnSWQgPSB2aWV3LmRhdGEuaWQ7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZEJhZ0lkID0gdmlldy5kYXRhLmlkO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMudXBkYXRlQmFnU2VsZWN0aW9uVmlzdWFscygpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5kb25vckJhZ3Nbc2xvdEluZGV4XSA9IHZpZXc7XG4gICAgdGhpcy5ibG9vZEJhbmtSb290LmFkZChjb250YWluZXIpO1xuICB9XG5cbiAgcHJpdmF0ZSBwaWNrU21hcnREb25vclR5cGUoKTogQmxvb2RUeXBlIHtcbiAgICAvLyBFbnN1cmUgYXQgbGVhc3Qgb25lIGFjdGl2ZSBwYXRpZW50J3MgZXhhY3Qgb3IgY29tcGF0aWJsZSB0eXBlIGlzIHJlcHJlc2VudGVkXG4gICAgY29uc3QgYWN0aXZlVHlwZXMgPSB0aGlzLnBhdGllbnRzXG4gICAgICAuZmlsdGVyKChwKTogcCBpcyBQYXRpZW50Q2FyZFZpZXcgPT4gcCAhPT0gbnVsbClcbiAgICAgIC5tYXAoKHApID0+IHAuZGF0YS5ibG9vZFR5cGUpO1xuXG4gICAgaWYgKGFjdGl2ZVR5cGVzLmxlbmd0aCA+IDAgJiYgTWF0aC5yYW5kb20oKSA8IDAuNTUpIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGFjdGl2ZVR5cGVzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGFjdGl2ZVR5cGVzLmxlbmd0aCldO1xuICAgICAgLy8gMzUlIGNoYW5jZSB0byBvZmZlciB1bml2ZXJzYWwgTyBvciBleGFjdCBtYXRjaFxuICAgICAgcmV0dXJuIE1hdGgucmFuZG9tKCkgPCAwLjM1ID8gJ08nIDogdGFyZ2V0O1xuICAgIH1cbiAgICByZXR1cm4gQkxPT0RfVFlQRVNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogQkxPT0RfVFlQRVMubGVuZ3RoKV07XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJhZ1NlbGVjdGlvblZpc3VhbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiYWcgb2YgdGhpcy5kb25vckJhZ3MpIHtcbiAgICAgIGlmICghYmFnKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gYmFnLmRhdGEuaWQgPT09IHRoaXMuc2VsZWN0ZWRCYWdJZDtcbiAgICAgIGJhZy5yaW5nLmNsZWFyKCk7XG4gICAgICBpZiAoc2VsZWN0ZWQpIHtcbiAgICAgICAgYmFnLnJpbmcubGluZVN0eWxlKDQsIDB4MGVhNWE0LCAwLjk1KTtcbiAgICAgICAgYmFnLnJpbmcuc3Ryb2tlUm91bmRlZFJlY3QoLTQ2LCAtNTQsIDkyLCAxMTQsIDE0KTtcbiAgICAgICAgaWYgKCFiYWcuaXNEcmFnZ2luZykge1xuICAgICAgICAgIGJhZy5jb250YWluZXIuc2V0UG9zaXRpb24oYmFnLmhvbWVYLCBiYWcuaG9tZVkgLSAxMik7XG4gICAgICAgICAgYmFnLmNvbnRhaW5lci5zZXRTY2FsZSgxLjA2KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICghYmFnLmlzRHJhZ2dpbmcpIHtcbiAgICAgICAgYmFnLmNvbnRhaW5lci5zZXRQb3NpdGlvbihiYWcuaG9tZVgsIGJhZy5ob21lWSk7XG4gICAgICAgIGJhZy5jb250YWluZXIuc2V0U2NhbGUoMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBhdGllbnRJblNsb3Qoc2xvdEluZGV4OiBudW1iZXIsIGZvcmNlVHJhdW1hOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF0aWVudHNbc2xvdEluZGV4XSkgcmV0dXJuO1xuXG4gICAgY29uc3QgYmxvb2RUeXBlID0gQkxPT0RfVFlQRVNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogQkxPT0RfVFlQRVMubGVuZ3RoKV07XG4gICAgY29uc3QgZ2Vub3R5cGUgPSBwaWNrUmFuZG9tR2Vub3R5cGUoYmxvb2RUeXBlKTtcbiAgICBjb25zdCBpc1RyYXVtYSA9IGZvcmNlVHJhdW1hIHx8ICh0aGlzLndhdmUgPj0gMiAmJiBNYXRoLnJhbmRvbSgpIDwgMC4yMik7XG4gICAgY29uc3QgYmFzZVRpbWUgPSBpc1RyYXVtYSA/IDIwIDogTWF0aC5tYXgoMjIsIDM0IC0gdGhpcy53YXZlICogMS40KTtcbiAgICBjb25zdCBydXNoRmFjdG9yID0gdGhpcy5kaXNhc3RlciA9PT0gJ2FtYnVsYW5jZV9ydXNoJyA/IDAuODIgOiAxLjA7XG4gICAgY29uc3QgbWF4VGltZSA9IE1hdGgucm91bmQoYmFzZVRpbWUgKiBydXNoRmFjdG9yKTtcblxuICAgIGNvbnN0IGRhdGE6IFBhdGllbnRDYXNlID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dEVudGl0eUlkKyssXG4gICAgICBzbG90SW5kZXgsXG4gICAgICBuYW1lOiBQQVRJRU5UX05BTUVTW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIFBBVElFTlRfTkFNRVMubGVuZ3RoKV0sXG4gICAgICBwb3J0cmFpdEZyYW1lOiBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiA0KSxcbiAgICAgIGJsb29kVHlwZSxcbiAgICAgIGdlbm90eXBlLFxuICAgICAgaXNUcmF1bWEsXG4gICAgICB0aW1lUmVtYWluaW5nOiBtYXhUaW1lLFxuICAgICAgbWF4VGltZSxcbiAgICB9O1xuXG4gICAgY29uc3QgcHJvZmlsZSA9IEJMT09EX1BST0ZJTEVTW2Jsb29kVHlwZV07XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBoaWdobGlnaHQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgY29uc3QgcG9ydHJhaXQgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdwYXRpZW50c19zaGVldCcsIGRhdGEucG9ydHJhaXRGcmFtZSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjcyKTtcblxuICAgIGNvbnN0IG5hbWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGRhdGEubmFtZSwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzExMzIzZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgY29uc3QgdHJhdW1hQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgaXNUcmF1bWEgPyAnVVJHRU5UIFRSQVVNQScgOiAnU1RBQkxFIElOVEFLRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogaXNUcmF1bWEgPyAnI2ZmZmZmZicgOiAnIzE4NmE2MicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogaXNUcmF1bWEgPyAnI2Q3MjYzZCcgOiAnI2RmZjVmMScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIGNvbnN0IHR5cGVCYWRnZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCB0eXBlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBibG9vZFR5cGUsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGdlbm9UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGBHZW5vdHlwZTogJHtnZW5vdHlwZX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMTg0YjVjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICBjb25zdCBhZ0FiVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBgUkJDOiAke3Byb2ZpbGUuYW50aWdlbkxhYmVsfVxcblBsYXNtYTogJHtwcm9maWxlLmFudGlib2R5TGFiZWx9YCwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcxMS41cHgnLFxuICAgICAgICBjb2xvcjogJyMzNDU4NjYnLFxuICAgICAgICBsaW5lU3BhY2luZzogMixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgY29uc3QgdGltZXJCYXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgdGltZXJCYXJGaWxsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAyMjAsIDE1MCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgY29udGFpbmVyLmFkZChbXG4gICAgICBiZyxcbiAgICAgIGhpZ2hsaWdodCxcbiAgICAgIHBvcnRyYWl0LFxuICAgICAgbmFtZVRleHQsXG4gICAgICB0cmF1bWFCYWRnZSxcbiAgICAgIHR5cGVCYWRnZUJnLFxuICAgICAgdHlwZVRleHQsXG4gICAgICBnZW5vVGV4dCxcbiAgICAgIGFnQWJUZXh0LFxuICAgICAgdGltZXJCYXJCZyxcbiAgICAgIHRpbWVyQmFyRmlsbCxcbiAgICAgIGhpdFpvbmUsXG4gICAgXSk7XG5cbiAgICBjb25zdCBjYXJkVmlldzogUGF0aWVudENhcmRWaWV3ID0ge1xuICAgICAgY29udGFpbmVyLFxuICAgICAgYmcsXG4gICAgICBoaWdobGlnaHQsXG4gICAgICBwb3J0cmFpdCxcbiAgICAgIG5hbWVUZXh0LFxuICAgICAgdHJhdW1hQmFkZ2UsXG4gICAgICB0eXBlQmFkZ2VCZyxcbiAgICAgIHR5cGVUZXh0LFxuICAgICAgZ2Vub1RleHQsXG4gICAgICBhZ0FiVGV4dCxcbiAgICAgIHRpbWVyQmFyQmcsXG4gICAgICB0aW1lckJhckZpbGwsXG4gICAgICBoaXRab25lLFxuICAgICAgY2FyZFc6IDI2MCxcbiAgICAgIGNhcmRIOiAxNTYsXG4gICAgICBkYXRhLFxuICAgIH07XG5cbiAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZEJhZ0lkICE9PSBudWxsKSB7XG4gICAgICAgIGNvbnN0IGJhZyA9IHRoaXMuZG9ub3JCYWdzLmZpbmQoKGIpID0+IGIgJiYgYi5kYXRhLmlkID09PSB0aGlzLnNlbGVjdGVkQmFnSWQpO1xuICAgICAgICBpZiAoYmFnKSB7XG4gICAgICAgICAgdGhpcy5hdHRlbXB0VHJhbnNmdXNpb24oYmFnLCBjYXJkVmlldyk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEdlbnRsZSBudWRnZSBhbmltYXRpb24gaWYgbm8gYmFnIHNlbGVjdGVkXG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogY29udGFpbmVyLFxuICAgICAgICAgIHNjYWxlOiAxLjAzLFxuICAgICAgICAgIGR1cmF0aW9uOiA4MCxcbiAgICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMucGF0aWVudHNbc2xvdEluZGV4XSA9IGNhcmRWaWV3O1xuICAgIHRoaXMuYmxvb2RCYW5rUm9vdC5hZGQoY29udGFpbmVyKTtcbiAgICB0aGlzLmxheW91dFBhdGllbnRDYXJkKGNhcmRWaWV3LCBzbG90SW5kZXgpO1xuXG4gICAgLy8gUG9wLWluIGFuaW1hdGlvblxuICAgIGNvbnRhaW5lci5zZXRTY2FsZSgwLjg2KTtcbiAgICBjb250YWluZXIuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGNvbnRhaW5lcixcbiAgICAgIHNjYWxlOiAxLFxuICAgICAgYWxwaGE6IDEsXG4gICAgICBkdXJhdGlvbjogMjIwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmRQYXRpZW50QXQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBQYXRpZW50Q2FyZFZpZXcgfCBudWxsIHtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXRpZW50cykge1xuICAgICAgaWYgKCFwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGhhbGZXID0gcC5jYXJkVyAqIDAuNTI7XG4gICAgICBjb25zdCBoYWxmSCA9IHAuY2FyZEggKiAwLjU1O1xuICAgICAgaWYgKFxuICAgICAgICB4ID49IHAuY29udGFpbmVyLnggLSBoYWxmVyAmJlxuICAgICAgICB4IDw9IHAuY29udGFpbmVyLnggKyBoYWxmVyAmJlxuICAgICAgICB5ID49IHAuY29udGFpbmVyLnkgLSBoYWxmSCAmJlxuICAgICAgICB5IDw9IHAuY29udGFpbmVyLnkgKyBoYWxmSFxuICAgICAgKSB7XG4gICAgICAgIHJldHVybiBwO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgaGlnaGxpZ2h0SG92ZXJlZFBhdGllbnQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXRpZW50cykge1xuICAgICAgaWYgKCFwKSBjb250aW51ZTtcbiAgICAgIHAuaGlnaGxpZ2h0LmNsZWFyKCk7XG4gICAgICBjb25zdCBoYWxmVyA9IHAuY2FyZFcgKiAwLjUyO1xuICAgICAgY29uc3QgaGFsZkggPSBwLmNhcmRIICogMC41NTtcbiAgICAgIGNvbnN0IG92ZXIgPVxuICAgICAgICB4ID49IHAuY29udGFpbmVyLnggLSBoYWxmVyAmJlxuICAgICAgICB4IDw9IHAuY29udGFpbmVyLnggKyBoYWxmVyAmJlxuICAgICAgICB5ID49IHAuY29udGFpbmVyLnkgLSBoYWxmSCAmJlxuICAgICAgICB5IDw9IHAuY29udGFpbmVyLnkgKyBoYWxmSDtcbiAgICAgIGlmIChvdmVyKSB7XG4gICAgICAgIHAuaGlnaGxpZ2h0LmxpbmVTdHlsZSg0LCAweDBlYTVhNCwgMSk7XG4gICAgICAgIHAuaGlnaGxpZ2h0LnN0cm9rZVJvdW5kZWRSZWN0KC1wLmNhcmRXIC8gMiAtIDIsIC1wLmNhcmRIIC8gMiAtIDIsIHAuY2FyZFcgKyA0LCBwLmNhcmRIICsgNCwgMTQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJQYXRpZW50SGlnaGxpZ2h0cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXRpZW50cykge1xuICAgICAgcD8uaGlnaGxpZ2h0LmNsZWFyKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhdHRlbXB0VHJhbnNmdXNpb24oYmFnOiBEb25vckJhZ1ZpZXcsIHBhdGllbnQ6IFBhdGllbnRDYXJkVmlldyk6IHZvaWQge1xuICAgIGNvbnN0IHJlc3VsdCA9IGNoZWNrVHJhbnNmdXNpb24oYmFnLmRhdGEuYmxvb2RUeXBlLCBwYXRpZW50LmRhdGEuYmxvb2RUeXBlKTtcbiAgICBjb25zdCBweCA9IHBhdGllbnQuY29udGFpbmVyLng7XG4gICAgY29uc3QgcHkgPSBwYXRpZW50LmNvbnRhaW5lci55O1xuXG4gICAgdGhpcy5zZWxlY3RlZEJhZ0lkID0gbnVsbDtcblxuICAgIGlmIChyZXN1bHQuc2FmZSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfdHJhbnNmdXNlJywgMC43KTtcbiAgICAgIHRoaXMuY29tYm8rKztcbiAgICAgIHRoaXMudHJhbnNmdXNpb25zKys7XG5cbiAgICAgIGNvbnN0IGJhc2VQdHMgPSBwYXRpZW50LmRhdGEuaXNUcmF1bWEgPyAxNjAgOiAxMDA7XG4gICAgICBjb25zdCBydXNoQm9udXMgPSB0aGlzLmRpc2FzdGVyID09PSAnYW1idWxhbmNlX3J1c2gnID8gMS41IDogMS4wO1xuICAgICAgY29uc3QgY29tYm9Cb251cyA9IE1hdGgubWluKDgwLCAodGhpcy5jb21ibyAtIDEpICogMTUpO1xuICAgICAgY29uc3QgZWFybmVkU2NvcmUgPSBNYXRoLnJvdW5kKChiYXNlUHRzICsgY29tYm9Cb251cykgKiBydXNoQm9udXMpO1xuICAgICAgY29uc3QgZWFybmVkVHJ1c3QgPSBwYXRpZW50LmRhdGEuaXNUcmF1bWEgPyAyNSA6IDE1O1xuXG4gICAgICB0aGlzLmFkZFNjb3JlKGVhcm5lZFNjb3JlKTtcbiAgICAgIHRoaXMudHJ1c3QgKz0gZWFybmVkVHJ1c3Q7XG5cbiAgICAgIC8vIEFkdmFuY2Ugd2F2ZSBldmVyeSA1IHNhZmUgdHJhbnNmdXNpb25zXG4gICAgICBjb25zdCBuZXh0V2F2ZSA9IE1hdGguZmxvb3IodGhpcy50cmFuc2Z1c2lvbnMgLyA1KSArIDE7XG4gICAgICBpZiAobmV4dFdhdmUgPiB0aGlzLndhdmUpIHtcbiAgICAgICAgdGhpcy53YXZlID0gbmV4dFdhdmU7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy52aWV3VyAqIDAuNSwgdGhpcy52aWV3SCAqIDAuMjIsIGBTSElGVCBXQVZFICR7dGhpcy53YXZlfSFgLCAnIzBlNmI1ZScsIDI0KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5zcGF3bkJ1cnN0UGFydGljbGVzKHB4LCBweSwgMHgxMGI5ODEsIDE2KTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocHgsIHB5IC0gMjQsIGArJHtlYXJuZWRTY29yZX0gUFRTICArJHtlYXJuZWRUcnVzdH0gVFJVU1RgLCAnIzBiN2E2OCcsIDE4KTtcbiAgICAgIGlmIChiYWcuZGF0YS5ibG9vZFR5cGUgPT09ICdPJyAmJiBwYXRpZW50LmRhdGEuYmxvb2RUeXBlICE9PSAnTycpIHtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChweCwgcHkgKyA0LCAnVW5pdmVyc2FsIERvbm9yIE8gKGlpKSEnLCAnIzE4NGI1YycsIDEzKTtcbiAgICAgIH0gZWxzZSBpZiAocGF0aWVudC5kYXRhLmJsb29kVHlwZSA9PT0gJ0FCJyAmJiBiYWcuZGF0YS5ibG9vZFR5cGUgIT09ICdBQicpIHtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChweCwgcHkgKyA0LCAnVW5pdmVyc2FsIFJlY2lwaWVudCBBQiAoSVx1MUQyQ0lcdTFEMkUpIScsICcjMTg0YjVjJywgMTMpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgcGF0aWVudCAmIHJlcGxhY2UgZG9ub3IgYmFnXG4gICAgICBjb25zdCBwU2xvdCA9IHBhdGllbnQuZGF0YS5zbG90SW5kZXg7XG4gICAgICBjb25zdCBiU2xvdCA9IGJhZy5kYXRhLnNsb3RJbmRleDtcbiAgICAgIHBhdGllbnQuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMucGF0aWVudHNbcFNsb3RdID0gbnVsbDtcblxuICAgICAgYmFnLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICB0aGlzLmNyZWF0ZURvbm9yQmFnKGJTbG90KTtcbiAgICAgIHRoaXMubGF5b3V0RG9ub3JCYWdzKCk7XG5cbiAgICAgIC8vIEVuc3VyZSBncmVlbmhvdXNlIFVJIHJlZmxlY3RzIHVwZGF0ZWQgdHJ1c3RcbiAgICAgIHRoaXMucmVidWlsZEdyZWVuaG91c2VVSSgpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkVGV4dCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBJTkNPTVBBVElCTEUgVFJBTlNGVVNJT04gLT4gQU5USUJPRFkgQ0xVTVBJTkcgKEFHR0xVVElOQVRJT04pIVxuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfY2x1bXAnLCAwLjgpO1xuICAgICAgdGhpcy5jb21ibyA9IDA7XG4gICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuXG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyNjAsIDAuMDEpO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0UGFydGljbGVzKHB4LCBweSwgMHhkNzI2M2QsIDIyKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocHgsIHB5IC0gMjAsICdDTFVNUElORyEgQUdHTFVUSU5BVElPTiEnLCAnI2M4MWUzNycsIDE5KTtcblxuICAgICAgLy8gRmxhc2ggcGF0aWVudCBjYXJkIGNyaW1zb24gYnJpZWZseVxuICAgICAgcGF0aWVudC5wb3J0cmFpdC5zZXRUaW50KDB4ZmY0ZDZkKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDI2MCwgKCkgPT4ge1xuICAgICAgICBpZiAocGF0aWVudC5wb3J0cmFpdCAmJiBwYXRpZW50LnBvcnRyYWl0LmFjdGl2ZSkge1xuICAgICAgICAgIHBhdGllbnQucG9ydHJhaXQuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnVpLnNob3dDbHVtcFdhcm5pbmcoXG4gICAgICAgIGBBTlRJQk9EWSBDTFVNUElORzogRG9ub3IgJHtiYWcuZGF0YS5ibG9vZFR5cGV9IFx1MjE5MiBSZWNpcGllbnQgJHtwYXRpZW50LmRhdGEuYmxvb2RUeXBlfWAsXG4gICAgICAgIHJlc3VsdC5yZWFzb25cbiAgICAgICk7XG5cbiAgICAgIC8vIFNuYXAgYmFnIGJhY2sgdG8gY291bnRlclxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogYmFnLmNvbnRhaW5lcixcbiAgICAgICAgeDogYmFnLmhvbWVYLFxuICAgICAgICB5OiBiYWcuaG9tZVksXG4gICAgICAgIHNjYWxlOiAxLFxuICAgICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy51cGRhdGVCYWdTZWxlY3Rpb25WaXN1YWxzKCk7XG4gICAgICB0aGlzLnJlZnJlc2hIdWRUZXh0KCk7XG5cbiAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ0luY29tcGF0aWJsZSB0cmFuc2Z1c2lvbnMgY2F1c2VkIGNyaXRpY2FsIGFnZ2x1dGluYXRpb24uJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gR1JFRU5IT1VTRSBMT0dJQyA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgcmVidWlsZEdyZWVuaG91c2VVSSgpOiB2b2lkIHtcbiAgICB0aGlzLmdoUGFyZW50UGFuZWwucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMuZ2hCZW5jaFBhbmVsLnJlbW92ZUFsbCh0cnVlKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IGggPSB0aGlzLnZpZXdIO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3ODA7XG4gICAgY29uc3QgaHVkSCA9IGNvbXBhY3QgPyA0NiA6IDU0O1xuICAgIGNvbnN0IHRvcE9mZnNldCA9IGh1ZEggKyAodGhpcy5kaXNhc3RlciAhPT0gJ25vbmUnID8gMzggOiAxMCk7XG5cbiAgICAvLyBBY3RpdmUgT3JkZXIgQmFubmVyXG4gICAgY29uc3Qgb3JkZXJXID0gTWF0aC5taW4odyAtIDI4LCA3MjApO1xuICAgIGNvbnN0IG9yZGVySCA9IGNvbXBhY3QgPyA0MiA6IDUyO1xuICAgIGNvbnN0IG9yZGVyWCA9IHcgKiAwLjU7XG4gICAgY29uc3Qgb3JkZXJZID0gdG9wT2Zmc2V0ICsgb3JkZXJIICogMC41O1xuXG4gICAgdGhpcy5naE9yZGVyQmcuY2xlYXIoKTtcbiAgICB0aGlzLmdoT3JkZXJCZy5maWxsU3R5bGUoMHhmNmZjZmIsIDAuOTQpO1xuICAgIHRoaXMuZ2hPcmRlckJnLmxpbmVTdHlsZSgyLjUsIDB4MWI2YjYzLCAxKTtcbiAgICB0aGlzLmdoT3JkZXJCZy5maWxsUm91bmRlZFJlY3Qob3JkZXJYIC0gb3JkZXJXIC8gMiwgb3JkZXJZIC0gb3JkZXJIIC8gMiwgb3JkZXJXLCBvcmRlckgsIDEyKTtcbiAgICB0aGlzLmdoT3JkZXJCZy5zdHJva2VSb3VuZGVkUmVjdChvcmRlclggLSBvcmRlclcgLyAyLCBvcmRlclkgLSBvcmRlckggLyAyLCBvcmRlclcsIG9yZGVySCwgMTIpO1xuXG4gICAgdGhpcy5naE9yZGVyVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKG9yZGVyWCwgb3JkZXJZIC0gKGNvbXBhY3QgPyA3IDogOSkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4JylcbiAgICAgIC5zZXRUZXh0KGBPUkRFUjogJHt0aGlzLmN1cnJlbnRPcmRlci5sYWJlbH0gICgrJHt0aGlzLmN1cnJlbnRPcmRlci5yZXdhcmRTY29yZX0gUFRTLCArJHt0aGlzLmN1cnJlbnRPcmRlci5yZXdhcmRUcnVzdH0gVFJVU1QpYCk7XG4gICAgdGhpcy5naE9yZGVyU3ViVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKG9yZGVyWCwgb3JkZXJZICsgKGNvbXBhY3QgPyAxMCA6IDEyKSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKVxuICAgICAgLnNldFRleHQodGhpcy5jdXJyZW50T3JkZXIuZ2Vub3R5cGVIaW50KTtcblxuICAgIGNvbnN0IGJvZHlUb3AgPSBvcmRlclkgKyBvcmRlckggKiAwLjUgKyAoY29tcGFjdCA/IDggOiAxNik7XG4gICAgY29uc3QgbWF4UGFuZWxIID0gY29tcGFjdCA/IDI1MCA6IDM0MDtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxODAsIGggLSBib2R5VG9wIC0gMTYpO1xuICAgIGNvbnN0IGJvZHlIID0gTWF0aC5taW4obWF4UGFuZWxILCBhdmFpbEgpO1xuICAgIGNvbnN0IGxlZnRXID0gTWF0aC5taW4odyAqIDAuMzcsIDM3MCk7XG4gICAgY29uc3QgcmlnaHRXID0gTWF0aC5taW4odyAqIDAuNTYsIDU2MCk7XG4gICAgY29uc3QgdG90YWxXID0gbGVmdFcgKyByaWdodFcgKyAxNjtcbiAgICBjb25zdCBzdGFydFggPSAodyAtIHRvdGFsVykgKiAwLjU7XG5cbiAgICAvLyAtLS0tIExFRlQgUEFORUw6IFNFRUQgQkFOSyAmIEdFTkUgU1BMSUNFUiAtLS0tXG4gICAgY29uc3QgbGVmdFggPSBzdGFydFggKyBsZWZ0VyAqIDAuNTtcbiAgICBjb25zdCBwYW5lbFkgPSBib2R5VG9wICsgYXZhaWxIICogMC41O1xuXG4gICAgY29uc3QgbGVmdEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBsZWZ0QmcuZmlsbFN0eWxlKDB4ZjhmZGZjLCAwLjkzKTtcbiAgICBsZWZ0QmcubGluZVN0eWxlKDIuNSwgMHgyMDVjNmIsIDEpO1xuICAgIGxlZnRCZy5maWxsUm91bmRlZFJlY3QoLWxlZnRXIC8gMiwgLWJvZHlIIC8gMiwgbGVmdFcsIGJvZHlILCAxNCk7XG4gICAgbGVmdEJnLnN0cm9rZVJvdW5kZWRSZWN0KC1sZWZ0VyAvIDIsIC1ib2R5SCAvIDIsIGxlZnRXLCBib2R5SCwgMTQpO1xuICAgIHRoaXMuZ2hQYXJlbnRQYW5lbC5zZXRQb3NpdGlvbihsZWZ0WCwgcGFuZWxZKTtcbiAgICB0aGlzLmdoUGFyZW50UGFuZWwuYWRkKGxlZnRCZyk7XG5cbiAgICBjb25zdCBzZWVkVGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLWJvZHlIIC8gMiArIChjb21wYWN0ID8gMTYgOiAyMCksICdQQVJFTlQgU0VFRCBCQU5LJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMxMTMyM2YnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmdoUGFyZW50UGFuZWwuYWRkKHNlZWRUaXRsZSk7XG5cbiAgICBjb25zdCB2YXJpZXRpZXM6IEZsb3dlclZhcmlldHlbXSA9IFsncmVkJywgJ3doaXRlJywgJ3BpbmsnXTtcbiAgICBjb25zdCBidG5HYXAgPSA4O1xuICAgIGNvbnN0IHNlZWRCdG5XID0gKGxlZnRXIC0gMjQgLSBidG5HYXAgKiAyKSAvIDM7XG4gICAgY29uc3Qgc2VlZEJ0bkggPSBjb21wYWN0ID8gTWF0aC5taW4oOTYsIGJvZHlIICogMC40NCkgOiBNYXRoLm1pbigxMzAsIGJvZHlIICogMC40NCk7XG4gICAgY29uc3Qgc2VlZFJvd1kgPSAtYm9keUggKiAwLjEyO1xuXG4gICAgdmFyaWV0aWVzLmZvckVhY2goKHYsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgbWV0YSA9IEZMT1dFUl9NRVRBW3ZdO1xuICAgICAgY29uc3QgbG9ja2VkID0gdiA9PT0gJ3BpbmsnICYmICF0aGlzLnVubG9ja2VkUGlua1NlZWQ7XG4gICAgICBjb25zdCBieCA9IC1sZWZ0VyAvIDIgKyAxMiArIHNlZWRCdG5XICogMC41ICsgaWR4ICogKHNlZWRCdG5XICsgYnRuR2FwKTtcbiAgICAgIGNvbnN0IGl0ZW0gPSB0aGlzLmFkZC5jb250YWluZXIoYngsIHNlZWRSb3dZKTtcbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgaXNQMSA9IHRoaXMucGFyZW50MSA9PT0gdjtcbiAgICAgIGNvbnN0IGlzUDIgPSB0aGlzLnBhcmVudDIgPT09IHY7XG5cbiAgICAgIGNhcmQuZmlsbFN0eWxlKGxvY2tlZCA/IDB4ZTVlZmYwIDogMHhmZmZmZmYsIDEpO1xuICAgICAgY2FyZC5saW5lU3R5bGUoaXNQMSB8fCBpc1AyID8gMyA6IDIsIGlzUDEgfHwgaXNQMiA/IDB4MGVhNWE0IDogMHhhOWNmZDAsIDEpO1xuICAgICAgY2FyZC5maWxsUm91bmRlZFJlY3QoLXNlZWRCdG5XIC8gMiwgLXNlZWRCdG5IIC8gMiwgc2VlZEJ0blcsIHNlZWRCdG5ILCAxMCk7XG4gICAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KC1zZWVkQnRuVyAvIDIsIC1zZWVkQnRuSCAvIDIsIHNlZWRCdG5XLCBzZWVkQnRuSCwgMTApO1xuXG4gICAgICBjb25zdCBmbG93ZXJJbWcgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgLTEwLCAnc25hcGRyYWdvbnNfc2hlZXQnLCBtZXRhLmZyYW1lKVxuICAgICAgICAuc2V0U2NhbGUoY29tcGFjdCA/IDAuMjQgOiAwLjMyKVxuICAgICAgICAuc2V0QWxwaGEobG9ja2VkID8gMC40NSA6IDEpO1xuXG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCBzZWVkQnRuSCAvIDIgLSAoY29tcGFjdCA/IDE4IDogMjIpLCBsb2NrZWQgPyAnVU5MT0NLXFxuMTUgVFJVU1QnIDogYCR7bWV0YS5nZW5vdHlwZX1cXG4ke3YudG9VcHBlckNhc2UoKX1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTAuNXB4JyA6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogbG9ja2VkID8gJyM1ZTdhODYnIDogJyMxMTMyM2YnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBpdGVtLmFkZChbY2FyZCwgZmxvd2VySW1nLCBsYmxdKTtcbiAgICAgIGl0ZW0uc2V0SW50ZXJhY3RpdmUoXG4gICAgICAgIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLXNlZWRCdG5XIC8gMiwgLXNlZWRCdG5IIC8gMiwgc2VlZEJ0blcsIHNlZWRCdG5IKSxcbiAgICAgICAgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zXG4gICAgICApO1xuICAgICAgaXRlbS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICAgIGlmIChsb2NrZWQpIHtcbiAgICAgICAgICBpZiAodGhpcy50cnVzdCA+PSAxNSkge1xuICAgICAgICAgICAgdGhpcy50cnVzdCAtPSAxNTtcbiAgICAgICAgICAgIHRoaXMudW5sb2NrZWRQaW5rU2VlZCA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9ibG9vbScsIDAuNik7XG4gICAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGxlZnRYICsgYngsIHBhbmVsWSArIHNlZWRSb3dZIC0gMjQsICdQaW5rIFJXIFVubG9ja2VkIScsICcjZDk1MzgwJywgMTYpO1xuICAgICAgICAgICAgdGhpcy5yZWZyZXNoSHVkVGV4dCgpO1xuICAgICAgICAgICAgdGhpcy5yZWJ1aWxkR3JlZW5ob3VzZVVJKCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2NsdW1wJywgMC4zNSk7XG4gICAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGxlZnRYICsgYngsIHBhbmVsWSArIHNlZWRSb3dZIC0gMjQsICdOZWVkIDE1IFRydXN0IScsICcjYzgxZTM3JywgMTQpO1xuICAgICAgICAgIH1cbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfY2xpY2snLCAwLjQ1KTtcbiAgICAgICAgLy8gQWx0ZXJuYXRlIHNldHRpbmcgUGFyZW50IDEgYW5kIFBhcmVudCAyIGNsZWFubHlcbiAgICAgICAgdGhpcy5wYXJlbnQxID0gdGhpcy5wYXJlbnQyO1xuICAgICAgICB0aGlzLnBhcmVudDIgPSB2O1xuICAgICAgICB0aGlzLnJlYnVpbGRHcmVlbmhvdXNlVUkoKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmdoUGFyZW50UGFuZWwuYWRkKGl0ZW0pO1xuICAgIH0pO1xuXG4gICAgLy8gR2VuZSBTcGxpY2VyIEJ1dHRvbiAoYm90dG9tIG9mIGxlZnQgcGFuZWwpXG4gICAgY29uc3Qgc3BsaWNlVyA9IGxlZnRXIC0gMjQ7XG4gICAgY29uc3Qgc3BsaWNlSCA9IGNvbXBhY3QgPyA0NiA6IDU2O1xuICAgIGNvbnN0IHNwbGljZVkgPSBib2R5SCAvIDIgLSBzcGxpY2VIICogMC41IC0gMTI7XG4gICAgY29uc3Qgc3BsaWNlQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIHNwbGljZVkpO1xuICAgIGNvbnN0IHNwbGljZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBjYW5BZmZvcmRTcGxpY2UgPSB0aGlzLnRydXN0ID49IDI1O1xuXG4gICAgc3BsaWNlQmcuZmlsbFN0eWxlKHRoaXMuZ2VuZVNwbGljZXJBcm1lZCA/IDB4N2IxZmEyIDogY2FuQWZmb3JkU3BsaWNlID8gMHgxYjRiNWEgOiAweDhlYTZiMCwgMSk7XG4gICAgc3BsaWNlQmcubGluZVN0eWxlKDIuNSwgdGhpcy5nZW5lU3BsaWNlckFybWVkID8gMHhmZmQxNjYgOiAweDExMzIzZiwgMSk7XG4gICAgc3BsaWNlQmcuZmlsbFJvdW5kZWRSZWN0KC1zcGxpY2VXIC8gMiwgLXNwbGljZUggLyAyLCBzcGxpY2VXLCBzcGxpY2VILCAxMCk7XG4gICAgc3BsaWNlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXNwbGljZVcgLyAyLCAtc3BsaWNlSCAvIDIsIHNwbGljZVcsIHNwbGljZUgsIDEwKTtcblxuICAgIGNvbnN0IHNwbGljZUxibCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgMCxcbiAgICAgICAgdGhpcy5nZW5lU3BsaWNlckFybWVkXG4gICAgICAgICAgPyAnR0VORSBTUExJQ0VSIEFSTUVEISAoQ29kb21pbmFudCknXG4gICAgICAgICAgOiAnQVJNIEdFTkUgU1BMSUNFUiAoMjUgVFJVU1QpJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExLjVweCcgOiAnMTNweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHNwbGljZUJ0bi5hZGQoW3NwbGljZUJnLCBzcGxpY2VMYmxdKTtcbiAgICBzcGxpY2VCdG4uc2V0SW50ZXJhY3RpdmUoXG4gICAgICBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC1zcGxpY2VXIC8gMiwgLXNwbGljZUggLyAyLCBzcGxpY2VXLCBzcGxpY2VIKSxcbiAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWluc1xuICAgICk7XG4gICAgc3BsaWNlQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5nZW5lU3BsaWNlckFybWVkKSB7XG4gICAgICAgIHRoaXMuZ2VuZVNwbGljZXJBcm1lZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnRydXN0ICs9IDI1O1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9jbGljaycsIDAuNCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudHJ1c3QgPj0gMjUpIHtcbiAgICAgICAgdGhpcy50cnVzdCAtPSAyNTtcbiAgICAgICAgdGhpcy5nZW5lU3BsaWNlckFybWVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfYmxvb20nLCAwLjU1KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2NsdW1wJywgMC4zNSk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQobGVmdFgsIHBhbmVsWSArIHNwbGljZVkgLSAyNCwgJ0Vhcm4gMjUgVHJ1c3QgaW4gQmxvb2QgQmFuayEnLCAnI2M4MWUzNycsIDE0KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWZyZXNoSHVkVGV4dCgpO1xuICAgICAgdGhpcy5yZWJ1aWxkR3JlZW5ob3VzZVVJKCk7XG4gICAgfSk7XG4gICAgdGhpcy5naFBhcmVudFBhbmVsLmFkZChzcGxpY2VCdG4pO1xuXG4gICAgLy8gLS0tLSBSSUdIVCBQQU5FTDogQlJFRURJTkcgQkVOQ0ggJiBQVU5ORVRUIFNRVUFSRSAtLS0tXG4gICAgY29uc3QgcmlnaHRYID0gc3RhcnRYICsgbGVmdFcgKyAxNiArIHJpZ2h0VyAqIDAuNTtcbiAgICB0aGlzLmdoQmVuY2hQYW5lbC5zZXRQb3NpdGlvbihyaWdodFgsIHBhbmVsWSk7XG5cbiAgICBjb25zdCByaWdodEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICByaWdodEJnLmZpbGxTdHlsZSgweGY4ZmRmYywgMC45Myk7XG4gICAgcmlnaHRCZy5saW5lU3R5bGUoMi41LCAweDIwNWM2YiwgMSk7XG4gICAgcmlnaHRCZy5maWxsUm91bmRlZFJlY3QoLXJpZ2h0VyAvIDIsIC1ib2R5SCAvIDIsIHJpZ2h0VywgYm9keUgsIDE0KTtcbiAgICByaWdodEJnLnN0cm9rZVJvdW5kZWRSZWN0KC1yaWdodFcgLyAyLCAtYm9keUggLyAyLCByaWdodFcsIGJvZHlILCAxNCk7XG4gICAgdGhpcy5naEJlbmNoUGFuZWwuYWRkKHJpZ2h0QmcpO1xuXG4gICAgY29uc3QgYmVuY2hUaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtYm9keUggLyAyICsgKGNvbXBhY3QgPyAxNiA6IDIwKSwgJ0JSRUVESU5HIEJFTkNIICYgUFVOTkVUVCBTUVVBUkUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzExMzIzZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZ2hCZW5jaFBhbmVsLmFkZChiZW5jaFRpdGxlKTtcblxuICAgIGNvbnN0IHByZXZpZXdPdXRjb21lID0gY3Jvc3NTbmFwZHJhZ29ucyh0aGlzLnBhcmVudDEsIHRoaXMucGFyZW50MiwgdGhpcy5nZW5lU3BsaWNlckFybWVkKTtcbiAgICBjb25zdCBwMU1ldGEgPSBGTE9XRVJfTUVUQVt0aGlzLnBhcmVudDFdO1xuICAgIGNvbnN0IHAyTWV0YSA9IEZMT1dFUl9NRVRBW3RoaXMucGFyZW50Ml07XG5cbiAgICAvLyBQYXJlbnQgMSBcdTAwRDcgUGFyZW50IDIgZGlzcGxheSBvbiBsZWZ0IGhhbGYgb2YgYmVuY2hcbiAgICBjb25zdCBjcm9zc1ggPSAtcmlnaHRXICogMC4yNTtcbiAgICBjb25zdCBjcm9zc1kgPSAtYm9keUggKiAwLjE7XG4gICAgY29uc3QgcFNjYWxlID0gY29tcGFjdCA/IDAuMjggOiAwLjM4O1xuXG4gICAgY29uc3QgcDFTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShjcm9zc1ggLSA0OCwgY3Jvc3NZLCAnc25hcGRyYWdvbnNfc2hlZXQnLCBwMU1ldGEuZnJhbWUpLnNldFNjYWxlKHBTY2FsZSk7XG4gICAgY29uc3QgdGltZXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGNyb3NzWCwgY3Jvc3NZLCAnXHUwMEQ3Jywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjJweCcgOiAnMjhweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMxYjRiNWEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBwMlNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKGNyb3NzWCArIDQ4LCBjcm9zc1ksICdzbmFwZHJhZ29uc19zaGVldCcsIHAyTWV0YS5mcmFtZSkuc2V0U2NhbGUocFNjYWxlKTtcblxuICAgIGNvbnN0IGNyb3NzRm9ybXVsYSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjcm9zc1gsIGNyb3NzWSArIChjb21wYWN0ID8gMzggOiA1MCksIGAke3AxTWV0YS5nZW5vdHlwZX0gIFx1MDBENyAgJHtwMk1ldGEuZ2Vub3R5cGV9YCwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMxNzU0NjYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuZ2hCZW5jaFBhbmVsLmFkZChbcDFTcHJpdGUsIHRpbWVzVGV4dCwgcDJTcHJpdGUsIGNyb3NzRm9ybXVsYV0pO1xuXG4gICAgLy8gMngyIFB1bm5ldHQgU3F1YXJlIG9uIHJpZ2h0IGhhbGYgb2YgYmVuY2hcbiAgICBjb25zdCBwdW5uZXR0WCA9IHJpZ2h0VyAqIDAuMTk7XG4gICAgY29uc3QgcHVubmV0dFkgPSAtYm9keUggKiAwLjA4O1xuICAgIGNvbnN0IGNlbGwgPSBjb21wYWN0ID8gMzggOiA0ODtcblxuICAgIGNvbnN0IHB1bm5ldHRHID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAvLyBIZWFkZXJzIChQYXJlbnQgMiBhbGxlbGVzIG9uIHRvcCwgUGFyZW50IDEgYWxsZWxlcyBvbiBsZWZ0KVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICB0aGlzLmdoQmVuY2hQYW5lbC5hZGQoXG4gICAgICAgIHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQocHVubmV0dFggLSBjZWxsICogMC41ICsgaSAqIGNlbGwsIHB1bm5ldHRZIC0gY2VsbCAtIDEyLCBwMk1ldGEuYWxsZWxlc1tpXSwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3I6ICcjMWI0YjVhJyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgKTtcbiAgICAgIHRoaXMuZ2hCZW5jaFBhbmVsLmFkZChcbiAgICAgICAgdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChwdW5uZXR0WCAtIGNlbGwgLSAxNCwgcHVubmV0dFkgLSBjZWxsICogMC41ICsgaSAqIGNlbGwsIHAxTWV0YS5hbGxlbGVzW2ldLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyMxYjRiNWEnLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICApO1xuICAgIH1cblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgMjsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IDI7IGMrKykge1xuICAgICAgICBjb25zdCBvdXQgPSBwcmV2aWV3T3V0Y29tZS5wdW5uZXR0W3IgKiAyICsgY107XG4gICAgICAgIGNvbnN0IG91dE1ldGEgPSBGTE9XRVJfTUVUQVtvdXQudmFyaWV0eV07XG4gICAgICAgIGNvbnN0IGN4ID0gcHVubmV0dFggLSBjZWxsICsgYyAqIGNlbGw7XG4gICAgICAgIGNvbnN0IGN5ID0gcHVubmV0dFkgLSBjZWxsICsgciAqIGNlbGw7XG4gICAgICAgIHB1bm5ldHRHLmZpbGxTdHlsZShvdXRNZXRhLmFjY2VudENvbG9yLCAwLjE2KTtcbiAgICAgICAgcHVubmV0dEcubGluZVN0eWxlKDIsIDB4MjA1YzZiLCAxKTtcbiAgICAgICAgcHVubmV0dEcuZmlsbFJlY3QoY3gsIGN5LCBjZWxsLCBjZWxsKTtcbiAgICAgICAgcHVubmV0dEcuc3Ryb2tlUmVjdChjeCwgY3ksIGNlbGwsIGNlbGwpO1xuXG4gICAgICAgIHRoaXMuZ2hCZW5jaFBhbmVsLmFkZChcbiAgICAgICAgICB0aGlzLmFkZFxuICAgICAgICAgICAgLnRleHQoY3ggKyBjZWxsICogMC41LCBjeSArIGNlbGwgKiAwLjUsIG91dC5nZW5vdHlwZSwge1xuICAgICAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcsXG4gICAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgICBjb2xvcjogb3V0TWV0YS5oZXhDb2xvcixcbiAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5naEJlbmNoUGFuZWwuYWRkKHB1bm5ldHRHKTtcblxuICAgIGNvbnN0IHJhdGlvVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChwdW5uZXR0WCwgcHVubmV0dFkgKyBjZWxsICsgKGNvbXBhY3QgPyAxNCA6IDE4KSwgcHJldmlld091dGNvbWUuc3VtbWFyeSwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTIuNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzJlNWQ2YicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZ2hCZW5jaFBhbmVsLmFkZChyYXRpb1RleHQpO1xuXG4gICAgLy8gTGFzdCBoYXJ2ZXN0ZWQgaW5kaWNhdG9yIChpZiBhbnkpXG4gICAgaWYgKHRoaXMubGFzdEhhcnZlc3RlZCkge1xuICAgICAgY29uc3QgaE1ldGEgPSBGTE9XRVJfTUVUQVt0aGlzLmxhc3RIYXJ2ZXN0ZWRdO1xuICAgICAgY29uc3QgaGFydlR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGNyb3NzWCwgY3Jvc3NZICsgKGNvbXBhY3QgPyA1NiA6IDcyKSwgYExhc3QgQmxvb206ICR7aE1ldGEubmFtZX0gKCR7aE1ldGEuZ2Vub3R5cGV9KWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxMi41cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiBoTWV0YS5oZXhDb2xvcixcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5naEJlbmNoUGFuZWwuYWRkKGhhcnZUeHQpO1xuICAgIH1cblxuICAgIC8vIENST1NTICYgQkxPT00gUHJpbWFyeSBBY3Rpb24gQnV0dG9uXG4gICAgY29uc3QgYnJlZWRXID0gTWF0aC5taW4oMjYwLCByaWdodFcgLSAzNik7XG4gICAgY29uc3QgYnJlZWRIID0gY29tcGFjdCA/IDQyIDogNTA7XG4gICAgY29uc3QgYnJlZWRZID0gYm9keUggLyAyIC0gYnJlZWRIICogMC41IC0gMTI7XG4gICAgY29uc3QgYnJlZWRCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgYnJlZWRZKTtcbiAgICBjb25zdCBicmVlZEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBicmVlZEJnLmZpbGxTdHlsZSgweDBmOGE3NywgMSk7XG4gICAgYnJlZWRCZy5saW5lU3R5bGUoMi41LCAweDA3NTI0NywgMSk7XG4gICAgYnJlZWRCZy5maWxsUm91bmRlZFJlY3QoLWJyZWVkVyAvIDIsIC1icmVlZEggLyAyLCBicmVlZFcsIGJyZWVkSCwgMTApO1xuICAgIGJyZWVkQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJyZWVkVyAvIDIsIC1icmVlZEggLyAyLCBicmVlZFcsIGJyZWVkSCwgMTApO1xuXG4gICAgY29uc3QgYnJlZWRMYmwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgdGhpcy5nZW5lU3BsaWNlckFybWVkID8gJ1NQTElDRSAmIEJMT09NJyA6ICdDUk9TUyAmIEJMT09NJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTVweCcgOiAnMTdweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGJyZWVkQnRuLmFkZChbYnJlZWRCZywgYnJlZWRMYmxdKTtcbiAgICBicmVlZEJ0bi5zZXRJbnRlcmFjdGl2ZShcbiAgICAgIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLWJyZWVkVyAvIDIsIC1icmVlZEggLyAyLCBicmVlZFcsIGJyZWVkSCksXG4gICAgICBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnNcbiAgICApO1xuICAgIGJyZWVkQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICB0aGlzLnBlcmZvcm1TbmFwZHJhZ29uQ3Jvc3MocmlnaHRYLCBwYW5lbFkpO1xuICAgIH0pO1xuICAgIHRoaXMuZ2hCZW5jaFBhbmVsLmFkZChicmVlZEJ0bik7XG4gIH1cblxuICBwcml2YXRlIHBlcmZvcm1TbmFwZHJhZ29uQ3Jvc3MoZnhYOiBudW1iZXIsIGZ4WTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgb3V0Y29tZSA9IGNyb3NzU25hcGRyYWdvbnModGhpcy5wYXJlbnQxLCB0aGlzLnBhcmVudDIsIHRoaXMuZ2VuZVNwbGljZXJBcm1lZCk7XG4gICAgY29uc3QgcmVzdWx0ID0gb3V0Y29tZS5jaG9zZW47XG4gICAgY29uc3QgbWV0YSA9IEZMT1dFUl9NRVRBW3Jlc3VsdC52YXJpZXR5XTtcblxuICAgIGlmICh0aGlzLmdlbmVTcGxpY2VyQXJtZWQpIHtcbiAgICAgIHRoaXMuZ2VuZVNwbGljZXJBcm1lZCA9IGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMubGFzdEhhcnZlc3RlZCA9IHJlc3VsdC52YXJpZXR5O1xuICAgIHRoaXMuYmxvb21zKys7XG5cbiAgICBpZiAocmVzdWx0LnZhcmlldHkgPT09ICdwaW5rJyAmJiAhdGhpcy51bmxvY2tlZFBpbmtTZWVkKSB7XG4gICAgICB0aGlzLnVubG9ja2VkUGlua1NlZWQgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAocmVzdWx0LnZhcmlldHkgPT09ICdtdXRhbnQnKSB7XG4gICAgICB0aGlzLm11dGFudHMrKztcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9ibG9vbScsIDAuNzIpO1xuICAgIHRoaXMuc3Bhd25CdXJzdFBhcnRpY2xlcyhmeFgsIGZ4WSAtIDIwLCBtZXRhLmFjY2VudENvbG9yLCAyMCk7XG5cbiAgICBsZXQgcHRzID0gcmVzdWx0LnZhcmlldHkgPT09ICdtdXRhbnQnID8gMjIwIDogcmVzdWx0LnZhcmlldHkgPT09ICdwaW5rJyA/IDk1IDogNTU7XG4gICAgbGV0IHRydXN0R2FpbiA9IHJlc3VsdC52YXJpZXR5ID09PSAnbXV0YW50JyA/IDIwIDogODtcblxuICAgIGlmIChyZXN1bHQudmFyaWV0eSA9PT0gdGhpcy5jdXJyZW50T3JkZXIudGFyZ2V0KSB7XG4gICAgICBwdHMgKz0gdGhpcy5jdXJyZW50T3JkZXIucmV3YXJkU2NvcmU7XG4gICAgICB0cnVzdEdhaW4gKz0gdGhpcy5jdXJyZW50T3JkZXIucmV3YXJkVHJ1c3Q7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICBmeFgsXG4gICAgICAgIGZ4WSAtIDQ2LFxuICAgICAgICBgT1JERVIgQ09NUExFVEUhICR7bWV0YS5uYW1lLnRvVXBwZXJDYXNlKCl9ICgrJHtwdHN9KWAsXG4gICAgICAgIG1ldGEuaGV4Q29sb3IsXG4gICAgICAgIDE5XG4gICAgICApO1xuICAgICAgdGhpcy5jdXJyZW50T3JkZXJJbmRleCA9ICh0aGlzLmN1cnJlbnRPcmRlckluZGV4ICsgMSkgJSBGTE9XRVJfT1JERVJTLmxlbmd0aDtcbiAgICAgIHRoaXMuY3VycmVudE9yZGVyID0gRkxPV0VSX09SREVSU1t0aGlzLmN1cnJlbnRPcmRlckluZGV4XTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgZnhYLFxuICAgICAgICBmeFkgLSA0MCxcbiAgICAgICAgYEJMT09NRUQ6ICR7bWV0YS5uYW1lfSAoJHtyZXN1bHQuZ2Vub3R5cGV9KSArJHtwdHN9YCxcbiAgICAgICAgbWV0YS5oZXhDb2xvcixcbiAgICAgICAgMTdcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy5hZGRTY29yZShwdHMpO1xuICAgIHRoaXMudHJ1c3QgKz0gdHJ1c3RHYWluO1xuICAgIHRoaXMucmVmcmVzaEh1ZFRleHQoKTtcbiAgICB0aGlzLnJlYnVpbGRHcmVlbmhvdXNlVUkoKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IEZMQVNIIERJU0FTVEVSUyA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHB1YmxpYyB0cmlnZ2VyRGlzYXN0ZXIodHlwZTogRGlzYXN0ZXJUeXBlKTogdm9pZCB7XG4gICAgdGhpcy5kaXNhc3RlciA9IHR5cGU7XG4gICAgaWYgKHR5cGUgPT09ICdub25lJykge1xuICAgICAgdGhpcy5kaXNhc3RlclRpbWVMZWZ0ID0gMDtcbiAgICAgIHRoaXMuZGlzYXN0ZXJCYW5uZXJSb290LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5hbWJ1bGFuY2VTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmZsYXNobGlnaHRJbWFnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodHlwZSA9PT0gJ2FtYnVsYW5jZV9ydXNoJykge1xuICAgICAgdGhpcy5kaXNhc3RlclRpbWVMZWZ0ID0gMTg7XG4gICAgICB0aGlzLmFtYnVsYW5jZVggPSAtODA7XG4gICAgICB0aGlzLmFtYnVsYW5jZVNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfc2lyZW4nLCAwLjU1KTtcbiAgICAgIC8vIFNwYXduIGFuIGltbWVkaWF0ZSB1cmdlbnQgdHJhdW1hIHBhdGllbnQgaWYgYSBzbG90IGlzIG9wZW5cbiAgICAgIGNvbnN0IG9wZW5JZHggPSB0aGlzLnBhdGllbnRzLmZpbmRJbmRleCgocCkgPT4gcCA9PT0gbnVsbCk7XG4gICAgICBpZiAob3BlbklkeCA+PSAwKSB0aGlzLnNwYXduUGF0aWVudEluU2xvdChvcGVuSWR4LCB0cnVlKTtcbiAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdwb3dlcl9vdXRhZ2UnKSB7XG4gICAgICB0aGlzLmRpc2FzdGVyVGltZUxlZnQgPSAxNTtcbiAgICAgIHRoaXMuYW1idWxhbmNlU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfY2xpY2snLCAwLjcpO1xuICAgICAgdGhpcy5mbGFzaGxpZ2h0SW1hZ2Uuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMucmVkcmF3Rmxhc2hsaWdodCh0aGlzLnBvaW50ZXJYLCB0aGlzLnBvaW50ZXJZKTtcbiAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICd3ZWVkX291dGJyZWFrJykge1xuICAgICAgdGhpcy5kaXNhc3RlclRpbWVMZWZ0ID0gMjA7XG4gICAgICB0aGlzLmFtYnVsYW5jZVNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X3dlZWQnLCAwLjYpO1xuICAgICAgdGhpcy5zcGF3blJvZ3VlV2VlZHMoMyk7XG4gICAgfVxuXG4gICAgdGhpcy5kaXNhc3RlckJhbm5lclJvb3Quc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnVwZGF0ZURpc2FzdGVyQmFubmVyVGV4dCgpO1xuICAgIHRoaXMucmVmcmVzaEh1ZFRleHQoKTtcbiAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUm9ndWVXZWVkcyhjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3BvdHMgPSBbXG4gICAgICB7IHg6IDAuMjQsIHk6IDAuNTIgfSxcbiAgICAgIHsgeDogMC41MiwgeTogMC40NCB9LFxuICAgICAgeyB4OiAwLjc0LCB5OiAwLjU4IH0sXG4gICAgICB7IHg6IDAuMzgsIHk6IDAuNjggfSxcbiAgICBdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgaWYgKHRoaXMud2VlZHMubGVuZ3RoID49IDQpIGJyZWFrO1xuICAgICAgY29uc3Qgc3BvdCA9IHNwb3RzW2kgJSBzcG90cy5sZW5ndGhdO1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHNwb3QueCAqIHRoaXMudmlld1csIHNwb3QueSAqIHRoaXMudmlld0gpO1xuICAgICAgY29uc3QgcHVsc2UgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgNDQsIDB4OWIyMmQ2LCAwLjIyKTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdyb2d1ZV93ZWVkJykuc2V0U2NhbGUoMC4zNik7XG5cbiAgICAgIGNvbnN0IHRhcExibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDQyLCAnVEFQIFdFRUQhJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjN2IxZmEyJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtwdWxzZSwgc3ByaXRlLCB0YXBMYmxdKTtcbiAgICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uQ2lyY2xlKDAsIDAsIDUyKSwgUGhhc2VyLkdlb20uQ2lyY2xlLkNvbnRhaW5zKTtcblxuICAgICAgY29uc3Qgd2VlZFZpZXc6IFdlZWRWaWV3ID0ge1xuICAgICAgICBpZDogdGhpcy5uZXh0RW50aXR5SWQrKyxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHB1bHNlLFxuICAgICAgICBub3JtWDogc3BvdC54LFxuICAgICAgICBub3JtWTogc3BvdC55LFxuICAgICAgfTtcblxuICAgICAgY29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfd2VlZCcsIDAuNyk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdFBhcnRpY2xlcyhjb250YWluZXIueCwgY29udGFpbmVyLnksIDB4OWIyMmQ2LCAxNCk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoY29udGFpbmVyLngsIGNvbnRhaW5lci55IC0gMjQsICdXRUVEIENMRUFSRUQhICs2MCcsICcjN2IxZmEyJywgMTYpO1xuICAgICAgICB0aGlzLmFkZFNjb3JlKDYwKTtcbiAgICAgICAgdGhpcy50cnVzdCArPSA1O1xuICAgICAgICBjb250YWluZXIuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLndlZWRzID0gdGhpcy53ZWVkcy5maWx0ZXIoKHcpID0+IHcuaWQgIT09IHdlZWRWaWV3LmlkKTtcbiAgICAgICAgaWYgKHRoaXMud2VlZHMubGVuZ3RoID09PSAwICYmIHRoaXMuZGlzYXN0ZXIgPT09ICd3ZWVkX291dGJyZWFrJykge1xuICAgICAgICAgIHRoaXMudHJpZ2dlckRpc2FzdGVyKCdub25lJyk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yZWZyZXNoSHVkVGV4dCgpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMud2VlZHMucHVzaCh3ZWVkVmlldyk7XG4gICAgICB0aGlzLmdoV2VlZFJvb3QuYWRkKGNvbnRhaW5lcik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEaXNhc3RlckJhbm5lclRleHQoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VjcyA9IE1hdGguY2VpbCh0aGlzLmRpc2FzdGVyVGltZUxlZnQpO1xuICAgIGlmICh0aGlzLmRpc2FzdGVyID09PSAnYW1idWxhbmNlX3J1c2gnKSB7XG4gICAgICB0aGlzLmRpc2FzdGVyVGV4dC5zZXRUZXh0KGBBTUJVTEFOQ0UgUlVTSCEgKzUwJSBCT05VUyBcdTIwMTQgJHtzZWNzfXNgKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZGlzYXN0ZXIgPT09ICdwb3dlcl9vdXRhZ2UnKSB7XG4gICAgICB0aGlzLmRpc2FzdGVyVGV4dC5zZXRUZXh0KGBQT1dFUiBPVVRBR0UgXHUyMDE0IFNXRUVQIEZMQVNITElHSFQgVE8gUkVBRCBMQUJFTFMgKCR7c2Vjc31zKWApO1xuICAgIH0gZWxzZSBpZiAodGhpcy5kaXNhc3RlciA9PT0gJ3dlZWRfb3V0YnJlYWsnKSB7XG4gICAgICB0aGlzLmRpc2FzdGVyVGV4dC5zZXRUZXh0KFxuICAgICAgICBgUk9HVUUgV0VFRCBNVVRBVElPTlMgSU4gR1JFRU5IT1VTRSEgKCR7dGhpcy53ZWVkcy5sZW5ndGh9IExFRlQgXHUyMDE0ICR7c2Vjc31zKWBcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gVVBEQVRFICYgU0lNVUxBVElPTiA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgdGhpcy5lbGFwc2VkUGxheVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBVcGRhdGUgcGF0aWVudCB0aW1lcnNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMucGF0aWVudHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhdGllbnRzW2ldO1xuICAgICAgaWYgKCFwKSBjb250aW51ZTtcbiAgICAgIHAuZGF0YS50aW1lUmVtYWluaW5nIC09IGR0O1xuICAgICAgdGhpcy5yZWRyYXdQYXRpZW50VGltZXJCYXIocCk7XG5cbiAgICAgIGlmIChwLmRhdGEudGltZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2NsdW1wJywgMC42NSk7XG4gICAgICAgIHRoaXMuY29tYm8gPSAwO1xuICAgICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHAuY29udGFpbmVyLngsIHAuY29udGFpbmVyLnksICdQQVRJRU5UIFRJTUVEIE9VVCEnLCAnI2M4MWUzNycsIDE3KTtcbiAgICAgICAgcC5jb250YWluZXIuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnBhdGllbnRzW2ldID0gbnVsbDtcbiAgICAgICAgdGhpcy5yZWZyZXNoSHVkVGV4dCgpO1xuXG4gICAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcignQW4gZW1lcmdlbmN5IHBhdGllbnQgd2FpdGVkIHRvbyBsb25nIGZvciBhIGNvbXBhdGlibGUgcGFjay4nKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGF3biBuZXcgcGF0aWVudHNcbiAgICBjb25zdCBhY3RpdmVDb3VudCA9IHRoaXMucGF0aWVudHMuZmlsdGVyKChwKSA9PiBwICE9PSBudWxsKS5sZW5ndGg7XG4gICAgY29uc3Qgc3Bhd25JbnRlcnZhbCA9XG4gICAgICB0aGlzLmRpc2FzdGVyID09PSAnYW1idWxhbmNlX3J1c2gnXG4gICAgICAgID8gMy44XG4gICAgICAgIDogTWF0aC5tYXgoNC41LCA4LjUgLSB0aGlzLndhdmUgKiAwLjU1KTtcblxuICAgIHRoaXMucGF0aWVudFNwYXduVGltZXIgLT0gZHQ7XG4gICAgaWYgKGFjdGl2ZUNvdW50ID09PSAwIHx8ICh0aGlzLnBhdGllbnRTcGF3blRpbWVyIDw9IDAgJiYgYWN0aXZlQ291bnQgPCAzKSkge1xuICAgICAgY29uc3QgZnJlZVNsb3QgPSB0aGlzLnBhdGllbnRzLmZpbmRJbmRleCgocCkgPT4gcCA9PT0gbnVsbCk7XG4gICAgICBpZiAoZnJlZVNsb3QgPj0gMCkge1xuICAgICAgICB0aGlzLnNwYXduUGF0aWVudEluU2xvdChmcmVlU2xvdCwgdGhpcy5kaXNhc3RlciA9PT0gJ2FtYnVsYW5jZV9ydXNoJyAmJiBNYXRoLnJhbmRvbSgpIDwgMC40NSk7XG4gICAgICAgIHRoaXMucGF0aWVudFNwYXduVGltZXIgPSBzcGF3bkludGVydmFsO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERpc2FzdGVyIHNjaGVkdWxpbmcgJiBjb3VudGRvd25cbiAgICBpZiAodGhpcy5kaXNhc3RlciAhPT0gJ25vbmUnKSB7XG4gICAgICB0aGlzLmRpc2FzdGVyVGltZUxlZnQgLT0gZHQ7XG4gICAgICB0aGlzLnVwZGF0ZURpc2FzdGVyQmFubmVyVGV4dCgpO1xuXG4gICAgICBpZiAodGhpcy5kaXNhc3RlciA9PT0gJ2FtYnVsYW5jZV9ydXNoJykge1xuICAgICAgICB0aGlzLmFtYnVsYW5jZVggKz0gZHQgKiAxMzA7XG4gICAgICAgIGlmICh0aGlzLmFtYnVsYW5jZVggPiB0aGlzLnZpZXdXICsgMTAwKSB0aGlzLmFtYnVsYW5jZVggPSAtMTAwO1xuICAgICAgICB0aGlzLmFtYnVsYW5jZVNwcml0ZS54ID0gdGhpcy5hbWJ1bGFuY2VYO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5kaXNhc3RlciA9PT0gJ3Bvd2VyX291dGFnZScpIHtcbiAgICAgICAgaWYgKFxuICAgICAgICAgIE1hdGguYWJzKHRoaXMucG9pbnRlclggLSB0aGlzLmxhc3RGbGFzaERyYXdYKSA+IDIgfHxcbiAgICAgICAgICBNYXRoLmFicyh0aGlzLnBvaW50ZXJZIC0gdGhpcy5sYXN0Rmxhc2hEcmF3WSkgPiAyXG4gICAgICAgICkge1xuICAgICAgICAgIHRoaXMubGFzdEZsYXNoRHJhd1ggPSB0aGlzLnBvaW50ZXJYO1xuICAgICAgICAgIHRoaXMubGFzdEZsYXNoRHJhd1kgPSB0aGlzLnBvaW50ZXJZO1xuICAgICAgICAgIHRoaXMucmVkcmF3Rmxhc2hsaWdodCh0aGlzLnBvaW50ZXJYLCB0aGlzLnBvaW50ZXJZKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5kaXNhc3RlclRpbWVMZWZ0IDw9IDApIHtcbiAgICAgICAgaWYgKHRoaXMuZGlzYXN0ZXIgPT09ICd3ZWVkX291dGJyZWFrJyAmJiB0aGlzLndlZWRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgICAvLyBDbGVhciByZW1haW5pbmcgd2VlZHMgYXQgZW5kIG9mIGV2ZW50XG4gICAgICAgICAgZm9yIChjb25zdCB3IG9mIHRoaXMud2VlZHMpIHcuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgICAgICB0aGlzLndlZWRzID0gW107XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy50cmlnZ2VyRGlzYXN0ZXIoJ25vbmUnKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5uZXh0RGlzYXN0ZXJUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLm5leHREaXNhc3RlclRpbWVyIDw9IDApIHtcbiAgICAgICAgY29uc3Qgb3JkZXI6IERpc2FzdGVyVHlwZVtdID0gWydhbWJ1bGFuY2VfcnVzaCcsICdwb3dlcl9vdXRhZ2UnLCAnd2VlZF9vdXRicmVhayddO1xuICAgICAgICBjb25zdCBjaG9zZW4gPSBvcmRlclt0aGlzLmRpc2FzdGVyQ3ljbGVJbmRleCAlIG9yZGVyLmxlbmd0aF07XG4gICAgICAgIHRoaXMuZGlzYXN0ZXJDeWNsZUluZGV4Kys7XG4gICAgICAgIHRoaXMubmV4dERpc2FzdGVyVGltZXIgPSAyNjtcbiAgICAgICAgdGhpcy50cmlnZ2VyRGlzYXN0ZXIoY2hvc2VuKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkZFNjb3JlKHB0czogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zY29yZSArPSBwdHM7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgdm9pZCBzYXZlQmVzdFNjb3JlKHRoaXMuYmVzdFNjb3JlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcihyZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy5mbGFzaGxpZ2h0SW1hZ2Uuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy51aS5zaG93R2FtZU92ZXIoe1xuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBiZXN0U2NvcmU6IHRoaXMuYmVzdFNjb3JlLFxuICAgICAgdHJhbnNmdXNpb25zOiB0aGlzLnRyYW5zZnVzaW9ucyxcbiAgICAgIGJsb29tczogdGhpcy5ibG9vbXMsXG4gICAgICBtdXRhbnRzOiB0aGlzLm11dGFudHMsXG4gICAgICByZWFzb24sXG4gICAgfSk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBWSVNVQUwgRUZGRUNUUyA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgc3Bhd25CdXJzdFBhcnRpY2xlcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgTWF0aC5yYW5kb20oKSAqIDAuNDtcbiAgICAgIGNvbnN0IGRpc3QgPSAzMCArIE1hdGgucmFuZG9tKCkgKiA2NTtcbiAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCA0ICsgTWF0aC5yYW5kb20oKSAqIDQsIGNvbG9yLCAwLjk1KTtcbiAgICAgIHRoaXMuZnhSb290LmFkZChkb3QpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZG90LFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nbGUpICogZGlzdCxcbiAgICAgICAgeTogeSArIE1hdGguc2luKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogMC4yLFxuICAgICAgICBkdXJhdGlvbjogNDIwICsgTWF0aC5yYW5kb20oKSAqIDIwMCxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBkb3QuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dChcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIG1lc3NhZ2U6IHN0cmluZyxcbiAgICBjb2xvcjogc3RyaW5nLFxuICAgIGZvbnRTaXplID0gMThcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIG1lc3NhZ2UsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiBgJHtmb250U2l6ZX1weGAsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5meFJvb3QuYWRkKHR4dCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHkgLSA0OCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDExNTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gUkVTUE9OU0lWRSBMQVlPVVQgPT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IGggPSB0aGlzLnZpZXdIO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3ODA7XG4gICAgY29uc3QgaHVkSCA9IGNvbXBhY3QgPyA0NiA6IDU0O1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZHMgY2xlYW5seVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMubGFiQmcuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgdGhpcy5ncmVlbmhvdXNlQmcuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBGbGFzaGxpZ2h0IHN0cmV0Y2hlcyBhY3Jvc3Mgdmlld3BvcnRcbiAgICB0aGlzLmZsYXNobGlnaHRJbWFnZS5zZXREaXNwbGF5U2l6ZSh3LCBoKTtcblxuICAgIC8vIEhVRCBCYXJcbiAgICB0aGlzLmh1ZEJhckJnLmNsZWFyKCk7XG4gICAgdGhpcy5odWRCYXJCZy5maWxsU3R5bGUoMHhmNmZjZmIsIDAuOTYpO1xuICAgIHRoaXMuaHVkQmFyQmcuZmlsbFJlY3QoMCwgMCwgdywgaHVkSCk7XG4gICAgdGhpcy5odWRCYXJCZy5saW5lU3R5bGUoMiwgMHhiYWRiZDYsIDEpO1xuICAgIHRoaXMuaHVkQmFyQmcubGluZUJldHdlZW4oMCwgaHVkSCwgdywgaHVkSCk7XG5cbiAgICBjb25zdCBjeSA9IGh1ZEggKiAwLjU7XG4gICAgY29uc3QgaXNCbG9vZCA9IHRoaXMuc3RhdGlvbiA9PT0gJ2Jsb29kX2JhbmsnO1xuXG4gICAgLy8gU3RhdGlvbiB0YWJzIG9uIGxlZnQgKGluc2V0IGNsZWFubHkgZnJvbSB0b3AtbGVmdCBob3N0IG1lbnUpXG4gICAgY29uc3QgdGFiVyA9IGNvbXBhY3QgPyAxMDYgOiAxMzA7XG4gICAgY29uc3QgdGFiSCA9IGNvbXBhY3QgPyAzMiA6IDM2O1xuICAgIGNvbnN0IGxlZnRQYWQgPSBjb21wYWN0ID8gMTYgOiAyMDtcblxuICAgIHRoaXMudGFiQmxvb2RCdG4uc2V0UG9zaXRpb24obGVmdFBhZCArIHRhYlcgKiAwLjUsIGN5KTtcbiAgICB0aGlzLnRhYkJsb29kQmcuY2xlYXIoKTtcbiAgICB0aGlzLnRhYkJsb29kQmcuZmlsbFN0eWxlKGlzQmxvb2QgPyAweGQ3MjYzZCA6IDB4ZTNmMmYwLCAxKTtcbiAgICB0aGlzLnRhYkJsb29kQmcubGluZVN0eWxlKDIsIGlzQmxvb2QgPyAweDhmMTAyMyA6IDB4OGFiOGI0LCAxKTtcbiAgICB0aGlzLnRhYkJsb29kQmcuZmlsbFJvdW5kZWRSZWN0KC10YWJXIC8gMiwgLXRhYkggLyAyLCB0YWJXLCB0YWJILCA4KTtcbiAgICB0aGlzLnRhYkJsb29kQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXRhYlcgLyAyLCAtdGFiSCAvIDIsIHRhYlcsIHRhYkgsIDgpO1xuICAgIHRoaXMudGFiQmxvb2RMYWJlbFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTEuNXB4JyA6ICcxMy41cHgnKVxuICAgICAgLnNldENvbG9yKGlzQmxvb2QgPyAnI2ZmZmZmZicgOiAnIzE2M2Q0YScpO1xuXG4gICAgdGhpcy50YWJHcmVlbkJ0bi5zZXRQb3NpdGlvbihsZWZ0UGFkICsgdGFiVyArIDggKyB0YWJXICogMC41LCBjeSk7XG4gICAgdGhpcy50YWJHcmVlbkJnLmNsZWFyKCk7XG4gICAgY29uc3Qgd2VlZEFsZXJ0ID0gdGhpcy53ZWVkcy5sZW5ndGggPiAwICYmIGlzQmxvb2Q7XG4gICAgdGhpcy50YWJHcmVlbkJnLmZpbGxTdHlsZSghaXNCbG9vZCA/IDB4MGY4YTc3IDogd2VlZEFsZXJ0ID8gMHg4ZTI0YWEgOiAweGUzZjJmMCwgMSk7XG4gICAgdGhpcy50YWJHcmVlbkJnLmxpbmVTdHlsZSgyLCAhaXNCbG9vZCA/IDB4MDc1MjQ3IDogd2VlZEFsZXJ0ID8gMHhmZmQxNjYgOiAweDhhYjhiNCwgMSk7XG4gICAgdGhpcy50YWJHcmVlbkJnLmZpbGxSb3VuZGVkUmVjdCgtdGFiVyAvIDIsIC10YWJIIC8gMiwgdGFiVywgdGFiSCwgOCk7XG4gICAgdGhpcy50YWJHcmVlbkJnLnN0cm9rZVJvdW5kZWRSZWN0KC10YWJXIC8gMiwgLXRhYkggLyAyLCB0YWJXLCB0YWJILCA4KTtcbiAgICB0aGlzLnRhYkdyZWVuTGFiZWxcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExLjVweCcgOiAnMTMuNXB4JylcbiAgICAgIC5zZXRDb2xvcighaXNCbG9vZCB8fCB3ZWVkQWxlcnQgPyAnI2ZmZmZmZicgOiAnIzE2M2Q0YScpO1xuXG4gICAgLy8gUmlnaHQgYnV0dG9ucyAoQ2hhcnQgKyBNdXRlKVxuICAgIGNvbnN0IHJpZ2h0QnRuVyA9IGNvbXBhY3QgPyA2NCA6IDc0O1xuICAgIGNvbnN0IHJpZ2h0QnRuSCA9IGNvbXBhY3QgPyAzMCA6IDM0O1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRQb3NpdGlvbih3IC0gMTQgLSByaWdodEJ0blcgKiAwLjUsIGN5KTtcbiAgICB0aGlzLm11dGVCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxTdHlsZSgweGUzZjJmMCwgMSk7XG4gICAgdGhpcy5tdXRlQnRuQmcubGluZVN0eWxlKDIsIDB4MjA1YzZiLCAxKTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsUm91bmRlZFJlY3QoLXJpZ2h0QnRuVyAvIDIsIC1yaWdodEJ0bkggLyAyLCByaWdodEJ0blcsIHJpZ2h0QnRuSCwgOCk7XG4gICAgdGhpcy5tdXRlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXJpZ2h0QnRuVyAvIDIsIC1yaWdodEJ0bkggLyAyLCByaWdodEJ0blcsIHJpZ2h0QnRuSCwgOCk7XG4gICAgdGhpcy5tdXRlQnRuTGFiZWwuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxMi41cHgnKTtcblxuICAgIHRoaXMuY2hhcnRCdG4uc2V0UG9zaXRpb24odyAtIDE0IC0gcmlnaHRCdG5XIC0gOCAtIHJpZ2h0QnRuVyAqIDAuNSwgY3kpO1xuICAgIHRoaXMuY2hhcnRCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMuY2hhcnRCdG5CZy5maWxsU3R5bGUoMHgxYjRiNWEsIDEpO1xuICAgIHRoaXMuY2hhcnRCdG5CZy5saW5lU3R5bGUoMiwgMHgwZjJkMzgsIDEpO1xuICAgIHRoaXMuY2hhcnRCdG5CZy5maWxsUm91bmRlZFJlY3QoLXJpZ2h0QnRuVyAvIDIsIC1yaWdodEJ0bkggLyAyLCByaWdodEJ0blcsIHJpZ2h0QnRuSCwgOCk7XG4gICAgdGhpcy5jaGFydEJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1yaWdodEJ0blcgLyAyLCAtcmlnaHRCdG5IIC8gMiwgcmlnaHRCdG5XLCByaWdodEJ0bkgsIDgpO1xuXG4gICAgLy8gQ2VudGVyIG1ldHJpY3MgZXZlbmx5IHNwYWNlZCBiZXR3ZWVuIHRhYnMgYW5kIHJpZ2h0IGJ1dHRvbnNcbiAgICBjb25zdCBtZXRyaWNzTGVmdCA9IGxlZnRQYWQgKyB0YWJXICogMiArIDIwO1xuICAgIGNvbnN0IG1ldHJpY3NSaWdodCA9IHcgLSAxNCAtIHJpZ2h0QnRuVyAqIDIgLSAyMDtcbiAgICBjb25zdCBtZXRyaWNzU3BhbiA9IE1hdGgubWF4KDE4MCwgbWV0cmljc1JpZ2h0IC0gbWV0cmljc0xlZnQpO1xuICAgIGNvbnN0IGZvbnRTaXplID0gY29tcGFjdCA/ICcxMi41cHgnIDogJzE1cHgnO1xuXG4gICAgdGhpcy5zY29yZVRleHQuc2V0UG9zaXRpb24obWV0cmljc0xlZnQgKyBtZXRyaWNzU3BhbiAqIDAuMTYsIGN5KS5zZXRGb250U2l6ZShmb250U2l6ZSk7XG4gICAgdGhpcy50cnVzdFRleHQuc2V0UG9zaXRpb24obWV0cmljc0xlZnQgKyBtZXRyaWNzU3BhbiAqIDAuNDQsIGN5KS5zZXRGb250U2l6ZShmb250U2l6ZSk7XG4gICAgdGhpcy5saXZlc1RleHRcbiAgICAgIC5zZXRQb3NpdGlvbihtZXRyaWNzTGVmdCArIG1ldHJpY3NTcGFuICogMC43LCBjeSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnKTtcbiAgICB0aGlzLndhdmVUZXh0LnNldFBvc2l0aW9uKG1ldHJpY3NMZWZ0ICsgbWV0cmljc1NwYW4gKiAwLjksIGN5KS5zZXRGb250U2l6ZShmb250U2l6ZSk7XG5cbiAgICAvLyBEaXNhc3RlciBCYW5uZXJcbiAgICBjb25zdCBiYW5uZXJIID0gMzI7XG4gICAgdGhpcy5kaXNhc3RlckJhbm5lclJvb3Quc2V0UG9zaXRpb24oMCwgaHVkSCArIGJhbm5lckggKiAwLjUpO1xuICAgIHRoaXMuZGlzYXN0ZXJCZy5jbGVhcigpO1xuICAgIGNvbnN0IGJhbm5lckNvbG9yID1cbiAgICAgIHRoaXMuZGlzYXN0ZXIgPT09ICdwb3dlcl9vdXRhZ2UnXG4gICAgICAgID8gMHgxNjI5MzZcbiAgICAgICAgOiB0aGlzLmRpc2FzdGVyID09PSAnd2VlZF9vdXRicmVhaydcbiAgICAgICAgPyAweDdiMWZhMlxuICAgICAgICA6IDB4YzgxZTM3O1xuICAgIHRoaXMuZGlzYXN0ZXJCZy5maWxsU3R5bGUoYmFubmVyQ29sb3IsIDAuOTUpO1xuICAgIHRoaXMuZGlzYXN0ZXJCZy5maWxsUmVjdCgwLCAtYmFubmVySCAvIDIsIHcsIGJhbm5lckgpO1xuICAgIHRoaXMuZGlzYXN0ZXJUZXh0LnNldFBvc2l0aW9uKHcgKiAwLjUsIDApLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuXG4gICAgLy8gQmxvb2QgQmFuayBQYXRpZW50cyAmIERvbm9yIEJhZ3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMucGF0aWVudHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhdGllbnRzW2ldO1xuICAgICAgaWYgKHApIHRoaXMubGF5b3V0UGF0aWVudENhcmQocCwgaSk7XG4gICAgfVxuICAgIHRoaXMubGF5b3V0RG9ub3JCYWdzKCk7XG5cbiAgICAvLyBDb3VudGVyIGhpbnRcbiAgICB0aGlzLmNvdW50ZXJIaW50VGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggLSAoY29tcGFjdCA/IDE0IDogMTgpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTEuNXB4JyA6ICcxMy41cHgnKTtcblxuICAgIC8vIEdyZWVuaG91c2Ugd2VlZHMgJiBsYXlvdXRcbiAgICBmb3IgKGNvbnN0IHdlZWQgb2YgdGhpcy53ZWVkcykge1xuICAgICAgd2VlZC5jb250YWluZXIuc2V0UG9zaXRpb24od2VlZC5ub3JtWCAqIHcsIHdlZWQubm9ybVkgKiBoKTtcbiAgICB9XG4gICAgdGhpcy5yZWJ1aWxkR3JlZW5ob3VzZVVJKCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFBhdGllbnRDYXJkKGNhcmQ6IFBhdGllbnRDYXJkVmlldywgc2xvdEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy52aWV3VztcbiAgICBjb25zdCBoID0gdGhpcy52aWV3SDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzgwO1xuICAgIGNvbnN0IGh1ZEggPSBjb21wYWN0ID8gNDYgOiA1NDtcbiAgICBjb25zdCB0b3BTYWZlID0gaHVkSCArICh0aGlzLmRpc2FzdGVyICE9PSAnbm9uZScgPyA0MiA6IDE2KTtcblxuICAgIGNvbnN0IGdhcCA9IGNvbXBhY3QgPyAxMCA6IDE4O1xuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4oMzEwLCBNYXRoLmZsb29yKCh3IC0gMzIgLSBnYXAgKiAyKSAvIDMpKTtcbiAgICBjb25zdCBjYXJkSCA9IGNvbXBhY3QgPyBNYXRoLm1pbigxMzgsIGggKiAwLjM2KSA6IE1hdGgubWluKDE4MiwgaCAqIDAuMzApO1xuICAgIGNhcmQuY2FyZFcgPSBjYXJkVztcbiAgICBjYXJkLmNhcmRIID0gY2FyZEg7XG5cbiAgICBjb25zdCB0b3RhbFcgPSBjYXJkVyAqIDMgKyBnYXAgKiAyO1xuICAgIGNvbnN0IHN0YXJ0WCA9ICh3IC0gdG90YWxXKSAqIDAuNSArIGNhcmRXICogMC41O1xuICAgIGNvbnN0IGN4ID0gc3RhcnRYICsgc2xvdEluZGV4ICogKGNhcmRXICsgZ2FwKTtcbiAgICBjb25zdCBjeSA9IHRvcFNhZmUgKyBjYXJkSCAqIDAuNSArIChjb21wYWN0ID8gNCA6IDEyKTtcblxuICAgIGNhcmQuY29udGFpbmVyLnNldFBvc2l0aW9uKGN4LCBjeSk7XG4gICAgY2FyZC5oaXRab25lLnNldFNpemUoY2FyZFcsIGNhcmRIKTtcblxuICAgIC8vIENhcmQgYmFja2dyb3VuZFxuICAgIGNhcmQuYmcuY2xlYXIoKTtcbiAgICBjYXJkLmJnLmZpbGxTdHlsZSgweGY5ZmRmZCwgMC45Nik7XG4gICAgY2FyZC5iZy5saW5lU3R5bGUoY2FyZC5kYXRhLmlzVHJhdW1hID8gMy41IDogMi41LCBjYXJkLmRhdGEuaXNUcmF1bWEgPyAweGQ3MjYzZCA6IDB4MjA1YzZiLCAxKTtcbiAgICBjYXJkLmJnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDEyKTtcbiAgICBjYXJkLmJnLnN0cm9rZVJvdW5kZWRSZWN0KC1jYXJkVyAvIDIsIC1jYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTIpO1xuXG4gICAgLy8gUG9ydHJhaXQgb24gbGVmdFxuICAgIGNvbnN0IHBTY2FsZSA9IGNvbXBhY3QgPyAwLjEzIDogMC4xODtcbiAgICBjYXJkLnBvcnRyYWl0LnNldFBvc2l0aW9uKC1jYXJkVyAvIDIgKyAoY29tcGFjdCA/IDM2IDogNDgpLCAtY2FyZEggKiAwLjAyKS5zZXRTY2FsZShwU2NhbGUpO1xuXG4gICAgLy8gVGV4dCBjb2x1bW4gb24gcmlnaHQgb2YgcG9ydHJhaXRcbiAgICBjb25zdCB0eCA9IC1jYXJkVyAvIDIgKyAoY29tcGFjdCA/IDcyIDogOTQpO1xuICAgIGNhcmQubmFtZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbih0eCwgLWNhcmRIIC8gMiArIChjb21wYWN0ID8gMTggOiAyNCkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4Jyk7XG4gICAgY2FyZC50cmF1bWFCYWRnZVxuICAgICAgLnNldFBvc2l0aW9uKHR4LCAtY2FyZEggLyAyICsgKGNvbXBhY3QgPyAzNiA6IDQ1KSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzkuNXB4JyA6ICcxMXB4Jyk7XG5cbiAgICAvLyBCbG9vZCBUeXBlIGJhZGdlIHRvcC1yaWdodFxuICAgIGNvbnN0IGJhZGdlVyA9IGNvbXBhY3QgPyA0MiA6IDUyO1xuICAgIGNvbnN0IGJhZGdlSCA9IGNvbXBhY3QgPyAzMiA6IDQwO1xuICAgIGNvbnN0IGJ4ID0gY2FyZFcgLyAyIC0gYmFkZ2VXICogMC41IC0gMTA7XG4gICAgY29uc3QgYnkgPSAtY2FyZEggLyAyICsgYmFkZ2VIICogMC41ICsgMTA7XG4gICAgY2FyZC50eXBlQmFkZ2VCZy5jbGVhcigpO1xuICAgIGNhcmQudHlwZUJhZGdlQmcuZmlsbFN0eWxlKDB4ZDcyNjNkLCAxKTtcbiAgICBjYXJkLnR5cGVCYWRnZUJnLmZpbGxSb3VuZGVkUmVjdChieCAtIGJhZGdlVyAvIDIsIGJ5IC0gYmFkZ2VIIC8gMiwgYmFkZ2VXLCBiYWRnZUgsIDgpO1xuICAgIGNhcmQudHlwZVRleHQuc2V0UG9zaXRpb24oYngsIGJ5KS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE5cHgnIDogJzI0cHgnKTtcblxuICAgIC8vIEdlbm90eXBlICYgQW50aWdlbi9BbnRpYm9keSBkZXRhaWxzXG4gICAgY2FyZC5nZW5vVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHR4LCBjYXJkSCAqIDAuMDQpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMS41cHgnIDogJzEzLjVweCcpO1xuICAgIGNhcmQuYWdBYlRleHRcbiAgICAgIC5zZXRQb3NpdGlvbih0eCwgY2FyZEggKiAwLjE1KVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTEuNXB4Jyk7XG5cbiAgICB0aGlzLnJlZHJhd1BhdGllbnRUaW1lckJhcihjYXJkKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3UGF0aWVudFRpbWVyQmFyKGNhcmQ6IFBhdGllbnRDYXJkVmlldyk6IHZvaWQge1xuICAgIGNvbnN0IGJhclcgPSBjYXJkLmNhcmRXIC0gMjA7XG4gICAgY29uc3QgYmFySCA9IDg7XG4gICAgY29uc3QgYnggPSAtYmFyVyAvIDI7XG4gICAgY29uc3QgYnkgPSBjYXJkLmNhcmRIIC8gMiAtIDE0O1xuICAgIGNvbnN0IHBjdCA9IFBoYXNlci5NYXRoLkNsYW1wKGNhcmQuZGF0YS50aW1lUmVtYWluaW5nIC8gY2FyZC5kYXRhLm1heFRpbWUsIDAsIDEpO1xuXG4gICAgY2FyZC50aW1lckJhckJnLmNsZWFyKCk7XG4gICAgY2FyZC50aW1lckJhckJnLmZpbGxTdHlsZSgweGQ2ZTllNiwgMSk7XG4gICAgY2FyZC50aW1lckJhckJnLmZpbGxSb3VuZGVkUmVjdChieCwgYnksIGJhclcsIGJhckgsIDQpO1xuXG4gICAgY2FyZC50aW1lckJhckZpbGwuY2xlYXIoKTtcbiAgICBjb25zdCBmaWxsQ29sb3IgPSBwY3QgPiAwLjUgPyAweDEwYjk4MSA6IHBjdCA+IDAuMjUgPyAweGY1OWUwYiA6IDB4ZDcyNjNkO1xuICAgIGNhcmQudGltZXJCYXJGaWxsLmZpbGxTdHlsZShmaWxsQ29sb3IsIDEpO1xuICAgIGNhcmQudGltZXJCYXJGaWxsLmZpbGxSb3VuZGVkUmVjdChieCwgYnksIE1hdGgubWF4KDQsIGJhclcgKiBwY3QpLCBiYXJILCA0KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0RG9ub3JCYWdzKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IGggPSB0aGlzLnZpZXdIO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3ODA7XG4gICAgY29uc3QgY291bnQgPSB0aGlzLmRvbm9yQmFncy5sZW5ndGg7XG4gICAgaWYgKGNvdW50ID09PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBzcGFjaW5nID0gTWF0aC5taW4oY29tcGFjdCA/IDExNiA6IDE2NCwgKHcgLSA0MCkgLyBjb3VudCk7XG4gICAgY29uc3QgdG90YWxXID0gc3BhY2luZyAqIChjb3VudCAtIDEpO1xuICAgIGNvbnN0IHN0YXJ0WCA9IHcgKiAwLjUgLSB0b3RhbFcgKiAwLjU7XG4gICAgY29uc3QgY291bnRlclkgPSBoICogKGNvbXBhY3QgPyAwLjc0IDogMC43Nik7XG4gICAgY29uc3QgYmFnU3ByaXRlU2NhbGUgPSBjb21wYWN0ID8gMC4zNCA6IDAuNDY7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGJhZyA9IHRoaXMuZG9ub3JCYWdzW2ldO1xuICAgICAgaWYgKCFiYWcpIGNvbnRpbnVlO1xuICAgICAgYmFnLmhvbWVYID0gc3RhcnRYICsgaSAqIHNwYWNpbmc7XG4gICAgICBiYWcuaG9tZVkgPSBjb3VudGVyWTtcbiAgICAgIGJhZy5zcHJpdGUuc2V0U2NhbGUoYmFnU3ByaXRlU2NhbGUpO1xuICAgICAgYmFnLnNoYWRvdy5zZXRQb3NpdGlvbigwLCBjb21wYWN0ID8gNDIgOiA1OCkuc2V0U2NhbGUoY29tcGFjdCA/IDAuNzggOiAxKTtcbiAgICAgIGJhZy50eXBlVGV4dFxuICAgICAgICAuc2V0UG9zaXRpb24oMCwgY29tcGFjdCA/IC00IDogLTYpXG4gICAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzIwcHgnIDogJzI2cHgnKTtcbiAgICAgIGJhZy5nZW5vVGV4dFxuICAgICAgICAuc2V0UG9zaXRpb24oMCwgY29tcGFjdCA/IDEyIDogMTYpXG4gICAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKTtcbiAgICAgIGJhZy5hZ1RleHRcbiAgICAgICAgLnNldFBvc2l0aW9uKDAsIGNvbXBhY3QgPyAzNiA6IDQ4KVxuICAgICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4Jyk7XG5cbiAgICAgIGlmICghYmFnLmlzRHJhZ2dpbmcpIHtcbiAgICAgICAgYmFnLmNvbnRhaW5lci5zZXRQb3NpdGlvbihcbiAgICAgICAgICBiYWcuaG9tZVgsXG4gICAgICAgICAgYmFnLmRhdGEuaWQgPT09IHRoaXMuc2VsZWN0ZWRCYWdJZCA/IGJhZy5ob21lWSAtIDEyIDogYmFnLmhvbWVZXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSHVkVGV4dCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG4gICAgdGhpcy50cnVzdFRleHQuc2V0VGV4dChgVFJVU1QgJHt0aGlzLnRydXN0fWApO1xuICAgIHRoaXMubGl2ZXNUZXh0LnNldFRleHQoJ1x1MjY2NSAnLnJlcGVhdCh0aGlzLmxpdmVzKS50cmltKCkgfHwgJ1x1MjAxNCcpO1xuICAgIHRoaXMud2F2ZVRleHQuc2V0VGV4dChgV0FWRSAke3RoaXMud2F2ZX1gKTtcblxuICAgIGNvbnN0IHdlZWRUYWcgPSB0aGlzLndlZWRzLmxlbmd0aCA+IDAgPyBgICgke3RoaXMud2VlZHMubGVuZ3RofSEpYCA6ICcnO1xuICAgIHRoaXMudGFiR3JlZW5MYWJlbC5zZXRUZXh0KGBHUkVFTkhPVVNFJHt3ZWVkVGFnfWApO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gV0lORE9XLkdBTUUgSEFORExFID09PT09PT09PT09PT09PT09PT09XG5cbiAgcHJpdmF0ZSBnZXRTbmFwc2hvdFN0YXRlKCk6IEdhbWVIYW5kbGVTdGF0ZSB7XG4gICAgY29uc3Qgc2VsZWN0ZWRCYWcgPSB0aGlzLmRvbm9yQmFncy5maW5kKChiKSA9PiBiICYmIGIuZGF0YS5pZCA9PT0gdGhpcy5zZWxlY3RlZEJhZ0lkKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHN0YXRpb246IHRoaXMuc3RhdGlvbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgIHRydXN0OiB0aGlzLnRydXN0LFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICB3YXZlOiB0aGlzLndhdmUsXG4gICAgICB0cmFuc2Z1c2lvbnM6IHRoaXMudHJhbnNmdXNpb25zLFxuICAgICAgYmxvb21zOiB0aGlzLmJsb29tcyxcbiAgICAgIG11dGFudHM6IHRoaXMubXV0YW50cyxcbiAgICAgIGRpc2FzdGVyOiB0aGlzLmRpc2FzdGVyLFxuICAgICAgZGlzYXN0ZXJUaW1lTGVmdDogTnVtYmVyKHRoaXMuZGlzYXN0ZXJUaW1lTGVmdC50b0ZpeGVkKDEpKSxcbiAgICAgIGFjdGl2ZVBhdGllbnRzOiB0aGlzLnBhdGllbnRzLmZpbHRlcigocCkgPT4gcCAhPT0gbnVsbCkubGVuZ3RoLFxuICAgICAgYWN0aXZlV2VlZHM6IHRoaXMud2VlZHMubGVuZ3RoLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5wb2ludGVyWCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5wb2ludGVyWSksXG4gICAgICAgIHNlbGVjdGVkQmFnVHlwZTogc2VsZWN0ZWRCYWcgPyBzZWxlY3RlZEJhZy5kYXRhLmJsb29kVHlwZSA6IG51bGwsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93R2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lSGFuZGxlU3RhdGUge1xuICAgICAgICByZXR1cm4gc2VsZi5nZXRTbmFwc2hvdFN0YXRlKCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc3RlcFNpbXVsYXRpb24oc3RlcER0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN3aXRjaFN0YXRpb24oc3RhdGlvbjogU3RhdGlvbklkKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc3dpdGNoU3RhdGlvbihzdGF0aW9uKTtcbiAgICAgIH0sXG4gICAgICB0cmlnZ2VyRGlzYXN0ZXIodHlwZTogRGlzYXN0ZXJUeXBlKTogdm9pZCB7XG4gICAgICAgIHNlbGYudHJpZ2dlckRpc2FzdGVyKHR5cGUpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdzZnhfcGlja3VwJ1xuICB8ICdzZnhfZHJvcCdcbiAgfCAnc2Z4X3RyYW5zZnVzZSdcbiAgfCAnc2Z4X2NsdW1wJ1xuICB8ICdzZnhfYmxvb20nXG4gIHwgJ3NmeF93ZWVkJ1xuICB8ICdzZnhfY2xpY2snXG4gIHwgJ3NmeF9zaXJlbic7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgYmdtOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGN0eCA9ICh0aGlzLnNjZW5lLnNvdW5kIGFzIFBoYXNlci5Tb3VuZC5XZWJBdWRpb1NvdW5kTWFuYWdlcikuY29udGV4dDtcbiAgICAgIGlmIChjdHggJiYgY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICB2b2lkIGN0eC5yZXN1bWUoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBpZiBIVE1MNSBhdWRpbyBtYW5hZ2VyXG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmJnbSAmJiB0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cygnbGFiX2JnbScpKSB7XG4gICAgICB0aGlzLmJnbSA9IHRoaXMuc2NlbmUuc291bmQuYWRkKCdsYWJfYmdtJywge1xuICAgICAgICBsb29wOiB0cnVlLFxuICAgICAgICB2b2x1bWU6IHRoaXMubXV0ZWQgPyAwIDogMC4zNCxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLmlzUGxheWluZyAmJiAhdGhpcy5tdXRlZCkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjY1KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5zY2VuZS5zb3VuZC5wbGF5KGtleSwgeyB2b2x1bWUgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTYWZlIGd1YXJkIGlmIGF1ZGlvIGNvbnRleHQgaXMgbG9ja2VkXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIHRoaXMuc2NlbmUuc291bmQubXV0ZSA9IHRoaXMubXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtICYmICdzZXRWb2x1bWUnIGluIHRoaXMuYmdtKSB7XG4gICAgICAodGhpcy5iZ20gYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmQpLnNldFZvbHVtZSh0aGlzLm11dGVkID8gMCA6IDAuMzQpO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbS5zdG9wKCk7XG4gICAgICB0aGlzLmJnbS5kZXN0cm95KCk7XG4gICAgICB0aGlzLmJnbSA9IG51bGw7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgQmxvb2RQcm9maWxlLCBCbG9vZFR5cGUsIEZsb3dlck9yZGVyLCBGbG93ZXJWYXJpZXR5LCBUcmFuc2Z1c2lvblJlc3VsdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQkxPT0RfUFJPRklMRVM6IFJlY29yZDxCbG9vZFR5cGUsIEJsb29kUHJvZmlsZT4gPSB7XG4gIEE6IHtcbiAgICB0eXBlOiAnQScsXG4gICAgZ2Vub3R5cGVzOiBbJ0lcdTFEMkMgSVx1MUQyQycsICdJXHUxRDJDIGknXSxcbiAgICBhbnRpZ2VuczogWydBJ10sXG4gICAgYW50aWJvZGllczogWydBbnRpLUInXSxcbiAgICBhbnRpZ2VuTGFiZWw6ICdBbnRpZ2VuIEEnLFxuICAgIGFudGlib2R5TGFiZWw6ICdBbnRpLUInLFxuICAgIHJvbGVUYWc6ICdBY2NlcHRzIEEsIE8nLFxuICB9LFxuICBCOiB7XG4gICAgdHlwZTogJ0InLFxuICAgIGdlbm90eXBlczogWydJXHUxRDJFIElcdTFEMkUnLCAnSVx1MUQyRSBpJ10sXG4gICAgYW50aWdlbnM6IFsnQiddLFxuICAgIGFudGlib2RpZXM6IFsnQW50aS1BJ10sXG4gICAgYW50aWdlbkxhYmVsOiAnQW50aWdlbiBCJyxcbiAgICBhbnRpYm9keUxhYmVsOiAnQW50aS1BJyxcbiAgICByb2xlVGFnOiAnQWNjZXB0cyBCLCBPJyxcbiAgfSxcbiAgQUI6IHtcbiAgICB0eXBlOiAnQUInLFxuICAgIGdlbm90eXBlczogWydJXHUxRDJDIElcdTFEMkUnXSxcbiAgICBhbnRpZ2VuczogWydBJywgJ0InXSxcbiAgICBhbnRpYm9kaWVzOiBbXSxcbiAgICBhbnRpZ2VuTGFiZWw6ICdBICYgQiAoQ29kb20uKScsXG4gICAgYW50aWJvZHlMYWJlbDogJ05vbmUnLFxuICAgIHJvbGVUYWc6ICdVbml2ZXJzYWwgUmVjaXBpZW50JyxcbiAgfSxcbiAgTzoge1xuICAgIHR5cGU6ICdPJyxcbiAgICBnZW5vdHlwZXM6IFsnaSBpJ10sXG4gICAgYW50aWdlbnM6IFtdLFxuICAgIGFudGlib2RpZXM6IFsnQW50aS1BJywgJ0FudGktQiddLFxuICAgIGFudGlnZW5MYWJlbDogJ05vbmUnLFxuICAgIGFudGlib2R5TGFiZWw6ICdBbnRpLUEgJiBBbnRpLUInLFxuICAgIHJvbGVUYWc6ICdVbml2ZXJzYWwgRG9ub3InLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEJMT09EX1RZUEVTOiBCbG9vZFR5cGVbXSA9IFsnQScsICdCJywgJ0FCJywgJ08nXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHBpY2tSYW5kb21HZW5vdHlwZSh0eXBlOiBCbG9vZFR5cGUpOiBzdHJpbmcge1xuICBjb25zdCBsaXN0ID0gQkxPT0RfUFJPRklMRVNbdHlwZV0uZ2Vub3R5cGVzO1xuICByZXR1cm4gbGlzdFtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBsaXN0Lmxlbmd0aCldO1xufVxuXG4vKipcbiAqIEVuZm9yY2VzIGF1dGhlbnRpYyBIUyBCaW9sb2d5IEFCTyByZWQtYmxvb2QtY2VsbCBjb21wYXRpYmlsaXR5OlxuICogUmVjaXBpZW50IHBsYXNtYSBhbnRpYm9kaWVzIGF0dGFjayBtYXRjaGluZyBkb25vciBSQkMgYW50aWdlbnMgLT4gYWdnbHV0aW5hdGlvbiFcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNoZWNrVHJhbnNmdXNpb24oZG9ub3I6IEJsb29kVHlwZSwgcmVjaXBpZW50OiBCbG9vZFR5cGUpOiBUcmFuc2Z1c2lvblJlc3VsdCB7XG4gIGNvbnN0IGRvbm9yUHJvZmlsZSA9IEJMT09EX1BST0ZJTEVTW2Rvbm9yXTtcbiAgY29uc3QgcmVjUHJvZmlsZSA9IEJMT09EX1BST0ZJTEVTW3JlY2lwaWVudF07XG5cbiAgY29uc3QgYXR0YWNrZWQ6IHN0cmluZ1tdID0gW107XG4gIGNvbnN0IGFudGlib2RpZXM6IHN0cmluZ1tdID0gW107XG5cbiAgZm9yIChjb25zdCBhZyBvZiBkb25vclByb2ZpbGUuYW50aWdlbnMpIHtcbiAgICBjb25zdCBtYXRjaGluZ0FiID0gYEFudGktJHthZ31gO1xuICAgIGlmIChyZWNQcm9maWxlLmFudGlib2RpZXMuaW5jbHVkZXMobWF0Y2hpbmdBYikpIHtcbiAgICAgIGF0dGFja2VkLnB1c2goYWcpO1xuICAgICAgYW50aWJvZGllcy5wdXNoKG1hdGNoaW5nQWIpO1xuICAgIH1cbiAgfVxuXG4gIGlmIChhdHRhY2tlZC5sZW5ndGggPT09IDApIHtcbiAgICBpZiAoZG9ub3IgPT09ICdPJyAmJiByZWNpcGllbnQgIT09ICdPJykge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2FmZTogdHJ1ZSxcbiAgICAgICAgcmVhc29uOiBgU2FmZSEgVHlwZSBPIChpaSkgaGFzIG5vIEEvQiBhbnRpZ2VucyBcdTIwMTQgdW5pdmVyc2FsIHJlZC1jZWxsIGRvbm9yLmAsXG4gICAgICB9O1xuICAgIH1cbiAgICBpZiAocmVjaXBpZW50ID09PSAnQUInICYmIGRvbm9yICE9PSAnQUInKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzYWZlOiB0cnVlLFxuICAgICAgICByZWFzb246IGBTYWZlISBUeXBlIEFCIChJXHUxRDJDSVx1MUQyRSkgaGFzIG5vIHBsYXNtYSBhbnRpYm9kaWVzIFx1MjAxNCB1bml2ZXJzYWwgcmVjaXBpZW50LmAsXG4gICAgICB9O1xuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgc2FmZTogdHJ1ZSxcbiAgICAgIHJlYXNvbjogYFNhZmUgZXhhY3QgbWF0Y2ghIERvbm9yICR7ZG9ub3J9IG1hdGNoZXMgUmVjaXBpZW50ICR7cmVjaXBpZW50fS5gLFxuICAgIH07XG4gIH1cblxuICBjb25zdCBhYlN0ciA9IGFudGlib2RpZXMuam9pbignICYgJyk7XG4gIGNvbnN0IGFnU3RyID0gYXR0YWNrZWQuam9pbignICYgJyk7XG4gIHJldHVybiB7XG4gICAgc2FmZTogZmFsc2UsXG4gICAgY2x1bXBpbmdBbnRpYm9keTogYWJTdHIsXG4gICAgYXR0YWNrZWRBbnRpZ2VuOiBhZ1N0cixcbiAgICByZWFzb246IGBSZWNpcGllbnQgVHlwZSAke3JlY2lwaWVudH0gaGFzICR7YWJTdHJ9IGFudGlib2RpZXMgdGhhdCBjbHVtcGVkIERvbm9yICR7ZG9ub3J9J3MgJHthZ1N0cn0gYW50aWdlbihzKSFgLFxuICB9O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEZsb3dlck1ldGEge1xuICB2YXJpZXR5OiBGbG93ZXJWYXJpZXR5O1xuICBuYW1lOiBzdHJpbmc7XG4gIGdlbm90eXBlOiBzdHJpbmc7XG4gIGFsbGVsZXM6IFtzdHJpbmcsIHN0cmluZ107XG4gIGZyYW1lOiBudW1iZXI7XG4gIGFjY2VudENvbG9yOiBudW1iZXI7XG4gIGhleENvbG9yOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBGTE9XRVJfTUVUQTogUmVjb3JkPEZsb3dlclZhcmlldHksIEZsb3dlck1ldGE+ID0ge1xuICByZWQ6IHtcbiAgICB2YXJpZXR5OiAncmVkJyxcbiAgICBuYW1lOiAnQ3JpbXNvbiBSZWQnLFxuICAgIGdlbm90eXBlOiAnUlInLFxuICAgIGFsbGVsZXM6IFsnUicsICdSJ10sXG4gICAgZnJhbWU6IDAsXG4gICAgYWNjZW50Q29sb3I6IDB4ZDcyNjNkLFxuICAgIGhleENvbG9yOiAnI2Q3MjYzZCcsXG4gIH0sXG4gIHdoaXRlOiB7XG4gICAgdmFyaWV0eTogJ3doaXRlJyxcbiAgICBuYW1lOiAnU25vdyBXaGl0ZScsXG4gICAgZ2Vub3R5cGU6ICdXVycsXG4gICAgYWxsZWxlczogWydXJywgJ1cnXSxcbiAgICBmcmFtZTogMSxcbiAgICBhY2NlbnRDb2xvcjogMHg3Yzk3YTYsXG4gICAgaGV4Q29sb3I6ICcjNmQ4YTk5JyxcbiAgfSxcbiAgcGluazoge1xuICAgIHZhcmlldHk6ICdwaW5rJyxcbiAgICBuYW1lOiAnQmxlbmRlZCBQaW5rJyxcbiAgICBnZW5vdHlwZTogJ1JXJyxcbiAgICBhbGxlbGVzOiBbJ1InLCAnVyddLFxuICAgIGZyYW1lOiAyLFxuICAgIGFjY2VudENvbG9yOiAweGVjNmI5NixcbiAgICBoZXhDb2xvcjogJyNkOTUzODAnLFxuICB9LFxuICBtdXRhbnQ6IHtcbiAgICB2YXJpZXR5OiAnbXV0YW50JyxcbiAgICBuYW1lOiAnQ29kb21pbmFudCBTcG90dGVkJyxcbiAgICBnZW5vdHlwZTogJ0NcdTFEM0ZDXHUxRDQyJyxcbiAgICBhbGxlbGVzOiBbJ1InLCAnVyddLFxuICAgIGZyYW1lOiAzLFxuICAgIGFjY2VudENvbG9yOiAweDliMjI0MixcbiAgICBoZXhDb2xvcjogJyM5YjIyNDInLFxuICB9LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBDcm9zc091dGNvbWUge1xuICBwdW5uZXR0OiB7IGdlbm90eXBlOiBzdHJpbmc7IHZhcmlldHk6IEZsb3dlclZhcmlldHkgfVtdO1xuICBjaG9zZW46IHsgZ2Vub3R5cGU6IHN0cmluZzsgdmFyaWV0eTogRmxvd2VyVmFyaWV0eSB9O1xuICBzdW1tYXJ5OiBzdHJpbmc7XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgYSAyeDIgUHVubmV0dCBzcXVhcmUgZm9yIHNuYXBkcmFnb24gcGFyZW50cy5cbiAqIFN0YW5kYXJkIG1vZGU6IEluY29tcGxldGUgRG9taW5hbmNlIChSICsgVyAtPiBSVyBCbGVuZGVkIFBpbmspLlxuICogR2VuZS1TcGxpY2VkIG1vZGU6IENvZG9taW5hbmNlIChSICsgVyAtPiBDXlIgQ15XIFNwb3R0ZWQgUmVkICYgV2hpdGUpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY3Jvc3NTbmFwZHJhZ29ucyhcbiAgcDE6IEZsb3dlclZhcmlldHksXG4gIHAyOiBGbG93ZXJWYXJpZXR5LFxuICBnZW5lU3BsaWNlZDogYm9vbGVhblxuKTogQ3Jvc3NPdXRjb21lIHtcbiAgY29uc3QgYTEgPSBGTE9XRVJfTUVUQVtwMV0uYWxsZWxlcztcbiAgY29uc3QgYTIgPSBGTE9XRVJfTUVUQVtwMl0uYWxsZWxlcztcblxuICBjb25zdCBwdW5uZXR0OiB7IGdlbm90eXBlOiBzdHJpbmc7IHZhcmlldHk6IEZsb3dlclZhcmlldHkgfVtdID0gW107XG4gIGZvciAobGV0IHIgPSAwOyByIDwgMjsgcisrKSB7XG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPCAyOyBjKyspIHtcbiAgICAgIGNvbnN0IHBhaXIgPSBbYTFbcl0sIGEyW2NdXS5zb3J0KCk7IC8vICdSJyBjb21lcyBiZWZvcmUgJ1cnXG4gICAgICBpZiAocGFpclswXSA9PT0gJ1InICYmIHBhaXJbMV0gPT09ICdSJykge1xuICAgICAgICBwdW5uZXR0LnB1c2goeyBnZW5vdHlwZTogJ1JSJywgdmFyaWV0eTogJ3JlZCcgfSk7XG4gICAgICB9IGVsc2UgaWYgKHBhaXJbMF0gPT09ICdXJyAmJiBwYWlyWzFdID09PSAnVycpIHtcbiAgICAgICAgcHVubmV0dC5wdXNoKHsgZ2Vub3R5cGU6ICdXVycsIHZhcmlldHk6ICd3aGl0ZScgfSk7XG4gICAgICB9IGVsc2UgaWYgKGdlbmVTcGxpY2VkKSB7XG4gICAgICAgIHB1bm5ldHQucHVzaCh7IGdlbm90eXBlOiAnQ1x1MUQzRkNcdTFENDInLCB2YXJpZXR5OiAnbXV0YW50JyB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHB1bm5ldHQucHVzaCh7IGdlbm90eXBlOiAnUlcnLCB2YXJpZXR5OiAncGluaycgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gUGljayBhIHJhbmRvbSBjZWxsIGZyb20gdGhlIDQgUHVubmV0dCBvdXRjb21lcyAod2VpZ2h0ZWQgbmF0dXJhbGx5IGJ5IE1lbmRlbGlhbi9ub24tTWVuZGVsaWFuIHJhdGlvKVxuICBjb25zdCBjaG9zZW4gPSBwdW5uZXR0W01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHB1bm5ldHQubGVuZ3RoKV07XG5cbiAgY29uc3QgY291bnRzOiBSZWNvcmQ8Rmxvd2VyVmFyaWV0eSwgbnVtYmVyPiA9IHsgcmVkOiAwLCB3aGl0ZTogMCwgcGluazogMCwgbXV0YW50OiAwIH07XG4gIGZvciAoY29uc3QgY2VsbCBvZiBwdW5uZXR0KSBjb3VudHNbY2VsbC52YXJpZXR5XSsrO1xuICBjb25zdCBwYXJ0czogc3RyaW5nW10gPSBbXTtcbiAgaWYgKGNvdW50cy5yZWQpIHBhcnRzLnB1c2goYCR7Y291bnRzLnJlZCAqIDI1fSUgUmVkYCk7XG4gIGlmIChjb3VudHMucGluaykgcGFydHMucHVzaChgJHtjb3VudHMucGluayAqIDI1fSUgUGlua2ApO1xuICBpZiAoY291bnRzLm11dGFudCkgcGFydHMucHVzaChgJHtjb3VudHMubXV0YW50ICogMjV9JSBDb2RvbS4gU3BvdHRlZGApO1xuICBpZiAoY291bnRzLndoaXRlKSBwYXJ0cy5wdXNoKGAke2NvdW50cy53aGl0ZSAqIDI1fSUgV2hpdGVgKTtcblxuICByZXR1cm4ge1xuICAgIHB1bm5ldHQsXG4gICAgY2hvc2VuLFxuICAgIHN1bW1hcnk6IHBhcnRzLmpvaW4oJyBcdTAwQjcgJyksXG4gIH07XG59XG5cbmV4cG9ydCBjb25zdCBGTE9XRVJfT1JERVJTOiBGbG93ZXJPcmRlcltdID0gW1xuICB7XG4gICAgdGFyZ2V0OiAncGluaycsXG4gICAgbGFiZWw6ICdCcmVlZCBCbGVuZGVkIFBpbmsgKFJXKScsXG4gICAgZ2Vub3R5cGVIaW50OiAnQ3Jvc3MgUlIgXHUwMEQ3IFdXIChJbmNvbXBsZXRlIERvbWluYW5jZSknLFxuICAgIHJld2FyZFNjb3JlOiAxODAsXG4gICAgcmV3YXJkVHJ1c3Q6IDIwLFxuICB9LFxuICB7XG4gICAgdGFyZ2V0OiAnbXV0YW50JyxcbiAgICBsYWJlbDogJ1NwbGljZSBDb2RvbWluYW50IFNwb3R0ZWQgKENcdTFEM0ZDXHUxRDQyKScsXG4gICAgZ2Vub3R5cGVIaW50OiAnRW5hYmxlIEdlbmUgU3BsaWNlciArIENyb3NzIFIgJiBXIGFsbGVsZXMnLFxuICAgIHJld2FyZFNjb3JlOiAzMjAsXG4gICAgcmV3YXJkVHJ1c3Q6IDM1LFxuICB9LFxuICB7XG4gICAgdGFyZ2V0OiAncmVkJyxcbiAgICBsYWJlbDogJ0N1bHRpdmF0ZSBQdXJlIENyaW1zb24gKFJSKScsXG4gICAgZ2Vub3R5cGVIaW50OiAnQ3Jvc3MgUlIgXHUwMEQ3IFJSIG9yIFJXIFx1MDBENyBSVycsXG4gICAgcmV3YXJkU2NvcmU6IDE0MCxcbiAgICByZXdhcmRUcnVzdDogMTUsXG4gIH0sXG4gIHtcbiAgICB0YXJnZXQ6ICd3aGl0ZScsXG4gICAgbGFiZWw6ICdDdWx0aXZhdGUgUHVyZSBXaGl0ZSAoV1cpJyxcbiAgICBnZW5vdHlwZUhpbnQ6ICdDcm9zcyBXVyBcdTAwRDcgV1cgb3IgUlcgXHUwMEQ3IFJXJyxcbiAgICByZXdhcmRTY29yZTogMTQwLFxuICAgIHJld2FyZFRydXN0OiAxNSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBQQVRJRU5UX05BTUVTID0gW1xuICAnTWF5YSBMaW4nLFxuICAnQXJ0aHVyIFJleWVzJyxcbiAgJ0Rldm9uIFBhdGVsJyxcbiAgJ0VsZW5hIFZhbmNlJyxcbiAgJ1NhbWlyYSBPa2Fmb3InLFxuICAnTHVjYXMgTWV5ZXInLFxuICAnTmFkaWEgQ2hlbicsXG4gICdPd2VuIEJyb29rcycsXG5dO1xuIiwgImNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcbmNvbnN0IFNUT1JBR0VfS0VZID0gJ2Jsb29kX2JhbmtfZ2VuZXRpY3NfYmVzdF9zY29yZSc7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkQmVzdFNjb3JlKCk6IFByb21pc2U8bnVtYmVyPiB7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlKSB7XG4gICAgICBjb25zdCB2YWwgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLmdldDxudW1iZXI+KFNUT1JBR0VfS0VZLCAwKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVtYmVyPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKDApLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgY29uc3QgcGFyc2VkID0gdHlwZW9mIHZhbCA9PT0gJ251bWJlcicgPyB2YWwgOiBOdW1iZXIodmFsID8/IDApO1xuICAgICAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZShwYXJzZWQpID8gcGFyc2VkIDogMDtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGxiYWNrIGJlbG93XG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IHZhbCA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgY29uc3QgcGFyc2VkID0gdmFsID8gcGFyc2VJbnQodmFsLCAxMCkgOiAwO1xuICAgIHJldHVybiBOdW1iZXIuaXNGaW5pdGUocGFyc2VkKSA/IHBhcnNlZCA6IDA7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBtZW1vcnlGYWxsYmFjay5nZXQoU1RPUkFHRV9LRVkpID8/IDA7XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVCZXN0U2NvcmUoc2NvcmU6IG51bWJlcik6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjbGVhbiA9IE1hdGguZmxvb3Ioc2NvcmUpO1xuICBtZW1vcnlGYWxsYmFjay5zZXQoU1RPUkFHRV9LRVksIGNsZWFuKTtcblxuICB0cnkge1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZSkge1xuICAgICAgYXdhaXQgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5zZXQ8bnVtYmVyPihTVE9SQUdFX0tFWSwgY2xlYW4pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbGJhY2sgYmVsb3dcbiAgfVxuXG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNUT1JBR0VfS0VZLCBTdHJpbmcoY2xlYW4pKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIHNhbmRib3hlZCBzdG9yYWdlIHJlc3RyaWN0aW9uXG4gIH1cbn1cbiIsICJleHBvcnQgaW50ZXJmYWNlIFVJSG9va3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uQ2hhcnRUb2dnbGU6IChvcGVuOiBib29sZWFuKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgVUlDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNoYXJ0TW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhbWVPdmVyT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2x1bXBCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsdW1wVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsdW1wRGV0YWlsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHN0YXJ0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBjbG9zZUNoYXJ0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN0YXJ0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHN0YXRTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdEJlc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXRUcmFuc2Z1c2lvbnM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXRCbG9vbXM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhbWVPdmVyUmVhc29uOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGNsdW1wVGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY2hhcnRPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgaG9va3M6IFVJSG9va3M7XG5cbiAgY29uc3RydWN0b3IoaG9va3M6IFVJSG9va3MpIHtcbiAgICB0aGlzLmhvb2tzID0gaG9va3M7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLmNoYXJ0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hhcnQtbW9kYWwnKSE7XG4gICAgdGhpcy5nYW1lT3Zlck92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItb3ZlcmxheScpITtcbiAgICB0aGlzLmNsdW1wQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsdW1wLWJhbm5lcicpITtcbiAgICB0aGlzLmNsdW1wVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2x1bXAtdGl0bGUnKSE7XG4gICAgdGhpcy5jbHVtcERldGFpbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbHVtcC1kZXRhaWwnKSE7XG5cbiAgICB0aGlzLnN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXJ0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuY2xvc2VDaGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbG9zZS1jaGFydC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnJlc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdGFydC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuc3RhdFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc2NvcmUnKSE7XG4gICAgdGhpcy5zdGF0QmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWJlc3QnKSE7XG4gICAgdGhpcy5zdGF0VHJhbnNmdXNpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtdHJhbnNmdXNpb25zJykhO1xuICAgIHRoaXMuc3RhdEJsb29tcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWJsb29tcycpITtcbiAgICB0aGlzLmdhbWVPdmVyUmVhc29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLXJlYXNvbicpITtcblxuICAgIHRoaXMuc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVUaXRsZSgpO1xuICAgICAgdGhpcy5ob29rcy5vblN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNsb3NlQ2hhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNldENoYXJ0T3BlbihmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVHYW1lT3ZlcigpO1xuICAgICAgdGhpcy5ob29rcy5vblJlc3RhcnQoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5nYW1lT3Zlck92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zZXRDaGFydE9wZW4oZmFsc2UpO1xuICAgIHRoaXMuaGlkZUNsdW1wQmFubmVyKCk7XG4gIH1cblxuICBwdWJsaWMgaGlkZVRpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGlzQ2hhcnRPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmNoYXJ0T3BlbjtcbiAgfVxuXG4gIHB1YmxpYyBzZXRDaGFydE9wZW4ob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuY2hhcnRPcGVuID0gb3BlbjtcbiAgICBpZiAob3Blbikge1xuICAgICAgdGhpcy5jaGFydE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNoYXJ0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICAgIHRoaXMuaG9va3Mub25DaGFydFRvZ2dsZShvcGVuKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q2x1bXBXYXJuaW5nKHRpdGxlOiBzdHJpbmcsIGRldGFpbDogc3RyaW5nLCBkdXJhdGlvbk1zID0gNDIwMCk6IHZvaWQge1xuICAgIHRoaXMuY2x1bXBUaXRsZS50ZXh0Q29udGVudCA9IHRpdGxlO1xuICAgIHRoaXMuY2x1bXBEZXRhaWwudGV4dENvbnRlbnQgPSBkZXRhaWw7XG4gICAgdGhpcy5jbHVtcEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy5jbHVtcFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5jbHVtcFRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLmNsdW1wVGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuY2x1bXBCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNsdW1wVGltZW91dCA9IG51bGw7XG4gICAgfSwgZHVyYXRpb25Ncyk7XG4gIH1cblxuICBwdWJsaWMgaGlkZUNsdW1wQmFubmVyKCk6IHZvaWQge1xuICAgIHRoaXMuY2x1bXBCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMuY2x1bXBUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuY2x1bXBUaW1lb3V0KTtcbiAgICAgIHRoaXMuY2x1bXBUaW1lb3V0ID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVPdmVyKHN0YXRzOiB7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBiZXN0U2NvcmU6IG51bWJlcjtcbiAgICB0cmFuc2Z1c2lvbnM6IG51bWJlcjtcbiAgICBibG9vbXM6IG51bWJlcjtcbiAgICBtdXRhbnRzOiBudW1iZXI7XG4gICAgcmVhc29uOiBzdHJpbmc7XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLmhpZGVDbHVtcEJhbm5lcigpO1xuICAgIHRoaXMuc2V0Q2hhcnRPcGVuKGZhbHNlKTtcbiAgICB0aGlzLnN0YXRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0cy5zY29yZSk7XG4gICAgdGhpcy5zdGF0QmVzdC50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0cy5iZXN0U2NvcmUpO1xuICAgIHRoaXMuc3RhdFRyYW5zZnVzaW9ucy50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0cy50cmFuc2Z1c2lvbnMpO1xuICAgIHRoaXMuc3RhdEJsb29tcy50ZXh0Q29udGVudCA9IGAke3N0YXRzLmJsb29tc30gKCR7c3RhdHMubXV0YW50c30gcmFyZSlgO1xuICAgIHRoaXMuZ2FtZU92ZXJSZWFzb24udGV4dENvbnRlbnQgPSBzdGF0cy5yZWFzb247XG4gICAgdGhpcy5nYW1lT3Zlck92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgaGlkZUdhbWVPdmVyKCk6IHZvaWQge1xuICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ1laLE1BQU0sZUFBTixNQUFtQjtBQUFBLElBQ2hCO0FBQUEsSUFDQSxNQUFxQztBQUFBLElBQ3JDLFFBQVE7QUFBQSxJQUNSLFdBQVc7QUFBQSxJQUVuQixZQUFZLE9BQXFCO0FBQy9CLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxJQUVPLG9CQUEwQjtBQUMvQixXQUFLLFdBQVc7QUFDaEIsVUFBSTtBQUNGLGNBQU0sTUFBTyxLQUFLLE1BQU0sTUFBNEM7QUFDcEUsWUFBSSxPQUFPLElBQUksVUFBVSxhQUFhO0FBQ3BDLGVBQUssSUFBSSxPQUFPO0FBQUEsUUFDbEI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBRUEsVUFBSSxDQUFDLEtBQUssT0FBTyxLQUFLLE1BQU0sTUFBTSxNQUFNLE9BQU8sU0FBUyxHQUFHO0FBQ3pELGFBQUssTUFBTSxLQUFLLE1BQU0sTUFBTSxJQUFJLFdBQVc7QUFBQSxVQUN6QyxNQUFNO0FBQUEsVUFDTixRQUFRLEtBQUssUUFBUSxJQUFJO0FBQUEsUUFDM0IsQ0FBQztBQUNELGFBQUssSUFBSSxLQUFLO0FBQUEsTUFDaEIsV0FBVyxLQUFLLE9BQU8sQ0FBQyxLQUFLLElBQUksYUFBYSxDQUFDLEtBQUssT0FBTztBQUN6RCxhQUFLLElBQUksS0FBSztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFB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
