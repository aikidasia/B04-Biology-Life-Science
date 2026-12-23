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

  // ../tmp/pf-build-phaser-shim-v0IKIf/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-v0IKIf/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      const { width, height } = this.scale;
      const cx = width / 2;
      const cy = height / 2;
      const bg = this.add.rectangle(cx, cy, width, height, 1056813);
      const barBg = this.add.rectangle(cx, cy + 28, 280, 16, 1849418).setStrokeStyle(2, 16747625);
      const barFill = this.add.rectangle(cx - 136, cy + 28, 0, 10, 16765286).setOrigin(0, 0.5);
      const label = this.add.text(cx, cy - 12, "LOADING NEPHRON...", {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "20px",
        color: "#fce4d6"
      }).setOrigin(0.5);
      this.load.on("progress", (v) => {
        barFill.width = 272 * v;
      });
      this.load.once("complete", () => {
        bg.destroy();
        barBg.destroy();
        barFill.destroy();
        label.destroy();
      });
      this.load.image("nephron_bg", "assets/backgrounds/nephron_bg.png");
      this.load.image("glomerulus", "assets/sprites/glomerulus.png");
      this.load.spritesheet("molecules", "assets/sprites/molecules_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("pumps", "assets/sprites/pump_states_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("hazards", "assets/sprites/hazards_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("aquaporins", "assets/sprites/aquaporin_states_2x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("powerups", "assets/sprites/powerups_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.audio("bgm_nephron", "assets/audio/bgm_nephron.mp3");
      this.load.audio("sfx_reclaim", "assets/audio/sfx_reclaim.wav");
      this.load.audio("sfx_water", "assets/audio/sfx_water.wav");
      this.load.audio("sfx_adh", "assets/audio/sfx_adh.wav");
      this.load.audio("sfx_pump_toggle", "assets/audio/sfx_pump_toggle.wav");
      this.load.audio("sfx_acid_hit", "assets/audio/sfx_acid_hit.wav");
      this.load.audio("sfx_valve_seal", "assets/audio/sfx_valve_seal.wav");
      this.load.audio("sfx_urea_leak", "assets/audio/sfx_urea_leak.wav");
      this.load.audio("sfx_surge_alarm", "assets/audio/sfx_surge_alarm.wav");
      this.load.audio("sfx_powerup", "assets/audio/sfx_powerup.wav");
      this.load.audio("sfx_ui_click", "assets/audio/sfx_ui_click.wav");
      this.load.audio("sfx_wave_clear", "assets/audio/sfx_wave_clear.wav");
    }
    create() {
      const startMain = () => {
        if (this.scene.isActive("BootScene")) {
          this.scene.start("GameScene");
        }
      };
      if (document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]).then(startMain);
      } else {
        startMain();
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/audio/AudioManager.ts
  var AudioManager = class {
    scene;
    bgm;
    muted = false;
    unlocked = false;
    lastPlayTime = /* @__PURE__ */ new Map();
    constructor(scene, initialMuted = false) {
      this.scene = scene;
      this.muted = initialMuted;
      this.scene.sound.mute = this.muted;
    }
    unlockAndStartBgm() {
      const soundMgr = this.scene.sound;
      if (soundMgr?.context && soundMgr.context.state === "suspended") {
        soundMgr.context.resume().catch(() => {
        });
      }
      this.unlocked = true;
      this.startBgm();
    }
    startBgm() {
      if (!this.unlocked) return;
      if (!this.scene.cache.audio.exists("bgm_nephron")) return;
      if (this.bgm) {
        if (!this.bgm.isPlaying) {
          this.bgm.play();
        }
        return;
      }
      this.bgm = this.scene.sound.add("bgm_nephron", {
        loop: true,
        volume: 0.32
      });
      this.bgm.play();
    }
    play(key, volume = 0.6, minGapMs = 45) {
      if (this.muted || !this.unlocked) return;
      if (!this.scene.cache.audio.exists(key)) return;
      const now = performance.now();
      const prev = this.lastPlayTime.get(key) ?? 0;
      if (now - prev < minGapMs) return;
      this.lastPlayTime.set(key, now);
      this.scene.sound.play(key, { volume });
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.muted = !this.muted;
      this.scene.sound.mute = this.muted;
      if (!this.muted) {
        this.unlockAndStartBgm();
        this.play("sfx_ui_click", 0.45, 0);
      }
      return this.muted;
    }
    setMuted(val) {
      this.muted = val;
      this.scene.sound.mute = val;
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = void 0;
      }
    }
  };

  // src/config/waves.ts
  var WAVES = [
    {
      wave: 1,
      name: "Morning Trail",
      tempC: 32,
      durationSec: 34,
      spawnIntervalSec: 0.92,
      baseSpeed: 0.068,
      dehydrationDrainPerSec: 0.85,
      heatwaveDrainBonus: 1.5,
      weights: { glucose: 30, amino: 20, water: 28, urea: 22, acid: 0 },
      heatwaveAtSec: [18],
      surgeAtSec: [],
      narrowingEnabled: false,
      leakyValveCount: 0
    },
    {
      wave: 2,
      name: "Sunlit Ridge",
      tempC: 38,
      durationSec: 38,
      spawnIntervalSec: 0.78,
      baseSpeed: 0.078,
      dehydrationDrainPerSec: 1.15,
      heatwaveDrainBonus: 2.1,
      weights: { glucose: 26, amino: 18, water: 28, urea: 23, acid: 5 },
      heatwaveAtSec: [12, 26],
      surgeAtSec: [20],
      narrowingEnabled: false,
      leakyValveCount: 1
    },
    {
      wave: 3,
      name: "Canyon Heat",
      tempC: 42,
      durationSec: 42,
      spawnIntervalSec: 0.68,
      baseSpeed: 0.088,
      dehydrationDrainPerSec: 1.35,
      heatwaveDrainBonus: 2.5,
      weights: { glucose: 24, amino: 18, water: 25, urea: 24, acid: 9 },
      heatwaveAtSec: [10, 28],
      surgeAtSec: [16, 32],
      narrowingEnabled: true,
      leakyValveCount: 1
    },
    {
      wave: 4,
      name: "Alkali Flats",
      tempC: 45,
      durationSec: 44,
      spawnIntervalSec: 0.6,
      baseSpeed: 0.096,
      dehydrationDrainPerSec: 1.55,
      heatwaveDrainBonus: 2.9,
      weights: { glucose: 22, amino: 17, water: 26, urea: 24, acid: 11 },
      heatwaveAtSec: [10, 24, 35],
      surgeAtSec: [14, 30],
      narrowingEnabled: true,
      leakyValveCount: 2
    },
    {
      wave: 5,
      name: "Desert Summit",
      tempC: 48,
      durationSec: 48,
      spawnIntervalSec: 0.54,
      baseSpeed: 0.105,
      dehydrationDrainPerSec: 1.75,
      heatwaveDrainBonus: 3.3,
      weights: { glucose: 21, amino: 16, water: 26, urea: 25, acid: 12 },
      heatwaveAtSec: [9, 22, 36],
      surgeAtSec: [12, 26, 39],
      narrowingEnabled: true,
      leakyValveCount: 2
    }
  ];

  // src/platform.ts
  var STORAGE_KEY = "nephron_flow_quest_records_v1";
  var DEFAULT_RECORD = {
    schemaVersion: 1,
    highScore: 0,
    bestWave: 1,
    muted: false
  };
  var memoryStore = /* @__PURE__ */ new Map();
  function readLocalFallback() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return memoryStore.get(STORAGE_KEY) ?? null;
    }
  }
  function writeLocalFallback(record) {
    memoryStore.set(STORAGE_KEY, record);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {
    }
  }
  function sanitizeRecord(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_RECORD };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(obj.highScore) && obj.highScore >= 0 ? Math.floor(obj.highScore) : 0,
      bestWave: Number.isFinite(obj.bestWave) && obj.bestWave >= 1 ? Math.floor(obj.bestWave) : 1,
      muted: Boolean(obj.muted)
    };
  }
  var platformStorage = {
    async loadRecords() {
      const pf = window.pillowfort?.storage;
      if (pf) {
        try {
          const result = await Promise.race([
            pf.get(STORAGE_KEY, null),
            new Promise((resolve) => setTimeout(() => resolve(null), 1200))
          ]);
          return sanitizeRecord(result);
        } catch {
          return { ...DEFAULT_RECORD };
        }
      }
      return sanitizeRecord(readLocalFallback());
    },
    saveRecords(record) {
      const clean = sanitizeRecord(record);
      const pf = window.pillowfort?.storage;
      if (pf) {
        pf.set(STORAGE_KEY, clean).catch(() => {
        });
      } else {
        writeLocalFallback(clean);
      }
    },
    registerAutoSave(collector) {
      const pf = window.pillowfort?.storage;
      if (pf?.onAutoSave) {
        return pf.onAutoSave(
          () => ({ [STORAGE_KEY]: sanitizeRecord(collector()) }),
          { intervalMs: 12e3 }
        );
      }
      return () => {
      };
    }
  };

  // src/systems/NephronPath.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var WORLD_W = 1280;
  var WORLD_H = 720;
  var NephronPath = class {
    tubuleCurve;
    capillaryCurve;
    tubulePoints;
    capillaryPoints;
    // Normalized t ranges for biological zones
    collectingDuctStartT = 0.76;
    narrowZoneStartT = 0.36;
    narrowZoneEndT = 0.54;
    // Pump anchor positions along the tubule (t in [0,1]) and which side faces bloodstream (+1 or -1)
    pumpSpecs = [
      { id: 0, label: "PROXIMAL", baseT: 0.2, minT: 0.14, maxT: 0.27, side: -1 },
      { id: 1, label: "HENLE LOOP", baseT: 0.46, minT: 0.39, maxT: 0.53, side: 1 },
      { id: 2, label: "DISTAL", baseT: 0.66, minT: 0.6, maxT: 0.72, side: -1 }
    ];
    // Aquaporin water channel positions along the Collecting Duct
    aquaporinTs = [0.8, 0.87, 0.94];
    // Leaky valve candidate positions along the tubule
    valveTs = [0.32, 0.58];
    constructor() {
      this.tubuleCurve = new import_phaser2.default.Curves.Spline([
        new import_phaser2.default.Math.Vector2(175, 275),
        // 0.00 - Bowman's capsule exit
        new import_phaser2.default.Math.Vector2(255, 225),
        // Proximal rise
        new import_phaser2.default.Math.Vector2(355, 265),
        // Proximal bend
        new import_phaser2.default.Math.Vector2(420, 365),
        // Descending limb of Loop of Henle
        new import_phaser2.default.Math.Vector2(465, 515),
        // Deep medulla descent
        new import_phaser2.default.Math.Vector2(560, 560),
        // Loop of Henle U-turn bottom
        new import_phaser2.default.Math.Vector2(648, 495),
        // Ascending limb
        new import_phaser2.default.Math.Vector2(692, 335),
        // Ascending toward distal
        new import_phaser2.default.Math.Vector2(765, 228),
        // Distal crest
        new import_phaser2.default.Math.Vector2(885, 258),
        // Distal wave
        new import_phaser2.default.Math.Vector2(985, 240),
        // Entry to Collecting Duct
        new import_phaser2.default.Math.Vector2(1062, 300),
        // Collecting Duct upper
        new import_phaser2.default.Math.Vector2(1078, 435),
        // Collecting Duct mid
        new import_phaser2.default.Math.Vector2(1092, 565)
        // Collecting Duct lower -> Excretion
      ]);
      this.capillaryCurve = new import_phaser2.default.Curves.Spline([
        new import_phaser2.default.Math.Vector2(125, 165),
        new import_phaser2.default.Math.Vector2(275, 140),
        new import_phaser2.default.Math.Vector2(465, 160),
        new import_phaser2.default.Math.Vector2(558, 448),
        // Vasa recta dipping inside Loop of Henle
        new import_phaser2.default.Math.Vector2(755, 145),
        new import_phaser2.default.Math.Vector2(990, 152),
        new import_phaser2.default.Math.Vector2(1178, 255),
        new import_phaser2.default.Math.Vector2(1188, 425),
        new import_phaser2.default.Math.Vector2(1196, 558)
      ]);
      this.tubulePoints = this.tubuleCurve.getSpacedPoints(160);
      this.capillaryPoints = this.capillaryCurve.getSpacedPoints(120);
    }
    sampleTubule(t) {
      const clamped = import_phaser2.default.Math.Clamp(t, 0, 1);
      const p = this.tubuleCurve.getPointAt(clamped);
      const tan = this.tubuleCurve.getTangentAt(clamped).normalize();
      return {
        x: p.x,
        y: p.y,
        tx: tan.x,
        ty: tan.y,
        nx: -tan.y,
        ny: tan.x
      };
    }
    nearestCapillaryPoint(x, y) {
      let best = this.capillaryPoints[0];
      let bestD2 = Number.POSITIVE_INFINITY;
      for (const pt of this.capillaryPoints) {
        const dx = pt.x - x;
        const dy = pt.y - y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2;
          best = pt;
        }
      }
      return best.clone();
    }
    projectToTubuleT(x, y, minT = 0, maxT = 1) {
      let bestT = minT;
      let bestD2 = Number.POSITIVE_INFINITY;
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const t = minT + (maxT - minT) * i / steps;
        const p = this.tubuleCurve.getPointAt(t);
        const dx = p.x - x;
        const dy = p.y - y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2;
          bestT = t;
        }
      }
      return bestT;
    }
    /**
     * Draws the static base layers of the biological piping diagram (capillary + nephron tubule)
     * onto a Graphics object.
     */
    drawStaticPiping(g) {
      g.clear();
      g.lineStyle(32, 3871257, 0.92);
      this.strokePoints(g, this.capillaryPoints);
      g.lineStyle(24, 14042437, 0.95);
      this.strokePoints(g, this.capillaryPoints);
      g.lineStyle(12, 16743270, 0.75);
      this.strokePoints(g, this.capillaryPoints);
      g.lineStyle(64, 2364961, 0.95);
      this.strokePoints(g, this.tubulePoints);
      g.lineStyle(54, 15891041, 1);
      this.strokePoints(g, this.tubulePoints);
      g.lineStyle(46, 16757145, 0.92);
      this.strokePoints(g, this.tubulePoints);
      g.lineStyle(36, 1784395, 0.96);
      this.strokePoints(g, this.tubulePoints);
      g.lineStyle(18, 2511462, 0.72);
      this.strokePoints(g, this.tubulePoints);
      const ductPts = this.tubulePoints.slice(Math.floor(this.tubulePoints.length * this.collectingDuctStartT));
      g.lineStyle(56, 1466219, 0.55);
      this.strokePoints(g, ductPts);
      g.lineStyle(44, 3065014, 0.35);
      this.strokePoints(g, ductPts);
      g.lineStyle(34, 1456456, 0.92);
      this.strokePoints(g, ductPts);
    }
    /**
     * Draws animated plasma flow pulses, bloodstream corpuscles, narrowing duct constriction,
     * and collecting duct ADH glow.
     */
    drawDynamicFlow(g, timeSec, flowMultiplier, narrowAmount, adhOpen) {
      g.clear();
      const bloodCount = 14;
      for (let i = 0; i < bloodCount; i++) {
        const t = (i / bloodCount + timeSec * 0.08) % 1;
        const p = this.capillaryCurve.getPointAt(t);
        g.fillStyle(16758183, 0.7);
        g.fillCircle(p.x, p.y, 4.5);
      }
      const dashCount = 20;
      const dashSpeed = 0.09 * flowMultiplier;
      for (let i = 0; i < dashCount; i++) {
        const t = (i / dashCount + timeSec * dashSpeed) % 1;
        const s = this.sampleTubule(t);
        const isDuct = t >= this.collectingDuctStartT;
        g.fillStyle(isDuct && adhOpen ? 8122854 : 7132372, isDuct && adhOpen ? 0.65 : 0.34);
        g.fillCircle(s.x, s.y, isDuct && adhOpen ? 4.2 : 3.2);
      }
      if (narrowAmount > 0.02) {
        const startIdx = Math.floor(this.tubulePoints.length * this.narrowZoneStartT);
        const endIdx = Math.floor(this.tubulePoints.length * this.narrowZoneEndT);
        const seg = this.tubulePoints.slice(startIdx, endIdx);
        const pinchWidth = 22 * narrowAmount;
        g.lineStyle(48, 13187931, 0.45 * narrowAmount);
        this.strokePoints(g, seg);
        g.lineStyle(36 - pinchWidth, 1647416, 0.85 * narrowAmount);
        this.strokePoints(g, seg);
      }
      if (adhOpen) {
        const ductPts = this.tubulePoints.slice(Math.floor(this.tubulePoints.length * this.collectingDuctStartT));
        const pulse = 0.25 + 0.15 * Math.sin(timeSec * 8);
        g.lineStyle(50, 5436136, pulse);
        this.strokePoints(g, ductPts);
      }
    }
    strokePoints(g, pts) {
      if (pts.length < 2) return;
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        g.lineTo(pts[i].x, pts[i].y);
      }
      g.strokePath();
    }
  };

  // src/ui/HudOverlay.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var HudOverlay = class {
    scene;
    cb;
    root;
    // Top HUD
    topGroup;
    topPlate;
    hydLabel;
    hydVal;
    hydFill;
    hydBarBg;
    purLabel;
    purVal;
    purFill;
    purBarBg;
    nutIcon;
    nutVal;
    scoreVal;
    waveVal;
    waveBarBg;
    waveFill;
    muteBtn;
    muteBg;
    muteTxt;
    // Alert Banner
    bannerGroup;
    bannerBg;
    bannerTxt;
    bannerTimer = 0;
    // Tutorial Cue
    cueGroup;
    cueBg;
    cueTxt;
    // Bottom Action Dock
    dockGroup;
    powerupBtns = [];
    adhBtn;
    adhBg;
    adhBarBg;
    adhFill;
    adhLabel;
    adhPct;
    // Title Overlay
    titleGroup;
    titleDim;
    titleCard;
    startBtnBg;
    // Summary Overlay (Game Over / Victory)
    summaryGroup;
    summaryDim;
    summaryCard;
    summaryTitle;
    summarySub;
    summaryStats;
    restartBtnBg;
    lastW = 1280;
    lastH = 720;
    constructor(scene, callbacks) {
      this.scene = scene;
      this.cb = callbacks;
      this.root = scene.add.container(0, 0).setDepth(100);
      this.topGroup = scene.add.container(0, 0);
      this.topPlate = scene.add.rectangle(0, 0, 820, 56, 991792, 0.9).setStrokeStyle(2, 15891041, 0.85);
      this.hydLabel = scene.add.text(0, 0, "HYDRATION", {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "11px",
        color: "#7bf1e6"
      });
      this.hydVal = scene.add.text(0, 0, "85%", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "15px",
        color: "#ffffff"
      });
      this.hydBarBg = scene.add.rectangle(0, 0, 120, 10, 1456199).setOrigin(0, 0.5);
      this.hydFill = scene.add.rectangle(0, 0, 100, 10, 3065014).setOrigin(0, 0.5);
      this.purLabel = scene.add.text(0, 0, "BLOOD PURITY", {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "11px",
        color: "#ff9e85"
      });
      this.purVal = scene.add.text(0, 0, "100%", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "15px",
        color: "#ffffff"
      });
      this.purBarBg = scene.add.rectangle(0, 0, 120, 10, 3873830).setOrigin(0, 0.5);
      this.purFill = scene.add.rectangle(0, 0, 120, 10, 16742490).setOrigin(0, 0.5);
      this.nutIcon = scene.add.image(0, 0, "molecules", 0).setDisplaySize(48, 48);
      this.nutVal = scene.add.text(0, 0, "0 RECLAIMED", {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "12px",
        color: "#ffd166"
      });
      this.scoreVal = scene.add.text(0, 0, "SCORE 0", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "16px",
        color: "#ffffff"
      });
      this.waveVal = scene.add.text(0, 0, "W1/5 \u2022 32\xB0C", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "15px",
        color: "#ffe3a3"
      });
      this.waveBarBg = scene.add.rectangle(0, 0, 110, 8, 1717573).setOrigin(0, 0.5);
      this.waveFill = scene.add.rectangle(0, 0, 10, 8, 16765286).setOrigin(0, 0.5);
      this.topGroup.add([
        this.topPlate,
        this.hydLabel,
        this.hydVal,
        this.hydBarBg,
        this.hydFill,
        this.purLabel,
        this.purVal,
        this.purBarBg,
        this.purFill,
        this.nutIcon,
        this.nutVal,
        this.scoreVal,
        this.waveVal,
        this.waveBarBg,
        this.waveFill
      ]);
      this.muteBtn = scene.add.container(0, 0);
      this.muteBg = scene.add.rectangle(0, 0, 46, 46, 1256252, 0.92).setStrokeStyle(2, 8122854, 0.75).setInteractive({ useHandCursor: true });
      this.muteTxt = scene.add.text(0, 0, "SFX", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "13px",
        color: "#7bf1e6"
      }).setOrigin(0.5);
      this.muteBtn.add([this.muteBg, this.muteTxt]);
      this.muteBg.on("pointerdown", (p, _x, _y, ev) => {
        ev.stopPropagation();
        this.cb.onToggleMute();
      });
      this.bannerGroup = scene.add.container(0, 0).setVisible(false);
      this.bannerBg = scene.add.rectangle(0, 0, 440, 36, 3871268, 0.94).setStrokeStyle(2, 16765286, 0.95);
      this.bannerTxt = scene.add.text(0, 0, "", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "17px",
        color: "#fff6d6"
      }).setOrigin(0.5);
      this.bannerGroup.add([this.bannerBg, this.bannerTxt]);
      this.cueGroup = scene.add.container(0, 0).setVisible(false);
      this.cueBg = scene.add.rectangle(0, 0, 520, 30, 1058614, 0.85).setStrokeStyle(1.5, 3065014, 0.7);
      this.cueTxt = scene.add.text(0, 0, "Tap/Drag pumps or gold nutrients \u2022 Tap ADH to reclaim water!", {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "13px",
        color: "#e6f9f7"
      }).setOrigin(0.5);
      this.cueGroup.add([this.cueBg, this.cueTxt]);
      this.dockGroup = scene.add.container(0, 0);
      const powerupDefs = [
        { kind: "turbo", frame: 0, title: "TURBO", key: "1" },
        { kind: "magnet", frame: 1, title: "MAGNET", key: "2" },
        { kind: "autoinjector", frame: 2, title: "AUTO-ADH", key: "3" }
      ];
      for (const def of powerupDefs) {
        const c = scene.add.container(0, 0);
        const bg = scene.add.rectangle(0, 0, 126, 54, 1256509, 0.92).setStrokeStyle(2, 15891041, 0.85).setInteractive({ useHandCursor: true });
        const icon = scene.add.image(-38, 0, "powerups", def.frame).setDisplaySize(66, 66);
        const label = scene.add.text(-14, -9, def.title, {
          fontFamily: "Lilita One, sans-serif",
          fontSize: "14px",
          color: "#fff3e2"
        }).setOrigin(0, 0.5);
        const badge = scene.add.text(-14, 10, `x1 [${def.key}]`, {
          fontFamily: "Varela Round, sans-serif",
          fontSize: "12px",
          color: "#ffd166"
        }).setOrigin(0, 0.5);
        const activeBar = scene.add.rectangle(-60, 24, 0, 4, 8122854).setOrigin(0, 0.5);
        c.add([bg, icon, label, badge, activeBar]);
        bg.on("pointerdown", (_p, _x, _y, ev) => {
          ev.stopPropagation();
          this.cb.onUsePowerup(def.kind);
        });
        this.dockGroup.add(c);
        this.powerupBtns.push({ kind: def.kind, container: c, bg, icon, label, badge, activeBar });
      }
      this.adhBtn = scene.add.container(0, 0);
      this.adhBg = scene.add.rectangle(0, 0, 186, 56, 1068118, 0.96).setStrokeStyle(2.5, 8122854, 0.95).setInteractive({ useHandCursor: true });
      this.adhLabel = scene.add.text(0, -11, "INJECT ADH [SPACE]", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "15px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.adhBarBg = scene.add.rectangle(-76, 11, 116, 11, 665907).setOrigin(0, 0.5);
      this.adhFill = scene.add.rectangle(-76, 11, 116, 11, 5173990).setOrigin(0, 0.5);
      this.adhPct = scene.add.text(46, 11, "100%", {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "12px",
        color: "#b9fff8"
      }).setOrigin(0, 0.5);
      this.adhBtn.add([this.adhBg, this.adhLabel, this.adhBarBg, this.adhFill, this.adhPct]);
      this.adhBg.on("pointerdown", (_p, _x, _y, ev) => {
        ev.stopPropagation();
        this.cb.onTriggerAdh();
      });
      this.dockGroup.add(this.adhBtn);
      this.titleGroup = scene.add.container(0, 0);
      this.titleDim = scene.add.rectangle(0, 0, 1280, 720, 595488, 0.55).setInteractive();
      this.titleCard = this.buildTitleCard();
      this.titleGroup.add([this.titleDim, this.titleCard]);
      this.summaryGroup = scene.add.container(0, 0).setVisible(false);
      this.summaryDim = scene.add.rectangle(0, 0, 1280, 720, 595488, 0.68).setInteractive();
      this.summaryCard = this.buildSummaryCard();
      this.summaryGroup.add([this.summaryDim, this.summaryCard]);
      this.root.add([
        this.topGroup,
        this.bannerGroup,
        this.cueGroup,
        this.dockGroup,
        this.muteBtn,
        this.titleGroup,
        this.summaryGroup
      ]);
      this.root.setScrollFactor(0, 0, true);
    }
    buildTitleCard() {
      const c = this.scene.add.container(0, 0);
      const panel = this.scene.add.rectangle(0, 0, 620, 355, 1057843, 0.94).setStrokeStyle(3, 15891041, 0.95);
      const accent = this.scene.add.rectangle(0, -173, 560, 5, 16765286, 0.95);
      const badge = this.scene.add.text(0, -142, "KIDNEY FILTRATION PLANT \u2022 DESERT HIKE", {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "13px",
        color: "#7bf1e6"
      }).setOrigin(0.5);
      const title = this.scene.add.text(0, -104, "NEPHRON FLOW QUEST", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "44px",
        color: "#ffd166",
        stroke: "#24141d",
        strokeThickness: 6
      }).setOrigin(0.5);
      const desc = this.scene.add.text(
        0,
        -56,
        "Reclaim vital nutrients & water during a hot desert hike while flushing toxic urea!",
        {
          fontFamily: "Varela Round, sans-serif",
          fontSize: "14px",
          color: "#f7e7db",
          align: "center",
          wordWrap: { width: 540 }
        }
      ).setOrigin(0.5);
      const legendItems = [
        { frame: 0, name: "Glucose", tip: "Reclaim (Pump)", color: "#ffd166" },
        { frame: 1, name: "Amino Acid", tip: "Reclaim (Pump)", color: "#ffab66" },
        { frame: 2, name: "Water H\u2082O", tip: "Save via ADH", color: "#7bf1e6" },
        { frame: 3, name: "Toxic Urea", tip: "Flush Out!", color: "#e879c8" }
      ];
      const legendNodes = [];
      legendItems.forEach((item, idx) => {
        const lx = -210 + idx * 140;
        const ly = 16;
        const box = this.scene.add.rectangle(lx, ly, 128, 94, 1455175, 0.92).setStrokeStyle(1.5, 3065014, 0.45);
        const img = this.scene.add.image(lx, ly - 24, "molecules", item.frame).setDisplaySize(64, 64);
        const nm = this.scene.add.text(lx, ly + 17, item.name, {
          fontFamily: "Lilita One, sans-serif",
          fontSize: "14px",
          color: item.color
        }).setOrigin(0.5);
        const tp = this.scene.add.text(lx, ly + 34, item.tip, {
          fontFamily: "Varela Round, sans-serif",
          fontSize: "11px",
          color: "#d9eff2"
        }).setOrigin(0.5);
        legendNodes.push(box, img, nm, tp);
      });
      const isTouch = window.matchMedia?.("(pointer: coarse)")?.matches;
      const ctrlLine = this.scene.add.text(
        0,
        82,
        isTouch ? "Tap pumps to shield acid \u2022 Tap leaky valves to seal \u2022 Tap ADH for water" : "Click/Drag pumps & nutrients \u2022 Click leaky valves to seal \u2022 SPACE for ADH",
        {
          fontFamily: "Varela Round, sans-serif",
          fontSize: "12.5px",
          color: "#b7dce0"
        }
      ).setOrigin(0.5);
      this.startBtnBg = this.scene.add.rectangle(0, 134, 240, 52, 15891041, 1).setStrokeStyle(3, 16765286, 1).setInteractive({ useHandCursor: true });
      const startTxt = this.scene.add.text(0, 134, "START HIKE", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "26px",
        color: "#ffffff",
        stroke: "#3a161d",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.startBtnBg.on("pointerover", () => this.startBtnBg.setFillStyle(16748146));
      this.startBtnBg.on("pointerout", () => this.startBtnBg.setFillStyle(15891041));
      this.startBtnBg.on("pointerdown", (_p, _x, _y, ev) => {
        ev.stopPropagation();
        this.cb.onStart();
      });
      c.add([panel, accent, badge, title, desc, ...legendNodes, ctrlLine, this.startBtnBg, startTxt]);
      return c;
    }
    buildSummaryCard() {
      const c = this.scene.add.container(0, 0);
      const panel = this.scene.add.rectangle(0, 0, 520, 310, 1057843, 0.96).setStrokeStyle(3, 8122854, 0.95);
      this.summaryTitle = this.scene.add.text(0, -108, "HOMEOSTASIS RESTORED!", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "34px",
        color: "#ffd166",
        stroke: "#24141d",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.summarySub = this.scene.add.text(0, -68, "All 5 Desert Hike waves completed!", {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "15px",
        color: "#7bf1e6"
      }).setOrigin(0.5);
      this.summaryStats = this.scene.add.text(0, 8, "", {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "16px",
        color: "#f5ece4",
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5);
      this.restartBtnBg = this.scene.add.rectangle(0, 108, 224, 50, 3065014, 1).setStrokeStyle(3, 16765286, 1).setInteractive({ useHandCursor: true });
      const restartTxt = this.scene.add.text(0, 108, "PLAY AGAIN", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "24px",
        color: "#0b2530"
      }).setOrigin(0.5);
      this.restartBtnBg.on("pointerover", () => this.restartBtnBg.setFillStyle(5431250));
      this.restartBtnBg.on("pointerout", () => this.restartBtnBg.setFillStyle(3065014));
      this.restartBtnBg.on("pointerdown", (_p, _x, _y, ev) => {
        ev.stopPropagation();
        this.cb.onRestart();
      });
      c.add([panel, this.summaryTitle, this.summarySub, this.summaryStats, this.restartBtnBg, restartTxt]);
      return c;
    }
    getRoot() {
      return this.root;
    }
    showBanner(message, colorHex = 3871268, borderHex = 16765286, durationSec = 3.2) {
      this.bannerTxt.setText(message);
      const w = Math.max(320, Math.min(this.lastW - 40, this.bannerTxt.width + 44));
      this.bannerBg.setSize(w, 34).setFillStyle(colorHex, 0.94).setStrokeStyle(2, borderHex, 0.95);
      this.bannerGroup.setVisible(true);
      this.bannerTimer = durationSec;
    }
    showCue(visible, text) {
      if (text) {
        this.cueTxt.setText(text);
        const w = Math.min(this.lastW - 40, this.cueTxt.width + 32);
        this.cueBg.setSize(w, 28);
      }
      this.cueGroup.setVisible(visible);
    }
    layout(width, height) {
      this.lastW = width;
      this.lastH = height;
      const compact = width < 860 || height < 450;
      const hudScale = compact ? Math.min(1, (width - 96) / 760) : 1;
      const topPlateW = Math.min(width - (compact ? 116 : 124), 780);
      const topCenterX = compact ? width * 0.5 + 8 : width * 0.5 - 12;
      const topY = compact ? 30 : 38;
      this.topGroup.setPosition(topCenterX, topY);
      this.topGroup.setScale(hudScale);
      const plateW = Math.max(660, topPlateW / hudScale);
      this.topPlate.setSize(plateW, 54);
      const leftEdge = -plateW / 2 + 18;
      const colW = (plateW - 36) / 4;
      const c0 = leftEdge;
      this.hydLabel.setPosition(c0, -18);
      this.hydVal.setPosition(c0 + colW - 48, -20);
      this.hydBarBg.setPosition(c0, 8).setSize(colW - 18, 10);
      this.hydFill.setPosition(c0, 8);
      const c1 = leftEdge + colW;
      this.purLabel.setPosition(c1, -18);
      this.purVal.setPosition(c1 + colW - 54, -20);
      this.purBarBg.setPosition(c1, 8).setSize(colW - 18, 10);
      this.purFill.setPosition(c1, 8);
      const c2 = leftEdge + colW * 2 + 6;
      this.nutIcon.setPosition(c2 + 12, 0);
      this.scoreVal.setPosition(c2 + 30, -18);
      this.nutVal.setPosition(c2 + 30, 3);
      const c3 = leftEdge + colW * 3 + 4;
      this.waveVal.setPosition(c3, -18);
      this.waveBarBg.setPosition(c3, 8).setSize(colW - 18, 8);
      this.waveFill.setPosition(c3, 8);
      this.muteBtn.setPosition(width - 34, topY);
      this.muteBtn.setScale(compact ? 0.88 : 1);
      this.bannerGroup.setPosition(width / 2, topY + (compact ? 42 : 50));
      this.bannerGroup.setScale(compact ? 0.85 : 1);
      this.cueGroup.setPosition(width / 2, height - (compact ? 74 : 92));
      this.cueGroup.setScale(compact ? 0.82 : 1);
      const dockScale = compact ? Math.min(0.88, (width - 28) / 620) : 1;
      this.dockGroup.setPosition(width / 2, height - (compact ? 34 : 42));
      this.dockGroup.setScale(dockScale);
      const totalDockW = 3 * 134 + 196;
      const startX = -totalDockW / 2;
      this.powerupBtns.forEach((btn, i) => {
        btn.container.setPosition(startX + 63 + i * 134, 0);
      });
      this.adhBtn.setPosition(startX + 3 * 134 + 98, 0);
      this.titleDim.setPosition(width / 2, height / 2).setSize(width, height);
      const cardScale = Math.min(1, (width - 36) / 640, (height - 32) / 380);
      this.titleCard.setPosition(width / 2, height / 2).setScale(cardScale);
      this.summaryDim.setPosition(width / 2, height / 2).setSize(width, height);
      const sumScale = Math.min(1, (width - 36) / 540, (height - 32) / 340);
      this.summaryCard.setPosition(width / 2, height / 2).setScale(sumScale);
    }
    update(data, dt) {
      const isPlaying = data.screen === "playing";
      this.topGroup.setVisible(isPlaying);
      this.dockGroup.setVisible(isPlaying);
      this.titleGroup.setVisible(data.screen === "title");
      this.summaryGroup.setVisible(data.screen === "gameover" || data.screen === "victory");
      if (this.bannerTimer > 0) {
        this.bannerTimer -= dt;
        if (this.bannerTimer <= 0) {
          this.bannerGroup.setVisible(false);
        }
      }
      if (!isPlaying) {
        this.bannerGroup.setVisible(false);
        this.cueGroup.setVisible(false);
      }
      this.muteTxt.setText(data.muted ? "OFF" : "SFX");
      this.muteTxt.setColor(data.muted ? "#ff8b8b" : "#7bf1e6");
      this.muteBg.setStrokeStyle(2, data.muted ? 16742490 : 8122854, 0.8);
      const hydPct = Math.round(import_phaser3.default.Math.Clamp(data.hydration, 0, 100));
      this.hydVal.setText(`${hydPct}%`);
      this.hydFill.width = this.hydBarBg.width * hydPct / 100;
      this.hydFill.setFillStyle(hydPct < 30 ? 16734815 : data.isHeatwave ? 5436136 : 3065014);
      const purPct = Math.round(import_phaser3.default.Math.Clamp(data.purity, 0, 100));
      this.purVal.setText(`${purPct}%`);
      this.purFill.width = this.purBarBg.width * purPct / 100;
      this.purFill.setFillStyle(purPct < 35 ? 14239471 : 16742490);
      this.scoreVal.setText(`SCORE ${data.score}`);
      this.nutVal.setText(`${data.nutrientsReclaimed} RECLAIMED`);
      this.waveVal.setText(`W${data.wave}/${data.maxWaves} \u2022 ${data.tempC}\xB0C`);
      this.waveFill.width = this.waveBarBg.width * import_phaser3.default.Math.Clamp(data.waveProgress, 0, 1);
      const keys = { turbo: "1", magnet: "2", autoinjector: "3" };
      const maxDur = { turbo: 6, magnet: 6, autoinjector: 10 };
      for (const btn of this.powerupBtns) {
        const charges = data.charges[btn.kind];
        const active = data.activeTimers[btn.kind];
        btn.badge.setText(active > 0 ? `${active.toFixed(1)}s ACTIVE` : `x${charges} [${keys[btn.kind]}]`);
        btn.badge.setColor(active > 0 ? "#7bf1e6" : charges > 0 ? "#ffd166" : "#7e99a6");
        btn.bg.setFillStyle(active > 0 ? 1725534 : charges > 0 ? 1256509 : 859433, 0.94);
        btn.bg.setStrokeStyle(2, active > 0 ? 8122854 : charges > 0 ? 15891041 : 3756385, 0.9);
        btn.icon.setAlpha(charges > 0 || active > 0 ? 1 : 0.45);
        btn.activeBar.width = active > 0 ? 120 * active / maxDur[btn.kind] : 0;
      }
      const adhPct = Math.round(import_phaser3.default.Math.Clamp(data.adh, 0, 100));
      this.adhPct.setText(`${adhPct}%`);
      this.adhFill.width = this.adhBarBg.width * adhPct / 100;
      if (data.adhActive) {
        this.adhLabel.setText("AQUAPORINS OPEN!");
        this.adhBg.setFillStyle(1801348, 0.98).setStrokeStyle(3, 16765286, 1);
      } else if (adhPct >= 18) {
        this.adhLabel.setText(data.isHeatwave ? "TAP ADH NOW!" : "INJECT ADH [SPACE]");
        this.adhBg.setFillStyle(data.isHeatwave ? 1927280 : 1068118, 0.96).setStrokeStyle(2.5, 8122854, 0.95);
      } else {
        this.adhLabel.setText("RECHARGING ADH...");
        this.adhBg.setFillStyle(1321784, 0.9).setStrokeStyle(2, 4548984, 0.7);
      }
      if (data.screen === "victory") {
        this.summaryTitle.setText("HOMEOSTASIS RESTORED!").setColor("#ffd166");
        this.summarySub.setText(`Conquered all ${data.maxWaves} Desert Hike Waves!`);
      } else if (data.screen === "gameover") {
        this.summaryTitle.setText(data.failReason || "NEPHRON OVERLOAD").setColor("#ff785a");
        this.summarySub.setText(`Reached Wave ${data.wave} \u2022 ${data.waveName} (${data.tempC}\xB0C)`);
      }
      if (data.screen === "victory" || data.screen === "gameover") {
        this.summaryStats.setText(
          `Final Score: ${data.score}   |   Best Score: ${data.highScore}
Nutrients Reclaimed: ${data.nutrientsReclaimed}   |   Water Saved: ${data.waterReclaimed}
Hydration: ${hydPct}%   |   Blood Purity: ${purPct}%`
        );
      }
    }
  };

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser4.default.Scene {
    path;
    audio;
    hud;
    uiCamera;
    bgImage;
    staticPipeGfx;
    dynamicFlowGfx;
    fxGfx;
    glomerulusSprite;
    excretionLabel;
    zoneLabels = [];
    pumps = [];
    valves = [];
    aquaporins = [];
    molecules = [];
    nextMolId = 1;
    // Game State
    screen = "title";
    paused = false;
    simTime = 0;
    score = 0;
    hydration = 86;
    purity = 100;
    adh = 100;
    adhActiveTimer = 0;
    nutrientsReclaimed = 0;
    waterReclaimed = 0;
    ureaExcreted = 0;
    combo = 0;
    comboTimer = 0;
    waveIndex = 0;
    waveElapsed = 0;
    spawnTimer = 0;
    powerupSpawnTimer = 11;
    isHeatwave = false;
    heatwaveTimer = 0;
    isToxicSurge = false;
    toxicSurgeTimer = 0;
    narrowAmount = 0;
    triggeredHeatwaves = /* @__PURE__ */ new Set();
    triggeredSurges = /* @__PURE__ */ new Set();
    failReason = "";
    cueTimer = 0;
    // Power-ups
    charges = {
      turbo: 1,
      magnet: 1,
      autoinjector: 1
    };
    activeTimers = {
      turbo: 0,
      magnet: 0,
      autoinjector: 0
    };
    // Dragging state
    draggedMolecule = null;
    draggedPump = null;
    // Persistence
    saveRecord = {
      schemaVersion: 1,
      highScore: 0,
      bestWave: 1,
      muted: false
    };
    unsubscribeAutoSave;
    resizeHandler;
    constructor() {
      super("GameScene");
    }
    init() {
      this.screen = "title";
      this.paused = false;
      this.simTime = 0;
      this.pumps = [];
      this.valves = [];
      this.aquaporins = [];
      this.molecules = [];
      this.zoneLabels = [];
      this.draggedMolecule = null;
      this.draggedPump = null;
    }
    create() {
      this.path = new NephronPath();
      this.audio = new AudioManager(this, this.saveRecord.muted);
      platformStorage.loadRecords().then((rec) => {
        this.saveRecord = rec;
        this.audio.setMuted(rec.muted);
      });
      this.unsubscribeAutoSave = platformStorage.registerAutoSave(() => this.saveRecord);
      this.bgImage = this.add.image(WORLD_W / 2, WORLD_H / 2, "nephron_bg").setDepth(0);
      this.staticPipeGfx = this.add.graphics().setDepth(5);
      this.path.drawStaticPiping(this.staticPipeGfx);
      this.dynamicFlowGfx = this.add.graphics().setDepth(8);
      this.fxGfx = this.add.graphics().setDepth(28);
      this.glomerulusSprite = this.add.image(134, 278, "glomerulus").setDisplaySize(192, 192).setDepth(18);
      const labelStyle = {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "12px",
        color: "#bfe8ec",
        stroke: "#0b1d28",
        strokeThickness: 3
      };
      this.zoneLabels.push(
        this.add.text(132, 382, "GLOMERULUS\n(Filtration)", { ...labelStyle, align: "center", color: "#ffb5a0" }).setOrigin(0.5).setDepth(14),
        this.add.text(285, 114, "CORAL BLOODSTREAM", { ...labelStyle, color: "#ff9682" }).setOrigin(0.5).setDepth(14),
        this.add.text(392, 548, "LOOP OF HENLE", labelStyle).setOrigin(0.5).setDepth(14),
        this.add.text(1010, 198, "COLLECTING DUCT", { ...labelStyle, color: "#7bf1e6" }).setOrigin(0.5).setDepth(14)
      );
      this.excretionLabel = this.add.text(1092, 594, "EXCRETION \u2192", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "14px",
        color: "#e879c8",
        stroke: "#160c1a",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(14);
      this.createPumps();
      this.createAquaporins();
      this.createValves();
      this.hud = new HudOverlay(this, {
        onStart: () => this.startGame(),
        onRestart: () => this.startGame(),
        onToggleMute: () => {
          const m = this.audio.toggleMute();
          this.saveRecord.muted = m;
          platformStorage.saveRecords(this.saveRecord);
        },
        onTriggerAdh: () => this.triggerAdh(),
        onUsePowerup: (kind) => this.usePowerup(kind)
      });
      const hudRoot = this.hud.getRoot();
      this.uiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height);
      this.uiCamera.setScroll(0, 0).setZoom(1);
      this.cameras.main.ignore(hudRoot);
      for (const child of this.children.list) {
        if (child !== hudRoot) {
          this.uiCamera.ignore(child);
        }
      }
      this.setupInputs();
      this.applyLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.seedAmbientMolecules();
      this.registerWindowHandle();
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
        }
        this.audio.destroy();
      });
    }
    createPumps() {
      for (const spec of this.path.pumpSpecs) {
        const sample = this.path.sampleTubule(spec.baseT);
        const px = sample.x + sample.nx * spec.side * 34;
        const py = sample.y + sample.ny * spec.side * 34;
        const angle = Math.atan2(sample.ny * spec.side, sample.nx * spec.side);
        const sprite = this.add.image(px, py, "pumps", 0).setDisplaySize(76, 76).setRotation(angle).setDepth(22);
        const hitZone = this.add.zone(px, py, 86, 86).setInteractive({ useHandCursor: true }).setDepth(25);
        const statusText = this.add.text(px, py + (spec.side < 0 ? -42 : 42), "ON", {
          fontFamily: "Lilita One, sans-serif",
          fontSize: "12px",
          color: "#ffd166",
          stroke: "#161b26",
          strokeThickness: 3
        }).setOrigin(0.5).setDepth(26);
        const pump = {
          id: spec.id,
          label: spec.label,
          t: spec.baseT,
          minT: spec.minT,
          maxT: spec.maxT,
          side: spec.side,
          state: "active",
          damageTimer: 0,
          sprite,
          hitZone,
          statusText,
          dragging: false,
          dragMoved: false,
          beamPulse: 0
        };
        hitZone.on("pointerdown", (pointer, _lx, _ly, ev) => {
          if (this.screen !== "playing") return;
          ev.stopPropagation();
          this.audio.unlockAndStartBgm();
          pump.dragging = true;
          pump.dragMoved = false;
          this.draggedPump = pump;
          void pointer;
        });
        this.pumps.push(pump);
      }
    }
    createAquaporins() {
      for (const t of this.path.aquaporinTs) {
        const s = this.path.sampleTubule(t);
        const ax = s.x + 26;
        const ay = s.y;
        const sprite = this.add.image(ax, ay, "aquaporins", 0).setDisplaySize(90, 90).setRotation(Math.PI / 2).setDepth(21).setInteractive({ useHandCursor: true });
        sprite.on("pointerdown", (_p, _x, _y, ev) => {
          if (this.screen !== "playing") return;
          ev.stopPropagation();
          this.audio.unlockAndStartBgm();
          this.triggerAdh();
        });
        this.aquaporins.push({ t, sprite });
      }
    }
    createValves() {
      this.path.valveTs.forEach((t, idx) => {
        const s = this.path.sampleTubule(t);
        const ring = this.add.circle(s.x, s.y, 40, 15235528, 0.22).setStrokeStyle(3, 15235528, 0.95).setDepth(18).setVisible(false);
        const sprite = this.add.image(s.x, s.y, "hazards", 2).setDisplaySize(96, 96).setDepth(20).setVisible(false).setInteractive({ useHandCursor: true });
        const valve = {
          id: idx,
          t,
          leaking: false,
          leakTimer: 0,
          sprite,
          ring
        };
        sprite.on("pointerdown", (_p, _x, _y, ev) => {
          if (this.screen !== "playing" || !valve.leaking) return;
          ev.stopPropagation();
          this.audio.unlockAndStartBgm();
          this.sealValve(valve);
        });
        this.valves.push(valve);
      });
    }
    setupInputs() {
      this.input.on("pointermove", (pointer) => {
        if (this.screen !== "playing") return;
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        if (this.draggedPump) {
          const p = this.draggedPump;
          const newT = this.path.projectToTubuleT(wp.x, wp.y, p.minT, p.maxT);
          if (Math.abs(newT - p.t) > 8e-3) {
            p.dragMoved = true;
            p.t = newT;
            this.syncPumpTransform(p);
          }
        } else if (this.draggedMolecule) {
          const m = this.draggedMolecule;
          m.sprite.setPosition(wp.x, wp.y);
        }
      });
      this.input.on("pointerup", () => {
        if (this.draggedPump) {
          const p = this.draggedPump;
          if (!p.dragMoved) {
            this.handlePumpTap(p);
          }
          p.dragging = false;
          this.draggedPump = null;
        }
        if (this.draggedMolecule) {
          const m = this.draggedMolecule;
          m.dragged = false;
          this.finishMoleculeDrag(m);
          this.draggedMolecule = null;
        }
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        this.audio.unlockAndStartBgm();
        if (this.screen === "title" || this.screen === "gameover" || this.screen === "victory") {
          this.startGame();
        } else if (this.screen === "playing") {
          this.triggerAdh();
        }
      });
      this.input.keyboard?.on("keydown-ENTER", () => {
        this.audio.unlockAndStartBgm();
        if (this.screen !== "playing") {
          this.startGame();
        }
      });
      this.input.keyboard?.on("keydown-ONE", () => this.usePowerup("turbo"));
      this.input.keyboard?.on("keydown-TWO", () => this.usePowerup("magnet"));
      this.input.keyboard?.on("keydown-THREE", () => this.usePowerup("autoinjector"));
      this.input.keyboard?.on("keydown-M", () => {
        const m = this.audio.toggleMute();
        this.saveRecord.muted = m;
        platformStorage.saveRecords(this.saveRecord);
      });
    }
    applyLayout(width, height) {
      const cam = this.cameras.main;
      if (!cam) return;
      const zoomX = width / WORLD_W;
      const zoomY = height / WORLD_H;
      const zoom = Math.min(zoomX, zoomY);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_W / 2, WORLD_H / 2);
      const visibleW = width / zoom;
      const visibleH = height / zoom;
      const bgScale = Math.max(visibleW / 2048, visibleH / 1024);
      this.bgImage.setScale(bgScale);
      this.hud.layout(width, height);
    }
    syncPumpTransform(p) {
      const s = this.path.sampleTubule(p.t);
      const px = s.x + s.nx * p.side * 34;
      const py = s.y + s.ny * p.side * 34;
      const angle = Math.atan2(s.ny * p.side, s.nx * p.side);
      p.sprite.setPosition(px, py).setRotation(angle);
      p.hitZone.setPosition(px, py);
      p.statusText.setPosition(px, py + (p.side < 0 ? -42 : 42));
    }
    handlePumpTap(p) {
      if (p.state === "damaged") {
        p.state = "active";
        p.damageTimer = 0;
        p.sprite.setFrame(0);
        p.statusText.setText("ON").setColor("#ffd166");
        this.audio.play("sfx_valve_seal", 0.65);
        this.spawnFloatingText(p.sprite.x, p.sprite.y - 26, "REPAIRED!", "#7bf1e6");
        return;
      }
      if (p.state === "active") {
        p.state = "shielded";
        p.sprite.setFrame(1);
        p.statusText.setText("SHIELD").setColor("#7bf1e6");
        this.audio.play("sfx_pump_toggle", 0.55);
      } else {
        p.state = "active";
        p.sprite.setFrame(0);
        p.statusText.setText("ON").setColor("#ffd166");
        this.audio.play("sfx_pump_toggle", 0.55);
      }
    }
    sealValve(valve) {
      valve.leaking = false;
      valve.leakTimer = 0;
      valve.sprite.setFrame(2);
      valve.ring.setVisible(false);
      this.score += 60;
      this.audio.play("sfx_valve_seal", 0.7);
      this.spawnFloatingText(valve.sprite.x, valve.sprite.y - 30, "VALVE SEALED +60", "#7bf1e6");
      this.time.delayedCall(1200, () => {
        if (!valve.leaking) {
          valve.sprite.setVisible(false);
        }
      });
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.play("sfx_ui_click", 0.55);
      this.screen = "playing";
      this.paused = false;
      this.score = 0;
      this.hydration = 86;
      this.purity = 100;
      this.adh = 100;
      this.adhActiveTimer = 0;
      this.nutrientsReclaimed = 0;
      this.waterReclaimed = 0;
      this.ureaExcreted = 0;
      this.combo = 0;
      this.comboTimer = 0;
      this.waveIndex = 0;
      this.waveElapsed = 0;
      this.spawnTimer = 0.25;
      this.powerupSpawnTimer = 12;
      this.isHeatwave = false;
      this.heatwaveTimer = 0;
      this.isToxicSurge = false;
      this.toxicSurgeTimer = 0;
      this.narrowAmount = 0;
      this.triggeredHeatwaves.clear();
      this.triggeredSurges.clear();
      this.failReason = "";
      this.cueTimer = 9;
      this.charges = { turbo: 1, magnet: 1, autoinjector: 1 };
      this.activeTimers = { turbo: 0, magnet: 0, autoinjector: 0 };
      for (let i = 0; i < this.pumps.length; i++) {
        const p = this.pumps[i];
        p.t = this.path.pumpSpecs[i].baseT;
        p.state = "active";
        p.damageTimer = 0;
        p.sprite.setFrame(0);
        p.statusText.setText("ON").setColor("#ffd166");
        this.syncPumpTransform(p);
      }
      for (const v of this.valves) {
        v.leaking = false;
        v.leakTimer = 0;
        v.sprite.setVisible(false);
        v.ring.setVisible(false);
      }
      this.clearMolecules();
      this.spawnMolecule("glucose", 0.04);
      this.spawnMolecule("water", 0.12);
      const w = WAVES[0];
      this.hud.showBanner(`WAVE 1: ${w.name.toUpperCase()} (${w.tempC}\xB0C)`, 1194314, 8122854, 2.8);
      this.hud.showCue(true, "Pumps auto-reclaim Gold Nutrients \u2022 Tap ADH for Water \u2022 Tap Pumps to shield Acid!");
    }
    clearMolecules() {
      for (const m of this.molecules) {
        m.sprite.destroy();
      }
      this.molecules = [];
      this.draggedMolecule = null;
    }
    seedAmbientMolecules() {
      const kinds = ["glucose", "water", "urea", "amino", "water", "glucose", "urea"];
      kinds.forEach((k, i) => {
        this.spawnMolecule(k, 0.08 + i * 0.13);
      });
    }
    spawnMolecule(kind, startT = 0.01, powerupPickup) {
      const s = this.path.sampleTubule(startT);
      const lateral = import_phaser4.default.Math.FloatBetween(-7, 7);
      const mx = s.x + s.nx * lateral;
      const my = s.y + s.ny * lateral;
      let sprite;
      if (powerupPickup) {
        const pFrame = powerupPickup === "turbo" ? 0 : powerupPickup === "magnet" ? 1 : 2;
        sprite = this.add.image(mx, my, "powerups", pFrame).setDisplaySize(72, 72).setDepth(24);
      } else if (kind === "acid") {
        sprite = this.add.image(mx, my, "hazards", 0).setDisplaySize(72, 72).setDepth(23);
      } else {
        const frame = kind === "glucose" ? 0 : kind === "amino" ? 1 : kind === "water" ? 2 : 3;
        sprite = this.add.image(mx, my, "molecules", frame).setDisplaySize(64, 64).setDepth(22);
      }
      if (this.uiCamera) {
        this.uiCamera.ignore(sprite);
      }
      const mol = {
        id: this.nextMolId++,
        kind,
        t: startT,
        lateralOffset: lateral,
        speedScale: import_phaser4.default.Math.FloatBetween(0.92, 1.08),
        sprite,
        reclaiming: false,
        dragged: false,
        reclaimedByManual: false,
        powerupPickup,
        wobblePhase: import_phaser4.default.Math.FloatBetween(0, Math.PI * 2)
      };
      sprite.setInteractive({ useHandCursor: true });
      sprite.on("pointerdown", (_p, _x, _y, ev) => {
        if (this.screen !== "playing" || mol.reclaiming) return;
        ev.stopPropagation();
        this.audio.unlockAndStartBgm();
        if (mol.powerupPickup) {
          this.collectPowerupOrb(mol);
          return;
        }
        if (mol.kind === "glucose" || mol.kind === "amino") {
          mol.dragged = true;
          this.draggedMolecule = mol;
        } else if (mol.kind === "water" && mol.t >= this.path.collectingDuctStartT - 0.05) {
          this.triggerAdh();
        } else if (mol.kind === "urea") {
          mol.dragged = true;
          this.draggedMolecule = mol;
        }
      });
      this.molecules.push(mol);
    }
    finishMoleculeDrag(mol) {
      if (mol.reclaiming || !mol.sprite.active) return;
      if (mol.kind === "glucose" || mol.kind === "amino") {
        this.beginReclaim(mol, true);
      } else if (mol.kind === "urea") {
        const cap = this.path.nearestCapillaryPoint(mol.sprite.x, mol.sprite.y);
        const distCap = import_phaser4.default.Math.Distance.Between(mol.sprite.x, mol.sprite.y, cap.x, cap.y);
        if (distCap < 44) {
          this.purity = Math.max(0, this.purity - 8);
          this.audio.play("sfx_urea_leak", 0.65);
          this.spawnFloatingText(mol.sprite.x, mol.sprite.y - 20, "UREA IN BLOOD -8%", "#e879c8");
          this.destroyMolecule(mol);
        } else {
          const s = this.path.sampleTubule(mol.t);
          mol.sprite.setPosition(s.x, s.y);
        }
      }
    }
    collectPowerupOrb(mol) {
      const kind = mol.powerupPickup;
      this.charges[kind] = Math.min(3, this.charges[kind] + 1);
      this.audio.play("sfx_powerup", 0.65);
      const names = {
        turbo: "+1 TURBO VALVE",
        magnet: "+1 ION MAGNET",
        autoinjector: "+1 AUTO-ADH"
      };
      this.spawnFloatingText(mol.sprite.x, mol.sprite.y - 24, names[kind], "#ffd166");
      this.destroyMolecule(mol);
    }
    triggerAdh() {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      if (this.adh < 18 && this.activeTimers.autoinjector <= 0) {
        this.audio.play("sfx_ui_click", 0.3);
        return;
      }
      if (this.activeTimers.autoinjector <= 0) {
        this.adh = Math.max(0, this.adh - 22);
      }
      this.adhActiveTimer = Math.max(this.adhActiveTimer, 4.2);
      this.audio.play("sfx_adh", 0.65);
      this.spawnFloatingText(1070, 355, "ADH AQUAPORINS OPEN!", "#7bf1e6");
    }
    usePowerup(kind) {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      if (this.charges[kind] <= 0 || this.activeTimers[kind] > 0) return;
      this.charges[kind]--;
      this.audio.play("sfx_powerup", 0.72);
      if (kind === "turbo") {
        this.activeTimers.turbo = 6;
        this.narrowAmount = 0;
        this.hud.showBanner("TURBO VALVES ACTIVE! FLOW BOOSTED & DUCTS CLEARED!", 3874584, 16765286, 2.4);
      } else if (kind === "magnet") {
        this.activeTimers.magnet = 6;
        this.hud.showBanner("ION MAGNET ACTIVE! RECLAIMING ALL NUTRIENTS!", 1456200, 16765286, 2.4);
      } else if (kind === "autoinjector") {
        this.activeTimers.autoinjector = 10;
        this.adh = 100;
        this.adhActiveTimer = 10;
        this.hud.showBanner("ADH AUTO-INJECTOR ACTIVE! WATER CHANNELS LOCKED OPEN!", 1067602, 8122854, 2.4);
      }
    }
    beginReclaim(mol, manual) {
      if (mol.reclaiming) return;
      mol.reclaiming = true;
      mol.reclaimedByManual = manual;
      mol.reclaimTarget = this.path.nearestCapillaryPoint(mol.sprite.x, mol.sprite.y);
      mol.sprite.disableInteractive();
    }
    completeReclaim(mol) {
      if (mol.kind === "glucose" || mol.kind === "amino") {
        this.nutrientsReclaimed++;
        this.combo++;
        this.comboTimer = 3.2;
        const basePts = mol.kind === "glucose" ? 25 : 30;
        const bonus = (mol.reclaimedByManual ? 15 : 0) + Math.min(25, this.combo * 3);
        const pts = basePts + bonus;
        this.score += pts;
        this.adh = Math.min(100, this.adh + 4.5);
        this.audio.play("sfx_reclaim", 0.55);
        this.spawnFloatingText(
          mol.sprite.x,
          mol.sprite.y - 16,
          mol.reclaimedByManual ? `+${pts} MANUAL!` : `+${pts}`,
          "#ffd166"
        );
      } else if (mol.kind === "water") {
        this.waterReclaimed++;
        this.hydration = Math.min(100, this.hydration + 5.2);
        this.score += 20;
        this.audio.play("sfx_water", 0.6);
        this.spawnFloatingText(mol.sprite.x, mol.sprite.y - 16, "+5% H\u2082O", "#7bf1e6");
      }
      this.destroyMolecule(mol);
    }
    destroyMolecule(mol) {
      if (this.draggedMolecule === mol) {
        this.draggedMolecule = null;
      }
      mol.sprite.destroy();
      const idx = this.molecules.indexOf(mol);
      if (idx !== -1) {
        this.molecules.splice(idx, 1);
      }
    }
    spawnFloatingText(x, y, text, color) {
      const t = this.add.text(x, y, text, {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "15px",
        color,
        stroke: "#0d1c26",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(45);
      if (this.uiCamera) {
        this.uiCamera.ignore(t);
      }
      this.tweens.add({
        targets: t,
        y: y - 34,
        alpha: 0,
        duration: 780,
        ease: "Cubic.Out",
        onComplete: () => t.destroy()
      });
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      for (const pad of pads) {
        if (!pad) continue;
        if (pad.buttons[0]?.pressed && this.screen === "playing" && this.adhActiveTimer <= 0.1) {
          this.triggerAdh();
        }
        if (pad.buttons[9]?.pressed && this.screen !== "playing") {
          this.startGame();
        }
      }
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      this.pollGamepad();
      const glomPulse = 1 + 0.035 * Math.sin(this.simTime * (this.activeTimers.turbo > 0 ? 11 : 5));
      this.glomerulusSprite.setScale(192 / 512 * glomPulse);
      const flowMult = this.activeTimers.turbo > 0 ? 1.85 : 1;
      const adhOpen = this.adhActiveTimer > 0 || this.activeTimers.autoinjector > 0;
      this.path.drawDynamicFlow(this.dynamicFlowGfx, this.simTime, flowMult, this.narrowAmount, adhOpen);
      this.fxGfx.clear();
      for (const aq of this.aquaporins) {
        aq.sprite.setFrame(adhOpen ? 1 : 0);
      }
      if (this.screen === "playing") {
        this.updatePlaying(dt, flowMult, adhOpen);
      } else {
        this.updateAmbient(dt);
      }
      const wCfg = WAVES[Math.min(this.waveIndex, WAVES.length - 1)];
      this.hud.update(
        {
          screen: this.screen,
          hydration: this.hydration,
          purity: this.purity,
          adh: this.adh,
          adhActive: adhOpen,
          score: this.score,
          highScore: this.saveRecord.highScore,
          nutrientsReclaimed: this.nutrientsReclaimed,
          waterReclaimed: this.waterReclaimed,
          wave: wCfg.wave,
          maxWaves: WAVES.length,
          waveName: wCfg.name,
          tempC: wCfg.tempC,
          waveProgress: this.waveElapsed / wCfg.durationSec,
          isHeatwave: this.isHeatwave,
          isToxicSurge: this.isToxicSurge,
          muted: this.audio.isMuted(),
          charges: this.charges,
          activeTimers: this.activeTimers,
          failReason: this.failReason
        },
        dt
      );
    }
    updateAmbient(dt) {
      for (let i = this.molecules.length - 1; i >= 0; i--) {
        const m = this.molecules[i];
        m.t += 0.05 * dt * m.speedScale;
        if (m.t >= 1) {
          m.t = 0.01;
        }
        const s = this.path.sampleTubule(m.t);
        const wob = Math.sin(this.simTime * 3 + m.wobblePhase) * 4;
        m.sprite.setPosition(s.x + s.nx * (m.lateralOffset + wob), s.y + s.ny * (m.lateralOffset + wob));
      }
    }
    updatePlaying(dt, flowMult, adhOpen) {
      const wCfg = WAVES[Math.min(this.waveIndex, WAVES.length - 1)];
      this.waveElapsed += dt;
      if (this.cueTimer > 0) {
        this.cueTimer -= dt;
        if (this.cueTimer <= 0) {
          this.hud.showCue(false);
        }
      }
      if (this.comboTimer > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) this.combo = 0;
      }
      for (const k of ["turbo", "magnet", "autoinjector"]) {
        if (this.activeTimers[k] > 0) {
          this.activeTimers[k] = Math.max(0, this.activeTimers[k] - dt);
        }
      }
      if (this.activeTimers.autoinjector > 0) {
        this.adh = 100;
        this.adhActiveTimer = Math.max(this.adhActiveTimer, 0.5);
      } else {
        if (this.adhActiveTimer > 0) {
          this.adhActiveTimer = Math.max(0, this.adhActiveTimer - dt);
        } else {
          this.adh = Math.min(100, this.adh + 7.5 * dt);
        }
      }
      for (const sec of wCfg.heatwaveAtSec) {
        if (this.waveElapsed >= sec && !this.triggeredHeatwaves.has(sec)) {
          this.triggeredHeatwaves.add(sec);
          this.isHeatwave = true;
          this.heatwaveTimer = 9;
          this.audio.play("sfx_surge_alarm", 0.55);
          this.hud.showBanner("DESERT HEATWAVE! INJECT ADH TO SAVE WATER!", 5053975, 16765286, 3.2);
        }
      }
      if (this.heatwaveTimer > 0) {
        this.heatwaveTimer -= dt;
        if (this.heatwaveTimer <= 0) {
          this.isHeatwave = false;
        }
      }
      for (const sec of wCfg.surgeAtSec) {
        if (this.waveElapsed >= sec && !this.triggeredSurges.has(sec)) {
          this.triggeredSurges.add(sec);
          this.isToxicSurge = true;
          this.toxicSurgeTimer = 10.5;
          this.audio.play("sfx_surge_alarm", 0.65);
          this.hud.showBanner("TOXIC CHEMICAL SURGE! SEAL VALVES & SHIELD ACID!", 3871276, 15235528, 3.4);
          this.activateLeakyValves(wCfg.leakyValveCount);
        }
      }
      if (this.toxicSurgeTimer > 0) {
        this.toxicSurgeTimer -= dt;
        if (wCfg.narrowingEnabled && this.activeTimers.turbo <= 0) {
          this.narrowAmount = Math.min(1, this.narrowAmount + dt * 0.9);
        } else {
          this.narrowAmount = Math.max(0, this.narrowAmount - dt * 1.8);
        }
        if (this.toxicSurgeTimer <= 0) {
          this.isToxicSurge = false;
        }
      } else {
        this.narrowAmount = Math.max(0, this.narrowAmount - dt * 1.2);
      }
      const drain = wCfg.dehydrationDrainPerSec + (this.isHeatwave ? wCfg.heatwaveDrainBonus : 0);
      this.hydration = Math.max(0, this.hydration - drain * dt);
      const effectiveInterval = wCfg.spawnIntervalSec * (this.isToxicSurge ? 0.72 : 1);
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnTimer = effectiveInterval;
        this.spawnMolecule(this.pickMoleculeKind(wCfg));
      }
      this.powerupSpawnTimer -= dt;
      if (this.powerupSpawnTimer <= 0) {
        this.powerupSpawnTimer = import_phaser4.default.Math.FloatBetween(13, 18);
        const kinds = ["turbo", "magnet", "autoinjector"];
        const pick = kinds[Math.floor(Math.random() * kinds.length)];
        this.spawnMolecule("glucose", 0.01, pick);
      }
      for (const v of this.valves) {
        if (!v.leaking) continue;
        v.ring.setScale(1 + 0.14 * Math.sin(this.simTime * 10));
        v.leakTimer -= dt;
        if (v.leakTimer <= 0) {
          v.leakTimer = 1.65;
          this.purity = Math.max(0, this.purity - 4.5);
          this.audio.play("sfx_urea_leak", 0.5);
          this.spawnFloatingText(v.sprite.x, v.sprite.y - 26, "VALVE LEAK -4.5%", "#e879c8");
        }
      }
      for (const p of this.pumps) {
        if (p.beamPulse > 0) p.beamPulse = Math.max(0, p.beamPulse - dt * 2.5);
        if (p.state === "damaged") {
          p.damageTimer -= dt;
          if (p.damageTimer <= 0) {
            p.state = "active";
            p.sprite.setFrame(0);
            p.statusText.setText("ON").setColor("#ffd166");
          }
        }
      }
      for (let i = this.molecules.length - 1; i >= 0; i--) {
        const m = this.molecules[i];
        if (m.reclaiming && m.reclaimTarget) {
          const dx = m.reclaimTarget.x - m.sprite.x;
          const dy = m.reclaimTarget.y - m.sprite.y;
          const dist = Math.hypot(dx, dy);
          const step = 420 * dt;
          if (dist <= step + 6) {
            this.completeReclaim(m);
          } else {
            m.sprite.x += dx / dist * step;
            m.sprite.y += dy / dist * step;
            m.sprite.setScale(Math.max(0.04, m.sprite.scaleX * (1 - 0.8 * dt)));
            this.fxGfx.lineStyle(3, m.kind === "water" ? 8122854 : 16765286, 0.75);
            this.fxGfx.lineBetween(m.sprite.x, m.sprite.y, m.reclaimTarget.x, m.reclaimTarget.y);
          }
          continue;
        }
        if (m.dragged) continue;
        let localSlow = 1;
        if (this.narrowAmount > 0.2 && m.t >= this.path.narrowZoneStartT && m.t <= this.path.narrowZoneEndT) {
          localSlow = 1 - 0.52 * this.narrowAmount;
        }
        m.t += wCfg.baseSpeed * flowMult * localSlow * m.speedScale * dt;
        const s = this.path.sampleTubule(m.t);
        const wob = Math.sin(this.simTime * 4 + m.wobblePhase) * 4;
        m.sprite.setPosition(s.x + s.nx * (m.lateralOffset + wob), s.y + s.ny * (m.lateralOffset + wob));
        if (this.activeTimers.magnet > 0 && !m.powerupPickup && (m.kind === "glucose" || m.kind === "amino") && m.t > 0.08) {
          this.beginReclaim(m, false);
          continue;
        }
        if (!m.powerupPickup) {
          for (const p of this.pumps) {
            if (Math.abs(m.t - p.t) < 0.036) {
              if (m.kind === "acid" && p.state === "active") {
                p.state = "damaged";
                p.damageTimer = 4.5;
                p.sprite.setFrame(2);
                p.statusText.setText("TAP FIX!").setColor("#a3ff57");
                this.audio.play("sfx_acid_hit", 0.7);
                this.spawnFloatingText(p.sprite.x, p.sprite.y - 28, "ACID CLOG!", "#a3ff57");
                this.destroyMolecule(m);
                break;
              } else if (m.kind === "acid" && p.state === "shielded") {
                this.score += 15;
                this.spawnFloatingText(p.sprite.x, p.sprite.y - 26, "BLOCKED +15", "#7bf1e6");
                this.destroyMolecule(m);
                break;
              } else if ((m.kind === "glucose" || m.kind === "amino") && p.state === "active") {
                p.beamPulse = 1;
                this.beginReclaim(m, false);
                break;
              }
            }
          }
          if (!m.sprite.active || m.reclaiming) continue;
        }
        if (adhOpen && m.kind === "water" && !m.powerupPickup && m.t >= this.path.collectingDuctStartT) {
          for (const aq of this.aquaporins) {
            if (Math.abs(m.t - aq.t) < 0.035) {
              this.beginReclaim(m, false);
              break;
            }
          }
          if (m.reclaiming) continue;
        }
        if (m.t >= 1) {
          if (m.kind === "urea") {
            this.ureaExcreted++;
            this.score += 15;
            this.purity = Math.min(100, this.purity + 1.2);
          } else if (m.kind === "water") {
            this.hydration = Math.max(0, this.hydration - 1.5);
          } else if ((m.kind === "glucose" || m.kind === "amino") && !m.powerupPickup) {
            this.combo = 0;
          }
          this.destroyMolecule(m);
        }
      }
      for (const p of this.pumps) {
        if (p.state === "active") {
          const s = this.path.sampleTubule(p.t);
          const alpha = 0.16 + p.beamPulse * 0.45;
          this.fxGfx.lineStyle(p.beamPulse > 0 ? 7 : 4, 16765286, alpha);
          this.fxGfx.lineBetween(p.sprite.x, p.sprite.y, s.x, s.y);
        }
      }
      if (adhOpen) {
        for (const aq of this.aquaporins) {
          const cap = this.path.nearestCapillaryPoint(aq.sprite.x, aq.sprite.y);
          this.fxGfx.lineStyle(5, 8122854, 0.4 + 0.25 * Math.sin(this.simTime * 10));
          this.fxGfx.lineBetween(aq.sprite.x, aq.sprite.y, cap.x, cap.y);
        }
      }
      if (this.hydration <= 0) {
        this.endRun("gameover", "SEVERE DEHYDRATION");
        return;
      }
      if (this.purity <= 0) {
        this.endRun("gameover", "UREA TOXICITY OVERFLOW");
        return;
      }
      if (this.waveElapsed >= wCfg.durationSec) {
        this.audio.play("sfx_wave_clear", 0.72);
        if (this.waveIndex + 1 >= WAVES.length) {
          this.endRun("victory", "");
        } else {
          this.waveIndex++;
          this.waveElapsed = 0;
          this.triggeredHeatwaves.clear();
          this.triggeredSurges.clear();
          this.isHeatwave = false;
          this.isToxicSurge = false;
          this.score += 150;
          this.hydration = Math.min(100, this.hydration + 10);
          this.purity = Math.min(100, this.purity + 10);
          const kinds = ["turbo", "magnet", "autoinjector"];
          const bonus = kinds[this.waveIndex % kinds.length];
          this.charges[bonus] = Math.min(3, this.charges[bonus] + 1);
          const nextW = WAVES[this.waveIndex];
          this.hud.showBanner(
            `WAVE ${nextW.wave}: ${nextW.name.toUpperCase()} (${nextW.tempC}\xB0C)`,
            1194314,
            16765286,
            3.2
          );
          this.persistRecords();
        }
      }
    }
    activateLeakyValves(count) {
      const limit = Math.min(count, this.valves.length);
      for (let i = 0; i < limit; i++) {
        const v = this.valves[i];
        if (!v.leaking) {
          v.leaking = true;
          v.leakTimer = 1.6;
          v.sprite.setFrame(1).setVisible(true);
          v.ring.setVisible(true);
        }
      }
    }
    pickMoleculeKind(wCfg) {
      const w = wCfg.weights;
      const acidW = this.isToxicSurge ? w.acid * 2.1 + 8 : w.acid;
      const ureaW = this.isToxicSurge ? w.urea * 1.45 : w.urea;
      const waterW = this.isHeatwave ? w.water * 1.4 : w.water;
      const total = w.glucose + w.amino + waterW + ureaW + acidW;
      let r = Math.random() * total;
      if ((r -= w.glucose) < 0) return "glucose";
      if ((r -= w.amino) < 0) return "amino";
      if ((r -= waterW) < 0) return "water";
      if ((r -= ureaW) < 0) return "urea";
      return "acid";
    }
    endRun(outcome, reason) {
      this.screen = outcome;
      this.failReason = reason;
      this.persistRecords();
    }
    persistRecords() {
      this.saveRecord.highScore = Math.max(this.saveRecord.highScore, this.score);
      this.saveRecord.bestWave = Math.max(this.saveRecord.bestWave, this.waveIndex + 1);
      platformStorage.saveRecords(this.saveRecord);
    }
    buildStateSnapshot() {
      const activePumps = this.pumps.filter((p) => p.state === "active").length;
      const leadPump = this.pumps[0];
      return {
        screen: this.screen,
        score: this.score,
        lives: this.hydration > 0 && this.purity > 0 ? 1 : 0,
        hydration: Math.round(this.hydration * 10) / 10,
        purity: Math.round(this.purity * 10) / 10,
        adh: Math.round(this.adh * 10) / 10,
        nutrientsReclaimed: this.nutrientsReclaimed,
        waterReclaimed: this.waterReclaimed,
        ureaExcreted: this.ureaExcreted,
        wave: this.waveIndex + 1,
        maxWaves: WAVES.length,
        isHeatwave: this.isHeatwave,
        isToxicSurge: this.isToxicSurge,
        player: {
          x: Math.round(leadPump ? leadPump.sprite.x : 300),
          y: Math.round(leadPump ? leadPump.sprite.y : 250),
          activePumps,
          adhOpen: this.adhActiveTimer > 0 || this.activeTimers.autoinjector > 0
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.buildStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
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
        startGame: () => self.startGame(),
        restartGame: () => self.startGame()
      };
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser5.default.AUTO,
    parent: "game-container",
    backgroundColor: "#10202d",
    scale: {
      mode: import_phaser5.default.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    scene: [BootScene, GameScene]
  };
  var game = new import_phaser5.default.Game(config);
  game.events.once("ready", () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (ev) => {
        ev.preventDefault();
      });
    }
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXYwSUtJZi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby9BdWRpb01hbmFnZXIudHMiLCAiLi4vc3JjL2NvbmZpZy93YXZlcy50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3N5c3RlbXMvTmVwaHJvblBhdGgudHMiLCAiLi4vc3JjL3VpL0h1ZE92ZXJsYXkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzEwMjAyZCcsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBHYW1lU2NlbmVdLFxufTtcblxuY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG5nYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfVxufSk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0Jvb3RTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGN4ID0gd2lkdGggLyAyO1xuICAgIGNvbnN0IGN5ID0gaGVpZ2h0IC8gMjtcblxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKGN4LCBjeSwgd2lkdGgsIGhlaWdodCwgMHgxMDIwMmQpO1xuICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKGN4LCBjeSArIDI4LCAyODAsIDE2LCAweDFjMzg0YSkuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmZjhjNjkpO1xuICAgIGNvbnN0IGJhckZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUoY3ggLSAxMzYsIGN5ICsgMjgsIDAsIDEwLCAweGZmZDE2Nikuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5IC0gMTIsICdMT0FESU5HIE5FUEhST04uLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGEgUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmY2U0ZDYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAodjogbnVtYmVyKSA9PiB7XG4gICAgICBiYXJGaWxsLndpZHRoID0gMjcyICogdjtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5vbmNlKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGJnLmRlc3Ryb3koKTtcbiAgICAgIGJhckJnLmRlc3Ryb3koKTtcbiAgICAgIGJhckZpbGwuZGVzdHJveSgpO1xuICAgICAgbGFiZWwuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZCAmIFNwcml0ZXNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ25lcGhyb25fYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL25lcGhyb25fYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnbG9tZXJ1bHVzJywgJ2Fzc2V0cy9zcHJpdGVzL2dsb21lcnVsdXMucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ21vbGVjdWxlcycsICdhc3NldHMvc3ByaXRlcy9tb2xlY3VsZXNfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdwdW1wcycsICdhc3NldHMvc3ByaXRlcy9wdW1wX3N0YXRlc180eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2hhemFyZHMnLCAnYXNzZXRzL3Nwcml0ZXMvaGF6YXJkc19zaGVldF80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2FxdWFwb3JpbnMnLCAnYXNzZXRzL3Nwcml0ZXMvYXF1YXBvcmluX3N0YXRlc18yeDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3Bvd2VydXBzJywgJ2Fzc2V0cy9zcHJpdGVzL3Bvd2VydXBzX3NoZWV0XzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuXG4gICAgLy8gQXVkaW9cbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2JnbV9uZXBocm9uJywgJ2Fzc2V0cy9hdWRpby9iZ21fbmVwaHJvbi5tcDMnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9yZWNsYWltJywgJ2Fzc2V0cy9hdWRpby9zZnhfcmVjbGFpbS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF93YXRlcicsICdhc3NldHMvYXVkaW8vc2Z4X3dhdGVyLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2FkaCcsICdhc3NldHMvYXVkaW8vc2Z4X2FkaC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9wdW1wX3RvZ2dsZScsICdhc3NldHMvYXVkaW8vc2Z4X3B1bXBfdG9nZ2xlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2FjaWRfaGl0JywgJ2Fzc2V0cy9hdWRpby9zZnhfYWNpZF9oaXQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdmFsdmVfc2VhbCcsICdhc3NldHMvYXVkaW8vc2Z4X3ZhbHZlX3NlYWwud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdXJlYV9sZWFrJywgJ2Fzc2V0cy9hdWRpby9zZnhfdXJlYV9sZWFrLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3N1cmdlX2FsYXJtJywgJ2Fzc2V0cy9hdWRpby9zZnhfc3VyZ2VfYWxhcm0ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfcG93ZXJ1cCcsICdhc3NldHMvYXVkaW8vc2Z4X3Bvd2VydXAud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdWlfY2xpY2snLCAnYXNzZXRzL2F1ZGlvL3NmeF91aV9jbGljay53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF93YXZlX2NsZWFyJywgJ2Fzc2V0cy9hdWRpby9zZnhfd2F2ZV9jbGVhci53YXYnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRNYWluID0gKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NlbmUuaXNBY3RpdmUoJ0Jvb3RTY2VuZScpKSB7XG4gICAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhbWVTY2VuZScpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICAgIFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICAgIF0pLnRoZW4oc3RhcnRNYWluKTtcbiAgICB9IGVsc2Uge1xuICAgICAgc3RhcnRNYWluKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8vQXVkaW9NYW5hZ2VyJztcbmltcG9ydCB7IFdBVkVTIH0gZnJvbSAnLi4vY29uZmlnL3dhdmVzJztcbmltcG9ydCB7IHBsYXRmb3JtU3RvcmFnZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IE5lcGhyb25QYXRoLCBXT1JMRF9ILCBXT1JMRF9XIH0gZnJvbSAnLi4vc3lzdGVtcy9OZXBocm9uUGF0aCc7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBNb2xlY3VsZUtpbmQsXG4gIFBvd2VydXBLaW5kLFxuICBQdW1wU3RhdGUsXG4gIFNhdmVSZWNvcmQsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IEh1ZE92ZXJsYXkgfSBmcm9tICcuLi91aS9IdWRPdmVybGF5JztcblxuaW50ZXJmYWNlIE1vbGVjdWxlRW50aXR5IHtcbiAgaWQ6IG51bWJlcjtcbiAga2luZDogTW9sZWN1bGVLaW5kO1xuICB0OiBudW1iZXI7XG4gIGxhdGVyYWxPZmZzZXQ6IG51bWJlcjtcbiAgc3BlZWRTY2FsZTogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcmVjbGFpbWluZzogYm9vbGVhbjtcbiAgcmVjbGFpbVRhcmdldD86IFBoYXNlci5NYXRoLlZlY3RvcjI7XG4gIGRyYWdnZWQ6IGJvb2xlYW47XG4gIHJlY2xhaW1lZEJ5TWFudWFsOiBib29sZWFuO1xuICBwb3dlcnVwUGlja3VwPzogUG93ZXJ1cEtpbmQ7XG4gIHdvYmJsZVBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBQdW1wRW50aXR5IHtcbiAgaWQ6IG51bWJlcjtcbiAgbGFiZWw6IHN0cmluZztcbiAgdDogbnVtYmVyO1xuICBtaW5UOiBudW1iZXI7XG4gIG1heFQ6IG51bWJlcjtcbiAgc2lkZTogbnVtYmVyO1xuICBzdGF0ZTogUHVtcFN0YXRlO1xuICBkYW1hZ2VUaW1lcjogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHN0YXR1c1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBkcmFnZ2luZzogYm9vbGVhbjtcbiAgZHJhZ01vdmVkOiBib29sZWFuO1xuICBiZWFtUHVsc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFZhbHZlRW50aXR5IHtcbiAgaWQ6IG51bWJlcjtcbiAgdDogbnVtYmVyO1xuICBsZWFraW5nOiBib29sZWFuO1xuICBsZWFrVGltZXI6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG59XG5cbmludGVyZmFjZSBBcXVhcG9yaW5FbnRpdHkge1xuICB0OiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBwYXRoITogTmVwaHJvblBhdGg7XG4gIHByaXZhdGUgYXVkaW8hOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgaHVkITogSHVkT3ZlcmxheTtcbiAgcHJpdmF0ZSB1aUNhbWVyYSE6IFBoYXNlci5DYW1lcmFzLlNjZW5lMkQuQ2FtZXJhO1xuXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGF0aWNQaXBlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGR5bmFtaWNGbG93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdsb21lcnVsdXNTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZXhjcmV0aW9uTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB6b25lTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgcHJpdmF0ZSBwdW1wczogUHVtcEVudGl0eVtdID0gW107XG4gIHByaXZhdGUgdmFsdmVzOiBWYWx2ZUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgYXF1YXBvcmluczogQXF1YXBvcmluRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBtb2xlY3VsZXM6IE1vbGVjdWxlRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBuZXh0TW9sSWQgPSAxO1xuXG4gIC8vIEdhbWUgU3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoeWRyYXRpb24gPSA4NjtcbiAgcHJpdmF0ZSBwdXJpdHkgPSAxMDA7XG4gIHByaXZhdGUgYWRoID0gMTAwO1xuICBwcml2YXRlIGFkaEFjdGl2ZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBudXRyaWVudHNSZWNsYWltZWQgPSAwO1xuICBwcml2YXRlIHdhdGVyUmVjbGFpbWVkID0gMDtcbiAgcHJpdmF0ZSB1cmVhRXhjcmV0ZWQgPSAwO1xuICBwcml2YXRlIGNvbWJvID0gMDtcbiAgcHJpdmF0ZSBjb21ib1RpbWVyID0gMDtcblxuICBwcml2YXRlIHdhdmVJbmRleCA9IDA7XG4gIHByaXZhdGUgd2F2ZUVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIHBvd2VydXBTcGF3blRpbWVyID0gMTE7XG4gIHByaXZhdGUgaXNIZWF0d2F2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGhlYXR3YXZlVGltZXIgPSAwO1xuICBwcml2YXRlIGlzVG94aWNTdXJnZSA9IGZhbHNlO1xuICBwcml2YXRlIHRveGljU3VyZ2VUaW1lciA9IDA7XG4gIHByaXZhdGUgbmFycm93QW1vdW50ID0gMDtcbiAgcHJpdmF0ZSB0cmlnZ2VyZWRIZWF0d2F2ZXMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgcHJpdmF0ZSB0cmlnZ2VyZWRTdXJnZXMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgcHJpdmF0ZSBmYWlsUmVhc29uID0gJyc7XG4gIHByaXZhdGUgY3VlVGltZXIgPSAwO1xuXG4gIC8vIFBvd2VyLXVwc1xuICBwcml2YXRlIGNoYXJnZXM6IFJlY29yZDxQb3dlcnVwS2luZCwgbnVtYmVyPiA9IHtcbiAgICB0dXJibzogMSxcbiAgICBtYWduZXQ6IDEsXG4gICAgYXV0b2luamVjdG9yOiAxLFxuICB9O1xuICBwcml2YXRlIGFjdGl2ZVRpbWVyczogUmVjb3JkPFBvd2VydXBLaW5kLCBudW1iZXI+ID0ge1xuICAgIHR1cmJvOiAwLFxuICAgIG1hZ25ldDogMCxcbiAgICBhdXRvaW5qZWN0b3I6IDAsXG4gIH07XG5cbiAgLy8gRHJhZ2dpbmcgc3RhdGVcbiAgcHJpdmF0ZSBkcmFnZ2VkTW9sZWN1bGU6IE1vbGVjdWxlRW50aXR5IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ2dlZFB1bXA6IFB1bXBFbnRpdHkgfCBudWxsID0gbnVsbDtcblxuICAvLyBQZXJzaXN0ZW5jZVxuICBwcml2YXRlIHNhdmVSZWNvcmQ6IFNhdmVSZWNvcmQgPSB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBoaWdoU2NvcmU6IDAsXG4gICAgYmVzdFdhdmU6IDEsXG4gICAgbXV0ZWQ6IGZhbHNlLFxuICB9O1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0dhbWVTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLnB1bXBzID0gW107XG4gICAgdGhpcy52YWx2ZXMgPSBbXTtcbiAgICB0aGlzLmFxdWFwb3JpbnMgPSBbXTtcbiAgICB0aGlzLm1vbGVjdWxlcyA9IFtdO1xuICAgIHRoaXMuem9uZUxhYmVscyA9IFtdO1xuICAgIHRoaXMuZHJhZ2dlZE1vbGVjdWxlID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnZWRQdW1wID0gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5wYXRoID0gbmV3IE5lcGhyb25QYXRoKCk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIodGhpcywgdGhpcy5zYXZlUmVjb3JkLm11dGVkKTtcblxuICAgIC8vIExvYWQgc2F2ZWQgcmVjb3JkcyBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIHN0YXJ0dXBcbiAgICBwbGF0Zm9ybVN0b3JhZ2UubG9hZFJlY29yZHMoKS50aGVuKChyZWMpID0+IHtcbiAgICAgIHRoaXMuc2F2ZVJlY29yZCA9IHJlYztcbiAgICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQocmVjLm11dGVkKTtcbiAgICB9KTtcbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBwbGF0Zm9ybVN0b3JhZ2UucmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmVSZWNvcmQpO1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBpbWFnZSAod29ybGQtc3BhY2UsIHNjYWxlZCB0byBjb3ZlcilcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZShXT1JMRF9XIC8gMiwgV09STERfSCAvIDIsICduZXBocm9uX2JnJykuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBQaXBpbmcgZ3JhcGhpY3MgbGF5ZXJzXG4gICAgdGhpcy5zdGF0aWNQaXBlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLnBhdGguZHJhd1N0YXRpY1BpcGluZyh0aGlzLnN0YXRpY1BpcGVHZngpO1xuXG4gICAgdGhpcy5keW5hbWljRmxvd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjgpO1xuXG4gICAgLy8gMy4gR2xvbWVydWx1cyBlbnRyYW5jZSBvbiB0aGUgbGVmdCAoc2VhbWxlc3NseSBqb2lucyBCb3dtYW4ncyBjYXBzdWxlIHRvIHByb3hpbWFsIHR1YnVsZSlcbiAgICB0aGlzLmdsb21lcnVsdXNTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDEzNCwgMjc4LCAnZ2xvbWVydWx1cycpXG4gICAgICAuc2V0RGlzcGxheVNpemUoMTkyLCAxOTIpXG4gICAgICAuc2V0RGVwdGgoMTgpO1xuXG4gICAgLy8gQmlvbG9naWNhbCBkaWFncmFtIGFuYXRvbWljYWwgbGFiZWxzIChzdWJ0bGUsIGNsZWFuLCBuZXZlciBvdmVybGFwcGluZyBwaXBlcylcbiAgICBjb25zdCBsYWJlbFN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnVmFyZWxhIFJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBjb2xvcjogJyNiZmU4ZWMnLFxuICAgICAgc3Ryb2tlOiAnIzBiMWQyOCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfTtcbiAgICB0aGlzLnpvbmVMYWJlbHMucHVzaChcbiAgICAgIHRoaXMuYWRkLnRleHQoMTMyLCAzODIsICdHTE9NRVJVTFVTXFxuKEZpbHRyYXRpb24pJywgeyAuLi5sYWJlbFN0eWxlLCBhbGlnbjogJ2NlbnRlcicsIGNvbG9yOiAnI2ZmYjVhMCcgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTQpLFxuICAgICAgdGhpcy5hZGQudGV4dCgyODUsIDExNCwgJ0NPUkFMIEJMT09EU1RSRUFNJywgeyAuLi5sYWJlbFN0eWxlLCBjb2xvcjogJyNmZjk2ODInIH0pLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDE0KSxcbiAgICAgIHRoaXMuYWRkLnRleHQoMzkyLCA1NDgsICdMT09QIE9GIEhFTkxFJywgbGFiZWxTdHlsZSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTQpLFxuICAgICAgdGhpcy5hZGQudGV4dCgxMDEwLCAxOTgsICdDT0xMRUNUSU5HIERVQ1QnLCB7IC4uLmxhYmVsU3R5bGUsIGNvbG9yOiAnIzdiZjFlNicgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTQpXG4gICAgKTtcbiAgICB0aGlzLmV4Y3JldGlvbkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDEwOTIsIDU5NCwgJ0VYQ1JFVElPTiBcdTIxOTInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGEgT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZTg3OWM4JyxcbiAgICAgICAgc3Ryb2tlOiAnIzE2MGMxYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNCk7XG5cbiAgICAvLyA0LiBDcmVhdGUgUmVhYnNvcnB0aW9uIFB1bXBzXG4gICAgdGhpcy5jcmVhdGVQdW1wcygpO1xuXG4gICAgLy8gNS4gQ3JlYXRlIEFxdWFwb3JpbiBXYXRlciBDaGFubmVscyBhbG9uZyB0aGUgQ29sbGVjdGluZyBEdWN0XG4gICAgdGhpcy5jcmVhdGVBcXVhcG9yaW5zKCk7XG5cbiAgICAvLyA2LiBDcmVhdGUgTGVha3kgVmFsdmUgc3RhdGlvbnMgKGhpZGRlbi9zZWFsZWQgdW50aWwgVG94aWMgU3VyZ2UpXG4gICAgdGhpcy5jcmVhdGVWYWx2ZXMoKTtcblxuICAgIC8vIDcuIENyZWF0ZSBIVUQgT3ZlcmxheSBvbiBhIGRlZGljYXRlZCB1bnpvb21lZCBVSSBjYW1lcmFcbiAgICB0aGlzLmh1ZCA9IG5ldyBIdWRPdmVybGF5KHRoaXMsIHtcbiAgICAgIG9uU3RhcnQ6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICBvblJlc3RhcnQ6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgICAgY29uc3QgbSA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnNhdmVSZWNvcmQubXV0ZWQgPSBtO1xuICAgICAgICBwbGF0Zm9ybVN0b3JhZ2Uuc2F2ZVJlY29yZHModGhpcy5zYXZlUmVjb3JkKTtcbiAgICAgIH0sXG4gICAgICBvblRyaWdnZXJBZGg6ICgpID0+IHRoaXMudHJpZ2dlckFkaCgpLFxuICAgICAgb25Vc2VQb3dlcnVwOiAoa2luZCkgPT4gdGhpcy51c2VQb3dlcnVwKGtpbmQpLFxuICAgIH0pO1xuXG4gICAgY29uc3QgaHVkUm9vdCA9IHRoaXMuaHVkLmdldFJvb3QoKTtcbiAgICB0aGlzLnVpQ2FtZXJhID0gdGhpcy5jYW1lcmFzLmFkZCgwLCAwLCB0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy51aUNhbWVyYS5zZXRTY3JvbGwoMCwgMCkuc2V0Wm9vbSgxKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5pZ25vcmUoaHVkUm9vdCk7XG4gICAgZm9yIChjb25zdCBjaGlsZCBvZiB0aGlzLmNoaWxkcmVuLmxpc3QpIHtcbiAgICAgIGlmIChjaGlsZCAhPT0gaHVkUm9vdCkge1xuICAgICAgICB0aGlzLnVpQ2FtZXJhLmlnbm9yZShjaGlsZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gOC4gSW5wdXQgYmluZGluZ3MgKE1vdXNlLCBUb3VjaCwgS2V5Ym9hcmQsIEdhbWVwYWQpXG4gICAgdGhpcy5zZXR1cElucHV0cygpO1xuXG4gICAgLy8gOS4gUmVzcG9uc2l2ZSBDYW1lcmEgJiBIVUQgbGF5b3V0XG4gICAgdGhpcy5hcHBseUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIC8vIFByZS1wb3B1bGF0ZSBhbWJpZW50IG1vbGVjdWxlcyBzbyB0aGUgdGl0bGUgc2NyZWVuIGlzIGFsaXZlIVxuICAgIHRoaXMuc2VlZEFtYmllbnRNb2xlY3VsZXMoKTtcblxuICAgIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcblxuICAgIC8vIENsZWFuIHVwIG9uIHNodXRkb3duXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkge1xuICAgICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYXVkaW8uZGVzdHJveSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVQdW1wcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHNwZWMgb2YgdGhpcy5wYXRoLnB1bXBTcGVjcykge1xuICAgICAgY29uc3Qgc2FtcGxlID0gdGhpcy5wYXRoLnNhbXBsZVR1YnVsZShzcGVjLmJhc2VUKTtcbiAgICAgIGNvbnN0IHB4ID0gc2FtcGxlLnggKyBzYW1wbGUubnggKiBzcGVjLnNpZGUgKiAzNDtcbiAgICAgIGNvbnN0IHB5ID0gc2FtcGxlLnkgKyBzYW1wbGUubnkgKiBzcGVjLnNpZGUgKiAzNDtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMihzYW1wbGUubnkgKiBzcGVjLnNpZGUsIHNhbXBsZS5ueCAqIHNwZWMuc2lkZSk7XG5cbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShweCwgcHksICdwdW1wcycsIDApXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZSg3NiwgNzYpXG4gICAgICAgIC5zZXRSb3RhdGlvbihhbmdsZSlcbiAgICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAgIC56b25lKHB4LCBweSwgODYsIDg2KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAgIC5zZXREZXB0aCgyNSk7XG5cbiAgICAgIGNvbnN0IHN0YXR1c1RleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChweCwgcHkgKyAoc3BlYy5zaWRlIDwgMCA/IC00MiA6IDQyKSwgJ09OJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGEgT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZDE2NicsXG4gICAgICAgICAgc3Ryb2tlOiAnIzE2MWIyNicsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldERlcHRoKDI2KTtcblxuICAgICAgY29uc3QgcHVtcDogUHVtcEVudGl0eSA9IHtcbiAgICAgICAgaWQ6IHNwZWMuaWQsXG4gICAgICAgIGxhYmVsOiBzcGVjLmxhYmVsLFxuICAgICAgICB0OiBzcGVjLmJhc2VULFxuICAgICAgICBtaW5UOiBzcGVjLm1pblQsXG4gICAgICAgIG1heFQ6IHNwZWMubWF4VCxcbiAgICAgICAgc2lkZTogc3BlYy5zaWRlLFxuICAgICAgICBzdGF0ZTogJ2FjdGl2ZScsXG4gICAgICAgIGRhbWFnZVRpbWVyOiAwLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICAgIHN0YXR1c1RleHQsXG4gICAgICAgIGRyYWdnaW5nOiBmYWxzZSxcbiAgICAgICAgZHJhZ01vdmVkOiBmYWxzZSxcbiAgICAgICAgYmVhbVB1bHNlOiAwLFxuICAgICAgfTtcblxuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIF9seDogbnVtYmVyLCBfbHk6IG51bWJlciwgZXY6IFBoYXNlci5UeXBlcy5JbnB1dC5FdmVudERhdGEpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgZXYuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgcHVtcC5kcmFnZ2luZyA9IHRydWU7XG4gICAgICAgIHB1bXAuZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZHJhZ2dlZFB1bXAgPSBwdW1wO1xuICAgICAgICB2b2lkIHBvaW50ZXI7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5wdW1wcy5wdXNoKHB1bXApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQXF1YXBvcmlucygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy5wYXRoLmFxdWFwb3JpblRzKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5wYXRoLnNhbXBsZVR1YnVsZSh0KTtcbiAgICAgIC8vIFBsYWNlIHN0cmFkZGxpbmcgdGhlIHJpZ2h0IHdhbGwgb2YgdGhlIGNvbGxlY3RpbmcgZHVjdCBmYWNpbmcgdGhlIGNhcGlsbGFyeVxuICAgICAgY29uc3QgYXggPSBzLnggKyAyNjtcbiAgICAgIGNvbnN0IGF5ID0gcy55O1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGF4LCBheSwgJ2FxdWFwb3JpbnMnLCAwKVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoOTAsIDkwKVxuICAgICAgICAuc2V0Um90YXRpb24oTWF0aC5QSSAvIDIpXG4gICAgICAgIC5zZXREZXB0aCgyMSlcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgc3ByaXRlLm9uKCdwb2ludGVyZG93bicsIChfcDogUGhhc2VyLklucHV0LlBvaW50ZXIsIF94OiBudW1iZXIsIF95OiBudW1iZXIsIGV2OiBQaGFzZXIuVHlwZXMuSW5wdXQuRXZlbnREYXRhKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIGV2LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMudHJpZ2dlckFkaCgpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuYXF1YXBvcmlucy5wdXNoKHsgdCwgc3ByaXRlIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVmFsdmVzKCk6IHZvaWQge1xuICAgIHRoaXMucGF0aC52YWx2ZVRzLmZvckVhY2goKHQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgcyA9IHRoaXMucGF0aC5zYW1wbGVUdWJ1bGUodCk7XG4gICAgICBjb25zdCByaW5nID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZShzLngsIHMueSwgNDAsIDB4ZTg3OWM4LCAwLjIyKVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhlODc5YzgsIDAuOTUpXG4gICAgICAgIC5zZXREZXB0aCgxOClcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2Uocy54LCBzLnksICdoYXphcmRzJywgMilcbiAgICAgICAgLnNldERpc3BsYXlTaXplKDk2LCA5NilcbiAgICAgICAgLnNldERlcHRoKDIwKVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSlcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgY29uc3QgdmFsdmU6IFZhbHZlRW50aXR5ID0ge1xuICAgICAgICBpZDogaWR4LFxuICAgICAgICB0LFxuICAgICAgICBsZWFraW5nOiBmYWxzZSxcbiAgICAgICAgbGVha1RpbWVyOiAwLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHJpbmcsXG4gICAgICB9O1xuXG4gICAgICBzcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKF9wOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX3g6IG51bWJlciwgX3k6IG51bWJlciwgZXY6IFBoYXNlci5UeXBlcy5JbnB1dC5FdmVudERhdGEpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXZhbHZlLmxlYWtpbmcpIHJldHVybjtcbiAgICAgICAgZXYuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zZWFsVmFsdmUodmFsdmUpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMudmFsdmVzLnB1c2godmFsdmUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0cygpOiB2b2lkIHtcbiAgICAvLyBHbG9iYWwgcG9pbnRlciBtb3ZlL3VwIGZvciBkcmFnZ2luZyBwdW1wcyBvciBtb2xlY3VsZXNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IHdwID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG5cbiAgICAgIGlmICh0aGlzLmRyYWdnZWRQdW1wKSB7XG4gICAgICAgIGNvbnN0IHAgPSB0aGlzLmRyYWdnZWRQdW1wO1xuICAgICAgICBjb25zdCBuZXdUID0gdGhpcy5wYXRoLnByb2plY3RUb1R1YnVsZVQod3AueCwgd3AueSwgcC5taW5ULCBwLm1heFQpO1xuICAgICAgICBpZiAoTWF0aC5hYnMobmV3VCAtIHAudCkgPiAwLjAwOCkge1xuICAgICAgICAgIHAuZHJhZ01vdmVkID0gdHJ1ZTtcbiAgICAgICAgICBwLnQgPSBuZXdUO1xuICAgICAgICAgIHRoaXMuc3luY1B1bXBUcmFuc2Zvcm0ocCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5kcmFnZ2VkTW9sZWN1bGUpIHtcbiAgICAgICAgY29uc3QgbSA9IHRoaXMuZHJhZ2dlZE1vbGVjdWxlO1xuICAgICAgICBtLnNwcml0ZS5zZXRQb3NpdGlvbih3cC54LCB3cC55KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmRyYWdnZWRQdW1wKSB7XG4gICAgICAgIGNvbnN0IHAgPSB0aGlzLmRyYWdnZWRQdW1wO1xuICAgICAgICBpZiAoIXAuZHJhZ01vdmVkKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVQdW1wVGFwKHApO1xuICAgICAgICB9XG4gICAgICAgIHAuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5kcmFnZ2VkUHVtcCA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5kcmFnZ2VkTW9sZWN1bGUpIHtcbiAgICAgICAgY29uc3QgbSA9IHRoaXMuZHJhZ2dlZE1vbGVjdWxlO1xuICAgICAgICBtLmRyYWdnZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5maW5pc2hNb2xlY3VsZURyYWcobSk7XG4gICAgICAgIHRoaXMuZHJhZ2dlZE1vbGVjdWxlID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInIHx8IHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnRyaWdnZXJBZGgoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tT05FJywgKCkgPT4gdGhpcy51c2VQb3dlcnVwKCd0dXJibycpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1UV08nLCAoKSA9PiB0aGlzLnVzZVBvd2VydXAoJ21hZ25ldCcpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1USFJFRScsICgpID0+IHRoaXMudXNlUG93ZXJ1cCgnYXV0b2luamVjdG9yJykpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLU0nLCAoKSA9PiB7XG4gICAgICBjb25zdCBtID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnNhdmVSZWNvcmQubXV0ZWQgPSBtO1xuICAgICAgcGxhdGZvcm1TdG9yYWdlLnNhdmVSZWNvcmRzKHRoaXMuc2F2ZVJlY29yZCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcblxuICAgIC8vIEZpdCAxMjgweDcyMCB3b3JsZCBjbGVhbmx5IGluc2lkZSBhbnkgbGFuZHNjYXBlIG9yIG5hcnJvdyB2aWV3cG9ydCB3aXRoIEhVRCBoZWFkcm9vbVxuICAgIGNvbnN0IHpvb21YID0gd2lkdGggLyBXT1JMRF9XO1xuICAgIGNvbnN0IHpvb21ZID0gaGVpZ2h0IC8gV09STERfSDtcbiAgICBjb25zdCB6b29tID0gTWF0aC5taW4oem9vbVgsIHpvb21ZKTtcbiAgICBjYW0uc2V0Wm9vbSh6b29tKTtcbiAgICBjYW0uY2VudGVyT24oV09STERfVyAvIDIsIFdPUkxEX0ggLyAyKTtcblxuICAgIC8vIFNjYWxlIGJhY2tncm91bmQgdG8gY292ZXIgZnVsbCB2aXNpYmxlIHZpZXdwb3J0IGJlaGluZCBjYW1lcmFcbiAgICBjb25zdCB2aXNpYmxlVyA9IHdpZHRoIC8gem9vbTtcbiAgICBjb25zdCB2aXNpYmxlSCA9IGhlaWdodCAvIHpvb207XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHZpc2libGVXIC8gMjA0OCwgdmlzaWJsZUggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICB0aGlzLmh1ZC5sYXlvdXQod2lkdGgsIGhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNQdW1wVHJhbnNmb3JtKHA6IFB1bXBFbnRpdHkpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5wYXRoLnNhbXBsZVR1YnVsZShwLnQpO1xuICAgIGNvbnN0IHB4ID0gcy54ICsgcy5ueCAqIHAuc2lkZSAqIDM0O1xuICAgIGNvbnN0IHB5ID0gcy55ICsgcy5ueSAqIHAuc2lkZSAqIDM0O1xuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMihzLm55ICogcC5zaWRlLCBzLm54ICogcC5zaWRlKTtcbiAgICBwLnNwcml0ZS5zZXRQb3NpdGlvbihweCwgcHkpLnNldFJvdGF0aW9uKGFuZ2xlKTtcbiAgICBwLmhpdFpvbmUuc2V0UG9zaXRpb24ocHgsIHB5KTtcbiAgICBwLnN0YXR1c1RleHQuc2V0UG9zaXRpb24ocHgsIHB5ICsgKHAuc2lkZSA8IDAgPyAtNDIgOiA0MikpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQdW1wVGFwKHA6IFB1bXBFbnRpdHkpOiB2b2lkIHtcbiAgICBpZiAocC5zdGF0ZSA9PT0gJ2RhbWFnZWQnKSB7XG4gICAgICAvLyBJbnN0YW50IHJlcGFpciFcbiAgICAgIHAuc3RhdGUgPSAnYWN0aXZlJztcbiAgICAgIHAuZGFtYWdlVGltZXIgPSAwO1xuICAgICAgcC5zcHJpdGUuc2V0RnJhbWUoMCk7XG4gICAgICBwLnN0YXR1c1RleHQuc2V0VGV4dCgnT04nKS5zZXRDb2xvcignI2ZmZDE2NicpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfdmFsdmVfc2VhbCcsIDAuNjUpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChwLnNwcml0ZS54LCBwLnNwcml0ZS55IC0gMjYsICdSRVBBSVJFRCEnLCAnIzdiZjFlNicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChwLnN0YXRlID09PSAnYWN0aXZlJykge1xuICAgICAgcC5zdGF0ZSA9ICdzaGllbGRlZCc7XG4gICAgICBwLnNwcml0ZS5zZXRGcmFtZSgxKTtcbiAgICAgIHAuc3RhdHVzVGV4dC5zZXRUZXh0KCdTSElFTEQnKS5zZXRDb2xvcignIzdiZjFlNicpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfcHVtcF90b2dnbGUnLCAwLjU1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgcC5zdGF0ZSA9ICdhY3RpdmUnO1xuICAgICAgcC5zcHJpdGUuc2V0RnJhbWUoMCk7XG4gICAgICBwLnN0YXR1c1RleHQuc2V0VGV4dCgnT04nKS5zZXRDb2xvcignI2ZmZDE2NicpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfcHVtcF90b2dnbGUnLCAwLjU1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNlYWxWYWx2ZSh2YWx2ZTogVmFsdmVFbnRpdHkpOiB2b2lkIHtcbiAgICB2YWx2ZS5sZWFraW5nID0gZmFsc2U7XG4gICAgdmFsdmUubGVha1RpbWVyID0gMDtcbiAgICB2YWx2ZS5zcHJpdGUuc2V0RnJhbWUoMik7XG4gICAgdmFsdmUucmluZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnNjb3JlICs9IDYwO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3ZhbHZlX3NlYWwnLCAwLjcpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodmFsdmUuc3ByaXRlLngsIHZhbHZlLnNwcml0ZS55IC0gMzAsICdWQUxWRSBTRUFMRUQgKzYwJywgJyM3YmYxZTYnKTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTIwMCwgKCkgPT4ge1xuICAgICAgaWYgKCF2YWx2ZS5sZWFraW5nKSB7XG4gICAgICAgIHZhbHZlLnNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3VpX2NsaWNrJywgMC41NSk7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuaHlkcmF0aW9uID0gODY7XG4gICAgdGhpcy5wdXJpdHkgPSAxMDA7XG4gICAgdGhpcy5hZGggPSAxMDA7XG4gICAgdGhpcy5hZGhBY3RpdmVUaW1lciA9IDA7XG4gICAgdGhpcy5udXRyaWVudHNSZWNsYWltZWQgPSAwO1xuICAgIHRoaXMud2F0ZXJSZWNsYWltZWQgPSAwO1xuICAgIHRoaXMudXJlYUV4Y3JldGVkID0gMDtcbiAgICB0aGlzLmNvbWJvID0gMDtcbiAgICB0aGlzLmNvbWJvVGltZXIgPSAwO1xuICAgIHRoaXMud2F2ZUluZGV4ID0gMDtcbiAgICB0aGlzLndhdmVFbGFwc2VkID0gMDtcbiAgICB0aGlzLnNwYXduVGltZXIgPSAwLjI1O1xuICAgIHRoaXMucG93ZXJ1cFNwYXduVGltZXIgPSAxMjtcbiAgICB0aGlzLmlzSGVhdHdhdmUgPSBmYWxzZTtcbiAgICB0aGlzLmhlYXR3YXZlVGltZXIgPSAwO1xuICAgIHRoaXMuaXNUb3hpY1N1cmdlID0gZmFsc2U7XG4gICAgdGhpcy50b3hpY1N1cmdlVGltZXIgPSAwO1xuICAgIHRoaXMubmFycm93QW1vdW50ID0gMDtcbiAgICB0aGlzLnRyaWdnZXJlZEhlYXR3YXZlcy5jbGVhcigpO1xuICAgIHRoaXMudHJpZ2dlcmVkU3VyZ2VzLmNsZWFyKCk7XG4gICAgdGhpcy5mYWlsUmVhc29uID0gJyc7XG4gICAgdGhpcy5jdWVUaW1lciA9IDk7XG5cbiAgICB0aGlzLmNoYXJnZXMgPSB7IHR1cmJvOiAxLCBtYWduZXQ6IDEsIGF1dG9pbmplY3RvcjogMSB9O1xuICAgIHRoaXMuYWN0aXZlVGltZXJzID0geyB0dXJibzogMCwgbWFnbmV0OiAwLCBhdXRvaW5qZWN0b3I6IDAgfTtcblxuICAgIC8vIFJlc2V0IHB1bXBzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnB1bXBzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wdW1wc1tpXTtcbiAgICAgIHAudCA9IHRoaXMucGF0aC5wdW1wU3BlY3NbaV0uYmFzZVQ7XG4gICAgICBwLnN0YXRlID0gJ2FjdGl2ZSc7XG4gICAgICBwLmRhbWFnZVRpbWVyID0gMDtcbiAgICAgIHAuc3ByaXRlLnNldEZyYW1lKDApO1xuICAgICAgcC5zdGF0dXNUZXh0LnNldFRleHQoJ09OJykuc2V0Q29sb3IoJyNmZmQxNjYnKTtcbiAgICAgIHRoaXMuc3luY1B1bXBUcmFuc2Zvcm0ocCk7XG4gICAgfVxuXG4gICAgLy8gUmVzZXQgdmFsdmVzXG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMudmFsdmVzKSB7XG4gICAgICB2LmxlYWtpbmcgPSBmYWxzZTtcbiAgICAgIHYubGVha1RpbWVyID0gMDtcbiAgICAgIHYuc3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdi5yaW5nLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIENsZWFyIGV4aXN0aW5nIG1vbGVjdWxlcyBhbmQgc2VlZCBhIGNvdXBsZSBmcmVzaCBvbmVzXG4gICAgdGhpcy5jbGVhck1vbGVjdWxlcygpO1xuICAgIHRoaXMuc3Bhd25Nb2xlY3VsZSgnZ2x1Y29zZScsIDAuMDQpO1xuICAgIHRoaXMuc3Bhd25Nb2xlY3VsZSgnd2F0ZXInLCAwLjEyKTtcblxuICAgIGNvbnN0IHcgPSBXQVZFU1swXTtcbiAgICB0aGlzLmh1ZC5zaG93QmFubmVyKGBXQVZFIDE6ICR7dy5uYW1lLnRvVXBwZXJDYXNlKCl9ICgke3cudGVtcEN9XHUwMEIwQylgLCAweDEyMzk0YSwgMHg3YmYxZTYsIDIuOCk7XG4gICAgdGhpcy5odWQuc2hvd0N1ZSh0cnVlLCAnUHVtcHMgYXV0by1yZWNsYWltIEdvbGQgTnV0cmllbnRzIFx1MjAyMiBUYXAgQURIIGZvciBXYXRlciBcdTIwMjIgVGFwIFB1bXBzIHRvIHNoaWVsZCBBY2lkIScpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhck1vbGVjdWxlcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb2xlY3VsZXMpIHtcbiAgICAgIG0uc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5tb2xlY3VsZXMgPSBbXTtcbiAgICB0aGlzLmRyYWdnZWRNb2xlY3VsZSA9IG51bGw7XG4gIH1cblxuICBwcml2YXRlIHNlZWRBbWJpZW50TW9sZWN1bGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGtpbmRzOiBNb2xlY3VsZUtpbmRbXSA9IFsnZ2x1Y29zZScsICd3YXRlcicsICd1cmVhJywgJ2FtaW5vJywgJ3dhdGVyJywgJ2dsdWNvc2UnLCAndXJlYSddO1xuICAgIGtpbmRzLmZvckVhY2goKGssIGkpID0+IHtcbiAgICAgIHRoaXMuc3Bhd25Nb2xlY3VsZShrLCAwLjA4ICsgaSAqIDAuMTMpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bk1vbGVjdWxlKGtpbmQ6IE1vbGVjdWxlS2luZCwgc3RhcnRUID0gMC4wMSwgcG93ZXJ1cFBpY2t1cD86IFBvd2VydXBLaW5kKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMucGF0aC5zYW1wbGVUdWJ1bGUoc3RhcnRUKTtcbiAgICBjb25zdCBsYXRlcmFsID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC03LCA3KTtcbiAgICBjb25zdCBteCA9IHMueCArIHMubnggKiBsYXRlcmFsO1xuICAgIGNvbnN0IG15ID0gcy55ICsgcy5ueSAqIGxhdGVyYWw7XG5cbiAgICBsZXQgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gICAgaWYgKHBvd2VydXBQaWNrdXApIHtcbiAgICAgIGNvbnN0IHBGcmFtZSA9IHBvd2VydXBQaWNrdXAgPT09ICd0dXJibycgPyAwIDogcG93ZXJ1cFBpY2t1cCA9PT0gJ21hZ25ldCcgPyAxIDogMjtcbiAgICAgIHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKG14LCBteSwgJ3Bvd2VydXBzJywgcEZyYW1lKS5zZXREaXNwbGF5U2l6ZSg3MiwgNzIpLnNldERlcHRoKDI0KTtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdhY2lkJykge1xuICAgICAgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UobXgsIG15LCAnaGF6YXJkcycsIDApLnNldERpc3BsYXlTaXplKDcyLCA3Mikuc2V0RGVwdGgoMjMpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBmcmFtZSA9IGtpbmQgPT09ICdnbHVjb3NlJyA/IDAgOiBraW5kID09PSAnYW1pbm8nID8gMSA6IGtpbmQgPT09ICd3YXRlcicgPyAyIDogMztcbiAgICAgIHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKG14LCBteSwgJ21vbGVjdWxlcycsIGZyYW1lKS5zZXREaXNwbGF5U2l6ZSg2NCwgNjQpLnNldERlcHRoKDIyKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy51aUNhbWVyYSkge1xuICAgICAgdGhpcy51aUNhbWVyYS5pZ25vcmUoc3ByaXRlKTtcbiAgICB9XG5cbiAgICBjb25zdCBtb2w6IE1vbGVjdWxlRW50aXR5ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dE1vbElkKyssXG4gICAgICBraW5kLFxuICAgICAgdDogc3RhcnRULFxuICAgICAgbGF0ZXJhbE9mZnNldDogbGF0ZXJhbCxcbiAgICAgIHNwZWVkU2NhbGU6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjkyLCAxLjA4KSxcbiAgICAgIHNwcml0ZSxcbiAgICAgIHJlY2xhaW1pbmc6IGZhbHNlLFxuICAgICAgZHJhZ2dlZDogZmFsc2UsXG4gICAgICByZWNsYWltZWRCeU1hbnVhbDogZmFsc2UsXG4gICAgICBwb3dlcnVwUGlja3VwLFxuICAgICAgd29iYmxlUGhhc2U6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMiksXG4gICAgfTtcblxuICAgIC8vIERpcmVjdCB0YXAvZHJhZyBpbnRlcmFjdGlvbiBvbiBtb2xlY3VsZXMgJiBwaWNrdXBzIVxuICAgIHNwcml0ZS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgc3ByaXRlLm9uKCdwb2ludGVyZG93bicsIChfcDogUGhhc2VyLklucHV0LlBvaW50ZXIsIF94OiBudW1iZXIsIF95OiBudW1iZXIsIGV2OiBQaGFzZXIuVHlwZXMuSW5wdXQuRXZlbnREYXRhKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBtb2wucmVjbGFpbWluZykgcmV0dXJuO1xuICAgICAgZXYuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICAgIGlmIChtb2wucG93ZXJ1cFBpY2t1cCkge1xuICAgICAgICB0aGlzLmNvbGxlY3RQb3dlcnVwT3JiKG1vbCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKG1vbC5raW5kID09PSAnZ2x1Y29zZScgfHwgbW9sLmtpbmQgPT09ICdhbWlubycpIHtcbiAgICAgICAgLy8gSW1tZWRpYXRlIHRhcC1yZWNsYWltIE9SIGRyYWctcmVjbGFpbSEgU3RhcnQgZHJhZ2dpbmc7IGlmIHJlbGVhc2VkIHF1aWNrbHksIHN0aWxsIHJlY2xhaW1zIVxuICAgICAgICBtb2wuZHJhZ2dlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuZHJhZ2dlZE1vbGVjdWxlID0gbW9sO1xuICAgICAgfSBlbHNlIGlmIChtb2wua2luZCA9PT0gJ3dhdGVyJyAmJiBtb2wudCA+PSB0aGlzLnBhdGguY29sbGVjdGluZ0R1Y3RTdGFydFQgLSAwLjA1KSB7XG4gICAgICAgIC8vIFRhcHBpbmcgd2F0ZXIgaW4gY29sbGVjdGluZyBkdWN0IHRyaWdnZXJzIEFESCBpZiBhdmFpbGFibGVcbiAgICAgICAgdGhpcy50cmlnZ2VyQWRoKCk7XG4gICAgICB9IGVsc2UgaWYgKG1vbC5raW5kID09PSAndXJlYScpIHtcbiAgICAgICAgbW9sLmRyYWdnZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmRyYWdnZWRNb2xlY3VsZSA9IG1vbDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubW9sZWN1bGVzLnB1c2gobW9sKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoTW9sZWN1bGVEcmFnKG1vbDogTW9sZWN1bGVFbnRpdHkpOiB2b2lkIHtcbiAgICBpZiAobW9sLnJlY2xhaW1pbmcgfHwgIW1vbC5zcHJpdGUuYWN0aXZlKSByZXR1cm47XG4gICAgaWYgKG1vbC5raW5kID09PSAnZ2x1Y29zZScgfHwgbW9sLmtpbmQgPT09ICdhbWlubycpIHtcbiAgICAgIC8vIFRhcCBvciBkcmFnIHJlY2xhaW1zIHRoZSBnb2xkZW4gbnV0cmllbnQgZGlyZWN0bHkgaW50byB0aGUgY29yYWwgYmxvb2RzdHJlYW0hXG4gICAgICB0aGlzLmJlZ2luUmVjbGFpbShtb2wsIHRydWUpO1xuICAgIH0gZWxzZSBpZiAobW9sLmtpbmQgPT09ICd1cmVhJykge1xuICAgICAgLy8gQ2hlY2sgaWYgcGxheWVyIGFjY2lkZW50YWxseSBkcmFnZ2VkIHVyZWEgb250byB0aGUgYmxvb2RzdHJlYW0gY2FwaWxsYXJ5XG4gICAgICBjb25zdCBjYXAgPSB0aGlzLnBhdGgubmVhcmVzdENhcGlsbGFyeVBvaW50KG1vbC5zcHJpdGUueCwgbW9sLnNwcml0ZS55KTtcbiAgICAgIGNvbnN0IGRpc3RDYXAgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKG1vbC5zcHJpdGUueCwgbW9sLnNwcml0ZS55LCBjYXAueCwgY2FwLnkpO1xuICAgICAgaWYgKGRpc3RDYXAgPCA0NCkge1xuICAgICAgICB0aGlzLnB1cml0eSA9IE1hdGgubWF4KDAsIHRoaXMucHVyaXR5IC0gOCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3VyZWFfbGVhaycsIDAuNjUpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KG1vbC5zcHJpdGUueCwgbW9sLnNwcml0ZS55IC0gMjAsICdVUkVBIElOIEJMT09EIC04JScsICcjZTg3OWM4Jyk7XG4gICAgICAgIHRoaXMuZGVzdHJveU1vbGVjdWxlKG1vbCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTbmFwIGJhY2sgdG8gdHVidWxlXG4gICAgICAgIGNvbnN0IHMgPSB0aGlzLnBhdGguc2FtcGxlVHVidWxlKG1vbC50KTtcbiAgICAgICAgbW9sLnNwcml0ZS5zZXRQb3NpdGlvbihzLngsIHMueSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb2xsZWN0UG93ZXJ1cE9yYihtb2w6IE1vbGVjdWxlRW50aXR5KTogdm9pZCB7XG4gICAgY29uc3Qga2luZCA9IG1vbC5wb3dlcnVwUGlja3VwITtcbiAgICB0aGlzLmNoYXJnZXNba2luZF0gPSBNYXRoLm1pbigzLCB0aGlzLmNoYXJnZXNba2luZF0gKyAxKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9wb3dlcnVwJywgMC42NSk7XG4gICAgY29uc3QgbmFtZXM6IFJlY29yZDxQb3dlcnVwS2luZCwgc3RyaW5nPiA9IHtcbiAgICAgIHR1cmJvOiAnKzEgVFVSQk8gVkFMVkUnLFxuICAgICAgbWFnbmV0OiAnKzEgSU9OIE1BR05FVCcsXG4gICAgICBhdXRvaW5qZWN0b3I6ICcrMSBBVVRPLUFESCcsXG4gICAgfTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KG1vbC5zcHJpdGUueCwgbW9sLnNwcml0ZS55IC0gMjQsIG5hbWVzW2tpbmRdLCAnI2ZmZDE2NicpO1xuICAgIHRoaXMuZGVzdHJveU1vbGVjdWxlKG1vbCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckFkaCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIGlmICh0aGlzLmFkaCA8IDE4ICYmIHRoaXMuYWN0aXZlVGltZXJzLmF1dG9pbmplY3RvciA8PSAwKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF91aV9jbGljaycsIDAuMyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYWN0aXZlVGltZXJzLmF1dG9pbmplY3RvciA8PSAwKSB7XG4gICAgICB0aGlzLmFkaCA9IE1hdGgubWF4KDAsIHRoaXMuYWRoIC0gMjIpO1xuICAgIH1cbiAgICB0aGlzLmFkaEFjdGl2ZVRpbWVyID0gTWF0aC5tYXgodGhpcy5hZGhBY3RpdmVUaW1lciwgNC4yKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9hZGgnLCAwLjY1KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KDEwNzAsIDM1NSwgJ0FESCBBUVVBUE9SSU5TIE9QRU4hJywgJyM3YmYxZTYnKTtcbiAgfVxuXG4gIHB1YmxpYyB1c2VQb3dlcnVwKGtpbmQ6IFBvd2VydXBLaW5kKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMuY2hhcmdlc1traW5kXSA8PSAwIHx8IHRoaXMuYWN0aXZlVGltZXJzW2tpbmRdID4gMCkgcmV0dXJuO1xuXG4gICAgdGhpcy5jaGFyZ2VzW2tpbmRdLS07XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfcG93ZXJ1cCcsIDAuNzIpO1xuXG4gICAgaWYgKGtpbmQgPT09ICd0dXJibycpIHtcbiAgICAgIHRoaXMuYWN0aXZlVGltZXJzLnR1cmJvID0gNi4wO1xuICAgICAgdGhpcy5uYXJyb3dBbW91bnQgPSAwO1xuICAgICAgdGhpcy5odWQuc2hvd0Jhbm5lcignVFVSQk8gVkFMVkVTIEFDVElWRSEgRkxPVyBCT09TVEVEICYgRFVDVFMgQ0xFQVJFRCEnLCAweDNiMWYxOCwgMHhmZmQxNjYsIDIuNCk7XG4gICAgfSBlbHNlIGlmIChraW5kID09PSAnbWFnbmV0Jykge1xuICAgICAgdGhpcy5hY3RpdmVUaW1lcnMubWFnbmV0ID0gNi4wO1xuICAgICAgdGhpcy5odWQuc2hvd0Jhbm5lcignSU9OIE1BR05FVCBBQ1RJVkUhIFJFQ0xBSU1JTkcgQUxMIE5VVFJJRU5UUyEnLCAweDE2Mzg0OCwgMHhmZmQxNjYsIDIuNCk7XG4gICAgfSBlbHNlIGlmIChraW5kID09PSAnYXV0b2luamVjdG9yJykge1xuICAgICAgdGhpcy5hY3RpdmVUaW1lcnMuYXV0b2luamVjdG9yID0gMTAuMDtcbiAgICAgIHRoaXMuYWRoID0gMTAwO1xuICAgICAgdGhpcy5hZGhBY3RpdmVUaW1lciA9IDEwLjA7XG4gICAgICB0aGlzLmh1ZC5zaG93QmFubmVyKCdBREggQVVUTy1JTkpFQ1RPUiBBQ1RJVkUhIFdBVEVSIENIQU5ORUxTIExPQ0tFRCBPUEVOIScsIDB4MTA0YTUyLCAweDdiZjFlNiwgMi40KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJlZ2luUmVjbGFpbShtb2w6IE1vbGVjdWxlRW50aXR5LCBtYW51YWw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAobW9sLnJlY2xhaW1pbmcpIHJldHVybjtcbiAgICBtb2wucmVjbGFpbWluZyA9IHRydWU7XG4gICAgbW9sLnJlY2xhaW1lZEJ5TWFudWFsID0gbWFudWFsO1xuICAgIG1vbC5yZWNsYWltVGFyZ2V0ID0gdGhpcy5wYXRoLm5lYXJlc3RDYXBpbGxhcnlQb2ludChtb2wuc3ByaXRlLngsIG1vbC5zcHJpdGUueSk7XG4gICAgbW9sLnNwcml0ZS5kaXNhYmxlSW50ZXJhY3RpdmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVSZWNsYWltKG1vbDogTW9sZWN1bGVFbnRpdHkpOiB2b2lkIHtcbiAgICBpZiAobW9sLmtpbmQgPT09ICdnbHVjb3NlJyB8fCBtb2wua2luZCA9PT0gJ2FtaW5vJykge1xuICAgICAgdGhpcy5udXRyaWVudHNSZWNsYWltZWQrKztcbiAgICAgIHRoaXMuY29tYm8rKztcbiAgICAgIHRoaXMuY29tYm9UaW1lciA9IDMuMjtcbiAgICAgIGNvbnN0IGJhc2VQdHMgPSBtb2wua2luZCA9PT0gJ2dsdWNvc2UnID8gMjUgOiAzMDtcbiAgICAgIGNvbnN0IGJvbnVzID0gKG1vbC5yZWNsYWltZWRCeU1hbnVhbCA/IDE1IDogMCkgKyBNYXRoLm1pbigyNSwgdGhpcy5jb21ibyAqIDMpO1xuICAgICAgY29uc3QgcHRzID0gYmFzZVB0cyArIGJvbnVzO1xuICAgICAgdGhpcy5zY29yZSArPSBwdHM7XG4gICAgICAvLyBSZWNsYWltaW5nIGdsdWNvc2UvYW1pbm8gZnVlbHMgY2VsbHVsYXIgQVRQIC0+IHJlY2hhcmdlcyBBREghXG4gICAgICB0aGlzLmFkaCA9IE1hdGgubWluKDEwMCwgdGhpcy5hZGggKyA0LjUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfcmVjbGFpbScsIDAuNTUpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgbW9sLnNwcml0ZS54LFxuICAgICAgICBtb2wuc3ByaXRlLnkgLSAxNixcbiAgICAgICAgbW9sLnJlY2xhaW1lZEJ5TWFudWFsID8gYCske3B0c30gTUFOVUFMIWAgOiBgKyR7cHRzfWAsXG4gICAgICAgICcjZmZkMTY2J1xuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKG1vbC5raW5kID09PSAnd2F0ZXInKSB7XG4gICAgICB0aGlzLndhdGVyUmVjbGFpbWVkKys7XG4gICAgICB0aGlzLmh5ZHJhdGlvbiA9IE1hdGgubWluKDEwMCwgdGhpcy5oeWRyYXRpb24gKyA1LjIpO1xuICAgICAgdGhpcy5zY29yZSArPSAyMDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3dhdGVyJywgMC42KTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQobW9sLnNwcml0ZS54LCBtb2wuc3ByaXRlLnkgLSAxNiwgJys1JSBIXHUyMDgyTycsICcjN2JmMWU2Jyk7XG4gICAgfVxuICAgIHRoaXMuZGVzdHJveU1vbGVjdWxlKG1vbCk7XG4gIH1cblxuICBwcml2YXRlIGRlc3Ryb3lNb2xlY3VsZShtb2w6IE1vbGVjdWxlRW50aXR5KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZHJhZ2dlZE1vbGVjdWxlID09PSBtb2wpIHtcbiAgICAgIHRoaXMuZHJhZ2dlZE1vbGVjdWxlID0gbnVsbDtcbiAgICB9XG4gICAgbW9sLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5tb2xlY3VsZXMuaW5kZXhPZihtb2wpO1xuICAgIGlmIChpZHggIT09IC0xKSB7XG4gICAgICB0aGlzLm1vbGVjdWxlcy5zcGxpY2UoaWR4LCAxKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YSBPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzBkMWMyNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg0NSk7XG5cbiAgICBpZiAodGhpcy51aUNhbWVyYSkge1xuICAgICAgdGhpcy51aUNhbWVyYS5pZ25vcmUodCk7XG4gICAgfVxuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHQsXG4gICAgICB5OiB5IC0gMzQsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA3ODAsXG4gICAgICBlYXNlOiAnQ3ViaWMuT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICBpZiAoIXBhZCkgY29udGludWU7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLmFkaEFjdGl2ZVRpbWVyIDw9IDAuMSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJBZGgoKTtcbiAgICAgIH1cbiAgICAgIGlmIChwYWQuYnV0dG9uc1s5XT8ucHJlc3NlZCAmJiB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG4gICAgdGhpcy5wb2xsR2FtZXBhZCgpO1xuXG4gICAgLy8gR2VudGxlIGdsb21lcnVsdXMgZmlsdHJhdGlvbiBwdWxzZVxuICAgIGNvbnN0IGdsb21QdWxzZSA9IDEgKyAwLjAzNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqICh0aGlzLmFjdGl2ZVRpbWVycy50dXJibyA+IDAgPyAxMSA6IDUpKTtcbiAgICB0aGlzLmdsb21lcnVsdXNTcHJpdGUuc2V0U2NhbGUoKDE5MiAvIDUxMikgKiBnbG9tUHVsc2UpO1xuXG4gICAgY29uc3QgZmxvd011bHQgPSB0aGlzLmFjdGl2ZVRpbWVycy50dXJibyA+IDAgPyAxLjg1IDogMS4wO1xuICAgIGNvbnN0IGFkaE9wZW4gPSB0aGlzLmFkaEFjdGl2ZVRpbWVyID4gMCB8fCB0aGlzLmFjdGl2ZVRpbWVycy5hdXRvaW5qZWN0b3IgPiAwO1xuXG4gICAgLy8gVXBkYXRlIGR5bmFtaWMgcGlwZSBmbG93IHZpc3VhbHNcbiAgICB0aGlzLnBhdGguZHJhd0R5bmFtaWNGbG93KHRoaXMuZHluYW1pY0Zsb3dHZngsIHRoaXMuc2ltVGltZSwgZmxvd011bHQsIHRoaXMubmFycm93QW1vdW50LCBhZGhPcGVuKTtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBTeW5jIGFxdWFwb3JpbiBvcGVuL2Nsb3NlZCBzcHJpdGUgZnJhbWVzXG4gICAgZm9yIChjb25zdCBhcSBvZiB0aGlzLmFxdWFwb3JpbnMpIHtcbiAgICAgIGFxLnNwcml0ZS5zZXRGcmFtZShhZGhPcGVuID8gMSA6IDApO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnVwZGF0ZVBsYXlpbmcoZHQsIGZsb3dNdWx0LCBhZGhPcGVuKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gQW1iaWVudCBsaXZlIGJhY2tncm91bmQgYW5pbWF0aW9uIG9uIHRpdGxlL2dhbWVvdmVyL3ZpY3RvcnlcbiAgICAgIHRoaXMudXBkYXRlQW1iaWVudChkdCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIEhVRFxuICAgIGNvbnN0IHdDZmcgPSBXQVZFU1tNYXRoLm1pbih0aGlzLndhdmVJbmRleCwgV0FWRVMubGVuZ3RoIC0gMSldO1xuICAgIHRoaXMuaHVkLnVwZGF0ZShcbiAgICAgIHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgaHlkcmF0aW9uOiB0aGlzLmh5ZHJhdGlvbixcbiAgICAgICAgcHVyaXR5OiB0aGlzLnB1cml0eSxcbiAgICAgICAgYWRoOiB0aGlzLmFkaCxcbiAgICAgICAgYWRoQWN0aXZlOiBhZGhPcGVuLFxuICAgICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgICAgaGlnaFNjb3JlOiB0aGlzLnNhdmVSZWNvcmQuaGlnaFNjb3JlLFxuICAgICAgICBudXRyaWVudHNSZWNsYWltZWQ6IHRoaXMubnV0cmllbnRzUmVjbGFpbWVkLFxuICAgICAgICB3YXRlclJlY2xhaW1lZDogdGhpcy53YXRlclJlY2xhaW1lZCxcbiAgICAgICAgd2F2ZTogd0NmZy53YXZlLFxuICAgICAgICBtYXhXYXZlczogV0FWRVMubGVuZ3RoLFxuICAgICAgICB3YXZlTmFtZTogd0NmZy5uYW1lLFxuICAgICAgICB0ZW1wQzogd0NmZy50ZW1wQyxcbiAgICAgICAgd2F2ZVByb2dyZXNzOiB0aGlzLndhdmVFbGFwc2VkIC8gd0NmZy5kdXJhdGlvblNlYyxcbiAgICAgICAgaXNIZWF0d2F2ZTogdGhpcy5pc0hlYXR3YXZlLFxuICAgICAgICBpc1RveGljU3VyZ2U6IHRoaXMuaXNUb3hpY1N1cmdlLFxuICAgICAgICBtdXRlZDogdGhpcy5hdWRpby5pc011dGVkKCksXG4gICAgICAgIGNoYXJnZXM6IHRoaXMuY2hhcmdlcyxcbiAgICAgICAgYWN0aXZlVGltZXJzOiB0aGlzLmFjdGl2ZVRpbWVycyxcbiAgICAgICAgZmFpbFJlYXNvbjogdGhpcy5mYWlsUmVhc29uLFxuICAgICAgfSxcbiAgICAgIGR0XG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQW1iaWVudChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMubW9sZWN1bGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBtID0gdGhpcy5tb2xlY3VsZXNbaV07XG4gICAgICBtLnQgKz0gMC4wNSAqIGR0ICogbS5zcGVlZFNjYWxlO1xuICAgICAgaWYgKG0udCA+PSAxKSB7XG4gICAgICAgIG0udCA9IDAuMDE7XG4gICAgICB9XG4gICAgICBjb25zdCBzID0gdGhpcy5wYXRoLnNhbXBsZVR1YnVsZShtLnQpO1xuICAgICAgY29uc3Qgd29iID0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMyArIG0ud29iYmxlUGhhc2UpICogNDtcbiAgICAgIG0uc3ByaXRlLnNldFBvc2l0aW9uKHMueCArIHMubnggKiAobS5sYXRlcmFsT2Zmc2V0ICsgd29iKSwgcy55ICsgcy5ueSAqIChtLmxhdGVyYWxPZmZzZXQgKyB3b2IpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBsYXlpbmcoZHQ6IG51bWJlciwgZmxvd011bHQ6IG51bWJlciwgYWRoT3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHdDZmcgPSBXQVZFU1tNYXRoLm1pbih0aGlzLndhdmVJbmRleCwgV0FWRVMubGVuZ3RoIC0gMSldO1xuICAgIHRoaXMud2F2ZUVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBUdXRvcmlhbCBjdWUgZmFkZVxuICAgIGlmICh0aGlzLmN1ZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5jdWVUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmN1ZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5odWQuc2hvd0N1ZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ29tYm8gZGVjYXlcbiAgICBpZiAodGhpcy5jb21ib1RpbWVyID4gMCkge1xuICAgICAgdGhpcy5jb21ib1RpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuY29tYm9UaW1lciA8PSAwKSB0aGlzLmNvbWJvID0gMDtcbiAgICB9XG5cbiAgICAvLyBQb3dlci11cCB0aW1lcnNcbiAgICBmb3IgKGNvbnN0IGsgb2YgWyd0dXJibycsICdtYWduZXQnLCAnYXV0b2luamVjdG9yJ10gYXMgUG93ZXJ1cEtpbmRbXSkge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlVGltZXJzW2tdID4gMCkge1xuICAgICAgICB0aGlzLmFjdGl2ZVRpbWVyc1trXSA9IE1hdGgubWF4KDAsIHRoaXMuYWN0aXZlVGltZXJzW2tdIC0gZHQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFESCByZWdlbmVyYXRpb24gJiBhY3RpdmUgdGltZXJcbiAgICBpZiAodGhpcy5hY3RpdmVUaW1lcnMuYXV0b2luamVjdG9yID4gMCkge1xuICAgICAgdGhpcy5hZGggPSAxMDA7XG4gICAgICB0aGlzLmFkaEFjdGl2ZVRpbWVyID0gTWF0aC5tYXgodGhpcy5hZGhBY3RpdmVUaW1lciwgMC41KTtcbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKHRoaXMuYWRoQWN0aXZlVGltZXIgPiAwKSB7XG4gICAgICAgIHRoaXMuYWRoQWN0aXZlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmFkaEFjdGl2ZVRpbWVyIC0gZHQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hZGggPSBNYXRoLm1pbigxMDAsIHRoaXMuYWRoICsgNy41ICogZHQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIHNjaGVkdWxlZCBEZWh5ZHJhdGlvbiBIZWF0d2F2ZXNcbiAgICBmb3IgKGNvbnN0IHNlYyBvZiB3Q2ZnLmhlYXR3YXZlQXRTZWMpIHtcbiAgICAgIGlmICh0aGlzLndhdmVFbGFwc2VkID49IHNlYyAmJiAhdGhpcy50cmlnZ2VyZWRIZWF0d2F2ZXMuaGFzKHNlYykpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyZWRIZWF0d2F2ZXMuYWRkKHNlYyk7XG4gICAgICAgIHRoaXMuaXNIZWF0d2F2ZSA9IHRydWU7XG4gICAgICAgIHRoaXMuaGVhdHdhdmVUaW1lciA9IDkuMDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfc3VyZ2VfYWxhcm0nLCAwLjU1KTtcbiAgICAgICAgdGhpcy5odWQuc2hvd0Jhbm5lcignREVTRVJUIEhFQVRXQVZFISBJTkpFQ1QgQURIIFRPIFNBVkUgV0FURVIhJywgMHg0ZDFlMTcsIDB4ZmZkMTY2LCAzLjIpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5oZWF0d2F2ZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5oZWF0d2F2ZVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuaGVhdHdhdmVUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuaXNIZWF0d2F2ZSA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIHNjaGVkdWxlZCBUb3hpYyBDaGVtaWNhbCBTdXJnZXNcbiAgICBmb3IgKGNvbnN0IHNlYyBvZiB3Q2ZnLnN1cmdlQXRTZWMpIHtcbiAgICAgIGlmICh0aGlzLndhdmVFbGFwc2VkID49IHNlYyAmJiAhdGhpcy50cmlnZ2VyZWRTdXJnZXMuaGFzKHNlYykpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyZWRTdXJnZXMuYWRkKHNlYyk7XG4gICAgICAgIHRoaXMuaXNUb3hpY1N1cmdlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy50b3hpY1N1cmdlVGltZXIgPSAxMC41O1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9zdXJnZV9hbGFybScsIDAuNjUpO1xuICAgICAgICB0aGlzLmh1ZC5zaG93QmFubmVyKCdUT1hJQyBDSEVNSUNBTCBTVVJHRSEgU0VBTCBWQUxWRVMgJiBTSElFTEQgQUNJRCEnLCAweDNiMTIyYywgMHhlODc5YzgsIDMuNCk7XG4gICAgICAgIHRoaXMuYWN0aXZhdGVMZWFreVZhbHZlcyh3Q2ZnLmxlYWt5VmFsdmVDb3VudCk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLnRveGljU3VyZ2VUaW1lciA+IDApIHtcbiAgICAgIHRoaXMudG94aWNTdXJnZVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHdDZmcubmFycm93aW5nRW5hYmxlZCAmJiB0aGlzLmFjdGl2ZVRpbWVycy50dXJibyA8PSAwKSB7XG4gICAgICAgIHRoaXMubmFycm93QW1vdW50ID0gTWF0aC5taW4oMSwgdGhpcy5uYXJyb3dBbW91bnQgKyBkdCAqIDAuOSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLm5hcnJvd0Ftb3VudCA9IE1hdGgubWF4KDAsIHRoaXMubmFycm93QW1vdW50IC0gZHQgKiAxLjgpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMudG94aWNTdXJnZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5pc1RveGljU3VyZ2UgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5uYXJyb3dBbW91bnQgPSBNYXRoLm1heCgwLCB0aGlzLm5hcnJvd0Ftb3VudCAtIGR0ICogMS4yKTtcbiAgICB9XG5cbiAgICAvLyBEZXNlcnQgZGVoeWRyYXRpb24gZHJhaW5cbiAgICBjb25zdCBkcmFpbiA9IHdDZmcuZGVoeWRyYXRpb25EcmFpblBlclNlYyArICh0aGlzLmlzSGVhdHdhdmUgPyB3Q2ZnLmhlYXR3YXZlRHJhaW5Cb251cyA6IDApO1xuICAgIHRoaXMuaHlkcmF0aW9uID0gTWF0aC5tYXgoMCwgdGhpcy5oeWRyYXRpb24gLSBkcmFpbiAqIGR0KTtcblxuICAgIC8vIFNwYXduIG1vbGVjdWxlcyBmcm9tIGhpZ2gtcHJlc3N1cmUgR2xvbWVydWx1c1xuICAgIGNvbnN0IGVmZmVjdGl2ZUludGVydmFsID0gd0NmZy5zcGF3bkludGVydmFsU2VjICogKHRoaXMuaXNUb3hpY1N1cmdlID8gMC43MiA6IDEuMCk7XG4gICAgdGhpcy5zcGF3blRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLnNwYXduVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5zcGF3blRpbWVyID0gZWZmZWN0aXZlSW50ZXJ2YWw7XG4gICAgICB0aGlzLnNwYXduTW9sZWN1bGUodGhpcy5waWNrTW9sZWN1bGVLaW5kKHdDZmcpKTtcbiAgICB9XG5cbiAgICAvLyBPY2Nhc2lvbmFsIGZsb2F0aW5nIHBvd2VyLXVwIG9yYlxuICAgIHRoaXMucG93ZXJ1cFNwYXduVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMucG93ZXJ1cFNwYXduVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5wb3dlcnVwU3Bhd25UaW1lciA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxMywgMTgpO1xuICAgICAgY29uc3Qga2luZHM6IFBvd2VydXBLaW5kW10gPSBbJ3R1cmJvJywgJ21hZ25ldCcsICdhdXRvaW5qZWN0b3InXTtcbiAgICAgIGNvbnN0IHBpY2sgPSBraW5kc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBraW5kcy5sZW5ndGgpXTtcbiAgICAgIHRoaXMuc3Bhd25Nb2xlY3VsZSgnZ2x1Y29zZScsIDAuMDEsIHBpY2spO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBMZWFreSBWYWx2ZXNcbiAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy52YWx2ZXMpIHtcbiAgICAgIGlmICghdi5sZWFraW5nKSBjb250aW51ZTtcbiAgICAgIHYucmluZy5zZXRTY2FsZSgxICsgMC4xNCAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDEwKSk7XG4gICAgICB2LmxlYWtUaW1lciAtPSBkdDtcbiAgICAgIGlmICh2LmxlYWtUaW1lciA8PSAwKSB7XG4gICAgICAgIHYubGVha1RpbWVyID0gMS42NTtcbiAgICAgICAgdGhpcy5wdXJpdHkgPSBNYXRoLm1heCgwLCB0aGlzLnB1cml0eSAtIDQuNSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3VyZWFfbGVhaycsIDAuNSk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodi5zcHJpdGUueCwgdi5zcHJpdGUueSAtIDI2LCAnVkFMVkUgTEVBSyAtNC41JScsICcjZTg3OWM4Jyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIFB1bXBzIChhdXRvLXJlY292ZXIgYWZ0ZXIgNC41cyBpZiBub3QgbWFudWFsbHkgdGFwcGVkKVxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnB1bXBzKSB7XG4gICAgICBpZiAocC5iZWFtUHVsc2UgPiAwKSBwLmJlYW1QdWxzZSA9IE1hdGgubWF4KDAsIHAuYmVhbVB1bHNlIC0gZHQgKiAyLjUpO1xuICAgICAgaWYgKHAuc3RhdGUgPT09ICdkYW1hZ2VkJykge1xuICAgICAgICBwLmRhbWFnZVRpbWVyIC09IGR0O1xuICAgICAgICBpZiAocC5kYW1hZ2VUaW1lciA8PSAwKSB7XG4gICAgICAgICAgcC5zdGF0ZSA9ICdhY3RpdmUnO1xuICAgICAgICAgIHAuc3ByaXRlLnNldEZyYW1lKDApO1xuICAgICAgICAgIHAuc3RhdHVzVGV4dC5zZXRUZXh0KCdPTicpLnNldENvbG9yKCcjZmZkMTY2Jyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgTW9sZWN1bGVzICYgUHVtcC9BcXVhcG9yaW4gSW50ZXJhY3Rpb25zXG4gICAgZm9yIChsZXQgaSA9IHRoaXMubW9sZWN1bGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBtID0gdGhpcy5tb2xlY3VsZXNbaV07XG5cbiAgICAgIGlmIChtLnJlY2xhaW1pbmcgJiYgbS5yZWNsYWltVGFyZ2V0KSB7XG4gICAgICAgIGNvbnN0IGR4ID0gbS5yZWNsYWltVGFyZ2V0LnggLSBtLnNwcml0ZS54O1xuICAgICAgICBjb25zdCBkeSA9IG0ucmVjbGFpbVRhcmdldC55IC0gbS5zcHJpdGUueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgY29uc3Qgc3RlcCA9IDQyMCAqIGR0O1xuICAgICAgICBpZiAoZGlzdCA8PSBzdGVwICsgNikge1xuICAgICAgICAgIHRoaXMuY29tcGxldGVSZWNsYWltKG0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIG0uc3ByaXRlLnggKz0gKGR4IC8gZGlzdCkgKiBzdGVwO1xuICAgICAgICAgIG0uc3ByaXRlLnkgKz0gKGR5IC8gZGlzdCkgKiBzdGVwO1xuICAgICAgICAgIG0uc3ByaXRlLnNldFNjYWxlKE1hdGgubWF4KDAuMDQsIG0uc3ByaXRlLnNjYWxlWCAqICgxIC0gMC44ICogZHQpKSk7XG4gICAgICAgICAgLy8gR2xvd2luZyB0cmFpbCBsaW5lXG4gICAgICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMywgbS5raW5kID09PSAnd2F0ZXInID8gMHg3YmYxZTYgOiAweGZmZDE2NiwgMC43NSk7XG4gICAgICAgICAgdGhpcy5meEdmeC5saW5lQmV0d2VlbihtLnNwcml0ZS54LCBtLnNwcml0ZS55LCBtLnJlY2xhaW1UYXJnZXQueCwgbS5yZWNsYWltVGFyZ2V0LnkpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAobS5kcmFnZ2VkKSBjb250aW51ZTtcblxuICAgICAgLy8gTmFycm93aW5nIGR1Y3Qgc2xvd3MgZmxvdyBpbiBMb29wIG9mIEhlbmxlIHVubGVzcyBUdXJibyBpcyBhY3RpdmVcbiAgICAgIGxldCBsb2NhbFNsb3cgPSAxLjA7XG4gICAgICBpZiAoXG4gICAgICAgIHRoaXMubmFycm93QW1vdW50ID4gMC4yICYmXG4gICAgICAgIG0udCA+PSB0aGlzLnBhdGgubmFycm93Wm9uZVN0YXJ0VCAmJlxuICAgICAgICBtLnQgPD0gdGhpcy5wYXRoLm5hcnJvd1pvbmVFbmRUXG4gICAgICApIHtcbiAgICAgICAgbG9jYWxTbG93ID0gMSAtIDAuNTIgKiB0aGlzLm5hcnJvd0Ftb3VudDtcbiAgICAgIH1cblxuICAgICAgbS50ICs9IHdDZmcuYmFzZVNwZWVkICogZmxvd011bHQgKiBsb2NhbFNsb3cgKiBtLnNwZWVkU2NhbGUgKiBkdDtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnBhdGguc2FtcGxlVHVidWxlKG0udCk7XG4gICAgICBjb25zdCB3b2IgPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA0ICsgbS53b2JibGVQaGFzZSkgKiA0O1xuICAgICAgbS5zcHJpdGUuc2V0UG9zaXRpb24ocy54ICsgcy5ueCAqIChtLmxhdGVyYWxPZmZzZXQgKyB3b2IpLCBzLnkgKyBzLm55ICogKG0ubGF0ZXJhbE9mZnNldCArIHdvYikpO1xuXG4gICAgICAvLyBJb24gTWFnbmV0IHBvd2VyLXVwIHB1bGxzIGFsbCBHbHVjb3NlICYgQW1pbm8gQWNpZHMgYXV0b21hdGljYWxseSFcbiAgICAgIGlmIChcbiAgICAgICAgdGhpcy5hY3RpdmVUaW1lcnMubWFnbmV0ID4gMCAmJlxuICAgICAgICAhbS5wb3dlcnVwUGlja3VwICYmXG4gICAgICAgIChtLmtpbmQgPT09ICdnbHVjb3NlJyB8fCBtLmtpbmQgPT09ICdhbWlubycpICYmXG4gICAgICAgIG0udCA+IDAuMDhcbiAgICAgICkge1xuICAgICAgICB0aGlzLmJlZ2luUmVjbGFpbShtLCBmYWxzZSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBSZWFic29ycHRpb24gUHVtcHNcbiAgICAgIGlmICghbS5wb3dlcnVwUGlja3VwKSB7XG4gICAgICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnB1bXBzKSB7XG4gICAgICAgICAgaWYgKE1hdGguYWJzKG0udCAtIHAudCkgPCAwLjAzNikge1xuICAgICAgICAgICAgaWYgKG0ua2luZCA9PT0gJ2FjaWQnICYmIHAuc3RhdGUgPT09ICdhY3RpdmUnKSB7XG4gICAgICAgICAgICAgIC8vIEFjaWQgZGFtYWdlcyBhY3RpdmUgcHVtcCFcbiAgICAgICAgICAgICAgcC5zdGF0ZSA9ICdkYW1hZ2VkJztcbiAgICAgICAgICAgICAgcC5kYW1hZ2VUaW1lciA9IDQuNTtcbiAgICAgICAgICAgICAgcC5zcHJpdGUuc2V0RnJhbWUoMik7XG4gICAgICAgICAgICAgIHAuc3RhdHVzVGV4dC5zZXRUZXh0KCdUQVAgRklYIScpLnNldENvbG9yKCcjYTNmZjU3Jyk7XG4gICAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X2FjaWRfaGl0JywgMC43KTtcbiAgICAgICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChwLnNwcml0ZS54LCBwLnNwcml0ZS55IC0gMjgsICdBQ0lEIENMT0chJywgJyNhM2ZmNTcnKTtcbiAgICAgICAgICAgICAgdGhpcy5kZXN0cm95TW9sZWN1bGUobSk7XG4gICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChtLmtpbmQgPT09ICdhY2lkJyAmJiBwLnN0YXRlID09PSAnc2hpZWxkZWQnKSB7XG4gICAgICAgICAgICAgIC8vIFNoaWVsZGVkIHB1bXAgZGVmbGVjdHMgYWNpZCBjbGVhbmx5IVxuICAgICAgICAgICAgICB0aGlzLnNjb3JlICs9IDE1O1xuICAgICAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHAuc3ByaXRlLngsIHAuc3ByaXRlLnkgLSAyNiwgJ0JMT0NLRUQgKzE1JywgJyM3YmYxZTYnKTtcbiAgICAgICAgICAgICAgdGhpcy5kZXN0cm95TW9sZWN1bGUobSk7XG4gICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgfSBlbHNlIGlmICgobS5raW5kID09PSAnZ2x1Y29zZScgfHwgbS5raW5kID09PSAnYW1pbm8nKSAmJiBwLnN0YXRlID09PSAnYWN0aXZlJykge1xuICAgICAgICAgICAgICAvLyBBY3RpdmUgcHVtcCBwdWxscyBudXRyaWVudCBpbnRvIGJsb29kc3RyZWFtIVxuICAgICAgICAgICAgICBwLmJlYW1QdWxzZSA9IDEuMDtcbiAgICAgICAgICAgICAgdGhpcy5iZWdpblJlY2xhaW0obSwgZmFsc2UpO1xuICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKCFtLnNwcml0ZS5hY3RpdmUgfHwgbS5yZWNsYWltaW5nKSBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgQ29sbGVjdGluZyBEdWN0IEFxdWFwb3JpbiB3YXRlciByZWNsYW1hdGlvbiB3aGVuIEFESCBpcyBhY3RpdmVcbiAgICAgIGlmIChhZGhPcGVuICYmIG0ua2luZCA9PT0gJ3dhdGVyJyAmJiAhbS5wb3dlcnVwUGlja3VwICYmIG0udCA+PSB0aGlzLnBhdGguY29sbGVjdGluZ0R1Y3RTdGFydFQpIHtcbiAgICAgICAgZm9yIChjb25zdCBhcSBvZiB0aGlzLmFxdWFwb3JpbnMpIHtcbiAgICAgICAgICBpZiAoTWF0aC5hYnMobS50IC0gYXEudCkgPCAwLjAzNSkge1xuICAgICAgICAgICAgdGhpcy5iZWdpblJlY2xhaW0obSwgZmFsc2UpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChtLnJlY2xhaW1pbmcpIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBSZWFjaGVkIEV4Y3JldGlvbiBQb3J0ICh0ID49IDEpXG4gICAgICBpZiAobS50ID49IDEpIHtcbiAgICAgICAgaWYgKG0ua2luZCA9PT0gJ3VyZWEnKSB7XG4gICAgICAgICAgdGhpcy51cmVhRXhjcmV0ZWQrKztcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IDE1O1xuICAgICAgICAgIHRoaXMucHVyaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnB1cml0eSArIDEuMik7XG4gICAgICAgIH0gZWxzZSBpZiAobS5raW5kID09PSAnd2F0ZXInKSB7XG4gICAgICAgICAgLy8gVW5yZWNsYWltZWQgd2F0ZXIgaXMgbG9zdCBpbiB1cmluZVxuICAgICAgICAgIHRoaXMuaHlkcmF0aW9uID0gTWF0aC5tYXgoMCwgdGhpcy5oeWRyYXRpb24gLSAxLjUpO1xuICAgICAgICB9IGVsc2UgaWYgKChtLmtpbmQgPT09ICdnbHVjb3NlJyB8fCBtLmtpbmQgPT09ICdhbWlubycpICYmICFtLnBvd2VydXBQaWNrdXApIHtcbiAgICAgICAgICAvLyBNaXNzZWQgdml0YWwgbnV0cmllbnQgcmVzZXRzIGNvbWJvXG4gICAgICAgICAgdGhpcy5jb21ibyA9IDA7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5kZXN0cm95TW9sZWN1bGUobSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyBzdWJ0bGUgYWN0aXZlIHN1Y3Rpb24gYmVhbXMgZnJvbSBhY3RpdmUgcHVtcHMgJiBJb24gTWFnbmV0IGdsb3dcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wdW1wcykge1xuICAgICAgaWYgKHAuc3RhdGUgPT09ICdhY3RpdmUnKSB7XG4gICAgICAgIGNvbnN0IHMgPSB0aGlzLnBhdGguc2FtcGxlVHVidWxlKHAudCk7XG4gICAgICAgIGNvbnN0IGFscGhhID0gMC4xNiArIHAuYmVhbVB1bHNlICogMC40NTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUocC5iZWFtUHVsc2UgPiAwID8gNyA6IDQsIDB4ZmZkMTY2LCBhbHBoYSk7XG4gICAgICAgIHRoaXMuZnhHZngubGluZUJldHdlZW4ocC5zcHJpdGUueCwgcC5zcHJpdGUueSwgcy54LCBzLnkpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYWRoT3Blbikge1xuICAgICAgZm9yIChjb25zdCBhcSBvZiB0aGlzLmFxdWFwb3JpbnMpIHtcbiAgICAgICAgY29uc3QgY2FwID0gdGhpcy5wYXRoLm5lYXJlc3RDYXBpbGxhcnlQb2ludChhcS5zcHJpdGUueCwgYXEuc3ByaXRlLnkpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSg1LCAweDdiZjFlNiwgMC40ICsgMC4yNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDEwKSk7XG4gICAgICAgIHRoaXMuZnhHZngubGluZUJldHdlZW4oYXEuc3ByaXRlLngsIGFxLnNwcml0ZS55LCBjYXAueCwgY2FwLnkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIExvc3MgQ29uZGl0aW9uc1xuICAgIGlmICh0aGlzLmh5ZHJhdGlvbiA8PSAwKSB7XG4gICAgICB0aGlzLmVuZFJ1bignZ2FtZW92ZXInLCAnU0VWRVJFIERFSFlEUkFUSU9OJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnB1cml0eSA8PSAwKSB7XG4gICAgICB0aGlzLmVuZFJ1bignZ2FtZW92ZXInLCAnVVJFQSBUT1hJQ0lUWSBPVkVSRkxPVycpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIFdhdmUgUHJvZ3Jlc3Npb24gLyBWaWN0b3J5XG4gICAgaWYgKHRoaXMud2F2ZUVsYXBzZWQgPj0gd0NmZy5kdXJhdGlvblNlYykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfd2F2ZV9jbGVhcicsIDAuNzIpO1xuICAgICAgaWYgKHRoaXMud2F2ZUluZGV4ICsgMSA+PSBXQVZFUy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy5lbmRSdW4oJ3ZpY3RvcnknLCAnJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLndhdmVJbmRleCsrO1xuICAgICAgICB0aGlzLndhdmVFbGFwc2VkID0gMDtcbiAgICAgICAgdGhpcy50cmlnZ2VyZWRIZWF0d2F2ZXMuY2xlYXIoKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyZWRTdXJnZXMuY2xlYXIoKTtcbiAgICAgICAgdGhpcy5pc0hlYXR3YXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuaXNUb3hpY1N1cmdlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMTUwO1xuICAgICAgICB0aGlzLmh5ZHJhdGlvbiA9IE1hdGgubWluKDEwMCwgdGhpcy5oeWRyYXRpb24gKyAxMCk7XG4gICAgICAgIHRoaXMucHVyaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnB1cml0eSArIDEwKTtcbiAgICAgICAgLy8gR3JhbnQgKzEgcmFuZG9tIHBvd2VyLXVwIGNoYXJnZSBvbiB3YXZlIGNsZWFyXG4gICAgICAgIGNvbnN0IGtpbmRzOiBQb3dlcnVwS2luZFtdID0gWyd0dXJibycsICdtYWduZXQnLCAnYXV0b2luamVjdG9yJ107XG4gICAgICAgIGNvbnN0IGJvbnVzID0ga2luZHNbdGhpcy53YXZlSW5kZXggJSBraW5kcy5sZW5ndGhdO1xuICAgICAgICB0aGlzLmNoYXJnZXNbYm9udXNdID0gTWF0aC5taW4oMywgdGhpcy5jaGFyZ2VzW2JvbnVzXSArIDEpO1xuXG4gICAgICAgIGNvbnN0IG5leHRXID0gV0FWRVNbdGhpcy53YXZlSW5kZXhdO1xuICAgICAgICB0aGlzLmh1ZC5zaG93QmFubmVyKFxuICAgICAgICAgIGBXQVZFICR7bmV4dFcud2F2ZX06ICR7bmV4dFcubmFtZS50b1VwcGVyQ2FzZSgpfSAoJHtuZXh0Vy50ZW1wQ31cdTAwQjBDKWAsXG4gICAgICAgICAgMHgxMjM5NGEsXG4gICAgICAgICAgMHhmZmQxNjYsXG4gICAgICAgICAgMy4yXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMucGVyc2lzdFJlY29yZHMoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFjdGl2YXRlTGVha3lWYWx2ZXMoY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGxpbWl0ID0gTWF0aC5taW4oY291bnQsIHRoaXMudmFsdmVzLmxlbmd0aCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsaW1pdDsgaSsrKSB7XG4gICAgICBjb25zdCB2ID0gdGhpcy52YWx2ZXNbaV07XG4gICAgICBpZiAoIXYubGVha2luZykge1xuICAgICAgICB2LmxlYWtpbmcgPSB0cnVlO1xuICAgICAgICB2LmxlYWtUaW1lciA9IDEuNjtcbiAgICAgICAgdi5zcHJpdGUuc2V0RnJhbWUoMSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgdi5yaW5nLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwaWNrTW9sZWN1bGVLaW5kKHdDZmc6ICh0eXBlb2YgV0FWRVMpW251bWJlcl0pOiBNb2xlY3VsZUtpbmQge1xuICAgIGNvbnN0IHcgPSB3Q2ZnLndlaWdodHM7XG4gICAgY29uc3QgYWNpZFcgPSB0aGlzLmlzVG94aWNTdXJnZSA/IHcuYWNpZCAqIDIuMSArIDggOiB3LmFjaWQ7XG4gICAgY29uc3QgdXJlYVcgPSB0aGlzLmlzVG94aWNTdXJnZSA/IHcudXJlYSAqIDEuNDUgOiB3LnVyZWE7XG4gICAgY29uc3Qgd2F0ZXJXID0gdGhpcy5pc0hlYXR3YXZlID8gdy53YXRlciAqIDEuNCA6IHcud2F0ZXI7XG4gICAgY29uc3QgdG90YWwgPSB3LmdsdWNvc2UgKyB3LmFtaW5vICsgd2F0ZXJXICsgdXJlYVcgKyBhY2lkVztcbiAgICBsZXQgciA9IE1hdGgucmFuZG9tKCkgKiB0b3RhbDtcbiAgICBpZiAoKHIgLT0gdy5nbHVjb3NlKSA8IDApIHJldHVybiAnZ2x1Y29zZSc7XG4gICAgaWYgKChyIC09IHcuYW1pbm8pIDwgMCkgcmV0dXJuICdhbWlubyc7XG4gICAgaWYgKChyIC09IHdhdGVyVykgPCAwKSByZXR1cm4gJ3dhdGVyJztcbiAgICBpZiAoKHIgLT0gdXJlYVcpIDwgMCkgcmV0dXJuICd1cmVhJztcbiAgICByZXR1cm4gJ2FjaWQnO1xuICB9XG5cbiAgcHJpdmF0ZSBlbmRSdW4ob3V0Y29tZTogJ2dhbWVvdmVyJyB8ICd2aWN0b3J5JywgcmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IG91dGNvbWU7XG4gICAgdGhpcy5mYWlsUmVhc29uID0gcmVhc29uO1xuICAgIHRoaXMucGVyc2lzdFJlY29yZHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFJlY29yZHMoKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlUmVjb3JkLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZVJlY29yZC5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuc2F2ZVJlY29yZC5iZXN0V2F2ZSA9IE1hdGgubWF4KHRoaXMuc2F2ZVJlY29yZC5iZXN0V2F2ZSwgdGhpcy53YXZlSW5kZXggKyAxKTtcbiAgICBwbGF0Zm9ybVN0b3JhZ2Uuc2F2ZVJlY29yZHModGhpcy5zYXZlUmVjb3JkKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBhY3RpdmVQdW1wcyA9IHRoaXMucHVtcHMuZmlsdGVyKChwKSA9PiBwLnN0YXRlID09PSAnYWN0aXZlJykubGVuZ3RoO1xuICAgIGNvbnN0IGxlYWRQdW1wID0gdGhpcy5wdW1wc1swXTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMuaHlkcmF0aW9uID4gMCAmJiB0aGlzLnB1cml0eSA+IDAgPyAxIDogMCxcbiAgICAgIGh5ZHJhdGlvbjogTWF0aC5yb3VuZCh0aGlzLmh5ZHJhdGlvbiAqIDEwKSAvIDEwLFxuICAgICAgcHVyaXR5OiBNYXRoLnJvdW5kKHRoaXMucHVyaXR5ICogMTApIC8gMTAsXG4gICAgICBhZGg6IE1hdGgucm91bmQodGhpcy5hZGggKiAxMCkgLyAxMCxcbiAgICAgIG51dHJpZW50c1JlY2xhaW1lZDogdGhpcy5udXRyaWVudHNSZWNsYWltZWQsXG4gICAgICB3YXRlclJlY2xhaW1lZDogdGhpcy53YXRlclJlY2xhaW1lZCxcbiAgICAgIHVyZWFFeGNyZXRlZDogdGhpcy51cmVhRXhjcmV0ZWQsXG4gICAgICB3YXZlOiB0aGlzLndhdmVJbmRleCArIDEsXG4gICAgICBtYXhXYXZlczogV0FWRVMubGVuZ3RoLFxuICAgICAgaXNIZWF0d2F2ZTogdGhpcy5pc0hlYXR3YXZlLFxuICAgICAgaXNUb3hpY1N1cmdlOiB0aGlzLmlzVG94aWNTdXJnZSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKGxlYWRQdW1wID8gbGVhZFB1bXAuc3ByaXRlLnggOiAzMDApLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKGxlYWRQdW1wID8gbGVhZFB1bXAuc3ByaXRlLnkgOiAyNTApLFxuICAgICAgICBhY3RpdmVQdW1wcyxcbiAgICAgICAgYWRoT3BlbjogdGhpcy5hZGhBY3RpdmVUaW1lciA+IDAgfHwgdGhpcy5hY3RpdmVUaW1lcnMuYXV0b2luamVjdG9yID4gMCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgICAgICByZXR1cm4gc2VsZi5idWlsZFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHNlbGYuc3RhcnRHYW1lKCksXG4gICAgICByZXN0YXJ0R2FtZTogKCkgPT4gc2VsZi5zdGFydEdhbWUoKSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdzZnhfcmVjbGFpbSdcbiAgfCAnc2Z4X3dhdGVyJ1xuICB8ICdzZnhfYWRoJ1xuICB8ICdzZnhfcHVtcF90b2dnbGUnXG4gIHwgJ3NmeF9hY2lkX2hpdCdcbiAgfCAnc2Z4X3ZhbHZlX3NlYWwnXG4gIHwgJ3NmeF91cmVhX2xlYWsnXG4gIHwgJ3NmeF9zdXJnZV9hbGFybSdcbiAgfCAnc2Z4X3Bvd2VydXAnXG4gIHwgJ3NmeF91aV9jbGljaydcbiAgfCAnc2Z4X3dhdmVfY2xlYXInO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBzY2VuZTogUGhhc2VyLlNjZW5lO1xuICBwcml2YXRlIGJnbT86IFBoYXNlci5Tb3VuZC5CYXNlU291bmQ7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RQbGF5VGltZSA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSwgaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGNvbnN0IHNvdW5kTWdyID0gdGhpcy5zY2VuZS5zb3VuZCBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZE1hbmFnZXI7XG4gICAgaWYgKHNvdW5kTWdyPy5jb250ZXh0ICYmIHNvdW5kTWdyLmNvbnRleHQuc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBzb3VuZE1nci5jb250ZXh0LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgdGhpcy5zdGFydEJnbSgpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ2JnbV9uZXBocm9uJykpIHJldHVybjtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIGlmICghdGhpcy5iZ20uaXNQbGF5aW5nKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5iZ20gPSB0aGlzLnNjZW5lLnNvdW5kLmFkZCgnYmdtX25lcGhyb24nLCB7XG4gICAgICBsb29wOiB0cnVlLFxuICAgICAgdm9sdW1lOiAwLjMyLFxuICAgIH0pO1xuICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjYsIG1pbkdhcE1zID0gNDUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGNvbnN0IHByZXYgPSB0aGlzLmxhc3RQbGF5VGltZS5nZXQoa2V5KSA/PyAwO1xuICAgIGlmIChub3cgLSBwcmV2IDwgbWluR2FwTXMpIHJldHVybjtcbiAgICB0aGlzLmxhc3RQbGF5VGltZS5zZXQoa2V5LCBub3cpO1xuICAgIHRoaXMuc2NlbmUuc291bmQucGxheShrZXksIHsgdm9sdW1lIH0pO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgdGhpcy5zY2VuZS5zb3VuZC5tdXRlID0gdGhpcy5tdXRlZDtcbiAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMucGxheSgnc2Z4X3VpX2NsaWNrJywgMC40NSwgMCk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKHZhbDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSB2YWw7XG4gICAgdGhpcy5zY2VuZS5zb3VuZC5tdXRlID0gdmFsO1xuICB9XG5cbiAgcHVibGljIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbS5zdG9wKCk7XG4gICAgICB0aGlzLmJnbS5kZXN0cm95KCk7XG4gICAgICB0aGlzLmJnbSA9IHVuZGVmaW5lZDtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFdhdmVDb25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBXQVZFUzogV2F2ZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgd2F2ZTogMSxcbiAgICBuYW1lOiAnTW9ybmluZyBUcmFpbCcsXG4gICAgdGVtcEM6IDMyLFxuICAgIGR1cmF0aW9uU2VjOiAzNCxcbiAgICBzcGF3bkludGVydmFsU2VjOiAwLjkyLFxuICAgIGJhc2VTcGVlZDogMC4wNjgsXG4gICAgZGVoeWRyYXRpb25EcmFpblBlclNlYzogMC44NSxcbiAgICBoZWF0d2F2ZURyYWluQm9udXM6IDEuNSxcbiAgICB3ZWlnaHRzOiB7IGdsdWNvc2U6IDMwLCBhbWlubzogMjAsIHdhdGVyOiAyOCwgdXJlYTogMjIsIGFjaWQ6IDAgfSxcbiAgICBoZWF0d2F2ZUF0U2VjOiBbMThdLFxuICAgIHN1cmdlQXRTZWM6IFtdLFxuICAgIG5hcnJvd2luZ0VuYWJsZWQ6IGZhbHNlLFxuICAgIGxlYWt5VmFsdmVDb3VudDogMCxcbiAgfSxcbiAge1xuICAgIHdhdmU6IDIsXG4gICAgbmFtZTogJ1N1bmxpdCBSaWRnZScsXG4gICAgdGVtcEM6IDM4LFxuICAgIGR1cmF0aW9uU2VjOiAzOCxcbiAgICBzcGF3bkludGVydmFsU2VjOiAwLjc4LFxuICAgIGJhc2VTcGVlZDogMC4wNzgsXG4gICAgZGVoeWRyYXRpb25EcmFpblBlclNlYzogMS4xNSxcbiAgICBoZWF0d2F2ZURyYWluQm9udXM6IDIuMSxcbiAgICB3ZWlnaHRzOiB7IGdsdWNvc2U6IDI2LCBhbWlubzogMTgsIHdhdGVyOiAyOCwgdXJlYTogMjMsIGFjaWQ6IDUgfSxcbiAgICBoZWF0d2F2ZUF0U2VjOiBbMTIsIDI2XSxcbiAgICBzdXJnZUF0U2VjOiBbMjBdLFxuICAgIG5hcnJvd2luZ0VuYWJsZWQ6IGZhbHNlLFxuICAgIGxlYWt5VmFsdmVDb3VudDogMSxcbiAgfSxcbiAge1xuICAgIHdhdmU6IDMsXG4gICAgbmFtZTogJ0NhbnlvbiBIZWF0JyxcbiAgICB0ZW1wQzogNDIsXG4gICAgZHVyYXRpb25TZWM6IDQyLFxuICAgIHNwYXduSW50ZXJ2YWxTZWM6IDAuNjgsXG4gICAgYmFzZVNwZWVkOiAwLjA4OCxcbiAgICBkZWh5ZHJhdGlvbkRyYWluUGVyU2VjOiAxLjM1LFxuICAgIGhlYXR3YXZlRHJhaW5Cb251czogMi41LFxuICAgIHdlaWdodHM6IHsgZ2x1Y29zZTogMjQsIGFtaW5vOiAxOCwgd2F0ZXI6IDI1LCB1cmVhOiAyNCwgYWNpZDogOSB9LFxuICAgIGhlYXR3YXZlQXRTZWM6IFsxMCwgMjhdLFxuICAgIHN1cmdlQXRTZWM6IFsxNiwgMzJdLFxuICAgIG5hcnJvd2luZ0VuYWJsZWQ6IHRydWUsXG4gICAgbGVha3lWYWx2ZUNvdW50OiAxLFxuICB9LFxuICB7XG4gICAgd2F2ZTogNCxcbiAgICBuYW1lOiAnQWxrYWxpIEZsYXRzJyxcbiAgICB0ZW1wQzogNDUsXG4gICAgZHVyYXRpb25TZWM6IDQ0LFxuICAgIHNwYXduSW50ZXJ2YWxTZWM6IDAuNjAsXG4gICAgYmFzZVNwZWVkOiAwLjA5NixcbiAgICBkZWh5ZHJhdGlvbkRyYWluUGVyU2VjOiAxLjU1LFxuICAgIGhlYXR3YXZlRHJhaW5Cb251czogMi45LFxuICAgIHdlaWdodHM6IHsgZ2x1Y29zZTogMjIsIGFtaW5vOiAxNywgd2F0ZXI6IDI2LCB1cmVhOiAyNCwgYWNpZDogMTEgfSxcbiAgICBoZWF0d2F2ZUF0U2VjOiBbMTAsIDI0LCAzNV0sXG4gICAgc3VyZ2VBdFNlYzogWzE0LCAzMF0sXG4gICAgbmFycm93aW5nRW5hYmxlZDogdHJ1ZSxcbiAgICBsZWFreVZhbHZlQ291bnQ6IDIsXG4gIH0sXG4gIHtcbiAgICB3YXZlOiA1LFxuICAgIG5hbWU6ICdEZXNlcnQgU3VtbWl0JyxcbiAgICB0ZW1wQzogNDgsXG4gICAgZHVyYXRpb25TZWM6IDQ4LFxuICAgIHNwYXduSW50ZXJ2YWxTZWM6IDAuNTQsXG4gICAgYmFzZVNwZWVkOiAwLjEwNSxcbiAgICBkZWh5ZHJhdGlvbkRyYWluUGVyU2VjOiAxLjc1LFxuICAgIGhlYXR3YXZlRHJhaW5Cb251czogMy4zLFxuICAgIHdlaWdodHM6IHsgZ2x1Y29zZTogMjEsIGFtaW5vOiAxNiwgd2F0ZXI6IDI2LCB1cmVhOiAyNSwgYWNpZDogMTIgfSxcbiAgICBoZWF0d2F2ZUF0U2VjOiBbOSwgMjIsIDM2XSxcbiAgICBzdXJnZUF0U2VjOiBbMTIsIDI2LCAzOV0sXG4gICAgbmFycm93aW5nRW5hYmxlZDogdHJ1ZSxcbiAgICBsZWFreVZhbHZlQ291bnQ6IDIsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB0eXBlIHsgU2F2ZVJlY29yZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICduZXBocm9uX2Zsb3dfcXVlc3RfcmVjb3Jkc192MSc7XG5cbmNvbnN0IERFRkFVTFRfUkVDT1JEOiBTYXZlUmVjb3JkID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RXYXZlOiAxLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBtZW1vcnlTdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5mdW5jdGlvbiByZWFkTG9jYWxGYWxsYmFjaygpOiBTYXZlUmVjb3JkIHwgbnVsbCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNUT1JBR0VfS0VZKTtcbiAgICBpZiAoIXJhdykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBTYXZlUmVjb3JkO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gKG1lbW9yeVN0b3JlLmdldChTVE9SQUdFX0tFWSkgYXMgU2F2ZVJlY29yZCB8IHVuZGVmaW5lZCkgPz8gbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsRmFsbGJhY2socmVjb3JkOiBTYXZlUmVjb3JkKTogdm9pZCB7XG4gIG1lbW9yeVN0b3JlLnNldChTVE9SQUdFX0tFWSwgcmVjb3JkKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU1RPUkFHRV9LRVksIEpTT04uc3RyaW5naWZ5KHJlY29yZCkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIHdpdGhvdXQgbG9jYWxTdG9yYWdlIGFjY2VzczsgbWVtb3J5U3RvcmUgaG9sZHMgc2Vzc2lvbiBzdGF0ZS5cbiAgfVxufVxuXG5mdW5jdGlvbiBzYW5pdGl6ZVJlY29yZChyYXc6IHVua25vd24pOiBTYXZlUmVjb3JkIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1JFQ09SRCB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBQYXJ0aWFsPFNhdmVSZWNvcmQ+O1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLmhpZ2hTY29yZSkgJiYgKG9iai5oaWdoU2NvcmUgYXMgbnVtYmVyKSA+PSAwID8gTWF0aC5mbG9vcihvYmouaGlnaFNjb3JlIGFzIG51bWJlcikgOiAwLFxuICAgIGJlc3RXYXZlOiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RXYXZlKSAmJiAob2JqLmJlc3RXYXZlIGFzIG51bWJlcikgPj0gMSA/IE1hdGguZmxvb3Iob2JqLmJlc3RXYXZlIGFzIG51bWJlcikgOiAxLFxuICAgIG11dGVkOiBCb29sZWFuKG9iai5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBjb25zdCBwbGF0Zm9ybVN0b3JhZ2UgPSB7XG4gIGFzeW5jIGxvYWRSZWNvcmRzKCk6IFByb21pc2U8U2F2ZVJlY29yZD4ge1xuICAgIGNvbnN0IHBmID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHBmKSB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICAgIHBmLmdldDxTYXZlUmVjb3JkIHwgbnVsbD4oU1RPUkFHRV9LRVksIG51bGwpLFxuICAgICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDEyMDApKSxcbiAgICAgICAgXSk7XG4gICAgICAgIHJldHVybiBzYW5pdGl6ZVJlY29yZChyZXN1bHQpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybiB7IC4uLkRFRkFVTFRfUkVDT1JEIH07XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBzYW5pdGl6ZVJlY29yZChyZWFkTG9jYWxGYWxsYmFjaygpKTtcbiAgfSxcblxuICBzYXZlUmVjb3JkcyhyZWNvcmQ6IFNhdmVSZWNvcmQpOiB2b2lkIHtcbiAgICBjb25zdCBjbGVhbiA9IHNhbml0aXplUmVjb3JkKHJlY29yZCk7XG4gICAgY29uc3QgcGYgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGYpIHtcbiAgICAgIHBmLnNldChTVE9SQUdFX0tFWSwgY2xlYW4pLmNhdGNoKCgpID0+IHtcbiAgICAgICAgLy8gSWdub3JlIHRyYW5zaWVudCBob3N0IHN0b3JhZ2UgZXJyb3JzLlxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHdyaXRlTG9jYWxGYWxsYmFjayhjbGVhbik7XG4gICAgfVxuICB9LFxuXG4gIHJlZ2lzdGVyQXV0b1NhdmUoY29sbGVjdG9yOiAoKSA9PiBTYXZlUmVjb3JkKTogKCkgPT4gdm9pZCB7XG4gICAgY29uc3QgcGYgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGY/Lm9uQXV0b1NhdmUpIHtcbiAgICAgIHJldHVybiBwZi5vbkF1dG9TYXZlKFxuICAgICAgICAoKSA9PiAoeyBbU1RPUkFHRV9LRVldOiBzYW5pdGl6ZVJlY29yZChjb2xsZWN0b3IoKSkgfSksXG4gICAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICAgKTtcbiAgICB9XG4gICAgcmV0dXJuICgpID0+IHt9O1xuICB9LFxufTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjb25zdCBXT1JMRF9XID0gMTI4MDtcbmV4cG9ydCBjb25zdCBXT1JMRF9IID0gNzIwO1xuXG5leHBvcnQgaW50ZXJmYWNlIFBhdGhTYW1wbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdHg6IG51bWJlcjtcbiAgdHk6IG51bWJlcjtcbiAgbng6IG51bWJlcjtcbiAgbnk6IG51bWJlcjtcbn1cblxuLyoqXG4gKiBEZWZpbmVzIHRoZSBsb29waW5nIDJEIG1pY3Jvc2NvcGljIG5lcGhyb24gcGlwaW5nIGxheW91dCBpbiAxMjgweDcyMCB3b3JsZCBjb29yZGluYXRlczpcbiAqIC0gR2xvbWVydWx1cyBlbnRyeSBvbiB0aGUgbGVmdCAoeCBcdTIyNDggMTQwLCB5IFx1MjI0OCAyOTApXG4gKiAtIFByb3hpbWFsIENvbnZvbHV0ZWQgVHVidWxlICh1cHBlci1sZWZ0IGxvb3ApXG4gKiAtIExvb3Agb2YgSGVubGUgKGRlc2NlbmRpbmcgaW50byBsb3dlciBtZWR1bGxhLCBVLXR1cm4gYXQgYm90dG9tLCBhc2NlbmRpbmcpXG4gKiAtIERpc3RhbCBDb252b2x1dGVkIFR1YnVsZSAodXBwZXItcmlnaHQgd2F2ZSlcbiAqIC0gQ29sbGVjdGluZyBEdWN0IChkZXNjZW5kaW5nIHJpZ2h0IHZlcnRpY2FsL2N1cnZlZCB0cnVuayB0byBleGNyZXRpb24gcG9ydClcbiAqIFBsdXMgYSBjb21wYW5pb24gUGVyaXR1YnVsYXIgQmxvb2RzdHJlYW0gQ2FwaWxsYXJ5IHJ1bm5pbmcgYWxvbmdzaWRlIHRoZSB0dWJ1bGVzLlxuICovXG5leHBvcnQgY2xhc3MgTmVwaHJvblBhdGgge1xuICBwdWJsaWMgcmVhZG9ubHkgdHVidWxlQ3VydmU6IFBoYXNlci5DdXJ2ZXMuU3BsaW5lO1xuICBwdWJsaWMgcmVhZG9ubHkgY2FwaWxsYXJ5Q3VydmU6IFBoYXNlci5DdXJ2ZXMuU3BsaW5lO1xuICBwdWJsaWMgcmVhZG9ubHkgdHVidWxlUG9pbnRzOiBQaGFzZXIuTWF0aC5WZWN0b3IyW107XG4gIHB1YmxpYyByZWFkb25seSBjYXBpbGxhcnlQb2ludHM6IFBoYXNlci5NYXRoLlZlY3RvcjJbXTtcblxuICAvLyBOb3JtYWxpemVkIHQgcmFuZ2VzIGZvciBiaW9sb2dpY2FsIHpvbmVzXG4gIHB1YmxpYyByZWFkb25seSBjb2xsZWN0aW5nRHVjdFN0YXJ0VCA9IDAuNzY7XG4gIHB1YmxpYyByZWFkb25seSBuYXJyb3dab25lU3RhcnRUID0gMC4zNjtcbiAgcHVibGljIHJlYWRvbmx5IG5hcnJvd1pvbmVFbmRUID0gMC41NDtcblxuICAvLyBQdW1wIGFuY2hvciBwb3NpdGlvbnMgYWxvbmcgdGhlIHR1YnVsZSAodCBpbiBbMCwxXSkgYW5kIHdoaWNoIHNpZGUgZmFjZXMgYmxvb2RzdHJlYW0gKCsxIG9yIC0xKVxuICBwdWJsaWMgcmVhZG9ubHkgcHVtcFNwZWNzID0gW1xuICAgIHsgaWQ6IDAsIGxhYmVsOiAnUFJPWElNQUwnLCBiYXNlVDogMC4yMCwgbWluVDogMC4xNCwgbWF4VDogMC4yNywgc2lkZTogLTEgfSxcbiAgICB7IGlkOiAxLCBsYWJlbDogJ0hFTkxFIExPT1AnLCBiYXNlVDogMC40NiwgbWluVDogMC4zOSwgbWF4VDogMC41Mywgc2lkZTogMSB9LFxuICAgIHsgaWQ6IDIsIGxhYmVsOiAnRElTVEFMJywgYmFzZVQ6IDAuNjYsIG1pblQ6IDAuNjAsIG1heFQ6IDAuNzIsIHNpZGU6IC0xIH0sXG4gIF07XG5cbiAgLy8gQXF1YXBvcmluIHdhdGVyIGNoYW5uZWwgcG9zaXRpb25zIGFsb25nIHRoZSBDb2xsZWN0aW5nIER1Y3RcbiAgcHVibGljIHJlYWRvbmx5IGFxdWFwb3JpblRzID0gWzAuODAsIDAuODcsIDAuOTRdO1xuXG4gIC8vIExlYWt5IHZhbHZlIGNhbmRpZGF0ZSBwb3NpdGlvbnMgYWxvbmcgdGhlIHR1YnVsZVxuICBwdWJsaWMgcmVhZG9ubHkgdmFsdmVUcyA9IFswLjMyLCAwLjU4XTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICAvLyBDYXJlZnVsbHkgc2N1bHB0ZWQgYmlvbG9naWNhbCBuZXBocm9uIGxvb3AgbGVhdmluZyBnZW5lcm91cyB0b3AgKHk8MTA1KSBhbmQgYm90dG9tICh5PjYwMCkgSFVEIHpvbmVzXG4gICAgdGhpcy50dWJ1bGVDdXJ2ZSA9IG5ldyBQaGFzZXIuQ3VydmVzLlNwbGluZShbXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMigxNzUsIDI3NSksIC8vIDAuMDAgLSBCb3dtYW4ncyBjYXBzdWxlIGV4aXRcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKDI1NSwgMjI1KSwgLy8gUHJveGltYWwgcmlzZVxuICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoMzU1LCAyNjUpLCAvLyBQcm94aW1hbCBiZW5kXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMig0MjAsIDM2NSksIC8vIERlc2NlbmRpbmcgbGltYiBvZiBMb29wIG9mIEhlbmxlXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMig0NjUsIDUxNSksIC8vIERlZXAgbWVkdWxsYSBkZXNjZW50XG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMig1NjAsIDU2MCksIC8vIExvb3Agb2YgSGVubGUgVS10dXJuIGJvdHRvbVxuICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoNjQ4LCA0OTUpLCAvLyBBc2NlbmRpbmcgbGltYlxuICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoNjkyLCAzMzUpLCAvLyBBc2NlbmRpbmcgdG93YXJkIGRpc3RhbFxuICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoNzY1LCAyMjgpLCAvLyBEaXN0YWwgY3Jlc3RcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKDg4NSwgMjU4KSwgLy8gRGlzdGFsIHdhdmVcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKDk4NSwgMjQwKSwgLy8gRW50cnkgdG8gQ29sbGVjdGluZyBEdWN0XG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMigxMDYyLCAzMDApLCAvLyBDb2xsZWN0aW5nIER1Y3QgdXBwZXJcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKDEwNzgsIDQzNSksIC8vIENvbGxlY3RpbmcgRHVjdCBtaWRcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKDEwOTIsIDU2NSksIC8vIENvbGxlY3RpbmcgRHVjdCBsb3dlciAtPiBFeGNyZXRpb25cbiAgICBdKTtcblxuICAgIC8vIENvbXBhbmlvbiBjb3JhbCBibG9vZHN0cmVhbSBjYXBpbGxhcnkgd2VhdmluZyBuZWFyIGFsbCBwdW1wcyAmIGNvbGxlY3RpbmcgZHVjdFxuICAgIHRoaXMuY2FwaWxsYXJ5Q3VydmUgPSBuZXcgUGhhc2VyLkN1cnZlcy5TcGxpbmUoW1xuICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoMTI1LCAxNjUpLFxuICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoMjc1LCAxNDApLFxuICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoNDY1LCAxNjApLFxuICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoNTU4LCA0NDgpLCAvLyBWYXNhIHJlY3RhIGRpcHBpbmcgaW5zaWRlIExvb3Agb2YgSGVubGVcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKDc1NSwgMTQ1KSxcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKDk5MCwgMTUyKSxcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKDExNzgsIDI1NSksXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMigxMTg4LCA0MjUpLFxuICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoMTE5NiwgNTU4KSxcbiAgICBdKTtcblxuICAgIHRoaXMudHVidWxlUG9pbnRzID0gdGhpcy50dWJ1bGVDdXJ2ZS5nZXRTcGFjZWRQb2ludHMoMTYwKTtcbiAgICB0aGlzLmNhcGlsbGFyeVBvaW50cyA9IHRoaXMuY2FwaWxsYXJ5Q3VydmUuZ2V0U3BhY2VkUG9pbnRzKDEyMCk7XG4gIH1cblxuICBwdWJsaWMgc2FtcGxlVHVidWxlKHQ6IG51bWJlcik6IFBhdGhTYW1wbGUge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBQaGFzZXIuTWF0aC5DbGFtcCh0LCAwLCAxKTtcbiAgICBjb25zdCBwID0gdGhpcy50dWJ1bGVDdXJ2ZS5nZXRQb2ludEF0KGNsYW1wZWQpO1xuICAgIGNvbnN0IHRhbiA9IHRoaXMudHVidWxlQ3VydmUuZ2V0VGFuZ2VudEF0KGNsYW1wZWQpLm5vcm1hbGl6ZSgpO1xuICAgIHJldHVybiB7XG4gICAgICB4OiBwLngsXG4gICAgICB5OiBwLnksXG4gICAgICB0eDogdGFuLngsXG4gICAgICB0eTogdGFuLnksXG4gICAgICBueDogLXRhbi55LFxuICAgICAgbnk6IHRhbi54LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgbmVhcmVzdENhcGlsbGFyeVBvaW50KHg6IG51bWJlciwgeTogbnVtYmVyKTogUGhhc2VyLk1hdGguVmVjdG9yMiB7XG4gICAgbGV0IGJlc3QgPSB0aGlzLmNhcGlsbGFyeVBvaW50c1swXTtcbiAgICBsZXQgYmVzdEQyID0gTnVtYmVyLlBPU0lUSVZFX0lORklOSVRZO1xuICAgIGZvciAoY29uc3QgcHQgb2YgdGhpcy5jYXBpbGxhcnlQb2ludHMpIHtcbiAgICAgIGNvbnN0IGR4ID0gcHQueCAtIHg7XG4gICAgICBjb25zdCBkeSA9IHB0LnkgLSB5O1xuICAgICAgY29uc3QgZDIgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICAgIGlmIChkMiA8IGJlc3REMikge1xuICAgICAgICBiZXN0RDIgPSBkMjtcbiAgICAgICAgYmVzdCA9IHB0O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdC5jbG9uZSgpO1xuICB9XG5cbiAgcHVibGljIHByb2plY3RUb1R1YnVsZVQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1pblQgPSAwLCBtYXhUID0gMSk6IG51bWJlciB7XG4gICAgbGV0IGJlc3RUID0gbWluVDtcbiAgICBsZXQgYmVzdEQyID0gTnVtYmVyLlBPU0lUSVZFX0lORklOSVRZO1xuICAgIGNvbnN0IHN0ZXBzID0gNjQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IG1pblQgKyAoKG1heFQgLSBtaW5UKSAqIGkpIC8gc3RlcHM7XG4gICAgICBjb25zdCBwID0gdGhpcy50dWJ1bGVDdXJ2ZS5nZXRQb2ludEF0KHQpO1xuICAgICAgY29uc3QgZHggPSBwLnggLSB4O1xuICAgICAgY29uc3QgZHkgPSBwLnkgLSB5O1xuICAgICAgY29uc3QgZDIgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICAgIGlmIChkMiA8IGJlc3REMikge1xuICAgICAgICBiZXN0RDIgPSBkMjtcbiAgICAgICAgYmVzdFQgPSB0O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdFQ7XG4gIH1cblxuICAvKipcbiAgICogRHJhd3MgdGhlIHN0YXRpYyBiYXNlIGxheWVycyBvZiB0aGUgYmlvbG9naWNhbCBwaXBpbmcgZGlhZ3JhbSAoY2FwaWxsYXJ5ICsgbmVwaHJvbiB0dWJ1bGUpXG4gICAqIG9udG8gYSBHcmFwaGljcyBvYmplY3QuXG4gICAqL1xuICBwdWJsaWMgZHJhd1N0YXRpY1BpcGluZyhnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MpOiB2b2lkIHtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyAxLiBDb3JhbCBCbG9vZHN0cmVhbSBDYXBpbGxhcnkgKGJhY2tncm91bmQgdmVzc2VsKVxuICAgIGcubGluZVN0eWxlKDMyLCAweDNiMTIxOSwgMC45Mik7XG4gICAgdGhpcy5zdHJva2VQb2ludHMoZywgdGhpcy5jYXBpbGxhcnlQb2ludHMpO1xuICAgIGcubGluZVN0eWxlKDI0LCAweGQ2NDU0NSwgMC45NSk7XG4gICAgdGhpcy5zdHJva2VQb2ludHMoZywgdGhpcy5jYXBpbGxhcnlQb2ludHMpO1xuICAgIGcubGluZVN0eWxlKDEyLCAweGZmN2I2NiwgMC43NSk7XG4gICAgdGhpcy5zdHJva2VQb2ludHMoZywgdGhpcy5jYXBpbGxhcnlQb2ludHMpO1xuXG4gICAgLy8gMi4gTWFpbiBOZXBocm9uIFR1YnVsZSAobXVsdGktbGF5ZXJlZCB0cmFuc2x1Y2VudCBiaW9sb2dpY2FsIHBpcGUpXG4gICAgLy8gT3V0ZXIgZGFyayBpbmsgb3V0bGluZVxuICAgIGcubGluZVN0eWxlKDY0LCAweDI0MTYyMSwgMC45NSk7XG4gICAgdGhpcy5zdHJva2VQb2ludHMoZywgdGhpcy50dWJ1bGVQb2ludHMpO1xuICAgIC8vIFdhcm0gY29yYWwgb3V0ZXIgd2FsbFxuICAgIGcubGluZVN0eWxlKDU0LCAweGYyN2E2MSwgMS4wKTtcbiAgICB0aGlzLnN0cm9rZVBvaW50cyhnLCB0aGlzLnR1YnVsZVBvaW50cyk7XG4gICAgLy8gU29mdCBwZWFjaC1jb3JhbCBpbm5lciBoaWdobGlnaHQgcmltXG4gICAgZy5saW5lU3R5bGUoNDYsIDB4ZmZiMTk5LCAwLjkyKTtcbiAgICB0aGlzLnN0cm9rZVBvaW50cyhnLCB0aGlzLnR1YnVsZVBvaW50cyk7XG4gICAgLy8gRGVlcCB0cmFuc2x1Y2VudCB0ZWFsLWNyZWFtIHBsYXNtYSBsdW1lbiBpbnRlcmlvclxuICAgIGcubGluZVN0eWxlKDM2LCAweDFiM2E0YiwgMC45Nik7XG4gICAgdGhpcy5zdHJva2VQb2ludHMoZywgdGhpcy50dWJ1bGVQb2ludHMpO1xuICAgIC8vIENlbnRlciBnbG9zc3kgbHVtZW4gY2hhbm5lbFxuICAgIGcubGluZVN0eWxlKDE4LCAweDI2NTI2NiwgMC43Mik7XG4gICAgdGhpcy5zdHJva2VQb2ludHMoZywgdGhpcy50dWJ1bGVQb2ludHMpO1xuXG4gICAgLy8gMy4gQ29sbGVjdGluZyBEdWN0IHR1cnF1b2lzZSBhY2NlbnQgcmltICh0ID49IDAuNzYpXG4gICAgY29uc3QgZHVjdFB0cyA9IHRoaXMudHVidWxlUG9pbnRzLnNsaWNlKE1hdGguZmxvb3IodGhpcy50dWJ1bGVQb2ludHMubGVuZ3RoICogdGhpcy5jb2xsZWN0aW5nRHVjdFN0YXJ0VCkpO1xuICAgIGcubGluZVN0eWxlKDU2LCAweDE2NWY2YiwgMC41NSk7XG4gICAgdGhpcy5zdHJva2VQb2ludHMoZywgZHVjdFB0cyk7XG4gICAgZy5saW5lU3R5bGUoNDQsIDB4MmVjNGI2LCAwLjM1KTtcbiAgICB0aGlzLnN0cm9rZVBvaW50cyhnLCBkdWN0UHRzKTtcbiAgICBnLmxpbmVTdHlsZSgzNCwgMHgxNjM5NDgsIDAuOTIpO1xuICAgIHRoaXMuc3Ryb2tlUG9pbnRzKGcsIGR1Y3RQdHMpO1xuICB9XG5cbiAgLyoqXG4gICAqIERyYXdzIGFuaW1hdGVkIHBsYXNtYSBmbG93IHB1bHNlcywgYmxvb2RzdHJlYW0gY29ycHVzY2xlcywgbmFycm93aW5nIGR1Y3QgY29uc3RyaWN0aW9uLFxuICAgKiBhbmQgY29sbGVjdGluZyBkdWN0IEFESCBnbG93LlxuICAgKi9cbiAgcHVibGljIGRyYXdEeW5hbWljRmxvdyhcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgdGltZVNlYzogbnVtYmVyLFxuICAgIGZsb3dNdWx0aXBsaWVyOiBudW1iZXIsXG4gICAgbmFycm93QW1vdW50OiBudW1iZXIsXG4gICAgYWRoT3BlbjogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBBbmltYXRlZCBibG9vZHN0cmVhbSBjb3JwdXNjbGVzIGFsb25nIGNhcGlsbGFyeVxuICAgIGNvbnN0IGJsb29kQ291bnQgPSAxNDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJsb29kQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgdCA9IChpIC8gYmxvb2RDb3VudCArIHRpbWVTZWMgKiAwLjA4KSAlIDE7XG4gICAgICBjb25zdCBwID0gdGhpcy5jYXBpbGxhcnlDdXJ2ZS5nZXRQb2ludEF0KHQpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmI1YTcsIDAuNyk7XG4gICAgICBnLmZpbGxDaXJjbGUocC54LCBwLnksIDQuNSk7XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZWQgcGxhc21hIGZsb3cgZGFzaGVzIGFsb25nIHR1YnVsZVxuICAgIGNvbnN0IGRhc2hDb3VudCA9IDIwO1xuICAgIGNvbnN0IGRhc2hTcGVlZCA9IDAuMDkgKiBmbG93TXVsdGlwbGllcjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGRhc2hDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gKGkgLyBkYXNoQ291bnQgKyB0aW1lU2VjICogZGFzaFNwZWVkKSAlIDE7XG4gICAgICBjb25zdCBzID0gdGhpcy5zYW1wbGVUdWJ1bGUodCk7XG4gICAgICBjb25zdCBpc0R1Y3QgPSB0ID49IHRoaXMuY29sbGVjdGluZ0R1Y3RTdGFydFQ7XG4gICAgICBnLmZpbGxTdHlsZShpc0R1Y3QgJiYgYWRoT3BlbiA/IDB4N2JmMWU2IDogMHg2Y2Q0ZDQsIGlzRHVjdCAmJiBhZGhPcGVuID8gMC42NSA6IDAuMzQpO1xuICAgICAgZy5maWxsQ2lyY2xlKHMueCwgcy55LCBpc0R1Y3QgJiYgYWRoT3BlbiA/IDQuMiA6IDMuMik7XG4gICAgfVxuXG4gICAgLy8gTmFycm93aW5nIER1Y3QgY29uc3RyaWN0aW9uIGVmZmVjdCBkdXJpbmcgVG94aWMgU3VyZ2VzXG4gICAgaWYgKG5hcnJvd0Ftb3VudCA+IDAuMDIpIHtcbiAgICAgIGNvbnN0IHN0YXJ0SWR4ID0gTWF0aC5mbG9vcih0aGlzLnR1YnVsZVBvaW50cy5sZW5ndGggKiB0aGlzLm5hcnJvd1pvbmVTdGFydFQpO1xuICAgICAgY29uc3QgZW5kSWR4ID0gTWF0aC5mbG9vcih0aGlzLnR1YnVsZVBvaW50cy5sZW5ndGggKiB0aGlzLm5hcnJvd1pvbmVFbmRUKTtcbiAgICAgIGNvbnN0IHNlZyA9IHRoaXMudHVidWxlUG9pbnRzLnNsaWNlKHN0YXJ0SWR4LCBlbmRJZHgpO1xuICAgICAgY29uc3QgcGluY2hXaWR0aCA9IDIyICogbmFycm93QW1vdW50O1xuICAgICAgZy5saW5lU3R5bGUoNDgsIDB4YzkzYjViLCAwLjQ1ICogbmFycm93QW1vdW50KTtcbiAgICAgIHRoaXMuc3Ryb2tlUG9pbnRzKGcsIHNlZyk7XG4gICAgICBnLmxpbmVTdHlsZSgzNiAtIHBpbmNoV2lkdGgsIDB4MTkyMzM4LCAwLjg1ICogbmFycm93QW1vdW50KTtcbiAgICAgIHRoaXMuc3Ryb2tlUG9pbnRzKGcsIHNlZyk7XG4gICAgfVxuXG4gICAgLy8gQ29sbGVjdGluZyBEdWN0IEFESCBnbG93IHNoaW1tZXIgd2hlbiBhcXVhcG9yaW5zIGFyZSBvcGVuXG4gICAgaWYgKGFkaE9wZW4pIHtcbiAgICAgIGNvbnN0IGR1Y3RQdHMgPSB0aGlzLnR1YnVsZVBvaW50cy5zbGljZShNYXRoLmZsb29yKHRoaXMudHVidWxlUG9pbnRzLmxlbmd0aCAqIHRoaXMuY29sbGVjdGluZ0R1Y3RTdGFydFQpKTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC4yNSArIDAuMTUgKiBNYXRoLnNpbih0aW1lU2VjICogOCk7XG4gICAgICBnLmxpbmVTdHlsZSg1MCwgMHg1MmYyZTgsIHB1bHNlKTtcbiAgICAgIHRoaXMuc3Ryb2tlUG9pbnRzKGcsIGR1Y3RQdHMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlUG9pbnRzKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgcHRzOiBQaGFzZXIuTWF0aC5WZWN0b3IyW10pOiB2b2lkIHtcbiAgICBpZiAocHRzLmxlbmd0aCA8IDIpIHJldHVybjtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGcubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgfVxuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBHYW1lU2NyZWVuLCBQb3dlcnVwS2luZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25UcmlnZ2VyQWRoOiAoKSA9PiB2b2lkO1xuICBvblVzZVBvd2VydXA6IChraW5kOiBQb3dlcnVwS2luZCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBIdWRVcGRhdGVEYXRhIHtcbiAgc2NyZWVuOiBHYW1lU2NyZWVuO1xuICBoeWRyYXRpb246IG51bWJlcjtcbiAgcHVyaXR5OiBudW1iZXI7XG4gIGFkaDogbnVtYmVyO1xuICBhZGhBY3RpdmU6IGJvb2xlYW47XG4gIHNjb3JlOiBudW1iZXI7XG4gIGhpZ2hTY29yZTogbnVtYmVyO1xuICBudXRyaWVudHNSZWNsYWltZWQ6IG51bWJlcjtcbiAgd2F0ZXJSZWNsYWltZWQ6IG51bWJlcjtcbiAgd2F2ZTogbnVtYmVyO1xuICBtYXhXYXZlczogbnVtYmVyO1xuICB3YXZlTmFtZTogc3RyaW5nO1xuICB0ZW1wQzogbnVtYmVyO1xuICB3YXZlUHJvZ3Jlc3M6IG51bWJlcjtcbiAgaXNIZWF0d2F2ZTogYm9vbGVhbjtcbiAgaXNUb3hpY1N1cmdlOiBib29sZWFuO1xuICBtdXRlZDogYm9vbGVhbjtcbiAgY2hhcmdlczogUmVjb3JkPFBvd2VydXBLaW5kLCBudW1iZXI+O1xuICBhY3RpdmVUaW1lcnM6IFJlY29yZDxQb3dlcnVwS2luZCwgbnVtYmVyPjtcbiAgZmFpbFJlYXNvbj86IHN0cmluZztcbn1cblxuaW50ZXJmYWNlIFBvd2VydXBCdG4ge1xuICBraW5kOiBQb3dlcnVwS2luZDtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgaWNvbjogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYWN0aXZlQmFyOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkT3ZlcmxheSB7XG4gIHByaXZhdGUgc2NlbmU6IFBoYXNlci5TY2VuZTtcbiAgcHJpdmF0ZSBjYjogSHVkQ2FsbGJhY2tzO1xuICBwcml2YXRlIHJvb3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gVG9wIEhVRFxuICBwcml2YXRlIHRvcEdyb3VwOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRvcFBsYXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGh5ZExhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoeWRWYWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh5ZEZpbGw6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgaHlkQmFyQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG5cbiAgcHJpdmF0ZSBwdXJMYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcHVyVmFsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwdXJGaWxsOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHB1ckJhckJnOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuXG4gIHByaXZhdGUgbnV0SWNvbjogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG51dFZhbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcmVWYWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgd2F2ZVZhbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgd2F2ZUJhckJnOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHdhdmVGaWxsOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuXG4gIHByaXZhdGUgbXV0ZUJ0bjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgbXV0ZVR4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gQWxlcnQgQmFubmVyXG4gIHByaXZhdGUgYmFubmVyR3JvdXA6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYmFubmVyQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgYmFubmVyVHh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBiYW5uZXJUaW1lciA9IDA7XG5cbiAgLy8gVHV0b3JpYWwgQ3VlXG4gIHByaXZhdGUgY3VlR3JvdXA6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY3VlQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgY3VlVHh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBCb3R0b20gQWN0aW9uIERvY2tcbiAgcHJpdmF0ZSBkb2NrR3JvdXA6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcG93ZXJ1cEJ0bnM6IFBvd2VydXBCdG5bXSA9IFtdO1xuICBwcml2YXRlIGFkaEJ0bjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBhZGhCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBhZGhCYXJCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBhZGhGaWxsOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGFkaExhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhZGhQY3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFRpdGxlIE92ZXJsYXlcbiAgcHJpdmF0ZSB0aXRsZUdyb3VwOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRpdGxlRGltOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHRpdGxlQ2FyZDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGFydEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcblxuICAvLyBTdW1tYXJ5IE92ZXJsYXkgKEdhbWUgT3ZlciAvIFZpY3RvcnkpXG4gIHByaXZhdGUgc3VtbWFyeUdyb3VwOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHN1bW1hcnlEaW06IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgc3VtbWFyeUNhcmQ6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3VtbWFyeVRpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3VtbWFyeVN1YiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN1bW1hcnlTdGF0cyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlc3RhcnRCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG5cbiAgcHJpdmF0ZSBsYXN0VyA9IDEyODA7XG4gIHByaXZhdGUgbGFzdEggPSA3MjA7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSwgY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5jYiA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMucm9vdCA9IHNjZW5lLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTAwKTtcblxuICAgIC8vIC0tLSBUT1AgSFVEIC0tLVxuICAgIHRoaXMudG9wR3JvdXAgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMudG9wUGxhdGUgPSBzY2VuZS5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgODIwLCA1NiwgMHgwZjIyMzAsIDAuOSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGYyN2E2MSwgMC44NSk7XG5cbiAgICB0aGlzLmh5ZExhYmVsID0gc2NlbmUuYWRkLnRleHQoMCwgMCwgJ0hZRFJBVElPTicsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGEgUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgIGNvbG9yOiAnIzdiZjFlNicsXG4gICAgfSk7XG4gICAgdGhpcy5oeWRWYWwgPSBzY2VuZS5hZGQudGV4dCgwLCAwLCAnODUlJywge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YSBPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgfSk7XG4gICAgdGhpcy5oeWRCYXJCZyA9IHNjZW5lLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTIwLCAxMCwgMHgxNjM4NDcpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuaHlkRmlsbCA9IHNjZW5lLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTAwLCAxMCwgMHgyZWM0YjYpLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5wdXJMYWJlbCA9IHNjZW5lLmFkZC50ZXh0KDAsIDAsICdCTE9PRCBQVVJJVFknLCB7XG4gICAgICBmb250RmFtaWx5OiAnVmFyZWxhIFJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICBjb2xvcjogJyNmZjllODUnLFxuICAgIH0pO1xuICAgIHRoaXMucHVyVmFsID0gc2NlbmUuYWRkLnRleHQoMCwgMCwgJzEwMCUnLCB7XG4gICAgICBmb250RmFtaWx5OiAnTGlsaXRhIE9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICB9KTtcbiAgICB0aGlzLnB1ckJhckJnID0gc2NlbmUuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMjAsIDEwLCAweDNiMWMyNikuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5wdXJGaWxsID0gc2NlbmUuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMjAsIDEwLCAweGZmNzg1YSkuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLm51dEljb24gPSBzY2VuZS5hZGQuaW1hZ2UoMCwgMCwgJ21vbGVjdWxlcycsIDApLnNldERpc3BsYXlTaXplKDQ4LCA0OCk7XG4gICAgdGhpcy5udXRWYWwgPSBzY2VuZS5hZGQudGV4dCgwLCAwLCAnMCBSRUNMQUlNRUQnLCB7XG4gICAgICBmb250RmFtaWx5OiAnVmFyZWxhIFJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBjb2xvcjogJyNmZmQxNjYnLFxuICAgIH0pO1xuICAgIHRoaXMuc2NvcmVWYWwgPSBzY2VuZS5hZGQudGV4dCgwLCAwLCAnU0NPUkUgMCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGEgT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgIH0pO1xuXG4gICAgdGhpcy53YXZlVmFsID0gc2NlbmUuYWRkLnRleHQoMCwgMCwgJ1cxLzUgXHUyMDIyIDMyXHUwMEIwQycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGEgT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBjb2xvcjogJyNmZmUzYTMnLFxuICAgIH0pO1xuICAgIHRoaXMud2F2ZUJhckJnID0gc2NlbmUuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMTAsIDgsIDB4MWEzNTQ1KS5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLndhdmVGaWxsID0gc2NlbmUuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMCwgOCwgMHhmZmQxNjYpLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy50b3BHcm91cC5hZGQoW1xuICAgICAgdGhpcy50b3BQbGF0ZSxcbiAgICAgIHRoaXMuaHlkTGFiZWwsXG4gICAgICB0aGlzLmh5ZFZhbCxcbiAgICAgIHRoaXMuaHlkQmFyQmcsXG4gICAgICB0aGlzLmh5ZEZpbGwsXG4gICAgICB0aGlzLnB1ckxhYmVsLFxuICAgICAgdGhpcy5wdXJWYWwsXG4gICAgICB0aGlzLnB1ckJhckJnLFxuICAgICAgdGhpcy5wdXJGaWxsLFxuICAgICAgdGhpcy5udXRJY29uLFxuICAgICAgdGhpcy5udXRWYWwsXG4gICAgICB0aGlzLnNjb3JlVmFsLFxuICAgICAgdGhpcy53YXZlVmFsLFxuICAgICAgdGhpcy53YXZlQmFyQmcsXG4gICAgICB0aGlzLndhdmVGaWxsLFxuICAgIF0pO1xuXG4gICAgLy8gTXV0ZSBidXR0b24gKGFsd2F5cyBhY2Nlc3NpYmxlIHRvcC1yaWdodClcbiAgICB0aGlzLm11dGVCdG4gPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMubXV0ZUJnID0gc2NlbmUuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDQ2LCA0NiwgMHgxMzJiM2MsIDAuOTIpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHg3YmYxZTYsIDAuNzUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZVR4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NGWCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YSBPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyM3YmYxZTYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm11dGVCdG4uYWRkKFt0aGlzLm11dGVCZywgdGhpcy5tdXRlVHh0XSk7XG4gICAgdGhpcy5tdXRlQmcub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBfeDogbnVtYmVyLCBfeTogbnVtYmVyLCBldjogUGhhc2VyLlR5cGVzLklucHV0LkV2ZW50RGF0YSkgPT4ge1xuICAgICAgZXYuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLmNiLm9uVG9nZ2xlTXV0ZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gLS0tIEFMRVJUIEJBTk5FUiAtLS1cbiAgICB0aGlzLmJhbm5lckdyb3VwID0gc2NlbmUuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmJhbm5lckJnID0gc2NlbmUuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDQ0MCwgMzYsIDB4M2IxMjI0LCAwLjk0KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZmZkMTY2LCAwLjk1KTtcbiAgICB0aGlzLmJhbm5lclR4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YSBPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY2ZDYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmJhbm5lckdyb3VwLmFkZChbdGhpcy5iYW5uZXJCZywgdGhpcy5iYW5uZXJUeHRdKTtcblxuICAgIC8vIC0tLSBUVVRPUklBTCBDVUUgLS0tXG4gICAgdGhpcy5jdWVHcm91cCA9IHNjZW5lLmFkZC5jb250YWluZXIoMCwgMCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5jdWVCZyA9IHNjZW5lLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA1MjAsIDMwLCAweDEwMjczNiwgMC44NSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4MmVjNGI2LCAwLjcpO1xuICAgIHRoaXMuY3VlVHh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnVGFwL0RyYWcgcHVtcHMgb3IgZ29sZCBudXRyaWVudHMgXHUyMDIyIFRhcCBBREggdG8gcmVjbGFpbSB3YXRlciEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGEgUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNlNmY5ZjcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmN1ZUdyb3VwLmFkZChbdGhpcy5jdWVCZywgdGhpcy5jdWVUeHRdKTtcblxuICAgIC8vIC0tLSBCT1RUT00gQUNUSU9OIERPQ0sgLS0tXG4gICAgdGhpcy5kb2NrR3JvdXAgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IHBvd2VydXBEZWZzOiB7IGtpbmQ6IFBvd2VydXBLaW5kOyBmcmFtZTogbnVtYmVyOyB0aXRsZTogc3RyaW5nOyBrZXk6IHN0cmluZyB9W10gPSBbXG4gICAgICB7IGtpbmQ6ICd0dXJibycsIGZyYW1lOiAwLCB0aXRsZTogJ1RVUkJPJywga2V5OiAnMScgfSxcbiAgICAgIHsga2luZDogJ21hZ25ldCcsIGZyYW1lOiAxLCB0aXRsZTogJ01BR05FVCcsIGtleTogJzInIH0sXG4gICAgICB7IGtpbmQ6ICdhdXRvaW5qZWN0b3InLCBmcmFtZTogMiwgdGl0bGU6ICdBVVRPLUFESCcsIGtleTogJzMnIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgZGVmIG9mIHBvd2VydXBEZWZzKSB7XG4gICAgICBjb25zdCBjID0gc2NlbmUuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICAgIGNvbnN0IGJnID0gc2NlbmUuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTI2LCA1NCwgMHgxMzJjM2QsIDAuOTIpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGYyN2E2MSwgMC44NSlcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNvbnN0IGljb24gPSBzY2VuZS5hZGQuaW1hZ2UoLTM4LCAwLCAncG93ZXJ1cHMnLCBkZWYuZnJhbWUpLnNldERpc3BsYXlTaXplKDY2LCA2Nik7XG4gICAgICBjb25zdCBsYWJlbCA9IHNjZW5lLmFkZFxuICAgICAgICAudGV4dCgtMTQsIC05LCBkZWYudGl0bGUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhIE9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmYzZTInLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgICBjb25zdCBiYWRnZSA9IHNjZW5lLmFkZFxuICAgICAgICAudGV4dCgtMTQsIDEwLCBgeDEgWyR7ZGVmLmtleX1dYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGEgUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgICAgY29uc3QgYWN0aXZlQmFyID0gc2NlbmUuYWRkLnJlY3RhbmdsZSgtNjAsIDI0LCAwLCA0LCAweDdiZjFlNikuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgICBjLmFkZChbYmcsIGljb24sIGxhYmVsLCBiYWRnZSwgYWN0aXZlQmFyXSk7XG4gICAgICBiZy5vbigncG9pbnRlcmRvd24nLCAoX3A6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBfeDogbnVtYmVyLCBfeTogbnVtYmVyLCBldjogUGhhc2VyLlR5cGVzLklucHV0LkV2ZW50RGF0YSkgPT4ge1xuICAgICAgICBldi5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgdGhpcy5jYi5vblVzZVBvd2VydXAoZGVmLmtpbmQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmRvY2tHcm91cC5hZGQoYyk7XG4gICAgICB0aGlzLnBvd2VydXBCdG5zLnB1c2goeyBraW5kOiBkZWYua2luZCwgY29udGFpbmVyOiBjLCBiZywgaWNvbiwgbGFiZWwsIGJhZGdlLCBhY3RpdmVCYXIgfSk7XG4gICAgfVxuXG4gICAgLy8gQURIIEhvcm1vbmUgQnV0dG9uXG4gICAgdGhpcy5hZGhCdG4gPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuYWRoQmcgPSBzY2VuZS5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTg2LCA1NiwgMHgxMDRjNTYsIDAuOTYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMi41LCAweDdiZjFlNiwgMC45NSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5hZGhMYWJlbCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgLTExLCAnSU5KRUNUIEFESCBbU1BBQ0VdJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhIE9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYWRoQmFyQmcgPSBzY2VuZS5hZGQucmVjdGFuZ2xlKC03NiwgMTEsIDExNiwgMTEsIDB4MGEyOTMzKS5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmFkaEZpbGwgPSBzY2VuZS5hZGQucmVjdGFuZ2xlKC03NiwgMTEsIDExNiwgMTEsIDB4NGVmMmU2KS5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmFkaFBjdCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoNDYsIDExLCAnMTAwJScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYSBSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2I5ZmZmOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuYWRoQnRuLmFkZChbdGhpcy5hZGhCZywgdGhpcy5hZGhMYWJlbCwgdGhpcy5hZGhCYXJCZywgdGhpcy5hZGhGaWxsLCB0aGlzLmFkaFBjdF0pO1xuICAgIHRoaXMuYWRoQmcub24oJ3BvaW50ZXJkb3duJywgKF9wOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX3g6IG51bWJlciwgX3k6IG51bWJlciwgZXY6IFBoYXNlci5UeXBlcy5JbnB1dC5FdmVudERhdGEpID0+IHtcbiAgICAgIGV2LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5jYi5vblRyaWdnZXJBZGgoKTtcbiAgICB9KTtcbiAgICB0aGlzLmRvY2tHcm91cC5hZGQodGhpcy5hZGhCdG4pO1xuXG4gICAgLy8gLS0tIFRJVExFIE9WRVJMQVkgLS0tXG4gICAgdGhpcy50aXRsZUdyb3VwID0gc2NlbmUuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnRpdGxlRGltID0gc2NlbmUuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMjgwLCA3MjAsIDB4MDkxNjIwLCAwLjU1KS5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIHRoaXMudGl0bGVDYXJkID0gdGhpcy5idWlsZFRpdGxlQ2FyZCgpO1xuICAgIHRoaXMudGl0bGVHcm91cC5hZGQoW3RoaXMudGl0bGVEaW0sIHRoaXMudGl0bGVDYXJkXSk7XG5cbiAgICAvLyAtLS0gU1VNTUFSWSBPVkVSTEFZIC0tLVxuICAgIHRoaXMuc3VtbWFyeUdyb3VwID0gc2NlbmUuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN1bW1hcnlEaW0gPSBzY2VuZS5hZGQucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDcyMCwgMHgwOTE2MjAsIDAuNjgpLnNldEludGVyYWN0aXZlKCk7XG4gICAgdGhpcy5zdW1tYXJ5Q2FyZCA9IHRoaXMuYnVpbGRTdW1tYXJ5Q2FyZCgpO1xuICAgIHRoaXMuc3VtbWFyeUdyb3VwLmFkZChbdGhpcy5zdW1tYXJ5RGltLCB0aGlzLnN1bW1hcnlDYXJkXSk7XG5cbiAgICB0aGlzLnJvb3QuYWRkKFtcbiAgICAgIHRoaXMudG9wR3JvdXAsXG4gICAgICB0aGlzLmJhbm5lckdyb3VwLFxuICAgICAgdGhpcy5jdWVHcm91cCxcbiAgICAgIHRoaXMuZG9ja0dyb3VwLFxuICAgICAgdGhpcy5tdXRlQnRuLFxuICAgICAgdGhpcy50aXRsZUdyb3VwLFxuICAgICAgdGhpcy5zdW1tYXJ5R3JvdXAsXG4gICAgXSk7XG4gICAgdGhpcy5yb290LnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUaXRsZUNhcmQoKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYyA9IHRoaXMuc2NlbmUuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBwYW5lbCA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDYyMCwgMzU1LCAweDEwMjQzMywgMC45NClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGYyN2E2MSwgMC45NSk7XG4gICAgY29uc3QgYWNjZW50ID0gdGhpcy5zY2VuZS5hZGQucmVjdGFuZ2xlKDAsIC0xNzMsIDU2MCwgNSwgMHhmZmQxNjYsIDAuOTUpO1xuXG4gICAgY29uc3QgYmFkZ2UgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgLTE0MiwgJ0tJRE5FWSBGSUxUUkFUSU9OIFBMQU5UIFx1MjAyMiBERVNFUlQgSElLRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYSBSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzdiZjFlNicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgLTEwNCwgJ05FUEhST04gRkxPVyBRVUVTVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YSBPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzQ0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmQxNjYnLFxuICAgICAgICBzdHJva2U6ICcjMjQxNDFkJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGRlc2MgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIC01NixcbiAgICAgICAgJ1JlY2xhaW0gdml0YWwgbnV0cmllbnRzICYgd2F0ZXIgZHVyaW5nIGEgaG90IGRlc2VydCBoaWtlIHdoaWxlIGZsdXNoaW5nIHRveGljIHVyZWEhJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGEgUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6ICcjZjdlN2RiJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDU0MCB9LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyA0LW1vbGVjdWxlIHZpc3VhbCBsZWdlbmRcbiAgICBjb25zdCBsZWdlbmRJdGVtcyA9IFtcbiAgICAgIHsgZnJhbWU6IDAsIG5hbWU6ICdHbHVjb3NlJywgdGlwOiAnUmVjbGFpbSAoUHVtcCknLCBjb2xvcjogJyNmZmQxNjYnIH0sXG4gICAgICB7IGZyYW1lOiAxLCBuYW1lOiAnQW1pbm8gQWNpZCcsIHRpcDogJ1JlY2xhaW0gKFB1bXApJywgY29sb3I6ICcjZmZhYjY2JyB9LFxuICAgICAgeyBmcmFtZTogMiwgbmFtZTogJ1dhdGVyIEhcdTIwODJPJywgdGlwOiAnU2F2ZSB2aWEgQURIJywgY29sb3I6ICcjN2JmMWU2JyB9LFxuICAgICAgeyBmcmFtZTogMywgbmFtZTogJ1RveGljIFVyZWEnLCB0aXA6ICdGbHVzaCBPdXQhJywgY29sb3I6ICcjZTg3OWM4JyB9LFxuICAgIF07XG4gICAgY29uc3QgbGVnZW5kTm9kZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10gPSBbXTtcbiAgICBsZWdlbmRJdGVtcy5mb3JFYWNoKChpdGVtLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGx4ID0gLTIxMCArIGlkeCAqIDE0MDtcbiAgICAgIGNvbnN0IGx5ID0gMTY7XG4gICAgICBjb25zdCBib3ggPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKGx4LCBseSwgMTI4LCA5NCwgMHgxNjM0NDcsIDAuOTIpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4MmVjNGI2LCAwLjQ1KTtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuc2NlbmUuYWRkLmltYWdlKGx4LCBseSAtIDI0LCAnbW9sZWN1bGVzJywgaXRlbS5mcmFtZSkuc2V0RGlzcGxheVNpemUoNjQsIDY0KTtcbiAgICAgIGNvbnN0IG5tID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgICAgLnRleHQobHgsIGx5ICsgMTcsIGl0ZW0ubmFtZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGEgT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiBpdGVtLmNvbG9yLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjb25zdCB0cCA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAgIC50ZXh0KGx4LCBseSArIDM0LCBpdGVtLnRpcCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGEgUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6ICcjZDllZmYyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgbGVnZW5kTm9kZXMucHVzaChib3gsIGltZywgbm0sIHRwKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzO1xuICAgIGNvbnN0IGN0cmxMaW5lID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICA4MixcbiAgICAgICAgaXNUb3VjaFxuICAgICAgICAgID8gJ1RhcCBwdW1wcyB0byBzaGllbGQgYWNpZCBcdTIwMjIgVGFwIGxlYWt5IHZhbHZlcyB0byBzZWFsIFx1MjAyMiBUYXAgQURIIGZvciB3YXRlcidcbiAgICAgICAgICA6ICdDbGljay9EcmFnIHB1bXBzICYgbnV0cmllbnRzIFx1MjAyMiBDbGljayBsZWFreSB2YWx2ZXMgdG8gc2VhbCBcdTIwMjIgU1BBQ0UgZm9yIEFESCcsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhIFJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEyLjVweCcsXG4gICAgICAgICAgY29sb3I6ICcjYjdkY2UwJyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5zdGFydEJ0bkJnID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMTM0LCAyNDAsIDUyLCAweGYyN2E2MSwgMSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGZmZDE2NiwgMSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29uc3Qgc3RhcnRUeHQgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMTM0LCAnU1RBUlQgSElLRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YSBPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjM2ExNjFkJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc3RhcnRCdG5CZy5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB0aGlzLnN0YXJ0QnRuQmcuc2V0RmlsbFN0eWxlKDB4ZmY4ZTcyKSk7XG4gICAgdGhpcy5zdGFydEJ0bkJnLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gdGhpcy5zdGFydEJ0bkJnLnNldEZpbGxTdHlsZSgweGYyN2E2MSkpO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5vbigncG9pbnRlcmRvd24nLCAoX3A6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBfeDogbnVtYmVyLCBfeTogbnVtYmVyLCBldjogUGhhc2VyLlR5cGVzLklucHV0LkV2ZW50RGF0YSkgPT4ge1xuICAgICAgZXYuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLmNiLm9uU3RhcnQoKTtcbiAgICB9KTtcblxuICAgIGMuYWRkKFtwYW5lbCwgYWNjZW50LCBiYWRnZSwgdGl0bGUsIGRlc2MsIC4uLmxlZ2VuZE5vZGVzLCBjdHJsTGluZSwgdGhpcy5zdGFydEJ0bkJnLCBzdGFydFR4dF0pO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFN1bW1hcnlDYXJkKCk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLnNjZW5lLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgcGFuZWwgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA1MjAsIDMxMCwgMHgxMDI0MzMsIDAuOTYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHg3YmYxZTYsIDAuOTUpO1xuXG4gICAgdGhpcy5zdW1tYXJ5VGl0bGUgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgLTEwOCwgJ0hPTUVPU1RBU0lTIFJFU1RPUkVEIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YSBPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzM0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmQxNjYnLFxuICAgICAgICBzdHJva2U6ICcjMjQxNDFkJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc3VtbWFyeVN1YiA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAtNjgsICdBbGwgNSBEZXNlcnQgSGlrZSB3YXZlcyBjb21wbGV0ZWQhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhIFJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjN2JmMWU2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN1bW1hcnlTdGF0cyA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCA4LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhIFJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZjVlY2U0JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogOCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnJlc3RhcnRCdG5CZyA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDEwOCwgMjI0LCA1MCwgMHgyZWM0YjYsIDEpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhmZmQxNjYsIDEpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGNvbnN0IHJlc3RhcnRUeHQgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMTA4LCAnUExBWSBBR0FJTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YSBPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyMwYjI1MzAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMucmVzdGFydEJ0bkJnLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHRoaXMucmVzdGFydEJ0bkJnLnNldEZpbGxTdHlsZSgweDUyZGZkMikpO1xuICAgIHRoaXMucmVzdGFydEJ0bkJnLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gdGhpcy5yZXN0YXJ0QnRuQmcuc2V0RmlsbFN0eWxlKDB4MmVjNGI2KSk7XG4gICAgdGhpcy5yZXN0YXJ0QnRuQmcub24oJ3BvaW50ZXJkb3duJywgKF9wOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX3g6IG51bWJlciwgX3k6IG51bWJlciwgZXY6IFBoYXNlci5UeXBlcy5JbnB1dC5FdmVudERhdGEpID0+IHtcbiAgICAgIGV2LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5jYi5vblJlc3RhcnQoKTtcbiAgICB9KTtcblxuICAgIGMuYWRkKFtwYW5lbCwgdGhpcy5zdW1tYXJ5VGl0bGUsIHRoaXMuc3VtbWFyeVN1YiwgdGhpcy5zdW1tYXJ5U3RhdHMsIHRoaXMucmVzdGFydEJ0bkJnLCByZXN0YXJ0VHh0XSk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwdWJsaWMgZ2V0Um9vdCgpOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICByZXR1cm4gdGhpcy5yb290O1xuICB9XG5cbiAgcHVibGljIHNob3dCYW5uZXIobWVzc2FnZTogc3RyaW5nLCBjb2xvckhleCA9IDB4M2IxMjI0LCBib3JkZXJIZXggPSAweGZmZDE2NiwgZHVyYXRpb25TZWMgPSAzLjIpOiB2b2lkIHtcbiAgICB0aGlzLmJhbm5lclR4dC5zZXRUZXh0KG1lc3NhZ2UpO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgzMjAsIE1hdGgubWluKHRoaXMubGFzdFcgLSA0MCwgdGhpcy5iYW5uZXJUeHQud2lkdGggKyA0NCkpO1xuICAgIHRoaXMuYmFubmVyQmcuc2V0U2l6ZSh3LCAzNCkuc2V0RmlsbFN0eWxlKGNvbG9ySGV4LCAwLjk0KS5zZXRTdHJva2VTdHlsZSgyLCBib3JkZXJIZXgsIDAuOTUpO1xuICAgIHRoaXMuYmFubmVyR3JvdXAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLmJhbm5lclRpbWVyID0gZHVyYXRpb25TZWM7XG4gIH1cblxuICBwdWJsaWMgc2hvd0N1ZSh2aXNpYmxlOiBib29sZWFuLCB0ZXh0Pzogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRleHQpIHtcbiAgICAgIHRoaXMuY3VlVHh0LnNldFRleHQodGV4dCk7XG4gICAgICBjb25zdCB3ID0gTWF0aC5taW4odGhpcy5sYXN0VyAtIDQwLCB0aGlzLmN1ZVR4dC53aWR0aCArIDMyKTtcbiAgICAgIHRoaXMuY3VlQmcuc2V0U2l6ZSh3LCAyOCk7XG4gICAgfVxuICAgIHRoaXMuY3VlR3JvdXAuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgfVxuXG4gIHB1YmxpYyBsYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RXID0gd2lkdGg7XG4gICAgdGhpcy5sYXN0SCA9IGhlaWdodDtcblxuICAgIGNvbnN0IGNvbXBhY3QgPSB3aWR0aCA8IDg2MCB8fCBoZWlnaHQgPCA0NTA7XG4gICAgY29uc3QgaHVkU2NhbGUgPSBjb21wYWN0ID8gTWF0aC5taW4oMSwgKHdpZHRoIC0gOTYpIC8gNzYwKSA6IDE7XG5cbiAgICAvLyBUb3AgSFVEIGNlbnRlcmVkLCBzaGlmdGVkIHNsaWdodGx5IHJpZ2h0IG9uIGNvbXBhY3QgcGhvbmVzIHRvIGNsZWFyIGhvc3QgdG9wLWxlZnQgUGxheSBtZW51XG4gICAgY29uc3QgdG9wUGxhdGVXID0gTWF0aC5taW4od2lkdGggLSAoY29tcGFjdCA/IDExNiA6IDEyNCksIDc4MCk7XG4gICAgY29uc3QgdG9wQ2VudGVyWCA9IGNvbXBhY3QgPyB3aWR0aCAqIDAuNSArIDggOiB3aWR0aCAqIDAuNSAtIDEyO1xuICAgIGNvbnN0IHRvcFkgPSBjb21wYWN0ID8gMzAgOiAzODtcblxuICAgIHRoaXMudG9wR3JvdXAuc2V0UG9zaXRpb24odG9wQ2VudGVyWCwgdG9wWSk7XG4gICAgdGhpcy50b3BHcm91cC5zZXRTY2FsZShodWRTY2FsZSk7XG5cbiAgICBjb25zdCBwbGF0ZVcgPSBNYXRoLm1heCg2NjAsIHRvcFBsYXRlVyAvIGh1ZFNjYWxlKTtcbiAgICB0aGlzLnRvcFBsYXRlLnNldFNpemUocGxhdGVXLCA1NCk7XG5cbiAgICAvLyA0IGNsZWFuIGNvbHVtbnMgaW5zaWRlIHRvcFBsYXRlXG4gICAgY29uc3QgbGVmdEVkZ2UgPSAtcGxhdGVXIC8gMiArIDE4O1xuICAgIGNvbnN0IGNvbFcgPSAocGxhdGVXIC0gMzYpIC8gNDtcblxuICAgIC8vIENvbCAwOiBIeWRyYXRpb25cbiAgICBjb25zdCBjMCA9IGxlZnRFZGdlO1xuICAgIHRoaXMuaHlkTGFiZWwuc2V0UG9zaXRpb24oYzAsIC0xOCk7XG4gICAgdGhpcy5oeWRWYWwuc2V0UG9zaXRpb24oYzAgKyBjb2xXIC0gNDgsIC0yMCk7XG4gICAgdGhpcy5oeWRCYXJCZy5zZXRQb3NpdGlvbihjMCwgOCkuc2V0U2l6ZShjb2xXIC0gMTgsIDEwKTtcbiAgICB0aGlzLmh5ZEZpbGwuc2V0UG9zaXRpb24oYzAsIDgpO1xuXG4gICAgLy8gQ29sIDE6IFB1cml0eVxuICAgIGNvbnN0IGMxID0gbGVmdEVkZ2UgKyBjb2xXO1xuICAgIHRoaXMucHVyTGFiZWwuc2V0UG9zaXRpb24oYzEsIC0xOCk7XG4gICAgdGhpcy5wdXJWYWwuc2V0UG9zaXRpb24oYzEgKyBjb2xXIC0gNTQsIC0yMCk7XG4gICAgdGhpcy5wdXJCYXJCZy5zZXRQb3NpdGlvbihjMSwgOCkuc2V0U2l6ZShjb2xXIC0gMTgsIDEwKTtcbiAgICB0aGlzLnB1ckZpbGwuc2V0UG9zaXRpb24oYzEsIDgpO1xuXG4gICAgLy8gQ29sIDI6IE51dHJpZW50cyAmIFNjb3JlXG4gICAgY29uc3QgYzIgPSBsZWZ0RWRnZSArIGNvbFcgKiAyICsgNjtcbiAgICB0aGlzLm51dEljb24uc2V0UG9zaXRpb24oYzIgKyAxMiwgMCk7XG4gICAgdGhpcy5zY29yZVZhbC5zZXRQb3NpdGlvbihjMiArIDMwLCAtMTgpO1xuICAgIHRoaXMubnV0VmFsLnNldFBvc2l0aW9uKGMyICsgMzAsIDMpO1xuXG4gICAgLy8gQ29sIDM6IFdhdmUgJiBUZW1wXG4gICAgY29uc3QgYzMgPSBsZWZ0RWRnZSArIGNvbFcgKiAzICsgNDtcbiAgICB0aGlzLndhdmVWYWwuc2V0UG9zaXRpb24oYzMsIC0xOCk7XG4gICAgdGhpcy53YXZlQmFyQmcuc2V0UG9zaXRpb24oYzMsIDgpLnNldFNpemUoY29sVyAtIDE4LCA4KTtcbiAgICB0aGlzLndhdmVGaWxsLnNldFBvc2l0aW9uKGMzLCA4KTtcblxuICAgIC8vIE11dGUgYnV0dG9uIHRvcC1yaWdodFxuICAgIHRoaXMubXV0ZUJ0bi5zZXRQb3NpdGlvbih3aWR0aCAtIDM0LCB0b3BZKTtcbiAgICB0aGlzLm11dGVCdG4uc2V0U2NhbGUoY29tcGFjdCA/IDAuODggOiAxKTtcblxuICAgIC8vIEFsZXJ0IEJhbm5lciBiZWxvdyB0b3AgYmFyXG4gICAgdGhpcy5iYW5uZXJHcm91cC5zZXRQb3NpdGlvbih3aWR0aCAvIDIsIHRvcFkgKyAoY29tcGFjdCA/IDQyIDogNTApKTtcbiAgICB0aGlzLmJhbm5lckdyb3VwLnNldFNjYWxlKGNvbXBhY3QgPyAwLjg1IDogMSk7XG5cbiAgICAvLyBNaWNyby1jdWUganVzdCBhYm92ZSBib3R0b20gZG9ja1xuICAgIHRoaXMuY3VlR3JvdXAuc2V0UG9zaXRpb24od2lkdGggLyAyLCBoZWlnaHQgLSAoY29tcGFjdCA/IDc0IDogOTIpKTtcbiAgICB0aGlzLmN1ZUdyb3VwLnNldFNjYWxlKGNvbXBhY3QgPyAwLjgyIDogMSk7XG5cbiAgICAvLyBCb3R0b20gQWN0aW9uIERvY2tcbiAgICBjb25zdCBkb2NrU2NhbGUgPSBjb21wYWN0ID8gTWF0aC5taW4oMC44OCwgKHdpZHRoIC0gMjgpIC8gNjIwKSA6IDE7XG4gICAgdGhpcy5kb2NrR3JvdXAuc2V0UG9zaXRpb24od2lkdGggLyAyLCBoZWlnaHQgLSAoY29tcGFjdCA/IDM0IDogNDIpKTtcbiAgICB0aGlzLmRvY2tHcm91cC5zZXRTY2FsZShkb2NrU2NhbGUpO1xuXG4gICAgLy8gTGF5b3V0IDMgcG93ZXJ1cHMgKyBBREggYnV0dG9uIGhvcml6b250YWxseSBpbiBkb2NrXG4gICAgY29uc3QgdG90YWxEb2NrVyA9IDMgKiAxMzQgKyAxOTY7XG4gICAgY29uc3Qgc3RhcnRYID0gLXRvdGFsRG9ja1cgLyAyO1xuICAgIHRoaXMucG93ZXJ1cEJ0bnMuZm9yRWFjaCgoYnRuLCBpKSA9PiB7XG4gICAgICBidG4uY29udGFpbmVyLnNldFBvc2l0aW9uKHN0YXJ0WCArIDYzICsgaSAqIDEzNCwgMCk7XG4gICAgfSk7XG4gICAgdGhpcy5hZGhCdG4uc2V0UG9zaXRpb24oc3RhcnRYICsgMyAqIDEzNCArIDk4LCAwKTtcblxuICAgIC8vIFRpdGxlICYgU3VtbWFyeSBPdmVybGF5c1xuICAgIHRoaXMudGl0bGVEaW0uc2V0UG9zaXRpb24od2lkdGggLyAyLCBoZWlnaHQgLyAyKS5zZXRTaXplKHdpZHRoLCBoZWlnaHQpO1xuICAgIGNvbnN0IGNhcmRTY2FsZSA9IE1hdGgubWluKDEsICh3aWR0aCAtIDM2KSAvIDY0MCwgKGhlaWdodCAtIDMyKSAvIDM4MCk7XG4gICAgdGhpcy50aXRsZUNhcmQuc2V0UG9zaXRpb24od2lkdGggLyAyLCBoZWlnaHQgLyAyKS5zZXRTY2FsZShjYXJkU2NhbGUpO1xuXG4gICAgdGhpcy5zdW1tYXJ5RGltLnNldFBvc2l0aW9uKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMikuc2V0U2l6ZSh3aWR0aCwgaGVpZ2h0KTtcbiAgICBjb25zdCBzdW1TY2FsZSA9IE1hdGgubWluKDEsICh3aWR0aCAtIDM2KSAvIDU0MCwgKGhlaWdodCAtIDMyKSAvIDM0MCk7XG4gICAgdGhpcy5zdW1tYXJ5Q2FyZC5zZXRQb3NpdGlvbih3aWR0aCAvIDIsIGhlaWdodCAvIDIpLnNldFNjYWxlKHN1bVNjYWxlKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZGF0YTogSHVkVXBkYXRlRGF0YSwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGlzUGxheWluZyA9IGRhdGEuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy50b3BHcm91cC5zZXRWaXNpYmxlKGlzUGxheWluZyk7XG4gICAgdGhpcy5kb2NrR3JvdXAuc2V0VmlzaWJsZShpc1BsYXlpbmcpO1xuICAgIHRoaXMudGl0bGVHcm91cC5zZXRWaXNpYmxlKGRhdGEuc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICB0aGlzLnN1bW1hcnlHcm91cC5zZXRWaXNpYmxlKGRhdGEuc2NyZWVuID09PSAnZ2FtZW92ZXInIHx8IGRhdGEuc2NyZWVuID09PSAndmljdG9yeScpO1xuXG4gICAgaWYgKHRoaXMuYmFubmVyVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmJhbm5lclRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuYmFubmVyVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmJhbm5lckdyb3VwLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoIWlzUGxheWluZykge1xuICAgICAgdGhpcy5iYW5uZXJHcm91cC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuY3VlR3JvdXAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gTXV0ZSBidXR0b24gYXBwZWFyYW5jZVxuICAgIHRoaXMubXV0ZVR4dC5zZXRUZXh0KGRhdGEubXV0ZWQgPyAnT0ZGJyA6ICdTRlgnKTtcbiAgICB0aGlzLm11dGVUeHQuc2V0Q29sb3IoZGF0YS5tdXRlZCA/ICcjZmY4YjhiJyA6ICcjN2JmMWU2Jyk7XG4gICAgdGhpcy5tdXRlQmcuc2V0U3Ryb2tlU3R5bGUoMiwgZGF0YS5tdXRlZCA/IDB4ZmY3ODVhIDogMHg3YmYxZTYsIDAuOCk7XG5cbiAgICAvLyBUb3AgSFVEIG1ldGVyc1xuICAgIGNvbnN0IGh5ZFBjdCA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguQ2xhbXAoZGF0YS5oeWRyYXRpb24sIDAsIDEwMCkpO1xuICAgIHRoaXMuaHlkVmFsLnNldFRleHQoYCR7aHlkUGN0fSVgKTtcbiAgICB0aGlzLmh5ZEZpbGwud2lkdGggPSAodGhpcy5oeWRCYXJCZy53aWR0aCAqIGh5ZFBjdCkgLyAxMDA7XG4gICAgdGhpcy5oeWRGaWxsLnNldEZpbGxTdHlsZShoeWRQY3QgPCAzMCA/IDB4ZmY1YTVmIDogZGF0YS5pc0hlYXR3YXZlID8gMHg1MmYyZTggOiAweDJlYzRiNik7XG5cbiAgICBjb25zdCBwdXJQY3QgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKGRhdGEucHVyaXR5LCAwLCAxMDApKTtcbiAgICB0aGlzLnB1clZhbC5zZXRUZXh0KGAke3B1clBjdH0lYCk7XG4gICAgdGhpcy5wdXJGaWxsLndpZHRoID0gKHRoaXMucHVyQmFyQmcud2lkdGggKiBwdXJQY3QpIC8gMTAwO1xuICAgIHRoaXMucHVyRmlsbC5zZXRGaWxsU3R5bGUocHVyUGN0IDwgMzUgPyAweGQ5NDZlZiA6IDB4ZmY3ODVhKTtcblxuICAgIHRoaXMuc2NvcmVWYWwuc2V0VGV4dChgU0NPUkUgJHtkYXRhLnNjb3JlfWApO1xuICAgIHRoaXMubnV0VmFsLnNldFRleHQoYCR7ZGF0YS5udXRyaWVudHNSZWNsYWltZWR9IFJFQ0xBSU1FRGApO1xuXG4gICAgdGhpcy53YXZlVmFsLnNldFRleHQoYFcke2RhdGEud2F2ZX0vJHtkYXRhLm1heFdhdmVzfSBcdTIwMjIgJHtkYXRhLnRlbXBDfVx1MDBCMENgKTtcbiAgICB0aGlzLndhdmVGaWxsLndpZHRoID0gdGhpcy53YXZlQmFyQmcud2lkdGggKiBQaGFzZXIuTWF0aC5DbGFtcChkYXRhLndhdmVQcm9ncmVzcywgMCwgMSk7XG5cbiAgICAvLyBQb3dlci11cCBidXR0b25zXG4gICAgY29uc3Qga2V5czogUmVjb3JkPFBvd2VydXBLaW5kLCBzdHJpbmc+ID0geyB0dXJibzogJzEnLCBtYWduZXQ6ICcyJywgYXV0b2luamVjdG9yOiAnMycgfTtcbiAgICBjb25zdCBtYXhEdXI6IFJlY29yZDxQb3dlcnVwS2luZCwgbnVtYmVyPiA9IHsgdHVyYm86IDYsIG1hZ25ldDogNiwgYXV0b2luamVjdG9yOiAxMCB9O1xuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMucG93ZXJ1cEJ0bnMpIHtcbiAgICAgIGNvbnN0IGNoYXJnZXMgPSBkYXRhLmNoYXJnZXNbYnRuLmtpbmRdO1xuICAgICAgY29uc3QgYWN0aXZlID0gZGF0YS5hY3RpdmVUaW1lcnNbYnRuLmtpbmRdO1xuICAgICAgYnRuLmJhZGdlLnNldFRleHQoYWN0aXZlID4gMCA/IGAke2FjdGl2ZS50b0ZpeGVkKDEpfXMgQUNUSVZFYCA6IGB4JHtjaGFyZ2VzfSBbJHtrZXlzW2J0bi5raW5kXX1dYCk7XG4gICAgICBidG4uYmFkZ2Uuc2V0Q29sb3IoYWN0aXZlID4gMCA/ICcjN2JmMWU2JyA6IGNoYXJnZXMgPiAwID8gJyNmZmQxNjYnIDogJyM3ZTk5YTYnKTtcbiAgICAgIGJ0bi5iZy5zZXRGaWxsU3R5bGUoYWN0aXZlID4gMCA/IDB4MWE1NDVlIDogY2hhcmdlcyA+IDAgPyAweDEzMmMzZCA6IDB4MGQxZDI5LCAwLjk0KTtcbiAgICAgIGJ0bi5iZy5zZXRTdHJva2VTdHlsZSgyLCBhY3RpdmUgPiAwID8gMHg3YmYxZTYgOiBjaGFyZ2VzID4gMCA/IDB4ZjI3YTYxIDogMHgzOTUxNjEsIDAuOSk7XG4gICAgICBidG4uaWNvbi5zZXRBbHBoYShjaGFyZ2VzID4gMCB8fCBhY3RpdmUgPiAwID8gMSA6IDAuNDUpO1xuICAgICAgYnRuLmFjdGl2ZUJhci53aWR0aCA9IGFjdGl2ZSA+IDAgPyAoMTIwICogYWN0aXZlKSAvIG1heER1cltidG4ua2luZF0gOiAwO1xuICAgIH1cblxuICAgIC8vIEFESCBidXR0b25cbiAgICBjb25zdCBhZGhQY3QgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKGRhdGEuYWRoLCAwLCAxMDApKTtcbiAgICB0aGlzLmFkaFBjdC5zZXRUZXh0KGAke2FkaFBjdH0lYCk7XG4gICAgdGhpcy5hZGhGaWxsLndpZHRoID0gKHRoaXMuYWRoQmFyQmcud2lkdGggKiBhZGhQY3QpIC8gMTAwO1xuICAgIGlmIChkYXRhLmFkaEFjdGl2ZSkge1xuICAgICAgdGhpcy5hZGhMYWJlbC5zZXRUZXh0KCdBUVVBUE9SSU5TIE9QRU4hJyk7XG4gICAgICB0aGlzLmFkaEJnLnNldEZpbGxTdHlsZSgweDFiN2M4NCwgMC45OCkuc2V0U3Ryb2tlU3R5bGUoMywgMHhmZmQxNjYsIDEpO1xuICAgIH0gZWxzZSBpZiAoYWRoUGN0ID49IDE4KSB7XG4gICAgICB0aGlzLmFkaExhYmVsLnNldFRleHQoZGF0YS5pc0hlYXR3YXZlID8gJ1RBUCBBREggTk9XIScgOiAnSU5KRUNUIEFESCBbU1BBQ0VdJyk7XG4gICAgICB0aGlzLmFkaEJnLnNldEZpbGxTdHlsZShkYXRhLmlzSGVhdHdhdmUgPyAweDFkNjg3MCA6IDB4MTA0YzU2LCAwLjk2KS5zZXRTdHJva2VTdHlsZSgyLjUsIDB4N2JmMWU2LCAwLjk1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hZGhMYWJlbC5zZXRUZXh0KCdSRUNIQVJHSU5HIEFESC4uLicpO1xuICAgICAgdGhpcy5hZGhCZy5zZXRGaWxsU3R5bGUoMHgxNDJiMzgsIDAuOSkuc2V0U3Ryb2tlU3R5bGUoMiwgMHg0NTY5NzgsIDAuNyk7XG4gICAgfVxuXG4gICAgLy8gU3VtbWFyeSBzY3JlZW4gY29udGVudFxuICAgIGlmIChkYXRhLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICB0aGlzLnN1bW1hcnlUaXRsZS5zZXRUZXh0KCdIT01FT1NUQVNJUyBSRVNUT1JFRCEnKS5zZXRDb2xvcignI2ZmZDE2NicpO1xuICAgICAgdGhpcy5zdW1tYXJ5U3ViLnNldFRleHQoYENvbnF1ZXJlZCBhbGwgJHtkYXRhLm1heFdhdmVzfSBEZXNlcnQgSGlrZSBXYXZlcyFgKTtcbiAgICB9IGVsc2UgaWYgKGRhdGEuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLnN1bW1hcnlUaXRsZS5zZXRUZXh0KGRhdGEuZmFpbFJlYXNvbiB8fCAnTkVQSFJPTiBPVkVSTE9BRCcpLnNldENvbG9yKCcjZmY3ODVhJyk7XG4gICAgICB0aGlzLnN1bW1hcnlTdWIuc2V0VGV4dChgUmVhY2hlZCBXYXZlICR7ZGF0YS53YXZlfSBcdTIwMjIgJHtkYXRhLndhdmVOYW1lfSAoJHtkYXRhLnRlbXBDfVx1MDBCMEMpYCk7XG4gICAgfVxuXG4gICAgaWYgKGRhdGEuc2NyZWVuID09PSAndmljdG9yeScgfHwgZGF0YS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMuc3VtbWFyeVN0YXRzLnNldFRleHQoXG4gICAgICAgIGBGaW5hbCBTY29yZTogJHtkYXRhLnNjb3JlfSAgIHwgICBCZXN0IFNjb3JlOiAke2RhdGEuaGlnaFNjb3JlfVxcbmAgK1xuICAgICAgICAgIGBOdXRyaWVudHMgUmVjbGFpbWVkOiAke2RhdGEubnV0cmllbnRzUmVjbGFpbWVkfSAgIHwgICBXYXRlciBTYXZlZDogJHtkYXRhLndhdGVyUmVjbGFpbWVkfVxcbmAgK1xuICAgICAgICAgIGBIeWRyYXRpb246ICR7aHlkUGN0fSUgICB8ICAgQmxvb2QgUHVyaXR5OiAke3B1clBjdH0lYFxuICAgICAgKTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjtBQUVaLE1BQU0sWUFBTixjQUF3QixjQUFBQyxRQUFPLE1BQU07QUFBQSxJQUMxQyxjQUFjO0FBQ1osWUFBTSxXQUFXO0FBQUEsSUFDbkI7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLFlBQU0sRUFBRSxPQUFPLE9BQU8sSUFBSSxLQUFLO0FBQy9CLFlBQU0sS0FBSyxRQUFRO0FBQ25CLFlBQU0sS0FBSyxTQUFTO0FBRXBCLFlBQU0sS0FBSyxLQUFLLElBQUksVUFBVSxJQUFJLElBQUksT0FBTyxRQUFRLE9BQVE7QUFDN0QsWUFBTSxRQUFRLEtBQUssSUFBSSxVQUFVLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxPQUFRLEVBQUUsZUFBZSxHQUFHLFFBQVE7QUFDM0YsWUFBTSxVQUFVLEtBQUssSUFBSSxVQUFVLEtBQUssS0FBSyxLQUFLLElBQUksR0FBRyxJQUFJLFFBQVEsRUFBRSxVQUFVLEdBQUcsR0FBRztBQUN2RixZQUFNLFFBQVEsS0FBSyxJQUNoQixLQUFLLElBQUksS0FBSyxJQUFJLHNCQUFzQjtBQUFBLFFBQ3ZDLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsV0FBSyxLQUFLLEdBQUcsWUFBWSxDQUFDLE1BQWM7QUFDdEMsZ0JBQVEsUUFBUSxNQUFNO0FBQUEsTUFDeEIsQ0FBQztBQUVELFdBQUssS0FBSyxLQUFLLFlBQVksTUFBTTtBQUMvQixXQUFHLFFBQVE7QUFDWCxjQUFNLFFBQVE7QUFDZCxnQkFBUSxRQUFRO0FBQ2hCLGNBQU0sUUFBUTtBQUFBLE1BQ2hCLENBQUM7QUFHRCxXQUFLLEtBQUssTUFBTSxjQUFjLG1DQUFtQztBQUNqRSxXQUFLLEtBQUssTUFBTSxjQUFjLCtCQUErQjtBQUU3RCxXQUFLLEtBQUssWUFBWSxhQUFhLDBDQUEwQztBQUFBLFFBQzNFLFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxNQUNmLENBQUM7QUFDRCxXQUFLLEtBQUssWUFBWSxTQUFTLHNDQUFzQztBQUFBLFFBQ25FLFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxNQUNmLENBQUM7QUFDRCxXQUFLLEtBQUssWUFBWSxXQUFXLHdDQUF3QztBQUFBLFFBQ3ZFLFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxNQUNmLENBQUM7QUFDRCxXQUFLLEtBQUssWUFBWSxjQUFjLDJDQUEyQztBQUFBLFFBQzdFLFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxNQUNmLENBQUM7QUFDRCxXQUFLLEtBQUssWUFBWSxZQUFZLHlDQUF5QztBQUFBLFFBQ3pFLFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxNQUNmLENBQUM7QUFHRCxXQUFLLEtBQUssTUFBTSxlQUFlLDhCQUE4QjtBQUM3RCxXQUFLLEtBQUssTUFBTSxlQUFlLDhCQUE4QjtBQUM3RCxXQUFLLEtBQUssTUFBTSxhQUFhLDRCQUE0QjtBQUN6RCxXQUFLLEtBQUssTUFBTSxXQUFXLDBCQUEwQjtBQUNyRCxXQUFLLEtBQUssTUFBTSxtQkFBbUIsa0NBQWtDO0FBQ3JFLFdBQUssS0FBSyxNQUFNLGdCQUFnQiwrQkFBK0I7QUFDL0QsV0FBSyxLQUFLLE1BQU0sa0JBQWtCLGlDQUFpQztBQUNuRSxXQUFLLEtBQUssTUFBTSxpQkFBaUIsZ0NBQWdDO0FBQ2pFLFdBQUssS0FBSyxNQUFNLG1CQUFtQixrQ0FBa0M7QUFDckUsV0FBSyxLQUFLLE1BQU0sZUFBZSw4QkFBOEI7QUFDN0QsV0FBSyxLQUFLLE1BQU0sZ0JBQWdCLCtCQUErQjtBQUMvRCxXQUFLLEtBQUssTUFBTSxrQkFBa0IsaUNBQWlDO0FBQUEsSUFDckU7QUFBQSxJQUVPLFNBQWU7QUFDcEIsWUFBTSxZQUFZLE1BQU07QUFDdEIsWUFBSSxLQUFLLE1BQU0sU0FBUyxXQUFXLEdBQUc7QUFDcEMsZUFBSyxNQUFNLE1BQU0sV0FBVztBQUFBLFFBQzlCO0FBQUEsTUFDRjtBQUVBLFVBQUksU0FBUyxTQUFTLFNBQVMsTUFBTSxPQUFPO0FBQzFDLGdCQUFRLEtBQUs7QUFBQSxVQUNYLFNBQVMsTUFBTTtBQUFBLFVBQ2YsSUFBSSxRQUFRLENBQUMsWUFBWSxXQUFXLFNBQVMsR0FBRyxDQUFDO0FBQUEsUUFDbkQsQ0FBQyxFQUFFLEtBQUssU0FBUztBQUFBLE1BQ25CLE9BQU87QUFDTCxrQkFBVTtBQUFBLE1BQ1o7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDMUZBLE1BQUFDLGlCQUFtQjs7O0FDZVosTUFBTSxlQUFOLE1BQW1CO0FBQUEsSUFDaEI7QUFBQSxJQUNBO0FBQUEsSUFDQSxRQUFRO0FBQUEsSUFDUixXQUFXO0FBQUEsSUFDWCxlQUFlLG9CQUFJLElBQW9CO0FBQUEsSUFFL0MsWUFBWSxPQUFxQixlQUFlLE9BQU87QUFDckQsV0FBSyxRQUFRO0FBQ2IsV0FBSyxRQUFRO0FBQ2IsV0FBSyxNQUFNLE1BQU0sT0FBTyxLQUFLO0FBQUEsSUFDL0I7QUFBQSxJQUVPLG9CQUEwQjtBQUMvQixZQUFNLFdBQVcsS0FBSyxNQUFNO0FBQzVCLFVBQUksVUFBVSxXQUFXLFNBQVMsUUFBUSxVQUFVLGFBQWE7QUFDL0QsaUJBQVMsUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDMUM7QUFDQSxXQUFLLFdBQVc7QUFDaEIsV0FBSyxTQUFTO0FBQUEsSUFDaEI7QUFBQSxJQUVPLFdBQWlCO0FBQ3RCLFVBQUksQ0FBQyxLQUFLLFNBQVU7QUFDcEIsVUFBSSxDQUFDLEtBQUssTUFBTSxNQUFNLE1BQU0sT0FBTyxhQUFhLEVBQUc7QUFDbkQsVUFBSSxLQUFLLEtBQUs7QUFDWixZQUFJLENBQUMsS0FBSyxJQUFJLFdBQVc7QUFDdkIsZUFBSyxJQUFJLEtBQUs7QUFBQSxRQUNoQjtBQUNBO0FBQUEsTUFDRjtBQUNBLFdBQUssTUFBTSxLQUFLLE1BQU0sTUFBTSxJQUFJLGVBQWU7QUFBQSxRQUM3QyxNQUFNO0FBQUEsUUFDTixRQUFRO0FBQUEsTUFDVixDQUFDO0FBQ0QsV0FBSyxJQUFJLEtBQUs7QUFBQSxJQUNoQjtBQUFBLElBRU8sS0FBSyxLQUFhLFNBQVMsS0FBSyxXQUFXLElBQVU7QUFDMUQsVUFBSSxLQUFLLFNBQVMsQ0FBQyxLQUFLLFNBQVU7QUFDbEMsVUFBSSxDQUFDLEtBQUssTUFBTSxNQUFNLE1BQU0sT0FBTyxHQUFHLEVBQUc7QUFDekMsWUFBTSxNQUFNLFlBQVksSUFBSTtBQUM1QixZQUFNLE9BQU8sS0FBSyxhQUFhLElBQUksR0FBRyxLQUFLO0FBQzNDLFVBQUksTUFBTSxPQUFPLFNBQVU7QUFDM0IsV0FBSyxhQUFhLElBQUksS0FBSyxHQUFHO0FBQzlCLFdBQUssTUFBTSxNQUFNLEtBQUssS0FBSyxFQUFFLE9BQU8sQ0FBQztBQUFBLElBQ3ZDO0FBQUEsSUFFTyxVQUFtQjtBQUN4QixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxhQUFzQjtBQUMzQixXQUFLLFFBQVEsQ0FBQyxLQUFLO0FBQ25CLFdBQUssTUFBTSxNQUFNLE9BQU8sS0FBSztBQUM3QixVQUFJLENBQUMsS0FBSyxPQUFPO0FBQ2YsYUFBSyxrQkFBa0I7QUFDdkIsYUFBSyxLQUFLLGdCQUFnQixNQUFNLENBQUM7QUFBQSxNQUNuQztBQUNBLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVPLFNBQVMsS0FBb0I7QUFDbEMsV0FBSyxRQUFRO0FBQ2IsV0FBSyxNQUFNLE1BQU0sT0FBTztBQUFBLElBQzFCO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixVQUFJLEtBQUssS0FBSztBQUNaLGFBQUssSUFBSSxLQUFLO0FBQ2QsYUFBSyxJQUFJLFFBQVE7QUFDakIsYUFBSyxNQUFNO0FBQUEsTUFDYjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUN2Rk8sTUFBTSxRQUFzQjtBQUFBLElBQ2pDO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixPQUFPO0FBQUEsTUFDUCxhQUFhO0FBQUEsTUFDYixrQkFBa0I7QUFBQSxNQUNsQixXQUFXO0FBQUEsTUFDWCx3QkFBd0I7QUFBQSxNQUN4QixvQkFBb0I7QUFBQSxNQUNwQixTQUFTLEVBQUUsU0FBUyxJQUFJLE9BQU8sSUFBSSxPQUFPLElBQUksTUFBTSxJQUFJLE1BQU0sRUFBRTtBQUFBLE1BQ2hFLGVBQWUsQ0FBQyxFQUFFO0FBQUEsTUFDbEIsWUFBWSxDQUFDO0FBQUEsTUFDYixrQkFBa0I7QUFBQSxNQUNsQixpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLE9BQU87QUFBQSxNQUNQLGFBQWE7QUFBQSxNQUNiLGtCQUFrQjtBQUFBLE1BQ2xCLFdBQVc7QUFBQSxNQUNYLHdCQUF3QjtBQUFBLE1BQ3hCLG9CQUFvQjtBQUFBLE1BQ3BCLFNBQVMsRUFBRSxTQUFTLElBQUksT0FBTyxJQUFJLE9BQU8sSUFBSSxNQUFNLElBQUksTUFBTSxFQUFFO0FBQUEsTUFDaEUsZUFBZSxDQUFDLElBQUksRUFBRTtBQUFBLE1BQ3RCLFlBQVksQ0FBQyxFQUFFO0FBQUEsTUFDZixrQkFBa0I7QUFBQSxNQUNsQixpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLE9BQU87QUFBQSxNQUNQLGFBQWE7QUFBQSxNQUNiLGtCQUFrQjtBQUFBLE1BQ2xCLFdBQVc7QUFBQSxNQUNYLHdCQUF3QjtBQUFBLE1BQ3hCLG9CQUFvQjtBQUFBLE1BQ3BCLFNBQVMsRUFBRSxTQUFTLElBQUksT0FBTyxJQUFJLE9BQU8sSUFBSSxNQUFNLElBQUksTUFBTSxFQUFFO0FBQUEsTUFDaEUsZUFBZSxDQUFDLElBQUksRUFBRTtBQUFBLE1BQ3RCLFlBQVksQ0FBQyxJQUFJLEVBQUU7QUFBQSxNQUNuQixrQkFBa0I7QUFBQSxNQUNsQixpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLE9BQU87QUFBQSxNQUNQLGFBQWE7QUFBQSxNQUNiLGtCQUFrQjtBQUFBLE1BQ2xCLFdBQVc7QUFBQSxNQUNYLHdCQUF3QjtBQUFBLE1BQ3hCLG9CQUFvQjtBQUFBLE1BQ3BCLFNBQVMsRUFBRSxTQUFTLElBQUksT0FBTyxJQUFJLE9BQU8sSUFBSSxNQUFNLElBQUksTUFBTSxHQUFHO0FBQUEsTUFDakUsZUFBZSxDQUFDLElBQUksSUFBSSxFQUFFO0FBQUEsTUFDMUIsWUFBWSxDQUFDLElBQUksRUFBRTtBQUFBLE1BQ25CLGtCQUFrQjtBQUFBLE1BQ2xCLGlCQUFpQjtBQUFBLElBQ25CO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sT0FBTztBQUFBLE1BQ1AsYUFBYTtBQUFBLE1BQ2Isa0JBQWtCO0FBQUEsTUFDbEIsV0FBVztBQUFBLE1BQ1gsd0JBQXdCO0FBQUEsTUFDeEIsb0JBQW9CO0FBQUEsTUFDcEIsU0FBUyxFQUFFLFNBQVMsSUFBSSxPQUFPLElBQUksT0FBTyxJQUFJLE1BQU0sSUFBSSxNQUFNLEdBQUc7QUFBQSxNQUNqRSxlQUFlLENBQUMsR0FBRyxJQUFJLEVBQUU7QUFBQSxNQUN6QixZQUFZLENBQUMsSUFBSSxJQUFJLEVBQUU7QUFBQSxNQUN2QixrQkFBa0I7QUFBQSxNQUNsQixpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLEVBQ0Y7OztBQzVFQSxNQUFNLGNBQWM7QUFFcEIsTUFBTSxpQkFBNkI7QUFBQSxJQUNqQyxlQUFlO0FBQUEsSUFDZixXQUFXO0FBQUEsSUFDWCxVQUFVO0FBQUEsSUFDVixPQUFPO0FBQUEsRUFDVDtBQUVBLE1BQU0sY0FBYyxvQkFBSSxJQUFxQjtBQUU3QyxXQUFTLG9CQUF1QztBQUM5QyxRQUFJO0FBQ0YsWUFBTSxNQUFNLE9BQU8sYUFBYSxRQUFRLFdBQVc7QUFDbkQsVUFBSSxDQUFDLElBQUssUUFBTztBQUNqQixhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQVEsWUFBWSxJQUFJLFdBQVcsS0FBZ0M7QUFBQSxJQUNyRTtBQUFBLEVBQ0Y7QUFFQSxXQUFTLG1CQUFtQixRQUEwQjtBQUNwRCxnQkFBWSxJQUFJLGFBQWEsTUFBTTtBQUNuQyxRQUFJO0FBQ0YsYUFBTyxhQUFhLFFBQVEsYUFBYSxLQUFLLFVBQVUsTUFBTSxDQUFDO0FBQUEsSUFDakUsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBRUEsV0FBUyxlQUFlLEtBQTBCO0FBQ2hELFFBQUksQ0FBQyxPQUFPLE9BQU8sUUFBUSxVQUFVO0FBQ25DLGFBQU8sRUFBRSxHQUFHLGVBQWU7QUFBQSxJQUM3QjtBQUNBLFVBQU0sTUFBTTtBQUNaLFdBQU87QUFBQSxNQUNMLGVBQWU7QUFBQSxNQUNmLFdBQVcsT0FBTyxTQUFTLElBQUksU0FBUyxLQUFNLElBQUksYUFBd0IsSUFBSSxLQUFLLE1BQU0sSUFBSSxTQUFtQixJQUFJO0FBQUEsTUFDcEgsVUFBVSxPQUFPLFNBQVMsSUFBSSxRQUFRLEtBQU0sSUFBSSxZQUF1QixJQUFJLEtBQUssTUFBTSxJQUFJLFFBQWtCLElBQUk7QUFBQSxNQUNoSCxPQUFPLFFBQVEsSUFBSSxLQUFLO0FBQUEsSUFDMUI7QUFBQSxFQUNGO0FBRU8sTUFBTSxrQkFBa0I7QUFBQSxJQUM3QixNQUFNLGNBQW1DO0FBQ3ZDLFlBQU0sS0FBSyxPQUFPLFlBQVk7QUFDOUIsVUFBSSxJQUFJO0FBQ04sWUFBSTtBQUNGLGdCQUFNLFNBQVMsTUFBTSxRQUFRLEtBQUs7QUFBQSxZQUNoQyxHQUFHLElBQXVCLGFBQWEsSUFBSTtBQUFBLFlBQzNDLElBQUksUUFBYyxDQUFDLFlBQVksV0FBVyxNQUFNLFFBQVEsSUFBSSxHQUFHLElBQUksQ0FBQztBQUFBLFVBQ3RFLENBQUM7QUFDRCxpQkFBTyxlQUFlLE1BQU07QUFBQSxRQUM5QixRQUFRO0FBQ04saUJBQU8sRUFBRSxHQUFHLGVBQWU7QUFBQSxRQUM3QjtBQUFBLE1BQ0Y7QUFDQSxhQUFPLGVBQWUsa0JBQWtCLENBQUM7QUFBQSxJQUMzQztBQUFBLElBRUEsWUFBWSxRQUEwQjtBQUNwQyxZQUFNLFFBQVEsZUFBZSxNQUFNO0FBQ25DLFlBQU0sS0FBSyxPQUFPLFlBQVk7QUFDOUIsVUFBSSxJQUFJO0FBQ04sV0FBRyxJQUFJLGFBQWEsS0FBSyxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBRXZDLENBQUM7QUFBQSxNQUNILE9BQU87QUFDTCwyQkFBbUIsS0FBSztBQUFBLE1BQzFCO0FBQUEsSUFDRjtBQUFBLElBRUEsaUJBQWlCLFdBQXlDO0FBQ3hELFlBQU0sS0FBSyxPQUFPLFlBQVk7QUFDOUIsVUFBSSxJQUFJLFlBQVk7QUFDbEIsZUFBTyxHQUFHO0FBQUEsVUFDUixPQUFPLEVBQUUsQ0FBQyxXQUFXLEdBQUcsZUFBZSxVQUFVLENBQUMsRUFBRTtBQUFBLFVBQ3BELEVBQUUsWUFBWSxLQUFNO0FBQUEsUUFDdEI7QUFBQSxNQUNGO0FBQ0EsYUFBTyxNQUFNO0FBQUEsTUFBQztBQUFBLElBQ2hCO0FBQUEsRUFDRjs7O0FDcEZBLE1BQUFDLGlCQUFtQjtBQUVaLE1BQU0sVUFBVTtBQUNoQixNQUFNLFVBQVU7QUFvQmhCLE1BQU0sY0FBTixNQUFrQjtBQUFBLElBQ1A7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0EsdUJBQXVCO0FBQUEsSUFDdkIsbUJBQW1CO0FBQUEsSUFDbkIsaUJBQWlCO0FBQUE7QUFBQSxJQUdqQixZQUFZO0FBQUEsTUFDMUIsRUFBRSxJQUFJLEdBQUcsT0FBTyxZQUFZLE9BQU8sS0FBTSxNQUFNLE1BQU0sTUFBTSxNQUFNLE1BQU0sR0FBRztBQUFBLE1BQzFFLEVBQUUsSUFBSSxHQUFHLE9BQU8sY0FBYyxPQUFPLE1BQU0sTUFBTSxNQUFNLE1BQU0sTUFBTSxNQUFNLEVBQUU7QUFBQSxNQUMzRSxFQUFFLElBQUksR0FBRyxPQUFPLFVBQVUsT0FBTyxNQUFNLE1BQU0sS0FBTSxNQUFNLE1BQU0sTUFBTSxHQUFHO0FBQUEsSUFDMUU7QUFBQTtBQUFBLElBR2dCLGNBQWMsQ0FBQyxLQUFNLE1BQU0sSUFBSTtBQUFBO0FBQUEsSUFHL0IsVUFBVSxDQUFDLE1BQU0sSUFBSTtBQUFBLElBRXJDLGNBQWM7QUFFWixXQUFLLGNBQWMsSUFBSSxlQUFBQyxRQUFPLE9BQU8sT0FBTztBQUFBLFFBQzFDLElBQUksZUFBQUEsUUFBTyxLQUFLLFFBQVEsS0FBSyxHQUFHO0FBQUE7QUFBQSxRQUNoQyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxRQUFRLEtBQUssR0FBRztBQUFBO0FBQUEsUUFDaEMsSUFBSSxlQUFBQSxRQUFPLEtBQUssUUFBUSxLQUFLLEdBQUc7QUFBQTtBQUFBLFFBQ2hDLElBQUksZUFBQUEsUUFBTyxLQUFLLFFBQVEsS0FBSyxHQUFHO0FBQUE7QUFBQSxRQUNoQyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxRQUFRLEtBQUssR0FBRztBQUFBO0FBQUEsUUFDaEMsSUFBSSxlQUFBQSxRQUFPLEtBQUssUUFBUSxLQUFLLEdBQUc7QUFBQTtBQUFBLFFBQ2hDLElBQUksZUFBQUEsUUFBTyxLQUFLLFFBQVEsS0FBSyxHQUFHO0FBQUE7QUFBQSxRQUNoQyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxRQUFRLEtBQUssR0FBRztBQUFBO0FBQUEsUUFDaEMsSUFBSSxlQUFBQSxRQUFPLEtBQUssUUFBUSxLQUFLLEdBQUc7QUFBQTtBQUFBLFFBQ2hDLElBQUksZUFBQUEsUUFBTyxLQUFLLFFBQVEsS0FBSyxHQUFHO0FBQUE7QUFBQSxRQUNoQyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxRQUFRLEtBQUssR0FBRztBQUFBO0FBQUEsUUFDaEMsSUFBSSxlQUFBQSxRQUFPLEtBQUssUUFBUSxNQUFNLEdBQUc7QUFBQTtBQUFBLFFBQ2pDLElBQUksZUFBQUEsUUFBTyxLQUFLLFFBQVEsTUFBTSxHQUFHO0FBQUE7QUFBQSxRQUNqQyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxRQUFRLE1BQU0sR0FBRztBQUFBO0FBQUEsTUFDbkMsQ0FBQztBQUdELFdBQUssaUJBQWlCLElBQUksZUFBQUEsUUFBTyxPQUFPLE9BQU87QUFBQSxRQUM3QyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxRQUFRLEtBQUssR0FBRztBQUFBLFFBQ2hDLElBQUksZUFBQUEsUUFBTyxLQUFLLFFBQVEsS0FBSyxHQUFHO0FBQUEsUUFDaEMsSUFBSSxlQUFBQSxRQUFPLEtBQUssUUFBUSxLQUFLLEdBQUc7QUFBQSxRQUNoQyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxRQUFRLEtBQUssR0FBRztBQUFBO0FBQUEsUUFDaEMsSUFBSSxlQUFBQSxRQUFPLEtBQUssUUFBUSxLQUFLLEdBQUc7QUFBQSxRQUNoQyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxRQUFRLEtBQUssR0FBRztBQUFBLFFBQ2hDLElBQUksZUFBQUEsUUFBTyxLQUFLLFFBQVEsTUFBTSxHQUFHO0FBQUEsUUFDakMsSUFBSSxlQUFBQSxRQUFPLEtBQUssUUFBUSxNQUFNLEdBQUc7QUFBQSxRQUNqQyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxRQUFRLE1BQU0sR0FBRztBQUFBLE1BQ25DLENBQUM7QUFFRCxXQUFLLGVBQWUsS0FBSyxZQUFZLGdCQUFnQixHQUFHO0FBQ3hELFdBQUssa0JBQWtCLEtBQUssZUFBZSxnQkFBZ0IsR0FBRztBQUFBLElBQ2hFO0FBQUEsSUFFTyxhQUFhLEdBQXVCO0FBQ3pDLFlBQU0sVUFBVSxlQUFBQSxRQUFPLEtBQUssTUFBTSxHQUFHLEdBQUcsQ0FBQztBQUN6QyxZQUFNLElBQUksS0FBSyxZQUFZLFdBQVcsT0FBTztBQUM3QyxZQUFNLE1BQU0sS0FBSyxZQUFZLGFBQWEsT0FBTyxFQUFFLFVBQVU7QUFDN0QsYUFBTztBQUFBLFFBQ0wsR0FBRyxFQUFFO0FBQUEsUUFDTCxHQUFHLEVBQUU7QUFBQSxRQUNMLElBQUksSUFBSTtBQUFBLFFBQ1IsSUFBSSxJQUFJO0FBQUEsUUFDUixJQUFJLENBQUMsSUFBSTtBQUFBLFFBQ1QsSUFBSSxJQUFJO0FBQUEsTUFDVjtBQUFBLElBQ0Y7QUFBQSxJQUVPLHNCQUFzQixHQUFXLEdBQWdDO0FBQ3RFLFVBQUksT0FBTyxLQUFLLGdCQUFnQixDQUFDO0FBQ2pDLFVBQUksU0FBUyxPQUFPO0FBQ3BCLGlCQUFXLE1BQU0sS0FBSyxpQkFBaUI7QUFDckMsY0FBTSxLQUFLLEdBQUcsSUFBSTtBQUNsQixjQUFNLEtBQUssR0FBRyxJQUFJO0FBQ2xCLGNBQU0sS0FBSyxLQUFLLEtBQUssS0FBSztBQUMxQixZQUFJLEtBQUssUUFBUTtBQUNmLG1CQUFTO0FBQ1QsaUJBQU87QUFBQSxRQUNUO0FBQUEsTUFDRjtBQUNBLGFBQU8sS0FBSyxNQUFNO0FBQUEsSUFDcEI7QUFBQSxJQUVPLGlCQUFpQixHQUFXLEdBQVcsT0FBTyxHQUFHLE9BQU8sR0FBVztBQUN4RSxVQUFJLFFBQVE7QUFDWixVQUFJLFNBQVMsT0FBTztBQUNwQixZQUFNLFFBQVE7QUFDZCxlQUFTLElBQUksR0FBRyxLQUFLLE9BQU8sS0FBSztBQUMvQixjQUFNLElBQUksUUFBUyxPQUFPLFFBQVEsSUFBSztBQUN2QyxjQUFNLElBQUksS0FBSyxZQUFZLFdBQVcsQ0FBQztBQUN2QyxjQUFNLEtBQUssRUFBRSxJQUFJO0FBQ2pCLGNBQU0sS0FBSyxFQUFFLElBQUk7QUFDakIsY0FBTSxLQUFLLEtBQUssS0FBSyxLQUFLO0FBQzFCLFlBQUksS0FBSyxRQUFRO0FBQ2YsbUJBQVM7QUFDVCxrQkFBUTtBQUFBLFFBQ1Y7QUFBQSxNQUNGO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLElBTU8saUJBQWlCLEdBQXNDO0FBQzVELFFBQUUsTUFBTTtBQUdSLFFBQUUsVUFBVSxJQUFJLFNBQVUsSUFBSTtBQUM5QixXQUFLLGFBQWEsR0FBRyxLQUFLLGVBQWU7QUFDekMsUUFBRSxVQUFVLElBQUksVUFBVSxJQUFJO0FBQzlCLFdBQUssYUFBYSxHQUFHLEtBQUssZUFBZTtBQUN6QyxRQUFFLFVBQVUsSUFBSSxVQUFVLElBQUk7QUFDOUIsV0FBSyxhQUFhLEdBQUcsS0FBSyxlQUFlO0FBSXpDLFFBQUUsVUFBVSxJQUFJLFNBQVUsSUFBSTtBQUM5QixXQUFLLGFBQWEsR0FBRyxLQUFLLFlBQVk7QUFFdEMsUUFBRSxVQUFVLElBQUksVUFBVSxDQUFHO0FBQzdCLFdBQUssYUFBYSxHQUFHLEtBQUssWUFBWTtBQUV0QyxRQUFFLFVBQVUsSUFBSSxVQUFVLElBQUk7QUFDOUIsV0FBSyxhQUFhLEdBQUcsS0FBSyxZQUFZO0FBRXRDLFFBQUUsVUFBVSxJQUFJLFNBQVUsSUFBSTtBQUM5QixXQUFLLGFBQWEsR0FBRyxLQUFLLFlBQVk7QUFFdEMsUUFBRSxVQUFVLElBQUksU0FBVSxJQUFJO0FBQzlCLFdBQUssYUFBYSxHQUFHLEtBQUssWUFBWTtBQUd0QyxZQUFNLFVBQVUsS0FBSyxhQUFhLE1BQU0sS0FBSyxNQUFNLEtBQUssYUFBYSxTQUFTLEtBQUssb0JBQW9CLENBQUM7QUFDeEcsUUFBRSxVQUFVLElBQUksU0FBVSxJQUFJO0FBQzlCLFdBQUssYUFBYSxHQUFHLE9BQU87QUFDNUIsUUFBRSxVQUFVLElBQUksU0FBVSxJQUFJO0FBQzlCLFdBQUssYUFBYSxHQUFHLE9BQU87QUFDNUIsUUFBRSxVQUFVLElBQUksU0FBVSxJQUFJO0FBQzlCLFdBQUssYUFBYSxHQUFHLE9BQU87QUFBQSxJQUM5QjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFNTyxnQkFDTCxHQUNBLFNBQ0EsZ0JBQ0EsY0FDQSxTQUNNO0FBQ04sUUFBRSxNQUFNO0FBR1IsWUFBTSxhQUFhO0FBQ25CLGVBQVMsSUFBSSxHQUFHLElBQUksWUFBWSxLQUFLO0FBQ25DLGNBQU0sS0FBSyxJQUFJLGFBQWEsVUFBVSxRQUFRO0FBQzlDLGNBQU0sSUFBSSxLQUFLLGVBQWUsV0FBVyxDQUFDO0FBQzFDLFVBQUUsVUFBVSxVQUFVLEdBQUc7QUFDekIsVUFBRSxXQUFXLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRztBQUFBLE1BQzVCO0FBR0EsWUFBTSxZQUFZO0FBQ2xCLFlBQU0sWUFBWSxPQUFPO0FBQ3pCLGVBQVMsSUFBSSxHQUFHLElBQUksV0FBVyxLQUFLO0FBQ2xDLGNBQU0sS0FBSyxJQUFJLFlBQVksVUFBVSxhQUFhO0FBQ2xELGNBQU0sSUFBSSxLQUFLLGFBQWEsQ0FBQztBQUM3QixjQUFNLFNBQVMsS0FBSyxLQUFLO0FBQ3pCLFVBQUUsVUFBVSxVQUFVLFVBQVUsVUFBVyxTQUFVLFVBQVUsVUFBVSxPQUFPLElBQUk7QUFDcEYsVUFBRSxXQUFXLEVBQUUsR0FBRyxFQUFFLEdBQUcsVUFBVSxVQUFVLE1BQU0sR0FBRztBQUFBLE1BQ3REO0FBR0EsVUFBSSxlQUFlLE1BQU07QUFDdkIsY0FBTSxXQUFXLEtBQUssTUFBTSxLQUFLLGFBQWEsU0FBUyxLQUFLLGdCQUFnQjtBQUM1RSxjQUFNLFNBQVMsS0FBSyxNQUFNLEtBQUssYUFBYSxTQUFTLEtBQUssY0FBYztBQUN4RSxjQUFNLE1BQU0sS0FBSyxhQUFhLE1BQU0sVUFBVSxNQUFNO0FBQ3BELGNBQU0sYUFBYSxLQUFLO0FBQ3hCLFVBQUUsVUFBVSxJQUFJLFVBQVUsT0FBTyxZQUFZO0FBQzdDLGFBQUssYUFBYSxHQUFHLEdBQUc7QUFDeEIsVUFBRSxVQUFVLEtBQUssWUFBWSxTQUFVLE9BQU8sWUFBWTtBQUMxRCxhQUFLLGFBQWEsR0FBRyxHQUFHO0FBQUEsTUFDMUI7QUFHQSxVQUFJLFNBQVM7QUFDWCxjQUFNLFVBQVUsS0FBSyxhQUFhLE1BQU0sS0FBSyxNQUFNLEtBQUssYUFBYSxTQUFTLEtBQUssb0JBQW9CLENBQUM7QUFDeEcsY0FBTSxRQUFRLE9BQU8sT0FBTyxLQUFLLElBQUksVUFBVSxDQUFDO0FBQ2hELFVBQUUsVUFBVSxJQUFJLFNBQVUsS0FBSztBQUMvQixhQUFLLGFBQWEsR0FBRyxPQUFPO0FBQUEsTUFDOUI7QUFBQSxJQUNGO0FBQUEsSUFFUSxhQUFhLEdBQWdDLEtBQWtDO0FBQ3JGLFVBQUksSUFBSSxTQUFTLEVBQUc7QUFDcEIsUUFBRSxVQUFVO0FBQ1osUUFBRSxPQUFPLElBQUksQ0FBQyxFQUFFLEdBQUcsSUFBSSxDQUFDLEVBQUUsQ0FBQztBQUMzQixlQUFTLElBQUksR0FBRyxJQUFJLElBQUksUUFBUSxLQUFLO0FBQ25DLFVBQUUsT0FBTyxJQUFJLENBQUMsRUFBRSxHQUFHLElBQUksQ0FBQyxFQUFFLENBQUM7QUFBQSxNQUM3QjtBQUNBLFFBQUUsV0FBVztBQUFBLElBQ2Y7QUFBQSxFQUNGOzs7QUMzT0EsTUFBQUMsaUJBQW1CO0FBNENaLE1BQU0sYUFBTixNQUFpQjtBQUFBLElBQ2Q7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQSxjQUFjO0FBQUE7QUFBQSxJQUdkO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0E7QUFBQSxJQUNBLGNBQTRCLENBQUM7QUFBQSxJQUM3QjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQSxRQUFRO0FBQUEsSUFDUixRQUFRO0FBQUEsSUFFaEIsWUFBWSxPQUFxQixXQUF5QjtBQUN4RCxXQUFLLFFBQVE7QUFDYixXQUFLLEtBQUs7QUFFVixXQUFLLE9BQU8sTUFBTSxJQUFJLFVBQVUsR0FBRyxDQUFDLEVBQUUsU0FBUyxHQUFHO0FBR2xELFdBQUssV0FBVyxNQUFNLElBQUksVUFBVSxHQUFHLENBQUM7QUFDeEMsV0FBSyxXQUFXLE1BQU0sSUFDbkIsVUFBVSxHQUFHLEdBQUcsS0FBSyxJQUFJLFFBQVUsR0FBRyxFQUN0QyxlQUFlLEdBQUcsVUFBVSxJQUFJO0FBRW5DLFdBQUssV0FBVyxNQUFNLElBQUksS0FBSyxHQUFHLEdBQUcsYUFBYTtBQUFBLFFBQ2hELFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUM7QUFDRCxXQUFLLFNBQVMsTUFBTSxJQUFJLEtBQUssR0FBRyxHQUFHLE9BQU87QUFBQSxRQUN4QyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDO0FBQ0QsV0FBSyxXQUFXLE1BQU0sSUFBSSxVQUFVLEdBQUcsR0FBRyxLQUFLLElBQUksT0FBUSxFQUFFLFVBQVUsR0FBRyxHQUFHO0FBQzdFLFdBQUssVUFBVSxNQUFNLElBQUksVUFBVSxHQUFHLEdBQUcsS0FBSyxJQUFJLE9BQVEsRUFBRSxVQUFVLEdBQUcsR0FBRztBQUU1RSxXQUFLLFdBQVcsTUFBTSxJQUFJLEtBQUssR0FBRyxHQUFHLGdCQUFnQjtBQUFBLFFBQ25ELFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUM7QUFDRCxXQUFLLFNBQVMsTUFBTSxJQUFJLEtBQUssR0FBRyxHQUFHLFFBQVE7QUFBQSxRQUN6QyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDO0FBQ0QsV0FBSyxXQUFXLE1BQU0sSUFBSSxVQUFVLEdBQUcsR0FBRyxLQUFLLElBQUksT0FBUSxFQUFFLFVBQVUsR0FBRyxHQUFHO0FBQzdFLFdBQUssVUFBVSxNQUFNLElBQUksVUFBVSxHQUFHLEdBQUcsS0FBSyxJQUFJLFFBQVEsRUFBRSxVQUFVLEdBQUcsR0FBRztBQUU1RSxXQUFLLFVBQVUsTUFBTSxJQUFJLE1BQU0sR0FBRyxHQUFHLGFBQWEsQ0FBQyxFQUFFLGVBQWUsSUFBSSxFQUFFO0FBQzFFLFdBQUssU0FBUyxNQUFNLElBQUksS0FBSyxHQUFHLEdBQUcsZUFBZTtBQUFBLFFBQ2hELFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUM7QUFDRCxXQUFLLFdBQVcsTUFBTSxJQUFJLEtBQUssR0FBRyxHQUFHLFdBQVc7QUFBQSxRQUM5QyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDO0FBRUQsV0FBSyxVQUFVLE1BQU0sSUFBSSxLQUFLLEdBQUcsR0FBRyx1QkFBZTtBQUFBLFFBQ2pELFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUM7QUFDRCxXQUFLLFlBQVksTUFBTSxJQUFJLFVBQVUsR0FBRyxHQUFHLEtBQUssR0FBRyxPQUFRLEVBQUUsVUFBVSxHQUFHLEdBQUc7QUFDN0UsV0FBSyxXQUFXLE1BQU0sSUFBSSxVQUFVLEdBQUcsR0FBRyxJQUFJLEdBQUcsUUFBUSxFQUFFLFVBQVUsR0FBRyxHQUFHO0FBRTNFLFdBQUssU0FBUyxJQUFJO0FBQUEsUUFDaEIsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLE1BQ1AsQ0FBQztBQUdELFdBQUssVUFBVSxNQUFNLElBQUksVUFBVSxHQUFHLENBQUM7QUFDdkMsV0FBSyxTQUFTLE1BQU0sSUFDakIsVUFBVSxHQUFHLEdBQUcsSUFBSSxJQUFJLFNBQVUsSUFBSSxFQUN0QyxlQUFlLEdBQUcsU0FBVSxJQUFJLEVBQ2hDLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUN6QyxXQUFLLFVBQVUsTUFBTSxJQUNsQixLQUFLLEdBQUcsR0FBRyxPQUFPO0FBQUEsUUFDakIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixXQUFLLFFBQVEsSUFBSSxDQUFDLEtBQUssUUFBUSxLQUFLLE9BQU8sQ0FBQztBQUM1QyxXQUFLLE9BQU8sR0FBRyxlQUFlLENBQUMsR0FBeUIsSUFBWSxJQUFZLE9BQXFDO0FBQ25ILFdBQUcsZ0JBQWdCO0FBQ25CLGFBQUssR0FBRyxhQUFhO0FBQUEsTUFDdkIsQ0FBQztBQUdELFdBQUssY0FBYyxNQUFNLElBQUksVUFBVSxHQUFHLENBQUMsRUFBRSxXQUFXLEtBQUs7QUFDN0QsV0FBSyxXQUFXLE1BQU0sSUFDbkIsVUFBVSxHQUFHLEdBQUcsS0FBSyxJQUFJLFNBQVUsSUFBSSxFQUN2QyxlQUFlLEdBQUcsVUFBVSxJQUFJO0FBQ25DLFdBQUssWUFBWSxNQUFNLElBQ3BCLEtBQUssR0FBRyxHQUFHLElBQUk7QUFBQSxRQUNkLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFDaEIsV0FBSyxZQUFZLElBQUksQ0FBQyxLQUFLLFVBQVUsS0FBSyxTQUFTLENBQUM7QUFHcEQsV0FBSyxXQUFXLE1BQU0sSUFBSSxVQUFVLEdBQUcsQ0FBQyxFQUFFLFdBQVcsS0FBSztBQUMxRCxXQUFLLFFBQVEsTUFBTSxJQUNoQixVQUFVLEdBQUcsR0FBRyxLQUFLLElBQUksU0FBVSxJQUFJLEVBQ3ZDLGVBQWUsS0FBSyxTQUFVLEdBQUc7QUFDcEMsV0FBSyxTQUFTLE1BQU0sSUFDakIsS0FBSyxHQUFHLEdBQUcscUVBQWdFO0FBQUEsUUFDMUUsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixXQUFLLFNBQVMsSUFBSSxDQUFDLEtBQUssT0FBTyxLQUFLLE1BQU0sQ0FBQztBQUczQyxXQUFLLFlBQVksTUFBTSxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQ3pDLFlBQU0sY0FBa0Y7QUFBQSxRQUN0RixFQUFFLE1BQU0sU0FBUyxPQUFPLEdBQUcsT0FBTyxTQUFTLEtBQUssSUFBSTtBQUFBLFFBQ3BELEVBQUUsTUFBTSxVQUFVLE9BQU8sR0FBRyxPQUFPLFVBQVUsS0FBSyxJQUFJO0FBQUEsUUFDdEQsRUFBRSxNQUFNLGdCQUFnQixPQUFPLEdBQUcsT0FBTyxZQUFZLEtBQUssSUFBSTtBQUFBLE1BQ2hFO0FBRUEsaUJBQVcsT0FBTyxhQUFhO0FBQzdCLGNBQU0sSUFBSSxNQUFNLElBQUksVUFBVSxHQUFHLENBQUM7QUFDbEMsY0FBTSxLQUFLLE1BQU0sSUFDZCxVQUFVLEdBQUcsR0FBRyxLQUFLLElBQUksU0FBVSxJQUFJLEVBQ3ZDLGVBQWUsR0FBRyxVQUFVLElBQUksRUFDaEMsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQ3pDLGNBQU0sT0FBTyxNQUFNLElBQUksTUFBTSxLQUFLLEdBQUcsWUFBWSxJQUFJLEtBQUssRUFBRSxlQUFlLElBQUksRUFBRTtBQUNqRixjQUFNLFFBQVEsTUFBTSxJQUNqQixLQUFLLEtBQUssSUFBSSxJQUFJLE9BQU87QUFBQSxVQUN4QixZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixPQUFPO0FBQUEsUUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHLEdBQUc7QUFDbkIsY0FBTSxRQUFRLE1BQU0sSUFDakIsS0FBSyxLQUFLLElBQUksT0FBTyxJQUFJLEdBQUcsS0FBSztBQUFBLFVBQ2hDLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLE9BQU87QUFBQSxRQUNULENBQUMsRUFDQSxVQUFVLEdBQUcsR0FBRztBQUNuQixjQUFNLFlBQVksTUFBTSxJQUFJLFVBQVUsS0FBSyxJQUFJLEdBQUcsR0FBRyxPQUFRLEVBQUUsVUFBVSxHQUFHLEdBQUc7QUFDL0UsVUFBRSxJQUFJLENBQUMsSUFBSSxNQUFNLE9BQU8sT0FBTyxTQUFTLENBQUM7QUFDekMsV0FBRyxHQUFHLGVBQWUsQ0FBQyxJQUEwQixJQUFZLElBQVksT0FBcUM7QUFDM0csYUFBRyxnQkFBZ0I7QUFDbkIsZUFBSyxHQUFHLGFBQWEsSUFBSSxJQUFJO0FBQUEsUUFDL0IsQ0FBQztBQUNELGFBQUssVUFBVSxJQUFJLENBQUM7QUFDcEIsYUFBSyxZQUFZLEtBQUssRUFBRSxNQUFNLElBQUksTUFBTSxXQUFXLEdBQUcsSUFBSSxNQUFNLE9BQU8sT0FBTyxVQUFVLENBQUM7QUFBQSxNQUMzRjtBQUdBLFdBQUssU0FBUyxNQUFNLElBQUksVUFBVSxHQUFHLENBQUM7QUFDdEMsV0FBSyxRQUFRLE1BQU0sSUFDaEIsVUFBVSxHQUFHLEdBQUcsS0FBSyxJQUFJLFNBQVUsSUFBSSxFQUN2QyxlQUFlLEtBQUssU0FBVSxJQUFJLEVBQ2xDLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUN6QyxXQUFLLFdBQVcsTUFBTSxJQUNuQixLQUFLLEdBQUcsS0FBSyxzQkFBc0I7QUFBQSxRQUNsQyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFdBQUssV0FBVyxNQUFNLElBQUksVUFBVSxLQUFLLElBQUksS0FBSyxJQUFJLE1BQVEsRUFBRSxVQUFVLEdBQUcsR0FBRztBQUNoRixXQUFLLFVBQVUsTUFBTSxJQUFJLFVBQVUsS0FBSyxJQUFJLEtBQUssSUFBSSxPQUFRLEVBQUUsVUFBVSxHQUFHLEdBQUc7QUFDL0UsV0FBSyxTQUFTLE1BQU0sSUFDakIsS0FBSyxJQUFJLElBQUksUUFBUTtBQUFBLFFBQ3BCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUcsR0FBRztBQUNuQixXQUFLLE9BQU8sSUFBSSxDQUFDLEtBQUssT0FBTyxLQUFLLFVBQVUsS0FBSyxVQUFVLEtBQUssU0FBUyxLQUFLLE1BQU0sQ0FBQztBQUNyRixXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsSUFBMEIsSUFBWSxJQUFZLE9BQXFDO0FBQ25ILFdBQUcsZ0JBQWdCO0FBQ25CLGFBQUssR0FBRyxhQUFhO0FBQUEsTUFDdkIsQ0FBQztBQUNELFdBQUssVUFBVSxJQUFJLEtBQUssTUFBTTtBQUc5QixXQUFLLGFBQWEsTUFBTSxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQzFDLFdBQUssV0FBVyxNQUFNLElBQUksVUFBVSxHQUFHLEdBQUcsTUFBTSxLQUFLLFFBQVUsSUFBSSxFQUFFLGVBQWU7QUFDcEYsV0FBSyxZQUFZLEtBQUssZUFBZTtBQUNyQyxXQUFLLFdBQVcsSUFBSSxDQUFDLEtBQUssVUFBVSxLQUFLLFNBQVMsQ0FBQztBQUduRCxXQUFLLGVBQWUsTUFBTSxJQUFJLFVBQVUsR0FBRyxDQUFDLEVBQUUsV0FBVyxLQUFLO0FBQzlELFdBQUssYUFBYSxNQUFNLElBQUksVUFBVSxHQUFHLEdBQUcsTUFBTSxLQUFLLFFBQVUsSUFBSSxFQUFFLGVBQWU7QUFDdEYsV0FBSyxjQUFjLEtBQUssaUJBQWlCO0FBQ3pDLFdBQUssYUFBYSxJQUFJLENBQUMsS0FBSyxZQUFZLEtBQUssV0FBVyxDQUFDO0FBRXpELFdBQUssS0FBSyxJQUFJO0FBQUEsUUFDWixLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsTUFDUCxDQUFDO0FBQ0QsV0FBSyxLQUFLLGdCQUFnQixHQUFHLEdBQUcsSUFBSTtBQUFBLElBQ3RDO0FBQUEsSUFFUSxpQkFBK0M7QUFDckQsWUFBTSxJQUFJLEtBQUssTUFBTSxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQ3ZDLFlBQU0sUUFBUSxLQUFLLE1BQU0sSUFDdEIsVUFBVSxHQUFHLEdBQUcsS0FBSyxLQUFLLFNBQVUsSUFBSSxFQUN4QyxlQUFlLEdBQUcsVUFBVSxJQUFJO0FBQ25DLFlBQU0sU0FBUyxLQUFLLE1BQU0sSUFBSSxVQUFVLEdBQUcsTUFBTSxLQUFLLEdBQUcsVUFBVSxJQUFJO0FBRXZFLFlBQU0sUUFBUSxLQUFLLE1BQU0sSUFDdEIsS0FBSyxHQUFHLE1BQU0sOENBQXlDO0FBQUEsUUFDdEQsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixZQUFNLFFBQVEsS0FBSyxNQUFNLElBQ3RCLEtBQUssR0FBRyxNQUFNLHNCQUFzQjtBQUFBLFFBQ25DLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsWUFBTSxPQUFPLEtBQUssTUFBTSxJQUNyQjtBQUFBLFFBQ0M7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxVQUNFLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFVBQVUsRUFBRSxPQUFPLElBQUk7QUFBQSxRQUN6QjtBQUFBLE1BQ0YsRUFDQyxVQUFVLEdBQUc7QUFHaEIsWUFBTSxjQUFjO0FBQUEsUUFDbEIsRUFBRSxPQUFPLEdBQUcsTUFBTSxXQUFXLEtBQUssa0JBQWtCLE9BQU8sVUFBVTtBQUFBLFFBQ3JFLEVBQUUsT0FBTyxHQUFHLE1BQU0sY0FBYyxLQUFLLGtCQUFrQixPQUFPLFVBQVU7QUFBQSxRQUN4RSxFQUFFLE9BQU8sR0FBRyxNQUFNLGtCQUFhLEtBQUssZ0JBQWdCLE9BQU8sVUFBVTtBQUFBLFFBQ3JFLEVBQUUsT0FBTyxHQUFHLE1BQU0sY0FBYyxLQUFLLGNBQWMsT0FBTyxVQUFVO0FBQUEsTUFDdEU7QUFDQSxZQUFNLGNBQStDLENBQUM7QUFDdEQsa0JBQVksUUFBUSxDQUFDLE1BQU0sUUFBUTtBQUNqQyxjQUFNLEtBQUssT0FBTyxNQUFNO0FBQ3hCLGNBQU0sS0FBSztBQUNYLGNBQU0sTUFBTSxLQUFLLE1BQU0sSUFDcEIsVUFBVSxJQUFJLElBQUksS0FBSyxJQUFJLFNBQVUsSUFBSSxFQUN6QyxlQUFlLEtBQUssU0FBVSxJQUFJO0FBQ3JDLGNBQU0sTUFBTSxLQUFLLE1BQU0sSUFBSSxNQUFNLElBQUksS0FBSyxJQUFJLGFBQWEsS0FBSyxLQUFLLEVBQUUsZUFBZSxJQUFJLEVBQUU7QUFDNUYsY0FBTSxLQUFLLEtBQUssTUFBTSxJQUNuQixLQUFLLElBQUksS0FBSyxJQUFJLEtBQUssTUFBTTtBQUFBLFVBQzVCLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLE9BQU8sS0FBSztBQUFBLFFBQ2QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixjQUFNLEtBQUssS0FBSyxNQUFNLElBQ25CLEtBQUssSUFBSSxLQUFLLElBQUksS0FBSyxLQUFLO0FBQUEsVUFDM0IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsT0FBTztBQUFBLFFBQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixvQkFBWSxLQUFLLEtBQUssS0FBSyxJQUFJLEVBQUU7QUFBQSxNQUNuQyxDQUFDO0FBRUQsWUFBTSxVQUFVLE9BQU8sYUFBYSxtQkFBbUIsR0FBRztBQUMxRCxZQUFNLFdBQVcsS0FBSyxNQUFNLElBQ3pCO0FBQUEsUUFDQztBQUFBLFFBQ0E7QUFBQSxRQUNBLFVBQ0ksc0ZBQ0E7QUFBQSxRQUNKO0FBQUEsVUFDRSxZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixPQUFPO0FBQUEsUUFDVDtBQUFBLE1BQ0YsRUFDQyxVQUFVLEdBQUc7QUFFaEIsV0FBSyxhQUFhLEtBQUssTUFBTSxJQUMxQixVQUFVLEdBQUcsS0FBSyxLQUFLLElBQUksVUFBVSxDQUFDLEVBQ3RDLGVBQWUsR0FBRyxVQUFVLENBQUMsRUFDN0IsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQ3pDLFlBQU0sV0FBVyxLQUFLLE1BQU0sSUFDekIsS0FBSyxHQUFHLEtBQUssY0FBYztBQUFBLFFBQzFCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsV0FBSyxXQUFXLEdBQUcsZUFBZSxNQUFNLEtBQUssV0FBVyxhQUFhLFFBQVEsQ0FBQztBQUM5RSxXQUFLLFdBQVcsR0FBRyxjQUFjLE1BQU0sS0FBSyxXQUFXLGFBQWEsUUFBUSxDQUFDO0FBQzdFLFdBQUssV0FBVyxHQUFHLGVBQWUsQ0FBQyxJQUEwQixJQUFZLElBQVksT0FBcUM7QUFDeEgsV0FBRyxnQkFBZ0I7QUFDbkIsYUFBSyxHQUFHLFFBQVE7QUFBQSxNQUNsQixDQUFDO0FBRUQsUUFBRSxJQUFJLENBQUMsT0FBTyxRQUFRLE9BQU8sT0FBTyxNQUFNLEdBQUcsYUFBYSxVQUFVLEtBQUssWUFBWSxRQUFRLENBQUM7QUFDOUYsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLG1CQUFpRDtBQUN2RCxZQUFNLElBQUksS0FBSyxNQUFNLElBQUksVUFBVSxHQUFHLENBQUM7QUFDdkMsWUFBTSxRQUFRLEtBQUssTUFBTSxJQUN0QixVQUFVLEdBQUcsR0FBRyxLQUFLLEtBQUssU0FBVSxJQUFJLEVBQ3hDLGVBQWUsR0FBRyxTQUFVLElBQUk7QUFFbkMsV0FBSyxlQUFlLEtBQUssTUFBTSxJQUM1QixLQUFLLEdBQUcsTUFBTSx5QkFBeUI7QUFBQSxRQUN0QyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFdBQUssYUFBYSxLQUFLLE1BQU0sSUFDMUIsS0FBSyxHQUFHLEtBQUssc0NBQXNDO0FBQUEsUUFDbEQsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixXQUFLLGVBQWUsS0FBSyxNQUFNLElBQzVCLEtBQUssR0FBRyxHQUFHLElBQUk7QUFBQSxRQUNkLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLGFBQWE7QUFBQSxNQUNmLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsV0FBSyxlQUFlLEtBQUssTUFBTSxJQUM1QixVQUFVLEdBQUcsS0FBSyxLQUFLLElBQUksU0FBVSxDQUFDLEVBQ3RDLGVBQWUsR0FBRyxVQUFVLENBQUMsRUFDN0IsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQ3pDLFlBQU0sYUFBYSxLQUFLLE1BQU0sSUFDM0IsS0FBSyxHQUFHLEtBQUssY0FBYztBQUFBLFFBQzFCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsV0FBSyxhQUFhLEdBQUcsZUFBZSxNQUFNLEtBQUssYUFBYSxhQUFhLE9BQVEsQ0FBQztBQUNsRixXQUFLLGFBQWEsR0FBRyxjQUFjLE1BQU0sS0FBSyxhQUFhLGFBQWEsT0FBUSxDQUFDO0FBQ2pGLFdBQUssYUFBYSxHQUFHLGVBQWUsQ0FBQyxJQUEwQixJQUFZLElBQVksT0FBcUM7QUFDMUgsV0FBRyxnQkFBZ0I7QUFDbkIsYUFBSyxHQUFHLFVBQVU7QUFBQSxNQUNwQixDQUFDO0FBRUQsUUFBRSxJQUFJLENBQUMsT0FBTyxLQUFLLGNBQWMsS0FBSyxZQUFZLEtBQUssY0FBYyxLQUFLLGNBQWMsVUFBVSxDQUFDO0FBQ25HLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFTyxVQUF3QztBQUM3QyxhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxXQUFXLFNBQWlCLFdBQVcsU0FBVSxZQUFZLFVBQVUsY0FBYyxLQUFXO0FBQ3JHLFdBQUssVUFBVSxRQUFRLE9BQU87QUFDOUIsWUFBTSxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxLQUFLLFFBQVEsSUFBSSxLQUFLLFVBQVUsUUFBUSxFQUFFLENBQUM7QUFDNUUsV0FBSyxTQUFTLFFBQVEsR0FBRyxFQUFFLEVBQUUsYUFBYSxVQUFVLElBQUksRUFBRSxlQUFlLEdBQUcsV0FBVyxJQUFJO0FBQzNGLFdBQUssWUFBWSxXQUFXLElBQUk7QUFDaEMsV0FBSyxjQUFjO0FBQUEsSUFDckI7QUFBQSxJQUVPLFFBQVEsU0FBa0IsTUFBcUI7QUFDcEQsVUFBSSxNQUFNO0FBQ1IsYUFBSyxPQUFPLFFBQVEsSUFBSTtBQUN4QixjQUFNLElBQUksS0FBSyxJQUFJLEtBQUssUUFBUSxJQUFJLEtBQUssT0FBTyxRQUFRLEVBQUU7QUFDMUQsYUFBSyxNQUFNLFFBQVEsR0FBRyxFQUFFO0FBQUEsTUFDMUI7QUFDQSxXQUFLLFNBQVMsV0FBVyxPQUFPO0FBQUEsSUFDbEM7QUFBQSxJQUVPLE9BQU8sT0FBZSxRQUFzQjtBQUNqRCxXQUFLLFFBQVE7QUFDYixXQUFLLFFBQVE7QUFFYixZQUFNLFVBQVUsUUFBUSxPQUFPLFNBQVM7QUFDeEMsWUFBTSxXQUFXLFVBQVUsS0FBSyxJQUFJLElBQUksUUFBUSxNQUFNLEdBQUcsSUFBSTtBQUc3RCxZQUFNLFlBQVksS0FBSyxJQUFJLFNBQVMsVUFBVSxNQUFNLE1BQU0sR0FBRztBQUM3RCxZQUFNLGFBQWEsVUFBVSxRQUFRLE1BQU0sSUFBSSxRQUFRLE1BQU07QUFDN0QsWUFBTSxPQUFPLFVBQVUsS0FBSztBQUU1QixXQUFLLFNBQVMsWUFBWSxZQUFZLElBQUk7QUFDMUMsV0FBSyxTQUFTLFNBQVMsUUFBUTtBQUUvQixZQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssWUFBWSxRQUFRO0FBQ2pELFdBQUssU0FBUyxRQUFRLFFBQVEsRUFBRTtBQUdoQyxZQUFNLFdBQVcsQ0FBQyxTQUFTLElBQUk7QUFDL0IsWUFBTSxRQUFRLFNBQVMsTUFBTTtBQUc3QixZQUFNLEtBQUs7QUFDWCxXQUFLLFNBQVMsWUFBWSxJQUFJLEdBQUc7QUFDakMsV0FBSyxPQUFPLFlBQVksS0FBSyxPQUFPLElBQUksR0FBRztBQUMzQyxXQUFLLFNBQVMsWUFBWSxJQUFJLENBQUMsRUFBRSxRQUFRLE9BQU8sSUFBSSxFQUFFO0FBQ3RELFdBQUssUUFBUSxZQUFZLElBQUksQ0FBQztBQUc5QixZQUFNLEtBQUssV0FBVztBQUN0QixXQUFLLFNBQVMsWUFBWSxJQUFJLEdBQUc7QUFDakMsV0FBSyxPQUFPLFlBQVksS0FBSyxPQUFPLElBQUksR0FBRztBQUMzQyxXQUFLLFNBQVMsWUFBWSxJQUFJLENBQUMsRUFBRSxRQUFRLE9BQU8sSUFBSSxFQUFFO0FBQ3RELFdBQUssUUFBUSxZQUFZLElBQUksQ0FBQztBQUc5QixZQUFNLEtBQUssV0FBVyxPQUFPLElBQUk7QUFDakMsV0FBSyxRQUFRLFlBQVksS0FBSyxJQUFJLENBQUM7QUFDbkMsV0FBSyxTQUFTLFlBQVksS0FBSyxJQUFJLEdBQUc7QUFDdEMsV0FBSyxPQUFPLFlBQVksS0FBSyxJQUFJLENBQUM7QUFHbEMsWUFBTSxLQUFLLFdBQVcsT0FBTyxJQUFJO0FBQ2pDLFdBQUssUUFBUSxZQUFZLElBQUksR0FBRztBQUNoQyxXQUFLLFVBQVUsWUFBWSxJQUFJLENBQUMsRUFBRSxRQUFRLE9BQU8sSUFBSSxDQUFDO0FBQ3RELFdBQUssU0FBUyxZQUFZLElBQUksQ0FBQztBQUcvQixXQUFLLFFBQVEsWUFBWSxRQUFRLElBQUksSUFBSTtBQUN6QyxXQUFLLFFBQVEsU0FBUyxVQUFVLE9BQU8sQ0FBQztBQUd4QyxXQUFLLFlBQVksWUFBWSxRQUFRLEdBQUcsUUFBUSxVQUFVLEtBQUssR0FBRztBQUNsRSxXQUFLLFlBQVksU0FBUyxVQUFVLE9BQU8sQ0FBQztBQUc1QyxXQUFLLFNBQVMsWUFBWSxRQUFRLEdBQUcsVUFBVSxVQUFVLEtBQUssR0FBRztBQUNqRSxXQUFLLFNBQVMsU0FBUyxVQUFVLE9BQU8sQ0FBQztBQUd6QyxZQUFNLFlBQVksVUFBVSxLQUFLLElBQUksT0FBTyxRQUFRLE1BQU0sR0FBRyxJQUFJO0FBQ2pFLFdBQUssVUFBVSxZQUFZLFFBQVEsR0FBRyxVQUFVLFVBQVUsS0FBSyxHQUFHO0FBQ2xFLFdBQUssVUFBVSxTQUFTLFNBQVM7QUFHakMsWUFBTSxhQUFhLElBQUksTUFBTTtBQUM3QixZQUFNLFNBQVMsQ0FBQyxhQUFhO0FBQzdCLFdBQUssWUFBWSxRQUFRLENBQUMsS0FBSyxNQUFNO0FBQ25DLFlBQUksVUFBVSxZQUFZLFNBQVMsS0FBSyxJQUFJLEtBQUssQ0FBQztBQUFBLE1BQ3BELENBQUM7QUFDRCxXQUFLLE9BQU8sWUFBWSxTQUFTLElBQUksTUFBTSxJQUFJLENBQUM7QUFHaEQsV0FBSyxTQUFTLFlBQVksUUFBUSxHQUFHLFNBQVMsQ0FBQyxFQUFFLFFBQVEsT0FBTyxNQUFNO0FBQ3RFLFlBQU0sWUFBWSxLQUFLLElBQUksSUFBSSxRQUFRLE1BQU0sTUFBTSxTQUFTLE1BQU0sR0FBRztBQUNyRSxXQUFLLFVBQVUsWUFBWSxRQUFRLEdBQUcsU0FBUyxDQUFDLEVBQUUsU0FBUyxTQUFTO0FBRXBFLFdBQUssV0FBVyxZQUFZLFFBQVEsR0FBRyxTQUFTLENBQUMsRUFBRSxRQUFRLE9BQU8sTUFBTTtBQUN4RSxZQUFNLFdBQVcsS0FBSyxJQUFJLElBQUksUUFBUSxNQUFNLE1BQU0sU0FBUyxNQUFNLEdBQUc7QUFDcEUsV0FBSyxZQUFZLFlBQVksUUFBUSxHQUFHLFNBQVMsQ0FBQyxFQUFFLFNBQVMsUUFBUTtBQUFBLElBQ3ZFO0FBQUEsSUFFTyxPQUFPLE1BQXFCLElBQWtCO0FBQ25ELFlBQU0sWUFBWSxLQUFLLFdBQVc7QUFDbEMsV0FBSyxTQUFTLFdBQVcsU0FBUztBQUNsQyxXQUFLLFVBQVUsV0FBVyxTQUFTO0FBQ25DLFdBQUssV0FBVyxXQUFXLEtBQUssV0FBVyxPQUFPO0FBQ2xELFdBQUssYUFBYSxXQUFXLEtBQUssV0FBVyxjQUFjLEtBQUssV0FBVyxTQUFTO0FBRXBGLFVBQUksS0FBSyxjQUFjLEdBQUc7QUFDeEIsYUFBSyxlQUFlO0FBQ3BCLFlBQUksS0FBSyxlQUFlLEdBQUc7QUFDekIsZUFBSyxZQUFZLFdBQVcsS0FBSztBQUFBLFFBQ25DO0FBQUEsTUFDRjtBQUNBLFVBQUksQ0FBQyxXQUFXO0FBQ2QsYUFBSyxZQUFZLFdBQVcsS0FBSztBQUNqQyxhQUFLLFNBQVMsV0FBVyxLQUFLO0FBQUEsTUFDaEM7QUFHQSxXQUFLLFFBQVEsUUFBUSxLQUFLLFFBQVEsUUFBUSxLQUFLO0FBQy9DLFdBQUssUUFBUSxTQUFTLEtBQUssUUFBUSxZQUFZLFNBQVM7QUFDeEQsV0FBSyxPQUFPLGVBQWUsR0FBRyxLQUFLLFFBQVEsV0FBVyxTQUFVLEdBQUc7QUFHbkUsWUFBTSxTQUFTLEtBQUssTUFBTSxlQUFBQyxRQUFPLEtBQUssTUFBTSxLQUFLLFdBQVcsR0FBRyxHQUFHLENBQUM7QUFDbkUsV0FBSyxPQUFPLFFBQVEsR0FBRyxNQUFNLEdBQUc7QUFDaEMsV0FBSyxRQUFRLFFBQVMsS0FBSyxTQUFTLFFBQVEsU0FBVTtBQUN0RCxXQUFLLFFBQVEsYUFBYSxTQUFTLEtBQUssV0FBVyxLQUFLLGFBQWEsVUFBVyxPQUFRO0FBRXhGLFlBQU0sU0FBUyxLQUFLLE1BQU0sZUFBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxRQUFRLEdBQUcsR0FBRyxDQUFDO0FBQ2hFLFdBQUssT0FBTyxRQUFRLEdBQUcsTUFBTSxHQUFHO0FBQ2hDLFdBQUssUUFBUSxRQUFTLEtBQUssU0FBUyxRQUFRLFNBQVU7QUFDdEQsV0FBSyxRQUFRLGFBQWEsU0FBUyxLQUFLLFdBQVcsUUFBUTtBQUUzRCxXQUFLLFNBQVMsUUFBUSxTQUFTLEtBQUssS0FBSyxFQUFFO0FBQzNDLFdBQUssT0FBTyxRQUFRLEdBQUcsS0FBSyxrQkFBa0IsWUFBWTtBQUUxRCxXQUFLLFFBQVEsUUFBUSxJQUFJLEtBQUssSUFBSSxJQUFJLEtBQUssUUFBUSxXQUFNLEtBQUssS0FBSyxPQUFJO0FBQ3ZFLFdBQUssU0FBUyxRQUFRLEtBQUssVUFBVSxRQUFRLGVBQUFBLFFBQU8sS0FBSyxNQUFNLEtBQUssY0FBYyxHQUFHLENBQUM7QUFHdEYsWUFBTSxPQUFvQyxFQUFFLE9BQU8sS0FBSyxRQUFRLEtBQUssY0FBYyxJQUFJO0FBQ3ZGLFlBQU0sU0FBc0MsRUFBRSxPQUFPLEdBQUcsUUFBUSxHQUFHLGNBQWMsR0FBRztBQUNwRixpQkFBVyxPQUFPLEtBQUssYUFBYTtBQUNsQyxjQUFNLFVBQVUsS0FBSyxRQUFRLElBQUksSUFBSTtBQUNyQyxjQUFNLFNBQVMsS0FBSyxhQUFhLElBQUksSUFBSTtBQUN6QyxZQUFJLE1BQU0sUUFBUSxTQUFTLElBQUksR0FBRyxPQUFPLFFBQVEsQ0FBQyxDQUFDLGFBQWEsSUFBSSxPQUFPLEtBQUssS0FBSyxJQUFJLElBQUksQ0FBQyxHQUFHO0FBQ2pHLFlBQUksTUFBTSxTQUFTLFNBQVMsSUFBSSxZQUFZLFVBQVUsSUFBSSxZQUFZLFNBQVM7QUFDL0UsWUFBSSxHQUFHLGFBQWEsU0FBUyxJQUFJLFVBQVcsVUFBVSxJQUFJLFVBQVcsUUFBVSxJQUFJO0FBQ25GLFlBQUksR0FBRyxlQUFlLEdBQUcsU0FBUyxJQUFJLFVBQVcsVUFBVSxJQUFJLFdBQVcsU0FBVSxHQUFHO0FBQ3ZGLFlBQUksS0FBSyxTQUFTLFVBQVUsS0FBSyxTQUFTLElBQUksSUFBSSxJQUFJO0FBQ3RELFlBQUksVUFBVSxRQUFRLFNBQVMsSUFBSyxNQUFNLFNBQVUsT0FBTyxJQUFJLElBQUksSUFBSTtBQUFBLE1BQ3pFO0FBR0EsWUFBTSxTQUFTLEtBQUssTUFBTSxlQUFBQSxRQUFPLEtBQUssTUFBTSxLQUFLLEtBQUssR0FBRyxHQUFHLENBQUM7QUFDN0QsV0FBSyxPQUFPLFFBQVEsR0FBRyxNQUFNLEdBQUc7QUFDaEMsV0FBSyxRQUFRLFFBQVMsS0FBSyxTQUFTLFFBQVEsU0FBVTtBQUN0RCxVQUFJLEtBQUssV0FBVztBQUNsQixhQUFLLFNBQVMsUUFBUSxrQkFBa0I7QUFDeEMsYUFBSyxNQUFNLGFBQWEsU0FBVSxJQUFJLEVBQUUsZUFBZSxHQUFHLFVBQVUsQ0FBQztBQUFBLE1BQ3ZFLFdBQVcsVUFBVSxJQUFJO0FBQ3ZCLGFBQUssU0FBUyxRQUFRLEtBQUssYUFBYSxpQkFBaUIsb0JBQW9CO0FBQzdFLGFBQUssTUFBTSxhQUFhLEtBQUssYUFBYSxVQUFXLFNBQVUsSUFBSSxFQUFFLGVBQWUsS0FBSyxTQUFVLElBQUk7QUFBQSxNQUN6RyxPQUFPO0FBQ0wsYUFBSyxTQUFTLFFBQVEsbUJBQW1CO0FBQ3pDLGFBQUssTUFBTSxhQUFhLFNBQVUsR0FBRyxFQUFFLGVBQWUsR0FBRyxTQUFVLEdBQUc7QUFBQSxNQUN4RTtBQUdBLFVBQUksS0FBSyxXQUFXLFdBQVc7QUFDN0IsYUFBSyxhQUFhLFFBQVEsdUJBQXVCLEVBQUUsU0FBUyxTQUFTO0FBQ3JFLGFBQUssV0FBVyxRQUFRLGlCQUFpQixLQUFLLFFBQVEscUJBQXFCO0FBQUEsTUFDN0UsV0FBVyxLQUFLLFdBQVcsWUFBWTtBQUNyQyxhQUFLLGFBQWEsUUFBUSxLQUFLLGNBQWMsa0JBQWtCLEVBQUUsU0FBUyxTQUFTO0FBQ25GLGFBQUssV0FBVyxRQUFRLGdCQUFnQixLQUFLLElBQUksV0FBTSxLQUFLLFFBQVEsS0FBSyxLQUFLLEtBQUssUUFBSztBQUFBLE1BQzFGO0FBRUEsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLFdBQVcsWUFBWTtBQUMzRCxhQUFLLGFBQWE7QUFBQSxVQUNoQixnQkFBZ0IsS0FBSyxLQUFLLHNCQUFzQixLQUFLLFNBQVM7QUFBQSx1QkFDcEMsS0FBSyxrQkFBa0IsdUJBQXVCLEtBQUssY0FBYztBQUFBLGFBQzNFLE1BQU0seUJBQXlCLE1BQU07QUFBQSxRQUN2RDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FMbm5CTyxNQUFNLFlBQU4sY0FBd0IsZUFBQUMsUUFBTyxNQUFNO0FBQUEsSUFDbEM7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLGFBQXdDLENBQUM7QUFBQSxJQUV6QyxRQUFzQixDQUFDO0FBQUEsSUFDdkIsU0FBd0IsQ0FBQztBQUFBLElBQ3pCLGFBQWdDLENBQUM7QUFBQSxJQUNqQyxZQUE4QixDQUFDO0FBQUEsSUFDL0IsWUFBWTtBQUFBO0FBQUEsSUFHWixTQUFxQjtBQUFBLElBQ3JCLFNBQVM7QUFBQSxJQUNULFVBQVU7QUFBQSxJQUNWLFFBQVE7QUFBQSxJQUNSLFlBQVk7QUFBQSxJQUNaLFNBQVM7QUFBQSxJQUNULE1BQU07QUFBQSxJQUNOLGlCQUFpQjtBQUFBLElBQ2pCLHFCQUFxQjtBQUFBLElBQ3JCLGlCQUFpQjtBQUFBLElBQ2pCLGVBQWU7QUFBQSxJQUNmLFFBQVE7QUFBQSxJQUNSLGFBQWE7QUFBQSxJQUViLFlBQVk7QUFBQSxJQUNaLGNBQWM7QUFBQSxJQUNkLGFBQWE7QUFBQSxJQUNiLG9CQUFvQjtBQUFBLElBQ3BCLGFBQWE7QUFBQSxJQUNiLGdCQUFnQjtBQUFBLElBQ2hCLGVBQWU7QUFBQSxJQUNmLGtCQUFrQjtBQUFBLElBQ2xCLGVBQWU7QUFBQSxJQUNmLHFCQUFxQixvQkFBSSxJQUFZO0FBQUEsSUFDckMsa0JBQWtCLG9CQUFJLElBQVk7QUFBQSxJQUNsQyxhQUFhO0FBQUEsSUFDYixXQUFXO0FBQUE7QUFBQSxJQUdYLFVBQXVDO0FBQUEsTUFDN0MsT0FBTztBQUFBLE1BQ1AsUUFBUTtBQUFBLE1BQ1IsY0FBYztBQUFBLElBQ2hCO0FBQUEsSUFDUSxlQUE0QztBQUFBLE1BQ2xELE9BQU87QUFBQSxNQUNQLFFBQVE7QUFBQSxNQUNSLGNBQWM7QUFBQSxJQUNoQjtBQUFBO0FBQUEsSUFHUSxrQkFBeUM7QUFBQSxJQUN6QyxjQUFpQztBQUFBO0FBQUEsSUFHakMsYUFBeUI7QUFBQSxNQUMvQixlQUFlO0FBQUEsTUFDZixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsSUFDVDtBQUFBLElBQ1E7QUFBQSxJQUNBO0FBQUEsSUFFUixjQUFjO0FBQ1osWUFBTSxXQUFXO0FBQUEsSUFDbkI7QUFBQSxJQUVPLE9BQWE7QUFDbEIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxTQUFTO0FBQ2QsV0FBSyxVQUFVO0FBQ2YsV0FBSyxRQUFRLENBQUM7QUFDZCxXQUFLLFNBQVMsQ0FBQztBQUNmLFdBQUssYUFBYSxDQUFDO0FBQ25CLFdBQUssWUFBWSxDQUFDO0FBQ2xCLFdBQUssYUFBYSxDQUFDO0FBQ25CLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssY0FBYztBQUFBLElBQ3JCO0FBQUEsSUFFTyxTQUFlO0FBQ3BCLFdBQUssT0FBTyxJQUFJLFlBQVk7QUFDNUIsV0FBSyxRQUFRLElBQUksYUFBYSxNQUFNLEtBQUssV0FBVyxLQUFLO0FBR3pELHNCQUFnQixZQUFZLEVBQUUsS0FBSyxDQUFDLFFBQVE7QUFDMUMsYUFBSyxhQUFhO0FBQ2xCLGFBQUssTUFBTSxTQUFTLElBQUksS0FBSztBQUFBLE1BQy9CLENBQUM7QUFDRCxXQUFLLHNCQUFzQixnQkFBZ0IsaUJBQWlCLE1BQU0sS0FBSyxVQUFVO0FBR2pGLFdBQUssVUFBVSxLQUFLLElBQUksTUFBTSxVQUFVLEdBQUcsVUFBVSxHQUFHLFlBQVksRUFBRSxTQUFTLENBQUM7QUFHaEYsV0FBSyxnQkFBZ0IsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFDbkQsV0FBSyxLQUFLLGlCQUFpQixLQUFLLGFBQWE7QUFFN0MsV0FBSyxpQkFBaUIsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFDcEQsV0FBSyxRQUFRLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBRzVDLFdBQUssbUJBQW1CLEtBQUssSUFDMUIsTUFBTSxLQUFLLEtBQUssWUFBWSxFQUM1QixlQUFlLEtBQUssR0FBRyxFQUN2QixTQUFTLEVBQUU7QUFHZCxZQUFNLGFBQXNEO0FBQUEsUUFDMUQsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsTUFDbkI7QUFDQSxXQUFLLFdBQVc7QUFBQSxRQUNkLEtBQUssSUFBSSxLQUFLLEtBQUssS0FBSyw0QkFBNEIsRUFBRSxHQUFHLFlBQVksT0FBTyxVQUFVLE9BQU8sVUFBVSxDQUFDLEVBQUUsVUFBVSxHQUFHLEVBQUUsU0FBUyxFQUFFO0FBQUEsUUFDcEksS0FBSyxJQUFJLEtBQUssS0FBSyxLQUFLLHFCQUFxQixFQUFFLEdBQUcsWUFBWSxPQUFPLFVBQVUsQ0FBQyxFQUFFLFVBQVUsR0FBRyxFQUFFLFNBQVMsRUFBRTtBQUFBLFFBQzVHLEtBQUssSUFBSSxLQUFLLEtBQUssS0FBSyxpQkFBaUIsVUFBVSxFQUFFLFVBQVUsR0FBRyxFQUFFLFNBQVMsRUFBRTtBQUFBLFFBQy9FLEtBQUssSUFBSSxLQUFLLE1BQU0sS0FBSyxtQkFBbUIsRUFBRSxHQUFHLFlBQVksT0FBTyxVQUFVLENBQUMsRUFBRSxVQUFVLEdBQUcsRUFBRSxTQUFTLEVBQUU7QUFBQSxNQUM3RztBQUNBLFdBQUssaUJBQWlCLEtBQUssSUFDeEIsS0FBSyxNQUFNLEtBQUssb0JBQWU7QUFBQSxRQUM5QixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBR2QsV0FBSyxZQUFZO0FBR2pCLFdBQUssaUJBQWlCO0FBR3RCLFdBQUssYUFBYTtBQUdsQixXQUFLLE1BQU0sSUFBSSxXQUFXLE1BQU07QUFBQSxRQUM5QixTQUFTLE1BQU0sS0FBSyxVQUFVO0FBQUEsUUFDOUIsV0FBVyxNQUFNLEtBQUssVUFBVTtBQUFBLFFBQ2hDLGNBQWMsTUFBTTtBQUNsQixnQkFBTSxJQUFJLEtBQUssTUFBTSxXQUFXO0FBQ2hDLGVBQUssV0FBVyxRQUFRO0FBQ3hCLDBCQUFnQixZQUFZLEtBQUssVUFBVTtBQUFBLFFBQzdDO0FBQUEsUUFDQSxjQUFjLE1BQU0sS0FBSyxXQUFXO0FBQUEsUUFDcEMsY0FBYyxDQUFDLFNBQVMsS0FBSyxXQUFXLElBQUk7QUFBQSxNQUM5QyxDQUFDO0FBRUQsWUFBTSxVQUFVLEtBQUssSUFBSSxRQUFRO0FBQ2pDLFdBQUssV0FBVyxLQUFLLFFBQVEsSUFBSSxHQUFHLEdBQUcsS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU07QUFDMUUsV0FBSyxTQUFTLFVBQVUsR0FBRyxDQUFDLEVBQUUsUUFBUSxDQUFDO0FBQ3ZDLFdBQUssUUFBUSxLQUFLLE9BQU8sT0FBTztBQUNoQyxpQkFBVyxTQUFTLEtBQUssU0FBUyxNQUFNO0FBQ3RDLFlBQUksVUFBVSxTQUFTO0FBQ3JCLGVBQUssU0FBUyxPQUFPLEtBQUs7QUFBQSxRQUM1QjtBQUFBLE1BQ0Y7QUFHQSxXQUFLLFlBQVk7QUFHakIsV0FBSyxZQUFZLEtBQUssTUFBTSxPQUFPLEtBQUssTUFBTSxNQUFNO0FBQ3BELFdBQUssZ0JBQWdCLENBQUMsYUFBa0M7QUFDdEQsYUFBSyxZQUFZLFNBQVMsT0FBTyxTQUFTLE1BQU07QUFBQSxNQUNsRDtBQUNBLFdBQUssTUFBTSxHQUFHLFVBQVUsS0FBSyxhQUFhO0FBRzFDLFdBQUsscUJBQXFCO0FBRzFCLFdBQUsscUJBQXFCO0FBRzFCLFdBQUssT0FBTyxLQUFLLFlBQVksTUFBTTtBQUNqQyxZQUFJLEtBQUssZUFBZTtBQUN0QixlQUFLLE1BQU0sSUFBSSxVQUFVLEtBQUssYUFBYTtBQUFBLFFBQzdDO0FBQ0EsWUFBSSxLQUFLLHFCQUFxQjtBQUM1QixlQUFLLG9CQUFvQjtBQUFBLFFBQzNCO0FBQ0EsYUFBSyxNQUFNLFFBQVE7QUFBQSxNQUNyQixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsY0FBb0I7QUFDMUIsaUJBQVcsUUFBUSxLQUFLLEtBQUssV0FBVztBQUN0QyxjQUFNLFNBQVMsS0FBSyxLQUFLLGFBQWEsS0FBSyxLQUFLO0FBQ2hELGNBQU0sS0FBSyxPQUFPLElBQUksT0FBTyxLQUFLLEtBQUssT0FBTztBQUM5QyxjQUFNLEtBQUssT0FBTyxJQUFJLE9BQU8sS0FBSyxLQUFLLE9BQU87QUFDOUMsY0FBTSxRQUFRLEtBQUssTUFBTSxPQUFPLEtBQUssS0FBSyxNQUFNLE9BQU8sS0FBSyxLQUFLLElBQUk7QUFFckUsY0FBTSxTQUFTLEtBQUssSUFDakIsTUFBTSxJQUFJLElBQUksU0FBUyxDQUFDLEVBQ3hCLGVBQWUsSUFBSSxFQUFFLEVBQ3JCLFlBQVksS0FBSyxFQUNqQixTQUFTLEVBQUU7QUFFZCxjQUFNLFVBQVUsS0FBSyxJQUNsQixLQUFLLElBQUksSUFBSSxJQUFJLEVBQUUsRUFDbkIsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDLEVBQ3RDLFNBQVMsRUFBRTtBQUVkLGNBQU0sYUFBYSxLQUFLLElBQ3JCLEtBQUssSUFBSSxNQUFNLEtBQUssT0FBTyxJQUFJLE1BQU0sS0FBSyxNQUFNO0FBQUEsVUFDL0MsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFVBQ1IsaUJBQWlCO0FBQUEsUUFDbkIsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRTtBQUVkLGNBQU0sT0FBbUI7QUFBQSxVQUN2QixJQUFJLEtBQUs7QUFBQSxVQUNULE9BQU8sS0FBSztBQUFBLFVBQ1osR0FBRyxLQUFLO0FBQUEsVUFDUixNQUFNLEtBQUs7QUFBQSxVQUNYLE1BQU0sS0FBSztBQUFBLFVBQ1gsTUFBTSxLQUFLO0FBQUEsVUFDWCxPQUFPO0FBQUEsVUFDUCxhQUFhO0FBQUEsVUFDYjtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQSxVQUFVO0FBQUEsVUFDVixXQUFXO0FBQUEsVUFDWCxXQUFXO0FBQUEsUUFDYjtBQUVBLGdCQUFRLEdBQUcsZUFBZSxDQUFDLFNBQStCLEtBQWEsS0FBYSxPQUFxQztBQUN2SCxjQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLGFBQUcsZ0JBQWdCO0FBQ25CLGVBQUssTUFBTSxrQkFBa0I7QUFDN0IsZUFBSyxXQUFXO0FBQ2hCLGVBQUssWUFBWTtBQUNqQixlQUFLLGNBQWM7QUFDbkIsZUFBSztBQUFBLFFBQ1AsQ0FBQztBQUVELGFBQUssTUFBTSxLQUFLLElBQUk7QUFBQSxNQUN0QjtBQUFBLElBQ0Y7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixpQkFBVyxLQUFLLEtBQUssS0FBSyxhQUFhO0FBQ3JDLGNBQU0sSUFBSSxLQUFLLEtBQUssYUFBYSxDQUFDO0FBRWxDLGNBQU0sS0FBSyxFQUFFLElBQUk7QUFDakIsY0FBTSxLQUFLLEVBQUU7QUFDYixjQUFNLFNBQVMsS0FBSyxJQUNqQixNQUFNLElBQUksSUFBSSxjQUFjLENBQUMsRUFDN0IsZUFBZSxJQUFJLEVBQUUsRUFDckIsWUFBWSxLQUFLLEtBQUssQ0FBQyxFQUN2QixTQUFTLEVBQUUsRUFDWCxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFFekMsZUFBTyxHQUFHLGVBQWUsQ0FBQyxJQUEwQixJQUFZLElBQVksT0FBcUM7QUFDL0csY0FBSSxLQUFLLFdBQVcsVUFBVztBQUMvQixhQUFHLGdCQUFnQjtBQUNuQixlQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGVBQUssV0FBVztBQUFBLFFBQ2xCLENBQUM7QUFFRCxhQUFLLFdBQVcsS0FBSyxFQUFFLEdBQUcsT0FBTyxDQUFDO0FBQUEsTUFDcEM7QUFBQSxJQUNGO0FBQUEsSUFFUSxlQUFxQjtBQUMzQixXQUFLLEtBQUssUUFBUSxRQUFRLENBQUMsR0FBRyxRQUFRO0FBQ3BDLGNBQU0sSUFBSSxLQUFLLEtBQUssYUFBYSxDQUFDO0FBQ2xDLGNBQU0sT0FBTyxLQUFLLElBQ2YsT0FBTyxFQUFFLEdBQUcsRUFBRSxHQUFHLElBQUksVUFBVSxJQUFJLEVBQ25DLGVBQWUsR0FBRyxVQUFVLElBQUksRUFDaEMsU0FBUyxFQUFFLEVBQ1gsV0FBVyxLQUFLO0FBRW5CLGNBQU0sU0FBUyxLQUFLLElBQ2pCLE1BQU0sRUFBRSxHQUFHLEVBQUUsR0FBRyxXQUFXLENBQUMsRUFDNUIsZUFBZSxJQUFJLEVBQUUsRUFDckIsU0FBUyxFQUFFLEVBQ1gsV0FBVyxLQUFLLEVBQ2hCLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUV6QyxjQUFNLFFBQXFCO0FBQUEsVUFDekIsSUFBSTtBQUFBLFVBQ0o7QUFBQSxVQUNBLFNBQVM7QUFBQSxVQUNULFdBQVc7QUFBQSxVQUNYO0FBQUEsVUFDQTtBQUFBLFFBQ0Y7QUFFQSxlQUFPLEdBQUcsZUFBZSxDQUFDLElBQTBCLElBQVksSUFBWSxPQUFxQztBQUMvRyxjQUFJLEtBQUssV0FBVyxhQUFhLENBQUMsTUFBTSxRQUFTO0FBQ2pELGFBQUcsZ0JBQWdCO0FBQ25CLGVBQUssTUFBTSxrQkFBa0I7QUFDN0IsZUFBSyxVQUFVLEtBQUs7QUFBQSxRQUN0QixDQUFDO0FBRUQsYUFBSyxPQUFPLEtBQUssS0FBSztBQUFBLE1BQ3hCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxjQUFvQjtBQUUxQixXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDOUQsWUFBSSxLQUFLLFdBQVcsVUFBVztBQUMvQixjQUFNLEtBQUssS0FBSyxRQUFRLEtBQUssY0FBYyxRQUFRLEdBQUcsUUFBUSxDQUFDO0FBRS9ELFlBQUksS0FBSyxhQUFhO0FBQ3BCLGdCQUFNLElBQUksS0FBSztBQUNmLGdCQUFNLE9BQU8sS0FBSyxLQUFLLGlCQUFpQixHQUFHLEdBQUcsR0FBRyxHQUFHLEVBQUUsTUFBTSxFQUFFLElBQUk7QUFDbEUsY0FBSSxLQUFLLElBQUksT0FBTyxFQUFFLENBQUMsSUFBSSxNQUFPO0FBQ2hDLGNBQUUsWUFBWTtBQUNkLGNBQUUsSUFBSTtBQUNOLGlCQUFLLGtCQUFrQixDQUFDO0FBQUEsVUFDMUI7QUFBQSxRQUNGLFdBQVcsS0FBSyxpQkFBaUI7QUFDL0IsZ0JBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBRSxPQUFPLFlBQVksR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUFBLFFBQ2pDO0FBQUEsTUFDRixDQUFDO0FBRUQsV0FBSyxNQUFNLEdBQUcsYUFBYSxNQUFNO0FBQy9CLFlBQUksS0FBSyxhQUFhO0FBQ3BCLGdCQUFNLElBQUksS0FBSztBQUNmLGNBQUksQ0FBQyxFQUFFLFdBQVc7QUFDaEIsaUJBQUssY0FBYyxDQUFDO0FBQUEsVUFDdEI7QUFDQSxZQUFFLFdBQVc7QUFDYixlQUFLLGNBQWM7QUFBQSxRQUNyQjtBQUNBLFlBQUksS0FBSyxpQkFBaUI7QUFDeEIsZ0JBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBRSxVQUFVO0FBQ1osZUFBSyxtQkFBbUIsQ0FBQztBQUN6QixlQUFLLGtCQUFrQjtBQUFBLFFBQ3pCO0FBQUEsTUFDRixDQUFDO0FBR0QsV0FBSyxNQUFNLFVBQVUsR0FBRyxpQkFBaUIsTUFBTTtBQUM3QyxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLFlBQUksS0FBSyxXQUFXLFdBQVcsS0FBSyxXQUFXLGNBQWMsS0FBSyxXQUFXLFdBQVc7QUFDdEYsZUFBSyxVQUFVO0FBQUEsUUFDakIsV0FBVyxLQUFLLFdBQVcsV0FBVztBQUNwQyxlQUFLLFdBQVc7QUFBQSxRQUNsQjtBQUFBLE1BQ0YsQ0FBQztBQUNELFdBQUssTUFBTSxVQUFVLEdBQUcsaUJBQWlCLE1BQU07QUFDN0MsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixZQUFJLEtBQUssV0FBVyxXQUFXO0FBQzdCLGVBQUssVUFBVTtBQUFBLFFBQ2pCO0FBQUEsTUFDRixDQUFDO0FBQ0QsV0FBSyxNQUFNLFVBQVUsR0FBRyxlQUFlLE1BQU0sS0FBSyxXQUFXLE9BQU8sQ0FBQztBQUNyRSxXQUFLLE1BQU0sVUFBVSxHQUFHLGVBQWUsTUFBTSxLQUFLLFdBQVcsUUFBUSxDQUFDO0FBQ3RFLFdBQUssTUFBTSxVQUFVLEdBQUcsaUJBQWlCLE1BQU0sS0FBSyxXQUFXLGNBQWMsQ0FBQztBQUM5RSxXQUFLLE1BQU0sVUFBVSxHQUFHLGFBQWEsTUFBTTtBQUN6QyxjQUFNLElBQUksS0FBSyxNQUFNLFdBQVc7QUFDaEMsYUFBSyxXQUFXLFFBQVE7QUFDeEIsd0JBQWdCLFlBQVksS0FBSyxVQUFVO0FBQUEsTUFDN0MsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLFlBQVksT0FBZSxRQUFzQjtBQUN2RCxZQUFNLE1BQU0sS0FBSyxRQUFRO0FBQ3pCLFVBQUksQ0FBQyxJQUFLO0FBR1YsWUFBTSxRQUFRLFFBQVE7QUFDdEIsWUFBTSxRQUFRLFNBQVM7QUFDdkIsWUFBTSxPQUFPLEtBQUssSUFBSSxPQUFPLEtBQUs7QUFDbEMsVUFBSSxRQUFRLElBQUk7QUFDaEIsVUFBSSxTQUFTLFVBQVUsR0FBRyxVQUFVLENBQUM7QUFHckMsWUFBTSxXQUFXLFFBQVE7QUFDekIsWUFBTSxXQUFXLFNBQVM7QUFDMUIsWUFBTSxVQUFVLEtBQUssSUFBSSxXQUFXLE1BQU0sV0FBVyxJQUFJO0FBQ3pELFdBQUssUUFBUSxTQUFTLE9BQU87QUFFN0IsV0FBSyxJQUFJLE9BQU8sT0FBTyxNQUFNO0FBQUEsSUFDL0I7QUFBQSxJQUVRLGtCQUFrQixHQUFxQjtBQUM3QyxZQUFNLElBQUksS0FBSyxLQUFLLGFBQWEsRUFBRSxDQUFDO0FBQ3BDLFlBQU0sS0FBSyxFQUFFLElBQUksRUFBRSxLQUFLLEVBQUUsT0FBTztBQUNqQyxZQUFNLEtBQUssRUFBRSxJQUFJLEVBQUUsS0FBSyxFQUFFLE9BQU87QUFDakMsWUFBTSxRQUFRLEtBQUssTUFBTSxFQUFFLEtBQUssRUFBRSxNQUFNLEVBQUUsS0FBSyxFQUFFLElBQUk7QUFDckQsUUFBRSxPQUFPLFlBQVksSUFBSSxFQUFFLEVBQUUsWUFBWSxLQUFLO0FBQzlDLFFBQUUsUUFBUSxZQUFZLElBQUksRUFBRTtBQUM1QixRQUFFLFdBQVcsWUFBWSxJQUFJLE1BQU0sRUFBRSxPQUFPLElBQUksTUFBTSxHQUFHO0FBQUEsSUFDM0Q7QUFBQSxJQUVRLGNBQWMsR0FBcUI7QUFDekMsVUFBSSxFQUFFLFVBQVUsV0FBVztBQUV6QixVQUFFLFFBQVE7QUFDVixVQUFFLGNBQWM7QUFDaEIsVUFBRSxPQUFPLFNBQVMsQ0FBQztBQUNuQixVQUFFLFdBQVcsUUFBUSxJQUFJLEVBQUUsU0FBUyxTQUFTO0FBQzdDLGFBQUssTUFBTSxLQUFLLGtCQUFrQixJQUFJO0FBQ3RDLGFBQUssa0JBQWtCLEVBQUUsT0FBTyxHQUFHLEVBQUUsT0FBTyxJQUFJLElBQUksYUFBYSxTQUFTO0FBQzFFO0FBQUEsTUFDRjtBQUVBLFVBQUksRUFBRSxVQUFVLFVBQVU7QUFDeEIsVUFBRSxRQUFRO0FBQ1YsVUFBRSxPQUFPLFNBQVMsQ0FBQztBQUNuQixVQUFFLFdBQVcsUUFBUSxRQUFRLEVBQUUsU0FBUyxTQUFTO0FBQ2pELGFBQUssTUFBTSxLQUFLLG1CQUFtQixJQUFJO0FBQUEsTUFDekMsT0FBTztBQUNMLFVBQUUsUUFBUTtBQUNWLFVBQUUsT0FBTyxTQUFTLENBQUM7QUFDbkIsVUFBRSxXQUFXLFFBQVEsSUFBSSxFQUFFLFNBQVMsU0FBUztBQUM3QyxhQUFLLE1BQU0sS0FBSyxtQkFBbUIsSUFBSTtBQUFBLE1BQ3pDO0FBQUEsSUFDRjtBQUFBLElBRVEsVUFBVSxPQUEwQjtBQUMxQyxZQUFNLFVBQVU7QUFDaEIsWUFBTSxZQUFZO0FBQ2xCLFlBQU0sT0FBTyxTQUFTLENBQUM7QUFDdkIsWUFBTSxLQUFLLFdBQVcsS0FBSztBQUMzQixXQUFLLFNBQVM7QUFDZCxXQUFLLE1BQU0sS0FBSyxrQkFBa0IsR0FBRztBQUNyQyxXQUFLLGtCQUFrQixNQUFNLE9BQU8sR0FBRyxNQUFNLE9BQU8sSUFBSSxJQUFJLG9CQUFvQixTQUFTO0FBQ3pGLFdBQUssS0FBSyxZQUFZLE1BQU0sTUFBTTtBQUNoQyxZQUFJLENBQUMsTUFBTSxTQUFTO0FBQ2xCLGdCQUFNLE9BQU8sV0FBVyxLQUFLO0FBQUEsUUFDL0I7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixXQUFLLE1BQU0sa0JBQWtCO0FBQzdCLFdBQUssTUFBTSxLQUFLLGdCQUFnQixJQUFJO0FBRXBDLFdBQUssU0FBUztBQUNkLFdBQUssU0FBUztBQUNkLFdBQUssUUFBUTtBQUNiLFdBQUssWUFBWTtBQUNqQixXQUFLLFNBQVM7QUFDZCxXQUFLLE1BQU07QUFDWCxXQUFLLGlCQUFpQjtBQUN0QixXQUFLLHFCQUFxQjtBQUMxQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGVBQWU7QUFDcEIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxhQUFhO0FBQ2xCLFdBQUssWUFBWTtBQUNqQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssYUFBYTtBQUNsQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssbUJBQW1CLE1BQU07QUFDOUIsV0FBSyxnQkFBZ0IsTUFBTTtBQUMzQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxXQUFXO0FBRWhCLFdBQUssVUFBVSxFQUFFLE9BQU8sR0FBRyxRQUFRLEdBQUcsY0FBYyxFQUFFO0FBQ3RELFdBQUssZUFBZSxFQUFFLE9BQU8sR0FBRyxRQUFRLEdBQUcsY0FBYyxFQUFFO0FBRzNELGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxNQUFNLFFBQVEsS0FBSztBQUMxQyxjQUFNLElBQUksS0FBSyxNQUFNLENBQUM7QUFDdEIsVUFBRSxJQUFJLEtBQUssS0FBSyxVQUFVLENBQUMsRUFBRTtBQUM3QixVQUFFLFFBQVE7QUFDVixVQUFFLGNBQWM7QUFDaEIsVUFBRSxPQUFPLFNBQVMsQ0FBQztBQUNuQixVQUFFLFdBQVcsUUFBUSxJQUFJLEVBQUUsU0FBUyxTQUFTO0FBQzdDLGFBQUssa0JBQWtCLENBQUM7QUFBQSxNQUMxQjtBQUdBLGlCQUFXLEtBQUssS0FBSyxRQUFRO0FBQzNCLFVBQUUsVUFBVTtBQUNaLFVBQUUsWUFBWTtBQUNkLFVBQUUsT0FBTyxXQUFXLEtBQUs7QUFDekIsVUFBRSxLQUFLLFdBQVcsS0FBSztBQUFBLE1BQ3pCO0FBR0EsV0FBSyxlQUFlO0FBQ3BCLFdBQUssY0FBYyxXQUFXLElBQUk7QUFDbEMsV0FBSyxjQUFjLFNBQVMsSUFBSTtBQUVoQyxZQUFNLElBQUksTUFBTSxDQUFDO0FBQ2pCLFdBQUssSUFBSSxXQUFXLFdBQVcsRUFBRSxLQUFLLFlBQVksQ0FBQyxLQUFLLEVBQUUsS0FBSyxVQUFPLFNBQVUsU0FBVSxHQUFHO0FBQzdGLFdBQUssSUFBSSxRQUFRLE1BQU0sNkZBQW1GO0FBQUEsSUFDNUc7QUFBQSxJQUVRLGlCQUF1QjtBQUM3QixpQkFBVyxLQUFLLEtBQUssV0FBVztBQUM5QixVQUFFLE9BQU8sUUFBUTtBQUFBLE1BQ25CO0FBQ0EsV0FBSyxZQUFZLENBQUM7QUFDbEIsV0FBSyxrQkFBa0I7QUFBQSxJQUN6QjtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFlBQU0sUUFBd0IsQ0FBQyxXQUFXLFNBQVMsUUFBUSxTQUFTLFNBQVMsV0FBVyxNQUFNO0FBQzlGLFlBQU0sUUFBUSxDQUFDLEdBQUcsTUFBTTtBQUN0QixhQUFLLGNBQWMsR0FBRyxPQUFPLElBQUksSUFBSTtBQUFBLE1BQ3ZDLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxjQUFjLE1BQW9CLFNBQVMsTUFBTSxlQUFtQztBQUMxRixZQUFNLElBQUksS0FBSyxLQUFLLGFBQWEsTUFBTTtBQUN2QyxZQUFNLFVBQVUsZUFBQUEsUUFBTyxLQUFLLGFBQWEsSUFBSSxDQUFDO0FBQzlDLFlBQU0sS0FBSyxFQUFFLElBQUksRUFBRSxLQUFLO0FBQ3hCLFlBQU0sS0FBSyxFQUFFLElBQUksRUFBRSxLQUFLO0FBRXhCLFVBQUk7QUFDSixVQUFJLGVBQWU7QUFDakIsY0FBTSxTQUFTLGtCQUFrQixVQUFVLElBQUksa0JBQWtCLFdBQVcsSUFBSTtBQUNoRixpQkFBUyxLQUFLLElBQUksTUFBTSxJQUFJLElBQUksWUFBWSxNQUFNLEVBQUUsZUFBZSxJQUFJLEVBQUUsRUFBRSxTQUFTLEVBQUU7QUFBQSxNQUN4RixXQUFXLFNBQVMsUUFBUTtBQUMxQixpQkFBUyxLQUFLLElBQUksTUFBTSxJQUFJLElBQUksV0FBVyxDQUFDLEVBQUUsZUFBZSxJQUFJLEVBQUUsRUFBRSxTQUFTLEVBQUU7QUFBQSxNQUNsRixPQUFPO0FBQ0wsY0FBTSxRQUFRLFNBQVMsWUFBWSxJQUFJLFNBQVMsVUFBVSxJQUFJLFNBQVMsVUFBVSxJQUFJO0FBQ3JGLGlCQUFTLEtBQUssSUFBSSxNQUFNLElBQUksSUFBSSxhQUFhLEtBQUssRUFBRSxlQUFlLElBQUksRUFBRSxFQUFFLFNBQVMsRUFBRTtBQUFBLE1BQ3hGO0FBRUEsVUFBSSxLQUFLLFVBQVU7QUFDakIsYUFBSyxTQUFTLE9BQU8sTUFBTTtBQUFBLE1BQzdCO0FBRUEsWUFBTSxNQUFzQjtBQUFBLFFBQzFCLElBQUksS0FBSztBQUFBLFFBQ1Q7QUFBQSxRQUNBLEdBQUc7QUFBQSxRQUNILGVBQWU7QUFBQSxRQUNmLFlBQVksZUFBQUEsUUFBTyxLQUFLLGFBQWEsTUFBTSxJQUFJO0FBQUEsUUFDL0M7QUFBQSxRQUNBLFlBQVk7QUFBQSxRQUNaLFNBQVM7QUFBQSxRQUNULG1CQUFtQjtBQUFBLFFBQ25CO0FBQUEsUUFDQSxhQUFhLGVBQUFBLFFBQU8sS0FBSyxhQUFhLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFBQSxNQUN0RDtBQUdBLGFBQU8sZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQzdDLGFBQU8sR0FBRyxlQUFlLENBQUMsSUFBMEIsSUFBWSxJQUFZLE9BQXFDO0FBQy9HLFlBQUksS0FBSyxXQUFXLGFBQWEsSUFBSSxXQUFZO0FBQ2pELFdBQUcsZ0JBQWdCO0FBQ25CLGFBQUssTUFBTSxrQkFBa0I7QUFFN0IsWUFBSSxJQUFJLGVBQWU7QUFDckIsZUFBSyxrQkFBa0IsR0FBRztBQUMxQjtBQUFBLFFBQ0Y7QUFFQSxZQUFJLElBQUksU0FBUyxhQUFhLElBQUksU0FBUyxTQUFTO0FBRWxELGNBQUksVUFBVTtBQUNkLGVBQUssa0JBQWtCO0FBQUEsUUFDekIsV0FBVyxJQUFJLFNBQVMsV0FBVyxJQUFJLEtBQUssS0FBSyxLQUFLLHVCQUF1QixNQUFNO0FBRWpGLGVBQUssV0FBVztBQUFBLFFBQ2xCLFdBQVcsSUFBSSxTQUFTLFFBQVE7QUFDOUIsY0FBSSxVQUFVO0FBQ2QsZUFBSyxrQkFBa0I7QUFBQSxRQUN6QjtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssVUFBVSxLQUFLLEdBQUc7QUFBQSxJQUN6QjtBQUFBLElBRVEsbUJBQW1CLEtBQTJCO0FBQ3BELFVBQUksSUFBSSxjQUFjLENBQUMsSUFBSSxPQUFPLE9BQVE7QUFDMUMsVUFBSSxJQUFJLFNBQVMsYUFBYSxJQUFJLFNBQVMsU0FBUztBQUVsRCxhQUFLLGFBQWEsS0FBSyxJQUFJO0FBQUEsTUFDN0IsV0FBVyxJQUFJLFNBQVMsUUFBUTtBQUU5QixjQUFNLE1BQU0sS0FBSyxLQUFLLHNCQUFzQixJQUFJLE9BQU8sR0FBRyxJQUFJLE9BQU8sQ0FBQztBQUN0RSxjQUFNLFVBQVUsZUFBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxJQUFJLE9BQU8sR0FBRyxJQUFJLE9BQU8sR0FBRyxJQUFJLEdBQUcsSUFBSSxDQUFDO0FBQ3JGLFlBQUksVUFBVSxJQUFJO0FBQ2hCLGVBQUssU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFNBQVMsQ0FBQztBQUN6QyxlQUFLLE1BQU0sS0FBSyxpQkFBaUIsSUFBSTtBQUNyQyxlQUFLLGtCQUFrQixJQUFJLE9BQU8sR0FBRyxJQUFJLE9BQU8sSUFBSSxJQUFJLHFCQUFxQixTQUFTO0FBQ3RGLGVBQUssZ0JBQWdCLEdBQUc7QUFBQSxRQUMxQixPQUFPO0FBRUwsZ0JBQU0sSUFBSSxLQUFLLEtBQUssYUFBYSxJQUFJLENBQUM7QUFDdEMsY0FBSSxPQUFPLFlBQVksRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUFBLFFBQ2pDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGtCQUFrQixLQUEyQjtBQUNuRCxZQUFNLE9BQU8sSUFBSTtBQUNqQixXQUFLLFFBQVEsSUFBSSxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssUUFBUSxJQUFJLElBQUksQ0FBQztBQUN2RCxXQUFLLE1BQU0sS0FBSyxlQUFlLElBQUk7QUFDbkMsWUFBTSxRQUFxQztBQUFBLFFBQ3pDLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGNBQWM7QUFBQSxNQUNoQjtBQUNBLFdBQUssa0JBQWtCLElBQUksT0FBTyxHQUFHLElBQUksT0FBTyxJQUFJLElBQUksTUFBTSxJQUFJLEdBQUcsU0FBUztBQUM5RSxXQUFLLGdCQUFnQixHQUFHO0FBQUEsSUFDMUI7QUFBQSxJQUVPLGFBQW1CO0FBQ3hCLFVBQUksS0FBSyxXQUFXLFVBQVc7QUFDL0IsV0FBSyxNQUFNLGtCQUFrQjtBQUU3QixVQUFJLEtBQUssTUFBTSxNQUFNLEtBQUssYUFBYSxnQkFBZ0IsR0FBRztBQUN4RCxhQUFLLE1BQU0sS0FBSyxnQkFBZ0IsR0FBRztBQUNuQztBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUssYUFBYSxnQkFBZ0IsR0FBRztBQUN2QyxhQUFLLE1BQU0sS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLEVBQUU7QUFBQSxNQUN0QztBQUNBLFdBQUssaUJBQWlCLEtBQUssSUFBSSxLQUFLLGdCQUFnQixHQUFHO0FBQ3ZELFdBQUssTUFBTSxLQUFLLFdBQVcsSUFBSTtBQUMvQixXQUFLLGtCQUFrQixNQUFNLEtBQUssd0JBQXdCLFNBQVM7QUFBQSxJQUNyRTtBQUFBLElBRU8sV0FBVyxNQUF5QjtBQUN6QyxVQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLFdBQUssTUFBTSxrQkFBa0I7QUFDN0IsVUFBSSxLQUFLLFFBQVEsSUFBSSxLQUFLLEtBQUssS0FBSyxhQUFhLElBQUksSUFBSSxFQUFHO0FBRTVELFdBQUssUUFBUSxJQUFJO0FBQ2pCLFdBQUssTUFBTSxLQUFLLGVBQWUsSUFBSTtBQUVuQyxVQUFJLFNBQVMsU0FBUztBQUNwQixhQUFLLGFBQWEsUUFBUTtBQUMxQixhQUFLLGVBQWU7QUFDcEIsYUFBSyxJQUFJLFdBQVcsc0RBQXNELFNBQVUsVUFBVSxHQUFHO0FBQUEsTUFDbkcsV0FBVyxTQUFTLFVBQVU7QUFDNUIsYUFBSyxhQUFhLFNBQVM7QUFDM0IsYUFBSyxJQUFJLFdBQVcsZ0RBQWdELFNBQVUsVUFBVSxHQUFHO0FBQUEsTUFDN0YsV0FBVyxTQUFTLGdCQUFnQjtBQUNsQyxhQUFLLGFBQWEsZUFBZTtBQUNqQyxhQUFLLE1BQU07QUFDWCxhQUFLLGlCQUFpQjtBQUN0QixhQUFLLElBQUksV0FBVyx5REFBeUQsU0FBVSxTQUFVLEdBQUc7QUFBQSxNQUN0RztBQUFBLElBQ0Y7QUFBQSxJQUVRLGFBQWEsS0FBcUIsUUFBdUI7QUFDL0QsVUFBSSxJQUFJLFdBQVk7QUFDcEIsVUFBSSxhQUFhO0FBQ2pCLFVBQUksb0JBQW9CO0FBQ3hCLFVBQUksZ0JBQWdCLEtBQUssS0FBSyxzQkFBc0IsSUFBSSxPQUFPLEdBQUcsSUFBSSxPQUFPLENBQUM7QUFDOUUsVUFBSSxPQUFPLG1CQUFtQjtBQUFBLElBQ2hDO0FBQUEsSUFFUSxnQkFBZ0IsS0FBMkI7QUFDakQsVUFBSSxJQUFJLFNBQVMsYUFBYSxJQUFJLFNBQVMsU0FBUztBQUNsRCxhQUFLO0FBQ0wsYUFBSztBQUNMLGFBQUssYUFBYTtBQUNsQixjQUFNLFVBQVUsSUFBSSxTQUFTLFlBQVksS0FBSztBQUM5QyxjQUFNLFNBQVMsSUFBSSxvQkFBb0IsS0FBSyxLQUFLLEtBQUssSUFBSSxJQUFJLEtBQUssUUFBUSxDQUFDO0FBQzVFLGNBQU0sTUFBTSxVQUFVO0FBQ3RCLGFBQUssU0FBUztBQUVkLGFBQUssTUFBTSxLQUFLLElBQUksS0FBSyxLQUFLLE1BQU0sR0FBRztBQUN2QyxhQUFLLE1BQU0sS0FBSyxlQUFlLElBQUk7QUFDbkMsYUFBSztBQUFBLFVBQ0gsSUFBSSxPQUFPO0FBQUEsVUFDWCxJQUFJLE9BQU8sSUFBSTtBQUFBLFVBQ2YsSUFBSSxvQkFBb0IsSUFBSSxHQUFHLGFBQWEsSUFBSSxHQUFHO0FBQUEsVUFDbkQ7QUFBQSxRQUNGO0FBQUEsTUFDRixXQUFXLElBQUksU0FBUyxTQUFTO0FBQy9CLGFBQUs7QUFDTCxhQUFLLFlBQVksS0FBSyxJQUFJLEtBQUssS0FBSyxZQUFZLEdBQUc7QUFDbkQsYUFBSyxTQUFTO0FBQ2QsYUFBSyxNQUFNLEtBQUssYUFBYSxHQUFHO0FBQ2hDLGFBQUssa0JBQWtCLElBQUksT0FBTyxHQUFHLElBQUksT0FBTyxJQUFJLElBQUksZ0JBQVcsU0FBUztBQUFBLE1BQzlFO0FBQ0EsV0FBSyxnQkFBZ0IsR0FBRztBQUFBLElBQzFCO0FBQUEsSUFFUSxnQkFBZ0IsS0FBMkI7QUFDakQsVUFBSSxLQUFLLG9CQUFvQixLQUFLO0FBQ2hDLGFBQUssa0JBQWtCO0FBQUEsTUFDekI7QUFDQSxVQUFJLE9BQU8sUUFBUTtBQUNuQixZQUFNLE1BQU0sS0FBSyxVQUFVLFFBQVEsR0FBRztBQUN0QyxVQUFJLFFBQVEsSUFBSTtBQUNkLGFBQUssVUFBVSxPQUFPLEtBQUssQ0FBQztBQUFBLE1BQzlCO0FBQUEsSUFDRjtBQUFBLElBRVEsa0JBQWtCLEdBQVcsR0FBVyxNQUFjLE9BQXFCO0FBQ2pGLFlBQU0sSUFBSSxLQUFLLElBQ1osS0FBSyxHQUFHLEdBQUcsTUFBTTtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWO0FBQUEsUUFDQSxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBRWQsVUFBSSxLQUFLLFVBQVU7QUFDakIsYUFBSyxTQUFTLE9BQU8sQ0FBQztBQUFBLE1BQ3hCO0FBRUEsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVM7QUFBQSxRQUNULEdBQUcsSUFBSTtBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLFFBQ04sWUFBWSxNQUFNLEVBQUUsUUFBUTtBQUFBLE1BQzlCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixZQUFNLE9BQU8sVUFBVSxjQUFjO0FBQ3JDLFVBQUksQ0FBQyxLQUFNO0FBQ1gsaUJBQVcsT0FBTyxNQUFNO0FBQ3RCLFlBQUksQ0FBQyxJQUFLO0FBQ1YsWUFBSSxJQUFJLFFBQVEsQ0FBQyxHQUFHLFdBQVcsS0FBSyxXQUFXLGFBQWEsS0FBSyxrQkFBa0IsS0FBSztBQUN0RixlQUFLLFdBQVc7QUFBQSxRQUNsQjtBQUNBLFlBQUksSUFBSSxRQUFRLENBQUMsR0FBRyxXQUFXLEtBQUssV0FBVyxXQUFXO0FBQ3hELGVBQUssVUFBVTtBQUFBLFFBQ2pCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLE9BQU8sT0FBZSxPQUFxQjtBQUNoRCxVQUFJLEtBQUssT0FBUTtBQUNqQixZQUFNLEtBQUssS0FBSyxJQUFJLFFBQVEsS0FBTSxJQUFJO0FBQ3RDLFdBQUssZUFBZSxFQUFFO0FBQUEsSUFDeEI7QUFBQSxJQUVPLGVBQWUsSUFBa0I7QUFDdEMsV0FBSyxXQUFXO0FBQ2hCLFdBQUssWUFBWTtBQUdqQixZQUFNLFlBQVksSUFBSSxRQUFRLEtBQUssSUFBSSxLQUFLLFdBQVcsS0FBSyxhQUFhLFFBQVEsSUFBSSxLQUFLLEVBQUU7QUFDNUYsV0FBSyxpQkFBaUIsU0FBVSxNQUFNLE1BQU8sU0FBUztBQUV0RCxZQUFNLFdBQVcsS0FBSyxhQUFhLFFBQVEsSUFBSSxPQUFPO0FBQ3RELFlBQU0sVUFBVSxLQUFLLGlCQUFpQixLQUFLLEtBQUssYUFBYSxlQUFlO0FBRzVFLFdBQUssS0FBSyxnQkFBZ0IsS0FBSyxnQkFBZ0IsS0FBSyxTQUFTLFVBQVUsS0FBSyxjQUFjLE9BQU87QUFDakcsV0FBSyxNQUFNLE1BQU07QUFHakIsaUJBQVcsTUFBTSxLQUFLLFlBQVk7QUFDaEMsV0FBRyxPQUFPLFNBQVMsVUFBVSxJQUFJLENBQUM7QUFBQSxNQUNwQztBQUVBLFVBQUksS0FBSyxXQUFXLFdBQVc7QUFDN0IsYUFBSyxjQUFjLElBQUksVUFBVSxPQUFPO0FBQUEsTUFDMUMsT0FBTztBQUVMLGFBQUssY0FBYyxFQUFFO0FBQUEsTUFDdkI7QUFHQSxZQUFNLE9BQU8sTUFBTSxLQUFLLElBQUksS0FBSyxXQUFXLE1BQU0sU0FBUyxDQUFDLENBQUM7QUFDN0QsV0FBSyxJQUFJO0FBQUEsUUFDUDtBQUFBLFVBQ0UsUUFBUSxLQUFLO0FBQUEsVUFDYixXQUFXLEtBQUs7QUFBQSxVQUNoQixRQUFRLEtBQUs7QUFBQSxVQUNiLEtBQUssS0FBSztBQUFBLFVBQ1YsV0FBVztBQUFBLFVBQ1gsT0FBTyxLQUFLO0FBQUEsVUFDWixXQUFXLEtBQUssV0FBVztBQUFBLFVBQzNCLG9CQUFvQixLQUFLO0FBQUEsVUFDekIsZ0JBQWdCLEtBQUs7QUFBQSxVQUNyQixNQUFNLEtBQUs7QUFBQSxVQUNYLFVBQVUsTUFBTTtBQUFBLFVBQ2hCLFVBQVUsS0FBSztBQUFBLFVBQ2YsT0FBTyxLQUFLO0FBQUEsVUFDWixjQUFjLEtBQUssY0FBYyxLQUFLO0FBQUEsVUFDdEMsWUFBWSxLQUFLO0FBQUEsVUFDakIsY0FBYyxLQUFLO0FBQUEsVUFDbkIsT0FBTyxLQUFLLE1BQU0sUUFBUTtBQUFBLFVBQzFCLFNBQVMsS0FBSztBQUFBLFVBQ2QsY0FBYyxLQUFLO0FBQUEsVUFDbkIsWUFBWSxLQUFLO0FBQUEsUUFDbkI7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGNBQWMsSUFBa0I7QUFDdEMsZUFBUyxJQUFJLEtBQUssVUFBVSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDbkQsY0FBTSxJQUFJLEtBQUssVUFBVSxDQUFDO0FBQzFCLFVBQUUsS0FBSyxPQUFPLEtBQUssRUFBRTtBQUNyQixZQUFJLEVBQUUsS0FBSyxHQUFHO0FBQ1osWUFBRSxJQUFJO0FBQUEsUUFDUjtBQUNBLGNBQU0sSUFBSSxLQUFLLEtBQUssYUFBYSxFQUFFLENBQUM7QUFDcEMsY0FBTSxNQUFNLEtBQUssSUFBSSxLQUFLLFVBQVUsSUFBSSxFQUFFLFdBQVcsSUFBSTtBQUN6RCxVQUFFLE9BQU8sWUFBWSxFQUFFLElBQUksRUFBRSxNQUFNLEVBQUUsZ0JBQWdCLE1BQU0sRUFBRSxJQUFJLEVBQUUsTUFBTSxFQUFFLGdCQUFnQixJQUFJO0FBQUEsTUFDakc7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFjLElBQVksVUFBa0IsU0FBd0I7QUFDMUUsWUFBTSxPQUFPLE1BQU0sS0FBSyxJQUFJLEtBQUssV0FBVyxNQUFNLFNBQVMsQ0FBQyxDQUFDO0FBQzdELFdBQUssZUFBZTtBQUdwQixVQUFJLEtBQUssV0FBVyxHQUFHO0FBQ3JCLGFBQUssWUFBWTtBQUNqQixZQUFJLEtBQUssWUFBWSxHQUFHO0FBQ3RCLGVBQUssSUFBSSxRQUFRLEtBQUs7QUFBQSxRQUN4QjtBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssYUFBYSxHQUFHO0FBQ3ZCLGFBQUssY0FBYztBQUNuQixZQUFJLEtBQUssY0FBYyxFQUFHLE1BQUssUUFBUTtBQUFBLE1BQ3pDO0FBR0EsaUJBQVcsS0FBSyxDQUFDLFNBQVMsVUFBVSxjQUFjLEdBQW9CO0FBQ3BFLFlBQUksS0FBSyxhQUFhLENBQUMsSUFBSSxHQUFHO0FBQzVCLGVBQUssYUFBYSxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxhQUFhLENBQUMsSUFBSSxFQUFFO0FBQUEsUUFDOUQ7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLLGFBQWEsZUFBZSxHQUFHO0FBQ3RDLGFBQUssTUFBTTtBQUNYLGFBQUssaUJBQWlCLEtBQUssSUFBSSxLQUFLLGdCQUFnQixHQUFHO0FBQUEsTUFDekQsT0FBTztBQUNMLFlBQUksS0FBSyxpQkFBaUIsR0FBRztBQUMzQixlQUFLLGlCQUFpQixLQUFLLElBQUksR0FBRyxLQUFLLGlCQUFpQixFQUFFO0FBQUEsUUFDNUQsT0FBTztBQUNMLGVBQUssTUFBTSxLQUFLLElBQUksS0FBSyxLQUFLLE1BQU0sTUFBTSxFQUFFO0FBQUEsUUFDOUM7QUFBQSxNQUNGO0FBR0EsaUJBQVcsT0FBTyxLQUFLLGVBQWU7QUFDcEMsWUFBSSxLQUFLLGVBQWUsT0FBTyxDQUFDLEtBQUssbUJBQW1CLElBQUksR0FBRyxHQUFHO0FBQ2hFLGVBQUssbUJBQW1CLElBQUksR0FBRztBQUMvQixlQUFLLGFBQWE7QUFDbEIsZUFBSyxnQkFBZ0I7QUFDckIsZUFBSyxNQUFNLEtBQUssbUJBQW1CLElBQUk7QUFDdkMsZUFBSyxJQUFJLFdBQVcsOENBQThDLFNBQVUsVUFBVSxHQUFHO0FBQUEsUUFDM0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxLQUFLLGdCQUFnQixHQUFHO0FBQzFCLGFBQUssaUJBQWlCO0FBQ3RCLFlBQUksS0FBSyxpQkFBaUIsR0FBRztBQUMzQixlQUFLLGFBQWE7QUFBQSxRQUNwQjtBQUFBLE1BQ0Y7QUFHQSxpQkFBVyxPQUFPLEtBQUssWUFBWTtBQUNqQyxZQUFJLEtBQUssZUFBZSxPQUFPLENBQUMsS0FBSyxnQkFBZ0IsSUFBSSxHQUFHLEdBQUc7QUFDN0QsZUFBSyxnQkFBZ0IsSUFBSSxHQUFHO0FBQzVCLGVBQUssZUFBZTtBQUNwQixlQUFLLGtCQUFrQjtBQUN2QixlQUFLLE1BQU0sS0FBSyxtQkFBbUIsSUFBSTtBQUN2QyxlQUFLLElBQUksV0FBVyxvREFBb0QsU0FBVSxVQUFVLEdBQUc7QUFDL0YsZUFBSyxvQkFBb0IsS0FBSyxlQUFlO0FBQUEsUUFDL0M7QUFBQSxNQUNGO0FBQ0EsVUFBSSxLQUFLLGtCQUFrQixHQUFHO0FBQzVCLGFBQUssbUJBQW1CO0FBQ3hCLFlBQUksS0FBSyxvQkFBb0IsS0FBSyxhQUFhLFNBQVMsR0FBRztBQUN6RCxlQUFLLGVBQWUsS0FBSyxJQUFJLEdBQUcsS0FBSyxlQUFlLEtBQUssR0FBRztBQUFBLFFBQzlELE9BQU87QUFDTCxlQUFLLGVBQWUsS0FBSyxJQUFJLEdBQUcsS0FBSyxlQUFlLEtBQUssR0FBRztBQUFBLFFBQzlEO0FBQ0EsWUFBSSxLQUFLLG1CQUFtQixHQUFHO0FBQzdCLGVBQUssZUFBZTtBQUFBLFFBQ3RCO0FBQUEsTUFDRixPQUFPO0FBQ0wsYUFBSyxlQUFlLEtBQUssSUFBSSxHQUFHLEtBQUssZUFBZSxLQUFLLEdBQUc7QUFBQSxNQUM5RDtBQUdBLFlBQU0sUUFBUSxLQUFLLDBCQUEwQixLQUFLLGFBQWEsS0FBSyxxQkFBcUI7QUFDekYsV0FBSyxZQUFZLEtBQUssSUFBSSxHQUFHLEtBQUssWUFBWSxRQUFRLEVBQUU7QUFHeEQsWUFBTSxvQkFBb0IsS0FBSyxvQkFBb0IsS0FBSyxlQUFlLE9BQU87QUFDOUUsV0FBSyxjQUFjO0FBQ25CLFVBQUksS0FBSyxjQUFjLEdBQUc7QUFDeEIsYUFBSyxhQUFhO0FBQ2xCLGFBQUssY0FBYyxLQUFLLGlCQUFpQixJQUFJLENBQUM7QUFBQSxNQUNoRDtBQUdBLFdBQUsscUJBQXFCO0FBQzFCLFVBQUksS0FBSyxxQkFBcUIsR0FBRztBQUMvQixhQUFLLG9CQUFvQixlQUFBQSxRQUFPLEtBQUssYUFBYSxJQUFJLEVBQUU7QUFDeEQsY0FBTSxRQUF1QixDQUFDLFNBQVMsVUFBVSxjQUFjO0FBQy9ELGNBQU0sT0FBTyxNQUFNLEtBQUssTUFBTSxLQUFLLE9BQU8sSUFBSSxNQUFNLE1BQU0sQ0FBQztBQUMzRCxhQUFLLGNBQWMsV0FBVyxNQUFNLElBQUk7QUFBQSxNQUMxQztBQUdBLGlCQUFXLEtBQUssS0FBSyxRQUFRO0FBQzNCLFlBQUksQ0FBQyxFQUFFLFFBQVM7QUFDaEIsVUFBRSxLQUFLLFNBQVMsSUFBSSxPQUFPLEtBQUssSUFBSSxLQUFLLFVBQVUsRUFBRSxDQUFDO0FBQ3RELFVBQUUsYUFBYTtBQUNmLFlBQUksRUFBRSxhQUFhLEdBQUc7QUFDcEIsWUFBRSxZQUFZO0FBQ2QsZUFBSyxTQUFTLEtBQUssSUFBSSxHQUFHLEtBQUssU0FBUyxHQUFHO0FBQzNDLGVBQUssTUFBTSxLQUFLLGlCQUFpQixHQUFHO0FBQ3BDLGVBQUssa0JBQWtCLEVBQUUsT0FBTyxHQUFHLEVBQUUsT0FBTyxJQUFJLElBQUksb0JBQW9CLFNBQVM7QUFBQSxRQUNuRjtBQUFBLE1BQ0Y7QUFHQSxpQkFBVyxLQUFLLEtBQUssT0FBTztBQUMxQixZQUFJLEVBQUUsWUFBWSxFQUFHLEdBQUUsWUFBWSxLQUFLLElBQUksR0FBRyxFQUFFLFlBQVksS0FBSyxHQUFHO0FBQ3JFLFlBQUksRUFBRSxVQUFVLFdBQVc7QUFDekIsWUFBRSxlQUFlO0FBQ2pCLGNBQUksRUFBRSxlQUFlLEdBQUc7QUFDdEIsY0FBRSxRQUFRO0FBQ1YsY0FBRSxPQUFPLFNBQVMsQ0FBQztBQUNuQixjQUFFLFdBQVcsUUFBUSxJQUFJLEVBQUUsU0FBUyxTQUFTO0FBQUEsVUFDL0M7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLGVBQVMsSUFBSSxLQUFLLFVBQVUsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ25ELGNBQU0sSUFBSSxLQUFLLFVBQVUsQ0FBQztBQUUxQixZQUFJLEVBQUUsY0FBYyxFQUFFLGVBQWU7QUFDbkMsZ0JBQU0sS0FBSyxFQUFFLGNBQWMsSUFBSSxFQUFFLE9BQU87QUFDeEMsZ0JBQU0sS0FBSyxFQUFFLGNBQWMsSUFBSSxFQUFFLE9BQU87QUFDeEMsZ0JBQU0sT0FBTyxLQUFLLE1BQU0sSUFBSSxFQUFFO0FBQzlCLGdCQUFNLE9BQU8sTUFBTTtBQUNuQixjQUFJLFFBQVEsT0FBTyxHQUFHO0FBQ3BCLGlCQUFLLGdCQUFnQixDQUFDO0FBQUEsVUFDeEIsT0FBTztBQUNMLGNBQUUsT0FBTyxLQUFNLEtBQUssT0FBUTtBQUM1QixjQUFFLE9BQU8sS0FBTSxLQUFLLE9BQVE7QUFDNUIsY0FBRSxPQUFPLFNBQVMsS0FBSyxJQUFJLE1BQU0sRUFBRSxPQUFPLFVBQVUsSUFBSSxNQUFNLEdBQUcsQ0FBQztBQUVsRSxpQkFBSyxNQUFNLFVBQVUsR0FBRyxFQUFFLFNBQVMsVUFBVSxVQUFXLFVBQVUsSUFBSTtBQUN0RSxpQkFBSyxNQUFNLFlBQVksRUFBRSxPQUFPLEdBQUcsRUFBRSxPQUFPLEdBQUcsRUFBRSxjQUFjLEdBQUcsRUFBRSxjQUFjLENBQUM7QUFBQSxVQUNyRjtBQUNBO0FBQUEsUUFDRjtBQUVBLFlBQUksRUFBRSxRQUFTO0FBR2YsWUFBSSxZQUFZO0FBQ2hCLFlBQ0UsS0FBSyxlQUFlLE9BQ3BCLEVBQUUsS0FBSyxLQUFLLEtBQUssb0JBQ2pCLEVBQUUsS0FBSyxLQUFLLEtBQUssZ0JBQ2pCO0FBQ0Esc0JBQVksSUFBSSxPQUFPLEtBQUs7QUFBQSxRQUM5QjtBQUVBLFVBQUUsS0FBSyxLQUFLLFlBQVksV0FBVyxZQUFZLEVBQUUsYUFBYTtBQUM5RCxjQUFNLElBQUksS0FBSyxLQUFLLGFBQWEsRUFBRSxDQUFDO0FBQ3BDLGNBQU0sTUFBTSxLQUFLLElBQUksS0FBSyxVQUFVLElBQUksRUFBRSxXQUFXLElBQUk7QUFDekQsVUFBRSxPQUFPLFlBQVksRUFBRSxJQUFJLEVBQUUsTUFBTSxFQUFFLGdCQUFnQixNQUFNLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRSxnQkFBZ0IsSUFBSTtBQUcvRixZQUNFLEtBQUssYUFBYSxTQUFTLEtBQzNCLENBQUMsRUFBRSxrQkFDRixFQUFFLFNBQVMsYUFBYSxFQUFFLFNBQVMsWUFDcEMsRUFBRSxJQUFJLE1BQ047QUFDQSxlQUFLLGFBQWEsR0FBRyxLQUFLO0FBQzFCO0FBQUEsUUFDRjtBQUdBLFlBQUksQ0FBQyxFQUFFLGVBQWU7QUFDcEIscUJBQVcsS0FBSyxLQUFLLE9BQU87QUFDMUIsZ0JBQUksS0FBSyxJQUFJLEVBQUUsSUFBSSxFQUFFLENBQUMsSUFBSSxPQUFPO0FBQy9CLGtCQUFJLEVBQUUsU0FBUyxVQUFVLEVBQUUsVUFBVSxVQUFVO0FBRTdDLGtCQUFFLFFBQVE7QUFDVixrQkFBRSxjQUFjO0FBQ2hCLGtCQUFFLE9BQU8sU0FBUyxDQUFDO0FBQ25CLGtCQUFFLFdBQVcsUUFBUSxVQUFVLEVBQUUsU0FBUyxTQUFTO0FBQ25ELHFCQUFLLE1BQU0sS0FBSyxnQkFBZ0IsR0FBRztBQUNuQyxxQkFBSyxrQkFBa0IsRUFBRSxPQUFPLEdBQUcsRUFBRSxPQUFPLElBQUksSUFBSSxjQUFjLFNBQVM7QUFDM0UscUJBQUssZ0JBQWdCLENBQUM7QUFDdEI7QUFBQSxjQUNGLFdBQVcsRUFBRSxTQUFTLFVBQVUsRUFBRSxVQUFVLFlBQVk7QUFFdEQscUJBQUssU0FBUztBQUNkLHFCQUFLLGtCQUFrQixFQUFFLE9BQU8sR0FBRyxFQUFFLE9BQU8sSUFBSSxJQUFJLGVBQWUsU0FBUztBQUM1RSxxQkFBSyxnQkFBZ0IsQ0FBQztBQUN0QjtBQUFBLGNBQ0YsWUFBWSxFQUFFLFNBQVMsYUFBYSxFQUFFLFNBQVMsWUFBWSxFQUFFLFVBQVUsVUFBVTtBQUUvRSxrQkFBRSxZQUFZO0FBQ2QscUJBQUssYUFBYSxHQUFHLEtBQUs7QUFDMUI7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUFBLFVBQ0Y7QUFDQSxjQUFJLENBQUMsRUFBRSxPQUFPLFVBQVUsRUFBRSxXQUFZO0FBQUEsUUFDeEM7QUFHQSxZQUFJLFdBQVcsRUFBRSxTQUFTLFdBQVcsQ0FBQyxFQUFFLGlCQUFpQixFQUFFLEtBQUssS0FBSyxLQUFLLHNCQUFzQjtBQUM5RixxQkFBVyxNQUFNLEtBQUssWUFBWTtBQUNoQyxnQkFBSSxLQUFLLElBQUksRUFBRSxJQUFJLEdBQUcsQ0FBQyxJQUFJLE9BQU87QUFDaEMsbUJBQUssYUFBYSxHQUFHLEtBQUs7QUFDMUI7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUNBLGNBQUksRUFBRSxXQUFZO0FBQUEsUUFDcEI7QUFHQSxZQUFJLEVBQUUsS0FBSyxHQUFHO0FBQ1osY0FBSSxFQUFFLFNBQVMsUUFBUTtBQUNyQixpQkFBSztBQUNMLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxTQUFTLEtBQUssSUFBSSxLQUFLLEtBQUssU0FBUyxHQUFHO0FBQUEsVUFDL0MsV0FBVyxFQUFFLFNBQVMsU0FBUztBQUU3QixpQkFBSyxZQUFZLEtBQUssSUFBSSxHQUFHLEtBQUssWUFBWSxHQUFHO0FBQUEsVUFDbkQsWUFBWSxFQUFFLFNBQVMsYUFBYSxFQUFFLFNBQVMsWUFBWSxDQUFDLEVBQUUsZUFBZTtBQUUzRSxpQkFBSyxRQUFRO0FBQUEsVUFDZjtBQUNBLGVBQUssZ0JBQWdCLENBQUM7QUFBQSxRQUN4QjtBQUFBLE1BQ0Y7QUFHQSxpQkFBVyxLQUFLLEtBQUssT0FBTztBQUMxQixZQUFJLEVBQUUsVUFBVSxVQUFVO0FBQ3hCLGdCQUFNLElBQUksS0FBSyxLQUFLLGFBQWEsRUFBRSxDQUFDO0FBQ3BDLGdCQUFNLFFBQVEsT0FBTyxFQUFFLFlBQVk7QUFDbkMsZUFBSyxNQUFNLFVBQVUsRUFBRSxZQUFZLElBQUksSUFBSSxHQUFHLFVBQVUsS0FBSztBQUM3RCxlQUFLLE1BQU0sWUFBWSxFQUFFLE9BQU8sR0FBRyxFQUFFLE9BQU8sR0FBRyxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQUEsUUFDekQ7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTO0FBQ1gsbUJBQVcsTUFBTSxLQUFLLFlBQVk7QUFDaEMsZ0JBQU0sTUFBTSxLQUFLLEtBQUssc0JBQXNCLEdBQUcsT0FBTyxHQUFHLEdBQUcsT0FBTyxDQUFDO0FBQ3BFLGVBQUssTUFBTSxVQUFVLEdBQUcsU0FBVSxNQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssVUFBVSxFQUFFLENBQUM7QUFDMUUsZUFBSyxNQUFNLFlBQVksR0FBRyxPQUFPLEdBQUcsR0FBRyxPQUFPLEdBQUcsSUFBSSxHQUFHLElBQUksQ0FBQztBQUFBLFFBQy9EO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxhQUFhLEdBQUc7QUFDdkIsYUFBSyxPQUFPLFlBQVksb0JBQW9CO0FBQzVDO0FBQUEsTUFDRjtBQUNBLFVBQUksS0FBSyxVQUFVLEdBQUc7QUFDcEIsYUFBSyxPQUFPLFlBQVksd0JBQXdCO0FBQ2hEO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxlQUFlLEtBQUssYUFBYTtBQUN4QyxhQUFLLE1BQU0sS0FBSyxrQkFBa0IsSUFBSTtBQUN0QyxZQUFJLEtBQUssWUFBWSxLQUFLLE1BQU0sUUFBUTtBQUN0QyxlQUFLLE9BQU8sV0FBVyxFQUFFO0FBQUEsUUFDM0IsT0FBTztBQUNMLGVBQUs7QUFDTCxlQUFLLGNBQWM7QUFDbkIsZUFBSyxtQkFBbUIsTUFBTTtBQUM5QixlQUFLLGdCQUFnQixNQUFNO0FBQzNCLGVBQUssYUFBYTtBQUNsQixlQUFLLGVBQWU7QUFDcEIsZUFBSyxTQUFTO0FBQ2QsZUFBSyxZQUFZLEtBQUssSUFBSSxLQUFLLEtBQUssWUFBWSxFQUFFO0FBQ2xELGVBQUssU0FBUyxLQUFLLElBQUksS0FBSyxLQUFLLFNBQVMsRUFBRTtBQUU1QyxnQkFBTSxRQUF1QixDQUFDLFNBQVMsVUFBVSxjQUFjO0FBQy9ELGdCQUFNLFFBQVEsTUFBTSxLQUFLLFlBQVksTUFBTSxNQUFNO0FBQ2pELGVBQUssUUFBUSxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxRQUFRLEtBQUssSUFBSSxDQUFDO0FBRXpELGdCQUFNLFFBQVEsTUFBTSxLQUFLLFNBQVM7QUFDbEMsZUFBSyxJQUFJO0FBQUEsWUFDUCxRQUFRLE1BQU0sSUFBSSxLQUFLLE1BQU0sS0FBSyxZQUFZLENBQUMsS0FBSyxNQUFNLEtBQUs7QUFBQSxZQUMvRDtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsVUFDRjtBQUNBLGVBQUssZUFBZTtBQUFBLFFBQ3RCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLG9CQUFvQixPQUFxQjtBQUMvQyxZQUFNLFFBQVEsS0FBSyxJQUFJLE9BQU8sS0FBSyxPQUFPLE1BQU07QUFDaEQsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBTSxJQUFJLEtBQUssT0FBTyxDQUFDO0FBQ3ZCLFlBQUksQ0FBQyxFQUFFLFNBQVM7QUFDZCxZQUFFLFVBQVU7QUFDWixZQUFFLFlBQVk7QUFDZCxZQUFFLE9BQU8sU0FBUyxDQUFDLEVBQUUsV0FBVyxJQUFJO0FBQ3BDLFlBQUUsS0FBSyxXQUFXLElBQUk7QUFBQSxRQUN4QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxpQkFBaUIsTUFBNEM7QUFDbkUsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFFBQVEsS0FBSyxlQUFlLEVBQUUsT0FBTyxNQUFNLElBQUksRUFBRTtBQUN2RCxZQUFNLFFBQVEsS0FBSyxlQUFlLEVBQUUsT0FBTyxPQUFPLEVBQUU7QUFDcEQsWUFBTSxTQUFTLEtBQUssYUFBYSxFQUFFLFFBQVEsTUFBTSxFQUFFO0FBQ25ELFlBQU0sUUFBUSxFQUFFLFVBQVUsRUFBRSxRQUFRLFNBQVMsUUFBUTtBQUNyRCxVQUFJLElBQUksS0FBSyxPQUFPLElBQUk7QUFDeEIsV0FBSyxLQUFLLEVBQUUsV0FBVyxFQUFHLFFBQU87QUFDakMsV0FBSyxLQUFLLEVBQUUsU0FBUyxFQUFHLFFBQU87QUFDL0IsV0FBSyxLQUFLLFVBQVUsRUFBRyxRQUFPO0FBQzlCLFdBQUssS0FBSyxTQUFTLEVBQUcsUUFBTztBQUM3QixhQUFPO0FBQUEsSUFDVDtBQUFBLElBRVEsT0FBTyxTQUFpQyxRQUFzQjtBQUNwRSxXQUFLLFNBQVM7QUFDZCxXQUFLLGFBQWE7QUFDbEIsV0FBSyxlQUFlO0FBQUEsSUFDdEI7QUFBQSxJQUVRLGlCQUF1QjtBQUM3QixXQUFLLFdBQVcsWUFBWSxLQUFLLElBQUksS0FBSyxXQUFXLFdBQVcsS0FBSyxLQUFLO0FBQzFFLFdBQUssV0FBVyxXQUFXLEtBQUssSUFBSSxLQUFLLFdBQVcsVUFBVSxLQUFLLFlBQVksQ0FBQztBQUNoRixzQkFBZ0IsWUFBWSxLQUFLLFVBQVU7QUFBQSxJQUM3QztBQUFBLElBRVEscUJBQXdDO0FBQzlDLFlBQU0sY0FBYyxLQUFLLE1BQU0sT0FBTyxDQUFDLE1BQU0sRUFBRSxVQUFVLFFBQVEsRUFBRTtBQUNuRSxZQUFNLFdBQVcsS0FBSyxNQUFNLENBQUM7QUFDN0IsYUFBTztBQUFBLFFBQ0wsUUFBUSxLQUFLO0FBQUEsUUFDYixPQUFPLEtBQUs7QUFBQSxRQUNaLE9BQU8sS0FBSyxZQUFZLEtBQUssS0FBSyxTQUFTLElBQUksSUFBSTtBQUFBLFFBQ25ELFdBQVcsS0FBSyxNQUFNLEtBQUssWUFBWSxFQUFFLElBQUk7QUFBQSxRQUM3QyxRQUFRLEtBQUssTUFBTSxLQUFLLFNBQVMsRUFBRSxJQUFJO0FBQUEsUUFDdkMsS0FBSyxLQUFLLE1BQU0sS0FBSyxNQUFNLEVBQUUsSUFBSTtBQUFBLFFBQ2pDLG9CQUFvQixLQUFLO0FBQUEsUUFDekIsZ0JBQWdCLEtBQUs7QUFBQSxRQUNyQixjQUFjLEtBQUs7QUFBQSxRQUNuQixNQUFNLEtBQUssWUFBWTtBQUFBLFFBQ3ZCLFVBQVUsTUFBTTtBQUFBLFFBQ2hCLFlBQVksS0FBSztBQUFBLFFBQ2pCLGNBQWMsS0FBSztBQUFBLFFBQ25CLFFBQVE7QUFBQSxVQUNOLEdBQUcsS0FBSyxNQUFNLFdBQVcsU0FBUyxPQUFPLElBQUksR0FBRztBQUFBLFVBQ2hELEdBQUcsS0FBSyxNQUFNLFdBQVcsU0FBUyxPQUFPLElBQUksR0FBRztBQUFBLFVBQ2hEO0FBQUEsVUFDQSxTQUFTLEtBQUssaUJBQWlCLEtBQUssS0FBSyxhQUFhLGVBQWU7QUFBQSxRQUN2RTtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSx1QkFBNkI7QUFDbkMsWUFBTSxPQUFPO0FBQ2IsYUFBTyxPQUFPO0FBQUEsUUFDWixJQUFJLFFBQTJCO0FBQzdCLGlCQUFPLEtBQUssbUJBQW1CO0FBQUEsUUFDakM7QUFBQSxRQUNBLElBQUksU0FBdUI7QUFDekIsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsZ0JBQU0sU0FBUyxVQUFVO0FBQ3pCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixpQkFBSyxlQUFlLE1BQU07QUFBQSxVQUM1QjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLFFBQWM7QUFDWixlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsU0FBZTtBQUNiLGVBQUssU0FBUztBQUFBLFFBQ2hCO0FBQUEsUUFDQSxXQUFXLE1BQU0sS0FBSyxVQUFVO0FBQUEsUUFDaEMsYUFBYSxNQUFNLEtBQUssVUFBVTtBQUFBLE1BQ3BDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBRnh2Q0EsTUFBTSxTQUF1QztBQUFBLElBQzNDLE1BQU0sZUFBQUMsUUFBTztBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLElBQ2pCO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLFNBQVM7QUFBQSxFQUM5QjtBQUVBLE1BQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBRW5DLE9BQUssT0FBTyxLQUFLLFNBQVMsTUFBTTtBQUM5QixVQUFNLFNBQVMsS0FBSztBQUNwQixRQUFJLFFBQVE7QUFDVixhQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxPQUFPO0FBQ2xELFdBQUcsZUFBZTtBQUFBLE1BQ3BCLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRixDQUFDOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
