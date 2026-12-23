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

  // ../tmp/pf-build-phaser-shim-gjRTJu/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-gjRTJu/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/OperonScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SoundEngine = class {
    ctx = null;
    bgm = null;
    unlocked = false;
    muted = false;
    lastTranscribeSfx = 0;
    lastWasteSfx = 0;
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          try {
            this.ctx = new AudioCtx();
          } catch {
            this.ctx = null;
          }
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.bgm) {
        try {
          const audio = new Audio("assets/audio/bgm_pulse.mp3");
          audio.loop = true;
          audio.volume = this.muted ? 0 : 0.28;
          this.bgm = audio;
        } catch {
          this.bgm = null;
        }
      }
      this.unlocked = true;
      if (this.bgm && !this.muted && this.bgm.paused) {
        this.bgm.play().catch(() => {
        });
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.bgm) {
        this.bgm.volume = this.muted ? 0 : 0.28;
        if (!this.muted && this.unlocked && this.bgm.paused) {
          this.bgm.play().catch(() => {
          });
        }
      }
      return this.muted;
    }
    playClamp(open) {
      if (!this.canPlay()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = open ? "triangle" : "square";
      osc.frequency.setValueAtTime(open ? 240 : 420, now);
      osc.frequency.exponentialRampToValueAtTime(open ? 560 : 140, now + 0.085);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    }
    playModeSwitch(mode) {
      if (!this.canPlay()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const freqs = mode === "standard" ? [440, 554] : mode === "dual" ? [392, 523, 659] : [523, 659, 880];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = mode === "overload" ? "sawtooth" : "sine";
        const t = now + idx * 0.04;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.07, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.13);
      });
    }
    playLactoseBind() {
      if (!this.canPlay()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(990, now + 0.12);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    }
    playTranscribeTick(overload) {
      if (!this.canPlay()) return;
      const nowMs = performance.now();
      if (nowMs - this.lastTranscribeSfx < 220) return;
      this.lastTranscribeSfx = nowMs;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const base = overload ? 784 : 587;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.25, now + 0.07);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    }
    playAlert(kind) {
      if (!this.canPlay()) return;
      const nowMs = performance.now();
      if (kind === "waste") {
        if (nowMs - this.lastWasteSfx < 1200) return;
        this.lastWasteSfx = nowMs;
      }
      const ctx = this.ctx;
      const now = ctx.currentTime;
      if (kind === "shock") {
        const bufferSize = Math.floor(ctx.sampleRate * 0.18);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1400, now);
        const gain2 = ctx.createGain();
        gain2.gain.setValueAtTime(0.14, now);
        gain2.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
        noise.connect(filter);
        filter.connect(gain2);
        gain2.connect(ctx.destination);
        noise.start(now);
        return;
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      if (kind === "wave") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.setValueAtTime(740, now + 0.07);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      } else if (kind === "decay") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(380, now);
        osc.frequency.exponentialRampToValueAtTime(190, now + 0.18);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.2);
      } else {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.setValueAtTime(175, now + 0.08);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.17);
      }
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    }
    playResolution(victory) {
      if (!this.canPlay()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const notes = victory ? [523, 659, 784, 1046] : [330, 293, 246, 196];
      notes.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = victory ? "triangle" : "sawtooth";
        const t = now + idx * 0.09;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.09, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    }
    canPlay() {
      if (this.muted || !this.unlocked || !this.ctx) return false;
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      return this.ctx.state === "running";
    }
  };

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  var STORAGE_KEY = "operon_switchboard_save_v1";
  var DEFAULT_SAVE = {
    bestScore: 0,
    bestEfficiency: 0,
    shiftsCompleted: 0
  };
  function withTimeout(promise, ms, fallback) {
    return Promise.race([
      promise.catch(() => fallback),
      new Promise((resolve) => setTimeout(() => resolve(fallback), ms))
    ]);
  }
  async function loadSaveData() {
    try {
      let parsed = null;
      if (window.pillowfort?.storage?.get) {
        const val = await withTimeout(
          window.pillowfort.storage.get(STORAGE_KEY, DEFAULT_SAVE),
          400,
          DEFAULT_SAVE
        );
        parsed = val && typeof val === "object" ? val : null;
      } else {
        let raw = null;
        try {
          raw = window.localStorage.getItem(STORAGE_KEY);
        } catch {
          raw = memoryStore.get(STORAGE_KEY) ?? null;
        }
        if (raw) {
          parsed = JSON.parse(raw);
        }
      }
      if (!parsed) return { ...DEFAULT_SAVE };
      return {
        bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
        bestEfficiency: typeof parsed.bestEfficiency === "number" ? parsed.bestEfficiency : 0,
        shiftsCompleted: typeof parsed.shiftsCompleted === "number" ? parsed.shiftsCompleted : 0
      };
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  async function persistSaveData(data) {
    const serialized = JSON.stringify(data);
    memoryStore.set(STORAGE_KEY, serialized);
    try {
      if (window.pillowfort?.storage?.set) {
        await withTimeout(window.pillowfort.storage.set(STORAGE_KEY, data), 400, data);
        return;
      }
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
    }
  }
  function triggerHaptic(ms = 12) {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(ms);
      }
    } catch {
    }
  }
  function isCoarsePointer() {
    try {
      return typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
    } catch {
      return false;
    }
  }

  // src/simulation.ts
  var CAMPAIGN_WAVES = [
    {
      index: 1,
      name: "GLUCOSE BASELINE",
      shortLabel: "GLUCOSE ONLY",
      duration: 16,
      glucoseTarget: 85,
      lactoseTarget: 0,
      hasDecay: false,
      hasOsmoticShock: false,
      hint: "Glucose abundant \u2014 keep Operon CLAMPED to save ATP."
    },
    {
      index: 2,
      name: "LACTOSE ARRIVAL",
      shortLabel: "LACTOSE ONLY",
      duration: 19,
      glucoseTarget: 0,
      lactoseTarget: 88,
      hasDecay: false,
      hasOsmoticShock: false,
      hint: "Glucose depleted, Lactose arrived \u2014 OPEN the Operon!"
    },
    {
      index: 3,
      name: "GLUCOSE SPIKE",
      shortLabel: "CATABOLITE SPIKE",
      duration: 18,
      glucoseTarget: 92,
      lactoseTarget: 45,
      hasDecay: false,
      hasOsmoticShock: false,
      hint: "Glucose preferred! CLAMP Operon or use DUAL HARVEST [2]."
    },
    {
      index: 4,
      name: "MIXED SUGAR WAVE",
      shortLabel: "MIXED + DECAY",
      duration: 21,
      glucoseTarget: 68,
      lactoseTarget: 76,
      hasDecay: true,
      hasOsmoticShock: false,
      hint: "Mixed diet + enzyme decay \u2014 DUAL HARVEST [2] shines here!"
    },
    {
      index: 5,
      name: "LACTOSE SURGE",
      shortLabel: "SURGE + DECAY",
      duration: 22,
      glucoseTarget: 0,
      lactoseTarget: 100,
      hasDecay: true,
      hasOsmoticShock: false,
      hint: "Massive Lactose surge! Use ENZYME OVERLOAD [3] for 3x lactase."
    },
    {
      index: 6,
      name: "OSMOTIC SHOCK",
      shortLabel: "SENSOR GLITCH",
      duration: 24,
      glucoseTarget: 0,
      lactoseTarget: 86,
      hasDecay: true,
      hasOsmoticShock: true,
      hint: "Sensors scrambled! Watch actual glowing molecules in chamber."
    }
  ];
  var OperonSimulation = class {
    screen = "title";
    waveIndex = 0;
    // 0-based into CAMPAIGN_WAVES (or higher in endless)
    waveTime = 0;
    endlessMode = false;
    glucoseLevel = 80;
    lactoseLevel = 0;
    operonOpen = false;
    mode = "standard";
    atp = 78;
    rawMaterials = 100;
    lactasePool = 18;
    capBound = false;
    lactoseBoundToRepressor = false;
    clampAnim = 0;
    // 0 = fully clamped onto rail, 1 = fully open/retracted
    osmoticShockTimer = 0;
    enzymeDecayFlash = 0;
    geneFlashZ = 0;
    geneFlashY = 0;
    geneFlashA = 0;
    shockGlitchSeed = 0;
    elapsed = 0;
    score = 0;
    bestScore = 0;
    optimalTime = 0;
    totalTime = 0;
    moleculesDigested = 0;
    statusKind = "optimal";
    statusMessage = "SYSTEM READY \u2014 Monitor sugar sensors and toggle the lac operon.";
    polymerases = [];
    sugarMolecules = [];
    lactaseOrbs = [];
    floatingDeltas = [];
    nextId = 1;
    polySpawnTimer = 0;
    sugarSpawnTimer = 0;
    decayEventTimer = 7.5;
    shockEventTimer = 6;
    deltaEmitTimer = 0;
    wasLactoseBound = false;
    callbacks;
    currentWaveConfig = CAMPAIGN_WAVES[0];
    nextWaveConfig = CAMPAIGN_WAVES[1];
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.seedAmbientMolecules();
    }
    setBestScore(best) {
      this.bestScore = Math.max(this.bestScore, best);
    }
    getCurrentWave() {
      return this.currentWaveConfig;
    }
    getNextWave() {
      return this.nextWaveConfig;
    }
    getEfficiencyPercent() {
      if (this.totalTime < 0.5) return 100;
      return Math.min(100, Math.round(this.optimalTime / this.totalTime * 100));
    }
    startNewShift(endless = false) {
      this.screen = "playing";
      this.endlessMode = endless;
      this.waveIndex = 0;
      this.waveTime = 0;
      this.currentWaveConfig = CAMPAIGN_WAVES[0];
      this.nextWaveConfig = CAMPAIGN_WAVES[1];
      this.glucoseLevel = 82;
      this.lactoseLevel = 0;
      this.operonOpen = false;
      this.mode = "standard";
      this.clampAnim = 0;
      this.atp = 78;
      this.rawMaterials = 100;
      this.lactasePool = 16;
      this.osmoticShockTimer = 0;
      this.enzymeDecayFlash = 0;
      this.score = 0;
      this.optimalTime = 0;
      this.totalTime = 0;
      this.moleculesDigested = 0;
      this.polymerases = [];
      this.sugarMolecules = [];
      this.lactaseOrbs = [];
      this.floatingDeltas = [];
      this.polySpawnTimer = 0.6;
      this.sugarSpawnTimer = 0.2;
      this.decayEventTimer = 8;
      this.shockEventTimer = 6;
      this.wasLactoseBound = false;
      this.seedWaveMolecules(this.currentWaveConfig);
      this.updateBiologicalState(0.016);
      this.callbacks.onAlert?.("wave");
    }
    continueEndless() {
      this.endlessMode = true;
      this.screen = "playing";
      this.advanceWave();
    }
    togglePause() {
      if (this.screen === "playing") {
        this.screen = "paused";
      } else if (this.screen === "paused") {
        this.screen = "playing";
      }
    }
    toggleOperon() {
      if (this.screen !== "playing") return;
      this.operonOpen = !this.operonOpen;
      this.callbacks.onClamp?.(this.operonOpen);
      if (this.operonOpen && this.lactoseLevel >= 22) {
        this.callbacks.onLactoseBind?.();
      }
    }
    setMode(mode) {
      if (this.screen !== "playing") return;
      if (mode === "overload" && this.rawMaterials < 8) {
        this.pushDelta("LOW RAW MATERIALS", "#f43f5e", 0.5, 0.44);
        this.callbacks.onAlert?.("waste");
        return;
      }
      if (this.mode !== mode) {
        this.mode = mode;
        if (mode === "overload" || mode === "dual") {
          this.operonOpen = true;
        }
        this.callbacks.onModeSwitch?.(mode);
      }
    }
    step(rawDt) {
      const dt = Math.min(Math.max(rawDt, 0), 0.1);
      this.elapsed += dt;
      if (this.screen === "title") {
        this.stepTitleAmbient(dt);
        return;
      }
      if (this.screen !== "playing") {
        return;
      }
      this.totalTime += dt;
      this.waveTime += dt;
      let targetG = this.currentWaveConfig.glucoseTarget;
      let targetL = this.currentWaveConfig.lactoseTarget;
      if (this.currentWaveConfig.index === 6) {
        if (this.waveTime > 12) {
          targetG = 85;
          targetL = 10;
        } else {
          targetG = 0;
          targetL = 88;
        }
      }
      const lerpRate = Math.min(1, dt * 1.4);
      this.glucoseLevel += (targetG - this.glucoseLevel) * lerpRate;
      this.lactoseLevel += (targetL - this.lactoseLevel) * lerpRate;
      if (this.currentWaveConfig.hasDecay) {
        this.decayEventTimer -= dt;
        if (this.decayEventTimer <= 0) {
          this.decayEventTimer = 8.5;
          this.enzymeDecayFlash = 1.6;
          this.lactasePool = Math.max(0, this.lactasePool - 28);
          this.pushDelta("ENZYME DECAY -28%", "#f59e0b", 0.68, 0.36);
          this.callbacks.onAlert?.("decay");
        }
      }
      if (this.currentWaveConfig.hasOsmoticShock) {
        this.shockEventTimer -= dt;
        if (this.shockEventTimer <= 0) {
          this.shockEventTimer = 11.5;
          this.osmoticShockTimer = 5.5;
          this.pushDelta("OSMOTIC SHOCK!", "#a855f7", 0.25, 0.24);
          this.callbacks.onAlert?.("shock");
        }
      }
      if (this.osmoticShockTimer > 0) {
        this.osmoticShockTimer = Math.max(0, this.osmoticShockTimer - dt);
        this.shockGlitchSeed = Math.floor(this.elapsed * 18);
      }
      if (this.enzymeDecayFlash > 0) {
        this.enzymeDecayFlash = Math.max(0, this.enzymeDecayFlash - dt);
      }
      this.geneFlashZ = Math.max(0, this.geneFlashZ - dt * 2.2);
      this.geneFlashY = Math.max(0, this.geneFlashY - dt * 2.2);
      this.geneFlashA = Math.max(0, this.geneFlashA - dt * 2.2);
      const targetClamp = this.operonOpen ? 1 : 0;
      this.clampAnim += (targetClamp - this.clampAnim) * Math.min(1, dt * 12);
      this.updateBiologicalState(dt);
      this.stepPolymerases(dt);
      this.stepSugarMolecules(dt);
      this.stepLactaseOrbs(dt);
      this.stepFloatingDeltas(dt);
      if (this.waveTime >= this.currentWaveConfig.duration) {
        if (!this.endlessMode && this.waveIndex >= CAMPAIGN_WAVES.length - 1) {
          this.screen = "victory";
          this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
          this.callbacks.onResolution?.(true);
          this.callbacks.onScorePersist?.(Math.floor(this.score), this.getEfficiencyPercent(), true);
          return;
        }
        this.advanceWave();
      }
      if (this.atp <= 0) {
        this.atp = 0;
        this.screen = "gameover";
        this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
        this.callbacks.onResolution?.(false);
        this.callbacks.onScorePersist?.(Math.floor(this.score), this.getEfficiencyPercent(), false);
      }
    }
    advanceWave() {
      this.waveIndex += 1;
      this.waveTime = 0;
      this.currentWaveConfig = this.buildWaveConfig(this.waveIndex);
      this.nextWaveConfig = this.buildWaveConfig(this.waveIndex + 1);
      this.decayEventTimer = 6.5;
      this.shockEventTimer = this.currentWaveConfig.index === 6 ? 3.5 : 5.5;
      this.pushDelta(`WAVE ${this.currentWaveConfig.index}: ${this.currentWaveConfig.name}`, "#38bdf8", 0.5, 0.25);
      this.callbacks.onAlert?.("wave");
    }
    buildWaveConfig(idx) {
      if (idx < CAMPAIGN_WAVES.length) {
        return CAMPAIGN_WAVES[idx];
      }
      const cycle = (idx - CAMPAIGN_WAVES.length) % 4;
      const waveNum = idx + 1;
      if (cycle === 0) {
        return {
          index: waveNum,
          name: "ENDLESS LACTOSE SURGE",
          shortLabel: "LACTOSE SURGE",
          duration: 20,
          glucoseTarget: 0,
          lactoseTarget: 100,
          hasDecay: true,
          hasOsmoticShock: false,
          hint: "Massive lactose wave \u2014 use Overload [3] while raw materials last."
        };
      }
      if (cycle === 1) {
        return {
          index: waveNum,
          name: "MIXED SHOCK WAVE",
          shortLabel: "MIXED + SHOCK",
          duration: 20,
          glucoseTarget: 75,
          lactoseTarget: 80,
          hasDecay: true,
          hasOsmoticShock: true,
          hint: "Mixed sugars + osmotic shock \u2014 Dual Harvest [2] or Clamp."
        };
      }
      if (cycle === 2) {
        return {
          index: waveNum,
          name: "NUTRIENT DROUGHT",
          shortLabel: "LOW SUGAR",
          duration: 15,
          glucoseTarget: 0,
          lactoseTarget: 0,
          hasDecay: true,
          hasOsmoticShock: false,
          hint: "Zero sugars detected \u2014 CLAMP Operon to conserve ATP!"
        };
      }
      return {
        index: waveNum,
        name: "GLUCOSE FLOOD",
        shortLabel: "GLUCOSE FLOOD",
        duration: 18,
        glucoseTarget: 95,
        lactoseTarget: 35,
        hasDecay: false,
        hasOsmoticShock: true,
        hint: "Glucose spike! Keep Operon clamped or Dual Harvest [2]."
      };
    }
    updateBiologicalState(dt) {
      const hasGlucose = this.glucoseLevel >= 22;
      const hasLactose = this.lactoseLevel >= 22;
      this.capBound = !hasGlucose;
      this.lactoseBoundToRepressor = this.operonOpen && hasLactose;
      if (this.lactoseBoundToRepressor && !this.wasLactoseBound) {
        this.callbacks.onLactoseBind?.();
      }
      this.wasLactoseBound = this.lactoseBoundToRepressor;
      const naturalDecay = this.currentWaveConfig.hasDecay ? 5.2 : 3.2;
      this.lactasePool = Math.max(0, this.lactasePool - naturalDecay * dt);
      if (this.operonOpen && this.mode === "overload") {
        this.rawMaterials = Math.max(0, this.rawMaterials - 14.5 * dt);
        if (this.rawMaterials <= 0.5) {
          this.rawMaterials = 0;
          this.mode = "standard";
          this.pushDelta("RAW MATERIALS EMPTY \u2192 STANDARD", "#f59e0b", 0.5, 0.44);
          this.callbacks.onAlert?.("decay");
        }
      } else if (!this.operonOpen) {
        this.rawMaterials = Math.min(100, this.rawMaterials + 7.5 * dt);
      } else if (this.mode === "dual") {
        this.rawMaterials = Math.min(100, this.rawMaterials + 3.2 * dt);
      } else {
        this.rawMaterials = Math.min(100, this.rawMaterials + 1.8 * dt);
      }
      let atpDelta = 0;
      let scoreRate = 0;
      let isOptimal = false;
      if (hasGlucose && !hasLactose) {
        if (!this.operonOpen) {
          atpDelta = 2.4;
          scoreRate = 24;
          isOptimal = true;
          this.statusKind = "optimal";
          this.statusMessage = "OPTIMAL: Glucose glycolysis active \u2022 Repressor clamped, zero ATP wasted.";
        } else {
          atpDelta = this.mode === "overload" ? -8.5 : -5.2;
          scoreRate = 2;
          this.statusKind = "waste";
          this.statusMessage = "WASTING ATP: No lactose present during Glucose \u2014 CLAMP Operon [SPACE]!";
        }
      } else if (!hasGlucose && hasLactose) {
        const surge = this.lactoseLevel >= 92;
        if (this.operonOpen) {
          if (this.mode === "overload") {
            atpDelta = surge ? 4.8 : 3.2;
            scoreRate = surge ? 54 : 36;
            isOptimal = true;
            this.statusKind = "optimal";
            this.statusMessage = "OVERLOAD 3x: Tripling lactase synthesis \u2014 watch Raw Materials!";
          } else if (this.mode === "dual") {
            atpDelta = 1.6;
            scoreRate = 20;
            isOptimal = true;
            this.statusKind = "caution";
            this.statusMessage = "HALF SPEED: Dual Harvest active \u2014 switch to STANDARD [1] or OVERLOAD [3]!";
          } else if (this.lactasePool >= 22) {
            atpDelta = surge ? 2.4 : 3.4;
            scoreRate = surge ? 32 : 38;
            isOptimal = true;
            this.statusKind = "optimal";
            this.statusMessage = "OPTIMAL: Lactose pulls repressor off \u2022 CAP active \u2022 Digesting Lactose!";
          } else {
            atpDelta = 0.6;
            scoreRate = 16;
            isOptimal = true;
            this.statusKind = "caution";
            this.statusMessage = "BUILDING LACTASE: Transcribing lacZ/Y/A (use OVERLOAD [3] to boost!)";
          }
        } else {
          if (this.lactasePool > 20) {
            atpDelta = -1.6;
            scoreRate = 6;
            this.statusKind = "caution";
            this.statusMessage = "LACTASE LOW: Residual enzymes fading \u2014 OPEN Operon [SPACE] for Lactose!";
          } else {
            atpDelta = -5.8;
            scoreRate = 0;
            this.statusKind = "starve";
            this.statusMessage = "STARVING: Glucose gone & Lactose untouched \u2014 OPEN Operon [SPACE]!";
          }
        }
      } else if (hasGlucose && hasLactose) {
        if (this.operonOpen && this.mode === "dual") {
          atpDelta = 3.4;
          scoreRate = 40;
          isOptimal = true;
          this.statusKind = "optimal";
          this.statusMessage = "DUAL HARVEST: Consuming Glucose + Lactose simultaneously at 0.5x speed!";
        } else if (!this.operonOpen) {
          atpDelta = 2.1;
          scoreRate = 26;
          isOptimal = true;
          this.statusKind = "optimal";
          this.statusMessage = "CATABOLITE REPRESSION: Glucose preferred \u2022 Operon clamped (or try DUAL [2]).";
        } else {
          atpDelta = this.mode === "overload" ? -7.5 : -4.6;
          scoreRate = 5;
          this.statusKind = "waste";
          this.statusMessage = "CATABOLITE WASTE: Glucose present \u2014 CLAMP [SPACE] or switch to DUAL [2]!";
        }
      } else {
        if (!this.operonOpen) {
          atpDelta = 0.9;
          scoreRate = 16;
          isOptimal = true;
          this.statusKind = "optimal";
          this.statusMessage = "ENERGY CONSERVED: Nutrient drought \u2022 Repressor clamped on Operator.";
        } else {
          atpDelta = -6;
          scoreRate = 0;
          this.statusKind = "waste";
          this.statusMessage = "IDLE WASTE: Zero sugar available \u2014 CLAMP Operon [SPACE] immediately!";
        }
      }
      if (this.osmoticShockTimer > 0 && isOptimal) {
        this.statusKind = "shock";
        this.statusMessage = "OSMOTIC SHOCK: Digital sensors scrambled \u2014 track physical sugar molecules!";
      }
      if (isOptimal) {
        this.optimalTime += dt;
      } else if (this.statusKind === "waste" || this.statusKind === "starve") {
        this.callbacks.onAlert?.("waste");
      }
      this.atp = Math.max(0, Math.min(100, this.atp + atpDelta * dt));
      this.score += scoreRate * dt;
      if (this.score > this.bestScore) {
        this.bestScore = Math.floor(this.score);
      }
      this.deltaEmitTimer -= dt;
      if (this.deltaEmitTimer <= 0) {
        this.deltaEmitTimer = 1.35;
        if (atpDelta >= 2) {
          this.pushDelta("+ATP", "#22e5b8", 0.84, 0.25);
        } else if (atpDelta <= -3.5) {
          this.pushDelta(this.statusKind === "starve" ? "-ATP STARVE" : "-ATP WASTE", "#f43f5e", 0.84, 0.25);
        }
      }
    }
    stepPolymerases(dt) {
      const spawnInterval = !this.operonOpen ? 2.4 : this.mode === "overload" ? 0.48 : this.mode === "dual" ? 1.85 : this.capBound ? 0.95 : 1.35;
      this.polySpawnTimer -= dt;
      if (this.polySpawnTimer <= 0 && this.polymerases.length < 10) {
        this.polySpawnTimer = spawnInterval;
        this.polymerases.push({
          id: this.nextId++,
          x: 0.14,
          // Promoter P
          speed: this.mode === "overload" ? 0.34 : this.mode === "dual" ? 0.17 : 0.24,
          blocked: false,
          reboundTimer: 0,
          overload: this.operonOpen && this.mode === "overload",
          emittedZ: false,
          emittedY: false,
          emittedA: false
        });
      }
      const operatorX = 0.275;
      for (let i = this.polymerases.length - 1; i >= 0; i--) {
        const p = this.polymerases[i];
        if (p.blocked) {
          p.reboundTimer -= dt;
          p.x -= 0.08 * dt;
          if (p.reboundTimer <= 0) {
            this.polymerases.splice(i, 1);
          }
          continue;
        }
        p.x += p.speed * dt;
        if (!this.operonOpen && p.x >= operatorX - 0.025 && p.x <= operatorX + 0.04) {
          p.blocked = true;
          p.reboundTimer = 0.42;
          continue;
        }
        if (!p.emittedZ && p.x >= 0.44) {
          p.emittedZ = true;
          this.geneFlashZ = 1;
          this.spawnLactaseOrb(0.44, p.overload);
        }
        if (!p.emittedY && p.x >= 0.65) {
          p.emittedY = true;
          this.geneFlashY = 1;
          this.spawnLactaseOrb(0.65, p.overload);
        }
        if (!p.emittedA && p.x >= 0.85) {
          p.emittedA = true;
          this.geneFlashA = 1;
          this.spawnLactaseOrb(0.85, p.overload);
          this.callbacks.onTranscribe?.(p.overload);
        }
        if (p.x >= 0.98) {
          this.polymerases.splice(i, 1);
        }
      }
    }
    spawnLactaseOrb(normX, overload) {
      const lactaseGain = overload ? 17 : this.mode === "dual" ? 5.5 : 8.5;
      this.lactasePool = Math.min(100, this.lactasePool + lactaseGain);
      const count = overload ? 2 : 1;
      for (let k = 0; k < count; k++) {
        this.lactaseOrbs.push({
          id: this.nextId++,
          x: normX + (Math.random() - 0.5) * 0.04,
          y: 0.96,
          vx: (Math.random() - 0.5) * 0.04,
          vy: -(0.22 + Math.random() * 0.14),
          life: 0,
          maxLife: 2.2
        });
      }
    }
    stepSugarMolecules(dt) {
      this.sugarSpawnTimer -= dt;
      if (this.sugarSpawnTimer <= 0 && this.sugarMolecules.length < 28) {
        this.sugarSpawnTimer = 0.26;
        if (this.glucoseLevel > 12 && Math.random() * 100 < this.glucoseLevel) {
          this.sugarMolecules.push({
            id: this.nextId++,
            kind: "glucose",
            x: -0.04,
            y: 0.18 + Math.random() * 0.34,
            vx: 0.11 + Math.random() * 0.05,
            phase: Math.random() * Math.PI * 2,
            digested: false,
            digestFlash: 0
          });
        }
        if (this.lactoseLevel > 12 && Math.random() * 100 < this.lactoseLevel) {
          this.sugarMolecules.push({
            id: this.nextId++,
            kind: "lactose",
            x: -0.04,
            y: 0.48 + Math.random() * 0.38,
            vx: 0.095 + Math.random() * 0.05,
            phase: Math.random() * Math.PI * 2,
            digested: false,
            digestFlash: 0
          });
        }
      }
      for (let i = this.sugarMolecules.length - 1; i >= 0; i--) {
        const m = this.sugarMolecules[i];
        m.x += m.vx * dt;
        m.phase += dt * 2.5;
        if (m.digested) {
          m.digestFlash -= dt * 3;
          if (m.digestFlash <= 0) {
            this.sugarMolecules.splice(i, 1);
          }
          continue;
        }
        if (m.kind === "lactose" && this.lactasePool >= 20 && m.x > 0.36 && m.x < 0.86) {
          const chance = this.lactasePool / 100 * dt * (this.mode === "overload" ? 3.2 : 1.4);
          if (Math.random() < chance) {
            m.digested = true;
            m.digestFlash = 1;
            this.moleculesDigested += 1;
          }
        }
        if (m.x > 1.06) {
          this.sugarMolecules.splice(i, 1);
        }
      }
    }
    stepLactaseOrbs(dt) {
      for (let i = this.lactaseOrbs.length - 1; i >= 0; i--) {
        const orb = this.lactaseOrbs[i];
        orb.life += dt;
        orb.x += orb.vx * dt;
        orb.y += orb.vy * dt;
        if (orb.life >= orb.maxLife || orb.y < 0.05) {
          this.lactaseOrbs.splice(i, 1);
        }
      }
    }
    stepFloatingDeltas(dt) {
      for (let i = this.floatingDeltas.length - 1; i >= 0; i--) {
        const d = this.floatingDeltas[i];
        d.age += dt;
        d.y -= 0.055 * dt;
        if (d.age >= d.duration) {
          this.floatingDeltas.splice(i, 1);
        }
      }
    }
    pushDelta(text, color, x, y) {
      this.floatingDeltas.push({
        id: this.nextId++,
        text,
        color,
        x,
        y,
        age: 0,
        duration: 1.5
      });
      if (this.floatingDeltas.length > 10) {
        this.floatingDeltas.shift();
      }
    }
    seedAmbientMolecules() {
      this.sugarMolecules = [];
      for (let i = 0; i < 12; i++) {
        const isLactose = i % 2 === 0;
        this.sugarMolecules.push({
          id: this.nextId++,
          kind: isLactose ? "lactose" : "glucose",
          x: Math.random(),
          y: isLactose ? 0.5 + Math.random() * 0.34 : 0.16 + Math.random() * 0.34,
          vx: 0.08 + Math.random() * 0.04,
          phase: Math.random() * Math.PI * 2,
          digested: false,
          digestFlash: 0
        });
      }
    }
    seedWaveMolecules(wave) {
      this.sugarMolecules = [];
      for (let i = 0; i < 10; i++) {
        if (wave.glucoseTarget > 20) {
          this.sugarMolecules.push({
            id: this.nextId++,
            kind: "glucose",
            x: Math.random() * 0.9,
            y: 0.18 + Math.random() * 0.34,
            vx: 0.11 + Math.random() * 0.04,
            phase: Math.random() * Math.PI * 2,
            digested: false,
            digestFlash: 0
          });
        }
        if (wave.lactoseTarget > 20) {
          this.sugarMolecules.push({
            id: this.nextId++,
            kind: "lactose",
            x: Math.random() * 0.9,
            y: 0.5 + Math.random() * 0.34,
            vx: 0.095 + Math.random() * 0.04,
            phase: Math.random() * Math.PI * 2,
            digested: false,
            digestFlash: 0
          });
        }
      }
    }
    stepTitleAmbient(dt) {
      this.operonOpen = Math.sin(this.elapsed * 0.7) > -0.15;
      this.capBound = this.operonOpen;
      this.lactoseBoundToRepressor = this.operonOpen;
      const targetClamp = this.operonOpen ? 1 : 0;
      this.clampAnim += (targetClamp - this.clampAnim) * Math.min(1, dt * 8);
      this.glucoseLevel = 42;
      this.lactoseLevel = 68;
      this.stepPolymerases(dt);
      this.stepSugarMolecules(dt);
      this.stepLactaseOrbs(dt);
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: Math.floor(this.score),
        bestScore: Math.floor(this.bestScore),
        lives: this.atp > 0 ? 1 : 0,
        wave: this.currentWaveConfig.index,
        totalWaves: CAMPAIGN_WAVES.length,
        waveName: this.currentWaveConfig.name,
        endless: this.endlessMode,
        atp: Math.round(this.atp),
        rawMaterials: Math.round(this.rawMaterials),
        lactasePool: Math.round(this.lactasePool),
        glucose: Math.round(this.glucoseLevel),
        lactose: Math.round(this.lactoseLevel),
        operonOpen: this.operonOpen,
        mode: this.mode,
        capBound: this.capBound,
        lactoseBound: this.lactoseBoundToRepressor,
        osmoticShock: this.osmoticShockTimer > 0,
        efficiency: this.getEfficiencyPercent(),
        statusKind: this.statusKind,
        statusMessage: this.statusMessage,
        player: {
          operonOpen: this.operonOpen,
          mode: this.mode,
          atp: Math.round(this.atp)
        }
      };
    }
  };

  // src/scenes/OperonScene.ts
  var OperonScene = class extends import_phaser.default.Scene {
    sim;
    sfx;
    bgImage;
    worldGfx;
    hudGfx;
    overlayGfx;
    layout;
    coarsePointer = false;
    // HUD text elements
    txtGlucoseLabel;
    txtGlucoseVal;
    txtLactoseLabel;
    txtLactoseVal;
    txtWaveBadge;
    txtWaveNext;
    txtScore;
    txtAtp;
    txtRaw;
    txtLactase;
    txtStatus;
    txtPauseIcon;
    txtMuteIcon;
    // Track schematic labels
    txtSegCap;
    txtSegP;
    txtSegO;
    txtSegZ;
    txtSegY;
    txtSegA;
    txtClampTag;
    txtChamberLegend;
    // Interactive zones & buttons
    operatorZone;
    pauseZone;
    muteZone;
    btnToggle;
    btnStd;
    btnDual;
    btnOver;
    // Overlay UI (Title / Pause / Victory / Game Over)
    overlayContainer;
    overlayTitle;
    overlaySubtitle;
    overlayStats;
    overlayPrimaryBtnBg;
    overlayPrimaryBtnTxt;
    overlayPrimaryZone;
    overlaySecondaryBtnBg;
    overlaySecondaryBtnTxt;
    overlaySecondaryZone;
    lastOverlayScreen = "";
    // Floating delta text pool
    deltaTexts = [];
    // Gamepad edge-trigger tracking
    prevGamepadButtons = [];
    constructor() {
      super({ key: "OperonScene" });
    }
    preload() {
      if (!this.textures.exists("bg_blueprint")) {
        this.load.image("bg_blueprint", "assets/bg_blueprint.png");
      }
    }
    create() {
      this.coarsePointer = isCoarsePointer();
      this.lastOverlayScreen = "";
      this.prevGamepadButtons = [];
      this.deltaTexts = [];
      this.sfx = new SoundEngine();
      this.sim = new OperonSimulation({
        onClamp: (open) => {
          this.sfx.playClamp(open);
          triggerHaptic(14);
        },
        onModeSwitch: (mode) => {
          this.sfx.playModeSwitch(mode);
          triggerHaptic(12);
        },
        onLactoseBind: () => this.sfx.playLactoseBind(),
        onTranscribe: (overload) => this.sfx.playTranscribeTick(overload),
        onAlert: (kind) => this.sfx.playAlert(kind),
        onResolution: (victory) => this.sfx.playResolution(victory),
        onScorePersist: (score, efficiency, victory) => {
          loadSaveData().then((prev) => {
            persistSaveData({
              bestScore: Math.max(prev.bestScore, score),
              bestEfficiency: Math.max(prev.bestEfficiency, efficiency),
              shiftsCompleted: prev.shiftsCompleted + (victory ? 1 : 0)
            });
          });
        }
      });
      loadSaveData().then((save) => {
        this.sim.setBestScore(save.bestScore);
      });
      this.bgImage = this.add.image(0, 0, "bg_blueprint").setOrigin(0.5, 0.5).setAlpha(0.75);
      this.worldGfx = this.add.graphics();
      this.hudGfx = this.add.graphics();
      this.createHudTexts();
      this.createTrackLabels();
      this.createInteractiveControls();
      this.createOverlayUi();
      this.bindKeyboard();
      this.input.on("pointerdown", () => {
        this.sfx.unlock();
      });
      this.recomputeLayout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      try {
        window.pillowfort?.gamepad?.hide?.();
      } catch {
      }
    }
    handleResize(gameSize) {
      if (!this.scene || !this.scene.isActive()) return;
      this.recomputeLayout(gameSize.width, gameSize.height);
    }
    createHudTexts() {
      const mono = { fontFamily: '"Space Mono", monospace', color: "#e2f4ff" };
      const head = { fontFamily: '"Chakra Petch", sans-serif', fontStyle: "bold", color: "#e2f4ff" };
      this.txtGlucoseLabel = this.add.text(0, 0, "GLUCOSE", { ...head, fontSize: "12px", color: "#7dd3fc" });
      this.txtGlucoseVal = this.add.text(0, 0, "80%", { ...mono, fontSize: "13px", color: "#e0f2fe" }).setOrigin(1, 0);
      this.txtLactoseLabel = this.add.text(0, 0, "LACTOSE", { ...head, fontSize: "12px", color: "#fbbf24" });
      this.txtLactoseVal = this.add.text(0, 0, "0%", { ...mono, fontSize: "13px", color: "#fef3c7" }).setOrigin(1, 0);
      this.txtWaveBadge = this.add.text(0, 0, "WAVE 1/6 \u2022 GLUCOSE BASELINE", {
        ...head,
        fontSize: "14px",
        color: "#38bdf8"
      }).setOrigin(0.5, 0);
      this.txtWaveNext = this.add.text(0, 0, "NEXT: LACTOSE ONLY", {
        ...mono,
        fontSize: "11px",
        color: "#94a3b8"
      }).setOrigin(0.5, 0);
      this.txtScore = this.add.text(0, 0, "SCORE 0", { ...mono, fontSize: "13px", color: "#f8fafc" }).setOrigin(1, 0);
      this.txtAtp = this.add.text(0, 0, "ATP 78%", { ...head, fontSize: "12px", color: "#22e5b8" });
      this.txtRaw = this.add.text(0, 0, "RAW 100%", { ...head, fontSize: "12px", color: "#c084fc" });
      this.txtLactase = this.add.text(0, 0, "LACTASE 18%", { ...mono, fontSize: "11px", color: "#5eead4" }).setOrigin(1, 0.5);
      this.txtStatus = this.add.text(0, 0, "", {
        ...head,
        fontSize: "14px",
        color: "#22e5b8",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.txtPauseIcon = this.add.text(0, 0, "II", { ...head, fontSize: "15px", color: "#cbd5e1" }).setOrigin(0.5);
      this.txtMuteIcon = this.add.text(0, 0, "SFX", { ...head, fontSize: "12px", color: "#38bdf8" }).setOrigin(0.5);
      for (let i = 0; i < 10; i++) {
        const t = this.add.text(0, 0, "", {
          fontFamily: '"Chakra Petch", sans-serif',
          fontStyle: "bold",
          fontSize: "15px",
          color: "#22e5b8",
          stroke: "#040a12",
          strokeThickness: 3
        }).setOrigin(0.5).setVisible(false);
        this.deltaTexts.push(t);
      }
    }
    createTrackLabels() {
      const segStyle = {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        color: "#e2f4ff",
        stroke: "#06111e",
        strokeThickness: 3
      };
      this.txtSegCap = this.add.text(0, 0, "CAP", { ...segStyle, color: "#34d399" }).setOrigin(0.5);
      this.txtSegP = this.add.text(0, 0, "PROMOTER (P)", segStyle).setOrigin(0.5);
      this.txtSegO = this.add.text(0, 0, "OPERATOR (O)", { ...segStyle, color: "#fbbf24" }).setOrigin(0.5);
      this.txtSegZ = this.add.text(0, 0, "lacZ", { ...segStyle, color: "#38bdf8" }).setOrigin(0.5);
      this.txtSegY = this.add.text(0, 0, "lacY", { ...segStyle, color: "#38bdf8" }).setOrigin(0.5);
      this.txtSegA = this.add.text(0, 0, "lacA", { ...segStyle, color: "#38bdf8" }).setOrigin(0.5);
      this.txtClampTag = this.add.text(0, 0, "REPRESSOR", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontStyle: "bold",
        fontSize: "11px",
        color: "#f8fafc",
        stroke: "#040a12",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.txtChamberLegend = this.add.text(0, 0, "\u25CF GLUCOSE (PREFERRED)   \u25C6 LACTOSE KEY (NEEDS LACTASE)", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#94a3b8"
      }).setOrigin(0, 0.5);
    }
    makeButton(label, sub, onClick) {
      const bg = this.add.graphics();
      const txtLabel = this.add.text(0, 0, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontStyle: "bold",
        fontSize: "15px",
        color: "#f8fafc"
      }).setOrigin(0.5, 0.5);
      const txtSub = this.add.text(0, 0, sub, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#94a3b8"
      }).setOrigin(0.5, 0.5);
      const zone = this.add.zone(0, 0, 120, 50).setInteractive({ useHandCursor: true });
      zone.on("pointerdown", () => {
        this.sfx.unlock();
        onClick();
      });
      return { bg, label: txtLabel, sub: txtSub, zone };
    }
    createInteractiveControls() {
      this.operatorZone = this.add.zone(0, 0, 120, 120).setInteractive({ useHandCursor: true });
      this.operatorZone.on("pointerdown", () => {
        this.sfx.unlock();
        if (this.sim.screen === "playing") {
          this.sim.toggleOperon();
        }
      });
      this.pauseZone = this.add.zone(0, 0, 44, 44).setInteractive({ useHandCursor: true });
      this.pauseZone.on("pointerdown", () => {
        this.sfx.unlock();
        if (this.sim.screen === "playing" || this.sim.screen === "paused") {
          this.sim.togglePause();
        }
      });
      this.muteZone = this.add.zone(0, 0, 44, 44).setInteractive({ useHandCursor: true });
      this.muteZone.on("pointerdown", () => {
        this.sfx.unlock();
        const muted = this.sfx.toggleMute();
        this.txtMuteIcon.setText(muted ? "MUTE" : "SFX");
        this.txtMuteIcon.setColor(muted ? "#64748b" : "#38bdf8");
      });
      const toggleSub = this.coarsePointer ? "TAP TO SWITCH" : "[SPACE] OR CLICK (O)";
      this.btnToggle = this.makeButton("OPERON: CLAMPED", toggleSub, () => this.sim.toggleOperon());
      this.btnStd = this.makeButton(this.coarsePointer ? "STANDARD" : "[1] STANDARD", "1x NORMAL", () => this.sim.setMode("standard"));
      this.btnDual = this.makeButton(this.coarsePointer ? "DUAL HARVEST" : "[2] DUAL HARVEST", "0.5x BOTH SUGARS", () => this.sim.setMode("dual"));
      this.btnOver = this.makeButton(this.coarsePointer ? "OVERLOAD" : "[3] OVERLOAD", "3x LACTASE", () => this.sim.setMode("overload"));
    }
    createOverlayUi() {
      this.overlayContainer = this.add.container(0, 0).setDepth(100);
      this.overlayGfx = this.add.graphics();
      this.overlayTitle = this.add.text(0, 0, "OPERON SWITCHBOARD", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontStyle: "bold",
        fontSize: "42px",
        color: "#e0f7ff",
        stroke: "#030b14",
        strokeThickness: 6,
        align: "center"
      }).setOrigin(0.5);
      this.overlaySubtitle = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "17px",
        color: "#bae6fd",
        align: "center",
        wordWrap: { width: 580 }
      }).setOrigin(0.5);
      this.overlayStats = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "14px",
        color: "#cbd5e1",
        align: "center",
        lineSpacing: 6
      }).setOrigin(0.5);
      this.overlayPrimaryBtnBg = this.add.graphics();
      this.overlayPrimaryBtnTxt = this.add.text(0, 0, "START SHIFT", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontStyle: "bold",
        fontSize: "20px",
        color: "#04121d"
      }).setOrigin(0.5);
      this.overlayPrimaryZone = this.add.zone(0, 0, 240, 54).setInteractive({ useHandCursor: true });
      this.overlayPrimaryZone.on("pointerdown", () => {
        this.sfx.unlock();
        this.handleOverlayPrimary();
      });
      this.overlaySecondaryBtnBg = this.add.graphics();
      this.overlaySecondaryBtnTxt = this.add.text(0, 0, "ENDLESS SHIFT", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontStyle: "bold",
        fontSize: "16px",
        color: "#38bdf8"
      }).setOrigin(0.5);
      this.overlaySecondaryZone = this.add.zone(0, 0, 200, 46).setInteractive({ useHandCursor: true });
      this.overlaySecondaryZone.on("pointerdown", () => {
        this.sfx.unlock();
        this.handleOverlaySecondary();
      });
      this.overlayContainer.add([
        this.overlayGfx,
        this.overlayTitle,
        this.overlaySubtitle,
        this.overlayStats,
        this.overlayPrimaryBtnBg,
        this.overlayPrimaryBtnTxt,
        this.overlayPrimaryZone,
        this.overlaySecondaryBtnBg,
        this.overlaySecondaryBtnTxt,
        this.overlaySecondaryZone
      ]);
    }
    handleOverlayPrimary() {
      const s = this.sim.screen;
      if (s === "title" || s === "gameover" || s === "victory") {
        this.sim.startNewShift(false);
      } else if (s === "paused") {
        this.sim.togglePause();
      }
    }
    handleOverlaySecondary() {
      const s = this.sim.screen;
      if (s === "victory") {
        this.sim.continueEndless();
      } else if (s === "paused") {
        this.sim.startNewShift(false);
      }
    }
    bindKeyboard() {
      this.input.keyboard?.on("keydown-SPACE", () => {
        this.sfx.unlock();
        if (this.sim.screen === "playing") {
          this.sim.toggleOperon();
        } else if (this.sim.screen === "title" || this.sim.screen === "gameover" || this.sim.screen === "victory") {
          this.sim.startNewShift(false);
        } else if (this.sim.screen === "paused") {
          this.sim.togglePause();
        }
      });
      this.input.keyboard?.on("keydown-ENTER", () => {
        this.sfx.unlock();
        if (this.sim.screen !== "playing") {
          this.handleOverlayPrimary();
        }
      });
      this.input.keyboard?.on("keydown-ONE", () => {
        this.sfx.unlock();
        this.sim.setMode("standard");
      });
      this.input.keyboard?.on("keydown-TWO", () => {
        this.sfx.unlock();
        this.sim.setMode("dual");
      });
      this.input.keyboard?.on("keydown-THREE", () => {
        this.sfx.unlock();
        this.sim.setMode("overload");
      });
      this.input.keyboard?.on("keydown-P", () => {
        if (this.sim.screen === "playing" || this.sim.screen === "paused") {
          this.sim.togglePause();
        }
      });
      this.input.keyboard?.on("keydown-ESC", () => {
        if (this.sim.screen === "playing" || this.sim.screen === "paused") {
          this.sim.togglePause();
        }
      });
      this.input.keyboard?.on("keydown-M", () => {
        this.sfx.unlock();
        const muted = this.sfx.toggleMute();
        this.txtMuteIcon.setText(muted ? "MUTE" : "SFX");
        this.txtMuteIcon.setColor(muted ? "#64748b" : "#38bdf8");
      });
    }
    recomputeLayout(w, h) {
      const compact = h < 480 || w < 860;
      const pad = compact ? 10 : 18;
      const topBarH = compact ? 58 : 74;
      const deckH = compact ? 52 : 64;
      const deckY = h - pad - deckH;
      this.bgImage.setPosition(w / 2, h / 2);
      const scaleX = w / 2048;
      const scaleY = h / 1024;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
      const chamberTop = pad + topBarH + (compact ? 6 : 10);
      const statusH = compact ? 28 : 34;
      const trackAreaH = compact ? 116 : 168;
      const chamberH = Math.max(76, deckY - chamberTop - statusH - trackAreaH - (compact ? 14 : 24));
      const chamberRect = {
        x: pad,
        y: chamberTop,
        w: w - pad * 2,
        h: chamberH
      };
      const statusRect = {
        x: pad,
        y: chamberRect.y + chamberRect.h + (compact ? 6 : 10),
        w: w - pad * 2,
        h: statusH
      };
      const trackX = pad + (compact ? 14 : 28);
      const trackW = w - trackX * 2;
      const trackY = statusRect.y + statusRect.h + Math.round(trackAreaH * 0.62);
      const operatorX = trackX + trackW * 0.275;
      const operatorRect = {
        x: operatorX - (compact ? 42 : 56),
        y: trackY - (compact ? 66 : 88),
        w: compact ? 84 : 112,
        h: compact ? 96 : 126
      };
      const gap = compact ? 8 : 14;
      const totalDeckW = Math.min(w - pad * 2, 1080);
      const deckStartX = (w - totalDeckW) / 2;
      const toggleW = Math.round(totalDeckW * 0.34);
      const modeW = Math.floor((totalDeckW - toggleW - gap * 3) / 3);
      const btnToggle = { x: deckStartX, y: deckY, w: toggleW, h: deckH };
      const btnStd = { x: btnToggle.x + toggleW + gap, y: deckY, w: modeW, h: deckH };
      const btnDual = { x: btnStd.x + modeW + gap, y: deckY, w: modeW, h: deckH };
      const btnOver = { x: btnDual.x + modeW + gap, y: deckY, w: modeW, h: deckH };
      const iconSize = compact ? 36 : 42;
      const btnPause = { x: w - pad - iconSize, y: pad + (topBarH - iconSize) / 2, w: iconSize, h: iconSize };
      const btnMute = { x: btnPause.x - iconSize - 6, y: btnPause.y, w: iconSize, h: iconSize };
      this.layout = {
        w,
        h,
        compact,
        pad,
        topBarH,
        chamberRect,
        statusRect,
        trackY,
        trackX,
        trackW,
        operatorRect,
        deckY,
        deckH,
        btnToggle,
        btnStd,
        btnDual,
        btnOver,
        btnPause,
        btnMute
      };
      this.positionStaticUi();
      this.lastOverlayScreen = "";
    }
    positionStaticUi() {
      const L = this.layout;
      const fontScale = L.compact ? 0.86 : 1;
      const leftX = L.pad + (L.compact ? 48 : 14);
      const sensorW = Math.min(L.compact ? 175 : 230, L.w * 0.25);
      const row1Y = L.pad + (L.compact ? 8 : 12);
      const row2Y = L.pad + (L.compact ? 31 : 40);
      this.txtGlucoseLabel.setPosition(leftX, row1Y).setFontSize(`${Math.round(12 * fontScale)}px`);
      this.txtGlucoseVal.setPosition(leftX + sensorW, row1Y).setFontSize(`${Math.round(13 * fontScale)}px`);
      this.txtLactoseLabel.setPosition(leftX, row2Y).setFontSize(`${Math.round(12 * fontScale)}px`);
      this.txtLactoseVal.setPosition(leftX + sensorW, row2Y).setFontSize(`${Math.round(13 * fontScale)}px`);
      this.txtWaveBadge.setPosition(L.w * 0.5, L.pad + (L.compact ? 9 : 14)).setFontSize(`${Math.round(14 * fontScale)}px`);
      this.txtWaveNext.setPosition(L.w * 0.5, L.pad + (L.compact ? 30 : 39)).setFontSize(`${Math.round(11 * fontScale)}px`);
      const rightEnd = L.btnMute.x - (L.compact ? 10 : 16);
      const meterW = Math.min(L.compact ? 155 : 210, L.w * 0.23);
      const meterX = rightEnd - meterW;
      this.txtAtp.setPosition(meterX, row1Y).setFontSize(`${Math.round(12 * fontScale)}px`);
      this.txtScore.setPosition(rightEnd, row1Y).setFontSize(`${Math.round(12 * fontScale)}px`);
      this.txtRaw.setPosition(meterX, row2Y).setFontSize(`${Math.round(12 * fontScale)}px`);
      this.txtChamberLegend.setPosition(L.chamberRect.x + 12, L.chamberRect.y + 13).setFontSize(`${Math.round(11 * fontScale)}px`);
      this.txtLactase.setPosition(L.chamberRect.x + L.chamberRect.w - 12, L.chamberRect.y + 13).setFontSize(`${Math.round(11 * fontScale)}px`);
      this.txtStatus.setPosition(L.w / 2, L.statusRect.y + L.statusRect.h / 2).setFontSize(`${Math.round(14 * fontScale)}px`);
      const labelY = L.trackY + (L.compact ? 25 : 32);
      this.txtSegCap.setPosition(L.trackX + L.trackW * 0.06, labelY).setFontSize(`${Math.round(12 * fontScale)}px`);
      this.txtSegP.setPosition(L.trackX + L.trackW * 0.16, labelY).setFontSize(`${Math.round(12 * fontScale)}px`);
      this.txtSegO.setPosition(L.trackX + L.trackW * 0.275, labelY).setFontSize(`${Math.round(12 * fontScale)}px`);
      this.txtSegZ.setPosition(L.trackX + L.trackW * 0.44, labelY).setFontSize(`${Math.round(13 * fontScale)}px`);
      this.txtSegY.setPosition(L.trackX + L.trackW * 0.65, labelY).setFontSize(`${Math.round(13 * fontScale)}px`);
      this.txtSegA.setPosition(L.trackX + L.trackW * 0.85, labelY).setFontSize(`${Math.round(13 * fontScale)}px`);
      this.operatorZone.setPosition(L.operatorRect.x + L.operatorRect.w / 2, L.operatorRect.y + L.operatorRect.h / 2).setSize(L.operatorRect.w, L.operatorRect.h);
      this.pauseZone.setPosition(L.btnPause.x + L.btnPause.w / 2, L.btnPause.y + L.btnPause.h / 2).setSize(L.btnPause.w, L.btnPause.h);
      this.txtPauseIcon.setPosition(L.btnPause.x + L.btnPause.w / 2, L.btnPause.y + L.btnPause.h / 2);
      this.muteZone.setPosition(L.btnMute.x + L.btnMute.w / 2, L.btnMute.y + L.btnMute.h / 2).setSize(L.btnMute.w, L.btnMute.h);
      this.txtMuteIcon.setPosition(L.btnMute.x + L.btnMute.w / 2, L.btnMute.y + L.btnMute.h / 2);
      this.placeButton(this.btnToggle, L.btnToggle, L.compact);
      this.placeButton(this.btnStd, L.btnStd, L.compact);
      this.placeButton(this.btnDual, L.btnDual, L.compact);
      this.placeButton(this.btnOver, L.btnOver, L.compact);
    }
    placeButton(btn, rect, compact) {
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;
      btn.zone.setPosition(cx, cy).setSize(rect.w, rect.h);
      btn.label.setPosition(cx, cy - (compact ? 7 : 9)).setFontSize(compact ? "13px" : "15px");
      btn.sub.setPosition(cx, cy + (compact ? 11 : 13)).setFontSize(compact ? "10px" : "11px");
    }
    update(_time, delta) {
      this.pollHardwareGamepad();
      this.sim.step(delta / 1e3);
      this.renderFrame();
    }
    pollHardwareGamepad() {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const pressed = (idx) => {
        const now = Boolean(pad.buttons[idx]?.pressed);
        const prev = Boolean(this.prevGamepadButtons[idx]);
        this.prevGamepadButtons[idx] = now;
        return now && !prev;
      };
      if (pressed(0)) {
        this.sfx.unlock();
        if (this.sim.screen === "playing") this.sim.toggleOperon();
        else this.handleOverlayPrimary();
      }
      if (pressed(2)) this.sim.setMode("standard");
      if (pressed(3)) this.sim.setMode("dual");
      if (pressed(1)) this.sim.setMode("overload");
      if (pressed(9)) this.sim.togglePause();
    }
    renderFrame() {
      this.renderWorld();
      this.renderHud();
      this.renderDeckButtons();
      this.renderOverlay();
    }
    renderWorld() {
      const g = this.worldGfx;
      const L = this.layout;
      g.clear();
      const c = L.chamberRect;
      g.fillStyle(595492, 0.72);
      g.fillRoundedRect(c.x, c.y, c.w, c.h, 10);
      g.lineStyle(1.5, this.sim.enzymeDecayFlash > 0 ? 16096779 : 1981012, 0.9);
      g.strokeRoundedRect(c.x, c.y, c.w, c.h, 10);
      g.lineStyle(1, 1454410, 0.45);
      g.lineBetween(c.x + 10, c.y + c.h * 0.48, c.x + c.w - 10, c.y + c.h * 0.48);
      for (const orb of this.sim.lactaseOrbs) {
        const ox = c.x + orb.x * c.w;
        const oy = c.y + orb.y * c.h;
        const alpha = Math.max(0, 1 - orb.life / orb.maxLife);
        g.fillStyle(3003583, alpha * 0.25);
        g.fillCircle(ox, oy, 11);
        g.lineStyle(2, 3003583, alpha * 0.9);
        g.strokeCircle(ox, oy, 6);
      }
      for (const m of this.sim.sugarMolecules) {
        const mx = c.x + m.x * c.w;
        const my = c.y + m.y * c.h + Math.sin(m.phase) * 4;
        if (mx < c.x + 6 || mx > c.x + c.w - 6) continue;
        if (m.digested) {
          const r = 8 + (1 - m.digestFlash) * 14;
          g.lineStyle(2, 2287032, m.digestFlash);
          g.strokeCircle(mx, my, r);
          continue;
        }
        if (m.kind === "glucose") {
          g.fillStyle(3718648, 0.22);
          g.fillCircle(mx, my, 12);
          this.drawHexagon(g, mx, my, 7.5, 8246268, 805486);
        } else {
          g.fillStyle(16096779, 0.22);
          g.fillCircle(mx, my, 14);
          g.fillStyle(16096779, 0.85);
          g.fillCircle(mx - 4.5, my, 5);
          g.fillStyle(15235577, 0.85);
          g.fillCircle(mx + 4.5, my, 5);
          g.lineStyle(1.5, 16708551, 0.9);
          g.strokeCircle(mx - 4.5, my, 5);
          g.strokeCircle(mx + 4.5, my, 5);
        }
      }
      const tx = L.trackX;
      const tw = L.trackW;
      const ty = L.trackY;
      const railGap = L.compact ? 10 : 13;
      g.fillStyle(463648, 0.65);
      g.fillRoundedRect(tx - 10, ty - (L.compact ? 42 : 52), tw + 20, L.compact ? 84 : 102, 12);
      g.lineStyle(3, 959977, 0.85);
      g.lineBetween(tx, ty - railGap / 2, tx + tw, ty - railGap / 2);
      g.lineStyle(3, 1357990, 0.85);
      g.lineBetween(tx, ty + railGap / 2, tx + tw, ty + railGap / 2);
      const rungSpacing = 18;
      const scrollOffset = this.sim.elapsed * 18 % rungSpacing;
      g.lineStyle(1.5, 3718648, 0.35);
      for (let rx = tx + scrollOffset; rx < tx + tw; rx += rungSpacing) {
        g.lineBetween(rx, ty - railGap / 2, rx, ty + railGap / 2);
      }
      this.drawTrackSegment(g, tx + tw * 0.02, tw * 0.08, ty, railGap, 1096065, this.sim.capBound ? 0.65 : 0.16);
      this.drawTrackSegment(g, tx + tw * 0.11, tw * 0.1, ty, railGap, 3718648, 0.35);
      this.drawTrackSegment(
        g,
        tx + tw * 0.225,
        tw * 0.1,
        ty,
        railGap,
        this.sim.operonOpen ? 2287032 : 16007006,
        0.55
      );
      this.drawTrackSegment(g, tx + tw * 0.35, tw * 0.18, ty, railGap, 440020, 0.25 + this.sim.geneFlashZ * 0.65);
      this.drawTrackSegment(g, tx + tw * 0.56, tw * 0.18, ty, railGap, 440020, 0.25 + this.sim.geneFlashY * 0.65);
      this.drawTrackSegment(g, tx + tw * 0.77, tw * 0.17, ty, railGap, 440020, 0.25 + this.sim.geneFlashA * 0.65);
      const capX = tx + tw * 0.06;
      const capY = this.sim.capBound ? ty - railGap - 13 : ty - railGap - 34;
      g.fillStyle(this.sim.capBound ? 1096065 : 3359061, this.sim.capBound ? 0.9 : 0.45);
      g.fillRoundedRect(capX - 18, capY - 10, 36, 20, 6);
      g.lineStyle(1.5, this.sim.capBound ? 7268279 : 6583435, 0.9);
      g.strokeRoundedRect(capX - 18, capY - 10, 36, 20, 6);
      const opX = tx + tw * 0.275;
      const clampedY = ty - 2;
      const openY = ty - (L.compact ? 42 : 54);
      const clampY = clampedY + (openY - clampedY) * this.sim.clampAnim;
      const clampW = L.compact ? 46 : 56;
      const clampH = L.compact ? 26 : 32;
      g.lineStyle(2, 3359061, 0.8);
      g.lineBetween(opX, openY - 14, opX, ty - railGap / 2);
      const clampFill = this.sim.operonOpen ? 1013358 : 12456508;
      const clampStroke = this.sim.operonOpen ? 3003583 : 16478597;
      g.fillStyle(clampFill, 0.95);
      g.fillRoundedRect(opX - clampW / 2, clampY - clampH / 2, clampW, clampH, 7);
      g.lineStyle(2, clampStroke, 1);
      g.strokeRoundedRect(opX - clampW / 2, clampY - clampH / 2, clampW, clampH, 7);
      g.fillStyle(clampStroke, 0.9);
      g.fillRect(opX - 14, clampY + clampH / 2 - 2, 7, 7);
      g.fillRect(opX + 7, clampY + clampH / 2 - 2, 7, 7);
      this.txtClampTag.setPosition(opX, clampY).setText(this.sim.operonOpen ? "OPEN" : "CLAMP");
      if (this.sim.lactoseBoundToRepressor) {
        const keyX = opX + clampW / 2 + 6;
        const keyY = clampY;
        g.fillStyle(16096779, 0.32);
        g.fillCircle(keyX, keyY, 15);
        g.fillStyle(16096779, 1);
        g.fillCircle(keyX - 4, keyY, 5.5);
        g.fillStyle(15235577, 1);
        g.fillCircle(keyX + 4, keyY, 5.5);
        g.lineStyle(1.5, 16708551, 1);
        g.strokeCircle(keyX - 4, keyY, 5.5);
        g.strokeCircle(keyX + 4, keyY, 5.5);
      }
      for (const p of this.sim.polymerases) {
        const px = tx + p.x * tw;
        const py = ty;
        const col = p.blocked ? 16007006 : p.overload ? 15235577 : 3718648;
        g.fillStyle(col, 0.24);
        g.fillCircle(px, py, 16);
        g.fillStyle(col, 0.95);
        g.fillRoundedRect(px - 11, py - 9, 22, 18, 8);
        g.lineStyle(2, 16777215, 0.9);
        g.strokeRoundedRect(px - 11, py - 9, 22, 18, 8);
        if (!p.blocked && p.x > 0.34) {
          g.lineStyle(2, p.overload ? 15772668 : 6220500, 0.85);
          g.beginPath();
          for (let s = 0; s <= 16; s += 4) {
            const sx = px - 12 - s;
            const sy = py - 12 - s * 0.7 + Math.sin(this.sim.elapsed * 12 + s * 0.6) * 3;
            if (s === 0) g.moveTo(sx, sy);
            else g.lineTo(sx, sy);
          }
          g.strokePath();
        }
      }
      for (let i = 0; i < this.deltaTexts.length; i++) {
        const txt = this.deltaTexts[i];
        const d = this.sim.floatingDeltas[i];
        if (!d) {
          txt.setVisible(false);
          continue;
        }
        const alpha = Math.max(0, 1 - d.age / d.duration);
        txt.setVisible(true).setText(d.text).setColor(d.color).setAlpha(alpha).setPosition(L.w * d.x, L.h * d.y);
      }
    }
    drawTrackSegment(g, x, w, y, railGap, color, alpha) {
      g.fillStyle(color, alpha * 0.45);
      g.fillRoundedRect(x, y - railGap - 4, w, railGap * 2 + 8, 5);
      g.lineStyle(1.5, color, Math.min(1, alpha + 0.25));
      g.strokeRoundedRect(x, y - railGap - 4, w, railGap * 2 + 8, 5);
    }
    drawHexagon(g, cx, cy, r, stroke, fill) {
      g.fillStyle(fill, 0.9);
      g.lineStyle(1.8, stroke, 1);
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 3 * i - Math.PI / 6;
        const vx = cx + Math.cos(a) * r;
        const vy = cy + Math.sin(a) * r;
        if (i === 0) g.moveTo(vx, vy);
        else g.lineTo(vx, vy);
      }
      g.closePath();
      g.fillPath();
      g.strokePath();
    }
    renderHud() {
      const g = this.hudGfx;
      const L = this.layout;
      g.clear();
      g.fillStyle(463648, 0.88);
      g.fillRoundedRect(L.pad, L.pad, L.w - L.pad * 2, L.topBarH, 10);
      g.lineStyle(1.5, this.sim.osmoticShockTimer > 0 ? 11032055 : 1981012, 0.95);
      g.strokeRoundedRect(L.pad, L.pad, L.w - L.pad * 2, L.topBarH, 10);
      const leftX = L.pad + (L.compact ? 48 : 14);
      const sensorW = Math.min(L.compact ? 175 : 230, L.w * 0.25);
      const bar1Y = L.pad + (L.compact ? 23 : 29);
      const bar2Y = L.pad + (L.compact ? 46 : 57);
      const barH = L.compact ? 5 : 7;
      const shock = this.sim.osmoticShockTimer > 0;
      const gPct = shock ? this.sim.shockGlitchSeed * 37 % 100 / 100 : this.sim.glucoseLevel / 100;
      const lPct = shock ? (this.sim.shockGlitchSeed * 61 + 29) % 100 / 100 : this.sim.lactoseLevel / 100;
      this.drawGauge(g, leftX, bar1Y, sensorW, barH, gPct, shock ? 11032055 : 3718648);
      this.drawGauge(g, leftX, bar2Y, sensorW, barH, lPct, shock ? 11032055 : 16096779);
      if (shock) {
        this.txtGlucoseVal.setText("ERR##%").setColor("#c084fc");
        this.txtLactoseVal.setText("ERR##%").setColor("#c084fc");
      } else {
        this.txtGlucoseVal.setText(`${Math.round(this.sim.glucoseLevel)}%`).setColor("#e0f2fe");
        this.txtLactoseVal.setText(`${Math.round(this.sim.lactoseLevel)}%`).setColor("#fef3c7");
      }
      const wave = this.sim.getCurrentWave();
      const nextWave = this.sim.getNextWave();
      const waveLabel = this.sim.endlessMode ? `WAVE ${wave.index} \u2022 ${wave.name}` : `WAVE ${wave.index}/${CAMPAIGN_WAVES.length} \u2022 ${wave.name}`;
      this.txtWaveBadge.setText(waveLabel);
      this.txtWaveNext.setText(
        !this.sim.endlessMode && wave.index === CAMPAIGN_WAVES.length ? "FINAL WAVE \u2022 COMPLETE SHIFT" : `NEXT: ${nextWave.shortLabel}`
      );
      const waveBarW = Math.min(L.compact ? 170 : 240, L.w * 0.26);
      const waveBarX = L.w * 0.5 - waveBarW / 2;
      const waveBarY = L.pad + L.topBarH - (L.compact ? 9 : 11);
      this.drawGauge(g, waveBarX, waveBarY, waveBarW, 4, Math.min(1, this.sim.waveTime / wave.duration), 3718648);
      const rightEnd = L.btnMute.x - (L.compact ? 10 : 16);
      const meterW = Math.min(L.compact ? 155 : 210, L.w * 0.23);
      const meterX = rightEnd - meterW;
      const atpColor = this.sim.atp >= 55 ? 2287032 : this.sim.atp >= 28 ? 16096779 : 16007006;
      this.drawGauge(g, meterX, bar1Y, meterW, barH, this.sim.atp / 100, atpColor);
      this.drawGauge(g, meterX, bar2Y, meterW, barH, this.sim.rawMaterials / 100, 12616956);
      this.txtAtp.setText(`ATP ${Math.round(this.sim.atp)}%`).setColor(
        this.sim.atp >= 55 ? "#22e5b8" : this.sim.atp >= 28 ? "#fbbf24" : "#fb7185"
      );
      this.txtRaw.setText(`RAW ${Math.round(this.sim.rawMaterials)}%`);
      this.txtScore.setText(`SCORE ${Math.floor(this.sim.score)}`);
      this.txtLactase.setText(`LACTASE POOL: ${Math.round(this.sim.lactasePool)}%`);
      this.drawIconButton(g, L.btnPause, this.sim.screen === "paused" ? 3718648 : 1981012);
      this.drawIconButton(g, L.btnMute, this.sfx.isMuted() ? 3359061 : 1981012);
      this.txtPauseIcon.setText(this.sim.screen === "paused" ? "\u25B6" : "II");
      const statusColors = {
        optimal: { border: 2287032, text: "#22e5b8" },
        caution: { border: 16096779, text: "#fbbf24" },
        waste: { border: 16007006, text: "#fb7185" },
        starve: { border: 16007006, text: "#fb7185" },
        shock: { border: 11032055, text: "#d8b4fe" }
      };
      const st = statusColors[this.sim.statusKind] ?? statusColors.optimal;
      g.fillStyle(463648, 0.88);
      g.fillRoundedRect(L.statusRect.x, L.statusRect.y, L.statusRect.w, L.statusRect.h, 8);
      g.lineStyle(1.5, st.border, 0.9);
      g.strokeRoundedRect(L.statusRect.x, L.statusRect.y, L.statusRect.w, L.statusRect.h, 8);
      this.txtStatus.setText(this.sim.statusMessage).setColor(st.text);
    }
    drawGauge(g, x, y, w, h, pct, color) {
      const clamped = Math.max(0, Math.min(1, pct));
      g.fillStyle(991798, 0.95);
      g.fillRoundedRect(x, y, w, h, h / 2);
      if (clamped > 0.01) {
        g.fillStyle(color, 0.95);
        g.fillRoundedRect(x, y, Math.max(h, w * clamped), h, h / 2);
      }
    }
    drawIconButton(g, r, stroke) {
      g.fillStyle(793388, 0.92);
      g.fillRoundedRect(r.x, r.y, r.w, r.h, 8);
      g.lineStyle(1.5, stroke, 0.95);
      g.strokeRoundedRect(r.x, r.y, r.w, r.h, 8);
    }
    renderDeckButtons() {
      const L = this.layout;
      const open = this.sim.operonOpen;
      this.btnToggle.label.setText(open ? "OPERON: OPEN (ON)" : "OPERON: CLAMPED (OFF)");
      this.drawDeckBtn(
        this.btnToggle,
        L.btnToggle,
        true,
        open ? 413243 : 4982041,
        open ? 2287032 : 16007006
      );
      const mode = this.sim.mode;
      this.drawDeckBtn(this.btnStd, L.btnStd, mode === "standard", 798024, 3718648);
      this.drawDeckBtn(this.btnDual, L.btnDual, mode === "dual", 3876360, 16096779);
      this.drawDeckBtn(this.btnOver, L.btnOver, mode === "overload", 3868516, 15235577);
    }
    drawDeckBtn(btn, rect, active, activeFill, accent) {
      btn.bg.clear();
      btn.bg.fillStyle(active ? activeFill : 661286, active ? 0.96 : 0.85);
      btn.bg.fillRoundedRect(rect.x, rect.y, rect.w, rect.h, 10);
      btn.bg.lineStyle(active ? 2.5 : 1.5, active ? accent : 1981012, 1);
      btn.bg.strokeRoundedRect(rect.x, rect.y, rect.w, rect.h, 10);
      btn.label.setColor(active ? "#ffffff" : "#94a3b8");
      btn.sub.setColor(active ? "#e2f4ff" : "#64748b");
    }
    renderOverlay() {
      const s = this.sim.screen;
      if (s === "playing") {
        this.overlayContainer.setVisible(false);
        this.lastOverlayScreen = "playing";
        return;
      }
      this.overlayContainer.setVisible(true);
      if (this.lastOverlayScreen === s) return;
      this.lastOverlayScreen = s;
      const L = this.layout;
      const cx = L.w / 2;
      const cy = L.h / 2;
      const panelW = Math.min(L.w - 32, 620);
      const panelH = Math.min(L.h - 32, L.compact ? 310 : 380);
      const g = this.overlayGfx;
      g.clear();
      g.fillStyle(264980, 0.72);
      g.fillRect(0, 0, L.w, L.h);
      g.fillStyle(529700, 0.94);
      g.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 14);
      const accent = s === "gameover" ? 16007006 : s === "victory" ? 2287032 : 3718648;
      g.lineStyle(2, accent, 0.95);
      g.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 14);
      this.overlayTitle.setPosition(cx, cy - panelH * 0.31).setFontSize(L.compact ? "28px" : "40px");
      this.overlaySubtitle.setPosition(cx, cy - panelH * 0.11).setFontSize(L.compact ? "14px" : "17px").setWordWrapWidth(panelW - 48);
      this.overlayStats.setPosition(cx, cy + panelH * 0.08).setFontSize(L.compact ? "12px" : "14px").setWordWrapWidth(panelW - 44);
      let primaryLabel = "START SHIFT";
      let showSecondary = false;
      let secondaryLabel = "";
      if (s === "title") {
        this.overlayTitle.setText("OPERON SWITCHBOARD").setColor("#e0f7ff");
        this.overlaySubtitle.setText(
          "Keep E. coli energy-efficient: OPEN the lac operon only when Lactose is present and Glucose is absent."
        );
        this.overlayStats.setText(
          this.coarsePointer ? "TAP Operator or Switch to Clamp/Open\nUse Dual Harvest for mixed diets & Overload for surges" : "[SPACE] Clamp / Open Operon\n[1] Standard   \u2022   [2] Dual Harvest   \u2022   [3] Overload"
        );
        primaryLabel = "START SHIFT";
      } else if (s === "paused") {
        this.overlayTitle.setText("SHIFT PAUSED").setColor("#38bdf8");
        this.overlaySubtitle.setText(`Wave ${this.sim.getCurrentWave().index}: ${this.sim.getCurrentWave().name}`);
        this.overlayStats.setText(
          `SCORE: ${Math.floor(this.sim.score)}   \u2022   ATP: ${Math.round(this.sim.atp)}%   \u2022   EFFICIENCY: ${this.sim.getEfficiencyPercent()}%`
        );
        primaryLabel = "RESUME SHIFT";
        showSecondary = true;
        secondaryLabel = "RESTART";
      } else if (s === "victory") {
        this.overlayTitle.setText("SHIFT COMPLETE").setColor("#22e5b8");
        this.overlaySubtitle.setText("Colony maintained optimal lac operon gene regulation across all nutrient waves!");
        this.overlayStats.setText(
          `FINAL SCORE: ${Math.floor(this.sim.score)}   \u2022   BEST: ${Math.floor(this.sim.bestScore)}
EFFICIENCY: ${this.sim.getEfficiencyPercent()}%   \u2022   LACTOSE DIGESTED: ${this.sim.moleculesDigested}`
        );
        primaryLabel = "REPLAY SHIFT";
        showSecondary = true;
        secondaryLabel = "ENDLESS SHIFT";
      } else {
        this.overlayTitle.setText("COLONY COLLAPSE").setColor("#fb7185");
        this.overlaySubtitle.setText("ATP reserves depleted. Watch for glucose catabolite spikes and lactose surges.");
        this.overlayStats.setText(
          `WAVE REACHED: ${this.sim.getCurrentWave().index}   \u2022   SCORE: ${Math.floor(this.sim.score)}   \u2022   BEST: ${Math.floor(this.sim.bestScore)}
EFFICIENCY: ${this.sim.getEfficiencyPercent()}%   \u2022   LACTOSE DIGESTED: ${this.sim.moleculesDigested}`
        );
        primaryLabel = "RETRY SHIFT";
      }
      const btnY = cy + panelH * 0.32;
      const btnW = showSecondary ? Math.min(200, panelW * 0.38) : 230;
      const btnH = L.compact ? 46 : 52;
      const primaryX = showSecondary ? cx - btnW / 2 - 10 : cx;
      this.overlayPrimaryBtnBg.clear();
      this.overlayPrimaryBtnBg.fillStyle(accent, 1);
      this.overlayPrimaryBtnBg.fillRoundedRect(primaryX - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
      this.overlayPrimaryBtnTxt.setText(primaryLabel).setPosition(primaryX, btnY);
      this.overlayPrimaryZone.setPosition(primaryX, btnY).setSize(btnW, btnH);
      if (showSecondary) {
        const secX = cx + btnW / 2 + 10;
        this.overlaySecondaryBtnBg.setVisible(true).clear();
        this.overlaySecondaryBtnBg.fillStyle(794163, 1);
        this.overlaySecondaryBtnBg.fillRoundedRect(secX - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
        this.overlaySecondaryBtnBg.lineStyle(2, 3718648, 1);
        this.overlaySecondaryBtnBg.strokeRoundedRect(secX - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
        this.overlaySecondaryBtnTxt.setVisible(true).setText(secondaryLabel).setPosition(secX, btnY);
        this.overlaySecondaryZone.setVisible(true).setActive(true).setPosition(secX, btnY).setSize(btnW, btnH);
      } else {
        this.overlaySecondaryBtnBg.setVisible(false);
        this.overlaySecondaryBtnTxt.setVisible(false);
        this.overlaySecondaryZone.setVisible(false).setActive(false);
      }
    }
  };

  // src/main.ts
  function boot() {
    const container = document.getElementById("game-container");
    const width = window.innerWidth || 1280;
    const height = window.innerHeight || 720;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container ?? "game-container",
      width,
      height,
      backgroundColor: "#07101a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [OperonScene]
    });
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const getScene = () => {
      const s = game.scene.getScene("OperonScene");
      return s && s.sim ? s : null;
    };
    const handle = {
      get state() {
        const s = getScene();
        if (!s) {
          return {
            screen: "title",
            score: 0,
            bestScore: 0,
            lives: 1,
            wave: 1,
            totalWaves: 6,
            waveName: "GLUCOSE BASELINE",
            endless: false,
            atp: 78,
            rawMaterials: 100,
            lactasePool: 18,
            glucose: 80,
            lactose: 0,
            operonOpen: false,
            mode: "standard",
            capBound: false,
            lactoseBound: false,
            osmoticShock: false,
            efficiency: 100,
            statusKind: "optimal",
            statusMessage: "Booting...",
            player: { operonOpen: false, mode: "standard", atp: 78 }
          };
        }
        return s.sim.getSnapshot();
      },
      sim(seconds) {
        const s = getScene();
        if (!s) return;
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          s.sim.step(dt);
        }
      },
      pause() {
        const s = getScene();
        if (s && s.sim.screen === "playing") s.sim.togglePause();
      },
      resume() {
        const s = getScene();
        if (s && s.sim.screen === "paused") s.sim.togglePause();
      },
      start() {
        const s = getScene();
        if (s) s.sim.startNewShift(false);
      },
      toggleOperon() {
        const s = getScene();
        if (s) s.sim.toggleOperon();
      },
      setMode(mode) {
        const s = getScene();
        if (s) s.sim.setMode(mode);
      }
    };
    window.game = handle;
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(boot).catch(boot);
  } else {
    boot();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWdqUlRKdS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvT3Blcm9uU2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBPcGVyb25TY2VuZSB9IGZyb20gJy4vc2NlbmVzL09wZXJvblNjZW5lJztcbmltcG9ydCB7IEdhbWVIYW5kbGUsIE9wZXJvbk1vZGUgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gYm9vdCgpOiB2b2lkIHtcbiAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJyk7XG4gIGNvbnN0IHdpZHRoID0gd2luZG93LmlubmVyV2lkdGggfHwgMTI4MDtcbiAgY29uc3QgaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMDtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6IGNvbnRhaW5lciA/PyAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoLFxuICAgIGhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcxMDFhJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbT3Blcm9uU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZShQaGFzZXIuQ29yZS5FdmVudHMuUkVBRFksICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3QgZ2V0U2NlbmUgPSAoKTogT3Blcm9uU2NlbmUgfCBudWxsID0+IHtcbiAgICBjb25zdCBzID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnT3Blcm9uU2NlbmUnKSBhcyB1bmtub3duIGFzIE9wZXJvblNjZW5lIHwgbnVsbDtcbiAgICByZXR1cm4gcyAmJiBzLnNpbSA/IHMgOiBudWxsO1xuICB9O1xuXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBzID0gZ2V0U2NlbmUoKTtcbiAgICAgIGlmICghcykge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHNjcmVlbjogJ3RpdGxlJyBhcyBjb25zdCxcbiAgICAgICAgICBzY29yZTogMCxcbiAgICAgICAgICBiZXN0U2NvcmU6IDAsXG4gICAgICAgICAgbGl2ZXM6IDEsXG4gICAgICAgICAgd2F2ZTogMSxcbiAgICAgICAgICB0b3RhbFdhdmVzOiA2LFxuICAgICAgICAgIHdhdmVOYW1lOiAnR0xVQ09TRSBCQVNFTElORScsXG4gICAgICAgICAgZW5kbGVzczogZmFsc2UsXG4gICAgICAgICAgYXRwOiA3OCxcbiAgICAgICAgICByYXdNYXRlcmlhbHM6IDEwMCxcbiAgICAgICAgICBsYWN0YXNlUG9vbDogMTgsXG4gICAgICAgICAgZ2x1Y29zZTogODAsXG4gICAgICAgICAgbGFjdG9zZTogMCxcbiAgICAgICAgICBvcGVyb25PcGVuOiBmYWxzZSxcbiAgICAgICAgICBtb2RlOiAnc3RhbmRhcmQnIGFzIGNvbnN0LFxuICAgICAgICAgIGNhcEJvdW5kOiBmYWxzZSxcbiAgICAgICAgICBsYWN0b3NlQm91bmQ6IGZhbHNlLFxuICAgICAgICAgIG9zbW90aWNTaG9jazogZmFsc2UsXG4gICAgICAgICAgZWZmaWNpZW5jeTogMTAwLFxuICAgICAgICAgIHN0YXR1c0tpbmQ6ICdvcHRpbWFsJyBhcyBjb25zdCxcbiAgICAgICAgICBzdGF0dXNNZXNzYWdlOiAnQm9vdGluZy4uLicsXG4gICAgICAgICAgcGxheWVyOiB7IG9wZXJvbk9wZW46IGZhbHNlLCBtb2RlOiAnc3RhbmRhcmQnIGFzIGNvbnN0LCBhdHA6IDc4IH0sXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICByZXR1cm4gcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHMgPSBnZXRTY2VuZSgpO1xuICAgICAgaWYgKCFzKSByZXR1cm47XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzLnNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgY29uc3QgcyA9IGdldFNjZW5lKCk7XG4gICAgICBpZiAocyAmJiBzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykgcy5zaW0udG9nZ2xlUGF1c2UoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGNvbnN0IHMgPSBnZXRTY2VuZSgpO1xuICAgICAgaWYgKHMgJiYgcy5zaW0uc2NyZWVuID09PSAncGF1c2VkJykgcy5zaW0udG9nZ2xlUGF1c2UoKTtcbiAgICB9LFxuICAgIHN0YXJ0KCkge1xuICAgICAgY29uc3QgcyA9IGdldFNjZW5lKCk7XG4gICAgICBpZiAocykgcy5zaW0uc3RhcnROZXdTaGlmdChmYWxzZSk7XG4gICAgfSxcbiAgICB0b2dnbGVPcGVyb24oKSB7XG4gICAgICBjb25zdCBzID0gZ2V0U2NlbmUoKTtcbiAgICAgIGlmIChzKSBzLnNpbS50b2dnbGVPcGVyb24oKTtcbiAgICB9LFxuICAgIHNldE1vZGUobW9kZTogT3Blcm9uTW9kZSkge1xuICAgICAgY29uc3QgcyA9IGdldFNjZW5lKCk7XG4gICAgICBpZiAocykgcy5zaW0uc2V0TW9kZShtb2RlKTtcbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG5pZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbihib290KS5jYXRjaChib290KTtcbn0gZWxzZSB7XG4gIGJvb3QoKTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTb3VuZEVuZ2luZSB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGlzQ29hcnNlUG9pbnRlciwgbG9hZFNhdmVEYXRhLCBwZXJzaXN0U2F2ZURhdGEsIHRyaWdnZXJIYXB0aWMgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBDQU1QQUlHTl9XQVZFUywgT3Blcm9uU2ltdWxhdGlvbiB9IGZyb20gJy4uL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgT3Blcm9uTW9kZSB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFJlY3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBMYXlvdXRNZXRyaWNzIHtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGNvbXBhY3Q6IGJvb2xlYW47XG4gIHBhZDogbnVtYmVyO1xuICB0b3BCYXJIOiBudW1iZXI7XG4gIGNoYW1iZXJSZWN0OiBSZWN0O1xuICBzdGF0dXNSZWN0OiBSZWN0O1xuICB0cmFja1k6IG51bWJlcjtcbiAgdHJhY2tYOiBudW1iZXI7XG4gIHRyYWNrVzogbnVtYmVyO1xuICBvcGVyYXRvclJlY3Q6IFJlY3Q7XG4gIGRlY2tZOiBudW1iZXI7XG4gIGRlY2tIOiBudW1iZXI7XG4gIGJ0blRvZ2dsZTogUmVjdDtcbiAgYnRuU3RkOiBSZWN0O1xuICBidG5EdWFsOiBSZWN0O1xuICBidG5PdmVyOiBSZWN0O1xuICBidG5QYXVzZTogUmVjdDtcbiAgYnRuTXV0ZTogUmVjdDtcbn1cblxuaW50ZXJmYWNlIEJ1dHRvblZpZXcge1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHN1YjogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xufVxuXG5leHBvcnQgY2xhc3MgT3Blcm9uU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgc2ltITogT3Blcm9uU2ltdWxhdGlvbjtcbiAgcHVibGljIHNmeCE6IFNvdW5kRW5naW5lO1xuXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB3b3JsZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgb3ZlcmxheUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIGxheW91dCE6IExheW91dE1ldHJpY3M7XG4gIHByaXZhdGUgY29hcnNlUG9pbnRlciA9IGZhbHNlO1xuXG4gIC8vIEhVRCB0ZXh0IGVsZW1lbnRzXG4gIHByaXZhdGUgdHh0R2x1Y29zZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0R2x1Y29zZVZhbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dExhY3Rvc2VMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dExhY3Rvc2VWYWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRXYXZlQmFkZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRXYXZlTmV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dFNjb3JlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0QXRwITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0UmF3ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0TGFjdGFzZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dFN0YXR1cyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dFBhdXNlSWNvbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dE11dGVJY29uITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gVHJhY2sgc2NoZW1hdGljIGxhYmVsc1xuICBwcml2YXRlIHR4dFNlZ0NhcCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dFNlZ1AhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRTZWdPITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0U2VnWiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dFNlZ1khOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRTZWdBITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0Q2xhbXBUYWchOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRDaGFtYmVyTGVnZW5kITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gSW50ZXJhY3RpdmUgem9uZXMgJiBidXR0b25zXG4gIHByaXZhdGUgb3BlcmF0b3Jab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgcGF1c2Vab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgbXV0ZVpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSBidG5Ub2dnbGUhOiBCdXR0b25WaWV3O1xuICBwcml2YXRlIGJ0blN0ZCE6IEJ1dHRvblZpZXc7XG4gIHByaXZhdGUgYnRuRHVhbCE6IEJ1dHRvblZpZXc7XG4gIHByaXZhdGUgYnRuT3ZlciE6IEJ1dHRvblZpZXc7XG5cbiAgLy8gT3ZlcmxheSBVSSAoVGl0bGUgLyBQYXVzZSAvIFZpY3RvcnkgLyBHYW1lIE92ZXIpXG4gIHByaXZhdGUgb3ZlcmxheUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgb3ZlcmxheVRpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3ZlcmxheVN1YnRpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3ZlcmxheVN0YXRzITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3ZlcmxheVByaW1hcnlCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvdmVybGF5UHJpbWFyeUJ0blR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG92ZXJsYXlQcmltYXJ5Wm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIG92ZXJsYXlTZWNvbmRhcnlCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvdmVybGF5U2Vjb25kYXJ5QnRuVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3ZlcmxheVNlY29uZGFyeVpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSBsYXN0T3ZlcmxheVNjcmVlbiA9ICcnO1xuXG4gIC8vIEZsb2F0aW5nIGRlbHRhIHRleHQgcG9vbFxuICBwcml2YXRlIGRlbHRhVGV4dHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcblxuICAvLyBHYW1lcGFkIGVkZ2UtdHJpZ2dlciB0cmFja2luZ1xuICBwcml2YXRlIHByZXZHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdPcGVyb25TY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdiZ19ibHVlcHJpbnQnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdiZ19ibHVlcHJpbnQnLCAnYXNzZXRzL2JnX2JsdWVwcmludC5wbmcnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY29hcnNlUG9pbnRlciA9IGlzQ29hcnNlUG9pbnRlcigpO1xuICAgIHRoaXMubGFzdE92ZXJsYXlTY3JlZW4gPSAnJztcbiAgICB0aGlzLnByZXZHYW1lcGFkQnV0dG9ucyA9IFtdO1xuICAgIHRoaXMuZGVsdGFUZXh0cyA9IFtdO1xuXG4gICAgdGhpcy5zZnggPSBuZXcgU291bmRFbmdpbmUoKTtcbiAgICB0aGlzLnNpbSA9IG5ldyBPcGVyb25TaW11bGF0aW9uKHtcbiAgICAgIG9uQ2xhbXA6IChvcGVuKSA9PiB7XG4gICAgICAgIHRoaXMuc2Z4LnBsYXlDbGFtcChvcGVuKTtcbiAgICAgICAgdHJpZ2dlckhhcHRpYygxNCk7XG4gICAgICB9LFxuICAgICAgb25Nb2RlU3dpdGNoOiAobW9kZSkgPT4ge1xuICAgICAgICB0aGlzLnNmeC5wbGF5TW9kZVN3aXRjaChtb2RlKTtcbiAgICAgICAgdHJpZ2dlckhhcHRpYygxMik7XG4gICAgICB9LFxuICAgICAgb25MYWN0b3NlQmluZDogKCkgPT4gdGhpcy5zZngucGxheUxhY3Rvc2VCaW5kKCksXG4gICAgICBvblRyYW5zY3JpYmU6IChvdmVybG9hZCkgPT4gdGhpcy5zZngucGxheVRyYW5zY3JpYmVUaWNrKG92ZXJsb2FkKSxcbiAgICAgIG9uQWxlcnQ6IChraW5kKSA9PiB0aGlzLnNmeC5wbGF5QWxlcnQoa2luZCksXG4gICAgICBvblJlc29sdXRpb246ICh2aWN0b3J5KSA9PiB0aGlzLnNmeC5wbGF5UmVzb2x1dGlvbih2aWN0b3J5KSxcbiAgICAgIG9uU2NvcmVQZXJzaXN0OiAoc2NvcmUsIGVmZmljaWVuY3ksIHZpY3RvcnkpID0+IHtcbiAgICAgICAgbG9hZFNhdmVEYXRhKCkudGhlbigocHJldikgPT4ge1xuICAgICAgICAgIHBlcnNpc3RTYXZlRGF0YSh7XG4gICAgICAgICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KHByZXYuYmVzdFNjb3JlLCBzY29yZSksXG4gICAgICAgICAgICBiZXN0RWZmaWNpZW5jeTogTWF0aC5tYXgocHJldi5iZXN0RWZmaWNpZW5jeSwgZWZmaWNpZW5jeSksXG4gICAgICAgICAgICBzaGlmdHNDb21wbGV0ZWQ6IHByZXYuc2hpZnRzQ29tcGxldGVkICsgKHZpY3RvcnkgPyAxIDogMCksXG4gICAgICAgICAgfSk7XG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIGxvYWRTYXZlRGF0YSgpLnRoZW4oKHNhdmUpID0+IHtcbiAgICAgIHRoaXMuc2ltLnNldEJlc3RTY29yZShzYXZlLmJlc3RTY29yZSk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGJsdWVwcmludFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZ19ibHVlcHJpbnQnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldEFscGhhKDAuNzUpO1xuXG4gICAgdGhpcy53b3JsZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5odWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5jcmVhdGVIdWRUZXh0cygpO1xuICAgIHRoaXMuY3JlYXRlVHJhY2tMYWJlbHMoKTtcbiAgICB0aGlzLmNyZWF0ZUludGVyYWN0aXZlQ29udHJvbHMoKTtcbiAgICB0aGlzLmNyZWF0ZU92ZXJsYXlVaSgpO1xuICAgIHRoaXMuYmluZEtleWJvYXJkKCk7XG5cbiAgICAvLyBVbmxvY2sgYXVkaW8gb24gZmlyc3QgcG9pbnRlciBvciBrZXkgaW50ZXJhY3Rpb25cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2Z4LnVubG9jaygpO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBsYXlvdXRcbiAgICB0aGlzLnJlY29tcHV0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB9KTtcblxuICAgIC8vIE5vdGlmeSBob3N0IHRvdWNoIGdhbWVwYWQgaWYgcHJlc2VudCAod2UgdXNlIG5hdGl2ZSBkaXJlY3QgdG91Y2ggYnV0dG9ucylcbiAgICB0cnkge1xuICAgICAgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LmhpZGU/LigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2NlbmUgfHwgIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgIHRoaXMucmVjb21wdXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVIdWRUZXh0cygpOiB2b2lkIHtcbiAgICBjb25zdCBtb25vID0geyBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsIGNvbG9yOiAnI2UyZjRmZicgfTtcbiAgICBjb25zdCBoZWFkID0geyBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyNlMmY0ZmYnIH07XG5cbiAgICB0aGlzLnR4dEdsdWNvc2VMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0dMVUNPU0UnLCB7IC4uLmhlYWQsIGZvbnRTaXplOiAnMTJweCcsIGNvbG9yOiAnIzdkZDNmYycgfSk7XG4gICAgdGhpcy50eHRHbHVjb3NlVmFsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnODAlJywgeyAuLi5tb25vLCBmb250U2l6ZTogJzEzcHgnLCBjb2xvcjogJyNlMGYyZmUnIH0pLnNldE9yaWdpbigxLCAwKTtcblxuICAgIHRoaXMudHh0TGFjdG9zZUxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnTEFDVE9TRScsIHsgLi4uaGVhZCwgZm9udFNpemU6ICcxMnB4JywgY29sb3I6ICcjZmJiZjI0JyB9KTtcbiAgICB0aGlzLnR4dExhY3Rvc2VWYWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcwJScsIHsgLi4ubW9ubywgZm9udFNpemU6ICcxM3B4JywgY29sb3I6ICcjZmVmM2M3JyB9KS5zZXRPcmlnaW4oMSwgMCk7XG5cbiAgICB0aGlzLnR4dFdhdmVCYWRnZSA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1dBVkUgMS82IFx1MjAyMiBHTFVDT1NFIEJBU0VMSU5FJywge1xuICAgICAgLi4uaGVhZCxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBjb2xvcjogJyMzOGJkZjgnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDApO1xuXG4gICAgdGhpcy50eHRXYXZlTmV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ05FWFQ6IExBQ1RPU0UgT05MWScsIHtcbiAgICAgIC4uLm1vbm8sXG4gICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwKTtcblxuICAgIHRoaXMudHh0U2NvcmUgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTQ09SRSAwJywgeyAuLi5tb25vLCBmb250U2l6ZTogJzEzcHgnLCBjb2xvcjogJyNmOGZhZmMnIH0pLnNldE9yaWdpbigxLCAwKTtcbiAgICB0aGlzLnR4dEF0cCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0FUUCA3OCUnLCB7IC4uLmhlYWQsIGZvbnRTaXplOiAnMTJweCcsIGNvbG9yOiAnIzIyZTViOCcgfSk7XG4gICAgdGhpcy50eHRSYXcgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdSQVcgMTAwJScsIHsgLi4uaGVhZCwgZm9udFNpemU6ICcxMnB4JywgY29sb3I6ICcjYzA4NGZjJyB9KTtcbiAgICB0aGlzLnR4dExhY3Rhc2UgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdMQUNUQVNFIDE4JScsIHsgLi4ubW9ubywgZm9udFNpemU6ICcxMXB4JywgY29sb3I6ICcjNWVlYWQ0JyB9KS5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIHRoaXMudHh0U3RhdHVzID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgLi4uaGVhZCxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBjb2xvcjogJyMyMmU1YjgnLFxuICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnR4dFBhdXNlSWNvbiA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0lJJywgeyAuLi5oZWFkLCBmb250U2l6ZTogJzE1cHgnLCBjb2xvcjogJyNjYmQ1ZTEnIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudHh0TXV0ZUljb24gPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTRlgnLCB7IC4uLmhlYWQsIGZvbnRTaXplOiAnMTJweCcsIGNvbG9yOiAnIzM4YmRmOCcgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnIzIyZTViOCcsXG4gICAgICAgIHN0cm9rZTogJyMwNDBhMTInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuZGVsdGFUZXh0cy5wdXNoKHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVHJhY2tMYWJlbHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VnU3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgY29sb3I6ICcjZTJmNGZmJyxcbiAgICAgIHN0cm9rZTogJyMwNjExMWUnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgIH07XG4gICAgdGhpcy50eHRTZWdDYXAgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdDQVAnLCB7IC4uLnNlZ1N0eWxlLCBjb2xvcjogJyMzNGQzOTknIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudHh0U2VnUCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1BST01PVEVSIChQKScsIHNlZ1N0eWxlKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnR4dFNlZ08gPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdPUEVSQVRPUiAoTyknLCB7IC4uLnNlZ1N0eWxlLCBjb2xvcjogJyNmYmJmMjQnIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudHh0U2VnWiA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ2xhY1onLCB7IC4uLnNlZ1N0eWxlLCBjb2xvcjogJyMzOGJkZjgnIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudHh0U2VnWSA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ2xhY1knLCB7IC4uLnNlZ1N0eWxlLCBjb2xvcjogJyMzOGJkZjgnIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudHh0U2VnQSA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ2xhY0EnLCB7IC4uLnNlZ1N0eWxlLCBjb2xvcjogJyMzOGJkZjgnIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50eHRDbGFtcFRhZyA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1JFUFJFU1NPUicsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICBzdHJva2U6ICcjMDQwYTEyJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudHh0Q2hhbWJlckxlZ2VuZCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1x1MjVDRiBHTFVDT1NFIChQUkVGRVJSRUQpICAgXHUyNUM2IExBQ1RPU0UgS0VZIChORUVEUyBMQUNUQVNFKScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgIH0pLnNldE9yaWdpbigwLCAwLjUpO1xuICB9XG5cbiAgcHJpdmF0ZSBtYWtlQnV0dG9uKGxhYmVsOiBzdHJpbmcsIHN1Yjogc3RyaW5nLCBvbkNsaWNrOiAoKSA9PiB2b2lkKTogQnV0dG9uVmlldyB7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IHR4dExhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIGNvbnN0IHR4dFN1YiA9IHRoaXMuYWRkLnRleHQoMCwgMCwgc3ViLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIGNvbnN0IHpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDEyMCwgNTApLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB6b25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2Z4LnVubG9jaygpO1xuICAgICAgb25DbGljaygpO1xuICAgIH0pO1xuICAgIHJldHVybiB7IGJnLCBsYWJlbDogdHh0TGFiZWwsIHN1YjogdHh0U3ViLCB6b25lIH07XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUludGVyYWN0aXZlQ29udHJvbHMoKTogdm9pZCB7XG4gICAgLy8gRGlyZWN0IHRhcC9jbGljayBvbiBPcGVyYXRvciBjbGFtcCBvbiB0aGUgRE5BIHRyYWNrXG4gICAgdGhpcy5vcGVyYXRvclpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDEyMCwgMTIwKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5vcGVyYXRvclpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZngudW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zaW0udG9nZ2xlT3Blcm9uKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnBhdXNlWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgNDQsIDQ0KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5wYXVzZVpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZngudW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycgfHwgdGhpcy5zaW0uc2NyZWVuID09PSAncGF1c2VkJykge1xuICAgICAgICB0aGlzLnNpbS50b2dnbGVQYXVzZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5tdXRlWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgNDQsIDQ0KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5tdXRlWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNmeC51bmxvY2soKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zZngudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy50eHRNdXRlSWNvbi5zZXRUZXh0KG11dGVkID8gJ01VVEUnIDogJ1NGWCcpO1xuICAgICAgdGhpcy50eHRNdXRlSWNvbi5zZXRDb2xvcihtdXRlZCA/ICcjNjQ3NDhiJyA6ICcjMzhiZGY4Jyk7XG4gICAgfSk7XG5cbiAgICBjb25zdCB0b2dnbGVTdWIgPSB0aGlzLmNvYXJzZVBvaW50ZXIgPyAnVEFQIFRPIFNXSVRDSCcgOiAnW1NQQUNFXSBPUiBDTElDSyAoTyknO1xuICAgIHRoaXMuYnRuVG9nZ2xlID0gdGhpcy5tYWtlQnV0dG9uKCdPUEVST046IENMQU1QRUQnLCB0b2dnbGVTdWIsICgpID0+IHRoaXMuc2ltLnRvZ2dsZU9wZXJvbigpKTtcbiAgICB0aGlzLmJ0blN0ZCA9IHRoaXMubWFrZUJ1dHRvbih0aGlzLmNvYXJzZVBvaW50ZXIgPyAnU1RBTkRBUkQnIDogJ1sxXSBTVEFOREFSRCcsICcxeCBOT1JNQUwnLCAoKSA9PiB0aGlzLnNpbS5zZXRNb2RlKCdzdGFuZGFyZCcpKTtcbiAgICB0aGlzLmJ0bkR1YWwgPSB0aGlzLm1ha2VCdXR0b24odGhpcy5jb2Fyc2VQb2ludGVyID8gJ0RVQUwgSEFSVkVTVCcgOiAnWzJdIERVQUwgSEFSVkVTVCcsICcwLjV4IEJPVEggU1VHQVJTJywgKCkgPT4gdGhpcy5zaW0uc2V0TW9kZSgnZHVhbCcpKTtcbiAgICB0aGlzLmJ0bk92ZXIgPSB0aGlzLm1ha2VCdXR0b24odGhpcy5jb2Fyc2VQb2ludGVyID8gJ09WRVJMT0FEJyA6ICdbM10gT1ZFUkxPQUQnLCAnM3ggTEFDVEFTRScsICgpID0+IHRoaXMuc2ltLnNldE1vZGUoJ292ZXJsb2FkJykpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVPdmVybGF5VWkoKTogdm9pZCB7XG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwMCk7XG4gICAgdGhpcy5vdmVybGF5R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMub3ZlcmxheVRpdGxlID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnT1BFUk9OIFNXSVRDSEJPQVJEJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBmb250U2l6ZTogJzQycHgnLFxuICAgICAgY29sb3I6ICcjZTBmN2ZmJyxcbiAgICAgIHN0cm9rZTogJyMwMzBiMTQnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5vdmVybGF5U3VidGl0bGUgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgY29sb3I6ICcjYmFlNmZkJyxcbiAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiA1ODAgfSxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMub3ZlcmxheVN0YXRzID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICBsaW5lU3BhY2luZzogNixcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMub3ZlcmxheVByaW1hcnlCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5vdmVybGF5UHJpbWFyeUJ0blR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NUQVJUIFNISUZUJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgY29sb3I6ICcjMDQxMjFkJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm92ZXJsYXlQcmltYXJ5Wm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMjQwLCA1NCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMub3ZlcmxheVByaW1hcnlab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2Z4LnVubG9jaygpO1xuICAgICAgdGhpcy5oYW5kbGVPdmVybGF5UHJpbWFyeSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5vdmVybGF5U2Vjb25kYXJ5QnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMub3ZlcmxheVNlY29uZGFyeUJ0blR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0VORExFU1MgU0hJRlQnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICBjb2xvcjogJyMzOGJkZjgnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMub3ZlcmxheVNlY29uZGFyeVpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDIwMCwgNDYpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLm92ZXJsYXlTZWNvbmRhcnlab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2Z4LnVubG9jaygpO1xuICAgICAgdGhpcy5oYW5kbGVPdmVybGF5U2Vjb25kYXJ5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMub3ZlcmxheUdmeCxcbiAgICAgIHRoaXMub3ZlcmxheVRpdGxlLFxuICAgICAgdGhpcy5vdmVybGF5U3VidGl0bGUsXG4gICAgICB0aGlzLm92ZXJsYXlTdGF0cyxcbiAgICAgIHRoaXMub3ZlcmxheVByaW1hcnlCdG5CZyxcbiAgICAgIHRoaXMub3ZlcmxheVByaW1hcnlCdG5UeHQsXG4gICAgICB0aGlzLm92ZXJsYXlQcmltYXJ5Wm9uZSxcbiAgICAgIHRoaXMub3ZlcmxheVNlY29uZGFyeUJ0bkJnLFxuICAgICAgdGhpcy5vdmVybGF5U2Vjb25kYXJ5QnRuVHh0LFxuICAgICAgdGhpcy5vdmVybGF5U2Vjb25kYXJ5Wm9uZSxcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlT3ZlcmxheVByaW1hcnkoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc2ltLnNjcmVlbjtcbiAgICBpZiAocyA9PT0gJ3RpdGxlJyB8fCBzID09PSAnZ2FtZW92ZXInIHx8IHMgPT09ICd2aWN0b3J5Jykge1xuICAgICAgdGhpcy5zaW0uc3RhcnROZXdTaGlmdChmYWxzZSk7XG4gICAgfSBlbHNlIGlmIChzID09PSAncGF1c2VkJykge1xuICAgICAgdGhpcy5zaW0udG9nZ2xlUGF1c2UoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZU92ZXJsYXlTZWNvbmRhcnkoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc2ltLnNjcmVlbjtcbiAgICBpZiAocyA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICB0aGlzLnNpbS5jb250aW51ZUVuZGxlc3MoKTtcbiAgICB9IGVsc2UgaWYgKHMgPT09ICdwYXVzZWQnKSB7XG4gICAgICB0aGlzLnNpbS5zdGFydE5ld1NoaWZ0KGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIHRoaXMuc2Z4LnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc2ltLnRvZ2dsZU9wZXJvbigpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zaW0uc2NyZWVuID09PSAnZ2FtZW92ZXInIHx8IHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICAgIHRoaXMuc2ltLnN0YXJ0TmV3U2hpZnQoZmFsc2UpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwYXVzZWQnKSB7XG4gICAgICAgIHRoaXMuc2ltLnRvZ2dsZVBhdXNlKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgIHRoaXMuc2Z4LnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlT3ZlcmxheVByaW1hcnkoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLU9ORScsICgpID0+IHtcbiAgICAgIHRoaXMuc2Z4LnVubG9jaygpO1xuICAgICAgdGhpcy5zaW0uc2V0TW9kZSgnc3RhbmRhcmQnKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1UV08nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNmeC51bmxvY2soKTtcbiAgICAgIHRoaXMuc2ltLnNldE1vZGUoJ2R1YWwnKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1USFJFRScsICgpID0+IHtcbiAgICAgIHRoaXMuc2Z4LnVubG9jaygpO1xuICAgICAgdGhpcy5zaW0uc2V0TW9kZSgnb3ZlcmxvYWQnKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1QJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BhdXNlZCcpIHtcbiAgICAgICAgdGhpcy5zaW0udG9nZ2xlUGF1c2UoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FU0MnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycgfHwgdGhpcy5zaW0uc2NyZWVuID09PSAncGF1c2VkJykge1xuICAgICAgICB0aGlzLnNpbS50b2dnbGVQYXVzZSgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLU0nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNmeC51bmxvY2soKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zZngudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy50eHRNdXRlSWNvbi5zZXRUZXh0KG11dGVkID8gJ01VVEUnIDogJ1NGWCcpO1xuICAgICAgdGhpcy50eHRNdXRlSWNvbi5zZXRDb2xvcihtdXRlZCA/ICcjNjQ3NDhiJyA6ICcjMzhiZGY4Jyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA4NjA7XG4gICAgY29uc3QgcGFkID0gY29tcGFjdCA/IDEwIDogMTg7XG4gICAgY29uc3QgdG9wQmFySCA9IGNvbXBhY3QgPyA1OCA6IDc0O1xuICAgIGNvbnN0IGRlY2tIID0gY29tcGFjdCA/IDUyIDogNjQ7XG4gICAgY29uc3QgZGVja1kgPSBoIC0gcGFkIC0gZGVja0g7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIGNsZWFubHlcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKTtcbiAgICBjb25zdCBzY2FsZVggPSB3IC8gMjA0ODtcbiAgICBjb25zdCBzY2FsZVkgPSBoIC8gMTAyNDtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpKTtcblxuICAgIGNvbnN0IGNoYW1iZXJUb3AgPSBwYWQgKyB0b3BCYXJIICsgKGNvbXBhY3QgPyA2IDogMTApO1xuICAgIGNvbnN0IHN0YXR1c0ggPSBjb21wYWN0ID8gMjggOiAzNDtcbiAgICBjb25zdCB0cmFja0FyZWFIID0gY29tcGFjdCA/IDExNiA6IDE2ODtcbiAgICBjb25zdCBjaGFtYmVySCA9IE1hdGgubWF4KDc2LCBkZWNrWSAtIGNoYW1iZXJUb3AgLSBzdGF0dXNIIC0gdHJhY2tBcmVhSCAtIChjb21wYWN0ID8gMTQgOiAyNCkpO1xuXG4gICAgY29uc3QgY2hhbWJlclJlY3Q6IFJlY3QgPSB7XG4gICAgICB4OiBwYWQsXG4gICAgICB5OiBjaGFtYmVyVG9wLFxuICAgICAgdzogdyAtIHBhZCAqIDIsXG4gICAgICBoOiBjaGFtYmVySCxcbiAgICB9O1xuXG4gICAgY29uc3Qgc3RhdHVzUmVjdDogUmVjdCA9IHtcbiAgICAgIHg6IHBhZCxcbiAgICAgIHk6IGNoYW1iZXJSZWN0LnkgKyBjaGFtYmVyUmVjdC5oICsgKGNvbXBhY3QgPyA2IDogMTApLFxuICAgICAgdzogdyAtIHBhZCAqIDIsXG4gICAgICBoOiBzdGF0dXNILFxuICAgIH07XG5cbiAgICBjb25zdCB0cmFja1ggPSBwYWQgKyAoY29tcGFjdCA/IDE0IDogMjgpO1xuICAgIGNvbnN0IHRyYWNrVyA9IHcgLSB0cmFja1ggKiAyO1xuICAgIGNvbnN0IHRyYWNrWSA9IHN0YXR1c1JlY3QueSArIHN0YXR1c1JlY3QuaCArIE1hdGgucm91bmQodHJhY2tBcmVhSCAqIDAuNjIpO1xuXG4gICAgY29uc3Qgb3BlcmF0b3JYID0gdHJhY2tYICsgdHJhY2tXICogMC4yNzU7XG4gICAgY29uc3Qgb3BlcmF0b3JSZWN0OiBSZWN0ID0ge1xuICAgICAgeDogb3BlcmF0b3JYIC0gKGNvbXBhY3QgPyA0MiA6IDU2KSxcbiAgICAgIHk6IHRyYWNrWSAtIChjb21wYWN0ID8gNjYgOiA4OCksXG4gICAgICB3OiBjb21wYWN0ID8gODQgOiAxMTIsXG4gICAgICBoOiBjb21wYWN0ID8gOTYgOiAxMjYsXG4gICAgfTtcblxuICAgIC8vIEJvdHRvbSBzd2l0Y2hib2FyZCBkZWNrIGJ1dHRvbnMgKDQgYnV0dG9ucyBhY3Jvc3MpXG4gICAgY29uc3QgZ2FwID0gY29tcGFjdCA/IDggOiAxNDtcbiAgICBjb25zdCB0b3RhbERlY2tXID0gTWF0aC5taW4odyAtIHBhZCAqIDIsIDEwODApO1xuICAgIGNvbnN0IGRlY2tTdGFydFggPSAodyAtIHRvdGFsRGVja1cpIC8gMjtcbiAgICBjb25zdCB0b2dnbGVXID0gTWF0aC5yb3VuZCh0b3RhbERlY2tXICogMC4zNCk7XG4gICAgY29uc3QgbW9kZVcgPSBNYXRoLmZsb29yKCh0b3RhbERlY2tXIC0gdG9nZ2xlVyAtIGdhcCAqIDMpIC8gMyk7XG5cbiAgICBjb25zdCBidG5Ub2dnbGU6IFJlY3QgPSB7IHg6IGRlY2tTdGFydFgsIHk6IGRlY2tZLCB3OiB0b2dnbGVXLCBoOiBkZWNrSCB9O1xuICAgIGNvbnN0IGJ0blN0ZDogUmVjdCA9IHsgeDogYnRuVG9nZ2xlLnggKyB0b2dnbGVXICsgZ2FwLCB5OiBkZWNrWSwgdzogbW9kZVcsIGg6IGRlY2tIIH07XG4gICAgY29uc3QgYnRuRHVhbDogUmVjdCA9IHsgeDogYnRuU3RkLnggKyBtb2RlVyArIGdhcCwgeTogZGVja1ksIHc6IG1vZGVXLCBoOiBkZWNrSCB9O1xuICAgIGNvbnN0IGJ0bk92ZXI6IFJlY3QgPSB7IHg6IGJ0bkR1YWwueCArIG1vZGVXICsgZ2FwLCB5OiBkZWNrWSwgdzogbW9kZVcsIGg6IGRlY2tIIH07XG5cbiAgICBjb25zdCBpY29uU2l6ZSA9IGNvbXBhY3QgPyAzNiA6IDQyO1xuICAgIGNvbnN0IGJ0blBhdXNlOiBSZWN0ID0geyB4OiB3IC0gcGFkIC0gaWNvblNpemUsIHk6IHBhZCArICh0b3BCYXJIIC0gaWNvblNpemUpIC8gMiwgdzogaWNvblNpemUsIGg6IGljb25TaXplIH07XG4gICAgY29uc3QgYnRuTXV0ZTogUmVjdCA9IHsgeDogYnRuUGF1c2UueCAtIGljb25TaXplIC0gNiwgeTogYnRuUGF1c2UueSwgdzogaWNvblNpemUsIGg6IGljb25TaXplIH07XG5cbiAgICB0aGlzLmxheW91dCA9IHtcbiAgICAgIHcsXG4gICAgICBoLFxuICAgICAgY29tcGFjdCxcbiAgICAgIHBhZCxcbiAgICAgIHRvcEJhckgsXG4gICAgICBjaGFtYmVyUmVjdCxcbiAgICAgIHN0YXR1c1JlY3QsXG4gICAgICB0cmFja1ksXG4gICAgICB0cmFja1gsXG4gICAgICB0cmFja1csXG4gICAgICBvcGVyYXRvclJlY3QsXG4gICAgICBkZWNrWSxcbiAgICAgIGRlY2tILFxuICAgICAgYnRuVG9nZ2xlLFxuICAgICAgYnRuU3RkLFxuICAgICAgYnRuRHVhbCxcbiAgICAgIGJ0bk92ZXIsXG4gICAgICBidG5QYXVzZSxcbiAgICAgIGJ0bk11dGUsXG4gICAgfTtcblxuICAgIHRoaXMucG9zaXRpb25TdGF0aWNVaSgpO1xuICAgIHRoaXMubGFzdE92ZXJsYXlTY3JlZW4gPSAnJzsgLy8gRm9yY2Ugb3ZlcmxheSByZS1sYXlvdXRcbiAgfVxuXG4gIHByaXZhdGUgcG9zaXRpb25TdGF0aWNVaSgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgZm9udFNjYWxlID0gTC5jb21wYWN0ID8gMC44NiA6IDE7XG5cbiAgICAvLyBUb3AgSFVEIHBvc2l0aW9uaW5nXG4gICAgY29uc3QgbGVmdFggPSBMLnBhZCArIChMLmNvbXBhY3QgPyA0OCA6IDE0KTsgLy8gQ2xlYXIgdG9wLWxlZnQgUGxheSBtZW51IG9uIHBob25lc1xuICAgIGNvbnN0IHNlbnNvclcgPSBNYXRoLm1pbihMLmNvbXBhY3QgPyAxNzUgOiAyMzAsIEwudyAqIDAuMjUpO1xuICAgIGNvbnN0IHJvdzFZID0gTC5wYWQgKyAoTC5jb21wYWN0ID8gOCA6IDEyKTtcbiAgICBjb25zdCByb3cyWSA9IEwucGFkICsgKEwuY29tcGFjdCA/IDMxIDogNDApO1xuXG4gICAgdGhpcy50eHRHbHVjb3NlTGFiZWwuc2V0UG9zaXRpb24obGVmdFgsIHJvdzFZKS5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDEyICogZm9udFNjYWxlKX1weGApO1xuICAgIHRoaXMudHh0R2x1Y29zZVZhbC5zZXRQb3NpdGlvbihsZWZ0WCArIHNlbnNvclcsIHJvdzFZKS5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDEzICogZm9udFNjYWxlKX1weGApO1xuXG4gICAgdGhpcy50eHRMYWN0b3NlTGFiZWwuc2V0UG9zaXRpb24obGVmdFgsIHJvdzJZKS5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDEyICogZm9udFNjYWxlKX1weGApO1xuICAgIHRoaXMudHh0TGFjdG9zZVZhbC5zZXRQb3NpdGlvbihsZWZ0WCArIHNlbnNvclcsIHJvdzJZKS5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDEzICogZm9udFNjYWxlKX1weGApO1xuXG4gICAgLy8gQ2VudGVyIFdhdmUgYmFkZ2VcbiAgICB0aGlzLnR4dFdhdmVCYWRnZS5zZXRQb3NpdGlvbihMLncgKiAwLjUsIEwucGFkICsgKEwuY29tcGFjdCA/IDkgOiAxNCkpLnNldEZvbnRTaXplKGAke01hdGgucm91bmQoMTQgKiBmb250U2NhbGUpfXB4YCk7XG4gICAgdGhpcy50eHRXYXZlTmV4dC5zZXRQb3NpdGlvbihMLncgKiAwLjUsIEwucGFkICsgKEwuY29tcGFjdCA/IDMwIDogMzkpKS5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDExICogZm9udFNjYWxlKX1weGApO1xuXG4gICAgLy8gUmlnaHQgQVRQIC8gUmF3IC8gU2NvcmVcbiAgICBjb25zdCByaWdodEVuZCA9IEwuYnRuTXV0ZS54IC0gKEwuY29tcGFjdCA/IDEwIDogMTYpO1xuICAgIGNvbnN0IG1ldGVyVyA9IE1hdGgubWluKEwuY29tcGFjdCA/IDE1NSA6IDIxMCwgTC53ICogMC4yMyk7XG4gICAgY29uc3QgbWV0ZXJYID0gcmlnaHRFbmQgLSBtZXRlclc7XG4gICAgdGhpcy50eHRBdHAuc2V0UG9zaXRpb24obWV0ZXJYLCByb3cxWSkuc2V0Rm9udFNpemUoYCR7TWF0aC5yb3VuZCgxMiAqIGZvbnRTY2FsZSl9cHhgKTtcbiAgICB0aGlzLnR4dFNjb3JlLnNldFBvc2l0aW9uKHJpZ2h0RW5kLCByb3cxWSkuc2V0Rm9udFNpemUoYCR7TWF0aC5yb3VuZCgxMiAqIGZvbnRTY2FsZSl9cHhgKTtcbiAgICB0aGlzLnR4dFJhdy5zZXRQb3NpdGlvbihtZXRlclgsIHJvdzJZKS5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDEyICogZm9udFNjYWxlKX1weGApO1xuXG4gICAgLy8gQ2hhbWJlciBsZWdlbmQgJiBsYWN0YXNlIG1ldGVyIGxhYmVsXG4gICAgdGhpcy50eHRDaGFtYmVyTGVnZW5kLnNldFBvc2l0aW9uKEwuY2hhbWJlclJlY3QueCArIDEyLCBMLmNoYW1iZXJSZWN0LnkgKyAxMykuc2V0Rm9udFNpemUoYCR7TWF0aC5yb3VuZCgxMSAqIGZvbnRTY2FsZSl9cHhgKTtcbiAgICB0aGlzLnR4dExhY3Rhc2Uuc2V0UG9zaXRpb24oTC5jaGFtYmVyUmVjdC54ICsgTC5jaGFtYmVyUmVjdC53IC0gMTIsIEwuY2hhbWJlclJlY3QueSArIDEzKS5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDExICogZm9udFNjYWxlKX1weGApO1xuXG4gICAgLy8gU3RhdHVzIGJhbm5lclxuICAgIHRoaXMudHh0U3RhdHVzLnNldFBvc2l0aW9uKEwudyAvIDIsIEwuc3RhdHVzUmVjdC55ICsgTC5zdGF0dXNSZWN0LmggLyAyKS5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDE0ICogZm9udFNjYWxlKX1weGApO1xuXG4gICAgLy8gRE5BIFRyYWNrIGxhYmVsc1xuICAgIGNvbnN0IGxhYmVsWSA9IEwudHJhY2tZICsgKEwuY29tcGFjdCA/IDI1IDogMzIpO1xuICAgIHRoaXMudHh0U2VnQ2FwLnNldFBvc2l0aW9uKEwudHJhY2tYICsgTC50cmFja1cgKiAwLjA2LCBsYWJlbFkpLnNldEZvbnRTaXplKGAke01hdGgucm91bmQoMTIgKiBmb250U2NhbGUpfXB4YCk7XG4gICAgdGhpcy50eHRTZWdQLnNldFBvc2l0aW9uKEwudHJhY2tYICsgTC50cmFja1cgKiAwLjE2LCBsYWJlbFkpLnNldEZvbnRTaXplKGAke01hdGgucm91bmQoMTIgKiBmb250U2NhbGUpfXB4YCk7XG4gICAgdGhpcy50eHRTZWdPLnNldFBvc2l0aW9uKEwudHJhY2tYICsgTC50cmFja1cgKiAwLjI3NSwgbGFiZWxZKS5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDEyICogZm9udFNjYWxlKX1weGApO1xuICAgIHRoaXMudHh0U2VnWi5zZXRQb3NpdGlvbihMLnRyYWNrWCArIEwudHJhY2tXICogMC40NCwgbGFiZWxZKS5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDEzICogZm9udFNjYWxlKX1weGApO1xuICAgIHRoaXMudHh0U2VnWS5zZXRQb3NpdGlvbihMLnRyYWNrWCArIEwudHJhY2tXICogMC42NSwgbGFiZWxZKS5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDEzICogZm9udFNjYWxlKX1weGApO1xuICAgIHRoaXMudHh0U2VnQS5zZXRQb3NpdGlvbihMLnRyYWNrWCArIEwudHJhY2tXICogMC44NSwgbGFiZWxZKS5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDEzICogZm9udFNjYWxlKX1weGApO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgaGl0IHpvbmVzXG4gICAgdGhpcy5vcGVyYXRvclpvbmVcbiAgICAgIC5zZXRQb3NpdGlvbihMLm9wZXJhdG9yUmVjdC54ICsgTC5vcGVyYXRvclJlY3QudyAvIDIsIEwub3BlcmF0b3JSZWN0LnkgKyBMLm9wZXJhdG9yUmVjdC5oIC8gMilcbiAgICAgIC5zZXRTaXplKEwub3BlcmF0b3JSZWN0LncsIEwub3BlcmF0b3JSZWN0LmgpO1xuXG4gICAgdGhpcy5wYXVzZVpvbmVcbiAgICAgIC5zZXRQb3NpdGlvbihMLmJ0blBhdXNlLnggKyBMLmJ0blBhdXNlLncgLyAyLCBMLmJ0blBhdXNlLnkgKyBMLmJ0blBhdXNlLmggLyAyKVxuICAgICAgLnNldFNpemUoTC5idG5QYXVzZS53LCBMLmJ0blBhdXNlLmgpO1xuICAgIHRoaXMudHh0UGF1c2VJY29uLnNldFBvc2l0aW9uKEwuYnRuUGF1c2UueCArIEwuYnRuUGF1c2UudyAvIDIsIEwuYnRuUGF1c2UueSArIEwuYnRuUGF1c2UuaCAvIDIpO1xuXG4gICAgdGhpcy5tdXRlWm9uZVxuICAgICAgLnNldFBvc2l0aW9uKEwuYnRuTXV0ZS54ICsgTC5idG5NdXRlLncgLyAyLCBMLmJ0bk11dGUueSArIEwuYnRuTXV0ZS5oIC8gMilcbiAgICAgIC5zZXRTaXplKEwuYnRuTXV0ZS53LCBMLmJ0bk11dGUuaCk7XG4gICAgdGhpcy50eHRNdXRlSWNvbi5zZXRQb3NpdGlvbihMLmJ0bk11dGUueCArIEwuYnRuTXV0ZS53IC8gMiwgTC5idG5NdXRlLnkgKyBMLmJ0bk11dGUuaCAvIDIpO1xuXG4gICAgdGhpcy5wbGFjZUJ1dHRvbih0aGlzLmJ0blRvZ2dsZSwgTC5idG5Ub2dnbGUsIEwuY29tcGFjdCk7XG4gICAgdGhpcy5wbGFjZUJ1dHRvbih0aGlzLmJ0blN0ZCwgTC5idG5TdGQsIEwuY29tcGFjdCk7XG4gICAgdGhpcy5wbGFjZUJ1dHRvbih0aGlzLmJ0bkR1YWwsIEwuYnRuRHVhbCwgTC5jb21wYWN0KTtcbiAgICB0aGlzLnBsYWNlQnV0dG9uKHRoaXMuYnRuT3ZlciwgTC5idG5PdmVyLCBMLmNvbXBhY3QpO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZUJ1dHRvbihidG46IEJ1dHRvblZpZXcsIHJlY3Q6IFJlY3QsIGNvbXBhY3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHJlY3QueCArIHJlY3QudyAvIDI7XG4gICAgY29uc3QgY3kgPSByZWN0LnkgKyByZWN0LmggLyAyO1xuICAgIGJ0bi56b25lLnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0U2l6ZShyZWN0LncsIHJlY3QuaCk7XG4gICAgYnRuLmxhYmVsLnNldFBvc2l0aW9uKGN4LCBjeSAtIChjb21wYWN0ID8gNyA6IDkpKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnKTtcbiAgICBidG4uc3ViLnNldFBvc2l0aW9uKGN4LCBjeSArIChjb21wYWN0ID8gMTEgOiAxMykpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wb2xsSGFyZHdhcmVHYW1lcGFkKCk7XG4gICAgdGhpcy5zaW0uc3RlcChkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEhhcmR3YXJlR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciA9PT0gJ3VuZGVmaW5lZCcgfHwgIW5hdmlnYXRvci5nZXRHYW1lcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgICBjb25zdCBwYWQgPSBwYWRzPy5bMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IHByZXNzZWQgPSAoaWR4OiBudW1iZXIpOiBib29sZWFuID0+IHtcbiAgICAgIGNvbnN0IG5vdyA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbaWR4XT8ucHJlc3NlZCk7XG4gICAgICBjb25zdCBwcmV2ID0gQm9vbGVhbih0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1tpZHhdKTtcbiAgICAgIHRoaXMucHJldkdhbWVwYWRCdXR0b25zW2lkeF0gPSBub3c7XG4gICAgICByZXR1cm4gbm93ICYmICFwcmV2O1xuICAgIH07XG5cbiAgICBpZiAocHJlc3NlZCgwKSkge1xuICAgICAgdGhpcy5zZngudW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuc2ltLnRvZ2dsZU9wZXJvbigpO1xuICAgICAgZWxzZSB0aGlzLmhhbmRsZU92ZXJsYXlQcmltYXJ5KCk7XG4gICAgfVxuICAgIGlmIChwcmVzc2VkKDIpKSB0aGlzLnNpbS5zZXRNb2RlKCdzdGFuZGFyZCcpO1xuICAgIGlmIChwcmVzc2VkKDMpKSB0aGlzLnNpbS5zZXRNb2RlKCdkdWFsJyk7XG4gICAgaWYgKHByZXNzZWQoMSkpIHRoaXMuc2ltLnNldE1vZGUoJ292ZXJsb2FkJyk7XG4gICAgaWYgKHByZXNzZWQoOSkpIHRoaXMuc2ltLnRvZ2dsZVBhdXNlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZyYW1lKCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyV29ybGQoKTtcbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgIHRoaXMucmVuZGVyRGVja0J1dHRvbnMoKTtcbiAgICB0aGlzLnJlbmRlck92ZXJsYXkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyV29ybGQoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMud29ybGRHZng7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIDEuIFVwcGVyIE1ldGFib2xpYyBDaGFtYmVyXG4gICAgY29uc3QgYyA9IEwuY2hhbWJlclJlY3Q7XG4gICAgZy5maWxsU3R5bGUoMHgwOTE2MjQsIDAuNzIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGMueCwgYy55LCBjLncsIGMuaCwgMTApO1xuICAgIGcubGluZVN0eWxlKDEuNSwgdGhpcy5zaW0uZW56eW1lRGVjYXlGbGFzaCA+IDAgPyAweGY1OWUwYiA6IDB4MWUzYTU0LCAwLjkpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoYy54LCBjLnksIGMudywgYy5oLCAxMCk7XG5cbiAgICAvLyBTdWJ0bGUgaG9yaXpvbnRhbCBzdWdhciBmbG93IGd1aWRlIGxhbmVzXG4gICAgZy5saW5lU3R5bGUoMSwgMHgxNjMxNGEsIDAuNDUpO1xuICAgIGcubGluZUJldHdlZW4oYy54ICsgMTAsIGMueSArIGMuaCAqIDAuNDgsIGMueCArIGMudyAtIDEwLCBjLnkgKyBjLmggKiAwLjQ4KTtcblxuICAgIC8vIERyYXcgZHJpZnRpbmcgTGFjdGFzZSBFbnp5bWUgT3Jic1xuICAgIGZvciAoY29uc3Qgb3JiIG9mIHRoaXMuc2ltLmxhY3Rhc2VPcmJzKSB7XG4gICAgICBjb25zdCBveCA9IGMueCArIG9yYi54ICogYy53O1xuICAgICAgY29uc3Qgb3kgPSBjLnkgKyBvcmIueSAqIGMuaDtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIG9yYi5saWZlIC8gb3JiLm1heExpZmUpO1xuICAgICAgZy5maWxsU3R5bGUoMHgyZGQ0YmYsIGFscGhhICogMC4yNSk7XG4gICAgICBnLmZpbGxDaXJjbGUob3gsIG95LCAxMSk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweDJkZDRiZiwgYWxwaGEgKiAwLjkpO1xuICAgICAgZy5zdHJva2VDaXJjbGUob3gsIG95LCA2KTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IFN1Z2FyIE1vbGVjdWxlcyAoR2x1Y29zZSA9IGljZS1ibHVlIGhleGFnb24sIExhY3Rvc2UgPSBhbWJlci9tYWdlbnRhIGRvdWJsZS1yaW5nIGtleSlcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5zaW0uc3VnYXJNb2xlY3VsZXMpIHtcbiAgICAgIGNvbnN0IG14ID0gYy54ICsgbS54ICogYy53O1xuICAgICAgY29uc3QgbXkgPSBjLnkgKyBtLnkgKiBjLmggKyBNYXRoLnNpbihtLnBoYXNlKSAqIDQ7XG4gICAgICBpZiAobXggPCBjLnggKyA2IHx8IG14ID4gYy54ICsgYy53IC0gNikgY29udGludWU7XG5cbiAgICAgIGlmIChtLmRpZ2VzdGVkKSB7XG4gICAgICAgIGNvbnN0IHIgPSA4ICsgKDEgLSBtLmRpZ2VzdEZsYXNoKSAqIDE0O1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCAweDIyZTViOCwgbS5kaWdlc3RGbGFzaCk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKG14LCBteSwgcik7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAobS5raW5kID09PSAnZ2x1Y29zZScpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHgzOGJkZjgsIDAuMjIpO1xuICAgICAgICBnLmZpbGxDaXJjbGUobXgsIG15LCAxMik7XG4gICAgICAgIHRoaXMuZHJhd0hleGFnb24oZywgbXgsIG15LCA3LjUsIDB4N2RkM2ZjLCAweDBjNGE2ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBHbG93aW5nIGFtYmVyL21hZ2VudGEgTGFjdG9zZSBLZXkgKHR3byBsaW5rZWQgcmluZ3MgKyBrZXkgbm90Y2gpXG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZjU5ZTBiLCAwLjIyKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKG14LCBteSwgMTQpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGY1OWUwYiwgMC44NSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShteCAtIDQuNSwgbXksIDUpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGU4NzlmOSwgMC44NSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShteCArIDQuNSwgbXksIDUpO1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZmVmM2M3LCAwLjkpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShteCAtIDQuNSwgbXksIDUpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShteCArIDQuNSwgbXksIDUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIEROQSBSYWlsLVN3aXRjaCBUcmFja1xuICAgIGNvbnN0IHR4ID0gTC50cmFja1g7XG4gICAgY29uc3QgdHcgPSBMLnRyYWNrVztcbiAgICBjb25zdCB0eSA9IEwudHJhY2tZO1xuICAgIGNvbnN0IHJhaWxHYXAgPSBMLmNvbXBhY3QgPyAxMCA6IDEzO1xuXG4gICAgLy8gVHJhY2sgYW1iaWVudCBiYWNrZHJvcCBwbGF0ZVxuICAgIGcuZmlsbFN0eWxlKDB4MDcxMzIwLCAwLjY1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh0eCAtIDEwLCB0eSAtIChMLmNvbXBhY3QgPyA0MiA6IDUyKSwgdHcgKyAyMCwgTC5jb21wYWN0ID8gODQgOiAxMDIsIDEyKTtcblxuICAgIC8vIERvdWJsZS1zdHJhbmQgY3lhbi90ZWFsIEROQSByYWlsc1xuICAgIGcubGluZVN0eWxlKDMsIDB4MGVhNWU5LCAwLjg1KTtcbiAgICBnLmxpbmVCZXR3ZWVuKHR4LCB0eSAtIHJhaWxHYXAgLyAyLCB0eCArIHR3LCB0eSAtIHJhaWxHYXAgLyAyKTtcbiAgICBnLmxpbmVTdHlsZSgzLCAweDE0YjhhNiwgMC44NSk7XG4gICAgZy5saW5lQmV0d2Vlbih0eCwgdHkgKyByYWlsR2FwIC8gMiwgdHggKyB0dywgdHkgKyByYWlsR2FwIC8gMik7XG5cbiAgICAvLyBTY3JvbGxpbmcgYmFzZS1wYWlyIHJ1bmdzIGFsb25nIHRoZSBETkEgdHJhY2tcbiAgICBjb25zdCBydW5nU3BhY2luZyA9IDE4O1xuICAgIGNvbnN0IHNjcm9sbE9mZnNldCA9ICh0aGlzLnNpbS5lbGFwc2VkICogMTgpICUgcnVuZ1NwYWNpbmc7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweDM4YmRmOCwgMC4zNSk7XG4gICAgZm9yIChsZXQgcnggPSB0eCArIHNjcm9sbE9mZnNldDsgcnggPCB0eCArIHR3OyByeCArPSBydW5nU3BhY2luZykge1xuICAgICAgZy5saW5lQmV0d2VlbihyeCwgdHkgLSByYWlsR2FwIC8gMiwgcngsIHR5ICsgcmFpbEdhcCAvIDIpO1xuICAgIH1cblxuICAgIC8vIElsbHVtaW5hdGVkIEROQSBHZW5lIFNlZ21lbnRzXG4gICAgdGhpcy5kcmF3VHJhY2tTZWdtZW50KGcsIHR4ICsgdHcgKiAwLjAyLCB0dyAqIDAuMDgsIHR5LCByYWlsR2FwLCAweDEwYjk4MSwgdGhpcy5zaW0uY2FwQm91bmQgPyAwLjY1IDogMC4xNik7XG4gICAgdGhpcy5kcmF3VHJhY2tTZWdtZW50KGcsIHR4ICsgdHcgKiAwLjExLCB0dyAqIDAuMTAsIHR5LCByYWlsR2FwLCAweDM4YmRmOCwgMC4zNSk7XG4gICAgdGhpcy5kcmF3VHJhY2tTZWdtZW50KFxuICAgICAgZyxcbiAgICAgIHR4ICsgdHcgKiAwLjIyNSxcbiAgICAgIHR3ICogMC4xMCxcbiAgICAgIHR5LFxuICAgICAgcmFpbEdhcCxcbiAgICAgIHRoaXMuc2ltLm9wZXJvbk9wZW4gPyAweDIyZTViOCA6IDB4ZjQzZjVlLFxuICAgICAgMC41NVxuICAgICk7XG4gICAgdGhpcy5kcmF3VHJhY2tTZWdtZW50KGcsIHR4ICsgdHcgKiAwLjM1LCB0dyAqIDAuMTgsIHR5LCByYWlsR2FwLCAweDA2YjZkNCwgMC4yNSArIHRoaXMuc2ltLmdlbmVGbGFzaFogKiAwLjY1KTtcbiAgICB0aGlzLmRyYXdUcmFja1NlZ21lbnQoZywgdHggKyB0dyAqIDAuNTYsIHR3ICogMC4xOCwgdHksIHJhaWxHYXAsIDB4MDZiNmQ0LCAwLjI1ICsgdGhpcy5zaW0uZ2VuZUZsYXNoWSAqIDAuNjUpO1xuICAgIHRoaXMuZHJhd1RyYWNrU2VnbWVudChnLCB0eCArIHR3ICogMC43NywgdHcgKiAwLjE3LCB0eSwgcmFpbEdhcCwgMHgwNmI2ZDQsIDAuMjUgKyB0aGlzLnNpbS5nZW5lRmxhc2hBICogMC42NSk7XG5cbiAgICAvLyAzLiBDQVAtY0FNUCBBY3RpdmF0b3IgRG9jayAobGVmdCBvZiBQcm9tb3RlcilcbiAgICBjb25zdCBjYXBYID0gdHggKyB0dyAqIDAuMDY7XG4gICAgY29uc3QgY2FwWSA9IHRoaXMuc2ltLmNhcEJvdW5kID8gdHkgLSByYWlsR2FwIC0gMTMgOiB0eSAtIHJhaWxHYXAgLSAzNDtcbiAgICBnLmZpbGxTdHlsZSh0aGlzLnNpbS5jYXBCb3VuZCA/IDB4MTBiOTgxIDogMHgzMzQxNTUsIHRoaXMuc2ltLmNhcEJvdW5kID8gMC45IDogMC40NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoY2FwWCAtIDE4LCBjYXBZIC0gMTAsIDM2LCAyMCwgNik7XG4gICAgZy5saW5lU3R5bGUoMS41LCB0aGlzLnNpbS5jYXBCb3VuZCA/IDB4NmVlN2I3IDogMHg2NDc0OGIsIDAuOSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChjYXBYIC0gMTgsIGNhcFkgLSAxMCwgMzYsIDIwLCA2KTtcblxuICAgIC8vIDQuIFNsaWRpbmcgR2VvbWV0cmljIFJlcHJlc3NvciBDbGFtcCBhdCBPcGVyYXRvciAoTylcbiAgICBjb25zdCBvcFggPSB0eCArIHR3ICogMC4yNzU7XG4gICAgY29uc3QgY2xhbXBlZFkgPSB0eSAtIDI7XG4gICAgY29uc3Qgb3BlblkgPSB0eSAtIChMLmNvbXBhY3QgPyA0MiA6IDU0KTtcbiAgICBjb25zdCBjbGFtcFkgPSBjbGFtcGVkWSArIChvcGVuWSAtIGNsYW1wZWRZKSAqIHRoaXMuc2ltLmNsYW1wQW5pbTtcbiAgICBjb25zdCBjbGFtcFcgPSBMLmNvbXBhY3QgPyA0NiA6IDU2O1xuICAgIGNvbnN0IGNsYW1wSCA9IEwuY29tcGFjdCA/IDI2IDogMzI7XG5cbiAgICAvLyBWZXJ0aWNhbCBndWlkZSByYWlsIGZvciBjbGFtcFxuICAgIGcubGluZVN0eWxlKDIsIDB4MzM0MTU1LCAwLjgpO1xuICAgIGcubGluZUJldHdlZW4ob3BYLCBvcGVuWSAtIDE0LCBvcFgsIHR5IC0gcmFpbEdhcCAvIDIpO1xuXG4gICAgLy8gQ2xhbXAgYm9keVxuICAgIGNvbnN0IGNsYW1wRmlsbCA9IHRoaXMuc2ltLm9wZXJvbk9wZW4gPyAweDBmNzY2ZSA6IDB4YmUxMjNjO1xuICAgIGNvbnN0IGNsYW1wU3Ryb2tlID0gdGhpcy5zaW0ub3Blcm9uT3BlbiA/IDB4MmRkNGJmIDogMHhmYjcxODU7XG4gICAgZy5maWxsU3R5bGUoY2xhbXBGaWxsLCAwLjk1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChvcFggLSBjbGFtcFcgLyAyLCBjbGFtcFkgLSBjbGFtcEggLyAyLCBjbGFtcFcsIGNsYW1wSCwgNyk7XG4gICAgZy5saW5lU3R5bGUoMiwgY2xhbXBTdHJva2UsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3Qob3BYIC0gY2xhbXBXIC8gMiwgY2xhbXBZIC0gY2xhbXBIIC8gMiwgY2xhbXBXLCBjbGFtcEgsIDcpO1xuXG4gICAgLy8gQ2xhbXAgamF3cyBncmlwcGluZyB0aGUgRE5BIHJhaWxcbiAgICBnLmZpbGxTdHlsZShjbGFtcFN0cm9rZSwgMC45KTtcbiAgICBnLmZpbGxSZWN0KG9wWCAtIDE0LCBjbGFtcFkgKyBjbGFtcEggLyAyIC0gMiwgNywgNyk7XG4gICAgZy5maWxsUmVjdChvcFggKyA3LCBjbGFtcFkgKyBjbGFtcEggLyAyIC0gMiwgNywgNyk7XG5cbiAgICB0aGlzLnR4dENsYW1wVGFnXG4gICAgICAuc2V0UG9zaXRpb24ob3BYLCBjbGFtcFkpXG4gICAgICAuc2V0VGV4dCh0aGlzLnNpbS5vcGVyb25PcGVuID8gJ09QRU4nIDogJ0NMQU1QJyk7XG5cbiAgICAvLyBHbG93aW5nIExhY3Rvc2UgS2V5IGJvdW5kIGludG8gdGhlIFJlcHJlc3NvciBDbGFtcCBub3RjaCB3aGVuIGxhY3Rvc2UgcHVsbHMgaXQgb2ZmIVxuICAgIGlmICh0aGlzLnNpbS5sYWN0b3NlQm91bmRUb1JlcHJlc3Nvcikge1xuICAgICAgY29uc3Qga2V5WCA9IG9wWCArIGNsYW1wVyAvIDIgKyA2O1xuICAgICAgY29uc3Qga2V5WSA9IGNsYW1wWTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZjU5ZTBiLCAwLjMyKTtcbiAgICAgIGcuZmlsbENpcmNsZShrZXlYLCBrZXlZLCAxNSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGY1OWUwYiwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoa2V5WCAtIDQsIGtleVksIDUuNSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGU4NzlmOSwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoa2V5WCArIDQsIGtleVksIDUuNSk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZmVmM2M3LCAxKTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKGtleVggLSA0LCBrZXlZLCA1LjUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoa2V5WCArIDQsIGtleVksIDUuNSk7XG4gICAgfVxuXG4gICAgLy8gNS4gUk5BIFBvbHltZXJhc2UgU2h1dHRsZXMgZ2xpZGluZyBhbG9uZyB0aGUgRE5BIHRyYWNrXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc2ltLnBvbHltZXJhc2VzKSB7XG4gICAgICBjb25zdCBweCA9IHR4ICsgcC54ICogdHc7XG4gICAgICBjb25zdCBweSA9IHR5O1xuICAgICAgY29uc3QgY29sID0gcC5ibG9ja2VkID8gMHhmNDNmNWUgOiBwLm92ZXJsb2FkID8gMHhlODc5ZjkgOiAweDM4YmRmODtcbiAgICAgIGcuZmlsbFN0eWxlKGNvbCwgMC4yNCk7XG4gICAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCAxNik7XG4gICAgICBnLmZpbGxTdHlsZShjb2wsIDAuOTUpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QocHggLSAxMSwgcHkgLSA5LCAyMiwgMTgsIDgpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIDAuOSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHB4IC0gMTEsIHB5IC0gOSwgMjIsIDE4LCA4KTtcblxuICAgICAgLy8gVHJhaWxpbmcgbVJOQSB3YXZlIHN0cmFuZCB3aGVuIHRyYW5zY3JpYmluZyBzdHJ1Y3R1cmFsIGdlbmVzXG4gICAgICBpZiAoIXAuYmxvY2tlZCAmJiBwLnggPiAwLjM0KSB7XG4gICAgICAgIGcubGluZVN0eWxlKDIsIHAub3ZlcmxvYWQgPyAweGYwYWJmYyA6IDB4NWVlYWQ0LCAwLjg1KTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPD0gMTY7IHMgKz0gNCkge1xuICAgICAgICAgIGNvbnN0IHN4ID0gcHggLSAxMiAtIHM7XG4gICAgICAgICAgY29uc3Qgc3kgPSBweSAtIDEyIC0gcyAqIDAuNyArIE1hdGguc2luKHRoaXMuc2ltLmVsYXBzZWQgKiAxMiArIHMgKiAwLjYpICogMztcbiAgICAgICAgICBpZiAocyA9PT0gMCkgZy5tb3ZlVG8oc3gsIHN5KTtcbiAgICAgICAgICBlbHNlIGcubGluZVRvKHN4LCBzeSk7XG4gICAgICAgIH1cbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gRmxvYXRpbmcgZmVlZGJhY2sgZGVsdGFzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmRlbHRhVGV4dHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuZGVsdGFUZXh0c1tpXTtcbiAgICAgIGNvbnN0IGQgPSB0aGlzLnNpbS5mbG9hdGluZ0RlbHRhc1tpXTtcbiAgICAgIGlmICghZCkge1xuICAgICAgICB0eHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gZC5hZ2UgLyBkLmR1cmF0aW9uKTtcbiAgICAgIHR4dFxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0VGV4dChkLnRleHQpXG4gICAgICAgIC5zZXRDb2xvcihkLmNvbG9yKVxuICAgICAgICAuc2V0QWxwaGEoYWxwaGEpXG4gICAgICAgIC5zZXRQb3NpdGlvbihMLncgKiBkLngsIEwuaCAqIGQueSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHJhY2tTZWdtZW50KFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICByYWlsR2FwOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGcuZmlsbFN0eWxlKGNvbG9yLCBhbHBoYSAqIDAuNDUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHgsIHkgLSByYWlsR2FwIC0gNCwgdywgcmFpbEdhcCAqIDIgKyA4LCA1KTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIGNvbG9yLCBNYXRoLm1pbigxLCBhbHBoYSArIDAuMjUpKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHgsIHkgLSByYWlsR2FwIC0gNCwgdywgcmFpbEdhcCAqIDIgKyA4LCA1KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0hleGFnb24oXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgc3Ryb2tlOiBudW1iZXIsXG4gICAgZmlsbDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGcuZmlsbFN0eWxlKGZpbGwsIDAuOSk7XG4gICAgZy5saW5lU3R5bGUoMS44LCBzdHJva2UsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoTWF0aC5QSSAvIDMpICogaSAtIE1hdGguUEkgLyA2O1xuICAgICAgY29uc3QgdnggPSBjeCArIE1hdGguY29zKGEpICogcjtcbiAgICAgIGNvbnN0IHZ5ID0gY3kgKyBNYXRoLnNpbihhKSAqIHI7XG4gICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8odngsIHZ5KTtcbiAgICAgIGVsc2UgZy5saW5lVG8odngsIHZ5KTtcbiAgICB9XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5odWRHZng7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFRvcCBiYXIgYmFja2luZyBwbGF0ZVxuICAgIGcuZmlsbFN0eWxlKDB4MDcxMzIwLCAwLjg4KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChMLnBhZCwgTC5wYWQsIEwudyAtIEwucGFkICogMiwgTC50b3BCYXJILCAxMCk7XG4gICAgZy5saW5lU3R5bGUoMS41LCB0aGlzLnNpbS5vc21vdGljU2hvY2tUaW1lciA+IDAgPyAweGE4NTVmNyA6IDB4MWUzYTU0LCAwLjk1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KEwucGFkLCBMLnBhZCwgTC53IC0gTC5wYWQgKiAyLCBMLnRvcEJhckgsIDEwKTtcblxuICAgIC8vIExlZnQ6IEdsdWNvc2UgJiBMYWN0b3NlIHNlbnNvciBiYXJzIChnbGl0Y2ggZHVyaW5nIE9zbW90aWMgU2hvY2shKVxuICAgIGNvbnN0IGxlZnRYID0gTC5wYWQgKyAoTC5jb21wYWN0ID8gNDggOiAxNCk7XG4gICAgY29uc3Qgc2Vuc29yVyA9IE1hdGgubWluKEwuY29tcGFjdCA/IDE3NSA6IDIzMCwgTC53ICogMC4yNSk7XG4gICAgY29uc3QgYmFyMVkgPSBMLnBhZCArIChMLmNvbXBhY3QgPyAyMyA6IDI5KTtcbiAgICBjb25zdCBiYXIyWSA9IEwucGFkICsgKEwuY29tcGFjdCA/IDQ2IDogNTcpO1xuICAgIGNvbnN0IGJhckggPSBMLmNvbXBhY3QgPyA1IDogNztcblxuICAgIGNvbnN0IHNob2NrID0gdGhpcy5zaW0ub3Ntb3RpY1Nob2NrVGltZXIgPiAwO1xuICAgIGNvbnN0IGdQY3QgPSBzaG9jayA/ICgodGhpcy5zaW0uc2hvY2tHbGl0Y2hTZWVkICogMzcpICUgMTAwKSAvIDEwMCA6IHRoaXMuc2ltLmdsdWNvc2VMZXZlbCAvIDEwMDtcbiAgICBjb25zdCBsUGN0ID0gc2hvY2sgPyAoKHRoaXMuc2ltLnNob2NrR2xpdGNoU2VlZCAqIDYxICsgMjkpICUgMTAwKSAvIDEwMCA6IHRoaXMuc2ltLmxhY3Rvc2VMZXZlbCAvIDEwMDtcblxuICAgIHRoaXMuZHJhd0dhdWdlKGcsIGxlZnRYLCBiYXIxWSwgc2Vuc29yVywgYmFySCwgZ1BjdCwgc2hvY2sgPyAweGE4NTVmNyA6IDB4MzhiZGY4KTtcbiAgICB0aGlzLmRyYXdHYXVnZShnLCBsZWZ0WCwgYmFyMlksIHNlbnNvclcsIGJhckgsIGxQY3QsIHNob2NrID8gMHhhODU1ZjcgOiAweGY1OWUwYik7XG5cbiAgICBpZiAoc2hvY2spIHtcbiAgICAgIHRoaXMudHh0R2x1Y29zZVZhbC5zZXRUZXh0KCdFUlIjIyUnKS5zZXRDb2xvcignI2MwODRmYycpO1xuICAgICAgdGhpcy50eHRMYWN0b3NlVmFsLnNldFRleHQoJ0VSUiMjJScpLnNldENvbG9yKCcjYzA4NGZjJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHh0R2x1Y29zZVZhbC5zZXRUZXh0KGAke01hdGgucm91bmQodGhpcy5zaW0uZ2x1Y29zZUxldmVsKX0lYCkuc2V0Q29sb3IoJyNlMGYyZmUnKTtcbiAgICAgIHRoaXMudHh0TGFjdG9zZVZhbC5zZXRUZXh0KGAke01hdGgucm91bmQodGhpcy5zaW0ubGFjdG9zZUxldmVsKX0lYCkuc2V0Q29sb3IoJyNmZWYzYzcnKTtcbiAgICB9XG5cbiAgICAvLyBDZW50ZXI6IFdhdmUgcHJvZ3Jlc3MgYmFyICYgbGFiZWxzXG4gICAgY29uc3Qgd2F2ZSA9IHRoaXMuc2ltLmdldEN1cnJlbnRXYXZlKCk7XG4gICAgY29uc3QgbmV4dFdhdmUgPSB0aGlzLnNpbS5nZXROZXh0V2F2ZSgpO1xuICAgIGNvbnN0IHdhdmVMYWJlbCA9IHRoaXMuc2ltLmVuZGxlc3NNb2RlXG4gICAgICA/IGBXQVZFICR7d2F2ZS5pbmRleH0gXHUyMDIyICR7d2F2ZS5uYW1lfWBcbiAgICAgIDogYFdBVkUgJHt3YXZlLmluZGV4fS8ke0NBTVBBSUdOX1dBVkVTLmxlbmd0aH0gXHUyMDIyICR7d2F2ZS5uYW1lfWA7XG4gICAgdGhpcy50eHRXYXZlQmFkZ2Uuc2V0VGV4dCh3YXZlTGFiZWwpO1xuICAgIHRoaXMudHh0V2F2ZU5leHQuc2V0VGV4dChcbiAgICAgICF0aGlzLnNpbS5lbmRsZXNzTW9kZSAmJiB3YXZlLmluZGV4ID09PSBDQU1QQUlHTl9XQVZFUy5sZW5ndGhcbiAgICAgICAgPyAnRklOQUwgV0FWRSBcdTIwMjIgQ09NUExFVEUgU0hJRlQnXG4gICAgICAgIDogYE5FWFQ6ICR7bmV4dFdhdmUuc2hvcnRMYWJlbH1gXG4gICAgKTtcblxuICAgIGNvbnN0IHdhdmVCYXJXID0gTWF0aC5taW4oTC5jb21wYWN0ID8gMTcwIDogMjQwLCBMLncgKiAwLjI2KTtcbiAgICBjb25zdCB3YXZlQmFyWCA9IEwudyAqIDAuNSAtIHdhdmVCYXJXIC8gMjtcbiAgICBjb25zdCB3YXZlQmFyWSA9IEwucGFkICsgTC50b3BCYXJIIC0gKEwuY29tcGFjdCA/IDkgOiAxMSk7XG4gICAgdGhpcy5kcmF3R2F1Z2UoZywgd2F2ZUJhclgsIHdhdmVCYXJZLCB3YXZlQmFyVywgNCwgTWF0aC5taW4oMSwgdGhpcy5zaW0ud2F2ZVRpbWUgLyB3YXZlLmR1cmF0aW9uKSwgMHgzOGJkZjgpO1xuXG4gICAgLy8gUmlnaHQ6IEFUUCBFZmZpY2llbmN5ICYgUmF3IE1hdGVyaWFscyBiYXJzXG4gICAgY29uc3QgcmlnaHRFbmQgPSBMLmJ0bk11dGUueCAtIChMLmNvbXBhY3QgPyAxMCA6IDE2KTtcbiAgICBjb25zdCBtZXRlclcgPSBNYXRoLm1pbihMLmNvbXBhY3QgPyAxNTUgOiAyMTAsIEwudyAqIDAuMjMpO1xuICAgIGNvbnN0IG1ldGVyWCA9IHJpZ2h0RW5kIC0gbWV0ZXJXO1xuICAgIGNvbnN0IGF0cENvbG9yID0gdGhpcy5zaW0uYXRwID49IDU1ID8gMHgyMmU1YjggOiB0aGlzLnNpbS5hdHAgPj0gMjggPyAweGY1OWUwYiA6IDB4ZjQzZjVlO1xuICAgIHRoaXMuZHJhd0dhdWdlKGcsIG1ldGVyWCwgYmFyMVksIG1ldGVyVywgYmFySCwgdGhpcy5zaW0uYXRwIC8gMTAwLCBhdHBDb2xvcik7XG4gICAgdGhpcy5kcmF3R2F1Z2UoZywgbWV0ZXJYLCBiYXIyWSwgbWV0ZXJXLCBiYXJILCB0aGlzLnNpbS5yYXdNYXRlcmlhbHMgLyAxMDAsIDB4YzA4NGZjKTtcblxuICAgIHRoaXMudHh0QXRwLnNldFRleHQoYEFUUCAke01hdGgucm91bmQodGhpcy5zaW0uYXRwKX0lYCkuc2V0Q29sb3IoXG4gICAgICB0aGlzLnNpbS5hdHAgPj0gNTUgPyAnIzIyZTViOCcgOiB0aGlzLnNpbS5hdHAgPj0gMjggPyAnI2ZiYmYyNCcgOiAnI2ZiNzE4NSdcbiAgICApO1xuICAgIHRoaXMudHh0UmF3LnNldFRleHQoYFJBVyAke01hdGgucm91bmQodGhpcy5zaW0ucmF3TWF0ZXJpYWxzKX0lYCk7XG4gICAgdGhpcy50eHRTY29yZS5zZXRUZXh0KGBTQ09SRSAke01hdGguZmxvb3IodGhpcy5zaW0uc2NvcmUpfWApO1xuICAgIHRoaXMudHh0TGFjdGFzZS5zZXRUZXh0KGBMQUNUQVNFIFBPT0w6ICR7TWF0aC5yb3VuZCh0aGlzLnNpbS5sYWN0YXNlUG9vbCl9JWApO1xuXG4gICAgLy8gUGF1c2UgJiBNdXRlIGJ1dHRvbnNcbiAgICB0aGlzLmRyYXdJY29uQnV0dG9uKGcsIEwuYnRuUGF1c2UsIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BhdXNlZCcgPyAweDM4YmRmOCA6IDB4MWUzYTU0KTtcbiAgICB0aGlzLmRyYXdJY29uQnV0dG9uKGcsIEwuYnRuTXV0ZSwgdGhpcy5zZnguaXNNdXRlZCgpID8gMHgzMzQxNTUgOiAweDFlM2E1NCk7XG4gICAgdGhpcy50eHRQYXVzZUljb24uc2V0VGV4dCh0aGlzLnNpbS5zY3JlZW4gPT09ICdwYXVzZWQnID8gJ1x1MjVCNicgOiAnSUknKTtcblxuICAgIC8vIFN0YXR1cyBCYW5uZXJcbiAgICBjb25zdCBzdGF0dXNDb2xvcnM6IFJlY29yZDxzdHJpbmcsIHsgYm9yZGVyOiBudW1iZXI7IHRleHQ6IHN0cmluZyB9PiA9IHtcbiAgICAgIG9wdGltYWw6IHsgYm9yZGVyOiAweDIyZTViOCwgdGV4dDogJyMyMmU1YjgnIH0sXG4gICAgICBjYXV0aW9uOiB7IGJvcmRlcjogMHhmNTllMGIsIHRleHQ6ICcjZmJiZjI0JyB9LFxuICAgICAgd2FzdGU6IHsgYm9yZGVyOiAweGY0M2Y1ZSwgdGV4dDogJyNmYjcxODUnIH0sXG4gICAgICBzdGFydmU6IHsgYm9yZGVyOiAweGY0M2Y1ZSwgdGV4dDogJyNmYjcxODUnIH0sXG4gICAgICBzaG9jazogeyBib3JkZXI6IDB4YTg1NWY3LCB0ZXh0OiAnI2Q4YjRmZScgfSxcbiAgICB9O1xuICAgIGNvbnN0IHN0ID0gc3RhdHVzQ29sb3JzW3RoaXMuc2ltLnN0YXR1c0tpbmRdID8/IHN0YXR1c0NvbG9ycy5vcHRpbWFsO1xuICAgIGcuZmlsbFN0eWxlKDB4MDcxMzIwLCAwLjg4KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChMLnN0YXR1c1JlY3QueCwgTC5zdGF0dXNSZWN0LnksIEwuc3RhdHVzUmVjdC53LCBMLnN0YXR1c1JlY3QuaCwgOCk7XG4gICAgZy5saW5lU3R5bGUoMS41LCBzdC5ib3JkZXIsIDAuOSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChMLnN0YXR1c1JlY3QueCwgTC5zdGF0dXNSZWN0LnksIEwuc3RhdHVzUmVjdC53LCBMLnN0YXR1c1JlY3QuaCwgOCk7XG4gICAgdGhpcy50eHRTdGF0dXMuc2V0VGV4dCh0aGlzLnNpbS5zdGF0dXNNZXNzYWdlKS5zZXRDb2xvcihzdC50ZXh0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dhdWdlKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcGN0OiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgcGN0KSk7XG4gICAgZy5maWxsU3R5bGUoMHgwZjIyMzYsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHgsIHksIHcsIGgsIGggLyAyKTtcbiAgICBpZiAoY2xhbXBlZCA+IDAuMDEpIHtcbiAgICAgIGcuZmlsbFN0eWxlKGNvbG9yLCAwLjk1KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHgsIHksIE1hdGgubWF4KGgsIHcgKiBjbGFtcGVkKSwgaCwgaCAvIDIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ljb25CdXR0b24oZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCByOiBSZWN0LCBzdHJva2U6IG51bWJlcik6IHZvaWQge1xuICAgIGcuZmlsbFN0eWxlKDB4MGMxYjJjLCAwLjkyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChyLngsIHIueSwgci53LCByLmgsIDgpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgc3Ryb2tlLCAwLjk1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHIueCwgci55LCByLncsIHIuaCwgOCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckRlY2tCdXR0b25zKCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBvcGVuID0gdGhpcy5zaW0ub3Blcm9uT3BlbjtcbiAgICB0aGlzLmJ0blRvZ2dsZS5sYWJlbC5zZXRUZXh0KG9wZW4gPyAnT1BFUk9OOiBPUEVOIChPTiknIDogJ09QRVJPTjogQ0xBTVBFRCAoT0ZGKScpO1xuICAgIHRoaXMuZHJhd0RlY2tCdG4oXG4gICAgICB0aGlzLmJ0blRvZ2dsZSxcbiAgICAgIEwuYnRuVG9nZ2xlLFxuICAgICAgdHJ1ZSxcbiAgICAgIG9wZW4gPyAweDA2NGUzYiA6IDB4NGMwNTE5LFxuICAgICAgb3BlbiA/IDB4MjJlNWI4IDogMHhmNDNmNWVcbiAgICApO1xuXG4gICAgY29uc3QgbW9kZTogT3Blcm9uTW9kZSA9IHRoaXMuc2ltLm1vZGU7XG4gICAgdGhpcy5kcmF3RGVja0J0bih0aGlzLmJ0blN0ZCwgTC5idG5TdGQsIG1vZGUgPT09ICdzdGFuZGFyZCcsIDB4MGMyZDQ4LCAweDM4YmRmOCk7XG4gICAgdGhpcy5kcmF3RGVja0J0bih0aGlzLmJ0bkR1YWwsIEwuYnRuRHVhbCwgbW9kZSA9PT0gJ2R1YWwnLCAweDNiMjYwOCwgMHhmNTllMGIpO1xuICAgIHRoaXMuZHJhd0RlY2tCdG4odGhpcy5idG5PdmVyLCBMLmJ0bk92ZXIsIG1vZGUgPT09ICdvdmVybG9hZCcsIDB4M2IwNzY0LCAweGU4NzlmOSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEZWNrQnRuKFxuICAgIGJ0bjogQnV0dG9uVmlldyxcbiAgICByZWN0OiBSZWN0LFxuICAgIGFjdGl2ZTogYm9vbGVhbixcbiAgICBhY3RpdmVGaWxsOiBudW1iZXIsXG4gICAgYWNjZW50OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgYnRuLmJnLmNsZWFyKCk7XG4gICAgYnRuLmJnLmZpbGxTdHlsZShhY3RpdmUgPyBhY3RpdmVGaWxsIDogMHgwYTE3MjYsIGFjdGl2ZSA/IDAuOTYgOiAwLjg1KTtcbiAgICBidG4uYmcuZmlsbFJvdW5kZWRSZWN0KHJlY3QueCwgcmVjdC55LCByZWN0LncsIHJlY3QuaCwgMTApO1xuICAgIGJ0bi5iZy5saW5lU3R5bGUoYWN0aXZlID8gMi41IDogMS41LCBhY3RpdmUgPyBhY2NlbnQgOiAweDFlM2E1NCwgMSk7XG4gICAgYnRuLmJnLnN0cm9rZVJvdW5kZWRSZWN0KHJlY3QueCwgcmVjdC55LCByZWN0LncsIHJlY3QuaCwgMTApO1xuICAgIGJ0bi5sYWJlbC5zZXRDb2xvcihhY3RpdmUgPyAnI2ZmZmZmZicgOiAnIzk0YTNiOCcpO1xuICAgIGJ0bi5zdWIuc2V0Q29sb3IoYWN0aXZlID8gJyNlMmY0ZmYnIDogJyM2NDc0OGInKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyT3ZlcmxheSgpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zaW0uc2NyZWVuO1xuICAgIGlmIChzID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMubGFzdE92ZXJsYXlTY3JlZW4gPSAncGxheWluZyc7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgaWYgKHRoaXMubGFzdE92ZXJsYXlTY3JlZW4gPT09IHMpIHJldHVybjtcbiAgICB0aGlzLmxhc3RPdmVybGF5U2NyZWVuID0gcztcblxuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBjeCA9IEwudyAvIDI7XG4gICAgY29uc3QgY3kgPSBMLmggLyAyO1xuICAgIGNvbnN0IHBhbmVsVyA9IE1hdGgubWluKEwudyAtIDMyLCA2MjApO1xuICAgIGNvbnN0IHBhbmVsSCA9IE1hdGgubWluKEwuaCAtIDMyLCBMLmNvbXBhY3QgPyAzMTAgOiAzODApO1xuXG4gICAgY29uc3QgZyA9IHRoaXMub3ZlcmxheUdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgLy8gU3VidGxlIGRhcmsgYmx1ZXByaW50IGJhY2tkcm9wIG92ZXIgbGl2ZSBhbmltYXRlZCBETkEgd29ybGRcbiAgICBnLmZpbGxTdHlsZSgweDA0MGIxNCwgMC43Mik7XG4gICAgZy5maWxsUmVjdCgwLCAwLCBMLncsIEwuaCk7XG5cbiAgICAvLyBTbGVlayBzY2hlbWF0aWMgZnJhbWVcbiAgICBnLmZpbGxTdHlsZSgweDA4MTUyNCwgMC45NCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSBwYW5lbFcgLyAyLCBjeSAtIHBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAxNCk7XG4gICAgY29uc3QgYWNjZW50ID0gcyA9PT0gJ2dhbWVvdmVyJyA/IDB4ZjQzZjVlIDogcyA9PT0gJ3ZpY3RvcnknID8gMHgyMmU1YjggOiAweDM4YmRmODtcbiAgICBnLmxpbmVTdHlsZSgyLCBhY2NlbnQsIDAuOTUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBwYW5lbFcgLyAyLCBjeSAtIHBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAxNCk7XG5cbiAgICB0aGlzLm92ZXJsYXlUaXRsZVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSAtIHBhbmVsSCAqIDAuMzEpXG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzI4cHgnIDogJzQwcHgnKTtcbiAgICB0aGlzLm92ZXJsYXlTdWJ0aXRsZVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSAtIHBhbmVsSCAqIDAuMTEpXG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnKVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgocGFuZWxXIC0gNDgpO1xuICAgIHRoaXMub3ZlcmxheVN0YXRzXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGN5ICsgcGFuZWxIICogMC4wOClcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChwYW5lbFcgLSA0NCk7XG5cbiAgICBsZXQgcHJpbWFyeUxhYmVsID0gJ1NUQVJUIFNISUZUJztcbiAgICBsZXQgc2hvd1NlY29uZGFyeSA9IGZhbHNlO1xuICAgIGxldCBzZWNvbmRhcnlMYWJlbCA9ICcnO1xuXG4gICAgaWYgKHMgPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMub3ZlcmxheVRpdGxlLnNldFRleHQoJ09QRVJPTiBTV0lUQ0hCT0FSRCcpLnNldENvbG9yKCcjZTBmN2ZmJyk7XG4gICAgICB0aGlzLm92ZXJsYXlTdWJ0aXRsZS5zZXRUZXh0KFxuICAgICAgICAnS2VlcCBFLiBjb2xpIGVuZXJneS1lZmZpY2llbnQ6IE9QRU4gdGhlIGxhYyBvcGVyb24gb25seSB3aGVuIExhY3Rvc2UgaXMgcHJlc2VudCBhbmQgR2x1Y29zZSBpcyBhYnNlbnQuJ1xuICAgICAgKTtcbiAgICAgIHRoaXMub3ZlcmxheVN0YXRzLnNldFRleHQoXG4gICAgICAgIHRoaXMuY29hcnNlUG9pbnRlclxuICAgICAgICAgID8gJ1RBUCBPcGVyYXRvciBvciBTd2l0Y2ggdG8gQ2xhbXAvT3BlblxcblVzZSBEdWFsIEhhcnZlc3QgZm9yIG1peGVkIGRpZXRzICYgT3ZlcmxvYWQgZm9yIHN1cmdlcydcbiAgICAgICAgICA6ICdbU1BBQ0VdIENsYW1wIC8gT3BlbiBPcGVyb25cXG5bMV0gU3RhbmRhcmQgICBcdTIwMjIgICBbMl0gRHVhbCBIYXJ2ZXN0ICAgXHUyMDIyICAgWzNdIE92ZXJsb2FkJ1xuICAgICAgKTtcbiAgICAgIHByaW1hcnlMYWJlbCA9ICdTVEFSVCBTSElGVCc7XG4gICAgfSBlbHNlIGlmIChzID09PSAncGF1c2VkJykge1xuICAgICAgdGhpcy5vdmVybGF5VGl0bGUuc2V0VGV4dCgnU0hJRlQgUEFVU0VEJykuc2V0Q29sb3IoJyMzOGJkZjgnKTtcbiAgICAgIHRoaXMub3ZlcmxheVN1YnRpdGxlLnNldFRleHQoYFdhdmUgJHt0aGlzLnNpbS5nZXRDdXJyZW50V2F2ZSgpLmluZGV4fTogJHt0aGlzLnNpbS5nZXRDdXJyZW50V2F2ZSgpLm5hbWV9YCk7XG4gICAgICB0aGlzLm92ZXJsYXlTdGF0cy5zZXRUZXh0KFxuICAgICAgICBgU0NPUkU6ICR7TWF0aC5mbG9vcih0aGlzLnNpbS5zY29yZSl9ICAgXHUyMDIyICAgQVRQOiAke01hdGgucm91bmQodGhpcy5zaW0uYXRwKX0lICAgXHUyMDIyICAgRUZGSUNJRU5DWTogJHt0aGlzLnNpbS5nZXRFZmZpY2llbmN5UGVyY2VudCgpfSVgXG4gICAgICApO1xuICAgICAgcHJpbWFyeUxhYmVsID0gJ1JFU1VNRSBTSElGVCc7XG4gICAgICBzaG93U2Vjb25kYXJ5ID0gdHJ1ZTtcbiAgICAgIHNlY29uZGFyeUxhYmVsID0gJ1JFU1RBUlQnO1xuICAgIH0gZWxzZSBpZiAocyA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICB0aGlzLm92ZXJsYXlUaXRsZS5zZXRUZXh0KCdTSElGVCBDT01QTEVURScpLnNldENvbG9yKCcjMjJlNWI4Jyk7XG4gICAgICB0aGlzLm92ZXJsYXlTdWJ0aXRsZS5zZXRUZXh0KCdDb2xvbnkgbWFpbnRhaW5lZCBvcHRpbWFsIGxhYyBvcGVyb24gZ2VuZSByZWd1bGF0aW9uIGFjcm9zcyBhbGwgbnV0cmllbnQgd2F2ZXMhJyk7XG4gICAgICB0aGlzLm92ZXJsYXlTdGF0cy5zZXRUZXh0KFxuICAgICAgICBgRklOQUwgU0NPUkU6ICR7TWF0aC5mbG9vcih0aGlzLnNpbS5zY29yZSl9ICAgXHUyMDIyICAgQkVTVDogJHtNYXRoLmZsb29yKHRoaXMuc2ltLmJlc3RTY29yZSl9XFxuRUZGSUNJRU5DWTogJHt0aGlzLnNpbS5nZXRFZmZpY2llbmN5UGVyY2VudCgpfSUgICBcdTIwMjIgICBMQUNUT1NFIERJR0VTVEVEOiAke3RoaXMuc2ltLm1vbGVjdWxlc0RpZ2VzdGVkfWBcbiAgICAgICk7XG4gICAgICBwcmltYXJ5TGFiZWwgPSAnUkVQTEFZIFNISUZUJztcbiAgICAgIHNob3dTZWNvbmRhcnkgPSB0cnVlO1xuICAgICAgc2Vjb25kYXJ5TGFiZWwgPSAnRU5ETEVTUyBTSElGVCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub3ZlcmxheVRpdGxlLnNldFRleHQoJ0NPTE9OWSBDT0xMQVBTRScpLnNldENvbG9yKCcjZmI3MTg1Jyk7XG4gICAgICB0aGlzLm92ZXJsYXlTdWJ0aXRsZS5zZXRUZXh0KCdBVFAgcmVzZXJ2ZXMgZGVwbGV0ZWQuIFdhdGNoIGZvciBnbHVjb3NlIGNhdGFib2xpdGUgc3Bpa2VzIGFuZCBsYWN0b3NlIHN1cmdlcy4nKTtcbiAgICAgIHRoaXMub3ZlcmxheVN0YXRzLnNldFRleHQoXG4gICAgICAgIGBXQVZFIFJFQUNIRUQ6ICR7dGhpcy5zaW0uZ2V0Q3VycmVudFdhdmUoKS5pbmRleH0gICBcdTIwMjIgICBTQ09SRTogJHtNYXRoLmZsb29yKHRoaXMuc2ltLnNjb3JlKX0gICBcdTIwMjIgICBCRVNUOiAke01hdGguZmxvb3IodGhpcy5zaW0uYmVzdFNjb3JlKX1cXG5FRkZJQ0lFTkNZOiAke3RoaXMuc2ltLmdldEVmZmljaWVuY3lQZXJjZW50KCl9JSAgIFx1MjAyMiAgIExBQ1RPU0UgRElHRVNURUQ6ICR7dGhpcy5zaW0ubW9sZWN1bGVzRGlnZXN0ZWR9YFxuICAgICAgKTtcbiAgICAgIHByaW1hcnlMYWJlbCA9ICdSRVRSWSBTSElGVCc7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBwcmltYXJ5ICYgb3B0aW9uYWwgc2Vjb25kYXJ5IGJ1dHRvbnNcbiAgICBjb25zdCBidG5ZID0gY3kgKyBwYW5lbEggKiAwLjMyO1xuICAgIGNvbnN0IGJ0blcgPSBzaG93U2Vjb25kYXJ5ID8gTWF0aC5taW4oMjAwLCBwYW5lbFcgKiAwLjM4KSA6IDIzMDtcbiAgICBjb25zdCBidG5IID0gTC5jb21wYWN0ID8gNDYgOiA1MjtcbiAgICBjb25zdCBwcmltYXJ5WCA9IHNob3dTZWNvbmRhcnkgPyBjeCAtIGJ0blcgLyAyIC0gMTAgOiBjeDtcblxuICAgIHRoaXMub3ZlcmxheVByaW1hcnlCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMub3ZlcmxheVByaW1hcnlCdG5CZy5maWxsU3R5bGUoYWNjZW50LCAxKTtcbiAgICB0aGlzLm92ZXJsYXlQcmltYXJ5QnRuQmcuZmlsbFJvdW5kZWRSZWN0KHByaW1hcnlYIC0gYnRuVyAvIDIsIGJ0blkgLSBidG5IIC8gMiwgYnRuVywgYnRuSCwgMTApO1xuICAgIHRoaXMub3ZlcmxheVByaW1hcnlCdG5UeHQuc2V0VGV4dChwcmltYXJ5TGFiZWwpLnNldFBvc2l0aW9uKHByaW1hcnlYLCBidG5ZKTtcbiAgICB0aGlzLm92ZXJsYXlQcmltYXJ5Wm9uZS5zZXRQb3NpdGlvbihwcmltYXJ5WCwgYnRuWSkuc2V0U2l6ZShidG5XLCBidG5IKTtcblxuICAgIGlmIChzaG93U2Vjb25kYXJ5KSB7XG4gICAgICBjb25zdCBzZWNYID0gY3ggKyBidG5XIC8gMiArIDEwO1xuICAgICAgdGhpcy5vdmVybGF5U2Vjb25kYXJ5QnRuQmcuc2V0VmlzaWJsZSh0cnVlKS5jbGVhcigpO1xuICAgICAgdGhpcy5vdmVybGF5U2Vjb25kYXJ5QnRuQmcuZmlsbFN0eWxlKDB4MGMxZTMzLCAxKTtcbiAgICAgIHRoaXMub3ZlcmxheVNlY29uZGFyeUJ0bkJnLmZpbGxSb3VuZGVkUmVjdChzZWNYIC0gYnRuVyAvIDIsIGJ0blkgLSBidG5IIC8gMiwgYnRuVywgYnRuSCwgMTApO1xuICAgICAgdGhpcy5vdmVybGF5U2Vjb25kYXJ5QnRuQmcubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAxKTtcbiAgICAgIHRoaXMub3ZlcmxheVNlY29uZGFyeUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KHNlY1ggLSBidG5XIC8gMiwgYnRuWSAtIGJ0bkggLyAyLCBidG5XLCBidG5ILCAxMCk7XG4gICAgICB0aGlzLm92ZXJsYXlTZWNvbmRhcnlCdG5UeHQuc2V0VmlzaWJsZSh0cnVlKS5zZXRUZXh0KHNlY29uZGFyeUxhYmVsKS5zZXRQb3NpdGlvbihzZWNYLCBidG5ZKTtcbiAgICAgIHRoaXMub3ZlcmxheVNlY29uZGFyeVpvbmUuc2V0VmlzaWJsZSh0cnVlKS5zZXRBY3RpdmUodHJ1ZSkuc2V0UG9zaXRpb24oc2VjWCwgYnRuWSkuc2V0U2l6ZShidG5XLCBidG5IKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vdmVybGF5U2Vjb25kYXJ5QnRuQmcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLm92ZXJsYXlTZWNvbmRhcnlCdG5UeHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLm92ZXJsYXlTZWNvbmRhcnlab25lLnNldFZpc2libGUoZmFsc2UpLnNldEFjdGl2ZShmYWxzZSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgT3Blcm9uTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgU291bmRFbmdpbmUge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RUcmFuc2NyaWJlU2Z4ID0gMDtcbiAgcHJpdmF0ZSBsYXN0V2FzdGVTZnggPSAwO1xuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICB0aGlzLmN0eCA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuY3R4ICYmIHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5iZ20pIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vYmdtX3B1bHNlLm1wMycpO1xuICAgICAgICBhdWRpby5sb29wID0gdHJ1ZTtcbiAgICAgICAgYXVkaW8udm9sdW1lID0gdGhpcy5tdXRlZCA/IDAgOiAwLjI4O1xuICAgICAgICB0aGlzLmJnbSA9IGF1ZGlvO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHRoaXMuYmdtID0gbnVsbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMubXV0ZWQgJiYgdGhpcy5iZ20ucGF1c2VkKSB7XG4gICAgICB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20udm9sdW1lID0gdGhpcy5tdXRlZCA/IDAgOiAwLjI4O1xuICAgICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ20ucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGFtcChvcGVuOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhblBsYXkoKSkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4ITtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gb3BlbiA/ICd0cmlhbmdsZScgOiAnc3F1YXJlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKG9wZW4gPyAyNDAgOiA0MjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKG9wZW4gPyA1NjAgOiAxNDAsIG5vdyArIDAuMDg1KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE0LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjEpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xMSk7XG4gIH1cblxuICBwdWJsaWMgcGxheU1vZGVTd2l0Y2gobW9kZTogT3Blcm9uTW9kZSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jYW5QbGF5KCkpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eCE7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGZyZXFzID1cbiAgICAgIG1vZGUgPT09ICdzdGFuZGFyZCcgPyBbNDQwLCA1NTRdIDpcbiAgICAgIG1vZGUgPT09ICdkdWFsJyA/IFszOTIsIDUyMywgNjU5XSA6XG4gICAgICBbNTIzLCA2NTksIDg4MF07XG5cbiAgICBmcmVxcy5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gbW9kZSA9PT0gJ292ZXJsb2FkJyA/ICdzYXd0b290aCcgOiAnc2luZSc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wNDtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wNywgdCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMTIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjEzKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TGFjdG9zZUJpbmQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhblBsYXkoKSkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4ITtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjYwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg5OTAsIG5vdyArIDAuMTIpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDksIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTgpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xOSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVRyYW5zY3JpYmVUaWNrKG92ZXJsb2FkOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhblBsYXkoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vd01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vd01zIC0gdGhpcy5sYXN0VHJhbnNjcmliZVNmeCA8IDIyMCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFRyYW5zY3JpYmVTZnggPSBub3dNcztcblxuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4ITtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBjb25zdCBiYXNlID0gb3ZlcmxvYWQgPyA3ODQgOiA1ODc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShiYXNlICogMS4yNSwgbm93ICsgMC4wNyk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wNTUsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDkpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5QWxlcnQoa2luZDogJ3dhdmUnIHwgJ3Nob2NrJyB8ICdkZWNheScgfCAnd2FzdGUnKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhblBsYXkoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vd01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKGtpbmQgPT09ICd3YXN0ZScpIHtcbiAgICAgIGlmIChub3dNcyAtIHRoaXMubGFzdFdhc3RlU2Z4IDwgMTIwMCkgcmV0dXJuO1xuICAgICAgdGhpcy5sYXN0V2FzdGVTZnggPSBub3dNcztcbiAgICB9XG5cbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eCE7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgaWYgKGtpbmQgPT09ICdzaG9jaycpIHtcbiAgICAgIC8vIFNob3J0IGZpbHRlcmVkIG5vaXNlIGJ1cnN0IGZvciBvc21vdGljIHNob2NrIGdsaXRjaFxuICAgICAgY29uc3QgYnVmZmVyU2l6ZSA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjE4KTtcbiAgICAgIGNvbnN0IGJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIE1hdGguZXhwKC1pIC8gKGJ1ZmZlclNpemUgKiAwLjQ1KSk7XG4gICAgICB9XG4gICAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTQwMCwgbm93KTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xOCk7XG4gICAgICBub2lzZS5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgbm9pc2Uuc3RhcnQobm93KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGlmIChraW5kID09PSAnd2F2ZScpIHtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAsIG5vdyk7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDc0MCwgbm93ICsgMC4wNyk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wOSwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjIyKTtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdkZWNheScpIHtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMzgwLCBub3cpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDE5MCwgbm93ICsgMC4xOCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xLCBub3cpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMik7XG4gICAgfSBlbHNlIHtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjEwLCBub3cpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNzUsIG5vdyArIDAuMDgpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDYsIG5vdyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xNyk7XG4gICAgfVxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMjQpO1xuICB9XG5cbiAgcHVibGljIHBsYXlSZXNvbHV0aW9uKHZpY3Rvcnk6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2FuUGxheSgpKSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHghO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IHZpY3RvcnkgPyBbNTIzLCA2NTksIDc4NCwgMTA0Nl0gOiBbMzMwLCAyOTMsIDI0NiwgMTk2XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gdmljdG9yeSA/ICd0cmlhbmdsZScgOiAnc2F3dG9vdGgnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDk7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDksIHQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjI4KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY2FuUGxheSgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCB8fCAhdGhpcy5jdHgpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnO1xuICB9XG59XG4iLCAiY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuY29uc3QgU1RPUkFHRV9LRVkgPSAnb3Blcm9uX3N3aXRjaGJvYXJkX3NhdmVfdjEnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNhdmVEYXRhIHtcbiAgYmVzdFNjb3JlOiBudW1iZXI7XG4gIGJlc3RFZmZpY2llbmN5OiBudW1iZXI7XG4gIHNoaWZ0c0NvbXBsZXRlZDogbnVtYmVyO1xufVxuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBiZXN0U2NvcmU6IDAsXG4gIGJlc3RFZmZpY2llbmN5OiAwLFxuICBzaGlmdHNDb21wbGV0ZWQ6IDAsXG59O1xuXG5mdW5jdGlvbiB3aXRoVGltZW91dDxUPihwcm9taXNlOiBQcm9taXNlPFQ+LCBtczogbnVtYmVyLCBmYWxsYmFjazogVCk6IFByb21pc2U8VD4ge1xuICByZXR1cm4gUHJvbWlzZS5yYWNlKFtcbiAgICBwcm9taXNlLmNhdGNoKCgpID0+IGZhbGxiYWNrKSxcbiAgICBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKGZhbGxiYWNrKSwgbXMpKSxcbiAgXSk7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICB0cnkge1xuICAgIGxldCBwYXJzZWQ6IFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbCA9IG51bGw7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5nZXQpIHtcbiAgICAgIGNvbnN0IHZhbCA9IGF3YWl0IHdpdGhUaW1lb3V0KFxuICAgICAgICB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLmdldDxQYXJ0aWFsPFNhdmVEYXRhPj4oU1RPUkFHRV9LRVksIERFRkFVTFRfU0FWRSksXG4gICAgICAgIDQwMCxcbiAgICAgICAgREVGQVVMVF9TQVZFXG4gICAgICApO1xuICAgICAgcGFyc2VkID0gdmFsICYmIHR5cGVvZiB2YWwgPT09ICdvYmplY3QnID8gdmFsIDogbnVsbDtcbiAgICB9IGVsc2Uge1xuICAgICAgbGV0IHJhdzogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gICAgICB0cnkge1xuICAgICAgICByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oU1RPUkFHRV9LRVkpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhdyA9IG1lbW9yeVN0b3JlLmdldChTVE9SQUdFX0tFWSkgPz8gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChyYXcpIHtcbiAgICAgICAgcGFyc2VkID0gSlNPTi5wYXJzZShyYXcpIGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoIXBhcnNlZCkgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gICAgcmV0dXJuIHtcbiAgICAgIGJlc3RTY29yZTogdHlwZW9mIHBhcnNlZC5iZXN0U2NvcmUgPT09ICdudW1iZXInID8gcGFyc2VkLmJlc3RTY29yZSA6IDAsXG4gICAgICBiZXN0RWZmaWNpZW5jeTogdHlwZW9mIHBhcnNlZC5iZXN0RWZmaWNpZW5jeSA9PT0gJ251bWJlcicgPyBwYXJzZWQuYmVzdEVmZmljaWVuY3kgOiAwLFxuICAgICAgc2hpZnRzQ29tcGxldGVkOiB0eXBlb2YgcGFyc2VkLnNoaWZ0c0NvbXBsZXRlZCA9PT0gJ251bWJlcicgPyBwYXJzZWQuc2hpZnRzQ29tcGxldGVkIDogMCxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeShkYXRhKTtcbiAgbWVtb3J5U3RvcmUuc2V0KFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgdHJ5IHtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U/LnNldCkge1xuICAgICAgYXdhaXQgd2l0aFRpbWVvdXQod2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIGRhdGEpLCA0MDAsIGRhdGEpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYWZlIGZhbGxiYWNrIGluIHNhbmRib3hlZCBpZnJhbWVcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gdHJpZ2dlckhhcHRpYyhtcyA9IDEyKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgIT09ICd1bmRlZmluZWQnICYmIHR5cGVvZiBuYXZpZ2F0b3IudmlicmF0ZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGUobXMpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIG9uIHVuc3VwcG9ydGVkIHBsYXRmb3Jtc1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0NvYXJzZVBvaW50ZXIoKTogYm9vbGVhbiB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgRmxvYXRpbmdEZWx0YSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIExhY3Rhc2VPcmIsXG4gIE9wZXJvbk1vZGUsXG4gIFJuYVBvbHltZXJhc2UsXG4gIFNjcmVlblN0YXRlLFxuICBTdGF0dXNLaW5kLFxuICBTdWdhck1vbGVjdWxlLFxuICBXYXZlQ29uZmlnLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1DYWxsYmFja3Mge1xuICBvbkNsYW1wPzogKG9wZW46IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uTW9kZVN3aXRjaD86IChtb2RlOiBPcGVyb25Nb2RlKSA9PiB2b2lkO1xuICBvbkxhY3Rvc2VCaW5kPzogKCkgPT4gdm9pZDtcbiAgb25UcmFuc2NyaWJlPzogKG92ZXJsb2FkOiBib29sZWFuKSA9PiB2b2lkO1xuICBvbkFsZXJ0PzogKGtpbmQ6ICd3YXZlJyB8ICdzaG9jaycgfCAnZGVjYXknIHwgJ3dhc3RlJykgPT4gdm9pZDtcbiAgb25SZXNvbHV0aW9uPzogKHZpY3Rvcnk6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uU2NvcmVQZXJzaXN0PzogKHNjb3JlOiBudW1iZXIsIGVmZmljaWVuY3k6IG51bWJlciwgdmljdG9yeTogYm9vbGVhbikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNvbnN0IENBTVBBSUdOX1dBVkVTOiBXYXZlQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpbmRleDogMSxcbiAgICBuYW1lOiAnR0xVQ09TRSBCQVNFTElORScsXG4gICAgc2hvcnRMYWJlbDogJ0dMVUNPU0UgT05MWScsXG4gICAgZHVyYXRpb246IDE2LFxuICAgIGdsdWNvc2VUYXJnZXQ6IDg1LFxuICAgIGxhY3Rvc2VUYXJnZXQ6IDAsXG4gICAgaGFzRGVjYXk6IGZhbHNlLFxuICAgIGhhc09zbW90aWNTaG9jazogZmFsc2UsXG4gICAgaGludDogJ0dsdWNvc2UgYWJ1bmRhbnQgXHUyMDE0IGtlZXAgT3Blcm9uIENMQU1QRUQgdG8gc2F2ZSBBVFAuJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAyLFxuICAgIG5hbWU6ICdMQUNUT1NFIEFSUklWQUwnLFxuICAgIHNob3J0TGFiZWw6ICdMQUNUT1NFIE9OTFknLFxuICAgIGR1cmF0aW9uOiAxOSxcbiAgICBnbHVjb3NlVGFyZ2V0OiAwLFxuICAgIGxhY3Rvc2VUYXJnZXQ6IDg4LFxuICAgIGhhc0RlY2F5OiBmYWxzZSxcbiAgICBoYXNPc21vdGljU2hvY2s6IGZhbHNlLFxuICAgIGhpbnQ6ICdHbHVjb3NlIGRlcGxldGVkLCBMYWN0b3NlIGFycml2ZWQgXHUyMDE0IE9QRU4gdGhlIE9wZXJvbiEnLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDMsXG4gICAgbmFtZTogJ0dMVUNPU0UgU1BJS0UnLFxuICAgIHNob3J0TGFiZWw6ICdDQVRBQk9MSVRFIFNQSUtFJyxcbiAgICBkdXJhdGlvbjogMTgsXG4gICAgZ2x1Y29zZVRhcmdldDogOTIsXG4gICAgbGFjdG9zZVRhcmdldDogNDUsXG4gICAgaGFzRGVjYXk6IGZhbHNlLFxuICAgIGhhc09zbW90aWNTaG9jazogZmFsc2UsXG4gICAgaGludDogJ0dsdWNvc2UgcHJlZmVycmVkISBDTEFNUCBPcGVyb24gb3IgdXNlIERVQUwgSEFSVkVTVCBbMl0uJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiA0LFxuICAgIG5hbWU6ICdNSVhFRCBTVUdBUiBXQVZFJyxcbiAgICBzaG9ydExhYmVsOiAnTUlYRUQgKyBERUNBWScsXG4gICAgZHVyYXRpb246IDIxLFxuICAgIGdsdWNvc2VUYXJnZXQ6IDY4LFxuICAgIGxhY3Rvc2VUYXJnZXQ6IDc2LFxuICAgIGhhc0RlY2F5OiB0cnVlLFxuICAgIGhhc09zbW90aWNTaG9jazogZmFsc2UsXG4gICAgaGludDogJ01peGVkIGRpZXQgKyBlbnp5bWUgZGVjYXkgXHUyMDE0IERVQUwgSEFSVkVTVCBbMl0gc2hpbmVzIGhlcmUhJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiA1LFxuICAgIG5hbWU6ICdMQUNUT1NFIFNVUkdFJyxcbiAgICBzaG9ydExhYmVsOiAnU1VSR0UgKyBERUNBWScsXG4gICAgZHVyYXRpb246IDIyLFxuICAgIGdsdWNvc2VUYXJnZXQ6IDAsXG4gICAgbGFjdG9zZVRhcmdldDogMTAwLFxuICAgIGhhc0RlY2F5OiB0cnVlLFxuICAgIGhhc09zbW90aWNTaG9jazogZmFsc2UsXG4gICAgaGludDogJ01hc3NpdmUgTGFjdG9zZSBzdXJnZSEgVXNlIEVOWllNRSBPVkVSTE9BRCBbM10gZm9yIDN4IGxhY3Rhc2UuJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiA2LFxuICAgIG5hbWU6ICdPU01PVElDIFNIT0NLJyxcbiAgICBzaG9ydExhYmVsOiAnU0VOU09SIEdMSVRDSCcsXG4gICAgZHVyYXRpb246IDI0LFxuICAgIGdsdWNvc2VUYXJnZXQ6IDAsXG4gICAgbGFjdG9zZVRhcmdldDogODYsXG4gICAgaGFzRGVjYXk6IHRydWUsXG4gICAgaGFzT3Ntb3RpY1Nob2NrOiB0cnVlLFxuICAgIGhpbnQ6ICdTZW5zb3JzIHNjcmFtYmxlZCEgV2F0Y2ggYWN0dWFsIGdsb3dpbmcgbW9sZWN1bGVzIGluIGNoYW1iZXIuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjbGFzcyBPcGVyb25TaW11bGF0aW9uIHtcbiAgcHVibGljIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwdWJsaWMgd2F2ZUluZGV4ID0gMDsgLy8gMC1iYXNlZCBpbnRvIENBTVBBSUdOX1dBVkVTIChvciBoaWdoZXIgaW4gZW5kbGVzcylcbiAgcHVibGljIHdhdmVUaW1lID0gMDtcbiAgcHVibGljIGVuZGxlc3NNb2RlID0gZmFsc2U7XG5cbiAgcHVibGljIGdsdWNvc2VMZXZlbCA9IDgwO1xuICBwdWJsaWMgbGFjdG9zZUxldmVsID0gMDtcbiAgcHVibGljIG9wZXJvbk9wZW4gPSBmYWxzZTtcbiAgcHVibGljIG1vZGU6IE9wZXJvbk1vZGUgPSAnc3RhbmRhcmQnO1xuXG4gIHB1YmxpYyBhdHAgPSA3ODtcbiAgcHVibGljIHJhd01hdGVyaWFscyA9IDEwMDtcbiAgcHVibGljIGxhY3Rhc2VQb29sID0gMTg7XG5cbiAgcHVibGljIGNhcEJvdW5kID0gZmFsc2U7XG4gIHB1YmxpYyBsYWN0b3NlQm91bmRUb1JlcHJlc3NvciA9IGZhbHNlO1xuICBwdWJsaWMgY2xhbXBBbmltID0gMDsgLy8gMCA9IGZ1bGx5IGNsYW1wZWQgb250byByYWlsLCAxID0gZnVsbHkgb3Blbi9yZXRyYWN0ZWRcblxuICBwdWJsaWMgb3Ntb3RpY1Nob2NrVGltZXIgPSAwO1xuICBwdWJsaWMgZW56eW1lRGVjYXlGbGFzaCA9IDA7XG4gIHB1YmxpYyBnZW5lRmxhc2haID0gMDtcbiAgcHVibGljIGdlbmVGbGFzaFkgPSAwO1xuICBwdWJsaWMgZ2VuZUZsYXNoQSA9IDA7XG4gIHB1YmxpYyBzaG9ja0dsaXRjaFNlZWQgPSAwO1xuICBwdWJsaWMgZWxhcHNlZCA9IDA7XG5cbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIGJlc3RTY29yZSA9IDA7XG4gIHB1YmxpYyBvcHRpbWFsVGltZSA9IDA7XG4gIHB1YmxpYyB0b3RhbFRpbWUgPSAwO1xuICBwdWJsaWMgbW9sZWN1bGVzRGlnZXN0ZWQgPSAwO1xuXG4gIHB1YmxpYyBzdGF0dXNLaW5kOiBTdGF0dXNLaW5kID0gJ29wdGltYWwnO1xuICBwdWJsaWMgc3RhdHVzTWVzc2FnZSA9ICdTWVNURU0gUkVBRFkgXHUyMDE0IE1vbml0b3Igc3VnYXIgc2Vuc29ycyBhbmQgdG9nZ2xlIHRoZSBsYWMgb3Blcm9uLic7XG5cbiAgcHVibGljIHBvbHltZXJhc2VzOiBSbmFQb2x5bWVyYXNlW10gPSBbXTtcbiAgcHVibGljIHN1Z2FyTW9sZWN1bGVzOiBTdWdhck1vbGVjdWxlW10gPSBbXTtcbiAgcHVibGljIGxhY3Rhc2VPcmJzOiBMYWN0YXNlT3JiW10gPSBbXTtcbiAgcHVibGljIGZsb2F0aW5nRGVsdGFzOiBGbG9hdGluZ0RlbHRhW10gPSBbXTtcblxuICBwcml2YXRlIG5leHRJZCA9IDE7XG4gIHByaXZhdGUgcG9seVNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIHN1Z2FyU3Bhd25UaW1lciA9IDA7XG4gIHByaXZhdGUgZGVjYXlFdmVudFRpbWVyID0gNy41O1xuICBwcml2YXRlIHNob2NrRXZlbnRUaW1lciA9IDYuMDtcbiAgcHJpdmF0ZSBkZWx0YUVtaXRUaW1lciA9IDA7XG4gIHByaXZhdGUgd2FzTGFjdG9zZUJvdW5kID0gZmFsc2U7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBTaW1DYWxsYmFja3M7XG4gIHByaXZhdGUgY3VycmVudFdhdmVDb25maWc6IFdhdmVDb25maWcgPSBDQU1QQUlHTl9XQVZFU1swXTtcbiAgcHJpdmF0ZSBuZXh0V2F2ZUNvbmZpZzogV2F2ZUNvbmZpZyA9IENBTVBBSUdOX1dBVkVTWzFdO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzID0ge30pIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLnNlZWRBbWJpZW50TW9sZWN1bGVzKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0QmVzdFNjb3JlKGJlc3Q6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIGJlc3QpO1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRXYXZlKCk6IFdhdmVDb25maWcge1xuICAgIHJldHVybiB0aGlzLmN1cnJlbnRXYXZlQ29uZmlnO1xuICB9XG5cbiAgcHVibGljIGdldE5leHRXYXZlKCk6IFdhdmVDb25maWcge1xuICAgIHJldHVybiB0aGlzLm5leHRXYXZlQ29uZmlnO1xuICB9XG5cbiAgcHVibGljIGdldEVmZmljaWVuY3lQZXJjZW50KCk6IG51bWJlciB7XG4gICAgaWYgKHRoaXMudG90YWxUaW1lIDwgMC41KSByZXR1cm4gMTAwO1xuICAgIHJldHVybiBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKHRoaXMub3B0aW1hbFRpbWUgLyB0aGlzLnRvdGFsVGltZSkgKiAxMDApKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld1NoaWZ0KGVuZGxlc3MgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZW5kbGVzc01vZGUgPSBlbmRsZXNzO1xuICAgIHRoaXMud2F2ZUluZGV4ID0gMDtcbiAgICB0aGlzLndhdmVUaW1lID0gMDtcbiAgICB0aGlzLmN1cnJlbnRXYXZlQ29uZmlnID0gQ0FNUEFJR05fV0FWRVNbMF07XG4gICAgdGhpcy5uZXh0V2F2ZUNvbmZpZyA9IENBTVBBSUdOX1dBVkVTWzFdO1xuXG4gICAgdGhpcy5nbHVjb3NlTGV2ZWwgPSA4MjtcbiAgICB0aGlzLmxhY3Rvc2VMZXZlbCA9IDA7XG4gICAgdGhpcy5vcGVyb25PcGVuID0gZmFsc2U7XG4gICAgdGhpcy5tb2RlID0gJ3N0YW5kYXJkJztcbiAgICB0aGlzLmNsYW1wQW5pbSA9IDA7XG5cbiAgICB0aGlzLmF0cCA9IDc4O1xuICAgIHRoaXMucmF3TWF0ZXJpYWxzID0gMTAwO1xuICAgIHRoaXMubGFjdGFzZVBvb2wgPSAxNjtcbiAgICB0aGlzLm9zbW90aWNTaG9ja1RpbWVyID0gMDtcbiAgICB0aGlzLmVuenltZURlY2F5Rmxhc2ggPSAwO1xuXG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5vcHRpbWFsVGltZSA9IDA7XG4gICAgdGhpcy50b3RhbFRpbWUgPSAwO1xuICAgIHRoaXMubW9sZWN1bGVzRGlnZXN0ZWQgPSAwO1xuXG4gICAgdGhpcy5wb2x5bWVyYXNlcyA9IFtdO1xuICAgIHRoaXMuc3VnYXJNb2xlY3VsZXMgPSBbXTtcbiAgICB0aGlzLmxhY3Rhc2VPcmJzID0gW107XG4gICAgdGhpcy5mbG9hdGluZ0RlbHRhcyA9IFtdO1xuICAgIHRoaXMucG9seVNwYXduVGltZXIgPSAwLjY7XG4gICAgdGhpcy5zdWdhclNwYXduVGltZXIgPSAwLjI7XG4gICAgdGhpcy5kZWNheUV2ZW50VGltZXIgPSA4LjA7XG4gICAgdGhpcy5zaG9ja0V2ZW50VGltZXIgPSA2LjA7XG4gICAgdGhpcy53YXNMYWN0b3NlQm91bmQgPSBmYWxzZTtcblxuICAgIHRoaXMuc2VlZFdhdmVNb2xlY3VsZXModGhpcy5jdXJyZW50V2F2ZUNvbmZpZyk7XG4gICAgdGhpcy51cGRhdGVCaW9sb2dpY2FsU3RhdGUoMC4wMTYpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uQWxlcnQ/Lignd2F2ZScpO1xuICB9XG5cbiAgcHVibGljIGNvbnRpbnVlRW5kbGVzcygpOiB2b2lkIHtcbiAgICB0aGlzLmVuZGxlc3NNb2RlID0gdHJ1ZTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmFkdmFuY2VXYXZlKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlUGF1c2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BhdXNlZCc7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BhdXNlZCcpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVPcGVyb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLm9wZXJvbk9wZW4gPSAhdGhpcy5vcGVyb25PcGVuO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2xhbXA/Lih0aGlzLm9wZXJvbk9wZW4pO1xuICAgIGlmICh0aGlzLm9wZXJvbk9wZW4gJiYgdGhpcy5sYWN0b3NlTGV2ZWwgPj0gMjIpIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTGFjdG9zZUJpbmQ/LigpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNb2RlKG1vZGU6IE9wZXJvbk1vZGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmIChtb2RlID09PSAnb3ZlcmxvYWQnICYmIHRoaXMucmF3TWF0ZXJpYWxzIDwgOCkge1xuICAgICAgdGhpcy5wdXNoRGVsdGEoJ0xPVyBSQVcgTUFURVJJQUxTJywgJyNmNDNmNWUnLCAwLjUsIDAuNDQpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25BbGVydD8uKCd3YXN0ZScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5tb2RlICE9PSBtb2RlKSB7XG4gICAgICB0aGlzLm1vZGUgPSBtb2RlO1xuICAgICAgaWYgKG1vZGUgPT09ICdvdmVybG9hZCcgfHwgbW9kZSA9PT0gJ2R1YWwnKSB7XG4gICAgICAgIHRoaXMub3Blcm9uT3BlbiA9IHRydWU7XG4gICAgICB9XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbk1vZGVTd2l0Y2g/Lihtb2RlKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChyYXdEdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihNYXRoLm1heChyYXdEdCwgMCksIDAuMSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnN0ZXBUaXRsZUFtYmllbnQoZHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudG90YWxUaW1lICs9IGR0O1xuICAgIHRoaXMud2F2ZVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBTbW9vdGhseSBhcHByb2FjaCB3YXZlIHN1Z2FyIHRhcmdldHMgKHdpdGggbWlkLXdhdmUgc2hpZnQgb24gV2F2ZSA2ISlcbiAgICBsZXQgdGFyZ2V0RyA9IHRoaXMuY3VycmVudFdhdmVDb25maWcuZ2x1Y29zZVRhcmdldDtcbiAgICBsZXQgdGFyZ2V0TCA9IHRoaXMuY3VycmVudFdhdmVDb25maWcubGFjdG9zZVRhcmdldDtcbiAgICBpZiAodGhpcy5jdXJyZW50V2F2ZUNvbmZpZy5pbmRleCA9PT0gNikge1xuICAgICAgLy8gRHluYW1pYyBtaWQtd2F2ZSBkaWV0IGZsaXAgZHVyaW5nIE9zbW90aWMgU2hvY2shXG4gICAgICBpZiAodGhpcy53YXZlVGltZSA+IDEyKSB7XG4gICAgICAgIHRhcmdldEcgPSA4NTtcbiAgICAgICAgdGFyZ2V0TCA9IDEwO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGFyZ2V0RyA9IDA7XG4gICAgICAgIHRhcmdldEwgPSA4ODtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBsZXJwUmF0ZSA9IE1hdGgubWluKDEsIGR0ICogMS40KTtcbiAgICB0aGlzLmdsdWNvc2VMZXZlbCArPSAodGFyZ2V0RyAtIHRoaXMuZ2x1Y29zZUxldmVsKSAqIGxlcnBSYXRlO1xuICAgIHRoaXMubGFjdG9zZUxldmVsICs9ICh0YXJnZXRMIC0gdGhpcy5sYWN0b3NlTGV2ZWwpICogbGVycFJhdGU7XG5cbiAgICAvLyBTdGFnZSBldmVudHM6IEVuenltZSBEZWNheVxuICAgIGlmICh0aGlzLmN1cnJlbnRXYXZlQ29uZmlnLmhhc0RlY2F5KSB7XG4gICAgICB0aGlzLmRlY2F5RXZlbnRUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmRlY2F5RXZlbnRUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuZGVjYXlFdmVudFRpbWVyID0gOC41O1xuICAgICAgICB0aGlzLmVuenltZURlY2F5Rmxhc2ggPSAxLjY7XG4gICAgICAgIHRoaXMubGFjdGFzZVBvb2wgPSBNYXRoLm1heCgwLCB0aGlzLmxhY3Rhc2VQb29sIC0gMjgpO1xuICAgICAgICB0aGlzLnB1c2hEZWx0YSgnRU5aWU1FIERFQ0FZIC0yOCUnLCAnI2Y1OWUwYicsIDAuNjgsIDAuMzYpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkFsZXJ0Py4oJ2RlY2F5Jyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3RhZ2UgZXZlbnRzOiBPc21vdGljIFNob2NrXG4gICAgaWYgKHRoaXMuY3VycmVudFdhdmVDb25maWcuaGFzT3Ntb3RpY1Nob2NrKSB7XG4gICAgICB0aGlzLnNob2NrRXZlbnRUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnNob2NrRXZlbnRUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuc2hvY2tFdmVudFRpbWVyID0gMTEuNTtcbiAgICAgICAgdGhpcy5vc21vdGljU2hvY2tUaW1lciA9IDUuNTtcbiAgICAgICAgdGhpcy5wdXNoRGVsdGEoJ09TTU9USUMgU0hPQ0shJywgJyNhODU1ZjcnLCAwLjI1LCAwLjI0KTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25BbGVydD8uKCdzaG9jaycpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLm9zbW90aWNTaG9ja1RpbWVyID4gMCkge1xuICAgICAgdGhpcy5vc21vdGljU2hvY2tUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMub3Ntb3RpY1Nob2NrVGltZXIgLSBkdCk7XG4gICAgICB0aGlzLnNob2NrR2xpdGNoU2VlZCA9IE1hdGguZmxvb3IodGhpcy5lbGFwc2VkICogMTgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5lbnp5bWVEZWNheUZsYXNoID4gMCkge1xuICAgICAgdGhpcy5lbnp5bWVEZWNheUZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5lbnp5bWVEZWNheUZsYXNoIC0gZHQpO1xuICAgIH1cbiAgICB0aGlzLmdlbmVGbGFzaFogPSBNYXRoLm1heCgwLCB0aGlzLmdlbmVGbGFzaFogLSBkdCAqIDIuMik7XG4gICAgdGhpcy5nZW5lRmxhc2hZID0gTWF0aC5tYXgoMCwgdGhpcy5nZW5lRmxhc2hZIC0gZHQgKiAyLjIpO1xuICAgIHRoaXMuZ2VuZUZsYXNoQSA9IE1hdGgubWF4KDAsIHRoaXMuZ2VuZUZsYXNoQSAtIGR0ICogMi4yKTtcblxuICAgIC8vIEFuaW1hdGUgcmVwcmVzc29yIGNsYW1wIHBvc2l0aW9uXG4gICAgY29uc3QgdGFyZ2V0Q2xhbXAgPSB0aGlzLm9wZXJvbk9wZW4gPyAxIDogMDtcbiAgICB0aGlzLmNsYW1wQW5pbSArPSAodGFyZ2V0Q2xhbXAgLSB0aGlzLmNsYW1wQW5pbSkgKiBNYXRoLm1pbigxLCBkdCAqIDEyKTtcblxuICAgIC8vIEJpb2xvZ2ljYWwgc3RhdGUgJiBBVFAgY2FsY3VsYXRpb25cbiAgICB0aGlzLnVwZGF0ZUJpb2xvZ2ljYWxTdGF0ZShkdCk7XG5cbiAgICAvLyBVcGRhdGUgZW50aXRpZXNcbiAgICB0aGlzLnN0ZXBQb2x5bWVyYXNlcyhkdCk7XG4gICAgdGhpcy5zdGVwU3VnYXJNb2xlY3VsZXMoZHQpO1xuICAgIHRoaXMuc3RlcExhY3Rhc2VPcmJzKGR0KTtcbiAgICB0aGlzLnN0ZXBGbG9hdGluZ0RlbHRhcyhkdCk7XG5cbiAgICAvLyBDaGVjayBXYXZlIGNvbXBsZXRpb25cbiAgICBpZiAodGhpcy53YXZlVGltZSA+PSB0aGlzLmN1cnJlbnRXYXZlQ29uZmlnLmR1cmF0aW9uKSB7XG4gICAgICBpZiAoIXRoaXMuZW5kbGVzc01vZGUgJiYgdGhpcy53YXZlSW5kZXggPj0gQ0FNUEFJR05fV0FWRVMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICAgICAgdGhpcy5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLmJlc3RTY29yZSwgTWF0aC5mbG9vcih0aGlzLnNjb3JlKSk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVzb2x1dGlvbj8uKHRydWUpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNjb3JlUGVyc2lzdD8uKE1hdGguZmxvb3IodGhpcy5zY29yZSksIHRoaXMuZ2V0RWZmaWNpZW5jeVBlcmNlbnQoKSwgdHJ1ZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMuYWR2YW5jZVdhdmUoKTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBHYW1lIE92ZXJcbiAgICBpZiAodGhpcy5hdHAgPD0gMCkge1xuICAgICAgdGhpcy5hdHAgPSAwO1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLmJlc3RTY29yZSwgTWF0aC5mbG9vcih0aGlzLnNjb3JlKSk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlc29sdXRpb24/LihmYWxzZSk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNjb3JlUGVyc2lzdD8uKE1hdGguZmxvb3IodGhpcy5zY29yZSksIHRoaXMuZ2V0RWZmaWNpZW5jeVBlcmNlbnQoKSwgZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVdhdmUoKTogdm9pZCB7XG4gICAgdGhpcy53YXZlSW5kZXggKz0gMTtcbiAgICB0aGlzLndhdmVUaW1lID0gMDtcbiAgICB0aGlzLmN1cnJlbnRXYXZlQ29uZmlnID0gdGhpcy5idWlsZFdhdmVDb25maWcodGhpcy53YXZlSW5kZXgpO1xuICAgIHRoaXMubmV4dFdhdmVDb25maWcgPSB0aGlzLmJ1aWxkV2F2ZUNvbmZpZyh0aGlzLndhdmVJbmRleCArIDEpO1xuICAgIHRoaXMuZGVjYXlFdmVudFRpbWVyID0gNi41O1xuICAgIHRoaXMuc2hvY2tFdmVudFRpbWVyID0gdGhpcy5jdXJyZW50V2F2ZUNvbmZpZy5pbmRleCA9PT0gNiA/IDMuNSA6IDUuNTtcbiAgICB0aGlzLnB1c2hEZWx0YShgV0FWRSAke3RoaXMuY3VycmVudFdhdmVDb25maWcuaW5kZXh9OiAke3RoaXMuY3VycmVudFdhdmVDb25maWcubmFtZX1gLCAnIzM4YmRmOCcsIDAuNSwgMC4yNSk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25BbGVydD8uKCd3YXZlJyk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkV2F2ZUNvbmZpZyhpZHg6IG51bWJlcik6IFdhdmVDb25maWcge1xuICAgIGlmIChpZHggPCBDQU1QQUlHTl9XQVZFUy5sZW5ndGgpIHtcbiAgICAgIHJldHVybiBDQU1QQUlHTl9XQVZFU1tpZHhdO1xuICAgIH1cbiAgICBjb25zdCBjeWNsZSA9IChpZHggLSBDQU1QQUlHTl9XQVZFUy5sZW5ndGgpICUgNDtcbiAgICBjb25zdCB3YXZlTnVtID0gaWR4ICsgMTtcbiAgICBpZiAoY3ljbGUgPT09IDApIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGluZGV4OiB3YXZlTnVtLFxuICAgICAgICBuYW1lOiAnRU5ETEVTUyBMQUNUT1NFIFNVUkdFJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ0xBQ1RPU0UgU1VSR0UnLFxuICAgICAgICBkdXJhdGlvbjogMjAsXG4gICAgICAgIGdsdWNvc2VUYXJnZXQ6IDAsXG4gICAgICAgIGxhY3Rvc2VUYXJnZXQ6IDEwMCxcbiAgICAgICAgaGFzRGVjYXk6IHRydWUsXG4gICAgICAgIGhhc09zbW90aWNTaG9jazogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdNYXNzaXZlIGxhY3Rvc2Ugd2F2ZSBcdTIwMTQgdXNlIE92ZXJsb2FkIFszXSB3aGlsZSByYXcgbWF0ZXJpYWxzIGxhc3QuJyxcbiAgICAgIH07XG4gICAgfVxuICAgIGlmIChjeWNsZSA9PT0gMSkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgaW5kZXg6IHdhdmVOdW0sXG4gICAgICAgIG5hbWU6ICdNSVhFRCBTSE9DSyBXQVZFJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ01JWEVEICsgU0hPQ0snLFxuICAgICAgICBkdXJhdGlvbjogMjAsXG4gICAgICAgIGdsdWNvc2VUYXJnZXQ6IDc1LFxuICAgICAgICBsYWN0b3NlVGFyZ2V0OiA4MCxcbiAgICAgICAgaGFzRGVjYXk6IHRydWUsXG4gICAgICAgIGhhc09zbW90aWNTaG9jazogdHJ1ZSxcbiAgICAgICAgaGludDogJ01peGVkIHN1Z2FycyArIG9zbW90aWMgc2hvY2sgXHUyMDE0IER1YWwgSGFydmVzdCBbMl0gb3IgQ2xhbXAuJyxcbiAgICAgIH07XG4gICAgfVxuICAgIGlmIChjeWNsZSA9PT0gMikge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgaW5kZXg6IHdhdmVOdW0sXG4gICAgICAgIG5hbWU6ICdOVVRSSUVOVCBEUk9VR0hUJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ0xPVyBTVUdBUicsXG4gICAgICAgIGR1cmF0aW9uOiAxNSxcbiAgICAgICAgZ2x1Y29zZVRhcmdldDogMCxcbiAgICAgICAgbGFjdG9zZVRhcmdldDogMCxcbiAgICAgICAgaGFzRGVjYXk6IHRydWUsXG4gICAgICAgIGhhc09zbW90aWNTaG9jazogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdaZXJvIHN1Z2FycyBkZXRlY3RlZCBcdTIwMTQgQ0xBTVAgT3Blcm9uIHRvIGNvbnNlcnZlIEFUUCEnLFxuICAgICAgfTtcbiAgICB9XG4gICAgcmV0dXJuIHtcbiAgICAgIGluZGV4OiB3YXZlTnVtLFxuICAgICAgbmFtZTogJ0dMVUNPU0UgRkxPT0QnLFxuICAgICAgc2hvcnRMYWJlbDogJ0dMVUNPU0UgRkxPT0QnLFxuICAgICAgZHVyYXRpb246IDE4LFxuICAgICAgZ2x1Y29zZVRhcmdldDogOTUsXG4gICAgICBsYWN0b3NlVGFyZ2V0OiAzNSxcbiAgICAgIGhhc0RlY2F5OiBmYWxzZSxcbiAgICAgIGhhc09zbW90aWNTaG9jazogdHJ1ZSxcbiAgICAgIGhpbnQ6ICdHbHVjb3NlIHNwaWtlISBLZWVwIE9wZXJvbiBjbGFtcGVkIG9yIER1YWwgSGFydmVzdCBbMl0uJyxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVCaW9sb2dpY2FsU3RhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGhhc0dsdWNvc2UgPSB0aGlzLmdsdWNvc2VMZXZlbCA+PSAyMjtcbiAgICBjb25zdCBoYXNMYWN0b3NlID0gdGhpcy5sYWN0b3NlTGV2ZWwgPj0gMjI7XG5cbiAgICB0aGlzLmNhcEJvdW5kID0gIWhhc0dsdWNvc2U7XG4gICAgdGhpcy5sYWN0b3NlQm91bmRUb1JlcHJlc3NvciA9IHRoaXMub3Blcm9uT3BlbiAmJiBoYXNMYWN0b3NlO1xuXG4gICAgaWYgKHRoaXMubGFjdG9zZUJvdW5kVG9SZXByZXNzb3IgJiYgIXRoaXMud2FzTGFjdG9zZUJvdW5kKSB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkxhY3Rvc2VCaW5kPy4oKTtcbiAgICB9XG4gICAgdGhpcy53YXNMYWN0b3NlQm91bmQgPSB0aGlzLmxhY3Rvc2VCb3VuZFRvUmVwcmVzc29yO1xuXG4gICAgLy8gTmF0dXJhbCBsYWN0YXNlIGVuenltZSBkZWNheVxuICAgIGNvbnN0IG5hdHVyYWxEZWNheSA9IHRoaXMuY3VycmVudFdhdmVDb25maWcuaGFzRGVjYXkgPyA1LjIgOiAzLjI7XG4gICAgdGhpcy5sYWN0YXNlUG9vbCA9IE1hdGgubWF4KDAsIHRoaXMubGFjdGFzZVBvb2wgLSBuYXR1cmFsRGVjYXkgKiBkdCk7XG5cbiAgICAvLyBSYXcgbWF0ZXJpYWxzIGNvbnN1bXB0aW9uICYgcmVnZW5lcmF0aW9uXG4gICAgaWYgKHRoaXMub3Blcm9uT3BlbiAmJiB0aGlzLm1vZGUgPT09ICdvdmVybG9hZCcpIHtcbiAgICAgIHRoaXMucmF3TWF0ZXJpYWxzID0gTWF0aC5tYXgoMCwgdGhpcy5yYXdNYXRlcmlhbHMgLSAxNC41ICogZHQpO1xuICAgICAgaWYgKHRoaXMucmF3TWF0ZXJpYWxzIDw9IDAuNSkge1xuICAgICAgICB0aGlzLnJhd01hdGVyaWFscyA9IDA7XG4gICAgICAgIHRoaXMubW9kZSA9ICdzdGFuZGFyZCc7XG4gICAgICAgIHRoaXMucHVzaERlbHRhKCdSQVcgTUFURVJJQUxTIEVNUFRZIFx1MjE5MiBTVEFOREFSRCcsICcjZjU5ZTBiJywgMC41LCAwLjQ0KTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25BbGVydD8uKCdkZWNheScpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoIXRoaXMub3Blcm9uT3Blbikge1xuICAgICAgdGhpcy5yYXdNYXRlcmlhbHMgPSBNYXRoLm1pbigxMDAsIHRoaXMucmF3TWF0ZXJpYWxzICsgNy41ICogZHQpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5tb2RlID09PSAnZHVhbCcpIHtcbiAgICAgIHRoaXMucmF3TWF0ZXJpYWxzID0gTWF0aC5taW4oMTAwLCB0aGlzLnJhd01hdGVyaWFscyArIDMuMiAqIGR0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yYXdNYXRlcmlhbHMgPSBNYXRoLm1pbigxMDAsIHRoaXMucmF3TWF0ZXJpYWxzICsgMS44ICogZHQpO1xuICAgIH1cblxuICAgIC8vIEV2YWx1YXRlIEFUUCByYXRlICYgc3RhdHVzIG1lc3NhZ2VcbiAgICBsZXQgYXRwRGVsdGEgPSAwO1xuICAgIGxldCBzY29yZVJhdGUgPSAwO1xuICAgIGxldCBpc09wdGltYWwgPSBmYWxzZTtcblxuICAgIGlmIChoYXNHbHVjb3NlICYmICFoYXNMYWN0b3NlKSB7XG4gICAgICBpZiAoIXRoaXMub3Blcm9uT3Blbikge1xuICAgICAgICBhdHBEZWx0YSA9IDIuNDtcbiAgICAgICAgc2NvcmVSYXRlID0gMjQ7XG4gICAgICAgIGlzT3B0aW1hbCA9IHRydWU7XG4gICAgICAgIHRoaXMuc3RhdHVzS2luZCA9ICdvcHRpbWFsJztcbiAgICAgICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gJ09QVElNQUw6IEdsdWNvc2UgZ2x5Y29seXNpcyBhY3RpdmUgXHUyMDIyIFJlcHJlc3NvciBjbGFtcGVkLCB6ZXJvIEFUUCB3YXN0ZWQuJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGF0cERlbHRhID0gdGhpcy5tb2RlID09PSAnb3ZlcmxvYWQnID8gLTguNSA6IC01LjI7XG4gICAgICAgIHNjb3JlUmF0ZSA9IDI7XG4gICAgICAgIHRoaXMuc3RhdHVzS2luZCA9ICd3YXN0ZSc7XG4gICAgICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9ICdXQVNUSU5HIEFUUDogTm8gbGFjdG9zZSBwcmVzZW50IGR1cmluZyBHbHVjb3NlIFx1MjAxNCBDTEFNUCBPcGVyb24gW1NQQUNFXSEnO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoIWhhc0dsdWNvc2UgJiYgaGFzTGFjdG9zZSkge1xuICAgICAgY29uc3Qgc3VyZ2UgPSB0aGlzLmxhY3Rvc2VMZXZlbCA+PSA5MjtcbiAgICAgIGlmICh0aGlzLm9wZXJvbk9wZW4pIHtcbiAgICAgICAgaWYgKHRoaXMubW9kZSA9PT0gJ292ZXJsb2FkJykge1xuICAgICAgICAgIGF0cERlbHRhID0gc3VyZ2UgPyA0LjggOiAzLjI7XG4gICAgICAgICAgc2NvcmVSYXRlID0gc3VyZ2UgPyA1NCA6IDM2O1xuICAgICAgICAgIGlzT3B0aW1hbCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5zdGF0dXNLaW5kID0gJ29wdGltYWwnO1xuICAgICAgICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9ICdPVkVSTE9BRCAzeDogVHJpcGxpbmcgbGFjdGFzZSBzeW50aGVzaXMgXHUyMDE0IHdhdGNoIFJhdyBNYXRlcmlhbHMhJztcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLm1vZGUgPT09ICdkdWFsJykge1xuICAgICAgICAgIGF0cERlbHRhID0gMS42O1xuICAgICAgICAgIHNjb3JlUmF0ZSA9IDIwO1xuICAgICAgICAgIGlzT3B0aW1hbCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5zdGF0dXNLaW5kID0gJ2NhdXRpb24nO1xuICAgICAgICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9ICdIQUxGIFNQRUVEOiBEdWFsIEhhcnZlc3QgYWN0aXZlIFx1MjAxNCBzd2l0Y2ggdG8gU1RBTkRBUkQgWzFdIG9yIE9WRVJMT0FEIFszXSEnO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMubGFjdGFzZVBvb2wgPj0gMjIpIHtcbiAgICAgICAgICBhdHBEZWx0YSA9IHN1cmdlID8gMi40IDogMy40O1xuICAgICAgICAgIHNjb3JlUmF0ZSA9IHN1cmdlID8gMzIgOiAzODtcbiAgICAgICAgICBpc09wdGltYWwgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuc3RhdHVzS2luZCA9ICdvcHRpbWFsJztcbiAgICAgICAgICB0aGlzLnN0YXR1c01lc3NhZ2UgPSAnT1BUSU1BTDogTGFjdG9zZSBwdWxscyByZXByZXNzb3Igb2ZmIFx1MjAyMiBDQVAgYWN0aXZlIFx1MjAyMiBEaWdlc3RpbmcgTGFjdG9zZSEnO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGF0cERlbHRhID0gMC42O1xuICAgICAgICAgIHNjb3JlUmF0ZSA9IDE2O1xuICAgICAgICAgIGlzT3B0aW1hbCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5zdGF0dXNLaW5kID0gJ2NhdXRpb24nO1xuICAgICAgICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9ICdCVUlMRElORyBMQUNUQVNFOiBUcmFuc2NyaWJpbmcgbGFjWi9ZL0EgKHVzZSBPVkVSTE9BRCBbM10gdG8gYm9vc3QhKSc7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGlmICh0aGlzLmxhY3Rhc2VQb29sID4gMjApIHtcbiAgICAgICAgICBhdHBEZWx0YSA9IC0xLjY7XG4gICAgICAgICAgc2NvcmVSYXRlID0gNjtcbiAgICAgICAgICB0aGlzLnN0YXR1c0tpbmQgPSAnY2F1dGlvbic7XG4gICAgICAgICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gJ0xBQ1RBU0UgTE9XOiBSZXNpZHVhbCBlbnp5bWVzIGZhZGluZyBcdTIwMTQgT1BFTiBPcGVyb24gW1NQQUNFXSBmb3IgTGFjdG9zZSEnO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGF0cERlbHRhID0gLTUuODtcbiAgICAgICAgICBzY29yZVJhdGUgPSAwO1xuICAgICAgICAgIHRoaXMuc3RhdHVzS2luZCA9ICdzdGFydmUnO1xuICAgICAgICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9ICdTVEFSVklORzogR2x1Y29zZSBnb25lICYgTGFjdG9zZSB1bnRvdWNoZWQgXHUyMDE0IE9QRU4gT3Blcm9uIFtTUEFDRV0hJztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoaGFzR2x1Y29zZSAmJiBoYXNMYWN0b3NlKSB7XG4gICAgICBpZiAodGhpcy5vcGVyb25PcGVuICYmIHRoaXMubW9kZSA9PT0gJ2R1YWwnKSB7XG4gICAgICAgIGF0cERlbHRhID0gMy40O1xuICAgICAgICBzY29yZVJhdGUgPSA0MDtcbiAgICAgICAgaXNPcHRpbWFsID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zdGF0dXNLaW5kID0gJ29wdGltYWwnO1xuICAgICAgICB0aGlzLnN0YXR1c01lc3NhZ2UgPSAnRFVBTCBIQVJWRVNUOiBDb25zdW1pbmcgR2x1Y29zZSArIExhY3Rvc2Ugc2ltdWx0YW5lb3VzbHkgYXQgMC41eCBzcGVlZCEnO1xuICAgICAgfSBlbHNlIGlmICghdGhpcy5vcGVyb25PcGVuKSB7XG4gICAgICAgIGF0cERlbHRhID0gMi4xO1xuICAgICAgICBzY29yZVJhdGUgPSAyNjtcbiAgICAgICAgaXNPcHRpbWFsID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zdGF0dXNLaW5kID0gJ29wdGltYWwnO1xuICAgICAgICB0aGlzLnN0YXR1c01lc3NhZ2UgPSAnQ0FUQUJPTElURSBSRVBSRVNTSU9OOiBHbHVjb3NlIHByZWZlcnJlZCBcdTIwMjIgT3Blcm9uIGNsYW1wZWQgKG9yIHRyeSBEVUFMIFsyXSkuJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGF0cERlbHRhID0gdGhpcy5tb2RlID09PSAnb3ZlcmxvYWQnID8gLTcuNSA6IC00LjY7XG4gICAgICAgIHNjb3JlUmF0ZSA9IDU7XG4gICAgICAgIHRoaXMuc3RhdHVzS2luZCA9ICd3YXN0ZSc7XG4gICAgICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9ICdDQVRBQk9MSVRFIFdBU1RFOiBHbHVjb3NlIHByZXNlbnQgXHUyMDE0IENMQU1QIFtTUEFDRV0gb3Igc3dpdGNoIHRvIERVQUwgWzJdISc7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIE5vIHN1Z2FyXG4gICAgICBpZiAoIXRoaXMub3Blcm9uT3Blbikge1xuICAgICAgICBhdHBEZWx0YSA9IDAuOTtcbiAgICAgICAgc2NvcmVSYXRlID0gMTY7XG4gICAgICAgIGlzT3B0aW1hbCA9IHRydWU7XG4gICAgICAgIHRoaXMuc3RhdHVzS2luZCA9ICdvcHRpbWFsJztcbiAgICAgICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gJ0VORVJHWSBDT05TRVJWRUQ6IE51dHJpZW50IGRyb3VnaHQgXHUyMDIyIFJlcHJlc3NvciBjbGFtcGVkIG9uIE9wZXJhdG9yLic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhdHBEZWx0YSA9IC02LjA7XG4gICAgICAgIHNjb3JlUmF0ZSA9IDA7XG4gICAgICAgIHRoaXMuc3RhdHVzS2luZCA9ICd3YXN0ZSc7XG4gICAgICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9ICdJRExFIFdBU1RFOiBaZXJvIHN1Z2FyIGF2YWlsYWJsZSBcdTIwMTQgQ0xBTVAgT3Blcm9uIFtTUEFDRV0gaW1tZWRpYXRlbHkhJztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5vc21vdGljU2hvY2tUaW1lciA+IDAgJiYgaXNPcHRpbWFsKSB7XG4gICAgICB0aGlzLnN0YXR1c0tpbmQgPSAnc2hvY2snO1xuICAgICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gJ09TTU9USUMgU0hPQ0s6IERpZ2l0YWwgc2Vuc29ycyBzY3JhbWJsZWQgXHUyMDE0IHRyYWNrIHBoeXNpY2FsIHN1Z2FyIG1vbGVjdWxlcyEnO1xuICAgIH1cblxuICAgIGlmIChpc09wdGltYWwpIHtcbiAgICAgIHRoaXMub3B0aW1hbFRpbWUgKz0gZHQ7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YXR1c0tpbmQgPT09ICd3YXN0ZScgfHwgdGhpcy5zdGF0dXNLaW5kID09PSAnc3RhcnZlJykge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25BbGVydD8uKCd3YXN0ZScpO1xuICAgIH1cblxuICAgIHRoaXMuYXRwID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB0aGlzLmF0cCArIGF0cERlbHRhICogZHQpKTtcbiAgICB0aGlzLnNjb3JlICs9IHNjb3JlUmF0ZSAqIGR0O1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5mbG9vcih0aGlzLnNjb3JlKTtcbiAgICB9XG5cbiAgICB0aGlzLmRlbHRhRW1pdFRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLmRlbHRhRW1pdFRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMuZGVsdGFFbWl0VGltZXIgPSAxLjM1O1xuICAgICAgaWYgKGF0cERlbHRhID49IDIuMCkge1xuICAgICAgICB0aGlzLnB1c2hEZWx0YSgnK0FUUCcsICcjMjJlNWI4JywgMC44NCwgMC4yNSk7XG4gICAgICB9IGVsc2UgaWYgKGF0cERlbHRhIDw9IC0zLjUpIHtcbiAgICAgICAgdGhpcy5wdXNoRGVsdGEodGhpcy5zdGF0dXNLaW5kID09PSAnc3RhcnZlJyA/ICctQVRQIFNUQVJWRScgOiAnLUFUUCBXQVNURScsICcjZjQzZjVlJywgMC44NCwgMC4yNSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwUG9seW1lcmFzZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNwYXduSW50ZXJ2YWwgPVxuICAgICAgIXRoaXMub3Blcm9uT3BlbiA/IDIuNCA6XG4gICAgICB0aGlzLm1vZGUgPT09ICdvdmVybG9hZCcgPyAwLjQ4IDpcbiAgICAgIHRoaXMubW9kZSA9PT0gJ2R1YWwnID8gMS44NSA6XG4gICAgICB0aGlzLmNhcEJvdW5kID8gMC45NSA6IDEuMzU7XG5cbiAgICB0aGlzLnBvbHlTcGF3blRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLnBvbHlTcGF3blRpbWVyIDw9IDAgJiYgdGhpcy5wb2x5bWVyYXNlcy5sZW5ndGggPCAxMCkge1xuICAgICAgdGhpcy5wb2x5U3Bhd25UaW1lciA9IHNwYXduSW50ZXJ2YWw7XG4gICAgICB0aGlzLnBvbHltZXJhc2VzLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgICAgeDogMC4xNCwgLy8gUHJvbW90ZXIgUFxuICAgICAgICBzcGVlZDogdGhpcy5tb2RlID09PSAnb3ZlcmxvYWQnID8gMC4zNCA6IHRoaXMubW9kZSA9PT0gJ2R1YWwnID8gMC4xNyA6IDAuMjQsXG4gICAgICAgIGJsb2NrZWQ6IGZhbHNlLFxuICAgICAgICByZWJvdW5kVGltZXI6IDAsXG4gICAgICAgIG92ZXJsb2FkOiB0aGlzLm9wZXJvbk9wZW4gJiYgdGhpcy5tb2RlID09PSAnb3ZlcmxvYWQnLFxuICAgICAgICBlbWl0dGVkWjogZmFsc2UsXG4gICAgICAgIGVtaXR0ZWRZOiBmYWxzZSxcbiAgICAgICAgZW1pdHRlZEE6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY29uc3Qgb3BlcmF0b3JYID0gMC4yNzU7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucG9seW1lcmFzZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBvbHltZXJhc2VzW2ldO1xuICAgICAgaWYgKHAuYmxvY2tlZCkge1xuICAgICAgICBwLnJlYm91bmRUaW1lciAtPSBkdDtcbiAgICAgICAgcC54IC09IDAuMDggKiBkdDtcbiAgICAgICAgaWYgKHAucmVib3VuZFRpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnBvbHltZXJhc2VzLnNwbGljZShpLCAxKTtcbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgcC54ICs9IHAuc3BlZWQgKiBkdDtcblxuICAgICAgLy8gQ2hlY2sgY29sbGlzaW9uIHdpdGggUmVwcmVzc29yIENsYW1wIGF0IE9wZXJhdG9yIE9cbiAgICAgIGlmICghdGhpcy5vcGVyb25PcGVuICYmIHAueCA+PSBvcGVyYXRvclggLSAwLjAyNSAmJiBwLnggPD0gb3BlcmF0b3JYICsgMC4wNCkge1xuICAgICAgICBwLmJsb2NrZWQgPSB0cnVlO1xuICAgICAgICBwLnJlYm91bmRUaW1lciA9IDAuNDI7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBTdHJ1Y3R1cmFsIGdlbmUgdHJhbnNjcmlwdGlvbiBtaWxlc3RvbmVzIChsYWNaLCBsYWNZLCBsYWNBKVxuICAgICAgaWYgKCFwLmVtaXR0ZWRaICYmIHAueCA+PSAwLjQ0KSB7XG4gICAgICAgIHAuZW1pdHRlZFogPSB0cnVlO1xuICAgICAgICB0aGlzLmdlbmVGbGFzaFogPSAxLjA7XG4gICAgICAgIHRoaXMuc3Bhd25MYWN0YXNlT3JiKDAuNDQsIHAub3ZlcmxvYWQpO1xuICAgICAgfVxuICAgICAgaWYgKCFwLmVtaXR0ZWRZICYmIHAueCA+PSAwLjY1KSB7XG4gICAgICAgIHAuZW1pdHRlZFkgPSB0cnVlO1xuICAgICAgICB0aGlzLmdlbmVGbGFzaFkgPSAxLjA7XG4gICAgICAgIHRoaXMuc3Bhd25MYWN0YXNlT3JiKDAuNjUsIHAub3ZlcmxvYWQpO1xuICAgICAgfVxuICAgICAgaWYgKCFwLmVtaXR0ZWRBICYmIHAueCA+PSAwLjg1KSB7XG4gICAgICAgIHAuZW1pdHRlZEEgPSB0cnVlO1xuICAgICAgICB0aGlzLmdlbmVGbGFzaEEgPSAxLjA7XG4gICAgICAgIHRoaXMuc3Bhd25MYWN0YXNlT3JiKDAuODUsIHAub3ZlcmxvYWQpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblRyYW5zY3JpYmU/LihwLm92ZXJsb2FkKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHAueCA+PSAwLjk4KSB7XG4gICAgICAgIHRoaXMucG9seW1lcmFzZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25MYWN0YXNlT3JiKG5vcm1YOiBudW1iZXIsIG92ZXJsb2FkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgbGFjdGFzZUdhaW4gPSBvdmVybG9hZCA/IDE3IDogdGhpcy5tb2RlID09PSAnZHVhbCcgPyA1LjUgOiA4LjU7XG4gICAgdGhpcy5sYWN0YXNlUG9vbCA9IE1hdGgubWluKDEwMCwgdGhpcy5sYWN0YXNlUG9vbCArIGxhY3Rhc2VHYWluKTtcbiAgICBjb25zdCBjb3VudCA9IG92ZXJsb2FkID8gMiA6IDE7XG4gICAgZm9yIChsZXQgayA9IDA7IGsgPCBjb3VudDsgaysrKSB7XG4gICAgICB0aGlzLmxhY3Rhc2VPcmJzLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgICAgeDogbm9ybVggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjA0LFxuICAgICAgICB5OiAwLjk2LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4wNCxcbiAgICAgICAgdnk6IC0oMC4yMiArIE1hdGgucmFuZG9tKCkgKiAwLjE0KSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMi4yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU3VnYXJNb2xlY3VsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3VnYXJTcGF3blRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLnN1Z2FyU3Bhd25UaW1lciA8PSAwICYmIHRoaXMuc3VnYXJNb2xlY3VsZXMubGVuZ3RoIDwgMjgpIHtcbiAgICAgIHRoaXMuc3VnYXJTcGF3blRpbWVyID0gMC4yNjtcbiAgICAgIGlmICh0aGlzLmdsdWNvc2VMZXZlbCA+IDEyICYmIE1hdGgucmFuZG9tKCkgKiAxMDAgPCB0aGlzLmdsdWNvc2VMZXZlbCkge1xuICAgICAgICB0aGlzLnN1Z2FyTW9sZWN1bGVzLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgICAgIGtpbmQ6ICdnbHVjb3NlJyxcbiAgICAgICAgICB4OiAtMC4wNCxcbiAgICAgICAgICB5OiAwLjE4ICsgTWF0aC5yYW5kb20oKSAqIDAuMzQsXG4gICAgICAgICAgdng6IDAuMTEgKyBNYXRoLnJhbmRvbSgpICogMC4wNSxcbiAgICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICAgIGRpZ2VzdGVkOiBmYWxzZSxcbiAgICAgICAgICBkaWdlc3RGbGFzaDogMCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5sYWN0b3NlTGV2ZWwgPiAxMiAmJiBNYXRoLnJhbmRvbSgpICogMTAwIDwgdGhpcy5sYWN0b3NlTGV2ZWwpIHtcbiAgICAgICAgdGhpcy5zdWdhck1vbGVjdWxlcy5wdXNoKHtcbiAgICAgICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgICAgICBraW5kOiAnbGFjdG9zZScsXG4gICAgICAgICAgeDogLTAuMDQsXG4gICAgICAgICAgeTogMC40OCArIE1hdGgucmFuZG9tKCkgKiAwLjM4LFxuICAgICAgICAgIHZ4OiAwLjA5NSArIE1hdGgucmFuZG9tKCkgKiAwLjA1LFxuICAgICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgICAgZGlnZXN0ZWQ6IGZhbHNlLFxuICAgICAgICAgIGRpZ2VzdEZsYXNoOiAwLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zdWdhck1vbGVjdWxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgbSA9IHRoaXMuc3VnYXJNb2xlY3VsZXNbaV07XG4gICAgICBtLnggKz0gbS52eCAqIGR0O1xuICAgICAgbS5waGFzZSArPSBkdCAqIDIuNTtcblxuICAgICAgaWYgKG0uZGlnZXN0ZWQpIHtcbiAgICAgICAgbS5kaWdlc3RGbGFzaCAtPSBkdCAqIDMuMDtcbiAgICAgICAgaWYgKG0uZGlnZXN0Rmxhc2ggPD0gMCkge1xuICAgICAgICAgIHRoaXMuc3VnYXJNb2xlY3VsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBWaXN1YWxseSBjbGVhdmUgbGFjdG9zZSB3aGVuIGxhY3Rhc2UgcG9vbCBpcyBoZWFsdGh5XG4gICAgICBpZiAobS5raW5kID09PSAnbGFjdG9zZScgJiYgdGhpcy5sYWN0YXNlUG9vbCA+PSAyMCAmJiBtLnggPiAwLjM2ICYmIG0ueCA8IDAuODYpIHtcbiAgICAgICAgY29uc3QgY2hhbmNlID0gKHRoaXMubGFjdGFzZVBvb2wgLyAxMDApICogZHQgKiAodGhpcy5tb2RlID09PSAnb3ZlcmxvYWQnID8gMy4yIDogMS40KTtcbiAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCBjaGFuY2UpIHtcbiAgICAgICAgICBtLmRpZ2VzdGVkID0gdHJ1ZTtcbiAgICAgICAgICBtLmRpZ2VzdEZsYXNoID0gMS4wO1xuICAgICAgICAgIHRoaXMubW9sZWN1bGVzRGlnZXN0ZWQgKz0gMTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAobS54ID4gMS4wNikge1xuICAgICAgICB0aGlzLnN1Z2FyTW9sZWN1bGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBMYWN0YXNlT3JicyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMubGFjdGFzZU9yYnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IG9yYiA9IHRoaXMubGFjdGFzZU9yYnNbaV07XG4gICAgICBvcmIubGlmZSArPSBkdDtcbiAgICAgIG9yYi54ICs9IG9yYi52eCAqIGR0O1xuICAgICAgb3JiLnkgKz0gb3JiLnZ5ICogZHQ7XG4gICAgICBpZiAob3JiLmxpZmUgPj0gb3JiLm1heExpZmUgfHwgb3JiLnkgPCAwLjA1KSB7XG4gICAgICAgIHRoaXMubGFjdGFzZU9yYnMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcEZsb2F0aW5nRGVsdGFzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5mbG9hdGluZ0RlbHRhcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZCA9IHRoaXMuZmxvYXRpbmdEZWx0YXNbaV07XG4gICAgICBkLmFnZSArPSBkdDtcbiAgICAgIGQueSAtPSAwLjA1NSAqIGR0O1xuICAgICAgaWYgKGQuYWdlID49IGQuZHVyYXRpb24pIHtcbiAgICAgICAgdGhpcy5mbG9hdGluZ0RlbHRhcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwdXNoRGVsdGEodGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nLCB4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZmxvYXRpbmdEZWx0YXMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgIHRleHQsXG4gICAgICBjb2xvcixcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgYWdlOiAwLFxuICAgICAgZHVyYXRpb246IDEuNSxcbiAgICB9KTtcbiAgICBpZiAodGhpcy5mbG9hdGluZ0RlbHRhcy5sZW5ndGggPiAxMCkge1xuICAgICAgdGhpcy5mbG9hdGluZ0RlbHRhcy5zaGlmdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VlZEFtYmllbnRNb2xlY3VsZXMoKTogdm9pZCB7XG4gICAgdGhpcy5zdWdhck1vbGVjdWxlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgY29uc3QgaXNMYWN0b3NlID0gaSAlIDIgPT09IDA7XG4gICAgICB0aGlzLnN1Z2FyTW9sZWN1bGVzLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgICAga2luZDogaXNMYWN0b3NlID8gJ2xhY3Rvc2UnIDogJ2dsdWNvc2UnLFxuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBpc0xhY3Rvc2UgPyAwLjUgKyBNYXRoLnJhbmRvbSgpICogMC4zNCA6IDAuMTYgKyBNYXRoLnJhbmRvbSgpICogMC4zNCxcbiAgICAgICAgdng6IDAuMDggKyBNYXRoLnJhbmRvbSgpICogMC4wNCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgZGlnZXN0ZWQ6IGZhbHNlLFxuICAgICAgICBkaWdlc3RGbGFzaDogMCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VlZFdhdmVNb2xlY3VsZXMod2F2ZTogV2F2ZUNvbmZpZyk6IHZvaWQge1xuICAgIHRoaXMuc3VnYXJNb2xlY3VsZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgIGlmICh3YXZlLmdsdWNvc2VUYXJnZXQgPiAyMCkge1xuICAgICAgICB0aGlzLnN1Z2FyTW9sZWN1bGVzLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgICAgIGtpbmQ6ICdnbHVjb3NlJyxcbiAgICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogMC45LFxuICAgICAgICAgIHk6IDAuMTggKyBNYXRoLnJhbmRvbSgpICogMC4zNCxcbiAgICAgICAgICB2eDogMC4xMSArIE1hdGgucmFuZG9tKCkgKiAwLjA0LFxuICAgICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgICAgZGlnZXN0ZWQ6IGZhbHNlLFxuICAgICAgICAgIGRpZ2VzdEZsYXNoOiAwLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGlmICh3YXZlLmxhY3Rvc2VUYXJnZXQgPiAyMCkge1xuICAgICAgICB0aGlzLnN1Z2FyTW9sZWN1bGVzLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgICAgIGtpbmQ6ICdsYWN0b3NlJyxcbiAgICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogMC45LFxuICAgICAgICAgIHk6IDAuNSArIE1hdGgucmFuZG9tKCkgKiAwLjM0LFxuICAgICAgICAgIHZ4OiAwLjA5NSArIE1hdGgucmFuZG9tKCkgKiAwLjA0LFxuICAgICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgICAgZGlnZXN0ZWQ6IGZhbHNlLFxuICAgICAgICAgIGRpZ2VzdEZsYXNoOiAwLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBUaXRsZUFtYmllbnQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMub3Blcm9uT3BlbiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuNykgPiAtMC4xNTtcbiAgICB0aGlzLmNhcEJvdW5kID0gdGhpcy5vcGVyb25PcGVuO1xuICAgIHRoaXMubGFjdG9zZUJvdW5kVG9SZXByZXNzb3IgPSB0aGlzLm9wZXJvbk9wZW47XG4gICAgY29uc3QgdGFyZ2V0Q2xhbXAgPSB0aGlzLm9wZXJvbk9wZW4gPyAxIDogMDtcbiAgICB0aGlzLmNsYW1wQW5pbSArPSAodGFyZ2V0Q2xhbXAgLSB0aGlzLmNsYW1wQW5pbSkgKiBNYXRoLm1pbigxLCBkdCAqIDgpO1xuICAgIHRoaXMuZ2x1Y29zZUxldmVsID0gNDI7XG4gICAgdGhpcy5sYWN0b3NlTGV2ZWwgPSA2ODtcbiAgICB0aGlzLnN0ZXBQb2x5bWVyYXNlcyhkdCk7XG4gICAgdGhpcy5zdGVwU3VnYXJNb2xlY3VsZXMoZHQpO1xuICAgIHRoaXMuc3RlcExhY3Rhc2VPcmJzKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogTWF0aC5mbG9vcih0aGlzLnNjb3JlKSxcbiAgICAgIGJlc3RTY29yZTogTWF0aC5mbG9vcih0aGlzLmJlc3RTY29yZSksXG4gICAgICBsaXZlczogdGhpcy5hdHAgPiAwID8gMSA6IDAsXG4gICAgICB3YXZlOiB0aGlzLmN1cnJlbnRXYXZlQ29uZmlnLmluZGV4LFxuICAgICAgdG90YWxXYXZlczogQ0FNUEFJR05fV0FWRVMubGVuZ3RoLFxuICAgICAgd2F2ZU5hbWU6IHRoaXMuY3VycmVudFdhdmVDb25maWcubmFtZSxcbiAgICAgIGVuZGxlc3M6IHRoaXMuZW5kbGVzc01vZGUsXG4gICAgICBhdHA6IE1hdGgucm91bmQodGhpcy5hdHApLFxuICAgICAgcmF3TWF0ZXJpYWxzOiBNYXRoLnJvdW5kKHRoaXMucmF3TWF0ZXJpYWxzKSxcbiAgICAgIGxhY3Rhc2VQb29sOiBNYXRoLnJvdW5kKHRoaXMubGFjdGFzZVBvb2wpLFxuICAgICAgZ2x1Y29zZTogTWF0aC5yb3VuZCh0aGlzLmdsdWNvc2VMZXZlbCksXG4gICAgICBsYWN0b3NlOiBNYXRoLnJvdW5kKHRoaXMubGFjdG9zZUxldmVsKSxcbiAgICAgIG9wZXJvbk9wZW46IHRoaXMub3Blcm9uT3BlbixcbiAgICAgIG1vZGU6IHRoaXMubW9kZSxcbiAgICAgIGNhcEJvdW5kOiB0aGlzLmNhcEJvdW5kLFxuICAgICAgbGFjdG9zZUJvdW5kOiB0aGlzLmxhY3Rvc2VCb3VuZFRvUmVwcmVzc29yLFxuICAgICAgb3Ntb3RpY1Nob2NrOiB0aGlzLm9zbW90aWNTaG9ja1RpbWVyID4gMCxcbiAgICAgIGVmZmljaWVuY3k6IHRoaXMuZ2V0RWZmaWNpZW5jeVBlcmNlbnQoKSxcbiAgICAgIHN0YXR1c0tpbmQ6IHRoaXMuc3RhdHVzS2luZCxcbiAgICAgIHN0YXR1c01lc3NhZ2U6IHRoaXMuc3RhdHVzTWVzc2FnZSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBvcGVyb25PcGVuOiB0aGlzLm9wZXJvbk9wZW4sXG4gICAgICAgIG1vZGU6IHRoaXMubW9kZSxcbiAgICAgICAgYXRwOiBNYXRoLnJvdW5kKHRoaXMuYXRwKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUNFWixNQUFNLGNBQU4sTUFBa0I7QUFBQSxJQUNmLE1BQTJCO0FBQUEsSUFDM0IsTUFBK0I7QUFBQSxJQUMvQixXQUFXO0FBQUEsSUFDWCxRQUFRO0FBQUEsSUFDUixvQkFBb0I7QUFBQSxJQUNwQixlQUFlO0FBQUEsSUFFaEIsU0FBZTtBQUNwQixVQUFJLENBQUMsS0FBSyxLQUFLO0FBQ2IsY0FBTSxXQUFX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RUFBRSxZQUFZLEdBQUcsS0FBSyxNQUFNLEtBQUssU0FBUyxDQUFDLElBQUk7QUFDMUcsV0FBSyxRQUFRLFlBQVksRUFBRSxTQUFTLEVBQUUsU0FBUyxPQUFPLE1BQU0sRUFBRSxZQUFZLEdBQUcsS0FBSyxNQUFNLEtBQUssU0FBUyxDQUFDLElBQUk7QUFDM0csV0FBSyxRQUFRLFlBQVksRUFBRSxTQUFTLEVBQUUsU0FBUyxNQUFNLE1BQU0sRUFBRSxZQUFZLEdBQUcsS0FBSyxNQUFNLEtBQUssU0FBUyxDQUFDLElBQUk7QUFDMUcsV0FBSyxRQUFRLFlBQVksRUFBRSxTQUFTLEVBQUUsU0FBUyxNQUFNLE1BQU0sRUFBRSxZQUFZLEdBQUcsS0FBSyxNQUFNLEtBQUssU0FBUyxDQUFDLElBQUk7QUFDMUcsV0FBSyxRQUFRLFlBQVksRUFBRSxTQUFTLEVBQUUsU0FBUyxNQUFNLE1BQU0sRUFBRSxZQUFZLEdBQUcsS0FBSyxNQUFNLEtBQUssU0FBUyxDQUFDLElBQUk7QUFHMUcsV0FBSyxhQUNGLFlBQVksRUFBRSxhQUFhLElBQUksRUFBRSxhQUFhLElBQUksR0FBRyxFQUFFLGFBQWEsSUFBSSxFQUFFLGFBQWEsSUFBSSxDQUFDLEVBQzVGLFFBQVEsRUFBRSxhQUFhLEdBQUcsRUFBRSxhQUFhLENBQUM7QUFFN0MsV0FBSyxVQUNGLFlBQVksRUFBRSxTQUFTLElBQUksRUFBRSxTQUFTLElBQUksR0FBRyxFQUFFLFNBQVMsSUFBSSxFQUFFLFNBQVMsSUFBSSxDQUFDLEVBQzVFLFFBQVEsRUFBRSxTQUFTLEdBQUcsRUFBRSxTQUFTLENBQUM7QUFDckMsV0FBSyxhQUFhLFlBQVksRUFBRSxTQUFTLElBQUksRUFBRSxTQUFTLElBQUksR0FBRyxFQUFFLFNBQVMsSUFBSSxFQUFFLFNBQVMsSUFBSSxDQUFDO0FBRTlGLFdBQUssU0FDRixZQUFZLEVBQUUsUUFBUSxJQUFJLEVBQUUsUUFBUSxJQUFJLEdBQUcsRUFBRSxRQUFRLElBQUksRUFBRSxRQUFRLElBQUksQ0FBQyxFQUN4RSxRQUFRLEVBQUUsUUFBUSxHQUFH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QUFBLE1BQ0EsUUFBUTtBQUNOLGNBQU0sSUFBSSxTQUFTO0FBQ25CLFlBQUksS0FBSyxFQUFFLElBQUksV0FBVyxVQUFXLEdBQUUsSUFBSSxZQUFZO0FBQUEsTUFDekQ7QUFBQSxNQUNBLFNBQVM7QUFDUCxjQUFNLElBQUksU0FBUztBQUNuQixZQUFJLEtBQUssRUFBRSxJQUFJLFdBQVcsU0FBVSxHQUFFLElBQUksWUFBWTtBQUFBLE1BQ3hEO0FBQUEsTUFDQSxRQUFRO0FBQ04sY0FBTSxJQUFJLFNBQVM7QUFDbkIsWUFBSSxFQUFHLEdBQUUsSUFBSSxjQUFjLEtBQUs7QUFBQSxNQUNsQztBQUFBLE1BQ0EsZUFBZTtBQUNiLGNBQU0sSUFBSSxTQUFTO0FBQ25CLFlBQUksRUFBRyxHQUFFLElBQUksYUFBYTtBQUFBLE1BQzVCO0FBQUEsTUFDQSxRQUFRLE1BQWtCO0FBQ3hCLGNBQU0sSUFBSSxTQUFTO0FBQ25CLFlBQUksRUFBRyxHQUFFLElBQUksUUFBUSxJQUFJO0FBQUEsTUFDM0I7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxNQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxhQUFTLE1BQU0sTUFBTSxLQUFLLElBQUksRUFBRSxNQUFNLElBQUk7QUFBQSxFQUM1QyxPQUFPO0FBQ0wsU0FBSztBQUFBLEVBQ1A7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiZ2FpbiIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
