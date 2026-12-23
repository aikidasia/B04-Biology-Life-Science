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

  // ../tmp/pf-build-phaser-shim-OMYNAz/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-OMYNAz/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_FILES = {
    ui_click: "assets/audio/ui_click.wav",
    joint_click: "assets/audio/joint_click.wav",
    joint_snap: "assets/audio/joint_snap.wav",
    barbell_clank: "assets/audio/barbell_clank.wav",
    soccer_kick: "assets/audio/soccer_kick.wav",
    rung_grab: "assets/audio/rung_grab.wav",
    strain_warn: "assets/audio/strain_warn.wav",
    success_chime: "assets/audio/success_chime.wav"
  };
  var LabAudio = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    humOsc = null;
    humGain = null;
    humFilter = null;
    unlocked = false;
    muted = false;
    loadingStarted = false;
    lastPlayed = /* @__PURE__ */ new Map();
    isMuted() {
      return this.muted;
    }
    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
        }
        if (this.bgmEl && !this.muted && this.bgmEl.paused) {
          this.bgmEl.play().catch(() => {
          });
        }
        return;
      }
      this.unlocked = true;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          if (this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {
            });
          }
          this.setupTensionHum();
          this.preloadBuffers();
        }
      } catch {
      }
      try {
        this.bgmEl = new Audio("assets/audio/lab_bgm.mp3");
        this.bgmEl.loop = true;
        this.bgmEl.volume = this.muted ? 0 : 0.28;
        if (!this.muted) {
          this.bgmEl.play().catch(() => {
          });
        }
      } catch {
      }
    }
    setupTensionHum() {
      if (!this.ctx) return;
      try {
        this.humOsc = this.ctx.createOscillator();
        this.humFilter = this.ctx.createBiquadFilter();
        this.humGain = this.ctx.createGain();
        this.humOsc.type = "sawtooth";
        this.humOsc.frequency.value = 68;
        this.humFilter.type = "lowpass";
        this.humFilter.frequency.value = 210;
        this.humFilter.Q.value = 2.5;
        this.humGain.gain.value = 0;
        this.humOsc.connect(this.humFilter);
        this.humFilter.connect(this.humGain);
        this.humGain.connect(this.ctx.destination);
        this.humOsc.start();
      } catch {
      }
    }
    preloadBuffers() {
      if (this.loadingStarted || !this.ctx) return;
      this.loadingStarted = true;
      const ctx = this.ctx;
      Object.keys(SFX_FILES).forEach((key) => {
        fetch(SFX_FILES[key]).then((res) => res.ok ? res.arrayBuffer() : null).then((buf) => buf ? ctx.decodeAudioData(buf) : null).then((decoded) => {
          if (decoded) this.buffers.set(key, decoded);
        }).catch(() => {
        });
      });
    }
    setMuted(mute) {
      this.muted = mute;
      if (this.bgmEl) {
        this.bgmEl.volume = mute ? 0 : 0.28;
        if (mute) {
          this.bgmEl.pause();
        } else if (this.unlocked) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
      if (this.humGain && this.ctx) {
        this.humGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      if (!this.muted) {
        this.play("ui_click", 0.5);
      }
      return this.muted;
    }
    updateTensionHum(totalTension, strain) {
      if (!this.ctx || !this.humGain || !this.humOsc || !this.humFilter) return;
      const now = this.ctx.currentTime;
      if (this.muted || totalTension < 0.04) {
        this.humGain.gain.setTargetAtTime(0, now, 0.06);
        return;
      }
      const clampedT = Math.min(1, totalTension);
      const targetGain = 0.025 + clampedT * 0.045 + strain * 0.04;
      const targetFreq = 64 + clampedT * 62 + strain * 45;
      const targetCutoff = 180 + clampedT * 260 + strain * 400;
      this.humGain.gain.setTargetAtTime(targetGain, now, 0.05);
      this.humOsc.frequency.setTargetAtTime(targetFreq, now, 0.05);
      this.humFilter.frequency.setTargetAtTime(targetCutoff, now, 0.05);
    }
    play(key, volume = 0.8, minIntervalMs = 80) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      const nowMs = performance.now();
      const prev = this.lastPlayed.get(key) ?? 0;
      if (nowMs - prev < minIntervalMs) return;
      this.lastPlayed.set(key, nowMs);
      const buf = this.buffers.get(key);
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buf;
        gain.gain.value = Math.max(0, Math.min(1, volume));
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start();
      } catch {
      }
    }
  };

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  async function loadSavedString(key) {
    try {
      if (window.pillowfort?.storage?.get) {
        const result = await Promise.race([
          window.pillowfort.storage.get(key),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (result !== null && result !== void 0) return result;
      }
    } catch {
    }
    try {
      const val = window.localStorage?.getItem(key);
      if (val !== null) return val;
    } catch {
    }
    return memoryStore.get(key) ?? null;
  }
  async function saveString(key, value) {
    memoryStore.set(key, value);
    try {
      if (window.pillowfort?.storage?.set) {
        await Promise.race([
          window.pillowfort.storage.set(key, value),
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
        return;
      }
    } catch {
    }
    try {
      window.localStorage?.setItem(key, value);
    } catch {
    }
  }
  function vibratePulse(ms = 15) {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(ms);
      }
    } catch {
    }
  }

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/sim/biomechanics.ts
  var LADDER_X = 68;
  var LADDER_RUNGS_Y = [155, 95, 35, -25, -85, -145];
  var GROUND_Y = 190;
  var GOAL_X = 285;
  var GOAL_TOP_Y = 22;
  var BALL_RADIUS = 22;
  function makeMuscle(name, role) {
    return {
      name,
      role,
      activation: 0,
      input: false,
      fatigue: 0,
      loadPulse: 0
    };
  }
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  var BiomechanicalSim = class {
    challenge = "weight";
    mode = "manual";
    score = 0;
    completed = {
      weight: false,
      soccer: false,
      ladder: false
    };
    time = 0;
    demoMode = true;
    // Active on title screen for live animated flexing
    pair0;
    pair1;
    weight = {
      weightKg: 45,
      barbellSway: 0,
      barbellSwayVel: 0,
      prevHandX: 0,
      prevHandY: 0,
      holdProgress: 0,
      repsCompleted: 0,
      barbellDropped: false,
      droppedY: 0,
      droppedVelY: 0,
      inTargetZone: false
    };
    soccer = {
      ballX: -135,
      ballY: GROUND_Y - BALL_RADIUS,
      ballVx: 0,
      ballVy: 0,
      ballSpin: 0,
      ballAngle: 0,
      kicked: false,
      scored: false,
      goalsScored: 0,
      netRipple: 0,
      shotSpeedMps: 0,
      resetTimer: 0,
      prevFootX: -200,
      prevFootY: 160
    };
    ladder = {
      bodyY: 0,
      bodyVy: 0,
      handLatchedRung: 2,
      footLatchedRung: 0,
      highestRung: 0,
      climbsCompleted: 0,
      prevHandY: 35,
      prevFootY: 155,
      lastGrabbedRung: -1
    };
    // Programmable 4-step sequence
    sequence = [];
    seqRunning = false;
    seqStepIndex = 0;
    seqStepTimer = 0;
    banner = { text: "", tone: "info", timer: 0 };
    events = [];
    constructor() {
      this.setupChallenge("weight");
    }
    setBanner(text, tone, duration = 2.2) {
      this.banner = { text, tone, timer: duration };
    }
    pushEvent(ev) {
      this.events.push(ev);
    }
    drainEvents() {
      if (this.events.length === 0) return [];
      const out = this.events;
      this.events = [];
      return out;
    }
    getOptimalPreset(id) {
      if (id === "weight") {
        return [
          { pair0: "flex", pair1: "flex", duration: 0.9 },
          { pair0: "flex", pair1: "flex", duration: 0.9 },
          { pair0: "flex", pair1: "off", duration: 0.9 },
          { pair0: "ext", pair1: "ext", duration: 0.8 }
        ];
      }
      if (id === "soccer") {
        return [
          { pair0: "ext", pair1: "ext", duration: 0.65 },
          { pair0: "flex", pair1: "ext", duration: 0.35 },
          { pair0: "flex", pair1: "flex", duration: 0.55 },
          { pair0: "off", pair1: "off", duration: 0.8 }
        ];
      }
      return [
        { pair0: "ext", pair1: "ext", duration: 0.75 },
        { pair0: "flex", pair1: "flex", duration: 0.85 },
        { pair0: "ext", pair1: "ext", duration: 0.75 },
        { pair0: "flex", pair1: "flex", duration: 0.85 }
      ];
    }
    getConflictPreset() {
      return [
        { pair0: "both", pair1: "both", duration: 1 },
        { pair0: "both", pair1: "off", duration: 0.9 },
        { pair0: "off", pair1: "off", duration: 0.7 },
        { pair0: "flex", pair1: "ext", duration: 0.6 }
      ];
    }
    setupChallenge(id) {
      this.challenge = id;
      this.seqRunning = false;
      this.seqStepIndex = 0;
      this.seqStepTimer = 0;
      this.sequence = this.getOptimalPreset(id);
      if (id === "weight") {
        this.pair0 = {
          id: "elbow",
          label: "ELBOW HINGE",
          angle: 0.35,
          omega: 0,
          minAngle: 0.06,
          maxAngle: 2.38,
          restAngle: 0.32,
          flexDir: 1,
          strength: 12.5,
          flexor: makeMuscle("BICEPS", "FLEXOR (CURL UP)"),
          extensor: makeMuscle("TRICEPS", "EXTENSOR (STRAIGHTEN)"),
          stress: 0,
          coContraction: 0,
          coContractTimer: 0,
          vibrationStrain: 0,
          floppyTimer: 0,
          snapped: false,
          snapTimer: 0,
          dislocationX: 0,
          dislocationY: 0,
          prevActivationSum: 0
        };
        this.pair1 = {
          id: "shoulder",
          label: "SHOULDER JOINT",
          angle: 0.25,
          omega: 0,
          minAngle: -0.35,
          maxAngle: 1.55,
          restAngle: 0.22,
          flexDir: 1,
          strength: 11.5,
          flexor: makeMuscle("DELTOID", "FLEXOR (RAISE ARM)"),
          extensor: makeMuscle("LATISSIMUS", "EXTENSOR (LOWER ARM)"),
          stress: 0,
          coContraction: 0,
          coContractTimer: 0,
          vibrationStrain: 0,
          floppyTimer: 0,
          snapped: false,
          snapTimer: 0,
          dislocationX: 0,
          dislocationY: 0,
          prevActivationSum: 0
        };
        const g = this.getGeometry();
        this.weight.barbellSway = 0;
        this.weight.barbellSwayVel = 0;
        this.weight.prevHandX = g.tipX;
        this.weight.prevHandY = g.tipY;
        this.weight.holdProgress = 0;
        this.weight.barbellDropped = false;
        this.weight.droppedY = g.tipY;
        this.weight.droppedVelY = 0;
        this.weight.inTargetZone = false;
      } else if (id === "soccer") {
        this.pair0 = {
          id: "hip",
          label: "HIP JOINT",
          angle: -0.12,
          omega: 0,
          minAngle: -0.95,
          maxAngle: 1.25,
          restAngle: -0.12,
          flexDir: 1,
          strength: 16,
          flexor: makeMuscle("ILIOPSOAS", "FLEXOR (SWING FWD)"),
          extensor: makeMuscle("GLUTEUS", "EXTENSOR (WIND BACK)"),
          stress: 0,
          coContraction: 0,
          coContractTimer: 0,
          vibrationStrain: 0,
          floppyTimer: 0,
          snapped: false,
          snapTimer: 0,
          dislocationX: 0,
          dislocationY: 0,
          prevActivationSum: 0
        };
        this.pair1 = {
          id: "knee",
          label: "KNEE HINGE",
          angle: -0.28,
          omega: 0,
          minAngle: -2.05,
          maxAngle: 0.08,
          restAngle: -0.25,
          flexDir: 1,
          strength: 17.5,
          flexor: makeMuscle("QUADRICEPS", "EXTENSOR (KICK FWD)"),
          extensor: makeMuscle("HAMSTRINGS", "FLEXOR (BEND BACK)"),
          stress: 0,
          coContraction: 0,
          coContractTimer: 0,
          vibrationStrain: 0,
          floppyTimer: 0,
          snapped: false,
          snapTimer: 0,
          dislocationX: 0,
          dislocationY: 0,
          prevActivationSum: 0
        };
        this.resetSoccerBall();
      } else {
        this.pair0 = {
          id: "arm_climb",
          label: "ARM (ELBOW)",
          angle: 1.15,
          omega: 0,
          minAngle: 0.35,
          maxAngle: 2.25,
          restAngle: 1.1,
          flexDir: -1,
          // Biceps flex pulls hand DOWN relative to shoulder (lifting body up when latched!)
          strength: 13,
          flexor: makeMuscle("BICEPS", "PULL BODY UP"),
          extensor: makeMuscle("TRICEPS", "REACH NEXT RUNG"),
          stress: 0,
          coContraction: 0,
          coContractTimer: 0,
          vibrationStrain: 0,
          floppyTimer: 0,
          snapped: false,
          snapTimer: 0,
          dislocationX: 0,
          dislocationY: 0,
          prevActivationSum: 0
        };
        this.pair1 = {
          id: "leg_climb",
          label: "LEG (KNEE)",
          angle: 1.05,
          omega: 0,
          minAngle: 0.3,
          maxAngle: 2.15,
          restAngle: 1,
          flexDir: -1,
          // Quads push foot DOWN relative to hip (lifting body up when latched!)
          strength: 13.5,
          flexor: makeMuscle("QUADRICEPS", "PUSH BODY UP"),
          extensor: makeMuscle("HAMSTRINGS", "TUCK FOOT UP"),
          stress: 0,
          coContraction: 0,
          coContractTimer: 0,
          vibrationStrain: 0,
          floppyTimer: 0,
          snapped: false,
          snapTimer: 0,
          dislocationX: 0,
          dislocationY: 0,
          prevActivationSum: 0
        };
        this.ladder.bodyY = 0;
        this.ladder.bodyVy = 0;
        this.ladder.handLatchedRung = 2;
        this.ladder.footLatchedRung = 0;
        this.ladder.highestRung = 0;
        this.ladder.lastGrabbedRung = 2;
        const g = this.getGeometry();
        this.ladder.prevHandY = g.tipY;
        this.ladder.prevFootY = g.footY ?? 155;
      }
    }
    resetSoccerBall() {
      this.soccer.ballX = -142;
      this.soccer.ballY = GROUND_Y - BALL_RADIUS;
      this.soccer.ballVx = 0;
      this.soccer.ballVy = 0;
      this.soccer.ballSpin = 0;
      this.soccer.ballAngle = 0;
      this.soccer.kicked = false;
      this.soccer.scored = false;
      this.soccer.resetTimer = 0;
      const g = this.getGeometry();
      this.soccer.prevFootX = g.tipX;
      this.soccer.prevFootY = g.tipY;
    }
    setWeightKg(kg) {
      this.weight.weightKg = kg;
      this.weight.holdProgress = 0;
      this.weight.barbellDropped = false;
      this.pushEvent({ type: "barbell_clank" });
    }
    setManualInput(pairIdx, which, pressed) {
      const pair = pairIdx === 0 ? this.pair0 : this.pair1;
      if (which === "flex") pair.flexor.input = pressed;
      else pair.extensor.input = pressed;
    }
    clearInputs() {
      this.pair0.flexor.input = false;
      this.pair0.extensor.input = false;
      this.pair1.flexor.input = false;
      this.pair1.extensor.input = false;
    }
    startSequence() {
      this.seqRunning = true;
      this.seqStepIndex = 0;
      this.seqStepTimer = 0;
      if (this.challenge === "soccer" && this.soccer.kicked) {
        this.resetSoccerBall();
      }
      if (this.challenge === "weight" && this.weight.barbellDropped) {
        this.weight.barbellDropped = false;
      }
    }
    stopSequence() {
      this.seqRunning = false;
      this.clearInputs();
    }
    getGeometry() {
      if (this.challenge === "weight") {
        const originX2 = -150;
        const originY2 = -62;
        const L1 = 112;
        const L2 = 112;
        const a1 = this.pair1.angle;
        const a2 = a1 + this.pair0.angle;
        const jointX = originX2 + Math.sin(a1) * L1 + this.pair1.dislocationX;
        const jointY = originY2 + Math.cos(a1) * L1 + this.pair1.dislocationY;
        const tipX = jointX + Math.sin(a2) * L2 + this.pair0.dislocationX;
        const tipY = jointY + Math.cos(a2) * L2 + this.pair0.dislocationY;
        return { originX: originX2, originY: originY2, jointX, jointY, tipX, tipY, seg1Angle: a1, seg2Angle: a2 };
      }
      if (this.challenge === "soccer") {
        const originX2 = -235;
        const originY2 = -68;
        const L1 = 128;
        const L2 = 128;
        const a1 = this.pair0.angle;
        const a2 = a1 + this.pair1.angle;
        const jointX = originX2 + Math.sin(a1) * L1 + this.pair0.dislocationX;
        const jointY = originY2 + Math.cos(a1) * L1 + this.pair0.dislocationY;
        const tipX = jointX + Math.sin(a2) * L2 + this.pair1.dislocationX;
        const tipY = jointY + Math.cos(a2) * L2 + this.pair1.dislocationY;
        return { originX: originX2, originY: originY2, jointX, jointY, tipX, tipY, seg1Angle: a1, seg2Angle: a2 };
      }
      const torsoX = -78;
      const torsoCenterY = 85 - this.ladder.bodyY;
      const originX = torsoX + 12;
      const originY = torsoCenterY - 42;
      const armReachY = originY + 12 - (this.pair0.angle - 0.35) * 68;
      const handX = LADDER_X - 4 + this.pair0.dislocationX;
      const handY = armReachY + this.pair0.dislocationY;
      const elbowX = (originX + handX) * 0.5 - 26;
      const elbowY = (originY + handY) * 0.5 + 24;
      const hipX = torsoX + 8;
      const hipY = torsoCenterY + 34;
      const footReachY = hipY + 95 - (this.pair1.angle - 0.3) * 62;
      const footX = LADDER_X - 4 + this.pair1.dislocationX;
      const footY = footReachY + this.pair1.dislocationY;
      const kneeX = (hipX + footX) * 0.5 + 32;
      const kneeY = (hipY + footY) * 0.5 - 12;
      return {
        originX,
        originY,
        jointX: elbowX,
        jointY: elbowY,
        tipX: handX,
        tipY: handY,
        seg1Angle: Math.atan2(elbowY - originY, elbowX - originX),
        seg2Angle: Math.atan2(handY - elbowY, handX - elbowX),
        hipX,
        hipY,
        kneeX,
        kneeY,
        footX,
        footY
      };
    }
    step(dt) {
      const safeDt = clamp(dt, 1e-3, 0.05);
      this.time += safeDt;
      if (this.banner.timer > 0) {
        this.banner.timer = Math.max(0, this.banner.timer - safeDt);
      }
      if (this.demoMode) {
        const cycle = Math.sin(this.time * 1.45);
        this.pair0.flexor.input = cycle > 0.15;
        this.pair0.extensor.input = cycle < -0.25;
        this.pair1.flexor.input = Math.sin(this.time * 0.9) > 0.3;
        this.pair1.extensor.input = false;
      } else if (this.mode === "sequence" && this.seqRunning) {
        this.stepSequencer(safeDt);
      }
      const loadFactor = this.getLoadFactor();
      this.stepJointPair(this.pair0, safeDt, loadFactor.p0Gravity, loadFactor.p0Load);
      this.stepJointPair(this.pair1, safeDt, loadFactor.p1Gravity, loadFactor.p1Load);
      if (this.challenge === "weight") {
        this.stepWeightChallenge(safeDt);
      } else if (this.challenge === "soccer") {
        this.stepSoccerChallenge(safeDt);
      } else {
        this.stepLadderChallenge(safeDt);
      }
    }
    stepSequencer(dt) {
      if (this.sequence.length === 0) {
        this.seqRunning = false;
        return;
      }
      const step = this.sequence[this.seqStepIndex];
      this.applyPairAction(this.pair0, step.pair0);
      this.applyPairAction(this.pair1, step.pair1);
      this.seqStepTimer += dt;
      if (this.seqStepTimer >= step.duration) {
        this.seqStepTimer -= step.duration;
        this.seqStepIndex += 1;
        if (this.seqStepIndex >= this.sequence.length) {
          if (this.challenge === "ladder" && this.ladder.bodyY < 250) {
            this.seqStepIndex = 0;
          } else {
            this.seqRunning = false;
            this.seqStepIndex = 0;
            this.clearInputs();
          }
        }
      }
    }
    applyPairAction(pair, action) {
      pair.flexor.input = action === "flex" || action === "both";
      pair.extensor.input = action === "ext" || action === "both";
    }
    getLoadFactor() {
      if (this.challenge === "weight") {
        const massRatio = this.weight.barbellDropped ? 0.15 : this.weight.weightKg / 45;
        const a1 = this.pair1.angle;
        const a2 = a1 + this.pair0.angle;
        const p0Gravity = -Math.sin(a2) * (3.6 * massRatio + 1);
        const p1Gravity = -Math.sin(a1) * (2.6 * massRatio + 1.2) - Math.sin(a2) * (2.2 * massRatio);
        return {
          p0Gravity,
          p1Gravity,
          p0Load: massRatio,
          p1Load: massRatio * 0.85
        };
      }
      if (this.challenge === "soccer") {
        const a1 = this.pair0.angle;
        const a2 = a1 + this.pair1.angle;
        return {
          p0Gravity: -Math.sin(a1) * 3.8,
          p1Gravity: -Math.sin(a2) * 3.2,
          p0Load: 0.7,
          p1Load: 0.75
        };
      }
      return {
        p0Gravity: -0.4,
        p1Gravity: -0.4,
        p0Load: 0.9,
        p1Load: 0.9
      };
    }
    stepJointPair(pair, dt, gravityTorque, loadScale) {
      if (pair.snapped) {
        pair.snapTimer -= dt;
        pair.flexor.activation = Math.max(0, pair.flexor.activation - dt * 3.5);
        pair.extensor.activation = Math.max(0, pair.extensor.activation - dt * 3.5);
        pair.omega += (gravityTorque * 1.4 - pair.omega * 2.5) * dt;
        pair.angle = clamp(pair.angle + pair.omega * dt, pair.minAngle - 0.12, pair.maxAngle + 0.12);
        if (pair.snapTimer <= 0) {
          pair.snapped = false;
          pair.stress = 0;
          pair.dislocationX = 0;
          pair.dislocationY = 0;
          pair.angle = clamp(pair.angle, pair.minAngle, pair.maxAngle);
          this.setBanner(`${pair.label} REPAIRED \u2014 RESUME TESTING`, "info", 1.5);
        }
        return;
      }
      if (pair.floppyTimer > 0) {
        pair.floppyTimer = Math.max(0, pair.floppyTimer - dt);
      }
      const rampUp = 2.6;
      const rampDown = 2.9;
      const updateMuscle = (m) => {
        const target = pair.floppyTimer > 0 ? 0 : m.input ? 1 : 0;
        if (target > m.activation) {
          m.activation = Math.min(1, m.activation + rampUp * dt);
        } else {
          m.activation = Math.max(0, m.activation - rampDown * dt);
        }
        if (m.activation > 0.45) {
          const rate = (0.095 + loadScale * 0.085) * (m.activation - 0.35);
          m.fatigue = Math.min(1, m.fatigue + rate * dt);
        } else {
          m.fatigue = Math.max(0, m.fatigue - 0.18 * dt);
        }
        const loadIntensity = m.activation * (0.65 + loadScale * 0.45);
        m.loadPulse = clamp((loadIntensity - 0.68) / 0.35, 0, 1);
      };
      updateMuscle(pair.flexor);
      updateMuscle(pair.extensor);
      const maxFatigue = Math.max(pair.flexor.fatigue, pair.extensor.fatigue);
      if (!this.demoMode && maxFatigue > 0.72 && this.banner.timer <= 0.1) {
        this.setBanner(`DANGEROUS FATIGUE (${pair.label}) \u2014 RELAX TO RECOVER`, "fatigue", 1.6);
        this.pushEvent({ type: "fatigue_warn" });
      }
      pair.coContraction = Math.min(pair.flexor.activation, pair.extensor.activation);
      if (pair.coContraction > 0.3) {
        pair.vibrationStrain = clamp((pair.coContraction - 0.25) / 0.55, 0, 1);
        pair.coContractTimer += dt;
        pair.flexor.fatigue = Math.min(1, pair.flexor.fatigue + 0.24 * pair.coContraction * dt);
        pair.extensor.fatigue = Math.min(1, pair.extensor.fatigue + 0.24 * pair.coContraction * dt);
        pair.stress = Math.min(1, pair.stress + 0.32 * pair.coContraction * dt);
        if (!this.demoMode && pair.coContractTimer > 0.18 && this.banner.timer <= 0.2) {
          this.setBanner(`VIBRATION STRAIN! Opposing muscles are pulling against each other!`, "warning", 1.4);
          this.pushEvent({ type: "vibration_strain" });
        }
        if (!this.demoMode && pair.coContractTimer > 0.72) {
          pair.floppyTimer = 1.35;
          pair.coContractTimer = 0;
          pair.vibrationStrain = 0;
          this.setBanner(`FLOPPY DROP! Opposing tension canceled out \u2014 muscles gave way!`, "danger", 2.2);
          this.pushEvent({ type: "floppy_drop" });
          if (this.challenge === "weight" && !this.weight.barbellDropped) {
            this.dropBarbell();
          }
        }
      } else {
        pair.vibrationStrain = Math.max(0, pair.vibrationStrain - dt * 3.5);
        pair.coContractTimer = Math.max(0, pair.coContractTimer - dt * 2);
      }
      const flexFatigueMult = 1 - pair.flexor.fatigue * 0.48;
      const extFatigueMult = 1 - pair.extensor.fatigue * 0.48;
      const flexTorque = pair.flexor.activation * pair.strength * flexFatigueMult * pair.flexDir;
      const extTorque = -pair.extensor.activation * pair.strength * extFatigueMult * pair.flexDir;
      const damping = 3.2 + pair.coContraction * 10;
      const netTorque = pair.floppyTimer > 0 ? gravityTorque * 1.35 : flexTorque + extTorque + gravityTorque;
      pair.omega += (netTorque - pair.omega * damping) * dt;
      pair.angle += pair.omega * dt;
      const actSum = pair.flexor.activation + pair.extensor.activation;
      const spike = Math.abs(actSum - pair.prevActivationSum) / dt;
      pair.prevActivationSum = actSum;
      if (!this.demoMode && loadScale > 1.25 && spike > 2.2) {
        pair.stress = Math.min(1, pair.stress + (spike - 2) * 0.12 * loadScale * dt);
      }
      let hittingLimit = false;
      if (pair.angle < pair.minAngle) {
        pair.angle = pair.minAngle;
        if (pair.omega < -0.5) hittingLimit = true;
        pair.omega = Math.max(0, pair.omega * -0.15);
      } else if (pair.angle > pair.maxAngle) {
        pair.angle = pair.maxAngle;
        if (pair.omega > 0.5) hittingLimit = true;
        pair.omega = Math.min(0, pair.omega * -0.15);
      }
      const pushingIntoMin = pair.angle <= pair.minAngle + 0.03 && (pair.flexDir < 0 && pair.flexor.activation > 0.72 || pair.flexDir > 0 && pair.extensor.activation > 0.72);
      const pushingIntoMax = pair.angle >= pair.maxAngle - 0.03 && (pair.flexDir > 0 && pair.flexor.activation > 0.72 || pair.flexDir < 0 && pair.extensor.activation > 0.72);
      if (!this.demoMode && (pushingIntoMin || pushingIntoMax || hittingLimit)) {
        pair.stress = Math.min(1, pair.stress + (0.55 + loadScale * 0.35) * dt);
        if (pair.stress > 0.5 && this.banner.timer <= 0.15) {
          this.setBanner(`OVER-CONTRACTION WARNING (${pair.label}) \u2014 JOINT AT LIMIT!`, "warning", 1.2);
        }
      } else if (pair.coContraction <= 0.3) {
        pair.stress = Math.max(0, pair.stress - 0.38 * dt);
      }
      if (!this.demoMode && pair.stress >= 0.99) {
        pair.snapped = true;
        pair.snapTimer = 1.9;
        pair.dislocationX = (Math.random() > 0.5 ? 1 : -1) * 14;
        pair.dislocationY = 12;
        pair.omega = -pair.omega * 0.6;
        this.setBanner(`JOINT SNAP! ${pair.label} overloaded \u2014 repairing ligament...`, "danger", 2);
        this.pushEvent({ type: "joint_snap" });
        if (this.challenge === "weight" && !this.weight.barbellDropped) {
          this.dropBarbell();
        }
      }
    }
    dropBarbell() {
      const g = this.getGeometry();
      this.weight.barbellDropped = true;
      this.weight.droppedY = g.tipY;
      this.weight.droppedVelY = 40;
      this.weight.holdProgress = 0;
    }
    stepWeightChallenge(dt) {
      const g = this.getGeometry();
      const vx = (g.tipX - this.weight.prevHandX) / dt;
      const vy = (g.tipY - this.weight.prevHandY) / dt;
      this.weight.prevHandX = g.tipX;
      this.weight.prevHandY = g.tipY;
      const swayDrive = clamp(-vx * 42e-4 - vy * 12e-4, -14, 14);
      const massInertia = this.weight.weightKg / 45;
      this.weight.barbellSwayVel += (swayDrive - this.weight.barbellSway * (14 / Math.sqrt(massInertia)) - this.weight.barbellSwayVel * 2.6) * dt;
      this.weight.barbellSway = clamp(this.weight.barbellSway + this.weight.barbellSwayVel * dt, -0.78, 0.78);
      if (!this.demoMode && !this.weight.barbellDropped && this.weight.weightKg >= 80 && Math.abs(this.weight.barbellSway) > 0.52) {
        this.pair0.stress = Math.min(1, this.pair0.stress + 0.65 * dt);
      }
      if (!this.demoMode && !this.weight.barbellDropped && g.tipY < -10 && this.pair0.flexor.activation < 0.08 && this.pair0.extensor.activation < 0.08 && this.pair0.omega < -1.8) {
        this.pair0.floppyTimer = 0.9;
        this.setBanner(`FLOPPY DROP! Released biceps tension under ${this.weight.weightKg} kg load!`, "warning", 1.8);
        this.pushEvent({ type: "floppy_drop" });
      }
      if (this.weight.barbellDropped) {
        this.weight.droppedVelY += 720 * dt;
        this.weight.droppedY += this.weight.droppedVelY * dt;
        if (this.weight.droppedY >= GROUND_Y - 34) {
          this.weight.droppedY = GROUND_Y - 34;
          if (Math.abs(this.weight.droppedVelY) > 120) {
            this.pushEvent({ type: "barbell_clank" });
          }
          this.weight.droppedVelY = -this.weight.droppedVelY * 0.28;
          if (Math.abs(this.weight.droppedVelY) < 25) {
            this.weight.droppedVelY = 0;
          }
        }
        if (!this.pair0.snapped && !this.pair1.snapped && this.pair0.floppyTimer <= 0 && g.tipY > 40) {
          this.weight.barbellDropped = false;
          this.pushEvent({ type: "joint_click" });
        }
        return;
      }
      const inZone = g.tipY <= -92 && !this.pair0.snapped && !this.pair1.snapped;
      this.weight.inTargetZone = inZone;
      if (!this.demoMode && inZone) {
        this.weight.holdProgress = Math.min(1, this.weight.holdProgress + dt / 1.15);
        if (this.weight.holdProgress >= 1) {
          this.weight.holdProgress = 0;
          this.weight.repsCompleted += 1;
          const pts = this.weight.weightKg === 20 ? 100 : this.weight.weightKg === 45 ? 200 : 350;
          this.score += pts;
          this.completed.weight = true;
          this.setBanner(`LIFT COMPLETE! +${pts} PTS (${this.weight.weightKg} kg controlled lift)`, "success", 2.4);
          this.pushEvent({ type: "challenge_complete", x: g.tipX, y: g.tipY });
          this.pair0.flexor.activation *= 0.4;
        }
      } else {
        this.weight.holdProgress = Math.max(0, this.weight.holdProgress - dt * 0.55);
      }
    }
    stepSoccerChallenge(dt) {
      const g = this.getGeometry();
      const footVx = (g.tipX - this.soccer.prevFootX) / dt;
      const footVy = (g.tipY - this.soccer.prevFootY) / dt;
      this.soccer.prevFootX = g.tipX;
      this.soccer.prevFootY = g.tipY;
      if (this.soccer.netRipple > 0) {
        this.soccer.netRipple = Math.max(0, this.soccer.netRipple - dt * 2.2);
      }
      if (!this.soccer.kicked && !this.pair0.snapped && !this.pair1.snapped) {
        const dx = this.soccer.ballX - g.tipX;
        const dy = this.soccer.ballY - g.tipY;
        const dist = Math.hypot(dx, dy);
        if (dist < BALL_RADIUS + 26 && footVx > 75) {
          this.soccer.kicked = true;
          const power = clamp(footVx * 1.48, 220, 760);
          this.soccer.ballVx = power;
          this.soccer.ballVy = clamp(footVy * 0.65 - power * 0.42, -460, -140);
          this.soccer.ballSpin = power * 0.025;
          this.soccer.shotSpeedMps = Math.round(power / 24 * 10) / 10;
          this.pushEvent({ type: "soccer_kick", x: this.soccer.ballX, y: this.soccer.ballY });
          this.setBanner(`BALL STRUCK! Launch speed: ${this.soccer.shotSpeedMps} m/s`, "info", 1.6);
        }
      }
      if (this.soccer.kicked) {
        this.soccer.ballVy += 640 * dt;
        this.soccer.ballVx *= 1 - 0.14 * dt;
        this.soccer.ballX += this.soccer.ballVx * dt;
        this.soccer.ballY += this.soccer.ballVy * dt;
        this.soccer.ballAngle += this.soccer.ballSpin * dt;
        if (this.soccer.ballY > GROUND_Y - BALL_RADIUS) {
          this.soccer.ballY = GROUND_Y - BALL_RADIUS;
          if (Math.abs(this.soccer.ballVy) > 90) {
            this.pushEvent({ type: "soccer_kick", x: this.soccer.ballX, y: this.soccer.ballY });
          }
          this.soccer.ballVy = -this.soccer.ballVy * 0.56;
          this.soccer.ballVx *= 0.84;
          this.soccer.ballSpin *= 0.8;
        }
        if (!this.soccer.scored && this.soccer.ballX >= GOAL_X + 12 && this.soccer.ballY >= GOAL_TOP_Y + 8 && this.soccer.ballY <= GROUND_Y) {
          this.soccer.scored = true;
          this.soccer.goalsScored += 1;
          this.soccer.netRipple = 1;
          this.soccer.ballVx *= 0.25;
          this.soccer.ballVy *= 0.35;
          const pts = Math.min(300, Math.round(150 + this.soccer.shotSpeedMps * 4));
          this.score += pts;
          this.completed.soccer = true;
          this.setBanner(`GOAL SCORED! +${pts} PTS (${this.soccer.shotSpeedMps} m/s strike)`, "success", 2.6);
          this.pushEvent({ type: "goal_scored", x: this.soccer.ballX, y: this.soccer.ballY });
        }
        if (this.soccer.scored && this.soccer.ballX > GOAL_X + 82) {
          this.soccer.ballX = GOAL_X + 82;
          this.soccer.ballVx *= -0.2;
        }
        if (!this.soccer.scored && Math.abs(this.soccer.ballX - GOAL_X) < 16 && Math.abs(this.soccer.ballY - GOAL_TOP_Y) < 18) {
          this.soccer.ballVx = -Math.abs(this.soccer.ballVx) * 0.5;
          this.soccer.ballVy = -Math.abs(this.soccer.ballVy) * 0.5;
          this.pushEvent({ type: "barbell_clank" });
        }
        if (this.soccer.scored || this.soccer.ballX > 460 || Math.abs(this.soccer.ballVx) < 18 && this.soccer.ballY >= GROUND_Y - BALL_RADIUS - 2) {
          this.soccer.resetTimer += dt;
          if (this.soccer.resetTimer > 2.2) {
            this.resetSoccerBall();
          }
        }
      }
    }
    stepLadderChallenge(dt) {
      const g = this.getGeometry();
      const handY = g.tipY;
      const footY = g.footY ?? 155;
      const handDeltaY = handY - this.ladder.prevHandY;
      const footDeltaY = footY - this.ladder.prevFootY;
      this.ladder.prevHandY = handY;
      this.ladder.prevFootY = footY;
      const findNearestRung = (y) => {
        let best = -1;
        let bestDist = 28;
        for (let i = 0; i < LADDER_RUNGS_Y.length; i++) {
          const d = Math.abs(y - LADDER_RUNGS_Y[i]);
          if (d < bestDist) {
            bestDist = d;
            best = i;
          }
        }
        return best;
      };
      const nearHand = findNearestRung(handY);
      const nearFoot = findNearestRung(footY);
      if (this.pair0.extensor.activation > 0.35) {
        if (nearHand > this.ladder.handLatchedRung) {
          this.ladder.handLatchedRung = nearHand;
          if (nearHand !== this.ladder.lastGrabbedRung) {
            this.ladder.lastGrabbedRung = nearHand;
            this.pushEvent({ type: "rung_grab", x: LADDER_X, y: LADDER_RUNGS_Y[nearHand] });
          }
        }
      } else if (nearHand >= 0 && this.pair0.flexor.activation > 0.2) {
        if (this.ladder.handLatchedRung !== nearHand) {
          this.ladder.handLatchedRung = nearHand;
          this.pushEvent({ type: "rung_grab", x: LADDER_X, y: LADDER_RUNGS_Y[nearHand] });
        }
      }
      if (this.pair1.extensor.activation > 0.35) {
        if (nearFoot > this.ladder.footLatchedRung) {
          this.ladder.footLatchedRung = nearFoot;
          this.pushEvent({ type: "rung_grab", x: LADDER_X, y: LADDER_RUNGS_Y[nearFoot] });
        }
      } else if (nearFoot >= 0 && this.pair1.flexor.activation > 0.2) {
        this.ladder.footLatchedRung = nearFoot;
      }
      let climbLift = 0;
      if (!this.pair0.snapped && this.pair0.floppyTimer <= 0 && this.ladder.handLatchedRung >= 0 && this.pair0.flexor.activation > 0.25 && handDeltaY > 0) {
        climbLift += handDeltaY * 0.92;
      }
      if (!this.pair1.snapped && this.pair1.floppyTimer <= 0 && this.ladder.footLatchedRung >= 0 && this.pair1.flexor.activation > 0.25 && footDeltaY > 0) {
        climbLift += footDeltaY * 0.92;
      }
      if (this.pair0.floppyTimer > 0 || this.pair1.floppyTimer > 0 || this.pair0.snapped || this.pair1.snapped) {
        this.ladder.bodyVy -= 140 * dt;
      } else {
        this.ladder.bodyVy *= 1 - 6 * dt;
      }
      this.ladder.bodyY = clamp(this.ladder.bodyY + climbLift + this.ladder.bodyVy * dt, 0, 265);
      if (this.ladder.bodyY <= 0) this.ladder.bodyVy = 0;
      const currentRung = Math.max(this.ladder.handLatchedRung, this.ladder.footLatchedRung);
      if (!this.demoMode && currentRung > this.ladder.highestRung) {
        this.ladder.highestRung = currentRung;
        this.score += 75;
      }
      if (!this.demoMode && this.ladder.bodyY >= 245) {
        this.ladder.climbsCompleted += 1;
        this.score += 350;
        this.completed.ladder = true;
        this.setBanner(`SUMMIT REACHED! +350 PTS \u2014 Coordinated climb complete!`, "success", 2.8);
        this.pushEvent({ type: "challenge_complete", x: LADDER_X, y: LADDER_RUNGS_Y[5] });
        this.ladder.bodyY = 0;
        this.ladder.handLatchedRung = 2;
        this.ladder.footLatchedRung = 0;
        this.ladder.highestRung = 0;
        this.seqRunning = false;
      }
    }
  };

  // src/sim/anatomicalRenderer.ts
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function lerpColor(c1, c2, t) {
    const ct = Math.max(0, Math.min(1, t));
    const r1 = c1 >> 16 & 255;
    const g1 = c1 >> 8 & 255;
    const b1 = c1 & 255;
    const r2 = c2 >> 16 & 255;
    const g2 = c2 >> 8 & 255;
    const b2 = c2 & 255;
    const r = Math.round(lerp(r1, r2, ct));
    const g = Math.round(lerp(g1, g2, ct));
    const b = Math.round(lerp(b1, b2, ct));
    return r << 16 | g << 8 | b;
  }
  var AnatomicalRenderer = class {
    gfx;
    labels = [];
    scene;
    constructor(scene) {
      this.scene = scene;
      this.gfx = scene.add.graphics();
      this.gfx.setDepth(20);
      for (let i = 0; i < 8; i++) {
        const txt = scene.add.text(0, 0, "", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "13px",
          color: "#bae6fd",
          backgroundColor: "rgba(8, 18, 33, 0.78)",
          padding: { left: 5, right: 5, top: 2, bottom: 2 }
        });
        txt.setDepth(30);
        txt.setOrigin(0.5, 0.5);
        txt.setVisible(false);
        this.labels.push(txt);
      }
    }
    setTransform(cx, cy, scale) {
      this.gfx.setPosition(cx, cy);
      this.gfx.setScale(scale);
    }
    render(sim, cx, cy, scale) {
      this.gfx.clear();
      this.gfx.setPosition(cx, cy);
      this.gfx.setScale(scale);
      for (const lbl of this.labels) lbl.setVisible(false);
      let labelIdx = 0;
      const placeLabel = (wx, wy, text, color = "#bae6fd") => {
        if (labelIdx >= this.labels.length) return;
        const lbl = this.labels[labelIdx++];
        lbl.setText(text);
        lbl.setColor(color);
        lbl.setPosition(cx + wx * scale, cy + wy * scale);
        lbl.setScale(Math.max(0.75, Math.min(1.15, scale)));
        lbl.setVisible(true);
      };
      this.drawLabFloor();
      if (sim.challenge === "weight") {
        this.renderWeightScene(sim, placeLabel);
      } else if (sim.challenge === "soccer") {
        this.renderSoccerScene(sim, placeLabel);
      } else {
        this.renderLadderScene(sim, placeLabel);
      }
    }
    drawLabFloor() {
      const g = this.gfx;
      g.lineStyle(2, 3718648, 0.42);
      g.lineBetween(-440, GROUND_Y, 440, GROUND_Y);
      g.lineStyle(1, 3718648, 0.2);
      for (let x = -400; x <= 400; x += 40) {
        g.lineBetween(x, GROUND_Y, x, GROUND_Y + (x % 80 === 0 ? 10 : 5));
      }
    }
    renderWeightScene(sim, placeLabel) {
      const g = this.gfx;
      const geom = sim.getGeometry();
      const { originX, originY, jointX, jointY, tipX, tipY } = geom;
      const zoneTop = -175;
      const zoneBot = -92;
      const zoneLeft = -110;
      const zoneRight = 155;
      const zoneColor = sim.weight.inTargetZone ? 1096065 : 3718648;
      g.fillStyle(zoneColor, sim.weight.inTargetZone ? 0.16 : 0.06);
      g.fillRect(zoneLeft, zoneTop, zoneRight - zoneLeft, zoneBot - zoneTop);
      g.lineStyle(2, zoneColor, sim.weight.inTargetZone ? 0.9 : 0.45);
      g.strokeRect(zoneLeft, zoneTop, zoneRight - zoneLeft, zoneBot - zoneTop);
      if (sim.weight.holdProgress > 0.01) {
        g.fillStyle(1096065, 0.45);
        g.fillRect(zoneLeft + 4, zoneBot - 10, (zoneRight - zoneLeft - 8) * sim.weight.holdProgress, 6);
      }
      placeLabel(
        (zoneLeft + zoneRight) * 0.5,
        zoneTop - 14,
        sim.weight.inTargetZone ? `HOLD STEADY ${Math.round(sim.weight.holdProgress * 100)}%` : `TARGET LIFT ZONE (${sim.weight.weightKg} KG)`,
        sim.weight.inTargetZone ? "#6ee7b7" : "#7dd3fc"
      );
      this.drawTorsoMount(originX - 42, originY - 26, 76, 178);
      const j1x = sim.pair1.vibrationStrain > 0 ? Math.sin(sim.time * 75) * sim.pair1.vibrationStrain * 4.5 : 0;
      const j1y = sim.pair1.vibrationStrain > 0 ? Math.cos(sim.time * 68) * sim.pair1.vibrationStrain * 3.5 : 0;
      const j0x = sim.pair0.vibrationStrain > 0 ? Math.sin(sim.time * 82) * sim.pair0.vibrationStrain * 5 : 0;
      const j0y = sim.pair0.vibrationStrain > 0 ? Math.cos(sim.time * 72) * sim.pair0.vibrationStrain * 4 : 0;
      const ex = jointX + j1x;
      const ey = jointY + j1y;
      const hx = tipX + j0x;
      const hy = tipY + j0y;
      const humMidX = lerp(originX, ex, 0.55);
      const humMidY = lerp(originY, ey, 0.55);
      this.drawStriatedMuscle(
        originX - 18,
        originY - 34,
        humMidX + 8,
        humMidY - 8,
        sim.pair1.flexor,
        sim.pair1,
        sim.time,
        -1
      );
      this.drawStriatedMuscle(
        originX - 24,
        originY + 46,
        humMidX - 6,
        humMidY + 10,
        sim.pair1.extensor,
        sim.pair1,
        sim.time,
        1
      );
      const foreInsX = lerp(ex, hx, 0.3);
      const foreInsY = lerp(ey, hy, 0.3);
      const dir1x = (ex - originX) / 112;
      const dir1y = (ey - originY) / 112;
      const perp1x = dir1y;
      const perp1y = -dir1x;
      this.drawStriatedMuscle(
        originX + perp1x * 16 + dir1x * 14,
        originY + perp1y * 16 + dir1y * 14,
        foreInsX + perp1x * 8,
        foreInsY + perp1y * 8,
        sim.pair0.flexor,
        sim.pair0,
        sim.time,
        1
      );
      const dir2x = (hx - ex) / 112;
      const dir2y = (hy - ey) / 112;
      this.drawStriatedMuscle(
        originX - perp1x * 16 + dir1x * 10,
        originY - perp1y * 16 + dir1y * 10,
        ex - dir2x * 16 - perp1x * 8,
        ey - dir2y * 16 - perp1y * 8,
        sim.pair0.extensor,
        sim.pair0,
        sim.time,
        -1
      );
      this.drawBoneLever(originX, originY, ex, ey, 16, sim.pair1.vibrationStrain, sim.pair1.snapped);
      this.drawBoneLever(ex, ey, hx, hy, 13, sim.pair0.vibrationStrain, sim.pair0.snapped);
      this.drawJointHinge(originX, originY, sim.pair1, sim.time);
      this.drawJointHinge(ex, ey, sim.pair0, sim.time);
      this.drawJointAngleArc(originX, originY, 44, Math.PI * 0.5, Math.PI * 0.5 - sim.pair1.angle, sim.pair1);
      this.drawJointAngleArc(ex, ey, 42, Math.PI * 0.5 - sim.pair1.angle, Math.PI * 0.5 - (sim.pair1.angle + sim.pair0.angle), sim.pair0);
      g.fillStyle(14870768, 1);
      g.lineStyle(2, 988970, 1);
      g.fillCircle(hx, hy, 10);
      g.strokeCircle(hx, hy, 10);
      const barX = hx;
      const barY = sim.weight.barbellDropped ? sim.weight.droppedY : hy;
      const sway = sim.weight.barbellDropped ? 0 : sim.weight.barbellSway;
      const barLen = 58;
      const bx1 = barX - Math.cos(sway) * barLen;
      const by1 = barY - Math.sin(sway) * barLen;
      const bx2 = barX + Math.cos(sway) * barLen;
      const by2 = barY + Math.sin(sway) * barLen;
      g.lineStyle(6, 13358561, 1);
      g.lineBetween(bx1, by1, bx2, by2);
      g.lineStyle(2, 3718648, 0.8);
      g.lineBetween(bx1, by1, bx2, by2);
      placeLabel(originX - 18, originY - 54, `SHOULDER ${Math.round(sim.pair1.angle * 180 / Math.PI)}\xB0`);
      placeLabel(ex + 34, ey + 34, `ELBOW ${Math.round(sim.pair0.angle * 180 / Math.PI)}\xB0`);
    }
    renderSoccerScene(sim, placeLabel) {
      const g = this.gfx;
      const geom = sim.getGeometry();
      const { originX, originY, jointX, jointY, tipX, tipY } = geom;
      g.fillStyle(1096065, 0.12);
      g.fillRect(-380, GROUND_Y, 760, 10);
      placeLabel(-142, GROUND_Y + 22, "TEE", "#94a3b8");
      placeLabel(65, GROUND_Y + 22, "10m", "#94a3b8");
      placeLabel(GOAL_X + 20, GOAL_TOP_Y - 16, `GOAL (${sim.soccer.goalsScored})`, "#6ee7b7");
      this.drawTorsoMount(originX - 30, originY - 68, 62, 86);
      const j0x = sim.pair0.vibrationStrain > 0 ? Math.sin(sim.time * 75) * sim.pair0.vibrationStrain * 4.5 : 0;
      const j0y = sim.pair0.vibrationStrain > 0 ? Math.cos(sim.time * 68) * sim.pair0.vibrationStrain * 3.5 : 0;
      const j1x = sim.pair1.vibrationStrain > 0 ? Math.sin(sim.time * 82) * sim.pair1.vibrationStrain * 5 : 0;
      const j1y = sim.pair1.vibrationStrain > 0 ? Math.cos(sim.time * 72) * sim.pair1.vibrationStrain * 4 : 0;
      const kx = jointX + j0x;
      const ky = jointY + j0y;
      const fx = tipX + j1x;
      const fy = tipY + j1y;
      const dir1x = (kx - originX) / 128;
      const dir1y = (ky - originY) / 128;
      const perp1x = dir1y;
      const perp1y = -dir1x;
      const thighMidX = lerp(originX, kx, 0.5);
      const thighMidY = lerp(originY, ky, 0.5);
      this.drawStriatedMuscle(originX + 18, originY - 26, thighMidX + perp1x * 12, thighMidY + perp1y * 12, sim.pair0.flexor, sim.pair0, sim.time, 1);
      this.drawStriatedMuscle(originX - 24, originY - 12, thighMidX - perp1x * 12, thighMidY - perp1y * 12, sim.pair0.extensor, sim.pair0, sim.time, -1);
      const shinInsX = lerp(kx, fx, 0.28);
      const shinInsY = lerp(ky, fy, 0.28);
      this.drawStriatedMuscle(
        originX + perp1x * 16 + dir1x * 18,
        originY + perp1y * 16 + dir1y * 18,
        shinInsX + perp1x * 10,
        shinInsY + perp1y * 10,
        sim.pair1.flexor,
        sim.pair1,
        sim.time,
        1
      );
      this.drawStriatedMuscle(
        originX - perp1x * 16 + dir1x * 14,
        originY - perp1y * 16 + dir1y * 14,
        shinInsX - perp1x * 10,
        shinInsY - perp1y * 10,
        sim.pair1.extensor,
        sim.pair1,
        sim.time,
        -1
      );
      this.drawBoneLever(originX, originY, kx, ky, 18, sim.pair0.vibrationStrain, sim.pair0.snapped);
      this.drawBoneLever(kx, ky, fx, fy, 14, sim.pair1.vibrationStrain, sim.pair1.snapped);
      const footAngle = Math.atan2(fy - ky, fx - kx) - Math.PI * 0.45;
      const toeX = fx + Math.cos(footAngle) * 34;
      const toeY = fy + Math.sin(footAngle) * 34;
      this.drawBoneLever(fx, fy, toeX, toeY, 10, sim.pair1.vibrationStrain, false);
      this.drawJointHinge(originX, originY, sim.pair0, sim.time);
      this.drawJointHinge(kx, ky, sim.pair1, sim.time);
      this.drawJointAngleArc(originX, originY, 44, Math.PI * 0.5, Math.PI * 0.5 - sim.pair0.angle, sim.pair0);
      this.drawJointAngleArc(kx, ky, 40, Math.PI * 0.5 - sim.pair0.angle, Math.PI * 0.5 - (sim.pair0.angle + sim.pair1.angle), sim.pair1);
      placeLabel(originX - 18, originY - 82, `HIP ${Math.round(sim.pair0.angle * 180 / Math.PI)}\xB0`);
      placeLabel(kx - 42, ky + 6, `KNEE ${Math.round(sim.pair1.angle * 180 / Math.PI)}\xB0`);
      if (!sim.soccer.kicked) {
        g.lineStyle(1.5, 3718648, 0.25);
        for (let t = 0.08; t < 0.92; t += 0.08) {
          const px = lerp(-142, GOAL_X + 10, t);
          const py = lerp(GROUND_Y - BALL_RADIUS, GOAL_TOP_Y + 80, t) - Math.sin(t * Math.PI) * 85;
          g.fillStyle(3718648, 0.35);
          g.fillCircle(px, py, 2.5);
        }
      }
    }
    renderLadderScene(sim, placeLabel) {
      const g = this.gfx;
      const geom = sim.getGeometry();
      const railL = LADDER_X - 8;
      const railR = LADDER_X + 14;
      g.lineStyle(5, 9741240, 0.9);
      g.lineBetween(railL, -180, railL, GROUND_Y);
      g.lineBetween(railR, -180, railR, GROUND_Y);
      g.fillStyle(1096065, 0.18);
      g.fillRect(LADDER_X + 14, LADDER_RUNGS_Y[5] - 10, 140, 16);
      g.lineStyle(2, 1096065, 0.85);
      g.strokeRect(LADDER_X + 14, LADDER_RUNGS_Y[5] - 10, 140, 16);
      placeLabel(LADDER_X + 86, LADDER_RUNGS_Y[5] - 24, "SUMMIT PLATFORM", "#6ee7b7");
      for (let i = 0; i < LADDER_RUNGS_Y.length; i++) {
        const ry = LADDER_RUNGS_Y[i];
        const handOn = sim.ladder.handLatchedRung === i;
        const footOn = sim.ladder.footLatchedRung === i;
        g.lineStyle(6, handOn || footOn ? 3718648 : 14870768, 1);
        g.lineBetween(railL - 4, ry, railR + 4, ry);
        if (handOn || footOn) {
          g.lineStyle(2, handOn ? 1096065 : 3718648, 0.85);
          g.strokeCircle(LADDER_X, ry, 16);
        }
        if (i % 2 === 0 || i === 5) {
          placeLabel(LADDER_X + 42, ry, `R${i + 1}`, handOn || footOn ? "#6ee7b7" : "#64748b");
        }
      }
      const torsoX = geom.originX - 12;
      const torsoTopY = geom.originY - 12;
      const torsoH = (geom.hipY ?? geom.originY + 76) - torsoTopY + 14;
      this.drawTorsoMount(torsoX - 24, torsoTopY, 44, torsoH);
      g.fillStyle(16317180, 0.92);
      g.lineStyle(2, 1976635, 1);
      g.fillCircle(torsoX - 2, torsoTopY - 22, 16);
      g.strokeCircle(torsoX - 2, torsoTopY - 22, 16);
      const { originX, originY, jointX, jointY, tipX, tipY } = geom;
      const hipX = geom.hipX ?? originX;
      const hipY = geom.hipY ?? originY + 76;
      const kneeX = geom.kneeX ?? jointX;
      const kneeY = geom.kneeY ?? jointY + 76;
      const footX = geom.footX ?? tipX;
      const footY = geom.footY ?? tipY + 76;
      this.drawStriatedMuscle(originX + 4, originY - 6, lerp(jointX, tipX, 0.35), lerp(jointY, tipY, 0.35) - 6, sim.pair0.flexor, sim.pair0, sim.time, -1);
      this.drawStriatedMuscle(originX - 4, originY + 10, jointX - 6, jointY + 8, sim.pair0.extensor, sim.pair0, sim.time, 1);
      this.drawStriatedMuscle(hipX + 8, hipY - 4, lerp(kneeX, footX, 0.35), lerp(kneeY, footY, 0.35) - 6, sim.pair1.flexor, sim.pair1, sim.time, -1);
      this.drawStriatedMuscle(hipX - 6, hipY + 10, lerp(kneeX, footX, 0.35) - 4, lerp(kneeY, footY, 0.35) + 8, sim.pair1.extensor, sim.pair1, sim.time, 1);
      this.drawBoneLever(originX, originY, jointX, jointY, 12, sim.pair0.vibrationStrain, sim.pair0.snapped);
      this.drawBoneLever(jointX, jointY, tipX, tipY, 10, sim.pair0.vibrationStrain, sim.pair0.snapped);
      this.drawBoneLever(hipX, hipY, kneeX, kneeY, 14, sim.pair1.vibrationStrain, sim.pair1.snapped);
      this.drawBoneLever(kneeX, kneeY, footX, footY, 12, sim.pair1.vibrationStrain, sim.pair1.snapped);
      this.drawJointHinge(jointX, jointY, sim.pair0, sim.time);
      this.drawJointHinge(kneeX, kneeY, sim.pair1, sim.time);
      this.drawJointAngleArc(jointX, jointY, 30, Math.atan2(originY - jointY, originX - jointX), Math.atan2(tipY - jointY, tipX - jointX), sim.pair0);
      this.drawJointAngleArc(kneeX, kneeY, 30, Math.atan2(hipY - kneeY, hipX - kneeX), Math.atan2(footY - kneeY, footX - kneeX), sim.pair1);
      g.fillStyle(sim.ladder.handLatchedRung >= 0 ? 1096065 : 14870768, 1);
      g.fillCircle(tipX, tipY, 8);
      g.fillStyle(sim.ladder.footLatchedRung >= 0 ? 3718648 : 14870768, 1);
      g.fillCircle(footX, footY, 8);
      const climbPct = Math.round(sim.ladder.bodyY / 245 * 100);
      placeLabel(torsoX - 74, torsoTopY + 10, `CLIMB ${climbPct}%`, "#7dd3fc");
      placeLabel(torsoX - 74, torsoTopY + 34, `ARM ${Math.round(sim.pair0.angle * 180 / Math.PI)}\xB0`);
      placeLabel(torsoX - 74, torsoTopY + 58, `LEG ${Math.round(sim.pair1.angle * 180 / Math.PI)}\xB0`);
    }
    drawTorsoMount(x, y, w, h) {
      const g = this.gfx;
      g.fillStyle(991802, 0.82);
      g.fillRoundedRect(x, y, w, h, 10);
      g.lineStyle(2, 3718648, 0.55);
      g.strokeRoundedRect(x, y, w, h, 10);
      g.lineStyle(1.5, 14870768, 0.35);
      g.lineBetween(x + w * 0.35, y + 14, x + w * 0.35, y + h - 14);
      for (let ry = y + 24; ry < y + h - 18; ry += 18) {
        g.lineBetween(x + w * 0.35, ry, x + w * 0.78, ry - 4);
      }
    }
    drawBoneLever(x1, y1, x2, y2, thickness, vibrationStrain, snapped) {
      const g = this.gfx;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;
      const flash = snapped ? 0.85 : vibrationStrain > 0.1 ? 0.35 + 0.5 * Math.abs(Math.sin(performance.now() * 0.028)) * vibrationStrain : 0;
      const boneFill = flash > 0 ? lerpColor(16317180, 16722507, flash) : 16317180;
      const condyleFill = flash > 0 ? lerpColor(14870768, 16731501, flash) : 14870768;
      g.lineStyle(thickness + 4, 988970, 0.95);
      g.lineBetween(x1, y1, x2, y2);
      g.lineStyle(thickness, boneFill, 1);
      g.lineBetween(x1, y1, x2, y2);
      const endR = thickness * 0.78;
      g.fillStyle(condyleFill, 1);
      g.lineStyle(2, 988970, 0.95);
      g.fillCircle(x1, y1, endR);
      g.strokeCircle(x1, y1, endR);
      g.fillCircle(x2, y2, endR * 0.92);
      g.strokeCircle(x2, y2, endR * 0.92);
      g.lineStyle(2, 16777215, 0.7);
      g.lineBetween(x1 + nx * (thickness * 0.22), y1 + ny * (thickness * 0.22), x2 + nx * (thickness * 0.22), y2 + ny * (thickness * 0.22));
      g.lineStyle(1, 3718648, 0.35);
      g.lineBetween(x1, y1, x2, y2);
    }
    drawStriatedMuscle(x1, y1, x2, y2, muscle, pair, time, bowSide) {
      const g = this.gfx;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.max(10, Math.hypot(dx, dy));
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy * bowSide;
      const ny = ux * bowSide;
      const t1x = x1 + dx * 0.16;
      const t1y = y1 + dy * 0.16;
      const t2x = x1 + dx * 0.84;
      const t2y = y1 + dy * 0.84;
      g.lineStyle(5, 14870768, 0.95);
      g.lineBetween(x1, y1, t1x, t1y);
      g.lineBetween(t2x, t2y, x2, y2);
      const act = muscle.activation;
      const fatigued = muscle.fatigue > 0.68;
      const rapidPulse = fatigued ? 1 + Math.sin(time * 24) * 0.14 : 1 + Math.sin(time * 12) * muscle.loadPulse * 0.1;
      const bellyWidth = (9 + act * 14) * rapidPulse;
      let baseColor = 13114938;
      let striationColor = 16478597;
      if (fatigued) {
        const fPulse = 0.5 + 0.5 * Math.sin(time * 22);
        baseColor = lerpColor(7020968, 9647082, fPulse);
        striationColor = 14202110;
      } else if (muscle.loadPulse > 0.05 || pair.vibrationStrain > 0.2) {
        const oPulse = 0.45 + 0.55 * Math.sin(time * 18);
        const blend = Math.max(muscle.loadPulse, pair.vibrationStrain) * oPulse;
        baseColor = lerpColor(14427686, 16738816, blend);
        striationColor = lerpColor(16557477, 16638023, blend);
      } else {
        baseColor = lerpColor(10033947, 14753096, act);
        striationColor = lerpColor(14427686, 16622767, act);
      }
      const steps = 10;
      const topPts = [];
      const botPts = [];
      const bowOffset = 6 + act * 7;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const profile = Math.sin(s * Math.PI);
        const cx = lerp(t1x, t2x, s) + nx * (bowOffset * profile);
        const cy = lerp(t1y, t2y, s) + ny * (bowOffset * profile);
        const halfW = bellyWidth * 0.5 * Math.pow(profile, 0.72) + 2;
        topPts.push({ x: cx + nx * halfW, y: cy + ny * halfW });
        botPts.push({ x: cx - nx * halfW, y: cy - ny * halfW });
      }
      g.fillStyle(baseColor, 0.94);
      g.beginPath();
      g.moveTo(topPts[0].x, topPts[0].y);
      for (let i = 1; i <= steps; i++) g.lineTo(topPts[i].x, topPts[i].y);
      for (let i = steps; i >= 0; i--) g.lineTo(botPts[i].x, botPts[i].y);
      g.closePath();
      g.fillPath();
      g.lineStyle(1.5, 988970, 0.85);
      g.strokePath();
      g.lineStyle(1.2, striationColor, 0.55 + act * 0.35);
      for (const frac of [-0.55, -0.25, 0, 0.25, 0.55]) {
        g.beginPath();
        for (let i = 0; i <= steps; i++) {
          const s = i / steps;
          const profile = Math.sin(s * Math.PI);
          const cx = lerp(t1x, t2x, s) + nx * (bowOffset * profile);
          const cy = lerp(t1y, t2y, s) + ny * (bowOffset * profile);
          const offset = bellyWidth * 0.44 * frac * Math.pow(profile, 0.72);
          const px = cx + nx * offset;
          const py = cy + ny * offset;
          if (i === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.strokePath();
      }
    }
    drawJointHinge(x, y, pair, time) {
      const g = this.gfx;
      const ligColor = pair.snapped ? 16722507 : pair.stress > 0.5 ? 16347926 : 14870768;
      g.lineStyle(2.5, ligColor, pair.snapped ? 0.5 : 0.8);
      if (!pair.snapped) {
        g.lineBetween(x - 10, y - 10, x + 10, y + 10);
        g.lineBetween(x - 10, y + 10, x + 10, y - 10);
      } else {
        g.lineBetween(x - 14, y - 12, x - 4, y - 4);
        g.lineBetween(x + 14, y + 12, x + 5, y + 5);
        g.lineStyle(2, 16638023, 0.9);
        for (let a = 0; a < 6; a++) {
          const ang = a / 6 * Math.PI * 2 + time * 6;
          g.lineBetween(x + Math.cos(ang) * 10, y + Math.sin(ang) * 10, x + Math.cos(ang) * 22, y + Math.sin(ang) * 22);
        }
      }
      g.fillStyle(726568, 1);
      g.fillCircle(x, y, 7);
      g.lineStyle(2.5, pair.snapped ? 16722507 : 3718648, 1);
      g.strokeCircle(x, y, 7);
      const maxFat = Math.max(pair.flexor.fatigue, pair.extensor.fatigue);
      if (maxFat > 0.65) {
        const intensity = (maxFat - 0.65) / 0.35;
        g.lineStyle(2, 12616956, 0.5 + intensity * 0.45);
        for (let ring = 0; ring < 2; ring++) {
          const baseR = 24 + ring * 11;
          g.beginPath();
          for (let i = 0; i <= 24; i++) {
            const ang = i / 24 * Math.PI * 2;
            const wave = Math.sin(ang * 7 + time * 16 + ring * 2) * (2.5 + intensity * 3);
            const px = x + Math.cos(ang) * (baseR + wave);
            const py = y + Math.sin(ang) * (baseR + wave);
            if (i === 0) g.moveTo(px, py);
            else g.lineTo(px, py);
          }
          g.closePath();
          g.strokePath();
        }
      }
    }
    drawJointAngleArc(x, y, radius, startRad, endRad, pair) {
      const g = this.gfx;
      const color = pair.snapped ? 16722507 : pair.stress > 0.55 ? 16347926 : 3718648;
      g.lineStyle(2, color, 0.72);
      const ccw = endRad < startRad;
      g.beginPath();
      g.arc(x, y, radius, startRad, endRad, ccw);
      g.strokePath();
      g.lineStyle(1.5, color, 0.9);
      g.lineBetween(
        x + Math.cos(endRad) * (radius - 5),
        y + Math.sin(endRad) * (radius - 5),
        x + Math.cos(endRad) * (radius + 5),
        y + Math.sin(endRad) * (radius + 5)
      );
    }
  };

  // src/scenes/LabScene.ts
  var LabScene = class extends import_phaser.default.Scene {
    sim;
    audio;
    onHudSync;
    bgImage;
    anatomy;
    plateLeft;
    plateRight;
    ballSprite;
    goalSprite;
    fxGfx;
    sparks = [];
    stageCx = 640;
    stageCy = 300;
    stageScale = 1;
    keysHeld = {
      q: false,
      a: false,
      w: false,
      s: false
    };
    prevGamepadBtns = {
      lb: false,
      lt: false,
      rb: false,
      rt: false
    };
    resizeHandler;
    keyDownHandler;
    keyUpHandler;
    uiSyncAccum = 0;
    constructor() {
      super("LabScene");
    }
    init(data) {
      if (data?.sim) this.sim = data.sim;
      if (data?.audio) this.audio = data.audio;
      if (data?.onHudSync) this.onHudSync = data.onHudSync;
      if (!this.sim) this.sim = new BiomechanicalSim();
      if (!this.audio) this.audio = new LabAudio();
      this.sparks = [];
      this.keysHeld = { q: false, a: false, w: false, s: false };
      this.uiSyncAccum = 0;
    }
    preload() {
      if (!this.textures.exists("lab_bg")) {
        this.load.image("lab_bg", "assets/backgrounds/lab_blueprint.png");
      }
      if (!this.textures.exists("barbell_plate")) {
        this.load.image("barbell_plate", "assets/sprites/barbell_plate.png");
      }
      if (!this.textures.exists("soccer_ball")) {
        this.load.image("soccer_ball", "assets/sprites/soccer_ball.png");
      }
      if (!this.textures.exists("goal_net")) {
        this.load.image("goal_net", "assets/sprites/goal_net.png");
      }
    }
    create() {
      this.bgImage = this.add.image(0, 0, "lab_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.plateLeft = this.add.image(0, 0, "barbell_plate").setDepth(24).setVisible(false);
      this.plateRight = this.add.image(0, 0, "barbell_plate").setDepth(24).setVisible(false);
      this.goalSprite = this.add.image(0, 0, "goal_net").setOrigin(0.08, 1).setDepth(18).setVisible(false);
      this.ballSprite = this.add.image(0, 0, "soccer_ball").setDepth(25).setVisible(false);
      this.anatomy = new AnatomicalRenderer(this);
      this.fxGfx = this.add.graphics().setDepth(35);
      this.updateLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.updateLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.keyDownHandler = (e) => this.handleKey(e, true);
      this.keyUpHandler = (e) => this.handleKey(e, false);
      window.addEventListener("keydown", this.keyDownHandler);
      window.addEventListener("keyup", this.keyUpHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
        if (this.keyDownHandler) window.removeEventListener("keydown", this.keyDownHandler);
        if (this.keyUpHandler) window.removeEventListener("keyup", this.keyUpHandler);
      });
    }
    handleKey(e, down) {
      if (this.sim.demoMode) return;
      const k = e.key.toLowerCase();
      if (k === "q" || k === "a" || k === "w" || k === "s") {
        if (down) this.audio.unlock();
        if (this.sim.mode !== "manual") return;
        this.keysHeld[k] = down;
        if (k === "q") this.sim.setManualInput(0, "flex", down);
        if (k === "a") this.sim.setManualInput(0, "ext", down);
        if (k === "w") this.sim.setManualInput(1, "flex", down);
        if (k === "s") this.sim.setManualInput(1, "ext", down);
      } else if (down && k === "1") {
        this.switchChallenge("weight");
      } else if (down && k === "2") {
        this.switchChallenge("soccer");
      } else if (down && k === "3") {
        this.switchChallenge("ladder");
      } else if (down && k === "r") {
        this.sim.setupChallenge(this.sim.challenge);
        this.audio.play("ui_click", 0.6);
        this.onHudSync?.();
      } else if (down && k === " " && this.sim.mode === "sequence") {
        e.preventDefault();
        if (this.sim.seqRunning) this.sim.stopSequence();
        else this.sim.startSequence();
        this.audio.play("ui_click", 0.6);
        this.onHudSync?.();
      }
    }
    switchChallenge(id) {
      this.sim.setupChallenge(id);
      this.audio.play("ui_click", 0.65);
      this.onHudSync?.();
    }
    updateLayout(width, height) {
      if (!this.bgImage) return;
      const bgScale = Math.max(width / 2048, height / 1024);
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);
      const topReserve = this.sim.demoMode ? 24 : height < 520 ? 48 : 64;
      const bottomReserve = this.sim.demoMode ? 28 : height < 520 ? 168 : 212;
      const availH = Math.max(160, height - topReserve - bottomReserve);
      const availW = Math.max(320, width - 32);
      this.stageScale = Math.min(availW / 820, availH / 410, 1.25);
      this.stageCx = this.sim.demoMode ? width * 0.72 : width * 0.5;
      this.stageCy = topReserve + availH * 0.5;
    }
    stepFixed(dt) {
      this.pollHardwareGamepad();
      this.sim.step(dt);
      this.processEvents(this.sim.drainEvents());
      this.updateSparks(dt);
    }
    pollHardwareGamepad() {
      if (this.sim.demoMode || this.sim.mode !== "manual") return;
      if (typeof navigator === "undefined" || typeof navigator.getGamepads !== "function") return;
      const pads = navigator.getGamepads();
      const gp = pads && pads[0];
      if (!gp) return;
      const lb = Boolean(gp.buttons[4]?.pressed);
      const lt = Boolean(gp.buttons[6]?.pressed || (gp.buttons[6]?.value ?? 0) > 0.35);
      const rb = Boolean(gp.buttons[5]?.pressed);
      const rt = Boolean(gp.buttons[7]?.pressed || (gp.buttons[7]?.value ?? 0) > 0.35);
      if (lb !== this.prevGamepadBtns.lb) {
        this.prevGamepadBtns.lb = lb;
        this.sim.setManualInput(0, "flex", lb || this.keysHeld.q);
      }
      if (lt !== this.prevGamepadBtns.lt) {
        this.prevGamepadBtns.lt = lt;
        this.sim.setManualInput(0, "ext", lt || this.keysHeld.a);
      }
      if (rb !== this.prevGamepadBtns.rb) {
        this.prevGamepadBtns.rb = rb;
        this.sim.setManualInput(1, "flex", rb || this.keysHeld.w);
      }
      if (rt !== this.prevGamepadBtns.rt) {
        this.prevGamepadBtns.rt = rt;
        this.sim.setManualInput(1, "ext", rt || this.keysHeld.s);
      }
    }
    processEvents(events) {
      for (const ev of events) {
        switch (ev.type) {
          case "joint_snap":
            this.audio.play("joint_snap", 0.9, 250);
            vibratePulse(45);
            this.cameras.main.shake(220, 8e-3);
            this.spawnSparks(this.sim.getGeometry().jointX, this.sim.getGeometry().jointY, 16722507, 18);
            break;
          case "floppy_drop":
            this.audio.play("strain_warn", 0.85, 350);
            vibratePulse(25);
            break;
          case "vibration_strain":
            this.audio.play("strain_warn", 0.55, 500);
            break;
          case "fatigue_warn":
            this.audio.play("strain_warn", 0.45, 900);
            break;
          case "barbell_clank":
            this.audio.play("barbell_clank", 0.85, 220);
            vibratePulse(20);
            break;
          case "soccer_kick":
            this.audio.play("soccer_kick", 0.9, 120);
            vibratePulse(20);
            if (ev.x !== void 0 && ev.y !== void 0) {
              this.spawnSparks(ev.x, ev.y, 3718648, 12);
            }
            break;
          case "goal_scored":
            this.audio.play("success_chime", 0.9, 300);
            vibratePulse(30);
            if (ev.x !== void 0 && ev.y !== void 0) {
              this.spawnSparks(ev.x, ev.y, 1096065, 24);
            }
            break;
          case "rung_grab":
            this.audio.play("rung_grab", 0.75, 140);
            if (ev.x !== void 0 && ev.y !== void 0) {
              this.spawnSparks(ev.x, ev.y, 3718648, 8);
            }
            break;
          case "challenge_complete":
            this.audio.play("success_chime", 0.9, 300);
            vibratePulse(30);
            if (ev.x !== void 0 && ev.y !== void 0) {
              this.spawnSparks(ev.x, ev.y, 1096065, 24);
            }
            break;
          case "joint_click":
            this.audio.play("joint_click", 0.55, 160);
            break;
        }
      }
    }
    spawnSparks(wx, wy, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 190;
        this.sparks.push({
          x: wx,
          y: wy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          color,
          size: 2.5 + Math.random() * 3
        });
      }
    }
    updateSparks(dt) {
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        p.vy += 320 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.updateLayout(this.scale.width, this.scale.height);
      this.stepFixed(dt);
      const totalAct = (this.sim.pair0.flexor.activation + this.sim.pair0.extensor.activation + this.sim.pair1.flexor.activation + this.sim.pair1.extensor.activation) * 0.5;
      const maxStrain = Math.max(this.sim.pair0.vibrationStrain, this.sim.pair1.vibrationStrain);
      this.audio.updateTensionHum(this.sim.demoMode ? 0 : totalAct, maxStrain);
      this.anatomy.render(this.sim, this.stageCx, this.stageCy, this.stageScale);
      this.syncRasterProps();
      this.renderSparks();
      this.uiSyncAccum += dt;
      if (this.uiSyncAccum >= 0.05) {
        this.uiSyncAccum = 0;
        this.onHudSync?.();
      }
    }
    syncRasterProps() {
      const cx = this.stageCx;
      const cy = this.stageCy;
      const sc = this.stageScale;
      if (this.sim.challenge === "weight") {
        const g = this.sim.getGeometry();
        const barX = g.tipX;
        const barY = this.sim.weight.barbellDropped ? this.sim.weight.droppedY : g.tipY;
        const sway = this.sim.weight.barbellDropped ? 0 : this.sim.weight.barbellSway;
        const plateOffset = 46;
        const plateScale = (this.sim.weight.weightKg === 20 ? 0.24 : this.sim.weight.weightKg === 45 ? 0.31 : 0.39) * sc;
        const lx = barX - Math.cos(sway) * plateOffset;
        const ly = barY - Math.sin(sway) * plateOffset;
        const rx = barX + Math.cos(sway) * plateOffset;
        const ry = barY + Math.sin(sway) * plateOffset;
        this.plateLeft.setVisible(true).setPosition(cx + lx * sc, cy + ly * sc).setScale(plateScale).setRotation(sway);
        this.plateRight.setVisible(true).setPosition(cx + rx * sc, cy + ry * sc).setScale(plateScale).setRotation(sway);
        this.ballSprite.setVisible(false);
        this.goalSprite.setVisible(false);
      } else if (this.sim.challenge === "soccer") {
        this.plateLeft.setVisible(false);
        this.plateRight.setVisible(false);
        const ballScale = BALL_RADIUS * 2 / 248 * sc;
        this.ballSprite.setVisible(true).setPosition(cx + this.sim.soccer.ballX * sc, cy + this.sim.soccer.ballY * sc).setScale(ballScale).setRotation(this.sim.soccer.ballAngle);
        const goalH = GROUND_Y - GOAL_TOP_Y;
        const goalScale = goalH / 360 * sc;
        const ripple = this.sim.soccer.netRipple > 0 ? Math.sin(this.sim.time * 42) * this.sim.soccer.netRipple * 0.045 : 0;
        this.goalSprite.setVisible(true).setPosition(cx + GOAL_X * sc, cy + GROUND_Y * sc).setScale(goalScale * (1 + ripple), goalScale);
      } else {
        this.plateLeft.setVisible(false);
        this.plateRight.setVisible(false);
        this.ballSprite.setVisible(false);
        this.goalSprite.setVisible(false);
      }
    }
    renderSparks() {
      this.fxGfx.clear();
      if (this.sparks.length === 0) return;
      this.fxGfx.setPosition(this.stageCx, this.stageCy);
      this.fxGfx.setScale(this.stageScale);
      for (const p of this.sparks) {
        const alpha = Math.max(0, p.life / p.maxLife);
        this.fxGfx.fillStyle(p.color, alpha);
        this.fxGfx.fillCircle(p.x, p.y, p.size * alpha);
      }
    }
  };

  // src/ui/console.ts
  var OBJECTIVES = {
    weight: "Curl barbell smoothly into the green zone & hold without snapping.",
    soccer: "Wind back (Gluteus/Hamstrings), then whip forward (Iliopsoas/Quads) to score!",
    ladder: "Alternate Reach/Tuck (Triceps/Hams) & Pull/Push (Biceps/Quads) to summit!"
  };
  var ACTION_CYCLE = ["off", "flex", "ext", "both"];
  var LabConsole = class {
    sim;
    audio;
    onStartGame;
    onChallengeChange;
    titleScreen = document.getElementById("title-screen");
    topHud = document.getElementById("top-hud");
    controlConsole = document.getElementById("control-console");
    statusBanner = document.getElementById("status-banner");
    objectiveEl = document.getElementById("hud-objective");
    scoreEl = document.getElementById("hud-score-val");
    muteBtn = document.getElementById("btn-mute");
    subControls = document.getElementById("sub-controls");
    manualPanel = document.getElementById("manual-panel");
    seqPanel = document.getElementById("sequence-panel");
    seqStepsEl = document.getElementById("seq-steps");
    seqRunBtn = document.getElementById("btn-seq-run");
    btnModeManual = document.getElementById("btn-mode-manual");
    btnModeSeq = document.getElementById("btn-mode-seq");
    hintEl = document.getElementById("control-hint");
    lastChallenge = null;
    lastWeightKg = 45;
    lastMode = null;
    constructor(sim, audio, onStartGame, onChallengeChange) {
      this.sim = sim;
      this.audio = audio;
      this.onStartGame = onStartGame;
      this.onChallengeChange = onChallengeChange;
      this.bindEvents();
      this.updateHintForPointer();
    }
    updateHintForPointer() {
      const coarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      this.hintEl.textContent = coarse ? "Hold pads to contract muscles \u2014 release to relax" : "Hold pads or keys [Q/A] & [W/S] \u2014 release to relax";
    }
    bindEvents() {
      const startBtn = document.getElementById("btn-start");
      const triggerStart = () => {
        if (!this.sim.demoMode) return;
        this.audio.unlock();
        this.audio.play("ui_click", 0.7);
        this.onStartGame();
      };
      startBtn.addEventListener("click", triggerStart);
      this.titleScreen.addEventListener("pointerdown", (e) => {
        if (e.target === this.titleScreen) triggerStart();
      });
      document.querySelectorAll(".challenge-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlock();
          const id = btn.dataset.challenge;
          if (id) {
            this.onChallengeChange(id);
            this.sync();
          }
        });
      });
      document.getElementById("btn-reset").addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("ui_click", 0.65);
        this.sim.setupChallenge(this.sim.challenge);
        this.sync();
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.muteBtn.textContent = muted ? "SFX OFF" : "SFX ON";
      });
      this.btnModeManual.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("ui_click", 0.6);
        this.sim.stopSequence();
        this.sim.mode = "manual";
        this.sync();
      });
      this.btnModeSeq.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("ui_click", 0.6);
        this.sim.clearInputs();
        this.sim.mode = "sequence";
        this.rebuildSequenceUI();
        this.sync();
      });
      this.bindMusclePad("pad-0-flex", 0, "flex");
      this.bindMusclePad("pad-0-ext", 0, "ext");
      this.bindMusclePad("pad-1-flex", 1, "flex");
      this.bindMusclePad("pad-1-ext", 1, "ext");
      this.seqRunBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("ui_click", 0.65);
        if (this.sim.seqRunning) this.sim.stopSequence();
        else this.sim.startSequence();
        this.sync();
      });
      document.getElementById("btn-seq-preset").addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("ui_click", 0.6);
        this.sim.stopSequence();
        this.sim.sequence = this.sim.getOptimalPreset(this.sim.challenge);
        this.rebuildSequenceUI();
        this.sync();
      });
      document.getElementById("btn-seq-conflict").addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("ui_click", 0.6);
        this.sim.stopSequence();
        this.sim.sequence = this.sim.getConflictPreset();
        this.rebuildSequenceUI();
        this.sync();
      });
      document.getElementById("btn-seq-clear").addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("ui_click", 0.6);
        this.sim.stopSequence();
        this.sim.sequence = [
          { pair0: "off", pair1: "off", duration: 0.7 },
          { pair0: "off", pair1: "off", duration: 0.7 },
          { pair0: "off", pair1: "off", duration: 0.7 },
          { pair0: "off", pair1: "off", duration: 0.7 }
        ];
        this.rebuildSequenceUI();
        this.sync();
      });
    }
    bindMusclePad(id, pairIdx, which) {
      const el = document.getElementById(id);
      const press = (e) => {
        e.preventDefault();
        this.audio.unlock();
        if (this.sim.mode !== "manual") return;
        el.setPointerCapture?.(e.pointerId);
        this.sim.setManualInput(pairIdx, which, true);
        el.classList.add("pulling");
      };
      const release = () => {
        this.sim.setManualInput(pairIdx, which, false);
        el.classList.remove("pulling");
      };
      el.addEventListener("pointerdown", press);
      el.addEventListener("pointerup", release);
      el.addEventListener("pointercancel", release);
      el.addEventListener("lostpointercapture", release);
    }
    showGameplay() {
      this.titleScreen.classList.add("hidden");
      this.topHud.classList.remove("hidden");
      this.controlConsole.classList.remove("hidden");
      this.rebuildSequenceUI();
      this.sync();
    }
    rebuildSubControls() {
      this.subControls.innerHTML = "";
      if (this.sim.challenge === "weight") {
        const lbl = document.createElement("span");
        lbl.textContent = "BARBELL LOAD:";
        this.subControls.appendChild(lbl);
        for (const kg of [20, 45, 80]) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = `weight-btn${this.sim.weight.weightKg === kg ? " active" : ""}`;
          b.textContent = `${kg} KG`;
          b.addEventListener("click", () => {
            this.audio.unlock();
            this.sim.setWeightKg(kg);
            this.rebuildSubControls();
          });
          this.subControls.appendChild(b);
        }
      } else if (this.sim.challenge === "soccer") {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "weight-btn active";
        b.textContent = "RESET BALL";
        b.addEventListener("click", () => {
          this.audio.unlock();
          this.audio.play("ui_click", 0.6);
          this.sim.resetSoccerBall();
        });
        this.subControls.appendChild(b);
      } else {
        const info = document.createElement("span");
        info.id = "ladder-sub-info";
        info.textContent = `RUNG ${this.sim.ladder.highestRung + 1} / 6`;
        this.subControls.appendChild(info);
      }
    }
    rebuildSequenceUI() {
      this.seqStepsEl.innerHTML = "";
      const p0Short = this.sim.pair0.label.split(" ")[0];
      const p1Short = this.sim.pair1.label.split(" ")[0];
      this.sim.sequence.forEach((step, idx) => {
        const card = document.createElement("div");
        card.className = "seq-step";
        card.dataset.step = String(idx);
        const head = document.createElement("div");
        head.className = "seq-step-head";
        head.innerHTML = `<span>STEP ${idx + 1}</span><span>${step.duration.toFixed(1)}s</span>`;
        card.appendChild(head);
        const shortMuscle = (name) => {
          const map = {
            BICEPS: "BICEPS",
            TRICEPS: "TRICEPS",
            DELTOID: "DELTOID",
            LATISSIMUS: "LATS",
            ILIOPSOAS: "HIP FLEX",
            GLUTEUS: "GLUTES",
            QUADRICEPS: "QUADS",
            HAMSTRINGS: "HAMS"
          };
          return map[name] ?? name;
        };
        const mkToggle = (which, labelPrefix, pair) => {
          const btn = document.createElement("button");
          btn.type = "button";
          const formatAction = (act) => {
            if (act === "off") return `${labelPrefix}: RELAX`;
            if (act === "flex") return `${shortMuscle(pair.flexor.name)}: PULL`;
            if (act === "ext") return `${shortMuscle(pair.extensor.name)}: PULL`;
            return `${labelPrefix}: BOTH!`;
          };
          const applyStyle = () => {
            const act = step[which];
            btn.className = `seq-toggle ${act}`;
            btn.textContent = formatAction(act);
          };
          applyStyle();
          btn.addEventListener("click", () => {
            this.audio.unlock();
            this.audio.play("ui_click", 0.55);
            const nextIdx = (ACTION_CYCLE.indexOf(step[which]) + 1) % ACTION_CYCLE.length;
            step[which] = ACTION_CYCLE[nextIdx];
            applyStyle();
          });
          return btn;
        };
        card.appendChild(mkToggle("pair0", p0Short, this.sim.pair0));
        card.appendChild(mkToggle("pair1", p1Short, this.sim.pair1));
        this.seqStepsEl.appendChild(card);
      });
    }
    sync() {
      if (this.sim.demoMode) return;
      this.scoreEl.textContent = String(this.sim.score);
      this.objectiveEl.textContent = OBJECTIVES[this.sim.challenge];
      document.querySelectorAll(".challenge-tab").forEach((btn) => {
        const id = btn.dataset.challenge;
        btn.classList.toggle("active", id === this.sim.challenge);
        btn.classList.toggle("done", Boolean(this.sim.completed[id]));
      });
      if (this.lastChallenge !== this.sim.challenge || this.lastWeightKg !== this.sim.weight.weightKg) {
        this.lastChallenge = this.sim.challenge;
        this.lastWeightKg = this.sim.weight.weightKg;
        this.rebuildSubControls();
        this.rebuildSequenceUI();
      }
      if (this.sim.challenge === "ladder") {
        const el = document.getElementById("ladder-sub-info");
        if (el) el.textContent = `CLIMB ${Math.round(this.sim.ladder.bodyY / 245 * 100)}%`;
      }
      if (this.lastMode !== this.sim.mode) {
        this.lastMode = this.sim.mode;
        this.btnModeManual.classList.toggle("active", this.sim.mode === "manual");
        this.btnModeSeq.classList.toggle("active", this.sim.mode === "sequence");
        this.manualPanel.classList.toggle("hidden", this.sim.mode !== "manual");
        this.seqPanel.classList.toggle("hidden", this.sim.mode !== "sequence");
      }
      if (this.sim.banner.timer > 0 && this.sim.banner.text) {
        this.statusBanner.textContent = this.sim.banner.text;
        this.statusBanner.className = `visible ${this.sim.banner.tone}`;
      } else {
        this.statusBanner.className = "";
      }
      this.syncPairCard(0, this.sim.pair0);
      this.syncPairCard(1, this.sim.pair1);
      this.seqRunBtn.textContent = this.sim.seqRunning ? "STOP SEQUENCE" : "RUN SEQUENCE";
      this.seqRunBtn.classList.toggle("stop", this.sim.seqRunning);
      this.seqStepsEl.querySelectorAll(".seq-step").forEach((el, idx) => {
        el.classList.toggle("running", this.sim.seqRunning && this.sim.seqStepIndex === idx);
      });
    }
    syncPairCard(idx, pair) {
      document.getElementById(`pair${idx}-title`).textContent = pair.label;
      document.getElementById(`pair${idx}-angle`).textContent = `${Math.round(pair.angle * 180 / Math.PI)}\xB0`;
      document.getElementById(`lbl-${idx}-flex`).textContent = pair.flexor.name;
      document.getElementById(`sub-${idx}-flex`).textContent = pair.flexor.role;
      document.getElementById(`pct-${idx}-flex`).textContent = `${Math.round(pair.flexor.activation * 100)}%`;
      document.getElementById(`lbl-${idx}-ext`).textContent = pair.extensor.name;
      document.getElementById(`sub-${idx}-ext`).textContent = pair.extensor.role;
      document.getElementById(`pct-${idx}-ext`).textContent = `${Math.round(pair.extensor.activation * 100)}%`;
      const fillFlex = document.getElementById(`fill-${idx}-flex`);
      const fillExt = document.getElementById(`fill-${idx}-ext`);
      fillFlex.style.width = `${Math.round(pair.flexor.activation * 100)}%`;
      fillExt.style.width = `${Math.round(pair.extensor.activation * 100)}%`;
      fillFlex.className = `muscle-pad-fill${pair.flexor.fatigue > 0.68 ? " fatigued" : pair.flexor.loadPulse > 0.15 ? " overload" : ""}`;
      fillExt.className = `muscle-pad-fill${pair.extensor.fatigue > 0.68 ? " fatigued" : pair.extensor.loadPulse > 0.15 ? " overload" : ""}`;
      const maxFat = Math.max(pair.flexor.fatigue, pair.extensor.fatigue);
      const fatBar = document.getElementById(`fat-${idx}-bar`);
      fatBar.style.width = `${Math.round(maxFat * 100)}%`;
      fatBar.style.background = maxFat > 0.68 ? "#a855f7" : maxFat > 0.4 ? "#f97316" : "#10b981";
      document.getElementById(`fat-${idx}-pct`).textContent = `${Math.round(maxFat * 100)}%`;
      const badge = document.getElementById(`pair${idx}-badge`);
      if (pair.snapped) {
        badge.textContent = "SNAPPED!";
        badge.className = "pair-badge danger";
      } else if (pair.floppyTimer > 0) {
        badge.textContent = "FLOPPY DROP";
        badge.className = "pair-badge danger";
      } else if (pair.vibrationStrain > 0.2) {
        badge.textContent = "OPPOSING PULL!";
        badge.className = "pair-badge warn";
      } else if (maxFat > 0.68) {
        badge.textContent = "FATIGUED";
        badge.className = "pair-badge fatigue";
      } else if (pair.stress > 0.45) {
        badge.textContent = "HIGH LOAD";
        badge.className = "pair-badge warn";
      } else {
        badge.textContent = "READY";
        badge.className = "pair-badge";
      }
    }
  };

  // src/main.ts
  var SAVE_KEY = "lever_lab_progress_v1";
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready.catch(() => {
      });
    }
    const sim = new BiomechanicalSim();
    const audio = new LabAudio();
    let screen = "title";
    let paused = false;
    let lastSavedScore = 0;
    loadSavedString(SAVE_KEY).then((raw) => {
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (typeof parsed.score === "number" && parsed.score > sim.score) {
        sim.score = parsed.score;
        lastSavedScore = parsed.score;
      }
      if (parsed.completed) {
        sim.completed.weight = Boolean(parsed.completed.weight);
        sim.completed.soccer = Boolean(parsed.completed.soccer);
        sim.completed.ladder = Boolean(parsed.completed.ladder);
      }
    }).catch(() => {
    });
    const scene = new LabScene();
    const persistIfChanged = () => {
      if (sim.score !== lastSavedScore) {
        lastSavedScore = sim.score;
        saveString(SAVE_KEY, JSON.stringify({ score: sim.score, completed: sim.completed })).catch(() => {
        });
      }
    };
    let labConsole;
    labConsole = new LabConsole(
      sim,
      audio,
      () => {
        screen = "playing";
        sim.demoMode = false;
        sim.setupChallenge("weight");
        labConsole.showGameplay();
      },
      (id) => {
        sim.setupChallenge(id);
        audio.play("ui_click", 0.65);
      }
    );
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#081221",
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      scene: [scene]
    });
    phaserGame.events.once("ready", () => {
      const canvas = phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
      scene.scene.restart({
        sim,
        audio,
        onHudSync: () => {
          labConsole.sync();
          persistIfChanged();
        }
      });
    });
    const handle = {
      get state() {
        return {
          screen,
          score: sim.score,
          lives: 3,
          challenge: sim.challenge,
          mode: sim.mode,
          completed: { ...sim.completed },
          player: {
            pair0AngleDeg: Math.round(sim.pair0.angle * 180 / Math.PI),
            pair1AngleDeg: Math.round(sim.pair1.angle * 180 / Math.PI),
            pair0Snapped: sim.pair0.snapped,
            pair1Snapped: sim.pair1.snapped,
            pair0Fatigue: Math.round(sim.pair0.flexor.fatigue * 100),
            pair1Fatigue: Math.round(sim.pair1.flexor.fatigue * 100),
            bodyClimbY: Math.round(sim.ladder.bodyY)
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepFixed(dt);
        }
        labConsole.sync();
      },
      pause() {
        paused = true;
        phaserGame.loop.sleep();
      },
      resume() {
        if (!paused) return;
        paused = false;
        phaserGame.loop.wake();
      },
      setChallenge(id) {
        if (screen === "title") {
          screen = "playing";
          sim.demoMode = false;
          labConsole.showGameplay();
        }
        sim.setupChallenge(id);
        labConsole.sync();
      },
      setMode(mode) {
        sim.mode = mode;
        labConsole.rebuildSequenceUI();
        labConsole.sync();
      },
      runOptimalSequence() {
        sim.mode = "sequence";
        sim.sequence = sim.getOptimalPreset(sim.challenge);
        sim.startSequence();
        labConsole.rebuildSequenceUI();
        labConsole.sync();
      }
    };
    window.game = handle;
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLU9NWU5Bei9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9MYWJTY2VuZS50cyIsICIuLi9zcmMvc2ltL2Jpb21lY2hhbmljcy50cyIsICIuLi9zcmMvc2ltL2FuYXRvbWljYWxSZW5kZXJlci50cyIsICIuLi9zcmMvdWkvY29uc29sZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBMYWJBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFNhdmVkU3RyaW5nLCBzYXZlU3RyaW5nIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMYWJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0xhYlNjZW5lJztcbmltcG9ydCB7IEJpb21lY2hhbmljYWxTaW0gfSBmcm9tICcuL3NpbS9iaW9tZWNoYW5pY3MnO1xuaW1wb3J0IHsgQ2hhbGxlbmdlSWQsIENvbnRyb2xNb2RlLCBHYW1lSGFuZGxlLCBTY3JlZW5TdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgTGFiQ29uc29sZSB9IGZyb20gJy4vdWkvY29uc29sZSc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2xldmVyX2xhYl9wcm9ncmVzc192MSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5LmNhdGNoKCgpID0+IHt9KTtcbiAgfVxuXG4gIGNvbnN0IHNpbSA9IG5ldyBCaW9tZWNoYW5pY2FsU2ltKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IExhYkF1ZGlvKCk7XG4gIGxldCBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgbGV0IHBhdXNlZCA9IGZhbHNlO1xuICBsZXQgbGFzdFNhdmVkU2NvcmUgPSAwO1xuXG4gIC8vIEh5ZHJhdGUgc2F2ZWQgYmVzdCBzY29yZSAmIGNvbXBsZXRpb25zIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICBsb2FkU2F2ZWRTdHJpbmcoU0FWRV9LRVkpXG4gICAgLnRoZW4oKHJhdykgPT4ge1xuICAgICAgaWYgKCFyYXcpIHJldHVybjtcbiAgICAgIGNvbnN0IHBhcnNlZCA9IEpTT04ucGFyc2UocmF3KSBhcyB7IHNjb3JlPzogbnVtYmVyOyBjb21wbGV0ZWQ/OiBSZWNvcmQ8Q2hhbGxlbmdlSWQsIGJvb2xlYW4+IH07XG4gICAgICBpZiAodHlwZW9mIHBhcnNlZC5zY29yZSA9PT0gJ251bWJlcicgJiYgcGFyc2VkLnNjb3JlID4gc2ltLnNjb3JlKSB7XG4gICAgICAgIHNpbS5zY29yZSA9IHBhcnNlZC5zY29yZTtcbiAgICAgICAgbGFzdFNhdmVkU2NvcmUgPSBwYXJzZWQuc2NvcmU7XG4gICAgICB9XG4gICAgICBpZiAocGFyc2VkLmNvbXBsZXRlZCkge1xuICAgICAgICBzaW0uY29tcGxldGVkLndlaWdodCA9IEJvb2xlYW4ocGFyc2VkLmNvbXBsZXRlZC53ZWlnaHQpO1xuICAgICAgICBzaW0uY29tcGxldGVkLnNvY2NlciA9IEJvb2xlYW4ocGFyc2VkLmNvbXBsZXRlZC5zb2NjZXIpO1xuICAgICAgICBzaW0uY29tcGxldGVkLmxhZGRlciA9IEJvb2xlYW4ocGFyc2VkLmNvbXBsZXRlZC5sYWRkZXIpO1xuICAgICAgfVxuICAgIH0pXG4gICAgLmNhdGNoKCgpID0+IHt9KTtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBMYWJTY2VuZSgpO1xuXG4gIGNvbnN0IHBlcnNpc3RJZkNoYW5nZWQgPSAoKSA9PiB7XG4gICAgaWYgKHNpbS5zY29yZSAhPT0gbGFzdFNhdmVkU2NvcmUpIHtcbiAgICAgIGxhc3RTYXZlZFNjb3JlID0gc2ltLnNjb3JlO1xuICAgICAgc2F2ZVN0cmluZyhTQVZFX0tFWSwgSlNPTi5zdHJpbmdpZnkoeyBzY29yZTogc2ltLnNjb3JlLCBjb21wbGV0ZWQ6IHNpbS5jb21wbGV0ZWQgfSkpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gIH07XG5cbiAgbGV0IGxhYkNvbnNvbGUhOiBMYWJDb25zb2xlO1xuICBsYWJDb25zb2xlID0gbmV3IExhYkNvbnNvbGUoXG4gICAgc2ltLFxuICAgIGF1ZGlvLFxuICAgICgpID0+IHtcbiAgICAgIHNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHNpbS5kZW1vTW9kZSA9IGZhbHNlO1xuICAgICAgc2ltLnNldHVwQ2hhbGxlbmdlKCd3ZWlnaHQnKTtcbiAgICAgIGxhYkNvbnNvbGUuc2hvd0dhbWVwbGF5KCk7XG4gICAgfSxcbiAgICAoaWQ6IENoYWxsZW5nZUlkKSA9PiB7XG4gICAgICBzaW0uc2V0dXBDaGFsbGVuZ2UoaWQpO1xuICAgICAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjY1KTtcbiAgICB9XG4gICk7XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA4MTIyMScsXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIHBoYXNlckdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IHBoYXNlckdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICAgIHNjZW5lLnNjZW5lLnJlc3RhcnQoe1xuICAgICAgc2ltLFxuICAgICAgYXVkaW8sXG4gICAgICBvbkh1ZFN5bmM6ICgpID0+IHtcbiAgICAgICAgbGFiQ29uc29sZS5zeW5jKCk7XG4gICAgICAgIHBlcnNpc3RJZkNoYW5nZWQoKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgYXV0b21hdGVkIHBsYXl0ZXN0cyAmIGluc3BlY3Rpb25cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbixcbiAgICAgICAgc2NvcmU6IHNpbS5zY29yZSxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIGNoYWxsZW5nZTogc2ltLmNoYWxsZW5nZSxcbiAgICAgICAgbW9kZTogc2ltLm1vZGUsXG4gICAgICAgIGNvbXBsZXRlZDogeyAuLi5zaW0uY29tcGxldGVkIH0sXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHBhaXIwQW5nbGVEZWc6IE1hdGgucm91bmQoKHNpbS5wYWlyMC5hbmdsZSAqIDE4MCkgLyBNYXRoLlBJKSxcbiAgICAgICAgICBwYWlyMUFuZ2xlRGVnOiBNYXRoLnJvdW5kKChzaW0ucGFpcjEuYW5nbGUgKiAxODApIC8gTWF0aC5QSSksXG4gICAgICAgICAgcGFpcjBTbmFwcGVkOiBzaW0ucGFpcjAuc25hcHBlZCxcbiAgICAgICAgICBwYWlyMVNuYXBwZWQ6IHNpbS5wYWlyMS5zbmFwcGVkLFxuICAgICAgICAgIHBhaXIwRmF0aWd1ZTogTWF0aC5yb3VuZChzaW0ucGFpcjAuZmxleG9yLmZhdGlndWUgKiAxMDApLFxuICAgICAgICAgIHBhaXIxRmF0aWd1ZTogTWF0aC5yb3VuZChzaW0ucGFpcjEuZmxleG9yLmZhdGlndWUgKiAxMDApLFxuICAgICAgICAgIGJvZHlDbGltYlk6IE1hdGgucm91bmQoc2ltLmxhZGRlci5ib2R5WSksXG4gICAgICAgIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2NlbmUuc3RlcEZpeGVkKGR0KTtcbiAgICAgIH1cbiAgICAgIGxhYkNvbnNvbGUuc3luYygpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBwYXVzZWQgPSB0cnVlO1xuICAgICAgcGhhc2VyR2FtZS5sb29wLnNsZWVwKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBpZiAoIXBhdXNlZCkgcmV0dXJuO1xuICAgICAgcGF1c2VkID0gZmFsc2U7XG4gICAgICBwaGFzZXJHYW1lLmxvb3Aud2FrZSgpO1xuICAgIH0sXG4gICAgc2V0Q2hhbGxlbmdlKGlkOiBDaGFsbGVuZ2VJZCkge1xuICAgICAgaWYgKHNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBzY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgIHNpbS5kZW1vTW9kZSA9IGZhbHNlO1xuICAgICAgICBsYWJDb25zb2xlLnNob3dHYW1lcGxheSgpO1xuICAgICAgfVxuICAgICAgc2ltLnNldHVwQ2hhbGxlbmdlKGlkKTtcbiAgICAgIGxhYkNvbnNvbGUuc3luYygpO1xuICAgIH0sXG4gICAgc2V0TW9kZShtb2RlOiBDb250cm9sTW9kZSkge1xuICAgICAgc2ltLm1vZGUgPSBtb2RlO1xuICAgICAgbGFiQ29uc29sZS5yZWJ1aWxkU2VxdWVuY2VVSSgpO1xuICAgICAgbGFiQ29uc29sZS5zeW5jKCk7XG4gICAgfSxcbiAgICBydW5PcHRpbWFsU2VxdWVuY2UoKSB7XG4gICAgICBzaW0ubW9kZSA9ICdzZXF1ZW5jZSc7XG4gICAgICBzaW0uc2VxdWVuY2UgPSBzaW0uZ2V0T3B0aW1hbFByZXNldChzaW0uY2hhbGxlbmdlKTtcbiAgICAgIHNpbS5zdGFydFNlcXVlbmNlKCk7XG4gICAgICBsYWJDb25zb2xlLnJlYnVpbGRTZXF1ZW5jZVVJKCk7XG4gICAgICBsYWJDb25zb2xlLnN5bmMoKTtcbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG5ib290KCk7XG4iLCAiLy8gQXVkaW8gbWFuYWdlcjogbG9vcGluZyBsYWIgQkdNLCBkZWNvZGVkIFdBViBTRlgsIGFuZCBkeW5hbWljIG11c2NsZSB0ZW5zaW9uIGh1bVxuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICd1aV9jbGljaydcbiAgfCAnam9pbnRfY2xpY2snXG4gIHwgJ2pvaW50X3NuYXAnXG4gIHwgJ2JhcmJlbGxfY2xhbmsnXG4gIHwgJ3NvY2Nlcl9raWNrJ1xuICB8ICdydW5nX2dyYWInXG4gIHwgJ3N0cmFpbl93YXJuJ1xuICB8ICdzdWNjZXNzX2NoaW1lJztcblxuY29uc3QgU0ZYX0ZJTEVTOiBSZWNvcmQ8U2Z4S2V5LCBzdHJpbmc+ID0ge1xuICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICBqb2ludF9jbGljazogJ2Fzc2V0cy9hdWRpby9qb2ludF9jbGljay53YXYnLFxuICBqb2ludF9zbmFwOiAnYXNzZXRzL2F1ZGlvL2pvaW50X3NuYXAud2F2JyxcbiAgYmFyYmVsbF9jbGFuazogJ2Fzc2V0cy9hdWRpby9iYXJiZWxsX2NsYW5rLndhdicsXG4gIHNvY2Nlcl9raWNrOiAnYXNzZXRzL2F1ZGlvL3NvY2Nlcl9raWNrLndhdicsXG4gIHJ1bmdfZ3JhYjogJ2Fzc2V0cy9hdWRpby9ydW5nX2dyYWIud2F2JyxcbiAgc3RyYWluX3dhcm46ICdhc3NldHMvYXVkaW8vc3RyYWluX3dhcm4ud2F2JyxcbiAgc3VjY2Vzc19jaGltZTogJ2Fzc2V0cy9hdWRpby9zdWNjZXNzX2NoaW1lLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgTGFiQXVkaW8ge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVmZmVycyA9IG5ldyBNYXA8U2Z4S2V5LCBBdWRpb0J1ZmZlcj4oKTtcbiAgcHJpdmF0ZSBiZ21FbDogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGh1bU9zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBodW1HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGh1bUZpbHRlcjogQmlxdWFkRmlsdGVyTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkaW5nU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RQbGF5ZWQgPSBuZXcgTWFwPFNmeEtleSwgbnVtYmVyPigpO1xuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgaWYgKHRoaXMuY3R4ICYmIHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5iZ21FbCAmJiAhdGhpcy5tdXRlZCAmJiB0aGlzLmJnbUVsLnBhdXNlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG5cbiAgICB0cnkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNldHVwVGVuc2lvbkh1bSgpO1xuICAgICAgICB0aGlzLnByZWxvYWRCdWZmZXJzKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBBdWRpb0NvbnRleHQgdW5hdmFpbGFibGVcbiAgICB9XG5cbiAgICB0cnkge1xuICAgICAgdGhpcy5iZ21FbCA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2xhYl9iZ20ubXAzJyk7XG4gICAgICB0aGlzLmJnbUVsLmxvb3AgPSB0cnVlO1xuICAgICAgdGhpcy5iZ21FbC52b2x1bWUgPSB0aGlzLm11dGVkID8gMCA6IDAuMjg7XG4gICAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIEJHTSBwbGF5YmFjayBlcnJvclxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBUZW5zaW9uSHVtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5odW1Pc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICB0aGlzLmh1bUZpbHRlciA9IHRoaXMuY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgdGhpcy5odW1HYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuXG4gICAgICB0aGlzLmh1bU9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIHRoaXMuaHVtT3NjLmZyZXF1ZW5jeS52YWx1ZSA9IDY4O1xuXG4gICAgICB0aGlzLmh1bUZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgdGhpcy5odW1GaWx0ZXIuZnJlcXVlbmN5LnZhbHVlID0gMjEwO1xuICAgICAgdGhpcy5odW1GaWx0ZXIuUS52YWx1ZSA9IDIuNTtcblxuICAgICAgdGhpcy5odW1HYWluLmdhaW4udmFsdWUgPSAwLjA7XG5cbiAgICAgIHRoaXMuaHVtT3NjLmNvbm5lY3QodGhpcy5odW1GaWx0ZXIpO1xuICAgICAgdGhpcy5odW1GaWx0ZXIuY29ubmVjdCh0aGlzLmh1bUdhaW4pO1xuICAgICAgdGhpcy5odW1HYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgdGhpcy5odW1Pc2Muc3RhcnQoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBodW0gc2V0dXAgZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwcmVsb2FkQnVmZmVycygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sb2FkaW5nU3RhcnRlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICB0aGlzLmxvYWRpbmdTdGFydGVkID0gdHJ1ZTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcblxuICAgIChPYmplY3Qua2V5cyhTRlhfRklMRVMpIGFzIFNmeEtleVtdKS5mb3JFYWNoKChrZXkpID0+IHtcbiAgICAgIGZldGNoKFNGWF9GSUxFU1trZXldKVxuICAgICAgICAudGhlbigocmVzKSA9PiAocmVzLm9rID8gcmVzLmFycmF5QnVmZmVyKCkgOiBudWxsKSlcbiAgICAgICAgLnRoZW4oKGJ1ZikgPT4gKGJ1ZiA/IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnVmKSA6IG51bGwpKVxuICAgICAgICAudGhlbigoZGVjb2RlZCkgPT4ge1xuICAgICAgICAgIGlmIChkZWNvZGVkKSB0aGlzLmJ1ZmZlcnMuc2V0KGtleSwgZGVjb2RlZCk7XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlO1xuICAgIGlmICh0aGlzLmJnbUVsKSB7XG4gICAgICB0aGlzLmJnbUVsLnZvbHVtZSA9IG11dGUgPyAwIDogMC4yODtcbiAgICAgIGlmIChtdXRlKSB7XG4gICAgICAgIHRoaXMuYmdtRWwucGF1c2UoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmh1bUdhaW4gJiYgdGhpcy5jdHgpIHtcbiAgICAgIHRoaXMuaHVtR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSgwLCB0aGlzLmN0eC5jdXJyZW50VGltZSwgMC4wNCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLnBsYXkoJ3VpX2NsaWNrJywgMC41KTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlVGVuc2lvbkh1bSh0b3RhbFRlbnNpb246IG51bWJlciwgc3RyYWluOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLmh1bUdhaW4gfHwgIXRoaXMuaHVtT3NjIHx8ICF0aGlzLmh1bUZpbHRlcikgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGlmICh0aGlzLm11dGVkIHx8IHRvdGFsVGVuc2lvbiA8IDAuMDQpIHtcbiAgICAgIHRoaXMuaHVtR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSgwLCBub3csIDAuMDYpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGNsYW1wZWRUID0gTWF0aC5taW4oMSwgdG90YWxUZW5zaW9uKTtcbiAgICBjb25zdCB0YXJnZXRHYWluID0gMC4wMjUgKyBjbGFtcGVkVCAqIDAuMDQ1ICsgc3RyYWluICogMC4wNDtcbiAgICBjb25zdCB0YXJnZXRGcmVxID0gNjQgKyBjbGFtcGVkVCAqIDYyICsgc3RyYWluICogNDU7XG4gICAgY29uc3QgdGFyZ2V0Q3V0b2ZmID0gMTgwICsgY2xhbXBlZFQgKiAyNjAgKyBzdHJhaW4gKiA0MDA7XG5cbiAgICB0aGlzLmh1bUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUodGFyZ2V0R2Fpbiwgbm93LCAwLjA1KTtcbiAgICB0aGlzLmh1bU9zYy5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKHRhcmdldEZyZXEsIG5vdywgMC4wNSk7XG4gICAgdGhpcy5odW1GaWx0ZXIuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSh0YXJnZXRDdXRvZmYsIG5vdywgMC4wNSk7XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgdm9sdW1lID0gMC44LCBtaW5JbnRlcnZhbE1zID0gODApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcblxuICAgIGNvbnN0IG5vd01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgY29uc3QgcHJldiA9IHRoaXMubGFzdFBsYXllZC5nZXQoa2V5KSA/PyAwO1xuICAgIGlmIChub3dNcyAtIHByZXYgPCBtaW5JbnRlcnZhbE1zKSByZXR1cm47XG4gICAgdGhpcy5sYXN0UGxheWVkLnNldChrZXksIG5vd01zKTtcblxuICAgIGNvbnN0IGJ1ZiA9IHRoaXMuYnVmZmVycy5nZXQoa2V5KTtcbiAgICBpZiAoIWJ1ZikgcmV0dXJuO1xuXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNyYy5idWZmZXIgPSBidWY7XG4gICAgICBnYWluLmdhaW4udmFsdWUgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB2b2x1bWUpKTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHBsYXliYWNrIGVycm9yc1xuICAgIH1cbiAgfVxufVxuIiwgIi8vIFRoaW4gcG9ydGFibGUgd3JhcHBlciBhcm91bmQgd2luZG93LnBpbGxvd2ZvcnQuKiB3aXRoIHNhZmUgbG9jYWwgZmFsbGJhY2tzXG5cbmNvbnN0IG1lbW9yeVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlZFN0cmluZyhrZXk6IHN0cmluZyk6IFByb21pc2U8c3RyaW5nIHwgbnVsbD4ge1xuICB0cnkge1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZT8uZ2V0KSB7XG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLmdldChrZXkpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKHJlc3VsdCAhPT0gbnVsbCAmJiByZXN1bHQgIT09IHVuZGVmaW5lZCkgcmV0dXJuIHJlc3VsdDtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGwgdGhyb3VnaCB0byBzYWZlIGxvY2FsIGZhbGxiYWNrXG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IHZhbCA9IHdpbmRvdy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAodmFsICE9PSBudWxsKSByZXR1cm4gdmFsO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIFNlY3VyaXR5RXJyb3IgXHUyMDE0IHVzZSBpbi1tZW1vcnkgTWFwXG4gIH1cblxuICByZXR1cm4gbWVtb3J5U3RvcmUuZ2V0KGtleSkgPz8gbnVsbDtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdHJpbmcoa2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgbWVtb3J5U3RvcmUuc2V0KGtleSwgdmFsdWUpO1xuXG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5zZXQpIHtcbiAgICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpLFxuICAgICAgICBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbCB0aHJvdWdoXG4gIH1cblxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCB2YWx1ZSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBzYW5kYm94ZWQgaWZyYW1lXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHZpYnJhdGVQdWxzZShtcyA9IDE1KTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgIT09ICd1bmRlZmluZWQnICYmIHR5cGVvZiBuYXZpZ2F0b3IudmlicmF0ZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGUobXMpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gVW5zdXBwb3J0ZWRcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IExhYkF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgdmlicmF0ZVB1bHNlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgQW5hdG9taWNhbFJlbmRlcmVyIH0gZnJvbSAnLi4vc2ltL2FuYXRvbWljYWxSZW5kZXJlcic7XG5pbXBvcnQgeyBCQUxMX1JBRElVUywgQmlvbWVjaGFuaWNhbFNpbSwgR09BTF9UT1BfWSwgR09BTF9YLCBHUk9VTkRfWSB9IGZyb20gJy4uL3NpbS9iaW9tZWNoYW5pY3MnO1xuaW1wb3J0IHsgQ2hhbGxlbmdlSWQsIFNpbUV2ZW50IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU3BhcmtQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgc2ltITogQmlvbWVjaGFuaWNhbFNpbTtcbiAgcHVibGljIGF1ZGlvITogTGFiQXVkaW87XG4gIHB1YmxpYyBvbkh1ZFN5bmM/OiAoKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBhbmF0b215ITogQW5hdG9taWNhbFJlbmRlcmVyO1xuICBwcml2YXRlIHBsYXRlTGVmdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwbGF0ZVJpZ2h0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJhbGxTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ29hbFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHNwYXJrczogU3BhcmtQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgc3RhZ2VDeCA9IDY0MDtcbiAgcHJpdmF0ZSBzdGFnZUN5ID0gMzAwO1xuICBwcml2YXRlIHN0YWdlU2NhbGUgPSAxO1xuXG4gIHByaXZhdGUga2V5c0hlbGQgPSB7XG4gICAgcTogZmFsc2UsXG4gICAgYTogZmFsc2UsXG4gICAgdzogZmFsc2UsXG4gICAgczogZmFsc2UsXG4gIH07XG4gIHByaXZhdGUgcHJldkdhbWVwYWRCdG5zID0ge1xuICAgIGxiOiBmYWxzZSxcbiAgICBsdDogZmFsc2UsXG4gICAgcmI6IGZhbHNlLFxuICAgIHJ0OiBmYWxzZSxcbiAgfTtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIGtleURvd25IYW5kbGVyPzogKGU6IEtleWJvYXJkRXZlbnQpID0+IHZvaWQ7XG4gIHByaXZhdGUga2V5VXBIYW5kbGVyPzogKGU6IEtleWJvYXJkRXZlbnQpID0+IHZvaWQ7XG4gIHByaXZhdGUgdWlTeW5jQWNjdW0gPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdMYWJTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YT86IHsgc2ltPzogQmlvbWVjaGFuaWNhbFNpbTsgYXVkaW8/OiBMYWJBdWRpbzsgb25IdWRTeW5jPzogKCkgPT4gdm9pZCB9KTogdm9pZCB7XG4gICAgaWYgKGRhdGE/LnNpbSkgdGhpcy5zaW0gPSBkYXRhLnNpbTtcbiAgICBpZiAoZGF0YT8uYXVkaW8pIHRoaXMuYXVkaW8gPSBkYXRhLmF1ZGlvO1xuICAgIGlmIChkYXRhPy5vbkh1ZFN5bmMpIHRoaXMub25IdWRTeW5jID0gZGF0YS5vbkh1ZFN5bmM7XG4gICAgaWYgKCF0aGlzLnNpbSkgdGhpcy5zaW0gPSBuZXcgQmlvbWVjaGFuaWNhbFNpbSgpO1xuICAgIGlmICghdGhpcy5hdWRpbykgdGhpcy5hdWRpbyA9IG5ldyBMYWJBdWRpbygpO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5rZXlzSGVsZCA9IHsgcTogZmFsc2UsIGE6IGZhbHNlLCB3OiBmYWxzZSwgczogZmFsc2UgfTtcbiAgICB0aGlzLnVpU3luY0FjY3VtID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2xhYl9iZycpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhYl9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvbGFiX2JsdWVwcmludC5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnYmFyYmVsbF9wbGF0ZScpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JhcmJlbGxfcGxhdGUnLCAnYXNzZXRzL3Nwcml0ZXMvYmFyYmVsbF9wbGF0ZS5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc29jY2VyX2JhbGwnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdzb2NjZXJfYmFsbCcsICdhc3NldHMvc3ByaXRlcy9zb2NjZXJfYmFsbC5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnZ29hbF9uZXQnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdnb2FsX25ldCcsICdhc3NldHMvc3ByaXRlcy9nb2FsX25ldC5wbmcnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsYWJfYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gUmFzdGVyIHByb3BzIGxheWVyZWQgd2l0aCBhbmF0b21pY2FsIGdyYXBoaWNzXG4gICAgdGhpcy5wbGF0ZUxlZnQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmFyYmVsbF9wbGF0ZScpLnNldERlcHRoKDI0KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnBsYXRlUmlnaHQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmFyYmVsbF9wbGF0ZScpLnNldERlcHRoKDI0KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmdvYWxTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ29hbF9uZXQnKS5zZXRPcmlnaW4oMC4wOCwgMS4wKS5zZXREZXB0aCgxOCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5iYWxsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NvY2Nlcl9iYWxsJykuc2V0RGVwdGgoMjUpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5hbmF0b215ID0gbmV3IEFuYXRvbWljYWxSZW5kZXJlcih0aGlzKTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzNSk7XG5cbiAgICB0aGlzLnVwZGF0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMudXBkYXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMua2V5RG93bkhhbmRsZXIgPSAoZTogS2V5Ym9hcmRFdmVudCkgPT4gdGhpcy5oYW5kbGVLZXkoZSwgdHJ1ZSk7XG4gICAgdGhpcy5rZXlVcEhhbmRsZXIgPSAoZTogS2V5Ym9hcmRFdmVudCkgPT4gdGhpcy5oYW5kbGVLZXkoZSwgZmFsc2UpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5rZXlEb3duSGFuZGxlcik7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleXVwJywgdGhpcy5rZXlVcEhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIGlmICh0aGlzLmtleURvd25IYW5kbGVyKSB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMua2V5RG93bkhhbmRsZXIpO1xuICAgICAgaWYgKHRoaXMua2V5VXBIYW5kbGVyKSB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5dXAnLCB0aGlzLmtleVVwSGFuZGxlcik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUtleShlOiBLZXlib2FyZEV2ZW50LCBkb3duOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltLmRlbW9Nb2RlKSByZXR1cm47XG4gICAgY29uc3QgayA9IGUua2V5LnRvTG93ZXJDYXNlKCk7XG4gICAgaWYgKGsgPT09ICdxJyB8fCBrID09PSAnYScgfHwgayA9PT0gJ3cnIHx8IGsgPT09ICdzJykge1xuICAgICAgaWYgKGRvd24pIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zaW0ubW9kZSAhPT0gJ21hbnVhbCcpIHJldHVybjtcbiAgICAgIHRoaXMua2V5c0hlbGRba10gPSBkb3duO1xuICAgICAgaWYgKGsgPT09ICdxJykgdGhpcy5zaW0uc2V0TWFudWFsSW5wdXQoMCwgJ2ZsZXgnLCBkb3duKTtcbiAgICAgIGlmIChrID09PSAnYScpIHRoaXMuc2ltLnNldE1hbnVhbElucHV0KDAsICdleHQnLCBkb3duKTtcbiAgICAgIGlmIChrID09PSAndycpIHRoaXMuc2ltLnNldE1hbnVhbElucHV0KDEsICdmbGV4JywgZG93bik7XG4gICAgICBpZiAoayA9PT0gJ3MnKSB0aGlzLnNpbS5zZXRNYW51YWxJbnB1dCgxLCAnZXh0JywgZG93bik7XG4gICAgfSBlbHNlIGlmIChkb3duICYmIGsgPT09ICcxJykge1xuICAgICAgdGhpcy5zd2l0Y2hDaGFsbGVuZ2UoJ3dlaWdodCcpO1xuICAgIH0gZWxzZSBpZiAoZG93biAmJiBrID09PSAnMicpIHtcbiAgICAgIHRoaXMuc3dpdGNoQ2hhbGxlbmdlKCdzb2NjZXInKTtcbiAgICB9IGVsc2UgaWYgKGRvd24gJiYgayA9PT0gJzMnKSB7XG4gICAgICB0aGlzLnN3aXRjaENoYWxsZW5nZSgnbGFkZGVyJyk7XG4gICAgfSBlbHNlIGlmIChkb3duICYmIGsgPT09ICdyJykge1xuICAgICAgdGhpcy5zaW0uc2V0dXBDaGFsbGVuZ2UodGhpcy5zaW0uY2hhbGxlbmdlKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjYpO1xuICAgICAgdGhpcy5vbkh1ZFN5bmM/LigpO1xuICAgIH0gZWxzZSBpZiAoZG93biAmJiBrID09PSAnICcgJiYgdGhpcy5zaW0ubW9kZSA9PT0gJ3NlcXVlbmNlJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgaWYgKHRoaXMuc2ltLnNlcVJ1bm5pbmcpIHRoaXMuc2ltLnN0b3BTZXF1ZW5jZSgpO1xuICAgICAgZWxzZSB0aGlzLnNpbS5zdGFydFNlcXVlbmNlKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC42KTtcbiAgICAgIHRoaXMub25IdWRTeW5jPy4oKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3dpdGNoQ2hhbGxlbmdlKGlkOiBDaGFsbGVuZ2VJZCk6IHZvaWQge1xuICAgIHRoaXMuc2ltLnNldHVwQ2hhbGxlbmdlKGlkKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC42NSk7XG4gICAgdGhpcy5vbkh1ZFN5bmM/LigpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVMYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdJbWFnZSkgcmV0dXJuO1xuICAgIC8vIENvdmVyIGJhY2tncm91bmQgY2xlYW5seVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIDIwNDgsIGhlaWdodCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFJlc2VydmUgdmVydGljYWwgc3BhY2UgZm9yIHRvcCBIVUQgYW5kIGJvdHRvbSBjb25zb2xlIHNvIEdST1VORF9ZIHNpdHMgY2xlYW5seSBhYm92ZSB0aGUgY29uc29sZVxuICAgIGNvbnN0IHRvcFJlc2VydmUgPSB0aGlzLnNpbS5kZW1vTW9kZSA/IDI0IDogaGVpZ2h0IDwgNTIwID8gNDggOiA2NDtcbiAgICBjb25zdCBib3R0b21SZXNlcnZlID0gdGhpcy5zaW0uZGVtb01vZGUgPyAyOCA6IGhlaWdodCA8IDUyMCA/IDE2OCA6IDIxMjtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxNjAsIGhlaWdodCAtIHRvcFJlc2VydmUgLSBib3R0b21SZXNlcnZlKTtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgzMjAsIHdpZHRoIC0gMzIpO1xuXG4gICAgLy8gVmlydHVhbCBzdGFnZSBzcGFucyB4OiBbLTM4MC4uNDIwXSAoODAwcHgpLCB5OiBbLTIwMC4uMjEwXSAoNDEwcHgpXG4gICAgdGhpcy5zdGFnZVNjYWxlID0gTWF0aC5taW4oYXZhaWxXIC8gODIwLCBhdmFpbEggLyA0MTAsIDEuMjUpO1xuICAgIHRoaXMuc3RhZ2VDeCA9IHRoaXMuc2ltLmRlbW9Nb2RlID8gd2lkdGggKiAwLjcyIDogd2lkdGggKiAwLjU7XG4gICAgdGhpcy5zdGFnZUN5ID0gdG9wUmVzZXJ2ZSArIGF2YWlsSCAqIDAuNTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwRml4ZWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZCgpO1xuICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuICAgIHRoaXMucHJvY2Vzc0V2ZW50cyh0aGlzLnNpbS5kcmFpbkV2ZW50cygpKTtcbiAgICB0aGlzLnVwZGF0ZVNwYXJrcyhkdCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxIYXJkd2FyZUdhbWVwYWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltLmRlbW9Nb2RlIHx8IHRoaXMuc2ltLm1vZGUgIT09ICdtYW51YWwnKSByZXR1cm47XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgPT09ICd1bmRlZmluZWQnIHx8IHR5cGVvZiBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgIT09ICdmdW5jdGlvbicpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgZ3AgPSBwYWRzICYmIHBhZHNbMF07XG4gICAgaWYgKCFncCkgcmV0dXJuO1xuXG4gICAgY29uc3QgbGIgPSBCb29sZWFuKGdwLmJ1dHRvbnNbNF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IGx0ID0gQm9vbGVhbihncC5idXR0b25zWzZdPy5wcmVzc2VkIHx8IChncC5idXR0b25zWzZdPy52YWx1ZSA/PyAwKSA+IDAuMzUpO1xuICAgIGNvbnN0IHJiID0gQm9vbGVhbihncC5idXR0b25zWzVdPy5wcmVzc2VkKTtcbiAgICBjb25zdCBydCA9IEJvb2xlYW4oZ3AuYnV0dG9uc1s3XT8ucHJlc3NlZCB8fCAoZ3AuYnV0dG9uc1s3XT8udmFsdWUgPz8gMCkgPiAwLjM1KTtcblxuICAgIGlmIChsYiAhPT0gdGhpcy5wcmV2R2FtZXBhZEJ0bnMubGIpIHtcbiAgICAgIHRoaXMucHJldkdhbWVwYWRCdG5zLmxiID0gbGI7XG4gICAgICB0aGlzLnNpbS5zZXRNYW51YWxJbnB1dCgwLCAnZmxleCcsIGxiIHx8IHRoaXMua2V5c0hlbGQucSk7XG4gICAgfVxuICAgIGlmIChsdCAhPT0gdGhpcy5wcmV2R2FtZXBhZEJ0bnMubHQpIHtcbiAgICAgIHRoaXMucHJldkdhbWVwYWRCdG5zLmx0ID0gbHQ7XG4gICAgICB0aGlzLnNpbS5zZXRNYW51YWxJbnB1dCgwLCAnZXh0JywgbHQgfHwgdGhpcy5rZXlzSGVsZC5hKTtcbiAgICB9XG4gICAgaWYgKHJiICE9PSB0aGlzLnByZXZHYW1lcGFkQnRucy5yYikge1xuICAgICAgdGhpcy5wcmV2R2FtZXBhZEJ0bnMucmIgPSByYjtcbiAgICAgIHRoaXMuc2ltLnNldE1hbnVhbElucHV0KDEsICdmbGV4JywgcmIgfHwgdGhpcy5rZXlzSGVsZC53KTtcbiAgICB9XG4gICAgaWYgKHJ0ICE9PSB0aGlzLnByZXZHYW1lcGFkQnRucy5ydCkge1xuICAgICAgdGhpcy5wcmV2R2FtZXBhZEJ0bnMucnQgPSBydDtcbiAgICAgIHRoaXMuc2ltLnNldE1hbnVhbElucHV0KDEsICdleHQnLCBydCB8fCB0aGlzLmtleXNIZWxkLnMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcHJvY2Vzc0V2ZW50cyhldmVudHM6IFNpbUV2ZW50W10pOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGV2IG9mIGV2ZW50cykge1xuICAgICAgc3dpdGNoIChldi50eXBlKSB7XG4gICAgICAgIGNhc2UgJ2pvaW50X3NuYXAnOlxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnam9pbnRfc25hcCcsIDAuOSwgMjUwKTtcbiAgICAgICAgICB2aWJyYXRlUHVsc2UoNDUpO1xuICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIyMCwgMC4wMDgpO1xuICAgICAgICAgIHRoaXMuc3Bhd25TcGFya3ModGhpcy5zaW0uZ2V0R2VvbWV0cnkoKS5qb2ludFgsIHRoaXMuc2ltLmdldEdlb21ldHJ5KCkuam9pbnRZLCAweGZmMmE0YiwgMTgpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdmbG9wcHlfZHJvcCc6XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzdHJhaW5fd2FybicsIDAuODUsIDM1MCk7XG4gICAgICAgICAgdmlicmF0ZVB1bHNlKDI1KTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAndmlicmF0aW9uX3N0cmFpbic6XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzdHJhaW5fd2FybicsIDAuNTUsIDUwMCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2ZhdGlndWVfd2Fybic6XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzdHJhaW5fd2FybicsIDAuNDUsIDkwMCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2JhcmJlbGxfY2xhbmsnOlxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnYmFyYmVsbF9jbGFuaycsIDAuODUsIDIyMCk7XG4gICAgICAgICAgdmlicmF0ZVB1bHNlKDIwKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnc29jY2VyX2tpY2snOlxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc29jY2VyX2tpY2snLCAwLjksIDEyMCk7XG4gICAgICAgICAgdmlicmF0ZVB1bHNlKDIwKTtcbiAgICAgICAgICBpZiAoZXYueCAhPT0gdW5kZWZpbmVkICYmIGV2LnkgIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhldi54LCBldi55LCAweDM4YmRmOCwgMTIpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnZ29hbF9zY29yZWQnOlxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3VjY2Vzc19jaGltZScsIDAuOSwgMzAwKTtcbiAgICAgICAgICB2aWJyYXRlUHVsc2UoMzApO1xuICAgICAgICAgIGlmIChldi54ICE9PSB1bmRlZmluZWQgJiYgZXYueSAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgICAgICB0aGlzLnNwYXduU3BhcmtzKGV2LngsIGV2LnksIDB4MTBiOTgxLCAyNCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdydW5nX2dyYWInOlxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgncnVuZ19ncmFiJywgMC43NSwgMTQwKTtcbiAgICAgICAgICBpZiAoZXYueCAhPT0gdW5kZWZpbmVkICYmIGV2LnkgIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhldi54LCBldi55LCAweDM4YmRmOCwgOCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdjaGFsbGVuZ2VfY29tcGxldGUnOlxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3VjY2Vzc19jaGltZScsIDAuOSwgMzAwKTtcbiAgICAgICAgICB2aWJyYXRlUHVsc2UoMzApO1xuICAgICAgICAgIGlmIChldi54ICE9PSB1bmRlZmluZWQgJiYgZXYueSAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgICAgICB0aGlzLnNwYXduU3BhcmtzKGV2LngsIGV2LnksIDB4MTBiOTgxLCAyNCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdqb2ludF9jbGljayc6XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdqb2ludF9jbGljaycsIDAuNTUsIDE2MCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrcyh3eDogbnVtYmVyLCB3eTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA2MCArIE1hdGgucmFuZG9tKCkgKiAxOTA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeDogd3gsXG4gICAgICAgIHk6IHd5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSA0MCxcbiAgICAgICAgbGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBtYXhMaWZlOiAwLjgsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3BhcmtzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC52eSArPSAzMjAgKiBkdDtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnVwZGF0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zdGVwRml4ZWQoZHQpO1xuXG4gICAgLy8gVXBkYXRlIGNvbnRpbnVvdXMgbXVzY2xlIHRlbnNpb24gaHVtXG4gICAgY29uc3QgdG90YWxBY3QgPVxuICAgICAgKHRoaXMuc2ltLnBhaXIwLmZsZXhvci5hY3RpdmF0aW9uICtcbiAgICAgICAgdGhpcy5zaW0ucGFpcjAuZXh0ZW5zb3IuYWN0aXZhdGlvbiArXG4gICAgICAgIHRoaXMuc2ltLnBhaXIxLmZsZXhvci5hY3RpdmF0aW9uICtcbiAgICAgICAgdGhpcy5zaW0ucGFpcjEuZXh0ZW5zb3IuYWN0aXZhdGlvbikgKlxuICAgICAgMC41O1xuICAgIGNvbnN0IG1heFN0cmFpbiA9IE1hdGgubWF4KHRoaXMuc2ltLnBhaXIwLnZpYnJhdGlvblN0cmFpbiwgdGhpcy5zaW0ucGFpcjEudmlicmF0aW9uU3RyYWluKTtcbiAgICB0aGlzLmF1ZGlvLnVwZGF0ZVRlbnNpb25IdW0odGhpcy5zaW0uZGVtb01vZGUgPyAwIDogdG90YWxBY3QsIG1heFN0cmFpbik7XG5cbiAgICAvLyBSZW5kZXIgYW5hdG9taWNhbCBzY2hlbWF0aWMgYm9uZXMsIG11c2NsZXMsIGFyY3NcbiAgICB0aGlzLmFuYXRvbXkucmVuZGVyKHRoaXMuc2ltLCB0aGlzLnN0YWdlQ3gsIHRoaXMuc3RhZ2VDeSwgdGhpcy5zdGFnZVNjYWxlKTtcbiAgICB0aGlzLnN5bmNSYXN0ZXJQcm9wcygpO1xuICAgIHRoaXMucmVuZGVyU3BhcmtzKCk7XG5cbiAgICAvLyBUaHJvdHRsZSBET00gSFVEIHVwZGF0ZXMgdG8gfjIwSHogZm9yIHNtb290aCB6ZXJvLWphbmsgVUlcbiAgICB0aGlzLnVpU3luY0FjY3VtICs9IGR0O1xuICAgIGlmICh0aGlzLnVpU3luY0FjY3VtID49IDAuMDUpIHtcbiAgICAgIHRoaXMudWlTeW5jQWNjdW0gPSAwO1xuICAgICAgdGhpcy5vbkh1ZFN5bmM/LigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY1Jhc3RlclByb3BzKCk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdGhpcy5zdGFnZUN4O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5zdGFnZUN5O1xuICAgIGNvbnN0IHNjID0gdGhpcy5zdGFnZVNjYWxlO1xuXG4gICAgaWYgKHRoaXMuc2ltLmNoYWxsZW5nZSA9PT0gJ3dlaWdodCcpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLnNpbS5nZXRHZW9tZXRyeSgpO1xuICAgICAgY29uc3QgYmFyWCA9IGcudGlwWDtcbiAgICAgIGNvbnN0IGJhclkgPSB0aGlzLnNpbS53ZWlnaHQuYmFyYmVsbERyb3BwZWQgPyB0aGlzLnNpbS53ZWlnaHQuZHJvcHBlZFkgOiBnLnRpcFk7XG4gICAgICBjb25zdCBzd2F5ID0gdGhpcy5zaW0ud2VpZ2h0LmJhcmJlbGxEcm9wcGVkID8gMCA6IHRoaXMuc2ltLndlaWdodC5iYXJiZWxsU3dheTtcbiAgICAgIGNvbnN0IHBsYXRlT2Zmc2V0ID0gNDY7XG4gICAgICBjb25zdCBwbGF0ZVNjYWxlID0gKHRoaXMuc2ltLndlaWdodC53ZWlnaHRLZyA9PT0gMjAgPyAwLjI0IDogdGhpcy5zaW0ud2VpZ2h0LndlaWdodEtnID09PSA0NSA/IDAuMzEgOiAwLjM5KSAqIHNjO1xuXG4gICAgICBjb25zdCBseCA9IGJhclggLSBNYXRoLmNvcyhzd2F5KSAqIHBsYXRlT2Zmc2V0O1xuICAgICAgY29uc3QgbHkgPSBiYXJZIC0gTWF0aC5zaW4oc3dheSkgKiBwbGF0ZU9mZnNldDtcbiAgICAgIGNvbnN0IHJ4ID0gYmFyWCArIE1hdGguY29zKHN3YXkpICogcGxhdGVPZmZzZXQ7XG4gICAgICBjb25zdCByeSA9IGJhclkgKyBNYXRoLnNpbihzd2F5KSAqIHBsYXRlT2Zmc2V0O1xuXG4gICAgICB0aGlzLnBsYXRlTGVmdC5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKGN4ICsgbHggKiBzYywgY3kgKyBseSAqIHNjKS5zZXRTY2FsZShwbGF0ZVNjYWxlKS5zZXRSb3RhdGlvbihzd2F5KTtcbiAgICAgIHRoaXMucGxhdGVSaWdodC5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKGN4ICsgcnggKiBzYywgY3kgKyByeSAqIHNjKS5zZXRTY2FsZShwbGF0ZVNjYWxlKS5zZXRSb3RhdGlvbihzd2F5KTtcbiAgICAgIHRoaXMuYmFsbFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuZ29hbFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2ltLmNoYWxsZW5nZSA9PT0gJ3NvY2NlcicpIHtcbiAgICAgIHRoaXMucGxhdGVMZWZ0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5wbGF0ZVJpZ2h0LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCBiYWxsU2NhbGUgPSAoKEJBTExfUkFESVVTICogMikgLyAyNDgpICogc2M7XG4gICAgICB0aGlzLmJhbGxTcHJpdGVcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldFBvc2l0aW9uKGN4ICsgdGhpcy5zaW0uc29jY2VyLmJhbGxYICogc2MsIGN5ICsgdGhpcy5zaW0uc29jY2VyLmJhbGxZICogc2MpXG4gICAgICAgIC5zZXRTY2FsZShiYWxsU2NhbGUpXG4gICAgICAgIC5zZXRSb3RhdGlvbih0aGlzLnNpbS5zb2NjZXIuYmFsbEFuZ2xlKTtcblxuICAgICAgLy8gR29hbCBuZXQgKG9wYXF1ZSBib2R5IGlzIDM2MHB4IHRhbGwgaW5zaWRlIDUxMnB4IHRleHR1cmUsIGJvdHRvbS1hbmNob3JlZClcbiAgICAgIGNvbnN0IGdvYWxIID0gR1JPVU5EX1kgLSBHT0FMX1RPUF9ZO1xuICAgICAgY29uc3QgZ29hbFNjYWxlID0gKGdvYWxIIC8gMzYwKSAqIHNjO1xuICAgICAgY29uc3QgcmlwcGxlID0gdGhpcy5zaW0uc29jY2VyLm5ldFJpcHBsZSA+IDAgPyBNYXRoLnNpbih0aGlzLnNpbS50aW1lICogNDIpICogdGhpcy5zaW0uc29jY2VyLm5ldFJpcHBsZSAqIDAuMDQ1IDogMDtcbiAgICAgIHRoaXMuZ29hbFNwcml0ZVxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0UG9zaXRpb24oY3ggKyBHT0FMX1ggKiBzYywgY3kgKyBHUk9VTkRfWSAqIHNjKVxuICAgICAgICAuc2V0U2NhbGUoZ29hbFNjYWxlICogKDEgKyByaXBwbGUpLCBnb2FsU2NhbGUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYXRlTGVmdC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMucGxhdGVSaWdodC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuYmFsbFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuZ29hbFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNwYXJrcygpOiB2b2lkIHtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc3BhcmtzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIHRoaXMuZnhHZnguc2V0UG9zaXRpb24odGhpcy5zdGFnZUN4LCB0aGlzLnN0YWdlQ3kpO1xuICAgIHRoaXMuZnhHZnguc2V0U2NhbGUodGhpcy5zdGFnZVNjYWxlKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplICogYWxwaGEpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEFsZXJ0QmFubmVyLFxuICBCYW5uZXJUb25lLFxuICBDaGFsbGVuZ2VJZCxcbiAgQ29udHJvbE1vZGUsXG4gIEpvaW50UGFpclN0YXRlLFxuICBMYWRkZXJDaGFsbGVuZ2VTdGF0ZSxcbiAgTXVzY2xlU3RhdGUsXG4gIFBhaXJBY3Rpb24sXG4gIFNlcXVlbmNlU3RlcCxcbiAgU2ltRXZlbnQsXG4gIFNvY2NlckNoYWxsZW5nZVN0YXRlLFxuICBXZWlnaHRDaGFsbGVuZ2VTdGF0ZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIExpbWJHZW9tZXRyeSB7XG4gIG9yaWdpblg6IG51bWJlcjtcbiAgb3JpZ2luWTogbnVtYmVyO1xuICBqb2ludFg6IG51bWJlcjtcbiAgam9pbnRZOiBudW1iZXI7XG4gIHRpcFg6IG51bWJlcjtcbiAgdGlwWTogbnVtYmVyO1xuICBzZWcxQW5nbGU6IG51bWJlcjtcbiAgc2VnMkFuZ2xlOiBudW1iZXI7XG4gIC8vIFNlY29uZGFyeSBsaW1iIGZvciBsYWRkZXIgY2xpbWIgKGxlZylcbiAgaGlwWD86IG51bWJlcjtcbiAgaGlwWT86IG51bWJlcjtcbiAga25lZVg/OiBudW1iZXI7XG4gIGtuZWVZPzogbnVtYmVyO1xuICBmb290WD86IG51bWJlcjtcbiAgZm9vdFk/OiBudW1iZXI7XG59XG5cbmV4cG9ydCBjb25zdCBMQURERVJfWCA9IDY4O1xuZXhwb3J0IGNvbnN0IExBRERFUl9SVU5HU19ZID0gWzE1NSwgOTUsIDM1LCAtMjUsIC04NSwgLTE0NV07XG5leHBvcnQgY29uc3QgR1JPVU5EX1kgPSAxOTA7XG5leHBvcnQgY29uc3QgR09BTF9YID0gMjg1O1xuZXhwb3J0IGNvbnN0IEdPQUxfVE9QX1kgPSAyMjtcbmV4cG9ydCBjb25zdCBCQUxMX1JBRElVUyA9IDIyO1xuXG5mdW5jdGlvbiBtYWtlTXVzY2xlKG5hbWU6IHN0cmluZywgcm9sZTogc3RyaW5nKTogTXVzY2xlU3RhdGUge1xuICByZXR1cm4ge1xuICAgIG5hbWUsXG4gICAgcm9sZSxcbiAgICBhY3RpdmF0aW9uOiAwLFxuICAgIGlucHV0OiBmYWxzZSxcbiAgICBmYXRpZ3VlOiAwLFxuICAgIGxvYWRQdWxzZTogMCxcbiAgfTtcbn1cblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBtaW46IG51bWJlciwgbWF4OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLm1pbihtYXgsIHYpKTtcbn1cblxuZXhwb3J0IGNsYXNzIEJpb21lY2hhbmljYWxTaW0ge1xuICBwdWJsaWMgY2hhbGxlbmdlOiBDaGFsbGVuZ2VJZCA9ICd3ZWlnaHQnO1xuICBwdWJsaWMgbW9kZTogQ29udHJvbE1vZGUgPSAnbWFudWFsJztcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIGNvbXBsZXRlZDogUmVjb3JkPENoYWxsZW5nZUlkLCBib29sZWFuPiA9IHtcbiAgICB3ZWlnaHQ6IGZhbHNlLFxuICAgIHNvY2NlcjogZmFsc2UsXG4gICAgbGFkZGVyOiBmYWxzZSxcbiAgfTtcbiAgcHVibGljIHRpbWUgPSAwO1xuICBwdWJsaWMgZGVtb01vZGUgPSB0cnVlOyAvLyBBY3RpdmUgb24gdGl0bGUgc2NyZWVuIGZvciBsaXZlIGFuaW1hdGVkIGZsZXhpbmdcblxuICBwdWJsaWMgcGFpcjAhOiBKb2ludFBhaXJTdGF0ZTtcbiAgcHVibGljIHBhaXIxITogSm9pbnRQYWlyU3RhdGU7XG5cbiAgcHVibGljIHdlaWdodDogV2VpZ2h0Q2hhbGxlbmdlU3RhdGUgPSB7XG4gICAgd2VpZ2h0S2c6IDQ1LFxuICAgIGJhcmJlbGxTd2F5OiAwLFxuICAgIGJhcmJlbGxTd2F5VmVsOiAwLFxuICAgIHByZXZIYW5kWDogMCxcbiAgICBwcmV2SGFuZFk6IDAsXG4gICAgaG9sZFByb2dyZXNzOiAwLFxuICAgIHJlcHNDb21wbGV0ZWQ6IDAsXG4gICAgYmFyYmVsbERyb3BwZWQ6IGZhbHNlLFxuICAgIGRyb3BwZWRZOiAwLFxuICAgIGRyb3BwZWRWZWxZOiAwLFxuICAgIGluVGFyZ2V0Wm9uZTogZmFsc2UsXG4gIH07XG5cbiAgcHVibGljIHNvY2NlcjogU29jY2VyQ2hhbGxlbmdlU3RhdGUgPSB7XG4gICAgYmFsbFg6IC0xMzUsXG4gICAgYmFsbFk6IEdST1VORF9ZIC0gQkFMTF9SQURJVVMsXG4gICAgYmFsbFZ4OiAwLFxuICAgIGJhbGxWeTogMCxcbiAgICBiYWxsU3BpbjogMCxcbiAgICBiYWxsQW5nbGU6IDAsXG4gICAga2lja2VkOiBmYWxzZSxcbiAgICBzY29yZWQ6IGZhbHNlLFxuICAgIGdvYWxzU2NvcmVkOiAwLFxuICAgIG5ldFJpcHBsZTogMCxcbiAgICBzaG90U3BlZWRNcHM6IDAsXG4gICAgcmVzZXRUaW1lcjogMCxcbiAgICBwcmV2Rm9vdFg6IC0yMDAsXG4gICAgcHJldkZvb3RZOiAxNjAsXG4gIH07XG5cbiAgcHVibGljIGxhZGRlcjogTGFkZGVyQ2hhbGxlbmdlU3RhdGUgPSB7XG4gICAgYm9keVk6IDAsXG4gICAgYm9keVZ5OiAwLFxuICAgIGhhbmRMYXRjaGVkUnVuZzogMixcbiAgICBmb290TGF0Y2hlZFJ1bmc6IDAsXG4gICAgaGlnaGVzdFJ1bmc6IDAsXG4gICAgY2xpbWJzQ29tcGxldGVkOiAwLFxuICAgIHByZXZIYW5kWTogMzUsXG4gICAgcHJldkZvb3RZOiAxNTUsXG4gICAgbGFzdEdyYWJiZWRSdW5nOiAtMSxcbiAgfTtcblxuICAvLyBQcm9ncmFtbWFibGUgNC1zdGVwIHNlcXVlbmNlXG4gIHB1YmxpYyBzZXF1ZW5jZTogU2VxdWVuY2VTdGVwW10gPSBbXTtcbiAgcHVibGljIHNlcVJ1bm5pbmcgPSBmYWxzZTtcbiAgcHVibGljIHNlcVN0ZXBJbmRleCA9IDA7XG4gIHB1YmxpYyBzZXFTdGVwVGltZXIgPSAwO1xuXG4gIHB1YmxpYyBiYW5uZXI6IEFsZXJ0QmFubmVyID0geyB0ZXh0OiAnJywgdG9uZTogJ2luZm8nLCB0aW1lcjogMCB9O1xuICBwdWJsaWMgZXZlbnRzOiBTaW1FdmVudFtdID0gW107XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5zZXR1cENoYWxsZW5nZSgnd2VpZ2h0Jyk7XG4gIH1cblxuICBwdWJsaWMgc2V0QmFubmVyKHRleHQ6IHN0cmluZywgdG9uZTogQmFubmVyVG9uZSwgZHVyYXRpb24gPSAyLjIpOiB2b2lkIHtcbiAgICB0aGlzLmJhbm5lciA9IHsgdGV4dCwgdG9uZSwgdGltZXI6IGR1cmF0aW9uIH07XG4gIH1cblxuICBwdWJsaWMgcHVzaEV2ZW50KGV2OiBTaW1FdmVudCk6IHZvaWQge1xuICAgIHRoaXMuZXZlbnRzLnB1c2goZXYpO1xuICB9XG5cbiAgcHVibGljIGRyYWluRXZlbnRzKCk6IFNpbUV2ZW50W10ge1xuICAgIGlmICh0aGlzLmV2ZW50cy5sZW5ndGggPT09IDApIHJldHVybiBbXTtcbiAgICBjb25zdCBvdXQgPSB0aGlzLmV2ZW50cztcbiAgICB0aGlzLmV2ZW50cyA9IFtdO1xuICAgIHJldHVybiBvdXQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0T3B0aW1hbFByZXNldChpZDogQ2hhbGxlbmdlSWQpOiBTZXF1ZW5jZVN0ZXBbXSB7XG4gICAgaWYgKGlkID09PSAnd2VpZ2h0Jykge1xuICAgICAgcmV0dXJuIFtcbiAgICAgICAgeyBwYWlyMDogJ2ZsZXgnLCBwYWlyMTogJ2ZsZXgnLCBkdXJhdGlvbjogMC45IH0sXG4gICAgICAgIHsgcGFpcjA6ICdmbGV4JywgcGFpcjE6ICdmbGV4JywgZHVyYXRpb246IDAuOSB9LFxuICAgICAgICB7IHBhaXIwOiAnZmxleCcsIHBhaXIxOiAnb2ZmJywgZHVyYXRpb246IDAuOSB9LFxuICAgICAgICB7IHBhaXIwOiAnZXh0JywgcGFpcjE6ICdleHQnLCBkdXJhdGlvbjogMC44IH0sXG4gICAgICBdO1xuICAgIH1cbiAgICBpZiAoaWQgPT09ICdzb2NjZXInKSB7XG4gICAgICByZXR1cm4gW1xuICAgICAgICB7IHBhaXIwOiAnZXh0JywgcGFpcjE6ICdleHQnLCBkdXJhdGlvbjogMC42NSB9LFxuICAgICAgICB7IHBhaXIwOiAnZmxleCcsIHBhaXIxOiAnZXh0JywgZHVyYXRpb246IDAuMzUgfSxcbiAgICAgICAgeyBwYWlyMDogJ2ZsZXgnLCBwYWlyMTogJ2ZsZXgnLCBkdXJhdGlvbjogMC41NSB9LFxuICAgICAgICB7IHBhaXIwOiAnb2ZmJywgcGFpcjE6ICdvZmYnLCBkdXJhdGlvbjogMC44IH0sXG4gICAgICBdO1xuICAgIH1cbiAgICAvLyBsYWRkZXI6IGFsdGVybmF0ZSBSZWFjaCtUdWNrIHRoZW4gUHVsbCtQdXNoXG4gICAgcmV0dXJuIFtcbiAgICAgIHsgcGFpcjA6ICdleHQnLCBwYWlyMTogJ2V4dCcsIGR1cmF0aW9uOiAwLjc1IH0sXG4gICAgICB7IHBhaXIwOiAnZmxleCcsIHBhaXIxOiAnZmxleCcsIGR1cmF0aW9uOiAwLjg1IH0sXG4gICAgICB7IHBhaXIwOiAnZXh0JywgcGFpcjE6ICdleHQnLCBkdXJhdGlvbjogMC43NSB9LFxuICAgICAgeyBwYWlyMDogJ2ZsZXgnLCBwYWlyMTogJ2ZsZXgnLCBkdXJhdGlvbjogMC44NSB9LFxuICAgIF07XG4gIH1cblxuICBwdWJsaWMgZ2V0Q29uZmxpY3RQcmVzZXQoKTogU2VxdWVuY2VTdGVwW10ge1xuICAgIHJldHVybiBbXG4gICAgICB7IHBhaXIwOiAnYm90aCcsIHBhaXIxOiAnYm90aCcsIGR1cmF0aW9uOiAxLjAgfSxcbiAgICAgIHsgcGFpcjA6ICdib3RoJywgcGFpcjE6ICdvZmYnLCBkdXJhdGlvbjogMC45IH0sXG4gICAgICB7IHBhaXIwOiAnb2ZmJywgcGFpcjE6ICdvZmYnLCBkdXJhdGlvbjogMC43IH0sXG4gICAgICB7IHBhaXIwOiAnZmxleCcsIHBhaXIxOiAnZXh0JywgZHVyYXRpb246IDAuNiB9LFxuICAgIF07XG4gIH1cblxuICBwdWJsaWMgc2V0dXBDaGFsbGVuZ2UoaWQ6IENoYWxsZW5nZUlkKTogdm9pZCB7XG4gICAgdGhpcy5jaGFsbGVuZ2UgPSBpZDtcbiAgICB0aGlzLnNlcVJ1bm5pbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNlcVN0ZXBJbmRleCA9IDA7XG4gICAgdGhpcy5zZXFTdGVwVGltZXIgPSAwO1xuICAgIHRoaXMuc2VxdWVuY2UgPSB0aGlzLmdldE9wdGltYWxQcmVzZXQoaWQpO1xuXG4gICAgaWYgKGlkID09PSAnd2VpZ2h0Jykge1xuICAgICAgdGhpcy5wYWlyMCA9IHtcbiAgICAgICAgaWQ6ICdlbGJvdycsXG4gICAgICAgIGxhYmVsOiAnRUxCT1cgSElOR0UnLFxuICAgICAgICBhbmdsZTogMC4zNSxcbiAgICAgICAgb21lZ2E6IDAsXG4gICAgICAgIG1pbkFuZ2xlOiAwLjA2LFxuICAgICAgICBtYXhBbmdsZTogMi4zOCxcbiAgICAgICAgcmVzdEFuZ2xlOiAwLjMyLFxuICAgICAgICBmbGV4RGlyOiAxLFxuICAgICAgICBzdHJlbmd0aDogMTIuNSxcbiAgICAgICAgZmxleG9yOiBtYWtlTXVzY2xlKCdCSUNFUFMnLCAnRkxFWE9SIChDVVJMIFVQKScpLFxuICAgICAgICBleHRlbnNvcjogbWFrZU11c2NsZSgnVFJJQ0VQUycsICdFWFRFTlNPUiAoU1RSQUlHSFRFTiknKSxcbiAgICAgICAgc3RyZXNzOiAwLFxuICAgICAgICBjb0NvbnRyYWN0aW9uOiAwLFxuICAgICAgICBjb0NvbnRyYWN0VGltZXI6IDAsXG4gICAgICAgIHZpYnJhdGlvblN0cmFpbjogMCxcbiAgICAgICAgZmxvcHB5VGltZXI6IDAsXG4gICAgICAgIHNuYXBwZWQ6IGZhbHNlLFxuICAgICAgICBzbmFwVGltZXI6IDAsXG4gICAgICAgIGRpc2xvY2F0aW9uWDogMCxcbiAgICAgICAgZGlzbG9jYXRpb25ZOiAwLFxuICAgICAgICBwcmV2QWN0aXZhdGlvblN1bTogMCxcbiAgICAgIH07XG4gICAgICB0aGlzLnBhaXIxID0ge1xuICAgICAgICBpZDogJ3Nob3VsZGVyJyxcbiAgICAgICAgbGFiZWw6ICdTSE9VTERFUiBKT0lOVCcsXG4gICAgICAgIGFuZ2xlOiAwLjI1LFxuICAgICAgICBvbWVnYTogMCxcbiAgICAgICAgbWluQW5nbGU6IC0wLjM1LFxuICAgICAgICBtYXhBbmdsZTogMS41NSxcbiAgICAgICAgcmVzdEFuZ2xlOiAwLjIyLFxuICAgICAgICBmbGV4RGlyOiAxLFxuICAgICAgICBzdHJlbmd0aDogMTEuNSxcbiAgICAgICAgZmxleG9yOiBtYWtlTXVzY2xlKCdERUxUT0lEJywgJ0ZMRVhPUiAoUkFJU0UgQVJNKScpLFxuICAgICAgICBleHRlbnNvcjogbWFrZU11c2NsZSgnTEFUSVNTSU1VUycsICdFWFRFTlNPUiAoTE9XRVIgQVJNKScpLFxuICAgICAgICBzdHJlc3M6IDAsXG4gICAgICAgIGNvQ29udHJhY3Rpb246IDAsXG4gICAgICAgIGNvQ29udHJhY3RUaW1lcjogMCxcbiAgICAgICAgdmlicmF0aW9uU3RyYWluOiAwLFxuICAgICAgICBmbG9wcHlUaW1lcjogMCxcbiAgICAgICAgc25hcHBlZDogZmFsc2UsXG4gICAgICAgIHNuYXBUaW1lcjogMCxcbiAgICAgICAgZGlzbG9jYXRpb25YOiAwLFxuICAgICAgICBkaXNsb2NhdGlvblk6IDAsXG4gICAgICAgIHByZXZBY3RpdmF0aW9uU3VtOiAwLFxuICAgICAgfTtcblxuICAgICAgY29uc3QgZyA9IHRoaXMuZ2V0R2VvbWV0cnkoKTtcbiAgICAgIHRoaXMud2VpZ2h0LmJhcmJlbGxTd2F5ID0gMDtcbiAgICAgIHRoaXMud2VpZ2h0LmJhcmJlbGxTd2F5VmVsID0gMDtcbiAgICAgIHRoaXMud2VpZ2h0LnByZXZIYW5kWCA9IGcudGlwWDtcbiAgICAgIHRoaXMud2VpZ2h0LnByZXZIYW5kWSA9IGcudGlwWTtcbiAgICAgIHRoaXMud2VpZ2h0LmhvbGRQcm9ncmVzcyA9IDA7XG4gICAgICB0aGlzLndlaWdodC5iYXJiZWxsRHJvcHBlZCA9IGZhbHNlO1xuICAgICAgdGhpcy53ZWlnaHQuZHJvcHBlZFkgPSBnLnRpcFk7XG4gICAgICB0aGlzLndlaWdodC5kcm9wcGVkVmVsWSA9IDA7XG4gICAgICB0aGlzLndlaWdodC5pblRhcmdldFpvbmUgPSBmYWxzZTtcbiAgICB9IGVsc2UgaWYgKGlkID09PSAnc29jY2VyJykge1xuICAgICAgdGhpcy5wYWlyMCA9IHtcbiAgICAgICAgaWQ6ICdoaXAnLFxuICAgICAgICBsYWJlbDogJ0hJUCBKT0lOVCcsXG4gICAgICAgIGFuZ2xlOiAtMC4xMixcbiAgICAgICAgb21lZ2E6IDAsXG4gICAgICAgIG1pbkFuZ2xlOiAtMC45NSxcbiAgICAgICAgbWF4QW5nbGU6IDEuMjUsXG4gICAgICAgIHJlc3RBbmdsZTogLTAuMTIsXG4gICAgICAgIGZsZXhEaXI6IDEsXG4gICAgICAgIHN0cmVuZ3RoOiAxNi4wLFxuICAgICAgICBmbGV4b3I6IG1ha2VNdXNjbGUoJ0lMSU9QU09BUycsICdGTEVYT1IgKFNXSU5HIEZXRCknKSxcbiAgICAgICAgZXh0ZW5zb3I6IG1ha2VNdXNjbGUoJ0dMVVRFVVMnLCAnRVhURU5TT1IgKFdJTkQgQkFDSyknKSxcbiAgICAgICAgc3RyZXNzOiAwLFxuICAgICAgICBjb0NvbnRyYWN0aW9uOiAwLFxuICAgICAgICBjb0NvbnRyYWN0VGltZXI6IDAsXG4gICAgICAgIHZpYnJhdGlvblN0cmFpbjogMCxcbiAgICAgICAgZmxvcHB5VGltZXI6IDAsXG4gICAgICAgIHNuYXBwZWQ6IGZhbHNlLFxuICAgICAgICBzbmFwVGltZXI6IDAsXG4gICAgICAgIGRpc2xvY2F0aW9uWDogMCxcbiAgICAgICAgZGlzbG9jYXRpb25ZOiAwLFxuICAgICAgICBwcmV2QWN0aXZhdGlvblN1bTogMCxcbiAgICAgIH07XG4gICAgICB0aGlzLnBhaXIxID0ge1xuICAgICAgICBpZDogJ2tuZWUnLFxuICAgICAgICBsYWJlbDogJ0tORUUgSElOR0UnLFxuICAgICAgICBhbmdsZTogLTAuMjgsXG4gICAgICAgIG9tZWdhOiAwLFxuICAgICAgICBtaW5BbmdsZTogLTIuMDUsXG4gICAgICAgIG1heEFuZ2xlOiAwLjA4LFxuICAgICAgICByZXN0QW5nbGU6IC0wLjI1LFxuICAgICAgICBmbGV4RGlyOiAxLFxuICAgICAgICBzdHJlbmd0aDogMTcuNSxcbiAgICAgICAgZmxleG9yOiBtYWtlTXVzY2xlKCdRVUFEUklDRVBTJywgJ0VYVEVOU09SIChLSUNLIEZXRCknKSxcbiAgICAgICAgZXh0ZW5zb3I6IG1ha2VNdXNjbGUoJ0hBTVNUUklOR1MnLCAnRkxFWE9SIChCRU5EIEJBQ0spJyksXG4gICAgICAgIHN0cmVzczogMCxcbiAgICAgICAgY29Db250cmFjdGlvbjogMCxcbiAgICAgICAgY29Db250cmFjdFRpbWVyOiAwLFxuICAgICAgICB2aWJyYXRpb25TdHJhaW46IDAsXG4gICAgICAgIGZsb3BweVRpbWVyOiAwLFxuICAgICAgICBzbmFwcGVkOiBmYWxzZSxcbiAgICAgICAgc25hcFRpbWVyOiAwLFxuICAgICAgICBkaXNsb2NhdGlvblg6IDAsXG4gICAgICAgIGRpc2xvY2F0aW9uWTogMCxcbiAgICAgICAgcHJldkFjdGl2YXRpb25TdW06IDAsXG4gICAgICB9O1xuXG4gICAgICB0aGlzLnJlc2V0U29jY2VyQmFsbCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMYWRkZXIgQ2xpbWI6IFBhaXIgMCA9IEFybSAoQmljZXBzIFB1bGwgLyBUcmljZXBzIFJlYWNoKSwgUGFpciAxID0gTGVnIChRdWFkcyBQdXNoIC8gSGFtc3RyaW5ncyBUdWNrKVxuICAgICAgdGhpcy5wYWlyMCA9IHtcbiAgICAgICAgaWQ6ICdhcm1fY2xpbWInLFxuICAgICAgICBsYWJlbDogJ0FSTSAoRUxCT1cpJyxcbiAgICAgICAgYW5nbGU6IDEuMTUsXG4gICAgICAgIG9tZWdhOiAwLFxuICAgICAgICBtaW5BbmdsZTogMC4zNSxcbiAgICAgICAgbWF4QW5nbGU6IDIuMjUsXG4gICAgICAgIHJlc3RBbmdsZTogMS4xLFxuICAgICAgICBmbGV4RGlyOiAtMSwgLy8gQmljZXBzIGZsZXggcHVsbHMgaGFuZCBET1dOIHJlbGF0aXZlIHRvIHNob3VsZGVyIChsaWZ0aW5nIGJvZHkgdXAgd2hlbiBsYXRjaGVkISlcbiAgICAgICAgc3RyZW5ndGg6IDEzLjAsXG4gICAgICAgIGZsZXhvcjogbWFrZU11c2NsZSgnQklDRVBTJywgJ1BVTEwgQk9EWSBVUCcpLFxuICAgICAgICBleHRlbnNvcjogbWFrZU11c2NsZSgnVFJJQ0VQUycsICdSRUFDSCBORVhUIFJVTkcnKSxcbiAgICAgICAgc3RyZXNzOiAwLFxuICAgICAgICBjb0NvbnRyYWN0aW9uOiAwLFxuICAgICAgICBjb0NvbnRyYWN0VGltZXI6IDAsXG4gICAgICAgIHZpYnJhdGlvblN0cmFpbjogMCxcbiAgICAgICAgZmxvcHB5VGltZXI6IDAsXG4gICAgICAgIHNuYXBwZWQ6IGZhbHNlLFxuICAgICAgICBzbmFwVGltZXI6IDAsXG4gICAgICAgIGRpc2xvY2F0aW9uWDogMCxcbiAgICAgICAgZGlzbG9jYXRpb25ZOiAwLFxuICAgICAgICBwcmV2QWN0aXZhdGlvblN1bTogMCxcbiAgICAgIH07XG4gICAgICB0aGlzLnBhaXIxID0ge1xuICAgICAgICBpZDogJ2xlZ19jbGltYicsXG4gICAgICAgIGxhYmVsOiAnTEVHIChLTkVFKScsXG4gICAgICAgIGFuZ2xlOiAxLjA1LFxuICAgICAgICBvbWVnYTogMCxcbiAgICAgICAgbWluQW5nbGU6IDAuMzAsXG4gICAgICAgIG1heEFuZ2xlOiAyLjE1LFxuICAgICAgICByZXN0QW5nbGU6IDEuMCxcbiAgICAgICAgZmxleERpcjogLTEsIC8vIFF1YWRzIHB1c2ggZm9vdCBET1dOIHJlbGF0aXZlIHRvIGhpcCAobGlmdGluZyBib2R5IHVwIHdoZW4gbGF0Y2hlZCEpXG4gICAgICAgIHN0cmVuZ3RoOiAxMy41LFxuICAgICAgICBmbGV4b3I6IG1ha2VNdXNjbGUoJ1FVQURSSUNFUFMnLCAnUFVTSCBCT0RZIFVQJyksXG4gICAgICAgIGV4dGVuc29yOiBtYWtlTXVzY2xlKCdIQU1TVFJJTkdTJywgJ1RVQ0sgRk9PVCBVUCcpLFxuICAgICAgICBzdHJlc3M6IDAsXG4gICAgICAgIGNvQ29udHJhY3Rpb246IDAsXG4gICAgICAgIGNvQ29udHJhY3RUaW1lcjogMCxcbiAgICAgICAgdmlicmF0aW9uU3RyYWluOiAwLFxuICAgICAgICBmbG9wcHlUaW1lcjogMCxcbiAgICAgICAgc25hcHBlZDogZmFsc2UsXG4gICAgICAgIHNuYXBUaW1lcjogMCxcbiAgICAgICAgZGlzbG9jYXRpb25YOiAwLFxuICAgICAgICBkaXNsb2NhdGlvblk6IDAsXG4gICAgICAgIHByZXZBY3RpdmF0aW9uU3VtOiAwLFxuICAgICAgfTtcblxuICAgICAgdGhpcy5sYWRkZXIuYm9keVkgPSAwO1xuICAgICAgdGhpcy5sYWRkZXIuYm9keVZ5ID0gMDtcbiAgICAgIHRoaXMubGFkZGVyLmhhbmRMYXRjaGVkUnVuZyA9IDI7XG4gICAgICB0aGlzLmxhZGRlci5mb290TGF0Y2hlZFJ1bmcgPSAwO1xuICAgICAgdGhpcy5sYWRkZXIuaGlnaGVzdFJ1bmcgPSAwO1xuICAgICAgdGhpcy5sYWRkZXIubGFzdEdyYWJiZWRSdW5nID0gMjtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmdldEdlb21ldHJ5KCk7XG4gICAgICB0aGlzLmxhZGRlci5wcmV2SGFuZFkgPSBnLnRpcFk7XG4gICAgICB0aGlzLmxhZGRlci5wcmV2Rm9vdFkgPSBnLmZvb3RZID8/IDE1NTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVzZXRTb2NjZXJCYWxsKCk6IHZvaWQge1xuICAgIHRoaXMuc29jY2VyLmJhbGxYID0gLTE0MjtcbiAgICB0aGlzLnNvY2Nlci5iYWxsWSA9IEdST1VORF9ZIC0gQkFMTF9SQURJVVM7XG4gICAgdGhpcy5zb2NjZXIuYmFsbFZ4ID0gMDtcbiAgICB0aGlzLnNvY2Nlci5iYWxsVnkgPSAwO1xuICAgIHRoaXMuc29jY2VyLmJhbGxTcGluID0gMDtcbiAgICB0aGlzLnNvY2Nlci5iYWxsQW5nbGUgPSAwO1xuICAgIHRoaXMuc29jY2VyLmtpY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMuc29jY2VyLnNjb3JlZCA9IGZhbHNlO1xuICAgIHRoaXMuc29jY2VyLnJlc2V0VGltZXIgPSAwO1xuICAgIGNvbnN0IGcgPSB0aGlzLmdldEdlb21ldHJ5KCk7XG4gICAgdGhpcy5zb2NjZXIucHJldkZvb3RYID0gZy50aXBYO1xuICAgIHRoaXMuc29jY2VyLnByZXZGb290WSA9IGcudGlwWTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRXZWlnaHRLZyhrZzogMjAgfCA0NSB8IDgwKTogdm9pZCB7XG4gICAgdGhpcy53ZWlnaHQud2VpZ2h0S2cgPSBrZztcbiAgICB0aGlzLndlaWdodC5ob2xkUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMud2VpZ2h0LmJhcmJlbGxEcm9wcGVkID0gZmFsc2U7XG4gICAgdGhpcy5wdXNoRXZlbnQoeyB0eXBlOiAnYmFyYmVsbF9jbGFuaycgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0TWFudWFsSW5wdXQocGFpcklkeDogMCB8IDEsIHdoaWNoOiAnZmxleCcgfCAnZXh0JywgcHJlc3NlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSBwYWlySWR4ID09PSAwID8gdGhpcy5wYWlyMCA6IHRoaXMucGFpcjE7XG4gICAgaWYgKHdoaWNoID09PSAnZmxleCcpIHBhaXIuZmxleG9yLmlucHV0ID0gcHJlc3NlZDtcbiAgICBlbHNlIHBhaXIuZXh0ZW5zb3IuaW5wdXQgPSBwcmVzc2VkO1xuICB9XG5cbiAgcHVibGljIGNsZWFySW5wdXRzKCk6IHZvaWQge1xuICAgIHRoaXMucGFpcjAuZmxleG9yLmlucHV0ID0gZmFsc2U7XG4gICAgdGhpcy5wYWlyMC5leHRlbnNvci5pbnB1dCA9IGZhbHNlO1xuICAgIHRoaXMucGFpcjEuZmxleG9yLmlucHV0ID0gZmFsc2U7XG4gICAgdGhpcy5wYWlyMS5leHRlbnNvci5pbnB1dCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0U2VxdWVuY2UoKTogdm9pZCB7XG4gICAgdGhpcy5zZXFSdW5uaW5nID0gdHJ1ZTtcbiAgICB0aGlzLnNlcVN0ZXBJbmRleCA9IDA7XG4gICAgdGhpcy5zZXFTdGVwVGltZXIgPSAwO1xuICAgIGlmICh0aGlzLmNoYWxsZW5nZSA9PT0gJ3NvY2NlcicgJiYgdGhpcy5zb2NjZXIua2lja2VkKSB7XG4gICAgICB0aGlzLnJlc2V0U29jY2VyQmFsbCgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5jaGFsbGVuZ2UgPT09ICd3ZWlnaHQnICYmIHRoaXMud2VpZ2h0LmJhcmJlbGxEcm9wcGVkKSB7XG4gICAgICB0aGlzLndlaWdodC5iYXJiZWxsRHJvcHBlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdG9wU2VxdWVuY2UoKTogdm9pZCB7XG4gICAgdGhpcy5zZXFSdW5uaW5nID0gZmFsc2U7XG4gICAgdGhpcy5jbGVhcklucHV0cygpO1xuICB9XG5cbiAgcHVibGljIGdldEdlb21ldHJ5KCk6IExpbWJHZW9tZXRyeSB7XG4gICAgaWYgKHRoaXMuY2hhbGxlbmdlID09PSAnd2VpZ2h0Jykge1xuICAgICAgY29uc3Qgb3JpZ2luWCA9IC0xNTA7XG4gICAgICBjb25zdCBvcmlnaW5ZID0gLTYyO1xuICAgICAgY29uc3QgTDEgPSAxMTI7XG4gICAgICBjb25zdCBMMiA9IDExMjtcbiAgICAgIGNvbnN0IGExID0gdGhpcy5wYWlyMS5hbmdsZTtcbiAgICAgIGNvbnN0IGEyID0gYTEgKyB0aGlzLnBhaXIwLmFuZ2xlO1xuICAgICAgY29uc3Qgam9pbnRYID0gb3JpZ2luWCArIE1hdGguc2luKGExKSAqIEwxICsgdGhpcy5wYWlyMS5kaXNsb2NhdGlvblg7XG4gICAgICBjb25zdCBqb2ludFkgPSBvcmlnaW5ZICsgTWF0aC5jb3MoYTEpICogTDEgKyB0aGlzLnBhaXIxLmRpc2xvY2F0aW9uWTtcbiAgICAgIGNvbnN0IHRpcFggPSBqb2ludFggKyBNYXRoLnNpbihhMikgKiBMMiArIHRoaXMucGFpcjAuZGlzbG9jYXRpb25YO1xuICAgICAgY29uc3QgdGlwWSA9IGpvaW50WSArIE1hdGguY29zKGEyKSAqIEwyICsgdGhpcy5wYWlyMC5kaXNsb2NhdGlvblk7XG4gICAgICByZXR1cm4geyBvcmlnaW5YLCBvcmlnaW5ZLCBqb2ludFgsIGpvaW50WSwgdGlwWCwgdGlwWSwgc2VnMUFuZ2xlOiBhMSwgc2VnMkFuZ2xlOiBhMiB9O1xuICAgIH1cblxuICAgIGlmICh0aGlzLmNoYWxsZW5nZSA9PT0gJ3NvY2NlcicpIHtcbiAgICAgIGNvbnN0IG9yaWdpblggPSAtMjM1O1xuICAgICAgY29uc3Qgb3JpZ2luWSA9IC02ODtcbiAgICAgIGNvbnN0IEwxID0gMTI4O1xuICAgICAgY29uc3QgTDIgPSAxMjg7XG4gICAgICBjb25zdCBhMSA9IHRoaXMucGFpcjAuYW5nbGU7XG4gICAgICBjb25zdCBhMiA9IGExICsgdGhpcy5wYWlyMS5hbmdsZTtcbiAgICAgIGNvbnN0IGpvaW50WCA9IG9yaWdpblggKyBNYXRoLnNpbihhMSkgKiBMMSArIHRoaXMucGFpcjAuZGlzbG9jYXRpb25YO1xuICAgICAgY29uc3Qgam9pbnRZID0gb3JpZ2luWSArIE1hdGguY29zKGExKSAqIEwxICsgdGhpcy5wYWlyMC5kaXNsb2NhdGlvblk7XG4gICAgICBjb25zdCB0aXBYID0gam9pbnRYICsgTWF0aC5zaW4oYTIpICogTDIgKyB0aGlzLnBhaXIxLmRpc2xvY2F0aW9uWDtcbiAgICAgIGNvbnN0IHRpcFkgPSBqb2ludFkgKyBNYXRoLmNvcyhhMikgKiBMMiArIHRoaXMucGFpcjEuZGlzbG9jYXRpb25ZO1xuICAgICAgcmV0dXJuIHsgb3JpZ2luWCwgb3JpZ2luWSwgam9pbnRYLCBqb2ludFksIHRpcFgsIHRpcFksIHNlZzFBbmdsZTogYTEsIHNlZzJBbmdsZTogYTIgfTtcbiAgICB9XG5cbiAgICAvLyBMYWRkZXIgY2xpbWIgcHVwcGV0IGdlb21ldHJ5XG4gICAgY29uc3QgdG9yc29YID0gLTc4O1xuICAgIGNvbnN0IHRvcnNvQ2VudGVyWSA9IDg1IC0gdGhpcy5sYWRkZXIuYm9keVk7XG4gICAgY29uc3Qgb3JpZ2luWCA9IHRvcnNvWCArIDEyO1xuICAgIGNvbnN0IG9yaWdpblkgPSB0b3Jzb0NlbnRlclkgLSA0MjtcbiAgICAvLyBBcm0gcmVhY2hlcyB0b3dhcmQgbGFkZGVyIFg9Njg7IGFuZ2xlIGNvbnRyb2xzIGhhbmQgZWxldmF0aW9uIHJlbGF0aXZlIHRvIHNob3VsZGVyXG4gICAgY29uc3QgYXJtUmVhY2hZID0gb3JpZ2luWSArIDEyIC0gKHRoaXMucGFpcjAuYW5nbGUgLSAwLjM1KSAqIDY4O1xuICAgIGNvbnN0IGhhbmRYID0gTEFEREVSX1ggLSA0ICsgdGhpcy5wYWlyMC5kaXNsb2NhdGlvblg7XG4gICAgY29uc3QgaGFuZFkgPSBhcm1SZWFjaFkgKyB0aGlzLnBhaXIwLmRpc2xvY2F0aW9uWTtcbiAgICBjb25zdCBlbGJvd1ggPSAob3JpZ2luWCArIGhhbmRYKSAqIDAuNSAtIDI2O1xuICAgIGNvbnN0IGVsYm93WSA9IChvcmlnaW5ZICsgaGFuZFkpICogMC41ICsgMjQ7XG5cbiAgICBjb25zdCBoaXBYID0gdG9yc29YICsgODtcbiAgICBjb25zdCBoaXBZID0gdG9yc29DZW50ZXJZICsgMzQ7XG4gICAgY29uc3QgZm9vdFJlYWNoWSA9IGhpcFkgKyA5NSAtICh0aGlzLnBhaXIxLmFuZ2xlIC0gMC4zMCkgKiA2MjtcbiAgICBjb25zdCBmb290WCA9IExBRERFUl9YIC0gNCArIHRoaXMucGFpcjEuZGlzbG9jYXRpb25YO1xuICAgIGNvbnN0IGZvb3RZID0gZm9vdFJlYWNoWSArIHRoaXMucGFpcjEuZGlzbG9jYXRpb25ZO1xuICAgIGNvbnN0IGtuZWVYID0gKGhpcFggKyBmb290WCkgKiAwLjUgKyAzMjtcbiAgICBjb25zdCBrbmVlWSA9IChoaXBZICsgZm9vdFkpICogMC41IC0gMTI7XG5cbiAgICByZXR1cm4ge1xuICAgICAgb3JpZ2luWCxcbiAgICAgIG9yaWdpblksXG4gICAgICBqb2ludFg6IGVsYm93WCxcbiAgICAgIGpvaW50WTogZWxib3dZLFxuICAgICAgdGlwWDogaGFuZFgsXG4gICAgICB0aXBZOiBoYW5kWSxcbiAgICAgIHNlZzFBbmdsZTogTWF0aC5hdGFuMihlbGJvd1kgLSBvcmlnaW5ZLCBlbGJvd1ggLSBvcmlnaW5YKSxcbiAgICAgIHNlZzJBbmdsZTogTWF0aC5hdGFuMihoYW5kWSAtIGVsYm93WSwgaGFuZFggLSBlbGJvd1gpLFxuICAgICAgaGlwWCxcbiAgICAgIGhpcFksXG4gICAgICBrbmVlWCxcbiAgICAgIGtuZWVZLFxuICAgICAgZm9vdFgsXG4gICAgICBmb290WSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVEdCA9IGNsYW1wKGR0LCAwLjAwMSwgMC4wNSk7XG4gICAgdGhpcy50aW1lICs9IHNhZmVEdDtcblxuICAgIGlmICh0aGlzLmJhbm5lci50aW1lciA+IDApIHtcbiAgICAgIHRoaXMuYmFubmVyLnRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5iYW5uZXIudGltZXIgLSBzYWZlRHQpO1xuICAgIH1cblxuICAgIC8vIFRpdGxlIHNjcmVlbiBsaXZlIGJpb21lY2hhbmljYWwgZmxleGluZyBkZW1vXG4gICAgaWYgKHRoaXMuZGVtb01vZGUpIHtcbiAgICAgIGNvbnN0IGN5Y2xlID0gTWF0aC5zaW4odGhpcy50aW1lICogMS40NSk7XG4gICAgICB0aGlzLnBhaXIwLmZsZXhvci5pbnB1dCA9IGN5Y2xlID4gMC4xNTtcbiAgICAgIHRoaXMucGFpcjAuZXh0ZW5zb3IuaW5wdXQgPSBjeWNsZSA8IC0wLjI1O1xuICAgICAgdGhpcy5wYWlyMS5mbGV4b3IuaW5wdXQgPSBNYXRoLnNpbih0aGlzLnRpbWUgKiAwLjkpID4gMC4zO1xuICAgICAgdGhpcy5wYWlyMS5leHRlbnNvci5pbnB1dCA9IGZhbHNlO1xuICAgIH0gZWxzZSBpZiAodGhpcy5tb2RlID09PSAnc2VxdWVuY2UnICYmIHRoaXMuc2VxUnVubmluZykge1xuICAgICAgdGhpcy5zdGVwU2VxdWVuY2VyKHNhZmVEdCk7XG4gICAgfVxuXG4gICAgY29uc3QgbG9hZEZhY3RvciA9IHRoaXMuZ2V0TG9hZEZhY3RvcigpO1xuICAgIHRoaXMuc3RlcEpvaW50UGFpcih0aGlzLnBhaXIwLCBzYWZlRHQsIGxvYWRGYWN0b3IucDBHcmF2aXR5LCBsb2FkRmFjdG9yLnAwTG9hZCk7XG4gICAgdGhpcy5zdGVwSm9pbnRQYWlyKHRoaXMucGFpcjEsIHNhZmVEdCwgbG9hZEZhY3Rvci5wMUdyYXZpdHksIGxvYWRGYWN0b3IucDFMb2FkKTtcblxuICAgIGlmICh0aGlzLmNoYWxsZW5nZSA9PT0gJ3dlaWdodCcpIHtcbiAgICAgIHRoaXMuc3RlcFdlaWdodENoYWxsZW5nZShzYWZlRHQpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5jaGFsbGVuZ2UgPT09ICdzb2NjZXInKSB7XG4gICAgICB0aGlzLnN0ZXBTb2NjZXJDaGFsbGVuZ2Uoc2FmZUR0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGVwTGFkZGVyQ2hhbGxlbmdlKHNhZmVEdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2VxdWVuY2VyKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZXF1ZW5jZS5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuc2VxUnVubmluZyA9IGZhbHNlO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzdGVwID0gdGhpcy5zZXF1ZW5jZVt0aGlzLnNlcVN0ZXBJbmRleF07XG4gICAgdGhpcy5hcHBseVBhaXJBY3Rpb24odGhpcy5wYWlyMCwgc3RlcC5wYWlyMCk7XG4gICAgdGhpcy5hcHBseVBhaXJBY3Rpb24odGhpcy5wYWlyMSwgc3RlcC5wYWlyMSk7XG5cbiAgICB0aGlzLnNlcVN0ZXBUaW1lciArPSBkdDtcbiAgICBpZiAodGhpcy5zZXFTdGVwVGltZXIgPj0gc3RlcC5kdXJhdGlvbikge1xuICAgICAgdGhpcy5zZXFTdGVwVGltZXIgLT0gc3RlcC5kdXJhdGlvbjtcbiAgICAgIHRoaXMuc2VxU3RlcEluZGV4ICs9IDE7XG4gICAgICBpZiAodGhpcy5zZXFTdGVwSW5kZXggPj0gdGhpcy5zZXF1ZW5jZS5sZW5ndGgpIHtcbiAgICAgICAgLy8gSW4gbGFkZGVyIGNsaW1iLCBsb29wIHNlcXVlbmNlIHVudGlsIHRvcCBvciBzdG9wcGVkOyBvdGhlcndpc2Ugc3RvcCBjbGVhbmx5XG4gICAgICAgIGlmICh0aGlzLmNoYWxsZW5nZSA9PT0gJ2xhZGRlcicgJiYgdGhpcy5sYWRkZXIuYm9keVkgPCAyNTApIHtcbiAgICAgICAgICB0aGlzLnNlcVN0ZXBJbmRleCA9IDA7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zZXFSdW5uaW5nID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5zZXFTdGVwSW5kZXggPSAwO1xuICAgICAgICAgIHRoaXMuY2xlYXJJbnB1dHMoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlQYWlyQWN0aW9uKHBhaXI6IEpvaW50UGFpclN0YXRlLCBhY3Rpb246IFBhaXJBY3Rpb24pOiB2b2lkIHtcbiAgICBwYWlyLmZsZXhvci5pbnB1dCA9IGFjdGlvbiA9PT0gJ2ZsZXgnIHx8IGFjdGlvbiA9PT0gJ2JvdGgnO1xuICAgIHBhaXIuZXh0ZW5zb3IuaW5wdXQgPSBhY3Rpb24gPT09ICdleHQnIHx8IGFjdGlvbiA9PT0gJ2JvdGgnO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRMb2FkRmFjdG9yKCk6IHsgcDBHcmF2aXR5OiBudW1iZXI7IHAxR3Jhdml0eTogbnVtYmVyOyBwMExvYWQ6IG51bWJlcjsgcDFMb2FkOiBudW1iZXIgfSB7XG4gICAgaWYgKHRoaXMuY2hhbGxlbmdlID09PSAnd2VpZ2h0Jykge1xuICAgICAgY29uc3QgbWFzc1JhdGlvID0gdGhpcy53ZWlnaHQuYmFyYmVsbERyb3BwZWQgPyAwLjE1IDogdGhpcy53ZWlnaHQud2VpZ2h0S2cgLyA0NTtcbiAgICAgIGNvbnN0IGExID0gdGhpcy5wYWlyMS5hbmdsZTtcbiAgICAgIGNvbnN0IGEyID0gYTEgKyB0aGlzLnBhaXIwLmFuZ2xlO1xuICAgICAgY29uc3QgcDBHcmF2aXR5ID0gLU1hdGguc2luKGEyKSAqICgzLjYgKiBtYXNzUmF0aW8gKyAxLjApO1xuICAgICAgY29uc3QgcDFHcmF2aXR5ID0gLU1hdGguc2luKGExKSAqICgyLjYgKiBtYXNzUmF0aW8gKyAxLjIpIC0gTWF0aC5zaW4oYTIpICogKDIuMiAqIG1hc3NSYXRpbyk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBwMEdyYXZpdHksXG4gICAgICAgIHAxR3Jhdml0eSxcbiAgICAgICAgcDBMb2FkOiBtYXNzUmF0aW8sXG4gICAgICAgIHAxTG9hZDogbWFzc1JhdGlvICogMC44NSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY2hhbGxlbmdlID09PSAnc29jY2VyJykge1xuICAgICAgY29uc3QgYTEgPSB0aGlzLnBhaXIwLmFuZ2xlO1xuICAgICAgY29uc3QgYTIgPSBhMSArIHRoaXMucGFpcjEuYW5nbGU7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBwMEdyYXZpdHk6IC1NYXRoLnNpbihhMSkgKiAzLjgsXG4gICAgICAgIHAxR3Jhdml0eTogLU1hdGguc2luKGEyKSAqIDMuMixcbiAgICAgICAgcDBMb2FkOiAwLjcsXG4gICAgICAgIHAxTG9hZDogMC43NSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgLy8gTGFkZGVyIGNsaW1iXG4gICAgcmV0dXJuIHtcbiAgICAgIHAwR3Jhdml0eTogLTAuNCxcbiAgICAgIHAxR3Jhdml0eTogLTAuNCxcbiAgICAgIHAwTG9hZDogMC45LFxuICAgICAgcDFMb2FkOiAwLjksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcEpvaW50UGFpcihwYWlyOiBKb2ludFBhaXJTdGF0ZSwgZHQ6IG51bWJlciwgZ3Jhdml0eVRvcnF1ZTogbnVtYmVyLCBsb2FkU2NhbGU6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIEhhbmRsZSBzbmFwcGVkIHJlY292ZXJ5IHRpbWVyXG4gICAgaWYgKHBhaXIuc25hcHBlZCkge1xuICAgICAgcGFpci5zbmFwVGltZXIgLT0gZHQ7XG4gICAgICBwYWlyLmZsZXhvci5hY3RpdmF0aW9uID0gTWF0aC5tYXgoMCwgcGFpci5mbGV4b3IuYWN0aXZhdGlvbiAtIGR0ICogMy41KTtcbiAgICAgIHBhaXIuZXh0ZW5zb3IuYWN0aXZhdGlvbiA9IE1hdGgubWF4KDAsIHBhaXIuZXh0ZW5zb3IuYWN0aXZhdGlvbiAtIGR0ICogMy41KTtcbiAgICAgIHBhaXIub21lZ2EgKz0gKGdyYXZpdHlUb3JxdWUgKiAxLjQgLSBwYWlyLm9tZWdhICogMi41KSAqIGR0O1xuICAgICAgcGFpci5hbmdsZSA9IGNsYW1wKHBhaXIuYW5nbGUgKyBwYWlyLm9tZWdhICogZHQsIHBhaXIubWluQW5nbGUgLSAwLjEyLCBwYWlyLm1heEFuZ2xlICsgMC4xMik7XG4gICAgICBpZiAocGFpci5zbmFwVGltZXIgPD0gMCkge1xuICAgICAgICBwYWlyLnNuYXBwZWQgPSBmYWxzZTtcbiAgICAgICAgcGFpci5zdHJlc3MgPSAwO1xuICAgICAgICBwYWlyLmRpc2xvY2F0aW9uWCA9IDA7XG4gICAgICAgIHBhaXIuZGlzbG9jYXRpb25ZID0gMDtcbiAgICAgICAgcGFpci5hbmdsZSA9IGNsYW1wKHBhaXIuYW5nbGUsIHBhaXIubWluQW5nbGUsIHBhaXIubWF4QW5nbGUpO1xuICAgICAgICB0aGlzLnNldEJhbm5lcihgJHtwYWlyLmxhYmVsfSBSRVBBSVJFRCBcdTIwMTQgUkVTVU1FIFRFU1RJTkdgLCAnaW5mbycsIDEuNSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRmxvcHB5IGRyb3AgdGltZXJcbiAgICBpZiAocGFpci5mbG9wcHlUaW1lciA+IDApIHtcbiAgICAgIHBhaXIuZmxvcHB5VGltZXIgPSBNYXRoLm1heCgwLCBwYWlyLmZsb3BweVRpbWVyIC0gZHQpO1xuICAgIH1cblxuICAgIC8vIE11c2NsZSBjb250cmFjdGlvbiByYW1wIChtdXNjbGVzIG9ubHkgcHVsbDsgcmFtcCBzbW9vdGhseSBzbyByYXBpZCBvdmVybG9hZCBjYW4gYmUgZmVsdClcbiAgICBjb25zdCByYW1wVXAgPSAyLjY7XG4gICAgY29uc3QgcmFtcERvd24gPSAyLjk7XG5cbiAgICBjb25zdCB1cGRhdGVNdXNjbGUgPSAobTogTXVzY2xlU3RhdGUpID0+IHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IHBhaXIuZmxvcHB5VGltZXIgPiAwID8gMCA6IG0uaW5wdXQgPyAxIDogMDtcbiAgICAgIGlmICh0YXJnZXQgPiBtLmFjdGl2YXRpb24pIHtcbiAgICAgICAgbS5hY3RpdmF0aW9uID0gTWF0aC5taW4oMSwgbS5hY3RpdmF0aW9uICsgcmFtcFVwICogZHQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbS5hY3RpdmF0aW9uID0gTWF0aC5tYXgoMCwgbS5hY3RpdmF0aW9uIC0gcmFtcERvd24gKiBkdCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEZhdGlndWUgYnVpbGRzIGF0IGhpZ2ggY29udHJhY3Rpb24gKyBoZWF2eSBsb2FkLCByZWNvdmVycyB3aGVuIHJlbGF4ZWRcbiAgICAgIGlmIChtLmFjdGl2YXRpb24gPiAwLjQ1KSB7XG4gICAgICAgIGNvbnN0IHJhdGUgPSAoMC4wOTUgKyBsb2FkU2NhbGUgKiAwLjA4NSkgKiAobS5hY3RpdmF0aW9uIC0gMC4zNSk7XG4gICAgICAgIG0uZmF0aWd1ZSA9IE1hdGgubWluKDEsIG0uZmF0aWd1ZSArIHJhdGUgKiBkdCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBtLmZhdGlndWUgPSBNYXRoLm1heCgwLCBtLmZhdGlndWUgLSAwLjE4ICogZHQpO1xuICAgICAgfVxuXG4gICAgICAvLyBIaWdoLWxvYWQgb3JhbmdlIHB1bHNlIGluZGljYXRvclxuICAgICAgY29uc3QgbG9hZEludGVuc2l0eSA9IG0uYWN0aXZhdGlvbiAqICgwLjY1ICsgbG9hZFNjYWxlICogMC40NSk7XG4gICAgICBtLmxvYWRQdWxzZSA9IGNsYW1wKChsb2FkSW50ZW5zaXR5IC0gMC42OCkgLyAwLjM1LCAwLCAxKTtcbiAgICB9O1xuXG4gICAgdXBkYXRlTXVzY2xlKHBhaXIuZmxleG9yKTtcbiAgICB1cGRhdGVNdXNjbGUocGFpci5leHRlbnNvcik7XG5cbiAgICAvLyBDaGVjayBkYW5nZXJvdXMgZmF0aWd1ZSB3YXJuaW5nXG4gICAgY29uc3QgbWF4RmF0aWd1ZSA9IE1hdGgubWF4KHBhaXIuZmxleG9yLmZhdGlndWUsIHBhaXIuZXh0ZW5zb3IuZmF0aWd1ZSk7XG4gICAgaWYgKCF0aGlzLmRlbW9Nb2RlICYmIG1heEZhdGlndWUgPiAwLjcyICYmIHRoaXMuYmFubmVyLnRpbWVyIDw9IDAuMSkge1xuICAgICAgdGhpcy5zZXRCYW5uZXIoYERBTkdFUk9VUyBGQVRJR1VFICgke3BhaXIubGFiZWx9KSBcdTIwMTQgUkVMQVggVE8gUkVDT1ZFUmAsICdmYXRpZ3VlJywgMS42KTtcbiAgICAgIHRoaXMucHVzaEV2ZW50KHsgdHlwZTogJ2ZhdGlndWVfd2FybicgfSk7XG4gICAgfVxuXG4gICAgLy8gQ28tY29udHJhY3Rpb24gKGFudGFnb25pc3RpYyBwYWlyIGZpZ2h0aW5nIGl0c2VsZiEpXG4gICAgcGFpci5jb0NvbnRyYWN0aW9uID0gTWF0aC5taW4ocGFpci5mbGV4b3IuYWN0aXZhdGlvbiwgcGFpci5leHRlbnNvci5hY3RpdmF0aW9uKTtcbiAgICBpZiAocGFpci5jb0NvbnRyYWN0aW9uID4gMC4zKSB7XG4gICAgICBwYWlyLnZpYnJhdGlvblN0cmFpbiA9IGNsYW1wKChwYWlyLmNvQ29udHJhY3Rpb24gLSAwLjI1KSAvIDAuNTUsIDAsIDEpO1xuICAgICAgcGFpci5jb0NvbnRyYWN0VGltZXIgKz0gZHQ7XG4gICAgICAvLyBGaWdodGluZyBtdXNjbGVzIHJhcGlkbHkgYnVpbGQgZmF0aWd1ZSBhbmQgam9pbnQgc3RyZXNzXG4gICAgICBwYWlyLmZsZXhvci5mYXRpZ3VlID0gTWF0aC5taW4oMSwgcGFpci5mbGV4b3IuZmF0aWd1ZSArIDAuMjQgKiBwYWlyLmNvQ29udHJhY3Rpb24gKiBkdCk7XG4gICAgICBwYWlyLmV4dGVuc29yLmZhdGlndWUgPSBNYXRoLm1pbigxLCBwYWlyLmV4dGVuc29yLmZhdGlndWUgKyAwLjI0ICogcGFpci5jb0NvbnRyYWN0aW9uICogZHQpO1xuICAgICAgcGFpci5zdHJlc3MgPSBNYXRoLm1pbigxLCBwYWlyLnN0cmVzcyArIDAuMzIgKiBwYWlyLmNvQ29udHJhY3Rpb24gKiBkdCk7XG5cbiAgICAgIGlmICghdGhpcy5kZW1vTW9kZSAmJiBwYWlyLmNvQ29udHJhY3RUaW1lciA+IDAuMTggJiYgdGhpcy5iYW5uZXIudGltZXIgPD0gMC4yKSB7XG4gICAgICAgIHRoaXMuc2V0QmFubmVyKGBWSUJSQVRJT04gU1RSQUlOISBPcHBvc2luZyBtdXNjbGVzIGFyZSBwdWxsaW5nIGFnYWluc3QgZWFjaCBvdGhlciFgLCAnd2FybmluZycsIDEuNCk7XG4gICAgICAgIHRoaXMucHVzaEV2ZW50KHsgdHlwZTogJ3ZpYnJhdGlvbl9zdHJhaW4nIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBTdXN0YWluZWQgb3Bwb3NpbmcgdGVuc2lvbiB0cmlnZ2VycyBGbG9wcHkgRHJvcCFcbiAgICAgIGlmICghdGhpcy5kZW1vTW9kZSAmJiBwYWlyLmNvQ29udHJhY3RUaW1lciA+IDAuNzIpIHtcbiAgICAgICAgcGFpci5mbG9wcHlUaW1lciA9IDEuMzU7XG4gICAgICAgIHBhaXIuY29Db250cmFjdFRpbWVyID0gMDtcbiAgICAgICAgcGFpci52aWJyYXRpb25TdHJhaW4gPSAwO1xuICAgICAgICB0aGlzLnNldEJhbm5lcihgRkxPUFBZIERST1AhIE9wcG9zaW5nIHRlbnNpb24gY2FuY2VsZWQgb3V0IFx1MjAxNCBtdXNjbGVzIGdhdmUgd2F5IWAsICdkYW5nZXInLCAyLjIpO1xuICAgICAgICB0aGlzLnB1c2hFdmVudCh7IHR5cGU6ICdmbG9wcHlfZHJvcCcgfSk7XG4gICAgICAgIGlmICh0aGlzLmNoYWxsZW5nZSA9PT0gJ3dlaWdodCcgJiYgIXRoaXMud2VpZ2h0LmJhcmJlbGxEcm9wcGVkKSB7XG4gICAgICAgICAgdGhpcy5kcm9wQmFyYmVsbCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHBhaXIudmlicmF0aW9uU3RyYWluID0gTWF0aC5tYXgoMCwgcGFpci52aWJyYXRpb25TdHJhaW4gLSBkdCAqIDMuNSk7XG4gICAgICBwYWlyLmNvQ29udHJhY3RUaW1lciA9IE1hdGgubWF4KDAsIHBhaXIuY29Db250cmFjdFRpbWVyIC0gZHQgKiAyLjApO1xuICAgIH1cblxuICAgIC8vIFRvcnF1ZSBjYWxjdWxhdGlvbjogbXVzY2xlcyBPTkxZIHB1bGwhXG4gICAgY29uc3QgZmxleEZhdGlndWVNdWx0ID0gMSAtIHBhaXIuZmxleG9yLmZhdGlndWUgKiAwLjQ4O1xuICAgIGNvbnN0IGV4dEZhdGlndWVNdWx0ID0gMSAtIHBhaXIuZXh0ZW5zb3IuZmF0aWd1ZSAqIDAuNDg7XG5cbiAgICBjb25zdCBmbGV4VG9ycXVlID0gcGFpci5mbGV4b3IuYWN0aXZhdGlvbiAqIHBhaXIuc3RyZW5ndGggKiBmbGV4RmF0aWd1ZU11bHQgKiBwYWlyLmZsZXhEaXI7XG4gICAgY29uc3QgZXh0VG9ycXVlID0gLXBhaXIuZXh0ZW5zb3IuYWN0aXZhdGlvbiAqIHBhaXIuc3RyZW5ndGggKiBleHRGYXRpZ3VlTXVsdCAqIHBhaXIuZmxleERpcjtcblxuICAgIC8vIE9wcG9zaW5nIHB1bGwgc3RpZmZlbnMgdGhlIGhpbmdlXG4gICAgY29uc3QgZGFtcGluZyA9IDMuMiArIHBhaXIuY29Db250cmFjdGlvbiAqIDEwLjA7XG4gICAgY29uc3QgbmV0VG9ycXVlID0gcGFpci5mbG9wcHlUaW1lciA+IDAgPyBncmF2aXR5VG9ycXVlICogMS4zNSA6IGZsZXhUb3JxdWUgKyBleHRUb3JxdWUgKyBncmF2aXR5VG9ycXVlO1xuXG4gICAgcGFpci5vbWVnYSArPSAobmV0VG9ycXVlIC0gcGFpci5vbWVnYSAqIGRhbXBpbmcpICogZHQ7XG4gICAgcGFpci5hbmdsZSArPSBwYWlyLm9tZWdhICogZHQ7XG5cbiAgICAvLyBSYXBpZCBhY3RpdmF0aW9uIHNwaWtlIHVuZGVyIGhlYXZ5IGxvYWQgaW5jcmVhc2VzIHN0cmVzc1xuICAgIGNvbnN0IGFjdFN1bSA9IHBhaXIuZmxleG9yLmFjdGl2YXRpb24gKyBwYWlyLmV4dGVuc29yLmFjdGl2YXRpb247XG4gICAgY29uc3Qgc3Bpa2UgPSBNYXRoLmFicyhhY3RTdW0gLSBwYWlyLnByZXZBY3RpdmF0aW9uU3VtKSAvIGR0O1xuICAgIHBhaXIucHJldkFjdGl2YXRpb25TdW0gPSBhY3RTdW07XG4gICAgaWYgKCF0aGlzLmRlbW9Nb2RlICYmIGxvYWRTY2FsZSA+IDEuMjUgJiYgc3Bpa2UgPiAyLjIpIHtcbiAgICAgIHBhaXIuc3RyZXNzID0gTWF0aC5taW4oMSwgcGFpci5zdHJlc3MgKyAoc3Bpa2UgLSAyLjApICogMC4xMiAqIGxvYWRTY2FsZSAqIGR0KTtcbiAgICB9XG5cbiAgICAvLyBKb2ludCBsaW1pdCBjaGVjayAmIE92ZXItY29udHJhY3Rpb24gSm9pbnQgU25hcFxuICAgIGxldCBoaXR0aW5nTGltaXQgPSBmYWxzZTtcbiAgICBpZiAocGFpci5hbmdsZSA8IHBhaXIubWluQW5nbGUpIHtcbiAgICAgIHBhaXIuYW5nbGUgPSBwYWlyLm1pbkFuZ2xlO1xuICAgICAgaWYgKHBhaXIub21lZ2EgPCAtMC41KSBoaXR0aW5nTGltaXQgPSB0cnVlO1xuICAgICAgcGFpci5vbWVnYSA9IE1hdGgubWF4KDAsIHBhaXIub21lZ2EgKiAtMC4xNSk7XG4gICAgfSBlbHNlIGlmIChwYWlyLmFuZ2xlID4gcGFpci5tYXhBbmdsZSkge1xuICAgICAgcGFpci5hbmdsZSA9IHBhaXIubWF4QW5nbGU7XG4gICAgICBpZiAocGFpci5vbWVnYSA+IDAuNSkgaGl0dGluZ0xpbWl0ID0gdHJ1ZTtcbiAgICAgIHBhaXIub21lZ2EgPSBNYXRoLm1pbigwLCBwYWlyLm9tZWdhICogLTAuMTUpO1xuICAgIH1cblxuICAgIGNvbnN0IHB1c2hpbmdJbnRvTWluID0gcGFpci5hbmdsZSA8PSBwYWlyLm1pbkFuZ2xlICsgMC4wMyAmJiAoKHBhaXIuZmxleERpciA8IDAgJiYgcGFpci5mbGV4b3IuYWN0aXZhdGlvbiA+IDAuNzIpIHx8IChwYWlyLmZsZXhEaXIgPiAwICYmIHBhaXIuZXh0ZW5zb3IuYWN0aXZhdGlvbiA+IDAuNzIpKTtcbiAgICBjb25zdCBwdXNoaW5nSW50b01heCA9IHBhaXIuYW5nbGUgPj0gcGFpci5tYXhBbmdsZSAtIDAuMDMgJiYgKChwYWlyLmZsZXhEaXIgPiAwICYmIHBhaXIuZmxleG9yLmFjdGl2YXRpb24gPiAwLjcyKSB8fCAocGFpci5mbGV4RGlyIDwgMCAmJiBwYWlyLmV4dGVuc29yLmFjdGl2YXRpb24gPiAwLjcyKSk7XG5cbiAgICBpZiAoIXRoaXMuZGVtb01vZGUgJiYgKHB1c2hpbmdJbnRvTWluIHx8IHB1c2hpbmdJbnRvTWF4IHx8IGhpdHRpbmdMaW1pdCkpIHtcbiAgICAgIHBhaXIuc3RyZXNzID0gTWF0aC5taW4oMSwgcGFpci5zdHJlc3MgKyAoMC41NSArIGxvYWRTY2FsZSAqIDAuMzUpICogZHQpO1xuICAgICAgaWYgKHBhaXIuc3RyZXNzID4gMC41ICYmIHRoaXMuYmFubmVyLnRpbWVyIDw9IDAuMTUpIHtcbiAgICAgICAgdGhpcy5zZXRCYW5uZXIoYE9WRVItQ09OVFJBQ1RJT04gV0FSTklORyAoJHtwYWlyLmxhYmVsfSkgXHUyMDE0IEpPSU5UIEFUIExJTUlUIWAsICd3YXJuaW5nJywgMS4yKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHBhaXIuY29Db250cmFjdGlvbiA8PSAwLjMpIHtcbiAgICAgIHBhaXIuc3RyZXNzID0gTWF0aC5tYXgoMCwgcGFpci5zdHJlc3MgLSAwLjM4ICogZHQpO1xuICAgIH1cblxuICAgIC8vIFRyaWdnZXIgSm9pbnQgU25hcCBpZiBzdHJlc3MgcmVhY2hlcyAxLjBcbiAgICBpZiAoIXRoaXMuZGVtb01vZGUgJiYgcGFpci5zdHJlc3MgPj0gMC45OSkge1xuICAgICAgcGFpci5zbmFwcGVkID0gdHJ1ZTtcbiAgICAgIHBhaXIuc25hcFRpbWVyID0gMS45O1xuICAgICAgcGFpci5kaXNsb2NhdGlvblggPSAoTWF0aC5yYW5kb20oKSA+IDAuNSA/IDEgOiAtMSkgKiAxNDtcbiAgICAgIHBhaXIuZGlzbG9jYXRpb25ZID0gMTI7XG4gICAgICBwYWlyLm9tZWdhID0gLXBhaXIub21lZ2EgKiAwLjY7XG4gICAgICB0aGlzLnNldEJhbm5lcihgSk9JTlQgU05BUCEgJHtwYWlyLmxhYmVsfSBvdmVybG9hZGVkIFx1MjAxNCByZXBhaXJpbmcgbGlnYW1lbnQuLi5gLCAnZGFuZ2VyJywgMi4wKTtcbiAgICAgIHRoaXMucHVzaEV2ZW50KHsgdHlwZTogJ2pvaW50X3NuYXAnIH0pO1xuICAgICAgaWYgKHRoaXMuY2hhbGxlbmdlID09PSAnd2VpZ2h0JyAmJiAhdGhpcy53ZWlnaHQuYmFyYmVsbERyb3BwZWQpIHtcbiAgICAgICAgdGhpcy5kcm9wQmFyYmVsbCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJvcEJhcmJlbGwoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2V0R2VvbWV0cnkoKTtcbiAgICB0aGlzLndlaWdodC5iYXJiZWxsRHJvcHBlZCA9IHRydWU7XG4gICAgdGhpcy53ZWlnaHQuZHJvcHBlZFkgPSBnLnRpcFk7XG4gICAgdGhpcy53ZWlnaHQuZHJvcHBlZFZlbFkgPSA0MDtcbiAgICB0aGlzLndlaWdodC5ob2xkUHJvZ3Jlc3MgPSAwO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwV2VpZ2h0Q2hhbGxlbmdlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5nZXRHZW9tZXRyeSgpO1xuICAgIGNvbnN0IHZ4ID0gKGcudGlwWCAtIHRoaXMud2VpZ2h0LnByZXZIYW5kWCkgLyBkdDtcbiAgICBjb25zdCB2eSA9IChnLnRpcFkgLSB0aGlzLndlaWdodC5wcmV2SGFuZFkpIC8gZHQ7XG4gICAgdGhpcy53ZWlnaHQucHJldkhhbmRYID0gZy50aXBYO1xuICAgIHRoaXMud2VpZ2h0LnByZXZIYW5kWSA9IGcudGlwWTtcblxuICAgIC8vIFBlbmR1bHVtIHN3YXkgb2YgaGVhdnkgYmFyYmVsbCBkaXNjc1xuICAgIGNvbnN0IHN3YXlEcml2ZSA9IGNsYW1wKC12eCAqIDAuMDA0MiAtIHZ5ICogMC4wMDEyLCAtMTQsIDE0KTtcbiAgICBjb25zdCBtYXNzSW5lcnRpYSA9IHRoaXMud2VpZ2h0LndlaWdodEtnIC8gNDU7XG4gICAgdGhpcy53ZWlnaHQuYmFyYmVsbFN3YXlWZWwgKz0gKHN3YXlEcml2ZSAtIHRoaXMud2VpZ2h0LmJhcmJlbGxTd2F5ICogKDE0IC8gTWF0aC5zcXJ0KG1hc3NJbmVydGlhKSkgLSB0aGlzLndlaWdodC5iYXJiZWxsU3dheVZlbCAqIDIuNikgKiBkdDtcbiAgICB0aGlzLndlaWdodC5iYXJiZWxsU3dheSA9IGNsYW1wKHRoaXMud2VpZ2h0LmJhcmJlbGxTd2F5ICsgdGhpcy53ZWlnaHQuYmFyYmVsbFN3YXlWZWwgKiBkdCwgLTAuNzgsIDAuNzgpO1xuXG4gICAgLy8gSGVhdnkgb3ZlcmxvYWQgc25hcC1iYWNrIGlmIGplcmtpbmcgODBrZyBhZ2dyZXNzaXZlbHlcbiAgICBpZiAoIXRoaXMuZGVtb01vZGUgJiYgIXRoaXMud2VpZ2h0LmJhcmJlbGxEcm9wcGVkICYmIHRoaXMud2VpZ2h0LndlaWdodEtnID49IDgwICYmIE1hdGguYWJzKHRoaXMud2VpZ2h0LmJhcmJlbGxTd2F5KSA+IDAuNTIpIHtcbiAgICAgIHRoaXMucGFpcjAuc3RyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5wYWlyMC5zdHJlc3MgKyAwLjY1ICogZHQpO1xuICAgIH1cblxuICAgIC8vIEZsb3BweSBkcm9wIGlmIGxpZnRpbmcgaGlnaCBhbmQgc3VkZGVubHkgcmVsYXhpbmcgYm90aCBlbGJvdyBtdXNjbGVzXG4gICAgaWYgKFxuICAgICAgIXRoaXMuZGVtb01vZGUgJiZcbiAgICAgICF0aGlzLndlaWdodC5iYXJiZWxsRHJvcHBlZCAmJlxuICAgICAgZy50aXBZIDwgLTEwICYmXG4gICAgICB0aGlzLnBhaXIwLmZsZXhvci5hY3RpdmF0aW9uIDwgMC4wOCAmJlxuICAgICAgdGhpcy5wYWlyMC5leHRlbnNvci5hY3RpdmF0aW9uIDwgMC4wOCAmJlxuICAgICAgdGhpcy5wYWlyMC5vbWVnYSA8IC0xLjhcbiAgICApIHtcbiAgICAgIHRoaXMucGFpcjAuZmxvcHB5VGltZXIgPSAwLjk7XG4gICAgICB0aGlzLnNldEJhbm5lcihgRkxPUFBZIERST1AhIFJlbGVhc2VkIGJpY2VwcyB0ZW5zaW9uIHVuZGVyICR7dGhpcy53ZWlnaHQud2VpZ2h0S2d9IGtnIGxvYWQhYCwgJ3dhcm5pbmcnLCAxLjgpO1xuICAgICAgdGhpcy5wdXNoRXZlbnQoeyB0eXBlOiAnZmxvcHB5X2Ryb3AnIH0pO1xuICAgIH1cblxuICAgIC8vIEhhbmRsZSBkcm9wcGVkIGJhcmJlbGwgcGh5c2ljc1xuICAgIGlmICh0aGlzLndlaWdodC5iYXJiZWxsRHJvcHBlZCkge1xuICAgICAgdGhpcy53ZWlnaHQuZHJvcHBlZFZlbFkgKz0gNzIwICogZHQ7XG4gICAgICB0aGlzLndlaWdodC5kcm9wcGVkWSArPSB0aGlzLndlaWdodC5kcm9wcGVkVmVsWSAqIGR0O1xuICAgICAgaWYgKHRoaXMud2VpZ2h0LmRyb3BwZWRZID49IEdST1VORF9ZIC0gMzQpIHtcbiAgICAgICAgdGhpcy53ZWlnaHQuZHJvcHBlZFkgPSBHUk9VTkRfWSAtIDM0O1xuICAgICAgICBpZiAoTWF0aC5hYnModGhpcy53ZWlnaHQuZHJvcHBlZFZlbFkpID4gMTIwKSB7XG4gICAgICAgICAgdGhpcy5wdXNoRXZlbnQoeyB0eXBlOiAnYmFyYmVsbF9jbGFuaycgfSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy53ZWlnaHQuZHJvcHBlZFZlbFkgPSAtdGhpcy53ZWlnaHQuZHJvcHBlZFZlbFkgKiAwLjI4O1xuICAgICAgICBpZiAoTWF0aC5hYnModGhpcy53ZWlnaHQuZHJvcHBlZFZlbFkpIDwgMjUpIHtcbiAgICAgICAgICB0aGlzLndlaWdodC5kcm9wcGVkVmVsWSA9IDA7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIC8vIEF1dG8gcmUtZ3JpcCBvbmNlIGpvaW50cyByZXBhaXJlZCBhbmQgaGFuZCBsb3dlcmVkXG4gICAgICBpZiAoIXRoaXMucGFpcjAuc25hcHBlZCAmJiAhdGhpcy5wYWlyMS5zbmFwcGVkICYmIHRoaXMucGFpcjAuZmxvcHB5VGltZXIgPD0gMCAmJiBnLnRpcFkgPiA0MCkge1xuICAgICAgICB0aGlzLndlaWdodC5iYXJiZWxsRHJvcHBlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnB1c2hFdmVudCh7IHR5cGU6ICdqb2ludF9jbGljaycgfSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gVGFyZ2V0IGxpZnQgem9uZTogaGFuZCByYWlzZWQgYWJvdmUgeSA9IC05MiB3aXRoIGNvbnRyb2xsZWQgc3dheVxuICAgIGNvbnN0IGluWm9uZSA9IGcudGlwWSA8PSAtOTIgJiYgIXRoaXMucGFpcjAuc25hcHBlZCAmJiAhdGhpcy5wYWlyMS5zbmFwcGVkO1xuICAgIHRoaXMud2VpZ2h0LmluVGFyZ2V0Wm9uZSA9IGluWm9uZTtcbiAgICBpZiAoIXRoaXMuZGVtb01vZGUgJiYgaW5ab25lKSB7XG4gICAgICB0aGlzLndlaWdodC5ob2xkUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB0aGlzLndlaWdodC5ob2xkUHJvZ3Jlc3MgKyBkdCAvIDEuMTUpO1xuICAgICAgaWYgKHRoaXMud2VpZ2h0LmhvbGRQcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIHRoaXMud2VpZ2h0LmhvbGRQcm9ncmVzcyA9IDA7XG4gICAgICAgIHRoaXMud2VpZ2h0LnJlcHNDb21wbGV0ZWQgKz0gMTtcbiAgICAgICAgY29uc3QgcHRzID0gdGhpcy53ZWlnaHQud2VpZ2h0S2cgPT09IDIwID8gMTAwIDogdGhpcy53ZWlnaHQud2VpZ2h0S2cgPT09IDQ1ID8gMjAwIDogMzUwO1xuICAgICAgICB0aGlzLnNjb3JlICs9IHB0cztcbiAgICAgICAgdGhpcy5jb21wbGV0ZWQud2VpZ2h0ID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zZXRCYW5uZXIoYExJRlQgQ09NUExFVEUhICske3B0c30gUFRTICgke3RoaXMud2VpZ2h0LndlaWdodEtnfSBrZyBjb250cm9sbGVkIGxpZnQpYCwgJ3N1Y2Nlc3MnLCAyLjQpO1xuICAgICAgICB0aGlzLnB1c2hFdmVudCh7IHR5cGU6ICdjaGFsbGVuZ2VfY29tcGxldGUnLCB4OiBnLnRpcFgsIHk6IGcudGlwWSB9KTtcbiAgICAgICAgLy8gR2VudGx5IGxvd2VyIGFmdGVyIHJlcFxuICAgICAgICB0aGlzLnBhaXIwLmZsZXhvci5hY3RpdmF0aW9uICo9IDAuNDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy53ZWlnaHQuaG9sZFByb2dyZXNzID0gTWF0aC5tYXgoMCwgdGhpcy53ZWlnaHQuaG9sZFByb2dyZXNzIC0gZHQgKiAwLjU1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTb2NjZXJDaGFsbGVuZ2UoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdldEdlb21ldHJ5KCk7XG4gICAgY29uc3QgZm9vdFZ4ID0gKGcudGlwWCAtIHRoaXMuc29jY2VyLnByZXZGb290WCkgLyBkdDtcbiAgICBjb25zdCBmb290VnkgPSAoZy50aXBZIC0gdGhpcy5zb2NjZXIucHJldkZvb3RZKSAvIGR0O1xuICAgIHRoaXMuc29jY2VyLnByZXZGb290WCA9IGcudGlwWDtcbiAgICB0aGlzLnNvY2Nlci5wcmV2Rm9vdFkgPSBnLnRpcFk7XG5cbiAgICBpZiAodGhpcy5zb2NjZXIubmV0UmlwcGxlID4gMCkge1xuICAgICAgdGhpcy5zb2NjZXIubmV0UmlwcGxlID0gTWF0aC5tYXgoMCwgdGhpcy5zb2NjZXIubmV0UmlwcGxlIC0gZHQgKiAyLjIpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGZvb3QtdG8tYmFsbCBzdHJpa2VcbiAgICBpZiAoIXRoaXMuc29jY2VyLmtpY2tlZCAmJiAhdGhpcy5wYWlyMC5zbmFwcGVkICYmICF0aGlzLnBhaXIxLnNuYXBwZWQpIHtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5zb2NjZXIuYmFsbFggLSBnLnRpcFg7XG4gICAgICBjb25zdCBkeSA9IHRoaXMuc29jY2VyLmJhbGxZIC0gZy50aXBZO1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0IDwgQkFMTF9SQURJVVMgKyAyNiAmJiBmb290VnggPiA3NSkge1xuICAgICAgICB0aGlzLnNvY2Nlci5raWNrZWQgPSB0cnVlO1xuICAgICAgICBjb25zdCBwb3dlciA9IGNsYW1wKGZvb3RWeCAqIDEuNDgsIDIyMCwgNzYwKTtcbiAgICAgICAgdGhpcy5zb2NjZXIuYmFsbFZ4ID0gcG93ZXI7XG4gICAgICAgIHRoaXMuc29jY2VyLmJhbGxWeSA9IGNsYW1wKGZvb3RWeSAqIDAuNjUgLSBwb3dlciAqIDAuNDIsIC00NjAsIC0xNDApO1xuICAgICAgICB0aGlzLnNvY2Nlci5iYWxsU3BpbiA9IHBvd2VyICogMC4wMjU7XG4gICAgICAgIHRoaXMuc29jY2VyLnNob3RTcGVlZE1wcyA9IE1hdGgucm91bmQoKHBvd2VyIC8gMjQpICogMTApIC8gMTA7XG4gICAgICAgIHRoaXMucHVzaEV2ZW50KHsgdHlwZTogJ3NvY2Nlcl9raWNrJywgeDogdGhpcy5zb2NjZXIuYmFsbFgsIHk6IHRoaXMuc29jY2VyLmJhbGxZIH0pO1xuICAgICAgICB0aGlzLnNldEJhbm5lcihgQkFMTCBTVFJVQ0shIExhdW5jaCBzcGVlZDogJHt0aGlzLnNvY2Nlci5zaG90U3BlZWRNcHN9IG0vc2AsICdpbmZvJywgMS42KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zb2NjZXIua2lja2VkKSB7XG4gICAgICB0aGlzLnNvY2Nlci5iYWxsVnkgKz0gNjQwICogZHQ7XG4gICAgICB0aGlzLnNvY2Nlci5iYWxsVnggKj0gMSAtIDAuMTQgKiBkdDtcbiAgICAgIHRoaXMuc29jY2VyLmJhbGxYICs9IHRoaXMuc29jY2VyLmJhbGxWeCAqIGR0O1xuICAgICAgdGhpcy5zb2NjZXIuYmFsbFkgKz0gdGhpcy5zb2NjZXIuYmFsbFZ5ICogZHQ7XG4gICAgICB0aGlzLnNvY2Nlci5iYWxsQW5nbGUgKz0gdGhpcy5zb2NjZXIuYmFsbFNwaW4gKiBkdDtcblxuICAgICAgLy8gR3JvdW5kIGJvdW5jZVxuICAgICAgaWYgKHRoaXMuc29jY2VyLmJhbGxZID4gR1JPVU5EX1kgLSBCQUxMX1JBRElVUykge1xuICAgICAgICB0aGlzLnNvY2Nlci5iYWxsWSA9IEdST1VORF9ZIC0gQkFMTF9SQURJVVM7XG4gICAgICAgIGlmIChNYXRoLmFicyh0aGlzLnNvY2Nlci5iYWxsVnkpID4gOTApIHtcbiAgICAgICAgICB0aGlzLnB1c2hFdmVudCh7IHR5cGU6ICdzb2NjZXJfa2ljaycsIHg6IHRoaXMuc29jY2VyLmJhbGxYLCB5OiB0aGlzLnNvY2Nlci5iYWxsWSB9KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNvY2Nlci5iYWxsVnkgPSAtdGhpcy5zb2NjZXIuYmFsbFZ5ICogMC41NjtcbiAgICAgICAgdGhpcy5zb2NjZXIuYmFsbFZ4ICo9IDAuODQ7XG4gICAgICAgIHRoaXMuc29jY2VyLmJhbGxTcGluICo9IDAuODtcbiAgICAgIH1cblxuICAgICAgLy8gR29hbCBkZXRlY3Rpb24gKHggPj0gR09BTF9YICsgMTAgYW5kIGJlbG93IGNyb3NzYmFyIEdPQUxfVE9QX1kpXG4gICAgICBpZiAoIXRoaXMuc29jY2VyLnNjb3JlZCAmJiB0aGlzLnNvY2Nlci5iYWxsWCA+PSBHT0FMX1ggKyAxMiAmJiB0aGlzLnNvY2Nlci5iYWxsWSA+PSBHT0FMX1RPUF9ZICsgOCAmJiB0aGlzLnNvY2Nlci5iYWxsWSA8PSBHUk9VTkRfWSkge1xuICAgICAgICB0aGlzLnNvY2Nlci5zY29yZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnNvY2Nlci5nb2Fsc1Njb3JlZCArPSAxO1xuICAgICAgICB0aGlzLnNvY2Nlci5uZXRSaXBwbGUgPSAxLjA7XG4gICAgICAgIHRoaXMuc29jY2VyLmJhbGxWeCAqPSAwLjI1O1xuICAgICAgICB0aGlzLnNvY2Nlci5iYWxsVnkgKj0gMC4zNTtcbiAgICAgICAgY29uc3QgcHRzID0gTWF0aC5taW4oMzAwLCBNYXRoLnJvdW5kKDE1MCArIHRoaXMuc29jY2VyLnNob3RTcGVlZE1wcyAqIDQpKTtcbiAgICAgICAgdGhpcy5zY29yZSArPSBwdHM7XG4gICAgICAgIHRoaXMuY29tcGxldGVkLnNvY2NlciA9IHRydWU7XG4gICAgICAgIHRoaXMuc2V0QmFubmVyKGBHT0FMIFNDT1JFRCEgKyR7cHRzfSBQVFMgKCR7dGhpcy5zb2NjZXIuc2hvdFNwZWVkTXBzfSBtL3Mgc3RyaWtlKWAsICdzdWNjZXNzJywgMi42KTtcbiAgICAgICAgdGhpcy5wdXNoRXZlbnQoeyB0eXBlOiAnZ29hbF9zY29yZWQnLCB4OiB0aGlzLnNvY2Nlci5iYWxsWCwgeTogdGhpcy5zb2NjZXIuYmFsbFkgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIEJhY2sgb2YgbmV0IGNsYW1wXG4gICAgICBpZiAodGhpcy5zb2NjZXIuc2NvcmVkICYmIHRoaXMuc29jY2VyLmJhbGxYID4gR09BTF9YICsgODIpIHtcbiAgICAgICAgdGhpcy5zb2NjZXIuYmFsbFggPSBHT0FMX1ggKyA4MjtcbiAgICAgICAgdGhpcy5zb2NjZXIuYmFsbFZ4ICo9IC0wLjI7XG4gICAgICB9XG5cbiAgICAgIC8vIENyb3NzYmFyIGJvdW5jZVxuICAgICAgaWYgKCF0aGlzLnNvY2Nlci5zY29yZWQgJiYgTWF0aC5hYnModGhpcy5zb2NjZXIuYmFsbFggLSBHT0FMX1gpIDwgMTYgJiYgTWF0aC5hYnModGhpcy5zb2NjZXIuYmFsbFkgLSBHT0FMX1RPUF9ZKSA8IDE4KSB7XG4gICAgICAgIHRoaXMuc29jY2VyLmJhbGxWeCA9IC1NYXRoLmFicyh0aGlzLnNvY2Nlci5iYWxsVngpICogMC41O1xuICAgICAgICB0aGlzLnNvY2Nlci5iYWxsVnkgPSAtTWF0aC5hYnModGhpcy5zb2NjZXIuYmFsbFZ5KSAqIDAuNTtcbiAgICAgICAgdGhpcy5wdXNoRXZlbnQoeyB0eXBlOiAnYmFyYmVsbF9jbGFuaycgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIEF1dG8tcmVzZXQgdGltZXIgYWZ0ZXIgYmFsbCBzZXR0bGVzIG9yIGxlYXZlcyBzY3JlZW5cbiAgICAgIGlmICh0aGlzLnNvY2Nlci5zY29yZWQgfHwgdGhpcy5zb2NjZXIuYmFsbFggPiA0NjAgfHwgKE1hdGguYWJzKHRoaXMuc29jY2VyLmJhbGxWeCkgPCAxOCAmJiB0aGlzLnNvY2Nlci5iYWxsWSA+PSBHUk9VTkRfWSAtIEJBTExfUkFESVVTIC0gMikpIHtcbiAgICAgICAgdGhpcy5zb2NjZXIucmVzZXRUaW1lciArPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuc29jY2VyLnJlc2V0VGltZXIgPiAyLjIpIHtcbiAgICAgICAgICB0aGlzLnJlc2V0U29jY2VyQmFsbCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwTGFkZGVyQ2hhbGxlbmdlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5nZXRHZW9tZXRyeSgpO1xuICAgIGNvbnN0IGhhbmRZID0gZy50aXBZO1xuICAgIGNvbnN0IGZvb3RZID0gZy5mb290WSA/PyAxNTU7XG5cbiAgICBjb25zdCBoYW5kRGVsdGFZID0gaGFuZFkgLSB0aGlzLmxhZGRlci5wcmV2SGFuZFk7XG4gICAgY29uc3QgZm9vdERlbHRhWSA9IGZvb3RZIC0gdGhpcy5sYWRkZXIucHJldkZvb3RZO1xuICAgIHRoaXMubGFkZGVyLnByZXZIYW5kWSA9IGhhbmRZO1xuICAgIHRoaXMubGFkZGVyLnByZXZGb290WSA9IGZvb3RZO1xuXG4gICAgLy8gRmluZCBuZWFyZXN0IHJ1bmcgdG8gaGFuZCBhbmQgZm9vdFxuICAgIGNvbnN0IGZpbmROZWFyZXN0UnVuZyA9ICh5OiBudW1iZXIpOiBudW1iZXIgPT4ge1xuICAgICAgbGV0IGJlc3QgPSAtMTtcbiAgICAgIGxldCBiZXN0RGlzdCA9IDI4O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBMQURERVJfUlVOR1NfWS5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBkID0gTWF0aC5hYnMoeSAtIExBRERFUl9SVU5HU19ZW2ldKTtcbiAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICBiZXN0ID0gaTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuIGJlc3Q7XG4gICAgfTtcblxuICAgIGNvbnN0IG5lYXJIYW5kID0gZmluZE5lYXJlc3RSdW5nKGhhbmRZKTtcbiAgICBjb25zdCBuZWFyRm9vdCA9IGZpbmROZWFyZXN0UnVuZyhmb290WSk7XG5cbiAgICAvLyBSZWFjaGluZyB1cCAoVHJpY2VwcykgcmVsZWFzZXMgb2xkIHJ1bmcgYW5kIGdyYWJzIGhpZ2hlciBydW5nOyBQdWxsaW5nIChCaWNlcHMpIGxhdGNoZXMgY3VycmVudCBydW5nXG4gICAgaWYgKHRoaXMucGFpcjAuZXh0ZW5zb3IuYWN0aXZhdGlvbiA+IDAuMzUpIHtcbiAgICAgIGlmIChuZWFySGFuZCA+IHRoaXMubGFkZGVyLmhhbmRMYXRjaGVkUnVuZykge1xuICAgICAgICB0aGlzLmxhZGRlci5oYW5kTGF0Y2hlZFJ1bmcgPSBuZWFySGFuZDtcbiAgICAgICAgaWYgKG5lYXJIYW5kICE9PSB0aGlzLmxhZGRlci5sYXN0R3JhYmJlZFJ1bmcpIHtcbiAgICAgICAgICB0aGlzLmxhZGRlci5sYXN0R3JhYmJlZFJ1bmcgPSBuZWFySGFuZDtcbiAgICAgICAgICB0aGlzLnB1c2hFdmVudCh7IHR5cGU6ICdydW5nX2dyYWInLCB4OiBMQURERVJfWCwgeTogTEFEREVSX1JVTkdTX1lbbmVhckhhbmRdIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChuZWFySGFuZCA+PSAwICYmIHRoaXMucGFpcjAuZmxleG9yLmFjdGl2YXRpb24gPiAwLjIpIHtcbiAgICAgIGlmICh0aGlzLmxhZGRlci5oYW5kTGF0Y2hlZFJ1bmcgIT09IG5lYXJIYW5kKSB7XG4gICAgICAgIHRoaXMubGFkZGVyLmhhbmRMYXRjaGVkUnVuZyA9IG5lYXJIYW5kO1xuICAgICAgICB0aGlzLnB1c2hFdmVudCh7IHR5cGU6ICdydW5nX2dyYWInLCB4OiBMQURERVJfWCwgeTogTEFEREVSX1JVTkdTX1lbbmVhckhhbmRdIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFR1Y2tpbmcgZm9vdCAoSGFtc3RyaW5ncykgZ3JhYnMgaGlnaGVyIHJ1bmc7IFB1c2hpbmcgKFF1YWRyaWNlcHMpIGxhdGNoZXMgY3VycmVudCBydW5nXG4gICAgaWYgKHRoaXMucGFpcjEuZXh0ZW5zb3IuYWN0aXZhdGlvbiA+IDAuMzUpIHtcbiAgICAgIGlmIChuZWFyRm9vdCA+IHRoaXMubGFkZGVyLmZvb3RMYXRjaGVkUnVuZykge1xuICAgICAgICB0aGlzLmxhZGRlci5mb290TGF0Y2hlZFJ1bmcgPSBuZWFyRm9vdDtcbiAgICAgICAgdGhpcy5wdXNoRXZlbnQoeyB0eXBlOiAncnVuZ19ncmFiJywgeDogTEFEREVSX1gsIHk6IExBRERFUl9SVU5HU19ZW25lYXJGb290XSB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKG5lYXJGb290ID49IDAgJiYgdGhpcy5wYWlyMS5mbGV4b3IuYWN0aXZhdGlvbiA+IDAuMikge1xuICAgICAgdGhpcy5sYWRkZXIuZm9vdExhdGNoZWRSdW5nID0gbmVhckZvb3Q7XG4gICAgfVxuXG4gICAgLy8gUHVsbGluZyBkb3duIHdpdGggbGF0Y2hlZCBoYW5kIChCaWNlcHMpICsgcHVzaGluZyBkb3duIHdpdGggbGF0Y2hlZCBmb290IChRdWFkcykgbGlmdHMgYm9keVkhXG4gICAgbGV0IGNsaW1iTGlmdCA9IDA7XG4gICAgaWYgKCF0aGlzLnBhaXIwLnNuYXBwZWQgJiYgdGhpcy5wYWlyMC5mbG9wcHlUaW1lciA8PSAwICYmIHRoaXMubGFkZGVyLmhhbmRMYXRjaGVkUnVuZyA+PSAwICYmIHRoaXMucGFpcjAuZmxleG9yLmFjdGl2YXRpb24gPiAwLjI1ICYmIGhhbmREZWx0YVkgPiAwKSB7XG4gICAgICBjbGltYkxpZnQgKz0gaGFuZERlbHRhWSAqIDAuOTI7XG4gICAgfVxuICAgIGlmICghdGhpcy5wYWlyMS5zbmFwcGVkICYmIHRoaXMucGFpcjEuZmxvcHB5VGltZXIgPD0gMCAmJiB0aGlzLmxhZGRlci5mb290TGF0Y2hlZFJ1bmcgPj0gMCAmJiB0aGlzLnBhaXIxLmZsZXhvci5hY3RpdmF0aW9uID4gMC4yNSAmJiBmb290RGVsdGFZID4gMCkge1xuICAgICAgY2xpbWJMaWZ0ICs9IGZvb3REZWx0YVkgKiAwLjkyO1xuICAgIH1cblxuICAgIC8vIEZsb3BweSBkcm9wIG9yIHNuYXAgbWFrZXMgcHVwcGV0IHNsaXAgZG93bndhcmQgc2xpZ2h0bHlcbiAgICBpZiAodGhpcy5wYWlyMC5mbG9wcHlUaW1lciA+IDAgfHwgdGhpcy5wYWlyMS5mbG9wcHlUaW1lciA+IDAgfHwgdGhpcy5wYWlyMC5zbmFwcGVkIHx8IHRoaXMucGFpcjEuc25hcHBlZCkge1xuICAgICAgdGhpcy5sYWRkZXIuYm9keVZ5IC09IDE0MCAqIGR0O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxhZGRlci5ib2R5VnkgKj0gMSAtIDYuMCAqIGR0O1xuICAgIH1cblxuICAgIHRoaXMubGFkZGVyLmJvZHlZID0gY2xhbXAodGhpcy5sYWRkZXIuYm9keVkgKyBjbGltYkxpZnQgKyB0aGlzLmxhZGRlci5ib2R5VnkgKiBkdCwgMCwgMjY1KTtcbiAgICBpZiAodGhpcy5sYWRkZXIuYm9keVkgPD0gMCkgdGhpcy5sYWRkZXIuYm9keVZ5ID0gMDtcblxuICAgIC8vIFNjb3JlIGVhY2ggbmV3IHJ1bmcgY2xpbWJlZFxuICAgIGNvbnN0IGN1cnJlbnRSdW5nID0gTWF0aC5tYXgodGhpcy5sYWRkZXIuaGFuZExhdGNoZWRSdW5nLCB0aGlzLmxhZGRlci5mb290TGF0Y2hlZFJ1bmcpO1xuICAgIGlmICghdGhpcy5kZW1vTW9kZSAmJiBjdXJyZW50UnVuZyA+IHRoaXMubGFkZGVyLmhpZ2hlc3RSdW5nKSB7XG4gICAgICB0aGlzLmxhZGRlci5oaWdoZXN0UnVuZyA9IGN1cnJlbnRSdW5nO1xuICAgICAgdGhpcy5zY29yZSArPSA3NTtcbiAgICB9XG5cbiAgICAvLyBUb3AgcGxhdGZvcm0gcmVhY2hlZCFcbiAgICBpZiAoIXRoaXMuZGVtb01vZGUgJiYgdGhpcy5sYWRkZXIuYm9keVkgPj0gMjQ1KSB7XG4gICAgICB0aGlzLmxhZGRlci5jbGltYnNDb21wbGV0ZWQgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMzUwO1xuICAgICAgdGhpcy5jb21wbGV0ZWQubGFkZGVyID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2V0QmFubmVyKGBTVU1NSVQgUkVBQ0hFRCEgKzM1MCBQVFMgXHUyMDE0IENvb3JkaW5hdGVkIGNsaW1iIGNvbXBsZXRlIWAsICdzdWNjZXNzJywgMi44KTtcbiAgICAgIHRoaXMucHVzaEV2ZW50KHsgdHlwZTogJ2NoYWxsZW5nZV9jb21wbGV0ZScsIHg6IExBRERFUl9YLCB5OiBMQURERVJfUlVOR1NfWVs1XSB9KTtcbiAgICAgIHRoaXMubGFkZGVyLmJvZHlZID0gMDtcbiAgICAgIHRoaXMubGFkZGVyLmhhbmRMYXRjaGVkUnVuZyA9IDI7XG4gICAgICB0aGlzLmxhZGRlci5mb290TGF0Y2hlZFJ1bmcgPSAwO1xuICAgICAgdGhpcy5sYWRkZXIuaGlnaGVzdFJ1bmcgPSAwO1xuICAgICAgdGhpcy5zZXFSdW5uaW5nID0gZmFsc2U7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQkFMTF9SQURJVVMsXG4gIEJpb21lY2hhbmljYWxTaW0sXG4gIEdPQUxfVE9QX1ksXG4gIEdPQUxfWCxcbiAgR1JPVU5EX1ksXG4gIExBRERFUl9SVU5HU19ZLFxuICBMQURERVJfWCxcbn0gZnJvbSAnLi9iaW9tZWNoYW5pY3MnO1xuaW1wb3J0IHsgSm9pbnRQYWlyU3RhdGUsIE11c2NsZVN0YXRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5mdW5jdGlvbiBsZXJwKGE6IG51bWJlciwgYjogbnVtYmVyLCB0OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gYSArIChiIC0gYSkgKiB0O1xufVxuXG5mdW5jdGlvbiBsZXJwQ29sb3IoYzE6IG51bWJlciwgYzI6IG51bWJlciwgdDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0KSk7XG4gIGNvbnN0IHIxID0gKGMxID4+IDE2KSAmIDB4ZmY7XG4gIGNvbnN0IGcxID0gKGMxID4+IDgpICYgMHhmZjtcbiAgY29uc3QgYjEgPSBjMSAmIDB4ZmY7XG4gIGNvbnN0IHIyID0gKGMyID4+IDE2KSAmIDB4ZmY7XG4gIGNvbnN0IGcyID0gKGMyID4+IDgpICYgMHhmZjtcbiAgY29uc3QgYjIgPSBjMiAmIDB4ZmY7XG4gIGNvbnN0IHIgPSBNYXRoLnJvdW5kKGxlcnAocjEsIHIyLCBjdCkpO1xuICBjb25zdCBnID0gTWF0aC5yb3VuZChsZXJwKGcxLCBnMiwgY3QpKTtcbiAgY29uc3QgYiA9IE1hdGgucm91bmQobGVycChiMSwgYjIsIGN0KSk7XG4gIHJldHVybiAociA8PCAxNikgfCAoZyA8PCA4KSB8IGI7XG59XG5cbmV4cG9ydCBjbGFzcyBBbmF0b21pY2FsUmVuZGVyZXIge1xuICBwcml2YXRlIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSkge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLmdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZ2Z4LnNldERlcHRoKDIwKTtcblxuICAgIC8vIFByZS1hbGxvY2F0ZSByZXVzYWJsZSBkaWVnZXRpYyBzY2hlbWF0aWMgdGV4dCByZWFkb3V0cyAoYW5nbGUgZGVncmVlcyAmIG11c2NsZSBjYWxsb3V0cylcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgY29uc3QgdHh0ID0gc2NlbmUuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjYmFlNmZkJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg4LCAxOCwgMzMsIDAuNzgpJyxcbiAgICAgICAgcGFkZGluZzogeyBsZWZ0OiA1LCByaWdodDogNSwgdG9wOiAyLCBib3R0b206IDIgfSxcbiAgICAgIH0pO1xuICAgICAgdHh0LnNldERlcHRoKDMwKTtcbiAgICAgIHR4dC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgdHh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5sYWJlbHMucHVzaCh0eHQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRUcmFuc2Zvcm0oY3g6IG51bWJlciwgY3k6IG51bWJlciwgc2NhbGU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZ2Z4LnNldFBvc2l0aW9uKGN4LCBjeSk7XG4gICAgdGhpcy5nZnguc2V0U2NhbGUoc2NhbGUpO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzaW06IEJpb21lY2hhbmljYWxTaW0sIGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIHNjYWxlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmdmeC5jbGVhcigpO1xuICAgIHRoaXMuZ2Z4LnNldFBvc2l0aW9uKGN4LCBjeSk7XG4gICAgdGhpcy5nZnguc2V0U2NhbGUoc2NhbGUpO1xuXG4gICAgZm9yIChjb25zdCBsYmwgb2YgdGhpcy5sYWJlbHMpIGxibC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBsZXQgbGFiZWxJZHggPSAwO1xuICAgIGNvbnN0IHBsYWNlTGFiZWwgPSAod3g6IG51bWJlciwgd3k6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvciA9ICcjYmFlNmZkJykgPT4ge1xuICAgICAgaWYgKGxhYmVsSWR4ID49IHRoaXMubGFiZWxzLmxlbmd0aCkgcmV0dXJuO1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5sYWJlbHNbbGFiZWxJZHgrK107XG4gICAgICBsYmwuc2V0VGV4dCh0ZXh0KTtcbiAgICAgIGxibC5zZXRDb2xvcihjb2xvcik7XG4gICAgICBsYmwuc2V0UG9zaXRpb24oY3ggKyB3eCAqIHNjYWxlLCBjeSArIHd5ICogc2NhbGUpO1xuICAgICAgbGJsLnNldFNjYWxlKE1hdGgubWF4KDAuNzUsIE1hdGgubWluKDEuMTUsIHNjYWxlKSkpO1xuICAgICAgbGJsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfTtcblxuICAgIC8vIERyYXcgbGFiIGZsb29yIGJhc2VsaW5lICYgdGVjaG5pY2FsIHJ1bGVyIHRpY2tzXG4gICAgdGhpcy5kcmF3TGFiRmxvb3IoKTtcblxuICAgIGlmIChzaW0uY2hhbGxlbmdlID09PSAnd2VpZ2h0Jykge1xuICAgICAgdGhpcy5yZW5kZXJXZWlnaHRTY2VuZShzaW0sIHBsYWNlTGFiZWwpO1xuICAgIH0gZWxzZSBpZiAoc2ltLmNoYWxsZW5nZSA9PT0gJ3NvY2NlcicpIHtcbiAgICAgIHRoaXMucmVuZGVyU29jY2VyU2NlbmUoc2ltLCBwbGFjZUxhYmVsKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZW5kZXJMYWRkZXJTY2VuZShzaW0sIHBsYWNlTGFiZWwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xhYkZsb29yKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdmeDtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDM4YmRmOCwgMC40Mik7XG4gICAgZy5saW5lQmV0d2VlbigtNDQwLCBHUk9VTkRfWSwgNDQwLCBHUk9VTkRfWSk7XG5cbiAgICBnLmxpbmVTdHlsZSgxLCAweDM4YmRmOCwgMC4yKTtcbiAgICBmb3IgKGxldCB4ID0gLTQwMDsgeCA8PSA0MDA7IHggKz0gNDApIHtcbiAgICAgIGcubGluZUJldHdlZW4oeCwgR1JPVU5EX1ksIHgsIEdST1VORF9ZICsgKHggJSA4MCA9PT0gMCA/IDEwIDogNSkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyV2VpZ2h0U2NlbmUoXG4gICAgc2ltOiBCaW9tZWNoYW5pY2FsU2ltLFxuICAgIHBsYWNlTGFiZWw6ICh4OiBudW1iZXIsIHk6IG51bWJlciwgdDogc3RyaW5nLCBjPzogc3RyaW5nKSA9PiB2b2lkXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdmeDtcbiAgICBjb25zdCBnZW9tID0gc2ltLmdldEdlb21ldHJ5KCk7XG4gICAgY29uc3QgeyBvcmlnaW5YLCBvcmlnaW5ZLCBqb2ludFgsIGpvaW50WSwgdGlwWCwgdGlwWSB9ID0gZ2VvbTtcblxuICAgIC8vIDEuIFRhcmdldCBMaWZ0IFpvbmUgKGVtZXJhbGQgZGFzaGVkIGJyYWNrZXQgYWJvdmUgc2hvdWxkZXIpXG4gICAgY29uc3Qgem9uZVRvcCA9IC0xNzU7XG4gICAgY29uc3Qgem9uZUJvdCA9IC05MjtcbiAgICBjb25zdCB6b25lTGVmdCA9IC0xMTA7XG4gICAgY29uc3Qgem9uZVJpZ2h0ID0gMTU1O1xuICAgIGNvbnN0IHpvbmVDb2xvciA9IHNpbS53ZWlnaHQuaW5UYXJnZXRab25lID8gMHgxMGI5ODEgOiAweDM4YmRmODtcbiAgICBnLmZpbGxTdHlsZSh6b25lQ29sb3IsIHNpbS53ZWlnaHQuaW5UYXJnZXRab25lID8gMC4xNiA6IDAuMDYpO1xuICAgIGcuZmlsbFJlY3Qoem9uZUxlZnQsIHpvbmVUb3AsIHpvbmVSaWdodCAtIHpvbmVMZWZ0LCB6b25lQm90IC0gem9uZVRvcCk7XG4gICAgZy5saW5lU3R5bGUoMiwgem9uZUNvbG9yLCBzaW0ud2VpZ2h0LmluVGFyZ2V0Wm9uZSA/IDAuOSA6IDAuNDUpO1xuICAgIGcuc3Ryb2tlUmVjdCh6b25lTGVmdCwgem9uZVRvcCwgem9uZVJpZ2h0IC0gem9uZUxlZnQsIHpvbmVCb3QgLSB6b25lVG9wKTtcblxuICAgIC8vIEhvbGQgcHJvZ3Jlc3MgZmlsbCBiYXIgaW5zaWRlIHRhcmdldCB6b25lXG4gICAgaWYgKHNpbS53ZWlnaHQuaG9sZFByb2dyZXNzID4gMC4wMSkge1xuICAgICAgZy5maWxsU3R5bGUoMHgxMGI5ODEsIDAuNDUpO1xuICAgICAgZy5maWxsUmVjdCh6b25lTGVmdCArIDQsIHpvbmVCb3QgLSAxMCwgKHpvbmVSaWdodCAtIHpvbmVMZWZ0IC0gOCkgKiBzaW0ud2VpZ2h0LmhvbGRQcm9ncmVzcywgNik7XG4gICAgfVxuICAgIHBsYWNlTGFiZWwoXG4gICAgICAoem9uZUxlZnQgKyB6b25lUmlnaHQpICogMC41LFxuICAgICAgem9uZVRvcCAtIDE0LFxuICAgICAgc2ltLndlaWdodC5pblRhcmdldFpvbmVcbiAgICAgICAgPyBgSE9MRCBTVEVBRFkgJHtNYXRoLnJvdW5kKHNpbS53ZWlnaHQuaG9sZFByb2dyZXNzICogMTAwKX0lYFxuICAgICAgICA6IGBUQVJHRVQgTElGVCBaT05FICgke3NpbS53ZWlnaHQud2VpZ2h0S2d9IEtHKWAsXG4gICAgICBzaW0ud2VpZ2h0LmluVGFyZ2V0Wm9uZSA/ICcjNmVlN2I3JyA6ICcjN2RkM2ZjJ1xuICAgICk7XG5cbiAgICAvLyAyLiBBbmF0b21pY2FsIFRvcnNvIC8gU2NhcHVsYSBSaWcgTW91bnRcbiAgICB0aGlzLmRyYXdUb3Jzb01vdW50KG9yaWdpblggLSA0Miwgb3JpZ2luWSAtIDI2LCA3NiwgMTc4KTtcblxuICAgIC8vIFZpYnJhdGlvbiBqaXR0ZXIgb2Zmc2V0c1xuICAgIGNvbnN0IGoxeCA9IHNpbS5wYWlyMS52aWJyYXRpb25TdHJhaW4gPiAwID8gTWF0aC5zaW4oc2ltLnRpbWUgKiA3NSkgKiBzaW0ucGFpcjEudmlicmF0aW9uU3RyYWluICogNC41IDogMDtcbiAgICBjb25zdCBqMXkgPSBzaW0ucGFpcjEudmlicmF0aW9uU3RyYWluID4gMCA/IE1hdGguY29zKHNpbS50aW1lICogNjgpICogc2ltLnBhaXIxLnZpYnJhdGlvblN0cmFpbiAqIDMuNSA6IDA7XG4gICAgY29uc3QgajB4ID0gc2ltLnBhaXIwLnZpYnJhdGlvblN0cmFpbiA+IDAgPyBNYXRoLnNpbihzaW0udGltZSAqIDgyKSAqIHNpbS5wYWlyMC52aWJyYXRpb25TdHJhaW4gKiA1LjAgOiAwO1xuICAgIGNvbnN0IGoweSA9IHNpbS5wYWlyMC52aWJyYXRpb25TdHJhaW4gPiAwID8gTWF0aC5jb3Moc2ltLnRpbWUgKiA3MikgKiBzaW0ucGFpcjAudmlicmF0aW9uU3RyYWluICogNC4wIDogMDtcblxuICAgIGNvbnN0IGV4ID0gam9pbnRYICsgajF4O1xuICAgIGNvbnN0IGV5ID0gam9pbnRZICsgajF5O1xuICAgIGNvbnN0IGh4ID0gdGlwWCArIGoweDtcbiAgICBjb25zdCBoeSA9IHRpcFkgKyBqMHk7XG5cbiAgICAvLyAzLiBBbnRhZ29uaXN0aWMgTXVzY2xlIEJhbmRzIChkcmF3biBiZWhpbmQvYXJvdW5kIGJvbmVzIHdpdGggd2hpdGUgdGVuZG9ucylcbiAgICAvLyBTaG91bGRlciBwYWlyOiBEZWx0b2lkICh0b3ApICYgTGF0aXNzaW11cyAodW5kZXJuZWF0aClcbiAgICBjb25zdCBodW1NaWRYID0gbGVycChvcmlnaW5YLCBleCwgMC41NSk7XG4gICAgY29uc3QgaHVtTWlkWSA9IGxlcnAob3JpZ2luWSwgZXksIDAuNTUpO1xuICAgIHRoaXMuZHJhd1N0cmlhdGVkTXVzY2xlKFxuICAgICAgb3JpZ2luWCAtIDE4LFxuICAgICAgb3JpZ2luWSAtIDM0LFxuICAgICAgaHVtTWlkWCArIDgsXG4gICAgICBodW1NaWRZIC0gOCxcbiAgICAgIHNpbS5wYWlyMS5mbGV4b3IsXG4gICAgICBzaW0ucGFpcjEsXG4gICAgICBzaW0udGltZSxcbiAgICAgIC0xXG4gICAgKTtcbiAgICB0aGlzLmRyYXdTdHJpYXRlZE11c2NsZShcbiAgICAgIG9yaWdpblggLSAyNCxcbiAgICAgIG9yaWdpblkgKyA0NixcbiAgICAgIGh1bU1pZFggLSA2LFxuICAgICAgaHVtTWlkWSArIDEwLFxuICAgICAgc2ltLnBhaXIxLmV4dGVuc29yLFxuICAgICAgc2ltLnBhaXIxLFxuICAgICAgc2ltLnRpbWUsXG4gICAgICAxXG4gICAgKTtcblxuICAgIC8vIEVsYm93IHBhaXI6IEJpY2VwcyAoYW50ZXJpb3IvaW5uZXIpICYgVHJpY2VwcyAocG9zdGVyaW9yL291dGVyKVxuICAgIGNvbnN0IGZvcmVJbnNYID0gbGVycChleCwgaHgsIDAuMzApO1xuICAgIGNvbnN0IGZvcmVJbnNZID0gbGVycChleSwgaHksIDAuMzApO1xuICAgIGNvbnN0IGRpcjF4ID0gKGV4IC0gb3JpZ2luWCkgLyAxMTI7XG4gICAgY29uc3QgZGlyMXkgPSAoZXkgLSBvcmlnaW5ZKSAvIDExMjtcbiAgICBjb25zdCBwZXJwMXggPSBkaXIxeTtcbiAgICBjb25zdCBwZXJwMXkgPSAtZGlyMXg7XG5cbiAgICAvLyBCaWNlcHMgKGlubmVyL2Zyb250IG9mIGh1bWVydXMgLT4gZm9yZWFybSByYWRpdXMpXG4gICAgdGhpcy5kcmF3U3RyaWF0ZWRNdXNjbGUoXG4gICAgICBvcmlnaW5YICsgcGVycDF4ICogMTYgKyBkaXIxeCAqIDE0LFxuICAgICAgb3JpZ2luWSArIHBlcnAxeSAqIDE2ICsgZGlyMXkgKiAxNCxcbiAgICAgIGZvcmVJbnNYICsgcGVycDF4ICogOCxcbiAgICAgIGZvcmVJbnNZICsgcGVycDF5ICogOCxcbiAgICAgIHNpbS5wYWlyMC5mbGV4b3IsXG4gICAgICBzaW0ucGFpcjAsXG4gICAgICBzaW0udGltZSxcbiAgICAgIDFcbiAgICApO1xuICAgIC8vIFRyaWNlcHMgKGJhY2sgb2YgaHVtZXJ1cyAtPiBvbGVjcmFub24gYmVoaW5kIGVsYm93KVxuICAgIGNvbnN0IGRpcjJ4ID0gKGh4IC0gZXgpIC8gMTEyO1xuICAgIGNvbnN0IGRpcjJ5ID0gKGh5IC0gZXkpIC8gMTEyO1xuICAgIHRoaXMuZHJhd1N0cmlhdGVkTXVzY2xlKFxuICAgICAgb3JpZ2luWCAtIHBlcnAxeCAqIDE2ICsgZGlyMXggKiAxMCxcbiAgICAgIG9yaWdpblkgLSBwZXJwMXkgKiAxNiArIGRpcjF5ICogMTAsXG4gICAgICBleCAtIGRpcjJ4ICogMTYgLSBwZXJwMXggKiA4LFxuICAgICAgZXkgLSBkaXIyeSAqIDE2IC0gcGVycDF5ICogOCxcbiAgICAgIHNpbS5wYWlyMC5leHRlbnNvcixcbiAgICAgIHNpbS5wYWlyMCxcbiAgICAgIHNpbS50aW1lLFxuICAgICAgLTFcbiAgICApO1xuXG4gICAgLy8gNC4gQ2xlYW4gV2hpdGUgQm9uZSBMZXZlcnMgKEh1bWVydXMgKyBSYWRpdXMvVWxuYSlcbiAgICB0aGlzLmRyYXdCb25lTGV2ZXIob3JpZ2luWCwgb3JpZ2luWSwgZXgsIGV5LCAxNiwgc2ltLnBhaXIxLnZpYnJhdGlvblN0cmFpbiwgc2ltLnBhaXIxLnNuYXBwZWQpO1xuICAgIHRoaXMuZHJhd0JvbmVMZXZlcihleCwgZXksIGh4LCBoeSwgMTMsIHNpbS5wYWlyMC52aWJyYXRpb25TdHJhaW4sIHNpbS5wYWlyMC5zbmFwcGVkKTtcblxuICAgIC8vIDUuIExpZ2FtZW50cywgSm9pbnQgSGluZ2VzLCBBbmdsZSBBcmNzICYgRmF0aWd1ZSBGcmljdGlvbiBTaGltbWVyXG4gICAgdGhpcy5kcmF3Sm9pbnRIaW5nZShvcmlnaW5YLCBvcmlnaW5ZLCBzaW0ucGFpcjEsIHNpbS50aW1lKTtcbiAgICB0aGlzLmRyYXdKb2ludEhpbmdlKGV4LCBleSwgc2ltLnBhaXIwLCBzaW0udGltZSk7XG5cbiAgICB0aGlzLmRyYXdKb2ludEFuZ2xlQXJjKG9yaWdpblgsIG9yaWdpblksIDQ0LCBNYXRoLlBJICogMC41LCBNYXRoLlBJICogMC41IC0gc2ltLnBhaXIxLmFuZ2xlLCBzaW0ucGFpcjEpO1xuICAgIHRoaXMuZHJhd0pvaW50QW5nbGVBcmMoZXgsIGV5LCA0MiwgTWF0aC5QSSAqIDAuNSAtIHNpbS5wYWlyMS5hbmdsZSwgTWF0aC5QSSAqIDAuNSAtIChzaW0ucGFpcjEuYW5nbGUgKyBzaW0ucGFpcjAuYW5nbGUpLCBzaW0ucGFpcjApO1xuXG4gICAgLy8gSGFuZCBncmlwIGNsYW1wXG4gICAgZy5maWxsU3R5bGUoMHhlMmU4ZjAsIDEpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4MGYxNzJhLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoaHgsIGh5LCAxMCk7XG4gICAgZy5zdHJva2VDaXJjbGUoaHgsIGh5LCAxMCk7XG5cbiAgICAvLyBCYXJiZWxsIGJhciAocGxhdGVzIHJlbmRlcmVkIGFzIFBoYXNlciBzcHJpdGVzIGluIExhYlNjZW5lIGZvciBjcmlzcCByYXN0ZXIgbG9vaylcbiAgICBjb25zdCBiYXJYID0gaHg7XG4gICAgY29uc3QgYmFyWSA9IHNpbS53ZWlnaHQuYmFyYmVsbERyb3BwZWQgPyBzaW0ud2VpZ2h0LmRyb3BwZWRZIDogaHk7XG4gICAgY29uc3Qgc3dheSA9IHNpbS53ZWlnaHQuYmFyYmVsbERyb3BwZWQgPyAwIDogc2ltLndlaWdodC5iYXJiZWxsU3dheTtcbiAgICBjb25zdCBiYXJMZW4gPSA1ODtcbiAgICBjb25zdCBieDEgPSBiYXJYIC0gTWF0aC5jb3Moc3dheSkgKiBiYXJMZW47XG4gICAgY29uc3QgYnkxID0gYmFyWSAtIE1hdGguc2luKHN3YXkpICogYmFyTGVuO1xuICAgIGNvbnN0IGJ4MiA9IGJhclggKyBNYXRoLmNvcyhzd2F5KSAqIGJhckxlbjtcbiAgICBjb25zdCBieTIgPSBiYXJZICsgTWF0aC5zaW4oc3dheSkgKiBiYXJMZW47XG4gICAgZy5saW5lU3R5bGUoNiwgMHhjYmQ1ZTEsIDEpO1xuICAgIGcubGluZUJldHdlZW4oYngxLCBieTEsIGJ4MiwgYnkyKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDM4YmRmOCwgMC44KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGJ4MSwgYnkxLCBieDIsIGJ5Mik7XG5cbiAgICAvLyBMaXZlIGRlZ3JlZSAmIG11c2NsZSBsYWJlbHNcbiAgICBwbGFjZUxhYmVsKG9yaWdpblggLSAxOCwgb3JpZ2luWSAtIDU0LCBgU0hPVUxERVIgJHtNYXRoLnJvdW5kKChzaW0ucGFpcjEuYW5nbGUgKiAxODApIC8gTWF0aC5QSSl9XHUwMEIwYCk7XG4gICAgcGxhY2VMYWJlbChleCArIDM0LCBleSArIDM0LCBgRUxCT1cgJHtNYXRoLnJvdW5kKChzaW0ucGFpcjAuYW5nbGUgKiAxODApIC8gTWF0aC5QSSl9XHUwMEIwYCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNvY2NlclNjZW5lKFxuICAgIHNpbTogQmlvbWVjaGFuaWNhbFNpbSxcbiAgICBwbGFjZUxhYmVsOiAoeDogbnVtYmVyLCB5OiBudW1iZXIsIHQ6IHN0cmluZywgYz86IHN0cmluZykgPT4gdm9pZFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5nZng7XG4gICAgY29uc3QgZ2VvbSA9IHNpbS5nZXRHZW9tZXRyeSgpO1xuICAgIGNvbnN0IHsgb3JpZ2luWCwgb3JpZ2luWSwgam9pbnRYLCBqb2ludFksIHRpcFgsIHRpcFkgfSA9IGdlb207XG5cbiAgICAvLyBUdXJmIHN0cmlwICYgZGlzdGFuY2UgbWFya2Vyc1xuICAgIGcuZmlsbFN0eWxlKDB4MTBiOTgxLCAwLjEyKTtcbiAgICBnLmZpbGxSZWN0KC0zODAsIEdST1VORF9ZLCA3NjAsIDEwKTtcbiAgICBwbGFjZUxhYmVsKC0xNDIsIEdST1VORF9ZICsgMjIsICdURUUnLCAnIzk0YTNiOCcpO1xuICAgIHBsYWNlTGFiZWwoNjUsIEdST1VORF9ZICsgMjIsICcxMG0nLCAnIzk0YTNiOCcpO1xuICAgIHBsYWNlTGFiZWwoR09BTF9YICsgMjAsIEdPQUxfVE9QX1kgLSAxNiwgYEdPQUwgKCR7c2ltLnNvY2Nlci5nb2Fsc1Njb3JlZH0pYCwgJyM2ZWU3YjcnKTtcblxuICAgIC8vIFBlbHZpcyAvIEhpcCBzY2hlbWF0aWMgbW91bnRcbiAgICB0aGlzLmRyYXdUb3Jzb01vdW50KG9yaWdpblggLSAzMCwgb3JpZ2luWSAtIDY4LCA2MiwgODYpO1xuXG4gICAgY29uc3QgajB4ID0gc2ltLnBhaXIwLnZpYnJhdGlvblN0cmFpbiA+IDAgPyBNYXRoLnNpbihzaW0udGltZSAqIDc1KSAqIHNpbS5wYWlyMC52aWJyYXRpb25TdHJhaW4gKiA0LjUgOiAwO1xuICAgIGNvbnN0IGoweSA9IHNpbS5wYWlyMC52aWJyYXRpb25TdHJhaW4gPiAwID8gTWF0aC5jb3Moc2ltLnRpbWUgKiA2OCkgKiBzaW0ucGFpcjAudmlicmF0aW9uU3RyYWluICogMy41IDogMDtcbiAgICBjb25zdCBqMXggPSBzaW0ucGFpcjEudmlicmF0aW9uU3RyYWluID4gMCA/IE1hdGguc2luKHNpbS50aW1lICogODIpICogc2ltLnBhaXIxLnZpYnJhdGlvblN0cmFpbiAqIDUuMCA6IDA7XG4gICAgY29uc3QgajF5ID0gc2ltLnBhaXIxLnZpYnJhdGlvblN0cmFpbiA+IDAgPyBNYXRoLmNvcyhzaW0udGltZSAqIDcyKSAqIHNpbS5wYWlyMS52aWJyYXRpb25TdHJhaW4gKiA0LjAgOiAwO1xuXG4gICAgY29uc3Qga3ggPSBqb2ludFggKyBqMHg7XG4gICAgY29uc3Qga3kgPSBqb2ludFkgKyBqMHk7XG4gICAgY29uc3QgZnggPSB0aXBYICsgajF4O1xuICAgIGNvbnN0IGZ5ID0gdGlwWSArIGoxeTtcblxuICAgIGNvbnN0IGRpcjF4ID0gKGt4IC0gb3JpZ2luWCkgLyAxMjg7XG4gICAgY29uc3QgZGlyMXkgPSAoa3kgLSBvcmlnaW5ZKSAvIDEyODtcbiAgICBjb25zdCBwZXJwMXggPSBkaXIxeTtcbiAgICBjb25zdCBwZXJwMXkgPSAtZGlyMXg7XG5cbiAgICAvLyBIaXAgcGFpcjogSWxpb3Bzb2FzIChmcm9udCkgJiBHbHV0ZXVzIChiYWNrKVxuICAgIGNvbnN0IHRoaWdoTWlkWCA9IGxlcnAob3JpZ2luWCwga3gsIDAuNSk7XG4gICAgY29uc3QgdGhpZ2hNaWRZID0gbGVycChvcmlnaW5ZLCBreSwgMC41KTtcbiAgICB0aGlzLmRyYXdTdHJpYXRlZE11c2NsZShvcmlnaW5YICsgMTgsIG9yaWdpblkgLSAyNiwgdGhpZ2hNaWRYICsgcGVycDF4ICogMTIsIHRoaWdoTWlkWSArIHBlcnAxeSAqIDEyLCBzaW0ucGFpcjAuZmxleG9yLCBzaW0ucGFpcjAsIHNpbS50aW1lLCAxKTtcbiAgICB0aGlzLmRyYXdTdHJpYXRlZE11c2NsZShvcmlnaW5YIC0gMjQsIG9yaWdpblkgLSAxMiwgdGhpZ2hNaWRYIC0gcGVycDF4ICogMTIsIHRoaWdoTWlkWSAtIHBlcnAxeSAqIDEyLCBzaW0ucGFpcjAuZXh0ZW5zb3IsIHNpbS5wYWlyMCwgc2ltLnRpbWUsIC0xKTtcblxuICAgIC8vIEtuZWUgcGFpcjogUXVhZHJpY2VwcyAoZnJvbnQgb2YgZmVtdXIgLT4gcGF0ZWxsYS90aWJpYSkgJiBIYW1zdHJpbmdzIChiYWNrIG9mIGZlbXVyIC0+IGNhbGYpXG4gICAgY29uc3Qgc2hpbkluc1ggPSBsZXJwKGt4LCBmeCwgMC4yOCk7XG4gICAgY29uc3Qgc2hpbkluc1kgPSBsZXJwKGt5LCBmeSwgMC4yOCk7XG4gICAgdGhpcy5kcmF3U3RyaWF0ZWRNdXNjbGUoXG4gICAgICBvcmlnaW5YICsgcGVycDF4ICogMTYgKyBkaXIxeCAqIDE4LFxuICAgICAgb3JpZ2luWSArIHBlcnAxeSAqIDE2ICsgZGlyMXkgKiAxOCxcbiAgICAgIHNoaW5JbnNYICsgcGVycDF4ICogMTAsXG4gICAgICBzaGluSW5zWSArIHBlcnAxeSAqIDEwLFxuICAgICAgc2ltLnBhaXIxLmZsZXhvcixcbiAgICAgIHNpbS5wYWlyMSxcbiAgICAgIHNpbS50aW1lLFxuICAgICAgMVxuICAgICk7XG4gICAgdGhpcy5kcmF3U3RyaWF0ZWRNdXNjbGUoXG4gICAgICBvcmlnaW5YIC0gcGVycDF4ICogMTYgKyBkaXIxeCAqIDE0LFxuICAgICAgb3JpZ2luWSAtIHBlcnAxeSAqIDE2ICsgZGlyMXkgKiAxNCxcbiAgICAgIHNoaW5JbnNYIC0gcGVycDF4ICogMTAsXG4gICAgICBzaGluSW5zWSAtIHBlcnAxeSAqIDEwLFxuICAgICAgc2ltLnBhaXIxLmV4dGVuc29yLFxuICAgICAgc2ltLnBhaXIxLFxuICAgICAgc2ltLnRpbWUsXG4gICAgICAtMVxuICAgICk7XG5cbiAgICAvLyBCb25lczogRmVtdXIgJiBUaWJpYVxuICAgIHRoaXMuZHJhd0JvbmVMZXZlcihvcmlnaW5YLCBvcmlnaW5ZLCBreCwga3ksIDE4LCBzaW0ucGFpcjAudmlicmF0aW9uU3RyYWluLCBzaW0ucGFpcjAuc25hcHBlZCk7XG4gICAgdGhpcy5kcmF3Qm9uZUxldmVyKGt4LCBreSwgZngsIGZ5LCAxNCwgc2ltLnBhaXIxLnZpYnJhdGlvblN0cmFpbiwgc2ltLnBhaXIxLnNuYXBwZWQpO1xuXG4gICAgLy8gU2NoZW1hdGljIEZvb3QgTGV2ZXJcbiAgICBjb25zdCBmb290QW5nbGUgPSBNYXRoLmF0YW4yKGZ5IC0ga3ksIGZ4IC0ga3gpIC0gTWF0aC5QSSAqIDAuNDU7XG4gICAgY29uc3QgdG9lWCA9IGZ4ICsgTWF0aC5jb3MoZm9vdEFuZ2xlKSAqIDM0O1xuICAgIGNvbnN0IHRvZVkgPSBmeSArIE1hdGguc2luKGZvb3RBbmdsZSkgKiAzNDtcbiAgICB0aGlzLmRyYXdCb25lTGV2ZXIoZngsIGZ5LCB0b2VYLCB0b2VZLCAxMCwgc2ltLnBhaXIxLnZpYnJhdGlvblN0cmFpbiwgZmFsc2UpO1xuXG4gICAgLy8gSGluZ2VzICYgQW5nbGUgQXJjc1xuICAgIHRoaXMuZHJhd0pvaW50SGluZ2Uob3JpZ2luWCwgb3JpZ2luWSwgc2ltLnBhaXIwLCBzaW0udGltZSk7XG4gICAgdGhpcy5kcmF3Sm9pbnRIaW5nZShreCwga3ksIHNpbS5wYWlyMSwgc2ltLnRpbWUpO1xuXG4gICAgdGhpcy5kcmF3Sm9pbnRBbmdsZUFyYyhvcmlnaW5YLCBvcmlnaW5ZLCA0NCwgTWF0aC5QSSAqIDAuNSwgTWF0aC5QSSAqIDAuNSAtIHNpbS5wYWlyMC5hbmdsZSwgc2ltLnBhaXIwKTtcbiAgICB0aGlzLmRyYXdKb2ludEFuZ2xlQXJjKGt4LCBreSwgNDAsIE1hdGguUEkgKiAwLjUgLSBzaW0ucGFpcjAuYW5nbGUsIE1hdGguUEkgKiAwLjUgLSAoc2ltLnBhaXIwLmFuZ2xlICsgc2ltLnBhaXIxLmFuZ2xlKSwgc2ltLnBhaXIxKTtcblxuICAgIHBsYWNlTGFiZWwob3JpZ2luWCAtIDE4LCBvcmlnaW5ZIC0gODIsIGBISVAgJHtNYXRoLnJvdW5kKChzaW0ucGFpcjAuYW5nbGUgKiAxODApIC8gTWF0aC5QSSl9XHUwMEIwYCk7XG4gICAgcGxhY2VMYWJlbChreCAtIDQyLCBreSArIDYsIGBLTkVFICR7TWF0aC5yb3VuZCgoc2ltLnBhaXIxLmFuZ2xlICogMTgwKSAvIE1hdGguUEkpfVx1MDBCMGApO1xuXG4gICAgLy8gU3VidGxlIHRhcmdldCBhcmMgZ3VpZGUgd2hlbiBiYWxsIGhhc24ndCBiZWVuIGtpY2tlZFxuICAgIGlmICghc2ltLnNvY2Nlci5raWNrZWQpIHtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHgzOGJkZjgsIDAuMjUpO1xuICAgICAgZm9yIChsZXQgdCA9IDAuMDg7IHQgPCAwLjkyOyB0ICs9IDAuMDgpIHtcbiAgICAgICAgY29uc3QgcHggPSBsZXJwKC0xNDIsIEdPQUxfWCArIDEwLCB0KTtcbiAgICAgICAgY29uc3QgcHkgPSBsZXJwKEdST1VORF9ZIC0gQkFMTF9SQURJVVMsIEdPQUxfVE9QX1kgKyA4MCwgdCkgLSBNYXRoLnNpbih0ICogTWF0aC5QSSkgKiA4NTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHgzOGJkZjgsIDAuMzUpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCAyLjUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTGFkZGVyU2NlbmUoXG4gICAgc2ltOiBCaW9tZWNoYW5pY2FsU2ltLFxuICAgIHBsYWNlTGFiZWw6ICh4OiBudW1iZXIsIHk6IG51bWJlciwgdDogc3RyaW5nLCBjPzogc3RyaW5nKSA9PiB2b2lkXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdmeDtcbiAgICBjb25zdCBnZW9tID0gc2ltLmdldEdlb21ldHJ5KCk7XG5cbiAgICAvLyAxLiBWZXJ0aWNhbCBTdGVlbCBMYWIgTGFkZGVyXG4gICAgY29uc3QgcmFpbEwgPSBMQURERVJfWCAtIDg7XG4gICAgY29uc3QgcmFpbFIgPSBMQURERVJfWCArIDE0O1xuICAgIGcubGluZVN0eWxlKDUsIDB4OTRhM2I4LCAwLjkpO1xuICAgIGcubGluZUJldHdlZW4ocmFpbEwsIC0xODAsIHJhaWxMLCBHUk9VTkRfWSk7XG4gICAgZy5saW5lQmV0d2VlbihyYWlsUiwgLTE4MCwgcmFpbFIsIEdST1VORF9ZKTtcblxuICAgIC8vIFN1bW1pdCBwbGF0Zm9ybSBhdCB0b3AgcnVuZ1xuICAgIGcuZmlsbFN0eWxlKDB4MTBiOTgxLCAwLjE4KTtcbiAgICBnLmZpbGxSZWN0KExBRERFUl9YICsgMTQsIExBRERFUl9SVU5HU19ZWzVdIC0gMTAsIDE0MCwgMTYpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4MTBiOTgxLCAwLjg1KTtcbiAgICBnLnN0cm9rZVJlY3QoTEFEREVSX1ggKyAxNCwgTEFEREVSX1JVTkdTX1lbNV0gLSAxMCwgMTQwLCAxNik7XG4gICAgcGxhY2VMYWJlbChMQURERVJfWCArIDg2LCBMQURERVJfUlVOR1NfWVs1XSAtIDI0LCAnU1VNTUlUIFBMQVRGT1JNJywgJyM2ZWU3YjcnKTtcblxuICAgIC8vIFJ1bmdzIDEuLjYgd2l0aCBnbG93aW5nIGxhdGNoIGluZGljYXRvcnNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IExBRERFUl9SVU5HU19ZLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCByeSA9IExBRERFUl9SVU5HU19ZW2ldO1xuICAgICAgY29uc3QgaGFuZE9uID0gc2ltLmxhZGRlci5oYW5kTGF0Y2hlZFJ1bmcgPT09IGk7XG4gICAgICBjb25zdCBmb290T24gPSBzaW0ubGFkZGVyLmZvb3RMYXRjaGVkUnVuZyA9PT0gaTtcbiAgICAgIGcubGluZVN0eWxlKDYsIGhhbmRPbiB8fCBmb290T24gPyAweDM4YmRmOCA6IDB4ZTJlOGYwLCAxKTtcbiAgICAgIGcubGluZUJldHdlZW4ocmFpbEwgLSA0LCByeSwgcmFpbFIgKyA0LCByeSk7XG5cbiAgICAgIGlmIChoYW5kT24gfHwgZm9vdE9uKSB7XG4gICAgICAgIGcubGluZVN0eWxlKDIsIGhhbmRPbiA/IDB4MTBiOTgxIDogMHgzOGJkZjgsIDAuODUpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShMQURERVJfWCwgcnksIDE2KTtcbiAgICAgIH1cbiAgICAgIGlmIChpICUgMiA9PT0gMCB8fCBpID09PSA1KSB7XG4gICAgICAgIHBsYWNlTGFiZWwoTEFEREVSX1ggKyA0MiwgcnksIGBSJHtpICsgMX1gLCBoYW5kT24gfHwgZm9vdE9uID8gJyM2ZWU3YjcnIDogJyM2NDc0OGInKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBDbGltYmluZyBCaW9tZWNoYW5pY2FsIFB1cHBldCBUb3Jzb1xuICAgIGNvbnN0IHRvcnNvWCA9IGdlb20ub3JpZ2luWCAtIDEyO1xuICAgIGNvbnN0IHRvcnNvVG9wWSA9IGdlb20ub3JpZ2luWSAtIDEyO1xuICAgIGNvbnN0IHRvcnNvSCA9IChnZW9tLmhpcFkgPz8gZ2VvbS5vcmlnaW5ZICsgNzYpIC0gdG9yc29Ub3BZICsgMTQ7XG4gICAgdGhpcy5kcmF3VG9yc29Nb3VudCh0b3Jzb1ggLSAyNCwgdG9yc29Ub3BZLCA0NCwgdG9yc29IKTtcbiAgICAvLyBIZWFkIHNjaGVtYXRpYyBjaXJjbGVcbiAgICBnLmZpbGxTdHlsZSgweGY4ZmFmYywgMC45Mik7XG4gICAgZy5saW5lU3R5bGUoMiwgMHgxZTI5M2IsIDEpO1xuICAgIGcuZmlsbENpcmNsZSh0b3Jzb1ggLSAyLCB0b3Jzb1RvcFkgLSAyMiwgMTYpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKHRvcnNvWCAtIDIsIHRvcnNvVG9wWSAtIDIyLCAxNik7XG5cbiAgICBjb25zdCB7IG9yaWdpblgsIG9yaWdpblksIGpvaW50WCwgam9pbnRZLCB0aXBYLCB0aXBZIH0gPSBnZW9tO1xuICAgIGNvbnN0IGhpcFggPSBnZW9tLmhpcFggPz8gb3JpZ2luWDtcbiAgICBjb25zdCBoaXBZID0gZ2VvbS5oaXBZID8/IG9yaWdpblkgKyA3NjtcbiAgICBjb25zdCBrbmVlWCA9IGdlb20ua25lZVggPz8gam9pbnRYO1xuICAgIGNvbnN0IGtuZWVZID0gZ2VvbS5rbmVlWSA/PyBqb2ludFkgKyA3NjtcbiAgICBjb25zdCBmb290WCA9IGdlb20uZm9vdFggPz8gdGlwWDtcbiAgICBjb25zdCBmb290WSA9IGdlb20uZm9vdFkgPz8gdGlwWSArIDc2O1xuXG4gICAgLy8gMy4gQXJtIE11c2NsZXMgKEJpY2VwcyArIFRyaWNlcHMpXG4gICAgdGhpcy5kcmF3U3RyaWF0ZWRNdXNjbGUob3JpZ2luWCArIDQsIG9yaWdpblkgLSA2LCBsZXJwKGpvaW50WCwgdGlwWCwgMC4zNSksIGxlcnAoam9pbnRZLCB0aXBZLCAwLjM1KSAtIDYsIHNpbS5wYWlyMC5mbGV4b3IsIHNpbS5wYWlyMCwgc2ltLnRpbWUsIC0xKTtcbiAgICB0aGlzLmRyYXdTdHJpYXRlZE11c2NsZShvcmlnaW5YIC0gNCwgb3JpZ2luWSArIDEwLCBqb2ludFggLSA2LCBqb2ludFkgKyA4LCBzaW0ucGFpcjAuZXh0ZW5zb3IsIHNpbS5wYWlyMCwgc2ltLnRpbWUsIDEpO1xuXG4gICAgLy8gNC4gTGVnIE11c2NsZXMgKFF1YWRyaWNlcHMgKyBIYW1zdHJpbmdzKVxuICAgIHRoaXMuZHJhd1N0cmlhdGVkTXVzY2xlKGhpcFggKyA4LCBoaXBZIC0gNCwgbGVycChrbmVlWCwgZm9vdFgsIDAuMzUpLCBsZXJwKGtuZWVZLCBmb290WSwgMC4zNSkgLSA2LCBzaW0ucGFpcjEuZmxleG9yLCBzaW0ucGFpcjEsIHNpbS50aW1lLCAtMSk7XG4gICAgdGhpcy5kcmF3U3RyaWF0ZWRNdXNjbGUoaGlwWCAtIDYsIGhpcFkgKyAxMCwgbGVycChrbmVlWCwgZm9vdFgsIDAuMzUpIC0gNCwgbGVycChrbmVlWSwgZm9vdFksIDAuMzUpICsgOCwgc2ltLnBhaXIxLmV4dGVuc29yLCBzaW0ucGFpcjEsIHNpbS50aW1lLCAxKTtcblxuICAgIC8vIDUuIEFybSAmIExlZyBXaGl0ZSBCb25lIExldmVyc1xuICAgIHRoaXMuZHJhd0JvbmVMZXZlcihvcmlnaW5YLCBvcmlnaW5ZLCBqb2ludFgsIGpvaW50WSwgMTIsIHNpbS5wYWlyMC52aWJyYXRpb25TdHJhaW4sIHNpbS5wYWlyMC5zbmFwcGVkKTtcbiAgICB0aGlzLmRyYXdCb25lTGV2ZXIoam9pbnRYLCBqb2ludFksIHRpcFgsIHRpcFksIDEwLCBzaW0ucGFpcjAudmlicmF0aW9uU3RyYWluLCBzaW0ucGFpcjAuc25hcHBlZCk7XG4gICAgdGhpcy5kcmF3Qm9uZUxldmVyKGhpcFgsIGhpcFksIGtuZWVYLCBrbmVlWSwgMTQsIHNpbS5wYWlyMS52aWJyYXRpb25TdHJhaW4sIHNpbS5wYWlyMS5zbmFwcGVkKTtcbiAgICB0aGlzLmRyYXdCb25lTGV2ZXIoa25lZVgsIGtuZWVZLCBmb290WCwgZm9vdFksIDEyLCBzaW0ucGFpcjEudmlicmF0aW9uU3RyYWluLCBzaW0ucGFpcjEuc25hcHBlZCk7XG5cbiAgICAvLyBKb2ludHMgJiBBbmdsZSBBcmNzXG4gICAgdGhpcy5kcmF3Sm9pbnRIaW5nZShqb2ludFgsIGpvaW50WSwgc2ltLnBhaXIwLCBzaW0udGltZSk7XG4gICAgdGhpcy5kcmF3Sm9pbnRIaW5nZShrbmVlWCwga25lZVksIHNpbS5wYWlyMSwgc2ltLnRpbWUpO1xuICAgIHRoaXMuZHJhd0pvaW50QW5nbGVBcmMoam9pbnRYLCBqb2ludFksIDMwLCBNYXRoLmF0YW4yKG9yaWdpblkgLSBqb2ludFksIG9yaWdpblggLSBqb2ludFgpLCBNYXRoLmF0YW4yKHRpcFkgLSBqb2ludFksIHRpcFggLSBqb2ludFgpLCBzaW0ucGFpcjApO1xuICAgIHRoaXMuZHJhd0pvaW50QW5nbGVBcmMoa25lZVgsIGtuZWVZLCAzMCwgTWF0aC5hdGFuMihoaXBZIC0ga25lZVksIGhpcFggLSBrbmVlWCksIE1hdGguYXRhbjIoZm9vdFkgLSBrbmVlWSwgZm9vdFggLSBrbmVlWCksIHNpbS5wYWlyMSk7XG5cbiAgICAvLyBIYW5kICYgRm9vdCBncmlwIGNsYW1wc1xuICAgIGcuZmlsbFN0eWxlKHNpbS5sYWRkZXIuaGFuZExhdGNoZWRSdW5nID49IDAgPyAweDEwYjk4MSA6IDB4ZTJlOGYwLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUodGlwWCwgdGlwWSwgOCk7XG4gICAgZy5maWxsU3R5bGUoc2ltLmxhZGRlci5mb290TGF0Y2hlZFJ1bmcgPj0gMCA/IDB4MzhiZGY4IDogMHhlMmU4ZjAsIDEpO1xuICAgIGcuZmlsbENpcmNsZShmb290WCwgZm9vdFksIDgpO1xuXG4gICAgY29uc3QgY2xpbWJQY3QgPSBNYXRoLnJvdW5kKChzaW0ubGFkZGVyLmJvZHlZIC8gMjQ1KSAqIDEwMCk7XG4gICAgcGxhY2VMYWJlbCh0b3Jzb1ggLSA3NCwgdG9yc29Ub3BZICsgMTAsIGBDTElNQiAke2NsaW1iUGN0fSVgLCAnIzdkZDNmYycpO1xuICAgIHBsYWNlTGFiZWwodG9yc29YIC0gNzQsIHRvcnNvVG9wWSArIDM0LCBgQVJNICR7TWF0aC5yb3VuZCgoc2ltLnBhaXIwLmFuZ2xlICogMTgwKSAvIE1hdGguUEkpfVx1MDBCMGApO1xuICAgIHBsYWNlTGFiZWwodG9yc29YIC0gNzQsIHRvcnNvVG9wWSArIDU4LCBgTEVHICR7TWF0aC5yb3VuZCgoc2ltLnBhaXIxLmFuZ2xlICogMTgwKSAvIE1hdGguUEkpfVx1MDBCMGApO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VG9yc29Nb3VudCh4OiBudW1iZXIsIHk6IG51bWJlciwgdzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5nZng7XG4gICAgZy5maWxsU3R5bGUoMHgwZjIyM2EsIDAuODIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHgsIHksIHcsIGgsIDEwKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDM4YmRmOCwgMC41NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCAxMCk7XG5cbiAgICAvLyBTdWJ0bGUgc2NoZW1hdGljIHJpYi9zcGluZSBsaW5lc1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHhlMmU4ZjAsIDAuMzUpO1xuICAgIGcubGluZUJldHdlZW4oeCArIHcgKiAwLjM1LCB5ICsgMTQsIHggKyB3ICogMC4zNSwgeSArIGggLSAxNCk7XG4gICAgZm9yIChsZXQgcnkgPSB5ICsgMjQ7IHJ5IDwgeSArIGggLSAxODsgcnkgKz0gMTgpIHtcbiAgICAgIGcubGluZUJldHdlZW4oeCArIHcgKiAwLjM1LCByeSwgeCArIHcgKiAwLjc4LCByeSAtIDQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JvbmVMZXZlcihcbiAgICB4MTogbnVtYmVyLFxuICAgIHkxOiBudW1iZXIsXG4gICAgeDI6IG51bWJlcixcbiAgICB5MjogbnVtYmVyLFxuICAgIHRoaWNrbmVzczogbnVtYmVyLFxuICAgIHZpYnJhdGlvblN0cmFpbjogbnVtYmVyLFxuICAgIHNuYXBwZWQ6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2Z4O1xuICAgIGNvbnN0IGR4ID0geDIgLSB4MTtcbiAgICBjb25zdCBkeSA9IHkyIC0geTE7XG4gICAgY29uc3QgbGVuID0gTWF0aC5tYXgoMSwgTWF0aC5oeXBvdChkeCwgZHkpKTtcbiAgICBjb25zdCBueCA9IC1keSAvIGxlbjtcbiAgICBjb25zdCBueSA9IGR4IC8gbGVuO1xuXG4gICAgLy8gRmxhc2ggcmVkIGR1cmluZyB2aWJyYXRpb24gc3RyYWluIG9yIHNuYXBcbiAgICBjb25zdCBmbGFzaCA9IHNuYXBwZWRcbiAgICAgID8gMC44NVxuICAgICAgOiB2aWJyYXRpb25TdHJhaW4gPiAwLjFcbiAgICAgICAgPyAwLjM1ICsgMC41ICogTWF0aC5hYnMoTWF0aC5zaW4ocGVyZm9ybWFuY2Uubm93KCkgKiAwLjAyOCkpICogdmlicmF0aW9uU3RyYWluXG4gICAgICAgIDogMDtcbiAgICBjb25zdCBib25lRmlsbCA9IGZsYXNoID4gMCA/IGxlcnBDb2xvcigweGY4ZmFmYywgMHhmZjJhNGIsIGZsYXNoKSA6IDB4ZjhmYWZjO1xuICAgIGNvbnN0IGNvbmR5bGVGaWxsID0gZmxhc2ggPiAwID8gbGVycENvbG9yKDB4ZTJlOGYwLCAweGZmNGQ2ZCwgZmxhc2gpIDogMHhlMmU4ZjA7XG5cbiAgICAvLyBPdXRlciBzY2hlbWF0aWMgb3V0bGluZVxuICAgIGcubGluZVN0eWxlKHRoaWNrbmVzcyArIDQsIDB4MGYxNzJhLCAwLjk1KTtcbiAgICBnLmxpbmVCZXR3ZWVuKHgxLCB5MSwgeDIsIHkyKTtcblxuICAgIC8vIE1haW4gd2hpdGUgYm9uZSBzaGFmdFxuICAgIGcubGluZVN0eWxlKHRoaWNrbmVzcywgYm9uZUZpbGwsIDEpO1xuICAgIGcubGluZUJldHdlZW4oeDEsIHkxLCB4MiwgeTIpO1xuXG4gICAgLy8gQW5hdG9taWNhbCBjb25keWxlcyAocm91bmRlZCBib25lIGVuZHMpXG4gICAgY29uc3QgZW5kUiA9IHRoaWNrbmVzcyAqIDAuNzg7XG4gICAgZy5maWxsU3R5bGUoY29uZHlsZUZpbGwsIDEpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4MGYxNzJhLCAwLjk1KTtcbiAgICBnLmZpbGxDaXJjbGUoeDEsIHkxLCBlbmRSKTtcbiAgICBnLnN0cm9rZUNpcmNsZSh4MSwgeTEsIGVuZFIpO1xuICAgIGcuZmlsbENpcmNsZSh4MiwgeTIsIGVuZFIgKiAwLjkyKTtcbiAgICBnLnN0cm9rZUNpcmNsZSh4MiwgeTIsIGVuZFIgKiAwLjkyKTtcblxuICAgIC8vIENyaXNwIHNjaGVtYXRpYyBoaWdobGlnaHQgJiBheGlzIGxpbmUgYWxvbmcgYm9uZVxuICAgIGcubGluZVN0eWxlKDIsIDB4ZmZmZmZmLCAwLjcpO1xuICAgIGcubGluZUJldHdlZW4oeDEgKyBueCAqICh0aGlja25lc3MgKiAwLjIyKSwgeTEgKyBueSAqICh0aGlja25lc3MgKiAwLjIyKSwgeDIgKyBueCAqICh0aGlja25lc3MgKiAwLjIyKSwgeTIgKyBueSAqICh0aGlja25lc3MgKiAwLjIyKSk7XG4gICAgZy5saW5lU3R5bGUoMSwgMHgzOGJkZjgsIDAuMzUpO1xuICAgIGcubGluZUJldHdlZW4oeDEsIHkxLCB4MiwgeTIpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RyaWF0ZWRNdXNjbGUoXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBtdXNjbGU6IE11c2NsZVN0YXRlLFxuICAgIHBhaXI6IEpvaW50UGFpclN0YXRlLFxuICAgIHRpbWU6IG51bWJlcixcbiAgICBib3dTaWRlOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2Z4O1xuICAgIGNvbnN0IGR4ID0geDIgLSB4MTtcbiAgICBjb25zdCBkeSA9IHkyIC0geTE7XG4gICAgY29uc3QgbGVuID0gTWF0aC5tYXgoMTAsIE1hdGguaHlwb3QoZHgsIGR5KSk7XG4gICAgY29uc3QgdXggPSBkeCAvIGxlbjtcbiAgICBjb25zdCB1eSA9IGR5IC8gbGVuO1xuICAgIGNvbnN0IG54ID0gLXV5ICogYm93U2lkZTtcbiAgICBjb25zdCBueSA9IHV4ICogYm93U2lkZTtcblxuICAgIC8vIFRlbmRvbiBhbmNob3Igem9uZXMgKGZpcnN0IDE2JSBhbmQgbGFzdCAxNiUgYXJlIGZpYnJvdXMgd2hpdGUgdGVuZG9ucyEpXG4gICAgY29uc3QgdDF4ID0geDEgKyBkeCAqIDAuMTY7XG4gICAgY29uc3QgdDF5ID0geTEgKyBkeSAqIDAuMTY7XG4gICAgY29uc3QgdDJ4ID0geDEgKyBkeCAqIDAuODQ7XG4gICAgY29uc3QgdDJ5ID0geTEgKyBkeSAqIDAuODQ7XG5cbiAgICAvLyBEcmF3IGNyaXNwIHdoaXRlIGZpYnJvdXMgdGVuZG9uc1xuICAgIGcubGluZVN0eWxlKDUsIDB4ZTJlOGYwLCAwLjk1KTtcbiAgICBnLmxpbmVCZXR3ZWVuKHgxLCB5MSwgdDF4LCB0MXkpO1xuICAgIGcubGluZUJldHdlZW4odDJ4LCB0MnksIHgyLCB5Mik7XG5cbiAgICAvLyBNdXNjbGUgYmVsbHkgdmlzaWJseSBUSElDS0VOUyBhcyBpdCBjb250cmFjdHMhXG4gICAgY29uc3QgYWN0ID0gbXVzY2xlLmFjdGl2YXRpb247XG4gICAgY29uc3QgZmF0aWd1ZWQgPSBtdXNjbGUuZmF0aWd1ZSA+IDAuNjg7XG4gICAgY29uc3QgcmFwaWRQdWxzZSA9IGZhdGlndWVkID8gMSArIE1hdGguc2luKHRpbWUgKiAyNCkgKiAwLjE0IDogMSArIE1hdGguc2luKHRpbWUgKiAxMikgKiBtdXNjbGUubG9hZFB1bHNlICogMC4xO1xuICAgIGNvbnN0IGJlbGx5V2lkdGggPSAoOSArIGFjdCAqIDE0KSAqIHJhcGlkUHVsc2U7XG5cbiAgICAvLyBDb2xvciBzaGlmdHM6IENyaW1zb24gLT4gQnJpZ2h0IE9yYW5nZSBhdCBtYXggbG9hZCAtPiBCcnVpc2VkIFB1cnBsZSB3aGVuIGRhbmdlcm91c2x5IGZhdGlndWVkXG4gICAgbGV0IGJhc2VDb2xvciA9IDB4YzgxZTNhO1xuICAgIGxldCBzdHJpYXRpb25Db2xvciA9IDB4ZmI3MTg1O1xuXG4gICAgaWYgKGZhdGlndWVkKSB7XG4gICAgICBjb25zdCBmUHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aW1lICogMjIpO1xuICAgICAgYmFzZUNvbG9yID0gbGVycENvbG9yKDB4NmIyMWE4LCAweDkzMzNlYSwgZlB1bHNlKTtcbiAgICAgIHN0cmlhdGlvbkNvbG9yID0gMHhkOGI0ZmU7XG4gICAgfSBlbHNlIGlmIChtdXNjbGUubG9hZFB1bHNlID4gMC4wNSB8fCBwYWlyLnZpYnJhdGlvblN0cmFpbiA+IDAuMikge1xuICAgICAgY29uc3Qgb1B1bHNlID0gMC40NSArIDAuNTUgKiBNYXRoLnNpbih0aW1lICogMTgpO1xuICAgICAgY29uc3QgYmxlbmQgPSBNYXRoLm1heChtdXNjbGUubG9hZFB1bHNlLCBwYWlyLnZpYnJhdGlvblN0cmFpbikgKiBvUHVsc2U7XG4gICAgICBiYXNlQ29sb3IgPSBsZXJwQ29sb3IoMHhkYzI2MjYsIDB4ZmY2YTAwLCBibGVuZCk7XG4gICAgICBzdHJpYXRpb25Db2xvciA9IGxlcnBDb2xvcigweGZjYTVhNSwgMHhmZGUwNDcsIGJsZW5kKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYmFzZUNvbG9yID0gbGVycENvbG9yKDB4OTkxYjFiLCAweGUxMWQ0OCwgYWN0KTtcbiAgICAgIHN0cmlhdGlvbkNvbG9yID0gbGVycENvbG9yKDB4ZGMyNjI2LCAweGZkYTRhZiwgYWN0KTtcbiAgICB9XG5cbiAgICAvLyBCdWlsZCBzbW9vdGggZnVzaWZvcm0gKHNwaW5kbGUtc2hhcGVkKSBtdXNjbGUgYmVsbHkgcG9seWdvblxuICAgIGNvbnN0IHN0ZXBzID0gMTA7XG4gICAgY29uc3QgdG9wUHRzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH1bXSA9IFtdO1xuICAgIGNvbnN0IGJvdFB0czogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9W10gPSBbXTtcbiAgICBjb25zdCBib3dPZmZzZXQgPSA2ICsgYWN0ICogNztcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHMgPSBpIC8gc3RlcHM7XG4gICAgICBjb25zdCBwcm9maWxlID0gTWF0aC5zaW4ocyAqIE1hdGguUEkpO1xuICAgICAgY29uc3QgY3ggPSBsZXJwKHQxeCwgdDJ4LCBzKSArIG54ICogKGJvd09mZnNldCAqIHByb2ZpbGUpO1xuICAgICAgY29uc3QgY3kgPSBsZXJwKHQxeSwgdDJ5LCBzKSArIG55ICogKGJvd09mZnNldCAqIHByb2ZpbGUpO1xuICAgICAgY29uc3QgaGFsZlcgPSBiZWxseVdpZHRoICogMC41ICogTWF0aC5wb3cocHJvZmlsZSwgMC43MikgKyAyO1xuICAgICAgdG9wUHRzLnB1c2goeyB4OiBjeCArIG54ICogaGFsZlcsIHk6IGN5ICsgbnkgKiBoYWxmVyB9KTtcbiAgICAgIGJvdFB0cy5wdXNoKHsgeDogY3ggLSBueCAqIGhhbGZXLCB5OiBjeSAtIG55ICogaGFsZlcgfSk7XG4gICAgfVxuXG4gICAgZy5maWxsU3R5bGUoYmFzZUNvbG9yLCAwLjk0KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHRvcFB0c1swXS54LCB0b3BQdHNbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gc3RlcHM7IGkrKykgZy5saW5lVG8odG9wUHRzW2ldLngsIHRvcFB0c1tpXS55KTtcbiAgICBmb3IgKGxldCBpID0gc3RlcHM7IGkgPj0gMDsgaS0tKSBnLmxpbmVUbyhib3RQdHNbaV0ueCwgYm90UHRzW2ldLnkpO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuXG4gICAgLy8gQ3Jpc3Agb3V0bGluZSBhcm91bmQgbXVzY2xlIGJlbGx5XG4gICAgZy5saW5lU3R5bGUoMS41LCAweDBmMTcyYSwgMC44NSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBMb25naXR1ZGluYWwgYW5hdG9taWNhbCBzdHJpYXRpb25zICg1IGN1cnZlZCBmaWJlciBsaW5lcyBpbnNpZGUgYmVsbHkpXG4gICAgZy5saW5lU3R5bGUoMS4yLCBzdHJpYXRpb25Db2xvciwgMC41NSArIGFjdCAqIDAuMzUpO1xuICAgIGZvciAoY29uc3QgZnJhYyBvZiBbLTAuNTUsIC0wLjI1LCAwLCAwLjI1LCAwLjU1XSkge1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgY29uc3QgcyA9IGkgLyBzdGVwcztcbiAgICAgICAgY29uc3QgcHJvZmlsZSA9IE1hdGguc2luKHMgKiBNYXRoLlBJKTtcbiAgICAgICAgY29uc3QgY3ggPSBsZXJwKHQxeCwgdDJ4LCBzKSArIG54ICogKGJvd09mZnNldCAqIHByb2ZpbGUpO1xuICAgICAgICBjb25zdCBjeSA9IGxlcnAodDF5LCB0MnksIHMpICsgbnkgKiAoYm93T2Zmc2V0ICogcHJvZmlsZSk7XG4gICAgICAgIGNvbnN0IG9mZnNldCA9IGJlbGx5V2lkdGggKiAwLjQ0ICogZnJhYyAqIE1hdGgucG93KHByb2ZpbGUsIDAuNzIpO1xuICAgICAgICBjb25zdCBweCA9IGN4ICsgbnggKiBvZmZzZXQ7XG4gICAgICAgIGNvbnN0IHB5ID0gY3kgKyBueSAqIG9mZnNldDtcbiAgICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgZy5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH1cbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0pvaW50SGluZ2UoeDogbnVtYmVyLCB5OiBudW1iZXIsIHBhaXI6IEpvaW50UGFpclN0YXRlLCB0aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5nZng7XG5cbiAgICAvLyBDcm9zc2VkIGxpZ2FtZW50IHN0cmFwcyBhdCB0aGUgaGluZ2Ugam9pbnRcbiAgICBjb25zdCBsaWdDb2xvciA9IHBhaXIuc25hcHBlZCA/IDB4ZmYyYTRiIDogcGFpci5zdHJlc3MgPiAwLjUgPyAweGY5NzMxNiA6IDB4ZTJlOGYwO1xuICAgIGcubGluZVN0eWxlKDIuNSwgbGlnQ29sb3IsIHBhaXIuc25hcHBlZCA/IDAuNSA6IDAuOCk7XG4gICAgaWYgKCFwYWlyLnNuYXBwZWQpIHtcbiAgICAgIGcubGluZUJldHdlZW4oeCAtIDEwLCB5IC0gMTAsIHggKyAxMCwgeSArIDEwKTtcbiAgICAgIGcubGluZUJldHdlZW4oeCAtIDEwLCB5ICsgMTAsIHggKyAxMCwgeSAtIDEwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU25hcHBlZCB0b3JuIGxpZ2FtZW50IGVuZHMgKyBzcGFyayBidXJzdFxuICAgICAgZy5saW5lQmV0d2Vlbih4IC0gMTQsIHkgLSAxMiwgeCAtIDQsIHkgLSA0KTtcbiAgICAgIGcubGluZUJldHdlZW4oeCArIDE0LCB5ICsgMTIsIHggKyA1LCB5ICsgNSk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGZkZTA0NywgMC45KTtcbiAgICAgIGZvciAobGV0IGEgPSAwOyBhIDwgNjsgYSsrKSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IChhIC8gNikgKiBNYXRoLlBJICogMiArIHRpbWUgKiA2O1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKHggKyBNYXRoLmNvcyhhbmcpICogMTAsIHkgKyBNYXRoLnNpbihhbmcpICogMTAsIHggKyBNYXRoLmNvcyhhbmcpICogMjIsIHkgKyBNYXRoLnNpbihhbmcpICogMjIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENlbnRlciBwaXZvdCByaW5nXG4gICAgZy5maWxsU3R5bGUoMHgwYjE2MjgsIDEpO1xuICAgIGcuZmlsbENpcmNsZSh4LCB5LCA3KTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIHBhaXIuc25hcHBlZCA/IDB4ZmYyYTRiIDogMHgzOGJkZjgsIDEpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKHgsIHksIDcpO1xuXG4gICAgLy8gV2F2eSBmcmljdGlvbiBzaGltbWVyIGxpbmVzIGFyb3VuZCBkYW5nZXJvdXNseSBmYXRpZ3VlZCBqb2ludFxuICAgIGNvbnN0IG1heEZhdCA9IE1hdGgubWF4KHBhaXIuZmxleG9yLmZhdGlndWUsIHBhaXIuZXh0ZW5zb3IuZmF0aWd1ZSk7XG4gICAgaWYgKG1heEZhdCA+IDAuNjUpIHtcbiAgICAgIGNvbnN0IGludGVuc2l0eSA9IChtYXhGYXQgLSAwLjY1KSAvIDAuMzU7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGMwODRmYywgMC41ICsgaW50ZW5zaXR5ICogMC40NSk7XG4gICAgICBmb3IgKGxldCByaW5nID0gMDsgcmluZyA8IDI7IHJpbmcrKykge1xuICAgICAgICBjb25zdCBiYXNlUiA9IDI0ICsgcmluZyAqIDExO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSAyNDsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgYW5nID0gKGkgLyAyNCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgICBjb25zdCB3YXZlID0gTWF0aC5zaW4oYW5nICogNyArIHRpbWUgKiAxNiArIHJpbmcgKiAyKSAqICgyLjUgKyBpbnRlbnNpdHkgKiAzKTtcbiAgICAgICAgICBjb25zdCBweCA9IHggKyBNYXRoLmNvcyhhbmcpICogKGJhc2VSICsgd2F2ZSk7XG4gICAgICAgICAgY29uc3QgcHkgPSB5ICsgTWF0aC5zaW4oYW5nKSAqIChiYXNlUiArIHdhdmUpO1xuICAgICAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhweCwgcHkpO1xuICAgICAgICAgIGVsc2UgZy5saW5lVG8ocHgsIHB5KTtcbiAgICAgICAgfVxuICAgICAgICBnLmNsb3NlUGF0aCgpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdKb2ludEFuZ2xlQXJjKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgcmFkaXVzOiBudW1iZXIsXG4gICAgc3RhcnRSYWQ6IG51bWJlcixcbiAgICBlbmRSYWQ6IG51bWJlcixcbiAgICBwYWlyOiBKb2ludFBhaXJTdGF0ZVxuICApOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5nZng7XG4gICAgY29uc3QgY29sb3IgPSBwYWlyLnNuYXBwZWQgPyAweGZmMmE0YiA6IHBhaXIuc3RyZXNzID4gMC41NSA/IDB4Zjk3MzE2IDogMHgzOGJkZjg7XG4gICAgZy5saW5lU3R5bGUoMiwgY29sb3IsIDAuNzIpO1xuICAgIGNvbnN0IGNjdyA9IGVuZFJhZCA8IHN0YXJ0UmFkO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoeCwgeSwgcmFkaXVzLCBzdGFydFJhZCwgZW5kUmFkLCBjY3cpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gU21hbGwgZW5kIHRpY2tzIG9uIHRoZSBhcmNcbiAgICBnLmxpbmVTdHlsZSgxLjUsIGNvbG9yLCAwLjkpO1xuICAgIGcubGluZUJldHdlZW4oXG4gICAgICB4ICsgTWF0aC5jb3MoZW5kUmFkKSAqIChyYWRpdXMgLSA1KSxcbiAgICAgIHkgKyBNYXRoLnNpbihlbmRSYWQpICogKHJhZGl1cyAtIDUpLFxuICAgICAgeCArIE1hdGguY29zKGVuZFJhZCkgKiAocmFkaXVzICsgNSksXG4gICAgICB5ICsgTWF0aC5zaW4oZW5kUmFkKSAqIChyYWRpdXMgKyA1KVxuICAgICk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBMYWJBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IEJpb21lY2hhbmljYWxTaW0gfSBmcm9tICcuLi9zaW0vYmlvbWVjaGFuaWNzJztcbmltcG9ydCB7IENoYWxsZW5nZUlkLCBDb250cm9sTW9kZSwgSm9pbnRQYWlyU3RhdGUsIFBhaXJBY3Rpb24gfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IE9CSkVDVElWRVM6IFJlY29yZDxDaGFsbGVuZ2VJZCwgc3RyaW5nPiA9IHtcbiAgd2VpZ2h0OiAnQ3VybCBiYXJiZWxsIHNtb290aGx5IGludG8gdGhlIGdyZWVuIHpvbmUgJiBob2xkIHdpdGhvdXQgc25hcHBpbmcuJyxcbiAgc29jY2VyOiAnV2luZCBiYWNrIChHbHV0ZXVzL0hhbXN0cmluZ3MpLCB0aGVuIHdoaXAgZm9yd2FyZCAoSWxpb3Bzb2FzL1F1YWRzKSB0byBzY29yZSEnLFxuICBsYWRkZXI6ICdBbHRlcm5hdGUgUmVhY2gvVHVjayAoVHJpY2Vwcy9IYW1zKSAmIFB1bGwvUHVzaCAoQmljZXBzL1F1YWRzKSB0byBzdW1taXQhJyxcbn07XG5cbmNvbnN0IEFDVElPTl9DWUNMRTogUGFpckFjdGlvbltdID0gWydvZmYnLCAnZmxleCcsICdleHQnLCAnYm90aCddO1xuXG5leHBvcnQgY2xhc3MgTGFiQ29uc29sZSB7XG4gIHByaXZhdGUgc2ltOiBCaW9tZWNoYW5pY2FsU2ltO1xuICBwcml2YXRlIGF1ZGlvOiBMYWJBdWRpbztcbiAgcHJpdmF0ZSBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkNoYWxsZW5nZUNoYW5nZTogKGlkOiBDaGFsbGVuZ2VJZCkgPT4gdm9pZDtcblxuICBwcml2YXRlIHRpdGxlU2NyZWVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXNjcmVlbicpITtcbiAgcHJpdmF0ZSB0b3BIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWh1ZCcpITtcbiAgcHJpdmF0ZSBjb250cm9sQ29uc29sZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9sLWNvbnNvbGUnKSE7XG4gIHByaXZhdGUgc3RhdHVzQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy1iYW5uZXInKSE7XG4gIHByaXZhdGUgb2JqZWN0aXZlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW9iamVjdGl2ZScpITtcbiAgcHJpdmF0ZSBzY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZS12YWwnKSE7XG4gIHByaXZhdGUgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcbiAgcHJpdmF0ZSBzdWJDb250cm9scyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdWItY29udHJvbHMnKSE7XG4gIHByaXZhdGUgbWFudWFsUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWFudWFsLXBhbmVsJykhO1xuICBwcml2YXRlIHNlcVBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlcXVlbmNlLXBhbmVsJykhO1xuICBwcml2YXRlIHNlcVN0ZXBzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VxLXN0ZXBzJykhO1xuICBwcml2YXRlIHNlcVJ1bkJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2VxLXJ1bicpITtcbiAgcHJpdmF0ZSBidG5Nb2RlTWFudWFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RlLW1hbnVhbCcpITtcbiAgcHJpdmF0ZSBidG5Nb2RlU2VxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RlLXNlcScpITtcbiAgcHJpdmF0ZSBoaW50RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbC1oaW50JykhO1xuXG4gIHByaXZhdGUgbGFzdENoYWxsZW5nZTogQ2hhbGxlbmdlSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0V2VpZ2h0S2cgPSA0NTtcbiAgcHJpdmF0ZSBsYXN0TW9kZTogQ29udHJvbE1vZGUgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihcbiAgICBzaW06IEJpb21lY2hhbmljYWxTaW0sXG4gICAgYXVkaW86IExhYkF1ZGlvLFxuICAgIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkLFxuICAgIG9uQ2hhbGxlbmdlQ2hhbmdlOiAoaWQ6IENoYWxsZW5nZUlkKSA9PiB2b2lkXG4gICkge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLm9uU3RhcnRHYW1lID0gb25TdGFydEdhbWU7XG4gICAgdGhpcy5vbkNoYWxsZW5nZUNoYW5nZSA9IG9uQ2hhbGxlbmdlQ2hhbmdlO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVIaW50Rm9yUG9pbnRlcigpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIaW50Rm9yUG9pbnRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzO1xuICAgIHRoaXMuaGludEVsLnRleHRDb250ZW50ID0gY29hcnNlXG4gICAgICA/ICdIb2xkIHBhZHMgdG8gY29udHJhY3QgbXVzY2xlcyBcdTIwMTQgcmVsZWFzZSB0byByZWxheCdcbiAgICAgIDogJ0hvbGQgcGFkcyBvciBrZXlzIFtRL0FdICYgW1cvU10gXHUyMDE0IHJlbGVhc2UgdG8gcmVsYXgnO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpITtcbiAgICBjb25zdCB0cmlnZ2VyU3RhcnQgPSAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2ltLmRlbW9Nb2RlKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNyk7XG4gICAgICB0aGlzLm9uU3RhcnRHYW1lKCk7XG4gICAgfTtcbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHRyaWdnZXJTdGFydCk7XG4gICAgdGhpcy50aXRsZVNjcmVlbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVTY3JlZW4pIHRyaWdnZXJTdGFydCgpO1xuICAgIH0pO1xuXG4gICAgLy8gQ2hhbGxlbmdlIHRhYnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmNoYWxsZW5nZS10YWInKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgY29uc3QgaWQgPSBidG4uZGF0YXNldC5jaGFsbGVuZ2UgYXMgQ2hhbGxlbmdlSWQ7XG4gICAgICAgIGlmIChpZCkge1xuICAgICAgICAgIHRoaXMub25DaGFsbGVuZ2VDaGFuZ2UoaWQpO1xuICAgICAgICAgIHRoaXMuc3luYygpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFJlc2V0ICYgTXV0ZVxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNjUpO1xuICAgICAgdGhpcy5zaW0uc2V0dXBDaGFsbGVuZ2UodGhpcy5zaW0uY2hhbGxlbmdlKTtcbiAgICAgIHRoaXMuc3luYygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICAgIH0pO1xuXG4gICAgLy8gTW9kZSB0b2dnbGVcbiAgICB0aGlzLmJ0bk1vZGVNYW51YWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNik7XG4gICAgICB0aGlzLnNpbS5zdG9wU2VxdWVuY2UoKTtcbiAgICAgIHRoaXMuc2ltLm1vZGUgPSAnbWFudWFsJztcbiAgICAgIHRoaXMuc3luYygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Nb2RlU2VxLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjYpO1xuICAgICAgdGhpcy5zaW0uY2xlYXJJbnB1dHMoKTtcbiAgICAgIHRoaXMuc2ltLm1vZGUgPSAnc2VxdWVuY2UnO1xuICAgICAgdGhpcy5yZWJ1aWxkU2VxdWVuY2VVSSgpO1xuICAgICAgdGhpcy5zeW5jKCk7XG4gICAgfSk7XG5cbiAgICAvLyBNYW51YWwgbXVzY2xlIGhvbGQgcGFkcyAocG9pbnRlcmRvd24vdXAvY2FuY2VsL2xlYXZlIGZvciBjcmlzcCBtdWx0aS10b3VjaCEpXG4gICAgdGhpcy5iaW5kTXVzY2xlUGFkKCdwYWQtMC1mbGV4JywgMCwgJ2ZsZXgnKTtcbiAgICB0aGlzLmJpbmRNdXNjbGVQYWQoJ3BhZC0wLWV4dCcsIDAsICdleHQnKTtcbiAgICB0aGlzLmJpbmRNdXNjbGVQYWQoJ3BhZC0xLWZsZXgnLCAxLCAnZmxleCcpO1xuICAgIHRoaXMuYmluZE11c2NsZVBhZCgncGFkLTEtZXh0JywgMSwgJ2V4dCcpO1xuXG4gICAgLy8gU2VxdWVuY2UgY29udHJvbHNcbiAgICB0aGlzLnNlcVJ1bkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC42NSk7XG4gICAgICBpZiAodGhpcy5zaW0uc2VxUnVubmluZykgdGhpcy5zaW0uc3RvcFNlcXVlbmNlKCk7XG4gICAgICBlbHNlIHRoaXMuc2ltLnN0YXJ0U2VxdWVuY2UoKTtcbiAgICAgIHRoaXMuc3luYygpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zZXEtcHJlc2V0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjYpO1xuICAgICAgdGhpcy5zaW0uc3RvcFNlcXVlbmNlKCk7XG4gICAgICB0aGlzLnNpbS5zZXF1ZW5jZSA9IHRoaXMuc2ltLmdldE9wdGltYWxQcmVzZXQodGhpcy5zaW0uY2hhbGxlbmdlKTtcbiAgICAgIHRoaXMucmVidWlsZFNlcXVlbmNlVUkoKTtcbiAgICAgIHRoaXMuc3luYygpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zZXEtY29uZmxpY3QnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNik7XG4gICAgICB0aGlzLnNpbS5zdG9wU2VxdWVuY2UoKTtcbiAgICAgIHRoaXMuc2ltLnNlcXVlbmNlID0gdGhpcy5zaW0uZ2V0Q29uZmxpY3RQcmVzZXQoKTtcbiAgICAgIHRoaXMucmVidWlsZFNlcXVlbmNlVUkoKTtcbiAgICAgIHRoaXMuc3luYygpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zZXEtY2xlYXInKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNik7XG4gICAgICB0aGlzLnNpbS5zdG9wU2VxdWVuY2UoKTtcbiAgICAgIHRoaXMuc2ltLnNlcXVlbmNlID0gW1xuICAgICAgICB7IHBhaXIwOiAnb2ZmJywgcGFpcjE6ICdvZmYnLCBkdXJhdGlvbjogMC43IH0sXG4gICAgICAgIHsgcGFpcjA6ICdvZmYnLCBwYWlyMTogJ29mZicsIGR1cmF0aW9uOiAwLjcgfSxcbiAgICAgICAgeyBwYWlyMDogJ29mZicsIHBhaXIxOiAnb2ZmJywgZHVyYXRpb246IDAuNyB9LFxuICAgICAgICB7IHBhaXIwOiAnb2ZmJywgcGFpcjE6ICdvZmYnLCBkdXJhdGlvbjogMC43IH0sXG4gICAgICBdO1xuICAgICAgdGhpcy5yZWJ1aWxkU2VxdWVuY2VVSSgpO1xuICAgICAgdGhpcy5zeW5jKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRNdXNjbGVQYWQoaWQ6IHN0cmluZywgcGFpcklkeDogMCB8IDEsIHdoaWNoOiAnZmxleCcgfCAnZXh0Jyk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpITtcbiAgICBjb25zdCBwcmVzcyA9IChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zaW0ubW9kZSAhPT0gJ21hbnVhbCcpIHJldHVybjtcbiAgICAgIGVsLnNldFBvaW50ZXJDYXB0dXJlPy4oZS5wb2ludGVySWQpO1xuICAgICAgdGhpcy5zaW0uc2V0TWFudWFsSW5wdXQocGFpcklkeCwgd2hpY2gsIHRydWUpO1xuICAgICAgZWwuY2xhc3NMaXN0LmFkZCgncHVsbGluZycpO1xuICAgIH07XG4gICAgY29uc3QgcmVsZWFzZSA9ICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnNldE1hbnVhbElucHV0KHBhaXJJZHgsIHdoaWNoLCBmYWxzZSk7XG4gICAgICBlbC5jbGFzc0xpc3QucmVtb3ZlKCdwdWxsaW5nJyk7XG4gICAgfTtcbiAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHByZXNzKTtcbiAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCByZWxlYXNlKTtcbiAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgcmVsZWFzZSk7XG4gICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignbG9zdHBvaW50ZXJjYXB0dXJlJywgcmVsZWFzZSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVwbGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50b3BIdWQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb250cm9sQ29uc29sZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlYnVpbGRTZXF1ZW5jZVVJKCk7XG4gICAgdGhpcy5zeW5jKCk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRTdWJDb250cm9scygpOiB2b2lkIHtcbiAgICB0aGlzLnN1YkNvbnRyb2xzLmlubmVySFRNTCA9ICcnO1xuICAgIGlmICh0aGlzLnNpbS5jaGFsbGVuZ2UgPT09ICd3ZWlnaHQnKSB7XG4gICAgICBjb25zdCBsYmwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBsYmwudGV4dENvbnRlbnQgPSAnQkFSQkVMTCBMT0FEOic7XG4gICAgICB0aGlzLnN1YkNvbnRyb2xzLmFwcGVuZENoaWxkKGxibCk7XG5cbiAgICAgIGZvciAoY29uc3Qga2cgb2YgWzIwLCA0NSwgODBdIGFzIGNvbnN0KSB7XG4gICAgICAgIGNvbnN0IGIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGIuY2xhc3NOYW1lID0gYHdlaWdodC1idG4ke3RoaXMuc2ltLndlaWdodC53ZWlnaHRLZyA9PT0ga2cgPyAnIGFjdGl2ZScgOiAnJ31gO1xuICAgICAgICBiLnRleHRDb250ZW50ID0gYCR7a2d9IEtHYDtcbiAgICAgICAgYi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICAgIHRoaXMuc2ltLnNldFdlaWdodEtnKGtnKTtcbiAgICAgICAgICB0aGlzLnJlYnVpbGRTdWJDb250cm9scygpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5zdWJDb250cm9scy5hcHBlbmRDaGlsZChiKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc2ltLmNoYWxsZW5nZSA9PT0gJ3NvY2NlcicpIHtcbiAgICAgIGNvbnN0IGIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGIudHlwZSA9ICdidXR0b24nO1xuICAgICAgYi5jbGFzc05hbWUgPSAnd2VpZ2h0LWJ0biBhY3RpdmUnO1xuICAgICAgYi50ZXh0Q29udGVudCA9ICdSRVNFVCBCQUxMJztcbiAgICAgIGIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjYpO1xuICAgICAgICB0aGlzLnNpbS5yZXNldFNvY2NlckJhbGwoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zdWJDb250cm9scy5hcHBlbmRDaGlsZChiKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgaW5mbyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGluZm8uaWQgPSAnbGFkZGVyLXN1Yi1pbmZvJztcbiAgICAgIGluZm8udGV4dENvbnRlbnQgPSBgUlVORyAke3RoaXMuc2ltLmxhZGRlci5oaWdoZXN0UnVuZyArIDF9IC8gNmA7XG4gICAgICB0aGlzLnN1YkNvbnRyb2xzLmFwcGVuZENoaWxkKGluZm8pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZWJ1aWxkU2VxdWVuY2VVSSgpOiB2b2lkIHtcbiAgICB0aGlzLnNlcVN0ZXBzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgcDBTaG9ydCA9IHRoaXMuc2ltLnBhaXIwLmxhYmVsLnNwbGl0KCcgJylbMF07XG4gICAgY29uc3QgcDFTaG9ydCA9IHRoaXMuc2ltLnBhaXIxLmxhYmVsLnNwbGl0KCcgJylbMF07XG5cbiAgICB0aGlzLnNpbS5zZXF1ZW5jZS5mb3JFYWNoKChzdGVwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ3NlcS1zdGVwJztcbiAgICAgIGNhcmQuZGF0YXNldC5zdGVwID0gU3RyaW5nKGlkeCk7XG5cbiAgICAgIGNvbnN0IGhlYWQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGhlYWQuY2xhc3NOYW1lID0gJ3NlcS1zdGVwLWhlYWQnO1xuICAgICAgaGVhZC5pbm5lckhUTUwgPSBgPHNwYW4+U1RFUCAke2lkeCArIDF9PC9zcGFuPjxzcGFuPiR7c3RlcC5kdXJhdGlvbi50b0ZpeGVkKDEpfXM8L3NwYW4+YDtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoaGVhZCk7XG5cbiAgICAgIGNvbnN0IHNob3J0TXVzY2xlID0gKG5hbWU6IHN0cmluZyk6IHN0cmluZyA9PiB7XG4gICAgICAgIGNvbnN0IG1hcDogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgICAgICAgICBCSUNFUFM6ICdCSUNFUFMnLFxuICAgICAgICAgIFRSSUNFUFM6ICdUUklDRVBTJyxcbiAgICAgICAgICBERUxUT0lEOiAnREVMVE9JRCcsXG4gICAgICAgICAgTEFUSVNTSU1VUzogJ0xBVFMnLFxuICAgICAgICAgIElMSU9QU09BUzogJ0hJUCBGTEVYJyxcbiAgICAgICAgICBHTFVURVVTOiAnR0xVVEVTJyxcbiAgICAgICAgICBRVUFEUklDRVBTOiAnUVVBRFMnLFxuICAgICAgICAgIEhBTVNUUklOR1M6ICdIQU1TJyxcbiAgICAgICAgfTtcbiAgICAgICAgcmV0dXJuIG1hcFtuYW1lXSA/PyBuYW1lO1xuICAgICAgfTtcblxuICAgICAgY29uc3QgbWtUb2dnbGUgPSAod2hpY2g6ICdwYWlyMCcgfCAncGFpcjEnLCBsYWJlbFByZWZpeDogc3RyaW5nLCBwYWlyOiBKb2ludFBhaXJTdGF0ZSkgPT4ge1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgY29uc3QgZm9ybWF0QWN0aW9uID0gKGFjdDogUGFpckFjdGlvbikgPT4ge1xuICAgICAgICAgIGlmIChhY3QgPT09ICdvZmYnKSByZXR1cm4gYCR7bGFiZWxQcmVmaXh9OiBSRUxBWGA7XG4gICAgICAgICAgaWYgKGFjdCA9PT0gJ2ZsZXgnKSByZXR1cm4gYCR7c2hvcnRNdXNjbGUocGFpci5mbGV4b3IubmFtZSl9OiBQVUxMYDtcbiAgICAgICAgICBpZiAoYWN0ID09PSAnZXh0JykgcmV0dXJuIGAke3Nob3J0TXVzY2xlKHBhaXIuZXh0ZW5zb3IubmFtZSl9OiBQVUxMYDtcbiAgICAgICAgICByZXR1cm4gYCR7bGFiZWxQcmVmaXh9OiBCT1RIIWA7XG4gICAgICAgIH07XG4gICAgICAgIGNvbnN0IGFwcGx5U3R5bGUgPSAoKSA9PiB7XG4gICAgICAgICAgY29uc3QgYWN0ID0gc3RlcFt3aGljaF07XG4gICAgICAgICAgYnRuLmNsYXNzTmFtZSA9IGBzZXEtdG9nZ2xlICR7YWN0fWA7XG4gICAgICAgICAgYnRuLnRleHRDb250ZW50ID0gZm9ybWF0QWN0aW9uKGFjdCk7XG4gICAgICAgIH07XG4gICAgICAgIGFwcGx5U3R5bGUoKTtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNTUpO1xuICAgICAgICAgIGNvbnN0IG5leHRJZHggPSAoQUNUSU9OX0NZQ0xFLmluZGV4T2Yoc3RlcFt3aGljaF0pICsgMSkgJSBBQ1RJT05fQ1lDTEUubGVuZ3RoO1xuICAgICAgICAgIHN0ZXBbd2hpY2hdID0gQUNUSU9OX0NZQ0xFW25leHRJZHhdO1xuICAgICAgICAgIGFwcGx5U3R5bGUoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHJldHVybiBidG47XG4gICAgICB9O1xuXG4gICAgICBjYXJkLmFwcGVuZENoaWxkKG1rVG9nZ2xlKCdwYWlyMCcsIHAwU2hvcnQsIHRoaXMuc2ltLnBhaXIwKSk7XG4gICAgICBjYXJkLmFwcGVuZENoaWxkKG1rVG9nZ2xlKCdwYWlyMScsIHAxU2hvcnQsIHRoaXMuc2ltLnBhaXIxKSk7XG4gICAgICB0aGlzLnNlcVN0ZXBzRWwuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3luYygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW0uZGVtb01vZGUpIHJldHVybjtcblxuICAgIC8vIFNjb3JlICYgT2JqZWN0aXZlXG4gICAgdGhpcy5zY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2ltLnNjb3JlKTtcbiAgICB0aGlzLm9iamVjdGl2ZUVsLnRleHRDb250ZW50ID0gT0JKRUNUSVZFU1t0aGlzLnNpbS5jaGFsbGVuZ2VdO1xuXG4gICAgLy8gQ2hhbGxlbmdlIHRhYnMgc3RhdGVcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmNoYWxsZW5nZS10YWInKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGNvbnN0IGlkID0gYnRuLmRhdGFzZXQuY2hhbGxlbmdlIGFzIENoYWxsZW5nZUlkO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGlkID09PSB0aGlzLnNpbS5jaGFsbGVuZ2UpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2RvbmUnLCBCb29sZWFuKHRoaXMuc2ltLmNvbXBsZXRlZFtpZF0pKTtcbiAgICB9KTtcblxuICAgIGlmICh0aGlzLmxhc3RDaGFsbGVuZ2UgIT09IHRoaXMuc2ltLmNoYWxsZW5nZSB8fCB0aGlzLmxhc3RXZWlnaHRLZyAhPT0gdGhpcy5zaW0ud2VpZ2h0LndlaWdodEtnKSB7XG4gICAgICB0aGlzLmxhc3RDaGFsbGVuZ2UgPSB0aGlzLnNpbS5jaGFsbGVuZ2U7XG4gICAgICB0aGlzLmxhc3RXZWlnaHRLZyA9IHRoaXMuc2ltLndlaWdodC53ZWlnaHRLZztcbiAgICAgIHRoaXMucmVidWlsZFN1YkNvbnRyb2xzKCk7XG4gICAgICB0aGlzLnJlYnVpbGRTZXF1ZW5jZVVJKCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2ltLmNoYWxsZW5nZSA9PT0gJ2xhZGRlcicpIHtcbiAgICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhZGRlci1zdWItaW5mbycpO1xuICAgICAgaWYgKGVsKSBlbC50ZXh0Q29udGVudCA9IGBDTElNQiAke01hdGgucm91bmQoKHRoaXMuc2ltLmxhZGRlci5ib2R5WSAvIDI0NSkgKiAxMDApfSVgO1xuICAgIH1cblxuICAgIC8vIE1vZGUgcGFuZWxzXG4gICAgaWYgKHRoaXMubGFzdE1vZGUgIT09IHRoaXMuc2ltLm1vZGUpIHtcbiAgICAgIHRoaXMubGFzdE1vZGUgPSB0aGlzLnNpbS5tb2RlO1xuICAgICAgdGhpcy5idG5Nb2RlTWFudWFsLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2ltLm1vZGUgPT09ICdtYW51YWwnKTtcbiAgICAgIHRoaXMuYnRuTW9kZVNlcS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnNpbS5tb2RlID09PSAnc2VxdWVuY2UnKTtcbiAgICAgIHRoaXMubWFudWFsUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5zaW0ubW9kZSAhPT0gJ21hbnVhbCcpO1xuICAgICAgdGhpcy5zZXFQYW5lbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLnNpbS5tb2RlICE9PSAnc2VxdWVuY2UnKTtcbiAgICB9XG5cbiAgICAvLyBTdGF0dXMgQmFubmVyXG4gICAgaWYgKHRoaXMuc2ltLmJhbm5lci50aW1lciA+IDAgJiYgdGhpcy5zaW0uYmFubmVyLnRleHQpIHtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyLnRleHRDb250ZW50ID0gdGhpcy5zaW0uYmFubmVyLnRleHQ7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc05hbWUgPSBgdmlzaWJsZSAke3RoaXMuc2ltLmJhbm5lci50b25lfWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyLmNsYXNzTmFtZSA9ICcnO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBNYW51YWwgUGFpciBDYXJkc1xuICAgIHRoaXMuc3luY1BhaXJDYXJkKDAsIHRoaXMuc2ltLnBhaXIwKTtcbiAgICB0aGlzLnN5bmNQYWlyQ2FyZCgxLCB0aGlzLnNpbS5wYWlyMSk7XG5cbiAgICAvLyBVcGRhdGUgU2VxdWVuY2UgUnVuIFN0YXRlXG4gICAgdGhpcy5zZXFSdW5CdG4udGV4dENvbnRlbnQgPSB0aGlzLnNpbS5zZXFSdW5uaW5nID8gJ1NUT1AgU0VRVUVOQ0UnIDogJ1JVTiBTRVFVRU5DRSc7XG4gICAgdGhpcy5zZXFSdW5CdG4uY2xhc3NMaXN0LnRvZ2dsZSgnc3RvcCcsIHRoaXMuc2ltLnNlcVJ1bm5pbmcpO1xuICAgIHRoaXMuc2VxU3RlcHNFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLnNlcS1zdGVwJykuZm9yRWFjaCgoZWwsIGlkeCkgPT4ge1xuICAgICAgZWwuY2xhc3NMaXN0LnRvZ2dsZSgncnVubmluZycsIHRoaXMuc2ltLnNlcVJ1bm5pbmcgJiYgdGhpcy5zaW0uc2VxU3RlcEluZGV4ID09PSBpZHgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jUGFpckNhcmQoaWR4OiAwIHwgMSwgcGFpcjogSm9pbnRQYWlyU3RhdGUpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgcGFpciR7aWR4fS10aXRsZWApIS50ZXh0Q29udGVudCA9IHBhaXIubGFiZWw7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYHBhaXIke2lkeH0tYW5nbGVgKSEudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKChwYWlyLmFuZ2xlICogMTgwKSAvIE1hdGguUEkpfVx1MDBCMGA7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgbGJsLSR7aWR4fS1mbGV4YCkhLnRleHRDb250ZW50ID0gcGFpci5mbGV4b3IubmFtZTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgc3ViLSR7aWR4fS1mbGV4YCkhLnRleHRDb250ZW50ID0gcGFpci5mbGV4b3Iucm9sZTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgcGN0LSR7aWR4fS1mbGV4YCkhLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChwYWlyLmZsZXhvci5hY3RpdmF0aW9uICogMTAwKX0lYDtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBsYmwtJHtpZHh9LWV4dGApIS50ZXh0Q29udGVudCA9IHBhaXIuZXh0ZW5zb3IubmFtZTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgc3ViLSR7aWR4fS1leHRgKSEudGV4dENvbnRlbnQgPSBwYWlyLmV4dGVuc29yLnJvbGU7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYHBjdC0ke2lkeH0tZXh0YCkhLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChwYWlyLmV4dGVuc29yLmFjdGl2YXRpb24gKiAxMDApfSVgO1xuXG4gICAgY29uc3QgZmlsbEZsZXggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgZmlsbC0ke2lkeH0tZmxleGApITtcbiAgICBjb25zdCBmaWxsRXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYGZpbGwtJHtpZHh9LWV4dGApITtcbiAgICBmaWxsRmxleC5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQocGFpci5mbGV4b3IuYWN0aXZhdGlvbiAqIDEwMCl9JWA7XG4gICAgZmlsbEV4dC5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQocGFpci5leHRlbnNvci5hY3RpdmF0aW9uICogMTAwKX0lYDtcblxuICAgIGZpbGxGbGV4LmNsYXNzTmFtZSA9IGBtdXNjbGUtcGFkLWZpbGwke3BhaXIuZmxleG9yLmZhdGlndWUgPiAwLjY4ID8gJyBmYXRpZ3VlZCcgOiBwYWlyLmZsZXhvci5sb2FkUHVsc2UgPiAwLjE1ID8gJyBvdmVybG9hZCcgOiAnJ31gO1xuICAgIGZpbGxFeHQuY2xhc3NOYW1lID0gYG11c2NsZS1wYWQtZmlsbCR7cGFpci5leHRlbnNvci5mYXRpZ3VlID4gMC42OCA/ICcgZmF0aWd1ZWQnIDogcGFpci5leHRlbnNvci5sb2FkUHVsc2UgPiAwLjE1ID8gJyBvdmVybG9hZCcgOiAnJ31gO1xuXG4gICAgY29uc3QgbWF4RmF0ID0gTWF0aC5tYXgocGFpci5mbGV4b3IuZmF0aWd1ZSwgcGFpci5leHRlbnNvci5mYXRpZ3VlKTtcbiAgICBjb25zdCBmYXRCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgZmF0LSR7aWR4fS1iYXJgKSE7XG4gICAgZmF0QmFyLnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZChtYXhGYXQgKiAxMDApfSVgO1xuICAgIGZhdEJhci5zdHlsZS5iYWNrZ3JvdW5kID0gbWF4RmF0ID4gMC42OCA/ICcjYTg1NWY3JyA6IG1heEZhdCA+IDAuNCA/ICcjZjk3MzE2JyA6ICcjMTBiOTgxJztcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgZmF0LSR7aWR4fS1wY3RgKSEudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKG1heEZhdCAqIDEwMCl9JWA7XG5cbiAgICBjb25zdCBiYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBwYWlyJHtpZHh9LWJhZGdlYCkhO1xuICAgIGlmIChwYWlyLnNuYXBwZWQpIHtcbiAgICAgIGJhZGdlLnRleHRDb250ZW50ID0gJ1NOQVBQRUQhJztcbiAgICAgIGJhZGdlLmNsYXNzTmFtZSA9ICdwYWlyLWJhZGdlIGRhbmdlcic7XG4gICAgfSBlbHNlIGlmIChwYWlyLmZsb3BweVRpbWVyID4gMCkge1xuICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSAnRkxPUFBZIERST1AnO1xuICAgICAgYmFkZ2UuY2xhc3NOYW1lID0gJ3BhaXItYmFkZ2UgZGFuZ2VyJztcbiAgICB9IGVsc2UgaWYgKHBhaXIudmlicmF0aW9uU3RyYWluID4gMC4yKSB7XG4gICAgICBiYWRnZS50ZXh0Q29udGVudCA9ICdPUFBPU0lORyBQVUxMISc7XG4gICAgICBiYWRnZS5jbGFzc05hbWUgPSAncGFpci1iYWRnZSB3YXJuJztcbiAgICB9IGVsc2UgaWYgKG1heEZhdCA+IDAuNjgpIHtcbiAgICAgIGJhZGdlLnRleHRDb250ZW50ID0gJ0ZBVElHVUVEJztcbiAgICAgIGJhZGdlLmNsYXNzTmFtZSA9ICdwYWlyLWJhZGdlIGZhdGlndWUnO1xuICAgIH0gZWxzZSBpZiAocGFpci5zdHJlc3MgPiAwLjQ1KSB7XG4gICAgICBiYWRnZS50ZXh0Q29udGVudCA9ICdISUdIIExPQUQnO1xuICAgICAgYmFkZ2UuY2xhc3NOYW1lID0gJ3BhaXItYmFkZ2Ugd2Fybic7XG4gICAgfSBlbHNlIHtcbiAgICAgIGJhZGdlLnRleHRDb250ZW50ID0gJ1JFQURZJztcbiAgICAgIGJhZGdlLmNsYXNzTmFtZSA9ICdwYWlyLWJhZGdlJztcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDWW5CLE1BQU0sWUFBb0M7QUFBQSxJQUN4QyxVQUFVO0FBQUEsSUFDVixhQUFhO0FBQUEsSUFDYixZQUFZO0FBQUEsSUFDWixlQUFlO0FBQUEsSUFDZixhQUFhO0FBQUEsSUFDYixXQUFXO0FBQUEsSUFDWCxhQUFhO0FBQUEsSUFDYixlQUFlO0FBQUEsRUFDakI7QUFFTyxNQUFNLFdBQU4sTUFBZTtBQUFBLElBQ1osTUFBMkI7QUFBQSxJQUMzQixVQUFVLG9CQUFJLElBQXlCO0FBQUEsSUFDdkMsUUFBaUM7QUFBQSxJQUNqQyxTQUFnQztBQUFBLElBQ2hDLFVBQTJCO0FBQUEsSUFDM0IsWUFBcUM7QUFBQSxJQUNyQyxXQUFXO0FBQUEsSUFDWCxRQUFRO0FBQUEsSUFDUixpQkFBaUI7QUFBQSxJQUNqQixhQUFhLG9CQUFJLElBQW9CO0FBQUEsSUFFdEMsVUFBbUI7QUFDeEIsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRU8sU0FBZTtBQUNwQixVQUFJLEtBQUssVUFBVTtBQUNqQixZQUFJLEtBQUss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
