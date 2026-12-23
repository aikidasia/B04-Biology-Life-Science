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

  // ../tmp/pf-build-phaser-shim-RQuCAE/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-RQuCAE/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var LabAudio = class {
    ctx = null;
    bgm = null;
    muted = false;
    unlocked = false;
    alarmCooldown = 0;
    bubbleCooldown = 0;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
    }
    isMuted() {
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
        void this.ctx.resume().catch(() => {
        });
      }
      if (!this.bgm) {
        try {
          this.bgm = new Audio("assets/audio/bgm_lab.mp3");
          this.bgm.loop = true;
          this.bgm.volume = this.muted ? 0 : 0.28;
        } catch {
          this.bgm = null;
        }
      }
      if (!this.unlocked) {
        this.unlocked = true;
        if (this.bgm && !this.muted) {
          void this.bgm.play().catch(() => {
          });
        }
      }
    }
    setMuted(m) {
      this.muted = m;
      if (this.bgm) {
        this.bgm.volume = m ? 0 : 0.28;
        if (m) {
          this.bgm.pause();
        } else if (this.unlocked) {
          void this.bgm.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    updateAmbience(dt, maxStress, isPlaying) {
      if (!isPlaying || this.muted || !this.ctx || this.ctx.state !== "running") return;
      this.bubbleCooldown -= dt;
      if (this.bubbleCooldown <= 0) {
        this.bubbleCooldown = 1.4 + Math.random() * 2.2;
        this.playBubblePop();
      }
      if (maxStress > 0.48) {
        this.alarmCooldown -= dt;
        if (this.alarmCooldown <= 0) {
          const urgency = Math.min(1, (maxStress - 0.48) / 0.52);
          this.alarmCooldown = 0.65 - urgency * 0.38;
          this.playAlarmPulse(urgency);
        }
      } else {
        this.alarmCooldown = 0.1;
      }
    }
    playTone(freq, endFreq, duration, type, gainPeak, delay = 0) {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.02, duration * 0.2));
      gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    playNoise(duration, filterFreqStart, filterFreqEnd, gainPeak) {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const sampleRate = this.ctx.sampleRate;
      const len = Math.max(1, Math.floor(sampleRate * duration));
      const buffer = this.ctx.createBuffer(1, len, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      const now = this.ctx.currentTime;
      filter.frequency.setValueAtTime(filterFreqStart, now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(80, filterFreqEnd), now + duration);
      filter.Q.value = 1.8;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
      src.stop(now + duration + 0.02);
    }
    playBubblePop() {
      const base = 260 + Math.random() * 240;
      this.playTone(base, base * 1.85, 0.08, "sine", 0.035);
    }
    playPlace() {
      this.playTone(320, 520, 0.09, "triangle", 0.14);
      this.playTone(640, 760, 0.07, "sine", 0.08, 0.03);
    }
    playCatalyze(combo) {
      const semi = Math.min(combo, 12);
      const root = 440 * Math.pow(2, semi / 12);
      this.playTone(root * 0.75, root, 0.08, "triangle", 0.16);
      this.playTone(root * 1.25, root * 1.5, 0.14, "sine", 0.14, 0.05);
      if (combo >= 3) {
        this.playTone(root * 2, root * 2.25, 0.16, "sine", 0.1, 0.09);
      }
    }
    playMutate() {
      this.playTone(540, 780, 0.09, "sine", 0.07);
      this.playTone(780, 480, 0.09, "triangle", 0.06, 0.07);
    }
    playInhibitorClog() {
      this.playTone(210, 115, 0.18, "sawtooth", 0.11);
      this.playTone(165, 95, 0.16, "square", 0.07, 0.06);
    }
    playInhibitorCleared() {
      this.playTone(380, 760, 0.12, "triangle", 0.14);
      this.playTone(760, 1020, 0.14, "sine", 0.11, 0.06);
    }
    playDenature() {
      this.playTone(420, 140, 0.28, "sawtooth", 0.12);
      this.playTone(310, 95, 0.34, "triangle", 0.11, 0.07);
      this.playNoise(0.28, 1200, 320, 0.09);
    }
    playDebrisClear() {
      this.playNoise(0.12, 1600, 2800, 0.08);
      this.playTone(460, 690, 0.1, "sine", 0.12, 0.04);
    }
    playCoolFlush() {
      this.playNoise(0.45, 2800, 480, 0.16);
      this.playTone(880, 520, 0.25, "sine", 0.11, 0.04);
      this.playTone(1320, 780, 0.22, "triangle", 0.08, 0.1);
    }
    playShield() {
      this.playTone(523, 784, 0.14, "sine", 0.13);
      this.playTone(784, 1046, 0.18, "triangle", 0.11, 0.07);
    }
    playSubstrateBoost() {
      this.playTone(330, 660, 0.18, "triangle", 0.13);
      this.playTone(440, 880, 0.22, "sine", 0.12, 0.07);
    }
    playAlarmPulse(urgency) {
      const freq = 620 + urgency * 460;
      this.playTone(freq, freq * 1.12, 0.11, "sine", 0.055 + urgency * 0.05);
    }
    playLevelWin() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone(n, n * 1.02, 0.2, "triangle", 0.14, idx * 0.09);
      });
    }
    playGameOver() {
      const notes = [392, 349.23, 311.13, 261.63];
      notes.forEach((n, idx) => {
        this.playTone(n, n * 0.96, 0.24, "sawtooth", 0.09, idx * 0.12);
      });
    }
    playClick() {
      this.playTone(540, 680, 0.05, "sine", 0.09);
    }
  };

  // src/config.ts
  var ENZYME_ORDER = ["triangle", "circle", "square", "star"];
  var ENZYME_SPECS = {
    triangle: {
      shape: "triangle",
      label: "Neutralase",
      shortName: "TRI",
      color: 16742473,
      hex: "#ff7849",
      darkColor: 12139540,
      lightColor: 16757654,
      optTemp: 37,
      tempTol: 13,
      optPh: 7,
      phTol: 1.9,
      baseEa: 0.32
    },
    circle: {
      shape: "circle",
      label: "Acidolase",
      shortName: "CIR",
      color: 3718648,
      hex: "#38bdf8",
      darkColor: 223649,
      lightColor: 12248829,
      optTemp: 34,
      tempTol: 13,
      optPh: 5.4,
      phTol: 1.9,
      baseEa: 0.3
    },
    square: {
      shape: "square",
      label: "Alkalase",
      shortName: "SQR",
      color: 3462041,
      hex: "#34d399",
      darkColor: 292951,
      lightColor: 11006928,
      optTemp: 40,
      tempTol: 13,
      optPh: 8.3,
      phTol: 1.9,
      baseEa: 0.28
    },
    star: {
      shape: "star",
      label: "Thermolase",
      shortName: "STR",
      color: 16498468,
      hex: "#fbbf24",
      darkColor: 11817737,
      lightColor: 16707722,
      optTemp: 46,
      tempTol: 14,
      optPh: 7.2,
      phTol: 2,
      baseEa: 0.25
    }
  };
  var LEVELS = [
    {
      id: 1,
      name: "Lock & Key Lab",
      subtitle: "Match active-site pockets & tune Temp / pH",
      quota: 14,
      timeLimit: 80,
      lanes: 2,
      cols: 3,
      shapes: ["triangle", "circle"],
      startTemp: 36,
      startPh: 6.4,
      spawnInterval: 2.35,
      inhibitorChance: 0,
      mutatorChance: 0,
      surgeInterval: 999,
      tip: "Place matching enzyme shapes on slots! Keep Temp & pH in the green zone."
    },
    {
      id: 2,
      name: "Thermal Surge",
      subtitle: "Defend active sites from heat spikes",
      quota: 22,
      timeLimit: 90,
      lanes: 2,
      cols: 3,
      shapes: ["triangle", "circle", "square"],
      startTemp: 37,
      startPh: 7,
      spawnInterval: 2.05,
      inhibitorChance: 0.08,
      mutatorChance: 0,
      surgeInterval: 22,
      tip: "Heat spikes denature enzymes! Use COOL FLUSH or install a SHIELD."
    },
    {
      id: 3,
      name: "Inhibitor Ambush",
      subtitle: "Outcompete sneaky active-site blockers",
      quota: 28,
      timeLimit: 95,
      lanes: 2,
      cols: 4,
      shapes: ["triangle", "circle", "square"],
      startTemp: 37,
      startPh: 6.9,
      spawnInterval: 1.85,
      inhibitorChance: 0.22,
      mutatorChance: 0.08,
      surgeInterval: 24,
      tip: "Purple inhibitors clog pockets! Hit BOOST SUBSTRATE to outcompete them."
    },
    {
      id: 4,
      name: "Mutating Substrates",
      subtitle: "Reconfigure pockets for shape-shifters",
      quota: 35,
      timeLimit: 100,
      lanes: 3,
      cols: 3,
      shapes: ["triangle", "circle", "square", "star"],
      startTemp: 39,
      startPh: 7,
      spawnInterval: 1.7,
      inhibitorChance: 0.2,
      mutatorChance: 0.24,
      surgeInterval: 20,
      tip: "Flashing substrates mutate mid-lane! Swap enzyme shapes & chain combos."
    },
    {
      id: 5,
      name: "Catalytic Mastery",
      subtitle: "Full-speed biochemical assembly line",
      quota: 46,
      timeLimit: 110,
      lanes: 3,
      cols: 4,
      shapes: ["triangle", "circle", "square", "star"],
      startTemp: 39,
      startPh: 7.1,
      spawnInterval: 1.5,
      inhibitorChance: 0.24,
      mutatorChance: 0.28,
      surgeInterval: 17,
      tip: "Master Temp, pH, Shields, Cooling Flushes & Substrate Boosts to win!"
    }
  ];
  var TEMP_MIN = 10;
  var TEMP_MAX = 70;
  var PH_MIN = 2;
  var PH_MAX = 12;
  var ENERGY_COSTS = {
    coolFlush: 30,
    shield: 25,
    substrateBoost: 35
  };
  function computeEnzymeKinetics(shape, temp, ph, shielded) {
    const spec = ENZYME_SPECS[shape];
    const dTemp = temp - spec.optTemp;
    let tempFactor;
    if (dTemp <= 0) {
      tempFactor = Math.exp(-0.5 * Math.pow(dTemp / (spec.tempTol * 1.15), 2));
    } else {
      tempFactor = Math.exp(-0.5 * Math.pow(dTemp / (spec.tempTol * 0.72), 2));
    }
    const dPh = ph - spec.optPh;
    const phFactor = Math.exp(-0.5 * Math.pow(dPh / (spec.phTol * 0.85), 2));
    const rate = Math.max(0.06, tempFactor * phFactor);
    const heatOver = Math.max(0, dTemp - spec.tempTol * 0.78);
    const phOver = Math.max(0, Math.abs(dPh) - spec.phTol * 0.92);
    let stressRate = -0.18;
    let dangerReason = "none";
    if (heatOver > 0 || phOver > 0) {
      const heatStress = heatOver > 0 ? 0.08 + heatOver * 0.022 : 0;
      const phStress = phOver > 0 ? 0.08 + phOver * 0.095 : 0;
      const rawStress = heatStress + phStress;
      stressRate = shielded ? rawStress * 0.22 : rawStress;
      if (heatOver > 0 && phOver > 0) dangerReason = "both";
      else if (heatOver > 0) dangerReason = "heat";
      else dangerReason = "ph";
    }
    return {
      rate,
      tempFactor,
      phFactor,
      stressRate,
      inDanger: dangerReason !== "none",
      dangerReason
    };
  }

  // src/molecules.ts
  function drawShapePath(g, shape, cx, cy, r, rotation = 0) {
    if (shape === "circle") {
      g.fillCircle(cx, cy, r);
      return;
    }
    const pts = [];
    if (shape === "triangle") {
      for (let i = 0; i < 3; i++) {
        const a = rotation + i * Math.PI * 2 / 3;
        pts.push({ x: cx + Math.cos(a) * r * 1.12, y: cy + Math.sin(a) * r * 1.12 });
      }
    } else if (shape === "square") {
      const half = r * 0.88;
      const corners = [
        { x: -half, y: -half },
        { x: half, y: -half },
        { x: half, y: half },
        { x: -half, y: half }
      ];
      const cos = Math.cos(rotation);
      const sin = Math.sin(rotation);
      for (const c of corners) {
        pts.push({ x: cx + c.x * cos - c.y * sin, y: cy + c.x * sin + c.y * cos });
      }
    } else {
      const spikes = 5;
      for (let i = 0; i < spikes * 2; i++) {
        const rad = i % 2 === 0 ? r * 1.15 : r * 0.52;
        const a = rotation + i * Math.PI / spikes;
        pts.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad });
      }
    }
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      g.lineTo(pts[i].x, pts[i].y);
    }
    g.closePath();
    g.fillPath();
  }
  function strokeShapePath(g, shape, cx, cy, r, rotation = 0) {
    if (shape === "circle") {
      g.strokeCircle(cx, cy, r);
      return;
    }
    const pts = [];
    if (shape === "triangle") {
      for (let i = 0; i < 3; i++) {
        const a = rotation + i * Math.PI * 2 / 3;
        pts.push({ x: cx + Math.cos(a) * r * 1.12, y: cy + Math.sin(a) * r * 1.12 });
      }
    } else if (shape === "square") {
      const half = r * 0.88;
      const corners = [
        { x: -half, y: -half },
        { x: half, y: -half },
        { x: half, y: half },
        { x: -half, y: half }
      ];
      const cos = Math.cos(rotation);
      const sin = Math.sin(rotation);
      for (const c of corners) {
        pts.push({ x: cx + c.x * cos - c.y * sin, y: cy + c.x * sin + c.y * cos });
      }
    } else {
      const spikes = 5;
      for (let i = 0; i < spikes * 2; i++) {
        const rad = i % 2 === 0 ? r * 1.15 : r * 0.52;
        const a = rotation + i * Math.PI / spikes;
        pts.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad });
      }
    }
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      g.lineTo(pts[i].x, pts[i].y);
    }
    g.closePath();
    g.strokePath();
  }
  function drawEnzymePocket(g, slot, radius, time) {
    if (!slot.shape || slot.status !== "active") return;
    const spec = ENZYME_SPECS[slot.shape];
    const stress = slot.stress;
    const wobbleAmp = stress > 0.12 ? stress * 3.8 : 0;
    const wx = Math.sin(time * 24 + slot.wobblePhase) * wobbleAmp;
    const wy = Math.cos(time * 19 + slot.wobblePhase * 1.3) * wobbleAmp * 0.7;
    const pulse = 1 + slot.catalyzeFlash * 0.16 + (stress > 0.25 ? Math.sin(time * 18 + slot.id) * stress * 0.06 : 0);
    const cx = slot.x + wx;
    const cy = slot.y + wy;
    const r = radius * pulse;
    g.fillStyle(268321, 0.45);
    g.fillCircle(cx + 2, cy + 4, r * 1.02);
    if (slot.catalyzeFlash > 0.05) {
      g.fillStyle(16707722, slot.catalyzeFlash * 0.42);
      g.fillCircle(cx, cy, r * (1.22 + (1 - slot.catalyzeFlash) * 0.25));
    }
    if (stress > 0.2) {
      const dangerPulse = 0.55 + 0.45 * Math.sin(time * (8 + stress * 14));
      g.lineStyle(3.5 + stress * 2.5, 15680580, Math.min(1, stress * 1.15) * dangerPulse);
      g.strokeCircle(cx, cy, r * 1.18);
    }
    const bodyColor = stress > 0.55 && Math.sin(time * 16) > 0 ? 16347926 : spec.color;
    g.fillStyle(bodyColor, 1);
    g.fillCircle(cx, cy, r);
    g.fillStyle(spec.lightColor, 0.42);
    g.fillEllipse(cx + r * 0.18, cy - r * 0.34, r * 0.85, r * 0.42);
    g.lineStyle(3, 468016, 0.95);
    g.strokeCircle(cx, cy, r);
    const pocketX = cx - r * 0.56;
    const pocketY = cy;
    const pocketR = r * 0.44;
    g.fillStyle(468531, 0.96);
    drawShapePath(g, slot.shape, pocketX, pocketY, pocketR, 0);
    g.lineStyle(2.4, spec.lightColor, 0.95);
    strokeShapePath(g, slot.shape, pocketX, pocketY, pocketR, 0);
    const faceX = cx + r * 0.28;
    const faceY = cy - r * 0.02;
    const eyeSpread = r * 0.2;
    const eyeR = Math.max(2.3, r * 0.085);
    if (slot.catalyzeFlash > 0.15) {
      g.lineStyle(2.4, 468016, 1);
      for (const dir of [-1, 1]) {
        const ex = faceX + dir * eyeSpread;
        g.beginPath();
        g.arc(ex, faceY - r * 0.05, eyeR * 1.2, Math.PI * 1.15, Math.PI * 1.85, false);
        g.strokePath();
      }
      g.beginPath();
      g.arc(faceX, faceY + r * 0.1, r * 0.16, 0.15, Math.PI - 0.15, false);
      g.strokePath();
    } else if (slot.clogged) {
      g.lineStyle(2.3, 468016, 1);
      for (const dir of [-1, 1]) {
        const ex = faceX + dir * eyeSpread;
        g.moveTo(ex - eyeR, faceY - r * 0.1 - eyeR * 0.5);
        g.lineTo(ex + eyeR, faceY - r * 0.1 + eyeR * 0.5);
        g.moveTo(ex + eyeR, faceY - r * 0.1 - eyeR * 0.5);
        g.lineTo(ex - eyeR, faceY - r * 0.1 + eyeR * 0.5);
      }
      g.strokePath();
      g.beginPath();
      g.arc(faceX, faceY + r * 0.28, r * 0.13, Math.PI * 1.2, Math.PI * 1.8, false);
      g.strokePath();
    } else if (stress > 0.25) {
      for (const dir of [-1, 1]) {
        const ex = faceX + dir * eyeSpread;
        g.fillStyle(16777215, 1);
        g.fillCircle(ex, faceY - r * 0.08, eyeR * 1.45);
        g.fillStyle(468016, 1);
        g.fillCircle(ex + Math.sin(time * 22) * 1.2, faceY - r * 0.08, eyeR * 0.72);
        g.lineStyle(2, 468016, 1);
        g.beginPath();
        g.moveTo(ex - eyeR * 1.1, faceY - r * 0.24 - dir * 2.5);
        g.lineTo(ex + eyeR * 1.1, faceY - r * 0.24 + dir * 2.5);
        g.strokePath();
      }
      g.lineStyle(2.2, 468016, 1);
      g.beginPath();
      const my = faceY + r * 0.18;
      g.moveTo(faceX - r * 0.16, my);
      g.lineTo(faceX - r * 0.05, my - 3);
      g.lineTo(faceX + r * 0.05, my + 3);
      g.lineTo(faceX + r * 0.16, my - 1);
      g.strokePath();
      const dropBob = (time * 3.5 + slot.id) % 1;
      const sx = cx + r * 0.64;
      const sy = cy - r * 0.56 + dropBob * 10;
      const sAlpha = 1 - dropBob * 0.7;
      g.fillStyle(3718648, sAlpha);
      g.fillCircle(sx, sy + 3, 4.2);
      g.fillTriangle(sx - 4, sy + 2, sx + 4, sy + 2, sx, sy - 6);
      g.fillStyle(14742270, sAlpha);
      g.fillCircle(sx - 1.2, sy + 2, 1.3);
    } else {
      for (const dir of [-1, 1]) {
        const ex = faceX + dir * eyeSpread;
        g.fillStyle(468016, 1);
        g.fillCircle(ex, faceY - r * 0.08, eyeR);
        g.fillStyle(16777215, 0.95);
        g.fillCircle(ex - eyeR * 0.3, faceY - r * 0.08 - eyeR * 0.3, eyeR * 0.36);
      }
      g.lineStyle(2.2, 468016, 1);
      g.beginPath();
      g.arc(faceX, faceY + r * 0.06, r * 0.13, 0.25, Math.PI - 0.25, false);
      g.strokePath();
    }
    if (stress > 0.06) {
      const startA = Math.PI * 0.18;
      const endA = Math.PI * 0.82;
      g.lineStyle(4, 466214, 0.75);
      g.beginPath();
      g.arc(cx, cy, r + 6, startA, endA, false);
      g.strokePath();
      const fillColor = stress > 0.65 ? 15680580 : 16096779;
      g.lineStyle(4, fillColor, 1);
      g.beginPath();
      g.arc(cx, cy, r + 6, startA, startA + (endA - startA) * Math.min(1, stress), false);
      g.strokePath();
    }
  }
  function drawMolecule(g, mol, baseRadius, time) {
    const r = baseRadius * mol.scale;
    const x = mol.x;
    const y = mol.y;
    if (mol.kind === "product") {
      const angle = time * 2.5 + mol.phase;
      const dx = Math.cos(angle) * r * 0.42;
      const dy = Math.sin(angle) * r * 0.42;
      g.fillStyle(7268279, 0.28 * mol.alpha);
      g.fillCircle(x, y, r * 1.25);
      g.lineStyle(3.5, 16707722, mol.alpha);
      g.beginPath();
      g.moveTo(x - dx, y - dy);
      g.lineTo(x + dx, y + dy);
      g.strokePath();
      g.fillStyle(1096065, mol.alpha);
      g.fillCircle(x - dx, y - dy, r * 0.52);
      g.fillStyle(16498468, mol.alpha);
      g.fillCircle(x + dx, y + dy, r * 0.52);
      g.lineStyle(2, 413243, mol.alpha);
      g.strokeCircle(x - dx, y - dy, r * 0.52);
      g.strokeCircle(x + dx, y + dy, r * 0.52);
      g.fillStyle(16777215, 0.8 * mol.alpha);
      g.fillCircle(x - dx - 2.5, y - dy - 2.5, r * 0.16);
      g.fillCircle(x + dx - 2.5, y + dy - 2.5, r * 0.16);
      return;
    }
    const spec = ENZYME_SPECS[mol.shape];
    if (mol.kind === "mutating") {
      const prog = Math.max(0, Math.min(1, mol.mutateTimer / Math.max(0.1, mol.mutateDuration)));
      const pulse = 1.26 + Math.sin(time * 12 + mol.phase) * 0.1;
      const nextSpec = ENZYME_SPECS[mol.nextShape];
      g.fillStyle(nextSpec.color, 0.26 * mol.alpha);
      g.fillCircle(x, y, r * pulse);
      g.lineStyle(3, 16707722, 0.95 * mol.alpha);
      g.beginPath();
      g.arc(x, y, r * 1.25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog, false);
      g.strokePath();
      g.fillStyle(402480, 0.92 * mol.alpha);
      g.fillCircle(x + r * 0.9, y - r * 0.9, r * 0.45);
      g.fillStyle(nextSpec.color, mol.alpha);
      drawShapePath(g, mol.nextShape, x + r * 0.9, y - r * 0.9, r * 0.28, 0);
    }
    g.fillStyle(spec.lightColor, 0.22 * mol.alpha);
    g.fillCircle(x, y, r * 1.15);
    g.fillStyle(spec.color, mol.alpha);
    drawShapePath(g, mol.shape, x, y, r, 0);
    g.fillStyle(16777215, 0.38 * mol.alpha);
    drawShapePath(g, mol.shape, x - r * 0.12, y - r * 0.14, r * 0.48, 0);
    g.lineStyle(2.5, 401451, 0.95 * mol.alpha);
    strokeShapePath(g, mol.shape, x, y, r, 0);
  }
  function drawEnzymeIcon(g, shape, cx, cy, r, unlocked) {
    const spec = ENZYME_SPECS[shape];
    const alpha = unlocked ? 1 : 0.35;
    g.fillStyle(spec.color, alpha);
    g.fillCircle(cx, cy, r);
    g.lineStyle(2.2, 468016, alpha);
    g.strokeCircle(cx, cy, r);
    g.fillStyle(468531, alpha);
    drawShapePath(g, shape, cx - r * 0.52, cy, r * 0.44, 0);
    g.lineStyle(1.6, spec.lightColor, alpha);
    strokeShapePath(g, shape, cx - r * 0.52, cy, r * 0.44, 0);
    g.fillStyle(468016, alpha);
    g.fillCircle(cx + r * 0.28, cy - r * 0.12, Math.max(1.8, r * 0.1));
  }
  function drawLiveRateCurves(g, x, y, w, h, temp, ph, activeShape, avgRate, cloggedCount) {
    const pad = 8;
    const gap = 8;
    const gw = (w - pad * 2 - gap) / 2;
    const gh = h - 28;
    const gy = y + 22;
    const gx1 = x + pad;
    g.fillStyle(334372, 0.85);
    g.fillRoundedRect(gx1, gy, gw, gh, 6);
    g.lineStyle(1, 1989746, 0.65);
    g.strokeRoundedRect(gx1, gy, gw, gh, 6);
    g.lineStyle(1, 1262164, 0.45);
    g.lineBetween(gx1 + 4, gy + gh * 0.33, gx1 + gw - 4, gy + gh * 0.33);
    g.lineBetween(gx1 + 4, gy + gh * 0.66, gx1 + gw - 4, gy + gh * 0.66);
    const steps = 22;
    g.lineStyle(2, 16486972, 0.9);
    g.beginPath();
    for (let i = 0; i <= steps; i++) {
      const tNorm = i / steps;
      const tVal = TEMP_MIN + tNorm * (TEMP_MAX - TEMP_MIN);
      const kin = computeEnzymeKinetics(activeShape, tVal, ENZYME_SPECS[activeShape].optPh, false);
      const px = gx1 + 4 + tNorm * (gw - 8);
      const py = gy + gh - 4 - kin.tempFactor * (gh - 10);
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.strokePath();
    g.lineStyle(2, 3718648, 0.9);
    g.beginPath();
    for (let i = 0; i <= steps; i++) {
      const pNorm = i / steps;
      const pVal = PH_MIN + pNorm * (PH_MAX - PH_MIN);
      const kin = computeEnzymeKinetics(activeShape, ENZYME_SPECS[activeShape].optTemp, pVal, false);
      const px = gx1 + 4 + pNorm * (gw - 8);
      const py = gy + gh - 4 - kin.phFactor * (gh - 10);
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.strokePath();
    const curKin = computeEnzymeKinetics(activeShape, temp, ph, false);
    const tDotX = gx1 + 4 + (temp - TEMP_MIN) / (TEMP_MAX - TEMP_MIN) * (gw - 8);
    const tDotY = gy + gh - 4 - curKin.tempFactor * (gh - 10);
    g.fillStyle(16486972, 1);
    g.fillCircle(tDotX, tDotY, 4);
    g.lineStyle(1.5, 16777215, 1);
    g.strokeCircle(tDotX, tDotY, 4);
    const pDotX = gx1 + 4 + (ph - PH_MIN) / (PH_MAX - PH_MIN) * (gw - 8);
    const pDotY = gy + gh - 4 - curKin.phFactor * (gh - 10);
    g.fillStyle(3718648, 1);
    g.fillCircle(pDotX, pDotY, 4);
    g.lineStyle(1.5, 16777215, 1);
    g.strokeCircle(pDotX, pDotY, 4);
    const gx2 = gx1 + gw + gap;
    g.fillStyle(334372, 0.85);
    g.fillRoundedRect(gx2, gy, gw, gh, 6);
    g.lineStyle(1, 1989746, 0.65);
    g.strokeRoundedRect(gx2, gy, gw, gh, 6);
    const baseY = gy + gh - 8;
    const prodY = gy + gh - 4;
    g.lineStyle(1.8, 9741240, 0.55);
    for (let i = 0; i < 16; i += 2) {
      const u0 = i / 16;
      const u1 = (i + 1.2) / 16;
      const evalUncat = (u) => {
        const hill = Math.exp(-Math.pow((u - 0.45) / 0.19, 2)) * (gh - 16);
        const slope = u * 4;
        return baseY - hill + slope;
      };
      g.lineBetween(
        gx2 + 5 + u0 * (gw - 10),
        evalUncat(u0),
        gx2 + 5 + u1 * (gw - 10),
        evalUncat(u1)
      );
    }
    const effectiveEff = Math.max(0.12, Math.min(1, avgRate * (cloggedCount > 0 ? 0.65 : 1)));
    const eaHeight = (gh - 16) * (0.92 - effectiveEff * 0.58);
    const curveColor = effectiveEff > 0.65 ? 3462041 : effectiveEff > 0.35 ? 16498468 : 16281969;
    g.lineStyle(2.6, curveColor, 1);
    g.beginPath();
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const hill = Math.exp(-Math.pow((u - 0.45) / 0.2, 2)) * eaHeight;
      const slope = u * (prodY - baseY + 4);
      const px = gx2 + 5 + u * (gw - 10);
      const py = baseY - hill + slope;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.strokePath();
  }

  // src/platform.ts
  var SAVE_KEY = "enzyme_locksmith_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    highScore: 0,
    unlockedLevel: 1,
    muted: false
  };
  function readLocal(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryFallback.get(key) ?? null;
    }
  }
  function writeLocal(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      memoryFallback.set(key, value);
    }
  }
  async function loadSaveData() {
    try {
      let parsed = null;
      if (window.pillowfort?.storage?.get) {
        parsed = await Promise.race([
          window.pillowfort.storage.get(SAVE_KEY, DEFAULT_SAVE),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } else {
        const raw = readLocal(SAVE_KEY);
        parsed = raw ? JSON.parse(raw) : null;
      }
      if (!parsed) return { ...DEFAULT_SAVE };
      return {
        highScore: typeof parsed.highScore === "number" ? parsed.highScore : 0,
        unlockedLevel: typeof parsed.unlockedLevel === "number" ? Math.max(1, Math.min(5, parsed.unlockedLevel)) : 1,
        muted: Boolean(parsed.muted)
      };
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  function persistSaveData(data) {
    if (window.pillowfort?.storage?.set) {
      void window.pillowfort.storage.set(SAVE_KEY, data).catch(() => {
      });
      return;
    }
    writeLocal(SAVE_KEY, JSON.stringify(data));
  }

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser.default.Scene {
    audio;
    saveData = { highScore: 0, unlockedLevel: 1, muted: false };
    // Core game state
    screen = "title";
    paused = false;
    levelIndex = 0;
    score = 0;
    lives = 5;
    maxLives = 5;
    products = 0;
    combo = 0;
    maxCombo = 0;
    comboDecayTimer = 0;
    energy = 60;
    maxEnergy = 100;
    temp = 37;
    ph = 7;
    timeLeft = 80;
    elapsedTime = 0;
    avgRate = 0.85;
    selectedShape = "triangle";
    tool = "enzyme";
    draggingSlider = null;
    substrateBoostTimer = 0;
    coolFlashTimer = 0;
    spawnTimer = 0.8;
    nextMolId = 1;
    surgeCountdown = 25;
    slots = [];
    molecules = [];
    particles = [];
    floatingTexts = [];
    weather = {
      active: false,
      kind: "thermal_surge",
      label: "",
      timer: 0,
      duration: 10,
      tempDelta: 0,
      phDelta: 0,
      warningTimer: 0
    };
    // Display objects
    bgImage;
    worldGfx;
    uiGfx;
    overlayGfx;
    spritePoolDebris = [];
    spritePoolShield = [];
    spritePoolInhib = [];
    floatingInhibSprites = /* @__PURE__ */ new Map();
    // HUD Text objects
    txtLevel;
    txtQuota;
    txtTimer;
    txtScore;
    txtLives;
    txtCombo;
    txtWeather;
    txtTip;
    txtTempLabel;
    txtPhLabel;
    txtTempVal;
    txtPhVal;
    txtEnergyVal;
    txtRateTitle;
    txtEaTitle;
    txtRatePct;
    txtCoolLabel;
    txtBoostLabel;
    txtShieldLabel;
    txtMuteLabel;
    txtEnzymeLabels = {};
    // Overlay UI (Title / Level Clear / Game Over)
    overlayContainer;
    overlayTitle;
    overlaySub;
    overlayBody;
    overlayBtnBg;
    overlayBtnText;
    overlayBtnRect = { x: 0, y: 0, w: 220, h: 56 };
    floatTextPool = [];
    layout;
    resizeHandler;
    constructor() {
      super({ key: "GameScene" });
    }
    preload() {
      this.load.image("vat_bg", "assets/backgrounds/vat_lab_bg.png");
      this.load.image("debris_pile", "assets/sprites/debris_pile.png");
      this.load.image("inhibitor_bot", "assets/sprites/inhibitor_bot.png");
      this.load.image("shield_ring", "assets/sprites/shield_ring.png");
    }
    create() {
      this.audio = new LabAudio(false);
      this.floatingInhibSprites.clear();
      this.spritePoolDebris = [];
      this.spritePoolShield = [];
      this.spritePoolInhib = [];
      this.floatTextPool = [];
      this.bgImage = this.add.image(0, 0, "vat_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.worldGfx = this.add.graphics().setDepth(10);
      this.uiGfx = this.add.graphics().setDepth(40);
      this.overlayGfx = this.add.graphics().setDepth(90);
      this.createHudTexts();
      this.createOverlayUI();
      this.bindInputs();
      void loadSaveData().then((saved) => {
        this.saveData = saved;
        this.audio.setMuted(saved.muted);
      });
      this.setupLevel(0, true);
      this.screen = "title";
      this.computeLayout(this.scale.width, this.scale.height);
      this.refreshOverlayContent();
      this.resizeHandler = (size) => {
        if (!this.scene || !this.scene.isActive()) return;
        this.computeLayout(size.width, size.height);
        this.refreshOverlayContent();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.registerWindowHandle();
    }
    createHudTexts() {
      const mk = (font, size, color, depth = 50) => this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: `${size}px`,
        color,
        stroke: "#041a24",
        strokeThickness: 3
      }).setDepth(depth);
      this.txtLevel = mk("LilitaOne, sans-serif", 20, "#e0f7ff").setOrigin(0, 0.5);
      this.txtQuota = mk("SpaceMono, monospace", 16, "#6ee7b7").setOrigin(0, 0.5);
      this.txtTimer = mk("SpaceMono, monospace", 19, "#fef08a").setOrigin(0.5, 0.5);
      this.txtScore = mk("SpaceMono, monospace", 16, "#ffffff").setOrigin(1, 0.5);
      this.txtLives = mk("VarelaRound, sans-serif", 18, "#fb7185").setOrigin(1, 0.5);
      this.txtCombo = mk("LilitaOne, sans-serif", 20, "#fde047").setOrigin(0.5, 0.5);
      this.txtWeather = mk("LilitaOne, sans-serif", 16, "#fecaca").setOrigin(0.5, 0.5);
      this.txtTip = mk("VarelaRound, sans-serif", 13, "#bae6fd", 45).setOrigin(0.5, 0.5);
      this.txtTempLabel = mk("SpaceMono, monospace", 11, "#fdba74").setOrigin(0.5, 0.5).setText("TEMP");
      this.txtPhLabel = mk("SpaceMono, monospace", 11, "#7dd3fc").setOrigin(0.5, 0.5).setText("pH");
      this.txtTempVal = mk("SpaceMono, monospace", 15, "#fdba74").setOrigin(1, 0.5);
      this.txtPhVal = mk("SpaceMono, monospace", 15, "#7dd3fc").setOrigin(1, 0.5);
      this.txtEnergyVal = mk("SpaceMono, monospace", 14, "#fde047").setOrigin(0, 0.5);
      this.txtRateTitle = mk("VarelaRound, sans-serif", 12, "#cbd5e1").setOrigin(0, 0.5);
      this.txtEaTitle = mk("VarelaRound, sans-serif", 12, "#cbd5e1").setOrigin(0, 0.5);
      this.txtRatePct = mk("SpaceMono, monospace", 13, "#6ee7b7").setOrigin(1, 0.5);
      this.txtCoolLabel = mk("LilitaOne, sans-serif", 15, "#e0f2fe").setOrigin(0.5, 0.5);
      this.txtBoostLabel = mk("LilitaOne, sans-serif", 15, "#fef3c7").setOrigin(0.5, 0.5);
      this.txtShieldLabel = mk("LilitaOne, sans-serif", 14, "#cffafe").setOrigin(0.5, 0.5);
      this.txtMuteLabel = mk("VarelaRound, sans-serif", 15, "#e2e8f0").setOrigin(0.5, 0.5);
      for (const shape of ENZYME_ORDER) {
        this.txtEnzymeLabels[shape] = mk("SpaceMono, monospace", 11, "#e2e8f0").setOrigin(0.5, 0.5);
      }
      for (let i = 0; i < 16; i++) {
        const t = this.add.text(0, 0, "", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "18px",
          color: "#ffffff",
          stroke: "#041a24",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5).setDepth(70).setVisible(false);
        this.floatTextPool.push(t);
      }
    }
    createOverlayUI() {
      this.overlayContainer = this.add.container(0, 0).setDepth(100);
      this.overlayTitle = this.add.text(0, 0, "ENZYME LOCKSMITH", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "48px",
        color: "#fef08a",
        stroke: "#052230",
        strokeThickness: 8,
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.overlaySub = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: "#7dd3fc",
        stroke: "#041a24",
        strokeThickness: 4,
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.overlayBody = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#e2e8f0",
        align: "center",
        lineSpacing: 6
      }).setOrigin(0.5, 0.5);
      this.overlayBtnBg = this.add.graphics();
      this.overlayBtnText = this.add.text(0, 0, "START LAB", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "26px",
        color: "#042330"
      }).setOrigin(0.5, 0.5);
      this.overlayContainer.add([
        this.overlayTitle,
        this.overlaySub,
        this.overlayBody,
        this.overlayBtnBg,
        this.overlayBtnText
      ]);
    }
    bindInputs() {
      this.input.on("pointerdown", (pointer) => {
        this.audio.unlock();
        this.handlePointerDown(pointer.x, pointer.y);
      });
      this.input.on("pointermove", (pointer) => {
        if (!pointer.isDown) return;
        this.handlePointerMove(pointer.x, pointer.y);
      });
      this.input.on("pointerup", () => {
        this.draggingSlider = null;
      });
      this.input.keyboard?.on("keydown", (ev) => {
        this.audio.unlock();
        if (this.screen !== "playing") {
          if (ev.code === "Space" || ev.code === "Enter") {
            this.handleOverlayAction();
          }
          return;
        }
        const lvl = this.getCurrentLevel();
        if (ev.key === "1" && lvl.shapes.includes("triangle")) this.selectEnzyme("triangle");
        else if (ev.key === "2" && lvl.shapes.includes("circle")) this.selectEnzyme("circle");
        else if (ev.key === "3" && lvl.shapes.includes("square")) this.selectEnzyme("square");
        else if (ev.key === "4" && lvl.shapes.includes("star")) this.selectEnzyme("star");
        else if (ev.key === "q" || ev.key === "Q" || ev.code === "ArrowUp") this.adjustTemp(2);
        else if (ev.key === "a" || ev.key === "A" || ev.code === "ArrowDown") this.adjustTemp(-2);
        else if (ev.key === "w" || ev.key === "W" || ev.code === "ArrowRight") this.adjustPh(0.4);
        else if (ev.key === "s" || ev.key === "S" || ev.code === "ArrowLeft") this.adjustPh(-0.4);
        else if (ev.code === "Space") this.triggerCoolFlush();
        else if (ev.key === "e" || ev.key === "E") this.toggleShieldTool();
        else if (ev.key === "r" || ev.key === "R") this.triggerSubstrateBoost();
        else if (ev.key === "m" || ev.key === "M") this.toggleMute();
      });
    }
    getCurrentLevel() {
      return LEVELS[Math.min(LEVELS.length - 1, Math.max(0, this.levelIndex))];
    }
    setupLevel(index, isDemo = false) {
      this.levelIndex = Math.min(LEVELS.length - 1, Math.max(0, index));
      const lvl = this.getCurrentLevel();
      this.products = 0;
      this.lives = this.maxLives;
      this.combo = 0;
      this.comboDecayTimer = 0;
      this.energy = 60;
      this.temp = lvl.startTemp;
      this.ph = lvl.startPh;
      this.timeLeft = lvl.timeLimit;
      this.substrateBoostTimer = 0;
      this.coolFlashTimer = 0;
      this.spawnTimer = 0.6;
      this.surgeCountdown = lvl.surgeInterval;
      this.selectedShape = lvl.shapes[0];
      this.tool = "enzyme";
      this.weather = {
        active: false,
        kind: "thermal_surge",
        label: "",
        timer: 0,
        duration: 9,
        tempDelta: 0,
        phDelta: 0,
        warningTimer: 0
      };
      this.molecules = [];
      this.particles = [];
      this.floatingTexts = [];
      for (const sp of this.floatingInhibSprites.values()) {
        sp.destroy();
      }
      this.floatingInhibSprites.clear();
      this.slots = [];
      let id = 0;
      for (let lane = 0; lane < lvl.lanes; lane++) {
        for (let col = 0; col < lvl.cols; col++) {
          const preSeed = col === 0 || isDemo && col === 1;
          const seedShape = lvl.shapes[(lane + col) % lvl.shapes.length];
          this.slots.push({
            id: id++,
            lane,
            col,
            x: 0,
            y: 0,
            shape: preSeed ? seedShape : null,
            status: preSeed ? "active" : "empty",
            stress: 0,
            shieldTimer: 0,
            clogged: false,
            clogHealth: 1,
            catalyzeFlash: 0,
            wobblePhase: Math.random() * Math.PI * 2,
            lastRate: 0.9,
            busyTimer: 0,
            sweatTimer: 0
          });
        }
      }
      this.syncSlotSprites();
      if (this.layout) {
        this.computeLayout(this.scale.width, this.scale.height);
      }
    }
    syncSlotSprites() {
      while (this.spritePoolDebris.length < this.slots.length) {
        this.spritePoolDebris.push(
          this.add.image(0, 0, "debris_pile").setDepth(22).setVisible(false)
        );
      }
      while (this.spritePoolShield.length < this.slots.length) {
        this.spritePoolShield.push(
          this.add.image(0, 0, "shield_ring").setDepth(28).setVisible(false)
        );
      }
      while (this.spritePoolInhib.length < this.slots.length) {
        this.spritePoolInhib.push(
          this.add.image(0, 0, "inhibitor_bot").setDepth(26).setVisible(false)
        );
      }
      for (let i = this.slots.length; i < this.spritePoolDebris.length; i++) {
        this.spritePoolDebris[i].setVisible(false);
        this.spritePoolShield[i].setVisible(false);
        this.spritePoolInhib[i].setVisible(false);
      }
    }
    computeLayout(w, h) {
      const compact = h < 480 || w < 760;
      const topBarH = compact ? 42 : 54;
      const deckH = compact ? 118 : 156;
      const padX = compact ? 14 : 22;
      const vatTop = topBarH + (compact ? 6 : 12);
      const vatBottom = h - deckH - (compact ? 6 : 12);
      const vatRect = {
        x: padX,
        y: vatTop,
        w: Math.max(200, w - padX * 2),
        h: Math.max(120, vatBottom - vatTop)
      };
      const lvl = this.getCurrentLevel();
      const laneYs = [];
      for (let i = 0; i < lvl.lanes; i++) {
        const frac = (i + 0.5) / lvl.lanes;
        laneYs.push(vatRect.y + 18 + frac * (vatRect.h - 28));
      }
      const laneGap = vatRect.h / lvl.lanes;
      const slotRadius = Math.max(22, Math.min(compact ? 30 : 40, laneGap * 0.34, vatRect.w / (lvl.cols * 3.4)));
      const molRadius = Math.max(11, slotRadius * 0.43);
      const colStartX = vatRect.x + vatRect.w * 0.22;
      const colEndX = vatRect.x + vatRect.w * 0.84;
      for (const s of this.slots) {
        const t = lvl.cols === 1 ? 0.5 : s.col / (lvl.cols - 1);
        s.x = colStartX + t * (colEndX - colStartX);
        s.y = laneYs[s.lane] ?? vatRect.y + vatRect.h / 2;
      }
      const deckY = h - deckH;
      const innerPad = compact ? 8 : 12;
      const deckW = w - padX * 2;
      const palW = Math.floor(deckW * (compact ? 0.32 : 0.31));
      const graphW = Math.floor(deckW * (compact ? 0.25 : 0.27));
      const dialsW = deckW - palW - graphW - innerPad * 2;
      const paletteRect = { x: padX, y: deckY + 4, w: palW, h: deckH - 10 };
      const dialsRect = { x: paletteRect.x + palW + innerPad, y: deckY + 4, w: dialsW, h: deckH - 10 };
      const graphRect = { x: dialsRect.x + dialsW + innerPad, y: deckY + 4, w: graphW, h: deckH - 10 };
      const btnGap = compact ? 5 : 8;
      const eBtnW = (paletteRect.w - btnGap * 5) / 4;
      const eBtnH = compact ? 56 : 74;
      const enzymeBtns = {};
      ENZYME_ORDER.forEach((shape, idx) => {
        enzymeBtns[shape] = {
          x: paletteRect.x + btnGap + idx * (eBtnW + btnGap),
          y: paletteRect.y + (compact ? 6 : 10),
          w: eBtnW,
          h: eBtnH
        };
      });
      const shieldBtn = {
        x: paletteRect.x + btnGap,
        y: paletteRect.y + eBtnH + (compact ? 12 : 18),
        w: paletteRect.w - btnGap * 2,
        h: Math.max(32, paletteRect.h - eBtnH - (compact ? 18 : 28))
      };
      const trackX = dialsRect.x + (compact ? 48 : 60);
      const trackW = Math.max(80, dialsRect.w - (compact ? 116 : 142));
      const tempTrack = { x: trackX, y: dialsRect.y + (compact ? 14 : 20), w: trackW, h: compact ? 18 : 22 };
      const phTrack = { x: trackX, y: dialsRect.y + (compact ? 42 : 56), w: trackW, h: compact ? 18 : 22 };
      const actionY = dialsRect.y + (compact ? 70 : 94);
      const actionH = Math.max(34, dialsRect.h - (compact ? 76 : 104));
      const halfActW = (dialsRect.w - 22) / 2;
      const coolBtn = { x: dialsRect.x + 8, y: actionY, w: halfActW, h: actionH };
      const boostBtn = { x: dialsRect.x + 14 + halfActW, y: actionY, w: halfActW, h: actionH };
      const muteBtn = {
        x: w - padX - (compact ? 36 : 42),
        y: Math.floor((topBarH - (compact ? 30 : 34)) / 2),
        w: compact ? 36 : 42,
        h: compact ? 30 : 34
      };
      this.layout = {
        w,
        h,
        compact,
        topBarH,
        deckH,
        vatRect,
        laneYs,
        slotRadius,
        molRadius,
        paletteRect,
        dialsRect,
        graphRect,
        tempTrack,
        phTrack,
        coolBtn,
        boostBtn,
        shieldBtn,
        muteBtn,
        enzymeBtns
      };
      if (this.bgImage) {
        this.bgImage.setPosition(w / 2, h / 2);
        const sx = w / this.bgImage.width;
        const sy = h / this.bgImage.height;
        this.bgImage.setScale(Math.max(sx, sy));
      }
      const topMidY = topBarH / 2;
      const leftSafe = compact ? 52 : padX + 4;
      this.txtLevel.setPosition(leftSafe, topMidY - (compact ? 7 : 10)).setFontSize(compact ? 15 : 19);
      this.txtQuota.setPosition(leftSafe, topMidY + (compact ? 9 : 11)).setFontSize(compact ? 12 : 14);
      this.txtTimer.setPosition(w * 0.5, topMidY).setFontSize(compact ? 16 : 20);
      this.txtCombo.setPosition(w * 0.5, topBarH + (compact ? 16 : 20)).setFontSize(compact ? 16 : 21);
      this.txtWeather.setPosition(w * 0.5, vatRect.y + (compact ? 12 : 16)).setFontSize(compact ? 13 : 16);
      this.txtTip.setPosition(w * 0.5, vatRect.y + vatRect.h - 10).setFontSize(compact ? 11 : 13);
      const rightX = muteBtn.x - 12;
      this.txtLives.setPosition(rightX, topMidY - (compact ? 7 : 9)).setFontSize(compact ? 14 : 17);
      this.txtScore.setPosition(rightX, topMidY + (compact ? 9 : 10)).setFontSize(compact ? 12 : 14);
      this.txtTempLabel.setPosition(tempTrack.x - 26, tempTrack.y + tempTrack.h / 2).setFontSize(compact ? 10 : 11);
      this.txtPhLabel.setPosition(phTrack.x - 26, phTrack.y + phTrack.h / 2).setFontSize(compact ? 10 : 11);
      this.txtTempVal.setPosition(dialsRect.x + dialsRect.w - 8, tempTrack.y + tempTrack.h / 2).setFontSize(compact ? 12 : 14);
      this.txtPhVal.setPosition(dialsRect.x + dialsRect.w - 8, phTrack.y + phTrack.h / 2).setFontSize(compact ? 12 : 14);
      this.txtEnergyVal.setPosition(dialsRect.x + 8, actionY - (compact ? 8 : 11)).setFontSize(compact ? 11 : 13);
      this.txtCoolLabel.setPosition(coolBtn.x + coolBtn.w / 2, coolBtn.y + coolBtn.h / 2).setFontSize(compact ? 12 : 14);
      this.txtBoostLabel.setPosition(boostBtn.x + boostBtn.w / 2, boostBtn.y + boostBtn.h / 2).setFontSize(compact ? 12 : 14);
      this.txtShieldLabel.setPosition(shieldBtn.x + shieldBtn.w / 2, shieldBtn.y + shieldBtn.h / 2).setFontSize(compact ? 12 : 14);
      this.txtMuteLabel.setPosition(muteBtn.x + muteBtn.w / 2, muteBtn.y + muteBtn.h / 2);
      this.txtRateTitle.setPosition(graphRect.x + 10, graphRect.y + 12).setFontSize(compact ? 10 : 12);
      this.txtEaTitle.setPosition(graphRect.x + graphRect.w / 2 + 6, graphRect.y + 12).setFontSize(compact ? 10 : 12);
      this.txtRatePct.setPosition(graphRect.x + graphRect.w - 8, graphRect.y + 12).setFontSize(compact ? 10 : 12);
      for (const shape of ENZYME_ORDER) {
        const b = enzymeBtns[shape];
        this.txtEnzymeLabels[shape].setPosition(b.x + b.w / 2, b.y + b.h - (compact ? 10 : 12)).setFontSize(compact ? 9 : 11);
      }
      const cardW = Math.min(w - 40, 560);
      const cardH = Math.min(h - 40, compact ? 290 : 370);
      const cx = w / 2;
      const cy = h / 2;
      this.overlayTitle.setPosition(cx, cy - cardH * 0.33).setFontSize(compact ? 32 : 44);
      this.overlaySub.setPosition(cx, cy - cardH * 0.18).setFontSize(compact ? 14 : 18);
      this.overlayBody.setPosition(cx, cy + cardH * 0.04).setFontSize(compact ? 12 : 14).setWordWrapWidth(cardW - 32);
      const btnW = compact ? 190 : 230;
      const btnH = compact ? 46 : 54;
      this.overlayBtnRect = { x: cx - btnW / 2, y: cy + cardH * 0.27, w: btnW, h: btnH };
      this.overlayBtnText.setPosition(cx, this.overlayBtnRect.y + btnH / 2).setFontSize(compact ? 21 : 25);
    }
    refreshOverlayContent() {
      const visible = this.screen !== "playing";
      this.overlayContainer.setVisible(visible);
      this.overlayGfx.clear();
      if (!visible) return;
      const { w, h, compact } = this.layout;
      const cardW = Math.min(w - 40, 560);
      const cardH = Math.min(h - 40, compact ? 290 : 370);
      const cx = w / 2;
      const cy = h / 2;
      this.overlayGfx.fillStyle(201757, 0.62);
      this.overlayGfx.fillRect(0, 0, w, h);
      this.overlayGfx.fillStyle(535096, 0.94);
      this.overlayGfx.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 20);
      this.overlayGfx.lineStyle(3.5, 3718648, 0.9);
      this.overlayGfx.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 20);
      this.overlayGfx.lineStyle(1.5, 8246268, 0.35);
      this.overlayGfx.strokeRoundedRect(cx - cardW / 2 + 6, cy - cardH / 2 + 6, cardW - 12, cardH - 12, 15);
      const lvl = this.getCurrentLevel();
      if (this.screen === "title") {
        this.overlayTitle.setText("ENZYME LOCKSMITH").setColor("#fef08a");
        this.overlaySub.setText("Catalytic Workshop Optimizer  \u2022  HS Biology");
        this.overlayBody.setText(
          "Place matching puzzle-piece enzymes on the assembly line to lower Activation Energy!\nTune Temperature & pH dials into the optimal zone to prevent Denaturation.\nCool thermal surges, clear debris, and boost substrates to eject Inhibitors!"
        );
        this.overlayBtnText.setText("START LAB");
      } else if (this.screen === "level_clear") {
        this.overlayTitle.setText(`LEVEL ${lvl.id} COMPLETE!`).setColor("#6ee7b7");
        this.overlaySub.setText(`${lvl.name}  \u2022  Score: ${this.score}  \u2022  Best Chain: x${this.maxCombo}`);
        const nextLvl = LEVELS[Math.min(LEVELS.length - 1, this.levelIndex + 1)];
        this.overlayBody.setText(`Next Challenge: Level ${nextLvl.id} \u2014 ${nextLvl.name}
${nextLvl.tip}`);
        this.overlayBtnText.setText("NEXT LEVEL");
      } else if (this.screen === "victory") {
        this.overlayTitle.setText("MASTER BIOCHEMIST!").setColor("#fde047");
        this.overlaySub.setText(`All 5 Labs Mastered  \u2022  Final Score: ${this.score}`);
        this.overlayBody.setText(
          `High Score: ${Math.max(this.score, this.saveData.highScore)}  \u2022  Max Catalytic Chain: x${this.maxCombo}
Your enzymes catalyzed every substrate at peak efficiency!`
        );
        this.overlayBtnText.setText("PLAY AGAIN");
      } else {
        this.overlayTitle.setText("REACTION HALTED").setColor("#fb7185");
        this.overlaySub.setText(
          this.lives <= 0 ? "Too many enzymes denatured!" : "Time ran out before hitting quota!"
        );
        this.overlayBody.setText(
          `Level ${lvl.id}: ${this.products}/${lvl.quota} Products  \u2022  Score: ${this.score}
Tip: Watch the live Rate Curve & use Cool Flush during heat spikes!`
        );
        this.overlayBtnText.setText("RETRY LEVEL");
      }
      const b = this.overlayBtnRect;
      this.overlayBtnBg.clear();
      this.overlayBtnBg.fillStyle(268836, 0.55);
      this.overlayBtnBg.fillRoundedRect(b.x, b.y + 4, b.w, b.h, 14);
      this.overlayBtnBg.fillStyle(3462041, 1);
      this.overlayBtnBg.fillRoundedRect(b.x, b.y, b.w, b.h, 14);
      this.overlayBtnBg.fillStyle(11006928, 0.45);
      this.overlayBtnBg.fillRoundedRect(b.x + 6, b.y + 4, b.w - 12, b.h * 0.4, 8);
      this.overlayBtnBg.lineStyle(3, 15531509, 0.9);
      this.overlayBtnBg.strokeRoundedRect(b.x, b.y, b.w, b.h, 14);
    }
    hitRect(x, y, r, pad = 0) {
      return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
    }
    handleOverlayAction() {
      this.audio.playClick();
      if (this.screen === "title") {
        this.score = 0;
        this.maxCombo = 0;
        this.setupLevel(0, false);
        this.screen = "playing";
        this.refreshOverlayContent();
      } else if (this.screen === "level_clear") {
        this.setupLevel(this.levelIndex + 1, false);
        this.screen = "playing";
        this.refreshOverlayContent();
      } else if (this.screen === "victory") {
        this.score = 0;
        this.maxCombo = 0;
        this.setupLevel(0, false);
        this.screen = "playing";
        this.refreshOverlayContent();
      } else if (this.screen === "gameover") {
        this.setupLevel(this.levelIndex, false);
        this.screen = "playing";
        this.refreshOverlayContent();
      }
    }
    handlePointerDown(x, y) {
      if (this.hitRect(x, y, this.layout.muteBtn, 6)) {
        this.toggleMute();
        return;
      }
      if (this.screen !== "playing") {
        this.handleOverlayAction();
        return;
      }
      if (this.hitRect(x, y, this.layout.tempTrack, 12)) {
        this.draggingSlider = "temp";
        this.setTempFromX(x);
        return;
      }
      if (this.hitRect(x, y, this.layout.phTrack, 12)) {
        this.draggingSlider = "ph";
        this.setPhFromX(x);
        return;
      }
      if (this.hitRect(x, y, this.layout.coolBtn, 4)) {
        this.triggerCoolFlush();
        return;
      }
      if (this.hitRect(x, y, this.layout.boostBtn, 4)) {
        this.triggerSubstrateBoost();
        return;
      }
      if (this.hitRect(x, y, this.layout.shieldBtn, 4)) {
        this.toggleShieldTool();
        return;
      }
      const lvl = this.getCurrentLevel();
      for (const shape of ENZYME_ORDER) {
        if (this.hitRect(x, y, this.layout.enzymeBtns[shape], 3)) {
          if (lvl.shapes.includes(shape)) {
            this.selectEnzyme(shape);
          } else {
            this.addFloatText(x, y - 16, "Locked!", "#94a3b8", 14);
          }
          return;
        }
      }
      const hitR = this.layout.slotRadius * 1.38;
      for (const slot of this.slots) {
        const dx = x - slot.x;
        const dy = y - slot.y;
        if (dx * dx + dy * dy <= hitR * hitR) {
          this.handleSlotClick(slot);
          return;
        }
      }
    }
    handlePointerMove(x, _y) {
      if (this.screen !== "playing") return;
      if (this.draggingSlider === "temp") {
        this.setTempFromX(x);
      } else if (this.draggingSlider === "ph") {
        this.setPhFromX(x);
      }
    }
    setTempFromX(x) {
      const t = this.layout.tempTrack;
      const norm = Math.max(0, Math.min(1, (x - t.x) / t.w));
      this.temp = Math.round(TEMP_MIN + norm * (TEMP_MAX - TEMP_MIN));
    }
    setPhFromX(x) {
      const p = this.layout.phTrack;
      const norm = Math.max(0, Math.min(1, (x - p.x) / p.w));
      this.ph = Math.round((PH_MIN + norm * (PH_MAX - PH_MIN)) * 10) / 10;
    }
    adjustTemp(delta) {
      this.temp = Math.max(TEMP_MIN, Math.min(TEMP_MAX, Math.round(this.temp + delta)));
    }
    adjustPh(delta) {
      this.ph = Math.max(PH_MIN, Math.min(PH_MAX, Math.round((this.ph + delta) * 10) / 10));
    }
    selectEnzyme(shape) {
      this.selectedShape = shape;
      this.tool = "enzyme";
      this.audio.playClick();
    }
    toggleShieldTool() {
      this.tool = this.tool === "shield" ? "enzyme" : "shield";
      this.audio.playClick();
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      this.saveData.muted = muted;
      persistSaveData(this.saveData);
    }
    handleSlotClick(slot) {
      if (slot.status === "denatured") {
        slot.status = "empty";
        slot.shape = null;
        slot.stress = 0;
        slot.clogged = false;
        this.audio.playDebrisClear();
        this.spawnBurst(slot.x, slot.y, 13358561, "debris", 10);
        this.addFloatText(slot.x, slot.y - 20, "DEBRIS CLEARED!", "#a7f3d0", 15);
        return;
      }
      if (this.tool === "shield") {
        if (slot.status !== "active") {
          this.addFloatText(slot.x, slot.y - 20, "Place enzyme first!", "#fde047", 14);
          return;
        }
        if (this.energy < ENERGY_COSTS.shield) {
          this.addFloatText(slot.x, slot.y - 20, `Need ${ENERGY_COSTS.shield}\u26A1`, "#fb7185", 14);
          return;
        }
        this.energy -= ENERGY_COSTS.shield;
        slot.shieldTimer = 15;
        slot.stress = Math.max(0, slot.stress - 0.3);
        this.tool = "enzyme";
        this.audio.playShield();
        this.spawnBurst(slot.x, slot.y, 6809849, "frost", 12);
        this.addFloatText(slot.x, slot.y - 24, "THERMAL SHIELD!", "#67e8f9", 16);
        return;
      }
      if (slot.status === "active" && slot.clogged) {
        slot.clogHealth -= 0.4;
        this.spawnBurst(slot.x - 12, slot.y, 12616956, "spark", 6);
        if (slot.clogHealth <= 0) {
          slot.clogged = false;
          slot.clogHealth = 1;
          this.audio.playInhibitorCleared();
          this.addFloatText(slot.x, slot.y - 22, "INHIBITOR EJECTED!", "#c084fc", 15);
        } else {
          this.audio.playClick();
          this.addFloatText(slot.x, slot.y - 18, "TAP / BOOST!", "#e9d5ff", 13);
        }
        return;
      }
      if (slot.status === "empty" || slot.shape !== this.selectedShape) {
        slot.shape = this.selectedShape;
        slot.status = "active";
        slot.stress = Math.min(slot.stress, 0.15);
        slot.clogged = false;
        slot.catalyzeFlash = 0.45;
        this.audio.playPlace();
        this.spawnBurst(slot.x, slot.y, ENZYME_SPECS[this.selectedShape].color, "spark", 8);
        this.addFloatText(
          slot.x,
          slot.y - 24,
          `${ENZYME_SPECS[this.selectedShape].label}`,
          ENZYME_SPECS[this.selectedShape].hex,
          14
        );
      }
    }
    triggerCoolFlush() {
      if (this.screen !== "playing") return false;
      if (this.energy < ENERGY_COSTS.coolFlush) {
        this.addFloatText(
          this.layout.coolBtn.x + this.layout.coolBtn.w / 2,
          this.layout.coolBtn.y - 12,
          `Need ${ENERGY_COSTS.coolFlush}\u26A1`,
          "#fb7185",
          14
        );
        return false;
      }
      this.energy -= ENERGY_COSTS.coolFlush;
      this.temp = Math.max(TEMP_MIN, Math.round(this.temp - 14));
      this.coolFlashTimer = 0.7;
      if (this.weather.active && this.weather.kind === "thermal_surge") {
        this.weather.active = false;
        this.weather.timer = 0;
      }
      for (const s of this.slots) {
        if (s.status === "active") {
          s.stress = Math.max(0, s.stress - 0.5);
          this.spawnBurst(s.x, s.y, 8246268, "frost", 7);
        }
      }
      this.audio.playCoolFlush();
      this.addFloatText(this.layout.w / 2, this.layout.vatRect.y + 42, "COOLING FLUSH! -14\xB0C", "#7dd3fc", 22);
      return true;
    }
    triggerSubstrateBoost() {
      if (this.screen !== "playing") return false;
      if (this.energy < ENERGY_COSTS.substrateBoost) {
        this.addFloatText(
          this.layout.boostBtn.x + this.layout.boostBtn.w / 2,
          this.layout.boostBtn.y - 12,
          `Need ${ENERGY_COSTS.substrateBoost}\u26A1`,
          "#fb7185",
          14
        );
        return false;
      }
      this.energy -= ENERGY_COSTS.substrateBoost;
      this.substrateBoostTimer = 6.5;
      let cleared = 0;
      for (const s of this.slots) {
        if (s.status === "active" && s.clogged) {
          s.clogged = false;
          s.clogHealth = 1;
          cleared++;
          this.spawnBurst(s.x, s.y, 12616956, "spark", 12);
        }
      }
      this.audio.playSubstrateBoost();
      this.addFloatText(
        this.layout.w / 2,
        this.layout.vatRect.y + 42,
        cleared > 0 ? `SUBSTRATE SURGE! ${cleared} INHIBITOR OUTCOMPETED!` : "SUBSTRATE CONCENTRATION BOOST!",
        "#fde047",
        20
      );
      return true;
    }
    update(_time, deltaMs) {
      if (this.paused) return;
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.stepSimulation(dt);
      this.renderAll();
    }
    stepSimulation(dt) {
      this.elapsedTime += dt;
      const isPlaying = this.screen === "playing";
      const isDemo = this.screen === "title";
      if (this.coolFlashTimer > 0) this.coolFlashTimer = Math.max(0, this.coolFlashTimer - dt);
      if (this.substrateBoostTimer > 0) this.substrateBoostTimer = Math.max(0, this.substrateBoostTimer - dt);
      if (isPlaying) {
        this.timeLeft = Math.max(0, this.timeLeft - dt);
        this.energy = Math.min(this.maxEnergy, this.energy + dt * 4.2);
        if (this.combo > 0) {
          this.comboDecayTimer -= dt;
          if (this.comboDecayTimer <= 0) {
            this.combo = 0;
          }
        }
        this.updateWeather(dt);
      }
      if (isPlaying || isDemo) {
        this.spawnTimer -= dt * (this.substrateBoostTimer > 0 ? 1.85 : 1);
        if (this.spawnTimer <= 0) {
          const lvl = this.getCurrentLevel();
          this.spawnTimer = isDemo ? 1.9 : lvl.spawnInterval * (0.85 + Math.random() * 0.3);
          this.spawnMolecule(isDemo);
        }
      }
      let rateSum = 0;
      let activeCount = 0;
      let maxStress = 0;
      for (const s of this.slots) {
        if (s.catalyzeFlash > 0) s.catalyzeFlash = Math.max(0, s.catalyzeFlash - dt * 2.4);
        if (s.busyTimer > 0) s.busyTimer = Math.max(0, s.busyTimer - dt);
        if (s.shieldTimer > 0) s.shieldTimer = Math.max(0, s.shieldTimer - dt);
        if (s.status !== "active" || !s.shape) continue;
        activeCount++;
        const kin = computeEnzymeKinetics(s.shape, this.temp, this.ph, s.shieldTimer > 0);
        s.lastRate = kin.rate * (this.substrateBoostTimer > 0 ? 1.25 : 1);
        rateSum += s.clogged ? s.lastRate * 0.15 : s.lastRate;
        if (isPlaying) {
          s.stress = Math.max(0, Math.min(1, s.stress + kin.stressRate * dt));
          maxStress = Math.max(maxStress, s.stress);
          if (s.stress > 0.28) {
            s.sweatTimer -= dt;
            if (s.sweatTimer <= 0) {
              s.sweatTimer = 0.25 - s.stress * 0.14;
              this.particles.push({
                x: s.x + (Math.random() - 0.5) * this.layout.slotRadius * 0.9,
                y: s.y - this.layout.slotRadius * 0.65,
                vx: (Math.random() - 0.5) * 14,
                vy: -28 - Math.random() * 24,
                life: 0.75,
                maxLife: 0.75,
                size: 5 + s.stress * 5,
                color: 15857145,
                kind: "steam"
              });
            }
          }
          if (s.stress >= 1) {
            s.status = "denatured";
            s.shape = null;
            s.clogged = false;
            s.shieldTimer = 0;
            this.lives = Math.max(0, this.lives - 1);
            this.combo = 0;
            this.audio.playDenature();
            this.spawnBurst(s.x, s.y, 16281969, "debris", 16);
            this.addFloatText(s.x, s.y - 26, "DENATURED! TAP TO CLEAR", "#fb7185", 16);
          }
        }
      }
      this.avgRate = activeCount > 0 ? rateSum / activeCount : 0.2;
      this.audio.updateAmbience(dt, maxStress, isPlaying);
      this.updateMolecules(dt, isPlaying);
      if (Math.random() < dt * 5) {
        const vr = this.layout.vatRect;
        this.particles.push({
          x: vr.x + Math.random() * vr.w,
          y: vr.y + vr.h - 6,
          vx: (Math.random() - 0.5) * 8,
          vy: -18 - Math.random() * 22,
          life: 1.8,
          maxLife: 1.8,
          size: 2.5 + Math.random() * 4,
          color: 8246268,
          kind: "bubble"
        });
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y += ft.vy * dt;
        ft.life -= dt;
        if (ft.life <= 0) {
          this.floatingTexts.splice(i, 1);
        }
      }
      if (isPlaying) {
        const lvl = this.getCurrentLevel();
        if (this.products >= lvl.quota) {
          this.handleLevelWin();
        } else if (this.lives <= 0 || this.timeLeft <= 0) {
          this.handleGameOver();
        }
      }
    }
    updateWeather(dt) {
      const lvl = this.getCurrentLevel();
      if (lvl.surgeInterval > 500) return;
      if (!this.weather.active) {
        this.surgeCountdown -= dt;
        if (this.surgeCountdown <= 0) {
          const roll = Math.random();
          if (roll < 0.62 || lvl.id === 2) {
            this.weather = {
              active: true,
              kind: "thermal_surge",
              label: "THERMAL SURGE! +HEAT",
              timer: 8.5,
              duration: 8.5,
              tempDelta: 2.9,
              // °C per second
              phDelta: 0,
              warningTimer: 0
            };
          } else if (roll < 0.82) {
            this.weather = {
              active: true,
              kind: "acid_drift",
              label: "ACIDIC SPIKE! pH DROPPING",
              timer: 7.5,
              duration: 7.5,
              tempDelta: 0,
              phDelta: -0.45,
              warningTimer: 0
            };
          } else {
            this.weather = {
              active: true,
              kind: "alkaline_drift",
              label: "ALKALINE SPIKE! pH RISING",
              timer: 7.5,
              duration: 7.5,
              tempDelta: 0,
              phDelta: 0.45,
              warningTimer: 0
            };
          }
          this.surgeCountdown = lvl.surgeInterval;
          this.addFloatText(this.layout.w / 2, this.layout.vatRect.y + 38, this.weather.label, "#fca5a5", 20);
        }
      } else {
        this.weather.timer -= dt;
        if (this.weather.tempDelta !== 0) {
          this.temp = Math.min(TEMP_MAX, Math.max(TEMP_MIN, this.temp + this.weather.tempDelta * dt));
        }
        if (this.weather.phDelta !== 0) {
          this.ph = Math.min(PH_MAX, Math.max(PH_MIN, Math.round((this.ph + this.weather.phDelta * dt) * 100) / 100));
        }
        if (this.weather.timer <= 0) {
          this.weather.active = false;
        }
      }
    }
    spawnMolecule(isDemo) {
      const lvl = this.getCurrentLevel();
      const lane = Math.floor(Math.random() * lvl.lanes);
      const laneY = this.layout.laneYs[lane] ?? this.layout.vatRect.y + 80;
      const shape = lvl.shapes[Math.floor(Math.random() * lvl.shapes.length)];
      let kind = "substrate";
      let nextShape = shape;
      if (!isDemo) {
        const r = Math.random();
        if (r < lvl.inhibitorChance && this.substrateBoostTimer <= 0) {
          kind = "inhibitor";
        } else if (r < lvl.inhibitorChance + lvl.mutatorChance && lvl.shapes.length > 1) {
          kind = "mutating";
          const others = lvl.shapes.filter((s) => s !== shape);
          nextShape = others[Math.floor(Math.random() * others.length)];
        }
      }
      const baseSpeed = this.layout.vatRect.w / 10.5 * (0.92 + Math.random() * 0.16);
      const mol = {
        id: this.nextMolId++,
        lane,
        x: this.layout.vatRect.x - 16,
        y: laneY,
        baseY: laneY,
        speed: baseSpeed,
        kind,
        shape,
        nextShape,
        mutateTimer: 3.1,
        mutateDuration: 3.1,
        phase: Math.random() * Math.PI * 2,
        scale: 1,
        catalyzingSlotId: null,
        alpha: 1
      };
      this.molecules.push(mol);
      if (kind === "inhibitor") {
        const sp = this.add.image(mol.x, mol.y, "inhibitor_bot").setDepth(24);
        this.floatingInhibSprites.set(mol.id, sp);
      }
    }
    updateMolecules(dt, isPlaying) {
      const vr = this.layout.vatRect;
      const bindDist = this.layout.slotRadius * 0.92;
      for (let i = this.molecules.length - 1; i >= 0; i--) {
        const m = this.molecules[i];
        const speedMult = m.kind === "product" ? 1.45 : this.substrateBoostTimer > 0 ? 1.35 : 1;
        m.x += m.speed * speedMult * dt;
        m.y = m.baseY + Math.sin(this.elapsedTime * 3.5 + m.phase) * 4;
        if (m.kind === "mutating") {
          m.mutateTimer -= dt;
          if (m.mutateTimer <= 0) {
            m.shape = m.nextShape;
            m.kind = "substrate";
            if (isPlaying) this.audio.playMutate();
            this.spawnBurst(m.x, m.y, ENZYME_SPECS[m.shape].color, "spark", 7);
          }
        }
        if (m.kind !== "product") {
          for (const s of this.slots) {
            if (s.lane !== m.lane || s.status !== "active" || !s.shape) continue;
            const dx = m.x - (s.x - this.layout.slotRadius * 0.25);
            if (Math.abs(dx) > bindDist) continue;
            if (m.kind === "inhibitor") {
              if (!s.clogged) {
                s.clogged = true;
                s.clogHealth = 1;
                if (isPlaying) {
                  this.audio.playInhibitorClog();
                  this.addFloatText(s.x, s.y - 24, "INHIBITED! BOOST!", "#c084fc", 15);
                }
                this.removeMoleculeAt(i);
                break;
              }
            } else if (m.shape === s.shape) {
              if (s.clogged) {
                if (this.substrateBoostTimer > 0) {
                  s.clogged = false;
                  s.clogHealth = 1;
                  this.audio.playInhibitorCleared();
                  this.addFloatText(s.x, s.y - 24, "OUTCOMPETED!", "#fde047", 15);
                }
                continue;
              }
              if (s.busyTimer > 0) continue;
              const rate = Math.max(0.18, s.lastRate);
              s.busyTimer = Math.max(0.22, 0.72 / rate);
              s.catalyzeFlash = 1;
              m.kind = "product";
              m.x = s.x + this.layout.slotRadius * 0.65;
              if (isPlaying) {
                this.products++;
                this.combo++;
                this.maxCombo = Math.max(this.maxCombo, this.combo);
                this.comboDecayTimer = 4.6;
                this.energy = Math.min(this.maxEnergy, this.energy + 9);
                const chainBonus = Math.min(4, 1 + Math.floor(this.combo / 3));
                const pts = Math.round(100 * rate * chainBonus);
                this.score += pts;
                this.audio.playCatalyze(this.combo);
                this.spawnBurst(s.x, s.y, 7268279, "spark", 10);
                this.addFloatText(
                  s.x,
                  s.y - 26,
                  this.combo >= 3 ? `+${pts}  x${this.combo} CHAIN!` : `+${pts}`,
                  this.combo >= 3 ? "#fde047" : "#6ee7b7",
                  this.combo >= 3 ? 19 : 16
                );
              }
              break;
            }
          }
        }
        if (i < this.molecules.length && m.x > vr.x + vr.w + 36) {
          this.removeMoleculeAt(i);
        }
      }
    }
    removeMoleculeAt(index) {
      const m = this.molecules[index];
      if (m) {
        const sp = this.floatingInhibSprites.get(m.id);
        if (sp) {
          sp.destroy();
          this.floatingInhibSprites.delete(m.id);
        }
      }
      this.molecules.splice(index, 1);
    }
    handleLevelWin() {
      this.audio.playLevelWin();
      const timeBonus = Math.round(this.timeLeft * 15);
      this.score += timeBonus;
      if (this.score > this.saveData.highScore) {
        this.saveData.highScore = this.score;
      }
      if (this.levelIndex + 2 > this.saveData.unlockedLevel) {
        this.saveData.unlockedLevel = Math.min(LEVELS.length, this.levelIndex + 2);
      }
      persistSaveData(this.saveData);
      this.screen = this.levelIndex >= LEVELS.length - 1 ? "victory" : "level_clear";
      this.refreshOverlayContent();
    }
    handleGameOver() {
      this.audio.playGameOver();
      if (this.score > this.saveData.highScore) {
        this.saveData.highScore = this.score;
        persistSaveData(this.saveData);
      }
      this.screen = "gameover";
      this.refreshOverlayContent();
    }
    spawnBurst(x, y, color, kind, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 35 + Math.random() * 80;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          size: 3 + Math.random() * 4,
          color,
          kind
        });
      }
    }
    addFloatText(x, y, text, color, size = 16) {
      this.floatingTexts.push({
        x,
        y,
        vy: -36,
        text,
        color,
        life: 1.05,
        maxLife: 1.05,
        size
      });
    }
    renderAll() {
      const g = this.worldGfx;
      const u = this.uiGfx;
      g.clear();
      u.clear();
      const { vatRect, laneYs, slotRadius, molRadius, w, h, topBarH, compact } = this.layout;
      const lvl = this.getCurrentLevel();
      for (let i = 0; i < laneYs.length; i++) {
        const ly = laneYs[i];
        const chH = slotRadius * 1.15;
        g.fillStyle(269608, 0.55);
        g.fillRoundedRect(vatRect.x + 8, ly - chH / 2, vatRect.w - 16, chH, chH / 2);
        g.lineStyle(2, 2282478, 0.25);
        g.strokeRoundedRect(vatRect.x + 8, ly - chH / 2, vatRect.w - 16, chH, chH / 2);
        const spacing = 54;
        const offset = this.elapsedTime * (this.substrateBoostTimer > 0 ? 75 : 42) % spacing;
        g.lineStyle(2, 3718648, 0.28);
        for (let cx = vatRect.x + 28 + offset; cx < vatRect.x + vatRect.w - 28; cx += spacing) {
          g.beginPath();
          g.moveTo(cx - 5, ly - 7);
          g.lineTo(cx + 3, ly);
          g.lineTo(cx - 5, ly + 7);
          g.strokePath();
        }
      }
      let maxStress = 0;
      for (let i = 0; i < this.slots.length; i++) {
        const s = this.slots[i];
        maxStress = Math.max(maxStress, s.stress);
        g.fillStyle(403768, 0.85);
        g.fillCircle(s.x, s.y, slotRadius * 1.08);
        g.lineStyle(
          2.5,
          s.status === "denatured" ? 16281969 : s.status === "empty" ? 3718648 : 7268279,
          s.status === "empty" ? 0.55 : 0.35
        );
        g.strokeCircle(s.x, s.y, slotRadius * 1.08);
        if (s.status === "empty") {
          g.lineStyle(2.5, 8246268, 0.45);
          g.lineBetween(s.x - 8, s.y, s.x + 8, s.y);
          g.lineBetween(s.x, s.y - 8, s.x, s.y + 8);
        } else if (s.status === "active") {
          drawEnzymePocket(g, s, slotRadius, this.elapsedTime);
        }
        const debrisSp = this.spritePoolDebris[i];
        if (debrisSp) {
          if (s.status === "denatured") {
            debrisSp.setVisible(true).setPosition(s.x, s.y).setDisplaySize(slotRadius * 2, slotRadius * 2);
          } else {
            debrisSp.setVisible(false);
          }
        }
        const shieldSp = this.spritePoolShield[i];
        if (shieldSp) {
          if (s.status === "active" && s.shieldTimer > 0) {
            const pulse = 1 + Math.sin(this.elapsedTime * 5) * 0.04;
            shieldSp.setVisible(true).setPosition(s.x, s.y).setDisplaySize(slotRadius * 2.45 * pulse, slotRadius * 2.45 * pulse).setAlpha(s.shieldTimer < 3 ? 0.45 + 0.45 * Math.sin(this.elapsedTime * 14) : 0.9);
          } else {
            shieldSp.setVisible(false);
          }
        }
        const inhibSp = this.spritePoolInhib[i];
        if (inhibSp) {
          if (s.status === "active" && s.clogged) {
            const jiggle = Math.sin(this.elapsedTime * 10 + s.id) * 2;
            inhibSp.setVisible(true).setPosition(s.x - slotRadius * 0.52 + jiggle, s.y).setDisplaySize(slotRadius * 1.05, slotRadius * 1.05);
          } else {
            inhibSp.setVisible(false);
          }
        }
      }
      for (const m of this.molecules) {
        if (m.kind === "inhibitor") {
          const sp = this.floatingInhibSprites.get(m.id);
          if (sp) {
            sp.setPosition(m.x, m.y).setDisplaySize(molRadius * 2.4, molRadius * 2.4);
          }
        } else {
          drawMolecule(g, m, molRadius, this.elapsedTime);
        }
      }
      for (const p of this.particles) {
        const a = Math.max(0, Math.min(1, p.life / p.maxLife));
        if (p.kind === "steam") {
          g.fillStyle(16317180, a * 0.45);
          g.fillCircle(p.x, p.y, p.size * (1.3 - a * 0.4));
        } else if (p.kind === "bubble") {
          g.lineStyle(1.4, p.color, a * 0.45);
          g.strokeCircle(p.x, p.y, p.size);
        } else {
          g.fillStyle(p.color, a);
          g.fillCircle(p.x, p.y, p.size * a);
        }
      }
      if (this.screen === "playing" && (maxStress > 0.35 || this.weather.active)) {
        const intensity = Math.max(maxStress, this.weather.active ? 0.65 : 0);
        const pulse = 0.45 + 0.55 * Math.sin(this.elapsedTime * (8 + intensity * 8));
        u.lineStyle(6, 15680580, intensity * pulse * 0.85);
        u.strokeRoundedRect(vatRect.x, vatRect.y, vatRect.w, vatRect.h, 14);
      }
      if (this.coolFlashTimer > 0) {
        u.fillStyle(8246268, this.coolFlashTimer * 0.25);
        u.fillRoundedRect(vatRect.x, vatRect.y, vatRect.w, vatRect.h, 14);
      }
      u.fillStyle(335659, 0.92);
      u.fillRect(0, 0, w, topBarH);
      u.lineStyle(2, 1461859, 0.85);
      u.lineBetween(0, topBarH, w, topBarH);
      const mb = this.layout.muteBtn;
      u.fillStyle(931915, 0.95);
      u.fillRoundedRect(mb.x, mb.y, mb.w, mb.h, 8);
      u.lineStyle(1.5, 3718648, 0.6);
      u.strokeRoundedRect(mb.x, mb.y, mb.w, mb.h, 8);
      const { paletteRect, dialsRect, graphRect, tempTrack, phTrack, coolBtn, boostBtn, shieldBtn } = this.layout;
      for (const rect of [paletteRect, dialsRect, graphRect]) {
        u.fillStyle(335659, 0.92);
        u.fillRoundedRect(rect.x, rect.y, rect.w, rect.h, 12);
        u.lineStyle(2, 1989746, 0.85);
        u.strokeRoundedRect(rect.x, rect.y, rect.w, rect.h, 12);
      }
      for (const shape of ENZYME_ORDER) {
        const b = this.layout.enzymeBtns[shape];
        const unlocked = lvl.shapes.includes(shape);
        const selected = this.tool === "enzyme" && this.selectedShape === shape;
        const spec = ENZYME_SPECS[shape];
        u.fillStyle(selected ? 1002588 : 535096, unlocked ? 0.98 : 0.5);
        u.fillRoundedRect(b.x, b.y, b.w, b.h, 10);
        u.lineStyle(selected ? 3 : 1.5, selected ? 16707722 : spec.color, unlocked ? 0.95 : 0.35);
        u.strokeRoundedRect(b.x, b.y, b.w, b.h, 10);
        const iconR = Math.min(b.w * 0.3, (b.h - 22) * 0.42);
        drawEnzymeIcon(u, shape, b.x + b.w / 2, b.y + (b.h - 16) * 0.5, iconR, unlocked);
        this.txtEnzymeLabels[shape].setText(unlocked ? `${spec.optTemp}\xB0 pH${spec.optPh}` : "LOCKED").setColor(unlocked ? "#e2e8f0" : "#64748b");
      }
      const shieldArmed = this.tool === "shield";
      const canShield = this.energy >= ENERGY_COSTS.shield;
      u.fillStyle(shieldArmed ? 561586 : canShield ? 805486 : 1976635, 0.95);
      u.fillRoundedRect(shieldBtn.x, shieldBtn.y, shieldBtn.w, shieldBtn.h, 9);
      u.lineStyle(shieldArmed ? 2.5 : 1.5, shieldArmed ? 16707722 : 6809849, canShield ? 0.95 : 0.35);
      u.strokeRoundedRect(shieldBtn.x, shieldBtn.y, shieldBtn.w, shieldBtn.h, 9);
      this.drawSlider(
        u,
        tempTrack,
        (this.temp - TEMP_MIN) / (TEMP_MAX - TEMP_MIN),
        (ENZYME_SPECS[this.selectedShape].optTemp - ENZYME_SPECS[this.selectedShape].tempTol * 0.78 - TEMP_MIN) / (TEMP_MAX - TEMP_MIN),
        (ENZYME_SPECS[this.selectedShape].optTemp + ENZYME_SPECS[this.selectedShape].tempTol * 0.78 - TEMP_MIN) / (TEMP_MAX - TEMP_MIN),
        16486972,
        "TEMP"
      );
      this.drawSlider(
        u,
        phTrack,
        (this.ph - PH_MIN) / (PH_MAX - PH_MIN),
        (ENZYME_SPECS[this.selectedShape].optPh - ENZYME_SPECS[this.selectedShape].phTol * 0.92 - PH_MIN) / (PH_MAX - PH_MIN),
        (ENZYME_SPECS[this.selectedShape].optPh + ENZYME_SPECS[this.selectedShape].phTol * 0.92 - PH_MIN) / (PH_MAX - PH_MIN),
        3718648,
        "pH"
      );
      const eBarX = dialsRect.x + (compact ? 84 : 106);
      const eBarY = coolBtn.y - (compact ? 12 : 16);
      const eBarW = Math.max(40, dialsRect.w - (compact ? 94 : 116));
      u.fillStyle(202014, 0.9);
      u.fillRoundedRect(eBarX, eBarY, eBarW, 8, 4);
      u.fillStyle(16498468, 1);
      u.fillRoundedRect(eBarX, eBarY, eBarW * (this.energy / this.maxEnergy), 8, 4);
      const canCool = this.energy >= ENERGY_COSTS.coolFlush;
      u.fillStyle(canCool ? 165063 : 1976635, 0.95);
      u.fillRoundedRect(coolBtn.x, coolBtn.y, coolBtn.w, coolBtn.h, 9);
      u.lineStyle(2, 8246268, canCool ? 0.95 : 0.3);
      u.strokeRoundedRect(coolBtn.x, coolBtn.y, coolBtn.w, coolBtn.h, 9);
      const canBoost = this.energy >= ENERGY_COSTS.substrateBoost;
      u.fillStyle(this.substrateBoostTimer > 0 ? 14251782 : canBoost ? 366185 : 1976635, 0.95);
      u.fillRoundedRect(boostBtn.x, boostBtn.y, boostBtn.w, boostBtn.h, 9);
      u.lineStyle(2, 16638023, canBoost || this.substrateBoostTimer > 0 ? 0.95 : 0.3);
      u.strokeRoundedRect(boostBtn.x, boostBtn.y, boostBtn.w, boostBtn.h, 9);
      const cloggedCount = this.slots.filter((s) => s.status === "active" && s.clogged).length;
      drawLiveRateCurves(
        u,
        graphRect.x,
        graphRect.y,
        graphRect.w,
        graphRect.h,
        this.temp,
        this.ph,
        this.selectedShape,
        this.avgRate,
        cloggedCount
      );
      this.txtLevel.setText(`LVL ${lvl.id}: ${lvl.name}`);
      this.txtQuota.setText(`PRODUCTS ${this.products}/${lvl.quota}`);
      const mins = Math.floor(this.timeLeft / 60);
      const secs = Math.floor(this.timeLeft % 60);
      this.txtTimer.setText(`${mins}:${secs < 10 ? "0" : ""}${secs}`).setColor(this.timeLeft < 15 ? "#fb7185" : "#fef08a");
      this.txtScore.setText(`SCORE ${this.score}`);
      this.txtLives.setText("\u2665".repeat(this.lives) + "\u2661".repeat(Math.max(0, this.maxLives - this.lives)));
      this.txtCombo.setVisible(this.screen === "playing" && this.combo >= 2).setText(`x${this.combo} CHAIN!`);
      this.txtWeather.setVisible(this.screen === "playing" && this.weather.active).setText(`\u26A0 ${this.weather.label} (${Math.ceil(this.weather.timer)}s)`);
      this.txtTip.setVisible(this.screen === "playing").setText(lvl.tip);
      this.txtTempVal.setText(`${Math.round(this.temp)}\xB0C`);
      this.txtPhVal.setText(`pH ${this.ph.toFixed(1)}`);
      this.txtEnergyVal.setText(`ATP ${Math.floor(this.energy)}\u26A1`);
      this.txtCoolLabel.setText(compact ? `COOL (${ENERGY_COSTS.coolFlush}\u26A1)` : `COOL FLUSH (${ENERGY_COSTS.coolFlush}\u26A1)`);
      this.txtBoostLabel.setText(
        this.substrateBoostTimer > 0 ? `BOOST ${Math.ceil(this.substrateBoostTimer)}s` : compact ? `BOOST (${ENERGY_COSTS.substrateBoost}\u26A1)` : `SUBSTRATE BOOST (${ENERGY_COSTS.substrateBoost}\u26A1)`
      );
      this.txtShieldLabel.setText(
        shieldArmed ? "TAP ENZYME TO SHIELD" : `THERMAL SHIELD (${ENERGY_COSTS.shield}\u26A1)`
      );
      this.txtMuteLabel.setText(this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}");
      this.txtRateTitle.setText("RATE");
      this.txtEaTitle.setText("Ea BARRIER");
      this.txtRatePct.setText(`${Math.round(this.avgRate * 100)}%`);
      for (let i = 0; i < this.floatTextPool.length; i++) {
        const obj = this.floatTextPool[i];
        const data = this.floatingTexts[i];
        if (data) {
          obj.setVisible(true).setPosition(data.x, data.y).setText(data.text).setColor(data.color).setFontSize(data.size).setAlpha(Math.min(1, data.life / (data.maxLife * 0.45)));
        } else {
          obj.setVisible(false);
        }
      }
    }
    drawSlider(g, track, normVal, optMin, optMax, accent, label) {
      const cy = track.y + track.h / 2;
      g.fillStyle(734278, 0.9);
      g.fillRoundedRect(track.x - 46, track.y + 1, 40, track.h - 2, 5);
      g.fillStyle(202014, 0.95);
      g.fillRoundedRect(track.x, cy - 5, track.w, 10, 5);
      const cMin = Math.max(0, Math.min(1, optMin));
      const cMax = Math.max(0, Math.min(1, optMax));
      g.fillStyle(1096065, 0.55);
      g.fillRoundedRect(track.x + cMin * track.w, cy - 5, Math.max(6, (cMax - cMin) * track.w), 10, 4);
      if (label === "TEMP") {
        g.fillStyle(15680580, 0.45);
        g.fillRoundedRect(track.x + cMax * track.w, cy - 5, Math.max(4, (1 - cMax) * track.w), 10, 4);
      }
      const kx = track.x + Math.max(0, Math.min(1, normVal)) * track.w;
      g.fillStyle(accent, 1);
      g.fillCircle(kx, cy, track.h * 0.52);
      g.lineStyle(2.5, 16777215, 0.95);
      g.strokeCircle(kx, cy, track.h * 0.52);
    }
    getSnapshot() {
      const lvl = this.getCurrentLevel();
      return {
        screen: this.screen,
        level: lvl.id,
        score: this.score,
        highScore: Math.max(this.score, this.saveData.highScore),
        lives: this.lives,
        maxLives: this.maxLives,
        products: this.products,
        quota: lvl.quota,
        combo: this.combo,
        maxCombo: this.maxCombo,
        energy: Math.round(this.energy),
        maxEnergy: this.maxEnergy,
        temp: Math.round(this.temp * 10) / 10,
        ph: Math.round(this.ph * 10) / 10,
        timeLeft: Math.round(this.timeLeft * 10) / 10,
        avgRate: Math.round(this.avgRate * 100) / 100,
        activeEnzymes: this.slots.filter((s) => s.status === "active").length,
        denaturedCount: this.slots.filter((s) => s.status === "denatured").length,
        cloggedCount: this.slots.filter((s) => s.status === "active" && s.clogged).length,
        substrateBoostTimer: Math.round(this.substrateBoostTimer * 10) / 10,
        weather: this.weather.active ? this.weather.kind : null,
        player: {
          selectedShape: this.selectedShape,
          tool: this.tool
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
          }
          self.renderAll();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startGame(level) {
          self.score = 0;
          self.maxCombo = 0;
          self.setupLevel(typeof level === "number" ? level - 1 : 0, false);
          self.screen = "playing";
          self.refreshOverlayContent();
          self.renderAll();
        },
        restart() {
          self.setupLevel(self.levelIndex, false);
          self.screen = "playing";
          self.refreshOverlayContent();
          self.renderAll();
        },
        setTemp(temp) {
          self.temp = Math.max(TEMP_MIN, Math.min(TEMP_MAX, temp));
          self.renderAll();
        },
        setPh(ph) {
          self.ph = Math.max(PH_MIN, Math.min(PH_MAX, ph));
          self.renderAll();
        },
        triggerCoolFlush() {
          return self.triggerCoolFlush();
        },
        triggerSubstrateBoost() {
          return self.triggerSubstrateBoost();
        }
      };
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.load) {
      await Promise.race([
        Promise.all([
          document.fonts.load("24px LilitaOne"),
          document.fonts.load("16px VarelaRound"),
          document.fonts.load("bold 16px SpaceMono")
        ]).then(() => document.fonts.ready),
        new Promise((resolve) => setTimeout(resolve, 900))
      ]);
    }
    const parent = document.getElementById("game-container") ?? void 0;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent,
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
      backgroundColor: "#062834",
      antialias: true,
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      scene: [GameScene]
    });
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVJRdUNBRS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY29uZmlnLnRzIiwgIi4uL3NyYy9tb2xlY3VsZXMudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIEV4cGxpY2l0bHkgbG9hZCBvZmZsaW5lIEBmb250LWZhY2UgZm9udHMgc28gUGhhc2VyIENhbnZhcyB0ZXh0IHVzZXMgdGhlbSBvbiBmcmFtZSAxXG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5sb2FkKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIFByb21pc2UuYWxsKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnMjRweCBMaWxpdGFPbmUnKSxcbiAgICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnMTZweCBWYXJlbGFSb3VuZCcpLFxuICAgICAgICBkb2N1bWVudC5mb250cy5sb2FkKCdib2xkIDE2cHggU3BhY2VNb25vJyksXG4gICAgICBdKS50aGVuKCgpID0+IGRvY3VtZW50LmZvbnRzLnJlYWR5KSxcbiAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDkwMCkpLFxuICAgIF0pO1xuICB9XG5cbiAgY29uc3QgcGFyZW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJykgPz8gdW5kZWZpbmVkO1xuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODAsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjI4MzQnLFxuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICByZW5kZXI6IHtcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHNjZW5lOiBbR2FtZVNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gR3JhY2VmdWwgV2ViR0wgY29udGV4dCBsb3NzIGhhbmRsZXJcbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTGFiQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBFTkVSR1lfQ09TVFMsXG4gIEVOWllNRV9PUkRFUixcbiAgRU5aWU1FX1NQRUNTLFxuICBMRVZFTFMsXG4gIFBIX01BWCxcbiAgUEhfTUlOLFxuICBURU1QX01BWCxcbiAgVEVNUF9NSU4sXG4gIGNvbXB1dGVFbnp5bWVLaW5ldGljcyxcbn0gZnJvbSAnLi4vY29uZmlnJztcbmltcG9ydCB7IGRyYXdFbnp5bWVJY29uLCBkcmF3RW56eW1lUG9ja2V0LCBkcmF3TGl2ZVJhdGVDdXJ2ZXMsIGRyYXdNb2xlY3VsZSB9IGZyb20gJy4uL21vbGVjdWxlcyc7XG5pbXBvcnQgeyBTYXZlRGF0YSwgbG9hZFNhdmVEYXRhLCBwZXJzaXN0U2F2ZURhdGEgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBFbnp5bWVTaGFwZSxcbiAgRmxvYXRpbmdUZXh0RGF0YSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIExldmVsQ29uZmlnLFxuICBNb2xlY3VsZURhdGEsXG4gIFBhcnRpY2xlRGF0YSxcbiAgU2NyZWVuTW9kZSxcbiAgU2xvdERhdGEsXG4gIFRvb2xNb2RlLFxuICBXZWF0aGVyRXZlbnREYXRhLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBSZWN0IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgTGF5b3V0TWV0cmljcyB7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBjb21wYWN0OiBib29sZWFuO1xuICB0b3BCYXJIOiBudW1iZXI7XG4gIGRlY2tIOiBudW1iZXI7XG4gIHZhdFJlY3Q6IFJlY3Q7XG4gIGxhbmVZczogbnVtYmVyW107XG4gIHNsb3RSYWRpdXM6IG51bWJlcjtcbiAgbW9sUmFkaXVzOiBudW1iZXI7XG4gIHBhbGV0dGVSZWN0OiBSZWN0O1xuICBkaWFsc1JlY3Q6IFJlY3Q7XG4gIGdyYXBoUmVjdDogUmVjdDtcbiAgdGVtcFRyYWNrOiBSZWN0O1xuICBwaFRyYWNrOiBSZWN0O1xuICBjb29sQnRuOiBSZWN0O1xuICBib29zdEJ0bjogUmVjdDtcbiAgc2hpZWxkQnRuOiBSZWN0O1xuICBtdXRlQnRuOiBSZWN0O1xuICBlbnp5bWVCdG5zOiBSZWNvcmQ8RW56eW1lU2hhcGUsIFJlY3Q+O1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBhdWRpbyE6IExhYkF1ZGlvO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgaGlnaFNjb3JlOiAwLCB1bmxvY2tlZExldmVsOiAxLCBtdXRlZDogZmFsc2UgfTtcblxuICAvLyBDb3JlIGdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDU7XG4gIHByaXZhdGUgbWF4TGl2ZXMgPSA1O1xuICBwcml2YXRlIHByb2R1Y3RzID0gMDtcbiAgcHJpdmF0ZSBjb21ibyA9IDA7XG4gIHByaXZhdGUgbWF4Q29tYm8gPSAwO1xuICBwcml2YXRlIGNvbWJvRGVjYXlUaW1lciA9IDA7XG4gIHByaXZhdGUgZW5lcmd5ID0gNjA7XG4gIHByaXZhdGUgbWF4RW5lcmd5ID0gMTAwO1xuICBwcml2YXRlIHRlbXAgPSAzNztcbiAgcHJpdmF0ZSBwaCA9IDcuMDtcbiAgcHJpdmF0ZSB0aW1lTGVmdCA9IDgwO1xuICBwcml2YXRlIGVsYXBzZWRUaW1lID0gMDtcbiAgcHJpdmF0ZSBhdmdSYXRlID0gMC44NTtcblxuICBwcml2YXRlIHNlbGVjdGVkU2hhcGU6IEVuenltZVNoYXBlID0gJ3RyaWFuZ2xlJztcbiAgcHJpdmF0ZSB0b29sOiBUb29sTW9kZSA9ICdlbnp5bWUnO1xuICBwcml2YXRlIGRyYWdnaW5nU2xpZGVyOiAndGVtcCcgfCAncGgnIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc3Vic3RyYXRlQm9vc3RUaW1lciA9IDA7XG4gIHByaXZhdGUgY29vbEZsYXNoVGltZXIgPSAwO1xuICBwcml2YXRlIHNwYXduVGltZXIgPSAwLjg7XG4gIHByaXZhdGUgbmV4dE1vbElkID0gMTtcbiAgcHJpdmF0ZSBzdXJnZUNvdW50ZG93biA9IDI1O1xuXG4gIHByaXZhdGUgc2xvdHM6IFNsb3REYXRhW10gPSBbXTtcbiAgcHJpdmF0ZSBtb2xlY3VsZXM6IE1vbGVjdWxlRGF0YVtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZURhdGFbXSA9IFtdO1xuICBwcml2YXRlIGZsb2F0aW5nVGV4dHM6IEZsb2F0aW5nVGV4dERhdGFbXSA9IFtdO1xuICBwcml2YXRlIHdlYXRoZXI6IFdlYXRoZXJFdmVudERhdGEgPSB7XG4gICAgYWN0aXZlOiBmYWxzZSxcbiAgICBraW5kOiAndGhlcm1hbF9zdXJnZScsXG4gICAgbGFiZWw6ICcnLFxuICAgIHRpbWVyOiAwLFxuICAgIGR1cmF0aW9uOiAxMCxcbiAgICB0ZW1wRGVsdGE6IDAsXG4gICAgcGhEZWx0YTogMCxcbiAgICB3YXJuaW5nVGltZXI6IDAsXG4gIH07XG5cbiAgLy8gRGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB3b3JsZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB1aUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvdmVybGF5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNwcml0ZVBvb2xEZWJyaXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgc3ByaXRlUG9vbFNoaWVsZDogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBzcHJpdGVQb29sSW5oaWI6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgZmxvYXRpbmdJbmhpYlNwcml0ZXMgPSBuZXcgTWFwPG51bWJlciwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuXG4gIC8vIEhVRCBUZXh0IG9iamVjdHNcbiAgcHJpdmF0ZSB0eHRMZXZlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dFF1b3RhITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0VGltZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRTY29yZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dExpdmVzITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0Q29tYm8hOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRXZWF0aGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0VGlwITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0VGVtcExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0UGhMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dFRlbXBWYWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRQaFZhbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dEVuZXJneVZhbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dFJhdGVUaXRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dEVhVGl0bGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRSYXRlUGN0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0Q29vbExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0Qm9vc3RMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dFNoaWVsZExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0TXV0ZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0RW56eW1lTGFiZWxzOiBSZWNvcmQ8RW56eW1lU2hhcGUsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PiA9IHt9IGFzIFJlY29yZDxcbiAgICBFbnp5bWVTaGFwZSxcbiAgICBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFxuICA+O1xuXG4gIC8vIE92ZXJsYXkgVUkgKFRpdGxlIC8gTGV2ZWwgQ2xlYXIgLyBHYW1lIE92ZXIpXG4gIHByaXZhdGUgb3ZlcmxheUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgb3ZlcmxheVRpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3ZlcmxheVN1YiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG92ZXJsYXlCb2R5ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3ZlcmxheUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG92ZXJsYXlCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3ZlcmxheUJ0blJlY3Q6IFJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDIyMCwgaDogNTYgfTtcbiAgcHJpdmF0ZSBmbG9hdFRleHRQb29sOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgcHJpdmF0ZSBsYXlvdXQhOiBMYXlvdXRNZXRyaWNzO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYW1lU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2YXRfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3ZhdF9sYWJfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkZWJyaXNfcGlsZScsICdhc3NldHMvc3ByaXRlcy9kZWJyaXNfcGlsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2luaGliaXRvcl9ib3QnLCAnYXNzZXRzL3Nwcml0ZXMvaW5oaWJpdG9yX2JvdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NoaWVsZF9yaW5nJywgJ2Fzc2V0cy9zcHJpdGVzL3NoaWVsZF9yaW5nLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IExhYkF1ZGlvKGZhbHNlKTtcbiAgICB0aGlzLmZsb2F0aW5nSW5oaWJTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5zcHJpdGVQb29sRGVicmlzID0gW107XG4gICAgdGhpcy5zcHJpdGVQb29sU2hpZWxkID0gW107XG4gICAgdGhpcy5zcHJpdGVQb29sSW5oaWIgPSBbXTtcbiAgICB0aGlzLmZsb2F0VGV4dFBvb2wgPSBbXTtcblxuICAgIC8vIEJhY2tncm91bmQgdmF0IHRhbmtcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndmF0X2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIE1haW4gZ3JhcGhpY3MgbGF5ZXJzXG4gICAgdGhpcy53b3JsZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMudWlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQwKTtcbiAgICB0aGlzLm92ZXJsYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDkwKTtcblxuICAgIHRoaXMuY3JlYXRlSHVkVGV4dHMoKTtcbiAgICB0aGlzLmNyZWF0ZU92ZXJsYXlVSSgpO1xuICAgIHRoaXMuYmluZElucHV0cygpO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCBwcm9ncmVzcyBhc3luY2hyb25vdXNseVxuICAgIHZvaWQgbG9hZFNhdmVEYXRhKCkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBzYXZlZDtcbiAgICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQoc2F2ZWQubXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgLy8gU2V0dXAgZGVtbyBsZXZlbCBiZWhpbmQgdGl0bGUgc2NyZWVuXG4gICAgdGhpcy5zZXR1cExldmVsKDAsIHRydWUpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLmNvbXB1dGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVmcmVzaE92ZXJsYXlDb250ZW50KCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIHJlc2l6ZVxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUgfHwgIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5jb21wdXRlTGF5b3V0KHNpemUud2lkdGgsIHNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMucmVmcmVzaE92ZXJsYXlDb250ZW50KCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSHVkVGV4dHMoKTogdm9pZCB7XG4gICAgY29uc3QgbWsgPSAoZm9udDogc3RyaW5nLCBzaXplOiBudW1iZXIsIGNvbG9yOiBzdHJpbmcsIGRlcHRoID0gNTApID0+XG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IGZvbnQsXG4gICAgICAgICAgZm9udFNpemU6IGAke3NpemV9cHhgLFxuICAgICAgICAgIGNvbG9yLFxuICAgICAgICAgIHN0cm9rZTogJyMwNDFhMjQnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldERlcHRoKGRlcHRoKTtcblxuICAgIHRoaXMudHh0TGV2ZWwgPSBtaygnTGlsaXRhT25lLCBzYW5zLXNlcmlmJywgMjAsICcjZTBmN2ZmJykuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy50eHRRdW90YSA9IG1rKCdTcGFjZU1vbm8sIG1vbm9zcGFjZScsIDE2LCAnIzZlZTdiNycpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMudHh0VGltZXIgPSBtaygnU3BhY2VNb25vLCBtb25vc3BhY2UnLCAxOSwgJyNmZWYwOGEnKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMudHh0U2NvcmUgPSBtaygnU3BhY2VNb25vLCBtb25vc3BhY2UnLCAxNiwgJyNmZmZmZmYnKS5zZXRPcmlnaW4oMSwgMC41KTtcbiAgICB0aGlzLnR4dExpdmVzID0gbWsoJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJywgMTgsICcjZmI3MTg1Jykuc2V0T3JpZ2luKDEsIDAuNSk7XG4gICAgdGhpcy50eHRDb21ibyA9IG1rKCdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLCAyMCwgJyNmZGUwNDcnKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMudHh0V2VhdGhlciA9IG1rKCdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLCAxNiwgJyNmZWNhY2EnKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMudHh0VGlwID0gbWsoJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJywgMTMsICcjYmFlNmZkJywgNDUpLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnR4dFRlbXBMYWJlbCA9IG1rKCdTcGFjZU1vbm8sIG1vbm9zcGFjZScsIDExLCAnI2ZkYmE3NCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0VGV4dCgnVEVNUCcpO1xuICAgIHRoaXMudHh0UGhMYWJlbCA9IG1rKCdTcGFjZU1vbm8sIG1vbm9zcGFjZScsIDExLCAnIzdkZDNmYycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0VGV4dCgncEgnKTtcbiAgICB0aGlzLnR4dFRlbXBWYWwgPSBtaygnU3BhY2VNb25vLCBtb25vc3BhY2UnLCAxNSwgJyNmZGJhNzQnKS5zZXRPcmlnaW4oMSwgMC41KTtcbiAgICB0aGlzLnR4dFBoVmFsID0gbWsoJ1NwYWNlTW9ubywgbW9ub3NwYWNlJywgMTUsICcjN2RkM2ZjJykuc2V0T3JpZ2luKDEsIDAuNSk7XG4gICAgdGhpcy50eHRFbmVyZ3lWYWwgPSBtaygnU3BhY2VNb25vLCBtb25vc3BhY2UnLCAxNCwgJyNmZGUwNDcnKS5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLnR4dFJhdGVUaXRsZSA9IG1rKCdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsIDEyLCAnI2NiZDVlMScpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMudHh0RWFUaXRsZSA9IG1rKCdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsIDEyLCAnI2NiZDVlMScpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMudHh0UmF0ZVBjdCA9IG1rKCdTcGFjZU1vbm8sIG1vbm9zcGFjZScsIDEzLCAnIzZlZTdiNycpLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgdGhpcy50eHRDb29sTGFiZWwgPSBtaygnTGlsaXRhT25lLCBzYW5zLXNlcmlmJywgMTUsICcjZTBmMmZlJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnR4dEJvb3N0TGFiZWwgPSBtaygnTGlsaXRhT25lLCBzYW5zLXNlcmlmJywgMTUsICcjZmVmM2M3Jykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnR4dFNoaWVsZExhYmVsID0gbWsoJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsIDE0LCAnI2NmZmFmZScpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy50eHRNdXRlTGFiZWwgPSBtaygnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLCAxNSwgJyNlMmU4ZjAnKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgZm9yIChjb25zdCBzaGFwZSBvZiBFTlpZTUVfT1JERVIpIHtcbiAgICAgIHRoaXMudHh0RW56eW1lTGFiZWxzW3NoYXBlXSA9IG1rKCdTcGFjZU1vbm8sIG1vbm9zcGFjZScsIDExLCAnI2UyZThmMCcpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgfVxuXG4gICAgLy8gUG9vbCBvZiBmbG9hdGluZyBzY29yZS9zdGF0dXMgcG9wdXBzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgICAgc3Ryb2tlOiAnIzA0MWEyNCcsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoNzApXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuZmxvYXRUZXh0UG9vbC5wdXNoKHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlT3ZlcmxheVVJKCk6IHZvaWQge1xuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMDApO1xuICAgIHRoaXMub3ZlcmxheVRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdFTlpZTUUgTE9DS1NNSVRIJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0OHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmVmMDhhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA1MjIzMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogOCxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5vdmVybGF5U3ViID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICAgIHN0cm9rZTogJyMwNDFhMjQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMub3ZlcmxheUJvZHkgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZTJlOGYwJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMub3ZlcmxheUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm92ZXJsYXlCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVEFSVCBMQUInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICBjb2xvcjogJyMwNDIzMzAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLm92ZXJsYXlUaXRsZSxcbiAgICAgIHRoaXMub3ZlcmxheVN1YixcbiAgICAgIHRoaXMub3ZlcmxheUJvZHksXG4gICAgICB0aGlzLm92ZXJsYXlCdG5CZyxcbiAgICAgIHRoaXMub3ZlcmxheUJ0blRleHQsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dHMoKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmhhbmRsZVBvaW50ZXJEb3duKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXBvaW50ZXIuaXNEb3duKSByZXR1cm47XG4gICAgICB0aGlzLmhhbmRsZVBvaW50ZXJNb3ZlKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdTbGlkZXIgPSBudWxsO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wIHBsYXllcnNcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGlmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZU92ZXJsYXlBY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBsdmwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgICAgaWYgKGV2LmtleSA9PT0gJzEnICYmIGx2bC5zaGFwZXMuaW5jbHVkZXMoJ3RyaWFuZ2xlJykpIHRoaXMuc2VsZWN0RW56eW1lKCd0cmlhbmdsZScpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnMicgJiYgbHZsLnNoYXBlcy5pbmNsdWRlcygnY2lyY2xlJykpIHRoaXMuc2VsZWN0RW56eW1lKCdjaXJjbGUnKTtcbiAgICAgIGVsc2UgaWYgKGV2LmtleSA9PT0gJzMnICYmIGx2bC5zaGFwZXMuaW5jbHVkZXMoJ3NxdWFyZScpKSB0aGlzLnNlbGVjdEVuenltZSgnc3F1YXJlJyk7XG4gICAgICBlbHNlIGlmIChldi5rZXkgPT09ICc0JyAmJiBsdmwuc2hhcGVzLmluY2x1ZGVzKCdzdGFyJykpIHRoaXMuc2VsZWN0RW56eW1lKCdzdGFyJyk7XG4gICAgICBlbHNlIGlmIChldi5rZXkgPT09ICdxJyB8fCBldi5rZXkgPT09ICdRJyB8fCBldi5jb2RlID09PSAnQXJyb3dVcCcpIHRoaXMuYWRqdXN0VGVtcCgyKTtcbiAgICAgIGVsc2UgaWYgKGV2LmtleSA9PT0gJ2EnIHx8IGV2LmtleSA9PT0gJ0EnIHx8IGV2LmNvZGUgPT09ICdBcnJvd0Rvd24nKSB0aGlzLmFkanVzdFRlbXAoLTIpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAndycgfHwgZXYua2V5ID09PSAnVycgfHwgZXYuY29kZSA9PT0gJ0Fycm93UmlnaHQnKSB0aGlzLmFkanVzdFBoKDAuNCk7XG4gICAgICBlbHNlIGlmIChldi5rZXkgPT09ICdzJyB8fCBldi5rZXkgPT09ICdTJyB8fCBldi5jb2RlID09PSAnQXJyb3dMZWZ0JykgdGhpcy5hZGp1c3RQaCgtMC40KTtcbiAgICAgIGVsc2UgaWYgKGV2LmNvZGUgPT09ICdTcGFjZScpIHRoaXMudHJpZ2dlckNvb2xGbHVzaCgpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnZScgfHwgZXYua2V5ID09PSAnRScpIHRoaXMudG9nZ2xlU2hpZWxkVG9vbCgpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAncicgfHwgZXYua2V5ID09PSAnUicpIHRoaXMudHJpZ2dlclN1YnN0cmF0ZUJvb3N0KCk7XG4gICAgICBlbHNlIGlmIChldi5rZXkgPT09ICdtJyB8fCBldi5rZXkgPT09ICdNJykgdGhpcy50b2dnbGVNdXRlKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRMZXZlbCgpOiBMZXZlbENvbmZpZyB7XG4gICAgcmV0dXJuIExFVkVMU1tNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgTWF0aC5tYXgoMCwgdGhpcy5sZXZlbEluZGV4KSldO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cExldmVsKGluZGV4OiBudW1iZXIsIGlzRGVtbyA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIE1hdGgubWF4KDAsIGluZGV4KSk7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcblxuICAgIHRoaXMucHJvZHVjdHMgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSB0aGlzLm1heExpdmVzO1xuICAgIHRoaXMuY29tYm8gPSAwO1xuICAgIHRoaXMuY29tYm9EZWNheVRpbWVyID0gMDtcbiAgICB0aGlzLmVuZXJneSA9IDYwO1xuICAgIHRoaXMudGVtcCA9IGx2bC5zdGFydFRlbXA7XG4gICAgdGhpcy5waCA9IGx2bC5zdGFydFBoO1xuICAgIHRoaXMudGltZUxlZnQgPSBsdmwudGltZUxpbWl0O1xuICAgIHRoaXMuc3Vic3RyYXRlQm9vc3RUaW1lciA9IDA7XG4gICAgdGhpcy5jb29sRmxhc2hUaW1lciA9IDA7XG4gICAgdGhpcy5zcGF3blRpbWVyID0gMC42O1xuICAgIHRoaXMuc3VyZ2VDb3VudGRvd24gPSBsdmwuc3VyZ2VJbnRlcnZhbDtcbiAgICB0aGlzLnNlbGVjdGVkU2hhcGUgPSBsdmwuc2hhcGVzWzBdO1xuICAgIHRoaXMudG9vbCA9ICdlbnp5bWUnO1xuXG4gICAgdGhpcy53ZWF0aGVyID0ge1xuICAgICAgYWN0aXZlOiBmYWxzZSxcbiAgICAgIGtpbmQ6ICd0aGVybWFsX3N1cmdlJyxcbiAgICAgIGxhYmVsOiAnJyxcbiAgICAgIHRpbWVyOiAwLFxuICAgICAgZHVyYXRpb246IDksXG4gICAgICB0ZW1wRGVsdGE6IDAsXG4gICAgICBwaERlbHRhOiAwLFxuICAgICAgd2FybmluZ1RpbWVyOiAwLFxuICAgIH07XG5cbiAgICAvLyBDbGVhciBvbGQgbW9sZWN1bGVzICYgZmxvYXRpbmcgaW5oaWJpdG9yIHNwcml0ZXNcbiAgICB0aGlzLm1vbGVjdWxlcyA9IFtdO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5mbG9hdGluZ1RleHRzID0gW107XG4gICAgZm9yIChjb25zdCBzcCBvZiB0aGlzLmZsb2F0aW5nSW5oaWJTcHJpdGVzLnZhbHVlcygpKSB7XG4gICAgICBzcC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuZmxvYXRpbmdJbmhpYlNwcml0ZXMuY2xlYXIoKTtcblxuICAgIC8vIFJlYnVpbGQgc2xvdHNcbiAgICB0aGlzLnNsb3RzID0gW107XG4gICAgbGV0IGlkID0gMDtcbiAgICBmb3IgKGxldCBsYW5lID0gMDsgbGFuZSA8IGx2bC5sYW5lczsgbGFuZSsrKSB7XG4gICAgICBmb3IgKGxldCBjb2wgPSAwOyBjb2wgPCBsdmwuY29sczsgY29sKyspIHtcbiAgICAgICAgLy8gUHJlLXNlZWQgMSBzdGFydGVyIGVuenltZSBwZXIgbGFuZSBzbyBjYXRhbHlzaXMgYmVnaW5zIHJpZ2h0IGF3YXkhXG4gICAgICAgIGNvbnN0IHByZVNlZWQgPSBjb2wgPT09IDAgfHwgKGlzRGVtbyAmJiBjb2wgPT09IDEpO1xuICAgICAgICBjb25zdCBzZWVkU2hhcGUgPSBsdmwuc2hhcGVzWyhsYW5lICsgY29sKSAlIGx2bC5zaGFwZXMubGVuZ3RoXTtcbiAgICAgICAgdGhpcy5zbG90cy5wdXNoKHtcbiAgICAgICAgICBpZDogaWQrKyxcbiAgICAgICAgICBsYW5lLFxuICAgICAgICAgIGNvbCxcbiAgICAgICAgICB4OiAwLFxuICAgICAgICAgIHk6IDAsXG4gICAgICAgICAgc2hhcGU6IHByZVNlZWQgPyBzZWVkU2hhcGUgOiBudWxsLFxuICAgICAgICAgIHN0YXR1czogcHJlU2VlZCA/ICdhY3RpdmUnIDogJ2VtcHR5JyxcbiAgICAgICAgICBzdHJlc3M6IDAsXG4gICAgICAgICAgc2hpZWxkVGltZXI6IDAsXG4gICAgICAgICAgY2xvZ2dlZDogZmFsc2UsXG4gICAgICAgICAgY2xvZ0hlYWx0aDogMSxcbiAgICAgICAgICBjYXRhbHl6ZUZsYXNoOiAwLFxuICAgICAgICAgIHdvYmJsZVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgICAgbGFzdFJhdGU6IDAuOSxcbiAgICAgICAgICBidXN5VGltZXI6IDAsXG4gICAgICAgICAgc3dlYXRUaW1lcjogMCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jU2xvdFNwcml0ZXMoKTtcbiAgICBpZiAodGhpcy5sYXlvdXQpIHtcbiAgICAgIHRoaXMuY29tcHV0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU2xvdFNwcml0ZXMoKTogdm9pZCB7XG4gICAgLy8gRW5zdXJlIHdlIGhhdmUgZGVicmlzLCBzaGllbGQsIGFuZCBjbG9nZ2VkLWluaGliaXRvciBzcHJpdGVzIGZvciBldmVyeSBzbG90XG4gICAgd2hpbGUgKHRoaXMuc3ByaXRlUG9vbERlYnJpcy5sZW5ndGggPCB0aGlzLnNsb3RzLmxlbmd0aCkge1xuICAgICAgdGhpcy5zcHJpdGVQb29sRGVicmlzLnB1c2goXG4gICAgICAgIHRoaXMuYWRkLmltYWdlKDAsIDAsICdkZWJyaXNfcGlsZScpLnNldERlcHRoKDIyKS5zZXRWaXNpYmxlKGZhbHNlKSxcbiAgICAgICk7XG4gICAgfVxuICAgIHdoaWxlICh0aGlzLnNwcml0ZVBvb2xTaGllbGQubGVuZ3RoIDwgdGhpcy5zbG90cy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc3ByaXRlUG9vbFNoaWVsZC5wdXNoKFxuICAgICAgICB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc2hpZWxkX3JpbmcnKS5zZXREZXB0aCgyOCkuc2V0VmlzaWJsZShmYWxzZSksXG4gICAgICApO1xuICAgIH1cbiAgICB3aGlsZSAodGhpcy5zcHJpdGVQb29sSW5oaWIubGVuZ3RoIDwgdGhpcy5zbG90cy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc3ByaXRlUG9vbEluaGliLnB1c2goXG4gICAgICAgIHRoaXMuYWRkLmltYWdlKDAsIDAsICdpbmhpYml0b3JfYm90Jykuc2V0RGVwdGgoMjYpLnNldFZpc2libGUoZmFsc2UpLFxuICAgICAgKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2xvdHMubGVuZ3RoOyBpIDwgdGhpcy5zcHJpdGVQb29sRGVicmlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLnNwcml0ZVBvb2xEZWJyaXNbaV0uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnNwcml0ZVBvb2xTaGllbGRbaV0uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnNwcml0ZVBvb2xJbmhpYltpXS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVMYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzYwO1xuICAgIGNvbnN0IHRvcEJhckggPSBjb21wYWN0ID8gNDIgOiA1NDtcbiAgICBjb25zdCBkZWNrSCA9IGNvbXBhY3QgPyAxMTggOiAxNTY7XG4gICAgY29uc3QgcGFkWCA9IGNvbXBhY3QgPyAxNCA6IDIyO1xuXG4gICAgY29uc3QgdmF0VG9wID0gdG9wQmFySCArIChjb21wYWN0ID8gNiA6IDEyKTtcbiAgICBjb25zdCB2YXRCb3R0b20gPSBoIC0gZGVja0ggLSAoY29tcGFjdCA/IDYgOiAxMik7XG4gICAgY29uc3QgdmF0UmVjdDogUmVjdCA9IHtcbiAgICAgIHg6IHBhZFgsXG4gICAgICB5OiB2YXRUb3AsXG4gICAgICB3OiBNYXRoLm1heCgyMDAsIHcgLSBwYWRYICogMiksXG4gICAgICBoOiBNYXRoLm1heCgxMjAsIHZhdEJvdHRvbSAtIHZhdFRvcCksXG4gICAgfTtcblxuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgbGFuZVlzOiBudW1iZXJbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbHZsLmxhbmVzOyBpKyspIHtcbiAgICAgIGNvbnN0IGZyYWMgPSAoaSArIDAuNSkgLyBsdmwubGFuZXM7XG4gICAgICBsYW5lWXMucHVzaCh2YXRSZWN0LnkgKyAxOCArIGZyYWMgKiAodmF0UmVjdC5oIC0gMjgpKTtcbiAgICB9XG5cbiAgICBjb25zdCBsYW5lR2FwID0gdmF0UmVjdC5oIC8gbHZsLmxhbmVzO1xuICAgIGNvbnN0IHNsb3RSYWRpdXMgPSBNYXRoLm1heCgyMiwgTWF0aC5taW4oY29tcGFjdCA/IDMwIDogNDAsIGxhbmVHYXAgKiAwLjM0LCB2YXRSZWN0LncgLyAobHZsLmNvbHMgKiAzLjQpKSk7XG4gICAgY29uc3QgbW9sUmFkaXVzID0gTWF0aC5tYXgoMTEsIHNsb3RSYWRpdXMgKiAwLjQzKTtcblxuICAgIC8vIFBvc2l0aW9uIHNsb3RzIGV2ZW5seSBhY3Jvc3MgZWFjaCBsYW5lXG4gICAgY29uc3QgY29sU3RhcnRYID0gdmF0UmVjdC54ICsgdmF0UmVjdC53ICogMC4yMjtcbiAgICBjb25zdCBjb2xFbmRYID0gdmF0UmVjdC54ICsgdmF0UmVjdC53ICogMC44NDtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zbG90cykge1xuICAgICAgY29uc3QgdCA9IGx2bC5jb2xzID09PSAxID8gMC41IDogcy5jb2wgLyAobHZsLmNvbHMgLSAxKTtcbiAgICAgIHMueCA9IGNvbFN0YXJ0WCArIHQgKiAoY29sRW5kWCAtIGNvbFN0YXJ0WCk7XG4gICAgICBzLnkgPSBsYW5lWXNbcy5sYW5lXSA/PyB2YXRSZWN0LnkgKyB2YXRSZWN0LmggLyAyO1xuICAgIH1cblxuICAgIC8vIEJvdHRvbSBDb250cm9sIERlY2sgc3BsaXQgaW50byAzIGNsZWFuIHBhbmVsczogUGFsZXR0ZSB8IERpYWxzK1Bvd2VycyB8IExpdmUgQ3VydmVzXG4gICAgY29uc3QgZGVja1kgPSBoIC0gZGVja0g7XG4gICAgY29uc3QgaW5uZXJQYWQgPSBjb21wYWN0ID8gOCA6IDEyO1xuICAgIGNvbnN0IGRlY2tXID0gdyAtIHBhZFggKiAyO1xuICAgIGNvbnN0IHBhbFcgPSBNYXRoLmZsb29yKGRlY2tXICogKGNvbXBhY3QgPyAwLjMyIDogMC4zMSkpO1xuICAgIGNvbnN0IGdyYXBoVyA9IE1hdGguZmxvb3IoZGVja1cgKiAoY29tcGFjdCA/IDAuMjUgOiAwLjI3KSk7XG4gICAgY29uc3QgZGlhbHNXID0gZGVja1cgLSBwYWxXIC0gZ3JhcGhXIC0gaW5uZXJQYWQgKiAyO1xuXG4gICAgY29uc3QgcGFsZXR0ZVJlY3Q6IFJlY3QgPSB7IHg6IHBhZFgsIHk6IGRlY2tZICsgNCwgdzogcGFsVywgaDogZGVja0ggLSAxMCB9O1xuICAgIGNvbnN0IGRpYWxzUmVjdDogUmVjdCA9IHsgeDogcGFsZXR0ZVJlY3QueCArIHBhbFcgKyBpbm5lclBhZCwgeTogZGVja1kgKyA0LCB3OiBkaWFsc1csIGg6IGRlY2tIIC0gMTAgfTtcbiAgICBjb25zdCBncmFwaFJlY3Q6IFJlY3QgPSB7IHg6IGRpYWxzUmVjdC54ICsgZGlhbHNXICsgaW5uZXJQYWQsIHk6IGRlY2tZICsgNCwgdzogZ3JhcGhXLCBoOiBkZWNrSCAtIDEwIH07XG5cbiAgICAvLyBFbnp5bWUgcGFsZXR0ZSBidXR0b25zICg0IGFjcm9zcyB0b3Agb2YgcGFsZXR0ZVJlY3QpICsgU2hpZWxkIGJ1dHRvbiB1bmRlcm5lYXRoXG4gICAgY29uc3QgYnRuR2FwID0gY29tcGFjdCA/IDUgOiA4O1xuICAgIGNvbnN0IGVCdG5XID0gKHBhbGV0dGVSZWN0LncgLSBidG5HYXAgKiA1KSAvIDQ7XG4gICAgY29uc3QgZUJ0bkggPSBjb21wYWN0ID8gNTYgOiA3NDtcbiAgICBjb25zdCBlbnp5bWVCdG5zID0ge30gYXMgUmVjb3JkPEVuenltZVNoYXBlLCBSZWN0PjtcbiAgICBFTlpZTUVfT1JERVIuZm9yRWFjaCgoc2hhcGUsIGlkeCkgPT4ge1xuICAgICAgZW56eW1lQnRuc1tzaGFwZV0gPSB7XG4gICAgICAgIHg6IHBhbGV0dGVSZWN0LnggKyBidG5HYXAgKyBpZHggKiAoZUJ0blcgKyBidG5HYXApLFxuICAgICAgICB5OiBwYWxldHRlUmVjdC55ICsgKGNvbXBhY3QgPyA2IDogMTApLFxuICAgICAgICB3OiBlQnRuVyxcbiAgICAgICAgaDogZUJ0bkgsXG4gICAgICB9O1xuICAgIH0pO1xuXG4gICAgY29uc3Qgc2hpZWxkQnRuOiBSZWN0ID0ge1xuICAgICAgeDogcGFsZXR0ZVJlY3QueCArIGJ0bkdhcCxcbiAgICAgIHk6IHBhbGV0dGVSZWN0LnkgKyBlQnRuSCArIChjb21wYWN0ID8gMTIgOiAxOCksXG4gICAgICB3OiBwYWxldHRlUmVjdC53IC0gYnRuR2FwICogMixcbiAgICAgIGg6IE1hdGgubWF4KDMyLCBwYWxldHRlUmVjdC5oIC0gZUJ0bkggLSAoY29tcGFjdCA/IDE4IDogMjgpKSxcbiAgICB9O1xuXG4gICAgLy8gVGVtcCAmIHBIIHNsaWRlciB0cmFja3MgaW5zaWRlIGRpYWxzUmVjdFxuICAgIGNvbnN0IHRyYWNrWCA9IGRpYWxzUmVjdC54ICsgKGNvbXBhY3QgPyA0OCA6IDYwKTtcbiAgICBjb25zdCB0cmFja1cgPSBNYXRoLm1heCg4MCwgZGlhbHNSZWN0LncgLSAoY29tcGFjdCA/IDExNiA6IDE0MikpO1xuICAgIGNvbnN0IHRlbXBUcmFjazogUmVjdCA9IHsgeDogdHJhY2tYLCB5OiBkaWFsc1JlY3QueSArIChjb21wYWN0ID8gMTQgOiAyMCksIHc6IHRyYWNrVywgaDogY29tcGFjdCA/IDE4IDogMjIgfTtcbiAgICBjb25zdCBwaFRyYWNrOiBSZWN0ID0geyB4OiB0cmFja1gsIHk6IGRpYWxzUmVjdC55ICsgKGNvbXBhY3QgPyA0MiA6IDU2KSwgdzogdHJhY2tXLCBoOiBjb21wYWN0ID8gMTggOiAyMiB9O1xuXG4gICAgLy8gRW5lcmd5IEFjdGlvbiBCdXR0b25zIChDb29sIEZsdXNoICYgU3Vic3RyYXRlIEJvb3N0KSBhdCBib3R0b20gb2YgZGlhbHNSZWN0XG4gICAgY29uc3QgYWN0aW9uWSA9IGRpYWxzUmVjdC55ICsgKGNvbXBhY3QgPyA3MCA6IDk0KTtcbiAgICBjb25zdCBhY3Rpb25IID0gTWF0aC5tYXgoMzQsIGRpYWxzUmVjdC5oIC0gKGNvbXBhY3QgPyA3NiA6IDEwNCkpO1xuICAgIGNvbnN0IGhhbGZBY3RXID0gKGRpYWxzUmVjdC53IC0gMjIpIC8gMjtcbiAgICBjb25zdCBjb29sQnRuOiBSZWN0ID0geyB4OiBkaWFsc1JlY3QueCArIDgsIHk6IGFjdGlvblksIHc6IGhhbGZBY3RXLCBoOiBhY3Rpb25IIH07XG4gICAgY29uc3QgYm9vc3RCdG46IFJlY3QgPSB7IHg6IGRpYWxzUmVjdC54ICsgMTQgKyBoYWxmQWN0VywgeTogYWN0aW9uWSwgdzogaGFsZkFjdFcsIGg6IGFjdGlvbkggfTtcblxuICAgIC8vIE11dGUgYnV0dG9uIGluIHRvcC1yaWdodFxuICAgIGNvbnN0IG11dGVCdG46IFJlY3QgPSB7XG4gICAgICB4OiB3IC0gcGFkWCAtIChjb21wYWN0ID8gMzYgOiA0MiksXG4gICAgICB5OiBNYXRoLmZsb29yKCh0b3BCYXJIIC0gKGNvbXBhY3QgPyAzMCA6IDM0KSkgLyAyKSxcbiAgICAgIHc6IGNvbXBhY3QgPyAzNiA6IDQyLFxuICAgICAgaDogY29tcGFjdCA/IDMwIDogMzQsXG4gICAgfTtcblxuICAgIHRoaXMubGF5b3V0ID0ge1xuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICBjb21wYWN0LFxuICAgICAgdG9wQmFySCxcbiAgICAgIGRlY2tILFxuICAgICAgdmF0UmVjdCxcbiAgICAgIGxhbmVZcyxcbiAgICAgIHNsb3RSYWRpdXMsXG4gICAgICBtb2xSYWRpdXMsXG4gICAgICBwYWxldHRlUmVjdCxcbiAgICAgIGRpYWxzUmVjdCxcbiAgICAgIGdyYXBoUmVjdCxcbiAgICAgIHRlbXBUcmFjayxcbiAgICAgIHBoVHJhY2ssXG4gICAgICBjb29sQnRuLFxuICAgICAgYm9vc3RCdG4sXG4gICAgICBzaGllbGRCdG4sXG4gICAgICBtdXRlQnRuLFxuICAgICAgZW56eW1lQnRucyxcbiAgICB9O1xuXG4gICAgLy8gU2NhbGUgYmFja2dyb3VuZCBpbWFnZSB0byBjb3ZlciBmdWxsIHZpZXdwb3J0IGNsZWFubHlcbiAgICBpZiAodGhpcy5iZ0ltYWdlKSB7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKTtcbiAgICAgIGNvbnN0IHN4ID0gdyAvIHRoaXMuYmdJbWFnZS53aWR0aDtcbiAgICAgIGNvbnN0IHN5ID0gaCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoTWF0aC5tYXgoc3gsIHN5KSk7XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gSFVEIHRleHRzXG4gICAgY29uc3QgdG9wTWlkWSA9IHRvcEJhckggLyAyO1xuICAgIGNvbnN0IGxlZnRTYWZlID0gY29tcGFjdCA/IDUyIDogcGFkWCArIDQ7XG4gICAgdGhpcy50eHRMZXZlbC5zZXRQb3NpdGlvbihsZWZ0U2FmZSwgdG9wTWlkWSAtIChjb21wYWN0ID8gNyA6IDEwKSkuc2V0Rm9udFNpemUoY29tcGFjdCA/IDE1IDogMTkpO1xuICAgIHRoaXMudHh0UXVvdGEuc2V0UG9zaXRpb24obGVmdFNhZmUsIHRvcE1pZFkgKyAoY29tcGFjdCA/IDkgOiAxMSkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMiA6IDE0KTtcbiAgICB0aGlzLnR4dFRpbWVyLnNldFBvc2l0aW9uKHcgKiAwLjUsIHRvcE1pZFkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxNiA6IDIwKTtcbiAgICB0aGlzLnR4dENvbWJvLnNldFBvc2l0aW9uKHcgKiAwLjUsIHRvcEJhckggKyAoY29tcGFjdCA/IDE2IDogMjApKS5zZXRGb250U2l6ZShjb21wYWN0ID8gMTYgOiAyMSk7XG4gICAgdGhpcy50eHRXZWF0aGVyLnNldFBvc2l0aW9uKHcgKiAwLjUsIHZhdFJlY3QueSArIChjb21wYWN0ID8gMTIgOiAxNikpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMyA6IDE2KTtcbiAgICB0aGlzLnR4dFRpcC5zZXRQb3NpdGlvbih3ICogMC41LCB2YXRSZWN0LnkgKyB2YXRSZWN0LmggLSAxMCkuc2V0Rm9udFNpemUoY29tcGFjdCA/IDExIDogMTMpO1xuXG4gICAgY29uc3QgcmlnaHRYID0gbXV0ZUJ0bi54IC0gMTI7XG4gICAgdGhpcy50eHRMaXZlcy5zZXRQb3NpdGlvbihyaWdodFgsIHRvcE1pZFkgLSAoY29tcGFjdCA/IDcgOiA5KSkuc2V0Rm9udFNpemUoY29tcGFjdCA/IDE0IDogMTcpO1xuICAgIHRoaXMudHh0U2NvcmUuc2V0UG9zaXRpb24ocmlnaHRYLCB0b3BNaWRZICsgKGNvbXBhY3QgPyA5IDogMTApKS5zZXRGb250U2l6ZShjb21wYWN0ID8gMTIgOiAxNCk7XG5cbiAgICB0aGlzLnR4dFRlbXBMYWJlbFxuICAgICAgLnNldFBvc2l0aW9uKHRlbXBUcmFjay54IC0gMjYsIHRlbXBUcmFjay55ICsgdGVtcFRyYWNrLmggLyAyKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMCA6IDExKTtcbiAgICB0aGlzLnR4dFBoTGFiZWxcbiAgICAgIC5zZXRQb3NpdGlvbihwaFRyYWNrLnggLSAyNiwgcGhUcmFjay55ICsgcGhUcmFjay5oIC8gMilcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTAgOiAxMSk7XG4gICAgdGhpcy50eHRUZW1wVmFsXG4gICAgICAuc2V0UG9zaXRpb24oZGlhbHNSZWN0LnggKyBkaWFsc1JlY3QudyAtIDgsIHRlbXBUcmFjay55ICsgdGVtcFRyYWNrLmggLyAyKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMiA6IDE0KTtcbiAgICB0aGlzLnR4dFBoVmFsXG4gICAgICAuc2V0UG9zaXRpb24oZGlhbHNSZWN0LnggKyBkaWFsc1JlY3QudyAtIDgsIHBoVHJhY2sueSArIHBoVHJhY2suaCAvIDIpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEyIDogMTQpO1xuICAgIHRoaXMudHh0RW5lcmd5VmFsXG4gICAgICAuc2V0UG9zaXRpb24oZGlhbHNSZWN0LnggKyA4LCBhY3Rpb25ZIC0gKGNvbXBhY3QgPyA4IDogMTEpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMSA6IDEzKTtcblxuICAgIHRoaXMudHh0Q29vbExhYmVsLnNldFBvc2l0aW9uKGNvb2xCdG4ueCArIGNvb2xCdG4udyAvIDIsIGNvb2xCdG4ueSArIGNvb2xCdG4uaCAvIDIpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMiA6IDE0KTtcbiAgICB0aGlzLnR4dEJvb3N0TGFiZWxcbiAgICAgIC5zZXRQb3NpdGlvbihib29zdEJ0bi54ICsgYm9vc3RCdG4udyAvIDIsIGJvb3N0QnRuLnkgKyBib29zdEJ0bi5oIC8gMilcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTIgOiAxNCk7XG4gICAgdGhpcy50eHRTaGllbGRMYWJlbFxuICAgICAgLnNldFBvc2l0aW9uKHNoaWVsZEJ0bi54ICsgc2hpZWxkQnRuLncgLyAyLCBzaGllbGRCdG4ueSArIHNoaWVsZEJ0bi5oIC8gMilcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTIgOiAxNCk7XG4gICAgdGhpcy50eHRNdXRlTGFiZWwuc2V0UG9zaXRpb24obXV0ZUJ0bi54ICsgbXV0ZUJ0bi53IC8gMiwgbXV0ZUJ0bi55ICsgbXV0ZUJ0bi5oIC8gMik7XG5cbiAgICB0aGlzLnR4dFJhdGVUaXRsZS5zZXRQb3NpdGlvbihncmFwaFJlY3QueCArIDEwLCBncmFwaFJlY3QueSArIDEyKS5zZXRGb250U2l6ZShjb21wYWN0ID8gMTAgOiAxMik7XG4gICAgdGhpcy50eHRFYVRpdGxlLnNldFBvc2l0aW9uKGdyYXBoUmVjdC54ICsgZ3JhcGhSZWN0LncgLyAyICsgNiwgZ3JhcGhSZWN0LnkgKyAxMikuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEwIDogMTIpO1xuICAgIHRoaXMudHh0UmF0ZVBjdC5zZXRQb3NpdGlvbihncmFwaFJlY3QueCArIGdyYXBoUmVjdC53IC0gOCwgZ3JhcGhSZWN0LnkgKyAxMikuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEwIDogMTIpO1xuXG4gICAgZm9yIChjb25zdCBzaGFwZSBvZiBFTlpZTUVfT1JERVIpIHtcbiAgICAgIGNvbnN0IGIgPSBlbnp5bWVCdG5zW3NoYXBlXTtcbiAgICAgIHRoaXMudHh0RW56eW1lTGFiZWxzW3NoYXBlXVxuICAgICAgICAuc2V0UG9zaXRpb24oYi54ICsgYi53IC8gMiwgYi55ICsgYi5oIC0gKGNvbXBhY3QgPyAxMCA6IDEyKSlcbiAgICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyA5IDogMTEpO1xuICAgIH1cblxuICAgIC8vIENlbnRlciBvdmVybGF5IG1vZGFsXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbih3IC0gNDAsIDU2MCk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihoIC0gNDAsIGNvbXBhY3QgPyAyOTAgOiAzNzApO1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcbiAgICB0aGlzLm92ZXJsYXlUaXRsZS5zZXRQb3NpdGlvbihjeCwgY3kgLSBjYXJkSCAqIDAuMzMpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAzMiA6IDQ0KTtcbiAgICB0aGlzLm92ZXJsYXlTdWIuc2V0UG9zaXRpb24oY3gsIGN5IC0gY2FyZEggKiAwLjE4KS5zZXRGb250U2l6ZShjb21wYWN0ID8gMTQgOiAxOCk7XG4gICAgdGhpcy5vdmVybGF5Qm9keVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSArIGNhcmRIICogMC4wNClcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTIgOiAxNClcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKGNhcmRXIC0gMzIpO1xuXG4gICAgY29uc3QgYnRuVyA9IGNvbXBhY3QgPyAxOTAgOiAyMzA7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0NiA6IDU0O1xuICAgIHRoaXMub3ZlcmxheUJ0blJlY3QgPSB7IHg6IGN4IC0gYnRuVyAvIDIsIHk6IGN5ICsgY2FyZEggKiAwLjI3LCB3OiBidG5XLCBoOiBidG5IIH07XG4gICAgdGhpcy5vdmVybGF5QnRuVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGN4LCB0aGlzLm92ZXJsYXlCdG5SZWN0LnkgKyBidG5IIC8gMilcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMjEgOiAyNSk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hPdmVybGF5Q29udGVudCgpOiB2b2lkIHtcbiAgICBjb25zdCB2aXNpYmxlID0gdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJztcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLm92ZXJsYXlHZnguY2xlYXIoKTtcblxuICAgIGlmICghdmlzaWJsZSkgcmV0dXJuO1xuXG4gICAgY29uc3QgeyB3LCBoLCBjb21wYWN0IH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHcgLSA0MCwgNTYwKTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKGggLSA0MCwgY29tcGFjdCA/IDI5MCA6IDM3MCk7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuXG4gICAgLy8gU3VidGxlIGRpbSBiYWNrZHJvcCBzbyBsaXZlIGFuaW1hdGVkIHZhdCBzdGF5cyB2aXNpYmxlIGJlaGluZCFcbiAgICB0aGlzLm92ZXJsYXlHZnguZmlsbFN0eWxlKDB4MDMxNDFkLCAwLjYyKTtcbiAgICB0aGlzLm92ZXJsYXlHZnguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBEaWVnZXRpYyBsYWIgY29uc29sZSBjYXJkXG4gICAgdGhpcy5vdmVybGF5R2Z4LmZpbGxTdHlsZSgweDA4MmEzOCwgMC45NCk7XG4gICAgdGhpcy5vdmVybGF5R2Z4LmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMjApO1xuICAgIHRoaXMub3ZlcmxheUdmeC5saW5lU3R5bGUoMy41LCAweDM4YmRmOCwgMC45KTtcbiAgICB0aGlzLm92ZXJsYXlHZnguc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDIwKTtcblxuICAgIC8vIElubmVyIGdsb3cgYWNjZW50XG4gICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVTdHlsZSgxLjUsIDB4N2RkM2ZjLCAwLjM1KTtcbiAgICB0aGlzLm92ZXJsYXlHZnguc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIgKyA2LCBjeSAtIGNhcmRIIC8gMiArIDYsIGNhcmRXIC0gMTIsIGNhcmRIIC0gMTIsIDE1KTtcblxuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLm92ZXJsYXlUaXRsZS5zZXRUZXh0KCdFTlpZTUUgTE9DS1NNSVRIJykuc2V0Q29sb3IoJyNmZWYwOGEnKTtcbiAgICAgIHRoaXMub3ZlcmxheVN1Yi5zZXRUZXh0KCdDYXRhbHl0aWMgV29ya3Nob3AgT3B0aW1pemVyICBcdTIwMjIgIEhTIEJpb2xvZ3knKTtcbiAgICAgIHRoaXMub3ZlcmxheUJvZHkuc2V0VGV4dChcbiAgICAgICAgJ1BsYWNlIG1hdGNoaW5nIHB1enpsZS1waWVjZSBlbnp5bWVzIG9uIHRoZSBhc3NlbWJseSBsaW5lIHRvIGxvd2VyIEFjdGl2YXRpb24gRW5lcmd5IVxcbicgK1xuICAgICAgICAgICdUdW5lIFRlbXBlcmF0dXJlICYgcEggZGlhbHMgaW50byB0aGUgb3B0aW1hbCB6b25lIHRvIHByZXZlbnQgRGVuYXR1cmF0aW9uLlxcbicgK1xuICAgICAgICAgICdDb29sIHRoZXJtYWwgc3VyZ2VzLCBjbGVhciBkZWJyaXMsIGFuZCBib29zdCBzdWJzdHJhdGVzIHRvIGVqZWN0IEluaGliaXRvcnMhJyxcbiAgICAgICk7XG4gICAgICB0aGlzLm92ZXJsYXlCdG5UZXh0LnNldFRleHQoJ1NUQVJUIExBQicpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdsZXZlbF9jbGVhcicpIHtcbiAgICAgIHRoaXMub3ZlcmxheVRpdGxlLnNldFRleHQoYExFVkVMICR7bHZsLmlkfSBDT01QTEVURSFgKS5zZXRDb2xvcignIzZlZTdiNycpO1xuICAgICAgdGhpcy5vdmVybGF5U3ViLnNldFRleHQoYCR7bHZsLm5hbWV9ICBcdTIwMjIgIFNjb3JlOiAke3RoaXMuc2NvcmV9ICBcdTIwMjIgIEJlc3QgQ2hhaW46IHgke3RoaXMubWF4Q29tYm99YCk7XG4gICAgICBjb25zdCBuZXh0THZsID0gTEVWRUxTW01hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCB0aGlzLmxldmVsSW5kZXggKyAxKV07XG4gICAgICB0aGlzLm92ZXJsYXlCb2R5LnNldFRleHQoYE5leHQgQ2hhbGxlbmdlOiBMZXZlbCAke25leHRMdmwuaWR9IFx1MjAxNCAke25leHRMdmwubmFtZX1cXG4ke25leHRMdmwudGlwfWApO1xuICAgICAgdGhpcy5vdmVybGF5QnRuVGV4dC5zZXRUZXh0KCdORVhUIExFVkVMJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICB0aGlzLm92ZXJsYXlUaXRsZS5zZXRUZXh0KCdNQVNURVIgQklPQ0hFTUlTVCEnKS5zZXRDb2xvcignI2ZkZTA0NycpO1xuICAgICAgdGhpcy5vdmVybGF5U3ViLnNldFRleHQoYEFsbCA1IExhYnMgTWFzdGVyZWQgIFx1MjAyMiAgRmluYWwgU2NvcmU6ICR7dGhpcy5zY29yZX1gKTtcbiAgICAgIHRoaXMub3ZlcmxheUJvZHkuc2V0VGV4dChcbiAgICAgICAgYEhpZ2ggU2NvcmU6ICR7TWF0aC5tYXgodGhpcy5zY29yZSwgdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUpfSAgXHUyMDIyICBNYXggQ2F0YWx5dGljIENoYWluOiB4JHt0aGlzLm1heENvbWJvfVxcbmAgK1xuICAgICAgICAgICdZb3VyIGVuenltZXMgY2F0YWx5emVkIGV2ZXJ5IHN1YnN0cmF0ZSBhdCBwZWFrIGVmZmljaWVuY3khJyxcbiAgICAgICk7XG4gICAgICB0aGlzLm92ZXJsYXlCdG5UZXh0LnNldFRleHQoJ1BMQVkgQUdBSU4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vdmVybGF5VGl0bGUuc2V0VGV4dCgnUkVBQ1RJT04gSEFMVEVEJykuc2V0Q29sb3IoJyNmYjcxODUnKTtcbiAgICAgIHRoaXMub3ZlcmxheVN1Yi5zZXRUZXh0KFxuICAgICAgICB0aGlzLmxpdmVzIDw9IDAgPyAnVG9vIG1hbnkgZW56eW1lcyBkZW5hdHVyZWQhJyA6ICdUaW1lIHJhbiBvdXQgYmVmb3JlIGhpdHRpbmcgcXVvdGEhJyxcbiAgICAgICk7XG4gICAgICB0aGlzLm92ZXJsYXlCb2R5LnNldFRleHQoXG4gICAgICAgIGBMZXZlbCAke2x2bC5pZH06ICR7dGhpcy5wcm9kdWN0c30vJHtsdmwucXVvdGF9IFByb2R1Y3RzICBcdTIwMjIgIFNjb3JlOiAke3RoaXMuc2NvcmV9XFxuYCArXG4gICAgICAgICAgJ1RpcDogV2F0Y2ggdGhlIGxpdmUgUmF0ZSBDdXJ2ZSAmIHVzZSBDb29sIEZsdXNoIGR1cmluZyBoZWF0IHNwaWtlcyEnLFxuICAgICAgKTtcbiAgICAgIHRoaXMub3ZlcmxheUJ0blRleHQuc2V0VGV4dCgnUkVUUlkgTEVWRUwnKTtcbiAgICB9XG5cbiAgICAvLyBUYWN0aWxlIGdsb3dpbmcgU3RhcnQvQWN0aW9uIGJ1dHRvblxuICAgIGNvbnN0IGIgPSB0aGlzLm92ZXJsYXlCdG5SZWN0O1xuICAgIHRoaXMub3ZlcmxheUJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5vdmVybGF5QnRuQmcuZmlsbFN0eWxlKDB4MDQxYTI0LCAwLjU1KTtcbiAgICB0aGlzLm92ZXJsYXlCdG5CZy5maWxsUm91bmRlZFJlY3QoYi54LCBiLnkgKyA0LCBiLncsIGIuaCwgMTQpO1xuICAgIHRoaXMub3ZlcmxheUJ0bkJnLmZpbGxTdHlsZSgweDM0ZDM5OSwgMSk7XG4gICAgdGhpcy5vdmVybGF5QnRuQmcuZmlsbFJvdW5kZWRSZWN0KGIueCwgYi55LCBiLncsIGIuaCwgMTQpO1xuICAgIHRoaXMub3ZlcmxheUJ0bkJnLmZpbGxTdHlsZSgweGE3ZjNkMCwgMC40NSk7XG4gICAgdGhpcy5vdmVybGF5QnRuQmcuZmlsbFJvdW5kZWRSZWN0KGIueCArIDYsIGIueSArIDQsIGIudyAtIDEyLCBiLmggKiAwLjQsIDgpO1xuICAgIHRoaXMub3ZlcmxheUJ0bkJnLmxpbmVTdHlsZSgzLCAweGVjZmRmNSwgMC45KTtcbiAgICB0aGlzLm92ZXJsYXlCdG5CZy5zdHJva2VSb3VuZGVkUmVjdChiLngsIGIueSwgYi53LCBiLmgsIDE0KTtcbiAgfVxuXG4gIHByaXZhdGUgaGl0UmVjdCh4OiBudW1iZXIsIHk6IG51bWJlciwgcjogUmVjdCwgcGFkID0gMCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB4ID49IHIueCAtIHBhZCAmJiB4IDw9IHIueCArIHIudyArIHBhZCAmJiB5ID49IHIueSAtIHBhZCAmJiB5IDw9IHIueSArIHIuaCArIHBhZDtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlT3ZlcmxheUFjdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5zY29yZSA9IDA7XG4gICAgICB0aGlzLm1heENvbWJvID0gMDtcbiAgICAgIHRoaXMuc2V0dXBMZXZlbCgwLCBmYWxzZSk7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMucmVmcmVzaE92ZXJsYXlDb250ZW50KCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2xldmVsX2NsZWFyJykge1xuICAgICAgdGhpcy5zZXR1cExldmVsKHRoaXMubGV2ZWxJbmRleCArIDEsIGZhbHNlKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5yZWZyZXNoT3ZlcmxheUNvbnRlbnQoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgICAgdGhpcy5tYXhDb21ibyA9IDA7XG4gICAgICB0aGlzLnNldHVwTGV2ZWwoMCwgZmFsc2UpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLnJlZnJlc2hPdmVybGF5Q29udGVudCgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMuc2V0dXBMZXZlbCh0aGlzLmxldmVsSW5kZXgsIGZhbHNlKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5yZWZyZXNoT3ZlcmxheUNvbnRlbnQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJEb3duKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gTXV0ZSBidXR0b24gYWx3YXlzIGNsaWNrYWJsZVxuICAgIGlmICh0aGlzLmhpdFJlY3QoeCwgeSwgdGhpcy5sYXlvdXQubXV0ZUJ0biwgNikpIHtcbiAgICAgIHRoaXMudG9nZ2xlTXV0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICAvLyBBbGxvdyB0YXBwaW5nIHRoZSBTdGFydC9SZXRyeSBidXR0b24gT1IgYW55d2hlcmUgb24gdGhlIGNhcmRcbiAgICAgIHRoaXMuaGFuZGxlT3ZlcmxheUFjdGlvbigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDEuIENoZWNrIFRlbXAgJiBwSCBzbGlkZXJzXG4gICAgaWYgKHRoaXMuaGl0UmVjdCh4LCB5LCB0aGlzLmxheW91dC50ZW1wVHJhY2ssIDEyKSkge1xuICAgICAgdGhpcy5kcmFnZ2luZ1NsaWRlciA9ICd0ZW1wJztcbiAgICAgIHRoaXMuc2V0VGVtcEZyb21YKHgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5oaXRSZWN0KHgsIHksIHRoaXMubGF5b3V0LnBoVHJhY2ssIDEyKSkge1xuICAgICAgdGhpcy5kcmFnZ2luZ1NsaWRlciA9ICdwaCc7XG4gICAgICB0aGlzLnNldFBoRnJvbVgoeCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMi4gQ2hlY2sgRW5lcmd5IEFjdGlvbiBidXR0b25zXG4gICAgaWYgKHRoaXMuaGl0UmVjdCh4LCB5LCB0aGlzLmxheW91dC5jb29sQnRuLCA0KSkge1xuICAgICAgdGhpcy50cmlnZ2VyQ29vbEZsdXNoKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLmhpdFJlY3QoeCwgeSwgdGhpcy5sYXlvdXQuYm9vc3RCdG4sIDQpKSB7XG4gICAgICB0aGlzLnRyaWdnZXJTdWJzdHJhdGVCb29zdCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5oaXRSZWN0KHgsIHksIHRoaXMubGF5b3V0LnNoaWVsZEJ0biwgNCkpIHtcbiAgICAgIHRoaXMudG9nZ2xlU2hpZWxkVG9vbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDMuIENoZWNrIEVuenltZSBQYWxldHRlIGJ1dHRvbnNcbiAgICBjb25zdCBsdmwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGZvciAoY29uc3Qgc2hhcGUgb2YgRU5aWU1FX09SREVSKSB7XG4gICAgICBpZiAodGhpcy5oaXRSZWN0KHgsIHksIHRoaXMubGF5b3V0LmVuenltZUJ0bnNbc2hhcGVdLCAzKSkge1xuICAgICAgICBpZiAobHZsLnNoYXBlcy5pbmNsdWRlcyhzaGFwZSkpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdEVuenltZShzaGFwZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5hZGRGbG9hdFRleHQoeCwgeSAtIDE2LCAnTG9ja2VkIScsICcjOTRhM2I4JywgMTQpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBDaGVjayBWYXQgU2xvdHMgKHBsYWNlIC8gc3dhcCBlbnp5bWUsIGNsZWFyIGRlbmF0dXJlZCBkZWJyaXMsIGluc3RhbGwgc2hpZWxkLCBvciBudWRnZSBpbmhpYml0b3IpXG4gICAgY29uc3QgaGl0UiA9IHRoaXMubGF5b3V0LnNsb3RSYWRpdXMgKiAxLjM4O1xuICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLnNsb3RzKSB7XG4gICAgICBjb25zdCBkeCA9IHggLSBzbG90Lng7XG4gICAgICBjb25zdCBkeSA9IHkgLSBzbG90Lnk7XG4gICAgICBpZiAoZHggKiBkeCArIGR5ICogZHkgPD0gaGl0UiAqIGhpdFIpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVTbG90Q2xpY2soc2xvdCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJNb3ZlKHg6IG51bWJlciwgX3k6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMuZHJhZ2dpbmdTbGlkZXIgPT09ICd0ZW1wJykge1xuICAgICAgdGhpcy5zZXRUZW1wRnJvbVgoeCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmRyYWdnaW5nU2xpZGVyID09PSAncGgnKSB7XG4gICAgICB0aGlzLnNldFBoRnJvbVgoeCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXRUZW1wRnJvbVgoeDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMubGF5b3V0LnRlbXBUcmFjaztcbiAgICBjb25zdCBub3JtID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHggLSB0LngpIC8gdC53KSk7XG4gICAgdGhpcy50ZW1wID0gTWF0aC5yb3VuZChURU1QX01JTiArIG5vcm0gKiAoVEVNUF9NQVggLSBURU1QX01JTikpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRQaEZyb21YKHg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHAgPSB0aGlzLmxheW91dC5waFRyYWNrO1xuICAgIGNvbnN0IG5vcm0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoeCAtIHAueCkgLyBwLncpKTtcbiAgICB0aGlzLnBoID0gTWF0aC5yb3VuZCgoUEhfTUlOICsgbm9ybSAqIChQSF9NQVggLSBQSF9NSU4pKSAqIDEwKSAvIDEwO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGp1c3RUZW1wKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRlbXAgPSBNYXRoLm1heChURU1QX01JTiwgTWF0aC5taW4oVEVNUF9NQVgsIE1hdGgucm91bmQodGhpcy50ZW1wICsgZGVsdGEpKSk7XG4gIH1cblxuICBwcml2YXRlIGFkanVzdFBoKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnBoID0gTWF0aC5tYXgoUEhfTUlOLCBNYXRoLm1pbihQSF9NQVgsIE1hdGgucm91bmQoKHRoaXMucGggKyBkZWx0YSkgKiAxMCkgLyAxMCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RFbnp5bWUoc2hhcGU6IEVuenltZVNoYXBlKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZFNoYXBlID0gc2hhcGU7XG4gICAgdGhpcy50b29sID0gJ2VuenltZSc7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlU2hpZWxkVG9vbCgpOiB2b2lkIHtcbiAgICB0aGlzLnRvb2wgPSB0aGlzLnRvb2wgPT09ICdzaGllbGQnID8gJ2VuenltZScgOiAnc2hpZWxkJztcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2xvdENsaWNrKHNsb3Q6IFNsb3REYXRhKTogdm9pZCB7XG4gICAgLy8gQ2xlYXJpbmcgZGVuYXR1cmVkIGRlYnJpcyBpcyBhbHdheXMgMS10YXAgcHJpb3JpdHkhXG4gICAgaWYgKHNsb3Quc3RhdHVzID09PSAnZGVuYXR1cmVkJykge1xuICAgICAgc2xvdC5zdGF0dXMgPSAnZW1wdHknO1xuICAgICAgc2xvdC5zaGFwZSA9IG51bGw7XG4gICAgICBzbG90LnN0cmVzcyA9IDA7XG4gICAgICBzbG90LmNsb2dnZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheURlYnJpc0NsZWFyKCk7XG4gICAgICB0aGlzLnNwYXduQnVyc3Qoc2xvdC54LCBzbG90LnksIDB4Y2JkNWUxLCAnZGVicmlzJywgMTApO1xuICAgICAgdGhpcy5hZGRGbG9hdFRleHQoc2xvdC54LCBzbG90LnkgLSAyMCwgJ0RFQlJJUyBDTEVBUkVEIScsICcjYTdmM2QwJywgMTUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEluc3RhbGxpbmcgYSBUaGVybWFsIEJ1ZmZlciBTaGllbGRcbiAgICBpZiAodGhpcy50b29sID09PSAnc2hpZWxkJykge1xuICAgICAgaWYgKHNsb3Quc3RhdHVzICE9PSAnYWN0aXZlJykge1xuICAgICAgICB0aGlzLmFkZEZsb2F0VGV4dChzbG90LngsIHNsb3QueSAtIDIwLCAnUGxhY2UgZW56eW1lIGZpcnN0IScsICcjZmRlMDQ3JywgMTQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5lbmVyZ3kgPCBFTkVSR1lfQ09TVFMuc2hpZWxkKSB7XG4gICAgICAgIHRoaXMuYWRkRmxvYXRUZXh0KHNsb3QueCwgc2xvdC55IC0gMjAsIGBOZWVkICR7RU5FUkdZX0NPU1RTLnNoaWVsZH1cdTI2QTFgLCAnI2ZiNzE4NScsIDE0KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5lbmVyZ3kgLT0gRU5FUkdZX0NPU1RTLnNoaWVsZDtcbiAgICAgIHNsb3Quc2hpZWxkVGltZXIgPSAxNTtcbiAgICAgIHNsb3Quc3RyZXNzID0gTWF0aC5tYXgoMCwgc2xvdC5zdHJlc3MgLSAwLjMpO1xuICAgICAgdGhpcy50b29sID0gJ2VuenltZSc7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTaGllbGQoKTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChzbG90LngsIHNsb3QueSwgMHg2N2U4ZjksICdmcm9zdCcsIDEyKTtcbiAgICAgIHRoaXMuYWRkRmxvYXRUZXh0KHNsb3QueCwgc2xvdC55IC0gMjQsICdUSEVSTUFMIFNISUVMRCEnLCAnIzY3ZThmOScsIDE2KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBJZiBjbG9nZ2VkIGJ5IGEgY29tcGV0aXRpdmUgaW5oaWJpdG9yLCB0YXBwaW5nIG51ZGdlcyBpdCBsb29zZSFcbiAgICBpZiAoc2xvdC5zdGF0dXMgPT09ICdhY3RpdmUnICYmIHNsb3QuY2xvZ2dlZCkge1xuICAgICAgc2xvdC5jbG9nSGVhbHRoIC09IDAuNDtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChzbG90LnggLSAxMiwgc2xvdC55LCAweGMwODRmYywgJ3NwYXJrJywgNik7XG4gICAgICBpZiAoc2xvdC5jbG9nSGVhbHRoIDw9IDApIHtcbiAgICAgICAgc2xvdC5jbG9nZ2VkID0gZmFsc2U7XG4gICAgICAgIHNsb3QuY2xvZ0hlYWx0aCA9IDE7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUluaGliaXRvckNsZWFyZWQoKTtcbiAgICAgICAgdGhpcy5hZGRGbG9hdFRleHQoc2xvdC54LCBzbG90LnkgLSAyMiwgJ0lOSElCSVRPUiBFSkVDVEVEIScsICcjYzA4NGZjJywgMTUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5hZGRGbG9hdFRleHQoc2xvdC54LCBzbG90LnkgLSAxOCwgJ1RBUCAvIEJPT1NUIScsICcjZTlkNWZmJywgMTMpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFBsYWNlIG9yIHJlY29uZmlndXJlIGFjdGl2ZS1zaXRlIGVuenltZSBzaGFwZVxuICAgIGlmIChzbG90LnN0YXR1cyA9PT0gJ2VtcHR5JyB8fCBzbG90LnNoYXBlICE9PSB0aGlzLnNlbGVjdGVkU2hhcGUpIHtcbiAgICAgIHNsb3Quc2hhcGUgPSB0aGlzLnNlbGVjdGVkU2hhcGU7XG4gICAgICBzbG90LnN0YXR1cyA9ICdhY3RpdmUnO1xuICAgICAgc2xvdC5zdHJlc3MgPSBNYXRoLm1pbihzbG90LnN0cmVzcywgMC4xNSk7XG4gICAgICBzbG90LmNsb2dnZWQgPSBmYWxzZTtcbiAgICAgIHNsb3QuY2F0YWx5emVGbGFzaCA9IDAuNDU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlQbGFjZSgpO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHNsb3QueCwgc2xvdC55LCBFTlpZTUVfU1BFQ1NbdGhpcy5zZWxlY3RlZFNoYXBlXS5jb2xvciwgJ3NwYXJrJywgOCk7XG4gICAgICB0aGlzLmFkZEZsb2F0VGV4dChcbiAgICAgICAgc2xvdC54LFxuICAgICAgICBzbG90LnkgLSAyNCxcbiAgICAgICAgYCR7RU5aWU1FX1NQRUNTW3RoaXMuc2VsZWN0ZWRTaGFwZV0ubGFiZWx9YCxcbiAgICAgICAgRU5aWU1FX1NQRUNTW3RoaXMuc2VsZWN0ZWRTaGFwZV0uaGV4LFxuICAgICAgICAxNCxcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJDb29sRmx1c2goKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5lbmVyZ3kgPCBFTkVSR1lfQ09TVFMuY29vbEZsdXNoKSB7XG4gICAgICB0aGlzLmFkZEZsb2F0VGV4dChcbiAgICAgICAgdGhpcy5sYXlvdXQuY29vbEJ0bi54ICsgdGhpcy5sYXlvdXQuY29vbEJ0bi53IC8gMixcbiAgICAgICAgdGhpcy5sYXlvdXQuY29vbEJ0bi55IC0gMTIsXG4gICAgICAgIGBOZWVkICR7RU5FUkdZX0NPU1RTLmNvb2xGbHVzaH1cdTI2QTFgLFxuICAgICAgICAnI2ZiNzE4NScsXG4gICAgICAgIDE0LFxuICAgICAgKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5lbmVyZ3kgLT0gRU5FUkdZX0NPU1RTLmNvb2xGbHVzaDtcbiAgICB0aGlzLnRlbXAgPSBNYXRoLm1heChURU1QX01JTiwgTWF0aC5yb3VuZCh0aGlzLnRlbXAgLSAxNCkpO1xuICAgIHRoaXMuY29vbEZsYXNoVGltZXIgPSAwLjc7XG4gICAgaWYgKHRoaXMud2VhdGhlci5hY3RpdmUgJiYgdGhpcy53ZWF0aGVyLmtpbmQgPT09ICd0aGVybWFsX3N1cmdlJykge1xuICAgICAgdGhpcy53ZWF0aGVyLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy53ZWF0aGVyLnRpbWVyID0gMDtcbiAgICB9XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIGlmIChzLnN0YXR1cyA9PT0gJ2FjdGl2ZScpIHtcbiAgICAgICAgcy5zdHJlc3MgPSBNYXRoLm1heCgwLCBzLnN0cmVzcyAtIDAuNSk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChzLngsIHMueSwgMHg3ZGQzZmMsICdmcm9zdCcsIDcpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmF1ZGlvLnBsYXlDb29sRmx1c2goKTtcbiAgICB0aGlzLmFkZEZsb2F0VGV4dCh0aGlzLmxheW91dC53IC8gMiwgdGhpcy5sYXlvdXQudmF0UmVjdC55ICsgNDIsICdDT09MSU5HIEZMVVNIISAtMTRcdTAwQjBDJywgJyM3ZGQzZmMnLCAyMik7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclN1YnN0cmF0ZUJvb3N0KCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuZW5lcmd5IDwgRU5FUkdZX0NPU1RTLnN1YnN0cmF0ZUJvb3N0KSB7XG4gICAgICB0aGlzLmFkZEZsb2F0VGV4dChcbiAgICAgICAgdGhpcy5sYXlvdXQuYm9vc3RCdG4ueCArIHRoaXMubGF5b3V0LmJvb3N0QnRuLncgLyAyLFxuICAgICAgICB0aGlzLmxheW91dC5ib29zdEJ0bi55IC0gMTIsXG4gICAgICAgIGBOZWVkICR7RU5FUkdZX0NPU1RTLnN1YnN0cmF0ZUJvb3N0fVx1MjZBMWAsXG4gICAgICAgICcjZmI3MTg1JyxcbiAgICAgICAgMTQsXG4gICAgICApO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLmVuZXJneSAtPSBFTkVSR1lfQ09TVFMuc3Vic3RyYXRlQm9vc3Q7XG4gICAgdGhpcy5zdWJzdHJhdGVCb29zdFRpbWVyID0gNi41O1xuXG4gICAgLy8gT3V0Y29tcGV0ZSBhbGwgYWN0aXZlLXNpdGUgY29tcGV0aXRpdmUgaW5oaWJpdG9ycyFcbiAgICBsZXQgY2xlYXJlZCA9IDA7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIGlmIChzLnN0YXR1cyA9PT0gJ2FjdGl2ZScgJiYgcy5jbG9nZ2VkKSB7XG4gICAgICAgIHMuY2xvZ2dlZCA9IGZhbHNlO1xuICAgICAgICBzLmNsb2dIZWFsdGggPSAxO1xuICAgICAgICBjbGVhcmVkKys7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChzLngsIHMueSwgMHhjMDg0ZmMsICdzcGFyaycsIDEyKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5hdWRpby5wbGF5U3Vic3RyYXRlQm9vc3QoKTtcbiAgICB0aGlzLmFkZEZsb2F0VGV4dChcbiAgICAgIHRoaXMubGF5b3V0LncgLyAyLFxuICAgICAgdGhpcy5sYXlvdXQudmF0UmVjdC55ICsgNDIsXG4gICAgICBjbGVhcmVkID4gMCA/IGBTVUJTVFJBVEUgU1VSR0UhICR7Y2xlYXJlZH0gSU5ISUJJVE9SIE9VVENPTVBFVEVEIWAgOiAnU1VCU1RSQVRFIENPTkNFTlRSQVRJT04gQk9PU1QhJyxcbiAgICAgICcjZmRlMDQ3JyxcbiAgICAgIDIwLFxuICAgICk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGFNcyAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRUaW1lICs9IGR0O1xuICAgIGNvbnN0IGlzUGxheWluZyA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgY29uc3QgaXNEZW1vID0gdGhpcy5zY3JlZW4gPT09ICd0aXRsZSc7XG5cbiAgICBpZiAodGhpcy5jb29sRmxhc2hUaW1lciA+IDApIHRoaXMuY29vbEZsYXNoVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmNvb2xGbGFzaFRpbWVyIC0gZHQpO1xuICAgIGlmICh0aGlzLnN1YnN0cmF0ZUJvb3N0VGltZXIgPiAwKSB0aGlzLnN1YnN0cmF0ZUJvb3N0VGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnN1YnN0cmF0ZUJvb3N0VGltZXIgLSBkdCk7XG5cbiAgICBpZiAoaXNQbGF5aW5nKSB7XG4gICAgICB0aGlzLnRpbWVMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lTGVmdCAtIGR0KTtcbiAgICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4odGhpcy5tYXhFbmVyZ3ksIHRoaXMuZW5lcmd5ICsgZHQgKiA0LjIpO1xuXG4gICAgICBpZiAodGhpcy5jb21ibyA+IDApIHtcbiAgICAgICAgdGhpcy5jb21ib0RlY2F5VGltZXIgLT0gZHQ7XG4gICAgICAgIGlmICh0aGlzLmNvbWJvRGVjYXlUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5jb21ibyA9IDA7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gVGltZWQgV2VhdGhlciBFdmVudHMgKFRoZXJtYWwgU3VyZ2VzICYgcEggRHJpZnRzKVxuICAgICAgdGhpcy51cGRhdGVXZWF0aGVyKGR0KTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBzdWJzdHJhdGVzIC8gbXV0YXRvcnMgLyBpbmhpYml0b3JzXG4gICAgaWYgKGlzUGxheWluZyB8fCBpc0RlbW8pIHtcbiAgICAgIHRoaXMuc3Bhd25UaW1lciAtPSBkdCAqICh0aGlzLnN1YnN0cmF0ZUJvb3N0VGltZXIgPiAwID8gMS44NSA6IDEpO1xuICAgICAgaWYgKHRoaXMuc3Bhd25UaW1lciA8PSAwKSB7XG4gICAgICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgICAgIHRoaXMuc3Bhd25UaW1lciA9IGlzRGVtbyA/IDEuOSA6IGx2bC5zcGF3bkludGVydmFsICogKDAuODUgKyBNYXRoLnJhbmRvbSgpICogMC4zKTtcbiAgICAgICAgdGhpcy5zcGF3bk1vbGVjdWxlKGlzRGVtbyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGVuenltZXMgKGtpbmV0aWNzLCBzdHJlc3MsIGRlbmF0dXJhdGlvbiwgc3RlYW0gd2lzcHMpXG4gICAgbGV0IHJhdGVTdW0gPSAwO1xuICAgIGxldCBhY3RpdmVDb3VudCA9IDA7XG4gICAgbGV0IG1heFN0cmVzcyA9IDA7XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zbG90cykge1xuICAgICAgaWYgKHMuY2F0YWx5emVGbGFzaCA+IDApIHMuY2F0YWx5emVGbGFzaCA9IE1hdGgubWF4KDAsIHMuY2F0YWx5emVGbGFzaCAtIGR0ICogMi40KTtcbiAgICAgIGlmIChzLmJ1c3lUaW1lciA+IDApIHMuYnVzeVRpbWVyID0gTWF0aC5tYXgoMCwgcy5idXN5VGltZXIgLSBkdCk7XG4gICAgICBpZiAocy5zaGllbGRUaW1lciA+IDApIHMuc2hpZWxkVGltZXIgPSBNYXRoLm1heCgwLCBzLnNoaWVsZFRpbWVyIC0gZHQpO1xuXG4gICAgICBpZiAocy5zdGF0dXMgIT09ICdhY3RpdmUnIHx8ICFzLnNoYXBlKSBjb250aW51ZTtcbiAgICAgIGFjdGl2ZUNvdW50Kys7XG5cbiAgICAgIGNvbnN0IGtpbiA9IGNvbXB1dGVFbnp5bWVLaW5ldGljcyhzLnNoYXBlLCB0aGlzLnRlbXAsIHRoaXMucGgsIHMuc2hpZWxkVGltZXIgPiAwKTtcbiAgICAgIHMubGFzdFJhdGUgPSBraW4ucmF0ZSAqICh0aGlzLnN1YnN0cmF0ZUJvb3N0VGltZXIgPiAwID8gMS4yNSA6IDEpO1xuICAgICAgcmF0ZVN1bSArPSBzLmNsb2dnZWQgPyBzLmxhc3RSYXRlICogMC4xNSA6IHMubGFzdFJhdGU7XG5cbiAgICAgIGlmIChpc1BsYXlpbmcpIHtcbiAgICAgICAgcy5zdHJlc3MgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBzLnN0cmVzcyArIGtpbi5zdHJlc3NSYXRlICogZHQpKTtcbiAgICAgICAgbWF4U3RyZXNzID0gTWF0aC5tYXgobWF4U3RyZXNzLCBzLnN0cmVzcyk7XG5cbiAgICAgICAgLy8gRW1pdCByaXNpbmcgc3RlYW0gd2lzcHMgd2hlbiBoZWF0L3BIIHN0cmVzc2VkXG4gICAgICAgIGlmIChzLnN0cmVzcyA+IDAuMjgpIHtcbiAgICAgICAgICBzLnN3ZWF0VGltZXIgLT0gZHQ7XG4gICAgICAgICAgaWYgKHMuc3dlYXRUaW1lciA8PSAwKSB7XG4gICAgICAgICAgICBzLnN3ZWF0VGltZXIgPSAwLjI1IC0gcy5zdHJlc3MgKiAwLjE0O1xuICAgICAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgICAgIHg6IHMueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHRoaXMubGF5b3V0LnNsb3RSYWRpdXMgKiAwLjksXG4gICAgICAgICAgICAgIHk6IHMueSAtIHRoaXMubGF5b3V0LnNsb3RSYWRpdXMgKiAwLjY1LFxuICAgICAgICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICAgICAgICAgIHZ5OiAtMjggLSBNYXRoLnJhbmRvbSgpICogMjQsXG4gICAgICAgICAgICAgIGxpZmU6IDAuNzUsXG4gICAgICAgICAgICAgIG1heExpZmU6IDAuNzUsXG4gICAgICAgICAgICAgIHNpemU6IDUgKyBzLnN0cmVzcyAqIDUsXG4gICAgICAgICAgICAgIGNvbG9yOiAweGYxZjVmOSxcbiAgICAgICAgICAgICAga2luZDogJ3N0ZWFtJyxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBlcm1hbmVudCBEZW5hdHVyYXRpb24gd2hlbiBzdHJlc3MgaGl0cyAxLjAhXG4gICAgICAgIGlmIChzLnN0cmVzcyA+PSAxLjApIHtcbiAgICAgICAgICBzLnN0YXR1cyA9ICdkZW5hdHVyZWQnO1xuICAgICAgICAgIHMuc2hhcGUgPSBudWxsO1xuICAgICAgICAgIHMuY2xvZ2dlZCA9IGZhbHNlO1xuICAgICAgICAgIHMuc2hpZWxkVGltZXIgPSAwO1xuICAgICAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgICAgICAgdGhpcy5jb21ibyA9IDA7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5RGVuYXR1cmUoKTtcbiAgICAgICAgICB0aGlzLnNwYXduQnVyc3Qocy54LCBzLnksIDB4Zjg3MTcxLCAnZGVicmlzJywgMTYpO1xuICAgICAgICAgIHRoaXMuYWRkRmxvYXRUZXh0KHMueCwgcy55IC0gMjYsICdERU5BVFVSRUQhIFRBUCBUTyBDTEVBUicsICcjZmI3MTg1JywgMTYpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5hdmdSYXRlID0gYWN0aXZlQ291bnQgPiAwID8gcmF0ZVN1bSAvIGFjdGl2ZUNvdW50IDogMC4yO1xuXG4gICAgLy8gVXBkYXRlIGFtYmllbmNlICYgZGFuZ2VyIGFsYXJtIHNvdW5kc2NhcGVcbiAgICB0aGlzLmF1ZGlvLnVwZGF0ZUFtYmllbmNlKGR0LCBtYXhTdHJlc3MsIGlzUGxheWluZyk7XG5cbiAgICAvLyBVcGRhdGUgbW9sZWN1bGVzIGZsb3dpbmcgYWxvbmcgYXNzZW1ibHktbGluZSBsYW5lc1xuICAgIHRoaXMudXBkYXRlTW9sZWN1bGVzKGR0LCBpc1BsYXlpbmcpO1xuXG4gICAgLy8gQW1iaWVudCB2YXQgYnViYmxlc1xuICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgZHQgKiA1KSB7XG4gICAgICBjb25zdCB2ciA9IHRoaXMubGF5b3V0LnZhdFJlY3Q7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogdnIueCArIE1hdGgucmFuZG9tKCkgKiB2ci53LFxuICAgICAgICB5OiB2ci55ICsgdnIuaCAtIDYsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4LFxuICAgICAgICB2eTogLTE4IC0gTWF0aC5yYW5kb20oKSAqIDIyLFxuICAgICAgICBsaWZlOiAxLjgsXG4gICAgICAgIG1heExpZmU6IDEuOCxcbiAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICAgIGNvbG9yOiAweDdkZDNmYyxcbiAgICAgICAga2luZDogJ2J1YmJsZScsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZsb2F0aW5nIHRleHRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmxvYXRpbmdUZXh0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZnQgPSB0aGlzLmZsb2F0aW5nVGV4dHNbaV07XG4gICAgICBmdC55ICs9IGZ0LnZ5ICogZHQ7XG4gICAgICBmdC5saWZlIC09IGR0O1xuICAgICAgaWYgKGZ0LmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLmZsb2F0aW5nVGV4dHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFdpbiAvIExvc3MgY2hlY2tzXG4gICAgaWYgKGlzUGxheWluZykge1xuICAgICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICAgIGlmICh0aGlzLnByb2R1Y3RzID49IGx2bC5xdW90YSkge1xuICAgICAgICB0aGlzLmhhbmRsZUxldmVsV2luKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMubGl2ZXMgPD0gMCB8fCB0aGlzLnRpbWVMZWZ0IDw9IDApIHtcbiAgICAgICAgdGhpcy5oYW5kbGVHYW1lT3ZlcigpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlV2VhdGhlcihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBpZiAobHZsLnN1cmdlSW50ZXJ2YWwgPiA1MDApIHJldHVybjtcblxuICAgIGlmICghdGhpcy53ZWF0aGVyLmFjdGl2ZSkge1xuICAgICAgdGhpcy5zdXJnZUNvdW50ZG93biAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnN1cmdlQ291bnRkb3duIDw9IDApIHtcbiAgICAgICAgY29uc3Qgcm9sbCA9IE1hdGgucmFuZG9tKCk7XG4gICAgICAgIGlmIChyb2xsIDwgMC42MiB8fCBsdmwuaWQgPT09IDIpIHtcbiAgICAgICAgICB0aGlzLndlYXRoZXIgPSB7XG4gICAgICAgICAgICBhY3RpdmU6IHRydWUsXG4gICAgICAgICAgICBraW5kOiAndGhlcm1hbF9zdXJnZScsXG4gICAgICAgICAgICBsYWJlbDogJ1RIRVJNQUwgU1VSR0UhICtIRUFUJyxcbiAgICAgICAgICAgIHRpbWVyOiA4LjUsXG4gICAgICAgICAgICBkdXJhdGlvbjogOC41LFxuICAgICAgICAgICAgdGVtcERlbHRhOiAyLjksIC8vIFx1MDBCMEMgcGVyIHNlY29uZFxuICAgICAgICAgICAgcGhEZWx0YTogMCxcbiAgICAgICAgICAgIHdhcm5pbmdUaW1lcjogMCxcbiAgICAgICAgICB9O1xuICAgICAgICB9IGVsc2UgaWYgKHJvbGwgPCAwLjgyKSB7XG4gICAgICAgICAgdGhpcy53ZWF0aGVyID0ge1xuICAgICAgICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgICAgICAga2luZDogJ2FjaWRfZHJpZnQnLFxuICAgICAgICAgICAgbGFiZWw6ICdBQ0lESUMgU1BJS0UhIHBIIERST1BQSU5HJyxcbiAgICAgICAgICAgIHRpbWVyOiA3LjUsXG4gICAgICAgICAgICBkdXJhdGlvbjogNy41LFxuICAgICAgICAgICAgdGVtcERlbHRhOiAwLFxuICAgICAgICAgICAgcGhEZWx0YTogLTAuNDUsXG4gICAgICAgICAgICB3YXJuaW5nVGltZXI6IDAsXG4gICAgICAgICAgfTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLndlYXRoZXIgPSB7XG4gICAgICAgICAgICBhY3RpdmU6IHRydWUsXG4gICAgICAgICAgICBraW5kOiAnYWxrYWxpbmVfZHJpZnQnLFxuICAgICAgICAgICAgbGFiZWw6ICdBTEtBTElORSBTUElLRSEgcEggUklTSU5HJyxcbiAgICAgICAgICAgIHRpbWVyOiA3LjUsXG4gICAgICAgICAgICBkdXJhdGlvbjogNy41LFxuICAgICAgICAgICAgdGVtcERlbHRhOiAwLFxuICAgICAgICAgICAgcGhEZWx0YTogMC40NSxcbiAgICAgICAgICAgIHdhcm5pbmdUaW1lcjogMCxcbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3VyZ2VDb3VudGRvd24gPSBsdmwuc3VyZ2VJbnRlcnZhbDtcbiAgICAgICAgdGhpcy5hZGRGbG9hdFRleHQodGhpcy5sYXlvdXQudyAvIDIsIHRoaXMubGF5b3V0LnZhdFJlY3QueSArIDM4LCB0aGlzLndlYXRoZXIubGFiZWwsICcjZmNhNWE1JywgMjApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLndlYXRoZXIudGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy53ZWF0aGVyLnRlbXBEZWx0YSAhPT0gMCkge1xuICAgICAgICB0aGlzLnRlbXAgPSBNYXRoLm1pbihURU1QX01BWCwgTWF0aC5tYXgoVEVNUF9NSU4sIHRoaXMudGVtcCArIHRoaXMud2VhdGhlci50ZW1wRGVsdGEgKiBkdCkpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMud2VhdGhlci5waERlbHRhICE9PSAwKSB7XG4gICAgICAgIHRoaXMucGggPSBNYXRoLm1pbihQSF9NQVgsIE1hdGgubWF4KFBIX01JTiwgTWF0aC5yb3VuZCgodGhpcy5waCArIHRoaXMud2VhdGhlci5waERlbHRhICogZHQpICogMTAwKSAvIDEwMCkpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMud2VhdGhlci50aW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMud2VhdGhlci5hY3RpdmUgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduTW9sZWN1bGUoaXNEZW1vOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBsYW5lID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogbHZsLmxhbmVzKTtcbiAgICBjb25zdCBsYW5lWSA9IHRoaXMubGF5b3V0LmxhbmVZc1tsYW5lXSA/PyB0aGlzLmxheW91dC52YXRSZWN0LnkgKyA4MDtcbiAgICBjb25zdCBzaGFwZSA9IGx2bC5zaGFwZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogbHZsLnNoYXBlcy5sZW5ndGgpXTtcblxuICAgIGxldCBraW5kOiBNb2xlY3VsZURhdGFbJ2tpbmQnXSA9ICdzdWJzdHJhdGUnO1xuICAgIGxldCBuZXh0U2hhcGUgPSBzaGFwZTtcblxuICAgIGlmICghaXNEZW1vKSB7XG4gICAgICBjb25zdCByID0gTWF0aC5yYW5kb20oKTtcbiAgICAgIGlmIChyIDwgbHZsLmluaGliaXRvckNoYW5jZSAmJiB0aGlzLnN1YnN0cmF0ZUJvb3N0VGltZXIgPD0gMCkge1xuICAgICAgICBraW5kID0gJ2luaGliaXRvcic7XG4gICAgICB9IGVsc2UgaWYgKHIgPCBsdmwuaW5oaWJpdG9yQ2hhbmNlICsgbHZsLm11dGF0b3JDaGFuY2UgJiYgbHZsLnNoYXBlcy5sZW5ndGggPiAxKSB7XG4gICAgICAgIGtpbmQgPSAnbXV0YXRpbmcnO1xuICAgICAgICBjb25zdCBvdGhlcnMgPSBsdmwuc2hhcGVzLmZpbHRlcigocykgPT4gcyAhPT0gc2hhcGUpO1xuICAgICAgICBuZXh0U2hhcGUgPSBvdGhlcnNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogb3RoZXJzLmxlbmd0aCldO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGJhc2VTcGVlZCA9ICh0aGlzLmxheW91dC52YXRSZWN0LncgLyAxMC41KSAqICgwLjkyICsgTWF0aC5yYW5kb20oKSAqIDAuMTYpO1xuICAgIGNvbnN0IG1vbDogTW9sZWN1bGVEYXRhID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dE1vbElkKyssXG4gICAgICBsYW5lLFxuICAgICAgeDogdGhpcy5sYXlvdXQudmF0UmVjdC54IC0gMTYsXG4gICAgICB5OiBsYW5lWSxcbiAgICAgIGJhc2VZOiBsYW5lWSxcbiAgICAgIHNwZWVkOiBiYXNlU3BlZWQsXG4gICAgICBraW5kLFxuICAgICAgc2hhcGUsXG4gICAgICBuZXh0U2hhcGUsXG4gICAgICBtdXRhdGVUaW1lcjogMy4xLFxuICAgICAgbXV0YXRlRHVyYXRpb246IDMuMSxcbiAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICBzY2FsZTogMSxcbiAgICAgIGNhdGFseXppbmdTbG90SWQ6IG51bGwsXG4gICAgICBhbHBoYTogMSxcbiAgICB9O1xuICAgIHRoaXMubW9sZWN1bGVzLnB1c2gobW9sKTtcblxuICAgIGlmIChraW5kID09PSAnaW5oaWJpdG9yJykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZShtb2wueCwgbW9sLnksICdpbmhpYml0b3JfYm90Jykuc2V0RGVwdGgoMjQpO1xuICAgICAgdGhpcy5mbG9hdGluZ0luaGliU3ByaXRlcy5zZXQobW9sLmlkLCBzcCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNb2xlY3VsZXMoZHQ6IG51bWJlciwgaXNQbGF5aW5nOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgdnIgPSB0aGlzLmxheW91dC52YXRSZWN0O1xuICAgIGNvbnN0IGJpbmREaXN0ID0gdGhpcy5sYXlvdXQuc2xvdFJhZGl1cyAqIDAuOTI7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5tb2xlY3VsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLm1vbGVjdWxlc1tpXTtcbiAgICAgIGNvbnN0IHNwZWVkTXVsdCA9IG0ua2luZCA9PT0gJ3Byb2R1Y3QnID8gMS40NSA6IHRoaXMuc3Vic3RyYXRlQm9vc3RUaW1lciA+IDAgPyAxLjM1IDogMTtcbiAgICAgIG0ueCArPSBtLnNwZWVkICogc3BlZWRNdWx0ICogZHQ7XG4gICAgICBtLnkgPSBtLmJhc2VZICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDMuNSArIG0ucGhhc2UpICogNDtcblxuICAgICAgLy8gRmFzdC1tdXRhdGluZyBzdWJzdHJhdGUgc2hpZnRzIHNoYXBlIG1pZC1sYW5lIVxuICAgICAgaWYgKG0ua2luZCA9PT0gJ211dGF0aW5nJykge1xuICAgICAgICBtLm11dGF0ZVRpbWVyIC09IGR0O1xuICAgICAgICBpZiAobS5tdXRhdGVUaW1lciA8PSAwKSB7XG4gICAgICAgICAgbS5zaGFwZSA9IG0ubmV4dFNoYXBlO1xuICAgICAgICAgIG0ua2luZCA9ICdzdWJzdHJhdGUnO1xuICAgICAgICAgIGlmIChpc1BsYXlpbmcpIHRoaXMuYXVkaW8ucGxheU11dGF0ZSgpO1xuICAgICAgICAgIHRoaXMuc3Bhd25CdXJzdChtLngsIG0ueSwgRU5aWU1FX1NQRUNTW20uc2hhcGVdLmNvbG9yLCAnc3BhcmsnLCA3KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBjb2xsaXNpb24gd2l0aCBhY3RpdmUgc2xvdHMgaW4gc2FtZSBsYW5lXG4gICAgICBpZiAobS5raW5kICE9PSAncHJvZHVjdCcpIHtcbiAgICAgICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgICAgICBpZiAocy5sYW5lICE9PSBtLmxhbmUgfHwgcy5zdGF0dXMgIT09ICdhY3RpdmUnIHx8ICFzLnNoYXBlKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBkeCA9IG0ueCAtIChzLnggLSB0aGlzLmxheW91dC5zbG90UmFkaXVzICogMC4yNSk7XG4gICAgICAgICAgaWYgKE1hdGguYWJzKGR4KSA+IGJpbmREaXN0KSBjb250aW51ZTtcblxuICAgICAgICAgIGlmIChtLmtpbmQgPT09ICdpbmhpYml0b3InKSB7XG4gICAgICAgICAgICBpZiAoIXMuY2xvZ2dlZCkge1xuICAgICAgICAgICAgICBzLmNsb2dnZWQgPSB0cnVlO1xuICAgICAgICAgICAgICBzLmNsb2dIZWFsdGggPSAxO1xuICAgICAgICAgICAgICBpZiAoaXNQbGF5aW5nKSB7XG4gICAgICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5SW5oaWJpdG9yQ2xvZygpO1xuICAgICAgICAgICAgICAgIHRoaXMuYWRkRmxvYXRUZXh0KHMueCwgcy55IC0gMjQsICdJTkhJQklURUQhIEJPT1NUIScsICcjYzA4NGZjJywgMTUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIHRoaXMucmVtb3ZlTW9sZWN1bGVBdChpKTtcbiAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBlbHNlIGlmIChtLnNoYXBlID09PSBzLnNoYXBlKSB7XG4gICAgICAgICAgICBpZiAocy5jbG9nZ2VkKSB7XG4gICAgICAgICAgICAgIC8vIEhpZ2ggc3Vic3RyYXRlIGNvbmNlbnRyYXRpb24gZHVyaW5nIGJvb3N0IG91dGNvbXBldGVzIGluaGliaXRvciFcbiAgICAgICAgICAgICAgaWYgKHRoaXMuc3Vic3RyYXRlQm9vc3RUaW1lciA+IDApIHtcbiAgICAgICAgICAgICAgICBzLmNsb2dnZWQgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICBzLmNsb2dIZWFsdGggPSAxO1xuICAgICAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUluaGliaXRvckNsZWFyZWQoKTtcbiAgICAgICAgICAgICAgICB0aGlzLmFkZEZsb2F0VGV4dChzLngsIHMueSAtIDI0LCAnT1VUQ09NUEVURUQhJywgJyNmZGUwNDcnLCAxNSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAocy5idXN5VGltZXIgPiAwKSBjb250aW51ZTtcblxuICAgICAgICAgICAgLy8gU3VjY2Vzc2Z1bCBMb2NrLWFuZC1LZXkgQ2F0YWx5c2lzIVxuICAgICAgICAgICAgY29uc3QgcmF0ZSA9IE1hdGgubWF4KDAuMTgsIHMubGFzdFJhdGUpO1xuICAgICAgICAgICAgcy5idXN5VGltZXIgPSBNYXRoLm1heCgwLjIyLCAwLjcyIC8gcmF0ZSk7XG4gICAgICAgICAgICBzLmNhdGFseXplRmxhc2ggPSAxLjA7XG5cbiAgICAgICAgICAgIG0ua2luZCA9ICdwcm9kdWN0JztcbiAgICAgICAgICAgIG0ueCA9IHMueCArIHRoaXMubGF5b3V0LnNsb3RSYWRpdXMgKiAwLjY1O1xuXG4gICAgICAgICAgICBpZiAoaXNQbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHRoaXMucHJvZHVjdHMrKztcbiAgICAgICAgICAgICAgdGhpcy5jb21ibysrO1xuICAgICAgICAgICAgICB0aGlzLm1heENvbWJvID0gTWF0aC5tYXgodGhpcy5tYXhDb21ibywgdGhpcy5jb21ibyk7XG4gICAgICAgICAgICAgIHRoaXMuY29tYm9EZWNheVRpbWVyID0gNC42O1xuICAgICAgICAgICAgICB0aGlzLmVuZXJneSA9IE1hdGgubWluKHRoaXMubWF4RW5lcmd5LCB0aGlzLmVuZXJneSArIDkpO1xuXG4gICAgICAgICAgICAgIGNvbnN0IGNoYWluQm9udXMgPSBNYXRoLm1pbig0LCAxICsgTWF0aC5mbG9vcih0aGlzLmNvbWJvIC8gMykpO1xuICAgICAgICAgICAgICBjb25zdCBwdHMgPSBNYXRoLnJvdW5kKDEwMCAqIHJhdGUgKiBjaGFpbkJvbnVzKTtcbiAgICAgICAgICAgICAgdGhpcy5zY29yZSArPSBwdHM7XG5cbiAgICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2F0YWx5emUodGhpcy5jb21ibyk7XG4gICAgICAgICAgICAgIHRoaXMuc3Bhd25CdXJzdChzLngsIHMueSwgMHg2ZWU3YjcsICdzcGFyaycsIDEwKTtcbiAgICAgICAgICAgICAgdGhpcy5hZGRGbG9hdFRleHQoXG4gICAgICAgICAgICAgICAgcy54LFxuICAgICAgICAgICAgICAgIHMueSAtIDI2LFxuICAgICAgICAgICAgICAgIHRoaXMuY29tYm8gPj0gMyA/IGArJHtwdHN9ICB4JHt0aGlzLmNvbWJvfSBDSEFJTiFgIDogYCske3B0c31gLFxuICAgICAgICAgICAgICAgIHRoaXMuY29tYm8gPj0gMyA/ICcjZmRlMDQ3JyA6ICcjNmVlN2I3JyxcbiAgICAgICAgICAgICAgICB0aGlzLmNvbWJvID49IDMgPyAxOSA6IDE2LFxuICAgICAgICAgICAgICApO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBvZmZzY3JlZW4gbW9sZWN1bGVzXG4gICAgICBpZiAoaSA8IHRoaXMubW9sZWN1bGVzLmxlbmd0aCAmJiBtLnggPiB2ci54ICsgdnIudyArIDM2KSB7XG4gICAgICAgIHRoaXMucmVtb3ZlTW9sZWN1bGVBdChpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbW92ZU1vbGVjdWxlQXQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG0gPSB0aGlzLm1vbGVjdWxlc1tpbmRleF07XG4gICAgaWYgKG0pIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5mbG9hdGluZ0luaGliU3ByaXRlcy5nZXQobS5pZCk7XG4gICAgICBpZiAoc3ApIHtcbiAgICAgICAgc3AuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmZsb2F0aW5nSW5oaWJTcHJpdGVzLmRlbGV0ZShtLmlkKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5tb2xlY3VsZXMuc3BsaWNlKGluZGV4LCAxKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTGV2ZWxXaW4oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5TGV2ZWxXaW4oKTtcbiAgICBjb25zdCB0aW1lQm9udXMgPSBNYXRoLnJvdW5kKHRoaXMudGltZUxlZnQgKiAxNSk7XG4gICAgdGhpcy5zY29yZSArPSB0aW1lQm9udXM7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIH1cbiAgICBpZiAodGhpcy5sZXZlbEluZGV4ICsgMiA+IHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbCkge1xuICAgICAgdGhpcy5zYXZlRGF0YS51bmxvY2tlZExldmVsID0gTWF0aC5taW4oTEVWRUxTLmxlbmd0aCwgdGhpcy5sZXZlbEluZGV4ICsgMik7XG4gICAgfVxuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcblxuICAgIHRoaXMuc2NyZWVuID0gdGhpcy5sZXZlbEluZGV4ID49IExFVkVMUy5sZW5ndGggLSAxID8gJ3ZpY3RvcnknIDogJ2xldmVsX2NsZWFyJztcbiAgICB0aGlzLnJlZnJlc2hPdmVybGF5Q29udGVudCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlHYW1lT3ZlcigpO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICB9XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMucmVmcmVzaE92ZXJsYXlDb250ZW50KCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGtpbmQ6IFBhcnRpY2xlRGF0YVsna2luZCddLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIE1hdGgucmFuZG9tKCkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGQgPSAzNSArIE1hdGgucmFuZG9tKCkgKiA4MDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYSkgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhKSAqIHNwZCxcbiAgICAgICAgbGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBtYXhMaWZlOiAwLjgsXG4gICAgICAgIHNpemU6IDMgKyBNYXRoLnJhbmRvbSgpICogNCxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIGtpbmQsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkZEZsb2F0VGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nLCBzaXplID0gMTYpOiB2b2lkIHtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMucHVzaCh7XG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHZ5OiAtMzYsXG4gICAgICB0ZXh0LFxuICAgICAgY29sb3IsXG4gICAgICBsaWZlOiAxLjA1LFxuICAgICAgbWF4TGlmZTogMS4wNSxcbiAgICAgIHNpemUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFsbCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy53b3JsZEdmeDtcbiAgICBjb25zdCB1ID0gdGhpcy51aUdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgdS5jbGVhcigpO1xuXG4gICAgY29uc3QgeyB2YXRSZWN0LCBsYW5lWXMsIHNsb3RSYWRpdXMsIG1vbFJhZGl1cywgdywgaCwgdG9wQmFySCwgY29tcGFjdCB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcblxuICAgIC8vIDEuIFJlYWN0aW9uIFZhdCBBc3NlbWJseS1MaW5lIENvbnZleW9yIENoYW5uZWxzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsYW5lWXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGx5ID0gbGFuZVlzW2ldO1xuICAgICAgY29uc3QgY2hIID0gc2xvdFJhZGl1cyAqIDEuMTU7XG4gICAgICBnLmZpbGxTdHlsZSgweDA0MWQyOCwgMC41NSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCh2YXRSZWN0LnggKyA4LCBseSAtIGNoSCAvIDIsIHZhdFJlY3QudyAtIDE2LCBjaEgsIGNoSCAvIDIpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHgyMmQzZWUsIDAuMjUpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCh2YXRSZWN0LnggKyA4LCBseSAtIGNoSCAvIDIsIHZhdFJlY3QudyAtIDE2LCBjaEgsIGNoSCAvIDIpO1xuXG4gICAgICAvLyBBbmltYXRlZCBkaXJlY3Rpb25hbCBmbG93IGNoZXZyb25zXG4gICAgICBjb25zdCBzcGFjaW5nID0gNTQ7XG4gICAgICBjb25zdCBvZmZzZXQgPSAodGhpcy5lbGFwc2VkVGltZSAqICh0aGlzLnN1YnN0cmF0ZUJvb3N0VGltZXIgPiAwID8gNzUgOiA0MikpICUgc3BhY2luZztcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjI4KTtcbiAgICAgIGZvciAobGV0IGN4ID0gdmF0UmVjdC54ICsgMjggKyBvZmZzZXQ7IGN4IDwgdmF0UmVjdC54ICsgdmF0UmVjdC53IC0gMjg7IGN4ICs9IHNwYWNpbmcpIHtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oY3ggLSA1LCBseSAtIDcpO1xuICAgICAgICBnLmxpbmVUbyhjeCArIDMsIGx5KTtcbiAgICAgICAgZy5saW5lVG8oY3ggLSA1LCBseSArIDcpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBTbG90IFBhZHMsIEVuenltZXMsIERlYnJpcywgU2hpZWxkcywgYW5kIENsb2dnZWQgSW5oaWJpdG9yc1xuICAgIGxldCBtYXhTdHJlc3MgPSAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zbG90cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc2xvdHNbaV07XG4gICAgICBtYXhTdHJlc3MgPSBNYXRoLm1heChtYXhTdHJlc3MsIHMuc3RyZXNzKTtcblxuICAgICAgLy8gUmVjZXNzZWQgc29ja2V0IHBhZFxuICAgICAgZy5maWxsU3R5bGUoMHgwNjI5MzgsIDAuODUpO1xuICAgICAgZy5maWxsQ2lyY2xlKHMueCwgcy55LCBzbG90UmFkaXVzICogMS4wOCk7XG4gICAgICBnLmxpbmVTdHlsZShcbiAgICAgICAgMi41LFxuICAgICAgICBzLnN0YXR1cyA9PT0gJ2RlbmF0dXJlZCcgPyAweGY4NzE3MSA6IHMuc3RhdHVzID09PSAnZW1wdHknID8gMHgzOGJkZjggOiAweDZlZTdiNyxcbiAgICAgICAgcy5zdGF0dXMgPT09ICdlbXB0eScgPyAwLjU1IDogMC4zNSxcbiAgICAgICk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShzLngsIHMueSwgc2xvdFJhZGl1cyAqIDEuMDgpO1xuXG4gICAgICBpZiAocy5zdGF0dXMgPT09ICdlbXB0eScpIHtcbiAgICAgICAgLy8gU3VidGxlICcrJyBwbGFjZW1lbnQgY3VlXG4gICAgICAgIGcubGluZVN0eWxlKDIuNSwgMHg3ZGQzZmMsIDAuNDUpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKHMueCAtIDgsIHMueSwgcy54ICsgOCwgcy55KTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihzLngsIHMueSAtIDgsIHMueCwgcy55ICsgOCk7XG4gICAgICB9IGVsc2UgaWYgKHMuc3RhdHVzID09PSAnYWN0aXZlJykge1xuICAgICAgICBkcmF3RW56eW1lUG9ja2V0KGcsIHMsIHNsb3RSYWRpdXMsIHRoaXMuZWxhcHNlZFRpbWUpO1xuICAgICAgfVxuXG4gICAgICAvLyBTeW5jIHJhc3RlciBzcHJpdGVzIGZvciBEZWJyaXMsIFRoZXJtYWwgU2hpZWxkLCBhbmQgQ2xvZ2dlZCBJbmhpYml0b3JcbiAgICAgIGNvbnN0IGRlYnJpc1NwID0gdGhpcy5zcHJpdGVQb29sRGVicmlzW2ldO1xuICAgICAgaWYgKGRlYnJpc1NwKSB7XG4gICAgICAgIGlmIChzLnN0YXR1cyA9PT0gJ2RlbmF0dXJlZCcpIHtcbiAgICAgICAgICBkZWJyaXNTcC5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKHMueCwgcy55KS5zZXREaXNwbGF5U2l6ZShzbG90UmFkaXVzICogMi4wLCBzbG90UmFkaXVzICogMi4wKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBkZWJyaXNTcC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjb25zdCBzaGllbGRTcCA9IHRoaXMuc3ByaXRlUG9vbFNoaWVsZFtpXTtcbiAgICAgIGlmIChzaGllbGRTcCkge1xuICAgICAgICBpZiAocy5zdGF0dXMgPT09ICdhY3RpdmUnICYmIHMuc2hpZWxkVGltZXIgPiAwKSB7XG4gICAgICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDUpICogMC4wNDtcbiAgICAgICAgICBzaGllbGRTcFxuICAgICAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgICAgIC5zZXRQb3NpdGlvbihzLngsIHMueSlcbiAgICAgICAgICAgIC5zZXREaXNwbGF5U2l6ZShzbG90UmFkaXVzICogMi40NSAqIHB1bHNlLCBzbG90UmFkaXVzICogMi40NSAqIHB1bHNlKVxuICAgICAgICAgICAgLnNldEFscGhhKHMuc2hpZWxkVGltZXIgPCAzID8gMC40NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMTQpIDogMC45KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzaGllbGRTcC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjb25zdCBpbmhpYlNwID0gdGhpcy5zcHJpdGVQb29sSW5oaWJbaV07XG4gICAgICBpZiAoaW5oaWJTcCkge1xuICAgICAgICBpZiAocy5zdGF0dXMgPT09ICdhY3RpdmUnICYmIHMuY2xvZ2dlZCkge1xuICAgICAgICAgIGNvbnN0IGppZ2dsZSA9IE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAxMCArIHMuaWQpICogMjtcbiAgICAgICAgICBpbmhpYlNwXG4gICAgICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAgICAgLnNldFBvc2l0aW9uKHMueCAtIHNsb3RSYWRpdXMgKiAwLjUyICsgamlnZ2xlLCBzLnkpXG4gICAgICAgICAgICAuc2V0RGlzcGxheVNpemUoc2xvdFJhZGl1cyAqIDEuMDUsIHNsb3RSYWRpdXMgKiAxLjA1KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpbmhpYlNwLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gTW9sZWN1bGVzIGZsb3dpbmcgYWxvbmcgbGFuZXNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb2xlY3VsZXMpIHtcbiAgICAgIGlmIChtLmtpbmQgPT09ICdpbmhpYml0b3InKSB7XG4gICAgICAgIGNvbnN0IHNwID0gdGhpcy5mbG9hdGluZ0luaGliU3ByaXRlcy5nZXQobS5pZCk7XG4gICAgICAgIGlmIChzcCkge1xuICAgICAgICAgIHNwLnNldFBvc2l0aW9uKG0ueCwgbS55KS5zZXREaXNwbGF5U2l6ZShtb2xSYWRpdXMgKiAyLjQsIG1vbFJhZGl1cyAqIDIuNCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRyYXdNb2xlY3VsZShnLCBtLCBtb2xSYWRpdXMsIHRoaXMuZWxhcHNlZFRpbWUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFBhcnRpY2xlcyAoc3RlYW0gd2lzcHMsIGZyb3N0LCBzcGFya3MsIGJ1YmJsZXMpXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgcC5saWZlIC8gcC5tYXhMaWZlKSk7XG4gICAgICBpZiAocC5raW5kID09PSAnc3RlYW0nKSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZjhmYWZjLCBhICogMC40NSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplICogKDEuMyAtIGEgKiAwLjQpKTtcbiAgICAgIH0gZWxzZSBpZiAocC5raW5kID09PSAnYnViYmxlJykge1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjQsIHAuY29sb3IsIGEgKiAwLjQ1KTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUocC54LCBwLnksIHAuc2l6ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnLmZpbGxTdHlsZShwLmNvbG9yLCBhKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiBhKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBQdWxzaW5nIFJlZCBEYW5nZXIgQm9yZGVyIG9uIFZhdCBkdXJpbmcgVGhlcm1hbCBTdXJnZSBvciBIaWdoIFN0cmVzc1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIChtYXhTdHJlc3MgPiAwLjM1IHx8IHRoaXMud2VhdGhlci5hY3RpdmUpKSB7XG4gICAgICBjb25zdCBpbnRlbnNpdHkgPSBNYXRoLm1heChtYXhTdHJlc3MsIHRoaXMud2VhdGhlci5hY3RpdmUgPyAwLjY1IDogMCk7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNDUgKyAwLjU1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqICg4ICsgaW50ZW5zaXR5ICogOCkpO1xuICAgICAgdS5saW5lU3R5bGUoNiwgMHhlZjQ0NDQsIGludGVuc2l0eSAqIHB1bHNlICogMC44NSk7XG4gICAgICB1LnN0cm9rZVJvdW5kZWRSZWN0KHZhdFJlY3QueCwgdmF0UmVjdC55LCB2YXRSZWN0LncsIHZhdFJlY3QuaCwgMTQpO1xuICAgIH1cblxuICAgIC8vIEZyb3N0eSBibHVlIGZsYXNoIGR1cmluZyBDb29saW5nIEZsdXNoXG4gICAgaWYgKHRoaXMuY29vbEZsYXNoVGltZXIgPiAwKSB7XG4gICAgICB1LmZpbGxTdHlsZSgweDdkZDNmYywgdGhpcy5jb29sRmxhc2hUaW1lciAqIDAuMjUpO1xuICAgICAgdS5maWxsUm91bmRlZFJlY3QodmF0UmVjdC54LCB2YXRSZWN0LnksIHZhdFJlY3QudywgdmF0UmVjdC5oLCAxNCk7XG4gICAgfVxuXG4gICAgLy8gNi4gVG9wIEhVRCBCYXJcbiAgICB1LmZpbGxTdHlsZSgweDA1MWYyYiwgMC45Mik7XG4gICAgdS5maWxsUmVjdCgwLCAwLCB3LCB0b3BCYXJIKTtcbiAgICB1LmxpbmVTdHlsZSgyLCAweDE2NGU2MywgMC44NSk7XG4gICAgdS5saW5lQmV0d2VlbigwLCB0b3BCYXJILCB3LCB0b3BCYXJIKTtcblxuICAgIC8vIE11dGUgYnV0dG9uXG4gICAgY29uc3QgbWIgPSB0aGlzLmxheW91dC5tdXRlQnRuO1xuICAgIHUuZmlsbFN0eWxlKDB4MGUzODRiLCAwLjk1KTtcbiAgICB1LmZpbGxSb3VuZGVkUmVjdChtYi54LCBtYi55LCBtYi53LCBtYi5oLCA4KTtcbiAgICB1LmxpbmVTdHlsZSgxLjUsIDB4MzhiZGY4LCAwLjYpO1xuICAgIHUuc3Ryb2tlUm91bmRlZFJlY3QobWIueCwgbWIueSwgbWIudywgbWIuaCwgOCk7XG5cbiAgICAvLyA3LiBCb3R0b20gQ29udHJvbCBEZWNrIFBhbmVsc1xuICAgIGNvbnN0IHsgcGFsZXR0ZVJlY3QsIGRpYWxzUmVjdCwgZ3JhcGhSZWN0LCB0ZW1wVHJhY2ssIHBoVHJhY2ssIGNvb2xCdG4sIGJvb3N0QnRuLCBzaGllbGRCdG4gfSA9IHRoaXMubGF5b3V0O1xuICAgIGZvciAoY29uc3QgcmVjdCBvZiBbcGFsZXR0ZVJlY3QsIGRpYWxzUmVjdCwgZ3JhcGhSZWN0XSkge1xuICAgICAgdS5maWxsU3R5bGUoMHgwNTFmMmIsIDAuOTIpO1xuICAgICAgdS5maWxsUm91bmRlZFJlY3QocmVjdC54LCByZWN0LnksIHJlY3QudywgcmVjdC5oLCAxMik7XG4gICAgICB1LmxpbmVTdHlsZSgyLCAweDFlNWM3MiwgMC44NSk7XG4gICAgICB1LnN0cm9rZVJvdW5kZWRSZWN0KHJlY3QueCwgcmVjdC55LCByZWN0LncsIHJlY3QuaCwgMTIpO1xuICAgIH1cblxuICAgIC8vIEVuenltZSBQYWxldHRlIEJ1dHRvbnNcbiAgICBmb3IgKGNvbnN0IHNoYXBlIG9mIEVOWllNRV9PUkRFUikge1xuICAgICAgY29uc3QgYiA9IHRoaXMubGF5b3V0LmVuenltZUJ0bnNbc2hhcGVdO1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBsdmwuc2hhcGVzLmluY2x1ZGVzKHNoYXBlKTtcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gdGhpcy50b29sID09PSAnZW56eW1lJyAmJiB0aGlzLnNlbGVjdGVkU2hhcGUgPT09IHNoYXBlO1xuICAgICAgY29uc3Qgc3BlYyA9IEVOWllNRV9TUEVDU1tzaGFwZV07XG5cbiAgICAgIHUuZmlsbFN0eWxlKHNlbGVjdGVkID8gMHgwZjRjNWMgOiAweDA4MmEzOCwgdW5sb2NrZWQgPyAwLjk4IDogMC41KTtcbiAgICAgIHUuZmlsbFJvdW5kZWRSZWN0KGIueCwgYi55LCBiLncsIGIuaCwgMTApO1xuICAgICAgdS5saW5lU3R5bGUoc2VsZWN0ZWQgPyAzIDogMS41LCBzZWxlY3RlZCA/IDB4ZmVmMDhhIDogc3BlYy5jb2xvciwgdW5sb2NrZWQgPyAwLjk1IDogMC4zNSk7XG4gICAgICB1LnN0cm9rZVJvdW5kZWRSZWN0KGIueCwgYi55LCBiLncsIGIuaCwgMTApO1xuXG4gICAgICBjb25zdCBpY29uUiA9IE1hdGgubWluKGIudyAqIDAuMywgKGIuaCAtIDIyKSAqIDAuNDIpO1xuICAgICAgZHJhd0VuenltZUljb24odSwgc2hhcGUsIGIueCArIGIudyAvIDIsIGIueSArIChiLmggLSAxNikgKiAwLjUsIGljb25SLCB1bmxvY2tlZCk7XG5cbiAgICAgIHRoaXMudHh0RW56eW1lTGFiZWxzW3NoYXBlXVxuICAgICAgICAuc2V0VGV4dCh1bmxvY2tlZCA/IGAke3NwZWMub3B0VGVtcH1cdTAwQjAgcEgke3NwZWMub3B0UGh9YCA6ICdMT0NLRUQnKVxuICAgICAgICAuc2V0Q29sb3IodW5sb2NrZWQgPyAnI2UyZThmMCcgOiAnIzY0NzQ4YicpO1xuICAgIH1cblxuICAgIC8vIFNoaWVsZCBUb2dnbGUgQnV0dG9uXG4gICAgY29uc3Qgc2hpZWxkQXJtZWQgPSB0aGlzLnRvb2wgPT09ICdzaGllbGQnO1xuICAgIGNvbnN0IGNhblNoaWVsZCA9IHRoaXMuZW5lcmd5ID49IEVORVJHWV9DT1NUUy5zaGllbGQ7XG4gICAgdS5maWxsU3R5bGUoc2hpZWxkQXJtZWQgPyAweDA4OTFiMiA6IGNhblNoaWVsZCA/IDB4MGM0YTZlIDogMHgxZTI5M2IsIDAuOTUpO1xuICAgIHUuZmlsbFJvdW5kZWRSZWN0KHNoaWVsZEJ0bi54LCBzaGllbGRCdG4ueSwgc2hpZWxkQnRuLncsIHNoaWVsZEJ0bi5oLCA5KTtcbiAgICB1LmxpbmVTdHlsZShzaGllbGRBcm1lZCA/IDIuNSA6IDEuNSwgc2hpZWxkQXJtZWQgPyAweGZlZjA4YSA6IDB4NjdlOGY5LCBjYW5TaGllbGQgPyAwLjk1IDogMC4zNSk7XG4gICAgdS5zdHJva2VSb3VuZGVkUmVjdChzaGllbGRCdG4ueCwgc2hpZWxkQnRuLnksIHNoaWVsZEJ0bi53LCBzaGllbGRCdG4uaCwgOSk7XG5cbiAgICAvLyBUZW1wIFNsaWRlciBUcmFjayArIE9wdGltYWwgWm9uZSBIaWdobGlnaHQgKyBIYW5kbGVcbiAgICB0aGlzLmRyYXdTbGlkZXIoXG4gICAgICB1LFxuICAgICAgdGVtcFRyYWNrLFxuICAgICAgKHRoaXMudGVtcCAtIFRFTVBfTUlOKSAvIChURU1QX01BWCAtIFRFTVBfTUlOKSxcbiAgICAgIChFTlpZTUVfU1BFQ1NbdGhpcy5zZWxlY3RlZFNoYXBlXS5vcHRUZW1wIC0gRU5aWU1FX1NQRUNTW3RoaXMuc2VsZWN0ZWRTaGFwZV0udGVtcFRvbCAqIDAuNzggLSBURU1QX01JTikgL1xuICAgICAgICAoVEVNUF9NQVggLSBURU1QX01JTiksXG4gICAgICAoRU5aWU1FX1NQRUNTW3RoaXMuc2VsZWN0ZWRTaGFwZV0ub3B0VGVtcCArIEVOWllNRV9TUEVDU1t0aGlzLnNlbGVjdGVkU2hhcGVdLnRlbXBUb2wgKiAwLjc4IC0gVEVNUF9NSU4pIC9cbiAgICAgICAgKFRFTVBfTUFYIC0gVEVNUF9NSU4pLFxuICAgICAgMHhmYjkyM2MsXG4gICAgICAnVEVNUCcsXG4gICAgKTtcblxuICAgIC8vIHBIIFNsaWRlciBUcmFjayArIE9wdGltYWwgWm9uZSBIaWdobGlnaHQgKyBIYW5kbGVcbiAgICB0aGlzLmRyYXdTbGlkZXIoXG4gICAgICB1LFxuICAgICAgcGhUcmFjayxcbiAgICAgICh0aGlzLnBoIC0gUEhfTUlOKSAvIChQSF9NQVggLSBQSF9NSU4pLFxuICAgICAgKEVOWllNRV9TUEVDU1t0aGlzLnNlbGVjdGVkU2hhcGVdLm9wdFBoIC0gRU5aWU1FX1NQRUNTW3RoaXMuc2VsZWN0ZWRTaGFwZV0ucGhUb2wgKiAwLjkyIC0gUEhfTUlOKSAvXG4gICAgICAgIChQSF9NQVggLSBQSF9NSU4pLFxuICAgICAgKEVOWllNRV9TUEVDU1t0aGlzLnNlbGVjdGVkU2hhcGVdLm9wdFBoICsgRU5aWU1FX1NQRUNTW3RoaXMuc2VsZWN0ZWRTaGFwZV0ucGhUb2wgKiAwLjkyIC0gUEhfTUlOKSAvXG4gICAgICAgIChQSF9NQVggLSBQSF9NSU4pLFxuICAgICAgMHgzOGJkZjgsXG4gICAgICAncEgnLFxuICAgICk7XG5cbiAgICAvLyBFbmVyZ3kgQmFyXG4gICAgY29uc3QgZUJhclggPSBkaWFsc1JlY3QueCArIChjb21wYWN0ID8gODQgOiAxMDYpO1xuICAgIGNvbnN0IGVCYXJZID0gY29vbEJ0bi55IC0gKGNvbXBhY3QgPyAxMiA6IDE2KTtcbiAgICBjb25zdCBlQmFyVyA9IE1hdGgubWF4KDQwLCBkaWFsc1JlY3QudyAtIChjb21wYWN0ID8gOTQgOiAxMTYpKTtcbiAgICB1LmZpbGxTdHlsZSgweDAzMTUxZSwgMC45KTtcbiAgICB1LmZpbGxSb3VuZGVkUmVjdChlQmFyWCwgZUJhclksIGVCYXJXLCA4LCA0KTtcbiAgICB1LmZpbGxTdHlsZSgweGZiYmYyNCwgMSk7XG4gICAgdS5maWxsUm91bmRlZFJlY3QoZUJhclgsIGVCYXJZLCBlQmFyVyAqICh0aGlzLmVuZXJneSAvIHRoaXMubWF4RW5lcmd5KSwgOCwgNCk7XG5cbiAgICAvLyBDb29sIEZsdXNoICYgU3Vic3RyYXRlIEJvb3N0IEJ1dHRvbnNcbiAgICBjb25zdCBjYW5Db29sID0gdGhpcy5lbmVyZ3kgPj0gRU5FUkdZX0NPU1RTLmNvb2xGbHVzaDtcbiAgICB1LmZpbGxTdHlsZShjYW5Db29sID8gMHgwMjg0YzcgOiAweDFlMjkzYiwgMC45NSk7XG4gICAgdS5maWxsUm91bmRlZFJlY3QoY29vbEJ0bi54LCBjb29sQnRuLnksIGNvb2xCdG4udywgY29vbEJ0bi5oLCA5KTtcbiAgICB1LmxpbmVTdHlsZSgyLCAweDdkZDNmYywgY2FuQ29vbCA/IDAuOTUgOiAwLjMpO1xuICAgIHUuc3Ryb2tlUm91bmRlZFJlY3QoY29vbEJ0bi54LCBjb29sQnRuLnksIGNvb2xCdG4udywgY29vbEJ0bi5oLCA5KTtcblxuICAgIGNvbnN0IGNhbkJvb3N0ID0gdGhpcy5lbmVyZ3kgPj0gRU5FUkdZX0NPU1RTLnN1YnN0cmF0ZUJvb3N0O1xuICAgIHUuZmlsbFN0eWxlKHRoaXMuc3Vic3RyYXRlQm9vc3RUaW1lciA+IDAgPyAweGQ5NzcwNiA6IGNhbkJvb3N0ID8gMHgwNTk2NjkgOiAweDFlMjkzYiwgMC45NSk7XG4gICAgdS5maWxsUm91bmRlZFJlY3QoYm9vc3RCdG4ueCwgYm9vc3RCdG4ueSwgYm9vc3RCdG4udywgYm9vc3RCdG4uaCwgOSk7XG4gICAgdS5saW5lU3R5bGUoMiwgMHhmZGUwNDcsIGNhbkJvb3N0IHx8IHRoaXMuc3Vic3RyYXRlQm9vc3RUaW1lciA+IDAgPyAwLjk1IDogMC4zKTtcbiAgICB1LnN0cm9rZVJvdW5kZWRSZWN0KGJvb3N0QnRuLngsIGJvb3N0QnRuLnksIGJvb3N0QnRuLncsIGJvb3N0QnRuLmgsIDkpO1xuXG4gICAgLy8gTGl2ZSBSYXRlICYgQWN0aXZhdGlvbiBFbmVyZ3kgT3NjaWxsb3Njb3BlIEN1cnZlc1xuICAgIGNvbnN0IGNsb2dnZWRDb3VudCA9IHRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiBzLnN0YXR1cyA9PT0gJ2FjdGl2ZScgJiYgcy5jbG9nZ2VkKS5sZW5ndGg7XG4gICAgZHJhd0xpdmVSYXRlQ3VydmVzKFxuICAgICAgdSxcbiAgICAgIGdyYXBoUmVjdC54LFxuICAgICAgZ3JhcGhSZWN0LnksXG4gICAgICBncmFwaFJlY3QudyxcbiAgICAgIGdyYXBoUmVjdC5oLFxuICAgICAgdGhpcy50ZW1wLFxuICAgICAgdGhpcy5waCxcbiAgICAgIHRoaXMuc2VsZWN0ZWRTaGFwZSxcbiAgICAgIHRoaXMuYXZnUmF0ZSxcbiAgICAgIGNsb2dnZWRDb3VudCxcbiAgICApO1xuXG4gICAgLy8gOC4gVXBkYXRlIEhVRCBUZXh0IFN0cmluZ3NcbiAgICB0aGlzLnR4dExldmVsLnNldFRleHQoYExWTCAke2x2bC5pZH06ICR7bHZsLm5hbWV9YCk7XG4gICAgdGhpcy50eHRRdW90YS5zZXRUZXh0KGBQUk9EVUNUUyAke3RoaXMucHJvZHVjdHN9LyR7bHZsLnF1b3RhfWApO1xuICAgIGNvbnN0IG1pbnMgPSBNYXRoLmZsb29yKHRoaXMudGltZUxlZnQgLyA2MCk7XG4gICAgY29uc3Qgc2VjcyA9IE1hdGguZmxvb3IodGhpcy50aW1lTGVmdCAlIDYwKTtcbiAgICB0aGlzLnR4dFRpbWVyXG4gICAgICAuc2V0VGV4dChgJHttaW5zfToke3NlY3MgPCAxMCA/ICcwJyA6ICcnfSR7c2Vjc31gKVxuICAgICAgLnNldENvbG9yKHRoaXMudGltZUxlZnQgPCAxNSA/ICcjZmI3MTg1JyA6ICcjZmVmMDhhJyk7XG4gICAgdGhpcy50eHRTY29yZS5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG4gICAgdGhpcy50eHRMaXZlcy5zZXRUZXh0KCdcdTI2NjUnLnJlcGVhdCh0aGlzLmxpdmVzKSArICdcdTI2NjEnLnJlcGVhdChNYXRoLm1heCgwLCB0aGlzLm1heExpdmVzIC0gdGhpcy5saXZlcykpKTtcblxuICAgIHRoaXMudHh0Q29tYm8uc2V0VmlzaWJsZSh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuY29tYm8gPj0gMikuc2V0VGV4dChgeCR7dGhpcy5jb21ib30gQ0hBSU4hYCk7XG4gICAgdGhpcy50eHRXZWF0aGVyXG4gICAgICAuc2V0VmlzaWJsZSh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMud2VhdGhlci5hY3RpdmUpXG4gICAgICAuc2V0VGV4dChgXHUyNkEwICR7dGhpcy53ZWF0aGVyLmxhYmVsfSAoJHtNYXRoLmNlaWwodGhpcy53ZWF0aGVyLnRpbWVyKX1zKWApO1xuICAgIHRoaXMudHh0VGlwLnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykuc2V0VGV4dChsdmwudGlwKTtcblxuICAgIHRoaXMudHh0VGVtcFZhbC5zZXRUZXh0KGAke01hdGgucm91bmQodGhpcy50ZW1wKX1cdTAwQjBDYCk7XG4gICAgdGhpcy50eHRQaFZhbC5zZXRUZXh0KGBwSCAke3RoaXMucGgudG9GaXhlZCgxKX1gKTtcbiAgICB0aGlzLnR4dEVuZXJneVZhbC5zZXRUZXh0KGBBVFAgJHtNYXRoLmZsb29yKHRoaXMuZW5lcmd5KX1cdTI2QTFgKTtcbiAgICB0aGlzLnR4dENvb2xMYWJlbC5zZXRUZXh0KGNvbXBhY3QgPyBgQ09PTCAoJHtFTkVSR1lfQ09TVFMuY29vbEZsdXNofVx1MjZBMSlgIDogYENPT0wgRkxVU0ggKCR7RU5FUkdZX0NPU1RTLmNvb2xGbHVzaH1cdTI2QTEpYCk7XG4gICAgdGhpcy50eHRCb29zdExhYmVsLnNldFRleHQoXG4gICAgICB0aGlzLnN1YnN0cmF0ZUJvb3N0VGltZXIgPiAwXG4gICAgICAgID8gYEJPT1NUICR7TWF0aC5jZWlsKHRoaXMuc3Vic3RyYXRlQm9vc3RUaW1lcil9c2BcbiAgICAgICAgOiBjb21wYWN0XG4gICAgICAgICAgPyBgQk9PU1QgKCR7RU5FUkdZX0NPU1RTLnN1YnN0cmF0ZUJvb3N0fVx1MjZBMSlgXG4gICAgICAgICAgOiBgU1VCU1RSQVRFIEJPT1NUICgke0VORVJHWV9DT1NUUy5zdWJzdHJhdGVCb29zdH1cdTI2QTEpYCxcbiAgICApO1xuICAgIHRoaXMudHh0U2hpZWxkTGFiZWwuc2V0VGV4dChcbiAgICAgIHNoaWVsZEFybWVkID8gJ1RBUCBFTlpZTUUgVE8gU0hJRUxEJyA6IGBUSEVSTUFMIFNISUVMRCAoJHtFTkVSR1lfQ09TVFMuc2hpZWxkfVx1MjZBMSlgLFxuICAgICk7XG4gICAgdGhpcy50eHRNdXRlTGFiZWwuc2V0VGV4dCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQScpO1xuXG4gICAgdGhpcy50eHRSYXRlVGl0bGUuc2V0VGV4dCgnUkFURScpO1xuICAgIHRoaXMudHh0RWFUaXRsZS5zZXRUZXh0KCdFYSBCQVJSSUVSJyk7XG4gICAgdGhpcy50eHRSYXRlUGN0LnNldFRleHQoYCR7TWF0aC5yb3VuZCh0aGlzLmF2Z1JhdGUgKiAxMDApfSVgKTtcblxuICAgIC8vIDkuIFVwZGF0ZSBmbG9hdGluZyB0ZXh0IHBvb2xcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZmxvYXRUZXh0UG9vbC5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgb2JqID0gdGhpcy5mbG9hdFRleHRQb29sW2ldO1xuICAgICAgY29uc3QgZGF0YSA9IHRoaXMuZmxvYXRpbmdUZXh0c1tpXTtcbiAgICAgIGlmIChkYXRhKSB7XG4gICAgICAgIG9ialxuICAgICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgICAgLnNldFBvc2l0aW9uKGRhdGEueCwgZGF0YS55KVxuICAgICAgICAgIC5zZXRUZXh0KGRhdGEudGV4dClcbiAgICAgICAgICAuc2V0Q29sb3IoZGF0YS5jb2xvcilcbiAgICAgICAgICAuc2V0Rm9udFNpemUoZGF0YS5zaXplKVxuICAgICAgICAgIC5zZXRBbHBoYShNYXRoLm1pbigxLCBkYXRhLmxpZmUgLyAoZGF0YS5tYXhMaWZlICogMC40NSkpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIG9iai5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTbGlkZXIoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHRyYWNrOiBSZWN0LFxuICAgIG5vcm1WYWw6IG51bWJlcixcbiAgICBvcHRNaW46IG51bWJlcixcbiAgICBvcHRNYXg6IG51bWJlcixcbiAgICBhY2NlbnQ6IG51bWJlcixcbiAgICBsYWJlbDogc3RyaW5nLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjeSA9IHRyYWNrLnkgKyB0cmFjay5oIC8gMjtcblxuICAgIC8vIExhYmVsIHBpbGwgb24gbGVmdCBvZiB0cmFja1xuICAgIGcuZmlsbFN0eWxlKDB4MGIzNDQ2LCAwLjkpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHRyYWNrLnggLSA0NiwgdHJhY2sueSArIDEsIDQwLCB0cmFjay5oIC0gMiwgNSk7XG5cbiAgICAvLyBUcmFjayBiYXNlXG4gICAgZy5maWxsU3R5bGUoMHgwMzE1MWUsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHRyYWNrLngsIGN5IC0gNSwgdHJhY2sudywgMTAsIDUpO1xuXG4gICAgLy8gT3B0aW1hbCBncmVlbiB6b25lIGJhbmQgZm9yIHNlbGVjdGVkIGVuenltZVxuICAgIGNvbnN0IGNNaW4gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBvcHRNaW4pKTtcbiAgICBjb25zdCBjTWF4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgb3B0TWF4KSk7XG4gICAgZy5maWxsU3R5bGUoMHgxMGI5ODEsIDAuNTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHRyYWNrLnggKyBjTWluICogdHJhY2sudywgY3kgLSA1LCBNYXRoLm1heCg2LCAoY01heCAtIGNNaW4pICogdHJhY2sudyksIDEwLCA0KTtcblxuICAgIC8vIERhbmdlciByZWQgZW5kIGNhcCBmb3IgaGlnaCB0ZW1wZXJhdHVyZVxuICAgIGlmIChsYWJlbCA9PT0gJ1RFTVAnKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweGVmNDQ0NCwgMC40NSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCh0cmFjay54ICsgY01heCAqIHRyYWNrLncsIGN5IC0gNSwgTWF0aC5tYXgoNCwgKDEgLSBjTWF4KSAqIHRyYWNrLncpLCAxMCwgNCk7XG4gICAgfVxuXG4gICAgLy8gVGh1bWIga25vYlxuICAgIGNvbnN0IGt4ID0gdHJhY2sueCArIE1hdGgubWF4KDAsIE1hdGgubWluKDEsIG5vcm1WYWwpKSAqIHRyYWNrLnc7XG4gICAgZy5maWxsU3R5bGUoYWNjZW50LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoa3gsIGN5LCB0cmFjay5oICogMC41Mik7XG4gICAgZy5saW5lU3R5bGUoMi41LCAweGZmZmZmZiwgMC45NSk7XG4gICAgZy5zdHJva2VDaXJjbGUoa3gsIGN5LCB0cmFjay5oICogMC41Mik7XG4gIH1cblxuICBwcml2YXRlIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgbGV2ZWw6IGx2bC5pZCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLnNjb3JlLCB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSksXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIG1heExpdmVzOiB0aGlzLm1heExpdmVzLFxuICAgICAgcHJvZHVjdHM6IHRoaXMucHJvZHVjdHMsXG4gICAgICBxdW90YTogbHZsLnF1b3RhLFxuICAgICAgY29tYm86IHRoaXMuY29tYm8sXG4gICAgICBtYXhDb21ibzogdGhpcy5tYXhDb21ibyxcbiAgICAgIGVuZXJneTogTWF0aC5yb3VuZCh0aGlzLmVuZXJneSksXG4gICAgICBtYXhFbmVyZ3k6IHRoaXMubWF4RW5lcmd5LFxuICAgICAgdGVtcDogTWF0aC5yb3VuZCh0aGlzLnRlbXAgKiAxMCkgLyAxMCxcbiAgICAgIHBoOiBNYXRoLnJvdW5kKHRoaXMucGggKiAxMCkgLyAxMCxcbiAgICAgIHRpbWVMZWZ0OiBNYXRoLnJvdW5kKHRoaXMudGltZUxlZnQgKiAxMCkgLyAxMCxcbiAgICAgIGF2Z1JhdGU6IE1hdGgucm91bmQodGhpcy5hdmdSYXRlICogMTAwKSAvIDEwMCxcbiAgICAgIGFjdGl2ZUVuenltZXM6IHRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiBzLnN0YXR1cyA9PT0gJ2FjdGl2ZScpLmxlbmd0aCxcbiAgICAgIGRlbmF0dXJlZENvdW50OiB0aGlzLnNsb3RzLmZpbHRlcigocykgPT4gcy5zdGF0dXMgPT09ICdkZW5hdHVyZWQnKS5sZW5ndGgsXG4gICAgICBjbG9nZ2VkQ291bnQ6IHRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiBzLnN0YXR1cyA9PT0gJ2FjdGl2ZScgJiYgcy5jbG9nZ2VkKS5sZW5ndGgsXG4gICAgICBzdWJzdHJhdGVCb29zdFRpbWVyOiBNYXRoLnJvdW5kKHRoaXMuc3Vic3RyYXRlQm9vc3RUaW1lciAqIDEwKSAvIDEwLFxuICAgICAgd2VhdGhlcjogdGhpcy53ZWF0aGVyLmFjdGl2ZSA/IHRoaXMud2VhdGhlci5raW5kIDogbnVsbCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBzZWxlY3RlZFNoYXBlOiB0aGlzLnNlbGVjdGVkU2hhcGUsXG4gICAgICAgIHRvb2w6IHRoaXMudG9vbCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLnJlbmRlckFsbCgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0R2FtZShsZXZlbD86IG51bWJlcikge1xuICAgICAgICBzZWxmLnNjb3JlID0gMDtcbiAgICAgICAgc2VsZi5tYXhDb21ibyA9IDA7XG4gICAgICAgIHNlbGYuc2V0dXBMZXZlbCh0eXBlb2YgbGV2ZWwgPT09ICdudW1iZXInID8gbGV2ZWwgLSAxIDogMCwgZmFsc2UpO1xuICAgICAgICBzZWxmLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgICAgc2VsZi5yZWZyZXNoT3ZlcmxheUNvbnRlbnQoKTtcbiAgICAgICAgc2VsZi5yZW5kZXJBbGwoKTtcbiAgICAgIH0sXG4gICAgICByZXN0YXJ0KCkge1xuICAgICAgICBzZWxmLnNldHVwTGV2ZWwoc2VsZi5sZXZlbEluZGV4LCBmYWxzZSk7XG4gICAgICAgIHNlbGYuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgICBzZWxmLnJlZnJlc2hPdmVybGF5Q29udGVudCgpO1xuICAgICAgICBzZWxmLnJlbmRlckFsbCgpO1xuICAgICAgfSxcbiAgICAgIHNldFRlbXAodGVtcDogbnVtYmVyKSB7XG4gICAgICAgIHNlbGYudGVtcCA9IE1hdGgubWF4KFRFTVBfTUlOLCBNYXRoLm1pbihURU1QX01BWCwgdGVtcCkpO1xuICAgICAgICBzZWxmLnJlbmRlckFsbCgpO1xuICAgICAgfSxcbiAgICAgIHNldFBoKHBoOiBudW1iZXIpIHtcbiAgICAgICAgc2VsZi5waCA9IE1hdGgubWF4KFBIX01JTiwgTWF0aC5taW4oUEhfTUFYLCBwaCkpO1xuICAgICAgICBzZWxmLnJlbmRlckFsbCgpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJDb29sRmx1c2goKSB7XG4gICAgICAgIHJldHVybiBzZWxmLnRyaWdnZXJDb29sRmx1c2goKTtcbiAgICAgIH0sXG4gICAgICB0cmlnZ2VyU3Vic3RyYXRlQm9vc3QoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLnRyaWdnZXJTdWJzdHJhdGVCb29zdCgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiZXhwb3J0IGNsYXNzIExhYkF1ZGlvIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbTogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhbGFybUNvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBidWJibGVDb29sZG93biA9IDA7XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgaWYgKEF1ZGlvQ3R4KSB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgdGhpcy5jdHggPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHZvaWQgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtKSB7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLmJnbSA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2JnbV9sYWIubXAzJyk7XG4gICAgICAgIHRoaXMuYmdtLmxvb3AgPSB0cnVlO1xuICAgICAgICB0aGlzLmJnbS52b2x1bWUgPSB0aGlzLm11dGVkID8gMCA6IDAuMjg7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgdGhpcy5iZ20gPSBudWxsO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLm11dGVkKSB7XG4gICAgICAgIHZvaWQgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtO1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20udm9sdW1lID0gbSA/IDAgOiAwLjI4O1xuICAgICAgaWYgKG0pIHtcbiAgICAgICAgdGhpcy5iZ20ucGF1c2UoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgICB2b2lkIHRoaXMuYmdtLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlQW1iaWVuY2UoZHQ6IG51bWJlciwgbWF4U3RyZXNzOiBudW1iZXIsIGlzUGxheWluZzogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghaXNQbGF5aW5nIHx8IHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4IHx8IHRoaXMuY3R4LnN0YXRlICE9PSAncnVubmluZycpIHJldHVybjtcblxuICAgIC8vIEdlbnRsZSBidWJibGluZyB2YXQgYW1iaWVuY2VcbiAgICB0aGlzLmJ1YmJsZUNvb2xkb3duIC09IGR0O1xuICAgIGlmICh0aGlzLmJ1YmJsZUNvb2xkb3duIDw9IDApIHtcbiAgICAgIHRoaXMuYnViYmxlQ29vbGRvd24gPSAxLjQgKyBNYXRoLnJhbmRvbSgpICogMi4yO1xuICAgICAgdGhpcy5wbGF5QnViYmxlUG9wKCk7XG4gICAgfVxuXG4gICAgLy8gUmlzaW5nLXBpdGNoIGFsYXJtIHNvdW5kc2NhcGUgZHVyaW5nIHRoZXJtYWwvcEggZGFuZ2VyXG4gICAgaWYgKG1heFN0cmVzcyA+IDAuNDgpIHtcbiAgICAgIHRoaXMuYWxhcm1Db29sZG93biAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmFsYXJtQ29vbGRvd24gPD0gMCkge1xuICAgICAgICBjb25zdCB1cmdlbmN5ID0gTWF0aC5taW4oMSwgKG1heFN0cmVzcyAtIDAuNDgpIC8gMC41Mik7XG4gICAgICAgIHRoaXMuYWxhcm1Db29sZG93biA9IDAuNjUgLSB1cmdlbmN5ICogMC4zODtcbiAgICAgICAgdGhpcy5wbGF5QWxhcm1QdWxzZSh1cmdlbmN5KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hbGFybUNvb2xkb3duID0gMC4xO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxheVRvbmUoXG4gICAgZnJlcTogbnVtYmVyLFxuICAgIGVuZEZyZXE6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHR5cGU6IE9zY2lsbGF0b3JUeXBlLFxuICAgIGdhaW5QZWFrOiBudW1iZXIsXG4gICAgZGVsYXkgPSAwLFxuICApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHggfHwgdGhpcy5jdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lICsgZGVsYXk7XG4gICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSB0eXBlO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93KTtcbiAgICBpZiAoZW5kRnJlcSAhPT0gZnJlcSkge1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKE1hdGgubWF4KDQwLCBlbmRGcmVxKSwgbm93ICsgZHVyYXRpb24pO1xuICAgIH1cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShnYWluUGVhaywgbm93ICsgTWF0aC5taW4oMC4wMiwgZHVyYXRpb24gKiAwLjIpKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGR1cmF0aW9uKTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIGR1cmF0aW9uICsgMC4wMik7XG4gIH1cblxuICBwcml2YXRlIHBsYXlOb2lzZShkdXJhdGlvbjogbnVtYmVyLCBmaWx0ZXJGcmVxU3RhcnQ6IG51bWJlciwgZmlsdGVyRnJlcUVuZDogbnVtYmVyLCBnYWluUGVhazogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4IHx8IHRoaXMuY3R4LnN0YXRlICE9PSAncnVubmluZycpIHJldHVybjtcbiAgICBjb25zdCBzYW1wbGVSYXRlID0gdGhpcy5jdHguc2FtcGxlUmF0ZTtcbiAgICBjb25zdCBsZW4gPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHNhbXBsZVJhdGUgKiBkdXJhdGlvbikpO1xuICAgIGNvbnN0IGJ1ZmZlciA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlcigxLCBsZW4sIHNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsZW47IGkrKykge1xuICAgICAgZGF0YVtpXSA9IE1hdGgucmFuZG9tKCkgKiAyIC0gMTtcbiAgICB9XG4gICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgc3JjLmJ1ZmZlciA9IGJ1ZmZlcjtcblxuICAgIGNvbnN0IGZpbHRlciA9IHRoaXMuY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZpbHRlckZyZXFTdGFydCwgbm93KTtcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoTWF0aC5tYXgoODAsIGZpbHRlckZyZXFFbmQpLCBub3cgKyBkdXJhdGlvbik7XG4gICAgZmlsdGVyLlEudmFsdWUgPSAxLjg7XG5cbiAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKGdhaW5QZWFrLCBub3cgKyAwLjAzKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGR1cmF0aW9uKTtcblxuICAgIHNyYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBzcmMuc3RhcnQobm93KTtcbiAgICBzcmMuc3RvcChub3cgKyBkdXJhdGlvbiArIDAuMDIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlCdWJibGVQb3AoKTogdm9pZCB7XG4gICAgY29uc3QgYmFzZSA9IDI2MCArIE1hdGgucmFuZG9tKCkgKiAyNDA7XG4gICAgdGhpcy5wbGF5VG9uZShiYXNlLCBiYXNlICogMS44NSwgMC4wOCwgJ3NpbmUnLCAwLjAzNSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVBsYWNlKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoMzIwLCA1MjAsIDAuMDksICd0cmlhbmdsZScsIDAuMTQpO1xuICAgIHRoaXMucGxheVRvbmUoNjQwLCA3NjAsIDAuMDcsICdzaW5lJywgMC4wOCwgMC4wMyk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNhdGFseXplKGNvbWJvOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzZW1pID0gTWF0aC5taW4oY29tYm8sIDEyKTtcbiAgICBjb25zdCByb290ID0gNDQwICogTWF0aC5wb3coMiwgc2VtaSAvIDEyKTtcbiAgICAvLyBMb2NrLWFuZC1rZXkgc25hcCArIGJyaWdodCBoYXJtb25pYyBwb3BcbiAgICB0aGlzLnBsYXlUb25lKHJvb3QgKiAwLjc1LCByb290LCAwLjA4LCAndHJpYW5nbGUnLCAwLjE2KTtcbiAgICB0aGlzLnBsYXlUb25lKHJvb3QgKiAxLjI1LCByb290ICogMS41LCAwLjE0LCAnc2luZScsIDAuMTQsIDAuMDUpO1xuICAgIGlmIChjb21ibyA+PSAzKSB7XG4gICAgICB0aGlzLnBsYXlUb25lKHJvb3QgKiAyLCByb290ICogMi4yNSwgMC4xNiwgJ3NpbmUnLCAwLjEsIDAuMDkpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5TXV0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoNTQwLCA3ODAsIDAuMDksICdzaW5lJywgMC4wNyk7XG4gICAgdGhpcy5wbGF5VG9uZSg3ODAsIDQ4MCwgMC4wOSwgJ3RyaWFuZ2xlJywgMC4wNiwgMC4wNyk7XG4gIH1cblxuICBwdWJsaWMgcGxheUluaGliaXRvckNsb2coKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSgyMTAsIDExNSwgMC4xOCwgJ3Nhd3Rvb3RoJywgMC4xMSk7XG4gICAgdGhpcy5wbGF5VG9uZSgxNjUsIDk1LCAwLjE2LCAnc3F1YXJlJywgMC4wNywgMC4wNik7XG4gIH1cblxuICBwdWJsaWMgcGxheUluaGliaXRvckNsZWFyZWQoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSgzODAsIDc2MCwgMC4xMiwgJ3RyaWFuZ2xlJywgMC4xNCk7XG4gICAgdGhpcy5wbGF5VG9uZSg3NjAsIDEwMjAsIDAuMTQsICdzaW5lJywgMC4xMSwgMC4wNik7XG4gIH1cblxuICBwdWJsaWMgcGxheURlbmF0dXJlKCk6IHZvaWQge1xuICAgIC8vIFVucmF2ZWxpbmcgY3J1bWJsZSArIGhpc3NcbiAgICB0aGlzLnBsYXlUb25lKDQyMCwgMTQwLCAwLjI4LCAnc2F3dG9vdGgnLCAwLjEyKTtcbiAgICB0aGlzLnBsYXlUb25lKDMxMCwgOTUsIDAuMzQsICd0cmlhbmdsZScsIDAuMTEsIDAuMDcpO1xuICAgIHRoaXMucGxheU5vaXNlKDAuMjgsIDEyMDAsIDMyMCwgMC4wOSk7XG4gIH1cblxuICBwdWJsaWMgcGxheURlYnJpc0NsZWFyKCk6IHZvaWQge1xuICAgIHRoaXMucGxheU5vaXNlKDAuMTIsIDE2MDAsIDI4MDAsIDAuMDgpO1xuICAgIHRoaXMucGxheVRvbmUoNDYwLCA2OTAsIDAuMSwgJ3NpbmUnLCAwLjEyLCAwLjA0KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q29vbEZsdXNoKCk6IHZvaWQge1xuICAgIHRoaXMucGxheU5vaXNlKDAuNDUsIDI4MDAsIDQ4MCwgMC4xNik7XG4gICAgdGhpcy5wbGF5VG9uZSg4ODAsIDUyMCwgMC4yNSwgJ3NpbmUnLCAwLjExLCAwLjA0KTtcbiAgICB0aGlzLnBsYXlUb25lKDEzMjAsIDc4MCwgMC4yMiwgJ3RyaWFuZ2xlJywgMC4wOCwgMC4xKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2hpZWxkKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoNTIzLCA3ODQsIDAuMTQsICdzaW5lJywgMC4xMyk7XG4gICAgdGhpcy5wbGF5VG9uZSg3ODQsIDEwNDYsIDAuMTgsICd0cmlhbmdsZScsIDAuMTEsIDAuMDcpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTdWJzdHJhdGVCb29zdCgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDMzMCwgNjYwLCAwLjE4LCAndHJpYW5nbGUnLCAwLjEzKTtcbiAgICB0aGlzLnBsYXlUb25lKDQ0MCwgODgwLCAwLjIyLCAnc2luZScsIDAuMTIsIDAuMDcpO1xuICB9XG5cbiAgcHVibGljIHBsYXlBbGFybVB1bHNlKHVyZ2VuY3k6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGZyZXEgPSA2MjAgKyB1cmdlbmN5ICogNDYwO1xuICAgIHRoaXMucGxheVRvbmUoZnJlcSwgZnJlcSAqIDEuMTIsIDAuMTEsICdzaW5lJywgMC4wNTUgKyB1cmdlbmN5ICogMC4wNSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUxldmVsV2luKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgbm90ZXMuZm9yRWFjaCgobiwgaWR4KSA9PiB7XG4gICAgICB0aGlzLnBsYXlUb25lKG4sIG4gKiAxLjAyLCAwLjIsICd0cmlhbmdsZScsIDAuMTQsIGlkeCAqIDAuMDkpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICBjb25zdCBub3RlcyA9IFszOTIsIDM0OS4yMywgMzExLjEzLCAyNjEuNjNdO1xuICAgIG5vdGVzLmZvckVhY2goKG4sIGlkeCkgPT4ge1xuICAgICAgdGhpcy5wbGF5VG9uZShuLCBuICogMC45NiwgMC4yNCwgJ3Nhd3Rvb3RoJywgMC4wOSwgaWR4ICogMC4xMik7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoNTQwLCA2ODAsIDAuMDUsICdzaW5lJywgMC4wOSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBFbnp5bWVTaGFwZSwgRW56eW1lU3BlYywgTGV2ZWxDb25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEVOWllNRV9PUkRFUjogRW56eW1lU2hhcGVbXSA9IFsndHJpYW5nbGUnLCAnY2lyY2xlJywgJ3NxdWFyZScsICdzdGFyJ107XG5cbmV4cG9ydCBjb25zdCBFTlpZTUVfU1BFQ1M6IFJlY29yZDxFbnp5bWVTaGFwZSwgRW56eW1lU3BlYz4gPSB7XG4gIHRyaWFuZ2xlOiB7XG4gICAgc2hhcGU6ICd0cmlhbmdsZScsXG4gICAgbGFiZWw6ICdOZXV0cmFsYXNlJyxcbiAgICBzaG9ydE5hbWU6ICdUUkknLFxuICAgIGNvbG9yOiAweGZmNzg0OSxcbiAgICBoZXg6ICcjZmY3ODQ5JyxcbiAgICBkYXJrQ29sb3I6IDB4YjkzYzE0LFxuICAgIGxpZ2h0Q29sb3I6IDB4ZmZiMzk2LFxuICAgIG9wdFRlbXA6IDM3LFxuICAgIHRlbXBUb2w6IDEzLFxuICAgIG9wdFBoOiA3LjAsXG4gICAgcGhUb2w6IDEuOSxcbiAgICBiYXNlRWE6IDAuMzIsXG4gIH0sXG4gIGNpcmNsZToge1xuICAgIHNoYXBlOiAnY2lyY2xlJyxcbiAgICBsYWJlbDogJ0FjaWRvbGFzZScsXG4gICAgc2hvcnROYW1lOiAnQ0lSJyxcbiAgICBjb2xvcjogMHgzOGJkZjgsXG4gICAgaGV4OiAnIzM4YmRmOCcsXG4gICAgZGFya0NvbG9yOiAweDAzNjlhMSxcbiAgICBsaWdodENvbG9yOiAweGJhZTZmZCxcbiAgICBvcHRUZW1wOiAzNCxcbiAgICB0ZW1wVG9sOiAxMyxcbiAgICBvcHRQaDogNS40LFxuICAgIHBoVG9sOiAxLjksXG4gICAgYmFzZUVhOiAwLjMwLFxuICB9LFxuICBzcXVhcmU6IHtcbiAgICBzaGFwZTogJ3NxdWFyZScsXG4gICAgbGFiZWw6ICdBbGthbGFzZScsXG4gICAgc2hvcnROYW1lOiAnU1FSJyxcbiAgICBjb2xvcjogMHgzNGQzOTksXG4gICAgaGV4OiAnIzM0ZDM5OScsXG4gICAgZGFya0NvbG9yOiAweDA0Nzg1NyxcbiAgICBsaWdodENvbG9yOiAweGE3ZjNkMCxcbiAgICBvcHRUZW1wOiA0MCxcbiAgICB0ZW1wVG9sOiAxMyxcbiAgICBvcHRQaDogOC4zLFxuICAgIHBoVG9sOiAxLjksXG4gICAgYmFzZUVhOiAwLjI4LFxuICB9LFxuICBzdGFyOiB7XG4gICAgc2hhcGU6ICdzdGFyJyxcbiAgICBsYWJlbDogJ1RoZXJtb2xhc2UnLFxuICAgIHNob3J0TmFtZTogJ1NUUicsXG4gICAgY29sb3I6IDB4ZmJiZjI0LFxuICAgIGhleDogJyNmYmJmMjQnLFxuICAgIGRhcmtDb2xvcjogMHhiNDUzMDksXG4gICAgbGlnaHRDb2xvcjogMHhmZWYwOGEsXG4gICAgb3B0VGVtcDogNDYsXG4gICAgdGVtcFRvbDogMTQsXG4gICAgb3B0UGg6IDcuMixcbiAgICBwaFRvbDogMi4wLFxuICAgIGJhc2VFYTogMC4yNSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnTG9jayAmIEtleSBMYWInLFxuICAgIHN1YnRpdGxlOiAnTWF0Y2ggYWN0aXZlLXNpdGUgcG9ja2V0cyAmIHR1bmUgVGVtcCAvIHBIJyxcbiAgICBxdW90YTogMTQsXG4gICAgdGltZUxpbWl0OiA4MCxcbiAgICBsYW5lczogMixcbiAgICBjb2xzOiAzLFxuICAgIHNoYXBlczogWyd0cmlhbmdsZScsICdjaXJjbGUnXSxcbiAgICBzdGFydFRlbXA6IDM2LFxuICAgIHN0YXJ0UGg6IDYuNCxcbiAgICBzcGF3bkludGVydmFsOiAyLjM1LFxuICAgIGluaGliaXRvckNoYW5jZTogMCxcbiAgICBtdXRhdG9yQ2hhbmNlOiAwLFxuICAgIHN1cmdlSW50ZXJ2YWw6IDk5OSxcbiAgICB0aXA6ICdQbGFjZSBtYXRjaGluZyBlbnp5bWUgc2hhcGVzIG9uIHNsb3RzISBLZWVwIFRlbXAgJiBwSCBpbiB0aGUgZ3JlZW4gem9uZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ1RoZXJtYWwgU3VyZ2UnLFxuICAgIHN1YnRpdGxlOiAnRGVmZW5kIGFjdGl2ZSBzaXRlcyBmcm9tIGhlYXQgc3Bpa2VzJyxcbiAgICBxdW90YTogMjIsXG4gICAgdGltZUxpbWl0OiA5MCxcbiAgICBsYW5lczogMixcbiAgICBjb2xzOiAzLFxuICAgIHNoYXBlczogWyd0cmlhbmdsZScsICdjaXJjbGUnLCAnc3F1YXJlJ10sXG4gICAgc3RhcnRUZW1wOiAzNyxcbiAgICBzdGFydFBoOiA3LjAsXG4gICAgc3Bhd25JbnRlcnZhbDogMi4wNSxcbiAgICBpbmhpYml0b3JDaGFuY2U6IDAuMDgsXG4gICAgbXV0YXRvckNoYW5jZTogMCxcbiAgICBzdXJnZUludGVydmFsOiAyMixcbiAgICB0aXA6ICdIZWF0IHNwaWtlcyBkZW5hdHVyZSBlbnp5bWVzISBVc2UgQ09PTCBGTFVTSCBvciBpbnN0YWxsIGEgU0hJRUxELicsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnSW5oaWJpdG9yIEFtYnVzaCcsXG4gICAgc3VidGl0bGU6ICdPdXRjb21wZXRlIHNuZWFreSBhY3RpdmUtc2l0ZSBibG9ja2VycycsXG4gICAgcXVvdGE6IDI4LFxuICAgIHRpbWVMaW1pdDogOTUsXG4gICAgbGFuZXM6IDIsXG4gICAgY29sczogNCxcbiAgICBzaGFwZXM6IFsndHJpYW5nbGUnLCAnY2lyY2xlJywgJ3NxdWFyZSddLFxuICAgIHN0YXJ0VGVtcDogMzcsXG4gICAgc3RhcnRQaDogNi45LFxuICAgIHNwYXduSW50ZXJ2YWw6IDEuODUsXG4gICAgaW5oaWJpdG9yQ2hhbmNlOiAwLjIyLFxuICAgIG11dGF0b3JDaGFuY2U6IDAuMDgsXG4gICAgc3VyZ2VJbnRlcnZhbDogMjQsXG4gICAgdGlwOiAnUHVycGxlIGluaGliaXRvcnMgY2xvZyBwb2NrZXRzISBIaXQgQk9PU1QgU1VCU1RSQVRFIHRvIG91dGNvbXBldGUgdGhlbS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgbmFtZTogJ011dGF0aW5nIFN1YnN0cmF0ZXMnLFxuICAgIHN1YnRpdGxlOiAnUmVjb25maWd1cmUgcG9ja2V0cyBmb3Igc2hhcGUtc2hpZnRlcnMnLFxuICAgIHF1b3RhOiAzNSxcbiAgICB0aW1lTGltaXQ6IDEwMCxcbiAgICBsYW5lczogMyxcbiAgICBjb2xzOiAzLFxuICAgIHNoYXBlczogWyd0cmlhbmdsZScsICdjaXJjbGUnLCAnc3F1YXJlJywgJ3N0YXInXSxcbiAgICBzdGFydFRlbXA6IDM5LFxuICAgIHN0YXJ0UGg6IDcuMCxcbiAgICBzcGF3bkludGVydmFsOiAxLjcsXG4gICAgaW5oaWJpdG9yQ2hhbmNlOiAwLjIsXG4gICAgbXV0YXRvckNoYW5jZTogMC4yNCxcbiAgICBzdXJnZUludGVydmFsOiAyMCxcbiAgICB0aXA6ICdGbGFzaGluZyBzdWJzdHJhdGVzIG11dGF0ZSBtaWQtbGFuZSEgU3dhcCBlbnp5bWUgc2hhcGVzICYgY2hhaW4gY29tYm9zLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBuYW1lOiAnQ2F0YWx5dGljIE1hc3RlcnknLFxuICAgIHN1YnRpdGxlOiAnRnVsbC1zcGVlZCBiaW9jaGVtaWNhbCBhc3NlbWJseSBsaW5lJyxcbiAgICBxdW90YTogNDYsXG4gICAgdGltZUxpbWl0OiAxMTAsXG4gICAgbGFuZXM6IDMsXG4gICAgY29sczogNCxcbiAgICBzaGFwZXM6IFsndHJpYW5nbGUnLCAnY2lyY2xlJywgJ3NxdWFyZScsICdzdGFyJ10sXG4gICAgc3RhcnRUZW1wOiAzOSxcbiAgICBzdGFydFBoOiA3LjEsXG4gICAgc3Bhd25JbnRlcnZhbDogMS41LFxuICAgIGluaGliaXRvckNoYW5jZTogMC4yNCxcbiAgICBtdXRhdG9yQ2hhbmNlOiAwLjI4LFxuICAgIHN1cmdlSW50ZXJ2YWw6IDE3LFxuICAgIHRpcDogJ01hc3RlciBUZW1wLCBwSCwgU2hpZWxkcywgQ29vbGluZyBGbHVzaGVzICYgU3Vic3RyYXRlIEJvb3N0cyB0byB3aW4hJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBURU1QX01JTiA9IDEwO1xuZXhwb3J0IGNvbnN0IFRFTVBfTUFYID0gNzA7XG5leHBvcnQgY29uc3QgUEhfTUlOID0gMi4wO1xuZXhwb3J0IGNvbnN0IFBIX01BWCA9IDEyLjA7XG5cbmV4cG9ydCBjb25zdCBFTkVSR1lfQ09TVFMgPSB7XG4gIGNvb2xGbHVzaDogMzAsXG4gIHNoaWVsZDogMjUsXG4gIHN1YnN0cmF0ZUJvb3N0OiAzNSxcbn07XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2luZXRpY3NSZXN1bHQge1xuICByYXRlOiBudW1iZXI7ICAgICAgICAvLyAwLi4xLjJcbiAgdGVtcEZhY3RvcjogbnVtYmVyOyAgLy8gMC4uMVxuICBwaEZhY3RvcjogbnVtYmVyOyAgICAvLyAwLi4xXG4gIHN0cmVzc1JhdGU6IG51bWJlcjsgIC8vID4wIGFjY3VtdWxhdGluZyBkZW5hdHVyYXRpb24gc3RyZXNzLCA8MCByZWNvdmVyaW5nXG4gIGluRGFuZ2VyOiBib29sZWFuO1xuICBkYW5nZXJSZWFzb246ICdub25lJyB8ICdoZWF0JyB8ICdwaCcgfCAnYm90aCc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlRW56eW1lS2luZXRpY3MoXG4gIHNoYXBlOiBFbnp5bWVTaGFwZSxcbiAgdGVtcDogbnVtYmVyLFxuICBwaDogbnVtYmVyLFxuICBzaGllbGRlZDogYm9vbGVhbixcbik6IEtpbmV0aWNzUmVzdWx0IHtcbiAgY29uc3Qgc3BlYyA9IEVOWllNRV9TUEVDU1tzaGFwZV07XG5cbiAgLy8gQXN5bW1ldHJpYyB0ZW1wZXJhdHVyZSBjdXJ2ZTogY29sZCBzbG93cyBncmFkdWFsbHk7IGhlYXQgYWJvdmUgb3B0VGVtcCBkcm9wcyBzdGVlcGx5XG4gIGNvbnN0IGRUZW1wID0gdGVtcCAtIHNwZWMub3B0VGVtcDtcbiAgbGV0IHRlbXBGYWN0b3I6IG51bWJlcjtcbiAgaWYgKGRUZW1wIDw9IDApIHtcbiAgICB0ZW1wRmFjdG9yID0gTWF0aC5leHAoLTAuNSAqIE1hdGgucG93KGRUZW1wIC8gKHNwZWMudGVtcFRvbCAqIDEuMTUpLCAyKSk7XG4gIH0gZWxzZSB7XG4gICAgdGVtcEZhY3RvciA9IE1hdGguZXhwKC0wLjUgKiBNYXRoLnBvdyhkVGVtcCAvIChzcGVjLnRlbXBUb2wgKiAwLjcyKSwgMikpO1xuICB9XG5cbiAgLy8gU3ltbWV0cmljIHBIIGJlbGwgY3VydmVcbiAgY29uc3QgZFBoID0gcGggLSBzcGVjLm9wdFBoO1xuICBjb25zdCBwaEZhY3RvciA9IE1hdGguZXhwKC0wLjUgKiBNYXRoLnBvdyhkUGggLyAoc3BlYy5waFRvbCAqIDAuODUpLCAyKSk7XG5cbiAgY29uc3QgcmF0ZSA9IE1hdGgubWF4KDAuMDYsIHRlbXBGYWN0b3IgKiBwaEZhY3Rvcik7XG5cbiAgLy8gRGVuYXR1cmF0aW9uIGRhbmdlciB6b25lc1xuICBjb25zdCBoZWF0T3ZlciA9IE1hdGgubWF4KDAsIGRUZW1wIC0gc3BlYy50ZW1wVG9sICogMC43OCk7XG4gIGNvbnN0IHBoT3ZlciA9IE1hdGgubWF4KDAsIE1hdGguYWJzKGRQaCkgLSBzcGVjLnBoVG9sICogMC45Mik7XG5cbiAgbGV0IHN0cmVzc1JhdGUgPSAtMC4xODsgLy8gY29vbHMgZG93biBzYWZlbHkgd2hlbiBpbiB6b25lXG4gIGxldCBkYW5nZXJSZWFzb246ICdub25lJyB8ICdoZWF0JyB8ICdwaCcgfCAnYm90aCcgPSAnbm9uZSc7XG5cbiAgaWYgKGhlYXRPdmVyID4gMCB8fCBwaE92ZXIgPiAwKSB7XG4gICAgY29uc3QgaGVhdFN0cmVzcyA9IGhlYXRPdmVyID4gMCA/IDAuMDggKyBoZWF0T3ZlciAqIDAuMDIyIDogMDtcbiAgICBjb25zdCBwaFN0cmVzcyA9IHBoT3ZlciA+IDAgPyAwLjA4ICsgcGhPdmVyICogMC4wOTUgOiAwO1xuICAgIGNvbnN0IHJhd1N0cmVzcyA9IGhlYXRTdHJlc3MgKyBwaFN0cmVzcztcbiAgICBzdHJlc3NSYXRlID0gc2hpZWxkZWQgPyByYXdTdHJlc3MgKiAwLjIyIDogcmF3U3RyZXNzO1xuICAgIGlmIChoZWF0T3ZlciA+IDAgJiYgcGhPdmVyID4gMCkgZGFuZ2VyUmVhc29uID0gJ2JvdGgnO1xuICAgIGVsc2UgaWYgKGhlYXRPdmVyID4gMCkgZGFuZ2VyUmVhc29uID0gJ2hlYXQnO1xuICAgIGVsc2UgZGFuZ2VyUmVhc29uID0gJ3BoJztcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgcmF0ZSxcbiAgICB0ZW1wRmFjdG9yLFxuICAgIHBoRmFjdG9yLFxuICAgIHN0cmVzc1JhdGUsXG4gICAgaW5EYW5nZXI6IGRhbmdlclJlYXNvbiAhPT0gJ25vbmUnLFxuICAgIGRhbmdlclJlYXNvbixcbiAgfTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBFTlpZTUVfU1BFQ1MsIFBIX01BWCwgUEhfTUlOLCBURU1QX01BWCwgVEVNUF9NSU4sIGNvbXB1dGVFbnp5bWVLaW5ldGljcyB9IGZyb20gJy4vY29uZmlnJztcbmltcG9ydCB7IEVuenltZVNoYXBlLCBNb2xlY3VsZURhdGEsIFNsb3REYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbi8qKlxuICogRHJhdyBhIGNsZWFuIGdlb21ldHJpYyBzaGFwZSBjZW50ZXJlZCBhdCAoY3gsIGN5KSB3aXRoIHJhZGl1cyByLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZHJhd1NoYXBlUGF0aChcbiAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICBzaGFwZTogRW56eW1lU2hhcGUsXG4gIGN4OiBudW1iZXIsXG4gIGN5OiBudW1iZXIsXG4gIHI6IG51bWJlcixcbiAgcm90YXRpb24gPSAwLFxuKTogdm9pZCB7XG4gIGlmIChzaGFwZSA9PT0gJ2NpcmNsZScpIHtcbiAgICBnLmZpbGxDaXJjbGUoY3gsIGN5LCByKTtcbiAgICByZXR1cm47XG4gIH1cblxuICBjb25zdCBwdHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVtdID0gW107XG4gIGlmIChzaGFwZSA9PT0gJ3RyaWFuZ2xlJykge1xuICAgIC8vIFBvaW50aW5nIHJpZ2h0IHNvIGl0IHBsdWdzIGNsZWFubHkgaW50byBsZWZ0LWZhY2luZyBlbnp5bWUgcG9ja2V0XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSByb3RhdGlvbiArIChpICogTWF0aC5QSSAqIDIpIC8gMztcbiAgICAgIHB0cy5wdXNoKHsgeDogY3ggKyBNYXRoLmNvcyhhKSAqIHIgKiAxLjEyLCB5OiBjeSArIE1hdGguc2luKGEpICogciAqIDEuMTIgfSk7XG4gICAgfVxuICB9IGVsc2UgaWYgKHNoYXBlID09PSAnc3F1YXJlJykge1xuICAgIGNvbnN0IGhhbGYgPSByICogMC44ODtcbiAgICBjb25zdCBjb3JuZXJzID0gW1xuICAgICAgeyB4OiAtaGFsZiwgeTogLWhhbGYgfSxcbiAgICAgIHsgeDogaGFsZiwgeTogLWhhbGYgfSxcbiAgICAgIHsgeDogaGFsZiwgeTogaGFsZiB9LFxuICAgICAgeyB4OiAtaGFsZiwgeTogaGFsZiB9LFxuICAgIF07XG4gICAgY29uc3QgY29zID0gTWF0aC5jb3Mocm90YXRpb24pO1xuICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKHJvdGF0aW9uKTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgY29ybmVycykge1xuICAgICAgcHRzLnB1c2goeyB4OiBjeCArIGMueCAqIGNvcyAtIGMueSAqIHNpbiwgeTogY3kgKyBjLnggKiBzaW4gKyBjLnkgKiBjb3MgfSk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIC8vIDUtcG9pbnQgc3RhclxuICAgIGNvbnN0IHNwaWtlcyA9IDU7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzcGlrZXMgKiAyOyBpKyspIHtcbiAgICAgIGNvbnN0IHJhZCA9IGkgJSAyID09PSAwID8gciAqIDEuMTUgOiByICogMC41MjtcbiAgICAgIGNvbnN0IGEgPSByb3RhdGlvbiArIChpICogTWF0aC5QSSkgLyBzcGlrZXM7XG4gICAgICBwdHMucHVzaCh7IHg6IGN4ICsgTWF0aC5jb3MoYSkgKiByYWQsIHk6IGN5ICsgTWF0aC5zaW4oYSkgKiByYWQgfSk7XG4gICAgfVxuICB9XG5cbiAgZy5iZWdpblBhdGgoKTtcbiAgZy5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICBnLmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICB9XG4gIGcuY2xvc2VQYXRoKCk7XG4gIGcuZmlsbFBhdGgoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHN0cm9rZVNoYXBlUGF0aChcbiAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICBzaGFwZTogRW56eW1lU2hhcGUsXG4gIGN4OiBudW1iZXIsXG4gIGN5OiBudW1iZXIsXG4gIHI6IG51bWJlcixcbiAgcm90YXRpb24gPSAwLFxuKTogdm9pZCB7XG4gIGlmIChzaGFwZSA9PT0gJ2NpcmNsZScpIHtcbiAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIHIpO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGNvbnN0IHB0czogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9W10gPSBbXTtcbiAgaWYgKHNoYXBlID09PSAndHJpYW5nbGUnKSB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSByb3RhdGlvbiArIChpICogTWF0aC5QSSAqIDIpIC8gMztcbiAgICAgIHB0cy5wdXNoKHsgeDogY3ggKyBNYXRoLmNvcyhhKSAqIHIgKiAxLjEyLCB5OiBjeSArIE1hdGguc2luKGEpICogciAqIDEuMTIgfSk7XG4gICAgfVxuICB9IGVsc2UgaWYgKHNoYXBlID09PSAnc3F1YXJlJykge1xuICAgIGNvbnN0IGhhbGYgPSByICogMC44ODtcbiAgICBjb25zdCBjb3JuZXJzID0gW1xuICAgICAgeyB4OiAtaGFsZiwgeTogLWhhbGYgfSxcbiAgICAgIHsgeDogaGFsZiwgeTogLWhhbGYgfSxcbiAgICAgIHsgeDogaGFsZiwgeTogaGFsZiB9LFxuICAgICAgeyB4OiAtaGFsZiwgeTogaGFsZiB9LFxuICAgIF07XG4gICAgY29uc3QgY29zID0gTWF0aC5jb3Mocm90YXRpb24pO1xuICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKHJvdGF0aW9uKTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgY29ybmVycykge1xuICAgICAgcHRzLnB1c2goeyB4OiBjeCArIGMueCAqIGNvcyAtIGMueSAqIHNpbiwgeTogY3kgKyBjLnggKiBzaW4gKyBjLnkgKiBjb3MgfSk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGNvbnN0IHNwaWtlcyA9IDU7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzcGlrZXMgKiAyOyBpKyspIHtcbiAgICAgIGNvbnN0IHJhZCA9IGkgJSAyID09PSAwID8gciAqIDEuMTUgOiByICogMC41MjtcbiAgICAgIGNvbnN0IGEgPSByb3RhdGlvbiArIChpICogTWF0aC5QSSkgLyBzcGlrZXM7XG4gICAgICBwdHMucHVzaCh7IHg6IGN4ICsgTWF0aC5jb3MoYSkgKiByYWQsIHk6IGN5ICsgTWF0aC5zaW4oYSkgKiByYWQgfSk7XG4gICAgfVxuICB9XG5cbiAgZy5iZWdpblBhdGgoKTtcbiAgZy5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICBnLmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICB9XG4gIGcuY2xvc2VQYXRoKCk7XG4gIGcuc3Ryb2tlUGF0aCgpO1xufVxuXG4vKipcbiAqIERyYXcgYSBwdXp6bGUtcGllY2UgcHJvdGVpbiBlbnp5bWUgd2l0aCBhY3RpdmUtc2l0ZSBwb2NrZXQgb24gdGhlIGxlZnQgc2lkZSxcbiAqIGhlYXQtc3RyZXNzIHdvYmJsZSwgcHVsc2luZyBkYW5nZXIgcmluZywgc3dlYXRpbmcgZHJvcHMsIGFuZCBleHByZXNzaXZlIGZhY2UuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkcmF3RW56eW1lUG9ja2V0KFxuICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gIHNsb3Q6IFNsb3REYXRhLFxuICByYWRpdXM6IG51bWJlcixcbiAgdGltZTogbnVtYmVyLFxuKTogdm9pZCB7XG4gIGlmICghc2xvdC5zaGFwZSB8fCBzbG90LnN0YXR1cyAhPT0gJ2FjdGl2ZScpIHJldHVybjtcbiAgY29uc3Qgc3BlYyA9IEVOWllNRV9TUEVDU1tzbG90LnNoYXBlXTtcblxuICAvLyBXb2JibGUgdW5kZXIgdGhlcm1hbC9wSCBzdHJlc3NcbiAgY29uc3Qgc3RyZXNzID0gc2xvdC5zdHJlc3M7XG4gIGNvbnN0IHdvYmJsZUFtcCA9IHN0cmVzcyA+IDAuMTIgPyBzdHJlc3MgKiAzLjggOiAwO1xuICBjb25zdCB3eCA9IE1hdGguc2luKHRpbWUgKiAyNCArIHNsb3Qud29iYmxlUGhhc2UpICogd29iYmxlQW1wO1xuICBjb25zdCB3eSA9IE1hdGguY29zKHRpbWUgKiAxOSArIHNsb3Qud29iYmxlUGhhc2UgKiAxLjMpICogd29iYmxlQW1wICogMC43O1xuICBjb25zdCBwdWxzZSA9IDEgKyBzbG90LmNhdGFseXplRmxhc2ggKiAwLjE2ICsgKHN0cmVzcyA+IDAuMjUgPyBNYXRoLnNpbih0aW1lICogMTggKyBzbG90LmlkKSAqIHN0cmVzcyAqIDAuMDYgOiAwKTtcblxuICBjb25zdCBjeCA9IHNsb3QueCArIHd4O1xuICBjb25zdCBjeSA9IHNsb3QueSArIHd5O1xuICBjb25zdCByID0gcmFkaXVzICogcHVsc2U7XG5cbiAgLy8gU29mdCBkcm9wIHNoYWRvd1xuICBnLmZpbGxTdHlsZSgweDA0MTgyMSwgMC40NSk7XG4gIGcuZmlsbENpcmNsZShjeCArIDIsIGN5ICsgNCwgciAqIDEuMDIpO1xuXG4gIC8vIENhdGFseXNpcyBnbG93IGhhbG9cbiAgaWYgKHNsb3QuY2F0YWx5emVGbGFzaCA+IDAuMDUpIHtcbiAgICBnLmZpbGxTdHlsZSgweGZlZjA4YSwgc2xvdC5jYXRhbHl6ZUZsYXNoICogMC40Mik7XG4gICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgciAqICgxLjIyICsgKDEgLSBzbG90LmNhdGFseXplRmxhc2gpICogMC4yNSkpO1xuICB9XG5cbiAgLy8gUHVsc2luZyByZWQgZGFuZ2VyIHJpbmcgd2hlbiBzdHJlc3NlZFxuICBpZiAoc3RyZXNzID4gMC4yKSB7XG4gICAgY29uc3QgZGFuZ2VyUHVsc2UgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRpbWUgKiAoOCArIHN0cmVzcyAqIDE0KSk7XG4gICAgZy5saW5lU3R5bGUoMy41ICsgc3RyZXNzICogMi41LCAweGVmNDQ0NCwgTWF0aC5taW4oMSwgc3RyZXNzICogMS4xNSkgKiBkYW5nZXJQdWxzZSk7XG4gICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCByICogMS4xOCk7XG4gIH1cblxuICAvLyBNYWluIGdsb3NzeSBwcm90ZWluIGJvZHkgKGJsZW5kcyB0b3dhcmQgaG90IHJlZCBpZiBoZWF2aWx5IHN0cmVzc2VkKVxuICBjb25zdCBib2R5Q29sb3IgPSBzdHJlc3MgPiAwLjU1ICYmIE1hdGguc2luKHRpbWUgKiAxNikgPiAwID8gMHhmOTczMTYgOiBzcGVjLmNvbG9yO1xuICBnLmZpbGxTdHlsZShib2R5Q29sb3IsIDEpO1xuICBnLmZpbGxDaXJjbGUoY3gsIGN5LCByKTtcblxuICAvLyBUb3AtcmlnaHQgZ2xvc3N5IGNlbC1zaGFkZWQgaGlnaGxpZ2h0XG4gIGcuZmlsbFN0eWxlKHNwZWMubGlnaHRDb2xvciwgMC40Mik7XG4gIGcuZmlsbEVsbGlwc2UoY3ggKyByICogMC4xOCwgY3kgLSByICogMC4zNCwgciAqIDAuODUsIHIgKiAwLjQyKTtcblxuICAvLyBDcmlzcCBkYXJrIG91dGVyIGJvcmRlclxuICBnLmxpbmVTdHlsZSgzLCAweDA3MjQzMCwgMC45NSk7XG4gIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgcik7XG5cbiAgLy8gQWN0aXZlLXNpdGUgcHV6emxlIHBvY2tldCBub3RjaCBjYXJ2ZWQgaW50byB0aGUgTEVGVCBzaWRlXG4gIGNvbnN0IHBvY2tldFggPSBjeCAtIHIgKiAwLjU2O1xuICBjb25zdCBwb2NrZXRZID0gY3k7XG4gIGNvbnN0IHBvY2tldFIgPSByICogMC40NDtcblxuICAvLyBEYXJrIHJlY2Vzc2VkIHBvY2tldCBpbnRlcmlvclxuICBnLmZpbGxTdHlsZSgweDA3MjYzMywgMC45Nik7XG4gIGRyYXdTaGFwZVBhdGgoZywgc2xvdC5zaGFwZSwgcG9ja2V0WCwgcG9ja2V0WSwgcG9ja2V0UiwgMCk7XG5cbiAgLy8gQnJpZ2h0IGlubmVyIHBvY2tldCByaW0gc28gdGhlIGxvY2stYW5kLWtleSBzaGFwZSByZWFkcyBpbnN0YW50bHlcbiAgZy5saW5lU3R5bGUoMi40LCBzcGVjLmxpZ2h0Q29sb3IsIDAuOTUpO1xuICBzdHJva2VTaGFwZVBhdGgoZywgc2xvdC5zaGFwZSwgcG9ja2V0WCwgcG9ja2V0WSwgcG9ja2V0UiwgMCk7XG5cbiAgLy8gRXhwcmVzc2l2ZSBmYWNlIG9uIHRoZSByaWdodCBsb2JlIG9mIHRoZSBlbnp5bWVcbiAgY29uc3QgZmFjZVggPSBjeCArIHIgKiAwLjI4O1xuICBjb25zdCBmYWNlWSA9IGN5IC0gciAqIDAuMDI7XG4gIGNvbnN0IGV5ZVNwcmVhZCA9IHIgKiAwLjI7XG4gIGNvbnN0IGV5ZVIgPSBNYXRoLm1heCgyLjMsIHIgKiAwLjA4NSk7XG5cbiAgaWYgKHNsb3QuY2F0YWx5emVGbGFzaCA+IDAuMTUpIHtcbiAgICAvLyBIYXBweSBjdXJ2ZWQgXiBeIGV5ZXNcbiAgICBnLmxpbmVTdHlsZSgyLjQsIDB4MDcyNDMwLCAxKTtcbiAgICBmb3IgKGNvbnN0IGRpciBvZiBbLTEsIDFdKSB7XG4gICAgICBjb25zdCBleCA9IGZhY2VYICsgZGlyICogZXllU3ByZWFkO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKGV4LCBmYWNlWSAtIHIgKiAwLjA1LCBleWVSICogMS4yLCBNYXRoLlBJICogMS4xNSwgTWF0aC5QSSAqIDEuODUsIGZhbHNlKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgICAvLyBCaWcgY2hlZXJmdWwgc21pbGVcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcuYXJjKGZhY2VYLCBmYWNlWSArIHIgKiAwLjEsIHIgKiAwLjE2LCAwLjE1LCBNYXRoLlBJIC0gMC4xNSwgZmFsc2UpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9IGVsc2UgaWYgKHNsb3QuY2xvZ2dlZCkge1xuICAgIC8vIEFubm95ZWQvZGl6enkgZXllcyB3aGVuIGluaGliaXRvciBjbG9ncyBhY3RpdmUgc2l0ZVxuICAgIGcubGluZVN0eWxlKDIuMywgMHgwNzI0MzAsIDEpO1xuICAgIGZvciAoY29uc3QgZGlyIG9mIFstMSwgMV0pIHtcbiAgICAgIGNvbnN0IGV4ID0gZmFjZVggKyBkaXIgKiBleWVTcHJlYWQ7XG4gICAgICBnLm1vdmVUbyhleCAtIGV5ZVIsIGZhY2VZIC0gciAqIDAuMSAtIGV5ZVIgKiAwLjUpO1xuICAgICAgZy5saW5lVG8oZXggKyBleWVSLCBmYWNlWSAtIHIgKiAwLjEgKyBleWVSICogMC41KTtcbiAgICAgIGcubW92ZVRvKGV4ICsgZXllUiwgZmFjZVkgLSByICogMC4xIC0gZXllUiAqIDAuNSk7XG4gICAgICBnLmxpbmVUbyhleCAtIGV5ZVIsIGZhY2VZIC0gciAqIDAuMSArIGV5ZVIgKiAwLjUpO1xuICAgIH1cbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAvLyBGcm93blxuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoZmFjZVgsIGZhY2VZICsgciAqIDAuMjgsIHIgKiAwLjEzLCBNYXRoLlBJICogMS4yLCBNYXRoLlBJICogMS44LCBmYWxzZSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH0gZWxzZSBpZiAoc3RyZXNzID4gMC4yNSkge1xuICAgIC8vIEFueGlvdXMgd2lkZSBleWVzICsgd29ycmllZCBicm93cyArIHdhdnkgbW91dGhcbiAgICBmb3IgKGNvbnN0IGRpciBvZiBbLTEsIDFdKSB7XG4gICAgICBjb25zdCBleCA9IGZhY2VYICsgZGlyICogZXllU3ByZWFkO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKGV4LCBmYWNlWSAtIHIgKiAwLjA4LCBleWVSICogMS40NSk7XG4gICAgICBnLmZpbGxTdHlsZSgweDA3MjQzMCwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoZXggKyBNYXRoLnNpbih0aW1lICogMjIpICogMS4yLCBmYWNlWSAtIHIgKiAwLjA4LCBleWVSICogMC43Mik7XG4gICAgICAvLyBXb3JyaWVkIGFuZ2xlZCBicm93XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweDA3MjQzMCwgMSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oZXggLSBleWVSICogMS4xLCBmYWNlWSAtIHIgKiAwLjI0IC0gZGlyICogMi41KTtcbiAgICAgIGcubGluZVRvKGV4ICsgZXllUiAqIDEuMSwgZmFjZVkgLSByICogMC4yNCArIGRpciAqIDIuNSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gICAgLy8gV2F2eSBhbnhpb3VzIG1vdXRoXG4gICAgZy5saW5lU3R5bGUoMi4yLCAweDA3MjQzMCwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBjb25zdCBteSA9IGZhY2VZICsgciAqIDAuMTg7XG4gICAgZy5tb3ZlVG8oZmFjZVggLSByICogMC4xNiwgbXkpO1xuICAgIGcubGluZVRvKGZhY2VYIC0gciAqIDAuMDUsIG15IC0gMyk7XG4gICAgZy5saW5lVG8oZmFjZVggKyByICogMC4wNSwgbXkgKyAzKTtcbiAgICBnLmxpbmVUbyhmYWNlWCArIHIgKiAwLjE2LCBteSAtIDEpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gU3dlYXRpbmcgZHJvcCBpY29uIG5lYXIgdG9wLXJpZ2h0IGZvcmVoZWFkXG4gICAgY29uc3QgZHJvcEJvYiA9ICh0aW1lICogMy41ICsgc2xvdC5pZCkgJSAxO1xuICAgIGNvbnN0IHN4ID0gY3ggKyByICogMC42NDtcbiAgICBjb25zdCBzeSA9IGN5IC0gciAqIDAuNTYgKyBkcm9wQm9iICogMTA7XG4gICAgY29uc3Qgc0FscGhhID0gMSAtIGRyb3BCb2IgKiAwLjc7XG4gICAgZy5maWxsU3R5bGUoMHgzOGJkZjgsIHNBbHBoYSk7XG4gICAgZy5maWxsQ2lyY2xlKHN4LCBzeSArIDMsIDQuMik7XG4gICAgZy5maWxsVHJpYW5nbGUoc3ggLSA0LCBzeSArIDIsIHN4ICsgNCwgc3kgKyAyLCBzeCwgc3kgLSA2KTtcbiAgICBnLmZpbGxTdHlsZSgweGUwZjJmZSwgc0FscGhhKTtcbiAgICBnLmZpbGxDaXJjbGUoc3ggLSAxLjIsIHN5ICsgMiwgMS4zKTtcbiAgfSBlbHNlIHtcbiAgICAvLyBDaGVlcmZ1bCBmb2N1c2VkIGV5ZXNcbiAgICBmb3IgKGNvbnN0IGRpciBvZiBbLTEsIDFdKSB7XG4gICAgICBjb25zdCBleCA9IGZhY2VYICsgZGlyICogZXllU3ByZWFkO1xuICAgICAgZy5maWxsU3R5bGUoMHgwNzI0MzAsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKGV4LCBmYWNlWSAtIHIgKiAwLjA4LCBleWVSKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjk1KTtcbiAgICAgIGcuZmlsbENpcmNsZShleCAtIGV5ZVIgKiAwLjMsIGZhY2VZIC0gciAqIDAuMDggLSBleWVSICogMC4zLCBleWVSICogMC4zNik7XG4gICAgfVxuICAgIC8vIEdlbnRsZSBzbWlsZVxuICAgIGcubGluZVN0eWxlKDIuMiwgMHgwNzI0MzAsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoZmFjZVgsIGZhY2VZICsgciAqIDAuMDYsIHIgKiAwLjEzLCAwLjI1LCBNYXRoLlBJIC0gMC4yNSwgZmFsc2UpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgLy8gU3RyZXNzIG1ldGVyIGFyYyBhcm91bmQgYm90dG9tIG9mIGVuenltZSBpZiBzdHJlc3NlZFxuICBpZiAoc3RyZXNzID4gMC4wNikge1xuICAgIGNvbnN0IHN0YXJ0QSA9IE1hdGguUEkgKiAwLjE4O1xuICAgIGNvbnN0IGVuZEEgPSBNYXRoLlBJICogMC44MjtcbiAgICBnLmxpbmVTdHlsZSg0LCAweDA3MWQyNiwgMC43NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYyhjeCwgY3ksIHIgKyA2LCBzdGFydEEsIGVuZEEsIGZhbHNlKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIGNvbnN0IGZpbGxDb2xvciA9IHN0cmVzcyA+IDAuNjUgPyAweGVmNDQ0NCA6IDB4ZjU5ZTBiO1xuICAgIGcubGluZVN0eWxlKDQsIGZpbGxDb2xvciwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYyhjeCwgY3ksIHIgKyA2LCBzdGFydEEsIHN0YXJ0QSArIChlbmRBIC0gc3RhcnRBKSAqIE1hdGgubWluKDEsIHN0cmVzcyksIGZhbHNlKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgfVxufVxuXG4vKipcbiAqIERyYXcgYSBzdWJzdHJhdGUsIG11dGF0aW5nIHN1YnN0cmF0ZSwgb3IgY2F0YWx5emVkIHByb2R1Y3QgbW9sZWN1bGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkcmF3TW9sZWN1bGUoXG4gIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgbW9sOiBNb2xlY3VsZURhdGEsXG4gIGJhc2VSYWRpdXM6IG51bWJlcixcbiAgdGltZTogbnVtYmVyLFxuKTogdm9pZCB7XG4gIGNvbnN0IHIgPSBiYXNlUmFkaXVzICogbW9sLnNjYWxlO1xuICBjb25zdCB4ID0gbW9sLng7XG4gIGNvbnN0IHkgPSBtb2wueTtcblxuICBpZiAobW9sLmtpbmQgPT09ICdwcm9kdWN0Jykge1xuICAgIC8vIFR3aW4gY2xlYXZlZCBnb2xkZW4tZW1lcmFsZCBwcm9kdWN0IHNwaGVyZXMgd2l0aCBzcGFya2xlIGJvbmRcbiAgICBjb25zdCBhbmdsZSA9IHRpbWUgKiAyLjUgKyBtb2wucGhhc2U7XG4gICAgY29uc3QgZHggPSBNYXRoLmNvcyhhbmdsZSkgKiByICogMC40MjtcbiAgICBjb25zdCBkeSA9IE1hdGguc2luKGFuZ2xlKSAqIHIgKiAwLjQyO1xuXG4gICAgZy5maWxsU3R5bGUoMHg2ZWU3YjcsIDAuMjggKiBtb2wuYWxwaGEpO1xuICAgIGcuZmlsbENpcmNsZSh4LCB5LCByICogMS4yNSk7XG5cbiAgICBnLmxpbmVTdHlsZSgzLjUsIDB4ZmVmMDhhLCBtb2wuYWxwaGEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oeCAtIGR4LCB5IC0gZHkpO1xuICAgIGcubGluZVRvKHggKyBkeCwgeSArIGR5KTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIGcuZmlsbFN0eWxlKDB4MTBiOTgxLCBtb2wuYWxwaGEpO1xuICAgIGcuZmlsbENpcmNsZSh4IC0gZHgsIHkgLSBkeSwgciAqIDAuNTIpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmJiZjI0LCBtb2wuYWxwaGEpO1xuICAgIGcuZmlsbENpcmNsZSh4ICsgZHgsIHkgKyBkeSwgciAqIDAuNTIpO1xuXG4gICAgZy5saW5lU3R5bGUoMiwgMHgwNjRlM2IsIG1vbC5hbHBoYSk7XG4gICAgZy5zdHJva2VDaXJjbGUoeCAtIGR4LCB5IC0gZHksIHIgKiAwLjUyKTtcbiAgICBnLnN0cm9rZUNpcmNsZSh4ICsgZHgsIHkgKyBkeSwgciAqIDAuNTIpO1xuXG4gICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOCAqIG1vbC5hbHBoYSk7XG4gICAgZy5maWxsQ2lyY2xlKHggLSBkeCAtIDIuNSwgeSAtIGR5IC0gMi41LCByICogMC4xNik7XG4gICAgZy5maWxsQ2lyY2xlKHggKyBkeCAtIDIuNSwgeSArIGR5IC0gMi41LCByICogMC4xNik7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgY29uc3Qgc3BlYyA9IEVOWllNRV9TUEVDU1ttb2wuc2hhcGVdO1xuXG4gIC8vIE11dGF0aW5nIHN1YnN0cmF0ZSBwdWxzaW5nIGF1cmEgJiBjb3VudGRvd24gYXJjXG4gIGlmIChtb2wua2luZCA9PT0gJ211dGF0aW5nJykge1xuICAgIGNvbnN0IHByb2cgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBtb2wubXV0YXRlVGltZXIgLyBNYXRoLm1heCgwLjEsIG1vbC5tdXRhdGVEdXJhdGlvbikpKTtcbiAgICBjb25zdCBwdWxzZSA9IDEuMjYgKyBNYXRoLnNpbih0aW1lICogMTIgKyBtb2wucGhhc2UpICogMC4xO1xuICAgIGNvbnN0IG5leHRTcGVjID0gRU5aWU1FX1NQRUNTW21vbC5uZXh0U2hhcGVdO1xuXG4gICAgZy5maWxsU3R5bGUobmV4dFNwZWMuY29sb3IsIDAuMjYgKiBtb2wuYWxwaGEpO1xuICAgIGcuZmlsbENpcmNsZSh4LCB5LCByICogcHVsc2UpO1xuXG4gICAgLy8gQ291bnRkb3duIGFyYyBzaG93aW5nIGltbWluZW50IG11dGF0aW9uXG4gICAgZy5saW5lU3R5bGUoMywgMHhmZWYwOGEsIDAuOTUgKiBtb2wuYWxwaGEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoeCwgeSwgciAqIDEuMjUsIC1NYXRoLlBJIC8gMiwgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiBwcm9nLCBmYWxzZSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBNaW5pIG5leHQtc2hhcGUgaW5kaWNhdG9yIGJhZGdlIGFib3ZlIG1vbGVjdWxlXG4gICAgZy5maWxsU3R5bGUoMHgwNjI0MzAsIDAuOTIgKiBtb2wuYWxwaGEpO1xuICAgIGcuZmlsbENpcmNsZSh4ICsgciAqIDAuOSwgeSAtIHIgKiAwLjksIHIgKiAwLjQ1KTtcbiAgICBnLmZpbGxTdHlsZShuZXh0U3BlYy5jb2xvciwgbW9sLmFscGhhKTtcbiAgICBkcmF3U2hhcGVQYXRoKGcsIG1vbC5uZXh0U2hhcGUsIHggKyByICogMC45LCB5IC0gciAqIDAuOSwgciAqIDAuMjgsIDApO1xuICB9XG5cbiAgLy8gU29mdCBvdXRlciBnbG93XG4gIGcuZmlsbFN0eWxlKHNwZWMubGlnaHRDb2xvciwgMC4yMiAqIG1vbC5hbHBoYSk7XG4gIGcuZmlsbENpcmNsZSh4LCB5LCByICogMS4xNSk7XG5cbiAgLy8gTWFpbiBzdWJzdHJhdGUgc2hhcGVcbiAgZy5maWxsU3R5bGUoc3BlYy5jb2xvciwgbW9sLmFscGhhKTtcbiAgZHJhd1NoYXBlUGF0aChnLCBtb2wuc2hhcGUsIHgsIHksIHIsIDApO1xuXG4gIC8vIElubmVyIGdsb3NzIGhpZ2hsaWdodFxuICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC4zOCAqIG1vbC5hbHBoYSk7XG4gIGRyYXdTaGFwZVBhdGgoZywgbW9sLnNoYXBlLCB4IC0gciAqIDAuMTIsIHkgLSByICogMC4xNCwgciAqIDAuNDgsIDApO1xuXG4gIC8vIENyaXNwIG91dGxpbmVcbiAgZy5saW5lU3R5bGUoMi41LCAweDA2MjAyYiwgMC45NSAqIG1vbC5hbHBoYSk7XG4gIHN0cm9rZVNoYXBlUGF0aChnLCBtb2wuc2hhcGUsIHgsIHksIHIsIDApO1xufVxuXG4vKipcbiAqIERyYXcgYSBtaW5pIGVuenltZSBpY29uIGZvciBwYWxldHRlIGJ1dHRvbnMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkcmF3RW56eW1lSWNvbihcbiAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICBzaGFwZTogRW56eW1lU2hhcGUsXG4gIGN4OiBudW1iZXIsXG4gIGN5OiBudW1iZXIsXG4gIHI6IG51bWJlcixcbiAgdW5sb2NrZWQ6IGJvb2xlYW4sXG4pOiB2b2lkIHtcbiAgY29uc3Qgc3BlYyA9IEVOWllNRV9TUEVDU1tzaGFwZV07XG4gIGNvbnN0IGFscGhhID0gdW5sb2NrZWQgPyAxIDogMC4zNTtcblxuICBnLmZpbGxTdHlsZShzcGVjLmNvbG9yLCBhbHBoYSk7XG4gIGcuZmlsbENpcmNsZShjeCwgY3ksIHIpO1xuICBnLmxpbmVTdHlsZSgyLjIsIDB4MDcyNDMwLCBhbHBoYSk7XG4gIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgcik7XG5cbiAgLy8gQ2FydmVkIGFjdGl2ZS1zaXRlIHBvY2tldCBvbiBsZWZ0XG4gIGcuZmlsbFN0eWxlKDB4MDcyNjMzLCBhbHBoYSk7XG4gIGRyYXdTaGFwZVBhdGgoZywgc2hhcGUsIGN4IC0gciAqIDAuNTIsIGN5LCByICogMC40NCwgMCk7XG4gIGcubGluZVN0eWxlKDEuNiwgc3BlYy5saWdodENvbG9yLCBhbHBoYSk7XG4gIHN0cm9rZVNoYXBlUGF0aChnLCBzaGFwZSwgY3ggLSByICogMC41MiwgY3ksIHIgKiAwLjQ0LCAwKTtcblxuICAvLyBDdXRlIHRpbnkgZXllXG4gIGcuZmlsbFN0eWxlKDB4MDcyNDMwLCBhbHBoYSk7XG4gIGcuZmlsbENpcmNsZShjeCArIHIgKiAwLjI4LCBjeSAtIHIgKiAwLjEyLCBNYXRoLm1heCgxLjgsIHIgKiAwLjEpKTtcbn1cblxuLyoqXG4gKiBEcmF3IHRoZSByZWFsLXRpbWUgUmVhY3Rpb24gUmF0ZSAmIEFjdGl2YXRpb24gRW5lcmd5IChFYSkgb3NjaWxsb3Njb3BlIGN1cnZlcy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGRyYXdMaXZlUmF0ZUN1cnZlcyhcbiAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgdzogbnVtYmVyLFxuICBoOiBudW1iZXIsXG4gIHRlbXA6IG51bWJlcixcbiAgcGg6IG51bWJlcixcbiAgYWN0aXZlU2hhcGU6IEVuenltZVNoYXBlLFxuICBhdmdSYXRlOiBudW1iZXIsXG4gIGNsb2dnZWRDb3VudDogbnVtYmVyLFxuKTogdm9pZCB7XG4gIC8vIFNwbGl0IGludG8gdHdvIGNyaXNwIHN1Yi1ncmFwaHMgc2lkZSBieSBzaWRlOlxuICAvLyBMZWZ0OiBSZWFjdGlvbiBSYXRlIHZzIFRlbXAvcEggY3VydmU7IFJpZ2h0OiBBY3RpdmF0aW9uIEVuZXJneSAoRWEpIGJhcnJpZXIgY3VydmVcbiAgY29uc3QgcGFkID0gODtcbiAgY29uc3QgZ2FwID0gODtcbiAgY29uc3QgZ3cgPSAodyAtIHBhZCAqIDIgLSBnYXApIC8gMjtcbiAgY29uc3QgZ2ggPSBoIC0gMjg7XG4gIGNvbnN0IGd5ID0geSArIDIyO1xuXG4gIC8vIC0tLSBMRUZUIEdSQVBIOiBSYXRlIHZzIFRlbXBlcmF0dXJlICYgcEggLS0tXG4gIGNvbnN0IGd4MSA9IHggKyBwYWQ7XG4gIGcuZmlsbFN0eWxlKDB4MDUxYTI0LCAwLjg1KTtcbiAgZy5maWxsUm91bmRlZFJlY3QoZ3gxLCBneSwgZ3csIGdoLCA2KTtcbiAgZy5saW5lU3R5bGUoMSwgMHgxZTVjNzIsIDAuNjUpO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KGd4MSwgZ3ksIGd3LCBnaCwgNik7XG5cbiAgLy8gU3VidGxlIGhvcml6b250YWwgZ3JpZCBsaW5lc1xuICBnLmxpbmVTdHlsZSgxLCAweDEzNDI1NCwgMC40NSk7XG4gIGcubGluZUJldHdlZW4oZ3gxICsgNCwgZ3kgKyBnaCAqIDAuMzMsIGd4MSArIGd3IC0gNCwgZ3kgKyBnaCAqIDAuMzMpO1xuICBnLmxpbmVCZXR3ZWVuKGd4MSArIDQsIGd5ICsgZ2ggKiAwLjY2LCBneDEgKyBndyAtIDQsIGd5ICsgZ2ggKiAwLjY2KTtcblxuICAvLyBEcmF3IFRlbXAgYmVsbCBjdXJ2ZSAoY29yYWwtYW1iZXIpIGFuZCBwSCBiZWxsIGN1cnZlIChjeWFuKVxuICBjb25zdCBzdGVwcyA9IDIyO1xuICBnLmxpbmVTdHlsZSgyLCAweGZiOTIzYywgMC45KTtcbiAgZy5iZWdpblBhdGgoKTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgIGNvbnN0IHROb3JtID0gaSAvIHN0ZXBzO1xuICAgIGNvbnN0IHRWYWwgPSBURU1QX01JTiArIHROb3JtICogKFRFTVBfTUFYIC0gVEVNUF9NSU4pO1xuICAgIGNvbnN0IGtpbiA9IGNvbXB1dGVFbnp5bWVLaW5ldGljcyhhY3RpdmVTaGFwZSwgdFZhbCwgRU5aWU1FX1NQRUNTW2FjdGl2ZVNoYXBlXS5vcHRQaCwgZmFsc2UpO1xuICAgIGNvbnN0IHB4ID0gZ3gxICsgNCArIHROb3JtICogKGd3IC0gOCk7XG4gICAgY29uc3QgcHkgPSBneSArIGdoIC0gNCAtIGtpbi50ZW1wRmFjdG9yICogKGdoIC0gMTApO1xuICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhweCwgcHkpO1xuICAgIGVsc2UgZy5saW5lVG8ocHgsIHB5KTtcbiAgfVxuICBnLnN0cm9rZVBhdGgoKTtcblxuICBnLmxpbmVTdHlsZSgyLCAweDM4YmRmOCwgMC45KTtcbiAgZy5iZWdpblBhdGgoKTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgIGNvbnN0IHBOb3JtID0gaSAvIHN0ZXBzO1xuICAgIGNvbnN0IHBWYWwgPSBQSF9NSU4gKyBwTm9ybSAqIChQSF9NQVggLSBQSF9NSU4pO1xuICAgIGNvbnN0IGtpbiA9IGNvbXB1dGVFbnp5bWVLaW5ldGljcyhhY3RpdmVTaGFwZSwgRU5aWU1FX1NQRUNTW2FjdGl2ZVNoYXBlXS5vcHRUZW1wLCBwVmFsLCBmYWxzZSk7XG4gICAgY29uc3QgcHggPSBneDEgKyA0ICsgcE5vcm0gKiAoZ3cgLSA4KTtcbiAgICBjb25zdCBweSA9IGd5ICsgZ2ggLSA0IC0ga2luLnBoRmFjdG9yICogKGdoIC0gMTApO1xuICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhweCwgcHkpO1xuICAgIGVsc2UgZy5saW5lVG8ocHgsIHB5KTtcbiAgfVxuICBnLnN0cm9rZVBhdGgoKTtcblxuICAvLyBMaXZlIFRlbXAgJiBwSCBkb3RzIG9uIHRoZWlyIGN1cnZlc1xuICBjb25zdCBjdXJLaW4gPSBjb21wdXRlRW56eW1lS2luZXRpY3MoYWN0aXZlU2hhcGUsIHRlbXAsIHBoLCBmYWxzZSk7XG4gIGNvbnN0IHREb3RYID0gZ3gxICsgNCArICgodGVtcCAtIFRFTVBfTUlOKSAvIChURU1QX01BWCAtIFRFTVBfTUlOKSkgKiAoZ3cgLSA4KTtcbiAgY29uc3QgdERvdFkgPSBneSArIGdoIC0gNCAtIGN1cktpbi50ZW1wRmFjdG9yICogKGdoIC0gMTApO1xuICBnLmZpbGxTdHlsZSgweGZiOTIzYywgMSk7XG4gIGcuZmlsbENpcmNsZSh0RG90WCwgdERvdFksIDQpO1xuICBnLmxpbmVTdHlsZSgxLjUsIDB4ZmZmZmZmLCAxKTtcbiAgZy5zdHJva2VDaXJjbGUodERvdFgsIHREb3RZLCA0KTtcblxuICBjb25zdCBwRG90WCA9IGd4MSArIDQgKyAoKHBoIC0gUEhfTUlOKSAvIChQSF9NQVggLSBQSF9NSU4pKSAqIChndyAtIDgpO1xuICBjb25zdCBwRG90WSA9IGd5ICsgZ2ggLSA0IC0gY3VyS2luLnBoRmFjdG9yICogKGdoIC0gMTApO1xuICBnLmZpbGxTdHlsZSgweDM4YmRmOCwgMSk7XG4gIGcuZmlsbENpcmNsZShwRG90WCwgcERvdFksIDQpO1xuICBnLmxpbmVTdHlsZSgxLjUsIDB4ZmZmZmZmLCAxKTtcbiAgZy5zdHJva2VDaXJjbGUocERvdFgsIHBEb3RZLCA0KTtcblxuICAvLyAtLS0gUklHSFQgR1JBUEg6IEFjdGl2YXRpb24gRW5lcmd5IChFYSkgUmVhY3Rpb24gQ29vcmRpbmF0ZSAtLS1cbiAgY29uc3QgZ3gyID0gZ3gxICsgZ3cgKyBnYXA7XG4gIGcuZmlsbFN0eWxlKDB4MDUxYTI0LCAwLjg1KTtcbiAgZy5maWxsUm91bmRlZFJlY3QoZ3gyLCBneSwgZ3csIGdoLCA2KTtcbiAgZy5saW5lU3R5bGUoMSwgMHgxZTVjNzIsIDAuNjUpO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KGd4MiwgZ3ksIGd3LCBnaCwgNik7XG5cbiAgY29uc3QgYmFzZVkgPSBneSArIGdoIC0gODtcbiAgY29uc3QgcHJvZFkgPSBneSArIGdoIC0gNDtcblxuICAvLyBVbmNhdGFseXplZCBoaWdoIEVhIGN1cnZlIChkYXNoZWQgc2VnbWVudHMpXG4gIGcubGluZVN0eWxlKDEuOCwgMHg5NGEzYjgsIDAuNTUpO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpICs9IDIpIHtcbiAgICBjb25zdCB1MCA9IGkgLyAxNjtcbiAgICBjb25zdCB1MSA9IChpICsgMS4yKSAvIDE2O1xuICAgIGNvbnN0IGV2YWxVbmNhdCA9ICh1OiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGhpbGwgPSBNYXRoLmV4cCgtTWF0aC5wb3coKHUgLSAwLjQ1KSAvIDAuMTksIDIpKSAqIChnaCAtIDE2KTtcbiAgICAgIGNvbnN0IHNsb3BlID0gdSAqIDQ7XG4gICAgICByZXR1cm4gYmFzZVkgLSBoaWxsICsgc2xvcGU7XG4gICAgfTtcbiAgICBnLmxpbmVCZXR3ZWVuKFxuICAgICAgZ3gyICsgNSArIHUwICogKGd3IC0gMTApLFxuICAgICAgZXZhbFVuY2F0KHUwKSxcbiAgICAgIGd4MiArIDUgKyB1MSAqIChndyAtIDEwKSxcbiAgICAgIGV2YWxVbmNhdCh1MSksXG4gICAgKTtcbiAgfVxuXG4gIC8vIENhdGFseXplZCBsb3dlcmVkIEVhIGN1cnZlIChicmlnaHQgZW1lcmFsZCB3aGVuIGZhc3QsIGFtYmVyL3JlZCB3aGVuIGluaGliaXRlZC9zbG93KVxuICBjb25zdCBlZmZlY3RpdmVFZmYgPSBNYXRoLm1heCgwLjEyLCBNYXRoLm1pbigxLCBhdmdSYXRlICogKGNsb2dnZWRDb3VudCA+IDAgPyAwLjY1IDogMSkpKTtcbiAgY29uc3QgZWFIZWlnaHQgPSAoZ2ggLSAxNikgKiAoMC45MiAtIGVmZmVjdGl2ZUVmZiAqIDAuNTgpO1xuICBjb25zdCBjdXJ2ZUNvbG9yID0gZWZmZWN0aXZlRWZmID4gMC42NSA/IDB4MzRkMzk5IDogZWZmZWN0aXZlRWZmID4gMC4zNSA/IDB4ZmJiZjI0IDogMHhmODcxNzE7XG5cbiAgZy5saW5lU3R5bGUoMi42LCBjdXJ2ZUNvbG9yLCAxKTtcbiAgZy5iZWdpblBhdGgoKTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMjA7IGkrKykge1xuICAgIGNvbnN0IHUgPSBpIC8gMjA7XG4gICAgY29uc3QgaGlsbCA9IE1hdGguZXhwKC1NYXRoLnBvdygodSAtIDAuNDUpIC8gMC4yLCAyKSkgKiBlYUhlaWdodDtcbiAgICBjb25zdCBzbG9wZSA9IHUgKiAocHJvZFkgLSBiYXNlWSArIDQpO1xuICAgIGNvbnN0IHB4ID0gZ3gyICsgNSArIHUgKiAoZ3cgLSAxMCk7XG4gICAgY29uc3QgcHkgPSBiYXNlWSAtIGhpbGwgKyBzbG9wZTtcbiAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8ocHgsIHB5KTtcbiAgICBlbHNlIGcubGluZVRvKHB4LCBweSk7XG4gIH1cbiAgZy5zdHJva2VQYXRoKCk7XG59XG4iLCAiZXhwb3J0IGludGVyZmFjZSBTYXZlRGF0YSB7XG4gIGhpZ2hTY29yZTogbnVtYmVyO1xuICB1bmxvY2tlZExldmVsOiBudW1iZXI7XG4gIG11dGVkOiBib29sZWFuO1xufVxuXG5jb25zdCBTQVZFX0tFWSA9ICdlbnp5bWVfbG9ja3NtaXRoX3NhdmVfdjEnO1xuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBoaWdoU2NvcmU6IDAsXG4gIHVubG9ja2VkTGV2ZWw6IDEsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbChrZXk6IHN0cmluZyk6IHN0cmluZyB8IG51bGwge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG1lbW9yeUZhbGxiYWNrLmdldChrZXkpID8/IG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbChrZXk6IHN0cmluZywgdmFsdWU6IHN0cmluZyk6IHZvaWQge1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHZhbHVlKTtcbiAgfSBjYXRjaCB7XG4gICAgbWVtb3J5RmFsbGJhY2suc2V0KGtleSwgdmFsdWUpO1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICB0cnkge1xuICAgIGxldCBwYXJzZWQ6IFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbCA9IG51bGw7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5nZXQpIHtcbiAgICAgIHBhcnNlZCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2UuZ2V0PFBhcnRpYWw8U2F2ZURhdGE+PihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcmF3ID0gcmVhZExvY2FsKFNBVkVfS0VZKTtcbiAgICAgIHBhcnNlZCA9IHJhdyA/IChKU09OLnBhcnNlKHJhdykgYXMgUGFydGlhbDxTYXZlRGF0YT4pIDogbnVsbDtcbiAgICB9XG4gICAgaWYgKCFwYXJzZWQpIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICAgIHJldHVybiB7XG4gICAgICBoaWdoU2NvcmU6IHR5cGVvZiBwYXJzZWQuaGlnaFNjb3JlID09PSAnbnVtYmVyJyA/IHBhcnNlZC5oaWdoU2NvcmUgOiAwLFxuICAgICAgdW5sb2NrZWRMZXZlbDpcbiAgICAgICAgdHlwZW9mIHBhcnNlZC51bmxvY2tlZExldmVsID09PSAnbnVtYmVyJyA/IE1hdGgubWF4KDEsIE1hdGgubWluKDUsIHBhcnNlZC51bmxvY2tlZExldmVsKSkgOiAxLFxuICAgICAgbXV0ZWQ6IEJvb2xlYW4ocGFyc2VkLm11dGVkKSxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZT8uc2V0KSB7XG4gICAgdm9pZCB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLnNldChTQVZFX0tFWSwgZGF0YSkuY2F0Y2goKCkgPT4ge30pO1xuICAgIHJldHVybjtcbiAgfVxuICB3cml0ZUxvY2FsKFNBVkVfS0VZLCBKU09OLnN0cmluZ2lmeShkYXRhKSk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ0FaLE1BQU0sV0FBTixNQUFlO0FBQUEsSUFDWixNQUEyQjtBQUFBLElBQzNCLE1BQStCO0FBQUEsSUFDL0IsUUFBUTtBQUFBLElBQ1IsV0FBVztBQUFBLElBQ1gsZ0JBQWdCO0FBQUEsSUFDaEIsaUJBQWlCO0FBQUEsSUFFekIsWUFBWSxlQUFlLE9BQU87QUFDaEMsV0FBSyxRQUFRO0FBQUEsSUFDZjtBQUFBLElBRU8sVUFBbUI7QUFDeEIsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRU8sU0FBZTtBQUNwQixVQUFJLENBQUMsS0FBSyxLQUFLO0FBQ2IsY0FBTSxXQUFXLE9BQU8sZ0JBQWlCLE9BQWtFO0FBQzNHLFlBQUksVUFBVTtBQUNaLGNBQUk7QUFDRixpQkFBSyxNQUFNLElBQUksU0FBUztBQUFBLFVBQzFCLFFBQVE7QUFDTixpQkFBSyxNQUFNO0FBQUEsVUFDYjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxLQUFLLE9BQU8sS0FBSyxJQUFJLFVBQVUsYUFBYTtBQUM5QyxhQUFLLEtBQUssSUFBSSxPQUFPLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDdkM7QUFDQSxVQUFJLENBQUMsS0FBSyxLQUFLO0FBQ2IsWUFBSTtBQUNGLGVBQUssTUFBTSxJQUFJLE1BQU0sMEJBQTBCO0FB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
