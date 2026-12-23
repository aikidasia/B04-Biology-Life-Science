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

  // ../tmp/pf-build-phaser-shim-ROgzOH/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ROgzOH/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      this.load.image("lab_counter", "assets/backgrounds/lab_counter.png");
      this.load.image("monomer_glucose", "assets/sprites/monomer_glucose.png");
      this.load.image("monomer_glycerol", "assets/sprites/monomer_glycerol.png");
      this.load.image("monomer_fatty_acid", "assets/sprites/monomer_fatty_acid.png");
      this.load.image("monomer_amino", "assets/sprites/monomer_amino.png");
      this.load.image("monomer_nucleotide", "assets/sprites/monomer_nucleotide.png");
      this.load.image("water_droplet", "assets/sprites/water_droplet.png");
      this.load.image("rogue_molecule", "assets/sprites/rogue_molecule.png");
      this.load.image("beaker_prop", "assets/sprites/beaker_prop.png");
      this.load.image("customer_runner", "assets/sprites/customer_runner.png");
      this.load.image("customer_bear", "assets/sprites/customer_bear.png");
      this.load.image("customer_muscle", "assets/sprites/customer_muscle.png");
      this.load.image("customer_cell", "assets/sprites/customer_cell.png");
    }
    create() {
      const startTitle = () => {
        if (this.scene.isActive("BootScene")) {
          this.scene.start("TitleScene");
        }
      };
      if (document.fonts && typeof document.fonts.load === "function") {
        Promise.race([
          Promise.all([
            document.fonts.load("400 48px LilitaOne"),
            document.fonts.load("400 16px VarelaRound")
          ]),
          new Promise((resolve) => setTimeout(resolve, 900))
        ]).then(startTitle);
      } else {
        startTitle();
      }
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioManager = class {
    ctx = null;
    masterGain = null;
    bgmEl = null;
    unlocked = false;
    muted = false;
    rushMode = false;
    isMuted() {
      return this.muted;
    }
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = this.muted ? 0 : 0.7;
          this.masterGain.connect(this.ctx.destination);
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.bgmEl) {
        const audio2 = new Audio("assets/audio/bistro_theme.mp3");
        audio2.loop = true;
        audio2.volume = this.muted ? 0 : 0.28;
        this.bgmEl = audio2;
      }
      if (!this.unlocked) {
        this.unlocked = true;
        if (!this.muted && this.bgmEl) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(
          this.muted ? 0 : 0.7,
          this.ctx.currentTime,
          0.02
        );
      }
      if (this.bgmEl) {
        this.bgmEl.volume = this.muted ? 0 : this.rushMode ? 0.34 : 0.28;
        if (this.muted) {
          this.bgmEl.pause();
        } else if (this.unlocked) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
      return this.muted;
    }
    setRushMode(active) {
      if (this.rushMode === active) return;
      this.rushMode = active;
      if (this.bgmEl) {
        this.bgmEl.playbackRate = active ? 1.12 : 1;
        if (!this.muted) {
          this.bgmEl.volume = active ? 0.34 : 0.28;
        }
      }
    }
    getReadyContext() {
      if (this.muted || !this.ctx || !this.masterGain) return null;
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      return { ctx: this.ctx, out: this.masterGain };
    }
    playClick() {
      const r = this.getReadyContext();
      if (!r) return;
      const { ctx, out } = r;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.055);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.065);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.07);
    }
    playPickup() {
      const r = this.getReadyContext();
      if (!r) return;
      const { ctx, out } = r;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(720, now + 0.08);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.095);
    }
    playSnap(chainLength = 1) {
      const r = this.getReadyContext();
      if (!r) return;
      const { ctx, out } = r;
      const now = ctx.currentTime;
      const baseFreq = 540 + Math.min(chainLength, 5) * 85;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g = ctx.createGain();
      osc1.type = "triangle";
      osc2.type = "sine";
      osc1.frequency.setValueAtTime(baseFreq, now);
      osc2.frequency.setValueAtTime(baseFreq * 1.5, now);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.14);
      osc1.connect(g);
      osc2.connect(g);
      g.connect(out);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.15);
      osc2.stop(now + 0.15);
    }
    playDehydrate() {
      const r = this.getReadyContext();
      if (!r) return;
      const { ctx, out } = r;
      const now = ctx.currentTime;
      const pop = ctx.createOscillator();
      const popG = ctx.createGain();
      pop.type = "sine";
      pop.frequency.setValueAtTime(320, now);
      pop.frequency.exponentialRampToValueAtTime(980, now + 0.09);
      popG.gain.setValueAtTime(0.26, now);
      popG.gain.exponentialRampToValueAtTime(1e-3, now + 0.11);
      pop.connect(popG);
      popG.connect(out);
      pop.start(now);
      pop.stop(now + 0.12);
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const t = now + 0.04 + idx * 0.04;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.14, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.22);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.23);
      });
    }
    playHydrolyze() {
      const r = this.getReadyContext();
      if (!r) return;
      const { ctx, out } = r;
      const now = ctx.currentTime;
      const bufLen = Math.floor(ctx.sampleRate * 0.18);
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.35));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(650, now + 0.16);
      filter.Q.value = 1.6;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.24, now);
      ng.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
      noise.connect(filter);
      filter.connect(ng);
      ng.connect(out);
      noise.start(now);
      [880, 740, 587.33].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const t = now + idx * 0.045;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.16, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.15);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.16);
      });
    }
    playServe(combo = 1) {
      const r = this.getReadyContext();
      if (!r) return;
      const { ctx, out } = r;
      const now = ctx.currentTime;
      const shift = Math.pow(1.06, Math.min(combo - 1, 6));
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const t = now + idx * 0.055;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(n * shift, t);
        g.gain.setValueAtTime(0.22, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.28);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    }
    playFizzError() {
      const r = this.getReadyContext();
      if (!r) return;
      const { ctx, out } = r;
      const now = ctx.currentTime;
      const bufLen = Math.floor(ctx.sampleRate * 0.32);
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.45));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = 1800;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.22, now);
      ng.gain.exponentialRampToValueAtTime(1e-3, now + 0.32);
      noise.connect(filter);
      filter.connect(ng);
      ng.connect(out);
      noise.start(now);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.24);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.26);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.27);
    }
    playBubble() {
      const r = this.getReadyContext();
      if (!r) return;
      const { ctx, out } = r;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const startF = 240 + Math.random() * 140;
      osc.type = "sine";
      osc.frequency.setValueAtTime(startF, now);
      osc.frequency.exponentialRampToValueAtTime(startF * 2.1, now + 0.09);
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.1);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.11);
    }
    playRogueZap() {
      const r = this.getReadyContext();
      if (!r) return;
      const { ctx, out } = r;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.11);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.12);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.13);
    }
    playEventFanfare(isAlert) {
      const r = this.getReadyContext();
      if (!r) return;
      const { ctx, out } = r;
      const now = ctx.currentTime;
      const freqs = isAlert ? [587.33, 440, 587.33, 440] : [440, 554.37, 659.25, 880];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const t = now + idx * 0.08;
        osc.type = isAlert ? "sawtooth" : "triangle";
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(isAlert ? 0.12 : 0.18, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.15);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.16);
      });
    }
    playRushTick() {
      const r = this.getReadyContext();
      if (!r) return;
      const { ctx, out } = r;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(840, now);
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.045);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.05);
    }
  };
  var audio = new AudioManager();

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  var HIGH_SCORE_KEY = "macromolecule_bistro_best_v1";
  function readLocalFallback(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  function writeLocalFallback(key, value) {
    memoryStore.set(key, value);
    try {
      window.localStorage.setItem(key, value);
    } catch {
    }
  }
  async function loadBestScore() {
    try {
      const pf = window.pillowfort?.storage;
      if (pf && typeof pf.getItem === "function") {
        const result = await Promise.race([
          pf.getItem(HIGH_SCORE_KEY),
          new Promise((resolve) => setTimeout(() => resolve(null), 500))
        ]);
        if (result) {
          const parsed2 = Number.parseInt(result, 10);
          if (Number.isFinite(parsed2) && parsed2 >= 0) return parsed2;
        }
      }
    } catch {
    }
    const raw = readLocalFallback(HIGH_SCORE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }
  async function saveBestScore(score) {
    const clean = Math.max(0, Math.floor(score));
    const str = String(clean);
    writeLocalFallback(HIGH_SCORE_KEY, str);
    try {
      const pf = window.pillowfort?.storage;
      if (pf && typeof pf.setItem === "function") {
        await pf.setItem(HIGH_SCORE_KEY, str);
      }
    } catch {
    }
  }

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    bg;
    floaters = [];
    uiRoot;
    bestScoreText;
    bestScore = 0;
    starting = false;
    elapsed = 0;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.starting = false;
      this.elapsed = 0;
      this.floaters = [];
    }
    create() {
      const { width, height } = this.scale;
      if (window.game) {
        window.game.state.screen = "title";
        window.game.startShift = () => this.handleStart();
      }
      this.bg = this.add.image(width / 2, height / 2, "lab_counter").setOrigin(0.5);
      const decoKeys = [
        "monomer_glucose",
        "monomer_amino",
        "monomer_nucleotide",
        "monomer_fatty_acid",
        "monomer_glycerol",
        "water_droplet",
        "beaker_prop",
        "monomer_glucose"
      ];
      const anchors = [
        { rx: 0.1, ry: 0.22 },
        { rx: 0.9, ry: 0.22 },
        { rx: 0.08, ry: 0.56 },
        { rx: 0.92, ry: 0.56 },
        { rx: 0.14, ry: 0.84 },
        { rx: 0.86, ry: 0.84 },
        { rx: 0.22, ry: 0.16 },
        { rx: 0.78, ry: 0.16 }
      ];
      decoKeys.forEach((key, idx) => {
        const a = anchors[idx];
        const sp = this.add.image(width * a.rx, height * a.ry, key).setAlpha(0.92);
        this.floaters.push({
          sprite: sp,
          baseX: a.rx,
          baseY: a.ry,
          ampY: 8 + idx % 3 * 4,
          speed: 1.4 + idx % 4 * 0.35,
          phase: idx * 0.9,
          rotSpeed: (idx % 2 === 0 ? 1 : -1) * 0.25
        });
      });
      this.uiRoot = this.add.container(0, 0);
      this.buildUI(width, height);
      loadBestScore().then((best) => {
        this.bestScore = best;
        if (this.bestScoreText && this.bestScoreText.active && best > 0) {
          this.bestScoreText.setText(`BEST SHIFT: ${best.toLocaleString()}`);
        }
      });
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      const onKey = () => this.handleStart();
      this.input.keyboard?.on("keydown-SPACE", onKey);
      this.input.keyboard?.on("keydown-ENTER", onKey);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.input.keyboard?.off("keydown-SPACE", onKey);
        this.input.keyboard?.off("keydown-ENTER", onKey);
      });
      this.layout(width, height);
    }
    buildUI(width, height) {
      this.uiRoot.removeAll(true);
      const compact = height < 480 || width < 760;
      const cx = width / 2;
      const cy = height / 2;
      const cardW = Math.min(width - 40, compact ? 640 : 720);
      const cardH = Math.min(height - 28, compact ? 330 : 470);
      const shadow = this.add.graphics();
      shadow.fillStyle(1451062, 0.22);
      shadow.fillRoundedRect(cx - cardW / 2 + 6, cy - cardH / 2 + 8, cardW, cardH, 26);
      const panel = this.add.graphics();
      panel.fillStyle(16776695, 0.95);
      panel.lineStyle(5, 1780283, 1);
      panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 24);
      panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 24);
      panel.fillStyle(3065014, 1);
      panel.fillRoundedRect(
        cx - cardW / 2 + 12,
        cy - cardH / 2 + 10,
        cardW - 24,
        compact ? 10 : 12,
        6
      );
      this.uiRoot.add([shadow, panel]);
      const badgeY = cy - cardH / 2 + (compact ? 40 : 52);
      const badgeText = this.add.text(cx, badgeY, "CELLULAR NUTRITION LAB", {
        fontFamily: "VarelaRound",
        fontSize: compact ? "13px" : "15px",
        color: "#0f766e",
        fontStyle: "bold"
      }).setOrigin(0.5);
      this.uiRoot.add(badgeText);
      const titleY = badgeY + (compact ? 32 : 46);
      const title = this.add.text(cx, titleY, "MACROMOLECULE BISTRO", {
        fontFamily: "LilitaOne",
        fontSize: compact ? "34px" : "52px",
        color: "#1b2a3b",
        stroke: "#f5b324",
        strokeThickness: compact ? 5 : 7
      }).setOrigin(0.5);
      this.uiRoot.add(title);
      const subY = titleY + (compact ? 28 : 42);
      const subtitle = this.add.text(
        cx,
        subY,
        "Snap monomers, remove H\u2082O to build polymers, or add H\u2082O to split!",
        {
          fontFamily: "VarelaRound",
          fontSize: compact ? "13px" : "17px",
          color: "#334155",
          align: "center",
          wordWrap: { width: cardW - 52 }
        }
      ).setOrigin(0.5);
      this.uiRoot.add(subtitle);
      const stripY = subY + (compact ? 66 : 98);
      const stepW = (cardW - 64) / 3;
      const stepH = compact ? 86 : 122;
      const steps = [
        {
          icon: "monomer_glucose",
          accent: 16102180,
          title: "1. SNAP MONOMERS",
          desc: "Drag or tap trays onto the mat"
        },
        {
          icon: "water_droplet",
          accent: 959977,
          title: "2. -H\u2082O / +H\u2082O",
          desc: "Dehydrate to bond \u2022 Hydrolyze to split"
        },
        {
          icon: "customer_runner",
          accent: 2278750,
          title: "3. SERVE & COMBO",
          desc: "Match orders & zap rogue radicals!"
        }
      ];
      steps.forEach((step, i) => {
        const sx = cx - cardW / 2 + 24 + i * (stepW + 8) + stepW / 2;
        const box = this.add.graphics();
        box.fillStyle(15857145, 1);
        box.lineStyle(2.5, step.accent, 1);
        box.fillRoundedRect(sx - stepW / 2, stripY - stepH / 2, stepW, stepH, 14);
        box.strokeRoundedRect(sx - stepW / 2, stripY - stepH / 2, stepW, stepH, 14);
        const icon = this.add.image(sx, stripY - (compact ? 18 : 26), step.icon).setDisplaySize(compact ? 32 : 44, compact ? 32 : 44);
        const stTitle = this.add.text(sx, stripY + (compact ? 8 : 12), step.title, {
          fontFamily: "LilitaOne",
          fontSize: compact ? "13px" : "16px",
          color: "#1b2a3b"
        }).setOrigin(0.5);
        const stDesc = this.add.text(sx, stripY + (compact ? 26 : 36), step.desc, {
          fontFamily: "VarelaRound",
          fontSize: compact ? "11px" : "13px",
          color: "#475569",
          align: "center",
          wordWrap: { width: stepW - 14 }
        }).setOrigin(0.5);
        this.uiRoot.add([box, icon, stTitle, stDesc]);
      });
      const btnW = compact ? 220 : 260;
      const btnH = compact ? 46 : 60;
      const btnY = cy + cardH / 2 - (compact ? 50 : 62);
      const btnContainer = this.add.container(cx, btnY);
      const btnBg = this.add.graphics();
      const drawBtn = (hovered) => {
        btnBg.clear();
        btnBg.fillStyle(1451062, 0.25);
        btnBg.fillRoundedRect(-btnW / 2 + 3, -btnH / 2 + 5, btnW, btnH, 16);
        btnBg.fillStyle(hovered ? 1483594 : 2278750, 1);
        btnBg.lineStyle(4, 1780283, 1);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
        btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      };
      drawBtn(false);
      const btnLabel = this.add.text(0, 0, "START SHIFT", {
        fontFamily: "LilitaOne",
        fontSize: compact ? "24px" : "28px",
        color: "#ffffff",
        stroke: "#1b2a3b",
        strokeThickness: 4
      }).setOrigin(0.5);
      btnContainer.add([btnBg, btnLabel]);
      btnContainer.setSize(btnW, btnH);
      btnContainer.setInteractive({ useHandCursor: true });
      btnContainer.on("pointerover", () => {
        drawBtn(true);
        btnContainer.setScale(1.04);
      });
      btnContainer.on("pointerout", () => {
        drawBtn(false);
        btnContainer.setScale(1);
      });
      btnContainer.on("pointerdown", () => {
        this.handleStart();
      });
      this.uiRoot.add(btnContainer);
      this.bestScoreText = this.add.text(
        cx,
        cy + cardH / 2 - (compact ? 14 : 20),
        this.bestScore > 0 ? `BEST SHIFT: ${this.bestScore.toLocaleString()}` : "HS Biology \u2022 Carbohydrates \u2022 Lipids \u2022 Proteins \u2022 Nucleic Acids",
        {
          fontFamily: "VarelaRound",
          fontSize: compact ? "11px" : "13px",
          color: "#64748b"
        }
      ).setOrigin(0.5);
      this.uiRoot.add(this.bestScoreText);
    }
    layout(width, height) {
      if (!this.bg) return;
      const scaleX = width / this.bg.width;
      const scaleY = height / this.bg.height;
      const cover = Math.max(scaleX, scaleY);
      this.bg.setPosition(width / 2, height / 2).setScale(cover);
      const iconSize = Math.min(width, height) * 0.11;
      this.floaters.forEach((f) => {
        const ratio = f.sprite.width / f.sprite.height;
        const w = ratio >= 1 ? iconSize : iconSize * ratio;
        const h = ratio >= 1 ? iconSize / ratio : iconSize;
        f.sprite.setDisplaySize(w, h);
      });
      this.buildUI(width, height);
    }
    handleStart() {
      if (this.starting) return;
      this.starting = true;
      audio.unlock();
      audio.playClick();
      this.scene.start("GameScene");
    }
    update(_time, delta) {
      this.elapsed += delta / 1e3;
      const { width, height } = this.scale;
      for (const f of this.floaters) {
        f.sprite.x = width * f.baseX;
        f.sprite.y = height * f.baseY + Math.sin(this.elapsed * f.speed + f.phase) * f.ampY;
        f.sprite.rotation = Math.sin(this.elapsed * f.rotSpeed + f.phase) * 0.14;
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/recipes.ts
  var MONOMER_LIST = [
    {
      type: "glucose",
      label: "Glucose",
      shortLabel: "Glucose",
      subLabel: "Monosaccharide",
      textureKey: "monomer_glucose",
      color: 16102180,
      hex: "#f5b324",
      macroType: "carbohydrate"
    },
    {
      type: "glycerol",
      label: "Glycerol",
      shortLabel: "Glycerol",
      subLabel: "Lipid Backbone",
      textureKey: "monomer_glycerol",
      color: 3065014,
      hex: "#2ec4b6",
      macroType: "lipid"
    },
    {
      type: "fatty_acid",
      label: "Fatty Acid",
      shortLabel: "Fatty Acid",
      subLabel: "Hydrocarbon Tail",
      textureKey: "monomer_fatty_acid",
      color: 16743229,
      hex: "#ff7b3d",
      macroType: "lipid"
    },
    {
      type: "amino",
      label: "Amino Acid",
      shortLabel: "Amino Acid",
      subLabel: "Protein Block",
      textureKey: "monomer_amino",
      color: 2278750,
      hex: "#22c55e",
      macroType: "protein"
    },
    {
      type: "nucleotide",
      label: "Nucleotide",
      shortLabel: "Nucleotide",
      subLabel: "DNA / RNA Unit",
      textureKey: "monomer_nucleotide",
      color: 10182117,
      hex: "#9b5de5",
      macroType: "nucleic_acid"
    }
  ];
  var MONOMER_META = {
    glucose: MONOMER_LIST[0],
    glycerol: MONOMER_LIST[1],
    fatty_acid: MONOMER_LIST[2],
    amino: MONOMER_LIST[3],
    nucleotide: MONOMER_LIST[4]
  };
  var CUSTOMER_TEXTURE = {
    runner: "customer_runner",
    bear: "customer_bear",
    muscle: "customer_muscle",
    cell: "customer_cell"
  };
  var RECIPES = [
    // Carbohydrates (Dehydration Synthesis)
    {
      id: "starch_3",
      title: "Starch Trio",
      shortLabel: "3\xD7 Glucose",
      bioTag: "Fast Energy Carb",
      macroType: "carbohydrate",
      reaction: "dehydration",
      customer: "runner",
      customerName: "Marathon Runner",
      requiredMonomers: ["glucose", "glucose", "glucose"],
      basePoints: 140,
      patienceSec: 36,
      minWave: 1,
      accentColor: 16096779,
      accentHex: "#f59e0b"
    },
    {
      id: "glycogen_4",
      title: "Glycogen Boost",
      shortLabel: "4\xD7 Glucose",
      bioTag: "Sprint Carb Reserve",
      macroType: "carbohydrate",
      reaction: "dehydration",
      customer: "runner",
      customerName: "Marathon Runner",
      requiredMonomers: ["glucose", "glucose", "glucose", "glucose"],
      basePoints: 185,
      patienceSec: 40,
      minWave: 2,
      accentColor: 16096779,
      accentHex: "#f59e0b"
    },
    // Lipids (Dehydration Synthesis)
    {
      id: "diglyceride",
      title: "Light Lipid",
      shortLabel: "1 Glyc + 2 FA",
      bioTag: "Lipid Storage",
      macroType: "lipid",
      reaction: "dehydration",
      customer: "bear",
      customerName: "Hibernating Bear",
      requiredMonomers: ["glycerol", "fatty_acid", "fatty_acid"],
      basePoints: 155,
      patienceSec: 38,
      minWave: 1,
      accentColor: 959908,
      accentHex: "#0ea5a4"
    },
    {
      id: "triglyceride",
      title: "Triglyceride",
      shortLabel: "1 Glyc + 3 FA",
      bioTag: "Long-Term Lipid",
      macroType: "lipid",
      reaction: "dehydration",
      customer: "bear",
      customerName: "Hibernating Bear",
      requiredMonomers: ["glycerol", "fatty_acid", "fatty_acid", "fatty_acid"],
      basePoints: 210,
      patienceSec: 42,
      minWave: 1,
      accentColor: 959908,
      accentHex: "#0ea5a4"
    },
    // Proteins (Dehydration Synthesis)
    {
      id: "tripeptide",
      title: "Muscle Peptide",
      shortLabel: "3\xD7 Amino Acid",
      bioTag: "Structural Protein",
      macroType: "protein",
      reaction: "dehydration",
      customer: "muscle",
      customerName: "Growing Muscle",
      requiredMonomers: ["amino", "amino", "amino"],
      basePoints: 150,
      patienceSec: 36,
      minWave: 1,
      accentColor: 1483594,
      accentHex: "#16a34a"
    },
    {
      id: "polypeptide_4",
      title: "Enzyme Ribbon",
      shortLabel: "4\xD7 Amino Acid",
      bioTag: "Enzymatic Protein",
      macroType: "protein",
      reaction: "dehydration",
      customer: "muscle",
      customerName: "Growing Muscle",
      requiredMonomers: ["amino", "amino", "amino", "amino"],
      basePoints: 195,
      patienceSec: 40,
      minWave: 2,
      accentColor: 1483594,
      accentHex: "#16a34a"
    },
    // Nucleic Acids (Dehydration Synthesis)
    {
      id: "rna_strand_3",
      title: "RNA Strand",
      shortLabel: "3\xD7 Nucleotide",
      bioTag: "Nucleic Blueprint",
      macroType: "nucleic_acid",
      reaction: "dehydration",
      customer: "cell",
      customerName: "Dividing Cell",
      requiredMonomers: ["nucleotide", "nucleotide", "nucleotide"],
      basePoints: 165,
      patienceSec: 36,
      minWave: 1,
      accentColor: 9133302,
      accentHex: "#8b5cf6"
    },
    {
      id: "dna_strand_4",
      title: "DNA Primer",
      shortLabel: "4\xD7 Nucleotide",
      bioTag: "Genetic Polymer",
      macroType: "nucleic_acid",
      reaction: "dehydration",
      customer: "cell",
      customerName: "Dividing Cell",
      requiredMonomers: ["nucleotide", "nucleotide", "nucleotide", "nucleotide"],
      basePoints: 220,
      patienceSec: 42,
      minWave: 2,
      accentColor: 9133302,
      accentHex: "#8b5cf6"
    },
    // Hydrolysis Orders (Break polymer +H2O for immediate monomers!)
    {
      id: "hydro_glucose",
      title: "Instant Glucose",
      shortLabel: "Split Starch (+H\u2082O)",
      bioTag: "Hydrolysis Fuel",
      macroType: "carbohydrate",
      reaction: "hydrolysis",
      customer: "runner",
      customerName: "Sprint Runner",
      requiredMonomers: ["glucose", "glucose", "glucose"],
      basePoints: 160,
      patienceSec: 34,
      minWave: 1,
      accentColor: 165063,
      accentHex: "#0284c7"
    },
    {
      id: "hydro_amino",
      title: "Free Aminos",
      shortLabel: "Split Peptide (+H\u2082O)",
      bioTag: "Hydrolysis Repair",
      macroType: "protein",
      reaction: "hydrolysis",
      customer: "muscle",
      customerName: "Recovering Muscle",
      requiredMonomers: ["amino", "amino", "amino"],
      basePoints: 170,
      patienceSec: 34,
      minWave: 2,
      accentColor: 165063,
      accentHex: "#0284c7"
    }
  ];
  var FUNNY_MISTAKE_QUIPS = {
    runner: [
      "Too greasy for a marathon!",
      "I need quick carbs, chef!",
      "My legs need glucose now!"
    ],
    bear: [
      "Not enough fat for winter!",
      "Brrr... where are my lipids?",
      "That won\u2019t last till spring!"
    ],
    muscle: [
      "My ribosomes are confused!",
      "No peptide bonds, no gains!",
      "Where are my amino acids?!"
    ],
    cell: [
      "Mitosis delayed! Wrong strand!",
      "Need nucleotides to divide!",
      "My nucleus rejects this!"
    ]
  };
  var HAPPY_QUIPS = {
    runner: ["Pure ATP energy!", "Ready to sprint!", "Carb-loaded!"],
    bear: ["Cozy winter fuel!", "Peak triglyceride!", "Time to snooze!"],
    muscle: ["Peptide power!", "Optimal folding!", "Enzyme-tastic!"],
    cell: ["Ready for mitosis!", "Crisp base pairs!", "Replication go!"]
  };
  function matchesMonomerCounts(actual, required) {
    if (actual.length !== required.length) return false;
    const counts = /* @__PURE__ */ new Map();
    for (const m of required) counts.set(m, (counts.get(m) ?? 0) + 1);
    for (const m of actual) {
      const c = counts.get(m) ?? 0;
      if (c <= 0) return false;
      counts.set(m, c - 1);
    }
    return true;
  }
  function isCompatibleMonomer(existing, candidate) {
    if (existing.length === 0) return { ok: true };
    const firstMacro = MONOMER_META[existing[0]].macroType;
    const candMacro = MONOMER_META[candidate].macroType;
    if (firstMacro !== candMacro) {
      return {
        ok: false,
        reason: `Can't bond ${MONOMER_META[candidate].label} to ${firstMacro.replace("_", " ")}!`
      };
    }
    if (firstMacro === "lipid") {
      const glycerolCount = existing.filter((m) => m === "glycerol").length;
      const faCount = existing.filter((m) => m === "fatty_acid").length;
      if (candidate === "glycerol" && glycerolCount >= 1) {
        return { ok: false, reason: "Only 1 Glycerol backbone per lipid!" };
      }
      if (candidate === "fatty_acid" && faCount >= 3) {
        return { ok: false, reason: "Max 3 Fatty Acid tails per triglyceride!" };
      }
      return { ok: true };
    }
    if (existing.length >= 4) {
      return { ok: false, reason: "Polymer chain is already full (4 monomers)!" };
    }
    return { ok: true };
  }
  function pickNextRecipe(wave, nucleotideRush, hasActiveHydrolysis) {
    if (nucleotideRush) {
      const nucRecipes = RECIPES.filter((r) => r.macroType === "nucleic_acid");
      return nucRecipes[Math.floor(Math.random() * nucRecipes.length)];
    }
    let pool = RECIPES.filter((r) => r.minWave <= wave);
    if (hasActiveHydrolysis) {
      pool = pool.filter((r) => r.reaction !== "hydrolysis");
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // src/scenes/GameScene.ts
  var SHIFT_DURATION_SEC = 120;
  var MAX_LIVES = 3;
  var GameScene = class extends import_phaser3.default.Scene {
    bg;
    layoutMetrics;
    // Containers
    hudLayer;
    railLayer;
    workspaceLayer;
    matPiecesLayer;
    hydroPiecesLayer;
    trayLayer;
    fxLayer;
    helpModalLayer;
    // Dynamic HUD texts
    scoreText;
    comboText;
    timerText;
    livesText;
    eventBannerBg;
    eventBannerText;
    muteBtnText;
    // Workspace interactive buttons & graphics
    matBgGfx;
    matStatusText;
    dehydrateBtn;
    dehydrateBtnBg;
    dehydrateBtnLabel;
    clearBtn;
    hydroBgGfx;
    hydroStatusText;
    hydroBtn;
    hydroBtnBg;
    hydroBtnLabel;
    serveBtn;
    serveBtnBg;
    serveBtnLabel;
    beakerSprite;
    // Order ticket hit bounds for drag-drop serving
    ticketRects = [];
    // Gameplay State
    score = 0;
    bestScore = 0;
    lives = MAX_LIVES;
    combo = 0;
    maxCombo = 0;
    wave = 1;
    timeRemaining = SHIFT_DURATION_SEC;
    ordersServed = 0;
    ordersMissed = 0;
    dehydrations = 0;
    hydrolyses = 0;
    roguesCleared = 0;
    nextOrderUid = 1;
    orders = [];
    orderSpawnCooldown = 1.5;
    // Assembly Mat State
    matMonomers = [];
    matBonded = false;
    // Hydrolysis Station State
    hydroOrderUid = null;
    hydroMonomers = [];
    hydroSplit = false;
    // Shift Events
    activeEvent = "none";
    eventTimer = 0;
    nextEventCooldown = 20;
    rogueSpawnTimer = 0;
    rogues = [];
    // Ambient timers
    bubbleTimer = 1.2;
    rushTickTimer = 0;
    pulseClock = 0;
    helpOpen = false;
    ending = false;
    // Drag state
    draggingMonomer = null;
    draggingPolymer = null;
    constructor() {
      super({ key: "GameScene" });
    }
    init() {
      this.score = 0;
      this.lives = MAX_LIVES;
      this.combo = 0;
      this.maxCombo = 0;
      this.wave = 1;
      this.timeRemaining = SHIFT_DURATION_SEC;
      this.ordersServed = 0;
      this.ordersMissed = 0;
      this.dehydrations = 0;
      this.hydrolyses = 0;
      this.roguesCleared = 0;
      this.nextOrderUid = 1;
      this.orders = [];
      this.orderSpawnCooldown = 2;
      this.matMonomers = [];
      this.matBonded = false;
      this.hydroOrderUid = null;
      this.hydroMonomers = [];
      this.hydroSplit = false;
      this.activeEvent = "none";
      this.eventTimer = 0;
      this.nextEventCooldown = 20;
      this.rogueSpawnTimer = 0;
      this.rogues = [];
      this.bubbleTimer = 1;
      this.rushTickTimer = 0;
      this.pulseClock = 0;
      this.helpOpen = false;
      this.ending = false;
      this.draggingMonomer = null;
      this.draggingPolymer = null;
      this.ticketRects = [];
    }
    create() {
      const { width, height } = this.scale;
      loadBestScore().then((b) => {
        this.bestScore = b;
      });
      this.bg = this.add.image(width / 2, height / 2, "lab_counter").setOrigin(0.5);
      this.workspaceLayer = this.add.container(0, 0);
      this.matPiecesLayer = this.add.container(0, 0);
      this.hydroPiecesLayer = this.add.container(0, 0);
      this.railLayer = this.add.container(0, 0);
      this.trayLayer = this.add.container(0, 0);
      this.hudLayer = this.add.container(0, 0);
      this.fxLayer = this.add.container(0, 0);
      this.helpModalLayer = this.add.container(0, 0).setDepth(100);
      this.computeLayout(width, height);
      this.rebuildAllVisuals();
      this.spawnOrder(false);
      this.spawnOrder(false);
      this.redrawOrderRail();
      this.syncHydrolysisStation();
      this.updateActionButtons();
      const onPointerMove = (pointer) => {
        if (this.draggingMonomer) {
          const dx = pointer.x - this.draggingMonomer.startX;
          const dy = pointer.y - this.draggingMonomer.startY;
          if (dx * dx + dy * dy > 64) {
            this.draggingMonomer.moved = true;
          }
          this.draggingMonomer.sprite.setPosition(pointer.x, pointer.y);
        } else if (this.draggingPolymer) {
          this.draggingPolymer.container.setPosition(pointer.x, pointer.y);
        }
      };
      const onPointerUp = (pointer) => {
        if (this.draggingMonomer) {
          const drag = this.draggingMonomer;
          this.draggingMonomer = null;
          const m = this.layoutMetrics;
          const droppedOnMat = m.matRect.contains(pointer.x, pointer.y);
          drag.sprite.destroy();
          if (!drag.moved || droppedOnMat) {
            this.tryAddMonomerToMat(drag.type, pointer.x, pointer.y);
          }
        } else if (this.draggingPolymer) {
          const drag = this.draggingPolymer;
          this.draggingPolymer = null;
          drag.container.destroy();
          this.handlePolymerDrop(drag.source, pointer.x, pointer.y);
        }
      };
      this.input.on("pointermove", onPointerMove);
      this.input.on("pointerup", onPointerUp);
      const onResize = (gameSize) => {
        this.computeLayout(gameSize.width, gameSize.height);
        this.rebuildAllVisuals();
        this.redrawOrderRail();
        this.redrawMatPieces();
        this.redrawHydroPieces();
        this.updateActionButtons();
        if (this.helpOpen) this.drawHelpModal();
      };
      this.scale.on("resize", onResize);
      if (window.game) {
        window.game.triggerEvent = (ev) => this.startShiftEvent(ev);
      }
      this.syncWindowState();
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.input.off("pointermove", onPointerMove);
        this.input.off("pointerup", onPointerUp);
        audio.setRushMode(false);
      });
    }
    computeLayout(w, h) {
      const compact = h < 480 || w < 780;
      const hudH = compact ? 42 : 52;
      const railH = compact ? 92 : 124;
      const trayH = compact ? 74 : 104;
      const padX = compact ? 10 : 18;
      const gap = compact ? 8 : 14;
      const railY = hudH + (compact ? 4 : 8);
      const workTop = railY + railH + (compact ? 6 : 10);
      const trayY = h - trayH - (compact ? 4 : 8);
      const workH = Math.max(120, trayY - workTop - (compact ? 6 : 10));
      const usableW = w - padX * 2 - gap * 2;
      const hydroW = Math.round(usableW * 0.27);
      const sideW = Math.round(usableW * 0.19);
      const matW = usableW - hydroW - sideW;
      const hydroRect = new import_phaser3.default.Geom.Rectangle(padX, workTop, hydroW, workH);
      const matRect = new import_phaser3.default.Geom.Rectangle(
        padX + hydroW + gap,
        workTop,
        matW,
        workH
      );
      const sideRect = new import_phaser3.default.Geom.Rectangle(
        padX + hydroW + gap + matW + gap,
        workTop,
        sideW,
        workH
      );
      this.layoutMetrics = {
        w,
        h,
        compact,
        hudH,
        railY,
        railH,
        trayY,
        trayH,
        workTop,
        workH,
        hydroRect,
        matRect,
        sideRect
      };
    }
    rebuildAllVisuals() {
      const m = this.layoutMetrics;
      const cover = Math.max(m.w / this.bg.width, m.h / this.bg.height);
      this.bg.setPosition(m.w / 2, m.h / 2).setScale(cover);
      this.buildHUD();
      this.buildWorkspace();
      this.buildMonomerTrays();
    }
    buildHUD() {
      this.hudLayer.removeAll(true);
      const m = this.layoutMetrics;
      const compact = m.compact;
      const bar = this.add.graphics();
      bar.fillStyle(1780283, 0.96);
      bar.fillRect(0, 0, m.w, m.hudH);
      bar.fillStyle(3065014, 1);
      bar.fillRect(0, m.hudH - 3, m.w, 3);
      this.hudLayer.add(bar);
      const midY = m.hudH / 2 - 1;
      const leftStart = compact ? 52 : 18;
      this.scoreText = this.add.text(leftStart, midY, `SCORE ${this.score}`, {
        fontFamily: "LilitaOne",
        fontSize: compact ? "16px" : "21px",
        color: "#fde047"
      }).setOrigin(0, 0.5);
      this.comboText = this.add.text(leftStart + (compact ? 116 : 158), midY, this.combo > 1 ? `x${this.combo}` : "", {
        fontFamily: "LilitaOne",
        fontSize: compact ? "15px" : "19px",
        color: "#4ade80"
      }).setOrigin(0, 0.5);
      this.eventBannerBg = this.add.graphics();
      this.eventBannerText = this.add.text(m.w * 0.5, midY, "", {
        fontFamily: "LilitaOne",
        fontSize: compact ? "13px" : "16px",
        color: "#ffffff"
      }).setOrigin(0.5);
      const btnSize = compact ? 34 : 38;
      const muteX = m.w - 14 - btnSize / 2;
      const helpX = muteX - btnSize - 8;
      const createHudIconBtn = (x, label, bgColor, onClick) => {
        const c = this.add.container(x, midY);
        const hitRect = this.add.rectangle(0, 0, Math.max(44, btnSize), Math.max(44, btnSize), bgColor, 0).setOrigin(0.5);
        const g = this.add.graphics();
        g.fillStyle(bgColor, 1);
        g.lineStyle(2, 16777215, 0.4);
        g.fillRoundedRect(-btnSize / 2, -btnSize / 2, btnSize, btnSize, 9);
        g.strokeRoundedRect(-btnSize / 2, -btnSize / 2, btnSize, btnSize, 9);
        const t = this.add.text(0, 0, label, {
          fontFamily: "LilitaOne",
          fontSize: compact ? "15px" : "18px",
          color: "#ffffff"
        }).setOrigin(0.5);
        c.add([hitRect, g, t]);
        c.setSize(Math.max(44, btnSize), Math.max(44, btnSize));
        c.setInteractive({ useHandCursor: true });
        c.on("pointerdown", () => {
          audio.unlock();
          onClick();
        });
        this.hudLayer.add(c);
        return t;
      };
      this.muteBtnText = createHudIconBtn(
        muteX,
        audio.isMuted() ? "OFF" : "SFX",
        3359061,
        () => {
          const muted = audio.toggleMute();
          this.muteBtnText.setText(muted ? "OFF" : "SFX");
        }
      );
      this.muteBtnText.setFontSize(compact ? 11 : 13);
      createHudIconBtn(helpX, "?", 165063, () => {
        audio.playClick();
        this.toggleHelpModal();
      });
      const timerX = helpX - btnSize / 2 - (compact ? 12 : 18);
      this.timerText = this.add.text(timerX, midY, this.formatTimer(), {
        fontFamily: "LilitaOne",
        fontSize: compact ? "15px" : "19px",
        color: "#f8fafc"
      }).setOrigin(1, 0.5);
      const livesX = timerX - (compact ? 94 : 126);
      this.livesText = this.add.text(livesX, midY, this.formatLives(), {
        fontFamily: "LilitaOne",
        fontSize: compact ? "15px" : "19px",
        color: "#fb7185"
      }).setOrigin(1, 0.5);
      this.hudLayer.add([
        this.scoreText,
        this.comboText,
        this.eventBannerBg,
        this.eventBannerText,
        this.timerText,
        this.livesText
      ]);
      this.updateEventBannerVisual();
    }
    buildWorkspace() {
      this.workspaceLayer.removeAll(true);
      const m = this.layoutMetrics;
      const compact = m.compact;
      this.hydroBgGfx = this.add.graphics();
      this.workspaceLayer.add(this.hydroBgGfx);
      const hydroTitle = this.add.text(
        m.hydroRect.centerX,
        m.hydroRect.y + (compact ? 14 : 18),
        "HYDROLYSIS (+H\u2082O)",
        {
          fontFamily: "LilitaOne",
          fontSize: compact ? "13px" : "16px",
          color: "#0369a1"
        }
      ).setOrigin(0.5);
      this.hydroStatusText = this.add.text(
        m.hydroRect.centerX,
        m.hydroRect.y + (compact ? 30 : 38),
        "Add water to split polymers",
        {
          fontFamily: "VarelaRound",
          fontSize: compact ? "10px" : "12px",
          color: "#475569",
          align: "center",
          wordWrap: { width: m.hydroRect.width - 16 }
        }
      ).setOrigin(0.5);
      const hBtnW = Math.min(m.hydroRect.width - 20, compact ? 146 : 184);
      const hBtnH = compact ? 36 : 44;
      this.hydroBtn = this.add.container(
        m.hydroRect.centerX,
        m.hydroRect.bottom - hBtnH / 2 - (compact ? 8 : 12)
      );
      this.hydroBtnBg = this.add.graphics();
      this.hydroBtnLabel = this.add.text(0, 0, "HYDROLYZE +H\u2082O", {
        fontFamily: "LilitaOne",
        fontSize: compact ? "13px" : "15px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.hydroBtn.add([this.hydroBtnBg, this.hydroBtnLabel]);
      this.hydroBtn.setSize(hBtnW, Math.max(44, hBtnH));
      this.hydroBtn.setInteractive({ useHandCursor: true });
      this.hydroBtn.on("pointerdown", () => {
        audio.unlock();
        this.performHydrolysis();
      });
      this.workspaceLayer.add([hydroTitle, this.hydroStatusText, this.hydroBtn]);
      this.matBgGfx = this.add.graphics();
      this.workspaceLayer.add(this.matBgGfx);
      const matTitle = this.add.text(
        m.matRect.centerX,
        m.matRect.y + (compact ? 14 : 18),
        "DEHYDRATION SYNTHESIS MAT",
        {
          fontFamily: "LilitaOne",
          fontSize: compact ? "14px" : "18px",
          color: "#1b2a3b"
        }
      ).setOrigin(0.5);
      this.matStatusText = this.add.text(
        m.matRect.centerX,
        m.matRect.y + (compact ? 30 : 38),
        "Drag or tap monomers below to assemble",
        {
          fontFamily: "VarelaRound",
          fontSize: compact ? "11px" : "13px",
          color: "#475569"
        }
      ).setOrigin(0.5);
      const dBtnH = compact ? 38 : 46;
      const dBtnW = Math.min(m.matRect.width * 0.56, compact ? 185 : 230);
      const cBtnW = compact ? 74 : 92;
      const btnY = m.matRect.bottom - dBtnH / 2 - (compact ? 8 : 12);
      this.dehydrateBtn = this.add.container(
        m.matRect.centerX - cBtnW / 2 - 6,
        btnY
      );
      this.dehydrateBtnBg = this.add.graphics();
      this.dehydrateBtnLabel = this.add.text(0, 0, "DEHYDRATE (-H\u2082O)", {
        fontFamily: "LilitaOne",
        fontSize: compact ? "14px" : "17px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.dehydrateBtn.add([this.dehydrateBtnBg, this.dehydrateBtnLabel]);
      this.dehydrateBtn.setSize(dBtnW, Math.max(44, dBtnH));
      this.dehydrateBtn.setInteractive({ useHandCursor: true });
      this.dehydrateBtn.on("pointerdown", () => {
        audio.unlock();
        this.performDehydration();
      });
      this.clearBtn = this.add.container(
        this.dehydrateBtn.x + dBtnW / 2 + 10 + cBtnW / 2,
        btnY
      );
      const clearBg = this.add.graphics();
      clearBg.fillStyle(14870768, 1);
      clearBg.lineStyle(2.5, 4674921, 1);
      clearBg.fillRoundedRect(-cBtnW / 2, -dBtnH / 2, cBtnW, dBtnH, 12);
      clearBg.strokeRoundedRect(-cBtnW / 2, -dBtnH / 2, cBtnW, dBtnH, 12);
      const clearLbl = this.add.text(0, 0, "CLEAR", {
        fontFamily: "LilitaOne",
        fontSize: compact ? "13px" : "15px",
        color: "#334155"
      }).setOrigin(0.5);
      this.clearBtn.add([clearBg, clearLbl]);
      this.clearBtn.setSize(cBtnW, Math.max(44, dBtnH));
      this.clearBtn.setInteractive({ useHandCursor: true });
      this.clearBtn.on("pointerdown", () => {
        audio.unlock();
        if (this.matMonomers.length > 0) {
          audio.playClick();
          this.clearMat();
        }
      });
      this.workspaceLayer.add([
        matTitle,
        this.matStatusText,
        this.dehydrateBtn,
        this.clearBtn
      ]);
      const sideBg = this.add.graphics();
      sideBg.fillStyle(16777215, 0.72);
      sideBg.lineStyle(3, 9741240, 0.9);
      sideBg.fillRoundedRect(
        m.sideRect.x,
        m.sideRect.y,
        m.sideRect.width,
        m.sideRect.height,
        16
      );
      sideBg.strokeRoundedRect(
        m.sideRect.x,
        m.sideRect.y,
        m.sideRect.width,
        m.sideRect.height,
        16
      );
      this.workspaceLayer.add(sideBg);
      const beakerSize = Math.min(m.sideRect.width * 0.58, m.sideRect.height * 0.42, 92);
      this.beakerSprite = this.add.image(
        m.sideRect.centerX,
        m.sideRect.y + beakerSize * 0.62 + (compact ? 6 : 12),
        "beaker_prop"
      ).setDisplaySize(beakerSize, beakerSize);
      this.workspaceLayer.add(this.beakerSprite);
      const sBtnW = Math.min(m.sideRect.width - 18, compact ? 116 : 148);
      const sBtnH = compact ? 42 : 52;
      this.serveBtn = this.add.container(
        m.sideRect.centerX,
        m.sideRect.bottom - sBtnH / 2 - (compact ? 10 : 14)
      );
      this.serveBtnBg = this.add.graphics();
      this.serveBtnLabel = this.add.text(0, 0, "SERVE!", {
        fontFamily: "LilitaOne",
        fontSize: compact ? "16px" : "20px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.serveBtn.add([this.serveBtnBg, this.serveBtnLabel]);
      this.serveBtn.setSize(sBtnW, Math.max(44, sBtnH));
      this.serveBtn.setInteractive({ useHandCursor: true });
      this.serveBtn.on("pointerdown", () => {
        audio.unlock();
        this.tryQuickServe();
      });
      this.workspaceLayer.add(this.serveBtn);
      this.drawStationFrames();
    }
    drawStationFrames() {
      const m = this.layoutMetrics;
      this.hydroBgGfx.clear();
      const hydroActive = this.hydroOrderUid !== null;
      this.hydroBgGfx.fillStyle(hydroActive ? 14742270 : 16317180, 0.9);
      this.hydroBgGfx.lineStyle(
        hydroActive ? 4 : 3,
        hydroActive ? 165063 : 9741240,
        1
      );
      this.hydroBgGfx.fillRoundedRect(
        m.hydroRect.x,
        m.hydroRect.y,
        m.hydroRect.width,
        m.hydroRect.height,
        16
      );
      this.hydroBgGfx.strokeRoundedRect(
        m.hydroRect.x,
        m.hydroRect.y,
        m.hydroRect.width,
        m.hydroRect.height,
        16
      );
      this.matBgGfx.clear();
      const isCatalyst = this.activeEvent === "enzyme_catalyst";
      this.matBgGfx.fillStyle(
        isCatalyst ? 16710888 : this.matBonded ? 15531509 : 16777215,
        0.92
      );
      this.matBgGfx.lineStyle(
        isCatalyst || this.matBonded ? 4.5 : 3.5,
        isCatalyst ? 15381256 : this.matBonded ? 1483594 : 1780283,
        1
      );
      this.matBgGfx.fillRoundedRect(
        m.matRect.x,
        m.matRect.y,
        m.matRect.width,
        m.matRect.height,
        18
      );
      this.matBgGfx.strokeRoundedRect(
        m.matRect.x,
        m.matRect.y,
        m.matRect.width,
        m.matRect.height,
        18
      );
      this.matBgGfx.lineStyle(1, 13358561, 0.55);
      const gridStep = m.compact ? 24 : 32;
      const innerTop = m.matRect.y + (m.compact ? 42 : 52);
      const innerBottom = m.matRect.bottom - (m.compact ? 52 : 66);
      for (let gx = m.matRect.x + gridStep; gx < m.matRect.right - 8; gx += gridStep) {
        this.matBgGfx.lineBetween(gx, innerTop, gx, innerBottom);
      }
      for (let gy = innerTop + gridStep; gy < innerBottom; gy += gridStep) {
        this.matBgGfx.lineBetween(m.matRect.x + 10, gy, m.matRect.right - 10, gy);
      }
    }
    buildMonomerTrays() {
      this.trayLayer.removeAll(true);
      const m = this.layoutMetrics;
      const compact = m.compact;
      const count = MONOMER_LIST.length;
      const padX = compact ? 10 : 18;
      const gap = compact ? 8 : 12;
      const trayW = (m.w - padX * 2 - gap * (count - 1)) / count;
      MONOMER_LIST.forEach((meta, idx) => {
        const tx = padX + idx * (trayW + gap) + trayW / 2;
        const ty = m.trayY + m.trayH / 2;
        const isNucRush = this.activeEvent === "nucleotide_rush" && meta.type === "nucleotide";
        const container2 = this.add.container(tx, ty);
        const bg = this.add.graphics();
        bg.fillStyle(1451062, 0.16);
        bg.fillRoundedRect(-trayW / 2 + 2, -m.trayH / 2 + 4, trayW, m.trayH, 14);
        bg.fillStyle(isNucRush ? 15984895 : 16776695, 0.97);
        bg.lineStyle(isNucRush ? 4 : 3, isNucRush ? 9647082 : meta.color, 1);
        bg.fillRoundedRect(-trayW / 2, -m.trayH / 2, trayW, m.trayH, 14);
        bg.strokeRoundedRect(-trayW / 2, -m.trayH / 2, trayW, m.trayH, 14);
        const iconMax = compact ? 32 : 46;
        const icon = this.add.image(0, compact ? -13 : -17, meta.textureKey);
        this.fitImage(icon, iconMax * (meta.type === "fatty_acid" || meta.type === "nucleotide" ? 1.55 : 1), iconMax);
        const lbl = this.add.text(0, compact ? 13 : 17, meta.shortLabel, {
          fontFamily: "LilitaOne",
          fontSize: compact ? "13px" : "16px",
          color: "#1b2a3b"
        }).setOrigin(0.5);
        const sub = this.add.text(0, compact ? 26 : 35, isNucRush ? "\u2605 RUSH 1.5\xD7 \u2605" : meta.subLabel, {
          fontFamily: "VarelaRound",
          fontSize: compact ? "9px" : "11px",
          color: isNucRush ? "#7e22ce" : "#64748b"
        }).setOrigin(0.5);
        container2.add([bg, icon, lbl, sub]);
        container2.setSize(trayW, m.trayH);
        container2.setInteractive({ useHandCursor: true });
        container2.on("pointerdown", (pointer) => {
          audio.unlock();
          audio.playPickup();
          const ghost = this.add.image(pointer.x, pointer.y, meta.textureKey);
          this.fitImage(ghost, compact ? 52 : 68, compact ? 42 : 54);
          ghost.setDepth(80).setAlpha(0.92);
          this.draggingMonomer = {
            type: meta.type,
            sprite: ghost,
            startX: pointer.x,
            startY: pointer.y,
            moved: false
          };
        });
        this.trayLayer.add(container2);
      });
    }
    fitImage(img, maxW, maxH) {
      const scale = Math.min(maxW / img.width, maxH / img.height);
      img.setScale(scale);
    }
    // --- ORDER MANAGEMENT ---
    spawnOrder(forceNucleotide) {
      if (this.orders.length >= 3) return;
      const hasHydro = this.orders.some((o) => o.recipe.reaction === "hydrolysis");
      const recipe = pickNextRecipe(
        this.wave,
        forceNucleotide || this.activeEvent === "nucleotide_rush",
        hasHydro
      );
      const waveSpeedFactor = Math.max(0.76, 1 - (this.wave - 1) * 0.05);
      const maxPatience = Math.round(recipe.patienceSec * waveSpeedFactor);
      const order = {
        uid: this.nextOrderUid++,
        recipe,
        patience: maxPatience,
        maxPatience,
        bonusMultiplier: this.activeEvent === "nucleotide_rush" && recipe.macroType === "nucleic_acid" ? 1.5 : 1,
        hydrolysisSplitDone: false
      };
      this.orders.push(order);
      this.syncHydrolysisStation();
      this.redrawOrderRail();
    }
    syncHydrolysisStation() {
      if (this.hydroOrderUid !== null && !this.orders.some((o) => o.uid === this.hydroOrderUid)) {
        this.hydroOrderUid = null;
        this.hydroMonomers = [];
        this.hydroSplit = false;
      }
      if (this.hydroOrderUid === null) {
        const hydroOrder = this.orders.find(
          (o) => o.recipe.reaction === "hydrolysis"
        );
        if (hydroOrder) {
          this.hydroOrderUid = hydroOrder.uid;
          this.hydroMonomers = [...hydroOrder.recipe.requiredMonomers];
          this.hydroSplit = hydroOrder.hydrolysisSplitDone;
        }
      }
      this.drawStationFrames();
      this.redrawHydroPieces();
      this.updateActionButtons();
    }
    findMatchingOrderForMat() {
      if (!this.matBonded || this.matMonomers.length < 2) return null;
      for (const o of this.orders) {
        if (o.recipe.reaction === "dehydration" && matchesMonomerCounts(this.matMonomers, o.recipe.requiredMonomers)) {
          return o;
        }
      }
      return null;
    }
    findMatchingOrderForHydro() {
      if (this.hydroOrderUid === null || !this.hydroSplit) return null;
      return this.orders.find((o) => o.uid === this.hydroOrderUid) ?? null;
    }
    redrawOrderRail() {
      this.railLayer.removeAll(true);
      this.ticketRects = [];
      const m = this.layoutMetrics;
      const compact = m.compact;
      const maxSlots = 3;
      const padX = compact ? 10 : 18;
      const gap = compact ? 8 : 14;
      const cardW = (m.w - padX * 2 - gap * (maxSlots - 1)) / maxSlots;
      const cardH = m.railH;
      const matMatch = this.findMatchingOrderForMat();
      const hydroMatch = this.findMatchingOrderForHydro();
      this.orders.forEach((order, idx) => {
        const rx = padX + idx * (cardW + gap);
        const ry = m.railY;
        const rect = new import_phaser3.default.Geom.Rectangle(rx, ry, cardW, cardH);
        this.ticketRects.push({ orderUid: order.uid, rect });
        const isReady = matMatch && matMatch.uid === order.uid || hydroMatch && hydroMatch.uid === order.uid;
        const pct = import_phaser3.default.Math.Clamp(order.patience / order.maxPatience, 0, 1);
        const isUrgent = pct < 0.28;
        const card = this.add.container(rx + cardW / 2, ry + cardH / 2);
        const g = this.add.graphics();
        g.fillStyle(1451062, 0.16);
        g.fillRoundedRect(-cardW / 2 + 2, -cardH / 2 + 4, cardW, cardH, 14);
        g.fillStyle(isReady ? 15531509 : isUrgent ? 16773618 : 16776695, 0.98);
        g.lineStyle(
          isReady ? 4 : 3,
          isReady ? 1483594 : isUrgent ? 15680580 : order.recipe.accentColor,
          1
        );
        g.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 14);
        g.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 14);
        const pSize = compact ? 46 : 62;
        const px = -cardW / 2 + pSize / 2 + (compact ? 8 : 12);
        const py = -4;
        g.fillStyle(15857145, 1);
        g.lineStyle(2, order.recipe.accentColor, 1);
        g.fillCircle(px, py, pSize / 2);
        g.strokeCircle(px, py, pSize / 2);
        const portrait = this.add.image(px, py, CUSTOMER_TEXTURE[order.recipe.customer]).setDisplaySize(pSize - 6, pSize - 6);
        const textLeft = px + pSize / 2 + (compact ? 8 : 12);
        const title = this.add.text(textLeft, -cardH / 2 + (compact ? 11 : 14), order.recipe.title, {
          fontFamily: "LilitaOne",
          fontSize: compact ? "14px" : "18px",
          color: "#1b2a3b"
        }).setOrigin(0, 0);
        const isHydro = order.recipe.reaction === "hydrolysis";
        const tagText = isReady ? "TAP TO SERVE!" : isHydro ? "+H\u2082O SPLIT" : order.bonusMultiplier > 1 ? "\u2605 1.5\xD7 \u2605" : "-H\u2082O BUILD";
        const tagColor = isReady ? "#15803d" : isHydro ? "#0369a1" : order.bonusMultiplier > 1 ? "#7e22ce" : "#b45309";
        const tag = this.add.text(cardW / 2 - 10, -cardH / 2 + (compact ? 12 : 15), tagText, {
          fontFamily: "LilitaOne",
          fontSize: compact ? "10px" : "12px",
          color: tagColor
        }).setOrigin(1, 0);
        const sub = this.add.text(
          textLeft,
          -cardH / 2 + (compact ? 27 : 36),
          `${order.recipe.customerName} \u2022 ${order.recipe.shortLabel}`,
          {
            fontFamily: "VarelaRound",
            fontSize: compact ? "10px" : "12px",
            color: "#475569"
          }
        ).setOrigin(0, 0);
        card.add([g, portrait, title, tag, sub]);
        const iconRowY = compact ? 14 : 20;
        const req = order.recipe.requiredMonomers;
        const iconStep = compact ? 22 : 28;
        req.forEach((mType, mi) => {
          const ix = textLeft + 10 + mi * iconStep;
          const icon = this.add.image(ix, iconRowY, MONOMER_META[mType].textureKey);
          this.fitImage(icon, compact ? 20 : 26, compact ? 18 : 24);
          card.add(icon);
        });
        const barPad = 10;
        const barW = cardW - barPad * 2;
        const barH = compact ? 6 : 8;
        const barY = cardH / 2 - barH - 6;
        g.fillStyle(14870768, 1);
        g.fillRoundedRect(-barW / 2, barY, barW, barH, 4);
        const barColor = pct > 0.5 ? 2278750 : pct > 0.25 ? 16096779 : 15680580;
        g.fillStyle(barColor, 1);
        g.fillRoundedRect(-barW / 2, barY, Math.max(6, barW * pct), barH, 4);
        card.setSize(cardW, cardH);
        card.setInteractive({ useHandCursor: true });
        card.on("pointerdown", () => {
          audio.unlock();
          this.tryServeOrderByUid(order.uid);
        });
        this.railLayer.add(card);
      });
    }
    // --- ASSEMBLY MAT & DEHYDRATION SYNTHESIS ---
    tryAddMonomerToMat(type, dropX, dropY) {
      if (this.matBonded) {
        this.spawnFizzEffect(
          this.layoutMetrics.matRect.centerX,
          this.layoutMetrics.matRect.centerY,
          "Polymer bonded! Serve or Clear first."
        );
        return;
      }
      const check = isCompatibleMonomer(this.matMonomers, type);
      if (!check.ok) {
        audio.playFizzError();
        this.score = Math.max(0, this.score - 10);
        this.updateHudTexts();
        this.spawnFizzEffect(
          this.layoutMetrics.matRect.centerX,
          this.layoutMetrics.matRect.centerY,
          check.reason ?? "Incompatible monomer!"
        );
        return;
      }
      this.matMonomers.push(type);
      audio.playSnap(this.matMonomers.length);
      this.redrawMatPieces();
      this.spawnFloatingText(dropX, dropY - 10, "+1", MONOMER_META[type].hex, 16);
      if (this.activeEvent === "enzyme_catalyst" && this.canDehydrate() && this.orders.some(
        (o) => o.recipe.reaction === "dehydration" && matchesMonomerCounts(this.matMonomers, o.recipe.requiredMonomers)
      )) {
        this.performDehydration(true);
        return;
      }
      this.updateActionButtons();
      this.redrawOrderRail();
      this.syncWindowState();
    }
    canDehydrate() {
      if (this.matBonded || this.matMonomers.length < 2) return false;
      const firstMacro = MONOMER_META[this.matMonomers[0]].macroType;
      if (firstMacro === "lipid") {
        const hasGlyc = this.matMonomers.includes("glycerol");
        const hasFA = this.matMonomers.includes("fatty_acid");
        return hasGlyc && hasFA;
      }
      return true;
    }
    performDehydration(isCatalystAuto = false) {
      if (!this.canDehydrate()) return;
      this.matBonded = true;
      this.dehydrations++;
      audio.playDehydrate();
      const m = this.layoutMetrics;
      const waterCount = Math.max(1, this.matMonomers.length - 1);
      for (let i = 0; i < waterCount; i++) {
        const wx = m.matRect.centerX + (i - (waterCount - 1) / 2) * (m.compact ? 38 : 54);
        const wy = m.matRect.centerY - 8;
        this.spawnWaterDropletAnim(wx, wy, "-H\u2082O", true);
      }
      if (isCatalystAuto) {
        this.spawnFloatingText(
          m.matRect.centerX,
          m.matRect.y + 52,
          "ENZYME CATALYST! AUTO-BONDED!",
          "#ca8a04",
          m.compact ? 14 : 18
        );
      }
      this.drawStationFrames();
      this.redrawMatPieces();
      this.updateActionButtons();
      this.redrawOrderRail();
      this.syncWindowState();
    }
    clearMat() {
      this.matMonomers = [];
      this.matBonded = false;
      this.drawStationFrames();
      this.redrawMatPieces();
      this.updateActionButtons();
      this.redrawOrderRail();
      this.syncWindowState();
    }
    redrawMatPieces() {
      this.matPiecesLayer.removeAll(true);
      const m = this.layoutMetrics;
      const compact = m.compact;
      if (this.matMonomers.length === 0) {
        this.matStatusText.setText(
          this.activeEvent === "enzyme_catalyst" ? "\u26A1 ENZYME ACTIVE: Matching chains auto-bond!" : "Drag or tap monomers below to assemble"
        );
        return;
      }
      const cx = m.matRect.centerX;
      const cy = m.matRect.centerY - (compact ? 6 : 8);
      const firstMacro = MONOMER_META[this.matMonomers[0]].macroType;
      const cluster = this.add.container(cx, cy);
      const bondGfx = this.add.graphics();
      cluster.add(bondGfx);
      if (firstMacro === "lipid") {
        const glycIdx = this.matMonomers.indexOf("glycerol");
        const faCount = this.matMonomers.filter((t) => t === "fatty_acid").length;
        const gH = compact ? 76 : 112;
        const gW = gH * 0.5;
        const faW = compact ? 88 : 126;
        const faH = faW * 0.25;
        const offsetX = glycIdx >= 0 && faCount > 0 ? -faW * 0.34 : 0;
        if (glycIdx >= 0) {
          const gImg = this.add.image(offsetX, 0, "monomer_glycerol");
          this.fitImage(gImg, gW, gH);
          cluster.add(gImg);
        }
        const rowOffsets = [-gH * 0.3, 0, gH * 0.3];
        for (let i = 0; i < faCount; i++) {
          const fy = rowOffsets[i];
          const fx = offsetX + gW * 0.45 + faW * 0.48;
          if (glycIdx >= 0) {
            bondGfx.lineStyle(
              this.matBonded ? 6 : 3,
              this.matBonded ? 959908 : 9741240,
              this.matBonded ? 1 : 0.85
            );
            bondGfx.lineBetween(offsetX + gW * 0.25, fy, fx - faW * 0.4, fy);
          }
          const fImg = this.add.image(fx, fy, "monomer_fatty_acid");
          this.fitImage(fImg, faW, faH * 1.15);
          cluster.add(fImg);
        }
      } else {
        const n = this.matMonomers.length;
        const isWide = firstMacro === "nucleic_acid";
        const maxSpan = m.matRect.width - (compact ? 40 : 64);
        const step = Math.min(
          compact ? isWide ? 62 : 52 : isWide ? 94 : 74,
          maxSpan / Math.max(1, n)
        );
        const pieceW = isWide ? step * 0.96 : step * 0.88;
        const pieceH = compact ? 46 : 64;
        for (let i = 0; i < n - 1; i++) {
          const x1 = (i - (n - 1) / 2) * step;
          const x2 = (i + 1 - (n - 1) / 2) * step;
          bondGfx.lineStyle(
            this.matBonded ? 7 : 3.5,
            this.matBonded ? MONOMER_META[this.matMonomers[0]].color : 9741240,
            this.matBonded ? 1 : 0.75
          );
          bondGfx.lineBetween(x1, 0, x2, 0);
        }
        if (firstMacro === "protein" && this.matBonded) {
          bondGfx.lineStyle(5, 1483594, 0.85);
          const startX = -(n - 1) / 2 * step;
          const endX = (n - 1) / 2 * step;
          const curve = new import_phaser3.default.Curves.Spline([
            startX,
            -18,
            (startX + endX) * 0.5,
            20,
            endX,
            -18
          ]);
          curve.draw(bondGfx, 24);
        }
        this.matMonomers.forEach((mType, i) => {
          const px = (i - (n - 1) / 2) * step;
          const img = this.add.image(px, 0, MONOMER_META[mType].textureKey);
          this.fitImage(img, pieceW, pieceH);
          cluster.add(img);
        });
      }
      if (this.matBonded) {
        const hitW = m.matRect.width * 0.78;
        const hitH = m.matRect.height * 0.52;
        cluster.setSize(hitW, hitH);
        cluster.setInteractive({ useHandCursor: true });
        cluster.on("pointerdown", (pointer) => {
          audio.unlock();
          audio.playPickup();
          const ghost = this.add.container(pointer.x, pointer.y).setDepth(85);
          const badge = this.add.image(
            0,
            0,
            MONOMER_META[this.matMonomers[0]].textureKey
          );
          this.fitImage(badge, 62, 54);
          const lbl = this.add.text(0, 30, "DROP ON ORDER", {
            fontFamily: "LilitaOne",
            fontSize: "12px",
            color: "#15803d",
            backgroundColor: "#ecfdf5",
            padding: { x: 6, y: 2 }
          }).setOrigin(0.5);
          ghost.add([badge, lbl]);
          this.draggingPolymer = { source: "mat", container: ghost };
        });
      }
      this.matPiecesLayer.add(cluster);
      if (this.matBonded) {
        this.matStatusText.setText(
          "Polymer ready! Tap glowing order ticket, SERVE, or drag up!"
        );
      } else if (this.canDehydrate()) {
        this.matStatusText.setText(
          `Unbonded (${this.matMonomers.length}) \u2014 Press DEHYDRATE (-H\u2082O) to form covalent bonds!`
        );
      } else {
        this.matStatusText.setText(
          firstMacro === "lipid" ? "Lipids need 1 Glycerol + Fatty Acid tails!" : "Add at least 2 compatible monomers to dehydrate"
        );
      }
    }
    // --- HYDROLYSIS STATION (+H2O) ---
    performHydrolysis() {
      if (this.hydroOrderUid === null || this.hydroSplit) return;
      this.hydroSplit = true;
      this.hydrolyses++;
      const order = this.orders.find((o) => o.uid === this.hydroOrderUid);
      if (order) {
        order.hydrolysisSplitDone = true;
      }
      audio.playHydrolyze();
      const m = this.layoutMetrics;
      this.spawnWaterDropletAnim(
        m.hydroRect.centerX,
        m.hydroRect.centerY - 12,
        "+H\u2082O SPLIT!",
        false
      );
      this.redrawHydroPieces();
      this.updateActionButtons();
      this.redrawOrderRail();
      this.syncWindowState();
    }
    redrawHydroPieces() {
      this.hydroPiecesLayer.removeAll(true);
      const m = this.layoutMetrics;
      const compact = m.compact;
      if (this.hydroOrderUid === null || this.hydroMonomers.length === 0) {
        this.hydroStatusText.setText("Waiting for a +H\u2082O breakdown order");
        return;
      }
      const cx = m.hydroRect.centerX;
      const cy = m.hydroRect.centerY - (compact ? 2 : 4);
      const n = this.hydroMonomers.length;
      const spread = this.hydroSplit ? compact ? 42 : 58 : compact ? 30 : 42;
      const pieceSize = compact ? 32 : 44;
      const gfx = this.add.graphics();
      this.hydroPiecesLayer.add(gfx);
      if (!this.hydroSplit) {
        gfx.lineStyle(5, 165063, 0.9);
        const leftX = cx + -(n - 1) / 2 * spread;
        const rightX = cx + (n - 1) / 2 * spread;
        gfx.lineBetween(leftX, cy, rightX, cy);
        this.hydroStatusText.setText("Pre-made polymer! Tap +H\u2082O to split!");
      } else {
        this.hydroStatusText.setText("Split into free monomers! Tap order or SERVE!");
      }
      this.hydroMonomers.forEach((mType, i) => {
        const px = cx + (i - (n - 1) / 2) * spread;
        const py = cy + (this.hydroSplit ? i % 2 === 0 ? -6 : 6 : 0);
        const img = this.add.image(px, py, MONOMER_META[mType].textureKey);
        this.fitImage(img, pieceSize, pieceSize);
        this.hydroPiecesLayer.add(img);
      });
    }
    // --- SERVING & SCORING ---
    handlePolymerDrop(source, dropX, dropY) {
      for (const t of this.ticketRects) {
        if (t.rect.contains(dropX, dropY)) {
          this.tryServeOrderByUid(t.orderUid, source);
          return;
        }
      }
      if (source === "mat" && this.layoutMetrics.hydroRect.contains(dropX, dropY) && this.matBonded) {
        this.matBonded = false;
        this.hydrolyses++;
        audio.playHydrolyze();
        this.spawnWaterDropletAnim(
          this.layoutMetrics.hydroRect.centerX,
          this.layoutMetrics.hydroRect.centerY,
          "+H\u2082O UNBONDED!",
          false
        );
        this.drawStationFrames();
        this.redrawMatPieces();
        this.updateActionButtons();
        this.redrawOrderRail();
      }
    }
    tryQuickServe() {
      const matMatch = this.findMatchingOrderForMat();
      if (matMatch) {
        this.completeOrder(matMatch, "mat");
        return;
      }
      const hydroMatch = this.findMatchingOrderForHydro();
      if (hydroMatch) {
        this.completeOrder(hydroMatch, "hydro");
        return;
      }
      audio.playFizzError();
      this.spawnFloatingText(
        this.layoutMetrics.sideRect.centerX,
        this.layoutMetrics.sideRect.centerY,
        "No matching ready dish!",
        "#dc2626",
        14
      );
    }
    tryServeOrderByUid(orderUid, preferredSource) {
      const order = this.orders.find((o) => o.uid === orderUid);
      if (!order) return;
      if (order.recipe.reaction === "hydrolysis" && preferredSource !== "mat" && this.hydroOrderUid === order.uid && this.hydroSplit) {
        this.completeOrder(order, "hydro");
        return;
      }
      if (order.recipe.reaction === "dehydration" && preferredSource !== "hydro" && this.matBonded && matchesMonomerCounts(this.matMonomers, order.recipe.requiredMonomers)) {
        this.completeOrder(order, "mat");
        return;
      }
      audio.playFizzError();
      this.combo = 0;
      const quips = FUNNY_MISTAKE_QUIPS[order.recipe.customer];
      const quip = quips[Math.floor(Math.random() * quips.length)];
      const rectInfo = this.ticketRects.find((t) => t.orderUid === order.uid);
      const fxX = rectInfo ? rectInfo.rect.centerX : this.layoutMetrics.w / 2;
      const fxY = rectInfo ? rectInfo.rect.bottom + 8 : this.layoutMetrics.railY + 90;
      this.spawnFizzEffect(fxX, fxY, `"${quip}"`);
      if (preferredSource === "mat" && this.matBonded) {
        this.clearMat();
      }
      this.updateHudTexts();
    }
    completeOrder(order, source) {
      const rectInfo = this.ticketRects.find((t) => t.orderUid === order.uid);
      const fxX = rectInfo ? rectInfo.rect.centerX : this.layoutMetrics.w / 2;
      const fxY = rectInfo ? rectInfo.rect.centerY : this.layoutMetrics.railY + 50;
      this.combo++;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.ordersServed++;
      const speedRatio = order.patience / order.maxPatience;
      const tip = Math.round(speedRatio * 45);
      const comboMult = 1 + Math.min(this.combo - 1, 5) * 0.2;
      const gained = Math.round(
        (order.recipe.basePoints + tip) * comboMult * order.bonusMultiplier
      );
      this.score += gained;
      this.wave = Math.min(5, 1 + Math.floor(this.ordersServed / 4));
      audio.playServe(this.combo);
      const quips = HAPPY_QUIPS[order.recipe.customer];
      const quip = quips[Math.floor(Math.random() * quips.length)];
      this.spawnFloatingText(fxX, fxY - 10, `+${gained}`, "#16a34a", 24);
      this.spawnFloatingText(fxX, fxY + 18, `"${quip}"`, "#0f766e", 14);
      this.spawnConfettiBurst(fxX, fxY, order.recipe.accentColor);
      this.orders = this.orders.filter((o) => o.uid !== order.uid);
      if (source === "mat") {
        this.matMonomers = [];
        this.matBonded = false;
      } else {
        this.hydroOrderUid = null;
        this.hydroMonomers = [];
        this.hydroSplit = false;
      }
      if (this.orders.length === 0) {
        this.orderSpawnCooldown = 0.6;
      } else {
        this.orderSpawnCooldown = Math.min(this.orderSpawnCooldown, 2.5);
      }
      this.drawStationFrames();
      this.redrawMatPieces();
      this.syncHydrolysisStation();
      this.redrawOrderRail();
      this.updateActionButtons();
      this.updateHudTexts();
      this.syncWindowState();
    }
    // --- SHIFT EVENTS ---
    startShiftEvent(type) {
      this.activeEvent = type;
      if (type === "nucleotide_rush") {
        this.eventTimer = 14;
        audio.playEventFanfare(false);
        this.spawnOrder(true);
      } else if (type === "enzyme_catalyst") {
        this.eventTimer = 12;
        audio.playEventFanfare(false);
      } else if (type === "rogue_molecules") {
        this.eventTimer = 12;
        this.rogueSpawnTimer = 0.6;
        audio.playEventFanfare(true);
      } else {
        this.eventTimer = 0;
      }
      this.buildMonomerTrays();
      this.drawStationFrames();
      this.updateEventBannerVisual();
      this.syncWindowState();
    }
    spawnRogueMolecule() {
      const m = this.layoutMetrics;
      const fromLeft = Math.random() < 0.5;
      const startX = fromLeft ? -30 : m.w + 30;
      const startY = import_phaser3.default.Math.Between(
        Math.round(m.workTop + 26),
        Math.round(m.workTop + m.workH - 26)
      );
      const targetX = m.matRect.centerX;
      const targetY = m.matRect.centerY;
      const angle = Math.atan2(targetY - startY, targetX - startX);
      const speed = m.compact ? 85 : 115;
      const sp = this.add.image(startX, startY, "rogue_molecule").setDepth(65);
      const size = m.compact ? 48 : 62;
      sp.setDisplaySize(size, size);
      sp.setInteractive({ useHandCursor: true });
      const rogue = {
        sprite: sp,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rotSpeed: (fromLeft ? 1 : -1) * 3.2,
        alive: true
      };
      sp.on("pointerdown", () => {
        if (!rogue.alive) return;
        rogue.alive = false;
        audio.unlock();
        audio.playRogueZap();
        this.roguesCleared++;
        this.score += 25;
        this.updateHudTexts();
        this.spawnConfettiBurst(sp.x, sp.y, 14753096);
        this.spawnFloatingText(sp.x, sp.y - 12, "ZAPPED! +25", "#e11d48", 16);
        sp.destroy();
      });
      this.rogues.push(rogue);
    }
    updateEventBannerVisual() {
      if (!this.eventBannerBg || !this.eventBannerText) return;
      const m = this.layoutMetrics;
      this.eventBannerBg.clear();
      if (this.activeEvent === "none") {
        this.eventBannerText.setText("");
        return;
      }
      let label = "";
      let bgColor = 8266446;
      if (this.activeEvent === "nucleotide_rush") {
        label = `\u26A1 NUCLEOTIDE RUSH 1.5\xD7 (${Math.ceil(this.eventTimer)}s)`;
        bgColor = 9647082;
      } else if (this.activeEvent === "enzyme_catalyst") {
        label = `\u2728 ENZYME CATALYST AUTO-BOND (${Math.ceil(this.eventTimer)}s)`;
        bgColor = 13273604;
      } else if (this.activeEvent === "rogue_molecules") {
        label = `\u26A0 TAP ROGUE RADICALS! (${Math.ceil(this.eventTimer)}s)`;
        bgColor = 14753096;
      }
      this.eventBannerText.setText(label);
      const bw = Math.min(m.w * 0.44, this.eventBannerText.width + 24);
      const bh = m.compact ? 26 : 30;
      this.eventBannerBg.fillStyle(bgColor, 1);
      this.eventBannerBg.fillRoundedRect(
        m.w * 0.5 - bw / 2,
        m.hudH / 2 - bh / 2 - 1,
        bw,
        bh,
        13
      );
    }
    // --- BUTTON STATES & HUD ---
    updateActionButtons() {
      const m = this.layoutMetrics;
      const compact = m.compact;
      const canDeh = this.canDehydrate();
      const dBtnW = Math.min(m.matRect.width * 0.56, compact ? 185 : 230);
      const dBtnH = compact ? 38 : 46;
      this.dehydrateBtnBg.clear();
      this.dehydrateBtnBg.fillStyle(canDeh ? 1483594 : 9741240, 1);
      this.dehydrateBtnBg.lineStyle(3, 1780283, canDeh ? 1 : 0.45);
      this.dehydrateBtnBg.fillRoundedRect(-dBtnW / 2, -dBtnH / 2, dBtnW, dBtnH, 12);
      this.dehydrateBtnBg.strokeRoundedRect(-dBtnW / 2, -dBtnH / 2, dBtnW, dBtnH, 12);
      this.dehydrateBtnLabel.setText(
        this.matBonded ? "BONDED \u2713" : "DEHYDRATE (-H\u2082O)"
      );
      this.dehydrateBtn.setAlpha(canDeh ? 1 : 0.65);
      const canHyd = this.hydroOrderUid !== null && !this.hydroSplit;
      const hBtnW = Math.min(m.hydroRect.width - 20, compact ? 146 : 184);
      const hBtnH = compact ? 36 : 44;
      this.hydroBtnBg.clear();
      this.hydroBtnBg.fillStyle(
        canHyd ? 165063 : this.hydroSplit ? 1483594 : 9741240,
        1
      );
      this.hydroBtnBg.lineStyle(3, 1780283, canHyd || this.hydroSplit ? 1 : 0.4);
      this.hydroBtnBg.fillRoundedRect(-hBtnW / 2, -hBtnH / 2, hBtnW, hBtnH, 12);
      this.hydroBtnBg.strokeRoundedRect(-hBtnW / 2, -hBtnH / 2, hBtnW, hBtnH, 12);
      this.hydroBtnLabel.setText(
        this.hydroSplit ? "SPLIT READY \u2713" : "HYDROLYZE +H\u2082O"
      );
      this.hydroBtn.setAlpha(canHyd || this.hydroSplit ? 1 : 0.6);
      const canServe = this.findMatchingOrderForMat() !== null || this.findMatchingOrderForHydro() !== null;
      const sBtnW = Math.min(m.sideRect.width - 18, compact ? 116 : 148);
      const sBtnH = compact ? 42 : 52;
      this.serveBtnBg.clear();
      this.serveBtnBg.fillStyle(canServe ? 16096779 : 9741240, 1);
      this.serveBtnBg.lineStyle(3, 1780283, canServe ? 1 : 0.4);
      this.serveBtnBg.fillRoundedRect(-sBtnW / 2, -sBtnH / 2, sBtnW, sBtnH, 14);
      this.serveBtnBg.strokeRoundedRect(-sBtnW / 2, -sBtnH / 2, sBtnW, sBtnH, 14);
      this.serveBtnLabel.setText(canServe ? "SERVE!" : "WAIT...");
      this.serveBtn.setAlpha(canServe ? 1 : 0.62);
    }
    updateHudTexts() {
      if (!this.scoreText) return;
      this.scoreText.setText(`SCORE ${this.score}`);
      this.comboText.setText(this.combo > 1 ? `x${this.combo}` : "");
      this.timerText.setText(this.formatTimer());
      this.livesText.setText(this.formatLives());
    }
    formatTimer() {
      const secs = Math.max(0, Math.ceil(this.timeRemaining));
      const min = Math.floor(secs / 60);
      const rem = secs % 60;
      return `W${this.wave} \u2022 ${min}:${rem < 10 ? "0" : ""}${rem}`;
    }
    formatLives() {
      let s = "";
      for (let i = 0; i < MAX_LIVES; i++) {
        s += i < this.lives ? "\u2665" : "\u2661";
      }
      return s;
    }
    // --- VISUAL JUICE / PARTICLES ---
    spawnWaterDropletAnim(x, y, label, floatUp) {
      const drop = this.add.image(x, floatUp ? y : y - 34, "water_droplet").setDisplaySize(32, 32).setDepth(90);
      this.fxLayer.add(drop);
      this.tweens.add({
        targets: drop,
        y: floatUp ? y - 62 : y + 8,
        scaleX: 1.25,
        scaleY: 1.25,
        alpha: 0,
        duration: 680,
        ease: "Cubic.easeOut",
        onComplete: () => drop.destroy()
      });
      this.spawnFloatingText(x, y - 16, label, "#0284c7", 16);
    }
    spawnFizzEffect(x, y, message) {
      this.cameras.main.shake(150, 5e-3);
      const colors = [9647082, 16347926, 15680580, 16638023];
      for (let i = 0; i < 12; i++) {
        const c = this.add.circle(
          x + import_phaser3.default.Math.Between(-18, 18),
          y + import_phaser3.default.Math.Between(-12, 12),
          import_phaser3.default.Math.Between(4, 9),
          colors[i % colors.length],
          0.9
        );
        this.fxLayer.add(c);
        this.tweens.add({
          targets: c,
          x: c.x + import_phaser3.default.Math.Between(-48, 48),
          y: c.y + import_phaser3.default.Math.Between(-44, 18),
          alpha: 0,
          scale: 0.2,
          duration: 520,
          ease: "Quad.easeOut",
          onComplete: () => c.destroy()
        });
      }
      this.spawnFloatingText(x, y - 14, message, "#dc2626", 14);
    }
    spawnConfettiBurst(x, y, color) {
      const palette = [color, 16638023, 2278750, 3718648];
      for (let i = 0; i < 14; i++) {
        const r = this.add.rectangle(
          x,
          y,
          8,
          8,
          palette[i % palette.length]
        );
        this.fxLayer.add(r);
        const ang = Math.PI * 2 * i / 14;
        const dist = import_phaser3.default.Math.Between(36, 78);
        this.tweens.add({
          targets: r,
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist,
          rotation: import_phaser3.default.Math.FloatBetween(-4, 4),
          alpha: 0,
          duration: 600,
          ease: "Cubic.easeOut",
          onComplete: () => r.destroy()
        });
      }
    }
    spawnFloatingText(x, y, msg, color, fontSize) {
      const t = this.add.text(x, y, msg, {
        fontFamily: "LilitaOne",
        fontSize: `${fontSize}px`,
        color,
        stroke: "#ffffff",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(95);
      this.fxLayer.add(t);
      this.tweens.add({
        targets: t,
        y: y - 42,
        alpha: 0,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => t.destroy()
      });
    }
    // --- QUICK HELP MODAL ---
    toggleHelpModal() {
      this.helpOpen = !this.helpOpen;
      if (this.helpOpen) {
        this.drawHelpModal();
      } else {
        this.helpModalLayer.removeAll(true);
      }
    }
    drawHelpModal() {
      this.helpModalLayer.removeAll(true);
      const m = this.layoutMetrics;
      const compact = m.compact;
      const overlay = this.add.rectangle(m.w / 2, m.h / 2, m.w, m.h, 988970, 0.55).setInteractive();
      overlay.on("pointerdown", () => this.toggleHelpModal());
      const cw = Math.min(m.w - 40, 560);
      const ch = Math.min(m.h - 40, compact ? 300 : 360);
      const panel = this.add.graphics();
      panel.fillStyle(16776695, 0.98);
      panel.lineStyle(4, 1780283, 1);
      panel.fillRoundedRect(m.w / 2 - cw / 2, m.h / 2 - ch / 2, cw, ch, 20);
      panel.strokeRoundedRect(m.w / 2 - cw / 2, m.h / 2 - ch / 2, cw, ch, 20);
      const title = this.add.text(m.w / 2, m.h / 2 - ch / 2 + 28, "BIOLOGY LAB QUICK GUIDE", {
        fontFamily: "LilitaOne",
        fontSize: compact ? "20px" : "24px",
        color: "#1b2a3b"
      }).setOrigin(0.5);
      const bodyLines = [
        "\u2022 Carbohydrates (Starch): 3\u20134\xD7 Glucose hexagons \u2192 Fast Energy",
        "\u2022 Lipids (Triglyceride): 1 Glycerol + 2\u20133 Fatty Acids \u2192 Long-Term Storage",
        "\u2022 Proteins (Polypeptide): 3\u20134\xD7 Amino Acids \u2192 Muscle & Enzymes",
        "\u2022 Nucleic Acids (DNA/RNA): 3\u20134\xD7 Nucleotides \u2192 Genetic Blueprint",
        "\u2022 Dehydration Synthesis (-H\u2082O): Removes water to bond monomers!",
        "\u2022 Hydrolysis (+H\u2082O): Adds water to split polymers into monomers!"
      ].join("\n");
      const body = this.add.text(m.w / 2 - cw / 2 + 24, m.h / 2 - ch / 2 + 64, bodyLines, {
        fontFamily: "VarelaRound",
        fontSize: compact ? "12px" : "15px",
        color: "#334155",
        lineSpacing: compact ? 6 : 10,
        wordWrap: { width: cw - 48 }
      }).setOrigin(0, 0);
      const closeTxt = this.add.text(m.w / 2, m.h / 2 + ch / 2 - 24, "TAP ANYWHERE TO RESUME", {
        fontFamily: "LilitaOne",
        fontSize: compact ? "14px" : "16px",
        color: "#0284c7"
      }).setOrigin(0.5);
      this.helpModalLayer.add([overlay, panel, title, body, closeTxt]);
    }
    // --- SIMULATION STEP & UPDATE ---
    stepSimulation(dt) {
      if (this.ending || this.helpOpen) return;
      this.pulseClock += dt;
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      this.bubbleTimer -= dt;
      if (this.bubbleTimer <= 0) {
        this.bubbleTimer = import_phaser3.default.Math.FloatBetween(1.1, 2.2);
        if (this.beakerSprite && this.beakerSprite.active) {
          const bx = this.beakerSprite.x + import_phaser3.default.Math.Between(-14, 14);
          const by = this.beakerSprite.y + import_phaser3.default.Math.Between(-8, 6);
          const bub = this.add.circle(
            bx,
            by,
            import_phaser3.default.Math.Between(3, 6),
            6809849,
            0.85
          );
          this.fxLayer.add(bub);
          this.tweens.add({
            targets: bub,
            y: by - 34,
            alpha: 0,
            scale: 1.4,
            duration: 750,
            onComplete: () => bub.destroy()
          });
          if (Math.random() < 0.35) audio.playBubble();
        }
      }
      this.orderSpawnCooldown -= dt;
      if (this.orders.length < 3 && this.orderSpawnCooldown <= 0) {
        this.spawnOrder(false);
        this.orderSpawnCooldown = Math.max(4.5, 9.5 - this.wave * 0.9);
      }
      let anyUrgent = false;
      const expired = [];
      for (const order of this.orders) {
        order.patience -= dt;
        if (order.patience / order.maxPatience < 0.25) anyUrgent = true;
        if (order.patience <= 0) {
          expired.push(order);
        }
      }
      if (expired.length > 0) {
        for (const exp of expired) {
          this.orders = this.orders.filter((o) => o.uid !== exp.uid);
          this.ordersMissed++;
          this.lives = Math.max(0, this.lives - 1);
          this.combo = 0;
          audio.playFizzError();
          this.spawnFizzEffect(
            this.layoutMetrics.w / 2,
            this.layoutMetrics.railY + 60,
            `${exp.recipe.customerName} left hungry!`
          );
        }
        this.syncHydrolysisStation();
        if (this.lives <= 0) {
          this.finishShift("kitchen_overload");
          return;
        }
      }
      const rushActive = anyUrgent || this.activeEvent === "rogue_molecules";
      audio.setRushMode(rushActive);
      if (anyUrgent) {
        this.rushTickTimer -= dt;
        if (this.rushTickTimer <= 0) {
          this.rushTickTimer = 1.1;
          audio.playRushTick();
        }
      }
      if (this.activeEvent !== "none") {
        this.eventTimer -= dt;
        if (this.activeEvent === "rogue_molecules") {
          this.rogueSpawnTimer -= dt;
          if (this.rogueSpawnTimer <= 0) {
            this.rogueSpawnTimer = 2.6;
            this.spawnRogueMolecule();
          }
        }
        if (this.eventTimer <= 0) {
          this.activeEvent = "none";
          this.nextEventCooldown = 19;
          this.buildMonomerTrays();
          this.drawStationFrames();
        }
        this.updateEventBannerVisual();
      } else {
        this.nextEventCooldown -= dt;
        if (this.nextEventCooldown <= 0 && this.timeRemaining > 14) {
          const events = [
            "nucleotide_rush",
            "enzyme_catalyst",
            "rogue_molecules"
          ];
          const chosen = events[Math.floor(Math.random() * events.length)];
          this.startShiftEvent(chosen);
        }
      }
      const matCenter = {
        x: this.layoutMetrics.matRect.centerX,
        y: this.layoutMetrics.matRect.centerY
      };
      for (const r of this.rogues) {
        if (!r.alive || !r.sprite.active) continue;
        r.sprite.x += r.vx * dt;
        r.sprite.y += r.vy * dt;
        r.sprite.rotation += r.rotSpeed * dt;
        const dist = import_phaser3.default.Math.Distance.Between(
          r.sprite.x,
          r.sprite.y,
          matCenter.x,
          matCenter.y
        );
        if (dist < 48) {
          r.alive = false;
          audio.playFizzError();
          if (this.matMonomers.length > 0 && !this.matBonded) {
            this.matMonomers.pop();
            this.redrawMatPieces();
            this.updateActionButtons();
          }
          this.spawnFizzEffect(
            matCenter.x,
            matCenter.y,
            "ROGUE RADICAL HIT MAT!"
          );
          r.sprite.destroy();
        }
      }
      this.rogues = this.rogues.filter((r) => r.alive);
      if (this.canDehydrate()) {
        const s = 1 + Math.sin(this.pulseClock * 6) * 0.035;
        this.dehydrateBtn.setScale(s);
      } else {
        this.dehydrateBtn.setScale(1);
      }
      this.redrawOrderRail();
      this.updateHudTexts();
      if (this.timeRemaining <= 0) {
        this.finishShift("shift_complete");
        return;
      }
      this.syncWindowState();
    }
    finishShift(reason) {
      if (this.ending) return;
      this.ending = true;
      audio.setRushMode(false);
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        saveBestScore(this.bestScore);
      }
      const summary = {
        score: this.score,
        bestScore: this.bestScore,
        ordersServed: this.ordersServed,
        ordersMissed: this.ordersMissed,
        maxCombo: this.maxCombo,
        dehydrations: this.dehydrations,
        hydrolyses: this.hydrolyses,
        roguesCleared: this.roguesCleared,
        waveReached: this.wave,
        reason
      };
      this.scene.start("GameOverScene", summary);
    }
    syncWindowState() {
      if (!window.game) return;
      window.game.state = {
        screen: "playing",
        score: this.score,
        lives: this.lives,
        combo: this.combo,
        wave: this.wave,
        timeRemaining: Math.round(this.timeRemaining * 10) / 10,
        activeEvent: this.activeEvent,
        activeOrderCount: this.orders.length,
        matMonomerCount: this.matMonomers.length,
        matBonded: this.matBonded,
        player: {
          x: Math.round(this.layoutMetrics?.matRect.centerX ?? 0),
          y: Math.round(this.layoutMetrics?.matRect.centerY ?? 0)
        }
      };
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
  };

  // src/scenes/GameOverScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var GameOverScene = class extends import_phaser4.default.Scene {
    bg;
    uiRoot;
    summary;
    restarting = false;
    constructor() {
      super({ key: "GameOverScene" });
    }
    init(data) {
      this.restarting = false;
      this.summary = {
        score: 0,
        bestScore: 0,
        ordersServed: 0,
        ordersMissed: 0,
        maxCombo: 0,
        dehydrations: 0,
        hydrolyses: 0,
        roguesCleared: 0,
        waveReached: 1,
        reason: "shift_complete",
        ...data ?? {}
      };
    }
    create() {
      const { width, height } = this.scale;
      audio.setRushMode(false);
      if (window.game) {
        window.game.state.screen = "gameover";
        window.game.state.score = this.summary.score;
        window.game.startShift = () => this.handleRestart();
      }
      this.bg = this.add.image(width / 2, height / 2, "lab_counter").setOrigin(0.5);
      this.uiRoot = this.add.container(0, 0);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      const onKey = () => this.handleRestart();
      this.input.keyboard?.on("keydown-SPACE", onKey);
      this.input.keyboard?.on("keydown-ENTER", onKey);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.input.keyboard?.off("keydown-SPACE", onKey);
        this.input.keyboard?.off("keydown-ENTER", onKey);
      });
      this.layout(width, height);
    }
    getRank(score) {
      if (score >= 2200) return { title: "MASTER ENZYME CHEF", color: "#8b5cf6" };
      if (score >= 1400) return { title: "POLYMER PRO", color: "#16a34a" };
      if (score >= 700) return { title: "CELLULAR NUTRITIONIST", color: "#0284c7" };
      return { title: "LAB APPRENTICE", color: "#d97706" };
    }
    buildUI(width, height) {
      this.uiRoot.removeAll(true);
      const compact = height < 480 || width < 760;
      const cx = width / 2;
      const cy = height / 2;
      const cardW = Math.min(width - 40, compact ? 600 : 660);
      const cardH = Math.min(height - 28, compact ? 330 : 450);
      const shadow = this.add.graphics();
      shadow.fillStyle(1451062, 0.25);
      shadow.fillRoundedRect(cx - cardW / 2 + 6, cy - cardH / 2 + 8, cardW, cardH, 24);
      const panel = this.add.graphics();
      panel.fillStyle(16776695, 0.96);
      panel.lineStyle(5, 1780283, 1);
      panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);
      panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);
      const headerColor = this.summary.reason === "shift_complete" ? 2278750 : 16347926;
      panel.fillStyle(headerColor, 1);
      panel.fillRoundedRect(
        cx - cardW / 2 + 12,
        cy - cardH / 2 + 10,
        cardW - 24,
        compact ? 10 : 12,
        6
      );
      this.uiRoot.add([shadow, panel]);
      const heading = this.summary.reason === "shift_complete" ? "SHIFT COMPLETE!" : "KITCHEN OVERLOAD!";
      const titleY = cy - cardH / 2 + (compact ? 48 : 64);
      const title = this.add.text(cx, titleY, heading, {
        fontFamily: "LilitaOne",
        fontSize: compact ? "34px" : "48px",
        color: "#1b2a3b",
        stroke: this.summary.reason === "shift_complete" ? "#86efac" : "#fed7aa",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.uiRoot.add(title);
      const rank = this.getRank(this.summary.score);
      const rankText = this.add.text(cx, titleY + (compact ? 30 : 42), rank.title, {
        fontFamily: "LilitaOne",
        fontSize: compact ? "16px" : "20px",
        color: rank.color
      }).setOrigin(0.5);
      this.uiRoot.add(rankText);
      const scoreY = titleY + (compact ? 66 : 92);
      const scoreText = this.add.text(
        cx,
        scoreY,
        `SCORE: ${this.summary.score.toLocaleString()}   \u2022   BEST: ${this.summary.bestScore.toLocaleString()}`,
        {
          fontFamily: "LilitaOne",
          fontSize: compact ? "20px" : "26px",
          color: "#1b2a3b"
        }
      ).setOrigin(0.5);
      this.uiRoot.add(scoreText);
      const stats = [
        { label: "Orders Served", val: `${this.summary.ordersServed}` },
        { label: "Max Combo", val: `x${Math.max(1, this.summary.maxCombo)}` },
        { label: "Dehydrations (-H\u2082O)", val: `${this.summary.dehydrations}` },
        { label: "Hydrolyses (+H\u2082O)", val: `${this.summary.hydrolyses}` },
        { label: "Rogues Zapped", val: `${this.summary.roguesCleared}` },
        { label: "Shift Wave", val: `Wave ${this.summary.waveReached}` }
      ];
      const gridTop = scoreY + (compact ? 26 : 38);
      const cellW = (cardW - 64) / 3;
      const cellH = compact ? 44 : 58;
      stats.forEach((st, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const sx = cx - cardW / 2 + 24 + col * (cellW + 8) + cellW / 2;
        const sy = gridTop + row * (cellH + 8) + cellH / 2;
        const box = this.add.graphics();
        box.fillStyle(15857145, 1);
        box.lineStyle(2, 13358561, 1);
        box.fillRoundedRect(sx - cellW / 2, sy - cellH / 2, cellW, cellH, 10);
        box.strokeRoundedRect(sx - cellW / 2, sy - cellH / 2, cellW, cellH, 10);
        const valText = this.add.text(sx, sy - (compact ? 7 : 10), st.val, {
          fontFamily: "LilitaOne",
          fontSize: compact ? "16px" : "20px",
          color: "#0f172a"
        }).setOrigin(0.5);
        const lblText = this.add.text(sx, sy + (compact ? 11 : 14), st.label, {
          fontFamily: "VarelaRound",
          fontSize: compact ? "10px" : "12px",
          color: "#475569"
        }).setOrigin(0.5);
        this.uiRoot.add([box, valText, lblText]);
      });
      const btnW = compact ? 220 : 260;
      const btnH = compact ? 48 : 56;
      const btnY = cy + cardH / 2 - (compact ? 38 : 50);
      const btn = this.add.container(cx, btnY);
      const btnBg = this.add.graphics();
      const drawBtn = (hovered) => {
        btnBg.clear();
        btnBg.fillStyle(1451062, 0.25);
        btnBg.fillRoundedRect(-btnW / 2 + 3, -btnH / 2 + 4, btnW, btnH, 14);
        btnBg.fillStyle(hovered ? 165063 : 959977, 1);
        btnBg.lineStyle(4, 1780283, 1);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 14);
        btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 14);
      };
      drawBtn(false);
      const btnLbl = this.add.text(0, 0, "PLAY AGAIN", {
        fontFamily: "LilitaOne",
        fontSize: compact ? "22px" : "26px",
        color: "#ffffff",
        stroke: "#1b2a3b",
        strokeThickness: 4
      }).setOrigin(0.5);
      btn.add([btnBg, btnLbl]);
      btn.setSize(btnW, btnH);
      btn.setInteractive({ useHandCursor: true });
      btn.on("pointerover", () => {
        drawBtn(true);
        btn.setScale(1.04);
      });
      btn.on("pointerout", () => {
        drawBtn(false);
        btn.setScale(1);
      });
      btn.on("pointerdown", () => this.handleRestart());
      this.uiRoot.add(btn);
    }
    layout(width, height) {
      if (!this.bg) return;
      const cover = Math.max(width / this.bg.width, height / this.bg.height);
      this.bg.setPosition(width / 2, height / 2).setScale(cover);
      this.buildUI(width, height);
    }
    handleRestart() {
      if (this.restarting) return;
      this.restarting = true;
      audio.unlock();
      audio.playClick();
      this.scene.start("GameScene");
    }
  };

  // src/main.ts
  var container = document.getElementById("game-container") ?? document.body;
  var config = {
    type: import_phaser5.default.AUTO,
    parent: container,
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: "#1b2a3b",
    scale: {
      mode: import_phaser5.default.Scale.RESIZE,
      autoCenter: import_phaser5.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    scene: [BootScene, TitleScene, GameScene, GameOverScene]
  };
  var phaserGame = new import_phaser5.default.Game(config);
  phaserGame.events.once("ready", () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
  var gameHandle = {
    state: {
      screen: "title",
      score: 0,
      lives: 3,
      combo: 0,
      wave: 1,
      timeRemaining: 120,
      activeEvent: "none",
      activeOrderCount: 0,
      matMonomerCount: 0,
      matBonded: false,
      player: { x: 0, y: 0 }
    },
    sim(seconds) {
      const gs = phaserGame.scene.getScene("GameScene");
      if (gs && phaserGame.scene.isActive("GameScene")) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          gs.stepSimulation(dt);
        }
      }
    },
    pause() {
      phaserGame.scene.scenes.forEach((s) => {
        if (phaserGame.scene.isActive(s.scene.key)) {
          phaserGame.scene.pause(s.scene.key);
        }
      });
    },
    resume() {
      phaserGame.scene.scenes.forEach((s) => {
        if (phaserGame.scene.isPaused(s.scene.key)) {
          phaserGame.scene.resume(s.scene.key);
        }
      });
    }
  };
  window.game = gameHandle;
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVJPZ3pPSC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvVGl0bGVTY2VuZS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9yZWNpcGVzLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZU92ZXJTY2VuZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgVGl0bGVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1RpdGxlU2NlbmUnO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcbmltcG9ydCB7IEdhbWVPdmVyU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYW1lT3ZlclNjZW5lJztcbmltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKSA/PyBkb2N1bWVudC5ib2R5O1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6IGNvbnRhaW5lcixcbiAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODAsXG4gIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMCxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzFiMmEzYicsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICB9LFxuICByZW5kZXI6IHtcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgR2FtZVNjZW5lLCBHYW1lT3ZlclNjZW5lXSxcbn07XG5cbmNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG5waGFzZXJHYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgY29uc3QgY2FudmFzID0gcGhhc2VyR2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cbn0pO1xuXG5jb25zdCBnYW1lSGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICBzdGF0ZToge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICBzY29yZTogMCxcbiAgICBsaXZlczogMyxcbiAgICBjb21ibzogMCxcbiAgICB3YXZlOiAxLFxuICAgIHRpbWVSZW1haW5pbmc6IDEyMCxcbiAgICBhY3RpdmVFdmVudDogJ25vbmUnLFxuICAgIGFjdGl2ZU9yZGVyQ291bnQ6IDAsXG4gICAgbWF0TW9ub21lckNvdW50OiAwLFxuICAgIG1hdEJvbmRlZDogZmFsc2UsXG4gICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgfSxcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGdzID0gcGhhc2VyR2FtZS5zY2VuZS5nZXRTY2VuZSgnR2FtZVNjZW5lJykgYXMgR2FtZVNjZW5lIHwgbnVsbDtcbiAgICBpZiAoZ3MgJiYgcGhhc2VyR2FtZS5zY2VuZS5pc0FjdGl2ZSgnR2FtZVNjZW5lJykpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjA1KSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBncy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfVxuICB9LFxuICBwYXVzZSgpOiB2b2lkIHtcbiAgICBwaGFzZXJHYW1lLnNjZW5lLnNjZW5lcy5mb3JFYWNoKChzKSA9PiB7XG4gICAgICBpZiAocGhhc2VyR2FtZS5zY2VuZS5pc0FjdGl2ZShzLnNjZW5lLmtleSkpIHtcbiAgICAgICAgcGhhc2VyR2FtZS5zY2VuZS5wYXVzZShzLnNjZW5lLmtleSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH0sXG4gIHJlc3VtZSgpOiB2b2lkIHtcbiAgICBwaGFzZXJHYW1lLnNjZW5lLnNjZW5lcy5mb3JFYWNoKChzKSA9PiB7XG4gICAgICBpZiAocGhhc2VyR2FtZS5zY2VuZS5pc1BhdXNlZChzLnNjZW5lLmtleSkpIHtcbiAgICAgICAgcGhhc2VyR2FtZS5zY2VuZS5yZXN1bWUocy5zY2VuZS5rZXkpO1xuICAgICAgfVxuICAgIH0pO1xuICB9LFxufTtcblxud2luZG93LmdhbWUgPSBnYW1lSGFuZGxlO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsYWJfY291bnRlcicsICdhc3NldHMvYmFja2dyb3VuZHMvbGFiX2NvdW50ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtb25vbWVyX2dsdWNvc2UnLCAnYXNzZXRzL3Nwcml0ZXMvbW9ub21lcl9nbHVjb3NlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW9ub21lcl9nbHljZXJvbCcsICdhc3NldHMvc3ByaXRlcy9tb25vbWVyX2dseWNlcm9sLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW9ub21lcl9mYXR0eV9hY2lkJywgJ2Fzc2V0cy9zcHJpdGVzL21vbm9tZXJfZmF0dHlfYWNpZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21vbm9tZXJfYW1pbm8nLCAnYXNzZXRzL3Nwcml0ZXMvbW9ub21lcl9hbWluby5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21vbm9tZXJfbnVjbGVvdGlkZScsICdhc3NldHMvc3ByaXRlcy9tb25vbWVyX251Y2xlb3RpZGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3YXRlcl9kcm9wbGV0JywgJ2Fzc2V0cy9zcHJpdGVzL3dhdGVyX2Ryb3BsZXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyb2d1ZV9tb2xlY3VsZScsICdhc3NldHMvc3ByaXRlcy9yb2d1ZV9tb2xlY3VsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JlYWtlcl9wcm9wJywgJ2Fzc2V0cy9zcHJpdGVzL2JlYWtlcl9wcm9wLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY3VzdG9tZXJfcnVubmVyJywgJ2Fzc2V0cy9zcHJpdGVzL2N1c3RvbWVyX3J1bm5lci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2N1c3RvbWVyX2JlYXInLCAnYXNzZXRzL3Nwcml0ZXMvY3VzdG9tZXJfYmVhci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2N1c3RvbWVyX211c2NsZScsICdhc3NldHMvc3ByaXRlcy9jdXN0b21lcl9tdXNjbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjdXN0b21lcl9jZWxsJywgJ2Fzc2V0cy9zcHJpdGVzL2N1c3RvbWVyX2NlbGwucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRUaXRsZSA9ICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjZW5lLmlzQWN0aXZlKCdCb290U2NlbmUnKSkge1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiB0eXBlb2YgZG9jdW1lbnQuZm9udHMubG9hZCA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgUHJvbWlzZS5hbGwoW1xuICAgICAgICAgIGRvY3VtZW50LmZvbnRzLmxvYWQoJzQwMCA0OHB4IExpbGl0YU9uZScpLFxuICAgICAgICAgIGRvY3VtZW50LmZvbnRzLmxvYWQoJzQwMCAxNnB4IFZhcmVsYVJvdW5kJyksXG4gICAgICAgIF0pLFxuICAgICAgICBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA5MDApKSxcbiAgICAgIF0pLnRoZW4oc3RhcnRUaXRsZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXJ0VGl0bGUoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRCZXN0U2NvcmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5cbmludGVyZmFjZSBGbG9hdGluZ1BpZWNlIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGJhc2VYOiBudW1iZXI7XG4gIGJhc2VZOiBudW1iZXI7XG4gIGFtcFk6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgcm90U3BlZWQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGZsb2F0ZXJzOiBGbG9hdGluZ1BpZWNlW10gPSBbXTtcbiAgcHJpdmF0ZSB1aVJvb3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJlc3RTY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBiZXN0U2NvcmUgPSAwO1xuICBwcml2YXRlIHN0YXJ0aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUaXRsZVNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydGluZyA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5mbG9hdGVycyA9IFtdO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcblxuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gJ3RpdGxlJztcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXJ0U2hpZnQgPSAoKSA9PiB0aGlzLmhhbmRsZVN0YXJ0KCk7XG4gICAgfVxuXG4gICAgLy8gTGl2ZSBhbmltYXRlZCBsYWIgY291bnRlciBiYWNrZ3JvdW5kXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiwgJ2xhYl9jb3VudGVyJykuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBGbG9hdGluZyBkZWNvcmF0aXZlIG1hY3JvbW9sZWN1bGVzIGFyb3VuZCB0aGUgZWRnZXNcbiAgICBjb25zdCBkZWNvS2V5cyA9IFtcbiAgICAgICdtb25vbWVyX2dsdWNvc2UnLFxuICAgICAgJ21vbm9tZXJfYW1pbm8nLFxuICAgICAgJ21vbm9tZXJfbnVjbGVvdGlkZScsXG4gICAgICAnbW9ub21lcl9mYXR0eV9hY2lkJyxcbiAgICAgICdtb25vbWVyX2dseWNlcm9sJyxcbiAgICAgICd3YXRlcl9kcm9wbGV0JyxcbiAgICAgICdiZWFrZXJfcHJvcCcsXG4gICAgICAnbW9ub21lcl9nbHVjb3NlJyxcbiAgICBdO1xuICAgIGNvbnN0IGFuY2hvcnMgPSBbXG4gICAgICB7IHJ4OiAwLjEsIHJ5OiAwLjIyIH0sXG4gICAgICB7IHJ4OiAwLjksIHJ5OiAwLjIyIH0sXG4gICAgICB7IHJ4OiAwLjA4LCByeTogMC41NiB9LFxuICAgICAgeyByeDogMC45Miwgcnk6IDAuNTYgfSxcbiAgICAgIHsgcng6IDAuMTQsIHJ5OiAwLjg0IH0sXG4gICAgICB7IHJ4OiAwLjg2LCByeTogMC44NCB9LFxuICAgICAgeyByeDogMC4yMiwgcnk6IDAuMTYgfSxcbiAgICAgIHsgcng6IDAuNzgsIHJ5OiAwLjE2IH0sXG4gICAgXTtcbiAgICBkZWNvS2V5cy5mb3JFYWNoKChrZXksIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYSA9IGFuY2hvcnNbaWR4XTtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHdpZHRoICogYS5yeCwgaGVpZ2h0ICogYS5yeSwga2V5KVxuICAgICAgICAuc2V0QWxwaGEoMC45Mik7XG4gICAgICB0aGlzLmZsb2F0ZXJzLnB1c2goe1xuICAgICAgICBzcHJpdGU6IHNwLFxuICAgICAgICBiYXNlWDogYS5yeCxcbiAgICAgICAgYmFzZVk6IGEucnksXG4gICAgICAgIGFtcFk6IDggKyAoaWR4ICUgMykgKiA0LFxuICAgICAgICBzcGVlZDogMS40ICsgKGlkeCAlIDQpICogMC4zNSxcbiAgICAgICAgcGhhc2U6IGlkeCAqIDAuOSxcbiAgICAgICAgcm90U3BlZWQ6IChpZHggJSAyID09PSAwID8gMSA6IC0xKSAqIDAuMjUsXG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlSb290ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuYnVpbGRVSSh3aWR0aCwgaGVpZ2h0KTtcblxuICAgIGxvYWRCZXN0U2NvcmUoKS50aGVuKChiZXN0KSA9PiB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IGJlc3Q7XG4gICAgICBpZiAodGhpcy5iZXN0U2NvcmVUZXh0ICYmIHRoaXMuYmVzdFNjb3JlVGV4dC5hY3RpdmUgJiYgYmVzdCA+IDApIHtcbiAgICAgICAgdGhpcy5iZXN0U2NvcmVUZXh0LnNldFRleHQoYEJFU1QgU0hJRlQ6ICR7YmVzdC50b0xvY2FsZVN0cmluZygpfWApO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuXG4gICAgLy8gS2V5Ym9hcmQgc3RhcnQgc2hvcnRjdXRcbiAgICBjb25zdCBvbktleSA9ICgpID0+IHRoaXMuaGFuZGxlU3RhcnQoKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsIG9uS2V5KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsIG9uS2V5KTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9mZigna2V5ZG93bi1TUEFDRScsIG9uS2V5KTtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9mZigna2V5ZG93bi1FTlRFUicsIG9uS2V5KTtcbiAgICB9KTtcblxuICAgIHRoaXMubGF5b3V0KHdpZHRoLCBoZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFVJKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy51aVJvb3QucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgY29uc3QgY29tcGFjdCA9IGhlaWdodCA8IDQ4MCB8fCB3aWR0aCA8IDc2MDtcbiAgICBjb25zdCBjeCA9IHdpZHRoIC8gMjtcbiAgICBjb25zdCBjeSA9IGhlaWdodCAvIDI7XG5cbiAgICAvLyBXYXJtIGxhYm9yYXRvcnkgY2FyZCBiYWNrZHJvcCBiZWhpbmQgdGl0bGUgJiBxdWljay1ndWlkZVxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4od2lkdGggLSA0MCwgY29tcGFjdCA/IDY0MCA6IDcyMCk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihoZWlnaHQgLSAyOCwgY29tcGFjdCA/IDMzMCA6IDQ3MCk7XG5cbiAgICBjb25zdCBzaGFkb3cgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHNoYWRvdy5maWxsU3R5bGUoMHgxNjI0MzYsIDAuMjIpO1xuICAgIHNoYWRvdy5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIgKyA2LCBjeSAtIGNhcmRIIC8gMiArIDgsIGNhcmRXLCBjYXJkSCwgMjYpO1xuXG4gICAgY29uc3QgcGFuZWwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBhbmVsLmZpbGxTdHlsZSgweGZmZmRmNywgMC45NSk7XG4gICAgcGFuZWwubGluZVN0eWxlKDUsIDB4MWIyYTNiLCAxKTtcbiAgICBwYW5lbC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDI0KTtcbiAgICBwYW5lbC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMjQpO1xuXG4gICAgLy8gVG9wIGFjY2VudCBiYXIgaW5zaWRlIHBhbmVsXG4gICAgcGFuZWwuZmlsbFN0eWxlKDB4MmVjNGI2LCAxKTtcbiAgICBwYW5lbC5maWxsUm91bmRlZFJlY3QoXG4gICAgICBjeCAtIGNhcmRXIC8gMiArIDEyLFxuICAgICAgY3kgLSBjYXJkSCAvIDIgKyAxMCxcbiAgICAgIGNhcmRXIC0gMjQsXG4gICAgICBjb21wYWN0ID8gMTAgOiAxMixcbiAgICAgIDYsXG4gICAgKTtcblxuICAgIHRoaXMudWlSb290LmFkZChbc2hhZG93LCBwYW5lbF0pO1xuXG4gICAgLy8gQmFkZ2UgcGlsbFxuICAgIGNvbnN0IGJhZGdlWSA9IGN5IC0gY2FyZEggLyAyICsgKGNvbXBhY3QgPyA0MCA6IDUyKTtcbiAgICBjb25zdCBiYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGJhZGdlWSwgJ0NFTExVTEFSIE5VVFJJVElPTiBMQUInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCcsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyMwZjc2NmUnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51aVJvb3QuYWRkKGJhZGdlVGV4dCk7XG5cbiAgICAvLyBNYWluIFRpdGxlXG4gICAgY29uc3QgdGl0bGVZID0gYmFkZ2VZICsgKGNvbXBhY3QgPyAzMiA6IDQ2KTtcbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgdGl0bGVZLCAnTUFDUk9NT0xFQ1VMRSBCSVNUUk8nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICczNHB4JyA6ICc1MnB4JyxcbiAgICAgICAgY29sb3I6ICcjMWIyYTNiJyxcbiAgICAgICAgc3Ryb2tlOiAnI2Y1YjMyNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogY29tcGFjdCA/IDUgOiA3LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnVpUm9vdC5hZGQodGl0bGUpO1xuXG4gICAgLy8gU3VidGl0bGVcbiAgICBjb25zdCBzdWJZID0gdGl0bGVZICsgKGNvbXBhY3QgPyAyOCA6IDQyKTtcbiAgICBjb25zdCBzdWJ0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY3gsXG4gICAgICAgIHN1YlksXG4gICAgICAgICdTbmFwIG1vbm9tZXJzLCByZW1vdmUgSFx1MjA4Mk8gdG8gYnVpbGQgcG9seW1lcnMsIG9yIGFkZCBIXHUyMDgyTyB0byBzcGxpdCEnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxN3B4JyxcbiAgICAgICAgICBjb2xvcjogJyMzMzQxNTUnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogY2FyZFcgLSA1MiB9LFxuICAgICAgICB9LFxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudWlSb290LmFkZChzdWJ0aXRsZSk7XG5cbiAgICAvLyAzLXN0ZXAgdmlzdWFsIGhvdy10by1wbGF5IHN0cmlwXG4gICAgY29uc3Qgc3RyaXBZID0gc3ViWSArIChjb21wYWN0ID8gNjYgOiA5OCk7XG4gICAgY29uc3Qgc3RlcFcgPSAoY2FyZFcgLSA2NCkgLyAzO1xuICAgIGNvbnN0IHN0ZXBIID0gY29tcGFjdCA/IDg2IDogMTIyO1xuXG4gICAgY29uc3Qgc3RlcHMgPSBbXG4gICAgICB7XG4gICAgICAgIGljb246ICdtb25vbWVyX2dsdWNvc2UnLFxuICAgICAgICBhY2NlbnQ6IDB4ZjViMzI0LFxuICAgICAgICB0aXRsZTogJzEuIFNOQVAgTU9OT01FUlMnLFxuICAgICAgICBkZXNjOiAnRHJhZyBvciB0YXAgdHJheXMgb250byB0aGUgbWF0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGljb246ICd3YXRlcl9kcm9wbGV0JyxcbiAgICAgICAgYWNjZW50OiAweDBlYTVlOSxcbiAgICAgICAgdGl0bGU6ICcyLiAtSFx1MjA4Mk8gLyArSFx1MjA4Mk8nLFxuICAgICAgICBkZXNjOiAnRGVoeWRyYXRlIHRvIGJvbmQgXHUyMDIyIEh5ZHJvbHl6ZSB0byBzcGxpdCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpY29uOiAnY3VzdG9tZXJfcnVubmVyJyxcbiAgICAgICAgYWNjZW50OiAweDIyYzU1ZSxcbiAgICAgICAgdGl0bGU6ICczLiBTRVJWRSAmIENPTUJPJyxcbiAgICAgICAgZGVzYzogJ01hdGNoIG9yZGVycyAmIHphcCByb2d1ZSByYWRpY2FscyEnLFxuICAgICAgfSxcbiAgICBdO1xuXG4gICAgc3RlcHMuZm9yRWFjaCgoc3RlcCwgaSkgPT4ge1xuICAgICAgY29uc3Qgc3ggPSBjeCAtIGNhcmRXIC8gMiArIDI0ICsgaSAqIChzdGVwVyArIDgpICsgc3RlcFcgLyAyO1xuICAgICAgY29uc3QgYm94ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGJveC5maWxsU3R5bGUoMHhmMWY1ZjksIDEpO1xuICAgICAgYm94LmxpbmVTdHlsZSgyLjUsIHN0ZXAuYWNjZW50LCAxKTtcbiAgICAgIGJveC5maWxsUm91bmRlZFJlY3Qoc3ggLSBzdGVwVyAvIDIsIHN0cmlwWSAtIHN0ZXBIIC8gMiwgc3RlcFcsIHN0ZXBILCAxNCk7XG4gICAgICBib3guc3Ryb2tlUm91bmRlZFJlY3Qoc3ggLSBzdGVwVyAvIDIsIHN0cmlwWSAtIHN0ZXBIIC8gMiwgc3RlcFcsIHN0ZXBILCAxNCk7XG5cbiAgICAgIGNvbnN0IGljb24gPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2Uoc3gsIHN0cmlwWSAtIChjb21wYWN0ID8gMTggOiAyNiksIHN0ZXAuaWNvbilcbiAgICAgICAgLnNldERpc3BsYXlTaXplKGNvbXBhY3QgPyAzMiA6IDQ0LCBjb21wYWN0ID8gMzIgOiA0NCk7XG5cbiAgICAgIGNvbnN0IHN0VGl0bGUgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChzeCwgc3RyaXBZICsgKGNvbXBhY3QgPyA4IDogMTIpLCBzdGVwLnRpdGxlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZScsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjMWIyYTNiJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBzdERlc2MgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChzeCwgc3RyaXBZICsgKGNvbXBhY3QgPyAyNiA6IDM2KSwgc3RlcC5kZXNjLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyM0NzU1NjknLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogc3RlcFcgLSAxNCB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIHRoaXMudWlSb290LmFkZChbYm94LCBpY29uLCBzdFRpdGxlLCBzdERlc2NdKTtcbiAgICB9KTtcblxuICAgIC8vIFByaW1hcnkgU3RhcnQgQ1RBIGJ1dHRvblxuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gMjIwIDogMjYwO1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gNDYgOiA2MDtcbiAgICBjb25zdCBidG5ZID0gY3kgKyBjYXJkSCAvIDIgLSAoY29tcGFjdCA/IDUwIDogNjIpO1xuXG4gICAgY29uc3QgYnRuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKGN4LCBidG5ZKTtcbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhd0J0biA9IChob3ZlcmVkOiBib29sZWFuKSA9PiB7XG4gICAgICBidG5CZy5jbGVhcigpO1xuICAgICAgYnRuQmcuZmlsbFN0eWxlKDB4MTYyNDM2LCAwLjI1KTtcbiAgICAgIGJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIgKyAzLCAtYnRuSCAvIDIgKyA1LCBidG5XLCBidG5ILCAxNik7XG4gICAgICBidG5CZy5maWxsU3R5bGUoaG92ZXJlZCA/IDB4MTZhMzRhIDogMHgyMmM1NWUsIDEpO1xuICAgICAgYnRuQmcubGluZVN0eWxlKDQsIDB4MWIyYTNiLCAxKTtcbiAgICAgIGJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgMTYpO1xuICAgICAgYnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDE2KTtcbiAgICB9O1xuICAgIGRyYXdCdG4oZmFsc2UpO1xuXG4gICAgY29uc3QgYnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NUQVJUIFNISUZUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjRweCcgOiAnMjhweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMxYjJhM2InLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYnRuQ29udGFpbmVyLmFkZChbYnRuQmcsIGJ0bkxhYmVsXSk7XG4gICAgYnRuQ29udGFpbmVyLnNldFNpemUoYnRuVywgYnRuSCk7XG4gICAgYnRuQ29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIGJ0bkNvbnRhaW5lci5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICBkcmF3QnRuKHRydWUpO1xuICAgICAgYnRuQ29udGFpbmVyLnNldFNjYWxlKDEuMDQpO1xuICAgIH0pO1xuICAgIGJ0bkNvbnRhaW5lci5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIGRyYXdCdG4oZmFsc2UpO1xuICAgICAgYnRuQ29udGFpbmVyLnNldFNjYWxlKDEpO1xuICAgIH0pO1xuICAgIGJ0bkNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZVN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpUm9vdC5hZGQoYnRuQ29udGFpbmVyKTtcblxuICAgIC8vIEJlc3Qgc2NvcmUgZm9vdGVyXG4gICAgdGhpcy5iZXN0U2NvcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICBjeCxcbiAgICAgICAgY3kgKyBjYXJkSCAvIDIgLSAoY29tcGFjdCA/IDE0IDogMjApLFxuICAgICAgICB0aGlzLmJlc3RTY29yZSA+IDAgPyBgQkVTVCBTSElGVDogJHt0aGlzLmJlc3RTY29yZS50b0xvY2FsZVN0cmluZygpfWAgOiAnSFMgQmlvbG9neSBcdTIwMjIgQ2FyYm9oeWRyYXRlcyBcdTIwMjIgTGlwaWRzIFx1MjAyMiBQcm90ZWlucyBcdTIwMjIgTnVjbGVpYyBBY2lkcycsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzY0NzQ4YicsXG4gICAgICAgIH0sXG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51aVJvb3QuYWRkKHRoaXMuYmVzdFNjb3JlVGV4dCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZykgcmV0dXJuO1xuICAgIGNvbnN0IHNjYWxlWCA9IHdpZHRoIC8gdGhpcy5iZy53aWR0aDtcbiAgICBjb25zdCBzY2FsZVkgPSBoZWlnaHQgLyB0aGlzLmJnLmhlaWdodDtcbiAgICBjb25zdCBjb3ZlciA9IE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMikuc2V0U2NhbGUoY292ZXIpO1xuXG4gICAgY29uc3QgaWNvblNpemUgPSBNYXRoLm1pbih3aWR0aCwgaGVpZ2h0KSAqIDAuMTE7XG4gICAgdGhpcy5mbG9hdGVycy5mb3JFYWNoKChmKSA9PiB7XG4gICAgICBjb25zdCByYXRpbyA9IGYuc3ByaXRlLndpZHRoIC8gZi5zcHJpdGUuaGVpZ2h0O1xuICAgICAgY29uc3QgdyA9IHJhdGlvID49IDEgPyBpY29uU2l6ZSA6IGljb25TaXplICogcmF0aW87XG4gICAgICBjb25zdCBoID0gcmF0aW8gPj0gMSA/IGljb25TaXplIC8gcmF0aW8gOiBpY29uU2l6ZTtcbiAgICAgIGYuc3ByaXRlLnNldERpc3BsYXlTaXplKHcsIGgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idWlsZFVJKHdpZHRoLCBoZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTdGFydCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFydGluZykgcmV0dXJuO1xuICAgIHRoaXMuc3RhcnRpbmcgPSB0cnVlO1xuICAgIGF1ZGlvLnVubG9jaygpO1xuICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhbWVTY2VuZScpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZGVsdGEgLyAxMDAwO1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mbG9hdGVycykge1xuICAgICAgZi5zcHJpdGUueCA9IHdpZHRoICogZi5iYXNlWDtcbiAgICAgIGYuc3ByaXRlLnkgPVxuICAgICAgICBoZWlnaHQgKiBmLmJhc2VZICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogZi5zcGVlZCArIGYucGhhc2UpICogZi5hbXBZO1xuICAgICAgZi5zcHJpdGUucm90YXRpb24gPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiBmLnJvdFNwZWVkICsgZi5waGFzZSkgKiAwLjE0O1xuICAgIH1cbiAgfVxufVxuIiwgIi8qKlxuICogQXVkaW9NYW5hZ2VyOiBjb21iaW5lcyBnZW5lcmF0ZWQgbG9vcGluZyBCR00gKGFzc2V0cy9hdWRpby9iaXN0cm9fdGhlbWUubXAzKVxuICogd2l0aCByaWNoIHByb2NlZHVyYWwgV2ViIEF1ZGlvIEFQSSBzb3VuZCBlZmZlY3RzIChjbGlua3MsIHdhdGVyIHBvcHMsIGNoZW1pY2FsIGZpenosXG4gKiBidWJibGluZyBiZWFrZXJzLCBydXNoIHRpY2tzLCBhbmQgc2VydmluZyBjaGltZXMpLlxuICovXG5jbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21FbDogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBydXNoTW9kZSA9IGZhbHNlO1xuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgIHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgICAgdGhpcy5tYXN0ZXJHYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICB0aGlzLm1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IHRoaXMubXV0ZWQgPyAwIDogMC43O1xuICAgICAgICB0aGlzLm1hc3RlckdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbUVsKSB7XG4gICAgICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2Jpc3Ryb190aGVtZS5tcDMnKTtcbiAgICAgIGF1ZGlvLmxvb3AgPSB0cnVlO1xuICAgICAgYXVkaW8udm9sdW1lID0gdGhpcy5tdXRlZCA/IDAgOiAwLjI4O1xuICAgICAgdGhpcy5iZ21FbCA9IGF1ZGlvO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMuYmdtRWwpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICBpZiAodGhpcy5tYXN0ZXJHYWluICYmIHRoaXMuY3R4KSB7XG4gICAgICB0aGlzLm1hc3RlckdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoXG4gICAgICAgIHRoaXMubXV0ZWQgPyAwIDogMC43LFxuICAgICAgICB0aGlzLmN0eC5jdXJyZW50VGltZSxcbiAgICAgICAgMC4wMixcbiAgICAgICk7XG4gICAgfVxuICAgIGlmICh0aGlzLmJnbUVsKSB7XG4gICAgICB0aGlzLmJnbUVsLnZvbHVtZSA9IHRoaXMubXV0ZWQgPyAwIDogdGhpcy5ydXNoTW9kZSA/IDAuMzQgOiAwLjI4O1xuICAgICAgaWYgKHRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wYXVzZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICAgIHRoaXMuYmdtRWwucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgc2V0UnVzaE1vZGUoYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucnVzaE1vZGUgPT09IGFjdGl2ZSkgcmV0dXJuO1xuICAgIHRoaXMucnVzaE1vZGUgPSBhY3RpdmU7XG4gICAgaWYgKHRoaXMuYmdtRWwpIHtcbiAgICAgIHRoaXMuYmdtRWwucGxheWJhY2tSYXRlID0gYWN0aXZlID8gMS4xMiA6IDEuMDtcbiAgICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnZvbHVtZSA9IGFjdGl2ZSA/IDAuMzQgOiAwLjI4O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0UmVhZHlDb250ZXh0KCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCB8fCAhdGhpcy5tYXN0ZXJHYWluKSByZXR1cm4gbnVsbDtcbiAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIHJldHVybiB7IGN0eDogdGhpcy5jdHgsIG91dDogdGhpcy5tYXN0ZXJHYWluIH07XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLmdldFJlYWR5Q29udGV4dCgpO1xuICAgIGlmICghcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjQwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg4ODAsIG5vdyArIDAuMDU1KTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xOCwgbm93KTtcbiAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNjUpO1xuICAgIG9zYy5jb25uZWN0KGcpO1xuICAgIGcuY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDcpO1xuICB9XG5cbiAgcHVibGljIHBsYXlQaWNrdXAoKTogdm9pZCB7XG4gICAgY29uc3QgciA9IHRoaXMuZ2V0UmVhZHlDb250ZXh0KCk7XG4gICAgaWYgKCFyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDQyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNzIwLCBub3cgKyAwLjA4KTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgbm93KTtcbiAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wOSk7XG4gICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgZy5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wOTUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTbmFwKGNoYWluTGVuZ3RoID0gMSk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLmdldFJlYWR5Q29udGV4dCgpO1xuICAgIGlmICghcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGJhc2VGcmVxID0gNTQwICsgTWF0aC5taW4oY2hhaW5MZW5ndGgsIDUpICogODU7XG5cbiAgICAvLyBTb2Z0IGdsYXNzL2NlcmFtaWMgY2xpbmtcbiAgICBjb25zdCBvc2MxID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBvc2MyID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MxLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYzIudHlwZSA9ICdzaW5lJztcbiAgICBvc2MxLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSwgbm93KTtcbiAgICBvc2MyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSAqIDEuNSwgbm93KTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgbm93KTtcbiAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xNCk7XG4gICAgb3NjMS5jb25uZWN0KGcpO1xuICAgIG9zYzIuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICBvc2MxLnN0YXJ0KG5vdyk7XG4gICAgb3NjMi5zdGFydChub3cpO1xuICAgIG9zYzEuc3RvcChub3cgKyAwLjE1KTtcbiAgICBvc2MyLnN0b3Aobm93ICsgMC4xNSk7XG4gIH1cblxuICBwdWJsaWMgcGxheURlaHlkcmF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByID0gdGhpcy5nZXRSZWFkeUNvbnRleHQoKTtcbiAgICBpZiAoIXIpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSByO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIEN1dGUgd2F0ZXIgZHJvcGxldCBwb3AhXG4gICAgY29uc3QgcG9wID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBwb3BHID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBwb3AudHlwZSA9ICdzaW5lJztcbiAgICBwb3AuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDMyMCwgbm93KTtcbiAgICBwb3AuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTgwLCBub3cgKyAwLjA5KTtcbiAgICBwb3BHLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNiwgbm93KTtcbiAgICBwb3BHLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xMSk7XG4gICAgcG9wLmNvbm5lY3QocG9wRyk7XG4gICAgcG9wRy5jb25uZWN0KG91dCk7XG4gICAgcG9wLnN0YXJ0KG5vdyk7XG4gICAgcG9wLnN0b3Aobm93ICsgMC4xMik7XG5cbiAgICAvLyBCcmlnaHQgaGFybW9uaWMgY292YWxlbnQtYm9uZCBjaG9yZFxuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0ID0gbm93ICsgMC4wNCArIGlkeCAqIDAuMDQ7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIHQpO1xuICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjIyKTtcbiAgICAgIG9zYy5jb25uZWN0KGcpO1xuICAgICAgZy5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4yMyk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUh5ZHJvbHl6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByID0gdGhpcy5nZXRSZWFkeUNvbnRleHQoKTtcbiAgICBpZiAoIXIpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSByO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIFdhdGVyIHNwbGFzaCBub2lzZSBidXJzdFxuICAgIGNvbnN0IGJ1ZkxlbiA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjE4KTtcbiAgICBjb25zdCBidWYgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZkxlbiwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWYuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidWZMZW47IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogTWF0aC5leHAoLWkgLyAoYnVmTGVuICogMC4zNSkpO1xuICAgIH1cbiAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBub2lzZS5idWZmZXIgPSBidWY7XG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE2MDAsIG5vdyk7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDY1MCwgbm93ICsgMC4xNik7XG4gICAgZmlsdGVyLlEudmFsdWUgPSAxLjY7XG4gICAgY29uc3QgbmcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG5nLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNCwgbm93KTtcbiAgICBuZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTgpO1xuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChuZyk7XG4gICAgbmcuY29ubmVjdChvdXQpO1xuICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG5cbiAgICAvLyBDcmlzcCBzcGxpdCBjaGltZVxuICAgIFs4ODAsIDc0MCwgNTg3LjMzXS5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA0NTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCB0KTtcbiAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4xNSk7XG4gICAgICBvc2MuY29ubmVjdChnKTtcbiAgICAgIGcuY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMTYpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlTZXJ2ZShjb21ibyA9IDEpOiB2b2lkIHtcbiAgICBjb25zdCByID0gdGhpcy5nZXRSZWFkeUNvbnRleHQoKTtcbiAgICBpZiAoIXIpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSByO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBzaGlmdCA9IE1hdGgucG93KDEuMDYsIE1hdGgubWluKGNvbWJvIC0gMSwgNikpO1xuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgbm90ZXMuZm9yRWFjaCgobiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wNTU7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKG4gKiBzaGlmdCwgdCk7XG4gICAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgdCk7XG4gICAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMjgpO1xuICAgICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjMpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlGaXp6RXJyb3IoKTogdm9pZCB7XG4gICAgY29uc3QgciA9IHRoaXMuZ2V0UmVhZHlDb250ZXh0KCk7XG4gICAgaWYgKCFyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBDaGVtaWNhbCBmaXp6IGhpc3NcbiAgICBjb25zdCBidWZMZW4gPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogMC4zMik7XG4gICAgY29uc3QgYnVmID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZMZW4sIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmTGVuOyBpKyspIHtcbiAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIE1hdGguZXhwKC1pIC8gKGJ1ZkxlbiAqIDAuNDUpKTtcbiAgICB9XG4gICAgY29uc3Qgbm9pc2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgbm9pc2UuYnVmZmVyID0gYnVmO1xuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdoaWdocGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDE4MDA7XG4gICAgY29uc3QgbmcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG5nLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgbm93KTtcbiAgICBuZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMzIpO1xuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChuZyk7XG4gICAgbmcuY29ubmVjdChvdXQpO1xuICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG5cbiAgICAvLyBGdW5ueSBsb3cgYnV6ei9ib2luZ1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxMTUsIG5vdyArIDAuMjQpO1xuICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCBub3cpO1xuICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjI2KTtcbiAgICBvc2MuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjI3KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5QnViYmxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLmdldFJlYWR5Q29udGV4dCgpO1xuICAgIGlmICghcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgY29uc3Qgc3RhcnRGID0gMjQwICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKHN0YXJ0Riwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoc3RhcnRGICogMi4xLCBub3cgKyAwLjA5KTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wNiwgbm93KTtcbiAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xKTtcbiAgICBvc2MuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjExKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Um9ndWVaYXAoKTogdm9pZCB7XG4gICAgY29uc3QgciA9IHRoaXMuZ2V0UmVhZHlDb250ZXh0KCk7XG4gICAgaWYgKCFyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzcXVhcmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoOTIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyNjAsIG5vdyArIDAuMTEpO1xuICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE0LCBub3cpO1xuICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjEyKTtcbiAgICBvc2MuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjEzKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RXZlbnRGYW5mYXJlKGlzQWxlcnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCByID0gdGhpcy5nZXRSZWFkeUNvbnRleHQoKTtcbiAgICBpZiAoIXIpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSByO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBmcmVxcyA9IGlzQWxlcnRcbiAgICAgID8gWzU4Ny4zMywgNDQwLCA1ODcuMzMsIDQ0MF1cbiAgICAgIDogWzQ0MCwgNTU0LjM3LCA2NTkuMjUsIDg4MF07XG4gICAgZnJlcXMuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wODtcbiAgICAgIG9zYy50eXBlID0gaXNBbGVydCA/ICdzYXd0b290aCcgOiAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCB0KTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZShpc0FsZXJ0ID8gMC4xMiA6IDAuMTgsIHQpO1xuICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjE1KTtcbiAgICAgIG9zYy5jb25uZWN0KGcpO1xuICAgICAgZy5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4xNik7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVJ1c2hUaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLmdldFJlYWR5Q29udGV4dCgpO1xuICAgIGlmICghcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg4NDAsIG5vdyk7XG4gICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDksIG5vdyk7XG4gICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDQ1KTtcbiAgICBvc2MuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA1KTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG4iLCAiY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuY29uc3QgSElHSF9TQ09SRV9LRVkgPSAnbWFjcm9tb2xlY3VsZV9iaXN0cm9fYmVzdF92MSc7XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbEZhbGxiYWNrKGtleTogc3RyaW5nKTogc3RyaW5nIHwgbnVsbCB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbWVtb3J5U3RvcmUuZ2V0KGtleSkgPz8gbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsRmFsbGJhY2soa2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcpOiB2b2lkIHtcbiAgbWVtb3J5U3RvcmUuc2V0KGtleSwgdmFsdWUpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHZhbHVlKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSB3aXRob3V0IGxvY2FsU3RvcmFnZSBhY2Nlc3M7IG1lbW9yeVN0b3JlIGhvbGRzIHZhbHVlLlxuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkQmVzdFNjb3JlKCk6IFByb21pc2U8bnVtYmVyPiB7XG4gIHRyeSB7XG4gICAgY29uc3QgcGYgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGYgJiYgdHlwZW9mIHBmLmdldEl0ZW0gPT09ICdmdW5jdGlvbicpIHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHBmLmdldEl0ZW0oSElHSF9TQ09SRV9LRVkpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA1MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKHJlc3VsdCkge1xuICAgICAgICBjb25zdCBwYXJzZWQgPSBOdW1iZXIucGFyc2VJbnQocmVzdWx0LCAxMCk7XG4gICAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUocGFyc2VkKSAmJiBwYXJzZWQgPj0gMCkgcmV0dXJuIHBhcnNlZDtcbiAgICAgIH1cbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbCBmYWxsYmFja1xuICB9XG4gIGNvbnN0IHJhdyA9IHJlYWRMb2NhbEZhbGxiYWNrKEhJR0hfU0NPUkVfS0VZKTtcbiAgY29uc3QgcGFyc2VkID0gcmF3ID8gTnVtYmVyLnBhcnNlSW50KHJhdywgMTApIDogMDtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZShwYXJzZWQpICYmIHBhcnNlZCA+PSAwID8gcGFyc2VkIDogMDtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVCZXN0U2NvcmUoc2NvcmU6IG51bWJlcik6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjbGVhbiA9IE1hdGgubWF4KDAsIE1hdGguZmxvb3Ioc2NvcmUpKTtcbiAgY29uc3Qgc3RyID0gU3RyaW5nKGNsZWFuKTtcbiAgd3JpdGVMb2NhbEZhbGxiYWNrKEhJR0hfU0NPUkVfS0VZLCBzdHIpO1xuICB0cnkge1xuICAgIGNvbnN0IHBmID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHBmICYmIHR5cGVvZiBwZi5zZXRJdGVtID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICBhd2FpdCBwZi5zZXRJdGVtKEhJR0hfU0NPUkVfS0VZLCBzdHIpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIHN0b3JhZ2UgcXVvdGEvbmV0d29yayBlcnJvcnMgZ3JhY2VmdWxseVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkQmVzdFNjb3JlLCBzYXZlQmVzdFNjb3JlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgQ1VTVE9NRVJfVEVYVFVSRSxcbiAgRlVOTllfTUlTVEFLRV9RVUlQUyxcbiAgSEFQUFlfUVVJUFMsXG4gIE1PTk9NRVJfTElTVCxcbiAgTU9OT01FUl9NRVRBLFxuICBpc0NvbXBhdGlibGVNb25vbWVyLFxuICBtYXRjaGVzTW9ub21lckNvdW50cyxcbiAgcGlja05leHRSZWNpcGUsXG59IGZyb20gJy4uL3JlY2lwZXMnO1xuaW1wb3J0IHR5cGUge1xuICBBY3RpdmVPcmRlcixcbiAgTW9ub21lclR5cGUsXG4gIFJ1blN1bW1hcnksXG4gIFNoaWZ0RXZlbnRUeXBlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBMYXlvdXRNZXRyaWNzIHtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGNvbXBhY3Q6IGJvb2xlYW47XG4gIGh1ZEg6IG51bWJlcjtcbiAgcmFpbFk6IG51bWJlcjtcbiAgcmFpbEg6IG51bWJlcjtcbiAgdHJheVk6IG51bWJlcjtcbiAgdHJheUg6IG51bWJlcjtcbiAgd29ya1RvcDogbnVtYmVyO1xuICB3b3JrSDogbnVtYmVyO1xuICBoeWRyb1JlY3Q6IFBoYXNlci5HZW9tLlJlY3RhbmdsZTtcbiAgbWF0UmVjdDogUGhhc2VyLkdlb20uUmVjdGFuZ2xlO1xuICBzaWRlUmVjdDogUGhhc2VyLkdlb20uUmVjdGFuZ2xlO1xufVxuXG5pbnRlcmZhY2UgUm9ndWVFbnRpdHkge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcm90U3BlZWQ6IG51bWJlcjtcbiAgYWxpdmU6IGJvb2xlYW47XG59XG5cbmNvbnN0IFNISUZUX0RVUkFUSU9OX1NFQyA9IDEyMDtcbmNvbnN0IE1BWF9MSVZFUyA9IDM7XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGxheW91dE1ldHJpY3MhOiBMYXlvdXRNZXRyaWNzO1xuXG4gIC8vIENvbnRhaW5lcnNcbiAgcHJpdmF0ZSBodWRMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcmFpbExheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB3b3Jrc3BhY2VMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbWF0UGllY2VzTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh5ZHJvUGllY2VzTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRyYXlMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZnhMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaGVscE1vZGFsTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIER5bmFtaWMgSFVEIHRleHRzXG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29tYm9UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGltZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGl2ZXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZXZlbnRCYW5uZXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBldmVudEJhbm5lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFdvcmtzcGFjZSBpbnRlcmFjdGl2ZSBidXR0b25zICYgZ3JhcGhpY3NcbiAgcHJpdmF0ZSBtYXRCZ0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtYXRTdGF0dXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZGVoeWRyYXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBkZWh5ZHJhdGVCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkZWh5ZHJhdGVCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNsZWFyQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBoeWRyb0JnR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh5ZHJvU3RhdHVzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh5ZHJvQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBoeWRyb0J0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh5ZHJvQnRuTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzZXJ2ZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc2VydmVCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzZXJ2ZUJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmVha2VyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIC8vIE9yZGVyIHRpY2tldCBoaXQgYm91bmRzIGZvciBkcmFnLWRyb3Agc2VydmluZ1xuICBwcml2YXRlIHRpY2tldFJlY3RzOiB7IG9yZGVyVWlkOiBudW1iZXI7IHJlY3Q6IFBoYXNlci5HZW9tLlJlY3RhbmdsZSB9W10gPSBbXTtcblxuICAvLyBHYW1lcGxheSBTdGF0ZVxuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBiZXN0U2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gTUFYX0xJVkVTO1xuICBwcml2YXRlIGNvbWJvID0gMDtcbiAgcHJpdmF0ZSBtYXhDb21ibyA9IDA7XG4gIHByaXZhdGUgd2F2ZSA9IDE7XG4gIHByaXZhdGUgdGltZVJlbWFpbmluZyA9IFNISUZUX0RVUkFUSU9OX1NFQztcbiAgcHJpdmF0ZSBvcmRlcnNTZXJ2ZWQgPSAwO1xuICBwcml2YXRlIG9yZGVyc01pc3NlZCA9IDA7XG4gIHByaXZhdGUgZGVoeWRyYXRpb25zID0gMDtcbiAgcHJpdmF0ZSBoeWRyb2x5c2VzID0gMDtcbiAgcHJpdmF0ZSByb2d1ZXNDbGVhcmVkID0gMDtcbiAgcHJpdmF0ZSBuZXh0T3JkZXJVaWQgPSAxO1xuICBwcml2YXRlIG9yZGVyczogQWN0aXZlT3JkZXJbXSA9IFtdO1xuICBwcml2YXRlIG9yZGVyU3Bhd25Db29sZG93biA9IDEuNTtcblxuICAvLyBBc3NlbWJseSBNYXQgU3RhdGVcbiAgcHJpdmF0ZSBtYXRNb25vbWVyczogTW9ub21lclR5cGVbXSA9IFtdO1xuICBwcml2YXRlIG1hdEJvbmRlZCA9IGZhbHNlO1xuXG4gIC8vIEh5ZHJvbHlzaXMgU3RhdGlvbiBTdGF0ZVxuICBwcml2YXRlIGh5ZHJvT3JkZXJVaWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGh5ZHJvTW9ub21lcnM6IE1vbm9tZXJUeXBlW10gPSBbXTtcbiAgcHJpdmF0ZSBoeWRyb1NwbGl0ID0gZmFsc2U7XG5cbiAgLy8gU2hpZnQgRXZlbnRzXG4gIHByaXZhdGUgYWN0aXZlRXZlbnQ6IFNoaWZ0RXZlbnRUeXBlID0gJ25vbmUnO1xuICBwcml2YXRlIGV2ZW50VGltZXIgPSAwO1xuICBwcml2YXRlIG5leHRFdmVudENvb2xkb3duID0gMjA7XG4gIHByaXZhdGUgcm9ndWVTcGF3blRpbWVyID0gMDtcbiAgcHJpdmF0ZSByb2d1ZXM6IFJvZ3VlRW50aXR5W10gPSBbXTtcblxuICAvLyBBbWJpZW50IHRpbWVyc1xuICBwcml2YXRlIGJ1YmJsZVRpbWVyID0gMS4yO1xuICBwcml2YXRlIHJ1c2hUaWNrVGltZXIgPSAwO1xuICBwcml2YXRlIHB1bHNlQ2xvY2sgPSAwO1xuICBwcml2YXRlIGhlbHBPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgZW5kaW5nID0gZmFsc2U7XG5cbiAgLy8gRHJhZyBzdGF0ZVxuICBwcml2YXRlIGRyYWdnaW5nTW9ub21lcjoge1xuICAgIHR5cGU6IE1vbm9tZXJUeXBlO1xuICAgIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICAgIHN0YXJ0WDogbnVtYmVyO1xuICAgIHN0YXJ0WTogbnVtYmVyO1xuICAgIG1vdmVkOiBib29sZWFuO1xuICB9IHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBkcmFnZ2luZ1BvbHltZXI6IHtcbiAgICBzb3VyY2U6ICdtYXQnIHwgJ2h5ZHJvJztcbiAgICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIH0gfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0dhbWVTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSBNQVhfTElWRVM7XG4gICAgdGhpcy5jb21ibyA9IDA7XG4gICAgdGhpcy5tYXhDb21ibyA9IDA7XG4gICAgdGhpcy53YXZlID0gMTtcbiAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSBTSElGVF9EVVJBVElPTl9TRUM7XG4gICAgdGhpcy5vcmRlcnNTZXJ2ZWQgPSAwO1xuICAgIHRoaXMub3JkZXJzTWlzc2VkID0gMDtcbiAgICB0aGlzLmRlaHlkcmF0aW9ucyA9IDA7XG4gICAgdGhpcy5oeWRyb2x5c2VzID0gMDtcbiAgICB0aGlzLnJvZ3Vlc0NsZWFyZWQgPSAwO1xuICAgIHRoaXMubmV4dE9yZGVyVWlkID0gMTtcbiAgICB0aGlzLm9yZGVycyA9IFtdO1xuICAgIHRoaXMub3JkZXJTcGF3bkNvb2xkb3duID0gMi4wO1xuXG4gICAgdGhpcy5tYXRNb25vbWVycyA9IFtdO1xuICAgIHRoaXMubWF0Qm9uZGVkID0gZmFsc2U7XG5cbiAgICB0aGlzLmh5ZHJvT3JkZXJVaWQgPSBudWxsO1xuICAgIHRoaXMuaHlkcm9Nb25vbWVycyA9IFtdO1xuICAgIHRoaXMuaHlkcm9TcGxpdCA9IGZhbHNlO1xuXG4gICAgdGhpcy5hY3RpdmVFdmVudCA9ICdub25lJztcbiAgICB0aGlzLmV2ZW50VGltZXIgPSAwO1xuICAgIHRoaXMubmV4dEV2ZW50Q29vbGRvd24gPSAyMDtcbiAgICB0aGlzLnJvZ3VlU3Bhd25UaW1lciA9IDA7XG4gICAgdGhpcy5yb2d1ZXMgPSBbXTtcblxuICAgIHRoaXMuYnViYmxlVGltZXIgPSAxLjA7XG4gICAgdGhpcy5ydXNoVGlja1RpbWVyID0gMDtcbiAgICB0aGlzLnB1bHNlQ2xvY2sgPSAwO1xuICAgIHRoaXMuaGVscE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmVuZGluZyA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ2dpbmdNb25vbWVyID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnaW5nUG9seW1lciA9IG51bGw7XG4gICAgdGhpcy50aWNrZXRSZWN0cyA9IFtdO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcblxuICAgIGxvYWRCZXN0U2NvcmUoKS50aGVuKChiKSA9PiB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IGI7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2Uod2lkdGggLyAyLCBoZWlnaHQgLyAyLCAnbGFiX2NvdW50ZXInKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMud29ya3NwYWNlTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5tYXRQaWVjZXNMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmh5ZHJvUGllY2VzTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5yYWlsTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy50cmF5TGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5odWRMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmZ4TGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5oZWxwTW9kYWxMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMDApO1xuXG4gICAgdGhpcy5jb21wdXRlTGF5b3V0KHdpZHRoLCBoZWlnaHQpO1xuICAgIHRoaXMucmVidWlsZEFsbFZpc3VhbHMoKTtcblxuICAgIC8vIFNlZWQgaW5pdGlhbCAyIHdlbGNvbWluZyBvcmRlcnMgKDEgY2FyYm9oeWRyYXRlIGRlaHlkcmF0aW9uICsgMSBsaXBpZCBvciBwcm90ZWluKVxuICAgIHRoaXMuc3Bhd25PcmRlcihmYWxzZSk7XG4gICAgdGhpcy5zcGF3bk9yZGVyKGZhbHNlKTtcbiAgICB0aGlzLnJlZHJhd09yZGVyUmFpbCgpO1xuICAgIHRoaXMuc3luY0h5ZHJvbHlzaXNTdGF0aW9uKCk7XG4gICAgdGhpcy51cGRhdGVBY3Rpb25CdXR0b25zKCk7XG5cbiAgICAvLyBHbG9iYWwgcG9pbnRlciBtb3ZlIC8gdXAgZm9yIHNtb290aCBkcmFnLWFuZC1kcm9wXG4gICAgY29uc3Qgb25Qb2ludGVyTW92ZSA9IChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuZHJhZ2dpbmdNb25vbWVyKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gcG9pbnRlci54IC0gdGhpcy5kcmFnZ2luZ01vbm9tZXIuc3RhcnRYO1xuICAgICAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIHRoaXMuZHJhZ2dpbmdNb25vbWVyLnN0YXJ0WTtcbiAgICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5ID4gNjQpIHtcbiAgICAgICAgICB0aGlzLmRyYWdnaW5nTW9ub21lci5tb3ZlZCA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5kcmFnZ2luZ01vbm9tZXIuc3ByaXRlLnNldFBvc2l0aW9uKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5kcmFnZ2luZ1BvbHltZXIpIHtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ1BvbHltZXIuY29udGFpbmVyLnNldFBvc2l0aW9uKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgY29uc3Qgb25Qb2ludGVyVXAgPSAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nTW9ub21lcikge1xuICAgICAgICBjb25zdCBkcmFnID0gdGhpcy5kcmFnZ2luZ01vbm9tZXI7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdNb25vbWVyID0gbnVsbDtcbiAgICAgICAgY29uc3QgbSA9IHRoaXMubGF5b3V0TWV0cmljcztcbiAgICAgICAgY29uc3QgZHJvcHBlZE9uTWF0ID0gbS5tYXRSZWN0LmNvbnRhaW5zKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgZHJhZy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICAvLyBFaXRoZXIgdGFwcGVkIHRoZSB0cmF5IChiYXJlbHkgbW92ZWQpIE9SIGRyYWdnZWQgb250byB0aGUgYXNzZW1ibHkgbWF0XG4gICAgICAgIGlmICghZHJhZy5tb3ZlZCB8fCBkcm9wcGVkT25NYXQpIHtcbiAgICAgICAgICB0aGlzLnRyeUFkZE1vbm9tZXJUb01hdChkcmFnLnR5cGUsIHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLmRyYWdnaW5nUG9seW1lcikge1xuICAgICAgICBjb25zdCBkcmFnID0gdGhpcy5kcmFnZ2luZ1BvbHltZXI7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdQb2x5bWVyID0gbnVsbDtcbiAgICAgICAgZHJhZy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmhhbmRsZVBvbHltZXJEcm9wKGRyYWcuc291cmNlLCBwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgb25Qb2ludGVyTW92ZSk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgb25Qb2ludGVyVXApO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuY29tcHV0ZUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMucmVidWlsZEFsbFZpc3VhbHMoKTtcbiAgICAgIHRoaXMucmVkcmF3T3JkZXJSYWlsKCk7XG4gICAgICB0aGlzLnJlZHJhd01hdFBpZWNlcygpO1xuICAgICAgdGhpcy5yZWRyYXdIeWRyb1BpZWNlcygpO1xuICAgICAgdGhpcy51cGRhdGVBY3Rpb25CdXR0b25zKCk7XG4gICAgICBpZiAodGhpcy5oZWxwT3BlbikgdGhpcy5kcmF3SGVscE1vZGFsKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgICAvLyBSZWdpc3RlciBkZXRlcm1pbmlzdGljIGRlYnVnL3NpbSBob29rc1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUudHJpZ2dlckV2ZW50ID0gKGV2KSA9PiB0aGlzLnN0YXJ0U2hpZnRFdmVudChldik7XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgICB0aGlzLmlucHV0Lm9mZigncG9pbnRlcm1vdmUnLCBvblBvaW50ZXJNb3ZlKTtcbiAgICAgIHRoaXMuaW5wdXQub2ZmKCdwb2ludGVydXAnLCBvblBvaW50ZXJVcCk7XG4gICAgICBhdWRpby5zZXRSdXNoTW9kZShmYWxzZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVMYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzgwO1xuICAgIGNvbnN0IGh1ZEggPSBjb21wYWN0ID8gNDIgOiA1MjtcbiAgICBjb25zdCByYWlsSCA9IGNvbXBhY3QgPyA5MiA6IDEyNDtcbiAgICBjb25zdCB0cmF5SCA9IGNvbXBhY3QgPyA3NCA6IDEwNDtcbiAgICBjb25zdCBwYWRYID0gY29tcGFjdCA/IDEwIDogMTg7XG4gICAgY29uc3QgZ2FwID0gY29tcGFjdCA/IDggOiAxNDtcblxuICAgIGNvbnN0IHJhaWxZID0gaHVkSCArIChjb21wYWN0ID8gNCA6IDgpO1xuICAgIGNvbnN0IHdvcmtUb3AgPSByYWlsWSArIHJhaWxIICsgKGNvbXBhY3QgPyA2IDogMTApO1xuICAgIGNvbnN0IHRyYXlZID0gaCAtIHRyYXlIIC0gKGNvbXBhY3QgPyA0IDogOCk7XG4gICAgY29uc3Qgd29ya0ggPSBNYXRoLm1heCgxMjAsIHRyYXlZIC0gd29ya1RvcCAtIChjb21wYWN0ID8gNiA6IDEwKSk7XG5cbiAgICBjb25zdCB1c2FibGVXID0gdyAtIHBhZFggKiAyIC0gZ2FwICogMjtcbiAgICBjb25zdCBoeWRyb1cgPSBNYXRoLnJvdW5kKHVzYWJsZVcgKiAwLjI3KTtcbiAgICBjb25zdCBzaWRlVyA9IE1hdGgucm91bmQodXNhYmxlVyAqIDAuMTkpO1xuICAgIGNvbnN0IG1hdFcgPSB1c2FibGVXIC0gaHlkcm9XIC0gc2lkZVc7XG5cbiAgICBjb25zdCBoeWRyb1JlY3QgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKHBhZFgsIHdvcmtUb3AsIGh5ZHJvVywgd29ya0gpO1xuICAgIGNvbnN0IG1hdFJlY3QgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKFxuICAgICAgcGFkWCArIGh5ZHJvVyArIGdhcCxcbiAgICAgIHdvcmtUb3AsXG4gICAgICBtYXRXLFxuICAgICAgd29ya0gsXG4gICAgKTtcbiAgICBjb25zdCBzaWRlUmVjdCA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoXG4gICAgICBwYWRYICsgaHlkcm9XICsgZ2FwICsgbWF0VyArIGdhcCxcbiAgICAgIHdvcmtUb3AsXG4gICAgICBzaWRlVyxcbiAgICAgIHdvcmtILFxuICAgICk7XG5cbiAgICB0aGlzLmxheW91dE1ldHJpY3MgPSB7XG4gICAgICB3LFxuICAgICAgaCxcbiAgICAgIGNvbXBhY3QsXG4gICAgICBodWRILFxuICAgICAgcmFpbFksXG4gICAgICByYWlsSCxcbiAgICAgIHRyYXlZLFxuICAgICAgdHJheUgsXG4gICAgICB3b3JrVG9wLFxuICAgICAgd29ya0gsXG4gICAgICBoeWRyb1JlY3QsXG4gICAgICBtYXRSZWN0LFxuICAgICAgc2lkZVJlY3QsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZEFsbFZpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMubGF5b3V0TWV0cmljcztcbiAgICBjb25zdCBjb3ZlciA9IE1hdGgubWF4KG0udyAvIHRoaXMuYmcud2lkdGgsIG0uaCAvIHRoaXMuYmcuaGVpZ2h0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKG0udyAvIDIsIG0uaCAvIDIpLnNldFNjYWxlKGNvdmVyKTtcblxuICAgIHRoaXMuYnVpbGRIVUQoKTtcbiAgICB0aGlzLmJ1aWxkV29ya3NwYWNlKCk7XG4gICAgdGhpcy5idWlsZE1vbm9tZXJUcmF5cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEhVRCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZExheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCBtID0gdGhpcy5sYXlvdXRNZXRyaWNzO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBtLmNvbXBhY3Q7XG5cbiAgICAvLyBUb3AgZGFyay1uYXZ5IGN1bGluYXJ5IGJhclxuICAgIGNvbnN0IGJhciA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmFyLmZpbGxTdHlsZSgweDFiMmEzYiwgMC45Nik7XG4gICAgYmFyLmZpbGxSZWN0KDAsIDAsIG0udywgbS5odWRIKTtcbiAgICBiYXIuZmlsbFN0eWxlKDB4MmVjNGI2LCAxKTtcbiAgICBiYXIuZmlsbFJlY3QoMCwgbS5odWRIIC0gMywgbS53LCAzKTtcbiAgICB0aGlzLmh1ZExheWVyLmFkZChiYXIpO1xuXG4gICAgY29uc3QgbWlkWSA9IG0uaHVkSCAvIDIgLSAxO1xuICAgIC8vIExlYXZlIHNhZmUgdG9wLWxlZnQgYnJlYXRoaW5nIHJvb20gZm9yIG1vYmlsZSBob3N0IG1lbnVcbiAgICBjb25zdCBsZWZ0U3RhcnQgPSBjb21wYWN0ID8gNTIgOiAxODtcblxuICAgIHRoaXMuc2NvcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGxlZnRTdGFydCwgbWlkWSwgYFNDT1JFICR7dGhpcy5zY29yZX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNnB4JyA6ICcyMXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmRlMDQ3JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmNvbWJvVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChsZWZ0U3RhcnQgKyAoY29tcGFjdCA/IDExNiA6IDE1OCksIG1pZFksIHRoaXMuY29tYm8gPiAxID8gYHgke3RoaXMuY29tYm99YCA6ICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNXB4JyA6ICcxOXB4JyxcbiAgICAgICAgY29sb3I6ICcjNGFkZTgwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICAvLyBDZW50ZXIgU2hpZnQgRXZlbnQgQmFubmVyIChkZWRpY2F0ZWQgbm9uLW92ZXJsYXBwaW5nIHNsb3QpXG4gICAgdGhpcy5ldmVudEJhbm5lckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmV2ZW50QmFubmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChtLncgKiAwLjUsIG1pZFksICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBSaWdodCBzaWRlOiBMaXZlcyArIFRpbWVyICsgSGVscCArIE11dGVcbiAgICBjb25zdCBidG5TaXplID0gY29tcGFjdCA/IDM0IDogMzg7XG4gICAgY29uc3QgbXV0ZVggPSBtLncgLSAxNCAtIGJ0blNpemUgLyAyO1xuICAgIGNvbnN0IGhlbHBYID0gbXV0ZVggLSBidG5TaXplIC0gODtcblxuICAgIGNvbnN0IGNyZWF0ZUh1ZEljb25CdG4gPSAoXG4gICAgICB4OiBudW1iZXIsXG4gICAgICBsYWJlbDogc3RyaW5nLFxuICAgICAgYmdDb2xvcjogbnVtYmVyLFxuICAgICAgb25DbGljazogKCkgPT4gdm9pZCxcbiAgICApOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCA9PiB7XG4gICAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIG1pZFkpO1xuICAgICAgY29uc3QgaGl0UmVjdCA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoMCwgMCwgTWF0aC5tYXgoNDQsIGJ0blNpemUpLCBNYXRoLm1heCg0NCwgYnRuU2l6ZSksIGJnQ29sb3IsIDApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgZy5maWxsU3R5bGUoYmdDb2xvciwgMSk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgMC40KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1idG5TaXplIC8gMiwgLWJ0blNpemUgLyAyLCBidG5TaXplLCBidG5TaXplLCA5KTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ0blNpemUgLyAyLCAtYnRuU2l6ZSAvIDIsIGJ0blNpemUsIGJ0blNpemUsIDkpO1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZScsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTVweCcgOiAnMThweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgYy5hZGQoW2hpdFJlY3QsIGcsIHRdKTtcbiAgICAgIGMuc2V0U2l6ZShNYXRoLm1heCg0NCwgYnRuU2l6ZSksIE1hdGgubWF4KDQ0LCBidG5TaXplKSk7XG4gICAgICBjLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGMub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgICAgb25DbGljaygpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmh1ZExheWVyLmFkZChjKTtcbiAgICAgIHJldHVybiB0O1xuICAgIH07XG5cbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gY3JlYXRlSHVkSWNvbkJ0bihcbiAgICAgIG11dGVYLFxuICAgICAgYXVkaW8uaXNNdXRlZCgpID8gJ09GRicgOiAnU0ZYJyxcbiAgICAgIDB4MzM0MTU1LFxuICAgICAgKCkgPT4ge1xuICAgICAgICBjb25zdCBtdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ09GRicgOiAnU0ZYJyk7XG4gICAgICB9LFxuICAgICk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTEgOiAxMyk7XG5cbiAgICBjcmVhdGVIdWRJY29uQnRuKGhlbHBYLCAnPycsIDB4MDI4NGM3LCAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMudG9nZ2xlSGVscE1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCB0aW1lclggPSBoZWxwWCAtIGJ0blNpemUgLyAyIC0gKGNvbXBhY3QgPyAxMiA6IDE4KTtcbiAgICB0aGlzLnRpbWVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh0aW1lclgsIG1pZFksIHRoaXMuZm9ybWF0VGltZXIoKSwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTVweCcgOiAnMTlweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgY29uc3QgbGl2ZXNYID0gdGltZXJYIC0gKGNvbXBhY3QgPyA5NCA6IDEyNik7XG4gICAgdGhpcy5saXZlc1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQobGl2ZXNYLCBtaWRZLCB0aGlzLmZvcm1hdExpdmVzKCksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE1cHgnIDogJzE5cHgnLFxuICAgICAgICBjb2xvcjogJyNmYjcxODUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIHRoaXMuaHVkTGF5ZXIuYWRkKFtcbiAgICAgIHRoaXMuc2NvcmVUZXh0LFxuICAgICAgdGhpcy5jb21ib1RleHQsXG4gICAgICB0aGlzLmV2ZW50QmFubmVyQmcsXG4gICAgICB0aGlzLmV2ZW50QmFubmVyVGV4dCxcbiAgICAgIHRoaXMudGltZXJUZXh0LFxuICAgICAgdGhpcy5saXZlc1RleHQsXG4gICAgXSk7XG4gICAgdGhpcy51cGRhdGVFdmVudEJhbm5lclZpc3VhbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFdvcmtzcGFjZSgpOiB2b2lkIHtcbiAgICB0aGlzLndvcmtzcGFjZUxheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCBtID0gdGhpcy5sYXlvdXRNZXRyaWNzO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBtLmNvbXBhY3Q7XG5cbiAgICAvLyAxLiBMRUZUOiBIeWRyb2x5c2lzIFN0YXRpb24gKCtIMk8pXG4gICAgdGhpcy5oeWRyb0JnR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLndvcmtzcGFjZUxheWVyLmFkZCh0aGlzLmh5ZHJvQmdHZngpO1xuXG4gICAgY29uc3QgaHlkcm9UaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgbS5oeWRyb1JlY3QuY2VudGVyWCxcbiAgICAgICAgbS5oeWRyb1JlY3QueSArIChjb21wYWN0ID8gMTQgOiAxOCksXG4gICAgICAgICdIWURST0xZU0lTICgrSFx1MjA4Mk8pJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE2cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzAzNjlhMScsXG4gICAgICAgIH0sXG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmh5ZHJvU3RhdHVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgbS5oeWRyb1JlY3QuY2VudGVyWCxcbiAgICAgICAgbS5oeWRyb1JlY3QueSArIChjb21wYWN0ID8gMzAgOiAzOCksXG4gICAgICAgICdBZGQgd2F0ZXIgdG8gc3BsaXQgcG9seW1lcnMnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyM0NzU1NjknLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogbS5oeWRyb1JlY3Qud2lkdGggLSAxNiB9LFxuICAgICAgICB9LFxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaEJ0blcgPSBNYXRoLm1pbihtLmh5ZHJvUmVjdC53aWR0aCAtIDIwLCBjb21wYWN0ID8gMTQ2IDogMTg0KTtcbiAgICBjb25zdCBoQnRuSCA9IGNvbXBhY3QgPyAzNiA6IDQ0O1xuICAgIHRoaXMuaHlkcm9CdG4gPSB0aGlzLmFkZC5jb250YWluZXIoXG4gICAgICBtLmh5ZHJvUmVjdC5jZW50ZXJYLFxuICAgICAgbS5oeWRyb1JlY3QuYm90dG9tIC0gaEJ0bkggLyAyIC0gKGNvbXBhY3QgPyA4IDogMTIpLFxuICAgICk7XG4gICAgdGhpcy5oeWRyb0J0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmh5ZHJvQnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0hZRFJPTFlaRSArSFx1MjA4Mk8nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5oeWRyb0J0bi5hZGQoW3RoaXMuaHlkcm9CdG5CZywgdGhpcy5oeWRyb0J0bkxhYmVsXSk7XG4gICAgdGhpcy5oeWRyb0J0bi5zZXRTaXplKGhCdG5XLCBNYXRoLm1heCg0NCwgaEJ0bkgpKTtcbiAgICB0aGlzLmh5ZHJvQnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmh5ZHJvQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5wZXJmb3JtSHlkcm9seXNpcygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy53b3Jrc3BhY2VMYXllci5hZGQoW2h5ZHJvVGl0bGUsIHRoaXMuaHlkcm9TdGF0dXNUZXh0LCB0aGlzLmh5ZHJvQnRuXSk7XG5cbiAgICAvLyAyLiBDRU5URVI6IERlaHlkcmF0aW9uIFN5bnRoZXNpcyBBc3NlbWJseSBNYXRcbiAgICB0aGlzLm1hdEJnR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLndvcmtzcGFjZUxheWVyLmFkZCh0aGlzLm1hdEJnR2Z4KTtcblxuICAgIGNvbnN0IG1hdFRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICBtLm1hdFJlY3QuY2VudGVyWCxcbiAgICAgICAgbS5tYXRSZWN0LnkgKyAoY29tcGFjdCA/IDE0IDogMTgpLFxuICAgICAgICAnREVIWURSQVRJT04gU1lOVEhFU0lTIE1BVCcsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNHB4JyA6ICcxOHB4JyxcbiAgICAgICAgICBjb2xvcjogJyMxYjJhM2InLFxuICAgICAgICB9LFxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5tYXRTdGF0dXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICBtLm1hdFJlY3QuY2VudGVyWCxcbiAgICAgICAgbS5tYXRSZWN0LnkgKyAoY29tcGFjdCA/IDMwIDogMzgpLFxuICAgICAgICAnRHJhZyBvciB0YXAgbW9ub21lcnMgYmVsb3cgdG8gYXNzZW1ibGUnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyM0NzU1NjknLFxuICAgICAgICB9LFxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gRGVoeWRyYXRlICgtSDJPKSBidXR0b24gKyBDbGVhciBidXR0b24gYXQgYm90dG9tIG9mIGFzc2VtYmx5IG1hdFxuICAgIGNvbnN0IGRCdG5IID0gY29tcGFjdCA/IDM4IDogNDY7XG4gICAgY29uc3QgZEJ0blcgPSBNYXRoLm1pbihtLm1hdFJlY3Qud2lkdGggKiAwLjU2LCBjb21wYWN0ID8gMTg1IDogMjMwKTtcbiAgICBjb25zdCBjQnRuVyA9IGNvbXBhY3QgPyA3NCA6IDkyO1xuICAgIGNvbnN0IGJ0blkgPSBtLm1hdFJlY3QuYm90dG9tIC0gZEJ0bkggLyAyIC0gKGNvbXBhY3QgPyA4IDogMTIpO1xuXG4gICAgdGhpcy5kZWh5ZHJhdGVCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoXG4gICAgICBtLm1hdFJlY3QuY2VudGVyWCAtIGNCdG5XIC8gMiAtIDYsXG4gICAgICBidG5ZLFxuICAgICk7XG4gICAgdGhpcy5kZWh5ZHJhdGVCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kZWh5ZHJhdGVCdG5MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnREVIWURSQVRFICgtSFx1MjA4Mk8pJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZGVoeWRyYXRlQnRuLmFkZChbdGhpcy5kZWh5ZHJhdGVCdG5CZywgdGhpcy5kZWh5ZHJhdGVCdG5MYWJlbF0pO1xuICAgIHRoaXMuZGVoeWRyYXRlQnRuLnNldFNpemUoZEJ0blcsIE1hdGgubWF4KDQ0LCBkQnRuSCkpO1xuICAgIHRoaXMuZGVoeWRyYXRlQnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmRlaHlkcmF0ZUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMucGVyZm9ybURlaHlkcmF0aW9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNsZWFyQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKFxuICAgICAgdGhpcy5kZWh5ZHJhdGVCdG4ueCArIGRCdG5XIC8gMiArIDEwICsgY0J0blcgLyAyLFxuICAgICAgYnRuWSxcbiAgICApO1xuICAgIGNvbnN0IGNsZWFyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNsZWFyQmcuZmlsbFN0eWxlKDB4ZTJlOGYwLCAxKTtcbiAgICBjbGVhckJnLmxpbmVTdHlsZSgyLjUsIDB4NDc1NTY5LCAxKTtcbiAgICBjbGVhckJnLmZpbGxSb3VuZGVkUmVjdCgtY0J0blcgLyAyLCAtZEJ0bkggLyAyLCBjQnRuVywgZEJ0bkgsIDEyKTtcbiAgICBjbGVhckJnLnN0cm9rZVJvdW5kZWRSZWN0KC1jQnRuVyAvIDIsIC1kQnRuSCAvIDIsIGNCdG5XLCBkQnRuSCwgMTIpO1xuICAgIGNvbnN0IGNsZWFyTGJsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdDTEVBUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyMzMzQxNTUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmNsZWFyQnRuLmFkZChbY2xlYXJCZywgY2xlYXJMYmxdKTtcbiAgICB0aGlzLmNsZWFyQnRuLnNldFNpemUoY0J0blcsIE1hdGgubWF4KDQ0LCBkQnRuSCkpO1xuICAgIHRoaXMuY2xlYXJCdG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuY2xlYXJCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5tYXRNb25vbWVycy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLmNsZWFyTWF0KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLndvcmtzcGFjZUxheWVyLmFkZChbXG4gICAgICBtYXRUaXRsZSxcbiAgICAgIHRoaXMubWF0U3RhdHVzVGV4dCxcbiAgICAgIHRoaXMuZGVoeWRyYXRlQnRuLFxuICAgICAgdGhpcy5jbGVhckJ0bixcbiAgICBdKTtcblxuICAgIC8vIDMuIFJJR0hUOiBCdWJibGluZyBCZWFrZXIgKyBRdWljayBTZXJ2ZSBCZWxsXG4gICAgY29uc3Qgc2lkZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBzaWRlQmcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjcyKTtcbiAgICBzaWRlQmcubGluZVN0eWxlKDMsIDB4OTRhM2I4LCAwLjkpO1xuICAgIHNpZGVCZy5maWxsUm91bmRlZFJlY3QoXG4gICAgICBtLnNpZGVSZWN0LngsXG4gICAgICBtLnNpZGVSZWN0LnksXG4gICAgICBtLnNpZGVSZWN0LndpZHRoLFxuICAgICAgbS5zaWRlUmVjdC5oZWlnaHQsXG4gICAgICAxNixcbiAgICApO1xuICAgIHNpZGVCZy5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIG0uc2lkZVJlY3QueCxcbiAgICAgIG0uc2lkZVJlY3QueSxcbiAgICAgIG0uc2lkZVJlY3Qud2lkdGgsXG4gICAgICBtLnNpZGVSZWN0LmhlaWdodCxcbiAgICAgIDE2LFxuICAgICk7XG4gICAgdGhpcy53b3Jrc3BhY2VMYXllci5hZGQoc2lkZUJnKTtcblxuICAgIGNvbnN0IGJlYWtlclNpemUgPSBNYXRoLm1pbihtLnNpZGVSZWN0LndpZHRoICogMC41OCwgbS5zaWRlUmVjdC5oZWlnaHQgKiAwLjQyLCA5Mik7XG4gICAgdGhpcy5iZWFrZXJTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKFxuICAgICAgICBtLnNpZGVSZWN0LmNlbnRlclgsXG4gICAgICAgIG0uc2lkZVJlY3QueSArIGJlYWtlclNpemUgKiAwLjYyICsgKGNvbXBhY3QgPyA2IDogMTIpLFxuICAgICAgICAnYmVha2VyX3Byb3AnLFxuICAgICAgKVxuICAgICAgLnNldERpc3BsYXlTaXplKGJlYWtlclNpemUsIGJlYWtlclNpemUpO1xuICAgIHRoaXMud29ya3NwYWNlTGF5ZXIuYWRkKHRoaXMuYmVha2VyU3ByaXRlKTtcblxuICAgIC8vIFF1aWNrIFNlcnZlIEJ1dHRvblxuICAgIGNvbnN0IHNCdG5XID0gTWF0aC5taW4obS5zaWRlUmVjdC53aWR0aCAtIDE4LCBjb21wYWN0ID8gMTE2IDogMTQ4KTtcbiAgICBjb25zdCBzQnRuSCA9IGNvbXBhY3QgPyA0MiA6IDUyO1xuICAgIHRoaXMuc2VydmVCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoXG4gICAgICBtLnNpZGVSZWN0LmNlbnRlclgsXG4gICAgICBtLnNpZGVSZWN0LmJvdHRvbSAtIHNCdG5IIC8gMiAtIChjb21wYWN0ID8gMTAgOiAxNCksXG4gICAgKTtcbiAgICB0aGlzLnNlcnZlQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc2VydmVCdG5MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0VSVkUhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTZweCcgOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc2VydmVCdG4uYWRkKFt0aGlzLnNlcnZlQnRuQmcsIHRoaXMuc2VydmVCdG5MYWJlbF0pO1xuICAgIHRoaXMuc2VydmVCdG4uc2V0U2l6ZShzQnRuVywgTWF0aC5tYXgoNDQsIHNCdG5IKSk7XG4gICAgdGhpcy5zZXJ2ZUJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5zZXJ2ZUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMudHJ5UXVpY2tTZXJ2ZSgpO1xuICAgIH0pO1xuICAgIHRoaXMud29ya3NwYWNlTGF5ZXIuYWRkKHRoaXMuc2VydmVCdG4pO1xuXG4gICAgdGhpcy5kcmF3U3RhdGlvbkZyYW1lcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhdGlvbkZyYW1lcygpOiB2b2lkIHtcbiAgICBjb25zdCBtID0gdGhpcy5sYXlvdXRNZXRyaWNzO1xuXG4gICAgLy8gSHlkcm9seXNpcyBzdGF0aW9uIGZyYW1lXG4gICAgdGhpcy5oeWRyb0JnR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgaHlkcm9BY3RpdmUgPSB0aGlzLmh5ZHJvT3JkZXJVaWQgIT09IG51bGw7XG4gICAgdGhpcy5oeWRyb0JnR2Z4LmZpbGxTdHlsZShoeWRyb0FjdGl2ZSA/IDB4ZTBmMmZlIDogMHhmOGZhZmMsIDAuOSk7XG4gICAgdGhpcy5oeWRyb0JnR2Z4LmxpbmVTdHlsZShcbiAgICAgIGh5ZHJvQWN0aXZlID8gNCA6IDMsXG4gICAgICBoeWRyb0FjdGl2ZSA/IDB4MDI4NGM3IDogMHg5NGEzYjgsXG4gICAgICAxLFxuICAgICk7XG4gICAgdGhpcy5oeWRyb0JnR2Z4LmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIG0uaHlkcm9SZWN0LngsXG4gICAgICBtLmh5ZHJvUmVjdC55LFxuICAgICAgbS5oeWRyb1JlY3Qud2lkdGgsXG4gICAgICBtLmh5ZHJvUmVjdC5oZWlnaHQsXG4gICAgICAxNixcbiAgICApO1xuICAgIHRoaXMuaHlkcm9CZ0dmeC5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIG0uaHlkcm9SZWN0LngsXG4gICAgICBtLmh5ZHJvUmVjdC55LFxuICAgICAgbS5oeWRyb1JlY3Qud2lkdGgsXG4gICAgICBtLmh5ZHJvUmVjdC5oZWlnaHQsXG4gICAgICAxNixcbiAgICApO1xuXG4gICAgLy8gRGVoeWRyYXRpb24gU3ludGhlc2lzIE1hdCBmcmFtZVxuICAgIHRoaXMubWF0QmdHZnguY2xlYXIoKTtcbiAgICBjb25zdCBpc0NhdGFseXN0ID0gdGhpcy5hY3RpdmVFdmVudCA9PT0gJ2VuenltZV9jYXRhbHlzdCc7XG4gICAgdGhpcy5tYXRCZ0dmeC5maWxsU3R5bGUoXG4gICAgICBpc0NhdGFseXN0ID8gMHhmZWZjZTggOiB0aGlzLm1hdEJvbmRlZCA/IDB4ZWNmZGY1IDogMHhmZmZmZmYsXG4gICAgICAwLjkyLFxuICAgICk7XG4gICAgdGhpcy5tYXRCZ0dmeC5saW5lU3R5bGUoXG4gICAgICBpc0NhdGFseXN0IHx8IHRoaXMubWF0Qm9uZGVkID8gNC41IDogMy41LFxuICAgICAgaXNDYXRhbHlzdCA/IDB4ZWFiMzA4IDogdGhpcy5tYXRCb25kZWQgPyAweDE2YTM0YSA6IDB4MWIyYTNiLFxuICAgICAgMSxcbiAgICApO1xuICAgIHRoaXMubWF0QmdHZnguZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgbS5tYXRSZWN0LngsXG4gICAgICBtLm1hdFJlY3QueSxcbiAgICAgIG0ubWF0UmVjdC53aWR0aCxcbiAgICAgIG0ubWF0UmVjdC5oZWlnaHQsXG4gICAgICAxOCxcbiAgICApO1xuICAgIHRoaXMubWF0QmdHZnguc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICBtLm1hdFJlY3QueCxcbiAgICAgIG0ubWF0UmVjdC55LFxuICAgICAgbS5tYXRSZWN0LndpZHRoLFxuICAgICAgbS5tYXRSZWN0LmhlaWdodCxcbiAgICAgIDE4LFxuICAgICk7XG5cbiAgICAvLyBTdWJ0bGUgZ2VvbWV0cmljIGJsdWVwcmludCBncmlkIGluc2lkZSBtYXRcbiAgICB0aGlzLm1hdEJnR2Z4LmxpbmVTdHlsZSgxLCAweGNiZDVlMSwgMC41NSk7XG4gICAgY29uc3QgZ3JpZFN0ZXAgPSBtLmNvbXBhY3QgPyAyNCA6IDMyO1xuICAgIGNvbnN0IGlubmVyVG9wID0gbS5tYXRSZWN0LnkgKyAobS5jb21wYWN0ID8gNDIgOiA1Mik7XG4gICAgY29uc3QgaW5uZXJCb3R0b20gPSBtLm1hdFJlY3QuYm90dG9tIC0gKG0uY29tcGFjdCA/IDUyIDogNjYpO1xuICAgIGZvciAobGV0IGd4ID0gbS5tYXRSZWN0LnggKyBncmlkU3RlcDsgZ3ggPCBtLm1hdFJlY3QucmlnaHQgLSA4OyBneCArPSBncmlkU3RlcCkge1xuICAgICAgdGhpcy5tYXRCZ0dmeC5saW5lQmV0d2VlbihneCwgaW5uZXJUb3AsIGd4LCBpbm5lckJvdHRvbSk7XG4gICAgfVxuICAgIGZvciAobGV0IGd5ID0gaW5uZXJUb3AgKyBncmlkU3RlcDsgZ3kgPCBpbm5lckJvdHRvbTsgZ3kgKz0gZ3JpZFN0ZXApIHtcbiAgICAgIHRoaXMubWF0QmdHZngubGluZUJldHdlZW4obS5tYXRSZWN0LnggKyAxMCwgZ3ksIG0ubWF0UmVjdC5yaWdodCAtIDEwLCBneSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZE1vbm9tZXJUcmF5cygpOiB2b2lkIHtcbiAgICB0aGlzLnRyYXlMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgbSA9IHRoaXMubGF5b3V0TWV0cmljcztcbiAgICBjb25zdCBjb21wYWN0ID0gbS5jb21wYWN0O1xuICAgIGNvbnN0IGNvdW50ID0gTU9OT01FUl9MSVNULmxlbmd0aDtcbiAgICBjb25zdCBwYWRYID0gY29tcGFjdCA/IDEwIDogMTg7XG4gICAgY29uc3QgZ2FwID0gY29tcGFjdCA/IDggOiAxMjtcbiAgICBjb25zdCB0cmF5VyA9IChtLncgLSBwYWRYICogMiAtIGdhcCAqIChjb3VudCAtIDEpKSAvIGNvdW50O1xuXG4gICAgTU9OT01FUl9MSVNULmZvckVhY2goKG1ldGEsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdHggPSBwYWRYICsgaWR4ICogKHRyYXlXICsgZ2FwKSArIHRyYXlXIC8gMjtcbiAgICAgIGNvbnN0IHR5ID0gbS50cmF5WSArIG0udHJheUggLyAyO1xuICAgICAgY29uc3QgaXNOdWNSdXNoID1cbiAgICAgICAgdGhpcy5hY3RpdmVFdmVudCA9PT0gJ251Y2xlb3RpZGVfcnVzaCcgJiYgbWV0YS50eXBlID09PSAnbnVjbGVvdGlkZSc7XG5cbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcih0eCwgdHkpO1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgYmcuZmlsbFN0eWxlKDB4MTYyNDM2LCAwLjE2KTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdHJheVcgLyAyICsgMiwgLW0udHJheUggLyAyICsgNCwgdHJheVcsIG0udHJheUgsIDE0KTtcbiAgICAgIGJnLmZpbGxTdHlsZShpc051Y1J1c2ggPyAweGYzZThmZiA6IDB4ZmZmZGY3LCAwLjk3KTtcbiAgICAgIGJnLmxpbmVTdHlsZShpc051Y1J1c2ggPyA0IDogMywgaXNOdWNSdXNoID8gMHg5MzMzZWEgOiBtZXRhLmNvbG9yLCAxKTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdHJheVcgLyAyLCAtbS50cmF5SCAvIDIsIHRyYXlXLCBtLnRyYXlILCAxNCk7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtdHJheVcgLyAyLCAtbS50cmF5SCAvIDIsIHRyYXlXLCBtLnRyYXlILCAxNCk7XG5cbiAgICAgIGNvbnN0IGljb25NYXggPSBjb21wYWN0ID8gMzIgOiA0NjtcbiAgICAgIGNvbnN0IGljb24gPSB0aGlzLmFkZC5pbWFnZSgwLCBjb21wYWN0ID8gLTEzIDogLTE3LCBtZXRhLnRleHR1cmVLZXkpO1xuICAgICAgdGhpcy5maXRJbWFnZShpY29uLCBpY29uTWF4ICogKG1ldGEudHlwZSA9PT0gJ2ZhdHR5X2FjaWQnIHx8IG1ldGEudHlwZSA9PT0gJ251Y2xlb3RpZGUnID8gMS41NSA6IDEpLCBpY29uTWF4KTtcblxuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgY29tcGFjdCA/IDEzIDogMTcsIG1ldGEuc2hvcnRMYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE2cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzFiMmEzYicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3Qgc3ViID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgY29tcGFjdCA/IDI2IDogMzUsIGlzTnVjUnVzaCA/ICdcdTI2MDUgUlVTSCAxLjVcdTAwRDcgXHUyNjA1JyA6IG1ldGEuc3ViTGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzlweCcgOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6IGlzTnVjUnVzaCA/ICcjN2UyMmNlJyA6ICcjNjQ3NDhiJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtiZywgaWNvbiwgbGJsLCBzdWJdKTtcbiAgICAgIGNvbnRhaW5lci5zZXRTaXplKHRyYXlXLCBtLnRyYXlIKTtcbiAgICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIGF1ZGlvLnBsYXlQaWNrdXAoKTtcbiAgICAgICAgY29uc3QgZ2hvc3QgPSB0aGlzLmFkZC5pbWFnZShwb2ludGVyLngsIHBvaW50ZXIueSwgbWV0YS50ZXh0dXJlS2V5KTtcbiAgICAgICAgdGhpcy5maXRJbWFnZShnaG9zdCwgY29tcGFjdCA/IDUyIDogNjgsIGNvbXBhY3QgPyA0MiA6IDU0KTtcbiAgICAgICAgZ2hvc3Quc2V0RGVwdGgoODApLnNldEFscGhhKDAuOTIpO1xuICAgICAgICB0aGlzLmRyYWdnaW5nTW9ub21lciA9IHtcbiAgICAgICAgICB0eXBlOiBtZXRhLnR5cGUsXG4gICAgICAgICAgc3ByaXRlOiBnaG9zdCxcbiAgICAgICAgICBzdGFydFg6IHBvaW50ZXIueCxcbiAgICAgICAgICBzdGFydFk6IHBvaW50ZXIueSxcbiAgICAgICAgICBtb3ZlZDogZmFsc2UsXG4gICAgICAgIH07XG4gICAgICB9KTtcblxuICAgICAgdGhpcy50cmF5TGF5ZXIuYWRkKGNvbnRhaW5lcik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGZpdEltYWdlKFxuICAgIGltZzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlLFxuICAgIG1heFc6IG51bWJlcixcbiAgICBtYXhIOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5taW4obWF4VyAvIGltZy53aWR0aCwgbWF4SCAvIGltZy5oZWlnaHQpO1xuICAgIGltZy5zZXRTY2FsZShzY2FsZSk7XG4gIH1cblxuICAvLyAtLS0gT1JERVIgTUFOQUdFTUVOVCAtLS1cblxuICBwcml2YXRlIHNwYXduT3JkZXIoZm9yY2VOdWNsZW90aWRlOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMub3JkZXJzLmxlbmd0aCA+PSAzKSByZXR1cm47XG4gICAgY29uc3QgaGFzSHlkcm8gPSB0aGlzLm9yZGVycy5zb21lKChvKSA9PiBvLnJlY2lwZS5yZWFjdGlvbiA9PT0gJ2h5ZHJvbHlzaXMnKTtcbiAgICBjb25zdCByZWNpcGUgPSBwaWNrTmV4dFJlY2lwZShcbiAgICAgIHRoaXMud2F2ZSxcbiAgICAgIGZvcmNlTnVjbGVvdGlkZSB8fCB0aGlzLmFjdGl2ZUV2ZW50ID09PSAnbnVjbGVvdGlkZV9ydXNoJyxcbiAgICAgIGhhc0h5ZHJvLFxuICAgICk7XG4gICAgY29uc3Qgd2F2ZVNwZWVkRmFjdG9yID0gTWF0aC5tYXgoMC43NiwgMSAtICh0aGlzLndhdmUgLSAxKSAqIDAuMDUpO1xuICAgIGNvbnN0IG1heFBhdGllbmNlID0gTWF0aC5yb3VuZChyZWNpcGUucGF0aWVuY2VTZWMgKiB3YXZlU3BlZWRGYWN0b3IpO1xuXG4gICAgY29uc3Qgb3JkZXI6IEFjdGl2ZU9yZGVyID0ge1xuICAgICAgdWlkOiB0aGlzLm5leHRPcmRlclVpZCsrLFxuICAgICAgcmVjaXBlLFxuICAgICAgcGF0aWVuY2U6IG1heFBhdGllbmNlLFxuICAgICAgbWF4UGF0aWVuY2UsXG4gICAgICBib251c011bHRpcGxpZXI6XG4gICAgICAgIHRoaXMuYWN0aXZlRXZlbnQgPT09ICdudWNsZW90aWRlX3J1c2gnICYmXG4gICAgICAgIHJlY2lwZS5tYWNyb1R5cGUgPT09ICdudWNsZWljX2FjaWQnXG4gICAgICAgICAgPyAxLjVcbiAgICAgICAgICA6IDEuMCxcbiAgICAgIGh5ZHJvbHlzaXNTcGxpdERvbmU6IGZhbHNlLFxuICAgIH07XG4gICAgdGhpcy5vcmRlcnMucHVzaChvcmRlcik7XG4gICAgdGhpcy5zeW5jSHlkcm9seXNpc1N0YXRpb24oKTtcbiAgICB0aGlzLnJlZHJhd09yZGVyUmFpbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSHlkcm9seXNpc1N0YXRpb24oKTogdm9pZCB7XG4gICAgLy8gSWYgY3VycmVudCBoeWRybyBvcmRlciBpcyBnb25lLCBjbGVhciBzdGF0aW9uXG4gICAgaWYgKFxuICAgICAgdGhpcy5oeWRyb09yZGVyVWlkICE9PSBudWxsICYmXG4gICAgICAhdGhpcy5vcmRlcnMuc29tZSgobykgPT4gby51aWQgPT09IHRoaXMuaHlkcm9PcmRlclVpZClcbiAgICApIHtcbiAgICAgIHRoaXMuaHlkcm9PcmRlclVpZCA9IG51bGw7XG4gICAgICB0aGlzLmh5ZHJvTW9ub21lcnMgPSBbXTtcbiAgICAgIHRoaXMuaHlkcm9TcGxpdCA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIElmIHN0YXRpb24gaXMgZW1wdHksIGxvYWQgdGhlIGZpcnN0IHBlbmRpbmcgaHlkcm9seXNpcyBvcmRlclxuICAgIGlmICh0aGlzLmh5ZHJvT3JkZXJVaWQgPT09IG51bGwpIHtcbiAgICAgIGNvbnN0IGh5ZHJvT3JkZXIgPSB0aGlzLm9yZGVycy5maW5kKFxuICAgICAgICAobykgPT4gby5yZWNpcGUucmVhY3Rpb24gPT09ICdoeWRyb2x5c2lzJyxcbiAgICAgICk7XG4gICAgICBpZiAoaHlkcm9PcmRlcikge1xuICAgICAgICB0aGlzLmh5ZHJvT3JkZXJVaWQgPSBoeWRyb09yZGVyLnVpZDtcbiAgICAgICAgdGhpcy5oeWRyb01vbm9tZXJzID0gWy4uLmh5ZHJvT3JkZXIucmVjaXBlLnJlcXVpcmVkTW9ub21lcnNdO1xuICAgICAgICB0aGlzLmh5ZHJvU3BsaXQgPSBoeWRyb09yZGVyLmh5ZHJvbHlzaXNTcGxpdERvbmU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3U3RhdGlvbkZyYW1lcygpO1xuICAgIHRoaXMucmVkcmF3SHlkcm9QaWVjZXMoKTtcbiAgICB0aGlzLnVwZGF0ZUFjdGlvbkJ1dHRvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZE1hdGNoaW5nT3JkZXJGb3JNYXQoKTogQWN0aXZlT3JkZXIgfCBudWxsIHtcbiAgICBpZiAoIXRoaXMubWF0Qm9uZGVkIHx8IHRoaXMubWF0TW9ub21lcnMubGVuZ3RoIDwgMikgcmV0dXJuIG51bGw7XG4gICAgZm9yIChjb25zdCBvIG9mIHRoaXMub3JkZXJzKSB7XG4gICAgICBpZiAoXG4gICAgICAgIG8ucmVjaXBlLnJlYWN0aW9uID09PSAnZGVoeWRyYXRpb24nICYmXG4gICAgICAgIG1hdGNoZXNNb25vbWVyQ291bnRzKHRoaXMubWF0TW9ub21lcnMsIG8ucmVjaXBlLnJlcXVpcmVkTW9ub21lcnMpXG4gICAgICApIHtcbiAgICAgICAgcmV0dXJuIG87XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTWF0Y2hpbmdPcmRlckZvckh5ZHJvKCk6IEFjdGl2ZU9yZGVyIHwgbnVsbCB7XG4gICAgaWYgKHRoaXMuaHlkcm9PcmRlclVpZCA9PT0gbnVsbCB8fCAhdGhpcy5oeWRyb1NwbGl0KSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gdGhpcy5vcmRlcnMuZmluZCgobykgPT4gby51aWQgPT09IHRoaXMuaHlkcm9PcmRlclVpZCkgPz8gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3T3JkZXJSYWlsKCk6IHZvaWQge1xuICAgIHRoaXMucmFpbExheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLnRpY2tldFJlY3RzID0gW107XG5cbiAgICBjb25zdCBtID0gdGhpcy5sYXlvdXRNZXRyaWNzO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBtLmNvbXBhY3Q7XG4gICAgY29uc3QgbWF4U2xvdHMgPSAzO1xuICAgIGNvbnN0IHBhZFggPSBjb21wYWN0ID8gMTAgOiAxODtcbiAgICBjb25zdCBnYXAgPSBjb21wYWN0ID8gOCA6IDE0O1xuICAgIGNvbnN0IGNhcmRXID0gKG0udyAtIHBhZFggKiAyIC0gZ2FwICogKG1heFNsb3RzIC0gMSkpIC8gbWF4U2xvdHM7XG4gICAgY29uc3QgY2FyZEggPSBtLnJhaWxIO1xuXG4gICAgY29uc3QgbWF0TWF0Y2ggPSB0aGlzLmZpbmRNYXRjaGluZ09yZGVyRm9yTWF0KCk7XG4gICAgY29uc3QgaHlkcm9NYXRjaCA9IHRoaXMuZmluZE1hdGNoaW5nT3JkZXJGb3JIeWRybygpO1xuXG4gICAgdGhpcy5vcmRlcnMuZm9yRWFjaCgob3JkZXIsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgcnggPSBwYWRYICsgaWR4ICogKGNhcmRXICsgZ2FwKTtcbiAgICAgIGNvbnN0IHJ5ID0gbS5yYWlsWTtcbiAgICAgIGNvbnN0IHJlY3QgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKHJ4LCByeSwgY2FyZFcsIGNhcmRIKTtcbiAgICAgIHRoaXMudGlja2V0UmVjdHMucHVzaCh7IG9yZGVyVWlkOiBvcmRlci51aWQsIHJlY3QgfSk7XG5cbiAgICAgIGNvbnN0IGlzUmVhZHkgPVxuICAgICAgICAobWF0TWF0Y2ggJiYgbWF0TWF0Y2gudWlkID09PSBvcmRlci51aWQpIHx8XG4gICAgICAgIChoeWRyb01hdGNoICYmIGh5ZHJvTWF0Y2gudWlkID09PSBvcmRlci51aWQpO1xuICAgICAgY29uc3QgcGN0ID0gUGhhc2VyLk1hdGguQ2xhbXAob3JkZXIucGF0aWVuY2UgLyBvcmRlci5tYXhQYXRpZW5jZSwgMCwgMSk7XG4gICAgICBjb25zdCBpc1VyZ2VudCA9IHBjdCA8IDAuMjg7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5jb250YWluZXIocnggKyBjYXJkVyAvIDIsIHJ5ICsgY2FyZEggLyAyKTtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgICAvLyBEcm9wIHNoYWRvd1xuICAgICAgZy5maWxsU3R5bGUoMHgxNjI0MzYsIDAuMTYpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoLWNhcmRXIC8gMiArIDIsIC1jYXJkSCAvIDIgKyA0LCBjYXJkVywgY2FyZEgsIDE0KTtcblxuICAgICAgLy8gQ2FyZCBib2R5XG4gICAgICBnLmZpbGxTdHlsZShpc1JlYWR5ID8gMHhlY2ZkZjUgOiBpc1VyZ2VudCA/IDB4ZmZmMWYyIDogMHhmZmZkZjcsIDAuOTgpO1xuICAgICAgZy5saW5lU3R5bGUoXG4gICAgICAgIGlzUmVhZHkgPyA0IDogMyxcbiAgICAgICAgaXNSZWFkeSA/IDB4MTZhMzRhIDogaXNVcmdlbnQgPyAweGVmNDQ0NCA6IG9yZGVyLnJlY2lwZS5hY2NlbnRDb2xvcixcbiAgICAgICAgMSxcbiAgICAgICk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE0KTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLWNhcmRXIC8gMiwgLWNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxNCk7XG5cbiAgICAgIC8vIExlZnQgY3VzdG9tZXIgcG9ydHJhaXQgY2lyY2xlXG4gICAgICBjb25zdCBwU2l6ZSA9IGNvbXBhY3QgPyA0NiA6IDYyO1xuICAgICAgY29uc3QgcHggPSAtY2FyZFcgLyAyICsgcFNpemUgLyAyICsgKGNvbXBhY3QgPyA4IDogMTIpO1xuICAgICAgY29uc3QgcHkgPSAtNDtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZjFmNWY5LCAxKTtcbiAgICAgIGcubGluZVN0eWxlKDIsIG9yZGVyLnJlY2lwZS5hY2NlbnRDb2xvciwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCBwU2l6ZSAvIDIpO1xuICAgICAgZy5zdHJva2VDaXJjbGUocHgsIHB5LCBwU2l6ZSAvIDIpO1xuXG4gICAgICBjb25zdCBwb3J0cmFpdCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShweCwgcHksIENVU1RPTUVSX1RFWFRVUkVbb3JkZXIucmVjaXBlLmN1c3RvbWVyXSlcbiAgICAgICAgLnNldERpc3BsYXlTaXplKHBTaXplIC0gNiwgcFNpemUgLSA2KTtcblxuICAgICAgLy8gUmlnaHQgdGV4dCAmIG1pbmktcmVjaXBlIGljb25zXG4gICAgICBjb25zdCB0ZXh0TGVmdCA9IHB4ICsgcFNpemUgLyAyICsgKGNvbXBhY3QgPyA4IDogMTIpO1xuXG4gICAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHRleHRMZWZ0LCAtY2FyZEggLyAyICsgKGNvbXBhY3QgPyAxMSA6IDE0KSwgb3JkZXIucmVjaXBlLnRpdGxlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZScsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMThweCcsXG4gICAgICAgICAgY29sb3I6ICcjMWIyYTNiJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgICAgLy8gUmVhY3Rpb24gcGlsbCB0YWcgdG9wLXJpZ2h0XG4gICAgICBjb25zdCBpc0h5ZHJvID0gb3JkZXIucmVjaXBlLnJlYWN0aW9uID09PSAnaHlkcm9seXNpcyc7XG4gICAgICBjb25zdCB0YWdUZXh0ID0gaXNSZWFkeVxuICAgICAgICA/ICdUQVAgVE8gU0VSVkUhJ1xuICAgICAgICA6IGlzSHlkcm9cbiAgICAgICAgICA/ICcrSFx1MjA4Mk8gU1BMSVQnXG4gICAgICAgICAgOiBvcmRlci5ib251c011bHRpcGxpZXIgPiAxXG4gICAgICAgICAgICA/ICdcdTI2MDUgMS41XHUwMEQ3IFx1MjYwNSdcbiAgICAgICAgICAgIDogJy1IXHUyMDgyTyBCVUlMRCc7XG4gICAgICBjb25zdCB0YWdDb2xvciA9IGlzUmVhZHlcbiAgICAgICAgPyAnIzE1ODAzZCdcbiAgICAgICAgOiBpc0h5ZHJvXG4gICAgICAgICAgPyAnIzAzNjlhMSdcbiAgICAgICAgICA6IG9yZGVyLmJvbnVzTXVsdGlwbGllciA+IDFcbiAgICAgICAgICAgID8gJyM3ZTIyY2UnXG4gICAgICAgICAgICA6ICcjYjQ1MzA5JztcblxuICAgICAgY29uc3QgdGFnID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY2FyZFcgLyAyIC0gMTAsIC1jYXJkSCAvIDIgKyAoY29tcGFjdCA/IDEyIDogMTUpLCB0YWdUZXh0LCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZScsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6IHRhZ0NvbG9yLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDEsIDApO1xuXG4gICAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChcbiAgICAgICAgICB0ZXh0TGVmdCxcbiAgICAgICAgICAtY2FyZEggLyAyICsgKGNvbXBhY3QgPyAyNyA6IDM2KSxcbiAgICAgICAgICBgJHtvcmRlci5yZWNpcGUuY3VzdG9tZXJOYW1lfSBcdTIwMjIgJHtvcmRlci5yZWNpcGUuc2hvcnRMYWJlbH1gLFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCcsXG4gICAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgICAgIGNvbG9yOiAnIzQ3NTU2OScsXG4gICAgICAgICAgfSxcbiAgICAgICAgKVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgICBjYXJkLmFkZChbZywgcG9ydHJhaXQsIHRpdGxlLCB0YWcsIHN1Yl0pO1xuXG4gICAgICAvLyBNaW5pLXJlY2lwZSBtb25vbWVyIGljb25zIHJvd1xuICAgICAgY29uc3QgaWNvblJvd1kgPSBjb21wYWN0ID8gMTQgOiAyMDtcbiAgICAgIGNvbnN0IHJlcSA9IG9yZGVyLnJlY2lwZS5yZXF1aXJlZE1vbm9tZXJzO1xuICAgICAgY29uc3QgaWNvblN0ZXAgPSBjb21wYWN0ID8gMjIgOiAyODtcbiAgICAgIHJlcS5mb3JFYWNoKChtVHlwZSwgbWkpID0+IHtcbiAgICAgICAgY29uc3QgaXggPSB0ZXh0TGVmdCArIDEwICsgbWkgKiBpY29uU3RlcDtcbiAgICAgICAgY29uc3QgaWNvbiA9IHRoaXMuYWRkLmltYWdlKGl4LCBpY29uUm93WSwgTU9OT01FUl9NRVRBW21UeXBlXS50ZXh0dXJlS2V5KTtcbiAgICAgICAgdGhpcy5maXRJbWFnZShpY29uLCBjb21wYWN0ID8gMjAgOiAyNiwgY29tcGFjdCA/IDE4IDogMjQpO1xuICAgICAgICBjYXJkLmFkZChpY29uKTtcbiAgICAgIH0pO1xuXG4gICAgICAvLyBQYXRpZW5jZSBiYXIgYWxvbmcgYm90dG9tIG9mIHRpY2tldFxuICAgICAgY29uc3QgYmFyUGFkID0gMTA7XG4gICAgICBjb25zdCBiYXJXID0gY2FyZFcgLSBiYXJQYWQgKiAyO1xuICAgICAgY29uc3QgYmFySCA9IGNvbXBhY3QgPyA2IDogODtcbiAgICAgIGNvbnN0IGJhclkgPSBjYXJkSCAvIDIgLSBiYXJIIC0gNjtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZTJlOGYwLCAxKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1iYXJXIC8gMiwgYmFyWSwgYmFyVywgYmFySCwgNCk7XG4gICAgICBjb25zdCBiYXJDb2xvciA9IHBjdCA+IDAuNSA/IDB4MjJjNTVlIDogcGN0ID4gMC4yNSA/IDB4ZjU5ZTBiIDogMHhlZjQ0NDQ7XG4gICAgICBnLmZpbGxTdHlsZShiYXJDb2xvciwgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtYmFyVyAvIDIsIGJhclksIE1hdGgubWF4KDYsIGJhclcgKiBwY3QpLCBiYXJILCA0KTtcblxuICAgICAgY2FyZC5zZXRTaXplKGNhcmRXLCBjYXJkSCk7XG4gICAgICBjYXJkLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNhcmQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy50cnlTZXJ2ZU9yZGVyQnlVaWQob3JkZXIudWlkKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnJhaWxMYXllci5hZGQoY2FyZCk7XG4gICAgfSk7XG4gIH1cblxuICAvLyAtLS0gQVNTRU1CTFkgTUFUICYgREVIWURSQVRJT04gU1lOVEhFU0lTIC0tLVxuXG4gIHByaXZhdGUgdHJ5QWRkTW9ub21lclRvTWF0KFxuICAgIHR5cGU6IE1vbm9tZXJUeXBlLFxuICAgIGRyb3BYOiBudW1iZXIsXG4gICAgZHJvcFk6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgLy8gSWYgbWF0IGFscmVhZHkgaG9sZHMgYSBjb21wbGV0ZWQgYm9uZGVkIHBvbHltZXIsIHRlbGwgcGxheWVyIHRvIHNlcnZlIG9yIGNsZWFyIGZpcnN0XG4gICAgaWYgKHRoaXMubWF0Qm9uZGVkKSB7XG4gICAgICB0aGlzLnNwYXduRml6ekVmZmVjdChcbiAgICAgICAgdGhpcy5sYXlvdXRNZXRyaWNzLm1hdFJlY3QuY2VudGVyWCxcbiAgICAgICAgdGhpcy5sYXlvdXRNZXRyaWNzLm1hdFJlY3QuY2VudGVyWSxcbiAgICAgICAgJ1BvbHltZXIgYm9uZGVkISBTZXJ2ZSBvciBDbGVhciBmaXJzdC4nLFxuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBjaGVjayA9IGlzQ29tcGF0aWJsZU1vbm9tZXIodGhpcy5tYXRNb25vbWVycywgdHlwZSk7XG4gICAgaWYgKCFjaGVjay5vaykge1xuICAgICAgYXVkaW8ucGxheUZpenpFcnJvcigpO1xuICAgICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmUgLSAxMCk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG4gICAgICB0aGlzLnNwYXduRml6ekVmZmVjdChcbiAgICAgICAgdGhpcy5sYXlvdXRNZXRyaWNzLm1hdFJlY3QuY2VudGVyWCxcbiAgICAgICAgdGhpcy5sYXlvdXRNZXRyaWNzLm1hdFJlY3QuY2VudGVyWSxcbiAgICAgICAgY2hlY2sucmVhc29uID8/ICdJbmNvbXBhdGlibGUgbW9ub21lciEnLFxuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLm1hdE1vbm9tZXJzLnB1c2godHlwZSk7XG4gICAgYXVkaW8ucGxheVNuYXAodGhpcy5tYXRNb25vbWVycy5sZW5ndGgpO1xuICAgIHRoaXMucmVkcmF3TWF0UGllY2VzKCk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChkcm9wWCwgZHJvcFkgLSAxMCwgJysxJywgTU9OT01FUl9NRVRBW3R5cGVdLmhleCwgMTYpO1xuXG4gICAgLy8gRW56eW1lIENhdGFseXN0IGV2ZW50OiBhdXRvLWRlaHlkcmF0ZSB3aGVuIG1hdGNoaW5nIGFuIGFjdGl2ZSBvcmRlciFcbiAgICBpZiAoXG4gICAgICB0aGlzLmFjdGl2ZUV2ZW50ID09PSAnZW56eW1lX2NhdGFseXN0JyAmJlxuICAgICAgdGhpcy5jYW5EZWh5ZHJhdGUoKSAmJlxuICAgICAgdGhpcy5vcmRlcnMuc29tZShcbiAgICAgICAgKG8pID0+XG4gICAgICAgICAgby5yZWNpcGUucmVhY3Rpb24gPT09ICdkZWh5ZHJhdGlvbicgJiZcbiAgICAgICAgICBtYXRjaGVzTW9ub21lckNvdW50cyh0aGlzLm1hdE1vbm9tZXJzLCBvLnJlY2lwZS5yZXF1aXJlZE1vbm9tZXJzKSxcbiAgICAgIClcbiAgICApIHtcbiAgICAgIHRoaXMucGVyZm9ybURlaHlkcmF0aW9uKHRydWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlQWN0aW9uQnV0dG9ucygpO1xuICAgIHRoaXMucmVkcmF3T3JkZXJSYWlsKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2FuRGVoeWRyYXRlKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLm1hdEJvbmRlZCB8fCB0aGlzLm1hdE1vbm9tZXJzLmxlbmd0aCA8IDIpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBmaXJzdE1hY3JvID0gTU9OT01FUl9NRVRBW3RoaXMubWF0TW9ub21lcnNbMF1dLm1hY3JvVHlwZTtcbiAgICBpZiAoZmlyc3RNYWNybyA9PT0gJ2xpcGlkJykge1xuICAgICAgY29uc3QgaGFzR2x5YyA9IHRoaXMubWF0TW9ub21lcnMuaW5jbHVkZXMoJ2dseWNlcm9sJyk7XG4gICAgICBjb25zdCBoYXNGQSA9IHRoaXMubWF0TW9ub21lcnMuaW5jbHVkZXMoJ2ZhdHR5X2FjaWQnKTtcbiAgICAgIHJldHVybiBoYXNHbHljICYmIGhhc0ZBO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyZm9ybURlaHlkcmF0aW9uKGlzQ2F0YWx5c3RBdXRvID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2FuRGVoeWRyYXRlKCkpIHJldHVybjtcbiAgICB0aGlzLm1hdEJvbmRlZCA9IHRydWU7XG4gICAgdGhpcy5kZWh5ZHJhdGlvbnMrKztcbiAgICBhdWRpby5wbGF5RGVoeWRyYXRlKCk7XG5cbiAgICBjb25zdCBtID0gdGhpcy5sYXlvdXRNZXRyaWNzO1xuICAgIGNvbnN0IHdhdGVyQ291bnQgPSBNYXRoLm1heCgxLCB0aGlzLm1hdE1vbm9tZXJzLmxlbmd0aCAtIDEpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgd2F0ZXJDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCB3eCA9XG4gICAgICAgIG0ubWF0UmVjdC5jZW50ZXJYICsgKGkgLSAod2F0ZXJDb3VudCAtIDEpIC8gMikgKiAobS5jb21wYWN0ID8gMzggOiA1NCk7XG4gICAgICBjb25zdCB3eSA9IG0ubWF0UmVjdC5jZW50ZXJZIC0gODtcbiAgICAgIHRoaXMuc3Bhd25XYXRlckRyb3BsZXRBbmltKHd4LCB3eSwgJy1IXHUyMDgyTycsIHRydWUpO1xuICAgIH1cblxuICAgIGlmIChpc0NhdGFseXN0QXV0bykge1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgbS5tYXRSZWN0LmNlbnRlclgsXG4gICAgICAgIG0ubWF0UmVjdC55ICsgNTIsXG4gICAgICAgICdFTlpZTUUgQ0FUQUxZU1QhIEFVVE8tQk9OREVEIScsXG4gICAgICAgICcjY2E4YTA0JyxcbiAgICAgICAgbS5jb21wYWN0ID8gMTQgOiAxOCxcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3U3RhdGlvbkZyYW1lcygpO1xuICAgIHRoaXMucmVkcmF3TWF0UGllY2VzKCk7XG4gICAgdGhpcy51cGRhdGVBY3Rpb25CdXR0b25zKCk7XG4gICAgdGhpcy5yZWRyYXdPcmRlclJhaWwoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhck1hdCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hdE1vbm9tZXJzID0gW107XG4gICAgdGhpcy5tYXRCb25kZWQgPSBmYWxzZTtcbiAgICB0aGlzLmRyYXdTdGF0aW9uRnJhbWVzKCk7XG4gICAgdGhpcy5yZWRyYXdNYXRQaWVjZXMoKTtcbiAgICB0aGlzLnVwZGF0ZUFjdGlvbkJ1dHRvbnMoKTtcbiAgICB0aGlzLnJlZHJhd09yZGVyUmFpbCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd01hdFBpZWNlcygpOiB2b2lkIHtcbiAgICB0aGlzLm1hdFBpZWNlc0xheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCBtID0gdGhpcy5sYXlvdXRNZXRyaWNzO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBtLmNvbXBhY3Q7XG5cbiAgICBpZiAodGhpcy5tYXRNb25vbWVycy5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMubWF0U3RhdHVzVGV4dC5zZXRUZXh0KFxuICAgICAgICB0aGlzLmFjdGl2ZUV2ZW50ID09PSAnZW56eW1lX2NhdGFseXN0J1xuICAgICAgICAgID8gJ1x1MjZBMSBFTlpZTUUgQUNUSVZFOiBNYXRjaGluZyBjaGFpbnMgYXV0by1ib25kISdcbiAgICAgICAgICA6ICdEcmFnIG9yIHRhcCBtb25vbWVycyBiZWxvdyB0byBhc3NlbWJsZScsXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGN4ID0gbS5tYXRSZWN0LmNlbnRlclg7XG4gICAgY29uc3QgY3kgPSBtLm1hdFJlY3QuY2VudGVyWSAtIChjb21wYWN0ID8gNiA6IDgpO1xuICAgIGNvbnN0IGZpcnN0TWFjcm8gPSBNT05PTUVSX01FVEFbdGhpcy5tYXRNb25vbWVyc1swXV0ubWFjcm9UeXBlO1xuXG4gICAgY29uc3QgY2x1c3RlciA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgY3kpO1xuICAgIGNvbnN0IGJvbmRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNsdXN0ZXIuYWRkKGJvbmRHZngpO1xuXG4gICAgaWYgKGZpcnN0TWFjcm8gPT09ICdsaXBpZCcpIHtcbiAgICAgIC8vIEdseWNlcm9sIHZlcnRpY2FsIGJhciBvbiBsZWZ0ICsgdXAgdG8gMyBmYXR0eSBhY2lkIHRhaWxzIG9uIHJpZ2h0XG4gICAgICBjb25zdCBnbHljSWR4ID0gdGhpcy5tYXRNb25vbWVycy5pbmRleE9mKCdnbHljZXJvbCcpO1xuICAgICAgY29uc3QgZmFDb3VudCA9IHRoaXMubWF0TW9ub21lcnMuZmlsdGVyKCh0KSA9PiB0ID09PSAnZmF0dHlfYWNpZCcpLmxlbmd0aDtcbiAgICAgIGNvbnN0IGdIID0gY29tcGFjdCA/IDc2IDogMTEyO1xuICAgICAgY29uc3QgZ1cgPSBnSCAqIDAuNTtcbiAgICAgIGNvbnN0IGZhVyA9IGNvbXBhY3QgPyA4OCA6IDEyNjtcbiAgICAgIGNvbnN0IGZhSCA9IGZhVyAqIDAuMjU7XG5cbiAgICAgIGNvbnN0IG9mZnNldFggPSBnbHljSWR4ID49IDAgJiYgZmFDb3VudCA+IDAgPyAtZmFXICogMC4zNCA6IDA7XG4gICAgICBpZiAoZ2x5Y0lkeCA+PSAwKSB7XG4gICAgICAgIGNvbnN0IGdJbWcgPSB0aGlzLmFkZC5pbWFnZShvZmZzZXRYLCAwLCAnbW9ub21lcl9nbHljZXJvbCcpO1xuICAgICAgICB0aGlzLmZpdEltYWdlKGdJbWcsIGdXLCBnSCk7XG4gICAgICAgIGNsdXN0ZXIuYWRkKGdJbWcpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCByb3dPZmZzZXRzID0gWy1nSCAqIDAuMywgMCwgZ0ggKiAwLjNdO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBmYUNvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3QgZnkgPSByb3dPZmZzZXRzW2ldO1xuICAgICAgICBjb25zdCBmeCA9IG9mZnNldFggKyBnVyAqIDAuNDUgKyBmYVcgKiAwLjQ4O1xuICAgICAgICBpZiAoZ2x5Y0lkeCA+PSAwKSB7XG4gICAgICAgICAgYm9uZEdmeC5saW5lU3R5bGUoXG4gICAgICAgICAgICB0aGlzLm1hdEJvbmRlZCA/IDYgOiAzLFxuICAgICAgICAgICAgdGhpcy5tYXRCb25kZWQgPyAweDBlYTVhNCA6IDB4OTRhM2I4LFxuICAgICAgICAgICAgdGhpcy5tYXRCb25kZWQgPyAxIDogMC44NSxcbiAgICAgICAgICApO1xuICAgICAgICAgIGJvbmRHZngubGluZUJldHdlZW4ob2Zmc2V0WCArIGdXICogMC4yNSwgZnksIGZ4IC0gZmFXICogMC40LCBmeSk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgZkltZyA9IHRoaXMuYWRkLmltYWdlKGZ4LCBmeSwgJ21vbm9tZXJfZmF0dHlfYWNpZCcpO1xuICAgICAgICB0aGlzLmZpdEltYWdlKGZJbWcsIGZhVywgZmFIICogMS4xNSk7XG4gICAgICAgIGNsdXN0ZXIuYWRkKGZJbWcpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMaW5lYXIgY2hhaW46IENhcmJvaHlkcmF0ZSAoaGV4YWdvbnMpLCBQcm90ZWluIChhbWlubyBwdXp6bGUgYmxvY2tzICsgcmliYm9uKSwgTnVjbGVpYyBBY2lkIChudWNsZW90aWRlcylcbiAgICAgIGNvbnN0IG4gPSB0aGlzLm1hdE1vbm9tZXJzLmxlbmd0aDtcbiAgICAgIGNvbnN0IGlzV2lkZSA9IGZpcnN0TWFjcm8gPT09ICdudWNsZWljX2FjaWQnO1xuICAgICAgY29uc3QgbWF4U3BhbiA9IG0ubWF0UmVjdC53aWR0aCAtIChjb21wYWN0ID8gNDAgOiA2NCk7XG4gICAgICBjb25zdCBzdGVwID0gTWF0aC5taW4oXG4gICAgICAgIGNvbXBhY3QgPyAoaXNXaWRlID8gNjIgOiA1MikgOiBpc1dpZGUgPyA5NCA6IDc0LFxuICAgICAgICBtYXhTcGFuIC8gTWF0aC5tYXgoMSwgbiksXG4gICAgICApO1xuICAgICAgY29uc3QgcGllY2VXID0gaXNXaWRlID8gc3RlcCAqIDAuOTYgOiBzdGVwICogMC44ODtcbiAgICAgIGNvbnN0IHBpZWNlSCA9IGNvbXBhY3QgPyA0NiA6IDY0O1xuXG4gICAgICAvLyBDb3ZhbGVudCBib25kIGNvbm5lY3RvcnMgYmVoaW5kIHBpZWNlc1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuIC0gMTsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHgxID0gKGkgLSAobiAtIDEpIC8gMikgKiBzdGVwO1xuICAgICAgICBjb25zdCB4MiA9IChpICsgMSAtIChuIC0gMSkgLyAyKSAqIHN0ZXA7XG4gICAgICAgIGJvbmRHZngubGluZVN0eWxlKFxuICAgICAgICAgIHRoaXMubWF0Qm9uZGVkID8gNyA6IDMuNSxcbiAgICAgICAgICB0aGlzLm1hdEJvbmRlZCA/IE1PTk9NRVJfTUVUQVt0aGlzLm1hdE1vbm9tZXJzWzBdXS5jb2xvciA6IDB4OTRhM2I4LFxuICAgICAgICAgIHRoaXMubWF0Qm9uZGVkID8gMSA6IDAuNzUsXG4gICAgICAgICk7XG4gICAgICAgIGJvbmRHZngubGluZUJldHdlZW4oeDEsIDAsIHgyLCAwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgcHJvdGVpbiBpcyBib25kZWQsIGRyYXcgYSBzbGVlayBnZW9tZXRyaWMgcmliYm9uIHdhdmUgYWNyb3NzIHRoZSBjaGFpblxuICAgICAgaWYgKGZpcnN0TWFjcm8gPT09ICdwcm90ZWluJyAmJiB0aGlzLm1hdEJvbmRlZCkge1xuICAgICAgICBib25kR2Z4LmxpbmVTdHlsZSg1LCAweDE2YTM0YSwgMC44NSk7XG4gICAgICAgIGNvbnN0IHN0YXJ0WCA9ICgtKG4gLSAxKSAvIDIpICogc3RlcDtcbiAgICAgICAgY29uc3QgZW5kWCA9ICgobiAtIDEpIC8gMikgKiBzdGVwO1xuICAgICAgICBjb25zdCBjdXJ2ZSA9IG5ldyBQaGFzZXIuQ3VydmVzLlNwbGluZShbXG4gICAgICAgICAgc3RhcnRYLFxuICAgICAgICAgIC0xOCxcbiAgICAgICAgICAoc3RhcnRYICsgZW5kWCkgKiAwLjUsXG4gICAgICAgICAgMjAsXG4gICAgICAgICAgZW5kWCxcbiAgICAgICAgICAtMTgsXG4gICAgICAgIF0pO1xuICAgICAgICBjdXJ2ZS5kcmF3KGJvbmRHZngsIDI0KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5tYXRNb25vbWVycy5mb3JFYWNoKChtVHlwZSwgaSkgPT4ge1xuICAgICAgICBjb25zdCBweCA9IChpIC0gKG4gLSAxKSAvIDIpICogc3RlcDtcbiAgICAgICAgY29uc3QgaW1nID0gdGhpcy5hZGQuaW1hZ2UocHgsIDAsIE1PTk9NRVJfTUVUQVttVHlwZV0udGV4dHVyZUtleSk7XG4gICAgICAgIHRoaXMuZml0SW1hZ2UoaW1nLCBwaWVjZVcsIHBpZWNlSCk7XG4gICAgICAgIGNsdXN0ZXIuYWRkKGltZyk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBNYWtlIGJvbmRlZCBwb2x5bWVyIGRyYWdnYWJsZSBkaXJlY3RseSB1cCB0byBjdXN0b21lciB0aWNrZXRzIVxuICAgIGlmICh0aGlzLm1hdEJvbmRlZCkge1xuICAgICAgY29uc3QgaGl0VyA9IG0ubWF0UmVjdC53aWR0aCAqIDAuNzg7XG4gICAgICBjb25zdCBoaXRIID0gbS5tYXRSZWN0LmhlaWdodCAqIDAuNTI7XG4gICAgICBjbHVzdGVyLnNldFNpemUoaGl0VywgaGl0SCk7XG4gICAgICBjbHVzdGVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNsdXN0ZXIub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgICAgICBhdWRpby5wbGF5UGlja3VwKCk7XG4gICAgICAgIGNvbnN0IGdob3N0ID0gdGhpcy5hZGQuY29udGFpbmVyKHBvaW50ZXIueCwgcG9pbnRlci55KS5zZXREZXB0aCg4NSk7XG4gICAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGQuaW1hZ2UoXG4gICAgICAgICAgMCxcbiAgICAgICAgICAwLFxuICAgICAgICAgIE1PTk9NRVJfTUVUQVt0aGlzLm1hdE1vbm9tZXJzWzBdXS50ZXh0dXJlS2V5LFxuICAgICAgICApO1xuICAgICAgICB0aGlzLmZpdEltYWdlKGJhZGdlLCA2MiwgNTQpO1xuICAgICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KDAsIDMwLCAnRFJPUCBPTiBPUkRFUicsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICAgIGNvbG9yOiAnIzE1ODAzZCcsXG4gICAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZWNmZGY1JyxcbiAgICAgICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgICBnaG9zdC5hZGQoW2JhZGdlLCBsYmxdKTtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ1BvbHltZXIgPSB7IHNvdXJjZTogJ21hdCcsIGNvbnRhaW5lcjogZ2hvc3QgfTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMubWF0UGllY2VzTGF5ZXIuYWRkKGNsdXN0ZXIpO1xuXG4gICAgLy8gVXBkYXRlIGhlbHBmdWwgYmlvbG9neSBzdGF0dXMgbGluZVxuICAgIGlmICh0aGlzLm1hdEJvbmRlZCkge1xuICAgICAgdGhpcy5tYXRTdGF0dXNUZXh0LnNldFRleHQoXG4gICAgICAgICdQb2x5bWVyIHJlYWR5ISBUYXAgZ2xvd2luZyBvcmRlciB0aWNrZXQsIFNFUlZFLCBvciBkcmFnIHVwIScsXG4gICAgICApO1xuICAgIH0gZWxzZSBpZiAodGhpcy5jYW5EZWh5ZHJhdGUoKSkge1xuICAgICAgdGhpcy5tYXRTdGF0dXNUZXh0LnNldFRleHQoXG4gICAgICAgIGBVbmJvbmRlZCAoJHt0aGlzLm1hdE1vbm9tZXJzLmxlbmd0aH0pIFx1MjAxNCBQcmVzcyBERUhZRFJBVEUgKC1IXHUyMDgyTykgdG8gZm9ybSBjb3ZhbGVudCBib25kcyFgLFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tYXRTdGF0dXNUZXh0LnNldFRleHQoXG4gICAgICAgIGZpcnN0TWFjcm8gPT09ICdsaXBpZCdcbiAgICAgICAgICA/ICdMaXBpZHMgbmVlZCAxIEdseWNlcm9sICsgRmF0dHkgQWNpZCB0YWlscyEnXG4gICAgICAgICAgOiAnQWRkIGF0IGxlYXN0IDIgY29tcGF0aWJsZSBtb25vbWVycyB0byBkZWh5ZHJhdGUnLFxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0gSFlEUk9MWVNJUyBTVEFUSU9OICgrSDJPKSAtLS1cblxuICBwcml2YXRlIHBlcmZvcm1IeWRyb2x5c2lzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmh5ZHJvT3JkZXJVaWQgPT09IG51bGwgfHwgdGhpcy5oeWRyb1NwbGl0KSByZXR1cm47XG4gICAgdGhpcy5oeWRyb1NwbGl0ID0gdHJ1ZTtcbiAgICB0aGlzLmh5ZHJvbHlzZXMrKztcblxuICAgIGNvbnN0IG9yZGVyID0gdGhpcy5vcmRlcnMuZmluZCgobykgPT4gby51aWQgPT09IHRoaXMuaHlkcm9PcmRlclVpZCk7XG4gICAgaWYgKG9yZGVyKSB7XG4gICAgICBvcmRlci5oeWRyb2x5c2lzU3BsaXREb25lID0gdHJ1ZTtcbiAgICB9XG5cbiAgICBhdWRpby5wbGF5SHlkcm9seXplKCk7XG4gICAgY29uc3QgbSA9IHRoaXMubGF5b3V0TWV0cmljcztcbiAgICB0aGlzLnNwYXduV2F0ZXJEcm9wbGV0QW5pbShcbiAgICAgIG0uaHlkcm9SZWN0LmNlbnRlclgsXG4gICAgICBtLmh5ZHJvUmVjdC5jZW50ZXJZIC0gMTIsXG4gICAgICAnK0hcdTIwODJPIFNQTElUIScsXG4gICAgICBmYWxzZSxcbiAgICApO1xuXG4gICAgdGhpcy5yZWRyYXdIeWRyb1BpZWNlcygpO1xuICAgIHRoaXMudXBkYXRlQWN0aW9uQnV0dG9ucygpO1xuICAgIHRoaXMucmVkcmF3T3JkZXJSYWlsKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3SHlkcm9QaWVjZXMoKTogdm9pZCB7XG4gICAgdGhpcy5oeWRyb1BpZWNlc0xheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCBtID0gdGhpcy5sYXlvdXRNZXRyaWNzO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBtLmNvbXBhY3Q7XG5cbiAgICBpZiAodGhpcy5oeWRyb09yZGVyVWlkID09PSBudWxsIHx8IHRoaXMuaHlkcm9Nb25vbWVycy5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuaHlkcm9TdGF0dXNUZXh0LnNldFRleHQoJ1dhaXRpbmcgZm9yIGEgK0hcdTIwODJPIGJyZWFrZG93biBvcmRlcicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGN4ID0gbS5oeWRyb1JlY3QuY2VudGVyWDtcbiAgICBjb25zdCBjeSA9IG0uaHlkcm9SZWN0LmNlbnRlclkgLSAoY29tcGFjdCA/IDIgOiA0KTtcbiAgICBjb25zdCBuID0gdGhpcy5oeWRyb01vbm9tZXJzLmxlbmd0aDtcbiAgICBjb25zdCBzcHJlYWQgPSB0aGlzLmh5ZHJvU3BsaXQgPyAoY29tcGFjdCA/IDQyIDogNTgpIDogY29tcGFjdCA/IDMwIDogNDI7XG4gICAgY29uc3QgcGllY2VTaXplID0gY29tcGFjdCA/IDMyIDogNDQ7XG5cbiAgICBjb25zdCBnZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuaHlkcm9QaWVjZXNMYXllci5hZGQoZ2Z4KTtcblxuICAgIGlmICghdGhpcy5oeWRyb1NwbGl0KSB7XG4gICAgICAvLyBCb25kZWQgcG9seW1lciB3YWl0aW5nIHRvIGJlIHNwbGl0XG4gICAgICBnZngubGluZVN0eWxlKDUsIDB4MDI4NGM3LCAwLjkpO1xuICAgICAgY29uc3QgbGVmdFggPSBjeCArICgtKG4gLSAxKSAvIDIpICogc3ByZWFkO1xuICAgICAgY29uc3QgcmlnaHRYID0gY3ggKyAoKG4gLSAxKSAvIDIpICogc3ByZWFkO1xuICAgICAgZ2Z4LmxpbmVCZXR3ZWVuKGxlZnRYLCBjeSwgcmlnaHRYLCBjeSk7XG4gICAgICB0aGlzLmh5ZHJvU3RhdHVzVGV4dC5zZXRUZXh0KCdQcmUtbWFkZSBwb2x5bWVyISBUYXAgK0hcdTIwODJPIHRvIHNwbGl0IScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh5ZHJvU3RhdHVzVGV4dC5zZXRUZXh0KCdTcGxpdCBpbnRvIGZyZWUgbW9ub21lcnMhIFRhcCBvcmRlciBvciBTRVJWRSEnKTtcbiAgICB9XG5cbiAgICB0aGlzLmh5ZHJvTW9ub21lcnMuZm9yRWFjaCgobVR5cGUsIGkpID0+IHtcbiAgICAgIGNvbnN0IHB4ID0gY3ggKyAoaSAtIChuIC0gMSkgLyAyKSAqIHNwcmVhZDtcbiAgICAgIGNvbnN0IHB5ID0gY3kgKyAodGhpcy5oeWRyb1NwbGl0ID8gKGkgJSAyID09PSAwID8gLTYgOiA2KSA6IDApO1xuICAgICAgY29uc3QgaW1nID0gdGhpcy5hZGQuaW1hZ2UocHgsIHB5LCBNT05PTUVSX01FVEFbbVR5cGVdLnRleHR1cmVLZXkpO1xuICAgICAgdGhpcy5maXRJbWFnZShpbWcsIHBpZWNlU2l6ZSwgcGllY2VTaXplKTtcbiAgICAgIHRoaXMuaHlkcm9QaWVjZXNMYXllci5hZGQoaW1nKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIC0tLSBTRVJWSU5HICYgU0NPUklORyAtLS1cblxuICBwcml2YXRlIGhhbmRsZVBvbHltZXJEcm9wKFxuICAgIHNvdXJjZTogJ21hdCcgfCAnaHlkcm8nLFxuICAgIGRyb3BYOiBudW1iZXIsXG4gICAgZHJvcFk6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgLy8gQ2hlY2sgaWYgZHJvcHBlZCBvbiBhbnkgb3JkZXIgdGlja2V0XG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMudGlja2V0UmVjdHMpIHtcbiAgICAgIGlmICh0LnJlY3QuY29udGFpbnMoZHJvcFgsIGRyb3BZKSkge1xuICAgICAgICB0aGlzLnRyeVNlcnZlT3JkZXJCeVVpZCh0Lm9yZGVyVWlkLCBzb3VyY2UpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIC8vIENoZWNrIGlmIG1hdCBwb2x5bWVyIGRyb3BwZWQgb24gSHlkcm9seXNpcyBzdGF0aW9uIHRvIHNwbGl0L3JlY3ljbGVcbiAgICBpZiAoXG4gICAgICBzb3VyY2UgPT09ICdtYXQnICYmXG4gICAgICB0aGlzLmxheW91dE1ldHJpY3MuaHlkcm9SZWN0LmNvbnRhaW5zKGRyb3BYLCBkcm9wWSkgJiZcbiAgICAgIHRoaXMubWF0Qm9uZGVkXG4gICAgKSB7XG4gICAgICB0aGlzLm1hdEJvbmRlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5oeWRyb2x5c2VzKys7XG4gICAgICBhdWRpby5wbGF5SHlkcm9seXplKCk7XG4gICAgICB0aGlzLnNwYXduV2F0ZXJEcm9wbGV0QW5pbShcbiAgICAgICAgdGhpcy5sYXlvdXRNZXRyaWNzLmh5ZHJvUmVjdC5jZW50ZXJYLFxuICAgICAgICB0aGlzLmxheW91dE1ldHJpY3MuaHlkcm9SZWN0LmNlbnRlclksXG4gICAgICAgICcrSFx1MjA4Mk8gVU5CT05ERUQhJyxcbiAgICAgICAgZmFsc2UsXG4gICAgICApO1xuICAgICAgdGhpcy5kcmF3U3RhdGlvbkZyYW1lcygpO1xuICAgICAgdGhpcy5yZWRyYXdNYXRQaWVjZXMoKTtcbiAgICAgIHRoaXMudXBkYXRlQWN0aW9uQnV0dG9ucygpO1xuICAgICAgdGhpcy5yZWRyYXdPcmRlclJhaWwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyeVF1aWNrU2VydmUoKTogdm9pZCB7XG4gICAgY29uc3QgbWF0TWF0Y2ggPSB0aGlzLmZpbmRNYXRjaGluZ09yZGVyRm9yTWF0KCk7XG4gICAgaWYgKG1hdE1hdGNoKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlT3JkZXIobWF0TWF0Y2gsICdtYXQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgaHlkcm9NYXRjaCA9IHRoaXMuZmluZE1hdGNoaW5nT3JkZXJGb3JIeWRybygpO1xuICAgIGlmIChoeWRyb01hdGNoKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlT3JkZXIoaHlkcm9NYXRjaCwgJ2h5ZHJvJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGF1ZGlvLnBsYXlGaXp6RXJyb3IoKTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgdGhpcy5sYXlvdXRNZXRyaWNzLnNpZGVSZWN0LmNlbnRlclgsXG4gICAgICB0aGlzLmxheW91dE1ldHJpY3Muc2lkZVJlY3QuY2VudGVyWSxcbiAgICAgICdObyBtYXRjaGluZyByZWFkeSBkaXNoIScsXG4gICAgICAnI2RjMjYyNicsXG4gICAgICAxNCxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSB0cnlTZXJ2ZU9yZGVyQnlVaWQoXG4gICAgb3JkZXJVaWQ6IG51bWJlcixcbiAgICBwcmVmZXJyZWRTb3VyY2U/OiAnbWF0JyB8ICdoeWRybycsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG9yZGVyID0gdGhpcy5vcmRlcnMuZmluZCgobykgPT4gby51aWQgPT09IG9yZGVyVWlkKTtcbiAgICBpZiAoIW9yZGVyKSByZXR1cm47XG5cbiAgICAvLyBDaGVjayBIeWRyb2x5c2lzIG1hdGNoXG4gICAgaWYgKFxuICAgICAgb3JkZXIucmVjaXBlLnJlYWN0aW9uID09PSAnaHlkcm9seXNpcycgJiZcbiAgICAgIHByZWZlcnJlZFNvdXJjZSAhPT0gJ21hdCcgJiZcbiAgICAgIHRoaXMuaHlkcm9PcmRlclVpZCA9PT0gb3JkZXIudWlkICYmXG4gICAgICB0aGlzLmh5ZHJvU3BsaXRcbiAgICApIHtcbiAgICAgIHRoaXMuY29tcGxldGVPcmRlcihvcmRlciwgJ2h5ZHJvJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgRGVoeWRyYXRpb24gbWF0Y2hcbiAgICBpZiAoXG4gICAgICBvcmRlci5yZWNpcGUucmVhY3Rpb24gPT09ICdkZWh5ZHJhdGlvbicgJiZcbiAgICAgIHByZWZlcnJlZFNvdXJjZSAhPT0gJ2h5ZHJvJyAmJlxuICAgICAgdGhpcy5tYXRCb25kZWQgJiZcbiAgICAgIG1hdGNoZXNNb25vbWVyQ291bnRzKHRoaXMubWF0TW9ub21lcnMsIG9yZGVyLnJlY2lwZS5yZXF1aXJlZE1vbm9tZXJzKVxuICAgICkge1xuICAgICAgdGhpcy5jb21wbGV0ZU9yZGVyKG9yZGVyLCAnbWF0Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gV3JvbmcgZGlzaCBzZXJ2ZWQgLT4gZnVubnkgY3VzdG9tZXIgcmVhY3Rpb24gKyBjaGVtaWNhbCBmaXp6IVxuICAgIGF1ZGlvLnBsYXlGaXp6RXJyb3IoKTtcbiAgICB0aGlzLmNvbWJvID0gMDtcbiAgICBjb25zdCBxdWlwcyA9IEZVTk5ZX01JU1RBS0VfUVVJUFNbb3JkZXIucmVjaXBlLmN1c3RvbWVyXTtcbiAgICBjb25zdCBxdWlwID0gcXVpcHNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcXVpcHMubGVuZ3RoKV07XG4gICAgY29uc3QgcmVjdEluZm8gPSB0aGlzLnRpY2tldFJlY3RzLmZpbmQoKHQpID0+IHQub3JkZXJVaWQgPT09IG9yZGVyLnVpZCk7XG4gICAgY29uc3QgZnhYID0gcmVjdEluZm8gPyByZWN0SW5mby5yZWN0LmNlbnRlclggOiB0aGlzLmxheW91dE1ldHJpY3MudyAvIDI7XG4gICAgY29uc3QgZnhZID0gcmVjdEluZm8gPyByZWN0SW5mby5yZWN0LmJvdHRvbSArIDggOiB0aGlzLmxheW91dE1ldHJpY3MucmFpbFkgKyA5MDtcbiAgICB0aGlzLnNwYXduRml6ekVmZmVjdChmeFgsIGZ4WSwgYFwiJHtxdWlwfVwiYCk7XG5cbiAgICBpZiAocHJlZmVycmVkU291cmNlID09PSAnbWF0JyAmJiB0aGlzLm1hdEJvbmRlZCkge1xuICAgICAgdGhpcy5jbGVhck1hdCgpO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlT3JkZXIob3JkZXI6IEFjdGl2ZU9yZGVyLCBzb3VyY2U6ICdtYXQnIHwgJ2h5ZHJvJyk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3RJbmZvID0gdGhpcy50aWNrZXRSZWN0cy5maW5kKCh0KSA9PiB0Lm9yZGVyVWlkID09PSBvcmRlci51aWQpO1xuICAgIGNvbnN0IGZ4WCA9IHJlY3RJbmZvID8gcmVjdEluZm8ucmVjdC5jZW50ZXJYIDogdGhpcy5sYXlvdXRNZXRyaWNzLncgLyAyO1xuICAgIGNvbnN0IGZ4WSA9IHJlY3RJbmZvID8gcmVjdEluZm8ucmVjdC5jZW50ZXJZIDogdGhpcy5sYXlvdXRNZXRyaWNzLnJhaWxZICsgNTA7XG5cbiAgICB0aGlzLmNvbWJvKys7XG4gICAgdGhpcy5tYXhDb21ibyA9IE1hdGgubWF4KHRoaXMubWF4Q29tYm8sIHRoaXMuY29tYm8pO1xuICAgIHRoaXMub3JkZXJzU2VydmVkKys7XG5cbiAgICBjb25zdCBzcGVlZFJhdGlvID0gb3JkZXIucGF0aWVuY2UgLyBvcmRlci5tYXhQYXRpZW5jZTtcbiAgICBjb25zdCB0aXAgPSBNYXRoLnJvdW5kKHNwZWVkUmF0aW8gKiA0NSk7XG4gICAgY29uc3QgY29tYm9NdWx0ID0gMSArIE1hdGgubWluKHRoaXMuY29tYm8gLSAxLCA1KSAqIDAuMjtcbiAgICBjb25zdCBnYWluZWQgPSBNYXRoLnJvdW5kKFxuICAgICAgKG9yZGVyLnJlY2lwZS5iYXNlUG9pbnRzICsgdGlwKSAqIGNvbWJvTXVsdCAqIG9yZGVyLmJvbnVzTXVsdGlwbGllcixcbiAgICApO1xuICAgIHRoaXMuc2NvcmUgKz0gZ2FpbmVkO1xuXG4gICAgLy8gRXNjYWxhdGUgd2F2ZSBldmVyeSA0IG9yZGVycyBzZXJ2ZWRcbiAgICB0aGlzLndhdmUgPSBNYXRoLm1pbig1LCAxICsgTWF0aC5mbG9vcih0aGlzLm9yZGVyc1NlcnZlZCAvIDQpKTtcblxuICAgIGF1ZGlvLnBsYXlTZXJ2ZSh0aGlzLmNvbWJvKTtcbiAgICBjb25zdCBxdWlwcyA9IEhBUFBZX1FVSVBTW29yZGVyLnJlY2lwZS5jdXN0b21lcl07XG4gICAgY29uc3QgcXVpcCA9IHF1aXBzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHF1aXBzLmxlbmd0aCldO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoZnhYLCBmeFkgLSAxMCwgYCske2dhaW5lZH1gLCAnIzE2YTM0YScsIDI0KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGZ4WCwgZnhZICsgMTgsIGBcIiR7cXVpcH1cImAsICcjMGY3NjZlJywgMTQpO1xuICAgIHRoaXMuc3Bhd25Db25mZXR0aUJ1cnN0KGZ4WCwgZnhZLCBvcmRlci5yZWNpcGUuYWNjZW50Q29sb3IpO1xuXG4gICAgLy8gUmVtb3ZlIHNlcnZlZCBvcmRlclxuICAgIHRoaXMub3JkZXJzID0gdGhpcy5vcmRlcnMuZmlsdGVyKChvKSA9PiBvLnVpZCAhPT0gb3JkZXIudWlkKTtcblxuICAgIGlmIChzb3VyY2UgPT09ICdtYXQnKSB7XG4gICAgICB0aGlzLm1hdE1vbm9tZXJzID0gW107XG4gICAgICB0aGlzLm1hdEJvbmRlZCA9IGZhbHNlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh5ZHJvT3JkZXJVaWQgPSBudWxsO1xuICAgICAgdGhpcy5oeWRyb01vbm9tZXJzID0gW107XG4gICAgICB0aGlzLmh5ZHJvU3BsaXQgPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBLZWVwIG9yZGVycyBmbG93aW5nIHNtb290aGx5XG4gICAgaWYgKHRoaXMub3JkZXJzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5vcmRlclNwYXduQ29vbGRvd24gPSAwLjY7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub3JkZXJTcGF3bkNvb2xkb3duID0gTWF0aC5taW4odGhpcy5vcmRlclNwYXduQ29vbGRvd24sIDIuNSk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3U3RhdGlvbkZyYW1lcygpO1xuICAgIHRoaXMucmVkcmF3TWF0UGllY2VzKCk7XG4gICAgdGhpcy5zeW5jSHlkcm9seXNpc1N0YXRpb24oKTtcbiAgICB0aGlzLnJlZHJhd09yZGVyUmFpbCgpO1xuICAgIHRoaXMudXBkYXRlQWN0aW9uQnV0dG9ucygpO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgLy8gLS0tIFNISUZUIEVWRU5UUyAtLS1cblxuICBwcml2YXRlIHN0YXJ0U2hpZnRFdmVudCh0eXBlOiBTaGlmdEV2ZW50VHlwZSk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlRXZlbnQgPSB0eXBlO1xuICAgIGlmICh0eXBlID09PSAnbnVjbGVvdGlkZV9ydXNoJykge1xuICAgICAgdGhpcy5ldmVudFRpbWVyID0gMTQ7XG4gICAgICBhdWRpby5wbGF5RXZlbnRGYW5mYXJlKGZhbHNlKTtcbiAgICAgIHRoaXMuc3Bhd25PcmRlcih0cnVlKTtcbiAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdlbnp5bWVfY2F0YWx5c3QnKSB7XG4gICAgICB0aGlzLmV2ZW50VGltZXIgPSAxMjtcbiAgICAgIGF1ZGlvLnBsYXlFdmVudEZhbmZhcmUoZmFsc2UpO1xuICAgIH0gZWxzZSBpZiAodHlwZSA9PT0gJ3JvZ3VlX21vbGVjdWxlcycpIHtcbiAgICAgIHRoaXMuZXZlbnRUaW1lciA9IDEyO1xuICAgICAgdGhpcy5yb2d1ZVNwYXduVGltZXIgPSAwLjY7XG4gICAgICBhdWRpby5wbGF5RXZlbnRGYW5mYXJlKHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmV2ZW50VGltZXIgPSAwO1xuICAgIH1cblxuICAgIHRoaXMuYnVpbGRNb25vbWVyVHJheXMoKTtcbiAgICB0aGlzLmRyYXdTdGF0aW9uRnJhbWVzKCk7XG4gICAgdGhpcy51cGRhdGVFdmVudEJhbm5lclZpc3VhbCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUm9ndWVNb2xlY3VsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBtID0gdGhpcy5sYXlvdXRNZXRyaWNzO1xuICAgIGNvbnN0IGZyb21MZWZ0ID0gTWF0aC5yYW5kb20oKSA8IDAuNTtcbiAgICBjb25zdCBzdGFydFggPSBmcm9tTGVmdCA/IC0zMCA6IG0udyArIDMwO1xuICAgIGNvbnN0IHN0YXJ0WSA9IFBoYXNlci5NYXRoLkJldHdlZW4oXG4gICAgICBNYXRoLnJvdW5kKG0ud29ya1RvcCArIDI2KSxcbiAgICAgIE1hdGgucm91bmQobS53b3JrVG9wICsgbS53b3JrSCAtIDI2KSxcbiAgICApO1xuICAgIGNvbnN0IHRhcmdldFggPSBtLm1hdFJlY3QuY2VudGVyWDtcbiAgICBjb25zdCB0YXJnZXRZID0gbS5tYXRSZWN0LmNlbnRlclk7XG4gICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKHRhcmdldFkgLSBzdGFydFksIHRhcmdldFggLSBzdGFydFgpO1xuICAgIGNvbnN0IHNwZWVkID0gbS5jb21wYWN0ID8gODUgOiAxMTU7XG5cbiAgICBjb25zdCBzcCA9IHRoaXMuYWRkLmltYWdlKHN0YXJ0WCwgc3RhcnRZLCAncm9ndWVfbW9sZWN1bGUnKS5zZXREZXB0aCg2NSk7XG4gICAgY29uc3Qgc2l6ZSA9IG0uY29tcGFjdCA/IDQ4IDogNjI7XG4gICAgc3Auc2V0RGlzcGxheVNpemUoc2l6ZSwgc2l6ZSk7XG4gICAgc3Auc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgY29uc3Qgcm9ndWU6IFJvZ3VlRW50aXR5ID0ge1xuICAgICAgc3ByaXRlOiBzcCxcbiAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgIHJvdFNwZWVkOiAoZnJvbUxlZnQgPyAxIDogLTEpICogMy4yLFxuICAgICAgYWxpdmU6IHRydWUsXG4gICAgfTtcblxuICAgIHNwLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICghcm9ndWUuYWxpdmUpIHJldHVybjtcbiAgICAgIHJvZ3VlLmFsaXZlID0gZmFsc2U7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIGF1ZGlvLnBsYXlSb2d1ZVphcCgpO1xuICAgICAgdGhpcy5yb2d1ZXNDbGVhcmVkKys7XG4gICAgICB0aGlzLnNjb3JlICs9IDI1O1xuICAgICAgdGhpcy51cGRhdGVIdWRUZXh0cygpO1xuICAgICAgdGhpcy5zcGF3bkNvbmZldHRpQnVyc3Qoc3AueCwgc3AueSwgMHhlMTFkNDgpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChzcC54LCBzcC55IC0gMTIsICdaQVBQRUQhICsyNScsICcjZTExZDQ4JywgMTYpO1xuICAgICAgc3AuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb2d1ZXMucHVzaChyb2d1ZSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUV2ZW50QmFubmVyVmlzdWFsKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5ldmVudEJhbm5lckJnIHx8ICF0aGlzLmV2ZW50QmFubmVyVGV4dCkgcmV0dXJuO1xuICAgIGNvbnN0IG0gPSB0aGlzLmxheW91dE1ldHJpY3M7XG4gICAgdGhpcy5ldmVudEJhbm5lckJnLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuYWN0aXZlRXZlbnQgPT09ICdub25lJykge1xuICAgICAgdGhpcy5ldmVudEJhbm5lclRleHQuc2V0VGV4dCgnJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgbGV0IGxhYmVsID0gJyc7XG4gICAgbGV0IGJnQ29sb3IgPSAweDdlMjJjZTtcbiAgICBpZiAodGhpcy5hY3RpdmVFdmVudCA9PT0gJ251Y2xlb3RpZGVfcnVzaCcpIHtcbiAgICAgIGxhYmVsID0gYFx1MjZBMSBOVUNMRU9USURFIFJVU0ggMS41XHUwMEQ3ICgke01hdGguY2VpbCh0aGlzLmV2ZW50VGltZXIpfXMpYDtcbiAgICAgIGJnQ29sb3IgPSAweDkzMzNlYTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlRXZlbnQgPT09ICdlbnp5bWVfY2F0YWx5c3QnKSB7XG4gICAgICBsYWJlbCA9IGBcdTI3MjggRU5aWU1FIENBVEFMWVNUIEFVVE8tQk9ORCAoJHtNYXRoLmNlaWwodGhpcy5ldmVudFRpbWVyKX1zKWA7XG4gICAgICBiZ0NvbG9yID0gMHhjYThhMDQ7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZUV2ZW50ID09PSAncm9ndWVfbW9sZWN1bGVzJykge1xuICAgICAgbGFiZWwgPSBgXHUyNkEwIFRBUCBST0dVRSBSQURJQ0FMUyEgKCR7TWF0aC5jZWlsKHRoaXMuZXZlbnRUaW1lcil9cylgO1xuICAgICAgYmdDb2xvciA9IDB4ZTExZDQ4O1xuICAgIH1cblxuICAgIHRoaXMuZXZlbnRCYW5uZXJUZXh0LnNldFRleHQobGFiZWwpO1xuICAgIGNvbnN0IGJ3ID0gTWF0aC5taW4obS53ICogMC40NCwgdGhpcy5ldmVudEJhbm5lclRleHQud2lkdGggKyAyNCk7XG4gICAgY29uc3QgYmggPSBtLmNvbXBhY3QgPyAyNiA6IDMwO1xuICAgIHRoaXMuZXZlbnRCYW5uZXJCZy5maWxsU3R5bGUoYmdDb2xvciwgMSk7XG4gICAgdGhpcy5ldmVudEJhbm5lckJnLmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIG0udyAqIDAuNSAtIGJ3IC8gMixcbiAgICAgIG0uaHVkSCAvIDIgLSBiaCAvIDIgLSAxLFxuICAgICAgYncsXG4gICAgICBiaCxcbiAgICAgIDEzLFxuICAgICk7XG4gIH1cblxuICAvLyAtLS0gQlVUVE9OIFNUQVRFUyAmIEhVRCAtLS1cblxuICBwcml2YXRlIHVwZGF0ZUFjdGlvbkJ1dHRvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMubGF5b3V0TWV0cmljcztcbiAgICBjb25zdCBjb21wYWN0ID0gbS5jb21wYWN0O1xuXG4gICAgLy8gMS4gRGVoeWRyYXRlIGJ1dHRvblxuICAgIGNvbnN0IGNhbkRlaCA9IHRoaXMuY2FuRGVoeWRyYXRlKCk7XG4gICAgY29uc3QgZEJ0blcgPSBNYXRoLm1pbihtLm1hdFJlY3Qud2lkdGggKiAwLjU2LCBjb21wYWN0ID8gMTg1IDogMjMwKTtcbiAgICBjb25zdCBkQnRuSCA9IGNvbXBhY3QgPyAzOCA6IDQ2O1xuICAgIHRoaXMuZGVoeWRyYXRlQnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLmRlaHlkcmF0ZUJ0bkJnLmZpbGxTdHlsZShjYW5EZWggPyAweDE2YTM0YSA6IDB4OTRhM2I4LCAxKTtcbiAgICB0aGlzLmRlaHlkcmF0ZUJ0bkJnLmxpbmVTdHlsZSgzLCAweDFiMmEzYiwgY2FuRGVoID8gMSA6IDAuNDUpO1xuICAgIHRoaXMuZGVoeWRyYXRlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1kQnRuVyAvIDIsIC1kQnRuSCAvIDIsIGRCdG5XLCBkQnRuSCwgMTIpO1xuICAgIHRoaXMuZGVoeWRyYXRlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWRCdG5XIC8gMiwgLWRCdG5IIC8gMiwgZEJ0blcsIGRCdG5ILCAxMik7XG4gICAgdGhpcy5kZWh5ZHJhdGVCdG5MYWJlbC5zZXRUZXh0KFxuICAgICAgdGhpcy5tYXRCb25kZWQgPyAnQk9OREVEIFx1MjcxMycgOiAnREVIWURSQVRFICgtSFx1MjA4Mk8pJyxcbiAgICApO1xuICAgIHRoaXMuZGVoeWRyYXRlQnRuLnNldEFscGhhKGNhbkRlaCA/IDEgOiAwLjY1KTtcblxuICAgIC8vIDIuIEh5ZHJvbHl6ZSBidXR0b25cbiAgICBjb25zdCBjYW5IeWQgPSB0aGlzLmh5ZHJvT3JkZXJVaWQgIT09IG51bGwgJiYgIXRoaXMuaHlkcm9TcGxpdDtcbiAgICBjb25zdCBoQnRuVyA9IE1hdGgubWluKG0uaHlkcm9SZWN0LndpZHRoIC0gMjAsIGNvbXBhY3QgPyAxNDYgOiAxODQpO1xuICAgIGNvbnN0IGhCdG5IID0gY29tcGFjdCA/IDM2IDogNDQ7XG4gICAgdGhpcy5oeWRyb0J0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5oeWRyb0J0bkJnLmZpbGxTdHlsZShcbiAgICAgIGNhbkh5ZCA/IDB4MDI4NGM3IDogdGhpcy5oeWRyb1NwbGl0ID8gMHgxNmEzNGEgOiAweDk0YTNiOCxcbiAgICAgIDEsXG4gICAgKTtcbiAgICB0aGlzLmh5ZHJvQnRuQmcubGluZVN0eWxlKDMsIDB4MWIyYTNiLCBjYW5IeWQgfHwgdGhpcy5oeWRyb1NwbGl0ID8gMSA6IDAuNCk7XG4gICAgdGhpcy5oeWRyb0J0bkJnLmZpbGxSb3VuZGVkUmVjdCgtaEJ0blcgLyAyLCAtaEJ0bkggLyAyLCBoQnRuVywgaEJ0bkgsIDEyKTtcbiAgICB0aGlzLmh5ZHJvQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWhCdG5XIC8gMiwgLWhCdG5IIC8gMiwgaEJ0blcsIGhCdG5ILCAxMik7XG4gICAgdGhpcy5oeWRyb0J0bkxhYmVsLnNldFRleHQoXG4gICAgICB0aGlzLmh5ZHJvU3BsaXQgPyAnU1BMSVQgUkVBRFkgXHUyNzEzJyA6ICdIWURST0xZWkUgK0hcdTIwODJPJyxcbiAgICApO1xuICAgIHRoaXMuaHlkcm9CdG4uc2V0QWxwaGEoY2FuSHlkIHx8IHRoaXMuaHlkcm9TcGxpdCA/IDEgOiAwLjYpO1xuXG4gICAgLy8gMy4gUXVpY2sgU2VydmUgYnV0dG9uXG4gICAgY29uc3QgY2FuU2VydmUgPVxuICAgICAgdGhpcy5maW5kTWF0Y2hpbmdPcmRlckZvck1hdCgpICE9PSBudWxsIHx8XG4gICAgICB0aGlzLmZpbmRNYXRjaGluZ09yZGVyRm9ySHlkcm8oKSAhPT0gbnVsbDtcbiAgICBjb25zdCBzQnRuVyA9IE1hdGgubWluKG0uc2lkZVJlY3Qud2lkdGggLSAxOCwgY29tcGFjdCA/IDExNiA6IDE0OCk7XG4gICAgY29uc3Qgc0J0bkggPSBjb21wYWN0ID8gNDIgOiA1MjtcbiAgICB0aGlzLnNlcnZlQnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLnNlcnZlQnRuQmcuZmlsbFN0eWxlKGNhblNlcnZlID8gMHhmNTllMGIgOiAweDk0YTNiOCwgMSk7XG4gICAgdGhpcy5zZXJ2ZUJ0bkJnLmxpbmVTdHlsZSgzLCAweDFiMmEzYiwgY2FuU2VydmUgPyAxIDogMC40KTtcbiAgICB0aGlzLnNlcnZlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1zQnRuVyAvIDIsIC1zQnRuSCAvIDIsIHNCdG5XLCBzQnRuSCwgMTQpO1xuICAgIHRoaXMuc2VydmVCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtc0J0blcgLyAyLCAtc0J0bkggLyAyLCBzQnRuVywgc0J0bkgsIDE0KTtcbiAgICB0aGlzLnNlcnZlQnRuTGFiZWwuc2V0VGV4dChjYW5TZXJ2ZSA/ICdTRVJWRSEnIDogJ1dBSVQuLi4nKTtcbiAgICB0aGlzLnNlcnZlQnRuLnNldEFscGhhKGNhblNlcnZlID8gMSA6IDAuNjIpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWRUZXh0cygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2NvcmVUZXh0KSByZXR1cm47XG4gICAgdGhpcy5zY29yZVRleHQuc2V0VGV4dChgU0NPUkUgJHt0aGlzLnNjb3JlfWApO1xuICAgIHRoaXMuY29tYm9UZXh0LnNldFRleHQodGhpcy5jb21ibyA+IDEgPyBgeCR7dGhpcy5jb21ib31gIDogJycpO1xuICAgIHRoaXMudGltZXJUZXh0LnNldFRleHQodGhpcy5mb3JtYXRUaW1lcigpKTtcbiAgICB0aGlzLmxpdmVzVGV4dC5zZXRUZXh0KHRoaXMuZm9ybWF0TGl2ZXMoKSk7XG4gIH1cblxuICBwcml2YXRlIGZvcm1hdFRpbWVyKCk6IHN0cmluZyB7XG4gICAgY29uc3Qgc2VjcyA9IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLnRpbWVSZW1haW5pbmcpKTtcbiAgICBjb25zdCBtaW4gPSBNYXRoLmZsb29yKHNlY3MgLyA2MCk7XG4gICAgY29uc3QgcmVtID0gc2VjcyAlIDYwO1xuICAgIHJldHVybiBgVyR7dGhpcy53YXZlfSBcdTIwMjIgJHttaW59OiR7cmVtIDwgMTAgPyAnMCcgOiAnJ30ke3JlbX1gO1xuICB9XG5cbiAgcHJpdmF0ZSBmb3JtYXRMaXZlcygpOiBzdHJpbmcge1xuICAgIGxldCBzID0gJyc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBNQVhfTElWRVM7IGkrKykge1xuICAgICAgcyArPSBpIDwgdGhpcy5saXZlcyA/ICdcdTI2NjUnIDogJ1x1MjY2MSc7XG4gICAgfVxuICAgIHJldHVybiBzO1xuICB9XG5cbiAgLy8gLS0tIFZJU1VBTCBKVUlDRSAvIFBBUlRJQ0xFUyAtLS1cblxuICBwcml2YXRlIHNwYXduV2F0ZXJEcm9wbGV0QW5pbShcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgZmxvYXRVcDogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZHJvcCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoeCwgZmxvYXRVcCA/IHkgOiB5IC0gMzQsICd3YXRlcl9kcm9wbGV0JylcbiAgICAgIC5zZXREaXNwbGF5U2l6ZSgzMiwgMzIpXG4gICAgICAuc2V0RGVwdGgoOTApO1xuICAgIHRoaXMuZnhMYXllci5hZGQoZHJvcCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogZHJvcCxcbiAgICAgIHk6IGZsb2F0VXAgPyB5IC0gNjIgOiB5ICsgOCxcbiAgICAgIHNjYWxlWDogMS4yNSxcbiAgICAgIHNjYWxlWTogMS4yNSxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDY4MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGRyb3AuZGVzdHJveSgpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh4LCB5IC0gMTYsIGxhYmVsLCAnIzAyODRjNycsIDE2KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GaXp6RWZmZWN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxNTAsIDAuMDA1KTtcbiAgICBjb25zdCBjb2xvcnMgPSBbMHg5MzMzZWEsIDB4Zjk3MzE2LCAweGVmNDQ0NCwgMHhmZGUwNDddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgY29uc3QgYyA9IHRoaXMuYWRkLmNpcmNsZShcbiAgICAgICAgeCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTE4LCAxOCksXG4gICAgICAgIHkgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xMiwgMTIpLFxuICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDQsIDkpLFxuICAgICAgICBjb2xvcnNbaSAlIGNvbG9ycy5sZW5ndGhdLFxuICAgICAgICAwLjksXG4gICAgICApO1xuICAgICAgdGhpcy5meExheWVyLmFkZChjKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGMsXG4gICAgICAgIHg6IGMueCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTQ4LCA0OCksXG4gICAgICAgIHk6IGMueSArIFBoYXNlci5NYXRoLkJldHdlZW4oLTQ0LCAxOCksXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogMC4yLFxuICAgICAgICBkdXJhdGlvbjogNTIwLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gYy5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh4LCB5IC0gMTQsIG1lc3NhZ2UsICcjZGMyNjI2JywgMTQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNvbmZldHRpQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwYWxldHRlID0gW2NvbG9yLCAweGZkZTA0NywgMHgyMmM1NWUsIDB4MzhiZGY4XTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLmFkZC5yZWN0YW5nbGUoXG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIDgsXG4gICAgICAgIDgsXG4gICAgICAgIHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXSxcbiAgICAgICk7XG4gICAgICB0aGlzLmZ4TGF5ZXIuYWRkKHIpO1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyAxNDtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDM2LCA3OCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiByLFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmcpICogZGlzdCxcbiAgICAgICAgcm90YXRpb246IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtNCwgNCksXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogNjAwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHIuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dChcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIG1zZzogc3RyaW5nLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgZm9udFNpemU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBtc2csIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZScsXG4gICAgICAgIGZvbnRTaXplOiBgJHtmb250U2l6ZX1weGAsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDk1KTtcbiAgICB0aGlzLmZ4TGF5ZXIuYWRkKHQpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0LFxuICAgICAgeTogeSAtIDQyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogOTUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICAvLyAtLS0gUVVJQ0sgSEVMUCBNT0RBTCAtLS1cblxuICBwcml2YXRlIHRvZ2dsZUhlbHBNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmhlbHBPcGVuID0gIXRoaXMuaGVscE9wZW47XG4gICAgaWYgKHRoaXMuaGVscE9wZW4pIHtcbiAgICAgIHRoaXMuZHJhd0hlbHBNb2RhbCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhlbHBNb2RhbExheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdIZWxwTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5oZWxwTW9kYWxMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgbSA9IHRoaXMubGF5b3V0TWV0cmljcztcbiAgICBjb25zdCBjb21wYWN0ID0gbS5jb21wYWN0O1xuICAgIGNvbnN0IG92ZXJsYXkgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShtLncgLyAyLCBtLmggLyAyLCBtLncsIG0uaCwgMHgwZjE3MmEsIDAuNTUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICBvdmVybGF5Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMudG9nZ2xlSGVscE1vZGFsKCkpO1xuXG4gICAgY29uc3QgY3cgPSBNYXRoLm1pbihtLncgLSA0MCwgNTYwKTtcbiAgICBjb25zdCBjaCA9IE1hdGgubWluKG0uaCAtIDQwLCBjb21wYWN0ID8gMzAwIDogMzYwKTtcbiAgICBjb25zdCBwYW5lbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGFuZWwuZmlsbFN0eWxlKDB4ZmZmZGY3LCAwLjk4KTtcbiAgICBwYW5lbC5saW5lU3R5bGUoNCwgMHgxYjJhM2IsIDEpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdChtLncgLyAyIC0gY3cgLyAyLCBtLmggLyAyIC0gY2ggLyAyLCBjdywgY2gsIDIwKTtcbiAgICBwYW5lbC5zdHJva2VSb3VuZGVkUmVjdChtLncgLyAyIC0gY3cgLyAyLCBtLmggLyAyIC0gY2ggLyAyLCBjdywgY2gsIDIwKTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KG0udyAvIDIsIG0uaCAvIDIgLSBjaCAvIDIgKyAyOCwgJ0JJT0xPR1kgTEFCIFFVSUNLIEdVSURFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjBweCcgOiAnMjRweCcsXG4gICAgICAgIGNvbG9yOiAnIzFiMmEzYicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYm9keUxpbmVzID0gW1xuICAgICAgJ1x1MjAyMiBDYXJib2h5ZHJhdGVzIChTdGFyY2gpOiAzXHUyMDEzNFx1MDBENyBHbHVjb3NlIGhleGFnb25zIFx1MjE5MiBGYXN0IEVuZXJneScsXG4gICAgICAnXHUyMDIyIExpcGlkcyAoVHJpZ2x5Y2VyaWRlKTogMSBHbHljZXJvbCArIDJcdTIwMTMzIEZhdHR5IEFjaWRzIFx1MjE5MiBMb25nLVRlcm0gU3RvcmFnZScsXG4gICAgICAnXHUyMDIyIFByb3RlaW5zIChQb2x5cGVwdGlkZSk6IDNcdTIwMTM0XHUwMEQ3IEFtaW5vIEFjaWRzIFx1MjE5MiBNdXNjbGUgJiBFbnp5bWVzJyxcbiAgICAgICdcdTIwMjIgTnVjbGVpYyBBY2lkcyAoRE5BL1JOQSk6IDNcdTIwMTM0XHUwMEQ3IE51Y2xlb3RpZGVzIFx1MjE5MiBHZW5ldGljIEJsdWVwcmludCcsXG4gICAgICAnXHUyMDIyIERlaHlkcmF0aW9uIFN5bnRoZXNpcyAoLUhcdTIwODJPKTogUmVtb3ZlcyB3YXRlciB0byBib25kIG1vbm9tZXJzIScsXG4gICAgICAnXHUyMDIyIEh5ZHJvbHlzaXMgKCtIXHUyMDgyTyk6IEFkZHMgd2F0ZXIgdG8gc3BsaXQgcG9seW1lcnMgaW50byBtb25vbWVycyEnLFxuICAgIF0uam9pbignXFxuJyk7XG5cbiAgICBjb25zdCBib2R5ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KG0udyAvIDIgLSBjdyAvIDIgKyAyNCwgbS5oIC8gMiAtIGNoIC8gMiArIDY0LCBib2R5TGluZXMsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnIzMzNDE1NScsXG4gICAgICAgIGxpbmVTcGFjaW5nOiBjb21wYWN0ID8gNiA6IDEwLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogY3cgLSA0OCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICBjb25zdCBjbG9zZVR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChtLncgLyAyLCBtLmggLyAyICsgY2ggLyAyIC0gMjQsICdUQVAgQU5ZV0hFUkUgVE8gUkVTVU1FJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnIzAyODRjNycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5oZWxwTW9kYWxMYXllci5hZGQoW292ZXJsYXksIHBhbmVsLCB0aXRsZSwgYm9keSwgY2xvc2VUeHRdKTtcbiAgfVxuXG4gIC8vIC0tLSBTSU1VTEFUSU9OIFNURVAgJiBVUERBVEUgLS0tXG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5lbmRpbmcgfHwgdGhpcy5oZWxwT3BlbikgcmV0dXJuO1xuXG4gICAgdGhpcy5wdWxzZUNsb2NrICs9IGR0O1xuICAgIHRoaXMudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMudGltZVJlbWFpbmluZyAtIGR0KTtcblxuICAgIC8vIEFtYmllbnQgYnViYmxpbmcgYmVha2VyIHBhcnRpY2xlc1xuICAgIHRoaXMuYnViYmxlVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuYnViYmxlVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5idWJibGVUaW1lciA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxLjEsIDIuMik7XG4gICAgICBpZiAodGhpcy5iZWFrZXJTcHJpdGUgJiYgdGhpcy5iZWFrZXJTcHJpdGUuYWN0aXZlKSB7XG4gICAgICAgIGNvbnN0IGJ4ID0gdGhpcy5iZWFrZXJTcHJpdGUueCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTE0LCAxNCk7XG4gICAgICAgIGNvbnN0IGJ5ID0gdGhpcy5iZWFrZXJTcHJpdGUueSArIFBoYXNlci5NYXRoLkJldHdlZW4oLTgsIDYpO1xuICAgICAgICBjb25zdCBidWIgPSB0aGlzLmFkZC5jaXJjbGUoXG4gICAgICAgICAgYngsXG4gICAgICAgICAgYnksXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigzLCA2KSxcbiAgICAgICAgICAweDY3ZThmOSxcbiAgICAgICAgICAwLjg1LFxuICAgICAgICApO1xuICAgICAgICB0aGlzLmZ4TGF5ZXIuYWRkKGJ1Yik7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogYnViLFxuICAgICAgICAgIHk6IGJ5IC0gMzQsXG4gICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgc2NhbGU6IDEuNCxcbiAgICAgICAgICBkdXJhdGlvbjogNzUwLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGJ1Yi5kZXN0cm95KCksXG4gICAgICAgIH0pO1xuICAgICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuMzUpIGF1ZGlvLnBsYXlCdWJibGUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBPcmRlciBzcGF3bmluZ1xuICAgIHRoaXMub3JkZXJTcGF3bkNvb2xkb3duIC09IGR0O1xuICAgIGlmICh0aGlzLm9yZGVycy5sZW5ndGggPCAzICYmIHRoaXMub3JkZXJTcGF3bkNvb2xkb3duIDw9IDApIHtcbiAgICAgIHRoaXMuc3Bhd25PcmRlcihmYWxzZSk7XG4gICAgICB0aGlzLm9yZGVyU3Bhd25Db29sZG93biA9IE1hdGgubWF4KDQuNSwgOS41IC0gdGhpcy53YXZlICogMC45KTtcbiAgICB9XG5cbiAgICAvLyBUaWNrIG9yZGVyIHBhdGllbmNlXG4gICAgbGV0IGFueVVyZ2VudCA9IGZhbHNlO1xuICAgIGNvbnN0IGV4cGlyZWQ6IEFjdGl2ZU9yZGVyW10gPSBbXTtcbiAgICBmb3IgKGNvbnN0IG9yZGVyIG9mIHRoaXMub3JkZXJzKSB7XG4gICAgICBvcmRlci5wYXRpZW5jZSAtPSBkdDtcbiAgICAgIGlmIChvcmRlci5wYXRpZW5jZSAvIG9yZGVyLm1heFBhdGllbmNlIDwgMC4yNSkgYW55VXJnZW50ID0gdHJ1ZTtcbiAgICAgIGlmIChvcmRlci5wYXRpZW5jZSA8PSAwKSB7XG4gICAgICAgIGV4cGlyZWQucHVzaChvcmRlcik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGV4cGlyZWQubGVuZ3RoID4gMCkge1xuICAgICAgZm9yIChjb25zdCBleHAgb2YgZXhwaXJlZCkge1xuICAgICAgICB0aGlzLm9yZGVycyA9IHRoaXMub3JkZXJzLmZpbHRlcigobykgPT4gby51aWQgIT09IGV4cC51aWQpO1xuICAgICAgICB0aGlzLm9yZGVyc01pc3NlZCsrO1xuICAgICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgICB0aGlzLmNvbWJvID0gMDtcbiAgICAgICAgYXVkaW8ucGxheUZpenpFcnJvcigpO1xuICAgICAgICB0aGlzLnNwYXduRml6ekVmZmVjdChcbiAgICAgICAgICB0aGlzLmxheW91dE1ldHJpY3MudyAvIDIsXG4gICAgICAgICAgdGhpcy5sYXlvdXRNZXRyaWNzLnJhaWxZICsgNjAsXG4gICAgICAgICAgYCR7ZXhwLnJlY2lwZS5jdXN0b21lck5hbWV9IGxlZnQgaHVuZ3J5IWAsXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICB0aGlzLnN5bmNIeWRyb2x5c2lzU3RhdGlvbigpO1xuICAgICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgICB0aGlzLmZpbmlzaFNoaWZ0KCdraXRjaGVuX292ZXJsb2FkJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSdXNoIGF1ZGlvIGludGVuc2l0eVxuICAgIGNvbnN0IHJ1c2hBY3RpdmUgPSBhbnlVcmdlbnQgfHwgdGhpcy5hY3RpdmVFdmVudCA9PT0gJ3JvZ3VlX21vbGVjdWxlcyc7XG4gICAgYXVkaW8uc2V0UnVzaE1vZGUocnVzaEFjdGl2ZSk7XG4gICAgaWYgKGFueVVyZ2VudCkge1xuICAgICAgdGhpcy5ydXNoVGlja1RpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMucnVzaFRpY2tUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucnVzaFRpY2tUaW1lciA9IDEuMTtcbiAgICAgICAgYXVkaW8ucGxheVJ1c2hUaWNrKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU2hpZnQgRXZlbnRzIHNjaGVkdWxlclxuICAgIGlmICh0aGlzLmFjdGl2ZUV2ZW50ICE9PSAnbm9uZScpIHtcbiAgICAgIHRoaXMuZXZlbnRUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmFjdGl2ZUV2ZW50ID09PSAncm9ndWVfbW9sZWN1bGVzJykge1xuICAgICAgICB0aGlzLnJvZ3VlU3Bhd25UaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMucm9ndWVTcGF3blRpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnJvZ3VlU3Bhd25UaW1lciA9IDIuNjtcbiAgICAgICAgICB0aGlzLnNwYXduUm9ndWVNb2xlY3VsZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5ldmVudFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5hY3RpdmVFdmVudCA9ICdub25lJztcbiAgICAgICAgdGhpcy5uZXh0RXZlbnRDb29sZG93biA9IDE5O1xuICAgICAgICB0aGlzLmJ1aWxkTW9ub21lclRyYXlzKCk7XG4gICAgICAgIHRoaXMuZHJhd1N0YXRpb25GcmFtZXMoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMudXBkYXRlRXZlbnRCYW5uZXJWaXN1YWwoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5uZXh0RXZlbnRDb29sZG93biAtPSBkdDtcbiAgICAgIGlmICh0aGlzLm5leHRFdmVudENvb2xkb3duIDw9IDAgJiYgdGhpcy50aW1lUmVtYWluaW5nID4gMTQpIHtcbiAgICAgICAgY29uc3QgZXZlbnRzOiBTaGlmdEV2ZW50VHlwZVtdID0gW1xuICAgICAgICAgICdudWNsZW90aWRlX3J1c2gnLFxuICAgICAgICAgICdlbnp5bWVfY2F0YWx5c3QnLFxuICAgICAgICAgICdyb2d1ZV9tb2xlY3VsZXMnLFxuICAgICAgICBdO1xuICAgICAgICBjb25zdCBjaG9zZW4gPSBldmVudHNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogZXZlbnRzLmxlbmd0aCldO1xuICAgICAgICB0aGlzLnN0YXJ0U2hpZnRFdmVudChjaG9zZW4pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBSb2d1ZSBNb2xlY3VsZXNcbiAgICBjb25zdCBtYXRDZW50ZXIgPSB7XG4gICAgICB4OiB0aGlzLmxheW91dE1ldHJpY3MubWF0UmVjdC5jZW50ZXJYLFxuICAgICAgeTogdGhpcy5sYXlvdXRNZXRyaWNzLm1hdFJlY3QuY2VudGVyWSxcbiAgICB9O1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJvZ3Vlcykge1xuICAgICAgaWYgKCFyLmFsaXZlIHx8ICFyLnNwcml0ZS5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgci5zcHJpdGUueCArPSByLnZ4ICogZHQ7XG4gICAgICByLnNwcml0ZS55ICs9IHIudnkgKiBkdDtcbiAgICAgIHIuc3ByaXRlLnJvdGF0aW9uICs9IHIucm90U3BlZWQgKiBkdDtcblxuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oXG4gICAgICAgIHIuc3ByaXRlLngsXG4gICAgICAgIHIuc3ByaXRlLnksXG4gICAgICAgIG1hdENlbnRlci54LFxuICAgICAgICBtYXRDZW50ZXIueSxcbiAgICAgICk7XG4gICAgICBpZiAoZGlzdCA8IDQ4KSB7XG4gICAgICAgIHIuYWxpdmUgPSBmYWxzZTtcbiAgICAgICAgYXVkaW8ucGxheUZpenpFcnJvcigpO1xuICAgICAgICBpZiAodGhpcy5tYXRNb25vbWVycy5sZW5ndGggPiAwICYmICF0aGlzLm1hdEJvbmRlZCkge1xuICAgICAgICAgIHRoaXMubWF0TW9ub21lcnMucG9wKCk7XG4gICAgICAgICAgdGhpcy5yZWRyYXdNYXRQaWVjZXMoKTtcbiAgICAgICAgICB0aGlzLnVwZGF0ZUFjdGlvbkJ1dHRvbnMoKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNwYXduRml6ekVmZmVjdChcbiAgICAgICAgICBtYXRDZW50ZXIueCxcbiAgICAgICAgICBtYXRDZW50ZXIueSxcbiAgICAgICAgICAnUk9HVUUgUkFESUNBTCBISVQgTUFUIScsXG4gICAgICAgICk7XG4gICAgICAgIHIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5yb2d1ZXMgPSB0aGlzLnJvZ3Vlcy5maWx0ZXIoKHIpID0+IHIuYWxpdmUpO1xuXG4gICAgLy8gU3VidGxlIGJ1dHRvbiBwdWxzZSB3aGVuIHJlYWR5XG4gICAgaWYgKHRoaXMuY2FuRGVoeWRyYXRlKCkpIHtcbiAgICAgIGNvbnN0IHMgPSAxICsgTWF0aC5zaW4odGhpcy5wdWxzZUNsb2NrICogNikgKiAwLjAzNTtcbiAgICAgIHRoaXMuZGVoeWRyYXRlQnRuLnNldFNjYWxlKHMpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRlaHlkcmF0ZUJ0bi5zZXRTY2FsZSgxKTtcbiAgICB9XG5cbiAgICAvLyBSZWZyZXNoIHRpY2tldCBwYXRpZW5jZSBiYXJzICYgSFVEXG4gICAgdGhpcy5yZWRyYXdPcmRlclJhaWwoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG5cbiAgICBpZiAodGhpcy50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgIHRoaXMuZmluaXNoU2hpZnQoJ3NoaWZ0X2NvbXBsZXRlJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoU2hpZnQocmVhc29uOiAnc2hpZnRfY29tcGxldGUnIHwgJ2tpdGNoZW5fb3ZlcmxvYWQnKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZW5kaW5nKSByZXR1cm47XG4gICAgdGhpcy5lbmRpbmcgPSB0cnVlO1xuICAgIGF1ZGlvLnNldFJ1c2hNb2RlKGZhbHNlKTtcblxuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHNhdmVCZXN0U2NvcmUodGhpcy5iZXN0U2NvcmUpO1xuICAgIH1cblxuICAgIGNvbnN0IHN1bW1hcnk6IFJ1blN1bW1hcnkgPSB7XG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICBvcmRlcnNTZXJ2ZWQ6IHRoaXMub3JkZXJzU2VydmVkLFxuICAgICAgb3JkZXJzTWlzc2VkOiB0aGlzLm9yZGVyc01pc3NlZCxcbiAgICAgIG1heENvbWJvOiB0aGlzLm1heENvbWJvLFxuICAgICAgZGVoeWRyYXRpb25zOiB0aGlzLmRlaHlkcmF0aW9ucyxcbiAgICAgIGh5ZHJvbHlzZXM6IHRoaXMuaHlkcm9seXNlcyxcbiAgICAgIHJvZ3Vlc0NsZWFyZWQ6IHRoaXMucm9ndWVzQ2xlYXJlZCxcbiAgICAgIHdhdmVSZWFjaGVkOiB0aGlzLndhdmUsXG4gICAgICByZWFzb24sXG4gICAgfTtcblxuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhbWVPdmVyU2NlbmUnLCBzdW1tYXJ5KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogJ3BsYXlpbmcnLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIGNvbWJvOiB0aGlzLmNvbWJvLFxuICAgICAgd2F2ZTogdGhpcy53YXZlLFxuICAgICAgdGltZVJlbWFpbmluZzogTWF0aC5yb3VuZCh0aGlzLnRpbWVSZW1haW5pbmcgKiAxMCkgLyAxMCxcbiAgICAgIGFjdGl2ZUV2ZW50OiB0aGlzLmFjdGl2ZUV2ZW50LFxuICAgICAgYWN0aXZlT3JkZXJDb3VudDogdGhpcy5vcmRlcnMubGVuZ3RoLFxuICAgICAgbWF0TW9ub21lckNvdW50OiB0aGlzLm1hdE1vbm9tZXJzLmxlbmd0aCxcbiAgICAgIG1hdEJvbmRlZDogdGhpcy5tYXRCb25kZWQsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmxheW91dE1ldHJpY3M/Lm1hdFJlY3QuY2VudGVyWCA/PyAwKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmxheW91dE1ldHJpY3M/Lm1hdFJlY3QuY2VudGVyWSA/PyAwKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBDdXN0b21lckFyY2hldHlwZSxcbiAgTWFjcm9UeXBlLFxuICBNb25vbWVyVHlwZSxcbiAgUmVjaXBlU3BlYyxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgTW9ub21lck1ldGEge1xuICB0eXBlOiBNb25vbWVyVHlwZTtcbiAgbGFiZWw6IHN0cmluZztcbiAgc2hvcnRMYWJlbDogc3RyaW5nO1xuICBzdWJMYWJlbDogc3RyaW5nO1xuICB0ZXh0dXJlS2V5OiBzdHJpbmc7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGhleDogc3RyaW5nO1xuICBtYWNyb1R5cGU6IE1hY3JvVHlwZTtcbn1cblxuZXhwb3J0IGNvbnN0IE1PTk9NRVJfTElTVDogTW9ub21lck1ldGFbXSA9IFtcbiAge1xuICAgIHR5cGU6ICdnbHVjb3NlJyxcbiAgICBsYWJlbDogJ0dsdWNvc2UnLFxuICAgIHNob3J0TGFiZWw6ICdHbHVjb3NlJyxcbiAgICBzdWJMYWJlbDogJ01vbm9zYWNjaGFyaWRlJyxcbiAgICB0ZXh0dXJlS2V5OiAnbW9ub21lcl9nbHVjb3NlJyxcbiAgICBjb2xvcjogMHhmNWIzMjQsXG4gICAgaGV4OiAnI2Y1YjMyNCcsXG4gICAgbWFjcm9UeXBlOiAnY2FyYm9oeWRyYXRlJyxcbiAgfSxcbiAge1xuICAgIHR5cGU6ICdnbHljZXJvbCcsXG4gICAgbGFiZWw6ICdHbHljZXJvbCcsXG4gICAgc2hvcnRMYWJlbDogJ0dseWNlcm9sJyxcbiAgICBzdWJMYWJlbDogJ0xpcGlkIEJhY2tib25lJyxcbiAgICB0ZXh0dXJlS2V5OiAnbW9ub21lcl9nbHljZXJvbCcsXG4gICAgY29sb3I6IDB4MmVjNGI2LFxuICAgIGhleDogJyMyZWM0YjYnLFxuICAgIG1hY3JvVHlwZTogJ2xpcGlkJyxcbiAgfSxcbiAge1xuICAgIHR5cGU6ICdmYXR0eV9hY2lkJyxcbiAgICBsYWJlbDogJ0ZhdHR5IEFjaWQnLFxuICAgIHNob3J0TGFiZWw6ICdGYXR0eSBBY2lkJyxcbiAgICBzdWJMYWJlbDogJ0h5ZHJvY2FyYm9uIFRhaWwnLFxuICAgIHRleHR1cmVLZXk6ICdtb25vbWVyX2ZhdHR5X2FjaWQnLFxuICAgIGNvbG9yOiAweGZmN2IzZCxcbiAgICBoZXg6ICcjZmY3YjNkJyxcbiAgICBtYWNyb1R5cGU6ICdsaXBpZCcsXG4gIH0sXG4gIHtcbiAgICB0eXBlOiAnYW1pbm8nLFxuICAgIGxhYmVsOiAnQW1pbm8gQWNpZCcsXG4gICAgc2hvcnRMYWJlbDogJ0FtaW5vIEFjaWQnLFxuICAgIHN1YkxhYmVsOiAnUHJvdGVpbiBCbG9jaycsXG4gICAgdGV4dHVyZUtleTogJ21vbm9tZXJfYW1pbm8nLFxuICAgIGNvbG9yOiAweDIyYzU1ZSxcbiAgICBoZXg6ICcjMjJjNTVlJyxcbiAgICBtYWNyb1R5cGU6ICdwcm90ZWluJyxcbiAgfSxcbiAge1xuICAgIHR5cGU6ICdudWNsZW90aWRlJyxcbiAgICBsYWJlbDogJ051Y2xlb3RpZGUnLFxuICAgIHNob3J0TGFiZWw6ICdOdWNsZW90aWRlJyxcbiAgICBzdWJMYWJlbDogJ0ROQSAvIFJOQSBVbml0JyxcbiAgICB0ZXh0dXJlS2V5OiAnbW9ub21lcl9udWNsZW90aWRlJyxcbiAgICBjb2xvcjogMHg5YjVkZTUsXG4gICAgaGV4OiAnIzliNWRlNScsXG4gICAgbWFjcm9UeXBlOiAnbnVjbGVpY19hY2lkJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBNT05PTUVSX01FVEE6IFJlY29yZDxNb25vbWVyVHlwZSwgTW9ub21lck1ldGE+ID0ge1xuICBnbHVjb3NlOiBNT05PTUVSX0xJU1RbMF0sXG4gIGdseWNlcm9sOiBNT05PTUVSX0xJU1RbMV0sXG4gIGZhdHR5X2FjaWQ6IE1PTk9NRVJfTElTVFsyXSxcbiAgYW1pbm86IE1PTk9NRVJfTElTVFszXSxcbiAgbnVjbGVvdGlkZTogTU9OT01FUl9MSVNUWzRdLFxufTtcblxuZXhwb3J0IGNvbnN0IENVU1RPTUVSX1RFWFRVUkU6IFJlY29yZDxDdXN0b21lckFyY2hldHlwZSwgc3RyaW5nPiA9IHtcbiAgcnVubmVyOiAnY3VzdG9tZXJfcnVubmVyJyxcbiAgYmVhcjogJ2N1c3RvbWVyX2JlYXInLFxuICBtdXNjbGU6ICdjdXN0b21lcl9tdXNjbGUnLFxuICBjZWxsOiAnY3VzdG9tZXJfY2VsbCcsXG59O1xuXG5leHBvcnQgY29uc3QgUkVDSVBFUzogUmVjaXBlU3BlY1tdID0gW1xuICAvLyBDYXJib2h5ZHJhdGVzIChEZWh5ZHJhdGlvbiBTeW50aGVzaXMpXG4gIHtcbiAgICBpZDogJ3N0YXJjaF8zJyxcbiAgICB0aXRsZTogJ1N0YXJjaCBUcmlvJyxcbiAgICBzaG9ydExhYmVsOiAnM1x1MDBENyBHbHVjb3NlJyxcbiAgICBiaW9UYWc6ICdGYXN0IEVuZXJneSBDYXJiJyxcbiAgICBtYWNyb1R5cGU6ICdjYXJib2h5ZHJhdGUnLFxuICAgIHJlYWN0aW9uOiAnZGVoeWRyYXRpb24nLFxuICAgIGN1c3RvbWVyOiAncnVubmVyJyxcbiAgICBjdXN0b21lck5hbWU6ICdNYXJhdGhvbiBSdW5uZXInLFxuICAgIHJlcXVpcmVkTW9ub21lcnM6IFsnZ2x1Y29zZScsICdnbHVjb3NlJywgJ2dsdWNvc2UnXSxcbiAgICBiYXNlUG9pbnRzOiAxNDAsXG4gICAgcGF0aWVuY2VTZWM6IDM2LFxuICAgIG1pbldhdmU6IDEsXG4gICAgYWNjZW50Q29sb3I6IDB4ZjU5ZTBiLFxuICAgIGFjY2VudEhleDogJyNmNTllMGInLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnbHljb2dlbl80JyxcbiAgICB0aXRsZTogJ0dseWNvZ2VuIEJvb3N0JyxcbiAgICBzaG9ydExhYmVsOiAnNFx1MDBENyBHbHVjb3NlJyxcbiAgICBiaW9UYWc6ICdTcHJpbnQgQ2FyYiBSZXNlcnZlJyxcbiAgICBtYWNyb1R5cGU6ICdjYXJib2h5ZHJhdGUnLFxuICAgIHJlYWN0aW9uOiAnZGVoeWRyYXRpb24nLFxuICAgIGN1c3RvbWVyOiAncnVubmVyJyxcbiAgICBjdXN0b21lck5hbWU6ICdNYXJhdGhvbiBSdW5uZXInLFxuICAgIHJlcXVpcmVkTW9ub21lcnM6IFsnZ2x1Y29zZScsICdnbHVjb3NlJywgJ2dsdWNvc2UnLCAnZ2x1Y29zZSddLFxuICAgIGJhc2VQb2ludHM6IDE4NSxcbiAgICBwYXRpZW5jZVNlYzogNDAsXG4gICAgbWluV2F2ZTogMixcbiAgICBhY2NlbnRDb2xvcjogMHhmNTllMGIsXG4gICAgYWNjZW50SGV4OiAnI2Y1OWUwYicsXG4gIH0sXG4gIC8vIExpcGlkcyAoRGVoeWRyYXRpb24gU3ludGhlc2lzKVxuICB7XG4gICAgaWQ6ICdkaWdseWNlcmlkZScsXG4gICAgdGl0bGU6ICdMaWdodCBMaXBpZCcsXG4gICAgc2hvcnRMYWJlbDogJzEgR2x5YyArIDIgRkEnLFxuICAgIGJpb1RhZzogJ0xpcGlkIFN0b3JhZ2UnLFxuICAgIG1hY3JvVHlwZTogJ2xpcGlkJyxcbiAgICByZWFjdGlvbjogJ2RlaHlkcmF0aW9uJyxcbiAgICBjdXN0b21lcjogJ2JlYXInLFxuICAgIGN1c3RvbWVyTmFtZTogJ0hpYmVybmF0aW5nIEJlYXInLFxuICAgIHJlcXVpcmVkTW9ub21lcnM6IFsnZ2x5Y2Vyb2wnLCAnZmF0dHlfYWNpZCcsICdmYXR0eV9hY2lkJ10sXG4gICAgYmFzZVBvaW50czogMTU1LFxuICAgIHBhdGllbmNlU2VjOiAzOCxcbiAgICBtaW5XYXZlOiAxLFxuICAgIGFjY2VudENvbG9yOiAweDBlYTVhNCxcbiAgICBhY2NlbnRIZXg6ICcjMGVhNWE0JyxcbiAgfSxcbiAge1xuICAgIGlkOiAndHJpZ2x5Y2VyaWRlJyxcbiAgICB0aXRsZTogJ1RyaWdseWNlcmlkZScsXG4gICAgc2hvcnRMYWJlbDogJzEgR2x5YyArIDMgRkEnLFxuICAgIGJpb1RhZzogJ0xvbmctVGVybSBMaXBpZCcsXG4gICAgbWFjcm9UeXBlOiAnbGlwaWQnLFxuICAgIHJlYWN0aW9uOiAnZGVoeWRyYXRpb24nLFxuICAgIGN1c3RvbWVyOiAnYmVhcicsXG4gICAgY3VzdG9tZXJOYW1lOiAnSGliZXJuYXRpbmcgQmVhcicsXG4gICAgcmVxdWlyZWRNb25vbWVyczogWydnbHljZXJvbCcsICdmYXR0eV9hY2lkJywgJ2ZhdHR5X2FjaWQnLCAnZmF0dHlfYWNpZCddLFxuICAgIGJhc2VQb2ludHM6IDIxMCxcbiAgICBwYXRpZW5jZVNlYzogNDIsXG4gICAgbWluV2F2ZTogMSxcbiAgICBhY2NlbnRDb2xvcjogMHgwZWE1YTQsXG4gICAgYWNjZW50SGV4OiAnIzBlYTVhNCcsXG4gIH0sXG4gIC8vIFByb3RlaW5zIChEZWh5ZHJhdGlvbiBTeW50aGVzaXMpXG4gIHtcbiAgICBpZDogJ3RyaXBlcHRpZGUnLFxuICAgIHRpdGxlOiAnTXVzY2xlIFBlcHRpZGUnLFxuICAgIHNob3J0TGFiZWw6ICczXHUwMEQ3IEFtaW5vIEFjaWQnLFxuICAgIGJpb1RhZzogJ1N0cnVjdHVyYWwgUHJvdGVpbicsXG4gICAgbWFjcm9UeXBlOiAncHJvdGVpbicsXG4gICAgcmVhY3Rpb246ICdkZWh5ZHJhdGlvbicsXG4gICAgY3VzdG9tZXI6ICdtdXNjbGUnLFxuICAgIGN1c3RvbWVyTmFtZTogJ0dyb3dpbmcgTXVzY2xlJyxcbiAgICByZXF1aXJlZE1vbm9tZXJzOiBbJ2FtaW5vJywgJ2FtaW5vJywgJ2FtaW5vJ10sXG4gICAgYmFzZVBvaW50czogMTUwLFxuICAgIHBhdGllbmNlU2VjOiAzNixcbiAgICBtaW5XYXZlOiAxLFxuICAgIGFjY2VudENvbG9yOiAweDE2YTM0YSxcbiAgICBhY2NlbnRIZXg6ICcjMTZhMzRhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncG9seXBlcHRpZGVfNCcsXG4gICAgdGl0bGU6ICdFbnp5bWUgUmliYm9uJyxcbiAgICBzaG9ydExhYmVsOiAnNFx1MDBENyBBbWlubyBBY2lkJyxcbiAgICBiaW9UYWc6ICdFbnp5bWF0aWMgUHJvdGVpbicsXG4gICAgbWFjcm9UeXBlOiAncHJvdGVpbicsXG4gICAgcmVhY3Rpb246ICdkZWh5ZHJhdGlvbicsXG4gICAgY3VzdG9tZXI6ICdtdXNjbGUnLFxuICAgIGN1c3RvbWVyTmFtZTogJ0dyb3dpbmcgTXVzY2xlJyxcbiAgICByZXF1aXJlZE1vbm9tZXJzOiBbJ2FtaW5vJywgJ2FtaW5vJywgJ2FtaW5vJywgJ2FtaW5vJ10sXG4gICAgYmFzZVBvaW50czogMTk1LFxuICAgIHBhdGllbmNlU2VjOiA0MCxcbiAgICBtaW5XYXZlOiAyLFxuICAgIGFjY2VudENvbG9yOiAweDE2YTM0YSxcbiAgICBhY2NlbnRIZXg6ICcjMTZhMzRhJyxcbiAgfSxcbiAgLy8gTnVjbGVpYyBBY2lkcyAoRGVoeWRyYXRpb24gU3ludGhlc2lzKVxuICB7XG4gICAgaWQ6ICdybmFfc3RyYW5kXzMnLFxuICAgIHRpdGxlOiAnUk5BIFN0cmFuZCcsXG4gICAgc2hvcnRMYWJlbDogJzNcdTAwRDcgTnVjbGVvdGlkZScsXG4gICAgYmlvVGFnOiAnTnVjbGVpYyBCbHVlcHJpbnQnLFxuICAgIG1hY3JvVHlwZTogJ251Y2xlaWNfYWNpZCcsXG4gICAgcmVhY3Rpb246ICdkZWh5ZHJhdGlvbicsXG4gICAgY3VzdG9tZXI6ICdjZWxsJyxcbiAgICBjdXN0b21lck5hbWU6ICdEaXZpZGluZyBDZWxsJyxcbiAgICByZXF1aXJlZE1vbm9tZXJzOiBbJ251Y2xlb3RpZGUnLCAnbnVjbGVvdGlkZScsICdudWNsZW90aWRlJ10sXG4gICAgYmFzZVBvaW50czogMTY1LFxuICAgIHBhdGllbmNlU2VjOiAzNixcbiAgICBtaW5XYXZlOiAxLFxuICAgIGFjY2VudENvbG9yOiAweDhiNWNmNixcbiAgICBhY2NlbnRIZXg6ICcjOGI1Y2Y2JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZG5hX3N0cmFuZF80JyxcbiAgICB0aXRsZTogJ0ROQSBQcmltZXInLFxuICAgIHNob3J0TGFiZWw6ICc0XHUwMEQ3IE51Y2xlb3RpZGUnLFxuICAgIGJpb1RhZzogJ0dlbmV0aWMgUG9seW1lcicsXG4gICAgbWFjcm9UeXBlOiAnbnVjbGVpY19hY2lkJyxcbiAgICByZWFjdGlvbjogJ2RlaHlkcmF0aW9uJyxcbiAgICBjdXN0b21lcjogJ2NlbGwnLFxuICAgIGN1c3RvbWVyTmFtZTogJ0RpdmlkaW5nIENlbGwnLFxuICAgIHJlcXVpcmVkTW9ub21lcnM6IFsnbnVjbGVvdGlkZScsICdudWNsZW90aWRlJywgJ251Y2xlb3RpZGUnLCAnbnVjbGVvdGlkZSddLFxuICAgIGJhc2VQb2ludHM6IDIyMCxcbiAgICBwYXRpZW5jZVNlYzogNDIsXG4gICAgbWluV2F2ZTogMixcbiAgICBhY2NlbnRDb2xvcjogMHg4YjVjZjYsXG4gICAgYWNjZW50SGV4OiAnIzhiNWNmNicsXG4gIH0sXG4gIC8vIEh5ZHJvbHlzaXMgT3JkZXJzIChCcmVhayBwb2x5bWVyICtIMk8gZm9yIGltbWVkaWF0ZSBtb25vbWVycyEpXG4gIHtcbiAgICBpZDogJ2h5ZHJvX2dsdWNvc2UnLFxuICAgIHRpdGxlOiAnSW5zdGFudCBHbHVjb3NlJyxcbiAgICBzaG9ydExhYmVsOiAnU3BsaXQgU3RhcmNoICgrSFx1MjA4Mk8pJyxcbiAgICBiaW9UYWc6ICdIeWRyb2x5c2lzIEZ1ZWwnLFxuICAgIG1hY3JvVHlwZTogJ2NhcmJvaHlkcmF0ZScsXG4gICAgcmVhY3Rpb246ICdoeWRyb2x5c2lzJyxcbiAgICBjdXN0b21lcjogJ3J1bm5lcicsXG4gICAgY3VzdG9tZXJOYW1lOiAnU3ByaW50IFJ1bm5lcicsXG4gICAgcmVxdWlyZWRNb25vbWVyczogWydnbHVjb3NlJywgJ2dsdWNvc2UnLCAnZ2x1Y29zZSddLFxuICAgIGJhc2VQb2ludHM6IDE2MCxcbiAgICBwYXRpZW5jZVNlYzogMzQsXG4gICAgbWluV2F2ZTogMSxcbiAgICBhY2NlbnRDb2xvcjogMHgwMjg0YzcsXG4gICAgYWNjZW50SGV4OiAnIzAyODRjNycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2h5ZHJvX2FtaW5vJyxcbiAgICB0aXRsZTogJ0ZyZWUgQW1pbm9zJyxcbiAgICBzaG9ydExhYmVsOiAnU3BsaXQgUGVwdGlkZSAoK0hcdTIwODJPKScsXG4gICAgYmlvVGFnOiAnSHlkcm9seXNpcyBSZXBhaXInLFxuICAgIG1hY3JvVHlwZTogJ3Byb3RlaW4nLFxuICAgIHJlYWN0aW9uOiAnaHlkcm9seXNpcycsXG4gICAgY3VzdG9tZXI6ICdtdXNjbGUnLFxuICAgIGN1c3RvbWVyTmFtZTogJ1JlY292ZXJpbmcgTXVzY2xlJyxcbiAgICByZXF1aXJlZE1vbm9tZXJzOiBbJ2FtaW5vJywgJ2FtaW5vJywgJ2FtaW5vJ10sXG4gICAgYmFzZVBvaW50czogMTcwLFxuICAgIHBhdGllbmNlU2VjOiAzNCxcbiAgICBtaW5XYXZlOiAyLFxuICAgIGFjY2VudENvbG9yOiAweDAyODRjNyxcbiAgICBhY2NlbnRIZXg6ICcjMDI4NGM3JyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBGVU5OWV9NSVNUQUtFX1FVSVBTOiBSZWNvcmQ8Q3VzdG9tZXJBcmNoZXR5cGUsIHN0cmluZ1tdPiA9IHtcbiAgcnVubmVyOiBbXG4gICAgJ1RvbyBncmVhc3kgZm9yIGEgbWFyYXRob24hJyxcbiAgICAnSSBuZWVkIHF1aWNrIGNhcmJzLCBjaGVmIScsXG4gICAgJ015IGxlZ3MgbmVlZCBnbHVjb3NlIG5vdyEnLFxuICBdLFxuICBiZWFyOiBbXG4gICAgJ05vdCBlbm91Z2ggZmF0IGZvciB3aW50ZXIhJyxcbiAgICAnQnJyci4uLiB3aGVyZSBhcmUgbXkgbGlwaWRzPycsXG4gICAgJ1RoYXQgd29uXHUyMDE5dCBsYXN0IHRpbGwgc3ByaW5nIScsXG4gIF0sXG4gIG11c2NsZTogW1xuICAgICdNeSByaWJvc29tZXMgYXJlIGNvbmZ1c2VkIScsXG4gICAgJ05vIHBlcHRpZGUgYm9uZHMsIG5vIGdhaW5zIScsXG4gICAgJ1doZXJlIGFyZSBteSBhbWlubyBhY2lkcz8hJyxcbiAgXSxcbiAgY2VsbDogW1xuICAgICdNaXRvc2lzIGRlbGF5ZWQhIFdyb25nIHN0cmFuZCEnLFxuICAgICdOZWVkIG51Y2xlb3RpZGVzIHRvIGRpdmlkZSEnLFxuICAgICdNeSBudWNsZXVzIHJlamVjdHMgdGhpcyEnLFxuICBdLFxufTtcblxuZXhwb3J0IGNvbnN0IEhBUFBZX1FVSVBTOiBSZWNvcmQ8Q3VzdG9tZXJBcmNoZXR5cGUsIHN0cmluZ1tdPiA9IHtcbiAgcnVubmVyOiBbJ1B1cmUgQVRQIGVuZXJneSEnLCAnUmVhZHkgdG8gc3ByaW50IScsICdDYXJiLWxvYWRlZCEnXSxcbiAgYmVhcjogWydDb3p5IHdpbnRlciBmdWVsIScsICdQZWFrIHRyaWdseWNlcmlkZSEnLCAnVGltZSB0byBzbm9vemUhJ10sXG4gIG11c2NsZTogWydQZXB0aWRlIHBvd2VyIScsICdPcHRpbWFsIGZvbGRpbmchJywgJ0VuenltZS10YXN0aWMhJ10sXG4gIGNlbGw6IFsnUmVhZHkgZm9yIG1pdG9zaXMhJywgJ0NyaXNwIGJhc2UgcGFpcnMhJywgJ1JlcGxpY2F0aW9uIGdvISddLFxufTtcblxuLyoqIENoZWNrcyB3aGV0aGVyIGEgbGlzdCBvZiBtb25vbWVycyBvbiB0aGUgbWF0IG1hdGNoZXMgYSByZWNpcGUncyBleGFjdCBtb25vbWVyIGNvdW50cyAqL1xuZXhwb3J0IGZ1bmN0aW9uIG1hdGNoZXNNb25vbWVyQ291bnRzKFxuICBhY3R1YWw6IE1vbm9tZXJUeXBlW10sXG4gIHJlcXVpcmVkOiBNb25vbWVyVHlwZVtdLFxuKTogYm9vbGVhbiB7XG4gIGlmIChhY3R1YWwubGVuZ3RoICE9PSByZXF1aXJlZC5sZW5ndGgpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgY291bnRzID0gbmV3IE1hcDxNb25vbWVyVHlwZSwgbnVtYmVyPigpO1xuICBmb3IgKGNvbnN0IG0gb2YgcmVxdWlyZWQpIGNvdW50cy5zZXQobSwgKGNvdW50cy5nZXQobSkgPz8gMCkgKyAxKTtcbiAgZm9yIChjb25zdCBtIG9mIGFjdHVhbCkge1xuICAgIGNvbnN0IGMgPSBjb3VudHMuZ2V0KG0pID8/IDA7XG4gICAgaWYgKGMgPD0gMCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvdW50cy5zZXQobSwgYyAtIDEpO1xuICB9XG4gIHJldHVybiB0cnVlO1xufVxuXG4vKiogQ2hlY2tzIGlmIGFkZGluZyBhIGNhbmRpZGF0ZSBtb25vbWVyIHRvIGFuIGV4aXN0aW5nIG1hdCBjbHVzdGVyIGlzIGNoZW1pY2FsbHkgdmFsaWQgKi9cbmV4cG9ydCBmdW5jdGlvbiBpc0NvbXBhdGlibGVNb25vbWVyKFxuICBleGlzdGluZzogTW9ub21lclR5cGVbXSxcbiAgY2FuZGlkYXRlOiBNb25vbWVyVHlwZSxcbik6IHsgb2s6IGJvb2xlYW47IHJlYXNvbj86IHN0cmluZyB9IHtcbiAgaWYgKGV4aXN0aW5nLmxlbmd0aCA9PT0gMCkgcmV0dXJuIHsgb2s6IHRydWUgfTtcbiAgY29uc3QgZmlyc3RNYWNybyA9IE1PTk9NRVJfTUVUQVtleGlzdGluZ1swXV0ubWFjcm9UeXBlO1xuICBjb25zdCBjYW5kTWFjcm8gPSBNT05PTUVSX01FVEFbY2FuZGlkYXRlXS5tYWNyb1R5cGU7XG4gIGlmIChmaXJzdE1hY3JvICE9PSBjYW5kTWFjcm8pIHtcbiAgICByZXR1cm4ge1xuICAgICAgb2s6IGZhbHNlLFxuICAgICAgcmVhc29uOiBgQ2FuJ3QgYm9uZCAke01PTk9NRVJfTUVUQVtjYW5kaWRhdGVdLmxhYmVsfSB0byAke2ZpcnN0TWFjcm8ucmVwbGFjZSgnXycsICcgJyl9IWAsXG4gICAgfTtcbiAgfVxuICBpZiAoZmlyc3RNYWNybyA9PT0gJ2xpcGlkJykge1xuICAgIGNvbnN0IGdseWNlcm9sQ291bnQgPSBleGlzdGluZy5maWx0ZXIoKG0pID0+IG0gPT09ICdnbHljZXJvbCcpLmxlbmd0aDtcbiAgICBjb25zdCBmYUNvdW50ID0gZXhpc3RpbmcuZmlsdGVyKChtKSA9PiBtID09PSAnZmF0dHlfYWNpZCcpLmxlbmd0aDtcbiAgICBpZiAoY2FuZGlkYXRlID09PSAnZ2x5Y2Vyb2wnICYmIGdseWNlcm9sQ291bnQgPj0gMSkge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdPbmx5IDEgR2x5Y2Vyb2wgYmFja2JvbmUgcGVyIGxpcGlkIScgfTtcbiAgICB9XG4gICAgaWYgKGNhbmRpZGF0ZSA9PT0gJ2ZhdHR5X2FjaWQnICYmIGZhQ291bnQgPj0gMykge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdNYXggMyBGYXR0eSBBY2lkIHRhaWxzIHBlciB0cmlnbHljZXJpZGUhJyB9O1xuICAgIH1cbiAgICByZXR1cm4geyBvazogdHJ1ZSB9O1xuICB9XG4gIGlmIChleGlzdGluZy5sZW5ndGggPj0gNCkge1xuICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnUG9seW1lciBjaGFpbiBpcyBhbHJlYWR5IGZ1bGwgKDQgbW9ub21lcnMpIScgfTtcbiAgfVxuICByZXR1cm4geyBvazogdHJ1ZSB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGlja05leHRSZWNpcGUoXG4gIHdhdmU6IG51bWJlcixcbiAgbnVjbGVvdGlkZVJ1c2g6IGJvb2xlYW4sXG4gIGhhc0FjdGl2ZUh5ZHJvbHlzaXM6IGJvb2xlYW4sXG4pOiBSZWNpcGVTcGVjIHtcbiAgaWYgKG51Y2xlb3RpZGVSdXNoKSB7XG4gICAgY29uc3QgbnVjUmVjaXBlcyA9IFJFQ0lQRVMuZmlsdGVyKChyKSA9PiByLm1hY3JvVHlwZSA9PT0gJ251Y2xlaWNfYWNpZCcpO1xuICAgIHJldHVybiBudWNSZWNpcGVzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIG51Y1JlY2lwZXMubGVuZ3RoKV07XG4gIH1cbiAgbGV0IHBvb2wgPSBSRUNJUEVTLmZpbHRlcigocikgPT4gci5taW5XYXZlIDw9IHdhdmUpO1xuICAvLyBLZWVwIGF0IG1vc3Qgb25lIGh5ZHJvbHlzaXMgb3JkZXIgYWN0aXZlIGF0IGEgdGltZSBzbyB0aGUgaHlkcm9seXNpcyBzdGF0aW9uIHN0YXlzIGNsZWFuXG4gIGlmIChoYXNBY3RpdmVIeWRyb2x5c2lzKSB7XG4gICAgcG9vbCA9IHBvb2wuZmlsdGVyKChyKSA9PiByLnJlYWN0aW9uICE9PSAnaHlkcm9seXNpcycpO1xuICB9XG4gIHJldHVybiBwb29sW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHBvb2wubGVuZ3RoKV07XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IFJ1blN1bW1hcnkgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBHYW1lT3ZlclNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB1aVJvb3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHN1bW1hcnkhOiBSdW5TdW1tYXJ5O1xuICBwcml2YXRlIHJlc3RhcnRpbmcgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0dhbWVPdmVyU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdChkYXRhPzogUGFydGlhbDxSdW5TdW1tYXJ5Pik6IHZvaWQge1xuICAgIHRoaXMucmVzdGFydGluZyA9IGZhbHNlO1xuICAgIHRoaXMuc3VtbWFyeSA9IHtcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgYmVzdFNjb3JlOiAwLFxuICAgICAgb3JkZXJzU2VydmVkOiAwLFxuICAgICAgb3JkZXJzTWlzc2VkOiAwLFxuICAgICAgbWF4Q29tYm86IDAsXG4gICAgICBkZWh5ZHJhdGlvbnM6IDAsXG4gICAgICBoeWRyb2x5c2VzOiAwLFxuICAgICAgcm9ndWVzQ2xlYXJlZDogMCxcbiAgICAgIHdhdmVSZWFjaGVkOiAxLFxuICAgICAgcmVhc29uOiAnc2hpZnRfY29tcGxldGUnLFxuICAgICAgLi4uKGRhdGEgPz8ge30pLFxuICAgIH07XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGF1ZGlvLnNldFJ1c2hNb2RlKGZhbHNlKTtcblxuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gdGhpcy5zdW1tYXJ5LnNjb3JlO1xuICAgICAgd2luZG93LmdhbWUuc3RhcnRTaGlmdCA9ICgpID0+IHRoaXMuaGFuZGxlUmVzdGFydCgpO1xuICAgIH1cblxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIsICdsYWJfY291bnRlcicpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudWlSb290ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuXG4gICAgY29uc3Qgb25LZXkgPSAoKSA9PiB0aGlzLmhhbmRsZVJlc3RhcnQoKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsIG9uS2V5KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsIG9uS2V5KTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9mZigna2V5ZG93bi1TUEFDRScsIG9uS2V5KTtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9mZigna2V5ZG93bi1FTlRFUicsIG9uS2V5KTtcbiAgICB9KTtcblxuICAgIHRoaXMubGF5b3V0KHdpZHRoLCBoZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRSYW5rKHNjb3JlOiBudW1iZXIpOiB7IHRpdGxlOiBzdHJpbmc7IGNvbG9yOiBzdHJpbmcgfSB7XG4gICAgaWYgKHNjb3JlID49IDIyMDApIHJldHVybiB7IHRpdGxlOiAnTUFTVEVSIEVOWllNRSBDSEVGJywgY29sb3I6ICcjOGI1Y2Y2JyB9O1xuICAgIGlmIChzY29yZSA+PSAxNDAwKSByZXR1cm4geyB0aXRsZTogJ1BPTFlNRVIgUFJPJywgY29sb3I6ICcjMTZhMzRhJyB9O1xuICAgIGlmIChzY29yZSA+PSA3MDApIHJldHVybiB7IHRpdGxlOiAnQ0VMTFVMQVIgTlVUUklUSU9OSVNUJywgY29sb3I6ICcjMDI4NGM3JyB9O1xuICAgIHJldHVybiB7IHRpdGxlOiAnTEFCIEFQUFJFTlRJQ0UnLCBjb2xvcjogJyNkOTc3MDYnIH07XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVUkod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnVpUm9vdC5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgY29tcGFjdCA9IGhlaWdodCA8IDQ4MCB8fCB3aWR0aCA8IDc2MDtcbiAgICBjb25zdCBjeCA9IHdpZHRoIC8gMjtcbiAgICBjb25zdCBjeSA9IGhlaWdodCAvIDI7XG5cbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHdpZHRoIC0gNDAsIGNvbXBhY3QgPyA2MDAgOiA2NjApO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oaGVpZ2h0IC0gMjgsIGNvbXBhY3QgPyAzMzAgOiA0NTApO1xuXG4gICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBzaGFkb3cuZmlsbFN0eWxlKDB4MTYyNDM2LCAwLjI1KTtcbiAgICBzaGFkb3cuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyICsgNiwgY3kgLSBjYXJkSCAvIDIgKyA4LCBjYXJkVywgY2FyZEgsIDI0KTtcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHhmZmZkZjcsIDAuOTYpO1xuICAgIHBhbmVsLmxpbmVTdHlsZSg1LCAweDFiMmEzYiwgMSk7XG4gICAgcGFuZWwuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAyMik7XG4gICAgcGFuZWwuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDIyKTtcblxuICAgIGNvbnN0IGhlYWRlckNvbG9yID1cbiAgICAgIHRoaXMuc3VtbWFyeS5yZWFzb24gPT09ICdzaGlmdF9jb21wbGV0ZScgPyAweDIyYzU1ZSA6IDB4Zjk3MzE2O1xuICAgIHBhbmVsLmZpbGxTdHlsZShoZWFkZXJDb2xvciwgMSk7XG4gICAgcGFuZWwuZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgY3ggLSBjYXJkVyAvIDIgKyAxMixcbiAgICAgIGN5IC0gY2FyZEggLyAyICsgMTAsXG4gICAgICBjYXJkVyAtIDI0LFxuICAgICAgY29tcGFjdCA/IDEwIDogMTIsXG4gICAgICA2LFxuICAgICk7XG4gICAgdGhpcy51aVJvb3QuYWRkKFtzaGFkb3csIHBhbmVsXSk7XG5cbiAgICBjb25zdCBoZWFkaW5nID1cbiAgICAgIHRoaXMuc3VtbWFyeS5yZWFzb24gPT09ICdzaGlmdF9jb21wbGV0ZSdcbiAgICAgICAgPyAnU0hJRlQgQ09NUExFVEUhJ1xuICAgICAgICA6ICdLSVRDSEVOIE9WRVJMT0FEISc7XG5cbiAgICBjb25zdCB0aXRsZVkgPSBjeSAtIGNhcmRIIC8gMiArIChjb21wYWN0ID8gNDggOiA2NCk7XG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIHRpdGxlWSwgaGVhZGluZywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMzRweCcgOiAnNDhweCcsXG4gICAgICAgIGNvbG9yOiAnIzFiMmEzYicsXG4gICAgICAgIHN0cm9rZTogdGhpcy5zdW1tYXJ5LnJlYXNvbiA9PT0gJ3NoaWZ0X2NvbXBsZXRlJyA/ICcjODZlZmFjJyA6ICcjZmVkN2FhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnVpUm9vdC5hZGQodGl0bGUpO1xuXG4gICAgY29uc3QgcmFuayA9IHRoaXMuZ2V0UmFuayh0aGlzLnN1bW1hcnkuc2NvcmUpO1xuICAgIGNvbnN0IHJhbmtUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCB0aXRsZVkgKyAoY29tcGFjdCA/IDMwIDogNDIpLCByYW5rLnRpdGxlLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNnB4JyA6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6IHJhbmsuY29sb3IsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudWlSb290LmFkZChyYW5rVGV4dCk7XG5cbiAgICAvLyBTY29yZSBoZXJvIGJveFxuICAgIGNvbnN0IHNjb3JlWSA9IHRpdGxlWSArIChjb21wYWN0ID8gNjYgOiA5Mik7XG4gICAgY29uc3Qgc2NvcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICBjeCxcbiAgICAgICAgc2NvcmVZLFxuICAgICAgICBgU0NPUkU6ICR7dGhpcy5zdW1tYXJ5LnNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9ICAgXHUyMDIyICAgQkVTVDogJHt0aGlzLnN1bW1hcnkuYmVzdFNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9YCxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzIwcHgnIDogJzI2cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzFiMmEzYicsXG4gICAgICAgIH0sXG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51aVJvb3QuYWRkKHNjb3JlVGV4dCk7XG5cbiAgICAvLyBTdGF0cyBncmlkICgyIHJvd3MgeCAzIGNvbHMpXG4gICAgY29uc3Qgc3RhdHMgPSBbXG4gICAgICB7IGxhYmVsOiAnT3JkZXJzIFNlcnZlZCcsIHZhbDogYCR7dGhpcy5zdW1tYXJ5Lm9yZGVyc1NlcnZlZH1gIH0sXG4gICAgICB7IGxhYmVsOiAnTWF4IENvbWJvJywgdmFsOiBgeCR7TWF0aC5tYXgoMSwgdGhpcy5zdW1tYXJ5Lm1heENvbWJvKX1gIH0sXG4gICAgICB7IGxhYmVsOiAnRGVoeWRyYXRpb25zICgtSFx1MjA4Mk8pJywgdmFsOiBgJHt0aGlzLnN1bW1hcnkuZGVoeWRyYXRpb25zfWAgfSxcbiAgICAgIHsgbGFiZWw6ICdIeWRyb2x5c2VzICgrSFx1MjA4Mk8pJywgdmFsOiBgJHt0aGlzLnN1bW1hcnkuaHlkcm9seXNlc31gIH0sXG4gICAgICB7IGxhYmVsOiAnUm9ndWVzIFphcHBlZCcsIHZhbDogYCR7dGhpcy5zdW1tYXJ5LnJvZ3Vlc0NsZWFyZWR9YCB9LFxuICAgICAgeyBsYWJlbDogJ1NoaWZ0IFdhdmUnLCB2YWw6IGBXYXZlICR7dGhpcy5zdW1tYXJ5LndhdmVSZWFjaGVkfWAgfSxcbiAgICBdO1xuXG4gICAgY29uc3QgZ3JpZFRvcCA9IHNjb3JlWSArIChjb21wYWN0ID8gMjYgOiAzOCk7XG4gICAgY29uc3QgY2VsbFcgPSAoY2FyZFcgLSA2NCkgLyAzO1xuICAgIGNvbnN0IGNlbGxIID0gY29tcGFjdCA/IDQ0IDogNTg7XG5cbiAgICBzdGF0cy5mb3JFYWNoKChzdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjb2wgPSBpZHggJSAzO1xuICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpZHggLyAzKTtcbiAgICAgIGNvbnN0IHN4ID0gY3ggLSBjYXJkVyAvIDIgKyAyNCArIGNvbCAqIChjZWxsVyArIDgpICsgY2VsbFcgLyAyO1xuICAgICAgY29uc3Qgc3kgPSBncmlkVG9wICsgcm93ICogKGNlbGxIICsgOCkgKyBjZWxsSCAvIDI7XG5cbiAgICAgIGNvbnN0IGJveCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBib3guZmlsbFN0eWxlKDB4ZjFmNWY5LCAxKTtcbiAgICAgIGJveC5saW5lU3R5bGUoMiwgMHhjYmQ1ZTEsIDEpO1xuICAgICAgYm94LmZpbGxSb3VuZGVkUmVjdChzeCAtIGNlbGxXIC8gMiwgc3kgLSBjZWxsSCAvIDIsIGNlbGxXLCBjZWxsSCwgMTApO1xuICAgICAgYm94LnN0cm9rZVJvdW5kZWRSZWN0KHN4IC0gY2VsbFcgLyAyLCBzeSAtIGNlbGxIIC8gMiwgY2VsbFcsIGNlbGxILCAxMCk7XG5cbiAgICAgIGNvbnN0IHZhbFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChzeCwgc3kgLSAoY29tcGFjdCA/IDcgOiAxMCksIHN0LnZhbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE2cHgnIDogJzIwcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzBmMTcyYScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgbGJsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHN4LCBzeSArIChjb21wYWN0ID8gMTEgOiAxNCksIHN0LmxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyM0NzU1NjknLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIHRoaXMudWlSb290LmFkZChbYm94LCB2YWxUZXh0LCBsYmxUZXh0XSk7XG4gICAgfSk7XG5cbiAgICAvLyBQbGF5IEFnYWluIGJ1dHRvblxuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gMjIwIDogMjYwO1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gNDggOiA1NjtcbiAgICBjb25zdCBidG5ZID0gY3kgKyBjYXJkSCAvIDIgLSAoY29tcGFjdCA/IDM4IDogNTApO1xuXG4gICAgY29uc3QgYnRuID0gdGhpcy5hZGQuY29udGFpbmVyKGN4LCBidG5ZKTtcbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhd0J0biA9IChob3ZlcmVkOiBib29sZWFuKSA9PiB7XG4gICAgICBidG5CZy5jbGVhcigpO1xuICAgICAgYnRuQmcuZmlsbFN0eWxlKDB4MTYyNDM2LCAwLjI1KTtcbiAgICAgIGJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIgKyAzLCAtYnRuSCAvIDIgKyA0LCBidG5XLCBidG5ILCAxNCk7XG4gICAgICBidG5CZy5maWxsU3R5bGUoaG92ZXJlZCA/IDB4MDI4NGM3IDogMHgwZWE1ZTksIDEpO1xuICAgICAgYnRuQmcubGluZVN0eWxlKDQsIDB4MWIyYTNiLCAxKTtcbiAgICAgIGJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgMTQpO1xuICAgICAgYnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDE0KTtcbiAgICB9O1xuICAgIGRyYXdCdG4oZmFsc2UpO1xuXG4gICAgY29uc3QgYnRuTGJsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQTEFZIEFHQUlOJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjJweCcgOiAnMjZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMxYjJhM2InLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYnRuLmFkZChbYnRuQmcsIGJ0bkxibF0pO1xuICAgIGJ0bi5zZXRTaXplKGJ0blcsIGJ0bkgpO1xuICAgIGJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYnRuLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIGRyYXdCdG4odHJ1ZSk7XG4gICAgICBidG4uc2V0U2NhbGUoMS4wNCk7XG4gICAgfSk7XG4gICAgYnRuLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgZHJhd0J0bihmYWxzZSk7XG4gICAgICBidG4uc2V0U2NhbGUoMSk7XG4gICAgfSk7XG4gICAgYnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuaGFuZGxlUmVzdGFydCgpKTtcblxuICAgIHRoaXMudWlSb290LmFkZChidG4pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmcpIHJldHVybjtcbiAgICBjb25zdCBjb3ZlciA9IE1hdGgubWF4KHdpZHRoIC8gdGhpcy5iZy53aWR0aCwgaGVpZ2h0IC8gdGhpcy5iZy5oZWlnaHQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24od2lkdGggLyAyLCBoZWlnaHQgLyAyKS5zZXRTY2FsZShjb3Zlcik7XG4gICAgdGhpcy5idWlsZFVJKHdpZHRoLCBoZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXN0YXJ0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnJlc3RhcnRpbmcpIHJldHVybjtcbiAgICB0aGlzLnJlc3RhcnRpbmcgPSB0cnVlO1xuICAgIGF1ZGlvLnVubG9jaygpO1xuICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhbWVTY2VuZScpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7QUFFWixNQUFNLFlBQU4sY0FBd0IsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDMUMsY0FBYztBQUNaLFlBQU0sRUFBRSxLQUFLLFlBQVksQ0FBQztBQUFBLElBQzVCO0FBQUEsSUFFQSxVQUFnQjtBQUNkLFdBQUssS0FBSyxNQUFNLGVBQWUsb0NBQW9DO0FBQ25FLFdBQUssS0FBSyxNQUFNLG1CQUFtQixvQ0FBb0M7QUFDdkUsV0FBSyxLQUFLLE1BQU0sb0JBQW9CLHFDQUFxQztBQUN6RSxXQUFLLEtBQUssTUFBTSxzQkFBc0IsdUNBQXVDO0FBQzdFLFdBQUssS0FBSyxNQUFNLGlCQUFpQixrQ0FBa0M7QUFDbkUsV0FBSyxLQUFLLE1BQU0sc0JBQXNCLHVDQUF1QztBQUM3RSxXQUFLLEtBQUssTUFBTSxpQkFBaUIsa0NBQWtDO0FBQ25FLFdBQUssS0FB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QUFDO0FBQ25ELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixhQUFHLGVBQWUsRUFBRTtBQUFBLFFBQ3RCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLFFBQWM7QUFDWixpQkFBVyxNQUFNLE9BQU8sUUFBUSxDQUFDLE1BQU07QUFDckMsWUFBSSxXQUFXLE1BQU0sU0FBUyxFQUFFLE1BQU0sR0FBRyxHQUFHO0FBQzFDLHFCQUFXLE1BQU0sTUFBTSxFQUFFLE1BQU0sR0FBRztBQUFBLFFBQ3BDO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBQ0EsU0FBZTtBQUNiLGlCQUFXLE1BQU0sT0FBTyxRQUFRLENBQUMsTUFBTTtBQUNyQyxZQUFJLFdBQVcsTUFBTSxTQUFTLEVBQUUsTUFBTSxHQUFHLEdBQUc7QUFDMUMscUJBQVcsTUFBTSxPQUFPLEVBQUUsTUFBTSxHQUFHO0FBQUEsUUFDckM7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRjtBQUVBLFNBQU8sT0FBTzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJhdWRpbyIsICJwYXJzZWQiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImNvbnRhaW5lciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
