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

  // ../tmp/pf-build-phaser-shim-lItGq4/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-lItGq4/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SoundEngine = class {
    ctx = null;
    bgmAudio = null;
    muted = false;
    unlocked = false;
    bgmStarted = false;
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgmAudio) {
        this.bgmAudio.muted = muted;
        if (!muted && this.unlocked && this.bgmAudio.paused) {
          this.bgmAudio.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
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
      this.unlocked = true;
      this.startBgm();
    }
    startBgm() {
      if (this.bgmStarted) {
        if (this.bgmAudio && !this.muted && this.bgmAudio.paused) {
          this.bgmAudio.play().catch(() => {
          });
        }
        return;
      }
      try {
        const audio = new Audio("assets/audio/bgm_pulse.mp3");
        audio.loop = true;
        audio.volume = 0.28;
        audio.muted = this.muted;
        this.bgmAudio = audio;
        this.bgmStarted = true;
        if (!this.muted) {
          audio.play().catch(() => {
            this.bgmStarted = false;
          });
        }
      } catch {
      }
    }
    ready() {
      if (this.muted || !this.ctx) return null;
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      return this.ctx;
    }
    /** "LUB" — AV valve closure / ventricular systole thump */
    playLub() {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(76, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    }
    /** "DUB" — Semilunar valve closure / diastole start */
    playDub() {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(106, now);
      osc.frequency.exponentialRampToValueAtTime(54, now + 0.11);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.13);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    }
    playValveToggle(open) {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      if (open) {
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.065);
      } else {
        osc.frequency.setValueAtTime(480, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.065);
      }
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.075);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }
    playPump(perfect) {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(perfect ? 115 : 88, now);
      sub.frequency.exponentialRampToValueAtTime(46, now + 0.22);
      subGain.gain.setValueAtTime(1e-3, now);
      subGain.gain.linearRampToValueAtTime(perfect ? 0.32 : 0.2, now + 0.015);
      subGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.24);
      sub.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + 0.25);
      if (perfect) {
        const notes = [523.25, 659.25];
        notes.forEach((freq, idx) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "sine";
          o.frequency.setValueAtTime(freq, now + idx * 0.035);
          g.gain.setValueAtTime(1e-3, now + idx * 0.035);
          g.gain.linearRampToValueAtTime(0.11, now + idx * 0.035 + 0.012);
          g.gain.exponentialRampToValueAtTime(1e-3, now + idx * 0.035 + 0.2);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(now + idx * 0.035);
          o.stop(now + idx * 0.035 + 0.21);
        });
      }
    }
    playOxygenLoad() {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const freqs = [587.33, 880];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);
        gain.gain.setValueAtTime(1e-3, now + idx * 0.04);
        gain.gain.linearRampToValueAtTime(0.09, now + idx * 0.04 + 0.01);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + idx * 0.04 + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.04);
        osc.stop(now + idx * 0.04 + 0.17);
      });
    }
    playMuscleDeliver(isRush) {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const freqs = isRush ? [523.25, 659.25, 1046.5] : [440, 659.25];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.045);
        gain.gain.setValueAtTime(1e-3, now + idx * 0.045);
        gain.gain.linearRampToValueAtTime(0.11, now + idx * 0.045 + 0.01);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + idx * 0.045 + 0.19);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.045);
        osc.stop(now + idx * 0.045 + 0.2);
      });
    }
    playPlaqueClear() {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    }
    playPlateletDeflect() {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(720, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.07);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    }
    playGlucosePickup() {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [659.25, 830.61, 987.77, 1318.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.035);
        gain.gain.setValueAtTime(1e-3, now + idx * 0.035);
        gain.gain.linearRampToValueAtTime(0.1, now + idx * 0.035 + 0.01);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + idx * 0.035 + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.035);
        osc.stop(now + idx * 0.035 + 0.17);
      });
    }
    playPressureWarn() {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.linearRampToValueAtTime(145, now + 0.16);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    }
    playBlowout() {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.32);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    }
    playWaveUp() {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        gain.gain.setValueAtTime(1e-3, now + idx * 0.07);
        gain.gain.linearRampToValueAtTime(0.14, now + idx * 0.07 + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + idx * 0.07 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.26);
      });
    }
    playVictory() {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        gain.gain.setValueAtTime(1e-3, now + idx * 0.09);
        gain.gain.linearRampToValueAtTime(0.16, now + idx * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + idx * 0.09 + 0.38);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.4);
      });
    }
    playGameOver() {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [392, 349.23, 311.13, 233.08];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(1e-3, now + idx * 0.14);
        gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.14 + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + idx * 0.14 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.32);
      });
    }
  };

  // src/circuit.ts
  var WORLD_W = 1280;
  var WORLD_H = 720;
  var LUNGS_POS = { x: 640, y: 146 };
  var MUSCLES_POS = { x: 640, y: 558 };
  var HEART_CENTER = { x: 640, y: 356 };
  var CHAMBER_POS = {
    ra: { x: 488, y: 292 },
    rv: { x: 488, y: 422 },
    la: { x: 792, y: 292 },
    lv: { x: 792, y: 422 }
  };
  var WAVES = [
    {
      wave: 1,
      name: "RESTING PULSE",
      targetO2: 10,
      bpm: 64,
      muscleDrainPerSec: 1.9,
      spawnInterval: 2.3,
      plaqueInterval: 11.5,
      plateletInterval: 14,
      spasmInterval: 18,
      glucoseInterval: 10.5,
      maxCells: 9
    },
    {
      wave: 2,
      name: "BRISK WALK",
      targetO2: 22,
      bpm: 72,
      muscleDrainPerSec: 2.5,
      spawnInterval: 1.95,
      plaqueInterval: 9,
      plateletInterval: 11,
      spasmInterval: 14.5,
      glucoseInterval: 9.5,
      maxCells: 11
    },
    {
      wave: 3,
      name: "CARDIO JOG",
      targetO2: 36,
      bpm: 80,
      muscleDrainPerSec: 3.1,
      spawnInterval: 1.65,
      plaqueInterval: 7.5,
      plateletInterval: 9.2,
      spasmInterval: 12,
      glucoseInterval: 8.8,
      maxCells: 13
    },
    {
      wave: 4,
      name: "TEMPO SPRINT",
      targetO2: 52,
      bpm: 88,
      muscleDrainPerSec: 3.7,
      spawnInterval: 1.4,
      plaqueInterval: 6.4,
      plateletInterval: 7.8,
      spasmInterval: 10.2,
      glucoseInterval: 8,
      maxCells: 15
    },
    {
      wave: 5,
      name: "PEAK MARATHON",
      targetO2: 68,
      bpm: 96,
      muscleDrainPerSec: 4.2,
      spawnInterval: 1.25,
      plaqueInterval: 5.6,
      plateletInterval: 6.8,
      spasmInterval: 9,
      glucoseInterval: 7.5,
      maxCells: 16
    }
  ];
  var CONTROL_POINTS = [
    // Vena Cava (Muscles left -> outer left rail -> Right Atrium)
    { x: 520, y: 558, segment: "vena_cava", oxygenated: false },
    { x: 350, y: 552, segment: "vena_cava", oxygenated: false },
    { x: 222, y: 495, segment: "vena_cava", oxygenated: false },
    { x: 196, y: 372, segment: "vena_cava", oxygenated: false },
    { x: 242, y: 268, segment: "vena_cava", oxygenated: false },
    { x: 376, y: 266, segment: "vena_cava", oxygenated: false },
    // Right Atrium -> Tricuspid -> Right Ventricle
    { x: 488, y: 292, segment: "right_atrium", oxygenated: false },
    { x: 488, y: 356, segment: "right_atrium", oxygenated: false },
    // Tricuspid Valve
    { x: 488, y: 422, segment: "right_ventricle", oxygenated: false },
    { x: 548, y: 428, segment: "right_ventricle", oxygenated: false },
    // Pulmonary Artery (RV -> Pulmonary Valve -> Lungs left)
    { x: 586, y: 368, segment: "pulmonary_artery", oxygenated: false },
    { x: 586, y: 264, segment: "pulmonary_artery", oxygenated: false },
    // Pulmonary Valve near here
    { x: 576, y: 190, segment: "pulmonary_artery", oxygenated: false },
    // Lungs Capillary Bed (Oxygenation!)
    { x: 582, y: 148, segment: "lungs", oxygenated: false },
    { x: 640, y: 138, segment: "lungs", oxygenated: true },
    { x: 698, y: 148, segment: "lungs", oxygenated: true },
    // Pulmonary Vein (Lungs right -> Left Atrium)
    { x: 785, y: 162, segment: "pulmonary_vein", oxygenated: true },
    { x: 878, y: 204, segment: "pulmonary_vein", oxygenated: true },
    { x: 874, y: 268, segment: "pulmonary_vein", oxygenated: true },
    // Left Atrium -> Mitral -> Left Ventricle
    { x: 792, y: 292, segment: "left_atrium", oxygenated: true },
    { x: 792, y: 356, segment: "left_atrium", oxygenated: true },
    // Mitral Valve
    { x: 792, y: 422, segment: "left_ventricle", oxygenated: true },
    { x: 856, y: 438, segment: "left_ventricle", oxygenated: true },
    // Aorta (LV -> Aortic Valve -> outer right rail -> Muscles right)
    { x: 938, y: 424, segment: "aorta", oxygenated: true },
    // Aortic Valve near here
    { x: 1052, y: 408, segment: "aorta", oxygenated: true },
    { x: 1076, y: 486, segment: "aorta", oxygenated: true },
    { x: 960, y: 548, segment: "aorta", oxygenated: true },
    { x: 760, y: 558, segment: "aorta", oxygenated: true },
    // Exercising Muscles Capillary Bed (O2 Delivery!)
    { x: 692, y: 558, segment: "muscles", oxygenated: true },
    { x: 640, y: 558, segment: "muscles", oxygenated: false },
    { x: 582, y: 558, segment: "muscles", oxygenated: false }
  ];
  function catmullRom(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
  }
  function buildCirculatoryPath() {
    const n = CONTROL_POINTS.length;
    const raw = [];
    const stepsPerSpan = 16;
    for (let i = 0; i < n; i++) {
      const p0 = CONTROL_POINTS[(i - 1 + n) % n];
      const p1 = CONTROL_POINTS[i];
      const p2 = CONTROL_POINTS[(i + 1) % n];
      const p3 = CONTROL_POINTS[(i + 2) % n];
      for (let k = 0; k < stepsPerSpan; k++) {
        const t = k / stepsPerSpan;
        const x = catmullRom(p0.x, p1.x, p2.x, p3.x, t);
        const y = catmullRom(p0.y, p1.y, p2.y, p3.y, t);
        const ref = t < 0.5 ? p1 : p2;
        raw.push({ x, y, segment: ref.segment, oxygenated: ref.oxygenated });
      }
    }
    const cumLen = [0];
    let totalLength = 0;
    for (let i = 1; i <= raw.length; i++) {
      const a = raw[i - 1];
      const b = raw[i % raw.length];
      totalLength += Math.hypot(b.x - a.x, b.y - a.y);
      cumLen.push(totalLength);
    }
    const numSamples = 640;
    const samples = [];
    let rawIdx = 0;
    for (let i = 0; i < numSamples; i++) {
      const targetDist = i / numSamples * totalLength;
      while (rawIdx < raw.length - 1 && cumLen[rawIdx + 1] < targetDist) {
        rawIdx++;
      }
      const segStart = cumLen[rawIdx];
      const segEnd = cumLen[rawIdx + 1];
      const frac = segEnd > segStart ? (targetDist - segStart) / (segEnd - segStart) : 0;
      const a = raw[rawIdx];
      const b = raw[(rawIdx + 1) % raw.length];
      const x = a.x + (b.x - a.x) * frac;
      const y = a.y + (b.y - a.y) * frac;
      samples.push({
        x,
        y,
        tx: 1,
        ty: 0,
        segment: frac < 0.5 ? a.segment : b.segment,
        oxygenated: frac < 0.5 ? a.oxygenated : b.oxygenated
      });
    }
    for (let i = 0; i < numSamples; i++) {
      const prev = samples[(i - 1 + numSamples) % numSamples];
      const next = samples[(i + 1) % numSamples];
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      const len = Math.hypot(dx, dy) || 1;
      samples[i].tx = dx / len;
      samples[i].ty = dy / len;
    }
    const sampleAt = (s) => {
      const wrapped = (s % 1 + 1) % 1;
      const fIdx = wrapped * numSamples;
      const i0 = Math.floor(fIdx) % numSamples;
      const i1 = (i0 + 1) % numSamples;
      const frac = fIdx - Math.floor(fIdx);
      const a = samples[i0];
      const b = samples[i1];
      return {
        x: a.x + (b.x - a.x) * frac,
        y: a.y + (b.y - a.y) * frac,
        tx: a.tx + (b.tx - a.tx) * frac,
        ty: a.ty + (b.ty - a.ty) * frac,
        segment: frac < 0.5 ? a.segment : b.segment,
        oxygenated: frac < 0.5 ? a.oxygenated : b.oxygenated
      };
    };
    const findClosestS = (x, y) => {
      let bestI = 0;
      let bestD2 = Infinity;
      for (let i = 0; i < numSamples; i++) {
        const dx = samples[i].x - x;
        const dy = samples[i].y - y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2;
          bestI = i;
        }
      }
      return bestI / numSamples;
    };
    const makeValve = (id, name, shortName, keyLabel, altKeyLabel, group, targetX, targetY, side, labelOffsetX, labelOffsetY) => {
      const s = findClosestS(targetX, targetY);
      const pt = sampleAt(s);
      const angle = Math.atan2(pt.ty, pt.tx);
      return {
        id,
        name,
        shortName,
        keyLabel,
        altKeyLabel,
        group,
        s,
        x: pt.x,
        y: pt.y,
        angle,
        side,
        labelOffsetX,
        labelOffsetY
      };
    };
    const valves = [
      makeValve(
        "tricuspid",
        "TRICUSPID",
        "TRICUSPID",
        "1",
        "Q",
        "av",
        488,
        356,
        "blue",
        -96,
        0
      ),
      makeValve(
        "pulmonary",
        "PULMONARY",
        "PULMONARY",
        "2",
        "W",
        "semilunar",
        586,
        250,
        "blue",
        -96,
        -42
      ),
      makeValve(
        "mitral",
        "MITRAL",
        "MITRAL",
        "3",
        "E",
        "av",
        792,
        356,
        "red",
        -88,
        0
      ),
      makeValve(
        "aortic",
        "AORTIC",
        "AORTIC",
        "4",
        "R",
        "semilunar",
        934,
        425,
        "red",
        16,
        -52
      )
    ];
    const sLungsCenter = findClosestS(640, 138);
    const sMusclesCenter = findClosestS(640, 558);
    return {
      samples,
      totalLength,
      valves,
      sLungsCenter,
      sMusclesCenter,
      sampleAt,
      findClosestS
    };
  }
  function wrappedDelta(current, target) {
    let d = target - current;
    while (d > 0.5) d -= 1;
    while (d < -0.5) d += 1;
    return d;
  }

  // src/platform.ts
  var STORAGE_KEY = "heartbeat_express_save_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    highScore: 0,
    bestStreak: 0,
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
  async function loadSaveData() {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      try {
        const result = await Promise.race([
          pfStorage.get(STORAGE_KEY, DEFAULT_SAVE),
          new Promise((resolve) => setTimeout(() => resolve(null), 1200))
        ]);
        if (result && typeof result === "object") {
          return {
            highScore: typeof result.highScore === "number" ? result.highScore : 0,
            bestStreak: typeof result.bestStreak === "number" ? result.bestStreak : 0,
            muted: typeof result.muted === "boolean" ? result.muted : false
          };
        }
      } catch {
      }
      return { ...DEFAULT_SAVE };
    }
    const raw = safeLocalGet(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        return {
          highScore: typeof parsed.highScore === "number" ? parsed.highScore : 0,
          bestStreak: typeof parsed.bestStreak === "number" ? parsed.bestStreak : 0,
          muted: typeof parsed.muted === "boolean" ? parsed.muted : false
        };
      } catch {
      }
    }
    return { ...DEFAULT_SAVE };
  }
  function persistSaveData(data) {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      pfStorage.set(STORAGE_KEY, data).catch(() => {
      });
      return;
    }
    safeLocalSet(STORAGE_KEY, JSON.stringify(data));
  }

  // src/scenes/GameScene.ts
  var FONT_FAMILY = "ChakraPetch, sans-serif";
  var COLOR_SCARLET = 16722507;
  var COLOR_SCARLET_DEEP = 5376795;
  var COLOR_COBALT = 1993727;
  var COLOR_COBALT_DEEP = 729938;
  var COLOR_BG = 856865;
  var COLOR_EMERALD = 2289288;
  var COLOR_GOLD = 16763955;
  var GameScene = class extends import_phaser.default.Scene {
    soundEngine;
    circuit;
    saveData = { highScore: 0, bestStreak: 0, muted: false };
    // Core simulation state
    screen = "title";
    paused = false;
    isCoarsePointer = false;
    score = 0;
    o2Delivered = 0;
    waveIndex = 0;
    muscleO2 = 85;
    heartIntegrity = 100;
    streak = 0;
    bestRunStreak = 0;
    perfectPumps = 0;
    totalPumps = 0;
    staminaRush = false;
    staminaRushTimer = 0;
    staminaRushCooldown = 14;
    coatTier = 0;
    // Heartbeat rhythm state
    beatPhase = 0;
    // [0, 1) per cardiac cycle
    heartPhase = "diastole";
    lubPlayedThisCycle = false;
    dubPlayedThisCycle = false;
    pumpPulseAnim = 0;
    heartBeatScale = 1;
    pumpCooldown = 0;
    pressureFlash = 0;
    flowAnimOffset = 0;
    simTime = 0;
    // Valves state: AV open in diastole, Semilunar open in systole
    valvesOpen = {
      tricuspid: true,
      pulmonary: false,
      mitral: true,
      aortic: false
    };
    // Entities
    nextEntityId = 1;
    cells = [];
    plaques = [];
    platelets = [];
    spasms = [];
    glucoses = [];
    floatingTexts = [];
    pulseRings = [];
    // Timers
    cellSpawnTimer = 0;
    plaqueTimer = 7;
    plateletTimer = 10;
    spasmTimer = 14;
    glucoseTimer = 6;
    backflowCheckTimer = 0;
    overpressureCheckTimer = 0;
    // World display objects
    bgImage;
    schematicGfx;
    dynamicGfx;
    lungsSprite;
    muscleSprite;
    valveVisuals = /* @__PURE__ */ new Map();
    worldLabels = [];
    // Screen-space HUD (scrollFactor 0)
    hudContainer;
    hudGfx;
    hudScoreText;
    hudO2Text;
    hudWaveText;
    hudStreakText;
    hudMuscleLabel;
    hudIntegrityLabel;
    hudRushBanner;
    hudPhaseHint;
    pumpBtnBg;
    pumpBtnText;
    pumpBtnZone;
    muteBtnBg;
    muteBtnText;
    muteBtnZone;
    // Overlays (Title / End)
    overlayContainer;
    overlayBg;
    // Gamepad previous button state
    prevGamepadButtons = [];
    // Layout bounds
    viewW = WORLD_W;
    viewH = WORLD_H;
    // Resize listener ref for clean teardown
    resizeHandler;
    constructor() {
      super({ key: "GameScene" });
    }
    preload() {
      this.load.image("bg_schematic", "assets/bg_schematic.png");
      this.load.image("rbc_oxy", "assets/sprites/rbc_oxy.png");
      this.load.image("rbc_deoxy", "assets/sprites/rbc_deoxy.png");
      this.load.image("lungs_organ", "assets/sprites/lungs_organ.png");
      this.load.image("muscle_organ", "assets/sprites/muscle_organ.png");
      this.load.image("plaque_clot", "assets/sprites/plaque_clot.png");
      this.load.image("platelet", "assets/sprites/platelet.png");
      this.load.image("glucose_drop", "assets/sprites/glucose_drop.png");
    }
    init() {
      this.screen = "title";
      this.paused = false;
      this.cells = [];
      this.plaques = [];
      this.platelets = [];
      this.spasms = [];
      this.glucoses = [];
      this.floatingTexts = [];
      this.pulseRings = [];
      this.valveVisuals = /* @__PURE__ */ new Map();
      this.worldLabels = [];
      this.prevGamepadButtons = [];
      this.isCoarsePointer = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    }
    create() {
      this.soundEngine = new SoundEngine();
      this.circuit = buildCirculatoryPath();
      this.cameras.main.setBackgroundColor(COLOR_BG);
      loadSaveData().then((data) => {
        this.saveData = data;
        this.soundEngine.setMuted(data.muted);
        this.updateMuteButtonLabel();
      });
      this.bgImage = this.add.image(WORLD_W / 2, WORLD_H / 2, "bg_schematic").setDepth(0);
      this.bgImage.setDisplaySize(WORLD_W + 240, WORLD_H + 140);
      this.bgImage.setAlpha(0.9);
      this.schematicGfx = this.add.graphics().setDepth(2);
      this.dynamicGfx = this.add.graphics().setDepth(5);
      this.lungsSprite = this.add.image(LUNGS_POS.x, LUNGS_POS.y, "lungs_organ").setDepth(4).setScale(0.45);
      this.muscleSprite = this.add.image(MUSCLES_POS.x, MUSCLES_POS.y, "muscle_organ").setDepth(4).setScale(0.48);
      this.createWorldLabels();
      this.createValveControls();
      this.createHud();
      this.createOverlay();
      this.bindInputs();
      this.resetSimulationState("title");
      this.applyLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.registerWindowHandle();
    }
    createWorldLabels() {
      const makeBadge = (x, y, label, color, fontSize = "13px", borderColor = 3098733) => {
        const txt = this.add.text(x, y, label, {
          fontFamily: FONT_FAMILY,
          fontSize,
          fontStyle: "bold",
          color,
          align: "center"
        }).setOrigin(0.5).setDepth(8);
        const padX = 10;
        const padY = 4;
        const bg = this.add.graphics().setDepth(7);
        bg.fillStyle(594208, 0.84);
        bg.fillRoundedRect(
          x - txt.width / 2 - padX,
          y - txt.height / 2 - padY,
          txt.width + padX * 2,
          txt.height + padY * 2,
          6
        );
        bg.lineStyle(1.2, borderColor, 0.7);
        bg.strokeRoundedRect(
          x - txt.width / 2 - padX,
          y - txt.height / 2 - padY,
          txt.width + padX * 2,
          txt.height + padY * 2,
          6
        );
        this.worldLabels.push(bg, txt);
      };
      makeBadge(LUNGS_POS.x, 78, "LUNGS  \u2022  PULMONARY LOOP (LOAD O\u2082)", "#9AD8FF", "13px", 3902719);
      makeBadge(
        MUSCLES_POS.x,
        622,
        "EXERCISING MUSCLES  \u2022  SYSTEMIC LOOP (DELIVER O\u2082)",
        "#FF9AAE",
        "13px",
        16722507
      );
      makeBadge(126, 368, "VENA CAVA\n(DEOXY RETURN)", "#7AB4FF", "12px", 1993727);
      makeBadge(640, 212, "PULMONARY\nARTERY", "#7AB4FF", "11px", 1993727);
      makeBadge(956, 206, "PULMONARY\nVEIN", "#FF8DA1", "11px", 16722507);
      makeBadge(1152, 466, "AORTA\n(OXY EXPRESS)", "#FF8DA1", "12px", 16722507);
      const chamberLabel = (x, y, text, color) => {
        const t = this.add.text(x, y, text, {
          fontFamily: FONT_FAMILY,
          fontSize: "12px",
          fontStyle: "bold",
          color,
          align: "center"
        }).setOrigin(0.5).setDepth(6);
        this.worldLabels.push(t);
      };
      chamberLabel(CHAMBER_POS.ra.x, CHAMBER_POS.ra.y - 26, "RIGHT ATRIUM", "#8EC0FF");
      chamberLabel(CHAMBER_POS.rv.x, CHAMBER_POS.rv.y + 30, "RIGHT VENTRICLE", "#8EC0FF");
      chamberLabel(CHAMBER_POS.la.x, CHAMBER_POS.la.y - 26, "LEFT ATRIUM", "#FFA2B2");
      chamberLabel(CHAMBER_POS.lv.x, CHAMBER_POS.lv.y + 30, "LEFT VENTRICLE", "#FFA2B2");
      chamberLabel(HEART_CENTER.x, HEART_CENTER.y + 6, "SEPTUM", "#8AA4C8");
      chamberLabel(826, 488, "THICK MUSCULAR WALL", "#FF6B85");
    }
    createValveControls() {
      for (const def of this.circuit.valves) {
        const lx = def.x + def.labelOffsetX;
        const ly = def.y + def.labelOffsetY;
        const labelBg = this.add.graphics().setDepth(9);
        const keyPrefix = this.isCoarsePointer ? "" : `[${def.keyLabel}] `;
        const labelText = this.add.text(lx, ly - 7, `${keyPrefix}${def.shortName}`, {
          fontFamily: FONT_FAMILY,
          fontSize: "12px",
          fontStyle: "bold",
          color: def.side === "blue" ? "#BCE0FF" : "#FFC0CB"
        }).setOrigin(0.5).setDepth(10);
        const stateText = this.add.text(lx, ly + 8, "OPEN", {
          fontFamily: FONT_FAMILY,
          fontSize: "11px",
          fontStyle: "bold",
          color: "#22EE88"
        }).setOrigin(0.5).setDepth(10);
        const hitZone = this.add.zone(def.x, def.y, 76, 76).setInteractive({ useHandCursor: true }).setDepth(14);
        hitZone.on("pointerdown", () => {
          this.soundEngine.unlock();
          if (this.screen === "playing" && !this.paused) {
            this.toggleValve(def.id);
          }
        });
        const labelHit = this.add.zone(lx, ly, 114, 38).setInteractive({ useHandCursor: true }).setDepth(14);
        labelHit.on("pointerdown", () => {
          this.soundEngine.unlock();
          if (this.screen === "playing" && !this.paused) {
            this.toggleValve(def.id);
          }
        });
        this.valveVisuals.set(def.id, {
          def,
          hitZone,
          labelBg,
          labelText,
          stateText
        });
      }
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(30);
      this.hudGfx = this.add.graphics();
      this.hudContainer.add(this.hudGfx);
      this.hudMuscleLabel = this.add.text(0, 0, "MUSCLE O\u2082  85%", {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#FF9AAE"
      }).setOrigin(0, 0.5);
      this.hudIntegrityLabel = this.add.text(0, 0, "VESSEL INTEGRITY  100%", {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#88C8FF"
      }).setOrigin(0, 0.5);
      this.hudWaveText = this.add.text(0, 0, "WAVE 1 \u2022 RESTING PULSE", {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#E6F1FF"
      }).setOrigin(0.5, 0.5);
      this.hudO2Text = this.add.text(0, 0, "O\u2082 0 / 10", {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#22EE88"
      }).setOrigin(0.5, 0.5);
      this.hudScoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: FONT_FAMILY,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }).setOrigin(1, 0.5);
      this.hudStreakText = this.add.text(0, 0, "STREAK x0", {
        fontFamily: FONT_FAMILY,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#FFCC33"
      }).setOrigin(1, 0.5);
      this.hudRushBanner = this.add.text(0, 0, "\u26A1 STAMINA RUSH! 2\xD7 O\u2082 & SCORE \u26A1", {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#FFE066",
        backgroundColor: "#3A1124",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5, 0.5).setVisible(false);
      this.hudPhaseHint = this.add.text(0, 0, "FILL PHASE: OPEN 1 & 3", {
        fontFamily: FONT_FAMILY,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#8EC0FF"
      }).setOrigin(0.5, 0.5);
      this.pumpBtnBg = this.add.graphics();
      this.pumpBtnText = this.add.text(0, 0, this.isCoarsePointer ? "PUMP" : "PUMP [SPACE]", {
        fontFamily: FONT_FAMILY,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }).setOrigin(0.5, 0.5);
      this.pumpBtnZone = this.add.zone(0, 0, 152, 46);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "SFX ON", {
        fontFamily: FONT_FAMILY,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#CBE4FF"
      }).setOrigin(0.5, 0.5);
      this.muteBtnZone = this.add.zone(0, 0, 74, 34);
      this.hudContainer.add([
        this.hudMuscleLabel,
        this.hudIntegrityLabel,
        this.hudWaveText,
        this.hudO2Text,
        this.hudScoreText,
        this.hudStreakText,
        this.hudRushBanner,
        this.hudPhaseHint,
        this.pumpBtnBg,
        this.pumpBtnText,
        this.pumpBtnZone,
        this.muteBtnBg,
        this.muteBtnText,
        this.muteBtnZone
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
    }
    createOverlay() {
      this.overlayContainer = this.add.container(0, 0).setDepth(50);
      this.overlayBg = this.add.graphics();
      this.overlayContainer.add(this.overlayBg);
      this.overlayContainer.setScrollFactor(0, 0, true);
      this.rebuildOverlayContent();
    }
    rebuildOverlayContent() {
      while (this.overlayContainer.length > 1) {
        const child = this.overlayContainer.getAt(1);
        this.overlayContainer.remove(child, true);
      }
      this.overlayBg.clear();
      if (this.screen === "playing") {
        this.overlayContainer.setVisible(false);
        return;
      }
      this.overlayContainer.setVisible(true);
      const w = this.viewW;
      const h = this.viewH;
      const cx = w / 2;
      const cy = h / 2;
      const compact = h < 480 || w < 700;
      this.overlayBg.fillStyle(396054, 0.62);
      this.overlayBg.fillRect(0, 0, w, h);
      const panelW = Math.min(w - 36, compact ? 580 : 620);
      const panelH = Math.min(h - 32, compact ? 320 : 410);
      const px = cx - panelW / 2;
      const py = cy - panelH / 2;
      this.overlayBg.fillStyle(792104, 0.94);
      this.overlayBg.fillRoundedRect(px, py, panelW, panelH, 16);
      this.overlayBg.lineStyle(2.5, this.screen === "victory" ? COLOR_EMERALD : COLOR_SCARLET, 0.9);
      this.overlayBg.strokeRoundedRect(px, py, panelW, panelH, 16);
      this.overlayBg.fillStyle(COLOR_COBALT, 0.9);
      this.overlayBg.fillRect(px + 20, py + 12, (panelW - 40) / 2 - 4, 4);
      this.overlayBg.fillStyle(COLOR_SCARLET, 0.9);
      this.overlayBg.fillRect(cx + 4, py + 12, (panelW - 40) / 2 - 4, 4);
      if (this.screen === "title") {
        const title = this.add.text(cx, py + (compact ? 46 : 62), "HEARTBEAT EXPRESS", {
          fontFamily: FONT_FAMILY,
          fontSize: compact ? "30px" : "42px",
          fontStyle: "bold",
          color: "#FFFFFF",
          stroke: "#FF2A4B",
          strokeThickness: 2
        }).setOrigin(0.5);
        const subtitle = this.add.text(cx, py + (compact ? 76 : 102), "CIRCULATORY SYSTEM DUAL-LOOP DISPATCH", {
          fontFamily: FONT_FAMILY,
          fontSize: compact ? "13px" : "15px",
          fontStyle: "bold",
          color: "#8EC0FF"
        }).setOrigin(0.5);
        const controlTip = this.isCoarsePointer ? "\u2022 Tap the 4 Heart Valves to open/close & tap PUMP on the LUB-DUB beat" : "\u2022 Click Valves (or 1-4 / Q-W-E-R) & press SPACE to PUMP on the LUB-DUB beat";
        const bodyLines = [
          "\u2022 Route Blue Deoxygenated RBCs: Right Heart \u2192 Lungs (load O\u2082 \u2192 Scarlet!)",
          "\u2022 Launch Scarlet RBCs: Left Heart \u2192 Exercising Muscles to deliver O\u2082",
          controlTip,
          "\u2022 Clear yellow Plaque, deflect spiky Platelets & grab emerald Glucose!"
        ].join("\n");
        const instructions = this.add.text(cx, py + (compact ? 154 : 204), bodyLines, {
          fontFamily: FONT_FAMILY,
          fontSize: compact ? "13px" : "15px",
          color: "#DCEBFF",
          align: "left",
          lineSpacing: compact ? 6 : 10,
          wordWrap: { width: panelW - 56 }
        }).setOrigin(0.5);
        const btnW = 240;
        const btnH = 52;
        const btnY = py + panelH - (compact ? 48 : 64);
        const btnGfx = this.add.graphics();
        const drawBtn = (hover) => {
          btnGfx.clear();
          btnGfx.fillStyle(hover ? 16729700 : COLOR_SCARLET, 1);
          btnGfx.fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
          btnGfx.lineStyle(2, 16777215, 0.85);
          btnGfx.strokeRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
        };
        drawBtn(false);
        const btnTxt = this.add.text(cx, btnY, "START DISPATCH", {
          fontFamily: FONT_FAMILY,
          fontSize: "20px",
          fontStyle: "bold",
          color: "#FFFFFF"
        }).setOrigin(0.5);
        const btnZone = this.add.zone(cx, btnY, btnW, btnH).setInteractive({ useHandCursor: true });
        btnZone.on("pointerover", () => drawBtn(true));
        btnZone.on("pointerout", () => drawBtn(false));
        btnZone.on("pointerdown", () => {
          this.soundEngine.unlock();
          this.startGame();
        });
        this.overlayContainer.add([title, subtitle, instructions, btnGfx, btnTxt, btnZone]);
      } else {
        const isWin = this.screen === "victory";
        const heading = this.add.text(
          cx,
          py + (compact ? 48 : 66),
          isWin ? "CIRCUIT COMPLETE!" : "CIRCULATION HALTED",
          {
            fontFamily: FONT_FAMILY,
            fontSize: compact ? "30px" : "38px",
            fontStyle: "bold",
            color: isWin ? "#22EE88" : "#FF5A73"
          }
        ).setOrigin(0.5);
        const reason = isWin ? "Peak Marathon O\u2082 demand met with zero blood mixing!" : this.muscleO2 <= 0 ? "Muscle oxygen dropped to 0% (Hypoxia)." : "Excessive pressure damaged vessel integrity.";
        const sub = this.add.text(cx, py + (compact ? 82 : 108), reason, {
          fontFamily: FONT_FAMILY,
          fontSize: compact ? "14px" : "16px",
          color: "#C8DDF7"
        }).setOrigin(0.5);
        const accuracy = this.totalPumps > 0 ? Math.round(this.perfectPumps / this.totalPumps * 100) : 100;
        const statsStr = [
          `FINAL SCORE:  ${this.score}    (BEST: ${this.saveData.highScore})`,
          `O\u2082 DELIVERED:  ${this.o2Delivered}    \u2022    WAVE REACHED:  ${this.waveIndex + 1} / ${WAVES.length}`,
          `BEST STREAK:  x${this.bestRunStreak}    \u2022    PUMP SYNC:  ${accuracy}%`
        ].join("\n");
        const stats = this.add.text(cx, py + (compact ? 156 : 200), statsStr, {
          fontFamily: FONT_FAMILY,
          fontSize: compact ? "14px" : "16px",
          fontStyle: "bold",
          color: "#FFFFFF",
          align: "center",
          lineSpacing: compact ? 8 : 12
        }).setOrigin(0.5);
        const btnW = 240;
        const btnH = 52;
        const btnY = py + panelH - (compact ? 48 : 64);
        const btnGfx = this.add.graphics();
        const drawBtn = (hover) => {
          btnGfx.clear();
          btnGfx.fillStyle(hover ? 3901183 : COLOR_COBALT, 1);
          btnGfx.fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
          btnGfx.lineStyle(2, 16777215, 0.85);
          btnGfx.strokeRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
        };
        drawBtn(false);
        const btnTxt = this.add.text(cx, btnY, "DISPATCH AGAIN", {
          fontFamily: FONT_FAMILY,
          fontSize: "20px",
          fontStyle: "bold",
          color: "#FFFFFF"
        }).setOrigin(0.5);
        const btnZone = this.add.zone(cx, btnY, btnW, btnH).setInteractive({ useHandCursor: true });
        btnZone.on("pointerover", () => drawBtn(true));
        btnZone.on("pointerout", () => drawBtn(false));
        btnZone.on("pointerdown", () => {
          this.soundEngine.unlock();
          this.startGame();
        });
        this.overlayContainer.add([heading, sub, stats, btnGfx, btnTxt, btnZone]);
      }
      this.overlayContainer.setScrollFactor(0, 0, true);
    }
    bindInputs() {
      const kb = this.input.keyboard;
      if (kb) {
        kb.on("keydown", (event) => {
          this.soundEngine.unlock();
          const code = event.code;
          if (this.screen === "title" && (code === "Space" || code === "Enter")) {
            event.preventDefault();
            this.startGame();
            return;
          }
          if ((this.screen === "gameover" || this.screen === "victory") && (code === "Space" || code === "Enter")) {
            event.preventDefault();
            this.startGame();
            return;
          }
          if (this.screen !== "playing" || this.paused) return;
          if (code === "Digit1" || code === "KeyQ") this.toggleValve("tricuspid");
          else if (code === "Digit2" || code === "KeyW") this.toggleValve("pulmonary");
          else if (code === "Digit3" || code === "KeyE") this.toggleValve("mitral");
          else if (code === "Digit4" || code === "KeyR") this.toggleValve("aortic");
          else if (code === "Space") {
            event.preventDefault();
            this.triggerPump();
          } else if (code === "KeyM") {
            this.toggleMute();
          }
        });
      }
      this.input.on("pointerdown", (pointer) => {
        this.soundEngine.unlock();
        if (this.screen !== "playing") {
          this.startGame();
          return;
        }
        if (this.paused) return;
        const px = pointer.x;
        const py = pointer.y;
        const pz = this.pumpBtnZone;
        if (Math.abs(px - pz.x) <= pz.width / 2 + 8 && Math.abs(py - pz.y) <= pz.height / 2 + 8) {
          this.triggerPump();
          return;
        }
        const mz = this.muteBtnZone;
        if (Math.abs(px - mz.x) <= mz.width / 2 + 8 && Math.abs(py - mz.y) <= mz.height / 2 + 8) {
          this.toggleMute();
        }
      });
    }
    applyLayout(width, height) {
      this.viewW = Math.max(320, width);
      this.viewH = Math.max(240, height);
      const compact = this.viewW < 900 || this.viewH < 460;
      const topBarH = compact ? 48 : 54;
      const botBarH = compact ? 58 : 66;
      const availH = Math.max(160, this.viewH - topBarH - botBarH);
      const schematicW = 1230;
      const schematicH = 584;
      const zoom = Math.min(this.viewW / schematicW, availH / schematicH);
      const cam = this.cameras.main;
      cam.setZoom(zoom);
      const bandCenterScreenY = topBarH + availH / 2;
      const screenOffsetY = (bandCenterScreenY - this.viewH / 2) / zoom;
      cam.centerOn(WORLD_W / 2, 352 - screenOffsetY);
      const invZoom = 1 / zoom;
      const uiOriginX = this.viewW / 2 - this.viewW / 2 * invZoom;
      const uiOriginY = this.viewH / 2 - this.viewH / 2 * invZoom;
      this.hudContainer.setPosition(uiOriginX, uiOriginY).setScale(invZoom);
      this.overlayContainer.setPosition(uiOriginX, uiOriginY).setScale(invZoom);
      this.layoutHud();
      if (this.screen !== "playing") {
        this.rebuildOverlayContent();
      }
    }
    layoutHud() {
      const w = this.viewW;
      const h = this.viewH;
      const compact = w < 900 || h < 460;
      const leftSafe = this.isCoarsePointer || compact ? 52 : 16;
      const rightSafe = 16;
      const topBarH = compact ? 48 : 54;
      const barW = compact ? Math.min(130, (w - 340) / 2) : 165;
      const muscleX = leftSafe + 6;
      const integX = muscleX + Math.max(115, barW) + (compact ? 18 : 28);
      this.hudMuscleLabel.setFontSize(compact ? "12px" : "13px");
      this.hudMuscleLabel.setPosition(muscleX, 15);
      this.hudIntegrityLabel.setFontSize(compact ? "12px" : "13px");
      this.hudIntegrityLabel.setPosition(integX, 15);
      const centerX = w * 0.54;
      this.hudWaveText.setFontSize(compact ? "12px" : "14px");
      this.hudWaveText.setPosition(centerX, 15);
      this.hudO2Text.setFontSize(compact ? "12px" : "14px");
      this.hudO2Text.setPosition(centerX, 34);
      const muteW = 68;
      const muteH = 30;
      const muteX = w - rightSafe - muteW / 2;
      const muteY = topBarH / 2;
      this.muteBtnText.setPosition(muteX, muteY);
      this.muteBtnZone.setPosition(muteX, muteY).setSize(muteW, muteH);
      const scoreRight = muteX - muteW / 2 - 14;
      this.hudScoreText.setFontSize(compact ? "13px" : "15px");
      this.hudScoreText.setPosition(scoreRight, 16);
      this.hudStreakText.setFontSize(compact ? "11px" : "13px");
      this.hudStreakText.setPosition(scoreRight, 35);
      this.hudRushBanner.setPosition(w / 2, topBarH + 18);
      const botH = compact ? 52 : 60;
      const botY = h - botH / 2 - 8;
      const pumpW = compact ? 116 : 154;
      const pumpH = compact ? 44 : 46;
      const pumpX = Math.min(w - rightSafe - pumpW / 2, w / 2 + (compact ? 170 : 230));
      this.pumpBtnText.setFontSize(compact ? "14px" : "15px");
      this.pumpBtnText.setPosition(pumpX, botY);
      this.pumpBtnZone.setPosition(pumpX, botY).setSize(pumpW, pumpH);
      const ecgCenterX = pumpX - pumpW / 2 - (compact ? 118 : 158);
      this.hudPhaseHint.setFontSize(compact ? "11px" : "13px");
      this.hudPhaseHint.setPosition(ecgCenterX, botY - 14);
    }
    startGame() {
      this.resetSimulationState("playing");
      this.rebuildOverlayContent();
      this.soundEngine.playWaveUp();
    }
    clearAllDynamicEntities() {
      for (const c of this.cells) {
        c.sprite?.destroy();
        c.shieldRing?.destroy();
      }
      this.cells = [];
      for (const p of this.plaques) {
        p.sprite?.destroy();
        p.ring?.destroy();
      }
      this.plaques = [];
      for (const pl of this.platelets) {
        pl.sprite?.destroy();
      }
      this.platelets = [];
      for (const g of this.glucoses) {
        g.sprite?.destroy();
        g.halo?.destroy();
      }
      this.glucoses = [];
      for (const ft of this.floatingTexts) {
        ft.text.destroy();
      }
      this.floatingTexts = [];
      this.spasms = [];
      this.pulseRings = [];
    }
    resetSimulationState(targetScreen) {
      this.clearAllDynamicEntities();
      this.screen = targetScreen;
      this.paused = false;
      this.score = 0;
      this.o2Delivered = 0;
      this.waveIndex = 0;
      this.muscleO2 = 85;
      this.heartIntegrity = 100;
      this.streak = 0;
      this.bestRunStreak = 0;
      this.perfectPumps = 0;
      this.totalPumps = 0;
      this.staminaRush = false;
      this.staminaRushTimer = 0;
      this.staminaRushCooldown = 16;
      this.coatTier = 0;
      this.beatPhase = 0;
      this.heartPhase = "diastole";
      this.lubPlayedThisCycle = false;
      this.dubPlayedThisCycle = false;
      this.pumpPulseAnim = 0;
      this.pumpCooldown = 0;
      this.pressureFlash = 0;
      this.valvesOpen = {
        tricuspid: true,
        pulmonary: false,
        mitral: true,
        aortic: false
      };
      this.cellSpawnTimer = 0.6;
      this.plaqueTimer = 7.5;
      this.plateletTimer = 11;
      this.spasmTimer = 15;
      this.glucoseTimer = 6.5;
      this.backflowCheckTimer = 0;
      this.overpressureCheckTimer = 0;
      const initialPositions = [0.06, 0.16, 0.27, 0.42, 0.56, 0.72, 0.86];
      for (const s of initialPositions) {
        this.spawnRBC(s);
      }
      this.hudContainer.setVisible(targetScreen === "playing");
    }
    spawnRBC(s = 0.04) {
      const sample = this.circuit.sampleAt(s);
      const oxygenated = sample.oxygenated;
      const sprite = this.add.image(sample.x, sample.y, oxygenated ? "rbc_oxy" : "rbc_deoxy").setDepth(11).setScale(0.13);
      const shieldRing = this.add.circle(sample.x, sample.y, 19, 0, 0).setStrokeStyle(2.2, COLOR_GOLD, 0.9).setDepth(12).setVisible(this.coatTier > 0);
      const cell = {
        id: this.nextEntityId++,
        s,
        speed: 0.058,
        baseSpeed: 0.056 + this.cells.length % 3 * 4e-3,
        oxygenated,
        fatigue: 0,
        boostTimer: 0,
        shielded: this.coatTier > 0,
        queuedAt: null,
        backflowTimer: 0,
        trail: [],
        sprite,
        shieldRing
      };
      this.cells.push(cell);
    }
    spawnPlaque() {
      if (this.plaques.length >= 3) return;
      const candidateS = [0.08, 0.14, 0.37, 0.55, 0.78, 0.85];
      const s = candidateS[Math.floor(Math.random() * candidateS.length)];
      if (this.plaques.some((p) => Math.abs(wrappedDelta(p.s, s)) < 0.06)) return;
      const pt = this.circuit.sampleAt(s);
      const maxHp = this.waveIndex >= 2 ? 2 : 1;
      const ring = this.add.circle(pt.x, pt.y, 26, 16763955, 0.16).setStrokeStyle(2, 16763955, 0.9).setDepth(9);
      const sprite = this.add.image(pt.x, pt.y, "plaque_clot").setScale(0.18).setDepth(12).setInteractive({ useHandCursor: true });
      const plaque = {
        id: this.nextEntityId++,
        s,
        x: pt.x,
        y: pt.y,
        hp: maxHp,
        maxHp,
        sprite,
        ring
      };
      sprite.on("pointerdown", () => {
        this.soundEngine.unlock();
        if (this.screen !== "playing" || this.paused) return;
        this.hitPlaque(plaque);
      });
      this.plaques.push(plaque);
      this.spawnFloatingText(pt.x, pt.y - 26, "PLAQUE! TAP TO CLEAR", "#FFCC33");
    }
    hitPlaque(plaque) {
      plaque.hp -= 1;
      this.soundEngine.playPlaqueClear();
      this.pulseRings.push({
        x: plaque.x,
        y: plaque.y,
        radius: 14,
        maxRadius: 46,
        color: COLOR_GOLD,
        alpha: 0.9,
        lineWidth: 3
      });
      if (plaque.hp <= 0) {
        plaque.sprite?.destroy();
        plaque.ring?.destroy();
        this.plaques = this.plaques.filter((p) => p.id !== plaque.id);
        this.score += 40;
        this.spawnFloatingText(plaque.x, plaque.y - 18, "+40 CLEARED!", "#22EE88");
      } else {
        plaque.sprite?.setScale(0.13);
        this.spawnFloatingText(plaque.x, plaque.y - 18, "TAP AGAIN!", "#FFCC33");
      }
    }
    spawnPlatelet() {
      if (this.platelets.length >= 2) return;
      const candidateS = [0.11, 0.38, 0.56, 0.81];
      const s = candidateS[Math.floor(Math.random() * candidateS.length)];
      const pt = this.circuit.sampleAt(s);
      const sprite = this.add.image(pt.x, pt.y, "platelet").setScale(0.17).setDepth(13).setInteractive({ useHandCursor: true });
      const pl = {
        id: this.nextEntityId++,
        s,
        x: pt.x,
        y: pt.y,
        offsetDist: 0,
        driftPhase: Math.random() * Math.PI * 2,
        deflected: false,
        vx: 0,
        vy: 0,
        alpha: 1,
        sprite
      };
      sprite.on("pointerdown", () => {
        this.soundEngine.unlock();
        if (this.screen !== "playing" || this.paused || pl.deflected) return;
        this.deflectPlatelet(pl);
      });
      this.platelets.push(pl);
    }
    deflectPlatelet(pl) {
      pl.deflected = true;
      const angle = Math.atan2(pl.y - HEART_CENTER.y, pl.x - HEART_CENTER.x);
      pl.vx = Math.cos(angle) * 340;
      pl.vy = Math.sin(angle) * 340;
      this.score += 35;
      this.soundEngine.playPlateletDeflect();
      this.spawnFloatingText(pl.x, pl.y - 18, "+35 DEFLECTED", "#FFE6A3");
    }
    spawnSpasm() {
      if (this.spasms.length >= 1) return;
      const isAorta = Math.random() < 0.6;
      const sStart = isAorta ? 0.77 : 0.35;
      const sEnd = isAorta ? 0.86 : 0.42;
      this.spasms.push({
        id: this.nextEntityId++,
        sStart,
        sEnd,
        timer: 0,
        warnDuration: 1.8,
        duration: 5.2,
        active: false
      });
      const mid = this.circuit.sampleAt((sStart + sEnd) / 2);
      this.spawnFloatingText(mid.x, mid.y - 26, "ARTERIAL SPASM!", "#FF6644");
      this.soundEngine.playPressureWarn();
    }
    spawnGlucose() {
      if (this.glucoses.length >= 2) return;
      const candidateS = [0.09, 0.36, 0.54, 0.82];
      const s = candidateS[Math.floor(Math.random() * candidateS.length)];
      const pt = this.circuit.sampleAt(s);
      const halo = this.add.circle(pt.x, pt.y, 22, COLOR_EMERALD, 0.16).setStrokeStyle(2, COLOR_EMERALD, 0.9).setDepth(9);
      const sprite = this.add.image(pt.x, pt.y, "glucose_drop").setScale(0.15).setDepth(13).setInteractive({ useHandCursor: true });
      const pickup = {
        id: this.nextEntityId++,
        s,
        x: pt.x,
        y: pt.y,
        life: 11,
        maxLife: 11,
        collected: false,
        sprite,
        halo
      };
      sprite.on("pointerdown", () => {
        this.soundEngine.unlock();
        if (this.screen !== "playing" || this.paused) return;
        this.collectGlucose(pickup);
      });
      this.glucoses.push(pickup);
    }
    collectGlucose(pickup) {
      if (pickup.collected) return;
      pickup.collected = true;
      pickup.sprite?.destroy();
      pickup.halo?.destroy();
      this.glucoses = this.glucoses.filter((g) => g.id !== pickup.id);
      this.score += 60;
      this.heartIntegrity = Math.min(100, this.heartIntegrity + 5);
      for (const c of this.cells) {
        c.boostTimer = Math.max(c.boostTimer, 2.8);
        c.fatigue = Math.max(0, c.fatigue - 0.35);
      }
      this.soundEngine.playGlucosePickup();
      this.pulseRings.push({
        x: pickup.x,
        y: pickup.y,
        radius: 12,
        maxRadius: 56,
        color: COLOR_EMERALD,
        alpha: 0.95,
        lineWidth: 3
      });
      this.spawnFloatingText(pickup.x, pickup.y - 20, "+60 GLUCOSE BOOST!", "#22EE88");
    }
    toggleValve(id) {
      this.valvesOpen[id] = !this.valvesOpen[id];
      const open = this.valvesOpen[id];
      this.soundEngine.playValveToggle(open);
      const def = this.circuit.valves.find((v) => v.id === id);
      if (def) {
        this.pulseRings.push({
          x: def.x,
          y: def.y,
          radius: 14,
          maxRadius: 38,
          color: open ? COLOR_EMERALD : COLOR_SCARLET,
          alpha: 0.85,
          lineWidth: 2.5
        });
      }
    }
    triggerPump() {
      if (this.pumpCooldown > 0) return;
      this.pumpCooldown = 0.22;
      this.totalPumps += 1;
      this.pumpPulseAnim = 1;
      const inSystoleWindow = this.beatPhase >= 0.38 && this.beatPhase <= 0.88;
      const perfectWindow = this.beatPhase >= 0.45 && this.beatPhase <= 0.72;
      const semilunarOpen = this.valvesOpen.pulmonary || this.valvesOpen.aortic;
      const bothSemilunarClosed = !this.valvesOpen.pulmonary && !this.valvesOpen.aortic;
      const avOpenDuringPump = this.valvesOpen.tricuspid || this.valvesOpen.mitral;
      if (bothSemilunarClosed) {
        this.heartIntegrity = Math.max(0, this.heartIntegrity - 8);
        this.pressureFlash = 1;
        this.breakStreak("OUTFLOW CLOSED! PRESSURE SPIKE");
        this.soundEngine.playBlowout();
        this.cameras.main.shake(180, 8e-3);
        this.pulseRings.push({
          x: HEART_CENTER.x,
          y: HEART_CENTER.y,
          radius: 30,
          maxRadius: 140,
          color: 16729139,
          alpha: 0.9,
          lineWidth: 4
        });
        return;
      }
      if (inSystoleWindow && semilunarOpen) {
        const isPerfect = perfectWindow && !avOpenDuringPump;
        if (isPerfect) this.perfectPumps += 1;
        const bonus = isPerfect ? 50 : 25;
        this.score += bonus;
        this.soundEngine.playPump(isPerfect);
        for (const c of this.cells) {
          c.boostTimer = Math.max(c.boostTimer, isPerfect ? 1.5 : 0.95);
        }
        if (avOpenDuringPump) {
          this.muscleO2 = Math.max(0, this.muscleO2 - 3);
          this.spawnFloatingText(
            HEART_CENTER.x,
            HEART_CENTER.y - 80,
            "CLOSE 1 & 3 ON PUMP! (BACKFLOW)",
            "#FFAA44"
          );
        } else {
          this.spawnFloatingText(
            HEART_CENTER.x,
            HEART_CENTER.y - 82,
            isPerfect ? `PERFECT PUMP! +${bonus}` : `GOOD PUMP! +${bonus}`,
            isPerfect ? "#22EE88" : "#88E8FF"
          );
        }
        this.pulseRings.push({
          x: HEART_CENTER.x,
          y: HEART_CENTER.y,
          radius: 26,
          maxRadius: 150,
          color: isPerfect ? COLOR_EMERALD : COLOR_SCARLET,
          alpha: 0.85,
          lineWidth: 3.5
        });
      } else {
        this.heartIntegrity = Math.max(0, this.heartIntegrity - 4);
        this.pressureFlash = 0.65;
        this.soundEngine.playPressureWarn();
        this.spawnFloatingText(
          HEART_CENTER.x,
          HEART_CENTER.y - 80,
          "OFF-BEAT! PUMP ON SYSTOLE",
          "#FFCC33"
        );
      }
    }
    toggleMute() {
      const muted = this.soundEngine.toggleMute();
      this.saveData.muted = muted;
      persistSaveData(this.saveData);
      this.updateMuteButtonLabel();
    }
    updateMuteButtonLabel() {
      if (this.muteBtnText) {
        this.muteBtnText.setText(this.soundEngine.isMuted() ? "SFX OFF" : "SFX ON");
      }
    }
    breakStreak(reason) {
      if (this.streak > 0) {
        this.streak = 0;
        this.coatTier = 0;
        for (const c of this.cells) {
          c.shielded = false;
          c.shieldRing?.setVisible(false);
        }
      }
      this.spawnFloatingText(HEART_CENTER.x, HEART_CENTER.y - 54, reason, "#FF5A73");
    }
    spawnFloatingText(x, y, msg, color) {
      const txt = this.add.text(x, y, msg, {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color,
        stroke: "#060B16",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(25);
      this.floatingTexts.push({ text: txt, vy: -34, life: 1.25, maxLife: 1.25 });
    }
    pollGamepad() {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const pressed = (idx) => {
        const cur = Boolean(pad.buttons[idx]?.pressed);
        const prev = Boolean(this.prevGamepadButtons[idx]);
        return cur && !prev;
      };
      if (this.screen !== "playing") {
        if (pressed(0) || pressed(9)) {
          this.soundEngine.unlock();
          this.startGame();
        }
      } else if (!this.paused) {
        if (pressed(2)) this.toggleValve("tricuspid");
        if (pressed(3)) this.toggleValve("pulmonary");
        if (pressed(1)) this.toggleValve("mitral");
        if (pressed(5)) this.toggleValve("aortic");
        if (pressed(0) || pressed(7)) this.triggerPump();
      }
      this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.pollGamepad();
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      this.renderSchematic();
      this.renderDynamic();
      this.renderHud();
    }
    stepSimulation(dt) {
      this.simTime += dt;
      this.flowAnimOffset = (this.flowAnimOffset + dt * 0.45) % 1;
      this.pumpCooldown = Math.max(0, this.pumpCooldown - dt);
      this.pumpPulseAnim = Math.max(0, this.pumpPulseAnim - dt * 2.8);
      this.pressureFlash = Math.max(0, this.pressureFlash - dt * 2.2);
      const wave = WAVES[this.waveIndex];
      const effectiveBpm = wave.bpm + (this.staminaRush ? 14 : 0);
      const beatRate = effectiveBpm / 60;
      this.beatPhase += dt * beatRate;
      if (this.beatPhase >= 1) {
        this.beatPhase -= 1;
        this.lubPlayedThisCycle = false;
        this.dubPlayedThisCycle = false;
      }
      const prevPhase = this.heartPhase;
      this.heartPhase = this.beatPhase >= 0.46 && this.beatPhase < 0.88 ? "systole" : "diastole";
      if (this.beatPhase >= 0.46 && !this.lubPlayedThisCycle) {
        this.lubPlayedThisCycle = true;
        if (this.screen === "playing") this.soundEngine.playLub();
      }
      if (this.beatPhase >= 0.82 && !this.dubPlayedThisCycle) {
        this.dubPlayedThisCycle = true;
        if (this.screen === "playing") this.soundEngine.playDub();
      }
      if (this.heartPhase === "systole") {
        const t = (this.beatPhase - 0.46) / 0.42;
        this.heartBeatScale = 1 + Math.sin(t * Math.PI) * (0.045 + this.pumpPulseAnim * 0.04);
      } else {
        this.heartBeatScale = 1 - Math.sin(this.beatPhase / 0.46 * Math.PI) * 0.015;
      }
      if (this.screen !== "playing") {
        if (prevPhase !== this.heartPhase) {
          const isFill = this.heartPhase === "diastole";
          this.valvesOpen.tricuspid = isFill;
          this.valvesOpen.mitral = isFill;
          this.valvesOpen.pulmonary = !isFill;
          this.valvesOpen.aortic = !isFill;
        }
        this.updateCells(dt, true);
        this.updatePulseRings(dt);
        return;
      }
      const rushMult = this.staminaRush ? 1.45 : 1;
      this.muscleO2 = Math.max(0, this.muscleO2 - wave.muscleDrainPerSec * rushMult * dt);
      if (this.staminaRush) {
        this.staminaRushTimer -= dt;
        if (this.staminaRushTimer <= 0) {
          this.staminaRush = false;
          this.staminaRushCooldown = 18;
        }
      } else {
        this.staminaRushCooldown -= dt;
        if (this.muscleO2 < 44 && this.staminaRushCooldown < 8 || this.staminaRushCooldown <= 0) {
          this.staminaRush = true;
          this.staminaRushTimer = 8.5;
          this.spawnFloatingText(MUSCLES_POS.x, MUSCLES_POS.y - 44, "\u26A1 STAMINA RUSH! 2\xD7 O\u2082", "#FFE066");
        }
      }
      this.backflowCheckTimer += dt;
      if (this.backflowCheckTimer >= 0.85) {
        this.backflowCheckTimer = 0;
        const semilunarOpenInDiastole = this.heartPhase === "diastole" && (this.valvesOpen.pulmonary || this.valvesOpen.aortic);
        const avOpenInSystole = this.heartPhase === "systole" && (this.valvesOpen.tricuspid || this.valvesOpen.mitral);
        const allOpen = this.valvesOpen.tricuspid && this.valvesOpen.pulmonary && this.valvesOpen.mitral && this.valvesOpen.aortic;
        if (allOpen) {
          this.muscleO2 = Math.max(0, this.muscleO2 - 1.6);
          this.heartIntegrity = Math.max(0, this.heartIntegrity - 1.2);
          this.breakStreak("VALVES ALL OPEN! BACKFLOW!");
          this.soundEngine.playPressureWarn();
        } else if (semilunarOpenInDiastole && avOpenInSystole) {
          this.muscleO2 = Math.max(0, this.muscleO2 - 1);
        }
      }
      this.cellSpawnTimer -= dt;
      if (this.cellSpawnTimer <= 0 && this.cells.length < wave.maxCells) {
        this.cellSpawnTimer = wave.spawnInterval;
        this.spawnRBC(0.03);
      }
      this.plaqueTimer -= dt;
      if (this.plaqueTimer <= 0) {
        this.plaqueTimer = wave.plaqueInterval;
        this.spawnPlaque();
      }
      this.plateletTimer -= dt;
      if (this.plateletTimer <= 0) {
        this.plateletTimer = wave.plateletInterval;
        this.spawnPlatelet();
      }
      this.spasmTimer -= dt;
      if (this.spasmTimer <= 0) {
        this.spasmTimer = wave.spasmInterval;
        this.spawnSpasm();
      }
      this.glucoseTimer -= dt;
      if (this.glucoseTimer <= 0) {
        this.glucoseTimer = wave.glucoseInterval;
        this.spawnGlucose();
      }
      this.updateSpasms(dt);
      this.updatePlatelets(dt);
      this.updateGlucoses(dt);
      this.updateCells(dt, false);
      this.updateFloatingTexts(dt);
      this.updatePulseRings(dt);
      this.overpressureCheckTimer += dt;
      if (this.overpressureCheckTimer >= 0.75) {
        this.overpressureCheckTimer = 0;
        const counts = {
          tricuspid: 0,
          pulmonary: 0,
          mitral: 0,
          aortic: 0
        };
        for (const c of this.cells) {
          if (c.queuedAt) counts[c.queuedAt]++;
        }
        for (const v of this.circuit.valves) {
          if (counts[v.id] >= 5) {
            this.heartIntegrity = Math.max(0, this.heartIntegrity - 2.2);
            this.pressureFlash = 0.5;
            this.spawnFloatingText(v.x, v.y - 32, "OVERPRESSURE!", "#FF6655");
          }
        }
      }
      if (this.o2Delivered >= wave.targetO2) {
        if (this.waveIndex < WAVES.length - 1) {
          this.waveIndex += 1;
          this.muscleO2 = Math.min(100, this.muscleO2 + 18);
          this.heartIntegrity = Math.min(100, this.heartIntegrity + 12);
          this.soundEngine.playWaveUp();
          this.spawnFloatingText(
            HEART_CENTER.x,
            HEART_CENTER.y - 110,
            `WAVE ${this.waveIndex + 1}: ${WAVES[this.waveIndex].name}!`,
            "#22EE88"
          );
        } else {
          this.finishRun("victory");
          return;
        }
      }
      if (this.muscleO2 <= 0 || this.heartIntegrity <= 0) {
        this.finishRun("gameover");
      }
    }
    updateSpasms(dt) {
      for (const sp of this.spasms) {
        sp.timer += dt;
        sp.active = sp.timer >= sp.warnDuration;
      }
      this.spasms = this.spasms.filter((sp) => sp.timer < sp.duration);
    }
    updatePlatelets(dt) {
      for (const pl of this.platelets) {
        if (pl.deflected) {
          pl.x += pl.vx * dt;
          pl.y += pl.vy * dt;
          pl.alpha = Math.max(0, pl.alpha - dt * 2.2);
          pl.sprite?.setPosition(pl.x, pl.y).setAlpha(pl.alpha);
        } else {
          pl.driftPhase += dt * 2.6;
          const pt = this.circuit.sampleAt(pl.s);
          const nx = -pt.ty;
          const ny = pt.tx;
          pl.offsetDist = Math.sin(pl.driftPhase) * 16;
          pl.x = pt.x + nx * pl.offsetDist;
          pl.y = pt.y + ny * pl.offsetDist;
          pl.sprite?.setPosition(pl.x, pl.y).setRotation(pl.driftPhase * 0.7);
        }
      }
      for (const pl of this.platelets) {
        if (pl.deflected && pl.alpha <= 0) {
          pl.sprite?.destroy();
        }
      }
      this.platelets = this.platelets.filter((pl) => !(pl.deflected && pl.alpha <= 0));
    }
    updateGlucoses(dt) {
      for (const g of this.glucoses) {
        g.life -= dt;
        const pulse = 0.145 + Math.sin(this.simTime * 5 + g.id) * 0.015;
        g.sprite?.setScale(pulse).setRotation(Math.sin(this.simTime * 2 + g.id) * 0.2);
        g.halo?.setScale(1 + Math.sin(this.simTime * 4 + g.id) * 0.14);
        if (g.life <= 0) {
          g.sprite?.destroy();
          g.halo?.destroy();
          g.collected = true;
        }
      }
      this.glucoses = this.glucoses.filter((g) => !g.collected);
    }
    updateCells(dt, isDemo) {
      for (const cell of this.cells) {
        cell.boostTimer = Math.max(0, cell.boostTimer - dt);
        cell.backflowTimer = Math.max(0, cell.backflowTimer - dt);
        cell.queuedAt = null;
        let speedMult = 1;
        if (cell.boostTimer > 0) speedMult *= 1.55;
        if (cell.fatigue > 0) speedMult *= 1 - cell.fatigue * 0.35;
        if (this.staminaRush && !isDemo) speedMult *= 1.15;
        for (const p of this.plaques) {
          if (Math.abs(wrappedDelta(cell.s, p.s)) < 0.025) {
            speedMult *= 0.28;
          }
        }
        for (const sp of this.spasms) {
          if (sp.active && cell.s >= sp.sStart && cell.s <= sp.sEnd) {
            if (!cell.shielded) {
              speedMult *= 0.4;
              cell.fatigue = Math.min(0.85, cell.fatigue + dt * 0.45);
            } else {
              speedMult *= 0.85;
            }
          }
        }
        for (const pl of this.platelets) {
          if (!pl.deflected && Math.abs(wrappedDelta(cell.s, pl.s)) < 0.02) {
            if (!cell.shielded) {
              speedMult *= 0.35;
              cell.fatigue = Math.min(0.9, cell.fatigue + dt * 0.5);
            }
          }
        }
        let blocked = false;
        for (const v of this.circuit.valves) {
          const distAhead = wrappedDelta(cell.s, v.s);
          if (distAhead > 0 && distAhead < 0.028 && !this.valvesOpen[v.id]) {
            blocked = true;
            cell.queuedAt = v.id;
            break;
          }
        }
        if (!blocked) {
          for (const other of this.cells) {
            if (other.id === cell.id) continue;
            const gap = wrappedDelta(cell.s, other.s);
            if (gap > 0 && gap < 0.022 && other.queuedAt !== null) {
              blocked = true;
              cell.queuedAt = other.queuedAt;
              break;
            }
          }
        }
        const prevS = cell.s;
        if (!blocked) {
          cell.speed = cell.baseSpeed * speedMult;
          cell.s = (cell.s + cell.speed * dt) % 1;
        }
        if (!isDemo) {
          for (const g of this.glucoses) {
            if (!g.collected && Math.abs(wrappedDelta(cell.s, g.s)) < 0.022) {
              this.collectGlucose(g);
              break;
            }
          }
        }
        const crossedLungs = wrappedDelta(prevS, this.circuit.sLungsCenter) > 0 && wrappedDelta(cell.s, this.circuit.sLungsCenter) <= 0;
        if (crossedLungs && !cell.oxygenated) {
          cell.oxygenated = true;
          cell.fatigue = Math.max(0, cell.fatigue - 0.5);
          cell.sprite?.setTexture("rbc_oxy");
          if (!isDemo) {
            this.soundEngine.playOxygenLoad();
            this.score += 15;
            this.pulseRings.push({
              x: LUNGS_POS.x,
              y: LUNGS_POS.y,
              radius: 16,
              maxRadius: 68,
              color: COLOR_SCARLET,
              alpha: 0.85,
              lineWidth: 2.5
            });
            this.spawnFloatingText(LUNGS_POS.x, LUNGS_POS.y - 34, "+O\u2082 LOADED!", "#FF7A94");
          }
        }
        const crossedMuscles = wrappedDelta(prevS, this.circuit.sMusclesCenter) > 0 && wrappedDelta(cell.s, this.circuit.sMusclesCenter) <= 0;
        if (crossedMuscles && cell.oxygenated) {
          cell.oxygenated = false;
          cell.sprite?.setTexture("rbc_deoxy");
          if (!isDemo) {
            this.onOxygenDelivered(cell);
          }
        }
        const pt = this.circuit.sampleAt(cell.s);
        const angle = Math.atan2(pt.ty, pt.tx);
        const scale = cell.boostTimer > 0 ? 0.145 : 0.13;
        cell.sprite?.setPosition(pt.x, pt.y).setRotation(angle).setScale(scale);
        cell.shieldRing?.setPosition(pt.x, pt.y).setVisible(cell.shielded);
        cell.trail.push({ x: pt.x, y: pt.y, oxygenated: cell.oxygenated });
        if (cell.trail.length > 10) cell.trail.shift();
      }
    }
    onOxygenDelivered(cell) {
      const mult = this.staminaRush ? 2 : 1;
      const fatigueFactor = cell.fatigue > 0.5 ? 0.7 : 1;
      const o2Gain = Math.round(9 * mult * fatigueFactor);
      const pts = Math.round((50 + this.streak * 10) * mult);
      this.o2Delivered += mult;
      this.muscleO2 = Math.min(100, this.muscleO2 + o2Gain);
      this.score += pts;
      this.streak += 1;
      if (this.streak > this.bestRunStreak) this.bestRunStreak = this.streak;
      const newTier = Math.min(3, Math.floor(this.streak / 5));
      if (newTier > this.coatTier) {
        this.coatTier = newTier;
        for (const c of this.cells) {
          c.shielded = true;
          c.shieldRing?.setVisible(true);
        }
        this.spawnFloatingText(
          MUSCLES_POS.x,
          MUSCLES_POS.y - 54,
          `ENDURANCE COAT TIER ${this.coatTier}!`,
          "#FFCC33"
        );
      }
      this.soundEngine.playMuscleDeliver(this.staminaRush);
      this.pulseRings.push({
        x: MUSCLES_POS.x,
        y: MUSCLES_POS.y,
        radius: 18,
        maxRadius: 76,
        color: this.staminaRush ? COLOR_GOLD : COLOR_EMERALD,
        alpha: 0.9,
        lineWidth: 3
      });
      this.spawnFloatingText(
        MUSCLES_POS.x,
        MUSCLES_POS.y - 30,
        `+${pts} O\u2082 DELIVERED!`,
        this.staminaRush ? "#FFE066" : "#22EE88"
      );
    }
    finishRun(result) {
      this.screen = result;
      if (this.score > this.saveData.highScore) {
        this.saveData.highScore = this.score;
      }
      if (this.bestRunStreak > this.saveData.bestStreak) {
        this.saveData.bestStreak = this.bestRunStreak;
      }
      persistSaveData(this.saveData);
      if (result === "victory") this.soundEngine.playVictory();
      else this.soundEngine.playGameOver();
      this.hudContainer.setVisible(false);
      this.rebuildOverlayContent();
    }
    updateFloatingTexts(dt) {
      for (const ft of this.floatingTexts) {
        ft.life -= dt;
        ft.text.y += ft.vy * dt;
        ft.text.setAlpha(Math.max(0, ft.life / ft.maxLife));
        if (ft.life <= 0) ft.text.destroy();
      }
      this.floatingTexts = this.floatingTexts.filter((ft) => ft.life > 0);
    }
    updatePulseRings(dt) {
      for (const r of this.pulseRings) {
        r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 6.5) + dt * 40;
        r.alpha -= dt * 1.9;
      }
      this.pulseRings = this.pulseRings.filter((r) => r.alpha > 0.02);
    }
    renderSchematic() {
      const g = this.schematicGfx;
      g.clear();
      const s = this.heartBeatScale;
      const hcX = HEART_CENTER.x;
      const hcY = HEART_CENTER.y;
      const glowColor = this.pressureFlash > 0.1 ? 16729139 : 2507888;
      g.lineStyle(3, glowColor, 0.35 + this.pressureFlash * 0.5);
      g.strokeRoundedRect(hcX - 224 * s, hcY - 128 * s, 448 * s, 256 * s, 54);
      g.fillStyle(COLOR_COBALT_DEEP, 0.72);
      g.fillRoundedRect(hcX - 210 * s, hcY - 116 * s, 204 * s, 232 * s, {
        tl: 44,
        bl: 44,
        tr: 8,
        br: 8
      });
      g.lineStyle(3.5, COLOR_COBALT, 0.9);
      g.strokeRoundedRect(hcX - 210 * s, hcY - 116 * s, 204 * s, 232 * s, {
        tl: 44,
        bl: 44,
        tr: 8,
        br: 8
      });
      g.fillStyle(COLOR_SCARLET_DEEP, 0.74);
      g.fillRoundedRect(hcX + 6 * s, hcY - 116 * s, 204 * s, 232 * s, {
        tl: 8,
        bl: 8,
        tr: 44,
        br: 44
      });
      g.lineStyle(3.5, COLOR_SCARLET, 0.92);
      g.strokeRoundedRect(hcX + 6 * s, hcY - 116 * s, 204 * s, 232 * s, {
        tl: 8,
        bl: 8,
        tr: 44,
        br: 44
      });
      g.lineStyle(11, 16722507, 0.72);
      g.beginPath();
      g.moveTo(hcX + 14 * s, hcY + 112 * s);
      g.lineTo(hcX + 178 * s, hcY + 112 * s);
      g.arc(hcX + 172 * s, hcY + 76 * s, 36 * s, Math.PI / 2, 0, true);
      g.lineTo(hcX + 208 * s, hcY + 14 * s);
      g.strokePath();
      g.fillStyle(1780810, 0.95);
      g.fillRoundedRect(hcX - 7, hcY - 112 * s, 14, 224 * s, 6);
      g.lineStyle(1.5, 8234196, 0.75);
      g.strokeRoundedRect(hcX - 7, hcY - 112 * s, 14, 224 * s, 6);
      g.lineStyle(2, COLOR_COBALT, 0.45);
      g.lineBetween(hcX - 204 * s, hcY, hcX - 10, hcY);
      g.lineStyle(2, COLOR_SCARLET, 0.45);
      g.lineBetween(hcX + 10, hcY, hcX + 204 * s, hcY);
      const samples = this.circuit.samples;
      const n = samples.length;
      for (let i = 0; i < n; i++) {
        const a = samples[i];
        const b = samples[(i + 1) % n];
        const col = a.oxygenated ? COLOR_SCARLET : COLOR_COBALT;
        g.lineStyle(24, col, 0.22);
        g.lineBetween(a.x, a.y, b.x, b.y);
      }
      for (let i = 0; i < n; i++) {
        const a = samples[i];
        const b = samples[(i + 1) % n];
        g.lineStyle(16, 594468, 0.88);
        g.lineBetween(a.x, a.y, b.x, b.y);
      }
      for (let i = 0; i < n; i++) {
        const a = samples[i];
        const b = samples[(i + 1) % n];
        const col = a.oxygenated ? 16731498 : 3902719;
        g.lineStyle(2.5, col, 0.78);
        g.lineBetween(a.x, a.y, b.x, b.y);
      }
      const chevronCount = 26;
      for (let k = 0; k < chevronCount; k++) {
        const sPos = (k / chevronCount + this.flowAnimOffset / chevronCount) % 1;
        const pt = this.circuit.sampleAt(sPos);
        const col = pt.oxygenated ? 16747937 : 8173823;
        const ang = Math.atan2(pt.ty, pt.tx);
        const size = 6;
        const tipX = pt.x + Math.cos(ang) * size;
        const tipY = pt.y + Math.sin(ang) * size;
        const lX = pt.x + Math.cos(ang + 2.4) * size;
        const lY = pt.y + Math.sin(ang + 2.4) * size;
        const rX = pt.x + Math.cos(ang - 2.4) * size;
        const rY = pt.y + Math.sin(ang - 2.4) * size;
        g.lineStyle(2, col, 0.58);
        g.beginPath();
        g.moveTo(lX, lY);
        g.lineTo(tipX, tipY);
        g.lineTo(rX, rY);
        g.strokePath();
      }
    }
    renderDynamic() {
      const g = this.dynamicGfx;
      g.clear();
      for (const sp of this.spasms) {
        const pulse = 0.5 + 0.5 * Math.sin(this.simTime * (sp.active ? 18 : 9));
        const color = sp.active ? 16726831 : 16755251;
        const steps = 16;
        for (let i = 0; i < steps; i++) {
          const s0 = sp.sStart + (sp.sEnd - sp.sStart) * i / steps;
          const s1 = sp.sStart + (sp.sEnd - sp.sStart) * (i + 1) / steps;
          const p0 = this.circuit.sampleAt(s0);
          const p1 = this.circuit.sampleAt(s1);
          g.lineStyle(sp.active ? 26 - pulse * 8 : 24, color, sp.active ? 0.55 : 0.35);
          g.lineBetween(p0.x, p0.y, p1.x, p1.y);
        }
      }
      for (const cell of this.cells) {
        if (cell.trail.length < 2) continue;
        for (let i = 1; i < cell.trail.length; i++) {
          const a = cell.trail[i - 1];
          const b = cell.trail[i];
          const frac = i / cell.trail.length;
          const col = b.oxygenated ? COLOR_SCARLET : COLOR_COBALT;
          g.lineStyle(frac * (cell.boostTimer > 0 ? 10 : 6), col, frac * 0.52);
          g.lineBetween(a.x, a.y, b.x, b.y);
        }
      }
      for (const r of this.pulseRings) {
        g.lineStyle(r.lineWidth, r.color, Math.max(0, r.alpha));
        g.strokeCircle(r.x, r.y, r.radius);
      }
      for (const [id, vis] of this.valveVisuals.entries()) {
        const def = vis.def;
        const open = this.valvesOpen[id];
        const shouldBeOpen = this.heartPhase === "diastole" && def.group === "av" || this.heartPhase === "systole" && def.group === "semilunar";
        if (this.screen === "playing" && shouldBeOpen && !open) {
          const blink = 0.4 + 0.5 * Math.sin(this.simTime * 10);
          g.lineStyle(3, 16769126, blink);
          g.strokeCircle(def.x, def.y, 28 + blink * 5);
        }
        const baseCol = def.side === "blue" ? COLOR_COBALT : COLOR_SCARLET;
        g.fillStyle(726310, 0.92);
        g.fillCircle(def.x, def.y, 22);
        g.lineStyle(3, open ? COLOR_EMERALD : baseCol, 0.95);
        g.strokeCircle(def.x, def.y, 22);
        const flowAngle = def.angle;
        const perp = flowAngle + Math.PI / 2;
        const flapLen = 15;
        const leftBaseX = def.x + Math.cos(perp) * 16;
        const leftBaseY = def.y + Math.sin(perp) * 16;
        const rightBaseX = def.x - Math.cos(perp) * 16;
        const rightBaseY = def.y - Math.sin(perp) * 16;
        if (open) {
          const tipAngleL = flowAngle - 0.25;
          const tipAngleR = flowAngle + 0.25;
          g.lineStyle(4, COLOR_EMERALD, 1);
          g.lineBetween(
            leftBaseX,
            leftBaseY,
            leftBaseX + Math.cos(tipAngleL) * flapLen,
            leftBaseY + Math.sin(tipAngleL) * flapLen
          );
          g.lineBetween(
            rightBaseX,
            rightBaseY,
            rightBaseX + Math.cos(tipAngleR) * flapLen,
            rightBaseY + Math.sin(tipAngleR) * flapLen
          );
        } else {
          g.lineStyle(4.5, 16734835, 1);
          g.lineBetween(leftBaseX, leftBaseY, rightBaseX, rightBaseY);
        }
        const lx = def.x + def.labelOffsetX;
        const ly = def.y + def.labelOffsetY;
        vis.labelBg.clear();
        vis.labelBg.fillStyle(594208, 0.88);
        vis.labelBg.fillRoundedRect(lx - 54, ly - 18, 108, 36, 7);
        vis.labelBg.lineStyle(1.6, open ? COLOR_EMERALD : baseCol, 0.85);
        vis.labelBg.strokeRoundedRect(lx - 54, ly - 18, 108, 36, 7);
        vis.stateText.setText(open ? "OPEN" : "CLOSED");
        vis.stateText.setColor(open ? "#22EE88" : "#FF738B");
      }
      const lungScale = 0.45 + Math.sin(this.simTime * 2.2) * 0.012;
      this.lungsSprite.setScale(lungScale);
      const muscleScale = 0.48 + (this.staminaRush ? Math.sin(this.simTime * 9) * 0.018 : 0);
      this.muscleSprite.setScale(muscleScale);
    }
    renderHud() {
      if (this.screen !== "playing") return;
      const w = this.viewW;
      const h = this.viewH;
      const compact = w < 900 || h < 460;
      const leftSafe = this.isCoarsePointer || compact ? 52 : 16;
      const rightSafe = 16;
      const topBarH = compact ? 48 : 54;
      const g = this.hudGfx;
      g.clear();
      g.fillStyle(528415, 0.86);
      g.fillRect(0, 0, w, topBarH);
      g.lineStyle(1.5, 2374496, 0.85);
      g.lineBetween(0, topBarH, w, topBarH);
      const barW = compact ? Math.min(130, (w - 340) / 2) : 165;
      const barH = 10;
      const barY = 28;
      const muscleX = leftSafe + 6;
      const integX = muscleX + Math.max(115, barW) + (compact ? 18 : 28);
      g.fillStyle(1713726, 1);
      g.fillRoundedRect(muscleX, barY, Math.max(100, barW), barH, 4);
      const mFrac = import_phaser.default.Math.Clamp(this.muscleO2 / 100, 0, 1);
      g.fillStyle(mFrac < 0.3 ? 16726831 : COLOR_SCARLET, 1);
      g.fillRoundedRect(muscleX, barY, Math.max(100, barW) * mFrac, barH, 4);
      g.fillStyle(1713726, 1);
      g.fillRoundedRect(integX, barY, Math.max(100, barW), barH, 4);
      const iFrac = import_phaser.default.Math.Clamp(this.heartIntegrity / 100, 0, 1);
      g.fillStyle(iFrac < 0.3 ? 16746547 : COLOR_COBALT, 1);
      g.fillRoundedRect(integX, barY, Math.max(100, barW) * iFrac, barH, 4);
      const wave = WAVES[this.waveIndex];
      this.hudMuscleLabel.setText(`MUSCLE O\u2082  ${Math.round(this.muscleO2)}%`);
      this.hudIntegrityLabel.setText(`INTEGRITY  ${Math.round(this.heartIntegrity)}%`);
      this.hudWaveText.setText(`W${wave.wave} \u2022 ${wave.name}`);
      this.hudO2Text.setText(`O\u2082 ${this.o2Delivered} / ${wave.targetO2}`);
      this.hudScoreText.setText(`SCORE ${this.score}`);
      this.hudStreakText.setText(
        this.coatTier > 0 ? `STREAK x${this.streak} \u2022 COAT T${this.coatTier}` : `STREAK x${this.streak}`
      );
      this.hudRushBanner.setVisible(this.staminaRush);
      this.muteBtnBg.clear();
      const mx = this.muteBtnZone.x;
      const my = this.muteBtnZone.y;
      const mw = this.muteBtnZone.width;
      const mh = this.muteBtnZone.height;
      this.muteBtnBg.fillStyle(1253946, 0.95);
      this.muteBtnBg.fillRoundedRect(mx - mw / 2, my - mh / 2, mw, mh, 7);
      this.muteBtnBg.lineStyle(1.5, 3891350, 0.9);
      this.muteBtnBg.strokeRoundedRect(mx - mw / 2, my - mh / 2, mw, mh, 7);
      const botH = compact ? 52 : 60;
      const botY = h - botH / 2 - 8;
      const pumpW = this.pumpBtnZone.width;
      const pumpH = this.pumpBtnZone.height;
      const pumpX = this.pumpBtnZone.x;
      const ecgW = compact ? 220 : 296;
      const ecgH = compact ? 44 : 46;
      const ecgX = pumpX - pumpW / 2 - ecgW - 14;
      const ecgY = botY - ecgH / 2;
      g.fillStyle(594725, 0.92);
      g.fillRoundedRect(ecgX, ecgY, ecgW, ecgH, 9);
      g.lineStyle(1.6, 2902645, 0.9);
      g.strokeRoundedRect(ecgX, ecgY, ecgW, ecgH, 9);
      const trackX = ecgX + 12;
      const trackW = ecgW - 24;
      const trackY = botY + 8;
      g.fillStyle(1385792, 1);
      g.fillRoundedRect(trackX, trackY - 6, trackW, 12, 5);
      const sysStart = trackX + trackW * 0.45;
      const sysWidth = trackW * 0.3;
      g.fillStyle(COLOR_SCARLET, 0.42);
      g.fillRoundedRect(sysStart, trackY - 6, sysWidth, 12, 4);
      g.lineStyle(1.5, COLOR_SCARLET, 0.9);
      g.strokeRoundedRect(sysStart, trackY - 6, sysWidth, 12, 4);
      const cursorX = trackX + trackW * this.beatPhase;
      g.fillStyle(this.heartPhase === "systole" ? 16731498 : 5088255, 1);
      g.fillCircle(cursorX, trackY, 7);
      g.lineStyle(2, 16777215, 0.95);
      g.strokeCircle(cursorX, trackY, 7);
      const isSystole = this.heartPhase === "systole";
      this.hudPhaseHint.setText(
        isSystole ? "LUB-DUB PUMP! OPEN 2 & 4 + PUMP" : "FILL PHASE: OPEN 1 & 3"
      );
      this.hudPhaseHint.setColor(isSystole ? "#FF8DA1" : "#8EC0FF");
      this.hudPhaseHint.setPosition(ecgX + ecgW / 2, ecgY + 13);
      this.pumpBtnBg.clear();
      const inBeat = this.beatPhase >= 0.44 && this.beatPhase <= 0.78;
      const pFill = inBeat ? 16726876 : 10689076;
      this.pumpBtnBg.fillStyle(pFill, 0.96);
      this.pumpBtnBg.fillRoundedRect(pumpX - pumpW / 2, botY - pumpH / 2, pumpW, pumpH, 9);
      this.pumpBtnBg.lineStyle(inBeat ? 2.5 : 1.5, inBeat ? 16777215 : 16747937, 0.95);
      this.pumpBtnBg.strokeRoundedRect(pumpX - pumpW / 2, botY - pumpH / 2, pumpW, pumpH, 9);
    }
    getStateSnapshot() {
      const wave = WAVES[this.waveIndex];
      return {
        screen: this.screen,
        score: this.score,
        lives: Math.max(0, Math.ceil(this.heartIntegrity / 25)),
        o2Delivered: this.o2Delivered,
        targetO2: wave.targetO2,
        muscleO2: Math.round(this.muscleO2),
        heartIntegrity: Math.round(this.heartIntegrity),
        wave: wave.wave,
        waveName: wave.name,
        bpm: wave.bpm + (this.staminaRush ? 14 : 0),
        streak: this.streak,
        bestStreak: this.bestRunStreak,
        coatTier: this.coatTier,
        staminaRush: this.staminaRush,
        heartPhase: this.heartPhase,
        valves: { ...this.valvesOpen },
        activeCells: this.cells.length,
        plaques: this.plaques.length,
        platelets: this.platelets.length,
        muted: this.soundEngine.isMuted(),
        player: {
          x: HEART_CENTER.x,
          y: HEART_CENTER.y,
          score: this.score,
          streak: this.streak
        }
      };
    }
    registerWindowHandle() {
      const scene = this;
      window.game = {
        get state() {
          return scene.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.stepSimulation(stepDt);
          }
          scene.renderSchematic();
          scene.renderDynamic();
          scene.renderHud();
        },
        pause() {
          scene.paused = true;
        },
        resume() {
          scene.paused = false;
        },
        startGame() {
          scene.startGame();
        },
        restartGame() {
          scene.startGame();
        },
        toggleValve(id) {
          scene.toggleValve(id);
        },
        triggerPump() {
          scene.triggerPump();
        },
        toggleMute() {
          scene.toggleMute();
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
          new Promise((resolve) => setTimeout(resolve, 1500))
        ]);
      } catch {
      }
    }
    const container = document.getElementById("game-container");
    const width = container?.clientWidth || window.innerWidth || 1280;
    const height = container?.clientHeight || window.innerHeight || 720;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width,
      height,
      backgroundColor: "#0D1321",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        pixelArt: false,
        roundPixels: false
      },
      scene: [GameScene]
    });
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWxJdEdxNC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2lyY3VpdC50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCAxNTAwKSksXG4gICAgICBdKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHByb21pc2UgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNvbnRhaW5lcicpO1xuICBjb25zdCB3aWR0aCA9IGNvbnRhaW5lcj8uY2xpZW50V2lkdGggfHwgd2luZG93LmlubmVyV2lkdGggfHwgMTI4MDtcbiAgY29uc3QgaGVpZ2h0ID0gY29udGFpbmVyPy5jbGllbnRIZWlnaHQgfHwgd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMDtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGgsXG4gICAgaGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwRDEzMjEnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgcGl4ZWxBcnQ6IGZhbHNlLFxuICAgICAgcm91bmRQaXhlbHM6IGZhbHNlLFxuICAgIH0sXG4gICAgc2NlbmU6IFtHYW1lU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZShQaGFzZXIuQ29yZS5FdmVudHMuUkVBRFksICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG59XG5cbmJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTb3VuZEVuZ2luZSB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIGJ1aWxkQ2lyY3VsYXRvcnlQYXRoLFxuICBDSEFNQkVSX1BPUyxcbiAgQ2lyY3VsYXRvcnlQYXRoLFxuICBIRUFSVF9DRU5URVIsXG4gIExVTkdTX1BPUyxcbiAgTVVTQ0xFU19QT1MsXG4gIFdBVkVTLFxuICBXT1JMRF9ILFxuICBXT1JMRF9XLFxuICB3cmFwcGVkRGVsdGEsXG59IGZyb20gJy4uL2NpcmN1aXQnO1xuaW1wb3J0IHsgbG9hZFNhdmVEYXRhLCBwZXJzaXN0U2F2ZURhdGEgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBHbHVjb3NlUGlja3VwLFxuICBIZWFydFBoYXNlLFxuICBQbGFxdWVPYnN0YWNsZSxcbiAgUGxhdGVsZXRPYnN0YWNsZSxcbiAgUkJDRW50aXR5LFxuICBTYXZlRGF0YSxcbiAgU3Bhc21IYXphcmQsXG4gIFZhbHZlRGVmLFxuICBWYWx2ZUlkLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBGbG9hdGluZ1RleHQge1xuICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBQdWxzZVJpbmcge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaW5lV2lkdGg6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFZhbHZlVmlzdWFsIHtcbiAgZGVmOiBWYWx2ZURlZjtcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIGxhYmVsQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbGFiZWxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3RhdGVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuY29uc3QgRk9OVF9GQU1JTFkgPSAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuY29uc3QgQ09MT1JfU0NBUkxFVCA9IDB4ZmYyYTRiO1xuY29uc3QgQ09MT1JfU0NBUkxFVF9ERUVQID0gMHg1MjBiMWI7XG5jb25zdCBDT0xPUl9DT0JBTFQgPSAweDFlNmJmZjtcbmNvbnN0IENPTE9SX0NPQkFMVF9ERUVQID0gMHgwYjIzNTI7XG5jb25zdCBDT0xPUl9CRyA9IDB4MGQxMzIxO1xuY29uc3QgQ09MT1JfRU1FUkFMRCA9IDB4MjJlZTg4O1xuY29uc3QgQ09MT1JfR09MRCA9IDB4ZmZjYzMzO1xuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzb3VuZEVuZ2luZSE6IFNvdW5kRW5naW5lO1xuICBwcml2YXRlIGNpcmN1aXQhOiBDaXJjdWxhdG9yeVBhdGg7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0geyBoaWdoU2NvcmU6IDAsIGJlc3RTdHJlYWs6IDAsIG11dGVkOiBmYWxzZSB9O1xuXG4gIC8vIENvcmUgc2ltdWxhdGlvbiBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyID0gZmFsc2U7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIG8yRGVsaXZlcmVkID0gMDtcbiAgcHJpdmF0ZSB3YXZlSW5kZXggPSAwO1xuICBwcml2YXRlIG11c2NsZU8yID0gODU7XG4gIHByaXZhdGUgaGVhcnRJbnRlZ3JpdHkgPSAxMDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBiZXN0UnVuU3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBwZXJmZWN0UHVtcHMgPSAwO1xuICBwcml2YXRlIHRvdGFsUHVtcHMgPSAwO1xuICBwcml2YXRlIHN0YW1pbmFSdXNoID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhbWluYVJ1c2hUaW1lciA9IDA7XG4gIHByaXZhdGUgc3RhbWluYVJ1c2hDb29sZG93biA9IDE0O1xuICBwcml2YXRlIGNvYXRUaWVyID0gMDtcblxuICAvLyBIZWFydGJlYXQgcmh5dGhtIHN0YXRlXG4gIHByaXZhdGUgYmVhdFBoYXNlID0gMDsgLy8gWzAsIDEpIHBlciBjYXJkaWFjIGN5Y2xlXG4gIHByaXZhdGUgaGVhcnRQaGFzZTogSGVhcnRQaGFzZSA9ICdkaWFzdG9sZSc7XG4gIHByaXZhdGUgbHViUGxheWVkVGhpc0N5Y2xlID0gZmFsc2U7XG4gIHByaXZhdGUgZHViUGxheWVkVGhpc0N5Y2xlID0gZmFsc2U7XG4gIHByaXZhdGUgcHVtcFB1bHNlQW5pbSA9IDA7XG4gIHByaXZhdGUgaGVhcnRCZWF0U2NhbGUgPSAxO1xuICBwcml2YXRlIHB1bXBDb29sZG93biA9IDA7XG4gIHByaXZhdGUgcHJlc3N1cmVGbGFzaCA9IDA7XG4gIHByaXZhdGUgZmxvd0FuaW1PZmZzZXQgPSAwO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuXG4gIC8vIFZhbHZlcyBzdGF0ZTogQVYgb3BlbiBpbiBkaWFzdG9sZSwgU2VtaWx1bmFyIG9wZW4gaW4gc3lzdG9sZVxuICBwcml2YXRlIHZhbHZlc09wZW46IFJlY29yZDxWYWx2ZUlkLCBib29sZWFuPiA9IHtcbiAgICB0cmljdXNwaWQ6IHRydWUsXG4gICAgcHVsbW9uYXJ5OiBmYWxzZSxcbiAgICBtaXRyYWw6IHRydWUsXG4gICAgYW9ydGljOiBmYWxzZSxcbiAgfTtcblxuICAvLyBFbnRpdGllc1xuICBwcml2YXRlIG5leHRFbnRpdHlJZCA9IDE7XG4gIHByaXZhdGUgY2VsbHM6IFJCQ0VudGl0eVtdID0gW107XG4gIHByaXZhdGUgcGxhcXVlczogUGxhcXVlT2JzdGFjbGVbXSA9IFtdO1xuICBwcml2YXRlIHBsYXRlbGV0czogUGxhdGVsZXRPYnN0YWNsZVtdID0gW107XG4gIHByaXZhdGUgc3Bhc21zOiBTcGFzbUhhemFyZFtdID0gW107XG4gIHByaXZhdGUgZ2x1Y29zZXM6IEdsdWNvc2VQaWNrdXBbXSA9IFtdO1xuICBwcml2YXRlIGZsb2F0aW5nVGV4dHM6IEZsb2F0aW5nVGV4dFtdID0gW107XG4gIHByaXZhdGUgcHVsc2VSaW5nczogUHVsc2VSaW5nW10gPSBbXTtcblxuICAvLyBUaW1lcnNcbiAgcHJpdmF0ZSBjZWxsU3Bhd25UaW1lciA9IDA7XG4gIHByaXZhdGUgcGxhcXVlVGltZXIgPSA3O1xuICBwcml2YXRlIHBsYXRlbGV0VGltZXIgPSAxMDtcbiAgcHJpdmF0ZSBzcGFzbVRpbWVyID0gMTQ7XG4gIHByaXZhdGUgZ2x1Y29zZVRpbWVyID0gNjtcbiAgcHJpdmF0ZSBiYWNrZmxvd0NoZWNrVGltZXIgPSAwO1xuICBwcml2YXRlIG92ZXJwcmVzc3VyZUNoZWNrVGltZXIgPSAwO1xuXG4gIC8vIFdvcmxkIGRpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2NoZW1hdGljR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGR5bmFtaWNHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbHVuZ3NTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbXVzY2xlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHZhbHZlVmlzdWFsczogTWFwPFZhbHZlSWQsIFZhbHZlVmlzdWFsPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSB3b3JsZExhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSA9IFtdO1xuXG4gIC8vIFNjcmVlbi1zcGFjZSBIVUQgKHNjcm9sbEZhY3RvciAwKVxuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZFNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZE8yVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFdhdmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU3RyZWFrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZE11c2NsZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkSW50ZWdyaXR5TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRSdXNoQmFubmVyITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkUGhhc2VIaW50ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcHVtcEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHB1bXBCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcHVtcEJ0blpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSBtdXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuXG4gIC8vIE92ZXJsYXlzIChUaXRsZSAvIEVuZClcbiAgcHJpdmF0ZSBvdmVybGF5Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBvdmVybGF5QmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gR2FtZXBhZCBwcmV2aW91cyBidXR0b24gc3RhdGVcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZEJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuXG4gIC8vIExheW91dCBib3VuZHNcbiAgcHJpdmF0ZSB2aWV3VyA9IFdPUkxEX1c7XG4gIHByaXZhdGUgdmlld0ggPSBXT1JMRF9IO1xuXG4gIC8vIFJlc2l6ZSBsaXN0ZW5lciByZWYgZm9yIGNsZWFuIHRlYXJkb3duXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0dhbWVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX3NjaGVtYXRpYycsICdhc3NldHMvYmdfc2NoZW1hdGljLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmJjX294eScsICdhc3NldHMvc3ByaXRlcy9yYmNfb3h5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmJjX2Rlb3h5JywgJ2Fzc2V0cy9zcHJpdGVzL3JiY19kZW94eS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2x1bmdzX29yZ2FuJywgJ2Fzc2V0cy9zcHJpdGVzL2x1bmdzX29yZ2FuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbXVzY2xlX29yZ2FuJywgJ2Fzc2V0cy9zcHJpdGVzL211c2NsZV9vcmdhbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BsYXF1ZV9jbG90JywgJ2Fzc2V0cy9zcHJpdGVzL3BsYXF1ZV9jbG90LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGxhdGVsZXQnLCAnYXNzZXRzL3Nwcml0ZXMvcGxhdGVsZXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnbHVjb3NlX2Ryb3AnLCAnYXNzZXRzL3Nwcml0ZXMvZ2x1Y29zZV9kcm9wLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5jZWxscyA9IFtdO1xuICAgIHRoaXMucGxhcXVlcyA9IFtdO1xuICAgIHRoaXMucGxhdGVsZXRzID0gW107XG4gICAgdGhpcy5zcGFzbXMgPSBbXTtcbiAgICB0aGlzLmdsdWNvc2VzID0gW107XG4gICAgdGhpcy5mbG9hdGluZ1RleHRzID0gW107XG4gICAgdGhpcy5wdWxzZVJpbmdzID0gW107XG4gICAgdGhpcy52YWx2ZVZpc3VhbHMgPSBuZXcgTWFwKCk7XG4gICAgdGhpcy53b3JsZExhYmVscyA9IFtdO1xuICAgIHRoaXMucHJldkdhbWVwYWRCdXR0b25zID0gW107XG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgIHR5cGVvZiB3aW5kb3cubWF0Y2hNZWRpYSA9PT0gJ2Z1bmN0aW9uJyAmJlxuICAgICAgd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZEVuZ2luZSA9IG5ldyBTb3VuZEVuZ2luZSgpO1xuICAgIHRoaXMuY2lyY3VpdCA9IGJ1aWxkQ2lyY3VsYXRvcnlQYXRoKCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKENPTE9SX0JHKTtcblxuICAgIC8vIEh5ZHJhdGUgc2F2ZWQgc3RhdGUgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gICAgbG9hZFNhdmVEYXRhKCkudGhlbigoZGF0YSkgPT4ge1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IGRhdGE7XG4gICAgICB0aGlzLnNvdW5kRW5naW5lLnNldE11dGVkKGRhdGEubXV0ZWQpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIC8vIEJhY2tncm91bmQgYmx1ZXByaW50XG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoV09STERfVyAvIDIsIFdPUkxEX0ggLyAyLCAnYmdfc2NoZW1hdGljJykuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldERpc3BsYXlTaXplKFdPUkxEX1cgKyAyNDAsIFdPUkxEX0ggKyAxNDApO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRBbHBoYSgwLjkpO1xuXG4gICAgLy8gU3RhdGljICsgZHluYW1pYyBzY2hlbWF0aWMgZ3JhcGhpY3NcbiAgICB0aGlzLnNjaGVtYXRpY0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5keW5hbWljR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcblxuICAgIC8vIE9yZ2FuIHNwcml0ZXNcbiAgICB0aGlzLmx1bmdzU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShMVU5HU19QT1MueCwgTFVOR1NfUE9TLnksICdsdW5nc19vcmdhbicpXG4gICAgICAuc2V0RGVwdGgoNClcbiAgICAgIC5zZXRTY2FsZSgwLjQ1KTtcbiAgICB0aGlzLm11c2NsZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoTVVTQ0xFU19QT1MueCwgTVVTQ0xFU19QT1MueSwgJ211c2NsZV9vcmdhbicpXG4gICAgICAuc2V0RGVwdGgoNClcbiAgICAgIC5zZXRTY2FsZSgwLjQ4KTtcblxuICAgIHRoaXMuY3JlYXRlV29ybGRMYWJlbHMoKTtcbiAgICB0aGlzLmNyZWF0ZVZhbHZlQ29udHJvbHMoKTtcbiAgICB0aGlzLmNyZWF0ZUh1ZCgpO1xuICAgIHRoaXMuY3JlYXRlT3ZlcmxheSgpO1xuICAgIHRoaXMuYmluZElucHV0cygpO1xuXG4gICAgLy8gU2VlZCBhdHRyYWN0aXZlIGxpdmUgZGVtbyBjZWxscyBmb3IgdGhlIHRpdGxlIHNjcmVlbiBiYWNrZ3JvdW5kXG4gICAgdGhpcy5yZXNldFNpbXVsYXRpb25TdGF0ZSgndGl0bGUnKTtcblxuICAgIC8vIEluaXRpYWwgcmVzcG9uc2l2ZSBsYXlvdXQgKyByZXNpemUgc3Vic2NyaXB0aW9uXG4gICAgdGhpcy5hcHBseUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlV29ybGRMYWJlbHMoKTogdm9pZCB7XG4gICAgY29uc3QgbWFrZUJhZGdlID0gKFxuICAgICAgeDogbnVtYmVyLFxuICAgICAgeTogbnVtYmVyLFxuICAgICAgbGFiZWw6IHN0cmluZyxcbiAgICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgICBmb250U2l6ZSA9ICcxM3B4JyxcbiAgICAgIGJvcmRlckNvbG9yID0gMHgyZjQ4NmQsXG4gICAgKSA9PiB7XG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh4LCB5LCBsYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCg4KTtcbiAgICAgIGNvbnN0IHBhZFggPSAxMDtcbiAgICAgIGNvbnN0IHBhZFkgPSA0O1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDcpO1xuICAgICAgYmcuZmlsbFN0eWxlKDB4MDkxMTIwLCAwLjg0KTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdChcbiAgICAgICAgeCAtIHR4dC53aWR0aCAvIDIgLSBwYWRYLFxuICAgICAgICB5IC0gdHh0LmhlaWdodCAvIDIgLSBwYWRZLFxuICAgICAgICB0eHQud2lkdGggKyBwYWRYICogMixcbiAgICAgICAgdHh0LmhlaWdodCArIHBhZFkgKiAyLFxuICAgICAgICA2LFxuICAgICAgKTtcbiAgICAgIGJnLmxpbmVTdHlsZSgxLjIsIGJvcmRlckNvbG9yLCAwLjcpO1xuICAgICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICAgIHggLSB0eHQud2lkdGggLyAyIC0gcGFkWCxcbiAgICAgICAgeSAtIHR4dC5oZWlnaHQgLyAyIC0gcGFkWSxcbiAgICAgICAgdHh0LndpZHRoICsgcGFkWCAqIDIsXG4gICAgICAgIHR4dC5oZWlnaHQgKyBwYWRZICogMixcbiAgICAgICAgNixcbiAgICAgICk7XG4gICAgICB0aGlzLndvcmxkTGFiZWxzLnB1c2goYmcsIHR4dCk7XG4gICAgfTtcblxuICAgIC8vIE9yZ2FuIGxhYmVsc1xuICAgIG1ha2VCYWRnZShMVU5HU19QT1MueCwgNzgsICdMVU5HUyAgXHUyMDIyICBQVUxNT05BUlkgTE9PUCAoTE9BRCBPXHUyMDgyKScsICcjOUFEOEZGJywgJzEzcHgnLCAweDNiOGNmZik7XG4gICAgbWFrZUJhZGdlKFxuICAgICAgTVVTQ0xFU19QT1MueCxcbiAgICAgIDYyMixcbiAgICAgICdFWEVSQ0lTSU5HIE1VU0NMRVMgIFx1MjAyMiAgU1lTVEVNSUMgTE9PUCAoREVMSVZFUiBPXHUyMDgyKScsXG4gICAgICAnI0ZGOUFBRScsXG4gICAgICAnMTNweCcsXG4gICAgICAweGZmMmE0YixcbiAgICApO1xuXG4gICAgLy8gVmVzc2VsIGxhYmVsc1xuICAgIG1ha2VCYWRnZSgxMjYsIDM2OCwgJ1ZFTkEgQ0FWQVxcbihERU9YWSBSRVRVUk4pJywgJyM3QUI0RkYnLCAnMTJweCcsIDB4MWU2YmZmKTtcbiAgICBtYWtlQmFkZ2UoNjQwLCAyMTIsICdQVUxNT05BUllcXG5BUlRFUlknLCAnIzdBQjRGRicsICcxMXB4JywgMHgxZTZiZmYpO1xuICAgIG1ha2VCYWRnZSg5NTYsIDIwNiwgJ1BVTE1PTkFSWVxcblZFSU4nLCAnI0ZGOERBMScsICcxMXB4JywgMHhmZjJhNGIpO1xuICAgIG1ha2VCYWRnZSgxMTUyLCA0NjYsICdBT1JUQVxcbihPWFkgRVhQUkVTUyknLCAnI0ZGOERBMScsICcxMnB4JywgMHhmZjJhNGIpO1xuXG4gICAgLy8gSGVhcnQgY2hhbWJlciBsYWJlbHNcbiAgICBjb25zdCBjaGFtYmVyTGFiZWwgPSAoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZykgPT4ge1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCg2KTtcbiAgICAgIHRoaXMud29ybGRMYWJlbHMucHVzaCh0KTtcbiAgICB9O1xuXG4gICAgY2hhbWJlckxhYmVsKENIQU1CRVJfUE9TLnJhLngsIENIQU1CRVJfUE9TLnJhLnkgLSAyNiwgJ1JJR0hUIEFUUklVTScsICcjOEVDMEZGJyk7XG4gICAgY2hhbWJlckxhYmVsKENIQU1CRVJfUE9TLnJ2LngsIENIQU1CRVJfUE9TLnJ2LnkgKyAzMCwgJ1JJR0hUIFZFTlRSSUNMRScsICcjOEVDMEZGJyk7XG4gICAgY2hhbWJlckxhYmVsKENIQU1CRVJfUE9TLmxhLngsIENIQU1CRVJfUE9TLmxhLnkgLSAyNiwgJ0xFRlQgQVRSSVVNJywgJyNGRkEyQjInKTtcbiAgICBjaGFtYmVyTGFiZWwoQ0hBTUJFUl9QT1MubHYueCwgQ0hBTUJFUl9QT1MubHYueSArIDMwLCAnTEVGVCBWRU5UUklDTEUnLCAnI0ZGQTJCMicpO1xuICAgIGNoYW1iZXJMYWJlbChIRUFSVF9DRU5URVIueCwgSEVBUlRfQ0VOVEVSLnkgKyA2LCAnU0VQVFVNJywgJyM4QUE0QzgnKTtcbiAgICBjaGFtYmVyTGFiZWwoODI2LCA0ODgsICdUSElDSyBNVVNDVUxBUiBXQUxMJywgJyNGRjZCODUnKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVmFsdmVDb250cm9scygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiB0aGlzLmNpcmN1aXQudmFsdmVzKSB7XG4gICAgICBjb25zdCBseCA9IGRlZi54ICsgZGVmLmxhYmVsT2Zmc2V0WDtcbiAgICAgIGNvbnN0IGx5ID0gZGVmLnkgKyBkZWYubGFiZWxPZmZzZXRZO1xuXG4gICAgICBjb25zdCBsYWJlbEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg5KTtcbiAgICAgIGNvbnN0IGtleVByZWZpeCA9IHRoaXMuaXNDb2Fyc2VQb2ludGVyID8gJycgOiBgWyR7ZGVmLmtleUxhYmVsfV0gYDtcbiAgICAgIGNvbnN0IGxhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGx4LCBseSAtIDcsIGAke2tleVByZWZpeH0ke2RlZi5zaG9ydE5hbWV9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6IGRlZi5zaWRlID09PSAnYmx1ZScgPyAnI0JDRTBGRicgOiAnI0ZGQzBDQicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgICBjb25zdCBzdGF0ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChseCwgbHkgKyA4LCAnT1BFTicsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzIyRUU4OCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgICAvLyBHZW5lcm91cyBjbGlja2FibGUgaGl0IGFyZWEgY292ZXJpbmcgdmFsdmUgZ2F0ZVxuICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAgIC56b25lKGRlZi54LCBkZWYueSwgNzYsIDc2KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAgIC5zZXREZXB0aCgxNCk7XG5cbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kRW5naW5lLnVubG9jaygpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQpIHtcbiAgICAgICAgICB0aGlzLnRvZ2dsZVZhbHZlKGRlZi5pZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICAvLyBBbHNvIG1ha2UgdGhlIHZhbHZlIGxhYmVsIGNsaWNrYWJsZVxuICAgICAgY29uc3QgbGFiZWxIaXQgPSB0aGlzLmFkZFxuICAgICAgICAuem9uZShseCwgbHksIDExNCwgMzgpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgICAgLnNldERlcHRoKDE0KTtcbiAgICAgIGxhYmVsSGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZEVuZ2luZS51bmxvY2soKTtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICAgICAgdGhpcy50b2dnbGVWYWx2ZShkZWYuaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgdGhpcy52YWx2ZVZpc3VhbHMuc2V0KGRlZi5pZCwge1xuICAgICAgICBkZWYsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICAgIGxhYmVsQmcsXG4gICAgICAgIGxhYmVsVGV4dCxcbiAgICAgICAgc3RhdGVUZXh0LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzApO1xuICAgIHRoaXMuaHVkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQodGhpcy5odWRHZngpO1xuXG4gICAgdGhpcy5odWRNdXNjbGVMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTVVTQ0xFIE9cdTIwODIgIDg1JScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGRjlBQUUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuaHVkSW50ZWdyaXR5TGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1ZFU1NFTCBJTlRFR1JJVFkgIDEwMCUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjODhDOEZGJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZFdhdmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdXQVZFIDEgXHUyMDIyIFJFU1RJTkcgUFVMU0UnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRTZGMUZGJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuaHVkTzJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdPXHUyMDgyIDAgLyAxMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMyMkVFODgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5odWRTY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NDT1JFIDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkZGRkZGJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZFN0cmVha1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NUUkVBSyB4MCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGRkNDMzMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIHRoaXMuaHVkUnVzaEJhbm5lciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHUyNkExIFNUQU1JTkEgUlVTSCEgMlx1MDBENyBPXHUyMDgyICYgU0NPUkUgXHUyNkExJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI0ZGRTA2NicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMzQTExMjQnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuaHVkUGhhc2VIaW50ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdGSUxMIFBIQVNFOiBPUEVOIDEgJiAzJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzhFQzBGRicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBQdW1wIGJ1dHRvbiAoYm90dG9tIHJpZ2h0IG9mIEVDRyBiYXIpXG4gICAgdGhpcy5wdW1wQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucHVtcEJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPyAnUFVNUCcgOiAnUFVNUCBbU1BBQ0VdJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI0ZGRkZGRicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5wdW1wQnRuWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMTUyLCA0Nik7XG5cbiAgICAvLyBNdXRlIGJ1dHRvbiAodG9wIHJpZ2h0IGNvcm5lcilcbiAgICB0aGlzLm11dGVCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0ZYIE9OJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI0NCRTRGRicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgNzQsIDM0KTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmh1ZE11c2NsZUxhYmVsLFxuICAgICAgdGhpcy5odWRJbnRlZ3JpdHlMYWJlbCxcbiAgICAgIHRoaXMuaHVkV2F2ZVRleHQsXG4gICAgICB0aGlzLmh1ZE8yVGV4dCxcbiAgICAgIHRoaXMuaHVkU2NvcmVUZXh0LFxuICAgICAgdGhpcy5odWRTdHJlYWtUZXh0LFxuICAgICAgdGhpcy5odWRSdXNoQmFubmVyLFxuICAgICAgdGhpcy5odWRQaGFzZUhpbnQsXG4gICAgICB0aGlzLnB1bXBCdG5CZyxcbiAgICAgIHRoaXMucHVtcEJ0blRleHQsXG4gICAgICB0aGlzLnB1bXBCdG5ab25lLFxuICAgICAgdGhpcy5tdXRlQnRuQmcsXG4gICAgICB0aGlzLm11dGVCdG5UZXh0LFxuICAgICAgdGhpcy5tdXRlQnRuWm9uZSxcbiAgICBdKTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTApO1xuICAgIHRoaXMub3ZlcmxheUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKHRoaXMub3ZlcmxheUJnKTtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICAgIHRoaXMucmVidWlsZE92ZXJsYXlDb250ZW50KCk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRPdmVybGF5Q29udGVudCgpOiB2b2lkIHtcbiAgICAvLyBLZWVwIG92ZXJsYXlCZyBhdCBpbmRleCAwIGFuZCBkZXN0cm95IHByZXZpb3VzIGR5bmFtaWMgY2hpbGRyZW5cbiAgICB3aGlsZSAodGhpcy5vdmVybGF5Q29udGFpbmVyLmxlbmd0aCA+IDEpIHtcbiAgICAgIGNvbnN0IGNoaWxkID0gdGhpcy5vdmVybGF5Q29udGFpbmVyLmdldEF0KDEpO1xuICAgICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLnJlbW92ZShjaGlsZCwgdHJ1ZSk7XG4gICAgfVxuICAgIHRoaXMub3ZlcmxheUJnLmNsZWFyKCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IGggPSB0aGlzLnZpZXdIO1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzAwO1xuXG4gICAgLy8gU3VidGxlIGRhcmsgYmx1ZXByaW50IGJhY2tkcm9wIHZlaWwgc28gbGl2ZSBhbmltYXRlZCBkdWFsLWxvb3Agc3RpbGwgc2hpbmVzIHRocm91Z2hcbiAgICB0aGlzLm92ZXJsYXlCZy5maWxsU3R5bGUoMHgwNjBiMTYsIDAuNjIpO1xuICAgIHRoaXMub3ZlcmxheUJnLmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4odyAtIDM2LCBjb21wYWN0ID8gNTgwIDogNjIwKTtcbiAgICBjb25zdCBwYW5lbEggPSBNYXRoLm1pbihoIC0gMzIsIGNvbXBhY3QgPyAzMjAgOiA0MTApO1xuICAgIGNvbnN0IHB4ID0gY3ggLSBwYW5lbFcgLyAyO1xuICAgIGNvbnN0IHB5ID0gY3kgLSBwYW5lbEggLyAyO1xuXG4gICAgdGhpcy5vdmVybGF5QmcuZmlsbFN0eWxlKDB4MGMxNjI4LCAwLjk0KTtcbiAgICB0aGlzLm92ZXJsYXlCZy5maWxsUm91bmRlZFJlY3QocHgsIHB5LCBwYW5lbFcsIHBhbmVsSCwgMTYpO1xuICAgIHRoaXMub3ZlcmxheUJnLmxpbmVTdHlsZSgyLjUsIHRoaXMuc2NyZWVuID09PSAndmljdG9yeScgPyBDT0xPUl9FTUVSQUxEIDogQ09MT1JfU0NBUkxFVCwgMC45KTtcbiAgICB0aGlzLm92ZXJsYXlCZy5zdHJva2VSb3VuZGVkUmVjdChweCwgcHksIHBhbmVsVywgcGFuZWxILCAxNik7XG5cbiAgICAvLyBJbm5lciBhY2NlbnQgdG9wIGJhclxuICAgIHRoaXMub3ZlcmxheUJnLmZpbGxTdHlsZShDT0xPUl9DT0JBTFQsIDAuOSk7XG4gICAgdGhpcy5vdmVybGF5QmcuZmlsbFJlY3QocHggKyAyMCwgcHkgKyAxMiwgKHBhbmVsVyAtIDQwKSAvIDIgLSA0LCA0KTtcbiAgICB0aGlzLm92ZXJsYXlCZy5maWxsU3R5bGUoQ09MT1JfU0NBUkxFVCwgMC45KTtcbiAgICB0aGlzLm92ZXJsYXlCZy5maWxsUmVjdChjeCArIDQsIHB5ICsgMTIsIChwYW5lbFcgLSA0MCkgLyAyIC0gNCwgNCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIHB5ICsgKGNvbXBhY3QgPyA0NiA6IDYyKSwgJ0hFQVJUQkVBVCBFWFBSRVNTJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzMwcHgnIDogJzQycHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI0ZGRkZGRicsXG4gICAgICAgICAgc3Ryb2tlOiAnI0ZGMkE0QicsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAyLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IHN1YnRpdGxlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIHB5ICsgKGNvbXBhY3QgPyA3NiA6IDEwMiksICdDSVJDVUxBVE9SWSBTWVNURU0gRFVBTC1MT09QIERJU1BBVENIJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzhFQzBGRicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgY29udHJvbFRpcCA9IHRoaXMuaXNDb2Fyc2VQb2ludGVyXG4gICAgICAgID8gJ1x1MjAyMiBUYXAgdGhlIDQgSGVhcnQgVmFsdmVzIHRvIG9wZW4vY2xvc2UgJiB0YXAgUFVNUCBvbiB0aGUgTFVCLURVQiBiZWF0J1xuICAgICAgICA6ICdcdTIwMjIgQ2xpY2sgVmFsdmVzIChvciAxLTQgLyBRLVctRS1SKSAmIHByZXNzIFNQQUNFIHRvIFBVTVAgb24gdGhlIExVQi1EVUIgYmVhdCc7XG5cbiAgICAgIGNvbnN0IGJvZHlMaW5lcyA9IFtcbiAgICAgICAgJ1x1MjAyMiBSb3V0ZSBCbHVlIERlb3h5Z2VuYXRlZCBSQkNzOiBSaWdodCBIZWFydCBcdTIxOTIgTHVuZ3MgKGxvYWQgT1x1MjA4MiBcdTIxOTIgU2NhcmxldCEpJyxcbiAgICAgICAgJ1x1MjAyMiBMYXVuY2ggU2NhcmxldCBSQkNzOiBMZWZ0IEhlYXJ0IFx1MjE5MiBFeGVyY2lzaW5nIE11c2NsZXMgdG8gZGVsaXZlciBPXHUyMDgyJyxcbiAgICAgICAgY29udHJvbFRpcCxcbiAgICAgICAgJ1x1MjAyMiBDbGVhciB5ZWxsb3cgUGxhcXVlLCBkZWZsZWN0IHNwaWt5IFBsYXRlbGV0cyAmIGdyYWIgZW1lcmFsZCBHbHVjb3NlIScsXG4gICAgICBdLmpvaW4oJ1xcbicpO1xuXG4gICAgICBjb25zdCBpbnN0cnVjdGlvbnMgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCwgcHkgKyAoY29tcGFjdCA/IDE1NCA6IDIwNCksIGJvZHlMaW5lcywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI0RDRUJGRicsXG4gICAgICAgICAgYWxpZ246ICdsZWZ0JyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogY29tcGFjdCA/IDYgOiAxMCxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogcGFuZWxXIC0gNTYgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBidG5XID0gMjQwO1xuICAgICAgY29uc3QgYnRuSCA9IDUyO1xuICAgICAgY29uc3QgYnRuWSA9IHB5ICsgcGFuZWxIIC0gKGNvbXBhY3QgPyA0OCA6IDY0KTtcblxuICAgICAgY29uc3QgYnRuR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGRyYXdCdG4gPSAoaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgICAgYnRuR2Z4LmNsZWFyKCk7XG4gICAgICAgIGJ0bkdmeC5maWxsU3R5bGUoaG92ZXIgPyAweGZmNDY2NCA6IENPTE9SX1NDQVJMRVQsIDEpO1xuICAgICAgICBidG5HZnguZmlsbFJvdW5kZWRSZWN0KGN4IC0gYnRuVyAvIDIsIGJ0blkgLSBidG5IIC8gMiwgYnRuVywgYnRuSCwgMTApO1xuICAgICAgICBidG5HZngubGluZVN0eWxlKDIsIDB4ZmZmZmZmLCAwLjg1KTtcbiAgICAgICAgYnRuR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gYnRuVyAvIDIsIGJ0blkgLSBidG5IIC8gMiwgYnRuVywgYnRuSCwgMTApO1xuICAgICAgfTtcbiAgICAgIGRyYXdCdG4oZmFsc2UpO1xuXG4gICAgICBjb25zdCBidG5UeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCwgYnRuWSwgJ1NUQVJUIERJU1BBVENIJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjRkZGRkZGJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBidG5ab25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUoY3gsIGJ0blksIGJ0blcsIGJ0bkgpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBidG5ab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXdCdG4odHJ1ZSkpO1xuICAgICAgYnRuWm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdCdG4oZmFsc2UpKTtcbiAgICAgIGJ0blpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kRW5naW5lLnVubG9jaygpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQoW3RpdGxlLCBzdWJ0aXRsZSwgaW5zdHJ1Y3Rpb25zLCBidG5HZngsIGJ0blR4dCwgYnRuWm9uZV0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBpc1dpbiA9IHRoaXMuc2NyZWVuID09PSAndmljdG9yeSc7XG4gICAgICBjb25zdCBoZWFkaW5nID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoXG4gICAgICAgICAgY3gsXG4gICAgICAgICAgcHkgKyAoY29tcGFjdCA/IDQ4IDogNjYpLFxuICAgICAgICAgIGlzV2luID8gJ0NJUkNVSVQgQ09NUExFVEUhJyA6ICdDSVJDVUxBVElPTiBIQUxURUQnLFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMzBweCcgOiAnMzhweCcsXG4gICAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICAgIGNvbG9yOiBpc1dpbiA/ICcjMjJFRTg4JyA6ICcjRkY1QTczJyxcbiAgICAgICAgICB9LFxuICAgICAgICApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgcmVhc29uID0gaXNXaW5cbiAgICAgICAgPyAnUGVhayBNYXJhdGhvbiBPXHUyMDgyIGRlbWFuZCBtZXQgd2l0aCB6ZXJvIGJsb29kIG1peGluZyEnXG4gICAgICAgIDogdGhpcy5tdXNjbGVPMiA8PSAwXG4gICAgICAgICAgPyAnTXVzY2xlIG94eWdlbiBkcm9wcGVkIHRvIDAlIChIeXBveGlhKS4nXG4gICAgICAgICAgOiAnRXhjZXNzaXZlIHByZXNzdXJlIGRhbWFnZWQgdmVzc2VsIGludGVncml0eS4nO1xuXG4gICAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCwgcHkgKyAoY29tcGFjdCA/IDgyIDogMTA4KSwgcmVhc29uLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjQzhEREY3JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBhY2N1cmFjeSA9XG4gICAgICAgIHRoaXMudG90YWxQdW1wcyA+IDAgPyBNYXRoLnJvdW5kKCh0aGlzLnBlcmZlY3RQdW1wcyAvIHRoaXMudG90YWxQdW1wcykgKiAxMDApIDogMTAwO1xuICAgICAgY29uc3Qgc3RhdHNTdHIgPSBbXG4gICAgICAgIGBGSU5BTCBTQ09SRTogICR7dGhpcy5zY29yZX0gICAgKEJFU1Q6ICR7dGhpcy5zYXZlRGF0YS5oaWdoU2NvcmV9KWAsXG4gICAgICAgIGBPXHUyMDgyIERFTElWRVJFRDogICR7dGhpcy5vMkRlbGl2ZXJlZH0gICAgXHUyMDIyICAgIFdBVkUgUkVBQ0hFRDogICR7dGhpcy53YXZlSW5kZXggKyAxfSAvICR7V0FWRVMubGVuZ3RofWAsXG4gICAgICAgIGBCRVNUIFNUUkVBSzogIHgke3RoaXMuYmVzdFJ1blN0cmVha30gICAgXHUyMDIyICAgIFBVTVAgU1lOQzogICR7YWNjdXJhY3l9JWAsXG4gICAgICBdLmpvaW4oJ1xcbicpO1xuXG4gICAgICBjb25zdCBzdGF0cyA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4LCBweSArIChjb21wYWN0ID8gMTU2IDogMjAwKSwgc3RhdHNTdHIsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNGRkZGRkYnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogY29tcGFjdCA/IDggOiAxMixcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBidG5XID0gMjQwO1xuICAgICAgY29uc3QgYnRuSCA9IDUyO1xuICAgICAgY29uc3QgYnRuWSA9IHB5ICsgcGFuZWxIIC0gKGNvbXBhY3QgPyA0OCA6IDY0KTtcblxuICAgICAgY29uc3QgYnRuR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGRyYXdCdG4gPSAoaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgICAgYnRuR2Z4LmNsZWFyKCk7XG4gICAgICAgIGJ0bkdmeC5maWxsU3R5bGUoaG92ZXIgPyAweDNiODZmZiA6IENPTE9SX0NPQkFMVCwgMSk7XG4gICAgICAgIGJ0bkdmeC5maWxsUm91bmRlZFJlY3QoY3ggLSBidG5XIC8gMiwgYnRuWSAtIGJ0bkggLyAyLCBidG5XLCBidG5ILCAxMCk7XG4gICAgICAgIGJ0bkdmeC5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIDAuODUpO1xuICAgICAgICBidG5HZnguc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBidG5XIC8gMiwgYnRuWSAtIGJ0bkggLyAyLCBidG5XLCBidG5ILCAxMCk7XG4gICAgICB9O1xuICAgICAgZHJhd0J0bihmYWxzZSk7XG5cbiAgICAgIGNvbnN0IGJ0blR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4LCBidG5ZLCAnRElTUEFUQ0ggQUdBSU4nLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNGRkZGRkYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IGJ0blpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAuem9uZShjeCwgYnRuWSwgYnRuVywgYnRuSClcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGJ0blpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gZHJhd0J0bih0cnVlKSk7XG4gICAgICBidG5ab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gZHJhd0J0bihmYWxzZSkpO1xuICAgICAgYnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmRFbmdpbmUudW5sb2NrKCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChbaGVhZGluZywgc3ViLCBzdGF0cywgYnRuR2Z4LCBidG5UeHQsIGJ0blpvbmVdKTtcbiAgICB9XG5cbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoa2IpIHtcbiAgICAgIGtiLm9uKCdrZXlkb3duJywgKGV2ZW50OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICAgIHRoaXMuc291bmRFbmdpbmUudW5sb2NrKCk7XG4gICAgICAgIGNvbnN0IGNvZGUgPSBldmVudC5jb2RlO1xuXG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoY29kZSA9PT0gJ1NwYWNlJyB8fCBjb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICAgIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKCh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSAmJiAoY29kZSA9PT0gJ1NwYWNlJyB8fCBjb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICAgIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcblxuICAgICAgICBpZiAoY29kZSA9PT0gJ0RpZ2l0MScgfHwgY29kZSA9PT0gJ0tleVEnKSB0aGlzLnRvZ2dsZVZhbHZlKCd0cmljdXNwaWQnKTtcbiAgICAgICAgZWxzZSBpZiAoY29kZSA9PT0gJ0RpZ2l0MicgfHwgY29kZSA9PT0gJ0tleVcnKSB0aGlzLnRvZ2dsZVZhbHZlKCdwdWxtb25hcnknKTtcbiAgICAgICAgZWxzZSBpZiAoY29kZSA9PT0gJ0RpZ2l0MycgfHwgY29kZSA9PT0gJ0tleUUnKSB0aGlzLnRvZ2dsZVZhbHZlKCdtaXRyYWwnKTtcbiAgICAgICAgZWxzZSBpZiAoY29kZSA9PT0gJ0RpZ2l0NCcgfHwgY29kZSA9PT0gJ0tleVInKSB0aGlzLnRvZ2dsZVZhbHZlKCdhb3J0aWMnKTtcbiAgICAgICAgZWxzZSBpZiAoY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICAgIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyUHVtcCgpO1xuICAgICAgICB9IGVsc2UgaWYgKGNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICAgIHRoaXMudG9nZ2xlTXV0ZSgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBFeGFjdCBzY3JlZW4tc3BhY2UgcG9pbnRlciBoYW5kbGluZyBmb3Igb3ZlcmxheXMgYW5kIEhVRCBjb250cm9scyBhY3Jvc3MgYWxsIHpvb20gbGV2ZWxzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuc291bmRFbmdpbmUudW5sb2NrKCk7XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IHB4ID0gcG9pbnRlci54O1xuICAgICAgY29uc3QgcHkgPSBwb2ludGVyLnk7XG5cbiAgICAgIGNvbnN0IHB6ID0gdGhpcy5wdW1wQnRuWm9uZTtcbiAgICAgIGlmIChcbiAgICAgICAgTWF0aC5hYnMocHggLSBwei54KSA8PSBwei53aWR0aCAvIDIgKyA4ICYmXG4gICAgICAgIE1hdGguYWJzKHB5IC0gcHoueSkgPD0gcHouaGVpZ2h0IC8gMiArIDhcbiAgICAgICkge1xuICAgICAgICB0aGlzLnRyaWdnZXJQdW1wKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgbXogPSB0aGlzLm11dGVCdG5ab25lO1xuICAgICAgaWYgKFxuICAgICAgICBNYXRoLmFicyhweCAtIG16LngpIDw9IG16LndpZHRoIC8gMiArIDggJiZcbiAgICAgICAgTWF0aC5hYnMocHkgLSBtei55KSA8PSBtei5oZWlnaHQgLyAyICsgOFxuICAgICAgKSB7XG4gICAgICAgIHRoaXMudG9nZ2xlTXV0ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSBNYXRoLm1heCgzMjAsIHdpZHRoKTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoMjQwLCBoZWlnaHQpO1xuXG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMudmlld1cgPCA5MDAgfHwgdGhpcy52aWV3SCA8IDQ2MDtcbiAgICBjb25zdCB0b3BCYXJIID0gY29tcGFjdCA/IDQ4IDogNTQ7XG4gICAgY29uc3QgYm90QmFySCA9IGNvbXBhY3QgPyA1OCA6IDY2O1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE2MCwgdGhpcy52aWV3SCAtIHRvcEJhckggLSBib3RCYXJIKTtcblxuICAgIC8vIFNjaGVtYXRpYyBhY3RpdmUgdmVydGljYWwgYm91bmRzIHNwYW4gcm91Z2hseSB5ID0gNjIuLjY0MCAoNTc4cHggdGFsbClcbiAgICBjb25zdCBzY2hlbWF0aWNXID0gMTIzMDtcbiAgICBjb25zdCBzY2hlbWF0aWNIID0gNTg0O1xuICAgIGNvbnN0IHpvb20gPSBNYXRoLm1pbih0aGlzLnZpZXdXIC8gc2NoZW1hdGljVywgYXZhaWxIIC8gc2NoZW1hdGljSCk7XG5cbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBjYW0uc2V0Wm9vbSh6b29tKTtcbiAgICAvLyBTaGlmdCBjYW1lcmEgY2VudGVyIHNsaWdodGx5IHNvIHRoZSBzY2hlbWF0aWMgY2VudGVycyBjbGVhbmx5IGluIHRoZSBiYW5kIGJldHdlZW4gdG9wQmFySCBhbmQgYm90QmFySFxuICAgIGNvbnN0IGJhbmRDZW50ZXJTY3JlZW5ZID0gdG9wQmFySCArIGF2YWlsSCAvIDI7XG4gICAgY29uc3Qgc2NyZWVuT2Zmc2V0WSA9IChiYW5kQ2VudGVyU2NyZWVuWSAtIHRoaXMudmlld0ggLyAyKSAvIHpvb207XG4gICAgY2FtLmNlbnRlck9uKFdPUkxEX1cgLyAyLCAzNTIgLSBzY3JlZW5PZmZzZXRZKTtcblxuICAgIC8vIExvY2sgc2Nyb2xsRmFjdG9yKDApIEhVRCBhbmQgb3ZlcmxheSBjb250YWluZXJzIHRvIGNyaXNwIDE6MSBzY3JlZW4gY29vcmRpbmF0ZXMgKDAsMCkuLih2aWV3Vyx2aWV3SClcbiAgICBjb25zdCBpbnZab29tID0gMSAvIHpvb207XG4gICAgY29uc3QgdWlPcmlnaW5YID0gdGhpcy52aWV3VyAvIDIgLSAodGhpcy52aWV3VyAvIDIpICogaW52Wm9vbTtcbiAgICBjb25zdCB1aU9yaWdpblkgPSB0aGlzLnZpZXdIIC8gMiAtICh0aGlzLnZpZXdIIC8gMikgKiBpbnZab29tO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFBvc2l0aW9uKHVpT3JpZ2luWCwgdWlPcmlnaW5ZKS5zZXRTY2FsZShpbnZab29tKTtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuc2V0UG9zaXRpb24odWlPcmlnaW5YLCB1aU9yaWdpblkpLnNldFNjYWxlKGludlpvb20pO1xuXG4gICAgdGhpcy5sYXlvdXRIdWQoKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5yZWJ1aWxkT3ZlcmxheUNvbnRlbnQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxheW91dEh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy52aWV3VztcbiAgICBjb25zdCBoID0gdGhpcy52aWV3SDtcbiAgICBjb25zdCBjb21wYWN0ID0gdyA8IDkwMCB8fCBoIDwgNDYwO1xuICAgIGNvbnN0IGxlZnRTYWZlID0gdGhpcy5pc0NvYXJzZVBvaW50ZXIgfHwgY29tcGFjdCA/IDUyIDogMTY7XG4gICAgY29uc3QgcmlnaHRTYWZlID0gMTY7XG4gICAgY29uc3QgdG9wQmFySCA9IGNvbXBhY3QgPyA0OCA6IDU0O1xuXG4gICAgLy8gVG9wIEhVRCBwb3NpdGlvbnNcbiAgICBjb25zdCBiYXJXID0gY29tcGFjdCA/IE1hdGgubWluKDEzMCwgKHcgLSAzNDApIC8gMikgOiAxNjU7XG4gICAgY29uc3QgbXVzY2xlWCA9IGxlZnRTYWZlICsgNjtcbiAgICBjb25zdCBpbnRlZ1ggPSBtdXNjbGVYICsgTWF0aC5tYXgoMTE1LCBiYXJXKSArIChjb21wYWN0ID8gMTggOiAyOCk7XG5cbiAgICB0aGlzLmh1ZE11c2NsZUxhYmVsLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcpO1xuICAgIHRoaXMuaHVkTXVzY2xlTGFiZWwuc2V0UG9zaXRpb24obXVzY2xlWCwgMTUpO1xuXG4gICAgdGhpcy5odWRJbnRlZ3JpdHlMYWJlbC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLmh1ZEludGVncml0eUxhYmVsLnNldFBvc2l0aW9uKGludGVnWCwgMTUpO1xuXG4gICAgLy8gQ2VudGVyIFdhdmUgLyBPMiByZWFkb3V0XG4gICAgY29uc3QgY2VudGVyWCA9IHcgKiAwLjU0O1xuICAgIHRoaXMuaHVkV2F2ZVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG4gICAgdGhpcy5odWRXYXZlVGV4dC5zZXRQb3NpdGlvbihjZW50ZXJYLCAxNSk7XG4gICAgdGhpcy5odWRPMlRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG4gICAgdGhpcy5odWRPMlRleHQuc2V0UG9zaXRpb24oY2VudGVyWCwgMzQpO1xuXG4gICAgLy8gTXV0ZSBidXR0b24gdG9wIHJpZ2h0XG4gICAgY29uc3QgbXV0ZVcgPSA2ODtcbiAgICBjb25zdCBtdXRlSCA9IDMwO1xuICAgIGNvbnN0IG11dGVYID0gdyAtIHJpZ2h0U2FmZSAtIG11dGVXIC8gMjtcbiAgICBjb25zdCBtdXRlWSA9IHRvcEJhckggLyAyO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0UG9zaXRpb24obXV0ZVgsIG11dGVZKTtcbiAgICB0aGlzLm11dGVCdG5ab25lLnNldFBvc2l0aW9uKG11dGVYLCBtdXRlWSkuc2V0U2l6ZShtdXRlVywgbXV0ZUgpO1xuXG4gICAgLy8gU2NvcmUgJiBTdHJlYWsgbGVmdCBvZiBtdXRlIGJ1dHRvblxuICAgIGNvbnN0IHNjb3JlUmlnaHQgPSBtdXRlWCAtIG11dGVXIC8gMiAtIDE0O1xuICAgIHRoaXMuaHVkU2NvcmVUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcpO1xuICAgIHRoaXMuaHVkU2NvcmVUZXh0LnNldFBvc2l0aW9uKHNjb3JlUmlnaHQsIDE2KTtcbiAgICB0aGlzLmh1ZFN0cmVha1RleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4Jyk7XG4gICAgdGhpcy5odWRTdHJlYWtUZXh0LnNldFBvc2l0aW9uKHNjb3JlUmlnaHQsIDM1KTtcblxuICAgIC8vIFN0YW1pbmEgcnVzaCBiYW5uZXIganVzdCBiZWxvdyB0b3AgYmFyXG4gICAgdGhpcy5odWRSdXNoQmFubmVyLnNldFBvc2l0aW9uKHcgLyAyLCB0b3BCYXJIICsgMTgpO1xuXG4gICAgLy8gQm90dG9tIEVDRyBiYXIgKyBQdW1wIGJ1dHRvblxuICAgIGNvbnN0IGJvdEggPSBjb21wYWN0ID8gNTIgOiA2MDtcbiAgICBjb25zdCBib3RZID0gaCAtIGJvdEggLyAyIC0gODtcbiAgICBjb25zdCBwdW1wVyA9IGNvbXBhY3QgPyAxMTYgOiAxNTQ7XG4gICAgY29uc3QgcHVtcEggPSBjb21wYWN0ID8gNDQgOiA0NjtcbiAgICBjb25zdCBwdW1wWCA9IE1hdGgubWluKHcgLSByaWdodFNhZmUgLSBwdW1wVyAvIDIsIHcgLyAyICsgKGNvbXBhY3QgPyAxNzAgOiAyMzApKTtcblxuICAgIHRoaXMucHVtcEJ0blRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNHB4JyA6ICcxNXB4Jyk7XG4gICAgdGhpcy5wdW1wQnRuVGV4dC5zZXRQb3NpdGlvbihwdW1wWCwgYm90WSk7XG4gICAgdGhpcy5wdW1wQnRuWm9uZS5zZXRQb3NpdGlvbihwdW1wWCwgYm90WSkuc2V0U2l6ZShwdW1wVywgcHVtcEgpO1xuXG4gICAgY29uc3QgZWNnQ2VudGVyWCA9IHB1bXBYIC0gcHVtcFcgLyAyIC0gKGNvbXBhY3QgPyAxMTggOiAxNTgpO1xuICAgIHRoaXMuaHVkUGhhc2VIaW50LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuICAgIHRoaXMuaHVkUGhhc2VIaW50LnNldFBvc2l0aW9uKGVjZ0NlbnRlclgsIGJvdFkgLSAxNCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMucmVzZXRTaW11bGF0aW9uU3RhdGUoJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnJlYnVpbGRPdmVybGF5Q29udGVudCgpO1xuICAgIHRoaXMuc291bmRFbmdpbmUucGxheVdhdmVVcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckFsbER5bmFtaWNFbnRpdGllcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jZWxscykge1xuICAgICAgYy5zcHJpdGU/LmRlc3Ryb3koKTtcbiAgICAgIGMuc2hpZWxkUmluZz8uZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmNlbGxzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wbGFxdWVzKSB7XG4gICAgICBwLnNwcml0ZT8uZGVzdHJveSgpO1xuICAgICAgcC5yaW5nPy5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMucGxhcXVlcyA9IFtdO1xuXG4gICAgZm9yIChjb25zdCBwbCBvZiB0aGlzLnBsYXRlbGV0cykge1xuICAgICAgcGwuc3ByaXRlPy5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMucGxhdGVsZXRzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGcgb2YgdGhpcy5nbHVjb3Nlcykge1xuICAgICAgZy5zcHJpdGU/LmRlc3Ryb3koKTtcbiAgICAgIGcuaGFsbz8uZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmdsdWNvc2VzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGZ0IG9mIHRoaXMuZmxvYXRpbmdUZXh0cykge1xuICAgICAgZnQudGV4dC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuZmxvYXRpbmdUZXh0cyA9IFtdO1xuXG4gICAgdGhpcy5zcGFzbXMgPSBbXTtcbiAgICB0aGlzLnB1bHNlUmluZ3MgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRTaW11bGF0aW9uU3RhdGUodGFyZ2V0U2NyZWVuOiBHYW1lU2NyZWVuKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckFsbER5bmFtaWNFbnRpdGllcygpO1xuXG4gICAgdGhpcy5zY3JlZW4gPSB0YXJnZXRTY3JlZW47XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLm8yRGVsaXZlcmVkID0gMDtcbiAgICB0aGlzLndhdmVJbmRleCA9IDA7XG4gICAgdGhpcy5tdXNjbGVPMiA9IDg1O1xuICAgIHRoaXMuaGVhcnRJbnRlZ3JpdHkgPSAxMDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYmVzdFJ1blN0cmVhayA9IDA7XG4gICAgdGhpcy5wZXJmZWN0UHVtcHMgPSAwO1xuICAgIHRoaXMudG90YWxQdW1wcyA9IDA7XG4gICAgdGhpcy5zdGFtaW5hUnVzaCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhbWluYVJ1c2hUaW1lciA9IDA7XG4gICAgdGhpcy5zdGFtaW5hUnVzaENvb2xkb3duID0gMTY7XG4gICAgdGhpcy5jb2F0VGllciA9IDA7XG5cbiAgICB0aGlzLmJlYXRQaGFzZSA9IDA7XG4gICAgdGhpcy5oZWFydFBoYXNlID0gJ2RpYXN0b2xlJztcbiAgICB0aGlzLmx1YlBsYXllZFRoaXNDeWNsZSA9IGZhbHNlO1xuICAgIHRoaXMuZHViUGxheWVkVGhpc0N5Y2xlID0gZmFsc2U7XG4gICAgdGhpcy5wdW1wUHVsc2VBbmltID0gMDtcbiAgICB0aGlzLnB1bXBDb29sZG93biA9IDA7XG4gICAgdGhpcy5wcmVzc3VyZUZsYXNoID0gMDtcblxuICAgIHRoaXMudmFsdmVzT3BlbiA9IHtcbiAgICAgIHRyaWN1c3BpZDogdHJ1ZSxcbiAgICAgIHB1bG1vbmFyeTogZmFsc2UsXG4gICAgICBtaXRyYWw6IHRydWUsXG4gICAgICBhb3J0aWM6IGZhbHNlLFxuICAgIH07XG5cbiAgICB0aGlzLmNlbGxTcGF3blRpbWVyID0gMC42O1xuICAgIHRoaXMucGxhcXVlVGltZXIgPSA3LjU7XG4gICAgdGhpcy5wbGF0ZWxldFRpbWVyID0gMTEuMDtcbiAgICB0aGlzLnNwYXNtVGltZXIgPSAxNS4wO1xuICAgIHRoaXMuZ2x1Y29zZVRpbWVyID0gNi41O1xuICAgIHRoaXMuYmFja2Zsb3dDaGVja1RpbWVyID0gMDtcbiAgICB0aGlzLm92ZXJwcmVzc3VyZUNoZWNrVGltZXIgPSAwO1xuXG4gICAgLy8gU2VlZCBpbml0aWFsIFJCQyBjb3VyaWVycyBhcm91bmQgdGhlIGR1YWwtbG9vcCBzbyBnYW1lcGxheSBzdGFydHMgbGl2ZWx5IGltbWVkaWF0ZWx5XG4gICAgY29uc3QgaW5pdGlhbFBvc2l0aW9ucyA9IFswLjA2LCAwLjE2LCAwLjI3LCAwLjQyLCAwLjU2LCAwLjcyLCAwLjg2XTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgaW5pdGlhbFBvc2l0aW9ucykge1xuICAgICAgdGhpcy5zcGF3blJCQyhzKTtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRWaXNpYmxlKHRhcmdldFNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25SQkMocyA9IDAuMDQpOiB2b2lkIHtcbiAgICBjb25zdCBzYW1wbGUgPSB0aGlzLmNpcmN1aXQuc2FtcGxlQXQocyk7XG4gICAgY29uc3Qgb3h5Z2VuYXRlZCA9IHNhbXBsZS5veHlnZW5hdGVkO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2Uoc2FtcGxlLngsIHNhbXBsZS55LCBveHlnZW5hdGVkID8gJ3JiY19veHknIDogJ3JiY19kZW94eScpXG4gICAgICAuc2V0RGVwdGgoMTEpXG4gICAgICAuc2V0U2NhbGUoMC4xMyk7XG5cbiAgICBjb25zdCBzaGllbGRSaW5nID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoc2FtcGxlLngsIHNhbXBsZS55LCAxOSwgMHgwMDAwMDAsIDApXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMi4yLCBDT0xPUl9HT0xELCAwLjkpXG4gICAgICAuc2V0RGVwdGgoMTIpXG4gICAgICAuc2V0VmlzaWJsZSh0aGlzLmNvYXRUaWVyID4gMCk7XG5cbiAgICBjb25zdCBjZWxsOiBSQkNFbnRpdHkgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0RW50aXR5SWQrKyxcbiAgICAgIHMsXG4gICAgICBzcGVlZDogMC4wNTgsXG4gICAgICBiYXNlU3BlZWQ6IDAuMDU2ICsgKHRoaXMuY2VsbHMubGVuZ3RoICUgMykgKiAwLjAwNCxcbiAgICAgIG94eWdlbmF0ZWQsXG4gICAgICBmYXRpZ3VlOiAwLFxuICAgICAgYm9vc3RUaW1lcjogMCxcbiAgICAgIHNoaWVsZGVkOiB0aGlzLmNvYXRUaWVyID4gMCxcbiAgICAgIHF1ZXVlZEF0OiBudWxsLFxuICAgICAgYmFja2Zsb3dUaW1lcjogMCxcbiAgICAgIHRyYWlsOiBbXSxcbiAgICAgIHNwcml0ZSxcbiAgICAgIHNoaWVsZFJpbmcsXG4gICAgfTtcbiAgICB0aGlzLmNlbGxzLnB1c2goY2VsbCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGxhcXVlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBsYXF1ZXMubGVuZ3RoID49IDMpIHJldHVybjtcbiAgICAvLyBQaWNrIGNsZWFyIHZlc3NlbCBzZWdtZW50cyAoVmVuYSBDYXZhLCBQdWxtb25hcnkgQXJ0ZXJ5LCBQdWxtb25hcnkgVmVpbiwgb3IgQW9ydGEpXG4gICAgY29uc3QgY2FuZGlkYXRlUyA9IFswLjA4LCAwLjE0LCAwLjM3LCAwLjU1LCAwLjc4LCAwLjg1XTtcbiAgICBjb25zdCBzID0gY2FuZGlkYXRlU1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBjYW5kaWRhdGVTLmxlbmd0aCldO1xuICAgIC8vIEF2b2lkIG92ZXJsYXBwaW5nIGV4aXN0aW5nIHBsYXF1ZVxuICAgIGlmICh0aGlzLnBsYXF1ZXMuc29tZSgocCkgPT4gTWF0aC5hYnMod3JhcHBlZERlbHRhKHAucywgcykpIDwgMC4wNikpIHJldHVybjtcblxuICAgIGNvbnN0IHB0ID0gdGhpcy5jaXJjdWl0LnNhbXBsZUF0KHMpO1xuICAgIGNvbnN0IG1heEhwID0gdGhpcy53YXZlSW5kZXggPj0gMiA/IDIgOiAxO1xuXG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKHB0LngsIHB0LnksIDI2LCAweGZmY2MzMywgMC4xNilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGZmY2MzMywgMC45KVxuICAgICAgLnNldERlcHRoKDkpO1xuXG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShwdC54LCBwdC55LCAncGxhcXVlX2Nsb3QnKVxuICAgICAgLnNldFNjYWxlKDAuMTgpXG4gICAgICAuc2V0RGVwdGgoMTIpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgY29uc3QgcGxhcXVlOiBQbGFxdWVPYnN0YWNsZSA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRFbnRpdHlJZCsrLFxuICAgICAgcyxcbiAgICAgIHg6IHB0LngsXG4gICAgICB5OiBwdC55LFxuICAgICAgaHA6IG1heEhwLFxuICAgICAgbWF4SHAsXG4gICAgICBzcHJpdGUsXG4gICAgICByaW5nLFxuICAgIH07XG5cbiAgICBzcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZEVuZ2luZS51bmxvY2soKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICB0aGlzLmhpdFBsYXF1ZShwbGFxdWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5wbGFxdWVzLnB1c2gocGxhcXVlKTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHB0LngsIHB0LnkgLSAyNiwgJ1BMQVFVRSEgVEFQIFRPIENMRUFSJywgJyNGRkNDMzMnKTtcbiAgfVxuXG4gIHByaXZhdGUgaGl0UGxhcXVlKHBsYXF1ZTogUGxhcXVlT2JzdGFjbGUpOiB2b2lkIHtcbiAgICBwbGFxdWUuaHAgLT0gMTtcbiAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXlQbGFxdWVDbGVhcigpO1xuICAgIHRoaXMucHVsc2VSaW5ncy5wdXNoKHtcbiAgICAgIHg6IHBsYXF1ZS54LFxuICAgICAgeTogcGxhcXVlLnksXG4gICAgICByYWRpdXM6IDE0LFxuICAgICAgbWF4UmFkaXVzOiA0NixcbiAgICAgIGNvbG9yOiBDT0xPUl9HT0xELFxuICAgICAgYWxwaGE6IDAuOSxcbiAgICAgIGxpbmVXaWR0aDogMyxcbiAgICB9KTtcblxuICAgIGlmIChwbGFxdWUuaHAgPD0gMCkge1xuICAgICAgcGxhcXVlLnNwcml0ZT8uZGVzdHJveSgpO1xuICAgICAgcGxhcXVlLnJpbmc/LmRlc3Ryb3koKTtcbiAgICAgIHRoaXMucGxhcXVlcyA9IHRoaXMucGxhcXVlcy5maWx0ZXIoKHApID0+IHAuaWQgIT09IHBsYXF1ZS5pZCk7XG4gICAgICB0aGlzLnNjb3JlICs9IDQwO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChwbGFxdWUueCwgcGxhcXVlLnkgLSAxOCwgJys0MCBDTEVBUkVEIScsICcjMjJFRTg4Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHBsYXF1ZS5zcHJpdGU/LnNldFNjYWxlKDAuMTMpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChwbGFxdWUueCwgcGxhcXVlLnkgLSAxOCwgJ1RBUCBBR0FJTiEnLCAnI0ZGQ0MzMycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25QbGF0ZWxldCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wbGF0ZWxldHMubGVuZ3RoID49IDIpIHJldHVybjtcbiAgICBjb25zdCBjYW5kaWRhdGVTID0gWzAuMTEsIDAuMzgsIDAuNTYsIDAuODFdO1xuICAgIGNvbnN0IHMgPSBjYW5kaWRhdGVTW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGNhbmRpZGF0ZVMubGVuZ3RoKV07XG4gICAgY29uc3QgcHQgPSB0aGlzLmNpcmN1aXQuc2FtcGxlQXQocyk7XG5cbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHB0LngsIHB0LnksICdwbGF0ZWxldCcpXG4gICAgICAuc2V0U2NhbGUoMC4xNylcbiAgICAgIC5zZXREZXB0aCgxMylcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBjb25zdCBwbDogUGxhdGVsZXRPYnN0YWNsZSA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRFbnRpdHlJZCsrLFxuICAgICAgcyxcbiAgICAgIHg6IHB0LngsXG4gICAgICB5OiBwdC55LFxuICAgICAgb2Zmc2V0RGlzdDogMCxcbiAgICAgIGRyaWZ0UGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIGRlZmxlY3RlZDogZmFsc2UsXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgYWxwaGE6IDEsXG4gICAgICBzcHJpdGUsXG4gICAgfTtcblxuICAgIHNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kRW5naW5lLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQgfHwgcGwuZGVmbGVjdGVkKSByZXR1cm47XG4gICAgICB0aGlzLmRlZmxlY3RQbGF0ZWxldChwbCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnBsYXRlbGV0cy5wdXNoKHBsKTtcbiAgfVxuXG4gIHByaXZhdGUgZGVmbGVjdFBsYXRlbGV0KHBsOiBQbGF0ZWxldE9ic3RhY2xlKTogdm9pZCB7XG4gICAgcGwuZGVmbGVjdGVkID0gdHJ1ZTtcbiAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIocGwueSAtIEhFQVJUX0NFTlRFUi55LCBwbC54IC0gSEVBUlRfQ0VOVEVSLngpO1xuICAgIHBsLnZ4ID0gTWF0aC5jb3MoYW5nbGUpICogMzQwO1xuICAgIHBsLnZ5ID0gTWF0aC5zaW4oYW5nbGUpICogMzQwO1xuICAgIHRoaXMuc2NvcmUgKz0gMzU7XG4gICAgdGhpcy5zb3VuZEVuZ2luZS5wbGF5UGxhdGVsZXREZWZsZWN0KCk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChwbC54LCBwbC55IC0gMTgsICcrMzUgREVGTEVDVEVEJywgJyNGRkU2QTMnKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFzbSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zcGFzbXMubGVuZ3RoID49IDEpIHJldHVybjtcbiAgICAvLyBBcnRlcmllcyAoUHVsbW9uYXJ5IEFydGVyeSBvciBBb3J0YSkgYXJlIHByb25lIHRvIGFydGVyaWFsIHNwYXNtc1xuICAgIGNvbnN0IGlzQW9ydGEgPSBNYXRoLnJhbmRvbSgpIDwgMC42O1xuICAgIGNvbnN0IHNTdGFydCA9IGlzQW9ydGEgPyAwLjc3IDogMC4zNTtcbiAgICBjb25zdCBzRW5kID0gaXNBb3J0YSA/IDAuODYgOiAwLjQyO1xuICAgIHRoaXMuc3Bhc21zLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dEVudGl0eUlkKyssXG4gICAgICBzU3RhcnQsXG4gICAgICBzRW5kLFxuICAgICAgdGltZXI6IDAsXG4gICAgICB3YXJuRHVyYXRpb246IDEuOCxcbiAgICAgIGR1cmF0aW9uOiA1LjIsXG4gICAgICBhY3RpdmU6IGZhbHNlLFxuICAgIH0pO1xuICAgIGNvbnN0IG1pZCA9IHRoaXMuY2lyY3VpdC5zYW1wbGVBdCgoc1N0YXJ0ICsgc0VuZCkgLyAyKTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KG1pZC54LCBtaWQueSAtIDI2LCAnQVJURVJJQUwgU1BBU00hJywgJyNGRjY2NDQnKTtcbiAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXlQcmVzc3VyZVdhcm4oKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25HbHVjb3NlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmdsdWNvc2VzLmxlbmd0aCA+PSAyKSByZXR1cm47XG4gICAgY29uc3QgY2FuZGlkYXRlUyA9IFswLjA5LCAwLjM2LCAwLjU0LCAwLjgyXTtcbiAgICBjb25zdCBzID0gY2FuZGlkYXRlU1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBjYW5kaWRhdGVTLmxlbmd0aCldO1xuICAgIGNvbnN0IHB0ID0gdGhpcy5jaXJjdWl0LnNhbXBsZUF0KHMpO1xuXG4gICAgY29uc3QgaGFsbyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKHB0LngsIHB0LnksIDIyLCBDT0xPUl9FTUVSQUxELCAwLjE2KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIENPTE9SX0VNRVJBTEQsIDAuOSlcbiAgICAgIC5zZXREZXB0aCg5KTtcblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UocHQueCwgcHQueSwgJ2dsdWNvc2VfZHJvcCcpXG4gICAgICAuc2V0U2NhbGUoMC4xNSlcbiAgICAgIC5zZXREZXB0aCgxMylcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBjb25zdCBwaWNrdXA6IEdsdWNvc2VQaWNrdXAgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0RW50aXR5SWQrKyxcbiAgICAgIHMsXG4gICAgICB4OiBwdC54LFxuICAgICAgeTogcHQueSxcbiAgICAgIGxpZmU6IDExLFxuICAgICAgbWF4TGlmZTogMTEsXG4gICAgICBjb2xsZWN0ZWQ6IGZhbHNlLFxuICAgICAgc3ByaXRlLFxuICAgICAgaGFsbyxcbiAgICB9O1xuXG4gICAgc3ByaXRlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmRFbmdpbmUudW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5jb2xsZWN0R2x1Y29zZShwaWNrdXApO1xuICAgIH0pO1xuXG4gICAgdGhpcy5nbHVjb3Nlcy5wdXNoKHBpY2t1cCk7XG4gIH1cblxuICBwcml2YXRlIGNvbGxlY3RHbHVjb3NlKHBpY2t1cDogR2x1Y29zZVBpY2t1cCk6IHZvaWQge1xuICAgIGlmIChwaWNrdXAuY29sbGVjdGVkKSByZXR1cm47XG4gICAgcGlja3VwLmNvbGxlY3RlZCA9IHRydWU7XG4gICAgcGlja3VwLnNwcml0ZT8uZGVzdHJveSgpO1xuICAgIHBpY2t1cC5oYWxvPy5kZXN0cm95KCk7XG4gICAgdGhpcy5nbHVjb3NlcyA9IHRoaXMuZ2x1Y29zZXMuZmlsdGVyKChnKSA9PiBnLmlkICE9PSBwaWNrdXAuaWQpO1xuXG4gICAgdGhpcy5zY29yZSArPSA2MDtcbiAgICB0aGlzLmhlYXJ0SW50ZWdyaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmhlYXJ0SW50ZWdyaXR5ICsgNSk7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2VsbHMpIHtcbiAgICAgIGMuYm9vc3RUaW1lciA9IE1hdGgubWF4KGMuYm9vc3RUaW1lciwgMi44KTtcbiAgICAgIGMuZmF0aWd1ZSA9IE1hdGgubWF4KDAsIGMuZmF0aWd1ZSAtIDAuMzUpO1xuICAgIH1cblxuICAgIHRoaXMuc291bmRFbmdpbmUucGxheUdsdWNvc2VQaWNrdXAoKTtcbiAgICB0aGlzLnB1bHNlUmluZ3MucHVzaCh7XG4gICAgICB4OiBwaWNrdXAueCxcbiAgICAgIHk6IHBpY2t1cC55LFxuICAgICAgcmFkaXVzOiAxMixcbiAgICAgIG1heFJhZGl1czogNTYsXG4gICAgICBjb2xvcjogQ09MT1JfRU1FUkFMRCxcbiAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgbGluZVdpZHRoOiAzLFxuICAgIH0pO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocGlja3VwLngsIHBpY2t1cC55IC0gMjAsICcrNjAgR0xVQ09TRSBCT09TVCEnLCAnIzIyRUU4OCcpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVZhbHZlKGlkOiBWYWx2ZUlkKTogdm9pZCB7XG4gICAgdGhpcy52YWx2ZXNPcGVuW2lkXSA9ICF0aGlzLnZhbHZlc09wZW5baWRdO1xuICAgIGNvbnN0IG9wZW4gPSB0aGlzLnZhbHZlc09wZW5baWRdO1xuICAgIHRoaXMuc291bmRFbmdpbmUucGxheVZhbHZlVG9nZ2xlKG9wZW4pO1xuXG4gICAgY29uc3QgZGVmID0gdGhpcy5jaXJjdWl0LnZhbHZlcy5maW5kKCh2KSA9PiB2LmlkID09PSBpZCk7XG4gICAgaWYgKGRlZikge1xuICAgICAgdGhpcy5wdWxzZVJpbmdzLnB1c2goe1xuICAgICAgICB4OiBkZWYueCxcbiAgICAgICAgeTogZGVmLnksXG4gICAgICAgIHJhZGl1czogMTQsXG4gICAgICAgIG1heFJhZGl1czogMzgsXG4gICAgICAgIGNvbG9yOiBvcGVuID8gQ09MT1JfRU1FUkFMRCA6IENPTE9SX1NDQVJMRVQsXG4gICAgICAgIGFscGhhOiAwLjg1LFxuICAgICAgICBsaW5lV2lkdGg6IDIuNSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUHVtcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wdW1wQ29vbGRvd24gPiAwKSByZXR1cm47XG4gICAgdGhpcy5wdW1wQ29vbGRvd24gPSAwLjIyO1xuICAgIHRoaXMudG90YWxQdW1wcyArPSAxO1xuICAgIHRoaXMucHVtcFB1bHNlQW5pbSA9IDEuMDtcblxuICAgIC8vIFN5c3RvbGUgKFwiTFVCXCIpIHdpbmRvdyBpcyBhcm91bmQgYmVhdFBoYXNlIDAuNDIuLjAuODRcbiAgICBjb25zdCBpblN5c3RvbGVXaW5kb3cgPSB0aGlzLmJlYXRQaGFzZSA+PSAwLjM4ICYmIHRoaXMuYmVhdFBoYXNlIDw9IDAuODg7XG4gICAgY29uc3QgcGVyZmVjdFdpbmRvdyA9IHRoaXMuYmVhdFBoYXNlID49IDAuNDUgJiYgdGhpcy5iZWF0UGhhc2UgPD0gMC43MjtcblxuICAgIGNvbnN0IHNlbWlsdW5hck9wZW4gPSB0aGlzLnZhbHZlc09wZW4ucHVsbW9uYXJ5IHx8IHRoaXMudmFsdmVzT3Blbi5hb3J0aWM7XG4gICAgY29uc3QgYm90aFNlbWlsdW5hckNsb3NlZCA9ICF0aGlzLnZhbHZlc09wZW4ucHVsbW9uYXJ5ICYmICF0aGlzLnZhbHZlc09wZW4uYW9ydGljO1xuICAgIGNvbnN0IGF2T3BlbkR1cmluZ1B1bXAgPSB0aGlzLnZhbHZlc09wZW4udHJpY3VzcGlkIHx8IHRoaXMudmFsdmVzT3Blbi5taXRyYWw7XG5cbiAgICBpZiAoYm90aFNlbWlsdW5hckNsb3NlZCkge1xuICAgICAgLy8gUHJlc3N1cmUgYmxvd291dCBhZ2FpbnN0IGNsb3NlZCBvdXRmbG93IHZhbHZlcyFcbiAgICAgIHRoaXMuaGVhcnRJbnRlZ3JpdHkgPSBNYXRoLm1heCgwLCB0aGlzLmhlYXJ0SW50ZWdyaXR5IC0gOCk7XG4gICAgICB0aGlzLnByZXNzdXJlRmxhc2ggPSAxLjA7XG4gICAgICB0aGlzLmJyZWFrU3RyZWFrKCdPVVRGTE9XIENMT1NFRCEgUFJFU1NVUkUgU1BJS0UnKTtcbiAgICAgIHRoaXMuc291bmRFbmdpbmUucGxheUJsb3dvdXQoKTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDgpO1xuICAgICAgdGhpcy5wdWxzZVJpbmdzLnB1c2goe1xuICAgICAgICB4OiBIRUFSVF9DRU5URVIueCxcbiAgICAgICAgeTogSEVBUlRfQ0VOVEVSLnksXG4gICAgICAgIHJhZGl1czogMzAsXG4gICAgICAgIG1heFJhZGl1czogMTQwLFxuICAgICAgICBjb2xvcjogMHhmZjQ0MzMsXG4gICAgICAgIGFscGhhOiAwLjksXG4gICAgICAgIGxpbmVXaWR0aDogNCxcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChpblN5c3RvbGVXaW5kb3cgJiYgc2VtaWx1bmFyT3Blbikge1xuICAgICAgY29uc3QgaXNQZXJmZWN0ID0gcGVyZmVjdFdpbmRvdyAmJiAhYXZPcGVuRHVyaW5nUHVtcDtcbiAgICAgIGlmIChpc1BlcmZlY3QpIHRoaXMucGVyZmVjdFB1bXBzICs9IDE7XG5cbiAgICAgIGNvbnN0IGJvbnVzID0gaXNQZXJmZWN0ID8gNTAgOiAyNTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXlQdW1wKGlzUGVyZmVjdCk7XG5cbiAgICAgIC8vIFN1cmdlIGFsbCBSQkNzIGZvcndhcmQsIGV4dHJhIHB1c2ggZm9yIHZlbnRyaWN1bGFyIC8gYXJ0ZXJpYWwgY2VsbHNcbiAgICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNlbGxzKSB7XG4gICAgICAgIGMuYm9vc3RUaW1lciA9IE1hdGgubWF4KGMuYm9vc3RUaW1lciwgaXNQZXJmZWN0ID8gMS41IDogMC45NSk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIEFWIHZhbHZlcyB3ZXJlIGFjY2lkZW50YWxseSBsZWZ0IG9wZW4gZHVyaW5nIHN5c3RvbGUsIG1pbm9yIGJhY2tmbG93IHBlbmFsdHlcbiAgICAgIGlmIChhdk9wZW5EdXJpbmdQdW1wKSB7XG4gICAgICAgIHRoaXMubXVzY2xlTzIgPSBNYXRoLm1heCgwLCB0aGlzLm11c2NsZU8yIC0gMyk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgICAgSEVBUlRfQ0VOVEVSLngsXG4gICAgICAgICAgSEVBUlRfQ0VOVEVSLnkgLSA4MCxcbiAgICAgICAgICAnQ0xPU0UgMSAmIDMgT04gUFVNUCEgKEJBQ0tGTE9XKScsXG4gICAgICAgICAgJyNGRkFBNDQnLFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgICBIRUFSVF9DRU5URVIueCxcbiAgICAgICAgICBIRUFSVF9DRU5URVIueSAtIDgyLFxuICAgICAgICAgIGlzUGVyZmVjdCA/IGBQRVJGRUNUIFBVTVAhICske2JvbnVzfWAgOiBgR09PRCBQVU1QISArJHtib251c31gLFxuICAgICAgICAgIGlzUGVyZmVjdCA/ICcjMjJFRTg4JyA6ICcjODhFOEZGJyxcbiAgICAgICAgKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5wdWxzZVJpbmdzLnB1c2goe1xuICAgICAgICB4OiBIRUFSVF9DRU5URVIueCxcbiAgICAgICAgeTogSEVBUlRfQ0VOVEVSLnksXG4gICAgICAgIHJhZGl1czogMjYsXG4gICAgICAgIG1heFJhZGl1czogMTUwLFxuICAgICAgICBjb2xvcjogaXNQZXJmZWN0ID8gQ09MT1JfRU1FUkFMRCA6IENPTE9SX1NDQVJMRVQsXG4gICAgICAgIGFscGhhOiAwLjg1LFxuICAgICAgICBsaW5lV2lkdGg6IDMuNSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBQdW1wZWQgZHVyaW5nIERpYXN0b2xlICh3cm9uZyBiZWF0IHBoYXNlKVxuICAgICAgdGhpcy5oZWFydEludGVncml0eSA9IE1hdGgubWF4KDAsIHRoaXMuaGVhcnRJbnRlZ3JpdHkgLSA0KTtcbiAgICAgIHRoaXMucHJlc3N1cmVGbGFzaCA9IDAuNjU7XG4gICAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXlQcmVzc3VyZVdhcm4oKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIEhFQVJUX0NFTlRFUi54LFxuICAgICAgICBIRUFSVF9DRU5URVIueSAtIDgwLFxuICAgICAgICAnT0ZGLUJFQVQhIFBVTVAgT04gU1lTVE9MRScsXG4gICAgICAgICcjRkZDQzMzJyxcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kRW5naW5lLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLnNhdmVEYXRhLm11dGVkID0gbXV0ZWQ7XG4gICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbkxhYmVsKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVCdXR0b25MYWJlbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlQnRuVGV4dCkge1xuICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KHRoaXMuc291bmRFbmdpbmUuaXNNdXRlZCgpID8gJ1NGWCBPRkYnIDogJ1NGWCBPTicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnJlYWtTdHJlYWsocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdHJlYWsgPiAwKSB7XG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICB0aGlzLmNvYXRUaWVyID0gMDtcbiAgICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNlbGxzKSB7XG4gICAgICAgIGMuc2hpZWxkZWQgPSBmYWxzZTtcbiAgICAgICAgYy5zaGllbGRSaW5nPy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChIRUFSVF9DRU5URVIueCwgSEVBUlRfQ0VOVEVSLnkgLSA1NCwgcmVhc29uLCAnI0ZGNUE3MycpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgbXNnOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbXNnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwNjBCMTYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMjUpO1xuICAgIHRoaXMuZmxvYXRpbmdUZXh0cy5wdXNoKHsgdGV4dDogdHh0LCB2eTogLTM0LCBsaWZlOiAxLjI1LCBtYXhMaWZlOiAxLjI1IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciA9PT0gJ3VuZGVmaW5lZCcgfHwgIW5hdmlnYXRvci5nZXRHYW1lcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgICBjb25zdCBwYWQgPSBwYWRzPy5bMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IHByZXNzZWQgPSAoaWR4OiBudW1iZXIpOiBib29sZWFuID0+IHtcbiAgICAgIGNvbnN0IGN1ciA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbaWR4XT8ucHJlc3NlZCk7XG4gICAgICBjb25zdCBwcmV2ID0gQm9vbGVhbih0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1tpZHhdKTtcbiAgICAgIHJldHVybiBjdXIgJiYgIXByZXY7XG4gICAgfTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAocHJlc3NlZCgwKSB8fCBwcmVzc2VkKDkpKSB7XG4gICAgICAgIHRoaXMuc291bmRFbmdpbmUudW5sb2NrKCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgIGlmIChwcmVzc2VkKDIpKSB0aGlzLnRvZ2dsZVZhbHZlKCd0cmljdXNwaWQnKTsgLy8gWFxuICAgICAgaWYgKHByZXNzZWQoMykpIHRoaXMudG9nZ2xlVmFsdmUoJ3B1bG1vbmFyeScpOyAvLyBZXG4gICAgICBpZiAocHJlc3NlZCgxKSkgdGhpcy50b2dnbGVWYWx2ZSgnbWl0cmFsJyk7IC8vIEJcbiAgICAgIGlmIChwcmVzc2VkKDUpKSB0aGlzLnRvZ2dsZVZhbHZlKCdhb3J0aWMnKTsgLy8gUkJcbiAgICAgIGlmIChwcmVzc2VkKDApIHx8IHByZXNzZWQoNykpIHRoaXMudHJpZ2dlclB1bXAoKTsgLy8gQSBvciBSVFxuICAgIH1cblxuICAgIHRoaXMucHJldkdhbWVwYWRCdXR0b25zID0gcGFkLmJ1dHRvbnMubWFwKChiKSA9PiBCb29sZWFuKGIucHJlc3NlZCkpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJTY2hlbWF0aWMoKTtcbiAgICB0aGlzLnJlbmRlckR5bmFtaWMoKTtcbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG4gICAgdGhpcy5mbG93QW5pbU9mZnNldCA9ICh0aGlzLmZsb3dBbmltT2Zmc2V0ICsgZHQgKiAwLjQ1KSAlIDE7XG4gICAgdGhpcy5wdW1wQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLnB1bXBDb29sZG93biAtIGR0KTtcbiAgICB0aGlzLnB1bXBQdWxzZUFuaW0gPSBNYXRoLm1heCgwLCB0aGlzLnB1bXBQdWxzZUFuaW0gLSBkdCAqIDIuOCk7XG4gICAgdGhpcy5wcmVzc3VyZUZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5wcmVzc3VyZUZsYXNoIC0gZHQgKiAyLjIpO1xuXG4gICAgY29uc3Qgd2F2ZSA9IFdBVkVTW3RoaXMud2F2ZUluZGV4XTtcbiAgICBjb25zdCBlZmZlY3RpdmVCcG0gPSB3YXZlLmJwbSArICh0aGlzLnN0YW1pbmFSdXNoID8gMTQgOiAwKTtcbiAgICBjb25zdCBiZWF0UmF0ZSA9IGVmZmVjdGl2ZUJwbSAvIDYwO1xuXG4gICAgLy8gQWR2YW5jZSBjYXJkaWFjIGN5Y2xlXG4gICAgdGhpcy5iZWF0UGhhc2UgKz0gZHQgKiBiZWF0UmF0ZTtcbiAgICBpZiAodGhpcy5iZWF0UGhhc2UgPj0gMSkge1xuICAgICAgdGhpcy5iZWF0UGhhc2UgLT0gMTtcbiAgICAgIHRoaXMubHViUGxheWVkVGhpc0N5Y2xlID0gZmFsc2U7XG4gICAgICB0aGlzLmR1YlBsYXllZFRoaXNDeWNsZSA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIERpYXN0b2xlICgwLjAwLi4wLjQ2KSA9IEZpbGwgdmVudHJpY2xlcyAoQVYgdmFsdmVzIDEgJiAzIG9wZW4pXG4gICAgLy8gU3lzdG9sZSAgKDAuNDYuLjAuODgpID0gUHVtcCBvdXQgKFNlbWlsdW5hciB2YWx2ZXMgMiAmIDQgb3BlbilcbiAgICBjb25zdCBwcmV2UGhhc2UgPSB0aGlzLmhlYXJ0UGhhc2U7XG4gICAgdGhpcy5oZWFydFBoYXNlID0gdGhpcy5iZWF0UGhhc2UgPj0gMC40NiAmJiB0aGlzLmJlYXRQaGFzZSA8IDAuODggPyAnc3lzdG9sZScgOiAnZGlhc3RvbGUnO1xuXG4gICAgaWYgKHRoaXMuYmVhdFBoYXNlID49IDAuNDYgJiYgIXRoaXMubHViUGxheWVkVGhpc0N5Y2xlKSB7XG4gICAgICB0aGlzLmx1YlBsYXllZFRoaXNDeWNsZSA9IHRydWU7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5zb3VuZEVuZ2luZS5wbGF5THViKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmJlYXRQaGFzZSA+PSAwLjgyICYmICF0aGlzLmR1YlBsYXllZFRoaXNDeWNsZSkge1xuICAgICAgdGhpcy5kdWJQbGF5ZWRUaGlzQ3ljbGUgPSB0cnVlO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuc291bmRFbmdpbmUucGxheUR1YigpO1xuICAgIH1cblxuICAgIC8vIEhlYXJ0IHJoeXRobWljIHZpc3VhbCBiZWF0IHNjYWxlXG4gICAgaWYgKHRoaXMuaGVhcnRQaGFzZSA9PT0gJ3N5c3RvbGUnKSB7XG4gICAgICBjb25zdCB0ID0gKHRoaXMuYmVhdFBoYXNlIC0gMC40NikgLyAwLjQyO1xuICAgICAgdGhpcy5oZWFydEJlYXRTY2FsZSA9IDEgKyBNYXRoLnNpbih0ICogTWF0aC5QSSkgKiAoMC4wNDUgKyB0aGlzLnB1bXBQdWxzZUFuaW0gKiAwLjA0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oZWFydEJlYXRTY2FsZSA9IDEgLSBNYXRoLnNpbigodGhpcy5iZWF0UGhhc2UgLyAwLjQ2KSAqIE1hdGguUEkpICogMC4wMTU7XG4gICAgfVxuXG4gICAgLy8gT24gdGl0bGUvZW5kIHNjcmVlbnMsIGF1dG8tdG9nZ2xlIHZhbHZlcyBjbGVhbmx5IHNvIHRoZSBsaXZlIGRlbW8gZmxvd3MgZ3JhY2VmdWxseVxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAocHJldlBoYXNlICE9PSB0aGlzLmhlYXJ0UGhhc2UpIHtcbiAgICAgICAgY29uc3QgaXNGaWxsID0gdGhpcy5oZWFydFBoYXNlID09PSAnZGlhc3RvbGUnO1xuICAgICAgICB0aGlzLnZhbHZlc09wZW4udHJpY3VzcGlkID0gaXNGaWxsO1xuICAgICAgICB0aGlzLnZhbHZlc09wZW4ubWl0cmFsID0gaXNGaWxsO1xuICAgICAgICB0aGlzLnZhbHZlc09wZW4ucHVsbW9uYXJ5ID0gIWlzRmlsbDtcbiAgICAgICAgdGhpcy52YWx2ZXNPcGVuLmFvcnRpYyA9ICFpc0ZpbGw7XG4gICAgICB9XG4gICAgICB0aGlzLnVwZGF0ZUNlbGxzKGR0LCB0cnVlKTtcbiAgICAgIHRoaXMudXBkYXRlUHVsc2VSaW5ncyhkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gLS0tIEFjdGl2ZSBQbGF5aW5nIFNpbXVsYXRpb24gLS0tXG4gICAgLy8gTXVzY2xlIG94eWdlbiBkcmFpblxuICAgIGNvbnN0IHJ1c2hNdWx0ID0gdGhpcy5zdGFtaW5hUnVzaCA/IDEuNDUgOiAxLjA7XG4gICAgdGhpcy5tdXNjbGVPMiA9IE1hdGgubWF4KDAsIHRoaXMubXVzY2xlTzIgLSB3YXZlLm11c2NsZURyYWluUGVyU2VjICogcnVzaE11bHQgKiBkdCk7XG5cbiAgICAvLyBTdGFtaW5hIFJ1c2ggdHJpZ2dlciAoZWl0aGVyIHdoZW4gbXVzY2xlIE8yIGRpcHMgYmVsb3cgNDQlIG9yIHBlcmlvZGljYWxseSlcbiAgICBpZiAodGhpcy5zdGFtaW5hUnVzaCkge1xuICAgICAgdGhpcy5zdGFtaW5hUnVzaFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuc3RhbWluYVJ1c2hUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3RhbWluYVJ1c2ggPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zdGFtaW5hUnVzaENvb2xkb3duID0gMTg7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhbWluYVJ1c2hDb29sZG93biAtPSBkdDtcbiAgICAgIGlmICgodGhpcy5tdXNjbGVPMiA8IDQ0ICYmIHRoaXMuc3RhbWluYVJ1c2hDb29sZG93biA8IDgpIHx8IHRoaXMuc3RhbWluYVJ1c2hDb29sZG93biA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3RhbWluYVJ1c2ggPSB0cnVlO1xuICAgICAgICB0aGlzLnN0YW1pbmFSdXNoVGltZXIgPSA4LjU7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoTVVTQ0xFU19QT1MueCwgTVVTQ0xFU19QT1MueSAtIDQ0LCAnXHUyNkExIFNUQU1JTkEgUlVTSCEgMlx1MDBENyBPXHUyMDgyJywgJyNGRkUwNjYnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQZXJpb2RpYyBiYWNrZmxvdyAvIHdyb25nLXBoYXNlIGNoZWNrIChnZW50bGUsIGNsZWFyIGZlZWRiYWNrKVxuICAgIHRoaXMuYmFja2Zsb3dDaGVja1RpbWVyICs9IGR0O1xuICAgIGlmICh0aGlzLmJhY2tmbG93Q2hlY2tUaW1lciA+PSAwLjg1KSB7XG4gICAgICB0aGlzLmJhY2tmbG93Q2hlY2tUaW1lciA9IDA7XG4gICAgICBjb25zdCBzZW1pbHVuYXJPcGVuSW5EaWFzdG9sZSA9XG4gICAgICAgIHRoaXMuaGVhcnRQaGFzZSA9PT0gJ2RpYXN0b2xlJyAmJiAodGhpcy52YWx2ZXNPcGVuLnB1bG1vbmFyeSB8fCB0aGlzLnZhbHZlc09wZW4uYW9ydGljKTtcbiAgICAgIGNvbnN0IGF2T3BlbkluU3lzdG9sZSA9XG4gICAgICAgIHRoaXMuaGVhcnRQaGFzZSA9PT0gJ3N5c3RvbGUnICYmICh0aGlzLnZhbHZlc09wZW4udHJpY3VzcGlkIHx8IHRoaXMudmFsdmVzT3Blbi5taXRyYWwpO1xuXG4gICAgICAvLyBPbmx5IHBlbmFsaXplIGlmIHZhbHZlcyBhcmUgQUxMIG9wZW4gc2ltdWx0YW5lb3VzbHkgKG1peGluZy9iYWNrZmxvdyBoYXphcmQhKVxuICAgICAgY29uc3QgYWxsT3BlbiA9XG4gICAgICAgIHRoaXMudmFsdmVzT3Blbi50cmljdXNwaWQgJiZcbiAgICAgICAgdGhpcy52YWx2ZXNPcGVuLnB1bG1vbmFyeSAmJlxuICAgICAgICB0aGlzLnZhbHZlc09wZW4ubWl0cmFsICYmXG4gICAgICAgIHRoaXMudmFsdmVzT3Blbi5hb3J0aWM7XG4gICAgICBpZiAoYWxsT3Blbikge1xuICAgICAgICB0aGlzLm11c2NsZU8yID0gTWF0aC5tYXgoMCwgdGhpcy5tdXNjbGVPMiAtIDEuNik7XG4gICAgICAgIHRoaXMuaGVhcnRJbnRlZ3JpdHkgPSBNYXRoLm1heCgwLCB0aGlzLmhlYXJ0SW50ZWdyaXR5IC0gMS4yKTtcbiAgICAgICAgdGhpcy5icmVha1N0cmVhaygnVkFMVkVTIEFMTCBPUEVOISBCQUNLRkxPVyEnKTtcbiAgICAgICAgdGhpcy5zb3VuZEVuZ2luZS5wbGF5UHJlc3N1cmVXYXJuKCk7XG4gICAgICB9IGVsc2UgaWYgKHNlbWlsdW5hck9wZW5JbkRpYXN0b2xlICYmIGF2T3BlbkluU3lzdG9sZSkge1xuICAgICAgICB0aGlzLm11c2NsZU8yID0gTWF0aC5tYXgoMCwgdGhpcy5tdXNjbGVPMiAtIDEuMCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gYWRkaXRpb25hbCBSQkNzIHVwIHRvIHdhdmUgY2FwXG4gICAgdGhpcy5jZWxsU3Bhd25UaW1lciAtPSBkdDtcbiAgICBpZiAodGhpcy5jZWxsU3Bhd25UaW1lciA8PSAwICYmIHRoaXMuY2VsbHMubGVuZ3RoIDwgd2F2ZS5tYXhDZWxscykge1xuICAgICAgdGhpcy5jZWxsU3Bhd25UaW1lciA9IHdhdmUuc3Bhd25JbnRlcnZhbDtcbiAgICAgIHRoaXMuc3Bhd25SQkMoMC4wMyk7XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gb2JzdGFjbGVzICYgZ2x1Y29zZVxuICAgIHRoaXMucGxhcXVlVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMucGxhcXVlVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5wbGFxdWVUaW1lciA9IHdhdmUucGxhcXVlSW50ZXJ2YWw7XG4gICAgICB0aGlzLnNwYXduUGxhcXVlKCk7XG4gICAgfVxuXG4gICAgdGhpcy5wbGF0ZWxldFRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLnBsYXRlbGV0VGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5wbGF0ZWxldFRpbWVyID0gd2F2ZS5wbGF0ZWxldEludGVydmFsO1xuICAgICAgdGhpcy5zcGF3blBsYXRlbGV0KCk7XG4gICAgfVxuXG4gICAgdGhpcy5zcGFzbVRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLnNwYXNtVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5zcGFzbVRpbWVyID0gd2F2ZS5zcGFzbUludGVydmFsO1xuICAgICAgdGhpcy5zcGF3blNwYXNtKCk7XG4gICAgfVxuXG4gICAgdGhpcy5nbHVjb3NlVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuZ2x1Y29zZVRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMuZ2x1Y29zZVRpbWVyID0gd2F2ZS5nbHVjb3NlSW50ZXJ2YWw7XG4gICAgICB0aGlzLnNwYXduR2x1Y29zZSgpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlU3Bhc21zKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVBsYXRlbGV0cyhkdCk7XG4gICAgdGhpcy51cGRhdGVHbHVjb3NlcyhkdCk7XG4gICAgdGhpcy51cGRhdGVDZWxscyhkdCwgZmFsc2UpO1xuICAgIHRoaXMudXBkYXRlRmxvYXRpbmdUZXh0cyhkdCk7XG4gICAgdGhpcy51cGRhdGVQdWxzZVJpbmdzKGR0KTtcblxuICAgIC8vIENoZWNrIG92ZXJwcmVzc3VyZSB3aGVuIHRvbyBtYW55IGNlbGxzIHF1ZXVlIGJlaGluZCBvbmUgY2xvc2VkIHZhbHZlXG4gICAgdGhpcy5vdmVycHJlc3N1cmVDaGVja1RpbWVyICs9IGR0O1xuICAgIGlmICh0aGlzLm92ZXJwcmVzc3VyZUNoZWNrVGltZXIgPj0gMC43NSkge1xuICAgICAgdGhpcy5vdmVycHJlc3N1cmVDaGVja1RpbWVyID0gMDtcbiAgICAgIGNvbnN0IGNvdW50czogUmVjb3JkPFZhbHZlSWQsIG51bWJlcj4gPSB7XG4gICAgICAgIHRyaWN1c3BpZDogMCxcbiAgICAgICAgcHVsbW9uYXJ5OiAwLFxuICAgICAgICBtaXRyYWw6IDAsXG4gICAgICAgIGFvcnRpYzogMCxcbiAgICAgIH07XG4gICAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jZWxscykge1xuICAgICAgICBpZiAoYy5xdWV1ZWRBdCkgY291bnRzW2MucXVldWVkQXRdKys7XG4gICAgICB9XG4gICAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy5jaXJjdWl0LnZhbHZlcykge1xuICAgICAgICBpZiAoY291bnRzW3YuaWRdID49IDUpIHtcbiAgICAgICAgICB0aGlzLmhlYXJ0SW50ZWdyaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5oZWFydEludGVncml0eSAtIDIuMik7XG4gICAgICAgICAgdGhpcy5wcmVzc3VyZUZsYXNoID0gMC41O1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodi54LCB2LnkgLSAzMiwgJ09WRVJQUkVTU1VSRSEnLCAnI0ZGNjY1NScpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgV2F2ZSBBZHZhbmNlbWVudCAmIFZpY3RvcnkgLyBHYW1lIE92ZXJcbiAgICBpZiAodGhpcy5vMkRlbGl2ZXJlZCA+PSB3YXZlLnRhcmdldE8yKSB7XG4gICAgICBpZiAodGhpcy53YXZlSW5kZXggPCBXQVZFUy5sZW5ndGggLSAxKSB7XG4gICAgICAgIHRoaXMud2F2ZUluZGV4ICs9IDE7XG4gICAgICAgIHRoaXMubXVzY2xlTzIgPSBNYXRoLm1pbigxMDAsIHRoaXMubXVzY2xlTzIgKyAxOCk7XG4gICAgICAgIHRoaXMuaGVhcnRJbnRlZ3JpdHkgPSBNYXRoLm1pbigxMDAsIHRoaXMuaGVhcnRJbnRlZ3JpdHkgKyAxMik7XG4gICAgICAgIHRoaXMuc291bmRFbmdpbmUucGxheVdhdmVVcCgpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICAgIEhFQVJUX0NFTlRFUi54LFxuICAgICAgICAgIEhFQVJUX0NFTlRFUi55IC0gMTEwLFxuICAgICAgICAgIGBXQVZFICR7dGhpcy53YXZlSW5kZXggKyAxfTogJHtXQVZFU1t0aGlzLndhdmVJbmRleF0ubmFtZX0hYCxcbiAgICAgICAgICAnIzIyRUU4OCcsXG4gICAgICAgICk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZpbmlzaFJ1bigndmljdG9yeScpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubXVzY2xlTzIgPD0gMCB8fCB0aGlzLmhlYXJ0SW50ZWdyaXR5IDw9IDApIHtcbiAgICAgIHRoaXMuZmluaXNoUnVuKCdnYW1lb3ZlcicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3Bhc21zKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMuc3Bhc21zKSB7XG4gICAgICBzcC50aW1lciArPSBkdDtcbiAgICAgIHNwLmFjdGl2ZSA9IHNwLnRpbWVyID49IHNwLndhcm5EdXJhdGlvbjtcbiAgICB9XG4gICAgdGhpcy5zcGFzbXMgPSB0aGlzLnNwYXNtcy5maWx0ZXIoKHNwKSA9PiBzcC50aW1lciA8IHNwLmR1cmF0aW9uKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGxhdGVsZXRzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHBsIG9mIHRoaXMucGxhdGVsZXRzKSB7XG4gICAgICBpZiAocGwuZGVmbGVjdGVkKSB7XG4gICAgICAgIHBsLnggKz0gcGwudnggKiBkdDtcbiAgICAgICAgcGwueSArPSBwbC52eSAqIGR0O1xuICAgICAgICBwbC5hbHBoYSA9IE1hdGgubWF4KDAsIHBsLmFscGhhIC0gZHQgKiAyLjIpO1xuICAgICAgICBwbC5zcHJpdGU/LnNldFBvc2l0aW9uKHBsLngsIHBsLnkpLnNldEFscGhhKHBsLmFscGhhKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHBsLmRyaWZ0UGhhc2UgKz0gZHQgKiAyLjY7XG4gICAgICAgIGNvbnN0IHB0ID0gdGhpcy5jaXJjdWl0LnNhbXBsZUF0KHBsLnMpO1xuICAgICAgICBjb25zdCBueCA9IC1wdC50eTtcbiAgICAgICAgY29uc3QgbnkgPSBwdC50eDtcbiAgICAgICAgcGwub2Zmc2V0RGlzdCA9IE1hdGguc2luKHBsLmRyaWZ0UGhhc2UpICogMTY7XG4gICAgICAgIHBsLnggPSBwdC54ICsgbnggKiBwbC5vZmZzZXREaXN0O1xuICAgICAgICBwbC55ID0gcHQueSArIG55ICogcGwub2Zmc2V0RGlzdDtcbiAgICAgICAgcGwuc3ByaXRlPy5zZXRQb3NpdGlvbihwbC54LCBwbC55KS5zZXRSb3RhdGlvbihwbC5kcmlmdFBoYXNlICogMC43KTtcbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChjb25zdCBwbCBvZiB0aGlzLnBsYXRlbGV0cykge1xuICAgICAgaWYgKHBsLmRlZmxlY3RlZCAmJiBwbC5hbHBoYSA8PSAwKSB7XG4gICAgICAgIHBsLnNwcml0ZT8uZGVzdHJveSgpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnBsYXRlbGV0cyA9IHRoaXMucGxhdGVsZXRzLmZpbHRlcigocGwpID0+ICEocGwuZGVmbGVjdGVkICYmIHBsLmFscGhhIDw9IDApKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlR2x1Y29zZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmdsdWNvc2VzKSB7XG4gICAgICBnLmxpZmUgLT0gZHQ7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuMTQ1ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNSArIGcuaWQpICogMC4wMTU7XG4gICAgICBnLnNwcml0ZT8uc2V0U2NhbGUocHVsc2UpLnNldFJvdGF0aW9uKE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDIgKyBnLmlkKSAqIDAuMik7XG4gICAgICBnLmhhbG8/LnNldFNjYWxlKDEgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA0ICsgZy5pZCkgKiAwLjE0KTtcbiAgICAgIGlmIChnLmxpZmUgPD0gMCkge1xuICAgICAgICBnLnNwcml0ZT8uZGVzdHJveSgpO1xuICAgICAgICBnLmhhbG8/LmRlc3Ryb3koKTtcbiAgICAgICAgZy5jb2xsZWN0ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmdsdWNvc2VzID0gdGhpcy5nbHVjb3Nlcy5maWx0ZXIoKGcpID0+ICFnLmNvbGxlY3RlZCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNlbGxzKGR0OiBudW1iZXIsIGlzRGVtbzogYm9vbGVhbik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgY2VsbCBvZiB0aGlzLmNlbGxzKSB7XG4gICAgICBjZWxsLmJvb3N0VGltZXIgPSBNYXRoLm1heCgwLCBjZWxsLmJvb3N0VGltZXIgLSBkdCk7XG4gICAgICBjZWxsLmJhY2tmbG93VGltZXIgPSBNYXRoLm1heCgwLCBjZWxsLmJhY2tmbG93VGltZXIgLSBkdCk7XG4gICAgICBjZWxsLnF1ZXVlZEF0ID0gbnVsbDtcblxuICAgICAgLy8gU3BlZWQgbW9kaWZpZXJzXG4gICAgICBsZXQgc3BlZWRNdWx0ID0gMS4wO1xuICAgICAgaWYgKGNlbGwuYm9vc3RUaW1lciA+IDApIHNwZWVkTXVsdCAqPSAxLjU1O1xuICAgICAgaWYgKGNlbGwuZmF0aWd1ZSA+IDApIHNwZWVkTXVsdCAqPSAxIC0gY2VsbC5mYXRpZ3VlICogMC4zNTtcbiAgICAgIGlmICh0aGlzLnN0YW1pbmFSdXNoICYmICFpc0RlbW8pIHNwZWVkTXVsdCAqPSAxLjE1O1xuXG4gICAgICAvLyBQbGFxdWUgc2xvd2Rvd25cbiAgICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBsYXF1ZXMpIHtcbiAgICAgICAgaWYgKE1hdGguYWJzKHdyYXBwZWREZWx0YShjZWxsLnMsIHAucykpIDwgMC4wMjUpIHtcbiAgICAgICAgICBzcGVlZE11bHQgKj0gMC4yODtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBBY3RpdmUgYXJ0ZXJpYWwgc3Bhc20gY29udHJhY3Rpb25cbiAgICAgIGZvciAoY29uc3Qgc3Agb2YgdGhpcy5zcGFzbXMpIHtcbiAgICAgICAgaWYgKHNwLmFjdGl2ZSAmJiBjZWxsLnMgPj0gc3Auc1N0YXJ0ICYmIGNlbGwucyA8PSBzcC5zRW5kKSB7XG4gICAgICAgICAgaWYgKCFjZWxsLnNoaWVsZGVkKSB7XG4gICAgICAgICAgICBzcGVlZE11bHQgKj0gMC40O1xuICAgICAgICAgICAgY2VsbC5mYXRpZ3VlID0gTWF0aC5taW4oMC44NSwgY2VsbC5mYXRpZ3VlICsgZHQgKiAwLjQ1KTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc3BlZWRNdWx0ICo9IDAuODU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEVycmF0aWMgcGxhdGVsZXQgZGlzcnVwdGlvblxuICAgICAgZm9yIChjb25zdCBwbCBvZiB0aGlzLnBsYXRlbGV0cykge1xuICAgICAgICBpZiAoIXBsLmRlZmxlY3RlZCAmJiBNYXRoLmFicyh3cmFwcGVkRGVsdGEoY2VsbC5zLCBwbC5zKSkgPCAwLjAyKSB7XG4gICAgICAgICAgaWYgKCFjZWxsLnNoaWVsZGVkKSB7XG4gICAgICAgICAgICBzcGVlZE11bHQgKj0gMC4zNTtcbiAgICAgICAgICAgIGNlbGwuZmF0aWd1ZSA9IE1hdGgubWluKDAuOSwgY2VsbC5mYXRpZ3VlICsgZHQgKiAwLjUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBjbG9zZWQgdmFsdmUgZ2F0aW5nIHJpZ2h0IGFoZWFkIG9mIHRoZSBjZWxsXG4gICAgICBsZXQgYmxvY2tlZCA9IGZhbHNlO1xuICAgICAgZm9yIChjb25zdCB2IG9mIHRoaXMuY2lyY3VpdC52YWx2ZXMpIHtcbiAgICAgICAgY29uc3QgZGlzdEFoZWFkID0gd3JhcHBlZERlbHRhKGNlbGwucywgdi5zKTtcbiAgICAgICAgaWYgKGRpc3RBaGVhZCA+IDAgJiYgZGlzdEFoZWFkIDwgMC4wMjggJiYgIXRoaXMudmFsdmVzT3Blblt2LmlkXSkge1xuICAgICAgICAgIGJsb2NrZWQgPSB0cnVlO1xuICAgICAgICAgIGNlbGwucXVldWVkQXQgPSB2LmlkO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEtlZXAgY29tZm9ydGFibGUgc3BhY2luZyBiZWhpbmQgYW5vdGhlciBxdWV1ZWQgY2VsbFxuICAgICAgaWYgKCFibG9ja2VkKSB7XG4gICAgICAgIGZvciAoY29uc3Qgb3RoZXIgb2YgdGhpcy5jZWxscykge1xuICAgICAgICAgIGlmIChvdGhlci5pZCA9PT0gY2VsbC5pZCkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgZ2FwID0gd3JhcHBlZERlbHRhKGNlbGwucywgb3RoZXIucyk7XG4gICAgICAgICAgaWYgKGdhcCA+IDAgJiYgZ2FwIDwgMC4wMjIgJiYgb3RoZXIucXVldWVkQXQgIT09IG51bGwpIHtcbiAgICAgICAgICAgIGJsb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgY2VsbC5xdWV1ZWRBdCA9IG90aGVyLnF1ZXVlZEF0O1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHByZXZTID0gY2VsbC5zO1xuICAgICAgaWYgKCFibG9ja2VkKSB7XG4gICAgICAgIGNlbGwuc3BlZWQgPSBjZWxsLmJhc2VTcGVlZCAqIHNwZWVkTXVsdDtcbiAgICAgICAgY2VsbC5zID0gKGNlbGwucyArIGNlbGwuc3BlZWQgKiBkdCkgJSAxO1xuICAgICAgfVxuXG4gICAgICAvLyBBdXRvLWNvbGxlY3QgZ2x1Y29zZSB3aGVuIFJCQyBwYXNzZXMgdGhyb3VnaCBpdFxuICAgICAgaWYgKCFpc0RlbW8pIHtcbiAgICAgICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ2x1Y29zZXMpIHtcbiAgICAgICAgICBpZiAoIWcuY29sbGVjdGVkICYmIE1hdGguYWJzKHdyYXBwZWREZWx0YShjZWxsLnMsIGcucykpIDwgMC4wMjIpIHtcbiAgICAgICAgICAgIHRoaXMuY29sbGVjdEdsdWNvc2UoZyk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgTHVuZ3MgT3h5Z2VuYXRpb24gQ3Jvc3NpbmcgKEJsdWUgLT4gU2NhcmxldCEpXG4gICAgICBjb25zdCBjcm9zc2VkTHVuZ3MgPVxuICAgICAgICB3cmFwcGVkRGVsdGEocHJldlMsIHRoaXMuY2lyY3VpdC5zTHVuZ3NDZW50ZXIpID4gMCAmJlxuICAgICAgICB3cmFwcGVkRGVsdGEoY2VsbC5zLCB0aGlzLmNpcmN1aXQuc0x1bmdzQ2VudGVyKSA8PSAwO1xuICAgICAgaWYgKGNyb3NzZWRMdW5ncyAmJiAhY2VsbC5veHlnZW5hdGVkKSB7XG4gICAgICAgIGNlbGwub3h5Z2VuYXRlZCA9IHRydWU7XG4gICAgICAgIGNlbGwuZmF0aWd1ZSA9IE1hdGgubWF4KDAsIGNlbGwuZmF0aWd1ZSAtIDAuNSk7XG4gICAgICAgIGNlbGwuc3ByaXRlPy5zZXRUZXh0dXJlKCdyYmNfb3h5Jyk7XG4gICAgICAgIGlmICghaXNEZW1vKSB7XG4gICAgICAgICAgdGhpcy5zb3VuZEVuZ2luZS5wbGF5T3h5Z2VuTG9hZCgpO1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gMTU7XG4gICAgICAgICAgdGhpcy5wdWxzZVJpbmdzLnB1c2goe1xuICAgICAgICAgICAgeDogTFVOR1NfUE9TLngsXG4gICAgICAgICAgICB5OiBMVU5HU19QT1MueSxcbiAgICAgICAgICAgIHJhZGl1czogMTYsXG4gICAgICAgICAgICBtYXhSYWRpdXM6IDY4LFxuICAgICAgICAgICAgY29sb3I6IENPTE9SX1NDQVJMRVQsXG4gICAgICAgICAgICBhbHBoYTogMC44NSxcbiAgICAgICAgICAgIGxpbmVXaWR0aDogMi41LFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoTFVOR1NfUE9TLngsIExVTkdTX1BPUy55IC0gMzQsICcrT1x1MjA4MiBMT0FERUQhJywgJyNGRjdBOTQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBFeGVyY2lzaW5nIE11c2NsZXMgRGVsaXZlcnkgQ3Jvc3NpbmcgKFNjYXJsZXQgLT4gQmx1ZSEpXG4gICAgICBjb25zdCBjcm9zc2VkTXVzY2xlcyA9XG4gICAgICAgIHdyYXBwZWREZWx0YShwcmV2UywgdGhpcy5jaXJjdWl0LnNNdXNjbGVzQ2VudGVyKSA+IDAgJiZcbiAgICAgICAgd3JhcHBlZERlbHRhKGNlbGwucywgdGhpcy5jaXJjdWl0LnNNdXNjbGVzQ2VudGVyKSA8PSAwO1xuICAgICAgaWYgKGNyb3NzZWRNdXNjbGVzICYmIGNlbGwub3h5Z2VuYXRlZCkge1xuICAgICAgICBjZWxsLm94eWdlbmF0ZWQgPSBmYWxzZTtcbiAgICAgICAgY2VsbC5zcHJpdGU/LnNldFRleHR1cmUoJ3JiY19kZW94eScpO1xuICAgICAgICBpZiAoIWlzRGVtbykge1xuICAgICAgICAgIHRoaXMub25PeHlnZW5EZWxpdmVyZWQoY2VsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHNwcml0ZSB0cmFuc2Zvcm0gJiBnbG93aW5nIHRyYWlsXG4gICAgICBjb25zdCBwdCA9IHRoaXMuY2lyY3VpdC5zYW1wbGVBdChjZWxsLnMpO1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKHB0LnR5LCBwdC50eCk7XG4gICAgICBjb25zdCBzY2FsZSA9IGNlbGwuYm9vc3RUaW1lciA+IDAgPyAwLjE0NSA6IDAuMTM7XG4gICAgICBjZWxsLnNwcml0ZT8uc2V0UG9zaXRpb24ocHQueCwgcHQueSkuc2V0Um90YXRpb24oYW5nbGUpLnNldFNjYWxlKHNjYWxlKTtcbiAgICAgIGNlbGwuc2hpZWxkUmluZz8uc2V0UG9zaXRpb24ocHQueCwgcHQueSkuc2V0VmlzaWJsZShjZWxsLnNoaWVsZGVkKTtcblxuICAgICAgY2VsbC50cmFpbC5wdXNoKHsgeDogcHQueCwgeTogcHQueSwgb3h5Z2VuYXRlZDogY2VsbC5veHlnZW5hdGVkIH0pO1xuICAgICAgaWYgKGNlbGwudHJhaWwubGVuZ3RoID4gMTApIGNlbGwudHJhaWwuc2hpZnQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uT3h5Z2VuRGVsaXZlcmVkKGNlbGw6IFJCQ0VudGl0eSk6IHZvaWQge1xuICAgIGNvbnN0IG11bHQgPSB0aGlzLnN0YW1pbmFSdXNoID8gMiA6IDE7XG4gICAgY29uc3QgZmF0aWd1ZUZhY3RvciA9IGNlbGwuZmF0aWd1ZSA+IDAuNSA/IDAuNyA6IDEuMDtcbiAgICBjb25zdCBvMkdhaW4gPSBNYXRoLnJvdW5kKDkgKiBtdWx0ICogZmF0aWd1ZUZhY3Rvcik7XG4gICAgY29uc3QgcHRzID0gTWF0aC5yb3VuZCgoNTAgKyB0aGlzLnN0cmVhayAqIDEwKSAqIG11bHQpO1xuXG4gICAgdGhpcy5vMkRlbGl2ZXJlZCArPSBtdWx0O1xuICAgIHRoaXMubXVzY2xlTzIgPSBNYXRoLm1pbigxMDAsIHRoaXMubXVzY2xlTzIgKyBvMkdhaW4pO1xuICAgIHRoaXMuc2NvcmUgKz0gcHRzO1xuICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgaWYgKHRoaXMuc3RyZWFrID4gdGhpcy5iZXN0UnVuU3RyZWFrKSB0aGlzLmJlc3RSdW5TdHJlYWsgPSB0aGlzLnN0cmVhaztcblxuICAgIC8vIEVuZHVyYW5jZSBNYXN0ZXJ5IFN0cmVhayBncmFudHMgdG91Z2hlciBjZWxsdWxhciBjb2F0cyBhdCA1LCAxMCwgMTVcbiAgICBjb25zdCBuZXdUaWVyID0gTWF0aC5taW4oMywgTWF0aC5mbG9vcih0aGlzLnN0cmVhayAvIDUpKTtcbiAgICBpZiAobmV3VGllciA+IHRoaXMuY29hdFRpZXIpIHtcbiAgICAgIHRoaXMuY29hdFRpZXIgPSBuZXdUaWVyO1xuICAgICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2VsbHMpIHtcbiAgICAgICAgYy5zaGllbGRlZCA9IHRydWU7XG4gICAgICAgIGMuc2hpZWxkUmluZz8uc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIE1VU0NMRVNfUE9TLngsXG4gICAgICAgIE1VU0NMRVNfUE9TLnkgLSA1NCxcbiAgICAgICAgYEVORFVSQU5DRSBDT0FUIFRJRVIgJHt0aGlzLmNvYXRUaWVyfSFgLFxuICAgICAgICAnI0ZGQ0MzMycsXG4gICAgICApO1xuICAgIH1cblxuICAgIHRoaXMuc291bmRFbmdpbmUucGxheU11c2NsZURlbGl2ZXIodGhpcy5zdGFtaW5hUnVzaCk7XG4gICAgdGhpcy5wdWxzZVJpbmdzLnB1c2goe1xuICAgICAgeDogTVVTQ0xFU19QT1MueCxcbiAgICAgIHk6IE1VU0NMRVNfUE9TLnksXG4gICAgICByYWRpdXM6IDE4LFxuICAgICAgbWF4UmFkaXVzOiA3NixcbiAgICAgIGNvbG9yOiB0aGlzLnN0YW1pbmFSdXNoID8gQ09MT1JfR09MRCA6IENPTE9SX0VNRVJBTEQsXG4gICAgICBhbHBoYTogMC45LFxuICAgICAgbGluZVdpZHRoOiAzLFxuICAgIH0pO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICBNVVNDTEVTX1BPUy54LFxuICAgICAgTVVTQ0xFU19QT1MueSAtIDMwLFxuICAgICAgYCske3B0c30gT1x1MjA4MiBERUxJVkVSRUQhYCxcbiAgICAgIHRoaXMuc3RhbWluYVJ1c2ggPyAnI0ZGRTA2NicgOiAnIzIyRUU4OCcsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoUnVuKHJlc3VsdDogJ3ZpY3RvcnknIHwgJ2dhbWVvdmVyJyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gcmVzdWx0O1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYmVzdFJ1blN0cmVhayA+IHRoaXMuc2F2ZURhdGEuYmVzdFN0cmVhaykge1xuICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0U3RyZWFrID0gdGhpcy5iZXN0UnVuU3RyZWFrO1xuICAgIH1cbiAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlRGF0YSk7XG5cbiAgICBpZiAocmVzdWx0ID09PSAndmljdG9yeScpIHRoaXMuc291bmRFbmdpbmUucGxheVZpY3RvcnkoKTtcbiAgICBlbHNlIHRoaXMuc291bmRFbmdpbmUucGxheUdhbWVPdmVyKCk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnJlYnVpbGRPdmVybGF5Q29udGVudCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVGbG9hdGluZ1RleHRzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGZ0IG9mIHRoaXMuZmxvYXRpbmdUZXh0cykge1xuICAgICAgZnQubGlmZSAtPSBkdDtcbiAgICAgIGZ0LnRleHQueSArPSBmdC52eSAqIGR0O1xuICAgICAgZnQudGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCBmdC5saWZlIC8gZnQubWF4TGlmZSkpO1xuICAgICAgaWYgKGZ0LmxpZmUgPD0gMCkgZnQudGV4dC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuZmxvYXRpbmdUZXh0cyA9IHRoaXMuZmxvYXRpbmdUZXh0cy5maWx0ZXIoKGZ0KSA9PiBmdC5saWZlID4gMCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVB1bHNlUmluZ3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnB1bHNlUmluZ3MpIHtcbiAgICAgIHIucmFkaXVzICs9IChyLm1heFJhZGl1cyAtIHIucmFkaXVzKSAqIE1hdGgubWluKDEsIGR0ICogNi41KSArIGR0ICogNDA7XG4gICAgICByLmFscGhhIC09IGR0ICogMS45O1xuICAgIH1cbiAgICB0aGlzLnB1bHNlUmluZ3MgPSB0aGlzLnB1bHNlUmluZ3MuZmlsdGVyKChyKSA9PiByLmFscGhhID4gMC4wMik7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNjaGVtYXRpYygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5zY2hlbWF0aWNHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gMS4gRHJhdyBhbmF0b21pY2FsIDQtY2hhbWJlcmVkIEhlYXJ0IGhvdXNpbmcgd2l0aCByaHl0aG1pYyBoZWFydGJlYXQgcHVsc2VcbiAgICBjb25zdCBzID0gdGhpcy5oZWFydEJlYXRTY2FsZTtcbiAgICBjb25zdCBoY1ggPSBIRUFSVF9DRU5URVIueDtcbiAgICBjb25zdCBoY1kgPSBIRUFSVF9DRU5URVIueTtcblxuICAgIC8vIE91dGVyIHBlcmljYXJkaWFsIGdsb3dcbiAgICBjb25zdCBnbG93Q29sb3IgPSB0aGlzLnByZXNzdXJlRmxhc2ggPiAwLjEgPyAweGZmNDQzMyA6IDB4MjY0NDcwO1xuICAgIGcubGluZVN0eWxlKDMsIGdsb3dDb2xvciwgMC4zNSArIHRoaXMucHJlc3N1cmVGbGFzaCAqIDAuNSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChoY1ggLSAyMjQgKiBzLCBoY1kgLSAxMjggKiBzLCA0NDggKiBzLCAyNTYgKiBzLCA1NCk7XG5cbiAgICAvLyBSaWdodCBIZWFydCBoYWxmIChEZW94eWdlbmF0ZWQgXHUyMDE0IENvYmFsdCBCbHVlLCB2aWV3ZXIncyBMRUZUKVxuICAgIGcuZmlsbFN0eWxlKENPTE9SX0NPQkFMVF9ERUVQLCAwLjcyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChoY1ggLSAyMTAgKiBzLCBoY1kgLSAxMTYgKiBzLCAyMDQgKiBzLCAyMzIgKiBzLCB7XG4gICAgICB0bDogNDQsXG4gICAgICBibDogNDQsXG4gICAgICB0cjogOCxcbiAgICAgIGJyOiA4LFxuICAgIH0pO1xuICAgIGcubGluZVN0eWxlKDMuNSwgQ09MT1JfQ09CQUxULCAwLjkpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoaGNYIC0gMjEwICogcywgaGNZIC0gMTE2ICogcywgMjA0ICogcywgMjMyICogcywge1xuICAgICAgdGw6IDQ0LFxuICAgICAgYmw6IDQ0LFxuICAgICAgdHI6IDgsXG4gICAgICBicjogOCxcbiAgICB9KTtcblxuICAgIC8vIExlZnQgSGVhcnQgaGFsZiAoT3h5Z2VuYXRlZCBcdTIwMTQgQnJpZ2h0IFNjYXJsZXQsIHZpZXdlcidzIFJJR0hUKVxuICAgIGcuZmlsbFN0eWxlKENPTE9SX1NDQVJMRVRfREVFUCwgMC43NCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoaGNYICsgNiAqIHMsIGhjWSAtIDExNiAqIHMsIDIwNCAqIHMsIDIzMiAqIHMsIHtcbiAgICAgIHRsOiA4LFxuICAgICAgYmw6IDgsXG4gICAgICB0cjogNDQsXG4gICAgICBicjogNDQsXG4gICAgfSk7XG4gICAgZy5saW5lU3R5bGUoMy41LCBDT0xPUl9TQ0FSTEVULCAwLjkyKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGhjWCArIDYgKiBzLCBoY1kgLSAxMTYgKiBzLCAyMDQgKiBzLCAyMzIgKiBzLCB7XG4gICAgICB0bDogOCxcbiAgICAgIGJsOiA4LFxuICAgICAgdHI6IDQ0LFxuICAgICAgYnI6IDQ0LFxuICAgIH0pO1xuXG4gICAgLy8gTm90aWNlYWJseSBUSElDS0VSIE1VU0NVTEFSIFdBTEwgb24gTGVmdCBWZW50cmljbGUgKGJvdHRvbS1yaWdodCBjaGFtYmVyISlcbiAgICBnLmxpbmVTdHlsZSgxMSwgMHhmZjJhNGIsIDAuNzIpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oaGNYICsgMTQgKiBzLCBoY1kgKyAxMTIgKiBzKTtcbiAgICBnLmxpbmVUbyhoY1ggKyAxNzggKiBzLCBoY1kgKyAxMTIgKiBzKTtcbiAgICBnLmFyYyhoY1ggKyAxNzIgKiBzLCBoY1kgKyA3NiAqIHMsIDM2ICogcywgTWF0aC5QSSAvIDIsIDAsIHRydWUpO1xuICAgIGcubGluZVRvKGhjWCArIDIwOCAqIHMsIGhjWSArIDE0ICogcyk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBDZW50cmFsIFNlcHR1bSBkaXZpZGluZyB3YWxsIChwcmV2ZW50cyBibG9vZCBtaXhpbmchKVxuICAgIGcuZmlsbFN0eWxlKDB4MWIyYzRhLCAwLjk1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChoY1ggLSA3LCBoY1kgLSAxMTIgKiBzLCAxNCwgMjI0ICogcywgNik7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweDdkYTRkNCwgMC43NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChoY1ggLSA3LCBoY1kgLSAxMTIgKiBzLCAxNCwgMjI0ICogcywgNik7XG5cbiAgICAvLyBTdWJ0bGUgaG9yaXpvbnRhbCBhdHJpdW0vdmVudHJpY2xlIGRpdmlkZXIgbGluZXMgaW5zaWRlIGNoYW1iZXJzXG4gICAgZy5saW5lU3R5bGUoMiwgQ09MT1JfQ09CQUxULCAwLjQ1KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGhjWCAtIDIwNCAqIHMsIGhjWSwgaGNYIC0gMTAsIGhjWSk7XG4gICAgZy5saW5lU3R5bGUoMiwgQ09MT1JfU0NBUkxFVCwgMC40NSk7XG4gICAgZy5saW5lQmV0d2VlbihoY1ggKyAxMCwgaGNZLCBoY1ggKyAyMDQgKiBzLCBoY1kpO1xuXG4gICAgLy8gMi4gRHJhdyBEdWFsLUxvb3AgQ2FwaWxsYXJ5IFZlc3NlbCBSYWlsc1xuICAgIGNvbnN0IHNhbXBsZXMgPSB0aGlzLmNpcmN1aXQuc2FtcGxlcztcbiAgICBjb25zdCBuID0gc2FtcGxlcy5sZW5ndGg7XG5cbiAgICAvLyBPdXRlciBnbG93aW5nIHZlc3NlbCB3YWxsXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBzYW1wbGVzW2ldO1xuICAgICAgY29uc3QgYiA9IHNhbXBsZXNbKGkgKyAxKSAlIG5dO1xuICAgICAgY29uc3QgY29sID0gYS5veHlnZW5hdGVkID8gQ09MT1JfU0NBUkxFVCA6IENPTE9SX0NPQkFMVDtcbiAgICAgIGcubGluZVN0eWxlKDI0LCBjb2wsIDAuMjIpO1xuICAgICAgZy5saW5lQmV0d2VlbihhLngsIGEueSwgYi54LCBiLnkpO1xuICAgIH1cbiAgICAvLyBJbm5lciBkYXJrIHZlc3NlbCBsdW1lblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gc2FtcGxlc1tpXTtcbiAgICAgIGNvbnN0IGIgPSBzYW1wbGVzWyhpICsgMSkgJSBuXTtcbiAgICAgIGcubGluZVN0eWxlKDE2LCAweDA5MTIyNCwgMC44OCk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGEueCwgYS55LCBiLngsIGIueSk7XG4gICAgfVxuICAgIC8vIENyaXNwIGdsb3dpbmcgY2VudGVyIHJhaWxcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgICAgY29uc3QgYSA9IHNhbXBsZXNbaV07XG4gICAgICBjb25zdCBiID0gc2FtcGxlc1soaSArIDEpICUgbl07XG4gICAgICBjb25zdCBjb2wgPSBhLm94eWdlbmF0ZWQgPyAweGZmNGQ2YSA6IDB4M2I4Y2ZmO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCBjb2wsIDAuNzgpO1xuICAgICAgZy5saW5lQmV0d2VlbihhLngsIGEueSwgYi54LCBiLnkpO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGVkIGRpcmVjdGlvbmFsIGZsb3cgY2hldnJvbnMgYWxvbmcgdGhlIHJhaWxzXG4gICAgY29uc3QgY2hldnJvbkNvdW50ID0gMjY7XG4gICAgZm9yIChsZXQgayA9IDA7IGsgPCBjaGV2cm9uQ291bnQ7IGsrKykge1xuICAgICAgY29uc3Qgc1BvcyA9IChrIC8gY2hldnJvbkNvdW50ICsgdGhpcy5mbG93QW5pbU9mZnNldCAvIGNoZXZyb25Db3VudCkgJSAxO1xuICAgICAgY29uc3QgcHQgPSB0aGlzLmNpcmN1aXQuc2FtcGxlQXQoc1Bvcyk7XG4gICAgICBjb25zdCBjb2wgPSBwdC5veHlnZW5hdGVkID8gMHhmZjhkYTEgOiAweDdjYjhmZjtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIocHQudHksIHB0LnR4KTtcbiAgICAgIGNvbnN0IHNpemUgPSA2O1xuICAgICAgY29uc3QgdGlwWCA9IHB0LnggKyBNYXRoLmNvcyhhbmcpICogc2l6ZTtcbiAgICAgIGNvbnN0IHRpcFkgPSBwdC55ICsgTWF0aC5zaW4oYW5nKSAqIHNpemU7XG4gICAgICBjb25zdCBsWCA9IHB0LnggKyBNYXRoLmNvcyhhbmcgKyAyLjQpICogc2l6ZTtcbiAgICAgIGNvbnN0IGxZID0gcHQueSArIE1hdGguc2luKGFuZyArIDIuNCkgKiBzaXplO1xuICAgICAgY29uc3QgclggPSBwdC54ICsgTWF0aC5jb3MoYW5nIC0gMi40KSAqIHNpemU7XG4gICAgICBjb25zdCByWSA9IHB0LnkgKyBNYXRoLnNpbihhbmcgLSAyLjQpICogc2l6ZTtcbiAgICAgIGcubGluZVN0eWxlKDIsIGNvbCwgMC41OCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8obFgsIGxZKTtcbiAgICAgIGcubGluZVRvKHRpcFgsIHRpcFkpO1xuICAgICAgZy5saW5lVG8oclgsIHJZKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRHluYW1pYygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5keW5hbWljR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIDEuIFJlbmRlciBBcnRlcmlhbCBTcGFzbSBDb250cmFjdGlvbnNcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMuc3Bhc21zKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIChzcC5hY3RpdmUgPyAxOCA6IDkpKTtcbiAgICAgIGNvbnN0IGNvbG9yID0gc3AuYWN0aXZlID8gMHhmZjNiMmYgOiAweGZmYWEzMztcbiAgICAgIGNvbnN0IHN0ZXBzID0gMTY7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgY29uc3QgczAgPSBzcC5zU3RhcnQgKyAoKHNwLnNFbmQgLSBzcC5zU3RhcnQpICogaSkgLyBzdGVwcztcbiAgICAgICAgY29uc3QgczEgPSBzcC5zU3RhcnQgKyAoKHNwLnNFbmQgLSBzcC5zU3RhcnQpICogKGkgKyAxKSkgLyBzdGVwcztcbiAgICAgICAgY29uc3QgcDAgPSB0aGlzLmNpcmN1aXQuc2FtcGxlQXQoczApO1xuICAgICAgICBjb25zdCBwMSA9IHRoaXMuY2lyY3VpdC5zYW1wbGVBdChzMSk7XG4gICAgICAgIGcubGluZVN0eWxlKHNwLmFjdGl2ZSA/IDI2IC0gcHVsc2UgKiA4IDogMjQsIGNvbG9yLCBzcC5hY3RpdmUgPyAwLjU1IDogMC4zNSk7XG4gICAgICAgIGcubGluZUJldHdlZW4ocDAueCwgcDAueSwgcDEueCwgcDEueSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gUmVuZGVyIFJCQyBwdWxzaW5nIGhlYXJ0YmVhdCBjb21ldCB0cmFpbHNcbiAgICBmb3IgKGNvbnN0IGNlbGwgb2YgdGhpcy5jZWxscykge1xuICAgICAgaWYgKGNlbGwudHJhaWwubGVuZ3RoIDwgMikgY29udGludWU7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IGNlbGwudHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IGNlbGwudHJhaWxbaSAtIDFdO1xuICAgICAgICBjb25zdCBiID0gY2VsbC50cmFpbFtpXTtcbiAgICAgICAgY29uc3QgZnJhYyA9IGkgLyBjZWxsLnRyYWlsLmxlbmd0aDtcbiAgICAgICAgY29uc3QgY29sID0gYi5veHlnZW5hdGVkID8gQ09MT1JfU0NBUkxFVCA6IENPTE9SX0NPQkFMVDtcbiAgICAgICAgZy5saW5lU3R5bGUoZnJhYyAqIChjZWxsLmJvb3N0VGltZXIgPiAwID8gMTAgOiA2KSwgY29sLCBmcmFjICogMC41Mik7XG4gICAgICAgIGcubGluZUJldHdlZW4oYS54LCBhLnksIGIueCwgYi55KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBSZW5kZXIgZXhwYW5kaW5nIHB1bHNlIHJpbmdzXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucHVsc2VSaW5ncykge1xuICAgICAgZy5saW5lU3R5bGUoci5saW5lV2lkdGgsIHIuY29sb3IsIE1hdGgubWF4KDAsIHIuYWxwaGEpKTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHIueCwgci55LCByLnJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gNC4gUmVuZGVyIDQgSW50ZXJhY3RpdmUgSGVhcnQgVmFsdmVzXG4gICAgZm9yIChjb25zdCBbaWQsIHZpc10gb2YgdGhpcy52YWx2ZVZpc3VhbHMuZW50cmllcygpKSB7XG4gICAgICBjb25zdCBkZWYgPSB2aXMuZGVmO1xuICAgICAgY29uc3Qgb3BlbiA9IHRoaXMudmFsdmVzT3BlbltpZF07XG4gICAgICBjb25zdCBzaG91bGRCZU9wZW4gPVxuICAgICAgICAodGhpcy5oZWFydFBoYXNlID09PSAnZGlhc3RvbGUnICYmIGRlZi5ncm91cCA9PT0gJ2F2JykgfHxcbiAgICAgICAgKHRoaXMuaGVhcnRQaGFzZSA9PT0gJ3N5c3RvbGUnICYmIGRlZi5ncm91cCA9PT0gJ3NlbWlsdW5hcicpO1xuXG4gICAgICAvLyBTdWJ0bGUgcGhhc2UgZ3VpZGFuY2UgaGFsb1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgc2hvdWxkQmVPcGVuICYmICFvcGVuKSB7XG4gICAgICAgIGNvbnN0IGJsaW5rID0gMC40ICsgMC41ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMTApO1xuICAgICAgICBnLmxpbmVTdHlsZSgzLCAweGZmZTA2NiwgYmxpbmspO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShkZWYueCwgZGVmLnksIDI4ICsgYmxpbmsgKiA1KTtcbiAgICAgIH1cblxuICAgICAgLy8gVmFsdmUgaG91c2luZyByaW5nXG4gICAgICBjb25zdCBiYXNlQ29sID0gZGVmLnNpZGUgPT09ICdibHVlJyA/IENPTE9SX0NPQkFMVCA6IENPTE9SX1NDQVJMRVQ7XG4gICAgICBnLmZpbGxTdHlsZSgweDBiMTUyNiwgMC45Mik7XG4gICAgICBnLmZpbGxDaXJjbGUoZGVmLngsIGRlZi55LCAyMik7XG4gICAgICBnLmxpbmVTdHlsZSgzLCBvcGVuID8gQ09MT1JfRU1FUkFMRCA6IGJhc2VDb2wsIDAuOTUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoZGVmLngsIGRlZi55LCAyMik7XG5cbiAgICAgIC8vIFZhbHZlIGxlYWZsZXRzIChvcGVuIGFsb25nIGZsb3cgdnMgY2xvc2VkIHBlcnBlbmRpY3VsYXIgdG8gZmxvdylcbiAgICAgIGNvbnN0IGZsb3dBbmdsZSA9IGRlZi5hbmdsZTtcbiAgICAgIGNvbnN0IHBlcnAgPSBmbG93QW5nbGUgKyBNYXRoLlBJIC8gMjtcbiAgICAgIGNvbnN0IGZsYXBMZW4gPSAxNTtcblxuICAgICAgY29uc3QgbGVmdEJhc2VYID0gZGVmLnggKyBNYXRoLmNvcyhwZXJwKSAqIDE2O1xuICAgICAgY29uc3QgbGVmdEJhc2VZID0gZGVmLnkgKyBNYXRoLnNpbihwZXJwKSAqIDE2O1xuICAgICAgY29uc3QgcmlnaHRCYXNlWCA9IGRlZi54IC0gTWF0aC5jb3MocGVycCkgKiAxNjtcbiAgICAgIGNvbnN0IHJpZ2h0QmFzZVkgPSBkZWYueSAtIE1hdGguc2luKHBlcnApICogMTY7XG5cbiAgICAgIGlmIChvcGVuKSB7XG4gICAgICAgIC8vIExlYWZsZXRzIHN3dW5nIGZvcndhcmQgYWxvbmcgZmxvd1xuICAgICAgICBjb25zdCB0aXBBbmdsZUwgPSBmbG93QW5nbGUgLSAwLjI1O1xuICAgICAgICBjb25zdCB0aXBBbmdsZVIgPSBmbG93QW5nbGUgKyAwLjI1O1xuICAgICAgICBnLmxpbmVTdHlsZSg0LCBDT0xPUl9FTUVSQUxELCAxKTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihcbiAgICAgICAgICBsZWZ0QmFzZVgsXG4gICAgICAgICAgbGVmdEJhc2VZLFxuICAgICAgICAgIGxlZnRCYXNlWCArIE1hdGguY29zKHRpcEFuZ2xlTCkgKiBmbGFwTGVuLFxuICAgICAgICAgIGxlZnRCYXNlWSArIE1hdGguc2luKHRpcEFuZ2xlTCkgKiBmbGFwTGVuLFxuICAgICAgICApO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKFxuICAgICAgICAgIHJpZ2h0QmFzZVgsXG4gICAgICAgICAgcmlnaHRCYXNlWSxcbiAgICAgICAgICByaWdodEJhc2VYICsgTWF0aC5jb3ModGlwQW5nbGVSKSAqIGZsYXBMZW4sXG4gICAgICAgICAgcmlnaHRCYXNlWSArIE1hdGguc2luKHRpcEFuZ2xlUikgKiBmbGFwTGVuLFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gTGVhZmxldHMgc2VhbGVkIHRpZ2h0bHkgYWNyb3NzIHRoZSB2ZXNzZWxcbiAgICAgICAgZy5saW5lU3R5bGUoNC41LCAweGZmNWE3MywgMSk7XG4gICAgICAgIGcubGluZUJldHdlZW4obGVmdEJhc2VYLCBsZWZ0QmFzZVksIHJpZ2h0QmFzZVgsIHJpZ2h0QmFzZVkpO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdmFsdmUgYmFkZ2VcbiAgICAgIGNvbnN0IGx4ID0gZGVmLnggKyBkZWYubGFiZWxPZmZzZXRYO1xuICAgICAgY29uc3QgbHkgPSBkZWYueSArIGRlZi5sYWJlbE9mZnNldFk7XG4gICAgICB2aXMubGFiZWxCZy5jbGVhcigpO1xuICAgICAgdmlzLmxhYmVsQmcuZmlsbFN0eWxlKDB4MDkxMTIwLCAwLjg4KTtcbiAgICAgIHZpcy5sYWJlbEJnLmZpbGxSb3VuZGVkUmVjdChseCAtIDU0LCBseSAtIDE4LCAxMDgsIDM2LCA3KTtcbiAgICAgIHZpcy5sYWJlbEJnLmxpbmVTdHlsZSgxLjYsIG9wZW4gPyBDT0xPUl9FTUVSQUxEIDogYmFzZUNvbCwgMC44NSk7XG4gICAgICB2aXMubGFiZWxCZy5zdHJva2VSb3VuZGVkUmVjdChseCAtIDU0LCBseSAtIDE4LCAxMDgsIDM2LCA3KTtcbiAgICAgIHZpcy5zdGF0ZVRleHQuc2V0VGV4dChvcGVuID8gJ09QRU4nIDogJ0NMT1NFRCcpO1xuICAgICAgdmlzLnN0YXRlVGV4dC5zZXRDb2xvcihvcGVuID8gJyMyMkVFODgnIDogJyNGRjczOEInKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgb3JnYW4gcHVsc2VcbiAgICBjb25zdCBsdW5nU2NhbGUgPSAwLjQ1ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMi4yKSAqIDAuMDEyO1xuICAgIHRoaXMubHVuZ3NTcHJpdGUuc2V0U2NhbGUobHVuZ1NjYWxlKTtcbiAgICBjb25zdCBtdXNjbGVTY2FsZSA9IDAuNDggKyAodGhpcy5zdGFtaW5hUnVzaCA/IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDkpICogMC4wMTggOiAwKTtcbiAgICB0aGlzLm11c2NsZVNwcml0ZS5zZXRTY2FsZShtdXNjbGVTY2FsZSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3QgdyA9IHRoaXMudmlld1c7XG4gICAgY29uc3QgaCA9IHRoaXMudmlld0g7XG4gICAgY29uc3QgY29tcGFjdCA9IHcgPCA5MDAgfHwgaCA8IDQ2MDtcbiAgICBjb25zdCBsZWZ0U2FmZSA9IHRoaXMuaXNDb2Fyc2VQb2ludGVyIHx8IGNvbXBhY3QgPyA1MiA6IDE2O1xuICAgIGNvbnN0IHJpZ2h0U2FmZSA9IDE2O1xuICAgIGNvbnN0IHRvcEJhckggPSBjb21wYWN0ID8gNDggOiA1NDtcbiAgICBjb25zdCBnID0gdGhpcy5odWRHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gVG9wIEhVRCBiYWNraW5nIGJhclxuICAgIGcuZmlsbFN0eWxlKDB4MDgxMDFmLCAwLjg2KTtcbiAgICBnLmZpbGxSZWN0KDAsIDAsIHcsIHRvcEJhckgpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHgyNDNiNjAsIDAuODUpO1xuICAgIGcubGluZUJldHdlZW4oMCwgdG9wQmFySCwgdywgdG9wQmFySCk7XG5cbiAgICAvLyBNdXNjbGUgTzIgJiBIZWFydCBJbnRlZ3JpdHkgcHJvZ3Jlc3MgYmFyc1xuICAgIGNvbnN0IGJhclcgPSBjb21wYWN0ID8gTWF0aC5taW4oMTMwLCAodyAtIDM0MCkgLyAyKSA6IDE2NTtcbiAgICBjb25zdCBiYXJIID0gMTA7XG4gICAgY29uc3QgYmFyWSA9IDI4O1xuICAgIGNvbnN0IG11c2NsZVggPSBsZWZ0U2FmZSArIDY7XG4gICAgY29uc3QgaW50ZWdYID0gbXVzY2xlWCArIE1hdGgubWF4KDExNSwgYmFyVykgKyAoY29tcGFjdCA/IDE4IDogMjgpO1xuXG4gICAgLy8gTXVzY2xlIE8yIGJhclxuICAgIGcuZmlsbFN0eWxlKDB4MWEyNjNlLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChtdXNjbGVYLCBiYXJZLCBNYXRoLm1heCgxMDAsIGJhclcpLCBiYXJILCA0KTtcbiAgICBjb25zdCBtRnJhYyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMubXVzY2xlTzIgLyAxMDAsIDAsIDEpO1xuICAgIGcuZmlsbFN0eWxlKG1GcmFjIDwgMC4zID8gMHhmZjNiMmYgOiBDT0xPUl9TQ0FSTEVULCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChtdXNjbGVYLCBiYXJZLCBNYXRoLm1heCgxMDAsIGJhclcpICogbUZyYWMsIGJhckgsIDQpO1xuXG4gICAgLy8gVmVzc2VsIEludGVncml0eSBiYXJcbiAgICBnLmZpbGxTdHlsZSgweDFhMjYzZSwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoaW50ZWdYLCBiYXJZLCBNYXRoLm1heCgxMDAsIGJhclcpLCBiYXJILCA0KTtcbiAgICBjb25zdCBpRnJhYyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuaGVhcnRJbnRlZ3JpdHkgLyAxMDAsIDAsIDEpO1xuICAgIGcuZmlsbFN0eWxlKGlGcmFjIDwgMC4zID8gMHhmZjg4MzMgOiBDT0xPUl9DT0JBTFQsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGludGVnWCwgYmFyWSwgTWF0aC5tYXgoMTAwLCBiYXJXKSAqIGlGcmFjLCBiYXJILCA0KTtcblxuICAgIC8vIFVwZGF0ZSB0b3AgSFVEIHRleHRzXG4gICAgY29uc3Qgd2F2ZSA9IFdBVkVTW3RoaXMud2F2ZUluZGV4XTtcbiAgICB0aGlzLmh1ZE11c2NsZUxhYmVsLnNldFRleHQoYE1VU0NMRSBPXHUyMDgyICAke01hdGgucm91bmQodGhpcy5tdXNjbGVPMil9JWApO1xuICAgIHRoaXMuaHVkSW50ZWdyaXR5TGFiZWwuc2V0VGV4dChgSU5URUdSSVRZICAke01hdGgucm91bmQodGhpcy5oZWFydEludGVncml0eSl9JWApO1xuICAgIHRoaXMuaHVkV2F2ZVRleHQuc2V0VGV4dChgVyR7d2F2ZS53YXZlfSBcdTIwMjIgJHt3YXZlLm5hbWV9YCk7XG4gICAgdGhpcy5odWRPMlRleHQuc2V0VGV4dChgT1x1MjA4MiAke3RoaXMubzJEZWxpdmVyZWR9IC8gJHt3YXZlLnRhcmdldE8yfWApO1xuICAgIHRoaXMuaHVkU2NvcmVUZXh0LnNldFRleHQoYFNDT1JFICR7dGhpcy5zY29yZX1gKTtcbiAgICB0aGlzLmh1ZFN0cmVha1RleHQuc2V0VGV4dChcbiAgICAgIHRoaXMuY29hdFRpZXIgPiAwID8gYFNUUkVBSyB4JHt0aGlzLnN0cmVha30gXHUyMDIyIENPQVQgVCR7dGhpcy5jb2F0VGllcn1gIDogYFNUUkVBSyB4JHt0aGlzLnN0cmVha31gLFxuICAgICk7XG4gICAgdGhpcy5odWRSdXNoQmFubmVyLnNldFZpc2libGUodGhpcy5zdGFtaW5hUnVzaCk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvblxuICAgIHRoaXMubXV0ZUJ0bkJnLmNsZWFyKCk7XG4gICAgY29uc3QgbXggPSB0aGlzLm11dGVCdG5ab25lLng7XG4gICAgY29uc3QgbXkgPSB0aGlzLm11dGVCdG5ab25lLnk7XG4gICAgY29uc3QgbXcgPSB0aGlzLm11dGVCdG5ab25lLndpZHRoO1xuICAgIGNvbnN0IG1oID0gdGhpcy5tdXRlQnRuWm9uZS5oZWlnaHQ7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFN0eWxlKDB4MTMyMjNhLCAwLjk1KTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsUm91bmRlZFJlY3QobXggLSBtdyAvIDIsIG15IC0gbWggLyAyLCBtdywgbWgsIDcpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmxpbmVTdHlsZSgxLjUsIDB4M2I2MDk2LCAwLjkpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KG14IC0gbXcgLyAyLCBteSAtIG1oIC8gMiwgbXcsIG1oLCA3KTtcblxuICAgIC8vIEJvdHRvbSBFQ0cgLyBMdWItRHViIFJoeXRobSBCYXJcbiAgICBjb25zdCBib3RIID0gY29tcGFjdCA/IDUyIDogNjA7XG4gICAgY29uc3QgYm90WSA9IGggLSBib3RIIC8gMiAtIDg7XG4gICAgY29uc3QgcHVtcFcgPSB0aGlzLnB1bXBCdG5ab25lLndpZHRoO1xuICAgIGNvbnN0IHB1bXBIID0gdGhpcy5wdW1wQnRuWm9uZS5oZWlnaHQ7XG4gICAgY29uc3QgcHVtcFggPSB0aGlzLnB1bXBCdG5ab25lLng7XG5cbiAgICBjb25zdCBlY2dXID0gY29tcGFjdCA/IDIyMCA6IDI5NjtcbiAgICBjb25zdCBlY2dIID0gY29tcGFjdCA/IDQ0IDogNDY7XG4gICAgY29uc3QgZWNnWCA9IHB1bXBYIC0gcHVtcFcgLyAyIC0gZWNnVyAtIDE0O1xuICAgIGNvbnN0IGVjZ1kgPSBib3RZIC0gZWNnSCAvIDI7XG5cbiAgICBnLmZpbGxTdHlsZSgweDA5MTMyNSwgMC45Mik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoZWNnWCwgZWNnWSwgZWNnVywgZWNnSCwgOSk7XG4gICAgZy5saW5lU3R5bGUoMS42LCAweDJjNGE3NSwgMC45KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGVjZ1gsIGVjZ1ksIGVjZ1csIGVjZ0gsIDkpO1xuXG4gICAgLy8gU3lzdG9sZSBcIkxVQi1EVUIgUFVNUCBaT05FXCIgaGlnaGxpZ2h0IGluc2lkZSBFQ0cgdHJhY2tcbiAgICBjb25zdCB0cmFja1ggPSBlY2dYICsgMTI7XG4gICAgY29uc3QgdHJhY2tXID0gZWNnVyAtIDI0O1xuICAgIGNvbnN0IHRyYWNrWSA9IGJvdFkgKyA4O1xuICAgIGcuZmlsbFN0eWxlKDB4MTUyNTQwLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh0cmFja1gsIHRyYWNrWSAtIDYsIHRyYWNrVywgMTIsIDUpO1xuXG4gICAgY29uc3Qgc3lzU3RhcnQgPSB0cmFja1ggKyB0cmFja1cgKiAwLjQ1O1xuICAgIGNvbnN0IHN5c1dpZHRoID0gdHJhY2tXICogMC4zO1xuICAgIGcuZmlsbFN0eWxlKENPTE9SX1NDQVJMRVQsIDAuNDIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHN5c1N0YXJ0LCB0cmFja1kgLSA2LCBzeXNXaWR0aCwgMTIsIDQpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgQ09MT1JfU0NBUkxFVCwgMC45KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHN5c1N0YXJ0LCB0cmFja1kgLSA2LCBzeXNXaWR0aCwgMTIsIDQpO1xuXG4gICAgLy8gTW92aW5nIGJlYXQgY3Vyc29yXG4gICAgY29uc3QgY3Vyc29yWCA9IHRyYWNrWCArIHRyYWNrVyAqIHRoaXMuYmVhdFBoYXNlO1xuICAgIGcuZmlsbFN0eWxlKHRoaXMuaGVhcnRQaGFzZSA9PT0gJ3N5c3RvbGUnID8gMHhmZjRkNmEgOiAweDRkYTNmZiwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGN1cnNvclgsIHRyYWNrWSwgNyk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIDAuOTUpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGN1cnNvclgsIHRyYWNrWSwgNyk7XG5cbiAgICAvLyBQaGFzZSBoaW50IHRleHRcbiAgICBjb25zdCBpc1N5c3RvbGUgPSB0aGlzLmhlYXJ0UGhhc2UgPT09ICdzeXN0b2xlJztcbiAgICB0aGlzLmh1ZFBoYXNlSGludC5zZXRUZXh0KFxuICAgICAgaXNTeXN0b2xlID8gJ0xVQi1EVUIgUFVNUCEgT1BFTiAyICYgNCArIFBVTVAnIDogJ0ZJTEwgUEhBU0U6IE9QRU4gMSAmIDMnLFxuICAgICk7XG4gICAgdGhpcy5odWRQaGFzZUhpbnQuc2V0Q29sb3IoaXNTeXN0b2xlID8gJyNGRjhEQTEnIDogJyM4RUMwRkYnKTtcbiAgICB0aGlzLmh1ZFBoYXNlSGludC5zZXRQb3NpdGlvbihlY2dYICsgZWNnVyAvIDIsIGVjZ1kgKyAxMyk7XG5cbiAgICAvLyBQdW1wIGJ1dHRvbiAoZ2xvd3MgYnJpZ2h0bHkgaW4gc3lzdG9sZSBiZWF0IHdpbmRvdyEpXG4gICAgdGhpcy5wdW1wQnRuQmcuY2xlYXIoKTtcbiAgICBjb25zdCBpbkJlYXQgPSB0aGlzLmJlYXRQaGFzZSA+PSAwLjQ0ICYmIHRoaXMuYmVhdFBoYXNlIDw9IDAuNzg7XG4gICAgY29uc3QgcEZpbGwgPSBpbkJlYXQgPyAweGZmM2I1YyA6IDB4YTMxYTM0O1xuICAgIHRoaXMucHVtcEJ0bkJnLmZpbGxTdHlsZShwRmlsbCwgMC45Nik7XG4gICAgdGhpcy5wdW1wQnRuQmcuZmlsbFJvdW5kZWRSZWN0KHB1bXBYIC0gcHVtcFcgLyAyLCBib3RZIC0gcHVtcEggLyAyLCBwdW1wVywgcHVtcEgsIDkpO1xuICAgIHRoaXMucHVtcEJ0bkJnLmxpbmVTdHlsZShpbkJlYXQgPyAyLjUgOiAxLjUsIGluQmVhdCA/IDB4ZmZmZmZmIDogMHhmZjhkYTEsIDAuOTUpO1xuICAgIHRoaXMucHVtcEJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KHB1bXBYIC0gcHVtcFcgLyAyLCBib3RZIC0gcHVtcEggLyAyLCBwdW1wVywgcHVtcEgsIDkpO1xuICB9XG5cbiAgcHVibGljIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHdhdmUgPSBXQVZFU1t0aGlzLndhdmVJbmRleF07XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLmNlaWwodGhpcy5oZWFydEludGVncml0eSAvIDI1KSksXG4gICAgICBvMkRlbGl2ZXJlZDogdGhpcy5vMkRlbGl2ZXJlZCxcbiAgICAgIHRhcmdldE8yOiB3YXZlLnRhcmdldE8yLFxuICAgICAgbXVzY2xlTzI6IE1hdGgucm91bmQodGhpcy5tdXNjbGVPMiksXG4gICAgICBoZWFydEludGVncml0eTogTWF0aC5yb3VuZCh0aGlzLmhlYXJ0SW50ZWdyaXR5KSxcbiAgICAgIHdhdmU6IHdhdmUud2F2ZSxcbiAgICAgIHdhdmVOYW1lOiB3YXZlLm5hbWUsXG4gICAgICBicG06IHdhdmUuYnBtICsgKHRoaXMuc3RhbWluYVJ1c2ggPyAxNCA6IDApLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFJ1blN0cmVhayxcbiAgICAgIGNvYXRUaWVyOiB0aGlzLmNvYXRUaWVyLFxuICAgICAgc3RhbWluYVJ1c2g6IHRoaXMuc3RhbWluYVJ1c2gsXG4gICAgICBoZWFydFBoYXNlOiB0aGlzLmhlYXJ0UGhhc2UsXG4gICAgICB2YWx2ZXM6IHsgLi4udGhpcy52YWx2ZXNPcGVuIH0sXG4gICAgICBhY3RpdmVDZWxsczogdGhpcy5jZWxscy5sZW5ndGgsXG4gICAgICBwbGFxdWVzOiB0aGlzLnBsYXF1ZXMubGVuZ3RoLFxuICAgICAgcGxhdGVsZXRzOiB0aGlzLnBsYXRlbGV0cy5sZW5ndGgsXG4gICAgICBtdXRlZDogdGhpcy5zb3VuZEVuZ2luZS5pc011dGVkKCksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogSEVBUlRfQ0VOVEVSLngsXG4gICAgICAgIHk6IEhFQVJUX0NFTlRFUi55LFxuICAgICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2NlbmUgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICAgIHNjZW5lLnJlbmRlclNjaGVtYXRpYygpO1xuICAgICAgICBzY2VuZS5yZW5kZXJEeW5hbWljKCk7XG4gICAgICAgIHNjZW5lLnJlbmRlckh1ZCgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzY2VuZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2NlbmUucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgICAgICBzY2VuZS5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgICByZXN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICAgICAgc2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgICB9LFxuICAgICAgdG9nZ2xlVmFsdmUoaWQ6IFZhbHZlSWQpOiB2b2lkIHtcbiAgICAgICAgc2NlbmUudG9nZ2xlVmFsdmUoaWQpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJQdW1wKCk6IHZvaWQge1xuICAgICAgICBzY2VuZS50cmlnZ2VyUHVtcCgpO1xuICAgICAgfSxcbiAgICAgIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLnRvZ2dsZU11dGUoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImV4cG9ydCBjbGFzcyBTb3VuZEVuZ2luZSB7XG4gIHByaXZhdGUgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21BdWRpbzogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtQXVkaW8pIHtcbiAgICAgIHRoaXMuYmdtQXVkaW8ubXV0ZWQgPSBtdXRlZDtcbiAgICAgIGlmICghbXV0ZWQgJiYgdGhpcy51bmxvY2tlZCAmJiB0aGlzLmJnbUF1ZGlvLnBhdXNlZCkge1xuICAgICAgICB0aGlzLmJnbUF1ZGlvLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgd2luZG93LkF1ZGlvQ29udGV4dCB8fFxuICAgICAgICAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIHRoaXMuY3R4ID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG5cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXJ0QmdtKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRCZ20oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgaWYgKHRoaXMuYmdtQXVkaW8gJiYgIXRoaXMubXV0ZWQgJiYgdGhpcy5iZ21BdWRpby5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5iZ21BdWRpby5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2JnbV9wdWxzZS5tcDMnKTtcbiAgICAgIGF1ZGlvLmxvb3AgPSB0cnVlO1xuICAgICAgYXVkaW8udm9sdW1lID0gMC4yODtcbiAgICAgIGF1ZGlvLm11dGVkID0gdGhpcy5tdXRlZDtcbiAgICAgIHRoaXMuYmdtQXVkaW8gPSBhdWRpbztcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgYXVkaW8ucGxheSgpLmNhdGNoKCgpID0+IHtcbiAgICAgICAgICAvLyBXaWxsIHJldHJ5IG9uIG5leHQgdXNlciBnZXN0dXJlXG4gICAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gZmFsc2U7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2s6IHByb2NlZHVyYWwgcHVsc2Ugc3RpbGwgcnVuc1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVhZHkoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4KSByZXR1cm4gbnVsbDtcbiAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmN0eDtcbiAgfVxuXG4gIC8qKiBcIkxVQlwiIFx1MjAxNCBBViB2YWx2ZSBjbG9zdXJlIC8gdmVudHJpY3VsYXIgc3lzdG9sZSB0aHVtcCAqL1xuICBwdWJsaWMgcGxheUx1YigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLnJlYWR5KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNzYsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDM4LCBub3cgKyAwLjE0KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yOCwgbm93ICsgMC4wMTUpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE4KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTkpO1xuICB9XG5cbiAgLyoqIFwiRFVCXCIgXHUyMDE0IFNlbWlsdW5hciB2YWx2ZSBjbG9zdXJlIC8gZGlhc3RvbGUgc3RhcnQgKi9cbiAgcHVibGljIHBsYXlEdWIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5yZWFkeSgpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxMDYsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDU0LCBub3cgKyAwLjExKTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yMiwgbm93ICsgMC4wMSk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTMpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xNCk7XG4gIH1cblxuICBwdWJsaWMgcGxheVZhbHZlVG9nZ2xlKG9wZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLnJlYWR5KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBpZiAob3Blbikge1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgzNDAsIG5vdyk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNjIwLCBub3cgKyAwLjA2NSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNDgwLCBub3cpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDIyMCwgbm93ICsgMC4wNjUpO1xuICAgIH1cblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNCwgbm93ICsgMC4wMDgpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA3NSk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA4KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UHVtcChwZXJmZWN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5yZWFkeSgpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gRGVlcCBwcmVzc3VyaXplZCBiYXNzIHN1cmdlXG4gICAgY29uc3Qgc3ViID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBzdWJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBzdWIudHlwZSA9ICdzaW5lJztcbiAgICBzdWIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKHBlcmZlY3QgPyAxMTUgOiA4OCwgbm93KTtcbiAgICBzdWIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDYsIG5vdyArIDAuMjIpO1xuICAgIHN1YkdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBzdWJHYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUocGVyZmVjdCA/IDAuMzIgOiAwLjIsIG5vdyArIDAuMDE1KTtcbiAgICBzdWJHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yNCk7XG4gICAgc3ViLmNvbm5lY3Qoc3ViR2Fpbik7XG4gICAgc3ViR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgc3ViLnN0YXJ0KG5vdyk7XG4gICAgc3ViLnN0b3Aobm93ICsgMC4yNSk7XG5cbiAgICAvLyBDcmlzcCBoYXJtb25pYyBwaW5nIGZvciBwZXJmZWN0IGJlYXQgc3luY1xuICAgIGlmIChwZXJmZWN0KSB7XG4gICAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNV07XG4gICAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgbyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvLnR5cGUgPSAnc2luZSc7XG4gICAgICAgIG8uZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyArIGlkeCAqIDAuMDM1KTtcbiAgICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBpZHggKiAwLjAzNSk7XG4gICAgICAgIGcuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjExLCBub3cgKyBpZHggKiAwLjAzNSArIDAuMDEyKTtcbiAgICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGlkeCAqIDAuMDM1ICsgMC4yKTtcbiAgICAgICAgby5jb25uZWN0KGcpO1xuICAgICAgICBnLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgICAgby5zdGFydChub3cgKyBpZHggKiAwLjAzNSk7XG4gICAgICAgIG8uc3RvcChub3cgKyBpZHggKiAwLjAzNSArIDAuMjEpO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlPeHlnZW5Mb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMucmVhZHkoKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBmcmVxcyA9IFs1ODcuMzMsIDg4MF07XG4gICAgZnJlcXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93ICsgaWR4ICogMC4wNCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGlkeCAqIDAuMDQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMDksIG5vdyArIGlkeCAqIDAuMDQgKyAwLjAxKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBpZHggKiAwLjA0ICsgMC4xNik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgb3NjLnN0YXJ0KG5vdyArIGlkeCAqIDAuMDQpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgaWR4ICogMC4wNCArIDAuMTcpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlNdXNjbGVEZWxpdmVyKGlzUnVzaDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMucmVhZHkoKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBmcmVxcyA9IGlzUnVzaCA/IFs1MjMuMjUsIDY1OS4yNSwgMTA0Ni41XSA6IFs0NDAsIDY1OS4yNV07XG4gICAgZnJlcXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyArIGlkeCAqIDAuMDQ1KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgaWR4ICogMC4wNDUpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTEsIG5vdyArIGlkeCAqIDAuMDQ1ICsgMC4wMSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgaWR4ICogMC4wNDUgKyAwLjE5KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBvc2Muc3RhcnQobm93ICsgaWR4ICogMC4wNDUpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgaWR4ICogMC4wNDUgKyAwLjIpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlQbGFxdWVDbGVhcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLnJlYWR5KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDI4MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNzYwLCBub3cgKyAwLjA5KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTgsIG5vdyArIDAuMDEpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjEyKTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjEzKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UGxhdGVsZXREZWZsZWN0KCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMucmVhZHkoKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NxdWFyZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg3MjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDExODAsIG5vdyArIDAuMDcpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wOCwgbm93ICsgMC4wMDgpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA5KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjEpO1xuICB9XG5cbiAgcHVibGljIHBsYXlHbHVjb3NlUGlja3VwKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMucmVhZHkoKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IFs2NTkuMjUsIDgzMC42MSwgOTg3Ljc3LCAxMzE4LjVdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyArIGlkeCAqIDAuMDM1KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgaWR4ICogMC4wMzUpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMSwgbm93ICsgaWR4ICogMC4wMzUgKyAwLjAxKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBpZHggKiAwLjAzNSArIDAuMTYpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIG9zYy5zdGFydChub3cgKyBpZHggKiAwLjAzNSk7XG4gICAgICBvc2Muc3RvcChub3cgKyBpZHggKiAwLjAzNSArIDAuMTcpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlQcmVzc3VyZVdhcm4oKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5yZWFkeSgpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTk1LCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMTQ1LCBub3cgKyAwLjE2KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTIsIG5vdyArIDAuMDE1KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xOCk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xOSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUJsb3dvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5yZWFkeSgpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTQwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgzNiwgbm93ICsgMC4zMik7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjI0LCBub3cgKyAwLjAxMik7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMzQpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMzUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlXYXZlVXAoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5yZWFkeSgpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzQ0MCwgNTU0LjM3LCA2NTkuMjUsIDg4MF07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyArIGlkeCAqIDAuMDcpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBpZHggKiAwLjA3KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCBub3cgKyBpZHggKiAwLjA3ICsgMC4wMTUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGlkeCAqIDAuMDcgKyAwLjI1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBvc2Muc3RhcnQobm93ICsgaWR4ICogMC4wNyk7XG4gICAgICBvc2Muc3RvcChub3cgKyBpZHggKiAwLjA3ICsgMC4yNik7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVZpY3RvcnkoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5yZWFkeSgpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNSwgMTMxOC41XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93ICsgaWR4ICogMC4wOSk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGlkeCAqIDAuMDkpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTYsIG5vdyArIGlkeCAqIDAuMDkgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBpZHggKiAwLjA5ICsgMC4zOCk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgb3NjLnN0YXJ0KG5vdyArIGlkeCAqIDAuMDkpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgaWR4ICogMC4wOSArIDAuNCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUdhbWVPdmVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMucmVhZHkoKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IFszOTIsIDM0OS4yMywgMzExLjEzLCAyMzMuMDhdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cgKyBpZHggKiAwLjE0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgaWR4ICogMC4xNCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMiwgbm93ICsgaWR4ICogMC4xNCArIDAuMDIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGlkeCAqIDAuMTQgKyAwLjMpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIG9zYy5zdGFydChub3cgKyBpZHggKiAwLjE0KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIGlkeCAqIDAuMTQgKyAwLjMyKTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ2lyY3VpdFNhbXBsZSwgU2VnbWVudElkLCBWYWx2ZURlZiwgVmFsdmVJZCwgVmVjMiwgV2F2ZUNvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgV09STERfVyA9IDEyODA7XG5leHBvcnQgY29uc3QgV09STERfSCA9IDcyMDtcblxuZXhwb3J0IGNvbnN0IExVTkdTX1BPUzogVmVjMiA9IHsgeDogNjQwLCB5OiAxNDYgfTtcbmV4cG9ydCBjb25zdCBNVVNDTEVTX1BPUzogVmVjMiA9IHsgeDogNjQwLCB5OiA1NTggfTtcbmV4cG9ydCBjb25zdCBIRUFSVF9DRU5URVI6IFZlYzIgPSB7IHg6IDY0MCwgeTogMzU2IH07XG5cbmV4cG9ydCBjb25zdCBDSEFNQkVSX1BPUyA9IHtcbiAgcmE6IHsgeDogNDg4LCB5OiAyOTIgfSxcbiAgcnY6IHsgeDogNDg4LCB5OiA0MjIgfSxcbiAgbGE6IHsgeDogNzkyLCB5OiAyOTIgfSxcbiAgbHY6IHsgeDogNzkyLCB5OiA0MjIgfSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBXQVZFUzogV2F2ZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgd2F2ZTogMSxcbiAgICBuYW1lOiAnUkVTVElORyBQVUxTRScsXG4gICAgdGFyZ2V0TzI6IDEwLFxuICAgIGJwbTogNjQsXG4gICAgbXVzY2xlRHJhaW5QZXJTZWM6IDEuOSxcbiAgICBzcGF3bkludGVydmFsOiAyLjMsXG4gICAgcGxhcXVlSW50ZXJ2YWw6IDExLjUsXG4gICAgcGxhdGVsZXRJbnRlcnZhbDogMTQuMCxcbiAgICBzcGFzbUludGVydmFsOiAxOC4wLFxuICAgIGdsdWNvc2VJbnRlcnZhbDogMTAuNSxcbiAgICBtYXhDZWxsczogOSxcbiAgfSxcbiAge1xuICAgIHdhdmU6IDIsXG4gICAgbmFtZTogJ0JSSVNLIFdBTEsnLFxuICAgIHRhcmdldE8yOiAyMixcbiAgICBicG06IDcyLFxuICAgIG11c2NsZURyYWluUGVyU2VjOiAyLjUsXG4gICAgc3Bhd25JbnRlcnZhbDogMS45NSxcbiAgICBwbGFxdWVJbnRlcnZhbDogOS4wLFxuICAgIHBsYXRlbGV0SW50ZXJ2YWw6IDExLjAsXG4gICAgc3Bhc21JbnRlcnZhbDogMTQuNSxcbiAgICBnbHVjb3NlSW50ZXJ2YWw6IDkuNSxcbiAgICBtYXhDZWxsczogMTEsXG4gIH0sXG4gIHtcbiAgICB3YXZlOiAzLFxuICAgIG5hbWU6ICdDQVJESU8gSk9HJyxcbiAgICB0YXJnZXRPMjogMzYsXG4gICAgYnBtOiA4MCxcbiAgICBtdXNjbGVEcmFpblBlclNlYzogMy4xLFxuICAgIHNwYXduSW50ZXJ2YWw6IDEuNjUsXG4gICAgcGxhcXVlSW50ZXJ2YWw6IDcuNSxcbiAgICBwbGF0ZWxldEludGVydmFsOiA5LjIsXG4gICAgc3Bhc21JbnRlcnZhbDogMTIuMCxcbiAgICBnbHVjb3NlSW50ZXJ2YWw6IDguOCxcbiAgICBtYXhDZWxsczogMTMsXG4gIH0sXG4gIHtcbiAgICB3YXZlOiA0LFxuICAgIG5hbWU6ICdURU1QTyBTUFJJTlQnLFxuICAgIHRhcmdldE8yOiA1MixcbiAgICBicG06IDg4LFxuICAgIG11c2NsZURyYWluUGVyU2VjOiAzLjcsXG4gICAgc3Bhd25JbnRlcnZhbDogMS40LFxuICAgIHBsYXF1ZUludGVydmFsOiA2LjQsXG4gICAgcGxhdGVsZXRJbnRlcnZhbDogNy44LFxuICAgIHNwYXNtSW50ZXJ2YWw6IDEwLjIsXG4gICAgZ2x1Y29zZUludGVydmFsOiA4LjAsXG4gICAgbWF4Q2VsbHM6IDE1LFxuICB9LFxuICB7XG4gICAgd2F2ZTogNSxcbiAgICBuYW1lOiAnUEVBSyBNQVJBVEhPTicsXG4gICAgdGFyZ2V0TzI6IDY4LFxuICAgIGJwbTogOTYsXG4gICAgbXVzY2xlRHJhaW5QZXJTZWM6IDQuMixcbiAgICBzcGF3bkludGVydmFsOiAxLjI1LFxuICAgIHBsYXF1ZUludGVydmFsOiA1LjYsXG4gICAgcGxhdGVsZXRJbnRlcnZhbDogNi44LFxuICAgIHNwYXNtSW50ZXJ2YWw6IDkuMCxcbiAgICBnbHVjb3NlSW50ZXJ2YWw6IDcuNSxcbiAgICBtYXhDZWxsczogMTYsXG4gIH0sXG5dO1xuXG5pbnRlcmZhY2UgQ29udHJvbFBvaW50IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHNlZ21lbnQ6IFNlZ21lbnRJZDtcbiAgb3h5Z2VuYXRlZDogYm9vbGVhbjtcbn1cblxuLyoqXG4gKiBDbG9zZWQgcGxhbmFyIGR1YWwtbG9vcCBhbmF0b21pY2FsIGNpcmN1aXQgKHplcm8gdmVzc2VsIGNyb3NzaW5ncyk6XG4gKiAwLiBWZW5hIENhdmEgKE11c2NsZXMgbGVmdCAtPiBmYXIgbGVmdCAtPiBSaWdodCBBdHJpdW0pIFtCbHVlXVxuICogMS4gUmlnaHQgQXRyaXVtIC0+IFRyaWN1c3BpZCBWYWx2ZSAtPiBSaWdodCBWZW50cmljbGUgW0JsdWVdXG4gKiAyLiBSaWdodCBWZW50cmljbGUgLT4gUHVsbW9uYXJ5IFZhbHZlIC0+IFB1bG1vbmFyeSBBcnRlcnkgLT4gTHVuZ3MgbGVmdCBbQmx1ZV1cbiAqIDMuIEx1bmdzIENhcGlsbGFyeSBCZWQgKE8yIExvYWRpbmchKSBbQmx1ZSAtPiBTY2FybGV0XVxuICogNC4gUHVsbW9uYXJ5IFZlaW4gKEx1bmdzIHJpZ2h0IC0+IExlZnQgQXRyaXVtKSBbU2NhcmxldF1cbiAqIDUuIExlZnQgQXRyaXVtIC0+IE1pdHJhbCBWYWx2ZSAtPiBMZWZ0IFZlbnRyaWNsZSAodGhpY2sgbXVzY3VsYXIgd2FsbCkgW1NjYXJsZXRdXG4gKiA2LiBMZWZ0IFZlbnRyaWNsZSAtPiBBb3J0aWMgVmFsdmUgLT4gQW9ydGEgLT4gTXVzY2xlcyByaWdodCBbU2NhcmxldF1cbiAqIDcuIEV4ZXJjaXNpbmcgTXVzY2xlcyBDYXBpbGxhcnkgQmVkIChPMiBEZWxpdmVyeSEpIFtTY2FybGV0IC0+IEJsdWVdXG4gKi9cbmNvbnN0IENPTlRST0xfUE9JTlRTOiBDb250cm9sUG9pbnRbXSA9IFtcbiAgLy8gVmVuYSBDYXZhIChNdXNjbGVzIGxlZnQgLT4gb3V0ZXIgbGVmdCByYWlsIC0+IFJpZ2h0IEF0cml1bSlcbiAgeyB4OiA1MjAsIHk6IDU1OCwgc2VnbWVudDogJ3ZlbmFfY2F2YScsIG94eWdlbmF0ZWQ6IGZhbHNlIH0sXG4gIHsgeDogMzUwLCB5OiA1NTIsIHNlZ21lbnQ6ICd2ZW5hX2NhdmEnLCBveHlnZW5hdGVkOiBmYWxzZSB9LFxuICB7IHg6IDIyMiwgeTogNDk1LCBzZWdtZW50OiAndmVuYV9jYXZhJywgb3h5Z2VuYXRlZDogZmFsc2UgfSxcbiAgeyB4OiAxOTYsIHk6IDM3Miwgc2VnbWVudDogJ3ZlbmFfY2F2YScsIG94eWdlbmF0ZWQ6IGZhbHNlIH0sXG4gIHsgeDogMjQyLCB5OiAyNjgsIHNlZ21lbnQ6ICd2ZW5hX2NhdmEnLCBveHlnZW5hdGVkOiBmYWxzZSB9LFxuICB7IHg6IDM3NiwgeTogMjY2LCBzZWdtZW50OiAndmVuYV9jYXZhJywgb3h5Z2VuYXRlZDogZmFsc2UgfSxcblxuICAvLyBSaWdodCBBdHJpdW0gLT4gVHJpY3VzcGlkIC0+IFJpZ2h0IFZlbnRyaWNsZVxuICB7IHg6IDQ4OCwgeTogMjkyLCBzZWdtZW50OiAncmlnaHRfYXRyaXVtJywgb3h5Z2VuYXRlZDogZmFsc2UgfSxcbiAgeyB4OiA0ODgsIHk6IDM1Niwgc2VnbWVudDogJ3JpZ2h0X2F0cml1bScsIG94eWdlbmF0ZWQ6IGZhbHNlIH0sIC8vIFRyaWN1c3BpZCBWYWx2ZVxuICB7IHg6IDQ4OCwgeTogNDIyLCBzZWdtZW50OiAncmlnaHRfdmVudHJpY2xlJywgb3h5Z2VuYXRlZDogZmFsc2UgfSxcbiAgeyB4OiA1NDgsIHk6IDQyOCwgc2VnbWVudDogJ3JpZ2h0X3ZlbnRyaWNsZScsIG94eWdlbmF0ZWQ6IGZhbHNlIH0sXG5cbiAgLy8gUHVsbW9uYXJ5IEFydGVyeSAoUlYgLT4gUHVsbW9uYXJ5IFZhbHZlIC0+IEx1bmdzIGxlZnQpXG4gIHsgeDogNTg2LCB5OiAzNjgsIHNlZ21lbnQ6ICdwdWxtb25hcnlfYXJ0ZXJ5Jywgb3h5Z2VuYXRlZDogZmFsc2UgfSxcbiAgeyB4OiA1ODYsIHk6IDI2NCwgc2VnbWVudDogJ3B1bG1vbmFyeV9hcnRlcnknLCBveHlnZW5hdGVkOiBmYWxzZSB9LCAvLyBQdWxtb25hcnkgVmFsdmUgbmVhciBoZXJlXG4gIHsgeDogNTc2LCB5OiAxOTAsIHNlZ21lbnQ6ICdwdWxtb25hcnlfYXJ0ZXJ5Jywgb3h5Z2VuYXRlZDogZmFsc2UgfSxcblxuICAvLyBMdW5ncyBDYXBpbGxhcnkgQmVkIChPeHlnZW5hdGlvbiEpXG4gIHsgeDogNTgyLCB5OiAxNDgsIHNlZ21lbnQ6ICdsdW5ncycsIG94eWdlbmF0ZWQ6IGZhbHNlIH0sXG4gIHsgeDogNjQwLCB5OiAxMzgsIHNlZ21lbnQ6ICdsdW5ncycsIG94eWdlbmF0ZWQ6IHRydWUgfSxcbiAgeyB4OiA2OTgsIHk6IDE0OCwgc2VnbWVudDogJ2x1bmdzJywgb3h5Z2VuYXRlZDogdHJ1ZSB9LFxuXG4gIC8vIFB1bG1vbmFyeSBWZWluIChMdW5ncyByaWdodCAtPiBMZWZ0IEF0cml1bSlcbiAgeyB4OiA3ODUsIHk6IDE2Miwgc2VnbWVudDogJ3B1bG1vbmFyeV92ZWluJywgb3h5Z2VuYXRlZDogdHJ1ZSB9LFxuICB7IHg6IDg3OCwgeTogMjA0LCBzZWdtZW50OiAncHVsbW9uYXJ5X3ZlaW4nLCBveHlnZW5hdGVkOiB0cnVlIH0sXG4gIHsgeDogODc0LCB5OiAyNjgsIHNlZ21lbnQ6ICdwdWxtb25hcnlfdmVpbicsIG94eWdlbmF0ZWQ6IHRydWUgfSxcblxuICAvLyBMZWZ0IEF0cml1bSAtPiBNaXRyYWwgLT4gTGVmdCBWZW50cmljbGVcbiAgeyB4OiA3OTIsIHk6IDI5Miwgc2VnbWVudDogJ2xlZnRfYXRyaXVtJywgb3h5Z2VuYXRlZDogdHJ1ZSB9LFxuICB7IHg6IDc5MiwgeTogMzU2LCBzZWdtZW50OiAnbGVmdF9hdHJpdW0nLCBveHlnZW5hdGVkOiB0cnVlIH0sIC8vIE1pdHJhbCBWYWx2ZVxuICB7IHg6IDc5MiwgeTogNDIyLCBzZWdtZW50OiAnbGVmdF92ZW50cmljbGUnLCBveHlnZW5hdGVkOiB0cnVlIH0sXG4gIHsgeDogODU2LCB5OiA0MzgsIHNlZ21lbnQ6ICdsZWZ0X3ZlbnRyaWNsZScsIG94eWdlbmF0ZWQ6IHRydWUgfSxcblxuICAvLyBBb3J0YSAoTFYgLT4gQW9ydGljIFZhbHZlIC0+IG91dGVyIHJpZ2h0IHJhaWwgLT4gTXVzY2xlcyByaWdodClcbiAgeyB4OiA5MzgsIHk6IDQyNCwgc2VnbWVudDogJ2FvcnRhJywgb3h5Z2VuYXRlZDogdHJ1ZSB9LCAvLyBBb3J0aWMgVmFsdmUgbmVhciBoZXJlXG4gIHsgeDogMTA1MiwgeTogNDA4LCBzZWdtZW50OiAnYW9ydGEnLCBveHlnZW5hdGVkOiB0cnVlIH0sXG4gIHsgeDogMTA3NiwgeTogNDg2LCBzZWdtZW50OiAnYW9ydGEnLCBveHlnZW5hdGVkOiB0cnVlIH0sXG4gIHsgeDogOTYwLCB5OiA1NDgsIHNlZ21lbnQ6ICdhb3J0YScsIG94eWdlbmF0ZWQ6IHRydWUgfSxcbiAgeyB4OiA3NjAsIHk6IDU1OCwgc2VnbWVudDogJ2FvcnRhJywgb3h5Z2VuYXRlZDogdHJ1ZSB9LFxuXG4gIC8vIEV4ZXJjaXNpbmcgTXVzY2xlcyBDYXBpbGxhcnkgQmVkIChPMiBEZWxpdmVyeSEpXG4gIHsgeDogNjkyLCB5OiA1NTgsIHNlZ21lbnQ6ICdtdXNjbGVzJywgb3h5Z2VuYXRlZDogdHJ1ZSB9LFxuICB7IHg6IDY0MCwgeTogNTU4LCBzZWdtZW50OiAnbXVzY2xlcycsIG94eWdlbmF0ZWQ6IGZhbHNlIH0sXG4gIHsgeDogNTgyLCB5OiA1NTgsIHNlZ21lbnQ6ICdtdXNjbGVzJywgb3h5Z2VuYXRlZDogZmFsc2UgfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2lyY3VsYXRvcnlQYXRoIHtcbiAgc2FtcGxlczogQ2lyY3VpdFNhbXBsZVtdO1xuICB0b3RhbExlbmd0aDogbnVtYmVyO1xuICB2YWx2ZXM6IFZhbHZlRGVmW107XG4gIHNMdW5nc0NlbnRlcjogbnVtYmVyO1xuICBzTXVzY2xlc0NlbnRlcjogbnVtYmVyO1xuICBzYW1wbGVBdChzOiBudW1iZXIpOiBDaXJjdWl0U2FtcGxlO1xuICBmaW5kQ2xvc2VzdFMoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBudW1iZXI7XG59XG5cbmZ1bmN0aW9uIGNhdG11bGxSb20ocDA6IG51bWJlciwgcDE6IG51bWJlciwgcDI6IG51bWJlciwgcDM6IG51bWJlciwgdDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgdDIgPSB0ICogdDtcbiAgY29uc3QgdDMgPSB0MiAqIHQ7XG4gIHJldHVybiAoXG4gICAgMC41ICpcbiAgICAoMiAqIHAxICtcbiAgICAgICgtcDAgKyBwMikgKiB0ICtcbiAgICAgICgyICogcDAgLSA1ICogcDEgKyA0ICogcDIgLSBwMykgKiB0MiArXG4gICAgICAoLXAwICsgMyAqIHAxIC0gMyAqIHAyICsgcDMpICogdDMpXG4gICk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBidWlsZENpcmN1bGF0b3J5UGF0aCgpOiBDaXJjdWxhdG9yeVBhdGgge1xuICBjb25zdCBuID0gQ09OVFJPTF9QT0lOVFMubGVuZ3RoO1xuICBjb25zdCByYXc6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHNlZ21lbnQ6IFNlZ21lbnRJZDsgb3h5Z2VuYXRlZDogYm9vbGVhbiB9PiA9IFtdO1xuICBjb25zdCBzdGVwc1BlclNwYW4gPSAxNjtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgIGNvbnN0IHAwID0gQ09OVFJPTF9QT0lOVFNbKGkgLSAxICsgbikgJSBuXTtcbiAgICBjb25zdCBwMSA9IENPTlRST0xfUE9JTlRTW2ldO1xuICAgIGNvbnN0IHAyID0gQ09OVFJPTF9QT0lOVFNbKGkgKyAxKSAlIG5dO1xuICAgIGNvbnN0IHAzID0gQ09OVFJPTF9QT0lOVFNbKGkgKyAyKSAlIG5dO1xuICAgIGZvciAobGV0IGsgPSAwOyBrIDwgc3RlcHNQZXJTcGFuOyBrKyspIHtcbiAgICAgIGNvbnN0IHQgPSBrIC8gc3RlcHNQZXJTcGFuO1xuICAgICAgY29uc3QgeCA9IGNhdG11bGxSb20ocDAueCwgcDEueCwgcDIueCwgcDMueCwgdCk7XG4gICAgICBjb25zdCB5ID0gY2F0bXVsbFJvbShwMC55LCBwMS55LCBwMi55LCBwMy55LCB0KTtcbiAgICAgIGNvbnN0IHJlZiA9IHQgPCAwLjUgPyBwMSA6IHAyO1xuICAgICAgcmF3LnB1c2goeyB4LCB5LCBzZWdtZW50OiByZWYuc2VnbWVudCwgb3h5Z2VuYXRlZDogcmVmLm94eWdlbmF0ZWQgfSk7XG4gICAgfVxuICB9XG5cbiAgLy8gQXJjLWxlbmd0aCBwYXJhbWV0ZXJpemF0aW9uIGZvciB1bmlmb3JtIGNlbGwgbW90aW9uXG4gIGNvbnN0IGN1bUxlbjogbnVtYmVyW10gPSBbMF07XG4gIGxldCB0b3RhbExlbmd0aCA9IDA7XG4gIGZvciAobGV0IGkgPSAxOyBpIDw9IHJhdy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IGEgPSByYXdbaSAtIDFdO1xuICAgIGNvbnN0IGIgPSByYXdbaSAlIHJhdy5sZW5ndGhdO1xuICAgIHRvdGFsTGVuZ3RoICs9IE1hdGguaHlwb3QoYi54IC0gYS54LCBiLnkgLSBhLnkpO1xuICAgIGN1bUxlbi5wdXNoKHRvdGFsTGVuZ3RoKTtcbiAgfVxuXG4gIGNvbnN0IG51bVNhbXBsZXMgPSA2NDA7XG4gIGNvbnN0IHNhbXBsZXM6IENpcmN1aXRTYW1wbGVbXSA9IFtdO1xuICBsZXQgcmF3SWR4ID0gMDtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IG51bVNhbXBsZXM7IGkrKykge1xuICAgIGNvbnN0IHRhcmdldERpc3QgPSAoaSAvIG51bVNhbXBsZXMpICogdG90YWxMZW5ndGg7XG4gICAgd2hpbGUgKHJhd0lkeCA8IHJhdy5sZW5ndGggLSAxICYmIGN1bUxlbltyYXdJZHggKyAxXSA8IHRhcmdldERpc3QpIHtcbiAgICAgIHJhd0lkeCsrO1xuICAgIH1cbiAgICBjb25zdCBzZWdTdGFydCA9IGN1bUxlbltyYXdJZHhdO1xuICAgIGNvbnN0IHNlZ0VuZCA9IGN1bUxlbltyYXdJZHggKyAxXTtcbiAgICBjb25zdCBmcmFjID0gc2VnRW5kID4gc2VnU3RhcnQgPyAodGFyZ2V0RGlzdCAtIHNlZ1N0YXJ0KSAvIChzZWdFbmQgLSBzZWdTdGFydCkgOiAwO1xuICAgIGNvbnN0IGEgPSByYXdbcmF3SWR4XTtcbiAgICBjb25zdCBiID0gcmF3WyhyYXdJZHggKyAxKSAlIHJhdy5sZW5ndGhdO1xuICAgIGNvbnN0IHggPSBhLnggKyAoYi54IC0gYS54KSAqIGZyYWM7XG4gICAgY29uc3QgeSA9IGEueSArIChiLnkgLSBhLnkpICogZnJhYztcbiAgICBzYW1wbGVzLnB1c2goe1xuICAgICAgeCxcbiAgICAgIHksXG4gICAgICB0eDogMSxcbiAgICAgIHR5OiAwLFxuICAgICAgc2VnbWVudDogZnJhYyA8IDAuNSA/IGEuc2VnbWVudCA6IGIuc2VnbWVudCxcbiAgICAgIG94eWdlbmF0ZWQ6IGZyYWMgPCAwLjUgPyBhLm94eWdlbmF0ZWQgOiBiLm94eWdlbmF0ZWQsXG4gICAgfSk7XG4gIH1cblxuICAvLyBDb21wdXRlIHVuaXQgdGFuZ2VudHNcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBudW1TYW1wbGVzOyBpKyspIHtcbiAgICBjb25zdCBwcmV2ID0gc2FtcGxlc1soaSAtIDEgKyBudW1TYW1wbGVzKSAlIG51bVNhbXBsZXNdO1xuICAgIGNvbnN0IG5leHQgPSBzYW1wbGVzWyhpICsgMSkgJSBudW1TYW1wbGVzXTtcbiAgICBjb25zdCBkeCA9IG5leHQueCAtIHByZXYueDtcbiAgICBjb25zdCBkeSA9IG5leHQueSAtIHByZXYueTtcbiAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcbiAgICBzYW1wbGVzW2ldLnR4ID0gZHggLyBsZW47XG4gICAgc2FtcGxlc1tpXS50eSA9IGR5IC8gbGVuO1xuICB9XG5cbiAgY29uc3Qgc2FtcGxlQXQgPSAoczogbnVtYmVyKTogQ2lyY3VpdFNhbXBsZSA9PiB7XG4gICAgY29uc3Qgd3JhcHBlZCA9ICgocyAlIDEpICsgMSkgJSAxO1xuICAgIGNvbnN0IGZJZHggPSB3cmFwcGVkICogbnVtU2FtcGxlcztcbiAgICBjb25zdCBpMCA9IE1hdGguZmxvb3IoZklkeCkgJSBudW1TYW1wbGVzO1xuICAgIGNvbnN0IGkxID0gKGkwICsgMSkgJSBudW1TYW1wbGVzO1xuICAgIGNvbnN0IGZyYWMgPSBmSWR4IC0gTWF0aC5mbG9vcihmSWR4KTtcbiAgICBjb25zdCBhID0gc2FtcGxlc1tpMF07XG4gICAgY29uc3QgYiA9IHNhbXBsZXNbaTFdO1xuICAgIHJldHVybiB7XG4gICAgICB4OiBhLnggKyAoYi54IC0gYS54KSAqIGZyYWMsXG4gICAgICB5OiBhLnkgKyAoYi55IC0gYS55KSAqIGZyYWMsXG4gICAgICB0eDogYS50eCArIChiLnR4IC0gYS50eCkgKiBmcmFjLFxuICAgICAgdHk6IGEudHkgKyAoYi50eSAtIGEudHkpICogZnJhYyxcbiAgICAgIHNlZ21lbnQ6IGZyYWMgPCAwLjUgPyBhLnNlZ21lbnQgOiBiLnNlZ21lbnQsXG4gICAgICBveHlnZW5hdGVkOiBmcmFjIDwgMC41ID8gYS5veHlnZW5hdGVkIDogYi5veHlnZW5hdGVkLFxuICAgIH07XG4gIH07XG5cbiAgY29uc3QgZmluZENsb3Nlc3RTID0gKHg6IG51bWJlciwgeTogbnVtYmVyKTogbnVtYmVyID0+IHtcbiAgICBsZXQgYmVzdEkgPSAwO1xuICAgIGxldCBiZXN0RDIgPSBJbmZpbml0eTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG51bVNhbXBsZXM7IGkrKykge1xuICAgICAgY29uc3QgZHggPSBzYW1wbGVzW2ldLnggLSB4O1xuICAgICAgY29uc3QgZHkgPSBzYW1wbGVzW2ldLnkgLSB5O1xuICAgICAgY29uc3QgZDIgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICAgIGlmIChkMiA8IGJlc3REMikge1xuICAgICAgICBiZXN0RDIgPSBkMjtcbiAgICAgICAgYmVzdEkgPSBpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdEkgLyBudW1TYW1wbGVzO1xuICB9O1xuXG4gIGNvbnN0IG1ha2VWYWx2ZSA9IChcbiAgICBpZDogVmFsdmVJZCxcbiAgICBuYW1lOiBzdHJpbmcsXG4gICAgc2hvcnROYW1lOiBzdHJpbmcsXG4gICAga2V5TGFiZWw6IHN0cmluZyxcbiAgICBhbHRLZXlMYWJlbDogc3RyaW5nLFxuICAgIGdyb3VwOiAnYXYnIHwgJ3NlbWlsdW5hcicsXG4gICAgdGFyZ2V0WDogbnVtYmVyLFxuICAgIHRhcmdldFk6IG51bWJlcixcbiAgICBzaWRlOiAnYmx1ZScgfCAncmVkJyxcbiAgICBsYWJlbE9mZnNldFg6IG51bWJlcixcbiAgICBsYWJlbE9mZnNldFk6IG51bWJlcixcbiAgKTogVmFsdmVEZWYgPT4ge1xuICAgIGNvbnN0IHMgPSBmaW5kQ2xvc2VzdFModGFyZ2V0WCwgdGFyZ2V0WSk7XG4gICAgY29uc3QgcHQgPSBzYW1wbGVBdChzKTtcbiAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIocHQudHksIHB0LnR4KTtcbiAgICByZXR1cm4ge1xuICAgICAgaWQsXG4gICAgICBuYW1lLFxuICAgICAgc2hvcnROYW1lLFxuICAgICAga2V5TGFiZWwsXG4gICAgICBhbHRLZXlMYWJlbCxcbiAgICAgIGdyb3VwLFxuICAgICAgcyxcbiAgICAgIHg6IHB0LngsXG4gICAgICB5OiBwdC55LFxuICAgICAgYW5nbGUsXG4gICAgICBzaWRlLFxuICAgICAgbGFiZWxPZmZzZXRYLFxuICAgICAgbGFiZWxPZmZzZXRZLFxuICAgIH07XG4gIH07XG5cbiAgY29uc3QgdmFsdmVzOiBWYWx2ZURlZltdID0gW1xuICAgIG1ha2VWYWx2ZShcbiAgICAgICd0cmljdXNwaWQnLFxuICAgICAgJ1RSSUNVU1BJRCcsXG4gICAgICAnVFJJQ1VTUElEJyxcbiAgICAgICcxJyxcbiAgICAgICdRJyxcbiAgICAgICdhdicsXG4gICAgICA0ODgsXG4gICAgICAzNTYsXG4gICAgICAnYmx1ZScsXG4gICAgICAtOTYsXG4gICAgICAwLFxuICAgICksXG4gICAgbWFrZVZhbHZlKFxuICAgICAgJ3B1bG1vbmFyeScsXG4gICAgICAnUFVMTU9OQVJZJyxcbiAgICAgICdQVUxNT05BUlknLFxuICAgICAgJzInLFxuICAgICAgJ1cnLFxuICAgICAgJ3NlbWlsdW5hcicsXG4gICAgICA1ODYsXG4gICAgICAyNTAsXG4gICAgICAnYmx1ZScsXG4gICAgICAtOTYsXG4gICAgICAtNDIsXG4gICAgKSxcbiAgICBtYWtlVmFsdmUoXG4gICAgICAnbWl0cmFsJyxcbiAgICAgICdNSVRSQUwnLFxuICAgICAgJ01JVFJBTCcsXG4gICAgICAnMycsXG4gICAgICAnRScsXG4gICAgICAnYXYnLFxuICAgICAgNzkyLFxuICAgICAgMzU2LFxuICAgICAgJ3JlZCcsXG4gICAgICAtODgsXG4gICAgICAwLFxuICAgICksXG4gICAgbWFrZVZhbHZlKFxuICAgICAgJ2FvcnRpYycsXG4gICAgICAnQU9SVElDJyxcbiAgICAgICdBT1JUSUMnLFxuICAgICAgJzQnLFxuICAgICAgJ1InLFxuICAgICAgJ3NlbWlsdW5hcicsXG4gICAgICA5MzQsXG4gICAgICA0MjUsXG4gICAgICAncmVkJyxcbiAgICAgIDE2LFxuICAgICAgLTUyLFxuICAgICksXG4gIF07XG5cbiAgY29uc3Qgc0x1bmdzQ2VudGVyID0gZmluZENsb3Nlc3RTKDY0MCwgMTM4KTtcbiAgY29uc3Qgc011c2NsZXNDZW50ZXIgPSBmaW5kQ2xvc2VzdFMoNjQwLCA1NTgpO1xuXG4gIHJldHVybiB7XG4gICAgc2FtcGxlcyxcbiAgICB0b3RhbExlbmd0aCxcbiAgICB2YWx2ZXMsXG4gICAgc0x1bmdzQ2VudGVyLFxuICAgIHNNdXNjbGVzQ2VudGVyLFxuICAgIHNhbXBsZUF0LFxuICAgIGZpbmRDbG9zZXN0UyxcbiAgfTtcbn1cblxuLyoqIFNob3J0ZXN0IHNpZ25lZCBtb2R1bGFyIGRpZmZlcmVuY2UgKHRhcmdldCAtIGN1cnJlbnQpIGluIFstMC41LCAwLjVdICovXG5leHBvcnQgZnVuY3Rpb24gd3JhcHBlZERlbHRhKGN1cnJlbnQ6IG51bWJlciwgdGFyZ2V0OiBudW1iZXIpOiBudW1iZXIge1xuICBsZXQgZCA9IHRhcmdldCAtIGN1cnJlbnQ7XG4gIHdoaWxlIChkID4gMC41KSBkIC09IDE7XG4gIHdoaWxlIChkIDwgLTAuNSkgZCArPSAxO1xuICByZXR1cm4gZDtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ2hlYXJ0YmVhdF9leHByZXNzX3NhdmVfdjEnO1xuY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbEdldChrZXk6IHN0cmluZyk6IHN0cmluZyB8IG51bGwge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG1lbW9yeVN0b3JlLmdldChrZXkpID8/IG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gc2FmZUxvY2FsU2V0KGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nKTogdm9pZCB7XG4gIG1lbW9yeVN0b3JlLnNldChrZXksIHZhbHVlKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCB2YWx1ZSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgXHUyMDE0IGtlZXAgaW4tbWVtb3J5IGZhbGxiYWNrXG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAocGZTdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHBmU3RvcmFnZS5nZXQ8UGFydGlhbDxTYXZlRGF0YT4+KFNUT1JBR0VfS0VZLCBERUZBVUxUX1NBVkUpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCAxMjAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmIChyZXN1bHQgJiYgdHlwZW9mIHJlc3VsdCA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBoaWdoU2NvcmU6IHR5cGVvZiByZXN1bHQuaGlnaFNjb3JlID09PSAnbnVtYmVyJyA/IHJlc3VsdC5oaWdoU2NvcmUgOiAwLFxuICAgICAgICAgIGJlc3RTdHJlYWs6IHR5cGVvZiByZXN1bHQuYmVzdFN0cmVhayA9PT0gJ251bWJlcicgPyByZXN1bHQuYmVzdFN0cmVhayA6IDAsXG4gICAgICAgICAgbXV0ZWQ6IHR5cGVvZiByZXN1bHQubXV0ZWQgPT09ICdib29sZWFuJyA/IHJlc3VsdC5tdXRlZCA6IGZhbHNlLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGRlZmF1bHRcbiAgICB9XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIH1cblxuICBjb25zdCByYXcgPSBzYWZlTG9jYWxHZXQoU1RPUkFHRV9LRVkpO1xuICBpZiAocmF3KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHBhcnNlZCA9IEpTT04ucGFyc2UocmF3KSBhcyBQYXJ0aWFsPFNhdmVEYXRhPjtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGhpZ2hTY29yZTogdHlwZW9mIHBhcnNlZC5oaWdoU2NvcmUgPT09ICdudW1iZXInID8gcGFyc2VkLmhpZ2hTY29yZSA6IDAsXG4gICAgICAgIGJlc3RTdHJlYWs6IHR5cGVvZiBwYXJzZWQuYmVzdFN0cmVhayA9PT0gJ251bWJlcicgPyBwYXJzZWQuYmVzdFN0cmVhayA6IDAsXG4gICAgICAgIG11dGVkOiB0eXBlb2YgcGFyc2VkLm11dGVkID09PSAnYm9vbGVhbicgPyBwYXJzZWQubXV0ZWQgOiBmYWxzZSxcbiAgICAgIH07XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgbWFsZm9ybWVkIGRhdGFcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwZXJzaXN0U2F2ZURhdGEoZGF0YTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChwZlN0b3JhZ2UpIHtcbiAgICBwZlN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBkYXRhKS5jYXRjaCgoKSA9PiB7XG4gICAgICAvLyBJZ25vcmUgdHJhbnNpZW50IGhvc3Qgc3RvcmFnZSBlcnJvcnNcbiAgICB9KTtcbiAgICByZXR1cm47XG4gIH1cbiAgc2FmZUxvY2FsU2V0KFNUT1JBR0VfS0VZLCBKU09OLnN0cmluZ2lmeShkYXRhKSk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ0FaLE1BQU0sY0FBTixNQUFrQjtBQUFBLElBQ2YsTUFBMkI7QUFBQSxJQUMzQixXQUFvQztBQUFBLElBQ3BDLFFBQVE7QUFBQSxJQUNSLFdBQVc7QUFBQSxJQUNYLGFBQWE7QUFBQSxJQUVkLFVBQW1CO0FBQ3hCLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVPLFNBQVMsT0FBc0I7QUFDcEMsV0FBSyxRQUFRO0FBQ2IsVUFBSSxLQUFLLFVBQVU7QUFDakIsYUFBSyxTQUFTLFFBQVE7QUFDdEIsWUFBSSxDQUFDLFNBQVMsS0FBSyxZQUFZLEtBQUssU0FBUyxRQUFRO0FBQ25ELGVBQUssU0FBUyxLQUFLLEVBQUUsTUFBTSxNQUFNO0FBQUEsVUFBQyxDQUFDO0FBQUEsUUFDckM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRU8sYUFBc0I7QUFDM0IsV0FBSyxTQUFTLENBQUMsS0FBSyxLQUFLO0FBQ3pCLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVPLFNBQWU7QUFDcEIsVUFBSSxDQUFDLEtBQUssS0FBSztBQUNiLGNBQU0sV0FDSixPQUFPLGdCQUNOLE9BQW1FO0FBQ3RFLFlBQUksVUFBVTtBQUNaLGNBQUk7QUFDRixpQkFBSyxNQUFNLElBQUksU0FBUztBQUFBLFVBQzFCLFFBQVE7QUFDTixpQkFBSyxNQUFNO0FBQUEsVUFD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
