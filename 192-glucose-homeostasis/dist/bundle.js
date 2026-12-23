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

  // ../tmp/pf-build-phaser-shim-ghSc1q/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ghSc1q/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/DashboardScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioManager = class {
    ctx = null;
    bgmEl = null;
    unlocked = false;
    muted = false;
    // Continuous valve sound nodes
    valveGain = null;
    valveOsc = null;
    valveNoise = null;
    activeValve = null;
    noiseBuffer = null;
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
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.unlocked) {
        this.unlocked = true;
        this.initBgm();
      }
      if (this.bgmEl && !this.muted && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {
        });
      }
    }
    initBgm() {
      if (this.bgmEl) return;
      try {
        const el = new Audio("assets/audio/ambient_pulse.mp3");
        el.loop = true;
        el.volume = this.muted ? 0 : 0.24;
        el.preload = "auto";
        this.bgmEl = el;
        if (!this.muted) {
          el.play().catch(() => {
          });
        }
      } catch {
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.bgmEl) {
        this.bgmEl.volume = this.muted ? 0 : 0.24;
        if (!this.muted && this.unlocked && this.bgmEl.paused) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
      if (this.muted) {
        this.setValveActive(null);
      }
      return this.muted;
    }
    getNoiseBuffer() {
      if (!this.ctx) return null;
      if (this.noiseBuffer) return this.noiseBuffer;
      const len = this.ctx.sampleRate * 1.5;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
      return buf;
    }
    setValveActive(valve) {
      if (this.muted || !this.ctx || !this.unlocked) {
        valve = null;
      }
      if (this.activeValve === valve) return;
      if (this.valveGain && this.ctx) {
        const now2 = this.ctx.currentTime;
        try {
          this.valveGain.gain.cancelScheduledValues(now2);
          this.valveGain.gain.setTargetAtTime(1e-4, now2, 0.04);
        } catch {
        }
        const oldOsc = this.valveOsc;
        const oldNoise = this.valveNoise;
        setTimeout(() => {
          try {
            oldOsc?.stop();
          } catch {
          }
          try {
            oldNoise?.stop();
          } catch {
          }
        }, 150);
        this.valveGain = null;
        this.valveOsc = null;
        this.valveNoise = null;
      }
      this.activeValve = valve;
      if (!valve || !this.ctx) return;
      const now = this.ctx.currentTime;
      const masterGain = this.ctx.createGain();
      masterGain.gain.setValueAtTime(1e-4, now);
      masterGain.gain.exponentialRampToValueAtTime(0.075, now + 0.08);
      masterGain.connect(this.ctx.destination);
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(valve === "insulin" ? 440 : 293.66, now);
      const oscGain = this.ctx.createGain();
      oscGain.gain.setValueAtTime(0.42, now);
      osc.connect(oscGain);
      oscGain.connect(masterGain);
      osc.start(now);
      const buf = this.getNoiseBuffer();
      let noise = null;
      if (buf) {
        noise = this.ctx.createBufferSource();
        noise.buffer = buf;
        noise.loop = true;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(valve === "insulin" ? 1850 : 1200, now);
        filter.Q.setValueAtTime(2.2, now);
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.28, now);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(masterGain);
        noise.start(now);
      }
      this.valveGain = masterGain;
      this.valveOsc = osc;
      this.valveNoise = noise;
      this.playValveChime(valve);
    }
    playValveChime(valve) {
      if (this.muted || !this.ctx || !this.unlocked) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      const startFreq = valve === "insulin" ? 660 : 392;
      const endFreq = valve === "insulin" ? 528 : 494;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.12);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.14);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    }
    playHeartbeat(intensity) {
      if (this.muted || !this.ctx || !this.unlocked) return;
      const now = this.ctx.currentTime;
      const vol = 0.045 + intensity * 0.065;
      this.scheduleThump(now, 72, 42, vol, 0.09);
      this.scheduleThump(now + 0.14, 88, 48, vol * 0.72, 0.08);
    }
    scheduleThump(time, f0, f1, vol, dur) {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f0, time);
      osc.frequency.exponentialRampToValueAtTime(f1, time + dur);
      gain.gain.setValueAtTime(1e-4, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.012);
      gain.gain.exponentialRampToValueAtTime(1e-4, time + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(time);
      osc.stop(time + dur + 0.01);
    }
    playWarningPip(isCritical) {
      if (this.muted || !this.ctx || !this.unlocked) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(isCritical ? 980 : 740, now);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(isCritical ? 0.08 : 0.045, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + (isCritical ? 0.11 : 0.08));
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    }
    playEventAlert() {
      if (this.muted || !this.ctx || !this.unlocked) return;
      const now = this.ctx.currentTime;
      const freqs = [523.25, 659.25, 783.99];
      freqs.forEach((f, idx) => {
        if (!this.ctx) return;
        const t = now + idx * 0.075;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.linearRampToValueAtTime(0.055, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.22);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }
    playUiClick() {
      if (this.muted || !this.ctx || !this.unlocked) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.05);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.06);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    }
    playEndFanfare(victory) {
      this.setValveActive(null);
      if (this.muted || !this.ctx || !this.unlocked) return;
      const now = this.ctx.currentTime;
      const notes = victory ? [523.25, 659.25, 783.99, 1046.5] : [392, 349.23, 311.13, 261.63];
      notes.forEach((f, idx) => {
        if (!this.ctx) return;
        const t = now + idx * 0.11;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.linearRampToValueAtTime(0.075, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.36);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "glucose_thermostat_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_RECORD = {
    bestScore: 0,
    bestTimeInRange: 0,
    muted: false
  };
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
  async function loadSaveRecord() {
    try {
      let raw = null;
      if (window.pillowfort?.storage?.get) {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 500));
        raw = await Promise.race([window.pillowfort.storage.get(STORAGE_KEY), timeout]);
      } else {
        raw = readLocalFallback(STORAGE_KEY);
      }
      if (!raw) return { ...DEFAULT_RECORD };
      const parsed = JSON.parse(raw);
      return {
        bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
        bestTimeInRange: typeof parsed.bestTimeInRange === "number" ? parsed.bestTimeInRange : 0,
        muted: typeof parsed.muted === "boolean" ? parsed.muted : false
      };
    } catch {
      return { ...DEFAULT_RECORD };
    }
  }
  function persistSaveRecord(record) {
    const payload = JSON.stringify(record);
    if (window.pillowfort?.storage?.set) {
      window.pillowfort.storage.set(STORAGE_KEY, payload).catch(() => {
      });
    } else {
      writeLocalFallback(STORAGE_KEY, payload);
    }
  }
  function isCoarsePointer() {
    try {
      return window.matchMedia("(pointer: coarse)").matches;
    } catch {
      return false;
    }
  }

  // src/simulation.ts
  var GLUCOSE_MIN = 40;
  var GLUCOSE_MAX = 220;
  var TARGET_LOW = 80;
  var TARGET_HIGH = 130;
  var CAUTION_LOW = 70;
  var CAUTION_HIGH = 160;
  var TOTAL_CYCLE_SEC = 120;
  var BASELINE_EVENT = {
    id: "baseline",
    name: "Resting Homeostasis",
    shortName: "RESTING",
    startHour: 0,
    endHour: 24,
    glucoseDeltaPerSec: -0.7,
    muscleDemand: 0.12,
    noiseAmp: 0.35,
    noiseFreq: 0.35,
    color: 3718648,
    hexColor: "#38bdf8",
    kind: "baseline",
    bioTip: "Steady basal metabolism \u2014 prepare for the next shift."
  };
  var DAILY_SCHEDULE = [
    {
      id: "breakfast",
      name: "Morning Breakfast Spike",
      shortName: "BREAKFAST",
      startHour: 0.5,
      // 07:30 AM
      endHour: 3,
      // 10:00 AM
      glucoseDeltaPerSec: 12.5,
      muscleDemand: 0.15,
      noiseAmp: 0.9,
      noiseFreq: 0.5,
      color: 16096779,
      hexColor: "#f59e0b",
      kind: "meal",
      bioTip: "Carbs absorbed! Release INSULIN so liver & muscle store glycogen."
    },
    {
      id: "caffeine",
      name: "Midday Caffeine Surge",
      shortName: "CAFFEINE",
      startHour: 4,
      // 11:00 AM
      endHour: 5.8,
      // 12:48 PM
      glucoseDeltaPerSec: 9.2,
      muscleDemand: 0.2,
      noiseAmp: 2.8,
      noiseFreq: 1.4,
      color: 16498468,
      hexColor: "#fbbf24",
      kind: "caffeine",
      bioTip: "Caffeine triggers liver glucose release \u2014 pulse INSULIN gently."
    },
    {
      id: "adrenaline",
      name: "Adrenaline Stress Spike",
      shortName: "ADRENALINE",
      startHour: 6.8,
      // 01:48 PM
      endHour: 8.4,
      // 03:24 PM
      glucoseDeltaPerSec: 10.8,
      muscleDemand: 0.35,
      noiseAmp: 3.8,
      noiseFreq: 1.9,
      color: 16007006,
      hexColor: "#f43f5e",
      kind: "adrenaline",
      bioTip: "Fight-or-flight surge! Counter the spike without overshooting."
    },
    {
      id: "soccer",
      name: "Afternoon Soccer Practice",
      shortName: "SOCCER",
      startHour: 9.2,
      // 04:12 PM
      endHour: 12,
      // 07:00 PM
      glucoseDeltaPerSec: -13.5,
      muscleDemand: 0.95,
      noiseAmp: 1.8,
      noiseFreq: 1.1,
      color: 3900150,
      hexColor: "#3b82f6",
      kind: "exercise",
      bioTip: "Muscles burning glucose fast! Release GLUCAGON to tap liver glycogen."
    },
    {
      id: "heatwave",
      name: "Tropical Heat Wave",
      shortName: "HEAT WAVE",
      startHour: 12.8,
      // 07:48 PM
      endHour: 14.4,
      // 09:24 PM
      glucoseDeltaPerSec: -6.8,
      muscleDemand: 0.45,
      noiseAmp: 3.4,
      noiseFreq: 1.3,
      color: 16478597,
      hexColor: "#fb7185",
      kind: "heat",
      bioTip: "Heat stress speeds metabolism & fluctuates glucose \u2014 stay alert!"
    },
    {
      id: "snack",
      name: "Evening Carb Recovery",
      shortName: "EVENING MEAL",
      startHour: 15.2,
      // 10:12 PM
      endHour: 17.2,
      // 12:12 AM
      glucoseDeltaPerSec: 11.4,
      muscleDemand: 0.12,
      noiseAmp: 0.8,
      noiseFreq: 0.5,
      color: 3462041,
      hexColor: "#34d399",
      kind: "meal",
      bioTip: "Refill GLYCOGEN with INSULIN before overnight fasting begins!"
    },
    {
      id: "fasting",
      name: "Overnight Fasting",
      shortName: "FASTING",
      startHour: 18.2,
      // 01:12 AM
      endHour: 23.4,
      // 06:24 AM
      glucoseDeltaPerSec: -7.8,
      muscleDemand: 0.08,
      noiseAmp: 0.5,
      noiseFreq: 0.3,
      color: 8490232,
      hexColor: "#818cf8",
      kind: "fasting",
      bioTip: "No food intake \u2014 ration GLUCAGON pulses to sustain blood sugar."
    }
  ];
  function classifyZone(glucose) {
    if (glucose < CAUTION_LOW) return "hypo_danger";
    if (glucose < TARGET_LOW) return "hypo_caution";
    if (glucose <= TARGET_HIGH) return "optimal";
    if (glucose <= CAUTION_HIGH) return "hyper_caution";
    return "hyper_danger";
  }
  function formatSimClock(simHourOffset) {
    const totalMinutes = Math.floor((7 * 60 + simHourOffset * 60) % (24 * 60));
    const h24 = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const suffix = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    const mm = mins < 10 ? `0${mins}` : `${mins}`;
    return `${h12}:${mm} ${suffix}`;
  }
  var GlucoseSimulation = class {
    elapsedSec = 0;
    glucose = 102;
    glucoseVelocity = 0;
    insulinLevel = 0.08;
    glucagonLevel = 0.08;
    glycogen = 52;
    // 0..100 %
    stability = 100;
    // 0..100 %
    score = 0;
    timeInRangeSec = 0;
    dangerDurationSec = 0;
    outcome = "none";
    paused = false;
    insulinValveOpen = false;
    glucagonValveOpen = false;
    history = [];
    historyMaxSec = 24;
    sampleAccum = 0;
    lastEventId = "baseline";
    // Callback hooks for audio/UI transitions
    onEventChange;
    onOutcome;
    constructor() {
      this.reset();
    }
    reset() {
      this.elapsedSec = 0;
      this.glucose = 102;
      this.glucoseVelocity = 0;
      this.insulinLevel = 0.06;
      this.glucagonLevel = 0.06;
      this.glycogen = 52;
      this.stability = 100;
      this.score = 0;
      this.timeInRangeSec = 0;
      this.dangerDurationSec = 0;
      this.outcome = "none";
      this.paused = false;
      this.insulinValveOpen = false;
      this.glucagonValveOpen = false;
      this.lastEventId = "baseline";
      this.sampleAccum = 0;
      this.history = [];
      const points = 120;
      for (let i = 0; i <= points; i++) {
        const t = -this.historyMaxSec + i / points * this.historyMaxSec;
        const g = 102 + Math.sin(t * 0.9) * 2.5;
        this.history.push({ timeSec: t, glucose: g, zone: classifyZone(g) });
      }
    }
    getSimHourOffset() {
      return this.elapsedSec / TOTAL_CYCLE_SEC * 24;
    }
    getActiveEvent(hourOffset = this.getSimHourOffset()) {
      for (const ev of DAILY_SCHEDULE) {
        if (hourOffset >= ev.startHour && hourOffset < ev.endHour) {
          return ev;
        }
      }
      return BASELINE_EVENT;
    }
    getUpcomingEvent(hourOffset = this.getSimHourOffset()) {
      for (const ev of DAILY_SCHEDULE) {
        if (ev.startHour > hourOffset) {
          const hoursUntil = ev.startHour - hourOffset;
          return { event: ev, inSec: hoursUntil / 24 * TOTAL_CYCLE_SEC };
        }
      }
      return { event: null, inSec: 0 };
    }
    step(dt, isPlaying) {
      if (dt <= 0) return;
      if (!isPlaying) {
        this.elapsedSec += dt;
        const idleG = 104 + Math.sin(this.elapsedSec * 1.15) * 14 + Math.sin(this.elapsedSec * 0.43) * 6;
        this.glucose = idleG;
        this.glucoseVelocity = Math.cos(this.elapsedSec * 1.15) * 16;
        this.recordSample(dt);
        return;
      }
      if (this.paused || this.outcome !== "none") return;
      const maxStep = 0.05;
      let remaining = dt;
      while (remaining > 0) {
        const h = Math.min(remaining, maxStep);
        this.stepPhysics(h);
        remaining -= h;
        if (this.outcome !== "none") break;
      }
    }
    stepPhysics(dt) {
      this.elapsedSec += dt;
      const hourOffset = this.getSimHourOffset();
      const activeEvent = this.getActiveEvent(hourOffset);
      if (activeEvent.id !== this.lastEventId) {
        this.lastEventId = activeEvent.id;
        if (activeEvent.id !== "baseline") {
          this.onEventChange?.(activeEvent);
        }
      }
      const insulinTarget = this.insulinValveOpen ? 1 : 0;
      const glucagonTarget = this.glucagonValveOpen ? 1 : 0;
      const riseRate = 1.65;
      const decayRate = 0.58;
      this.insulinLevel += (insulinTarget - this.insulinLevel) * (this.insulinValveOpen ? riseRate : decayRate) * dt;
      this.glucagonLevel += (glucagonTarget - this.glucagonLevel) * (this.glucagonValveOpen ? riseRate : decayRate) * dt;
      this.insulinLevel = Math.max(0, Math.min(1, this.insulinLevel));
      this.glucagonLevel = Math.max(0, Math.min(1, this.glucagonLevel));
      let eventFlux = activeEvent.glucoseDeltaPerSec;
      if (activeEvent.id !== "baseline") {
        const span = Math.max(0.01, activeEvent.endHour - activeEvent.startHour);
        const progress = (hourOffset - activeEvent.startHour) / span;
        let env = 1;
        if (progress < 0.15) env = progress / 0.15;
        else if (progress > 0.85) env = (1 - progress) / 0.15;
        eventFlux *= 0.35 + 0.65 * env;
      }
      const jitter = Math.sin(this.elapsedSec * activeEvent.noiseFreq * Math.PI * 2) * activeEvent.noiseAmp + Math.cos(this.elapsedSec * activeEvent.noiseFreq * 1.73 * Math.PI * 2) * (activeEvent.noiseAmp * 0.45);
      const glucoseAvailability = Math.max(0.25, Math.min(1.4, (this.glucose - 45) / 75));
      const insulinDrop = this.insulinLevel * 22.5 * glucoseAvailability;
      const glycogenFactor = this.glycogen > 8 ? 1 : Math.max(0.05, this.glycogen / 8);
      const glucagonRise = this.glucagonLevel * 23 * glycogenFactor;
      const glycogenGain = insulinDrop * 0.55 * dt;
      const glycogenDrain = (glucagonRise * 0.52 + activeEvent.muscleDemand * 1.3) * dt;
      this.glycogen = Math.max(0, Math.min(100, this.glycogen + glycogenGain - glycogenDrain));
      const desiredVelocity = eventFlux + jitter - insulinDrop + glucagonRise;
      const momentumBlend = 1 - Math.exp(-3.4 * dt);
      this.glucoseVelocity += (desiredVelocity - this.glucoseVelocity) * momentumBlend;
      this.glucose += this.glucoseVelocity * dt;
      if (this.glucose < GLUCOSE_MIN) {
        this.glucose = GLUCOSE_MIN;
        if (this.glucoseVelocity < 0) this.glucoseVelocity = 0;
      } else if (this.glucose > GLUCOSE_MAX) {
        this.glucose = GLUCOSE_MAX;
        if (this.glucoseVelocity > 0) this.glucoseVelocity = 0;
      }
      const zone = classifyZone(this.glucose);
      if (zone === "optimal") {
        this.timeInRangeSec += dt;
        const centerDist = Math.abs(this.glucose - 105) / 25;
        const rate = 120 - centerDist * 35;
        this.score += rate * dt;
        this.stability = Math.min(100, this.stability + 4.2 * dt);
        this.dangerDurationSec = Math.max(0, this.dangerDurationSec - dt * 1.5);
      } else if (zone === "hypo_caution" || zone === "hyper_caution") {
        this.score += 30 * dt;
        this.stability = Math.max(0, this.stability - 1.4 * dt);
        this.dangerDurationSec = Math.max(0, this.dangerDurationSec - dt * 0.5);
      } else {
        const severity = zone === "hypo_danger" ? (CAUTION_LOW - this.glucose) / 30 : (this.glucose - CAUTION_HIGH) / 60;
        const drain = 9.5 + Math.min(1.5, severity) * 14;
        this.stability = Math.max(0, this.stability - drain * dt);
        this.dangerDurationSec += dt;
      }
      this.recordSample(dt);
      if (this.stability <= 0) {
        this.stability = 0;
        this.outcome = "defeat";
        this.onOutcome?.("defeat");
      } else if (this.elapsedSec >= TOTAL_CYCLE_SEC) {
        this.elapsedSec = TOTAL_CYCLE_SEC;
        this.outcome = "victory";
        this.onOutcome?.("victory");
      }
    }
    recordSample(dt) {
      this.sampleAccum += dt;
      if (this.sampleAccum >= 0.08) {
        this.sampleAccum = 0;
        this.history.push({
          timeSec: this.elapsedSec,
          glucose: this.glucose,
          zone: classifyZone(this.glucose)
        });
        const cutoff = this.elapsedSec - this.historyMaxSec;
        while (this.history.length > 2 && this.history[0].timeSec < cutoff) {
          this.history.shift();
        }
      }
    }
    getSnapshot() {
      const hourOffset = this.getSimHourOffset();
      const activeEvent = this.getActiveEvent(hourOffset);
      const { event: upcomingEvent, inSec: upcomingInSec } = this.getUpcomingEvent(hourOffset);
      const zone = classifyZone(this.glucose);
      const lowGlycogenWarning = this.glycogen < 15;
      let bpm = 68 + activeEvent.muscleDemand * 48;
      if (activeEvent.kind === "adrenaline" || activeEvent.kind === "caffeine") bpm += 22;
      if (zone === "hypo_caution" || zone === "hyper_caution") bpm += 14;
      if (zone === "hypo_danger" || zone === "hyper_danger") bpm += 34;
      bpm = Math.round(Math.min(168, bpm));
      let feedbackBanner = "HOMEOSTASIS OPTIMAL \u2014 BLOOD GLUCOSE IN GREEN TARGET BAND";
      if (zone === "hypo_danger") {
        feedbackBanner = lowGlycogenWarning ? "CRITICAL HYPOGLYCEMIA \u2014 GLYCOGEN DEPLETED!" : "HYPOGLYCEMIA ALERT \u2014 OPEN GLUCAGON VALVE TO RELEASE GLYCOGEN!";
      } else if (zone === "hyper_danger") {
        feedbackBanner = "HYPERGLYCEMIA ALERT \u2014 OPEN INSULIN VALVE TO STORE GLUCOSE!";
      } else if (this.insulinLevel > 0.25 && this.insulinLevel >= this.glucagonLevel) {
        feedbackBanner = "INSULIN ACTIVE \u2192 LIVER & MUSCLE ABSORBING GLUCOSE INTO GLYCOGEN";
      } else if (this.glucagonLevel > 0.25) {
        feedbackBanner = lowGlycogenWarning ? "LOW GLYCOGEN RESERVE \u2014 GLUCAGON OUTPUT REDUCED!" : "GLUCAGON ACTIVE \u2192 LIVER BREAKING DOWN GLYCOGEN INTO BLOOD GLUCOSE";
      } else if (zone === "hyper_caution") {
        feedbackBanner = "GLUCOSE RISING \u2014 PREPARE INSULIN TO COUNTER SPIKE";
      } else if (zone === "hypo_caution") {
        feedbackBanner = "GLUCOSE DIPPING \u2014 PREPARE GLUCAGON TO STABILIZE";
      }
      const timeInRangePct = this.elapsedSec > 0.1 ? Math.min(100, Math.round(this.timeInRangeSec / this.elapsedSec * 100)) : 100;
      return {
        elapsedSec: this.elapsedSec,
        totalDurationSec: TOTAL_CYCLE_SEC,
        simHourOffset: hourOffset,
        clockLabel: formatSimClock(hourOffset),
        glucose: this.glucose,
        glucoseVelocity: this.glucoseVelocity,
        zone,
        insulinLevel: this.insulinLevel,
        glucagonLevel: this.glucagonLevel,
        glycogen: this.glycogen,
        stability: this.stability,
        heartBpm: bpm,
        score: Math.round(this.score),
        timeInRangeSec: this.timeInRangeSec,
        timeInRangePct,
        insulinValveOpen: this.insulinValveOpen,
        glucagonValveOpen: this.glucagonValveOpen,
        activeEvent,
        upcomingEvent,
        upcomingInSec,
        feedbackBanner,
        lowGlycogenWarning,
        dangerDurationSec: this.dangerDurationSec,
        outcome: this.outcome,
        paused: this.paused
      };
    }
  };

  // src/scenes/DashboardScene.ts
  var DashboardScene = class extends import_phaser.default.Scene {
    sim;
    audio;
    screen = "title";
    saveRecord = { bestScore: 0, bestTimeInRange: 0, muted: false };
    // Layout & background
    layout;
    bgImage;
    // Dynamic graphics layers
    panelBgGfx;
    graphGfx;
    organFlowGfx;
    hudGfx;
    edgeGlowGfx;
    // Organ hologram sprites
    pancreasSprite;
    liverSprite;
    muscleSprite;
    // HUD text elements
    clockText;
    eventNameText;
    upcomingText;
    scoreLabelText;
    scoreValText;
    tirLabelText;
    tirValText;
    stabilityLabelText;
    stabilityValText;
    pauseIconText;
    muteIconText;
    // Graph panel texts
    graphTitleText;
    glucoseReadoutText;
    glucoseUnitText;
    zoneBadgeText;
    bpmText;
    feedbackBannerText;
    yAxisLabels = [];
    targetBandLabel;
    // Organ & Glycogen texts
    organHeaderText;
    pancreasLabel;
    pancreasStateLabel;
    liverLabel;
    liverStateLabel;
    muscleLabel;
    muscleStateLabel;
    glycogenTitleText;
    glycogenPctText;
    glycogenWarnText;
    // Valve button texts & interactive zones
    insulinTitleText;
    insulinSubText;
    insulinKeyText;
    glucagonTitleText;
    glucagonSubText;
    glucagonKeyText;
    insulinZone;
    glucagonZone;
    pauseZone;
    muteZone;
    // Overlays (Title, Pause, End Summary)
    titleContainer;
    titleDimmer;
    titleCardGfx;
    titleStartZone;
    titleBestText;
    pauseContainer;
    pauseResumeZone;
    pauseRestartZone;
    endContainer;
    endCardGfx;
    endTitleText;
    endSubtitleText;
    endScoreVal;
    endTirVal;
    endGradeVal;
    endTakeawayText;
    endPlayAgainZone;
    // Input state
    keyInsulin = false;
    keyGlucagon = false;
    ptrInsulin = false;
    ptrGlucagon = false;
    padInsulin = false;
    padGlucagon = false;
    overrideValves = null;
    activePointers = /* @__PURE__ */ new Map();
    // Visual juice & timers
    animTime = 0;
    heartbeatPhase = 0;
    warningPipTimer = 0;
    particles = [];
    particleSpawnAccum = 0;
    eventFlashAlpha = 0;
    eventFlashColor = 3718648;
    resizeHandler;
    coarsePointer = false;
    constructor() {
      super({ key: "DashboardScene" });
    }
    preload() {
      this.load.image("dashboard_bg", "assets/backgrounds/dashboard_bg.png");
      this.load.image("organ_pancreas", "assets/sprites/organ_pancreas.png");
      this.load.image("organ_liver", "assets/sprites/organ_liver.png");
      this.load.image("organ_muscle", "assets/sprites/organ_muscle.png");
    }
    init() {
      this.screen = "title";
      this.keyInsulin = false;
      this.keyGlucagon = false;
      this.ptrInsulin = false;
      this.ptrGlucagon = false;
      this.padInsulin = false;
      this.padGlucagon = false;
      this.overrideValves = null;
      this.activePointers.clear();
      this.particles = [];
      this.animTime = 0;
      this.heartbeatPhase = 0;
      this.warningPipTimer = 0;
      this.eventFlashAlpha = 0;
    }
    create() {
      this.coarsePointer = isCoarsePointer();
      this.sim = new GlucoseSimulation();
      this.audio = new AudioManager(this.saveRecord.muted);
      loadSaveRecord().then((rec) => {
        this.saveRecord = rec;
        if (rec.muted && !this.audio.isMuted()) {
          this.audio.toggleMute();
          this.updateMuteLabel();
        }
        this.refreshTitleBestText();
      });
      this.sim.onEventChange = (ev) => {
        this.eventFlashAlpha = 0.45;
        this.eventFlashColor = ev.color;
        this.audio.playEventAlert();
      };
      this.sim.onOutcome = (outcome) => {
        this.handleGameOver(outcome);
      };
      this.bgImage = this.add.image(0, 0, "dashboard_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.panelBgGfx = this.add.graphics().setDepth(2);
      this.graphGfx = this.add.graphics().setDepth(4);
      this.organFlowGfx = this.add.graphics().setDepth(5);
      this.hudGfx = this.add.graphics().setDepth(7);
      this.edgeGlowGfx = this.add.graphics().setDepth(18);
      this.pancreasSprite = this.add.image(0, 0, "organ_pancreas").setDepth(6);
      this.liverSprite = this.add.image(0, 0, "organ_liver").setDepth(6);
      this.muscleSprite = this.add.image(0, 0, "organ_muscle").setDepth(6);
      this.createHudElements();
      this.createOverlays();
      this.setupInputs();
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
        this.audio.setValveActive(null);
      });
      this.setScreen("title");
    }
    createHudElements() {
      const fontMain = '"Chakra Petch", sans-serif';
      const fontMono = '"Space Mono", monospace';
      this.clockText = this.add.text(0, 0, "07:00 AM", {
        fontFamily: fontMono,
        fontSize: "20px",
        color: "#e2f1ff",
        fontStyle: "bold"
      }).setDepth(9);
      this.eventNameText = this.add.text(0, 0, "RESTING HOMEOSTASIS", {
        fontFamily: fontMain,
        fontSize: "15px",
        color: "#38bdf8",
        fontStyle: "bold"
      }).setDepth(9);
      this.upcomingText = this.add.text(0, 0, "NEXT: BREAKFAST in 3s", {
        fontFamily: fontMain,
        fontSize: "13px",
        color: "#94a3b8"
      }).setDepth(9);
      this.scoreLabelText = this.add.text(0, 0, "SCORE", {
        fontFamily: fontMain,
        fontSize: "11px",
        color: "#7dd3fc",
        fontStyle: "bold"
      }).setOrigin(0.5, 0).setDepth(9);
      this.scoreValText = this.add.text(0, 0, "0", {
        fontFamily: fontMono,
        fontSize: "18px",
        color: "#ffffff",
        fontStyle: "bold"
      }).setOrigin(0.5, 0).setDepth(9);
      this.tirLabelText = this.add.text(0, 0, "IN RANGE", {
        fontFamily: fontMain,
        fontSize: "11px",
        color: "#6ee7b7",
        fontStyle: "bold"
      }).setOrigin(0.5, 0).setDepth(9);
      this.tirValText = this.add.text(0, 0, "100%", {
        fontFamily: fontMono,
        fontSize: "18px",
        color: "#34d399",
        fontStyle: "bold"
      }).setOrigin(0.5, 0).setDepth(9);
      this.stabilityLabelText = this.add.text(0, 0, "STABILITY", {
        fontFamily: fontMain,
        fontSize: "11px",
        color: "#cbd5e1",
        fontStyle: "bold"
      }).setOrigin(0.5, 0).setDepth(9);
      this.stabilityValText = this.add.text(0, 0, "100%", {
        fontFamily: fontMono,
        fontSize: "16px",
        color: "#34d399",
        fontStyle: "bold"
      }).setOrigin(0.5, 0).setDepth(9);
      this.pauseIconText = this.add.text(0, 0, "II", {
        fontFamily: fontMono,
        fontSize: "16px",
        color: "#e2f1ff",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.muteIconText = this.add.text(0, 0, "SFX", {
        fontFamily: fontMono,
        fontSize: "12px",
        color: "#6ee7b7",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.graphTitleText = this.add.text(0, 0, "BLOOD GLUCOSE", {
        fontFamily: fontMain,
        fontSize: "13px",
        color: "#7dd3fc",
        fontStyle: "bold"
      }).setDepth(9);
      this.glucoseReadoutText = this.add.text(0, 0, "102", {
        fontFamily: fontMono,
        fontSize: "34px",
        color: "#34d399",
        fontStyle: "bold"
      }).setOrigin(1, 0.5).setDepth(9);
      this.glucoseUnitText = this.add.text(0, 0, "mg/dL \u2192", {
        fontFamily: fontMain,
        fontSize: "13px",
        color: "#94a3b8",
        fontStyle: "bold"
      }).setOrigin(0, 0.5).setDepth(9);
      this.zoneBadgeText = this.add.text(0, 0, "OPTIMAL", {
        fontFamily: fontMain,
        fontSize: "12px",
        color: "#10b981",
        fontStyle: "bold"
      }).setOrigin(0, 0.5).setDepth(9);
      this.bpmText = this.add.text(0, 0, "\u2665 72 BPM", {
        fontFamily: fontMono,
        fontSize: "13px",
        color: "#fb7185",
        fontStyle: "bold"
      }).setOrigin(1, 0.5).setDepth(9);
      this.feedbackBannerText = this.add.text(0, 0, "HOMEOSTASIS OPTIMAL", {
        fontFamily: fontMain,
        fontSize: "13px",
        color: "#6ee7b7",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setDepth(9);
      this.targetBandLabel = this.add.text(0, 0, "TARGET GREEN BAND (80\u2013130)", {
        fontFamily: fontMain,
        fontSize: "11px",
        color: "#34d399",
        fontStyle: "bold"
      }).setOrigin(0, 0.5).setAlpha(0.75).setDepth(6);
      const ticks = [220, 160, 130, 105, 80, 70, 40];
      this.yAxisLabels = ticks.map(
        (val) => this.add.text(0, 0, `${val}`, {
          fontFamily: fontMono,
          fontSize: "11px",
          color: val === 130 || val === 80 ? "#6ee7b7" : val === 160 || val === 70 ? "#fbbf24" : "#64748b"
        }).setOrigin(1, 0.5).setDepth(6)
      );
      this.organHeaderText = this.add.text(0, 0, "ENDOCRINE FEEDBACK LOOP", {
        fontFamily: fontMain,
        fontSize: "13px",
        color: "#7dd3fc",
        fontStyle: "bold"
      }).setDepth(9);
      const makeOrganLabel = (txt, col) => this.add.text(0, 0, txt, {
        fontFamily: fontMain,
        fontSize: "12px",
        color: col,
        fontStyle: "bold"
      }).setOrigin(0.5, 0).setDepth(9);
      const makeOrganState = () => this.add.text(0, 0, "IDLE", {
        fontFamily: fontMono,
        fontSize: "10px",
        color: "#94a3b8"
      }).setOrigin(0.5, 0).setDepth(9);
      this.pancreasLabel = makeOrganLabel("PANCREAS", "#38bdf8");
      this.pancreasStateLabel = makeOrganState();
      this.liverLabel = makeOrganLabel("LIVER", "#34d399");
      this.liverStateLabel = makeOrganState();
      this.muscleLabel = makeOrganLabel("MUSCLE", "#818cf8");
      this.muscleStateLabel = makeOrganState();
      this.glycogenTitleText = this.add.text(0, 0, "LIVER GLYCOGEN STORE", {
        fontFamily: fontMain,
        fontSize: "12px",
        color: "#6ee7b7",
        fontStyle: "bold"
      }).setDepth(9);
      this.glycogenPctText = this.add.text(0, 0, "52%", {
        fontFamily: fontMono,
        fontSize: "14px",
        color: "#ffffff",
        fontStyle: "bold"
      }).setOrigin(1, 0).setDepth(9);
      this.glycogenWarnText = this.add.text(0, 0, "LOW RESERVE!", {
        fontFamily: fontMain,
        fontSize: "11px",
        color: "#fb7185",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setDepth(10).setVisible(false);
      this.insulinTitleText = this.add.text(0, 0, "INSULIN VALVE", {
        fontFamily: fontMain,
        fontSize: "20px",
        color: "#e0f2fe",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.insulinSubText = this.add.text(0, 0, "\u2193 LOWER GLUCOSE  \u2022  + STORE GLYCOGEN", {
        fontFamily: fontMain,
        fontSize: "12px",
        color: "#7dd3fc",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.insulinKeyText = this.add.text(0, 0, this.coarsePointer ? "HOLD TO SECRETE" : "HOLD [A] / [\u2190] OR CLICK", {
        fontFamily: fontMono,
        fontSize: "11px",
        color: "#bae6fd"
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.glucagonTitleText = this.add.text(0, 0, "GLUCAGON VALVE", {
        fontFamily: fontMain,
        fontSize: "20px",
        color: "#fef3c7",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.glucagonSubText = this.add.text(0, 0, "\u2191 RAISE GLUCOSE  \u2022  \u2212 TAP GLYCOGEN", {
        fontFamily: fontMain,
        fontSize: "12px",
        color: "#fcd34d",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.glucagonKeyText = this.add.text(0, 0, this.coarsePointer ? "HOLD TO SECRETE" : "HOLD [D] / [\u2192] OR CLICK", {
        fontFamily: fontMono,
        fontSize: "11px",
        color: "#fde68a"
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.insulinZone = this.add.zone(0, 0, 100, 100).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setDepth(12);
      this.glucagonZone = this.add.zone(0, 0, 100, 100).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setDepth(12);
      this.pauseZone = this.add.zone(0, 0, 44, 44).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setDepth(12);
      this.muteZone = this.add.zone(0, 0, 44, 44).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setDepth(12);
      this.insulinZone.on("pointerdown", (ptr) => {
        this.audio.unlock();
        if (this.screen !== "playing" || this.sim.paused) return;
        this.activePointers.set(ptr.id, "insulin");
        this.syncPointerValves();
      });
      this.glucagonZone.on("pointerdown", (ptr) => {
        this.audio.unlock();
        if (this.screen !== "playing" || this.sim.paused) return;
        this.activePointers.set(ptr.id, "glucagon");
        this.syncPointerValves();
      });
      this.pauseZone.on("pointerdown", () => {
        this.audio.unlock();
        if (this.screen === "playing") {
          this.audio.playUiClick();
          this.togglePause();
        }
      });
      this.muteZone.on("pointerdown", () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.saveRecord.muted = muted;
        persistSaveRecord(this.saveRecord);
        this.updateMuteLabel();
        if (!muted) this.audio.playUiClick();
      });
    }
    createOverlays() {
      const fontMain = '"Chakra Petch", sans-serif';
      const fontMono = '"Space Mono", monospace';
      this.titleContainer = this.add.container(0, 0).setDepth(30);
      this.titleDimmer = this.add.rectangle(0, 0, 100, 100, 264468, 0.72).setOrigin(0, 0).setInteractive();
      this.titleCardGfx = this.add.graphics();
      const titleHead = this.add.text(0, 0, "GLUCOSE THERMOSTAT", {
        fontFamily: fontMain,
        fontSize: "36px",
        color: "#e0f2fe",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setName("titleHead");
      const titleSub = this.add.text(0, 0, "ENDOCRINE HOMEOSTASIS  \u2022  NEGATIVE FEEDBACK SIMULATOR", {
        fontFamily: fontMono,
        fontSize: "12px",
        color: "#34d399",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setName("titleSub");
      const tip1 = this.add.text(0, 0, "\u25CF  GREEN BAND (80\u2013130 mg/dL): Keep blood sugar steady for a full 24-hour day.", {
        fontFamily: fontMain,
        fontSize: "15px",
        color: "#d1fae5",
        align: "center"
      }).setOrigin(0.5, 0.5).setName("tip1");
      const tip2 = this.add.text(0, 0, "\u25CF  INSULIN (A / \u2190): Liver & Muscle absorb glucose and fill Glycogen stores.", {
        fontFamily: fontMain,
        fontSize: "15px",
        color: "#bae6fd",
        align: "center"
      }).setOrigin(0.5, 0.5).setName("tip2");
      const tip3 = this.add.text(0, 0, "\u25CF  GLUCAGON (D / \u2192): Breaks down Liver Glycogen to raise glucose during lows.", {
        fontFamily: fontMain,
        fontSize: "15px",
        color: "#fde68a",
        align: "center"
      }).setOrigin(0.5, 0.5).setName("tip3");
      const startBtnText = this.add.text(0, 0, "START 24-HOUR SHIFT", {
        fontFamily: fontMain,
        fontSize: "20px",
        color: "#04121d",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setName("startBtnText");
      this.titleBestText = this.add.text(0, 0, "", {
        fontFamily: fontMono,
        fontSize: "12px",
        color: "#94a3b8"
      }).setOrigin(0.5, 0.5).setName("titleBestText");
      this.titleStartZone = this.add.zone(0, 0, 280, 56).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
      this.titleStartZone.on("pointerdown", () => {
        this.audio.unlock();
        this.audio.playUiClick();
        this.startShift();
      });
      this.titleContainer.add([
        this.titleDimmer,
        this.titleCardGfx,
        titleHead,
        titleSub,
        tip1,
        tip2,
        tip3,
        startBtnText,
        this.titleBestText,
        this.titleStartZone
      ]);
      this.pauseContainer = this.add.container(0, 0).setDepth(32).setVisible(false);
      const pauseDimmer = this.add.rectangle(0, 0, 100, 100, 264468, 0.72).setOrigin(0, 0).setInteractive().setName("pauseDimmer");
      const pauseCardGfx = this.add.graphics().setName("pauseCardGfx");
      const pauseHead = this.add.text(0, 0, "SHIFT PAUSED", {
        fontFamily: fontMain,
        fontSize: "30px",
        color: "#e0f2fe",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setName("pauseHead");
      const resumeTxt = this.add.text(0, 0, "RESUME", {
        fontFamily: fontMain,
        fontSize: "18px",
        color: "#04121d",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setName("resumeTxt");
      const restartTxt = this.add.text(0, 0, "RESTART SHIFT", {
        fontFamily: fontMain,
        fontSize: "16px",
        color: "#e2f1ff",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setName("restartTxt");
      this.pauseResumeZone = this.add.zone(0, 0, 200, 48).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
      this.pauseResumeZone.on("pointerdown", () => {
        this.audio.unlock();
        this.audio.playUiClick();
        this.togglePause(false);
      });
      this.pauseRestartZone = this.add.zone(0, 0, 200, 44).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
      this.pauseRestartZone.on("pointerdown", () => {
        this.audio.unlock();
        this.audio.playUiClick();
        this.startShift();
      });
      this.pauseContainer.add([
        pauseDimmer,
        pauseCardGfx,
        pauseHead,
        resumeTxt,
        restartTxt,
        this.pauseResumeZone,
        this.pauseRestartZone
      ]);
      this.endContainer = this.add.container(0, 0).setDepth(34).setVisible(false);
      const endDimmer = this.add.rectangle(0, 0, 100, 100, 264468, 0.78).setOrigin(0, 0).setInteractive().setName("endDimmer");
      this.endCardGfx = this.add.graphics();
      this.endTitleText = this.add.text(0, 0, "24-HOUR SHIFT COMPLETE!", {
        fontFamily: fontMain,
        fontSize: "32px",
        color: "#34d399",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.endSubtitleText = this.add.text(0, 0, "Endocrine homeostasis maintained through every challenge.", {
        fontFamily: fontMain,
        fontSize: "15px",
        color: "#cbd5e1"
      }).setOrigin(0.5, 0.5);
      const endScoreLbl = this.add.text(0, 0, "FINAL SCORE", {
        fontFamily: fontMain,
        fontSize: "12px",
        color: "#7dd3fc",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setName("endScoreLbl");
      this.endScoreVal = this.add.text(0, 0, "0", {
        fontFamily: fontMono,
        fontSize: "26px",
        color: "#ffffff",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      const endTirLbl = this.add.text(0, 0, "TIME IN RANGE", {
        fontFamily: fontMain,
        fontSize: "12px",
        color: "#6ee7b7",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setName("endTirLbl");
      this.endTirVal = this.add.text(0, 0, "0%", {
        fontFamily: fontMono,
        fontSize: "26px",
        color: "#34d399",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      const endGradeLbl = this.add.text(0, 0, "CONTROL GRADE", {
        fontFamily: fontMain,
        fontSize: "12px",
        color: "#fcd34d",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setName("endGradeLbl");
      this.endGradeVal = this.add.text(0, 0, "A", {
        fontFamily: fontMono,
        fontSize: "26px",
        color: "#fbbf24",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.endTakeawayText = this.add.text(0, 0, "", {
        fontFamily: fontMain,
        fontSize: "14px",
        color: "#e2f1ff",
        align: "center",
        wordWrap: { width: 520 }
      }).setOrigin(0.5, 0.5);
      const playAgainTxt = this.add.text(0, 0, "PLAY AGAIN", {
        fontFamily: fontMain,
        fontSize: "20px",
        color: "#04121d",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setName("playAgainTxt");
      this.endPlayAgainZone = this.add.zone(0, 0, 240, 54).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
      this.endPlayAgainZone.on("pointerdown", () => {
        this.audio.unlock();
        this.audio.playUiClick();
        this.startShift();
      });
      this.endContainer.add([
        endDimmer,
        this.endCardGfx,
        this.endTitleText,
        this.endSubtitleText,
        endScoreLbl,
        this.endScoreVal,
        endTirLbl,
        this.endTirVal,
        endGradeLbl,
        this.endGradeVal,
        this.endTakeawayText,
        playAgainTxt,
        this.endPlayAgainZone
      ]);
    }
    setupInputs() {
      this.input.addPointer(1);
      this.input.on("pointerup", (ptr) => {
        if (this.activePointers.delete(ptr.id)) {
          this.syncPointerValves();
        }
      });
      this.input.on("pointerupoutside", (ptr) => {
        if (this.activePointers.delete(ptr.id)) {
          this.syncPointerValves();
        }
      });
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown", (ev) => {
        this.audio.unlock();
        const code = ev.code;
        if (code === "KeyA" || code === "ArrowLeft") {
          this.keyInsulin = true;
        } else if (code === "KeyD" || code === "ArrowRight") {
          this.keyGlucagon = true;
        } else if (code === "Space") {
          ev.preventDefault();
          if (this.screen === "title") {
            this.audio.playUiClick();
            this.startShift();
          } else if (this.screen === "playing") {
            this.audio.playUiClick();
            this.togglePause();
          } else if (this.screen === "gameover") {
            this.audio.playUiClick();
            this.startShift();
          }
        } else if (code === "Enter") {
          if (this.screen === "title" || this.screen === "gameover") {
            this.audio.playUiClick();
            this.startShift();
          }
        } else if (code === "Escape" && this.screen === "playing") {
          this.audio.playUiClick();
          this.togglePause();
        } else if (code === "KeyM") {
          const muted = this.audio.toggleMute();
          this.saveRecord.muted = muted;
          persistSaveRecord(this.saveRecord);
          this.updateMuteLabel();
        }
      });
      kb.on("keyup", (ev) => {
        const code = ev.code;
        if (code === "KeyA" || code === "ArrowLeft") {
          this.keyInsulin = false;
        } else if (code === "KeyD" || code === "ArrowRight") {
          this.keyGlucagon = false;
        }
      });
    }
    syncPointerValves() {
      let ins = false;
      let glu = false;
      for (const v of this.activePointers.values()) {
        if (v === "insulin") ins = true;
        if (v === "glucagon") glu = true;
      }
      this.ptrInsulin = ins;
      this.ptrGlucagon = glu;
    }
    pollGamepad() {
      try {
        const pads = navigator.getGamepads ? navigator.getGamepads() : [];
        let ins = false;
        let glu = false;
        for (const pad of pads) {
          if (!pad) continue;
          if (pad.buttons[4]?.pressed || pad.buttons[14]?.pressed || pad.buttons[2]?.pressed || (pad.axes[0] ?? 0) < -0.4) {
            ins = true;
          }
          if (pad.buttons[5]?.pressed || pad.buttons[15]?.pressed || pad.buttons[1]?.pressed || (pad.axes[0] ?? 0) > 0.4) {
            glu = true;
          }
        }
        this.padInsulin = ins;
        this.padGlucagon = glu;
      } catch {
      }
    }
    setValveOverride(insulin, glucagon) {
      this.overrideValves = { insulin, glucagon };
    }
    startShift() {
      this.sim.reset();
      this.particles = [];
      this.activePointers.clear();
      this.ptrInsulin = false;
      this.ptrGlucagon = false;
      this.overrideValves = null;
      this.eventFlashAlpha = 0;
      this.setScreen("playing");
    }
    togglePause(forceState) {
      if (this.screen !== "playing") return;
      this.sim.paused = forceState !== void 0 ? forceState : !this.sim.paused;
      this.pauseContainer.setVisible(this.sim.paused);
      if (this.sim.paused) {
        this.audio.setValveActive(null);
        this.activePointers.clear();
        this.ptrInsulin = false;
        this.ptrGlucagon = false;
      }
      this.pauseIconText.setText(this.sim.paused ? "\u25B6" : "II");
    }
    setScreen(next) {
      this.screen = next;
      this.titleContainer.setVisible(next === "title");
      this.pauseContainer.setVisible(false);
      this.endContainer.setVisible(next === "gameover");
      if (next !== "playing") {
        this.audio.setValveActive(null);
      }
      this.pauseIconText.setText("II");
    }
    handleGameOver(outcome) {
      const snap = this.sim.getSnapshot();
      this.audio.playEndFanfare(outcome === "victory");
      let changed = false;
      if (snap.score > this.saveRecord.bestScore) {
        this.saveRecord.bestScore = snap.score;
        changed = true;
      }
      if (outcome === "victory" && snap.timeInRangePct > this.saveRecord.bestTimeInRange) {
        this.saveRecord.bestTimeInRange = snap.timeInRangePct;
        changed = true;
      }
      if (changed) {
        persistSaveRecord(this.saveRecord);
        this.refreshTitleBestText();
      }
      let grade = "D";
      if (outcome === "victory") {
        if (snap.timeInRangePct >= 90) grade = "S";
        else if (snap.timeInRangePct >= 80) grade = "A";
        else if (snap.timeInRangePct >= 65) grade = "B";
        else grade = "C";
      }
      if (outcome === "victory") {
        this.endTitleText.setText("24-HOUR SHIFT COMPLETE!").setColor("#34d399");
        this.endSubtitleText.setText("Homeostasis maintained across meals, exercise, stress & overnight fasting.");
        this.endTakeawayText.setText(
          "Negative Feedback Mastery: Insulin stored meal glucose as liver glycogen, and Glucagon mobilized that glycogen to fuel soccer practice and overnight fasting."
        );
      } else {
        const reason = snap.glucose < CAUTION_LOW ? "Severe Hypoglycemia (< 70 mg/dL)" : "Severe Hyperglycemia (> 160 mg/dL)";
        this.endTitleText.setText("GLYCEMIC IMBALANCE").setColor("#fb7185");
        this.endSubtitleText.setText(`${reason} persisted too long at ${snap.clockLabel}.`);
        this.endTakeawayText.setText(
          snap.glucose < CAUTION_LOW ? "Tip: Store extra Glycogen during meals with Insulin so Glucagon can lift blood sugar during exercise and overnight fasting." : "Tip: Pulse Insulin early when breakfast or stress spikes begin \u2014 hormone momentum keeps lowering glucose after you release!"
        );
      }
      this.endScoreVal.setText(`${snap.score}`);
      this.endTirVal.setText(`${snap.timeInRangePct}%`);
      this.endGradeVal.setText(grade);
      this.setScreen("gameover");
      this.layoutEndOverlay();
    }
    refreshTitleBestText() {
      if (!this.titleBestText) return;
      if (this.saveRecord.bestScore > 0) {
        this.titleBestText.setText(`BEST SCORE: ${this.saveRecord.bestScore}   \u2022   BEST IN-RANGE: ${this.saveRecord.bestTimeInRange}%`);
      } else {
        this.titleBestText.setText("");
      }
    }
    updateMuteLabel() {
      const muted = this.audio.isMuted();
      this.muteIconText.setText(muted ? "MUTE" : "SFX");
      this.muteIconText.setColor(muted ? "#94a3b8" : "#6ee7b7");
    }
    computeLayout(w, h) {
      const compact = h < 500 || w < 860;
      const pad = Math.round(import_phaser.default.Math.Clamp(Math.min(w, h) * 0.02, 8, 18));
      const gap = compact ? 8 : 12;
      const topBarH = compact ? 52 : 66;
      const bottomBarH = compact ? 74 : 96;
      const topBar = { x: pad, y: pad, w: w - pad * 2, h: topBarH };
      const timeline = {
        x: topBar.x + 12,
        y: topBar.y + topBar.h - (compact ? 14 : 16),
        w: Math.max(140, topBar.w * (compact ? 0.44 : 0.48)),
        h: compact ? 8 : 10
      };
      const btnW = compact ? 44 : 46;
      const btnH = compact ? 38 : 42;
      const muteBtn = {
        x: topBar.x + topBar.w - btnW - 6,
        y: topBar.y + (topBar.h - btnH) * 0.5,
        w: btnW,
        h: btnH
      };
      const pauseBtn = {
        x: muteBtn.x - btnW - 6,
        y: muteBtn.y,
        w: btnW,
        h: btnH
      };
      const midY = topBar.y + topBar.h + gap;
      const midH = Math.max(140, h - midY - bottomBarH - gap - pad);
      const graphW = Math.round((w - pad * 2 - gap) * (compact ? 0.62 : 0.64));
      const organW = w - pad * 2 - gap - graphW;
      const graphPanel = { x: pad, y: midY, w: graphW, h: midH };
      const graphHeaderH = compact ? 38 : 50;
      const graphFooterH = compact ? 24 : 30;
      const yAxisW = compact ? 34 : 40;
      const graphInner = {
        x: graphPanel.x + yAxisW,
        y: graphPanel.y + graphHeaderH,
        w: Math.max(80, graphPanel.w - yAxisW - 14),
        h: Math.max(70, graphPanel.h - graphHeaderH - graphFooterH)
      };
      const organPanel = { x: graphPanel.x + graphPanel.w + gap, y: midY, w: organW, h: midH };
      const glycogenH = compact ? 46 : 60;
      const glycogenBox = {
        x: organPanel.x + 10,
        y: organPanel.y + organPanel.h - glycogenH - 8,
        w: organPanel.w - 20,
        h: glycogenH
      };
      const diagTop = organPanel.y + (compact ? 24 : 34);
      const diagBot = glycogenBox.y - 8;
      const diagH = Math.max(70, diagBot - diagTop);
      const diagCx = organPanel.x + organPanel.w * 0.5;
      const pancreasPos = { x: diagCx, y: diagTop + diagH * 0.24 };
      const liverPos = { x: organPanel.x + organPanel.w * 0.27, y: diagTop + diagH * 0.72 };
      const musclePos = { x: organPanel.x + organPanel.w * 0.73, y: diagTop + diagH * 0.72 };
      const targetOrganPx = import_phaser.default.Math.Clamp(Math.min(organPanel.w * 0.26, diagH * 0.38), 36, 76);
      const organScale = targetOrganPx / 256;
      const botY = midY + midH + gap;
      const valveW = Math.round((w - pad * 2 - gap) * 0.5);
      const insulinBtn = { x: pad, y: botY, w: valveW, h: bottomBarH };
      const glucagonBtn = { x: pad + valveW + gap, y: botY, w: w - pad * 2 - gap - valveW, h: bottomBarH };
      return {
        w,
        h,
        pad,
        gap,
        compact,
        topBar,
        timeline,
        graphPanel,
        graphInner,
        organPanel,
        glycogenBox,
        insulinBtn,
        glucagonBtn,
        pauseBtn,
        muteBtn,
        pancreasPos,
        liverPos,
        musclePos,
        organScale
      };
    }
    applyLayout(w, h) {
      this.layout = this.computeLayout(w, h);
      const L = this.layout;
      this.bgImage.setPosition(w * 0.5, h * 0.5);
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setScale(bgScale);
      this.clockText.setFontSize(L.compact ? "16px" : "20px").setPosition(L.topBar.x + 12, L.topBar.y + (L.compact ? 6 : 8));
      this.eventNameText.setFontSize(L.compact ? "13px" : "15px").setPosition(L.topBar.x + (L.compact ? 104 : 126), L.topBar.y + (L.compact ? 8 : 10));
      this.upcomingText.setFontSize(L.compact ? "11px" : "12px").setPosition(L.timeline.x + L.timeline.w + 10, L.topBar.y + (L.compact ? 8 : 10)).setVisible(!L.compact || L.w >= 720);
      const statsRight = L.pauseBtn.x - (L.compact ? 10 : 18);
      const statStep = L.compact ? 68 : 92;
      const statY = L.topBar.y + (L.compact ? 6 : 10);
      this.stabilityLabelText.setPosition(statsRight - statStep * 0.5, statY).setFontSize(L.compact ? "10px" : "11px");
      this.stabilityValText.setPosition(statsRight - statStep * 0.5, statY + (L.compact ? 14 : 16)).setFontSize(L.compact ? "14px" : "17px");
      this.tirLabelText.setPosition(statsRight - statStep * 1.5, statY).setFontSize(L.compact ? "10px" : "11px");
      this.tirValText.setPosition(statsRight - statStep * 1.5, statY + (L.compact ? 14 : 16)).setFontSize(L.compact ? "14px" : "18px");
      this.scoreLabelText.setPosition(statsRight - statStep * 2.5, statY).setFontSize(L.compact ? "10px" : "11px");
      this.scoreValText.setPosition(statsRight - statStep * 2.5, statY + (L.compact ? 14 : 16)).setFontSize(L.compact ? "14px" : "18px");
      this.pauseZone.setPosition(L.pauseBtn.x, L.pauseBtn.y).setSize(L.pauseBtn.w, L.pauseBtn.h);
      this.pauseIconText.setPosition(L.pauseBtn.x + L.pauseBtn.w * 0.5, L.pauseBtn.y + L.pauseBtn.h * 0.5);
      this.muteZone.setPosition(L.muteBtn.x, L.muteBtn.y).setSize(L.muteBtn.w, L.muteBtn.h);
      this.muteIconText.setPosition(L.muteBtn.x + L.muteBtn.w * 0.5, L.muteBtn.y + L.muteBtn.h * 0.5);
      this.updateMuteLabel();
      this.graphTitleText.setFontSize(L.compact ? "11px" : "13px").setPosition(L.graphPanel.x + 12, L.graphPanel.y + (L.compact ? 8 : 11));
      const headerMidY = L.graphPanel.y + (L.compact ? 19 : 25);
      this.bpmText.setFontSize(L.compact ? "11px" : "13px").setPosition(L.graphPanel.x + L.graphPanel.w - 12, headerMidY);
      const readoutX = L.graphPanel.x + L.graphPanel.w - (L.compact ? 146 : 196);
      this.glucoseReadoutText.setFontSize(L.compact ? "24px" : "32px").setPosition(readoutX, headerMidY);
      this.glucoseUnitText.setFontSize(L.compact ? "11px" : "13px").setPosition(readoutX + 4, headerMidY + (L.compact ? 2 : 3));
      this.zoneBadgeText.setFontSize(L.compact ? "10px" : "12px").setPosition(L.graphPanel.x + (L.compact ? 116 : 148), L.graphPanel.y + (L.compact ? 15 : 19));
      this.feedbackBannerText.setFontSize(L.compact ? "11px" : "13px").setPosition(L.graphPanel.x + L.graphPanel.w * 0.5, L.graphPanel.y + L.graphPanel.h - (L.compact ? 12 : 15));
      const ticks = [220, 160, 130, 105, 80, 70, 40];
      ticks.forEach((val, i) => {
        const y = this.glucoseToY(val);
        this.yAxisLabels[i].setPosition(L.graphInner.x - 6, y).setFontSize(L.compact ? "10px" : "11px");
      });
      const bandMidY = (this.glucoseToY(TARGET_HIGH) + this.glucoseToY(TARGET_LOW)) * 0.5;
      this.targetBandLabel.setPosition(L.graphInner.x + 8, bandMidY).setFontSize(L.compact ? "10px" : "11px");
      this.organHeaderText.setFontSize(L.compact ? "11px" : "13px").setPosition(L.organPanel.x + 12, L.organPanel.y + (L.compact ? 7 : 11));
      const labelOffset = Math.round(128 * L.organScale) + 2;
      this.pancreasSprite.setPosition(L.pancreasPos.x, L.pancreasPos.y).setScale(L.organScale);
      this.pancreasLabel.setPosition(L.pancreasPos.x, L.pancreasPos.y + labelOffset).setFontSize(L.compact ? "10px" : "12px");
      this.pancreasStateLabel.setPosition(L.pancreasPos.x, L.pancreasPos.y + labelOffset + (L.compact ? 12 : 14));
      this.liverSprite.setPosition(L.liverPos.x, L.liverPos.y).setScale(L.organScale);
      this.liverLabel.setPosition(L.liverPos.x, L.liverPos.y + labelOffset).setFontSize(L.compact ? "10px" : "12px");
      this.liverStateLabel.setPosition(L.liverPos.x, L.liverPos.y + labelOffset + (L.compact ? 12 : 14));
      this.muscleSprite.setPosition(L.musclePos.x, L.musclePos.y).setScale(L.organScale);
      this.muscleLabel.setPosition(L.musclePos.x, L.musclePos.y + labelOffset).setFontSize(L.compact ? "10px" : "12px");
      this.muscleStateLabel.setPosition(L.musclePos.x, L.musclePos.y + labelOffset + (L.compact ? 12 : 14));
      this.glycogenTitleText.setFontSize(L.compact ? "10px" : "12px").setPosition(L.glycogenBox.x + 8, L.glycogenBox.y + 5);
      this.glycogenPctText.setFontSize(L.compact ? "12px" : "14px").setPosition(L.glycogenBox.x + L.glycogenBox.w - 8, L.glycogenBox.y + 4);
      this.glycogenWarnText.setPosition(L.glycogenBox.x + L.glycogenBox.w * 0.5, L.glycogenBox.y + L.glycogenBox.h - (L.compact ? 14 : 18));
      this.insulinZone.setPosition(L.insulinBtn.x, L.insulinBtn.y).setSize(L.insulinBtn.w, L.insulinBtn.h);
      this.insulinTitleText.setFontSize(L.compact ? "16px" : "20px").setPosition(L.insulinBtn.x + L.insulinBtn.w * 0.5, L.insulinBtn.y + L.insulinBtn.h * 0.28);
      this.insulinSubText.setFontSize(L.compact ? "10px" : "12px").setPosition(L.insulinBtn.x + L.insulinBtn.w * 0.5, L.insulinBtn.y + L.insulinBtn.h * 0.55);
      this.insulinKeyText.setFontSize(L.compact ? "10px" : "11px").setPosition(L.insulinBtn.x + L.insulinBtn.w * 0.5, L.insulinBtn.y + L.insulinBtn.h * 0.8);
      this.glucagonZone.setPosition(L.glucagonBtn.x, L.glucagonBtn.y).setSize(L.glucagonBtn.w, L.glucagonBtn.h);
      this.glucagonTitleText.setFontSize(L.compact ? "16px" : "20px").setPosition(L.glucagonBtn.x + L.glucagonBtn.w * 0.5, L.glucagonBtn.y + L.glucagonBtn.h * 0.28);
      this.glucagonSubText.setFontSize(L.compact ? "10px" : "12px").setPosition(L.glucagonBtn.x + L.glucagonBtn.w * 0.5, L.glucagonBtn.y + L.glucagonBtn.h * 0.55);
      this.glucagonKeyText.setFontSize(L.compact ? "10px" : "11px").setPosition(L.glucagonBtn.x + L.glucagonBtn.w * 0.5, L.glucagonBtn.y + L.glucagonBtn.h * 0.8);
      this.drawStaticPanels();
      this.layoutTitleOverlay();
      this.layoutPauseOverlay();
      this.layoutEndOverlay();
    }
    drawStaticPanels() {
      const g = this.panelBgGfx;
      const L = this.layout;
      g.clear();
      const drawCard = (box, borderCol = 1981023, fillAlpha = 0.78) => {
        g.fillStyle(463652, fillAlpha);
        g.fillRoundedRect(box.x, box.y, box.w, box.h, 10);
        g.lineStyle(1.5, borderCol, 0.85);
        g.strokeRoundedRect(box.x, box.y, box.w, box.h, 10);
      };
      drawCard(L.topBar, 1981023, 0.84);
      drawCard(L.graphPanel, 1981023, 0.82);
      drawCard(L.organPanel, 1981023, 0.82);
      g.fillStyle(331806, 0.85);
      g.fillRoundedRect(L.glycogenBox.x, L.glycogenBox.y, L.glycogenBox.w, L.glycogenBox.h, 8);
      g.lineStyle(1, 1982554, 0.9);
      g.strokeRoundedRect(L.glycogenBox.x, L.glycogenBox.y, L.glycogenBox.w, L.glycogenBox.h, 8);
    }
    layoutTitleOverlay() {
      const L = this.layout;
      this.titleDimmer.setSize(L.w, L.h);
      const cardW = Math.min(L.w - 32, L.compact ? 640 : 680);
      const cardH = Math.min(L.h - 24, L.compact ? 320 : 390);
      const cx = L.w * 0.5;
      const cy = L.h * 0.5;
      const cardX = cx - cardW * 0.5;
      const cardY = cy - cardH * 0.5;
      const g = this.titleCardGfx;
      g.clear();
      g.fillStyle(464166, 0.94);
      g.fillRoundedRect(cardX, cardY, cardW, cardH, 16);
      g.lineStyle(2, 3718648, 0.85);
      g.strokeRoundedRect(cardX, cardY, cardW, cardH, 16);
      const btnW = Math.min(290, cardW - 60);
      const btnH = L.compact ? 46 : 54;
      const btnY = cardY + cardH - (L.compact ? 48 : 60);
      g.fillStyle(3462041, 1);
      g.fillRoundedRect(cx - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 10);
      g.lineStyle(2, 11006928, 0.9);
      g.strokeRoundedRect(cx - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 10);
      const head = this.titleContainer.getByName("titleHead");
      const sub = this.titleContainer.getByName("titleSub");
      const tip1 = this.titleContainer.getByName("tip1");
      const tip2 = this.titleContainer.getByName("tip2");
      const tip3 = this.titleContainer.getByName("tip3");
      const startTxt = this.titleContainer.getByName("startBtnText");
      head.setFontSize(L.compact ? "26px" : "36px").setPosition(cx, cardY + (L.compact ? 34 : 46));
      sub.setFontSize(L.compact ? "10px" : "12px").setPosition(cx, cardY + (L.compact ? 60 : 78));
      const tipSize = L.compact ? "12px" : "15px";
      const tipStart = cardY + (L.compact ? 98 : 132);
      const tipStep = L.compact ? 34 : 42;
      const wrapW = cardW - 44;
      tip1.setFontSize(tipSize).setWordWrapWidth(wrapW).setPosition(cx, tipStart);
      tip2.setFontSize(tipSize).setWordWrapWidth(wrapW).setPosition(cx, tipStart + tipStep);
      tip3.setFontSize(tipSize).setWordWrapWidth(wrapW).setPosition(cx, tipStart + tipStep * 2);
      startTxt.setFontSize(L.compact ? "17px" : "20px").setPosition(cx, btnY);
      this.titleStartZone.setPosition(cx, btnY).setSize(btnW, btnH);
      this.titleBestText.setPosition(cx, btnY + (L.compact ? 32 : 38));
      this.refreshTitleBestText();
    }
    layoutPauseOverlay() {
      const L = this.layout;
      const dimmer = this.pauseContainer.getByName("pauseDimmer");
      const gfx = this.pauseContainer.getByName("pauseCardGfx");
      const head = this.pauseContainer.getByName("pauseHead");
      const resumeTxt = this.pauseContainer.getByName("resumeTxt");
      const restartTxt = this.pauseContainer.getByName("restartTxt");
      dimmer.setSize(L.w, L.h);
      const cx = L.w * 0.5;
      const cy = L.h * 0.5;
      const cw = 320;
      const ch = 220;
      gfx.clear();
      gfx.fillStyle(464166, 0.95);
      gfx.fillRoundedRect(cx - cw * 0.5, cy - ch * 0.5, cw, ch, 14);
      gfx.lineStyle(2, 3718648, 0.85);
      gfx.strokeRoundedRect(cx - cw * 0.5, cy - ch * 0.5, cw, ch, 14);
      gfx.fillStyle(3462041, 1);
      gfx.fillRoundedRect(cx - 105, cy - 10, 210, 46, 8);
      gfx.fillStyle(1976635, 1);
      gfx.fillRoundedRect(cx - 105, cy + 48, 210, 42, 8);
      gfx.lineStyle(1.5, 4674921, 1);
      gfx.strokeRoundedRect(cx - 105, cy + 48, 210, 42, 8);
      head.setPosition(cx, cy - 58);
      resumeTxt.setPosition(cx, cy + 13);
      this.pauseResumeZone.setPosition(cx, cy + 13).setSize(210, 46);
      restartTxt.setPosition(cx, cy + 69);
      this.pauseRestartZone.setPosition(cx, cy + 69).setSize(210, 42);
    }
    layoutEndOverlay() {
      const L = this.layout;
      const dimmer = this.endContainer.getByName("endDimmer");
      dimmer.setSize(L.w, L.h);
      const cardW = Math.min(L.w - 32, 620);
      const cardH = Math.min(L.h - 24, L.compact ? 310 : 370);
      const cx = L.w * 0.5;
      const cy = L.h * 0.5;
      const cardX = cx - cardW * 0.5;
      const cardY = cy - cardH * 0.5;
      const borderCol = this.sim?.outcome === "victory" ? 3462041 : 16478597;
      const g = this.endCardGfx;
      g.clear();
      g.fillStyle(464166, 0.96);
      g.fillRoundedRect(cardX, cardY, cardW, cardH, 16);
      g.lineStyle(2, borderCol, 0.9);
      g.strokeRoundedRect(cardX, cardY, cardW, cardH, 16);
      const statY = cardY + (L.compact ? 88 : 108);
      const statH = L.compact ? 64 : 76;
      const boxW = (cardW - 60) / 3;
      for (let i = 0; i < 3; i++) {
        const bx = cardX + 20 + i * (boxW + 10);
        g.fillStyle(860472, 0.9);
        g.fillRoundedRect(bx, statY, boxW, statH, 10);
        g.lineStyle(1, 1981023, 1);
        g.strokeRoundedRect(bx, statY, boxW, statH, 10);
      }
      const btnW = 240;
      const btnH = L.compact ? 44 : 52;
      const btnY = cardY + cardH - (L.compact ? 38 : 46);
      g.fillStyle(3718648, 1);
      g.fillRoundedRect(cx - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 10);
      g.lineStyle(2, 12248829, 0.9);
      g.strokeRoundedRect(cx - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 10);
      this.endTitleText.setFontSize(L.compact ? "24px" : "32px").setPosition(cx, cardY + (L.compact ? 30 : 40));
      this.endSubtitleText.setFontSize(L.compact ? "12px" : "15px").setWordWrapWidth(cardW - 40).setPosition(cx, cardY + (L.compact ? 58 : 74));
      const scoreLbl = this.endContainer.getByName("endScoreLbl");
      const tirLbl = this.endContainer.getByName("endTirLbl");
      const gradeLbl = this.endContainer.getByName("endGradeLbl");
      const playAgainTxt = this.endContainer.getByName("playAgainTxt");
      const c0 = cardX + 20 + boxW * 0.5;
      const c1 = c0 + boxW + 10;
      const c2 = c1 + boxW + 10;
      scoreLbl.setPosition(c0, statY + 18);
      this.endScoreVal.setFontSize(L.compact ? "22px" : "26px").setPosition(c0, statY + statH * 0.65);
      tirLbl.setPosition(c1, statY + 18);
      this.endTirVal.setFontSize(L.compact ? "22px" : "26px").setPosition(c1, statY + statH * 0.65);
      gradeLbl.setPosition(c2, statY + 18);
      this.endGradeVal.setFontSize(L.compact ? "22px" : "26px").setPosition(c2, statY + statH * 0.65);
      this.endTakeawayText.setFontSize(L.compact ? "12px" : "14px").setWordWrapWidth(cardW - 48).setPosition(cx, statY + statH + (L.compact ? 40 : 54));
      playAgainTxt.setPosition(cx, btnY);
      this.endPlayAgainZone.setPosition(cx, btnY).setSize(btnW, btnH);
    }
    glucoseToY(g) {
      const inner = this.layout.graphInner;
      const norm = import_phaser.default.Math.Clamp((g - GLUCOSE_MIN) / (GLUCOSE_MAX - GLUCOSE_MIN), 0, 1);
      return inner.y + inner.h * (1 - norm);
    }
    zoneColorHex(zone) {
      switch (zone) {
        case "optimal":
          return "#34d399";
        case "hypo_caution":
        case "hyper_caution":
          return "#fbbf24";
        case "hypo_danger":
        case "hyper_danger":
          return "#fb7185";
      }
    }
    zoneColorInt(zone) {
      switch (zone) {
        case "optimal":
          return 3462041;
        case "hypo_caution":
        case "hyper_caution":
          return 16498468;
        case "hypo_danger":
        case "hyper_danger":
          return 16478597;
      }
    }
    zoneLabel(zone) {
      switch (zone) {
        case "optimal":
          return "OPTIMAL";
        case "hypo_caution":
          return "LOW CAUTION";
        case "hyper_caution":
          return "HIGH CAUTION";
        case "hypo_danger":
          return "HYPOGLYCEMIA!";
        case "hyper_danger":
          return "HYPERGLYCEMIA!";
      }
    }
    stepDeterministic(seconds) {
      const dt = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / dt));
      for (let i = 0; i < steps; i++) {
        this.advanceFrame(dt);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.advanceFrame(dt);
    }
    advanceFrame(dt) {
      this.animTime += dt;
      this.pollGamepad();
      const isPlaying = this.screen === "playing" && !this.sim.paused;
      if (isPlaying) {
        const insOpen = this.overrideValves ? this.overrideValves.insulin : this.keyInsulin || this.ptrInsulin || this.padInsulin;
        const gluOpen = this.overrideValves ? this.overrideValves.glucagon : this.keyGlucagon || this.ptrGlucagon || this.padGlucagon;
        this.sim.insulinValveOpen = insOpen;
        this.sim.glucagonValveOpen = gluOpen;
        if (insOpen && !gluOpen) this.audio.setValveActive("insulin");
        else if (gluOpen && !insOpen) this.audio.setValveActive("glucagon");
        else if (insOpen && gluOpen) this.audio.setValveActive("insulin");
        else this.audio.setValveActive(null);
      } else {
        this.sim.insulinValveOpen = false;
        this.sim.glucagonValveOpen = false;
      }
      this.sim.step(dt, this.screen === "playing");
      const snap = this.sim.getSnapshot();
      const bps = snap.heartBpm / 60;
      const prevBeat = Math.floor(this.heartbeatPhase);
      this.heartbeatPhase += dt * bps;
      const currBeat = Math.floor(this.heartbeatPhase);
      if (isPlaying && currBeat > prevBeat) {
        const intensity = snap.zone === "optimal" ? 0.15 : snap.zone.includes("danger") ? 1 : 0.55;
        if (snap.zone !== "optimal" || snap.activeEvent.muscleDemand > 0.5) {
          this.audio.playHeartbeat(intensity);
        }
      }
      if (isPlaying && snap.zone !== "optimal") {
        this.warningPipTimer += dt;
        const interval = snap.zone.includes("danger") ? 0.55 : 1.35;
        if (this.warningPipTimer >= interval) {
          this.warningPipTimer = 0;
          this.audio.playWarningPip(snap.zone.includes("danger"));
        }
      } else {
        this.warningPipTimer = 0;
      }
      if (this.eventFlashAlpha > 0) {
        this.eventFlashAlpha = Math.max(0, this.eventFlashAlpha - dt * 0.9);
      }
      this.updateFlowParticles(dt, snap);
      this.renderGraph(snap);
      this.renderOrganNetwork(snap);
      this.renderHudAndValves(snap);
      this.renderEdgeGlows(snap);
    }
    updateFlowParticles(dt, snap) {
      this.particleSpawnAccum += dt;
      if (this.particleSpawnAccum >= 0.08) {
        this.particleSpawnAccum = 0;
        if (snap.insulinLevel > 0.12 && this.particles.length < 48) {
          this.particles.push({
            t: 0,
            speed: 0.7 + snap.insulinLevel * 0.85,
            path: Math.random() < 0.55 ? "pancreas_liver" : "pancreas_muscle",
            color: 3718648,
            size: 3.5
          });
        }
        if (snap.glucagonLevel > 0.12 && snap.glycogen > 2 && this.particles.length < 48) {
          this.particles.push({
            t: 0,
            speed: 0.7 + snap.glucagonLevel * 0.85,
            path: "pancreas_liver",
            color: 16498468,
            size: 3.5
          });
          this.particles.push({
            t: 0,
            speed: 0.65 + snap.glucagonLevel * 0.75,
            path: "liver_blood",
            color: 3462041,
            size: 3
          });
        }
        if (snap.activeEvent.muscleDemand > 0.4 && this.particles.length < 48) {
          this.particles.push({
            t: 0,
            speed: 0.95,
            path: "blood_muscle",
            color: 8490232,
            size: 3
          });
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        this.particles[i].t += this.particles[i].speed * dt;
        if (this.particles[i].t >= 1) {
          this.particles.splice(i, 1);
        }
      }
    }
    renderGraph(snap) {
      const g = this.graphGfx;
      const L = this.layout;
      const inner = L.graphInner;
      g.clear();
      const y220 = this.glucoseToY(220);
      const y160 = this.glucoseToY(CAUTION_HIGH);
      const y130 = this.glucoseToY(TARGET_HIGH);
      const y80 = this.glucoseToY(TARGET_LOW);
      const y70 = this.glucoseToY(CAUTION_LOW);
      const y40 = this.glucoseToY(40);
      g.fillStyle(16007006, 0.13);
      g.fillRect(inner.x, y220, inner.w, y160 - y220);
      g.fillRect(inner.x, y70, inner.w, y40 - y70);
      g.fillStyle(16096779, 0.1);
      g.fillRect(inner.x, y160, inner.w, y130 - y160);
      g.fillRect(inner.x, y80, inner.w, y70 - y80);
      g.fillStyle(1096065, 0.17);
      g.fillRect(inner.x, y130, inner.w, y80 - y130);
      g.lineStyle(1, 1981023, 0.35);
      const cols = 8;
      for (let c = 0; c <= cols; c++) {
        const gx = inner.x + inner.w * c / cols;
        g.lineBetween(gx, inner.y, gx, inner.y + inner.h);
      }
      g.lineStyle(1, 16007006, 0.45);
      g.lineBetween(inner.x, y160, inner.x + inner.w, y160);
      g.lineBetween(inner.x, y70, inner.x + inner.w, y70);
      g.lineStyle(1.5, 3462041, 0.7);
      g.lineBetween(inner.x, y130, inner.x + inner.w, y130);
      g.lineBetween(inner.x, y80, inner.x + inner.w, y80);
      const y105 = this.glucoseToY(105);
      g.lineStyle(1, 3462041, 0.25);
      g.lineBetween(inner.x, y105, inner.x + inner.w, y105);
      g.lineStyle(1, 2508909, 0.8);
      g.strokeRect(inner.x, inner.y, inner.w, inner.h);
      const hist = this.sim.history;
      if (hist.length >= 2) {
        const windowSec = 24;
        const latestT = hist[hist.length - 1].timeSec;
        const startT = latestT - windowSec;
        const pts = [];
        for (const s of hist) {
          const u = (s.timeSec - startT) / windowSec;
          if (u < 0) continue;
          pts.push({
            x: inner.x + u * inner.w,
            y: this.glucoseToY(s.glucose),
            color: this.zoneColorInt(s.zone)
          });
        }
        if (pts.length >= 2) {
          for (let i = 1; i < pts.length; i++) {
            g.lineStyle(6, pts[i].color, 0.22);
            g.lineBetween(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y);
          }
          for (let i = 1; i < pts.length; i++) {
            g.lineStyle(2.5, pts[i].color, 0.98);
            g.lineBetween(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y);
          }
          const head = pts[pts.length - 1];
          const pulse = 1 + Math.sin(this.animTime * 7) * 0.25;
          g.fillStyle(head.color, 0.28);
          g.fillCircle(head.x, head.y, 11 * pulse);
          g.fillStyle(16777215, 1);
          g.fillCircle(head.x, head.y, 4.2);
          g.lineStyle(1, head.color, 0.35);
          g.lineBetween(head.x, inner.y, head.x, inner.y + inner.h);
        }
      }
      const beatFrac = this.heartbeatPhase % 1;
      const ecgW = L.compact ? 38 : 48;
      const ecgX = this.bpmText.x - this.bpmText.width - ecgW - 8;
      const ecgY = this.bpmText.y;
      const ecgCol = snap.zone === "optimal" ? 3462041 : snap.zone.includes("danger") ? 16478597 : 16498468;
      g.lineStyle(1.6, ecgCol, 0.9);
      g.beginPath();
      for (let i = 0; i <= 16; i++) {
        const f = i / 16;
        const px = ecgX + f * ecgW;
        const d = (f - beatFrac + 1) % 1;
        let py = ecgY;
        if (d < 0.08) py = ecgY - Math.sin(d / 0.08 * Math.PI) * 9;
        else if (d < 0.14) py = ecgY + Math.sin((d - 0.08) / 0.06 * Math.PI) * 4;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokePath();
      const roundedG = Math.round(snap.glucose);
      const zHex = this.zoneColorHex(snap.zone);
      this.glucoseReadoutText.setText(`${roundedG}`).setColor(zHex);
      let arrow = "\u2192";
      if (snap.glucoseVelocity > 4.5) arrow = "\u2191";
      else if (snap.glucoseVelocity > 1.5) arrow = "\u2197";
      else if (snap.glucoseVelocity < -4.5) arrow = "\u2193";
      else if (snap.glucoseVelocity < -1.5) arrow = "\u2198";
      this.glucoseUnitText.setText(`mg/dL ${arrow}`).setColor(zHex);
      this.zoneBadgeText.setText(this.zoneLabel(snap.zone)).setColor(zHex);
      this.bpmText.setText(`\u2665 ${snap.heartBpm} BPM`).setColor(snap.zone.includes("danger") ? "#fb7185" : "#94a3b8");
      this.feedbackBannerText.setText(snap.feedbackBanner).setColor(snap.zone.includes("danger") ? "#fda4af" : snap.insulinLevel > 0.25 ? "#7dd3fc" : snap.glucagonLevel > 0.25 ? "#fde68a" : "#6ee7b7");
    }
    renderOrganNetwork(snap) {
      const g = this.organFlowGfx;
      const L = this.layout;
      g.clear();
      const p = L.pancreasPos;
      const l = L.liverPos;
      const m = L.musclePos;
      const insActive = snap.insulinLevel > 0.1;
      const gluActive = snap.glucagonLevel > 0.1 && snap.glycogen > 2;
      const musActive = snap.activeEvent.muscleDemand > 0.4 || insActive;
      const pLeftX = p.x - Math.round(95 * L.organScale);
      const pRightX = p.x + Math.round(95 * L.organScale);
      const pFlankY = p.y + Math.round(45 * L.organScale);
      g.lineStyle(3, gluActive ? 16498468 : insActive ? 3718648 : 1981023, gluActive || insActive ? 0.75 : 0.5);
      g.lineBetween(pLeftX, pFlankY, l.x + 8, l.y - 16);
      g.lineStyle(3, insActive ? 3718648 : 1981023, insActive ? 0.75 : 0.45);
      g.lineBetween(pRightX, pFlankY, m.x - 8, m.y - 16);
      g.lineStyle(2, musActive ? 3462041 : 1981023, musActive ? 0.55 : 0.35);
      g.lineBetween(l.x + 18, l.y, m.x - 18, m.y);
      const pulse = 1 + Math.sin(this.animTime * 5.5) * 0.12;
      const baseR = Math.round(115 * L.organScale);
      if (insActive || gluActive) {
        const col = snap.insulinLevel >= snap.glucagonLevel ? 3718648 : 16498468;
        const strength = Math.max(snap.insulinLevel, snap.glucagonLevel);
        g.fillStyle(col, 0.14 + strength * 0.24);
        g.fillCircle(p.x, p.y, baseR * (1.1 + strength * 0.22) * pulse);
        this.pancreasSprite.setScale(L.organScale * (1 + strength * 0.08 * pulse));
      } else {
        this.pancreasSprite.setScale(L.organScale);
      }
      const liverActivity = Math.max(snap.insulinLevel, snap.glucagonLevel);
      if (liverActivity > 0.1) {
        const col = snap.insulinLevel >= snap.glucagonLevel ? 3462041 : 16498468;
        g.fillStyle(col, 0.12 + liverActivity * 0.22);
        g.fillCircle(l.x, l.y, baseR * (1.08 + liverActivity * 0.2) * pulse);
        this.liverSprite.setScale(L.organScale * (1 + liverActivity * 0.07 * pulse));
      } else {
        this.liverSprite.setScale(L.organScale);
      }
      const muscleGlow = Math.max(snap.activeEvent.muscleDemand, snap.insulinLevel * 0.8);
      if (muscleGlow > 0.2) {
        const col = snap.activeEvent.muscleDemand > 0.5 ? 8490232 : 3718648;
        g.fillStyle(col, 0.1 + muscleGlow * 0.22);
        g.fillCircle(m.x, m.y, baseR * (1.08 + muscleGlow * 0.18) * pulse);
        this.muscleSprite.setScale(L.organScale * (1 + muscleGlow * 0.07 * pulse));
      } else {
        this.muscleSprite.setScale(L.organScale);
      }
      for (const pt of this.particles) {
        let sx = pLeftX;
        let sy = pFlankY;
        let ex = l.x + 8;
        let ey = l.y - 16;
        if (pt.path === "pancreas_muscle") {
          sx = pRightX;
          sy = pFlankY;
          ex = m.x - 8;
          ey = m.y - 16;
        } else if (pt.path === "liver_blood") {
          sx = l.x;
          sy = l.y;
          ex = L.organPanel.x + 8;
          ey = l.y - 20;
        } else if (pt.path === "blood_muscle") {
          sx = l.x + 18;
          sy = l.y;
          ex = m.x - 14;
          ey = m.y;
        }
        const px = import_phaser.default.Math.Linear(sx, ex, pt.t);
        const py = import_phaser.default.Math.Linear(sy, ey, pt.t);
        g.fillStyle(pt.color, 0.35);
        g.fillCircle(px, py, pt.size * 1.9);
        g.fillStyle(16777215, 0.95);
        g.fillCircle(px, py, pt.size * 0.85);
      }
      if (snap.insulinValveOpen || snap.insulinLevel > 0.25) {
        this.pancreasStateLabel.setText("INSULIN").setColor("#38bdf8");
      } else if (snap.glucagonValveOpen || snap.glucagonLevel > 0.25) {
        this.pancreasStateLabel.setText("GLUCAGON").setColor("#fbbf24");
      } else {
        this.pancreasStateLabel.setText("STANDBY").setColor("#64748b");
      }
      if (snap.insulinLevel > 0.22 && snap.insulinLevel >= snap.glucagonLevel) {
        this.liverStateLabel.setText("+STORING").setColor("#34d399");
      } else if (snap.glucagonLevel > 0.22 && snap.glycogen > 2) {
        this.liverStateLabel.setText("\u2212RELEASING").setColor("#fbbf24");
      } else {
        this.liverStateLabel.setText("BALANCED").setColor("#64748b");
      }
      if (snap.activeEvent.muscleDemand > 0.5) {
        this.muscleStateLabel.setText("BURNING").setColor("#a5b4fc");
      } else if (snap.insulinLevel > 0.25) {
        this.muscleStateLabel.setText("UPTAKE").setColor("#38bdf8");
      } else {
        this.muscleStateLabel.setText("RESTING").setColor("#64748b");
      }
    }
    renderHudAndValves(snap) {
      const g = this.hudGfx;
      const L = this.layout;
      g.clear();
      this.clockText.setText(snap.clockLabel);
      this.eventNameText.setText(snap.activeEvent.name.toUpperCase()).setColor(snap.activeEvent.hexColor);
      if (snap.upcomingEvent) {
        this.upcomingText.setText(`NEXT: ${snap.upcomingEvent.shortName} in ${Math.ceil(snap.upcomingInSec)}s`);
      } else {
        this.upcomingText.setText("FINAL STRETCH TO SUNRISE");
      }
      this.scoreValText.setText(`${snap.score}`);
      this.tirValText.setText(`${snap.timeInRangePct}%`).setColor(snap.timeInRangePct >= 75 ? "#34d399" : "#fbbf24");
      this.stabilityValText.setText(`${Math.round(snap.stability)}%`).setColor(snap.stability > 60 ? "#34d399" : snap.stability > 30 ? "#fbbf24" : "#fb7185");
      const tl = L.timeline;
      g.fillStyle(859699, 1);
      g.fillRoundedRect(tl.x, tl.y, tl.w, tl.h, 4);
      for (const ev of DAILY_SCHEDULE) {
        const sx = tl.x + ev.startHour / 24 * tl.w;
        const ew = Math.max(4, (ev.endHour - ev.startHour) / 24 * tl.w);
        g.fillStyle(ev.color, ev.id === snap.activeEvent.id ? 0.95 : 0.45);
        g.fillRoundedRect(sx, tl.y + 1, ew, tl.h - 2, 2);
      }
      const playheadX = tl.x + import_phaser.default.Math.Clamp(snap.simHourOffset / 24, 0, 1) * tl.w;
      g.fillStyle(16777215, 1);
      g.fillRect(playheadX - 1.5, tl.y - 2, 3, tl.h + 4);
      const drawSmallBtn = (b, active) => {
        g.fillStyle(active ? 1454674 : 728112, 0.95);
        g.fillRoundedRect(b.x, b.y, b.w, b.h, 8);
        g.lineStyle(1.5, active ? 3718648 : 2508909, 0.9);
        g.strokeRoundedRect(b.x, b.y, b.w, b.h, 8);
      };
      drawSmallBtn(L.pauseBtn, snap.paused);
      drawSmallBtn(L.muteBtn, !this.audio.isMuted());
      const gb = L.glycogenBox;
      const barX = gb.x + 8;
      const barY = gb.y + (L.compact ? 22 : 27);
      const barW = gb.w - 16;
      const barH = L.compact ? 16 : 22;
      g.fillStyle(595752, 1);
      g.fillRoundedRect(barX, barY, barW, barH, 6);
      const fillW = Math.max(0, snap.glycogen / 100 * (barW - 4));
      const glycCol = snap.glycogen < 15 ? 16478597 : snap.glycogen < 35 ? 16498468 : 3462041;
      if (fillW > 2) {
        g.fillStyle(glycCol, 0.9);
        g.fillRoundedRect(barX + 2, barY + 2, fillW, barH - 4, 4);
      }
      g.lineStyle(1.2, snap.lowGlycogenWarning ? 16478597 : 2508909, 0.95);
      g.strokeRoundedRect(barX, barY, barW, barH, 6);
      this.glycogenPctText.setText(`${Math.round(snap.glycogen)}%`).setColor(snap.lowGlycogenWarning ? "#fb7185" : "#ffffff");
      const blinkOn = Math.floor(this.animTime * 4) % 2 === 0;
      this.glycogenWarnText.setVisible(snap.lowGlycogenWarning && blinkOn);
      this.drawValveButton(
        L.insulinBtn,
        snap.insulinValveOpen,
        snap.insulinLevel,
        959977,
        3718648,
        468027
      );
      this.drawValveButton(
        L.glucagonBtn,
        snap.glucagonValveOpen,
        snap.glucagonLevel,
        14251782,
        16498468,
        3022344
      );
      if (snap.zone !== "optimal") {
        const pipCol = this.zoneColorInt(snap.zone);
        const pipBlink = Math.sin(this.animTime * (snap.zone.includes("danger") ? 11 : 5)) > 0;
        if (pipBlink) {
          g.fillStyle(pipCol, 1);
          g.fillCircle(L.graphPanel.x + L.graphPanel.w - 14, L.graphPanel.y + L.graphPanel.h - 14, 5);
          g.fillCircle(L.graphPanel.x + 14, L.graphPanel.y + L.graphPanel.h - 14, 5);
        }
      }
    }
    drawValveButton(box, open, hormoneLevel, baseCol, glowCol, darkFill) {
      const g = this.hudGfx;
      g.fillStyle(open ? baseCol : darkFill, open ? 0.38 : 0.88);
      g.fillRoundedRect(box.x, box.y, box.w, box.h, 12);
      const momW = Math.max(0, hormoneLevel * (box.w - 16));
      g.fillStyle(397341, 0.9);
      g.fillRoundedRect(box.x + 8, box.y + box.h - 10, box.w - 16, 5, 3);
      if (momW > 2) {
        g.fillStyle(glowCol, 0.95);
        g.fillRoundedRect(box.x + 8, box.y + box.h - 10, momW, 5, 3);
      }
      if (open) {
        g.lineStyle(5, glowCol, 0.25);
        g.strokeRoundedRect(box.x - 2, box.y - 2, box.w + 4, box.h + 4, 14);
      }
      g.lineStyle(open ? 2.5 : 1.8, open ? glowCol : baseCol, open ? 1 : 0.78);
      g.strokeRoundedRect(box.x, box.y, box.w, box.h, 12);
    }
    renderEdgeGlows(snap) {
      const g = this.edgeGlowGfx;
      const L = this.layout;
      g.clear();
      if (this.eventFlashAlpha > 0.01) {
        g.lineStyle(6, this.eventFlashColor, this.eventFlashAlpha);
        g.strokeRect(3, 3, L.w - 6, L.h - 6);
      }
      if (this.screen !== "playing") return;
      const zCol = this.zoneColorInt(snap.zone);
      let alpha = 0;
      let thickness = 4;
      if (snap.zone === "optimal") {
        alpha = 0.08 + Math.sin(this.animTime * 2.2) * 0.04;
        thickness = 3;
      } else if (snap.zone === "hypo_caution" || snap.zone === "hyper_caution") {
        alpha = 0.22 + Math.sin(this.animTime * 5) * 0.12;
        thickness = 6;
      } else {
        alpha = 0.42 + Math.sin(this.animTime * 10) * 0.25;
        thickness = 10;
      }
      g.lineStyle(thickness, zCol, alpha);
      g.strokeRect(thickness * 0.5, thickness * 0.5, L.w - thickness, L.h - thickness);
    }
  };

  // src/main.ts
  function createGame() {
    const container = document.getElementById("game-container");
    const width = container ? container.clientWidth : window.innerWidth;
    const height = container ? container.clientHeight : window.innerHeight;
    const dashboardScene = new DashboardScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: Math.max(320, width),
      height: Math.max(240, height),
      backgroundColor: "#060d18",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [dashboardScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    window.game = {
      get state() {
        const snap = dashboardScene.sim?.getSnapshot();
        return {
          screen: dashboardScene.screen,
          outcome: snap?.outcome ?? "none",
          score: snap?.score ?? 0,
          lives: snap ? Math.ceil(snap.stability / 25) : 4,
          glucose: snap ? Math.round(snap.glucose * 10) / 10 : 102,
          glycogen: snap ? Math.round(snap.glycogen * 10) / 10 : 52,
          stability: snap ? Math.round(snap.stability * 10) / 10 : 100,
          timeInRangePct: snap?.timeInRangePct ?? 100,
          simHourOffset: snap ? Math.round(snap.simHourOffset * 100) / 100 : 0,
          paused: snap?.paused ?? false,
          player: {
            insulinOpen: snap?.insulinValveOpen ?? false,
            glucagonOpen: snap?.glucagonValveOpen ?? false,
            insulinLevel: snap ? Math.round(snap.insulinLevel * 100) / 100 : 0,
            glucagonLevel: snap ? Math.round(snap.glucagonLevel * 100) / 100 : 0
          }
        };
      },
      sim(seconds) {
        dashboardScene.stepDeterministic(seconds);
      },
      pause() {
        dashboardScene.togglePause(true);
      },
      resume() {
        dashboardScene.togglePause(false);
      },
      setValves(insulin, glucagon) {
        dashboardScene.setValveOverride(insulin, glucagon);
      },
      startGame() {
        dashboardScene.startShift();
      },
      restartGame() {
        dashboardScene.startShift();
      }
    };
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(createGame, createGame);
  } else {
    createGame();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWdoU2MxcS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvRGFzaGJvYXJkU2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBEYXNoYm9hcmRTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Rhc2hib2FyZFNjZW5lJztcblxuZnVuY3Rpb24gY3JlYXRlR2FtZSgpOiB2b2lkIHtcbiAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJyk7XG4gIGNvbnN0IHdpZHRoID0gY29udGFpbmVyID8gY29udGFpbmVyLmNsaWVudFdpZHRoIDogd2luZG93LmlubmVyV2lkdGg7XG4gIGNvbnN0IGhlaWdodCA9IGNvbnRhaW5lciA/IGNvbnRhaW5lci5jbGllbnRIZWlnaHQgOiB3aW5kb3cuaW5uZXJIZWlnaHQ7XG5cbiAgY29uc3QgZGFzaGJvYXJkU2NlbmUgPSBuZXcgRGFzaGJvYXJkU2NlbmUoKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IE1hdGgubWF4KDMyMCwgd2lkdGgpLFxuICAgIGhlaWdodDogTWF0aC5tYXgoMjQwLCBoZWlnaHQpLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjBkMTgnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtkYXNoYm9hcmRTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBzbmFwID0gZGFzaGJvYXJkU2NlbmUuc2ltPy5nZXRTbmFwc2hvdCgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBkYXNoYm9hcmRTY2VuZS5zY3JlZW4sXG4gICAgICAgIG91dGNvbWU6IHNuYXA/Lm91dGNvbWUgPz8gJ25vbmUnLFxuICAgICAgICBzY29yZTogc25hcD8uc2NvcmUgPz8gMCxcbiAgICAgICAgbGl2ZXM6IHNuYXAgPyBNYXRoLmNlaWwoc25hcC5zdGFiaWxpdHkgLyAyNSkgOiA0LFxuICAgICAgICBnbHVjb3NlOiBzbmFwID8gTWF0aC5yb3VuZChzbmFwLmdsdWNvc2UgKiAxMCkgLyAxMCA6IDEwMixcbiAgICAgICAgZ2x5Y29nZW46IHNuYXAgPyBNYXRoLnJvdW5kKHNuYXAuZ2x5Y29nZW4gKiAxMCkgLyAxMCA6IDUyLFxuICAgICAgICBzdGFiaWxpdHk6IHNuYXAgPyBNYXRoLnJvdW5kKHNuYXAuc3RhYmlsaXR5ICogMTApIC8gMTAgOiAxMDAsXG4gICAgICAgIHRpbWVJblJhbmdlUGN0OiBzbmFwPy50aW1lSW5SYW5nZVBjdCA/PyAxMDAsXG4gICAgICAgIHNpbUhvdXJPZmZzZXQ6IHNuYXAgPyBNYXRoLnJvdW5kKHNuYXAuc2ltSG91ck9mZnNldCAqIDEwMCkgLyAxMDAgOiAwLFxuICAgICAgICBwYXVzZWQ6IHNuYXA/LnBhdXNlZCA/PyBmYWxzZSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgaW5zdWxpbk9wZW46IHNuYXA/Lmluc3VsaW5WYWx2ZU9wZW4gPz8gZmFsc2UsXG4gICAgICAgICAgZ2x1Y2Fnb25PcGVuOiBzbmFwPy5nbHVjYWdvblZhbHZlT3BlbiA/PyBmYWxzZSxcbiAgICAgICAgICBpbnN1bGluTGV2ZWw6IHNuYXAgPyBNYXRoLnJvdW5kKHNuYXAuaW5zdWxpbkxldmVsICogMTAwKSAvIDEwMCA6IDAsXG4gICAgICAgICAgZ2x1Y2Fnb25MZXZlbDogc25hcCA/IE1hdGgucm91bmQoc25hcC5nbHVjYWdvbkxldmVsICogMTAwKSAvIDEwMCA6IDAsXG4gICAgICAgIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgZGFzaGJvYXJkU2NlbmUuc3RlcERldGVybWluaXN0aWMoc2Vjb25kcyk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGRhc2hib2FyZFNjZW5lLnRvZ2dsZVBhdXNlKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZGFzaGJvYXJkU2NlbmUudG9nZ2xlUGF1c2UoZmFsc2UpO1xuICAgIH0sXG4gICAgc2V0VmFsdmVzKGluc3VsaW46IGJvb2xlYW4sIGdsdWNhZ29uOiBib29sZWFuKSB7XG4gICAgICBkYXNoYm9hcmRTY2VuZS5zZXRWYWx2ZU92ZXJyaWRlKGluc3VsaW4sIGdsdWNhZ29uKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIGRhc2hib2FyZFNjZW5lLnN0YXJ0U2hpZnQoKTtcbiAgICB9LFxuICAgIHJlc3RhcnRHYW1lKCkge1xuICAgICAgZGFzaGJvYXJkU2NlbmUuc3RhcnRTaGlmdCgpO1xuICAgIH0sXG4gIH07XG59XG5cbi8vIEF3YWl0IG9mZmxpbmUgQGZvbnQtZmFjZSBmb250cyBzbyBQaGFzZXIgdGV4dCByZW5kZXJzIHdpdGggQ2hha3JhIFBldGNoICYgU3BhY2UgTW9ubyBpbW1lZGlhdGVseVxuaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gIGRvY3VtZW50LmZvbnRzLnJlYWR5LnRoZW4oY3JlYXRlR2FtZSwgY3JlYXRlR2FtZSk7XG59IGVsc2Uge1xuICBjcmVhdGVHYW1lKCk7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgaXNDb2Fyc2VQb2ludGVyLCBsb2FkU2F2ZVJlY29yZCwgcGVyc2lzdFNhdmVSZWNvcmQgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBDQVVUSU9OX0hJR0gsXG4gIENBVVRJT05fTE9XLFxuICBEQUlMWV9TQ0hFRFVMRSxcbiAgR0xVQ09TRV9NQVgsXG4gIEdMVUNPU0VfTUlOLFxuICBHbHVjb3NlU2ltdWxhdGlvbixcbiAgVEFSR0VUX0hJR0gsXG4gIFRBUkdFVF9MT1csXG59IGZyb20gJy4uL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgR2FtZVNjcmVlbiwgR2x1Y29zZVpvbmUsIFNhdmVSZWNvcmQsIFNpbXVsYXRpb25TbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEZsb3dQYXJ0aWNsZSB7XG4gIHQ6IG51bWJlcjsgLy8gMC4uMSBhbG9uZyBwYXRoXG4gIHNwZWVkOiBudW1iZXI7XG4gIHBhdGg6ICdwYW5jcmVhc19saXZlcicgfCAncGFuY3JlYXNfbXVzY2xlJyB8ICdsaXZlcl9ibG9vZCcgfCAnYmxvb2RfbXVzY2xlJztcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUmVjdEJveCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIExheW91dE1ldHJpY3Mge1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgcGFkOiBudW1iZXI7XG4gIGdhcDogbnVtYmVyO1xuICBjb21wYWN0OiBib29sZWFuO1xuICB0b3BCYXI6IFJlY3RCb3g7XG4gIHRpbWVsaW5lOiBSZWN0Qm94O1xuICBncmFwaFBhbmVsOiBSZWN0Qm94O1xuICBncmFwaElubmVyOiBSZWN0Qm94O1xuICBvcmdhblBhbmVsOiBSZWN0Qm94O1xuICBnbHljb2dlbkJveDogUmVjdEJveDtcbiAgaW5zdWxpbkJ0bjogUmVjdEJveDtcbiAgZ2x1Y2Fnb25CdG46IFJlY3RCb3g7XG4gIHBhdXNlQnRuOiBSZWN0Qm94O1xuICBtdXRlQnRuOiBSZWN0Qm94O1xuICBwYW5jcmVhc1BvczogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9O1xuICBsaXZlclBvczogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9O1xuICBtdXNjbGVQb3M6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfTtcbiAgb3JnYW5TY2FsZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRGFzaGJvYXJkU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgc2ltITogR2x1Y29zZVNpbXVsYXRpb247XG4gIHB1YmxpYyBhdWRpbyE6IEF1ZGlvTWFuYWdlcjtcbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2F2ZVJlY29yZDogU2F2ZVJlY29yZCA9IHsgYmVzdFNjb3JlOiAwLCBiZXN0VGltZUluUmFuZ2U6IDAsIG11dGVkOiBmYWxzZSB9O1xuXG4gIC8vIExheW91dCAmIGJhY2tncm91bmRcbiAgcHJpdmF0ZSBsYXlvdXQhOiBMYXlvdXRNZXRyaWNzO1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgLy8gRHluYW1pYyBncmFwaGljcyBsYXllcnNcbiAgcHJpdmF0ZSBwYW5lbEJnR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdyYXBoR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG9yZ2FuRmxvd0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZWRnZUdsb3dHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gT3JnYW4gaG9sb2dyYW0gc3ByaXRlc1xuICBwcml2YXRlIHBhbmNyZWFzU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGxpdmVyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG11c2NsZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICAvLyBIVUQgdGV4dCBlbGVtZW50c1xuICBwcml2YXRlIGNsb2NrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGV2ZW50TmFtZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB1cGNvbWluZ1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29yZUxhYmVsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjb3JlVmFsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpckxhYmVsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpclZhbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFiaWxpdHlMYWJlbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFiaWxpdHlWYWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGF1c2VJY29uVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVJY29uVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEdyYXBoIHBhbmVsIHRleHRzXG4gIHByaXZhdGUgZ3JhcGhUaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBnbHVjb3NlUmVhZG91dFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBnbHVjb3NlVW5pdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB6b25lQmFkZ2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYnBtVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZlZWRiYWNrQmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHlBeGlzTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgdGFyZ2V0QmFuZExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gT3JnYW4gJiBHbHljb2dlbiB0ZXh0c1xuICBwcml2YXRlIG9yZ2FuSGVhZGVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHBhbmNyZWFzTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwYW5jcmVhc1N0YXRlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsaXZlckxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGl2ZXJTdGF0ZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXVzY2xlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXNjbGVTdGF0ZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZ2x5Y29nZW5UaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBnbHljb2dlblBjdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBnbHljb2dlbldhcm5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gVmFsdmUgYnV0dG9uIHRleHRzICYgaW50ZXJhY3RpdmUgem9uZXNcbiAgcHJpdmF0ZSBpbnN1bGluVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaW5zdWxpblN1YlRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBpbnN1bGluS2V5VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdsdWNhZ29uVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZ2x1Y2Fnb25TdWJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZ2x1Y2Fnb25LZXlUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBpbnN1bGluWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIGdsdWNhZ29uWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIHBhdXNlWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIG11dGVab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgLy8gT3ZlcmxheXMgKFRpdGxlLCBQYXVzZSwgRW5kIFN1bW1hcnkpXG4gIHByaXZhdGUgdGl0bGVDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRpdGxlRGltbWVyITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB0aXRsZUNhcmRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGl0bGVTdGFydFpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSB0aXRsZUJlc3RUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBwYXVzZUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcGF1c2VSZXN1bWVab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgcGF1c2VSZXN0YXJ0Wm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuXG4gIHByaXZhdGUgZW5kQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBlbmRDYXJkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGVuZFRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVuZFN1YnRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVuZFNjb3JlVmFsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZW5kVGlyVmFsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZW5kR3JhZGVWYWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbmRUYWtlYXdheVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbmRQbGF5QWdhaW5ab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgLy8gSW5wdXQgc3RhdGVcbiAgcHJpdmF0ZSBrZXlJbnN1bGluID0gZmFsc2U7XG4gIHByaXZhdGUga2V5R2x1Y2Fnb24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBwdHJJbnN1bGluID0gZmFsc2U7XG4gIHByaXZhdGUgcHRyR2x1Y2Fnb24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBwYWRJbnN1bGluID0gZmFsc2U7XG4gIHByaXZhdGUgcGFkR2x1Y2Fnb24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBvdmVycmlkZVZhbHZlczogeyBpbnN1bGluOiBib29sZWFuOyBnbHVjYWdvbjogYm9vbGVhbiB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWN0aXZlUG9pbnRlcnMgPSBuZXcgTWFwPG51bWJlciwgJ2luc3VsaW4nIHwgJ2dsdWNhZ29uJz4oKTtcblxuICAvLyBWaXN1YWwganVpY2UgJiB0aW1lcnNcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG4gIHByaXZhdGUgaGVhcnRiZWF0UGhhc2UgPSAwO1xuICBwcml2YXRlIHdhcm5pbmdQaXBUaW1lciA9IDA7XG4gIHByaXZhdGUgcGFydGljbGVzOiBGbG93UGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlU3Bhd25BY2N1bSA9IDA7XG4gIHByaXZhdGUgZXZlbnRGbGFzaEFscGhhID0gMDtcbiAgcHJpdmF0ZSBldmVudEZsYXNoQ29sb3IgPSAweDM4YmRmODtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIGNvYXJzZVBvaW50ZXIgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Rhc2hib2FyZFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGFzaGJvYXJkX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kYXNoYm9hcmRfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvcmdhbl9wYW5jcmVhcycsICdhc3NldHMvc3ByaXRlcy9vcmdhbl9wYW5jcmVhcy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ29yZ2FuX2xpdmVyJywgJ2Fzc2V0cy9zcHJpdGVzL29yZ2FuX2xpdmVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb3JnYW5fbXVzY2xlJywgJ2Fzc2V0cy9zcHJpdGVzL29yZ2FuX211c2NsZS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLmtleUluc3VsaW4gPSBmYWxzZTtcbiAgICB0aGlzLmtleUdsdWNhZ29uID0gZmFsc2U7XG4gICAgdGhpcy5wdHJJbnN1bGluID0gZmFsc2U7XG4gICAgdGhpcy5wdHJHbHVjYWdvbiA9IGZhbHNlO1xuICAgIHRoaXMucGFkSW5zdWxpbiA9IGZhbHNlO1xuICAgIHRoaXMucGFkR2x1Y2Fnb24gPSBmYWxzZTtcbiAgICB0aGlzLm92ZXJyaWRlVmFsdmVzID0gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZVBvaW50ZXJzLmNsZWFyKCk7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmFuaW1UaW1lID0gMDtcbiAgICB0aGlzLmhlYXJ0YmVhdFBoYXNlID0gMDtcbiAgICB0aGlzLndhcm5pbmdQaXBUaW1lciA9IDA7XG4gICAgdGhpcy5ldmVudEZsYXNoQWxwaGEgPSAwO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNvYXJzZVBvaW50ZXIgPSBpc0NvYXJzZVBvaW50ZXIoKTtcbiAgICB0aGlzLnNpbSA9IG5ldyBHbHVjb3NlU2ltdWxhdGlvbigpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKHRoaXMuc2F2ZVJlY29yZC5tdXRlZCk7XG5cbiAgICBsb2FkU2F2ZVJlY29yZCgpLnRoZW4oKHJlYykgPT4ge1xuICAgICAgdGhpcy5zYXZlUmVjb3JkID0gcmVjO1xuICAgICAgaWYgKHJlYy5tdXRlZCAmJiAhdGhpcy5hdWRpby5pc011dGVkKCkpIHtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlZnJlc2hUaXRsZUJlc3RUZXh0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbkV2ZW50Q2hhbmdlID0gKGV2KSA9PiB7XG4gICAgICB0aGlzLmV2ZW50Rmxhc2hBbHBoYSA9IDAuNDU7XG4gICAgICB0aGlzLmV2ZW50Rmxhc2hDb2xvciA9IGV2LmNvbG9yO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RXZlbnRBbGVydCgpO1xuICAgIH07XG5cbiAgICB0aGlzLnNpbS5vbk91dGNvbWUgPSAob3V0Y29tZSkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVHYW1lT3ZlcihvdXRjb21lKTtcbiAgICB9O1xuXG4gICAgLy8gQmFja2dyb3VuZCBpbWFnZVxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdkYXNoYm9hcmRfYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gR3JhcGhpY3MgbGF5ZXJzXG4gICAgdGhpcy5wYW5lbEJnR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmdyYXBoR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLm9yZ2FuRmxvd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5odWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDcpO1xuICAgIHRoaXMuZWRnZUdsb3dHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE4KTtcblxuICAgIC8vIE9yZ2FuIHNwcml0ZXNcbiAgICB0aGlzLnBhbmNyZWFzU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ29yZ2FuX3BhbmNyZWFzJykuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5saXZlclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdvcmdhbl9saXZlcicpLnNldERlcHRoKDYpO1xuICAgIHRoaXMubXVzY2xlU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ29yZ2FuX211c2NsZScpLnNldERlcHRoKDYpO1xuXG4gICAgLy8gQ3JlYXRlIEhVRCB0ZXh0cyAmIGludGVyYWN0aXZlIHpvbmVzXG4gICAgdGhpcy5jcmVhdGVIdWRFbGVtZW50cygpO1xuICAgIHRoaXMuY3JlYXRlT3ZlcmxheXMoKTtcbiAgICB0aGlzLnNldHVwSW5wdXRzKCk7XG5cbiAgICAvLyBJbml0aWFsIGxheW91dFxuICAgIHRoaXMuYXBwbHlMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgdGhpcy5hdWRpby5zZXRWYWx2ZUFjdGl2ZShudWxsKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2V0U2NyZWVuKCd0aXRsZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVIdWRFbGVtZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBmb250TWFpbiA9ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjb25zdCBmb250TW9ubyA9ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcblxuICAgIC8vIFRvcCBiYXJcbiAgICB0aGlzLmNsb2NrVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJzA3OjAwIEFNJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgY29sb3I6ICcjZTJmMWZmJyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pLnNldERlcHRoKDkpO1xuXG4gICAgdGhpcy5ldmVudE5hbWVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUkVTVElORyBIT01FT1NUQVNJUycsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNYWluLFxuICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICB9KS5zZXREZXB0aCg5KTtcblxuICAgIHRoaXMudXBjb21pbmdUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnTkVYVDogQlJFQUtGQVNUIGluIDNzJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1haW4sXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICB9KS5zZXREZXB0aCg5KTtcblxuICAgIHRoaXMuc2NvcmVMYWJlbFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTQ09SRScsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNYWluLFxuICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwKS5zZXREZXB0aCg5KTtcblxuICAgIHRoaXMuc2NvcmVWYWxUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnMCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNb25vLFxuICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwKS5zZXREZXB0aCg5KTtcblxuICAgIHRoaXMudGlyTGFiZWxUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnSU4gUkFOR0UnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TWFpbixcbiAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICBjb2xvcjogJyM2ZWU3YjcnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoOSk7XG5cbiAgICB0aGlzLnRpclZhbFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcxMDAlJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgY29sb3I6ICcjMzRkMzk5JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDkpO1xuXG4gICAgdGhpcy5zdGFiaWxpdHlMYWJlbFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTVEFCSUxJVFknLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TWFpbixcbiAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICBjb2xvcjogJyNjYmQ1ZTEnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoOSk7XG5cbiAgICB0aGlzLnN0YWJpbGl0eVZhbFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcxMDAlJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgY29sb3I6ICcjMzRkMzk5JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDkpO1xuXG4gICAgdGhpcy5wYXVzZUljb25UZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnSUknLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICBjb2xvcjogJyNlMmYxZmYnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLm11dGVJY29uVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NGWCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNb25vLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGNvbG9yOiAnIzZlZTdiNycsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDEwKTtcblxuICAgIC8vIEdyYXBoIHBhbmVsIHRleHRzXG4gICAgdGhpcy5ncmFwaFRpdGxlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0JMT09EIEdMVUNPU0UnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TWFpbixcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBjb2xvcjogJyM3ZGQzZmMnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgfSkuc2V0RGVwdGgoOSk7XG5cbiAgICB0aGlzLmdsdWNvc2VSZWFkb3V0VGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJzEwMicsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNb25vLFxuICAgICAgZm9udFNpemU6ICczNHB4JyxcbiAgICAgIGNvbG9yOiAnIzM0ZDM5OScsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICB9KS5zZXRPcmlnaW4oMSwgMC41KS5zZXREZXB0aCg5KTtcblxuICAgIHRoaXMuZ2x1Y29zZVVuaXRUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnbWcvZEwgXHUyMTkyJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1haW4sXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pLnNldE9yaWdpbigwLCAwLjUpLnNldERlcHRoKDkpO1xuXG4gICAgdGhpcy56b25lQmFkZ2VUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnT1BUSU1BTCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNYWluLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGNvbG9yOiAnIzEwYjk4MScsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICB9KS5zZXRPcmlnaW4oMCwgMC41KS5zZXREZXB0aCg5KTtcblxuICAgIHRoaXMuYnBtVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1x1MjY2NSA3MiBCUE0nLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBjb2xvcjogJyNmYjcxODUnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgfSkuc2V0T3JpZ2luKDEsIDAuNSkuc2V0RGVwdGgoOSk7XG5cbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0hPTUVPU1RBU0lTIE9QVElNQUwnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TWFpbixcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBjb2xvcjogJyM2ZWU3YjcnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCg5KTtcblxuICAgIHRoaXMudGFyZ2V0QmFuZExhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnVEFSR0VUIEdSRUVOIEJBTkQgKDgwXHUyMDEzMTMwKScsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNYWluLFxuICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgIGNvbG9yOiAnIzM0ZDM5OScsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICB9KS5zZXRPcmlnaW4oMCwgMC41KS5zZXRBbHBoYSgwLjc1KS5zZXREZXB0aCg2KTtcblxuICAgIGNvbnN0IHRpY2tzID0gWzIyMCwgMTYwLCAxMzAsIDEwNSwgODAsIDcwLCA0MF07XG4gICAgdGhpcy55QXhpc0xhYmVscyA9IHRpY2tzLm1hcCgodmFsKSA9PlxuICAgICAgdGhpcy5hZGQudGV4dCgwLCAwLCBgJHt2YWx9YCwge1xuICAgICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6IHZhbCA9PT0gMTMwIHx8IHZhbCA9PT0gODAgPyAnIzZlZTdiNycgOiB2YWwgPT09IDE2MCB8fCB2YWwgPT09IDcwID8gJyNmYmJmMjQnIDogJyM2NDc0OGInLFxuICAgICAgfSkuc2V0T3JpZ2luKDEsIDAuNSkuc2V0RGVwdGgoNilcbiAgICApO1xuXG4gICAgLy8gT3JnYW4gcGFuZWwgdGV4dHNcbiAgICB0aGlzLm9yZ2FuSGVhZGVyVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0VORE9DUklORSBGRUVEQkFDSyBMT09QJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1haW4sXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgY29sb3I6ICcjN2RkM2ZjJyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pLnNldERlcHRoKDkpO1xuXG4gICAgY29uc3QgbWFrZU9yZ2FuTGFiZWwgPSAodHh0OiBzdHJpbmcsIGNvbDogc3RyaW5nKSA9PlxuICAgICAgdGhpcy5hZGQudGV4dCgwLCAwLCB0eHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogZm9udE1haW4sXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiBjb2wsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoOSk7XG5cbiAgICBjb25zdCBtYWtlT3JnYW5TdGF0ZSA9ICgpID0+XG4gICAgICB0aGlzLmFkZC50ZXh0KDAsIDAsICdJRExFJywge1xuICAgICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDkpO1xuXG4gICAgdGhpcy5wYW5jcmVhc0xhYmVsID0gbWFrZU9yZ2FuTGFiZWwoJ1BBTkNSRUFTJywgJyMzOGJkZjgnKTtcbiAgICB0aGlzLnBhbmNyZWFzU3RhdGVMYWJlbCA9IG1ha2VPcmdhblN0YXRlKCk7XG4gICAgdGhpcy5saXZlckxhYmVsID0gbWFrZU9yZ2FuTGFiZWwoJ0xJVkVSJywgJyMzNGQzOTknKTtcbiAgICB0aGlzLmxpdmVyU3RhdGVMYWJlbCA9IG1ha2VPcmdhblN0YXRlKCk7XG4gICAgdGhpcy5tdXNjbGVMYWJlbCA9IG1ha2VPcmdhbkxhYmVsKCdNVVNDTEUnLCAnIzgxOGNmOCcpO1xuICAgIHRoaXMubXVzY2xlU3RhdGVMYWJlbCA9IG1ha2VPcmdhblN0YXRlKCk7XG5cbiAgICAvLyBHbHljb2dlbiB0YW5rIHRleHRzXG4gICAgdGhpcy5nbHljb2dlblRpdGxlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0xJVkVSIEdMWUNPR0VOIFNUT1JFJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1haW4sXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgY29sb3I6ICcjNmVlN2I3JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pLnNldERlcHRoKDkpO1xuXG4gICAgdGhpcy5nbHljb2dlblBjdFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICc1MiUnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgfSkuc2V0T3JpZ2luKDEsIDApLnNldERlcHRoKDkpO1xuXG4gICAgdGhpcy5nbHljb2dlbldhcm5UZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnTE9XIFJFU0VSVkUhJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1haW4sXG4gICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgY29sb3I6ICcjZmI3MTg1JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTApLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gVHdpbiBWYWx2ZSBidXR0b24gdGV4dHNcbiAgICB0aGlzLmluc3VsaW5UaXRsZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdJTlNVTElOIFZBTFZFJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1haW4sXG4gICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgY29sb3I6ICcjZTBmMmZlJyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5pbnN1bGluU3ViVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1x1MjE5MyBMT1dFUiBHTFVDT1NFICBcdTIwMjIgICsgU1RPUkUgR0xZQ09HRU4nLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TWFpbixcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBjb2xvcjogJyM3ZGQzZmMnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLmluc3VsaW5LZXlUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCB0aGlzLmNvYXJzZVBvaW50ZXIgPyAnSE9MRCBUTyBTRUNSRVRFJyA6ICdIT0xEIFtBXSAvIFtcdTIxOTBdIE9SIENMSUNLJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgY29sb3I6ICcjYmFlNmZkJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuZ2x1Y2Fnb25UaXRsZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdHTFVDQUdPTiBWQUxWRScsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNYWluLFxuICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgIGNvbG9yOiAnI2ZlZjNjNycsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuZ2x1Y2Fnb25TdWJUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnXHUyMTkxIFJBSVNFIEdMVUNPU0UgIFx1MjAyMiAgXHUyMjEyIFRBUCBHTFlDT0dFTicsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNYWluLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGNvbG9yOiAnI2ZjZDM0ZCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuZ2x1Y2Fnb25LZXlUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCB0aGlzLmNvYXJzZVBvaW50ZXIgPyAnSE9MRCBUTyBTRUNSRVRFJyA6ICdIT0xEIFtEXSAvIFtcdTIxOTJdIE9SIENMSUNLJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgY29sb3I6ICcjZmRlNjhhJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDEwKTtcblxuICAgIC8vIEludGVyYWN0aXZlIFpvbmVzXG4gICAgdGhpcy5pbnN1bGluWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMTAwLCAxMDApLnNldE9yaWdpbigwLCAwKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMuZ2x1Y2Fnb25ab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAxMDAsIDEwMCkuc2V0T3JpZ2luKDAsIDApLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5wYXVzZVpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDQ0LCA0NCkuc2V0T3JpZ2luKDAsIDApLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5tdXRlWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgNDQsIDQ0KS5zZXRPcmlnaW4oMCwgMCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMuaW5zdWxpblpvbmUub24oJ3BvaW50ZXJkb3duJywgKHB0cjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNpbS5wYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMuYWN0aXZlUG9pbnRlcnMuc2V0KHB0ci5pZCwgJ2luc3VsaW4nKTtcbiAgICAgIHRoaXMuc3luY1BvaW50ZXJWYWx2ZXMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZ2x1Y2Fnb25ab25lLm9uKCdwb2ludGVyZG93bicsIChwdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaW0ucGF1c2VkKSByZXR1cm47XG4gICAgICB0aGlzLmFjdGl2ZVBvaW50ZXJzLnNldChwdHIuaWQsICdnbHVjYWdvbicpO1xuICAgICAgdGhpcy5zeW5jUG9pbnRlclZhbHZlcygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5wYXVzZVpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy50b2dnbGVQYXVzZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5tdXRlWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2F2ZVJlY29yZC5tdXRlZCA9IG11dGVkO1xuICAgICAgcGVyc2lzdFNhdmVSZWNvcmQodGhpcy5zYXZlUmVjb3JkKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgICBpZiAoIW11dGVkKSB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZU92ZXJsYXlzKCk6IHZvaWQge1xuICAgIGNvbnN0IGZvbnRNYWluID0gJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGNvbnN0IGZvbnRNb25vID0gJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuXG4gICAgLy8gPT09IFRJVExFIE9WRVJMQVkgPT09XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMCk7XG4gICAgdGhpcy50aXRsZURpbW1lciA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMDAsIDEwMCwgMHgwNDA5MTQsIDAuNzIpLnNldE9yaWdpbigwLCAwKS5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIHRoaXMudGl0bGVDYXJkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIGNvbnN0IHRpdGxlSGVhZCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0dMVUNPU0UgVEhFUk1PU1RBVCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNYWluLFxuICAgICAgZm9udFNpemU6ICczNnB4JyxcbiAgICAgIGNvbG9yOiAnI2UwZjJmZScsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldE5hbWUoJ3RpdGxlSGVhZCcpO1xuXG4gICAgY29uc3QgdGl0bGVTdWIgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdFTkRPQ1JJTkUgSE9NRU9TVEFTSVMgIFx1MjAyMiAgTkVHQVRJVkUgRkVFREJBQ0sgU0lNVUxBVE9SJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgY29sb3I6ICcjMzRkMzk5JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0TmFtZSgndGl0bGVTdWInKTtcblxuICAgIGNvbnN0IHRpcDEgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdcdTI1Q0YgIEdSRUVOIEJBTkQgKDgwXHUyMDEzMTMwIG1nL2RMKTogS2VlcCBibG9vZCBzdWdhciBzdGVhZHkgZm9yIGEgZnVsbCAyNC1ob3VyIGRheS4nLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TWFpbixcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBjb2xvcjogJyNkMWZhZTUnLFxuICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0TmFtZSgndGlwMScpO1xuXG4gICAgY29uc3QgdGlwMiA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1x1MjVDRiAgSU5TVUxJTiAoQSAvIFx1MjE5MCk6IExpdmVyICYgTXVzY2xlIGFic29yYiBnbHVjb3NlIGFuZCBmaWxsIEdseWNvZ2VuIHN0b3Jlcy4nLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TWFpbixcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBjb2xvcjogJyNiYWU2ZmQnLFxuICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0TmFtZSgndGlwMicpO1xuXG4gICAgY29uc3QgdGlwMyA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1x1MjVDRiAgR0xVQ0FHT04gKEQgLyBcdTIxOTIpOiBCcmVha3MgZG93biBMaXZlciBHbHljb2dlbiB0byByYWlzZSBnbHVjb3NlIGR1cmluZyBsb3dzLicsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNYWluLFxuICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgIGNvbG9yOiAnI2ZkZTY4YScsXG4gICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXROYW1lKCd0aXAzJyk7XG5cbiAgICBjb25zdCBzdGFydEJ0blRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTVEFSVCAyNC1IT1VSIFNISUZUJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1haW4sXG4gICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgY29sb3I6ICcjMDQxMjFkJyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0TmFtZSgnc3RhcnRCdG5UZXh0Jyk7XG5cbiAgICB0aGlzLnRpdGxlQmVzdFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0TmFtZSgndGl0bGVCZXN0VGV4dCcpO1xuXG4gICAgdGhpcy50aXRsZVN0YXJ0Wm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMjgwLCA1Nikuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy50aXRsZVN0YXJ0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5zdGFydFNoaWZ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLnRpdGxlRGltbWVyLFxuICAgICAgdGhpcy50aXRsZUNhcmRHZngsXG4gICAgICB0aXRsZUhlYWQsXG4gICAgICB0aXRsZVN1YixcbiAgICAgIHRpcDEsXG4gICAgICB0aXAyLFxuICAgICAgdGlwMyxcbiAgICAgIHN0YXJ0QnRuVGV4dCxcbiAgICAgIHRoaXMudGl0bGVCZXN0VGV4dCxcbiAgICAgIHRoaXMudGl0bGVTdGFydFpvbmUsXG4gICAgXSk7XG5cbiAgICAvLyA9PT0gUEFVU0UgT1ZFUkxBWSA9PT1cbiAgICB0aGlzLnBhdXNlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDMyKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb25zdCBwYXVzZURpbW1lciA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMDAsIDEwMCwgMHgwNDA5MTQsIDAuNzIpLnNldE9yaWdpbigwLCAwKS5zZXRJbnRlcmFjdGl2ZSgpLnNldE5hbWUoJ3BhdXNlRGltbWVyJyk7XG4gICAgY29uc3QgcGF1c2VDYXJkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXROYW1lKCdwYXVzZUNhcmRHZngnKTtcbiAgICBjb25zdCBwYXVzZUhlYWQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTSElGVCBQQVVTRUQnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TWFpbixcbiAgICAgIGZvbnRTaXplOiAnMzBweCcsXG4gICAgICBjb2xvcjogJyNlMGYyZmUnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXROYW1lKCdwYXVzZUhlYWQnKTtcblxuICAgIGNvbnN0IHJlc3VtZVR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1JFU1VNRScsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNYWluLFxuICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgIGNvbG9yOiAnIzA0MTIxZCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldE5hbWUoJ3Jlc3VtZVR4dCcpO1xuXG4gICAgY29uc3QgcmVzdGFydFR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1JFU1RBUlQgU0hJRlQnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TWFpbixcbiAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICBjb2xvcjogJyNlMmYxZmYnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXROYW1lKCdyZXN0YXJ0VHh0Jyk7XG5cbiAgICB0aGlzLnBhdXNlUmVzdW1lWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMjAwLCA0OCkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5wYXVzZVJlc3VtZVpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMudG9nZ2xlUGF1c2UoZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5wYXVzZVJlc3RhcnRab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAyMDAsIDQ0KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLnBhdXNlUmVzdGFydFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5wYXVzZUNvbnRhaW5lci5hZGQoW1xuICAgICAgcGF1c2VEaW1tZXIsXG4gICAgICBwYXVzZUNhcmRHZngsXG4gICAgICBwYXVzZUhlYWQsXG4gICAgICByZXN1bWVUeHQsXG4gICAgICByZXN0YXJ0VHh0LFxuICAgICAgdGhpcy5wYXVzZVJlc3VtZVpvbmUsXG4gICAgICB0aGlzLnBhdXNlUmVzdGFydFpvbmUsXG4gICAgXSk7XG5cbiAgICAvLyA9PT0gVklDVE9SWSAvIEdBTUUgT1ZFUiBPVkVSTEFZID09PVxuICAgIHRoaXMuZW5kQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDM0KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb25zdCBlbmREaW1tZXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTAwLCAxMDAsIDB4MDQwOTE0LCAwLjc4KS5zZXRPcmlnaW4oMCwgMCkuc2V0SW50ZXJhY3RpdmUoKS5zZXROYW1lKCdlbmREaW1tZXInKTtcbiAgICB0aGlzLmVuZENhcmRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5lbmRUaXRsZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcyNC1IT1VSIFNISUZUIENPTVBMRVRFIScsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNYWluLFxuICAgICAgZm9udFNpemU6ICczMnB4JyxcbiAgICAgIGNvbG9yOiAnIzM0ZDM5OScsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5lbmRTdWJ0aXRsZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdFbmRvY3JpbmUgaG9tZW9zdGFzaXMgbWFpbnRhaW5lZCB0aHJvdWdoIGV2ZXJ5IGNoYWxsZW5nZS4nLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TWFpbixcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBjb2xvcjogJyNjYmQ1ZTEnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBlbmRTY29yZUxibCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0ZJTkFMIFNDT1JFJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1haW4sXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgY29sb3I6ICcjN2RkM2ZjJyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0TmFtZSgnZW5kU2NvcmVMYmwnKTtcblxuICAgIHRoaXMuZW5kU2NvcmVWYWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcwJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBlbmRUaXJMYmwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdUSU1FIElOIFJBTkdFJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1haW4sXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgY29sb3I6ICcjNmVlN2I3JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0TmFtZSgnZW5kVGlyTGJsJyk7XG5cbiAgICB0aGlzLmVuZFRpclZhbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJzAlJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgY29sb3I6ICcjMzRkMzk5JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBlbmRHcmFkZUxibCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0NPTlRST0wgR1JBREUnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TWFpbixcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBjb2xvcjogJyNmY2QzNGQnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXROYW1lKCdlbmRHcmFkZUxibCcpO1xuXG4gICAgdGhpcy5lbmRHcmFkZVZhbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0EnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuZW5kVGFrZWF3YXlUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1haW4sXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgY29sb3I6ICcjZTJmMWZmJyxcbiAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiA1MjAgfSxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgcGxheUFnYWluVHh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUExBWSBBR0FJTicsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNYWluLFxuICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgIGNvbG9yOiAnIzA0MTIxZCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldE5hbWUoJ3BsYXlBZ2FpblR4dCcpO1xuXG4gICAgdGhpcy5lbmRQbGF5QWdhaW5ab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAyNDAsIDU0KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmVuZFBsYXlBZ2FpblpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbmRDb250YWluZXIuYWRkKFtcbiAgICAgIGVuZERpbW1lcixcbiAgICAgIHRoaXMuZW5kQ2FyZEdmeCxcbiAgICAgIHRoaXMuZW5kVGl0bGVUZXh0LFxuICAgICAgdGhpcy5lbmRTdWJ0aXRsZVRleHQsXG4gICAgICBlbmRTY29yZUxibCxcbiAgICAgIHRoaXMuZW5kU2NvcmVWYWwsXG4gICAgICBlbmRUaXJMYmwsXG4gICAgICB0aGlzLmVuZFRpclZhbCxcbiAgICAgIGVuZEdyYWRlTGJsLFxuICAgICAgdGhpcy5lbmRHcmFkZVZhbCxcbiAgICAgIHRoaXMuZW5kVGFrZWF3YXlUZXh0LFxuICAgICAgcGxheUFnYWluVHh0LFxuICAgICAgdGhpcy5lbmRQbGF5QWdhaW5ab25lLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0cygpOiB2b2lkIHtcbiAgICAvLyBBbGxvdyBtdWx0aS10b3VjaCAodXAgdG8gMiBzaW11bHRhbmVvdXMgcG9pbnRlcnMgZm9yIGxlZnQvcmlnaHQgdmFsdmVzKVxuICAgIHRoaXMuaW5wdXQuYWRkUG9pbnRlcigxKTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5hY3RpdmVQb2ludGVycy5kZWxldGUocHRyLmlkKSkge1xuICAgICAgICB0aGlzLnN5bmNQb2ludGVyVmFsdmVzKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwb3V0c2lkZScsIChwdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5hY3RpdmVQb2ludGVycy5kZWxldGUocHRyLmlkKSkge1xuICAgICAgICB0aGlzLnN5bmNQb2ludGVyVmFsdmVzKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBjb25zdCBrYiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ7XG4gICAgaWYgKCFrYikgcmV0dXJuO1xuXG4gICAga2Iub24oJ2tleWRvd24nLCAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBjb25zdCBjb2RlID0gZXYuY29kZTtcbiAgICAgIGlmIChjb2RlID09PSAnS2V5QScgfHwgY29kZSA9PT0gJ0Fycm93TGVmdCcpIHtcbiAgICAgICAgdGhpcy5rZXlJbnN1bGluID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSBpZiAoY29kZSA9PT0gJ0tleUQnIHx8IGNvZGUgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgICAgICB0aGlzLmtleUdsdWNhZ29uID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSBpZiAoY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgICAgdGhpcy5zdGFydFNoaWZ0KCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgICAgICB0aGlzLnRvZ2dsZVBhdXNlKCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgICAgdGhpcy5zdGFydFNoaWZ0KCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgICAgdGhpcy5zdGFydFNoaWZ0KCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoY29kZSA9PT0gJ0VzY2FwZScgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIHRoaXMudG9nZ2xlUGF1c2UoKTtcbiAgICAgIH0gZWxzZSBpZiAoY29kZSA9PT0gJ0tleU0nKSB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuc2F2ZVJlY29yZC5tdXRlZCA9IG11dGVkO1xuICAgICAgICBwZXJzaXN0U2F2ZVJlY29yZCh0aGlzLnNhdmVSZWNvcmQpO1xuICAgICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAga2Iub24oJ2tleXVwJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBjb25zdCBjb2RlID0gZXYuY29kZTtcbiAgICAgIGlmIChjb2RlID09PSAnS2V5QScgfHwgY29kZSA9PT0gJ0Fycm93TGVmdCcpIHtcbiAgICAgICAgdGhpcy5rZXlJbnN1bGluID0gZmFsc2U7XG4gICAgICB9IGVsc2UgaWYgKGNvZGUgPT09ICdLZXlEJyB8fCBjb2RlID09PSAnQXJyb3dSaWdodCcpIHtcbiAgICAgICAgdGhpcy5rZXlHbHVjYWdvbiA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jUG9pbnRlclZhbHZlcygpOiB2b2lkIHtcbiAgICBsZXQgaW5zID0gZmFsc2U7XG4gICAgbGV0IGdsdSA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLmFjdGl2ZVBvaW50ZXJzLnZhbHVlcygpKSB7XG4gICAgICBpZiAodiA9PT0gJ2luc3VsaW4nKSBpbnMgPSB0cnVlO1xuICAgICAgaWYgKHYgPT09ICdnbHVjYWdvbicpIGdsdSA9IHRydWU7XG4gICAgfVxuICAgIHRoaXMucHRySW5zdWxpbiA9IGlucztcbiAgICB0aGlzLnB0ckdsdWNhZ29uID0gZ2x1O1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgICBsZXQgaW5zID0gZmFsc2U7XG4gICAgICBsZXQgZ2x1ID0gZmFsc2U7XG4gICAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgICAgLy8gTGVmdCBzaG91bGRlciAoNCksIEQtcGFkIGxlZnQgKDE0KSwgWCAoMiksIG9yIGxlZnQgc3RpY2sgWCA8IC0wLjRcbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzRdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCB8fCAocGFkLmF4ZXNbMF0gPz8gMCkgPCAtMC40KSB7XG4gICAgICAgICAgaW5zID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICAvLyBSaWdodCBzaG91bGRlciAoNSksIEQtcGFkIHJpZ2h0ICgxNSksIEIgKDEpLCBvciBsZWZ0IHN0aWNrIFggPiAwLjRcbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzVdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1sxXT8ucHJlc3NlZCB8fCAocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjQpIHtcbiAgICAgICAgICBnbHUgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLnBhZEluc3VsaW4gPSBpbnM7XG4gICAgICB0aGlzLnBhZEdsdWNhZ29uID0gZ2x1O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFZhbHZlT3ZlcnJpZGUoaW5zdWxpbjogYm9vbGVhbiwgZ2x1Y2Fnb246IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm92ZXJyaWRlVmFsdmVzID0geyBpbnN1bGluLCBnbHVjYWdvbiB9O1xuICB9XG5cbiAgcHVibGljIHN0YXJ0U2hpZnQoKTogdm9pZCB7XG4gICAgdGhpcy5zaW0ucmVzZXQoKTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlUG9pbnRlcnMuY2xlYXIoKTtcbiAgICB0aGlzLnB0ckluc3VsaW4gPSBmYWxzZTtcbiAgICB0aGlzLnB0ckdsdWNhZ29uID0gZmFsc2U7XG4gICAgdGhpcy5vdmVycmlkZVZhbHZlcyA9IG51bGw7XG4gICAgdGhpcy5ldmVudEZsYXNoQWxwaGEgPSAwO1xuICAgIHRoaXMuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlUGF1c2UoZm9yY2VTdGF0ZT86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc2ltLnBhdXNlZCA9IGZvcmNlU3RhdGUgIT09IHVuZGVmaW5lZCA/IGZvcmNlU3RhdGUgOiAhdGhpcy5zaW0ucGF1c2VkO1xuICAgIHRoaXMucGF1c2VDb250YWluZXIuc2V0VmlzaWJsZSh0aGlzLnNpbS5wYXVzZWQpO1xuICAgIGlmICh0aGlzLnNpbS5wYXVzZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8uc2V0VmFsdmVBY3RpdmUobnVsbCk7XG4gICAgICB0aGlzLmFjdGl2ZVBvaW50ZXJzLmNsZWFyKCk7XG4gICAgICB0aGlzLnB0ckluc3VsaW4gPSBmYWxzZTtcbiAgICAgIHRoaXMucHRyR2x1Y2Fnb24gPSBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5wYXVzZUljb25UZXh0LnNldFRleHQodGhpcy5zaW0ucGF1c2VkID8gJ1x1MjVCNicgOiAnSUknKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0U2NyZWVuKG5leHQ6IEdhbWVTY3JlZW4pOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IG5leHQ7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5zZXRWaXNpYmxlKG5leHQgPT09ICd0aXRsZScpO1xuICAgIHRoaXMucGF1c2VDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5lbmRDb250YWluZXIuc2V0VmlzaWJsZShuZXh0ID09PSAnZ2FtZW92ZXInKTtcbiAgICBpZiAobmV4dCAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmF1ZGlvLnNldFZhbHZlQWN0aXZlKG51bGwpO1xuICAgIH1cbiAgICB0aGlzLnBhdXNlSWNvblRleHQuc2V0VGV4dCgnSUknKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlR2FtZU92ZXIob3V0Y29tZTogJ3ZpY3RvcnknIHwgJ2RlZmVhdCcpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlFbmRGYW5mYXJlKG91dGNvbWUgPT09ICd2aWN0b3J5Jyk7XG5cbiAgICAvLyBVcGRhdGUgcGVyc2lzdGVudCBiZXN0c1xuICAgIGxldCBjaGFuZ2VkID0gZmFsc2U7XG4gICAgaWYgKHNuYXAuc2NvcmUgPiB0aGlzLnNhdmVSZWNvcmQuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLnNhdmVSZWNvcmQuYmVzdFNjb3JlID0gc25hcC5zY29yZTtcbiAgICAgIGNoYW5nZWQgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAob3V0Y29tZSA9PT0gJ3ZpY3RvcnknICYmIHNuYXAudGltZUluUmFuZ2VQY3QgPiB0aGlzLnNhdmVSZWNvcmQuYmVzdFRpbWVJblJhbmdlKSB7XG4gICAgICB0aGlzLnNhdmVSZWNvcmQuYmVzdFRpbWVJblJhbmdlID0gc25hcC50aW1lSW5SYW5nZVBjdDtcbiAgICAgIGNoYW5nZWQgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAoY2hhbmdlZCkge1xuICAgICAgcGVyc2lzdFNhdmVSZWNvcmQodGhpcy5zYXZlUmVjb3JkKTtcbiAgICAgIHRoaXMucmVmcmVzaFRpdGxlQmVzdFRleHQoKTtcbiAgICB9XG5cbiAgICAvLyBHcmFkZSBjYWxjdWxhdGlvblxuICAgIGxldCBncmFkZSA9ICdEJztcbiAgICBpZiAob3V0Y29tZSA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICBpZiAoc25hcC50aW1lSW5SYW5nZVBjdCA+PSA5MCkgZ3JhZGUgPSAnUyc7XG4gICAgICBlbHNlIGlmIChzbmFwLnRpbWVJblJhbmdlUGN0ID49IDgwKSBncmFkZSA9ICdBJztcbiAgICAgIGVsc2UgaWYgKHNuYXAudGltZUluUmFuZ2VQY3QgPj0gNjUpIGdyYWRlID0gJ0InO1xuICAgICAgZWxzZSBncmFkZSA9ICdDJztcbiAgICB9XG5cbiAgICBpZiAob3V0Y29tZSA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICB0aGlzLmVuZFRpdGxlVGV4dC5zZXRUZXh0KCcyNC1IT1VSIFNISUZUIENPTVBMRVRFIScpLnNldENvbG9yKCcjMzRkMzk5Jyk7XG4gICAgICB0aGlzLmVuZFN1YnRpdGxlVGV4dC5zZXRUZXh0KCdIb21lb3N0YXNpcyBtYWludGFpbmVkIGFjcm9zcyBtZWFscywgZXhlcmNpc2UsIHN0cmVzcyAmIG92ZXJuaWdodCBmYXN0aW5nLicpO1xuICAgICAgdGhpcy5lbmRUYWtlYXdheVRleHQuc2V0VGV4dChcbiAgICAgICAgJ05lZ2F0aXZlIEZlZWRiYWNrIE1hc3Rlcnk6IEluc3VsaW4gc3RvcmVkIG1lYWwgZ2x1Y29zZSBhcyBsaXZlciBnbHljb2dlbiwgYW5kIEdsdWNhZ29uIG1vYmlsaXplZCB0aGF0IGdseWNvZ2VuIHRvIGZ1ZWwgc29jY2VyIHByYWN0aWNlIGFuZCBvdmVybmlnaHQgZmFzdGluZy4nXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCByZWFzb24gPSBzbmFwLmdsdWNvc2UgPCBDQVVUSU9OX0xPVyA/ICdTZXZlcmUgSHlwb2dseWNlbWlhICg8IDcwIG1nL2RMKScgOiAnU2V2ZXJlIEh5cGVyZ2x5Y2VtaWEgKD4gMTYwIG1nL2RMKSc7XG4gICAgICB0aGlzLmVuZFRpdGxlVGV4dC5zZXRUZXh0KCdHTFlDRU1JQyBJTUJBTEFOQ0UnKS5zZXRDb2xvcignI2ZiNzE4NScpO1xuICAgICAgdGhpcy5lbmRTdWJ0aXRsZVRleHQuc2V0VGV4dChgJHtyZWFzb259IHBlcnNpc3RlZCB0b28gbG9uZyBhdCAke3NuYXAuY2xvY2tMYWJlbH0uYCk7XG4gICAgICB0aGlzLmVuZFRha2Vhd2F5VGV4dC5zZXRUZXh0KFxuICAgICAgICBzbmFwLmdsdWNvc2UgPCBDQVVUSU9OX0xPV1xuICAgICAgICAgID8gJ1RpcDogU3RvcmUgZXh0cmEgR2x5Y29nZW4gZHVyaW5nIG1lYWxzIHdpdGggSW5zdWxpbiBzbyBHbHVjYWdvbiBjYW4gbGlmdCBibG9vZCBzdWdhciBkdXJpbmcgZXhlcmNpc2UgYW5kIG92ZXJuaWdodCBmYXN0aW5nLidcbiAgICAgICAgICA6ICdUaXA6IFB1bHNlIEluc3VsaW4gZWFybHkgd2hlbiBicmVha2Zhc3Qgb3Igc3RyZXNzIHNwaWtlcyBiZWdpbiBcdTIwMTQgaG9ybW9uZSBtb21lbnR1bSBrZWVwcyBsb3dlcmluZyBnbHVjb3NlIGFmdGVyIHlvdSByZWxlYXNlISdcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy5lbmRTY29yZVZhbC5zZXRUZXh0KGAke3NuYXAuc2NvcmV9YCk7XG4gICAgdGhpcy5lbmRUaXJWYWwuc2V0VGV4dChgJHtzbmFwLnRpbWVJblJhbmdlUGN0fSVgKTtcbiAgICB0aGlzLmVuZEdyYWRlVmFsLnNldFRleHQoZ3JhZGUpO1xuICAgIHRoaXMuc2V0U2NyZWVuKCdnYW1lb3ZlcicpO1xuICAgIHRoaXMubGF5b3V0RW5kT3ZlcmxheSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoVGl0bGVCZXN0VGV4dCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGl0bGVCZXN0VGV4dCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNhdmVSZWNvcmQuYmVzdFNjb3JlID4gMCkge1xuICAgICAgdGhpcy50aXRsZUJlc3RUZXh0LnNldFRleHQoYEJFU1QgU0NPUkU6ICR7dGhpcy5zYXZlUmVjb3JkLmJlc3RTY29yZX0gICBcdTIwMjIgICBCRVNUIElOLVJBTkdFOiAke3RoaXMuc2F2ZVJlY29yZC5iZXN0VGltZUluUmFuZ2V9JWApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdFRleHQuc2V0VGV4dCgnJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm11dGVJY29uVGV4dC5zZXRUZXh0KG11dGVkID8gJ01VVEUnIDogJ1NGWCcpO1xuICAgIHRoaXMubXV0ZUljb25UZXh0LnNldENvbG9yKG11dGVkID8gJyM5NGEzYjgnIDogJyM2ZWU3YjcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjb21wdXRlTGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogTGF5b3V0TWV0cmljcyB7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA1MDAgfHwgdyA8IDg2MDtcbiAgICBjb25zdCBwYWQgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHcsIGgpICogMC4wMiwgOCwgMTgpKTtcbiAgICBjb25zdCBnYXAgPSBjb21wYWN0ID8gOCA6IDEyO1xuXG4gICAgY29uc3QgdG9wQmFySCA9IGNvbXBhY3QgPyA1MiA6IDY2O1xuICAgIGNvbnN0IGJvdHRvbUJhckggPSBjb21wYWN0ID8gNzQgOiA5NjtcblxuICAgIGNvbnN0IHRvcEJhcjogUmVjdEJveCA9IHsgeDogcGFkLCB5OiBwYWQsIHc6IHcgLSBwYWQgKiAyLCBoOiB0b3BCYXJIIH07XG4gICAgY29uc3QgdGltZWxpbmU6IFJlY3RCb3ggPSB7XG4gICAgICB4OiB0b3BCYXIueCArIDEyLFxuICAgICAgeTogdG9wQmFyLnkgKyB0b3BCYXIuaCAtIChjb21wYWN0ID8gMTQgOiAxNiksXG4gICAgICB3OiBNYXRoLm1heCgxNDAsIHRvcEJhci53ICogKGNvbXBhY3QgPyAwLjQ0IDogMC40OCkpLFxuICAgICAgaDogY29tcGFjdCA/IDggOiAxMCxcbiAgICB9O1xuXG4gICAgY29uc3QgYnRuVyA9IGNvbXBhY3QgPyA0NCA6IDQ2O1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gMzggOiA0MjtcbiAgICBjb25zdCBtdXRlQnRuOiBSZWN0Qm94ID0ge1xuICAgICAgeDogdG9wQmFyLnggKyB0b3BCYXIudyAtIGJ0blcgLSA2LFxuICAgICAgeTogdG9wQmFyLnkgKyAodG9wQmFyLmggLSBidG5IKSAqIDAuNSxcbiAgICAgIHc6IGJ0blcsXG4gICAgICBoOiBidG5ILFxuICAgIH07XG4gICAgY29uc3QgcGF1c2VCdG46IFJlY3RCb3ggPSB7XG4gICAgICB4OiBtdXRlQnRuLnggLSBidG5XIC0gNixcbiAgICAgIHk6IG11dGVCdG4ueSxcbiAgICAgIHc6IGJ0blcsXG4gICAgICBoOiBidG5ILFxuICAgIH07XG5cbiAgICBjb25zdCBtaWRZID0gdG9wQmFyLnkgKyB0b3BCYXIuaCArIGdhcDtcbiAgICBjb25zdCBtaWRIID0gTWF0aC5tYXgoMTQwLCBoIC0gbWlkWSAtIGJvdHRvbUJhckggLSBnYXAgLSBwYWQpO1xuXG4gICAgY29uc3QgZ3JhcGhXID0gTWF0aC5yb3VuZCgodyAtIHBhZCAqIDIgLSBnYXApICogKGNvbXBhY3QgPyAwLjYyIDogMC42NCkpO1xuICAgIGNvbnN0IG9yZ2FuVyA9IHcgLSBwYWQgKiAyIC0gZ2FwIC0gZ3JhcGhXO1xuXG4gICAgY29uc3QgZ3JhcGhQYW5lbDogUmVjdEJveCA9IHsgeDogcGFkLCB5OiBtaWRZLCB3OiBncmFwaFcsIGg6IG1pZEggfTtcbiAgICBjb25zdCBncmFwaEhlYWRlckggPSBjb21wYWN0ID8gMzggOiA1MDtcbiAgICBjb25zdCBncmFwaEZvb3RlckggPSBjb21wYWN0ID8gMjQgOiAzMDtcbiAgICBjb25zdCB5QXhpc1cgPSBjb21wYWN0ID8gMzQgOiA0MDtcbiAgICBjb25zdCBncmFwaElubmVyOiBSZWN0Qm94ID0ge1xuICAgICAgeDogZ3JhcGhQYW5lbC54ICsgeUF4aXNXLFxuICAgICAgeTogZ3JhcGhQYW5lbC55ICsgZ3JhcGhIZWFkZXJILFxuICAgICAgdzogTWF0aC5tYXgoODAsIGdyYXBoUGFuZWwudyAtIHlBeGlzVyAtIDE0KSxcbiAgICAgIGg6IE1hdGgubWF4KDcwLCBncmFwaFBhbmVsLmggLSBncmFwaEhlYWRlckggLSBncmFwaEZvb3RlckgpLFxuICAgIH07XG5cbiAgICBjb25zdCBvcmdhblBhbmVsOiBSZWN0Qm94ID0geyB4OiBncmFwaFBhbmVsLnggKyBncmFwaFBhbmVsLncgKyBnYXAsIHk6IG1pZFksIHc6IG9yZ2FuVywgaDogbWlkSCB9O1xuICAgIGNvbnN0IGdseWNvZ2VuSCA9IGNvbXBhY3QgPyA0NiA6IDYwO1xuICAgIGNvbnN0IGdseWNvZ2VuQm94OiBSZWN0Qm94ID0ge1xuICAgICAgeDogb3JnYW5QYW5lbC54ICsgMTAsXG4gICAgICB5OiBvcmdhblBhbmVsLnkgKyBvcmdhblBhbmVsLmggLSBnbHljb2dlbkggLSA4LFxuICAgICAgdzogb3JnYW5QYW5lbC53IC0gMjAsXG4gICAgICBoOiBnbHljb2dlbkgsXG4gICAgfTtcblxuICAgIC8vIE9yZ2FuIHBvc2l0aW9ucyBpbnNpZGUgdXBwZXIgcGFydCBvZiBvcmdhblBhbmVsXG4gICAgY29uc3QgZGlhZ1RvcCA9IG9yZ2FuUGFuZWwueSArIChjb21wYWN0ID8gMjQgOiAzNCk7XG4gICAgY29uc3QgZGlhZ0JvdCA9IGdseWNvZ2VuQm94LnkgLSA4O1xuICAgIGNvbnN0IGRpYWdIID0gTWF0aC5tYXgoNzAsIGRpYWdCb3QgLSBkaWFnVG9wKTtcbiAgICBjb25zdCBkaWFnQ3ggPSBvcmdhblBhbmVsLnggKyBvcmdhblBhbmVsLncgKiAwLjU7XG5cbiAgICBjb25zdCBwYW5jcmVhc1BvcyA9IHsgeDogZGlhZ0N4LCB5OiBkaWFnVG9wICsgZGlhZ0ggKiAwLjI0IH07XG4gICAgY29uc3QgbGl2ZXJQb3MgPSB7IHg6IG9yZ2FuUGFuZWwueCArIG9yZ2FuUGFuZWwudyAqIDAuMjcsIHk6IGRpYWdUb3AgKyBkaWFnSCAqIDAuNzIgfTtcbiAgICBjb25zdCBtdXNjbGVQb3MgPSB7IHg6IG9yZ2FuUGFuZWwueCArIG9yZ2FuUGFuZWwudyAqIDAuNzMsIHk6IGRpYWdUb3AgKyBkaWFnSCAqIDAuNzIgfTtcblxuICAgIGNvbnN0IHRhcmdldE9yZ2FuUHggPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbihvcmdhblBhbmVsLncgKiAwLjI2LCBkaWFnSCAqIDAuMzgpLCAzNiwgNzYpO1xuICAgIGNvbnN0IG9yZ2FuU2NhbGUgPSB0YXJnZXRPcmdhblB4IC8gMjU2O1xuXG4gICAgY29uc3QgYm90WSA9IG1pZFkgKyBtaWRIICsgZ2FwO1xuICAgIGNvbnN0IHZhbHZlVyA9IE1hdGgucm91bmQoKHcgLSBwYWQgKiAyIC0gZ2FwKSAqIDAuNSk7XG4gICAgY29uc3QgaW5zdWxpbkJ0bjogUmVjdEJveCA9IHsgeDogcGFkLCB5OiBib3RZLCB3OiB2YWx2ZVcsIGg6IGJvdHRvbUJhckggfTtcbiAgICBjb25zdCBnbHVjYWdvbkJ0bjogUmVjdEJveCA9IHsgeDogcGFkICsgdmFsdmVXICsgZ2FwLCB5OiBib3RZLCB3OiB3IC0gcGFkICogMiAtIGdhcCAtIHZhbHZlVywgaDogYm90dG9tQmFySCB9O1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHcsXG4gICAgICBoLFxuICAgICAgcGFkLFxuICAgICAgZ2FwLFxuICAgICAgY29tcGFjdCxcbiAgICAgIHRvcEJhcixcbiAgICAgIHRpbWVsaW5lLFxuICAgICAgZ3JhcGhQYW5lbCxcbiAgICAgIGdyYXBoSW5uZXIsXG4gICAgICBvcmdhblBhbmVsLFxuICAgICAgZ2x5Y29nZW5Cb3gsXG4gICAgICBpbnN1bGluQnRuLFxuICAgICAgZ2x1Y2Fnb25CdG4sXG4gICAgICBwYXVzZUJ0bixcbiAgICAgIG11dGVCdG4sXG4gICAgICBwYW5jcmVhc1BvcyxcbiAgICAgIGxpdmVyUG9zLFxuICAgICAgbXVzY2xlUG9zLFxuICAgICAgb3JnYW5TY2FsZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0ID0gdGhpcy5jb21wdXRlTGF5b3V0KHcsIGgpO1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgcHJvcG9ydGlvbmFsbHlcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSk7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gVG9wIGJhciB0ZXh0c1xuICAgIHRoaXMuY2xvY2tUZXh0LnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxNnB4JyA6ICcyMHB4Jykuc2V0UG9zaXRpb24oTC50b3BCYXIueCArIDEyLCBMLnRvcEJhci55ICsgKEwuY29tcGFjdCA/IDYgOiA4KSk7XG4gICAgdGhpcy5ldmVudE5hbWVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKEwudG9wQmFyLnggKyAoTC5jb21wYWN0ID8gMTA0IDogMTI2KSwgTC50b3BCYXIueSArIChMLmNvbXBhY3QgPyA4IDogMTApKTtcbiAgICB0aGlzLnVwY29taW5nVGV4dFxuICAgICAgLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihMLnRpbWVsaW5lLnggKyBMLnRpbWVsaW5lLncgKyAxMCwgTC50b3BCYXIueSArIChMLmNvbXBhY3QgPyA4IDogMTApKVxuICAgICAgLnNldFZpc2libGUoIUwuY29tcGFjdCB8fCBMLncgPj0gNzIwKTtcblxuICAgIC8vIFJpZ2h0IHN0YXRzIGluIHRvcCBiYXJcbiAgICBjb25zdCBzdGF0c1JpZ2h0ID0gTC5wYXVzZUJ0bi54IC0gKEwuY29tcGFjdCA/IDEwIDogMTgpO1xuICAgIGNvbnN0IHN0YXRTdGVwID0gTC5jb21wYWN0ID8gNjggOiA5MjtcbiAgICBjb25zdCBzdGF0WSA9IEwudG9wQmFyLnkgKyAoTC5jb21wYWN0ID8gNiA6IDEwKTtcblxuICAgIHRoaXMuc3RhYmlsaXR5TGFiZWxUZXh0LnNldFBvc2l0aW9uKHN0YXRzUmlnaHQgLSBzdGF0U3RlcCAqIDAuNSwgc3RhdFkpLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4Jyk7XG4gICAgdGhpcy5zdGFiaWxpdHlWYWxUZXh0LnNldFBvc2l0aW9uKHN0YXRzUmlnaHQgLSBzdGF0U3RlcCAqIDAuNSwgc3RhdFkgKyAoTC5jb21wYWN0ID8gMTQgOiAxNikpLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxNHB4JyA6ICcxN3B4Jyk7XG5cbiAgICB0aGlzLnRpckxhYmVsVGV4dC5zZXRQb3NpdGlvbihzdGF0c1JpZ2h0IC0gc3RhdFN0ZXAgKiAxLjUsIHN0YXRZKS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcpO1xuICAgIHRoaXMudGlyVmFsVGV4dC5zZXRQb3NpdGlvbihzdGF0c1JpZ2h0IC0gc3RhdFN0ZXAgKiAxLjUsIHN0YXRZICsgKEwuY29tcGFjdCA/IDE0IDogMTYpKS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTRweCcgOiAnMThweCcpO1xuXG4gICAgdGhpcy5zY29yZUxhYmVsVGV4dC5zZXRQb3NpdGlvbihzdGF0c1JpZ2h0IC0gc3RhdFN0ZXAgKiAyLjUsIHN0YXRZKS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcpO1xuICAgIHRoaXMuc2NvcmVWYWxUZXh0LnNldFBvc2l0aW9uKHN0YXRzUmlnaHQgLSBzdGF0U3RlcCAqIDIuNSwgc3RhdFkgKyAoTC5jb21wYWN0ID8gMTQgOiAxNikpLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxNHB4JyA6ICcxOHB4Jyk7XG5cbiAgICAvLyBUb3AgYmFyIGludGVyYWN0aXZlIHpvbmVzXG4gICAgdGhpcy5wYXVzZVpvbmUuc2V0UG9zaXRpb24oTC5wYXVzZUJ0bi54LCBMLnBhdXNlQnRuLnkpLnNldFNpemUoTC5wYXVzZUJ0bi53LCBMLnBhdXNlQnRuLmgpO1xuICAgIHRoaXMucGF1c2VJY29uVGV4dC5zZXRQb3NpdGlvbihMLnBhdXNlQnRuLnggKyBMLnBhdXNlQnRuLncgKiAwLjUsIEwucGF1c2VCdG4ueSArIEwucGF1c2VCdG4uaCAqIDAuNSk7XG5cbiAgICB0aGlzLm11dGVab25lLnNldFBvc2l0aW9uKEwubXV0ZUJ0bi54LCBMLm11dGVCdG4ueSkuc2V0U2l6ZShMLm11dGVCdG4udywgTC5tdXRlQnRuLmgpO1xuICAgIHRoaXMubXV0ZUljb25UZXh0LnNldFBvc2l0aW9uKEwubXV0ZUJ0bi54ICsgTC5tdXRlQnRuLncgKiAwLjUsIEwubXV0ZUJ0bi55ICsgTC5tdXRlQnRuLmggKiAwLjUpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG5cbiAgICAvLyBHcmFwaCBwYW5lbCB0ZXh0c1xuICAgIHRoaXMuZ3JhcGhUaXRsZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0UG9zaXRpb24oTC5ncmFwaFBhbmVsLnggKyAxMiwgTC5ncmFwaFBhbmVsLnkgKyAoTC5jb21wYWN0ID8gOCA6IDExKSk7XG5cbiAgICBjb25zdCBoZWFkZXJNaWRZID0gTC5ncmFwaFBhbmVsLnkgKyAoTC5jb21wYWN0ID8gMTkgOiAyNSk7XG4gICAgdGhpcy5icG1UZXh0XG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKEwuZ3JhcGhQYW5lbC54ICsgTC5ncmFwaFBhbmVsLncgLSAxMiwgaGVhZGVyTWlkWSk7XG5cbiAgICBjb25zdCByZWFkb3V0WCA9IEwuZ3JhcGhQYW5lbC54ICsgTC5ncmFwaFBhbmVsLncgLSAoTC5jb21wYWN0ID8gMTQ2IDogMTk2KTtcbiAgICB0aGlzLmdsdWNvc2VSZWFkb3V0VGV4dFxuICAgICAgLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcyNHB4JyA6ICczMnB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihyZWFkb3V0WCwgaGVhZGVyTWlkWSk7XG4gICAgdGhpcy5nbHVjb3NlVW5pdFRleHRcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0UG9zaXRpb24ocmVhZG91dFggKyA0LCBoZWFkZXJNaWRZICsgKEwuY29tcGFjdCA/IDIgOiAzKSk7XG5cbiAgICB0aGlzLnpvbmVCYWRnZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpXG4gICAgICAuc2V0UG9zaXRpb24oTC5ncmFwaFBhbmVsLnggKyAoTC5jb21wYWN0ID8gMTE2IDogMTQ4KSwgTC5ncmFwaFBhbmVsLnkgKyAoTC5jb21wYWN0ID8gMTUgOiAxOSkpO1xuXG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lclRleHRcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0UG9zaXRpb24oTC5ncmFwaFBhbmVsLnggKyBMLmdyYXBoUGFuZWwudyAqIDAuNSwgTC5ncmFwaFBhbmVsLnkgKyBMLmdyYXBoUGFuZWwuaCAtIChMLmNvbXBhY3QgPyAxMiA6IDE1KSk7XG5cbiAgICAvLyBZLWF4aXMgdGljayBsYWJlbHNcbiAgICBjb25zdCB0aWNrcyA9IFsyMjAsIDE2MCwgMTMwLCAxMDUsIDgwLCA3MCwgNDBdO1xuICAgIHRpY2tzLmZvckVhY2goKHZhbCwgaSkgPT4ge1xuICAgICAgY29uc3QgeSA9IHRoaXMuZ2x1Y29zZVRvWSh2YWwpO1xuICAgICAgdGhpcy55QXhpc0xhYmVsc1tpXS5zZXRQb3NpdGlvbihMLmdyYXBoSW5uZXIueCAtIDYsIHkpLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4Jyk7XG4gICAgfSk7XG4gICAgY29uc3QgYmFuZE1pZFkgPSAodGhpcy5nbHVjb3NlVG9ZKFRBUkdFVF9ISUdIKSArIHRoaXMuZ2x1Y29zZVRvWShUQVJHRVRfTE9XKSkgKiAwLjU7XG4gICAgdGhpcy50YXJnZXRCYW5kTGFiZWwuc2V0UG9zaXRpb24oTC5ncmFwaElubmVyLnggKyA4LCBiYW5kTWlkWSkuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzEwcHgnIDogJzExcHgnKTtcblxuICAgIC8vIE9yZ2FuIHNwcml0ZXMgJiBsYWJlbHNcbiAgICB0aGlzLm9yZ2FuSGVhZGVyVGV4dFxuICAgICAgLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRQb3NpdGlvbihMLm9yZ2FuUGFuZWwueCArIDEyLCBMLm9yZ2FuUGFuZWwueSArIChMLmNvbXBhY3QgPyA3IDogMTEpKTtcblxuICAgIGNvbnN0IGxhYmVsT2Zmc2V0ID0gTWF0aC5yb3VuZCgxMjggKiBMLm9yZ2FuU2NhbGUpICsgMjtcbiAgICB0aGlzLnBhbmNyZWFzU3ByaXRlLnNldFBvc2l0aW9uKEwucGFuY3JlYXNQb3MueCwgTC5wYW5jcmVhc1Bvcy55KS5zZXRTY2FsZShMLm9yZ2FuU2NhbGUpO1xuICAgIHRoaXMucGFuY3JlYXNMYWJlbC5zZXRQb3NpdGlvbihMLnBhbmNyZWFzUG9zLngsIEwucGFuY3JlYXNQb3MueSArIGxhYmVsT2Zmc2V0KS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpO1xuICAgIHRoaXMucGFuY3JlYXNTdGF0ZUxhYmVsLnNldFBvc2l0aW9uKEwucGFuY3JlYXNQb3MueCwgTC5wYW5jcmVhc1Bvcy55ICsgbGFiZWxPZmZzZXQgKyAoTC5jb21wYWN0ID8gMTIgOiAxNCkpO1xuXG4gICAgdGhpcy5saXZlclNwcml0ZS5zZXRQb3NpdGlvbihMLmxpdmVyUG9zLngsIEwubGl2ZXJQb3MueSkuc2V0U2NhbGUoTC5vcmdhblNjYWxlKTtcbiAgICB0aGlzLmxpdmVyTGFiZWwuc2V0UG9zaXRpb24oTC5saXZlclBvcy54LCBMLmxpdmVyUG9zLnkgKyBsYWJlbE9mZnNldCkuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKTtcbiAgICB0aGlzLmxpdmVyU3RhdGVMYWJlbC5zZXRQb3NpdGlvbihMLmxpdmVyUG9zLngsIEwubGl2ZXJQb3MueSArIGxhYmVsT2Zmc2V0ICsgKEwuY29tcGFjdCA/IDEyIDogMTQpKTtcblxuICAgIHRoaXMubXVzY2xlU3ByaXRlLnNldFBvc2l0aW9uKEwubXVzY2xlUG9zLngsIEwubXVzY2xlUG9zLnkpLnNldFNjYWxlKEwub3JnYW5TY2FsZSk7XG4gICAgdGhpcy5tdXNjbGVMYWJlbC5zZXRQb3NpdGlvbihMLm11c2NsZVBvcy54LCBMLm11c2NsZVBvcy55ICsgbGFiZWxPZmZzZXQpLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4Jyk7XG4gICAgdGhpcy5tdXNjbGVTdGF0ZUxhYmVsLnNldFBvc2l0aW9uKEwubXVzY2xlUG9zLngsIEwubXVzY2xlUG9zLnkgKyBsYWJlbE9mZnNldCArIChMLmNvbXBhY3QgPyAxMiA6IDE0KSk7XG5cbiAgICAvLyBHbHljb2dlbiBib3ggdGV4dHNcbiAgICB0aGlzLmdseWNvZ2VuVGl0bGVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKVxuICAgICAgLnNldFBvc2l0aW9uKEwuZ2x5Y29nZW5Cb3gueCArIDgsIEwuZ2x5Y29nZW5Cb3gueSArIDUpO1xuICAgIHRoaXMuZ2x5Y29nZW5QY3RUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKEwuZ2x5Y29nZW5Cb3gueCArIEwuZ2x5Y29nZW5Cb3gudyAtIDgsIEwuZ2x5Y29nZW5Cb3gueSArIDQpO1xuICAgIHRoaXMuZ2x5Y29nZW5XYXJuVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKEwuZ2x5Y29nZW5Cb3gueCArIEwuZ2x5Y29nZW5Cb3gudyAqIDAuNSwgTC5nbHljb2dlbkJveC55ICsgTC5nbHljb2dlbkJveC5oIC0gKEwuY29tcGFjdCA/IDE0IDogMTgpKTtcblxuICAgIC8vIFR3aW4gVmFsdmUgYnV0dG9uc1xuICAgIHRoaXMuaW5zdWxpblpvbmUuc2V0UG9zaXRpb24oTC5pbnN1bGluQnRuLngsIEwuaW5zdWxpbkJ0bi55KS5zZXRTaXplKEwuaW5zdWxpbkJ0bi53LCBMLmluc3VsaW5CdG4uaCk7XG4gICAgdGhpcy5pbnN1bGluVGl0bGVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzE2cHgnIDogJzIwcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKEwuaW5zdWxpbkJ0bi54ICsgTC5pbnN1bGluQnRuLncgKiAwLjUsIEwuaW5zdWxpbkJ0bi55ICsgTC5pbnN1bGluQnRuLmggKiAwLjI4KTtcbiAgICB0aGlzLmluc3VsaW5TdWJUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKVxuICAgICAgLnNldFBvc2l0aW9uKEwuaW5zdWxpbkJ0bi54ICsgTC5pbnN1bGluQnRuLncgKiAwLjUsIEwuaW5zdWxpbkJ0bi55ICsgTC5pbnN1bGluQnRuLmggKiAwLjU1KTtcbiAgICB0aGlzLmluc3VsaW5LZXlUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzEwcHgnIDogJzExcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKEwuaW5zdWxpbkJ0bi54ICsgTC5pbnN1bGluQnRuLncgKiAwLjUsIEwuaW5zdWxpbkJ0bi55ICsgTC5pbnN1bGluQnRuLmggKiAwLjgwKTtcblxuICAgIHRoaXMuZ2x1Y2Fnb25ab25lLnNldFBvc2l0aW9uKEwuZ2x1Y2Fnb25CdG4ueCwgTC5nbHVjYWdvbkJ0bi55KS5zZXRTaXplKEwuZ2x1Y2Fnb25CdG4udywgTC5nbHVjYWdvbkJ0bi5oKTtcbiAgICB0aGlzLmdsdWNhZ29uVGl0bGVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzE2cHgnIDogJzIwcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKEwuZ2x1Y2Fnb25CdG4ueCArIEwuZ2x1Y2Fnb25CdG4udyAqIDAuNSwgTC5nbHVjYWdvbkJ0bi55ICsgTC5nbHVjYWdvbkJ0bi5oICogMC4yOCk7XG4gICAgdGhpcy5nbHVjYWdvblN1YlRleHRcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpXG4gICAgICAuc2V0UG9zaXRpb24oTC5nbHVjYWdvbkJ0bi54ICsgTC5nbHVjYWdvbkJ0bi53ICogMC41LCBMLmdsdWNhZ29uQnRuLnkgKyBMLmdsdWNhZ29uQnRuLmggKiAwLjU1KTtcbiAgICB0aGlzLmdsdWNhZ29uS2V5VGV4dFxuICAgICAgLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihMLmdsdWNhZ29uQnRuLnggKyBMLmdsdWNhZ29uQnRuLncgKiAwLjUsIEwuZ2x1Y2Fnb25CdG4ueSArIEwuZ2x1Y2Fnb25CdG4uaCAqIDAuODApO1xuXG4gICAgLy8gU3RhdGljIHBhbmVsIGZyYW1lc1xuICAgIHRoaXMuZHJhd1N0YXRpY1BhbmVscygpO1xuICAgIHRoaXMubGF5b3V0VGl0bGVPdmVybGF5KCk7XG4gICAgdGhpcy5sYXlvdXRQYXVzZU92ZXJsYXkoKTtcbiAgICB0aGlzLmxheW91dEVuZE92ZXJsYXkoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXRpY1BhbmVscygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5wYW5lbEJnR2Z4O1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBkcmF3Q2FyZCA9IChib3g6IFJlY3RCb3gsIGJvcmRlckNvbCA9IDB4MWUzYTVmLCBmaWxsQWxwaGEgPSAwLjc4KSA9PiB7XG4gICAgICBnLmZpbGxTdHlsZSgweDA3MTMyNCwgZmlsbEFscGhhKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGJveC54LCBib3gueSwgYm94LncsIGJveC5oLCAxMCk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIGJvcmRlckNvbCwgMC44NSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGJveC54LCBib3gueSwgYm94LncsIGJveC5oLCAxMCk7XG4gICAgfTtcblxuICAgIGRyYXdDYXJkKEwudG9wQmFyLCAweDFlM2E1ZiwgMC44NCk7XG4gICAgZHJhd0NhcmQoTC5ncmFwaFBhbmVsLCAweDFlM2E1ZiwgMC44Mik7XG4gICAgZHJhd0NhcmQoTC5vcmdhblBhbmVsLCAweDFlM2E1ZiwgMC44Mik7XG5cbiAgICAvLyBHbHljb2dlbiBzdWItY2FyZFxuICAgIGcuZmlsbFN0eWxlKDB4MDUxMDFlLCAwLjg1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChMLmdseWNvZ2VuQm94LngsIEwuZ2x5Y29nZW5Cb3gueSwgTC5nbHljb2dlbkJveC53LCBMLmdseWNvZ2VuQm94LmgsIDgpO1xuICAgIGcubGluZVN0eWxlKDEsIDB4MWU0MDVhLCAwLjkpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoTC5nbHljb2dlbkJveC54LCBMLmdseWNvZ2VuQm94LnksIEwuZ2x5Y29nZW5Cb3gudywgTC5nbHljb2dlbkJveC5oLCA4KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0VGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICB0aGlzLnRpdGxlRGltbWVyLnNldFNpemUoTC53LCBMLmgpO1xuXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbihMLncgLSAzMiwgTC5jb21wYWN0ID8gNjQwIDogNjgwKTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKEwuaCAtIDI0LCBMLmNvbXBhY3QgPyAzMjAgOiAzOTApO1xuICAgIGNvbnN0IGN4ID0gTC53ICogMC41O1xuICAgIGNvbnN0IGN5ID0gTC5oICogMC41O1xuICAgIGNvbnN0IGNhcmRYID0gY3ggLSBjYXJkVyAqIDAuNTtcbiAgICBjb25zdCBjYXJkWSA9IGN5IC0gY2FyZEggKiAwLjU7XG5cbiAgICBjb25zdCBnID0gdGhpcy50aXRsZUNhcmRHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGcuZmlsbFN0eWxlKDB4MDcxNTI2LCAwLjk0KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjYXJkWCwgY2FyZFksIGNhcmRXLCBjYXJkSCwgMTYpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjg1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGNhcmRYLCBjYXJkWSwgY2FyZFcsIGNhcmRILCAxNik7XG5cbiAgICAvLyBHbG93aW5nIHN0YXJ0IGJ1dHRvbiByZWN0YW5nbGVcbiAgICBjb25zdCBidG5XID0gTWF0aC5taW4oMjkwLCBjYXJkVyAtIDYwKTtcbiAgICBjb25zdCBidG5IID0gTC5jb21wYWN0ID8gNDYgOiA1NDtcbiAgICBjb25zdCBidG5ZID0gY2FyZFkgKyBjYXJkSCAtIChMLmNvbXBhY3QgPyA0OCA6IDYwKTtcbiAgICBnLmZpbGxTdHlsZSgweDM0ZDM5OSwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSBidG5XICogMC41LCBidG5ZIC0gYnRuSCAqIDAuNSwgYnRuVywgYnRuSCwgMTApO1xuICAgIGcubGluZVN0eWxlKDIsIDB4YTdmM2QwLCAwLjkpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBidG5XICogMC41LCBidG5ZIC0gYnRuSCAqIDAuNSwgYnRuVywgYnRuSCwgMTApO1xuXG4gICAgY29uc3QgaGVhZCA9IHRoaXMudGl0bGVDb250YWluZXIuZ2V0QnlOYW1lKCd0aXRsZUhlYWQnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBjb25zdCBzdWIgPSB0aGlzLnRpdGxlQ29udGFpbmVyLmdldEJ5TmFtZSgndGl0bGVTdWInKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBjb25zdCB0aXAxID0gdGhpcy50aXRsZUNvbnRhaW5lci5nZXRCeU5hbWUoJ3RpcDEnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBjb25zdCB0aXAyID0gdGhpcy50aXRsZUNvbnRhaW5lci5nZXRCeU5hbWUoJ3RpcDInKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBjb25zdCB0aXAzID0gdGhpcy50aXRsZUNvbnRhaW5lci5nZXRCeU5hbWUoJ3RpcDMnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBjb25zdCBzdGFydFR4dCA9IHRoaXMudGl0bGVDb250YWluZXIuZ2V0QnlOYW1lKCdzdGFydEJ0blRleHQnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAgIGhlYWQuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzI2cHgnIDogJzM2cHgnKS5zZXRQb3NpdGlvbihjeCwgY2FyZFkgKyAoTC5jb21wYWN0ID8gMzQgOiA0NikpO1xuICAgIHN1Yi5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpLnNldFBvc2l0aW9uKGN4LCBjYXJkWSArIChMLmNvbXBhY3QgPyA2MCA6IDc4KSk7XG5cbiAgICBjb25zdCB0aXBTaXplID0gTC5jb21wYWN0ID8gJzEycHgnIDogJzE1cHgnO1xuICAgIGNvbnN0IHRpcFN0YXJ0ID0gY2FyZFkgKyAoTC5jb21wYWN0ID8gOTggOiAxMzIpO1xuICAgIGNvbnN0IHRpcFN0ZXAgPSBMLmNvbXBhY3QgPyAzNCA6IDQyO1xuICAgIGNvbnN0IHdyYXBXID0gY2FyZFcgLSA0NDtcbiAgICB0aXAxLnNldEZvbnRTaXplKHRpcFNpemUpLnNldFdvcmRXcmFwV2lkdGgod3JhcFcpLnNldFBvc2l0aW9uKGN4LCB0aXBTdGFydCk7XG4gICAgdGlwMi5zZXRGb250U2l6ZSh0aXBTaXplKS5zZXRXb3JkV3JhcFdpZHRoKHdyYXBXKS5zZXRQb3NpdGlvbihjeCwgdGlwU3RhcnQgKyB0aXBTdGVwKTtcbiAgICB0aXAzLnNldEZvbnRTaXplKHRpcFNpemUpLnNldFdvcmRXcmFwV2lkdGgod3JhcFcpLnNldFBvc2l0aW9uKGN4LCB0aXBTdGFydCArIHRpcFN0ZXAgKiAyKTtcblxuICAgIHN0YXJ0VHh0LnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxN3B4JyA6ICcyMHB4Jykuc2V0UG9zaXRpb24oY3gsIGJ0blkpO1xuICAgIHRoaXMudGl0bGVTdGFydFpvbmUuc2V0UG9zaXRpb24oY3gsIGJ0blkpLnNldFNpemUoYnRuVywgYnRuSCk7XG4gICAgdGhpcy50aXRsZUJlc3RUZXh0LnNldFBvc2l0aW9uKGN4LCBidG5ZICsgKEwuY29tcGFjdCA/IDMyIDogMzgpKTtcbiAgICB0aGlzLnJlZnJlc2hUaXRsZUJlc3RUZXh0KCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFBhdXNlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgZGltbWVyID0gdGhpcy5wYXVzZUNvbnRhaW5lci5nZXRCeU5hbWUoJ3BhdXNlRGltbWVyJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgICBjb25zdCBnZnggPSB0aGlzLnBhdXNlQ29udGFpbmVyLmdldEJ5TmFtZSgncGF1c2VDYXJkR2Z4JykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICAgIGNvbnN0IGhlYWQgPSB0aGlzLnBhdXNlQ29udGFpbmVyLmdldEJ5TmFtZSgncGF1c2VIZWFkJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgY29uc3QgcmVzdW1lVHh0ID0gdGhpcy5wYXVzZUNvbnRhaW5lci5nZXRCeU5hbWUoJ3Jlc3VtZVR4dCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIGNvbnN0IHJlc3RhcnRUeHQgPSB0aGlzLnBhdXNlQ29udGFpbmVyLmdldEJ5TmFtZSgncmVzdGFydFR4dCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gICAgZGltbWVyLnNldFNpemUoTC53LCBMLmgpO1xuICAgIGNvbnN0IGN4ID0gTC53ICogMC41O1xuICAgIGNvbnN0IGN5ID0gTC5oICogMC41O1xuICAgIGNvbnN0IGN3ID0gMzIwO1xuICAgIGNvbnN0IGNoID0gMjIwO1xuXG4gICAgZ2Z4LmNsZWFyKCk7XG4gICAgZ2Z4LmZpbGxTdHlsZSgweDA3MTUyNiwgMC45NSk7XG4gICAgZ2Z4LmZpbGxSb3VuZGVkUmVjdChjeCAtIGN3ICogMC41LCBjeSAtIGNoICogMC41LCBjdywgY2gsIDE0KTtcbiAgICBnZngubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjg1KTtcbiAgICBnZnguc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjdyAqIDAuNSwgY3kgLSBjaCAqIDAuNSwgY3csIGNoLCAxNCk7XG5cbiAgICAvLyBSZXN1bWUgYnV0dG9uXG4gICAgZ2Z4LmZpbGxTdHlsZSgweDM0ZDM5OSwgMSk7XG4gICAgZ2Z4LmZpbGxSb3VuZGVkUmVjdChjeCAtIDEwNSwgY3kgLSAxMCwgMjEwLCA0NiwgOCk7XG4gICAgLy8gUmVzdGFydCBidXR0b25cbiAgICBnZnguZmlsbFN0eWxlKDB4MWUyOTNiLCAxKTtcbiAgICBnZnguZmlsbFJvdW5kZWRSZWN0KGN4IC0gMTA1LCBjeSArIDQ4LCAyMTAsIDQyLCA4KTtcbiAgICBnZngubGluZVN0eWxlKDEuNSwgMHg0NzU1NjksIDEpO1xuICAgIGdmeC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIDEwNSwgY3kgKyA0OCwgMjEwLCA0MiwgOCk7XG5cbiAgICBoZWFkLnNldFBvc2l0aW9uKGN4LCBjeSAtIDU4KTtcbiAgICByZXN1bWVUeHQuc2V0UG9zaXRpb24oY3gsIGN5ICsgMTMpO1xuICAgIHRoaXMucGF1c2VSZXN1bWVab25lLnNldFBvc2l0aW9uKGN4LCBjeSArIDEzKS5zZXRTaXplKDIxMCwgNDYpO1xuICAgIHJlc3RhcnRUeHQuc2V0UG9zaXRpb24oY3gsIGN5ICsgNjkpO1xuICAgIHRoaXMucGF1c2VSZXN0YXJ0Wm9uZS5zZXRQb3NpdGlvbihjeCwgY3kgKyA2OSkuc2V0U2l6ZSgyMTAsIDQyKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0RW5kT3ZlcmxheSgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgZGltbWVyID0gdGhpcy5lbmRDb250YWluZXIuZ2V0QnlOYW1lKCdlbmREaW1tZXInKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICAgIGRpbW1lci5zZXRTaXplKEwudywgTC5oKTtcblxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4oTC53IC0gMzIsIDYyMCk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihMLmggLSAyNCwgTC5jb21wYWN0ID8gMzEwIDogMzcwKTtcbiAgICBjb25zdCBjeCA9IEwudyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IEwuaCAqIDAuNTtcbiAgICBjb25zdCBjYXJkWCA9IGN4IC0gY2FyZFcgKiAwLjU7XG4gICAgY29uc3QgY2FyZFkgPSBjeSAtIGNhcmRIICogMC41O1xuXG4gICAgY29uc3QgYm9yZGVyQ29sID0gdGhpcy5zaW0/Lm91dGNvbWUgPT09ICd2aWN0b3J5JyA/IDB4MzRkMzk5IDogMHhmYjcxODU7XG4gICAgY29uc3QgZyA9IHRoaXMuZW5kQ2FyZEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgZy5maWxsU3R5bGUoMHgwNzE1MjYsIDAuOTYpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGNhcmRYLCBjYXJkWSwgY2FyZFcsIGNhcmRILCAxNik7XG4gICAgZy5saW5lU3R5bGUoMiwgYm9yZGVyQ29sLCAwLjkpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY2FyZFgsIGNhcmRZLCBjYXJkVywgY2FyZEgsIDE2KTtcblxuICAgIC8vIFN0YXQgYm94ZXNcbiAgICBjb25zdCBzdGF0WSA9IGNhcmRZICsgKEwuY29tcGFjdCA/IDg4IDogMTA4KTtcbiAgICBjb25zdCBzdGF0SCA9IEwuY29tcGFjdCA/IDY0IDogNzY7XG4gICAgY29uc3QgYm94VyA9IChjYXJkVyAtIDYwKSAvIDM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IGJ4ID0gY2FyZFggKyAyMCArIGkgKiAoYm94VyArIDEwKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MGQyMTM4LCAwLjkpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoYngsIHN0YXRZLCBib3hXLCBzdGF0SCwgMTApO1xuICAgICAgZy5saW5lU3R5bGUoMSwgMHgxZTNhNWYsIDEpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChieCwgc3RhdFksIGJveFcsIHN0YXRILCAxMCk7XG4gICAgfVxuXG4gICAgLy8gUGxheSBBZ2FpbiBidXR0b25cbiAgICBjb25zdCBidG5XID0gMjQwO1xuICAgIGNvbnN0IGJ0bkggPSBMLmNvbXBhY3QgPyA0NCA6IDUyO1xuICAgIGNvbnN0IGJ0blkgPSBjYXJkWSArIGNhcmRIIC0gKEwuY29tcGFjdCA/IDM4IDogNDYpO1xuICAgIGcuZmlsbFN0eWxlKDB4MzhiZGY4LCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIGJ0blcgKiAwLjUsIGJ0blkgLSBidG5IICogMC41LCBidG5XLCBidG5ILCAxMCk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhiYWU2ZmQsIDAuOSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGJ0blcgKiAwLjUsIGJ0blkgLSBidG5IICogMC41LCBidG5XLCBidG5ILCAxMCk7XG5cbiAgICB0aGlzLmVuZFRpdGxlVGV4dC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMjRweCcgOiAnMzJweCcpLnNldFBvc2l0aW9uKGN4LCBjYXJkWSArIChMLmNvbXBhY3QgPyAzMCA6IDQwKSk7XG4gICAgdGhpcy5lbmRTdWJ0aXRsZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTJweCcgOiAnMTVweCcpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChjYXJkVyAtIDQwKVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjYXJkWSArIChMLmNvbXBhY3QgPyA1OCA6IDc0KSk7XG5cbiAgICBjb25zdCBzY29yZUxibCA9IHRoaXMuZW5kQ29udGFpbmVyLmdldEJ5TmFtZSgnZW5kU2NvcmVMYmwnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBjb25zdCB0aXJMYmwgPSB0aGlzLmVuZENvbnRhaW5lci5nZXRCeU5hbWUoJ2VuZFRpckxibCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIGNvbnN0IGdyYWRlTGJsID0gdGhpcy5lbmRDb250YWluZXIuZ2V0QnlOYW1lKCdlbmRHcmFkZUxibCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIGNvbnN0IHBsYXlBZ2FpblR4dCA9IHRoaXMuZW5kQ29udGFpbmVyLmdldEJ5TmFtZSgncGxheUFnYWluVHh0JykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgICBjb25zdCBjMCA9IGNhcmRYICsgMjAgKyBib3hXICogMC41O1xuICAgIGNvbnN0IGMxID0gYzAgKyBib3hXICsgMTA7XG4gICAgY29uc3QgYzIgPSBjMSArIGJveFcgKyAxMDtcblxuICAgIHNjb3JlTGJsLnNldFBvc2l0aW9uKGMwLCBzdGF0WSArIDE4KTtcbiAgICB0aGlzLmVuZFNjb3JlVmFsLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcyMnB4JyA6ICcyNnB4Jykuc2V0UG9zaXRpb24oYzAsIHN0YXRZICsgc3RhdEggKiAwLjY1KTtcblxuICAgIHRpckxibC5zZXRQb3NpdGlvbihjMSwgc3RhdFkgKyAxOCk7XG4gICAgdGhpcy5lbmRUaXJWYWwuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzIycHgnIDogJzI2cHgnKS5zZXRQb3NpdGlvbihjMSwgc3RhdFkgKyBzdGF0SCAqIDAuNjUpO1xuXG4gICAgZ3JhZGVMYmwuc2V0UG9zaXRpb24oYzIsIHN0YXRZICsgMTgpO1xuICAgIHRoaXMuZW5kR3JhZGVWYWwuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzIycHgnIDogJzI2cHgnKS5zZXRQb3NpdGlvbihjMiwgc3RhdFkgKyBzdGF0SCAqIDAuNjUpO1xuXG4gICAgdGhpcy5lbmRUYWtlYXdheVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChjYXJkVyAtIDQ4KVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBzdGF0WSArIHN0YXRIICsgKEwuY29tcGFjdCA/IDQwIDogNTQpKTtcblxuICAgIHBsYXlBZ2FpblR4dC5zZXRQb3NpdGlvbihjeCwgYnRuWSk7XG4gICAgdGhpcy5lbmRQbGF5QWdhaW5ab25lLnNldFBvc2l0aW9uKGN4LCBidG5ZKS5zZXRTaXplKGJ0blcsIGJ0bkgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnbHVjb3NlVG9ZKGc6IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3QgaW5uZXIgPSB0aGlzLmxheW91dC5ncmFwaElubmVyO1xuICAgIGNvbnN0IG5vcm0gPSBQaGFzZXIuTWF0aC5DbGFtcCgoZyAtIEdMVUNPU0VfTUlOKSAvIChHTFVDT1NFX01BWCAtIEdMVUNPU0VfTUlOKSwgMCwgMSk7XG4gICAgcmV0dXJuIGlubmVyLnkgKyBpbm5lci5oICogKDEgLSBub3JtKTtcbiAgfVxuXG4gIHByaXZhdGUgem9uZUNvbG9ySGV4KHpvbmU6IEdsdWNvc2Vab25lKTogc3RyaW5nIHtcbiAgICBzd2l0Y2ggKHpvbmUpIHtcbiAgICAgIGNhc2UgJ29wdGltYWwnOiByZXR1cm4gJyMzNGQzOTknO1xuICAgICAgY2FzZSAnaHlwb19jYXV0aW9uJzpcbiAgICAgIGNhc2UgJ2h5cGVyX2NhdXRpb24nOiByZXR1cm4gJyNmYmJmMjQnO1xuICAgICAgY2FzZSAnaHlwb19kYW5nZXInOlxuICAgICAgY2FzZSAnaHlwZXJfZGFuZ2VyJzogcmV0dXJuICcjZmI3MTg1JztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHpvbmVDb2xvckludCh6b25lOiBHbHVjb3NlWm9uZSk6IG51bWJlciB7XG4gICAgc3dpdGNoICh6b25lKSB7XG4gICAgICBjYXNlICdvcHRpbWFsJzogcmV0dXJuIDB4MzRkMzk5O1xuICAgICAgY2FzZSAnaHlwb19jYXV0aW9uJzpcbiAgICAgIGNhc2UgJ2h5cGVyX2NhdXRpb24nOiByZXR1cm4gMHhmYmJmMjQ7XG4gICAgICBjYXNlICdoeXBvX2Rhbmdlcic6XG4gICAgICBjYXNlICdoeXBlcl9kYW5nZXInOiByZXR1cm4gMHhmYjcxODU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB6b25lTGFiZWwoem9uZTogR2x1Y29zZVpvbmUpOiBzdHJpbmcge1xuICAgIHN3aXRjaCAoem9uZSkge1xuICAgICAgY2FzZSAnb3B0aW1hbCc6IHJldHVybiAnT1BUSU1BTCc7XG4gICAgICBjYXNlICdoeXBvX2NhdXRpb24nOiByZXR1cm4gJ0xPVyBDQVVUSU9OJztcbiAgICAgIGNhc2UgJ2h5cGVyX2NhdXRpb24nOiByZXR1cm4gJ0hJR0ggQ0FVVElPTic7XG4gICAgICBjYXNlICdoeXBvX2Rhbmdlcic6IHJldHVybiAnSFlQT0dMWUNFTUlBISc7XG4gICAgICBjYXNlICdoeXBlcl9kYW5nZXInOiByZXR1cm4gJ0hZUEVSR0xZQ0VNSUEhJztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcERldGVybWluaXN0aWMoc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSAxIC8gNjA7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyBkdCkpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgdGhpcy5hZHZhbmNlRnJhbWUoZHQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMuYWR2YW5jZUZyYW1lKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZUZyYW1lKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcblxuICAgIGNvbnN0IGlzUGxheWluZyA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuc2ltLnBhdXNlZDtcblxuICAgIGlmIChpc1BsYXlpbmcpIHtcbiAgICAgIGNvbnN0IGluc09wZW4gPSB0aGlzLm92ZXJyaWRlVmFsdmVzID8gdGhpcy5vdmVycmlkZVZhbHZlcy5pbnN1bGluIDogKHRoaXMua2V5SW5zdWxpbiB8fCB0aGlzLnB0ckluc3VsaW4gfHwgdGhpcy5wYWRJbnN1bGluKTtcbiAgICAgIGNvbnN0IGdsdU9wZW4gPSB0aGlzLm92ZXJyaWRlVmFsdmVzID8gdGhpcy5vdmVycmlkZVZhbHZlcy5nbHVjYWdvbiA6ICh0aGlzLmtleUdsdWNhZ29uIHx8IHRoaXMucHRyR2x1Y2Fnb24gfHwgdGhpcy5wYWRHbHVjYWdvbik7XG4gICAgICB0aGlzLnNpbS5pbnN1bGluVmFsdmVPcGVuID0gaW5zT3BlbjtcbiAgICAgIHRoaXMuc2ltLmdsdWNhZ29uVmFsdmVPcGVuID0gZ2x1T3BlbjtcblxuICAgICAgaWYgKGluc09wZW4gJiYgIWdsdU9wZW4pIHRoaXMuYXVkaW8uc2V0VmFsdmVBY3RpdmUoJ2luc3VsaW4nKTtcbiAgICAgIGVsc2UgaWYgKGdsdU9wZW4gJiYgIWluc09wZW4pIHRoaXMuYXVkaW8uc2V0VmFsdmVBY3RpdmUoJ2dsdWNhZ29uJyk7XG4gICAgICBlbHNlIGlmIChpbnNPcGVuICYmIGdsdU9wZW4pIHRoaXMuYXVkaW8uc2V0VmFsdmVBY3RpdmUoJ2luc3VsaW4nKTtcbiAgICAgIGVsc2UgdGhpcy5hdWRpby5zZXRWYWx2ZUFjdGl2ZShudWxsKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaW0uaW5zdWxpblZhbHZlT3BlbiA9IGZhbHNlO1xuICAgICAgdGhpcy5zaW0uZ2x1Y2Fnb25WYWx2ZU9wZW4gPSBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLnNpbS5zdGVwKGR0LCB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcblxuICAgIC8vIEhlYXJ0YmVhdCAmIHdhcm5pbmcgcGlwIGF1ZGlvIGNhZGVuY2UgZHVyaW5nIGFjdGl2ZSBwbGF5XG4gICAgY29uc3QgYnBzID0gc25hcC5oZWFydEJwbSAvIDYwO1xuICAgIGNvbnN0IHByZXZCZWF0ID0gTWF0aC5mbG9vcih0aGlzLmhlYXJ0YmVhdFBoYXNlKTtcbiAgICB0aGlzLmhlYXJ0YmVhdFBoYXNlICs9IGR0ICogYnBzO1xuICAgIGNvbnN0IGN1cnJCZWF0ID0gTWF0aC5mbG9vcih0aGlzLmhlYXJ0YmVhdFBoYXNlKTtcbiAgICBpZiAoaXNQbGF5aW5nICYmIGN1cnJCZWF0ID4gcHJldkJlYXQpIHtcbiAgICAgIGNvbnN0IGludGVuc2l0eSA9IHNuYXAuem9uZSA9PT0gJ29wdGltYWwnID8gMC4xNSA6IHNuYXAuem9uZS5pbmNsdWRlcygnZGFuZ2VyJykgPyAxLjAgOiAwLjU1O1xuICAgICAgaWYgKHNuYXAuem9uZSAhPT0gJ29wdGltYWwnIHx8IHNuYXAuYWN0aXZlRXZlbnQubXVzY2xlRGVtYW5kID4gMC41KSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUhlYXJ0YmVhdChpbnRlbnNpdHkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChpc1BsYXlpbmcgJiYgc25hcC56b25lICE9PSAnb3B0aW1hbCcpIHtcbiAgICAgIHRoaXMud2FybmluZ1BpcFRpbWVyICs9IGR0O1xuICAgICAgY29uc3QgaW50ZXJ2YWwgPSBzbmFwLnpvbmUuaW5jbHVkZXMoJ2RhbmdlcicpID8gMC41NSA6IDEuMzU7XG4gICAgICBpZiAodGhpcy53YXJuaW5nUGlwVGltZXIgPj0gaW50ZXJ2YWwpIHtcbiAgICAgICAgdGhpcy53YXJuaW5nUGlwVGltZXIgPSAwO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlXYXJuaW5nUGlwKHNuYXAuem9uZS5pbmNsdWRlcygnZGFuZ2VyJykpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLndhcm5pbmdQaXBUaW1lciA9IDA7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZXZlbnRGbGFzaEFscGhhID4gMCkge1xuICAgICAgdGhpcy5ldmVudEZsYXNoQWxwaGEgPSBNYXRoLm1heCgwLCB0aGlzLmV2ZW50Rmxhc2hBbHBoYSAtIGR0ICogMC45KTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZUZsb3dQYXJ0aWNsZXMoZHQsIHNuYXApO1xuICAgIHRoaXMucmVuZGVyR3JhcGgoc25hcCk7XG4gICAgdGhpcy5yZW5kZXJPcmdhbk5ldHdvcmsoc25hcCk7XG4gICAgdGhpcy5yZW5kZXJIdWRBbmRWYWx2ZXMoc25hcCk7XG4gICAgdGhpcy5yZW5kZXJFZGdlR2xvd3Moc25hcCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZsb3dQYXJ0aWNsZXMoZHQ6IG51bWJlciwgc25hcDogU2ltdWxhdGlvblNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5wYXJ0aWNsZVNwYXduQWNjdW0gKz0gZHQ7XG4gICAgaWYgKHRoaXMucGFydGljbGVTcGF3bkFjY3VtID49IDAuMDgpIHtcbiAgICAgIHRoaXMucGFydGljbGVTcGF3bkFjY3VtID0gMDtcbiAgICAgIGlmIChzbmFwLmluc3VsaW5MZXZlbCA+IDAuMTIgJiYgdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIDwgNDgpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgdDogMCxcbiAgICAgICAgICBzcGVlZDogMC43ICsgc25hcC5pbnN1bGluTGV2ZWwgKiAwLjg1LFxuICAgICAgICAgIHBhdGg6IE1hdGgucmFuZG9tKCkgPCAwLjU1ID8gJ3BhbmNyZWFzX2xpdmVyJyA6ICdwYW5jcmVhc19tdXNjbGUnLFxuICAgICAgICAgIGNvbG9yOiAweDM4YmRmOCxcbiAgICAgICAgICBzaXplOiAzLjUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgaWYgKHNuYXAuZ2x1Y2Fnb25MZXZlbCA+IDAuMTIgJiYgc25hcC5nbHljb2dlbiA+IDIgJiYgdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIDwgNDgpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgdDogMCxcbiAgICAgICAgICBzcGVlZDogMC43ICsgc25hcC5nbHVjYWdvbkxldmVsICogMC44NSxcbiAgICAgICAgICBwYXRoOiAncGFuY3JlYXNfbGl2ZXInLFxuICAgICAgICAgIGNvbG9yOiAweGZiYmYyNCxcbiAgICAgICAgICBzaXplOiAzLjUsXG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB0OiAwLFxuICAgICAgICAgIHNwZWVkOiAwLjY1ICsgc25hcC5nbHVjYWdvbkxldmVsICogMC43NSxcbiAgICAgICAgICBwYXRoOiAnbGl2ZXJfYmxvb2QnLFxuICAgICAgICAgIGNvbG9yOiAweDM0ZDM5OSxcbiAgICAgICAgICBzaXplOiAzLjAsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgaWYgKHNuYXAuYWN0aXZlRXZlbnQubXVzY2xlRGVtYW5kID4gMC40ICYmIHRoaXMucGFydGljbGVzLmxlbmd0aCA8IDQ4KSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHQ6IDAsXG4gICAgICAgICAgc3BlZWQ6IDAuOTUsXG4gICAgICAgICAgcGF0aDogJ2Jsb29kX211c2NsZScsXG4gICAgICAgICAgY29sb3I6IDB4ODE4Y2Y4LFxuICAgICAgICAgIHNpemU6IDMuMCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICB0aGlzLnBhcnRpY2xlc1tpXS50ICs9IHRoaXMucGFydGljbGVzW2ldLnNwZWVkICogZHQ7XG4gICAgICBpZiAodGhpcy5wYXJ0aWNsZXNbaV0udCA+PSAxKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdyYXBoKHNuYXA6IFNpbXVsYXRpb25TbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdyYXBoR2Z4O1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBpbm5lciA9IEwuZ3JhcGhJbm5lcjtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIHpvbmVzXG4gICAgY29uc3QgeTIyMCA9IHRoaXMuZ2x1Y29zZVRvWSgyMjApO1xuICAgIGNvbnN0IHkxNjAgPSB0aGlzLmdsdWNvc2VUb1koQ0FVVElPTl9ISUdIKTtcbiAgICBjb25zdCB5MTMwID0gdGhpcy5nbHVjb3NlVG9ZKFRBUkdFVF9ISUdIKTtcbiAgICBjb25zdCB5ODAgPSB0aGlzLmdsdWNvc2VUb1koVEFSR0VUX0xPVyk7XG4gICAgY29uc3QgeTcwID0gdGhpcy5nbHVjb3NlVG9ZKENBVVRJT05fTE9XKTtcbiAgICBjb25zdCB5NDAgPSB0aGlzLmdsdWNvc2VUb1koNDApO1xuXG4gICAgLy8gUmVkIGRhbmdlciBiYW5kc1xuICAgIGcuZmlsbFN0eWxlKDB4ZjQzZjVlLCAwLjEzKTtcbiAgICBnLmZpbGxSZWN0KGlubmVyLngsIHkyMjAsIGlubmVyLncsIHkxNjAgLSB5MjIwKTtcbiAgICBnLmZpbGxSZWN0KGlubmVyLngsIHk3MCwgaW5uZXIudywgeTQwIC0geTcwKTtcblxuICAgIC8vIEFtYmVyIGNhdXRpb24gYmFuZHNcbiAgICBnLmZpbGxTdHlsZSgweGY1OWUwYiwgMC4xMCk7XG4gICAgZy5maWxsUmVjdChpbm5lci54LCB5MTYwLCBpbm5lci53LCB5MTMwIC0geTE2MCk7XG4gICAgZy5maWxsUmVjdChpbm5lci54LCB5ODAsIGlubmVyLncsIHk3MCAtIHk4MCk7XG5cbiAgICAvLyBFbWVyYWxkIHRhcmdldCBncmVlbiBiYW5kICg4MFx1MjAxMzEzMClcbiAgICBnLmZpbGxTdHlsZSgweDEwYjk4MSwgMC4xNyk7XG4gICAgZy5maWxsUmVjdChpbm5lci54LCB5MTMwLCBpbm5lci53LCB5ODAgLSB5MTMwKTtcblxuICAgIC8vIFN1YnRsZSB2ZXJ0aWNhbCBvc2NpbGxvc2NvcGUgZ3JpZCBsaW5lc1xuICAgIGcubGluZVN0eWxlKDEsIDB4MWUzYTVmLCAwLjM1KTtcbiAgICBjb25zdCBjb2xzID0gODtcbiAgICBmb3IgKGxldCBjID0gMDsgYyA8PSBjb2xzOyBjKyspIHtcbiAgICAgIGNvbnN0IGd4ID0gaW5uZXIueCArIChpbm5lci53ICogYykgLyBjb2xzO1xuICAgICAgZy5saW5lQmV0d2VlbihneCwgaW5uZXIueSwgZ3gsIGlubmVyLnkgKyBpbm5lci5oKTtcbiAgICB9XG5cbiAgICAvLyBIb3Jpem9udGFsIHRocmVzaG9sZCBsaW5lc1xuICAgIGcubGluZVN0eWxlKDEsIDB4ZjQzZjVlLCAwLjQ1KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGlubmVyLngsIHkxNjAsIGlubmVyLnggKyBpbm5lci53LCB5MTYwKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGlubmVyLngsIHk3MCwgaW5uZXIueCArIGlubmVyLncsIHk3MCk7XG5cbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4MzRkMzk5LCAwLjcpO1xuICAgIGcubGluZUJldHdlZW4oaW5uZXIueCwgeTEzMCwgaW5uZXIueCArIGlubmVyLncsIHkxMzApO1xuICAgIGcubGluZUJldHdlZW4oaW5uZXIueCwgeTgwLCBpbm5lci54ICsgaW5uZXIudywgeTgwKTtcblxuICAgIC8vIE1pZGxpbmUgMTA1XG4gICAgY29uc3QgeTEwNSA9IHRoaXMuZ2x1Y29zZVRvWSgxMDUpO1xuICAgIGcubGluZVN0eWxlKDEsIDB4MzRkMzk5LCAwLjI1KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGlubmVyLngsIHkxMDUsIGlubmVyLnggKyBpbm5lci53LCB5MTA1KTtcblxuICAgIC8vIEdyYXBoIGJvcmRlclxuICAgIGcubGluZVN0eWxlKDEsIDB4MjY0ODZkLCAwLjgpO1xuICAgIGcuc3Ryb2tlUmVjdChpbm5lci54LCBpbm5lci55LCBpbm5lci53LCBpbm5lci5oKTtcblxuICAgIC8vIEJsb29kIGdsdWNvc2UgcmVhbC10aW1lIG9zY2lsbGF0aW5nIHdhdmUgY3VydmVcbiAgICBjb25zdCBoaXN0ID0gdGhpcy5zaW0uaGlzdG9yeTtcbiAgICBpZiAoaGlzdC5sZW5ndGggPj0gMikge1xuICAgICAgY29uc3Qgd2luZG93U2VjID0gMjQ7XG4gICAgICBjb25zdCBsYXRlc3RUID0gaGlzdFtoaXN0Lmxlbmd0aCAtIDFdLnRpbWVTZWM7XG4gICAgICBjb25zdCBzdGFydFQgPSBsYXRlc3RUIC0gd2luZG93U2VjO1xuXG4gICAgICBjb25zdCBwdHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGNvbG9yOiBudW1iZXIgfVtdID0gW107XG4gICAgICBmb3IgKGNvbnN0IHMgb2YgaGlzdCkge1xuICAgICAgICBjb25zdCB1ID0gKHMudGltZVNlYyAtIHN0YXJ0VCkgLyB3aW5kb3dTZWM7XG4gICAgICAgIGlmICh1IDwgMCkgY29udGludWU7XG4gICAgICAgIHB0cy5wdXNoKHtcbiAgICAgICAgICB4OiBpbm5lci54ICsgdSAqIGlubmVyLncsXG4gICAgICAgICAgeTogdGhpcy5nbHVjb3NlVG9ZKHMuZ2x1Y29zZSksXG4gICAgICAgICAgY29sb3I6IHRoaXMuem9uZUNvbG9ySW50KHMuem9uZSksXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICBpZiAocHRzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIC8vIE91dGVyIGdsb3cgc3Ryb2tlXG4gICAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgZy5saW5lU3R5bGUoNiwgcHRzW2ldLmNvbG9yLCAwLjIyKTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHB0c1tpIC0gMV0ueCwgcHRzW2kgLSAxXS55LCBwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgICAgICB9XG4gICAgICAgIC8vIENyaXNwIGJyaWdodCBjb3JlIGxpbmVcbiAgICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgyLjUsIHB0c1tpXS5jb2xvciwgMC45OCk7XG4gICAgICAgICAgZy5saW5lQmV0d2VlbihwdHNbaSAtIDFdLngsIHB0c1tpIC0gMV0ueSwgcHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExlYWRpbmcgcG9pbnQgd2l0aCBwdWxzaW5nIGhhbG9cbiAgICAgICAgY29uc3QgaGVhZCA9IHB0c1twdHMubGVuZ3RoIC0gMV07XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA3KSAqIDAuMjU7XG4gICAgICAgIGcuZmlsbFN0eWxlKGhlYWQuY29sb3IsIDAuMjgpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoaGVhZC54LCBoZWFkLnksIDExICogcHVsc2UpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShoZWFkLngsIGhlYWQueSwgNC4yKTtcblxuICAgICAgICAvLyBTdWJ0bGUgc2NhbmxpbmVcbiAgICAgICAgZy5saW5lU3R5bGUoMSwgaGVhZC5jb2xvciwgMC4zNSk7XG4gICAgICAgIGcubGluZUJldHdlZW4oaGVhZC54LCBpbm5lci55LCBoZWFkLngsIGlubmVyLnkgKyBpbm5lci5oKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBNaW5pIEVDRyBoZWFydGJlYXQgcHVsc2UgaWNvbiBuZXh0IHRvIEJQTSB0ZXh0XG4gICAgY29uc3QgYmVhdEZyYWMgPSB0aGlzLmhlYXJ0YmVhdFBoYXNlICUgMTtcbiAgICBjb25zdCBlY2dXID0gTC5jb21wYWN0ID8gMzggOiA0ODtcbiAgICBjb25zdCBlY2dYID0gdGhpcy5icG1UZXh0LnggLSB0aGlzLmJwbVRleHQud2lkdGggLSBlY2dXIC0gODtcbiAgICBjb25zdCBlY2dZID0gdGhpcy5icG1UZXh0Lnk7XG4gICAgY29uc3QgZWNnQ29sID0gc25hcC56b25lID09PSAnb3B0aW1hbCcgPyAweDM0ZDM5OSA6IHNuYXAuem9uZS5pbmNsdWRlcygnZGFuZ2VyJykgPyAweGZiNzE4NSA6IDB4ZmJiZjI0O1xuICAgIGcubGluZVN0eWxlKDEuNiwgZWNnQ29sLCAwLjkpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMTY7IGkrKykge1xuICAgICAgY29uc3QgZiA9IGkgLyAxNjtcbiAgICAgIGNvbnN0IHB4ID0gZWNnWCArIGYgKiBlY2dXO1xuICAgICAgY29uc3QgZCA9IChmIC0gYmVhdEZyYWMgKyAxKSAlIDE7XG4gICAgICBsZXQgcHkgPSBlY2dZO1xuICAgICAgaWYgKGQgPCAwLjA4KSBweSA9IGVjZ1kgLSBNYXRoLnNpbigoZCAvIDAuMDgpICogTWF0aC5QSSkgKiA5O1xuICAgICAgZWxzZSBpZiAoZCA8IDAuMTQpIHB5ID0gZWNnWSArIE1hdGguc2luKCgoZCAtIDAuMDgpIC8gMC4wNikgKiBNYXRoLlBJKSAqIDQ7XG4gICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGVsc2UgZy5saW5lVG8ocHgsIHB5KTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBVcGRhdGUgZ3JhcGggdGV4dHNcbiAgICBjb25zdCByb3VuZGVkRyA9IE1hdGgucm91bmQoc25hcC5nbHVjb3NlKTtcbiAgICBjb25zdCB6SGV4ID0gdGhpcy56b25lQ29sb3JIZXgoc25hcC56b25lKTtcbiAgICB0aGlzLmdsdWNvc2VSZWFkb3V0VGV4dC5zZXRUZXh0KGAke3JvdW5kZWRHfWApLnNldENvbG9yKHpIZXgpO1xuXG4gICAgbGV0IGFycm93ID0gJ1x1MjE5Mic7XG4gICAgaWYgKHNuYXAuZ2x1Y29zZVZlbG9jaXR5ID4gNC41KSBhcnJvdyA9ICdcdTIxOTEnO1xuICAgIGVsc2UgaWYgKHNuYXAuZ2x1Y29zZVZlbG9jaXR5ID4gMS41KSBhcnJvdyA9ICdcdTIxOTcnO1xuICAgIGVsc2UgaWYgKHNuYXAuZ2x1Y29zZVZlbG9jaXR5IDwgLTQuNSkgYXJyb3cgPSAnXHUyMTkzJztcbiAgICBlbHNlIGlmIChzbmFwLmdsdWNvc2VWZWxvY2l0eSA8IC0xLjUpIGFycm93ID0gJ1x1MjE5OCc7XG4gICAgdGhpcy5nbHVjb3NlVW5pdFRleHQuc2V0VGV4dChgbWcvZEwgJHthcnJvd31gKS5zZXRDb2xvcih6SGV4KTtcblxuICAgIHRoaXMuem9uZUJhZGdlVGV4dC5zZXRUZXh0KHRoaXMuem9uZUxhYmVsKHNuYXAuem9uZSkpLnNldENvbG9yKHpIZXgpO1xuICAgIHRoaXMuYnBtVGV4dC5zZXRUZXh0KGBcdTI2NjUgJHtzbmFwLmhlYXJ0QnBtfSBCUE1gKS5zZXRDb2xvcihzbmFwLnpvbmUuaW5jbHVkZXMoJ2RhbmdlcicpID8gJyNmYjcxODUnIDogJyM5NGEzYjgnKTtcblxuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXJUZXh0XG4gICAgICAuc2V0VGV4dChzbmFwLmZlZWRiYWNrQmFubmVyKVxuICAgICAgLnNldENvbG9yKHNuYXAuem9uZS5pbmNsdWRlcygnZGFuZ2VyJykgPyAnI2ZkYTRhZicgOiBzbmFwLmluc3VsaW5MZXZlbCA+IDAuMjUgPyAnIzdkZDNmYycgOiBzbmFwLmdsdWNhZ29uTGV2ZWwgPiAwLjI1ID8gJyNmZGU2OGEnIDogJyM2ZWU3YjcnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyT3JnYW5OZXR3b3JrKHNuYXA6IFNpbXVsYXRpb25TbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLm9yZ2FuRmxvd0dmeDtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgcCA9IEwucGFuY3JlYXNQb3M7XG4gICAgY29uc3QgbCA9IEwubGl2ZXJQb3M7XG4gICAgY29uc3QgbSA9IEwubXVzY2xlUG9zO1xuXG4gICAgLy8gVmFzY3VsYXIgcGF0aHdheXNcbiAgICBjb25zdCBpbnNBY3RpdmUgPSBzbmFwLmluc3VsaW5MZXZlbCA+IDAuMTtcbiAgICBjb25zdCBnbHVBY3RpdmUgPSBzbmFwLmdsdWNhZ29uTGV2ZWwgPiAwLjEgJiYgc25hcC5nbHljb2dlbiA+IDI7XG4gICAgY29uc3QgbXVzQWN0aXZlID0gc25hcC5hY3RpdmVFdmVudC5tdXNjbGVEZW1hbmQgPiAwLjQgfHwgaW5zQWN0aXZlO1xuXG4gICAgLy8gUGFuY3JlYXMgLT4gTGl2ZXIgKGFuY2hvcmVkIGF0IGxlZnQgZmxhbmsgb2YgcGFuY3JlYXMgc28gbGFiZWwgc3RheXMgY2xlYXIpXG4gICAgY29uc3QgcExlZnRYID0gcC54IC0gTWF0aC5yb3VuZCg5NSAqIEwub3JnYW5TY2FsZSk7XG4gICAgY29uc3QgcFJpZ2h0WCA9IHAueCArIE1hdGgucm91bmQoOTUgKiBMLm9yZ2FuU2NhbGUpO1xuICAgIGNvbnN0IHBGbGFua1kgPSBwLnkgKyBNYXRoLnJvdW5kKDQ1ICogTC5vcmdhblNjYWxlKTtcblxuICAgIGcubGluZVN0eWxlKDMsIGdsdUFjdGl2ZSA/IDB4ZmJiZjI0IDogaW5zQWN0aXZlID8gMHgzOGJkZjggOiAweDFlM2E1ZiwgZ2x1QWN0aXZlIHx8IGluc0FjdGl2ZSA/IDAuNzUgOiAwLjUpO1xuICAgIGcubGluZUJldHdlZW4ocExlZnRYLCBwRmxhbmtZLCBsLnggKyA4LCBsLnkgLSAxNik7XG5cbiAgICAvLyBQYW5jcmVhcyAtPiBNdXNjbGUgKGFuY2hvcmVkIGF0IHJpZ2h0IGZsYW5rIG9mIHBhbmNyZWFzKVxuICAgIGcubGluZVN0eWxlKDMsIGluc0FjdGl2ZSA/IDB4MzhiZGY4IDogMHgxZTNhNWYsIGluc0FjdGl2ZSA/IDAuNzUgOiAwLjQ1KTtcbiAgICBnLmxpbmVCZXR3ZWVuKHBSaWdodFgsIHBGbGFua1ksIG0ueCAtIDgsIG0ueSAtIDE2KTtcblxuICAgIC8vIExpdmVyIDwtPiBNdXNjbGUgYmxvb2QgZXhjaGFuZ2UgbGluZVxuICAgIGcubGluZVN0eWxlKDIsIG11c0FjdGl2ZSA/IDB4MzRkMzk5IDogMHgxZTNhNWYsIG11c0FjdGl2ZSA/IDAuNTUgOiAwLjM1KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGwueCArIDE4LCBsLnksIG0ueCAtIDE4LCBtLnkpO1xuXG4gICAgLy8gT3JnYW4gYXVyYSBoYWxvc1xuICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA1LjUpICogMC4xMjtcbiAgICBjb25zdCBiYXNlUiA9IE1hdGgucm91bmQoMTE1ICogTC5vcmdhblNjYWxlKTtcblxuICAgIC8vIFBhbmNyZWFzIGF1cmFcbiAgICBpZiAoaW5zQWN0aXZlIHx8IGdsdUFjdGl2ZSkge1xuICAgICAgY29uc3QgY29sID0gc25hcC5pbnN1bGluTGV2ZWwgPj0gc25hcC5nbHVjYWdvbkxldmVsID8gMHgzOGJkZjggOiAweGZiYmYyNDtcbiAgICAgIGNvbnN0IHN0cmVuZ3RoID0gTWF0aC5tYXgoc25hcC5pbnN1bGluTGV2ZWwsIHNuYXAuZ2x1Y2Fnb25MZXZlbCk7XG4gICAgICBnLmZpbGxTdHlsZShjb2wsIDAuMTQgKyBzdHJlbmd0aCAqIDAuMjQpO1xuICAgICAgZy5maWxsQ2lyY2xlKHAueCwgcC55LCBiYXNlUiAqICgxLjEgKyBzdHJlbmd0aCAqIDAuMjIpICogcHVsc2UpO1xuICAgICAgdGhpcy5wYW5jcmVhc1Nwcml0ZS5zZXRTY2FsZShMLm9yZ2FuU2NhbGUgKiAoMSArIHN0cmVuZ3RoICogMC4wOCAqIHB1bHNlKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGFuY3JlYXNTcHJpdGUuc2V0U2NhbGUoTC5vcmdhblNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBMaXZlciBhdXJhXG4gICAgY29uc3QgbGl2ZXJBY3Rpdml0eSA9IE1hdGgubWF4KHNuYXAuaW5zdWxpbkxldmVsLCBzbmFwLmdsdWNhZ29uTGV2ZWwpO1xuICAgIGlmIChsaXZlckFjdGl2aXR5ID4gMC4xKSB7XG4gICAgICBjb25zdCBjb2wgPSBzbmFwLmluc3VsaW5MZXZlbCA+PSBzbmFwLmdsdWNhZ29uTGV2ZWwgPyAweDM0ZDM5OSA6IDB4ZmJiZjI0O1xuICAgICAgZy5maWxsU3R5bGUoY29sLCAwLjEyICsgbGl2ZXJBY3Rpdml0eSAqIDAuMjIpO1xuICAgICAgZy5maWxsQ2lyY2xlKGwueCwgbC55LCBiYXNlUiAqICgxLjA4ICsgbGl2ZXJBY3Rpdml0eSAqIDAuMikgKiBwdWxzZSk7XG4gICAgICB0aGlzLmxpdmVyU3ByaXRlLnNldFNjYWxlKEwub3JnYW5TY2FsZSAqICgxICsgbGl2ZXJBY3Rpdml0eSAqIDAuMDcgKiBwdWxzZSkpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxpdmVyU3ByaXRlLnNldFNjYWxlKEwub3JnYW5TY2FsZSk7XG4gICAgfVxuXG4gICAgLy8gTXVzY2xlIGF1cmFcbiAgICBjb25zdCBtdXNjbGVHbG93ID0gTWF0aC5tYXgoc25hcC5hY3RpdmVFdmVudC5tdXNjbGVEZW1hbmQsIHNuYXAuaW5zdWxpbkxldmVsICogMC44KTtcbiAgICBpZiAobXVzY2xlR2xvdyA+IDAuMikge1xuICAgICAgY29uc3QgY29sID0gc25hcC5hY3RpdmVFdmVudC5tdXNjbGVEZW1hbmQgPiAwLjUgPyAweDgxOGNmOCA6IDB4MzhiZGY4O1xuICAgICAgZy5maWxsU3R5bGUoY29sLCAwLjEgKyBtdXNjbGVHbG93ICogMC4yMik7XG4gICAgICBnLmZpbGxDaXJjbGUobS54LCBtLnksIGJhc2VSICogKDEuMDggKyBtdXNjbGVHbG93ICogMC4xOCkgKiBwdWxzZSk7XG4gICAgICB0aGlzLm11c2NsZVNwcml0ZS5zZXRTY2FsZShMLm9yZ2FuU2NhbGUgKiAoMSArIG11c2NsZUdsb3cgKiAwLjA3ICogcHVsc2UpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tdXNjbGVTcHJpdGUuc2V0U2NhbGUoTC5vcmdhblNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRlZCBob3Jtb25lL2dsdWNvc2UgcGFydGljbGVzIGFsb25nIHBhdGh3YXlzXG4gICAgZm9yIChjb25zdCBwdCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgbGV0IHN4ID0gcExlZnRYO1xuICAgICAgbGV0IHN5ID0gcEZsYW5rWTtcbiAgICAgIGxldCBleCA9IGwueCArIDg7XG4gICAgICBsZXQgZXkgPSBsLnkgLSAxNjtcbiAgICAgIGlmIChwdC5wYXRoID09PSAncGFuY3JlYXNfbXVzY2xlJykge1xuICAgICAgICBzeCA9IHBSaWdodFg7XG4gICAgICAgIHN5ID0gcEZsYW5rWTtcbiAgICAgICAgZXggPSBtLnggLSA4O1xuICAgICAgICBleSA9IG0ueSAtIDE2O1xuICAgICAgfSBlbHNlIGlmIChwdC5wYXRoID09PSAnbGl2ZXJfYmxvb2QnKSB7XG4gICAgICAgIHN4ID0gbC54O1xuICAgICAgICBzeSA9IGwueTtcbiAgICAgICAgZXggPSBMLm9yZ2FuUGFuZWwueCArIDg7XG4gICAgICAgIGV5ID0gbC55IC0gMjA7XG4gICAgICB9IGVsc2UgaWYgKHB0LnBhdGggPT09ICdibG9vZF9tdXNjbGUnKSB7XG4gICAgICAgIHN4ID0gbC54ICsgMTg7XG4gICAgICAgIHN5ID0gbC55O1xuICAgICAgICBleCA9IG0ueCAtIDE0O1xuICAgICAgICBleSA9IG0ueTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHB4ID0gUGhhc2VyLk1hdGguTGluZWFyKHN4LCBleCwgcHQudCk7XG4gICAgICBjb25zdCBweSA9IFBoYXNlci5NYXRoLkxpbmVhcihzeSwgZXksIHB0LnQpO1xuICAgICAgZy5maWxsU3R5bGUocHQuY29sb3IsIDAuMzUpO1xuICAgICAgZy5maWxsQ2lyY2xlKHB4LCBweSwgcHQuc2l6ZSAqIDEuOSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45NSk7XG4gICAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCBwdC5zaXplICogMC44NSk7XG4gICAgfVxuXG4gICAgLy8gT3JnYW4gbGl2ZSBzdGF0ZSBsYWJlbHNcbiAgICBpZiAoc25hcC5pbnN1bGluVmFsdmVPcGVuIHx8IHNuYXAuaW5zdWxpbkxldmVsID4gMC4yNSkge1xuICAgICAgdGhpcy5wYW5jcmVhc1N0YXRlTGFiZWwuc2V0VGV4dCgnSU5TVUxJTicpLnNldENvbG9yKCcjMzhiZGY4Jyk7XG4gICAgfSBlbHNlIGlmIChzbmFwLmdsdWNhZ29uVmFsdmVPcGVuIHx8IHNuYXAuZ2x1Y2Fnb25MZXZlbCA+IDAuMjUpIHtcbiAgICAgIHRoaXMucGFuY3JlYXNTdGF0ZUxhYmVsLnNldFRleHQoJ0dMVUNBR09OJykuc2V0Q29sb3IoJyNmYmJmMjQnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wYW5jcmVhc1N0YXRlTGFiZWwuc2V0VGV4dCgnU1RBTkRCWScpLnNldENvbG9yKCcjNjQ3NDhiJyk7XG4gICAgfVxuXG4gICAgaWYgKHNuYXAuaW5zdWxpbkxldmVsID4gMC4yMiAmJiBzbmFwLmluc3VsaW5MZXZlbCA+PSBzbmFwLmdsdWNhZ29uTGV2ZWwpIHtcbiAgICAgIHRoaXMubGl2ZXJTdGF0ZUxhYmVsLnNldFRleHQoJytTVE9SSU5HJykuc2V0Q29sb3IoJyMzNGQzOTknKTtcbiAgICB9IGVsc2UgaWYgKHNuYXAuZ2x1Y2Fnb25MZXZlbCA+IDAuMjIgJiYgc25hcC5nbHljb2dlbiA+IDIpIHtcbiAgICAgIHRoaXMubGl2ZXJTdGF0ZUxhYmVsLnNldFRleHQoJ1x1MjIxMlJFTEVBU0lORycpLnNldENvbG9yKCcjZmJiZjI0Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubGl2ZXJTdGF0ZUxhYmVsLnNldFRleHQoJ0JBTEFOQ0VEJykuc2V0Q29sb3IoJyM2NDc0OGInKTtcbiAgICB9XG5cbiAgICBpZiAoc25hcC5hY3RpdmVFdmVudC5tdXNjbGVEZW1hbmQgPiAwLjUpIHtcbiAgICAgIHRoaXMubXVzY2xlU3RhdGVMYWJlbC5zZXRUZXh0KCdCVVJOSU5HJykuc2V0Q29sb3IoJyNhNWI0ZmMnKTtcbiAgICB9IGVsc2UgaWYgKHNuYXAuaW5zdWxpbkxldmVsID4gMC4yNSkge1xuICAgICAgdGhpcy5tdXNjbGVTdGF0ZUxhYmVsLnNldFRleHQoJ1VQVEFLRScpLnNldENvbG9yKCcjMzhiZGY4Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubXVzY2xlU3RhdGVMYWJlbC5zZXRUZXh0KCdSRVNUSU5HJykuc2V0Q29sb3IoJyM2NDc0OGInKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZEFuZFZhbHZlcyhzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5odWRHZng7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIDEuIFRvcCBiYXIgdGV4dHNcbiAgICB0aGlzLmNsb2NrVGV4dC5zZXRUZXh0KHNuYXAuY2xvY2tMYWJlbCk7XG4gICAgdGhpcy5ldmVudE5hbWVUZXh0LnNldFRleHQoc25hcC5hY3RpdmVFdmVudC5uYW1lLnRvVXBwZXJDYXNlKCkpLnNldENvbG9yKHNuYXAuYWN0aXZlRXZlbnQuaGV4Q29sb3IpO1xuICAgIGlmIChzbmFwLnVwY29taW5nRXZlbnQpIHtcbiAgICAgIHRoaXMudXBjb21pbmdUZXh0LnNldFRleHQoYE5FWFQ6ICR7c25hcC51cGNvbWluZ0V2ZW50LnNob3J0TmFtZX0gaW4gJHtNYXRoLmNlaWwoc25hcC51cGNvbWluZ0luU2VjKX1zYCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudXBjb21pbmdUZXh0LnNldFRleHQoJ0ZJTkFMIFNUUkVUQ0ggVE8gU1VOUklTRScpO1xuICAgIH1cblxuICAgIHRoaXMuc2NvcmVWYWxUZXh0LnNldFRleHQoYCR7c25hcC5zY29yZX1gKTtcbiAgICB0aGlzLnRpclZhbFRleHQuc2V0VGV4dChgJHtzbmFwLnRpbWVJblJhbmdlUGN0fSVgKS5zZXRDb2xvcihzbmFwLnRpbWVJblJhbmdlUGN0ID49IDc1ID8gJyMzNGQzOTknIDogJyNmYmJmMjQnKTtcbiAgICB0aGlzLnN0YWJpbGl0eVZhbFRleHRcbiAgICAgIC5zZXRUZXh0KGAke01hdGgucm91bmQoc25hcC5zdGFiaWxpdHkpfSVgKVxuICAgICAgLnNldENvbG9yKHNuYXAuc3RhYmlsaXR5ID4gNjAgPyAnIzM0ZDM5OScgOiBzbmFwLnN0YWJpbGl0eSA+IDMwID8gJyNmYmJmMjQnIDogJyNmYjcxODUnKTtcblxuICAgIC8vIDIuIDI0LUhvdXIgVGltZWxpbmUgQmFyXG4gICAgY29uc3QgdGwgPSBMLnRpbWVsaW5lO1xuICAgIGcuZmlsbFN0eWxlKDB4MGQxZTMzLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh0bC54LCB0bC55LCB0bC53LCB0bC5oLCA0KTtcbiAgICBmb3IgKGNvbnN0IGV2IG9mIERBSUxZX1NDSEVEVUxFKSB7XG4gICAgICBjb25zdCBzeCA9IHRsLnggKyAoZXYuc3RhcnRIb3VyIC8gMjQpICogdGwudztcbiAgICAgIGNvbnN0IGV3ID0gTWF0aC5tYXgoNCwgKChldi5lbmRIb3VyIC0gZXYuc3RhcnRIb3VyKSAvIDI0KSAqIHRsLncpO1xuICAgICAgZy5maWxsU3R5bGUoZXYuY29sb3IsIGV2LmlkID09PSBzbmFwLmFjdGl2ZUV2ZW50LmlkID8gMC45NSA6IDAuNDUpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3Qoc3gsIHRsLnkgKyAxLCBldywgdGwuaCAtIDIsIDIpO1xuICAgIH1cbiAgICBjb25zdCBwbGF5aGVhZFggPSB0bC54ICsgUGhhc2VyLk1hdGguQ2xhbXAoc25hcC5zaW1Ib3VyT2Zmc2V0IC8gMjQsIDAsIDEpICogdGwudztcbiAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgZy5maWxsUmVjdChwbGF5aGVhZFggLSAxLjUsIHRsLnkgLSAyLCAzLCB0bC5oICsgNCk7XG5cbiAgICAvLyAzLiBQYXVzZSAmIE11dGUgYnV0dG9uIHBsYXRlc1xuICAgIGNvbnN0IGRyYXdTbWFsbEJ0biA9IChiOiBSZWN0Qm94LCBhY3RpdmU6IGJvb2xlYW4pID0+IHtcbiAgICAgIGcuZmlsbFN0eWxlKGFjdGl2ZSA/IDB4MTYzMjUyIDogMHgwYjFjMzAsIDAuOTUpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoYi54LCBiLnksIGIudywgYi5oLCA4KTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgYWN0aXZlID8gMHgzOGJkZjggOiAweDI2NDg2ZCwgMC45KTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoYi54LCBiLnksIGIudywgYi5oLCA4KTtcbiAgICB9O1xuICAgIGRyYXdTbWFsbEJ0bihMLnBhdXNlQnRuLCBzbmFwLnBhdXNlZCk7XG4gICAgZHJhd1NtYWxsQnRuKEwubXV0ZUJ0biwgIXRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcblxuICAgIC8vIDQuIEdseWNvZ2VuIFN0b3JlIFRhbmtcbiAgICBjb25zdCBnYiA9IEwuZ2x5Y29nZW5Cb3g7XG4gICAgY29uc3QgYmFyWCA9IGdiLnggKyA4O1xuICAgIGNvbnN0IGJhclkgPSBnYi55ICsgKEwuY29tcGFjdCA/IDIyIDogMjcpO1xuICAgIGNvbnN0IGJhclcgPSBnYi53IC0gMTY7XG4gICAgY29uc3QgYmFySCA9IEwuY29tcGFjdCA/IDE2IDogMjI7XG5cbiAgICBnLmZpbGxTdHlsZSgweDA5MTcyOCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgYmFyVywgYmFySCwgNik7XG5cbiAgICBjb25zdCBmaWxsVyA9IE1hdGgubWF4KDAsIChzbmFwLmdseWNvZ2VuIC8gMTAwKSAqIChiYXJXIC0gNCkpO1xuICAgIGNvbnN0IGdseWNDb2wgPSBzbmFwLmdseWNvZ2VuIDwgMTUgPyAweGZiNzE4NSA6IHNuYXAuZ2x5Y29nZW4gPCAzNSA/IDB4ZmJiZjI0IDogMHgzNGQzOTk7XG4gICAgaWYgKGZpbGxXID4gMikge1xuICAgICAgZy5maWxsU3R5bGUoZ2x5Y0NvbCwgMC45KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGJhclggKyAyLCBiYXJZICsgMiwgZmlsbFcsIGJhckggLSA0LCA0KTtcbiAgICB9XG4gICAgZy5saW5lU3R5bGUoMS4yLCBzbmFwLmxvd0dseWNvZ2VuV2FybmluZyA/IDB4ZmI3MTg1IDogMHgyNjQ4NmQsIDAuOTUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgYmFyVywgYmFySCwgNik7XG5cbiAgICB0aGlzLmdseWNvZ2VuUGN0VGV4dC5zZXRUZXh0KGAke01hdGgucm91bmQoc25hcC5nbHljb2dlbil9JWApLnNldENvbG9yKHNuYXAubG93R2x5Y29nZW5XYXJuaW5nID8gJyNmYjcxODUnIDogJyNmZmZmZmYnKTtcbiAgICBjb25zdCBibGlua09uID0gTWF0aC5mbG9vcih0aGlzLmFuaW1UaW1lICogNCkgJSAyID09PSAwO1xuICAgIHRoaXMuZ2x5Y29nZW5XYXJuVGV4dC5zZXRWaXNpYmxlKHNuYXAubG93R2x5Y29nZW5XYXJuaW5nICYmIGJsaW5rT24pO1xuXG4gICAgLy8gNS4gVHdpbiBIb3Jtb25lIFZhbHZlIEJ1dHRvbnMgKHdpdGggbGl2ZSBtb21lbnR1bSBmaWxsIGJhciEpXG4gICAgdGhpcy5kcmF3VmFsdmVCdXR0b24oXG4gICAgICBMLmluc3VsaW5CdG4sXG4gICAgICBzbmFwLmluc3VsaW5WYWx2ZU9wZW4sXG4gICAgICBzbmFwLmluc3VsaW5MZXZlbCxcbiAgICAgIDB4MGVhNWU5LFxuICAgICAgMHgzOGJkZjgsXG4gICAgICAweDA3MjQzYlxuICAgICk7XG4gICAgdGhpcy5kcmF3VmFsdmVCdXR0b24oXG4gICAgICBMLmdsdWNhZ29uQnRuLFxuICAgICAgc25hcC5nbHVjYWdvblZhbHZlT3BlbixcbiAgICAgIHNuYXAuZ2x1Y2Fnb25MZXZlbCxcbiAgICAgIDB4ZDk3NzA2LFxuICAgICAgMHhmYmJmMjQsXG4gICAgICAweDJlMWUwOFxuICAgICk7XG5cbiAgICAvLyA2LiBCbGlua2luZyB3YXJuaW5nIHBpcHMgaW4gZ3JhcGggY29ybmVycyB3aGVuIG91dCBvZiBvcHRpbWFsIHJhbmdlXG4gICAgaWYgKHNuYXAuem9uZSAhPT0gJ29wdGltYWwnKSB7XG4gICAgICBjb25zdCBwaXBDb2wgPSB0aGlzLnpvbmVDb2xvckludChzbmFwLnpvbmUpO1xuICAgICAgY29uc3QgcGlwQmxpbmsgPSBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogKHNuYXAuem9uZS5pbmNsdWRlcygnZGFuZ2VyJykgPyAxMSA6IDUpKSA+IDA7XG4gICAgICBpZiAocGlwQmxpbmspIHtcbiAgICAgICAgZy5maWxsU3R5bGUocGlwQ29sLCAxKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKEwuZ3JhcGhQYW5lbC54ICsgTC5ncmFwaFBhbmVsLncgLSAxNCwgTC5ncmFwaFBhbmVsLnkgKyBMLmdyYXBoUGFuZWwuaCAtIDE0LCA1KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKEwuZ3JhcGhQYW5lbC54ICsgMTQsIEwuZ3JhcGhQYW5lbC55ICsgTC5ncmFwaFBhbmVsLmggLSAxNCwgNSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VmFsdmVCdXR0b24oXG4gICAgYm94OiBSZWN0Qm94LFxuICAgIG9wZW46IGJvb2xlYW4sXG4gICAgaG9ybW9uZUxldmVsOiBudW1iZXIsXG4gICAgYmFzZUNvbDogbnVtYmVyLFxuICAgIGdsb3dDb2w6IG51bWJlcixcbiAgICBkYXJrRmlsbDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmh1ZEdmeDtcbiAgICBnLmZpbGxTdHlsZShvcGVuID8gYmFzZUNvbCA6IGRhcmtGaWxsLCBvcGVuID8gMC4zOCA6IDAuODgpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGJveC54LCBib3gueSwgYm94LncsIGJveC5oLCAxMik7XG5cbiAgICAvLyBBY3RpdmUgcGxhc21hIGhvcm1vbmUgbW9tZW50dW0gYmFyIGFsb25nIGJvdHRvbSBlZGdlIG9mIGJ1dHRvblxuICAgIGNvbnN0IG1vbVcgPSBNYXRoLm1heCgwLCBob3Jtb25lTGV2ZWwgKiAoYm94LncgLSAxNikpO1xuICAgIGcuZmlsbFN0eWxlKDB4MDYxMDFkLCAwLjkpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGJveC54ICsgOCwgYm94LnkgKyBib3guaCAtIDEwLCBib3gudyAtIDE2LCA1LCAzKTtcbiAgICBpZiAobW9tVyA+IDIpIHtcbiAgICAgIGcuZmlsbFN0eWxlKGdsb3dDb2wsIDAuOTUpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoYm94LnggKyA4LCBib3gueSArIGJveC5oIC0gMTAsIG1vbVcsIDUsIDMpO1xuICAgIH1cblxuICAgIC8vIENyaXNwIG91dGVyIGJvcmRlciArIGFjdGl2ZSBnbG93XG4gICAgaWYgKG9wZW4pIHtcbiAgICAgIGcubGluZVN0eWxlKDUsIGdsb3dDb2wsIDAuMjUpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChib3gueCAtIDIsIGJveC55IC0gMiwgYm94LncgKyA0LCBib3guaCArIDQsIDE0KTtcbiAgICB9XG4gICAgZy5saW5lU3R5bGUob3BlbiA/IDIuNSA6IDEuOCwgb3BlbiA/IGdsb3dDb2wgOiBiYXNlQ29sLCBvcGVuID8gMSA6IDAuNzgpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoYm94LngsIGJveC55LCBib3gudywgYm94LmgsIDEyKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRWRnZUdsb3dzKHNuYXA6IFNpbXVsYXRpb25TbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmVkZ2VHbG93R2Z4O1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBFdmVudCB0cmFuc2l0aW9uIGZsYXNoXG4gICAgaWYgKHRoaXMuZXZlbnRGbGFzaEFscGhhID4gMC4wMSkge1xuICAgICAgZy5saW5lU3R5bGUoNiwgdGhpcy5ldmVudEZsYXNoQ29sb3IsIHRoaXMuZXZlbnRGbGFzaEFscGhhKTtcbiAgICAgIGcuc3Ryb2tlUmVjdCgzLCAzLCBMLncgLSA2LCBMLmggLSA2KTtcbiAgICB9XG5cbiAgICAvLyBab25lIGVkZ2UgdmlnbmV0dGUgcHVsc2VcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHpDb2wgPSB0aGlzLnpvbmVDb2xvckludChzbmFwLnpvbmUpO1xuICAgIGxldCBhbHBoYSA9IDA7XG4gICAgbGV0IHRoaWNrbmVzcyA9IDQ7XG5cbiAgICBpZiAoc25hcC56b25lID09PSAnb3B0aW1hbCcpIHtcbiAgICAgIGFscGhhID0gMC4wOCArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAyLjIpICogMC4wNDtcbiAgICAgIHRoaWNrbmVzcyA9IDM7XG4gICAgfSBlbHNlIGlmIChzbmFwLnpvbmUgPT09ICdoeXBvX2NhdXRpb24nIHx8IHNuYXAuem9uZSA9PT0gJ2h5cGVyX2NhdXRpb24nKSB7XG4gICAgICBhbHBoYSA9IDAuMjIgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNS4wKSAqIDAuMTI7XG4gICAgICB0aGlja25lc3MgPSA2O1xuICAgIH0gZWxzZSB7XG4gICAgICBhbHBoYSA9IDAuNDIgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMTAuMCkgKiAwLjI1O1xuICAgICAgdGhpY2tuZXNzID0gMTA7XG4gICAgfVxuXG4gICAgZy5saW5lU3R5bGUodGhpY2tuZXNzLCB6Q29sLCBhbHBoYSk7XG4gICAgZy5zdHJva2VSZWN0KHRoaWNrbmVzcyAqIDAuNSwgdGhpY2tuZXNzICogMC41LCBMLncgLSB0aGlja25lc3MsIEwuaCAtIHRoaWNrbmVzcyk7XG4gIH1cbn1cbiIsICJleHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbUVsOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuXG4gIC8vIENvbnRpbnVvdXMgdmFsdmUgc291bmQgbm9kZXNcbiAgcHJpdmF0ZSB2YWx2ZUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdmFsdmVPc2M6IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdmFsdmVOb2lzZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWN0aXZlVmFsdmU6ICdpbnN1bGluJyB8ICdnbHVjYWdvbicgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBub2lzZUJ1ZmZlcjogQXVkaW9CdWZmZXIgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuY3R4ICYmIHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgdGhpcy5pbml0QmdtKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmJnbUVsICYmICF0aGlzLm11dGVkICYmIHRoaXMuYmdtRWwucGF1c2VkKSB7XG4gICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpbml0QmdtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbUVsKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGVsID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vYW1iaWVudF9wdWxzZS5tcDMnKTtcbiAgICAgIGVsLmxvb3AgPSB0cnVlO1xuICAgICAgZWwudm9sdW1lID0gdGhpcy5tdXRlZCA/IDAgOiAwLjI0O1xuICAgICAgZWwucHJlbG9hZCA9ICdhdXRvJztcbiAgICAgIHRoaXMuYmdtRWwgPSBlbDtcbiAgICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgICBlbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gQXVkaW8gZWxlbWVudCBvcHRpb25hbFxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICBpZiAodGhpcy5iZ21FbCkge1xuICAgICAgdGhpcy5iZ21FbC52b2x1bWUgPSB0aGlzLm11dGVkID8gMCA6IDAuMjQ7XG4gICAgICBpZiAoIXRoaXMubXV0ZWQgJiYgdGhpcy51bmxvY2tlZCAmJiB0aGlzLmJnbUVsLnBhdXNlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLnNldFZhbHZlQWN0aXZlKG51bGwpO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Tm9pc2VCdWZmZXIoKTogQXVkaW9CdWZmZXIgfCBudWxsIHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm4gbnVsbDtcbiAgICBpZiAodGhpcy5ub2lzZUJ1ZmZlcikgcmV0dXJuIHRoaXMubm9pc2VCdWZmZXI7XG4gICAgY29uc3QgbGVuID0gdGhpcy5jdHguc2FtcGxlUmF0ZSAqIDEuNTtcbiAgICBjb25zdCBidWYgPSB0aGlzLmN0eC5jcmVhdGVCdWZmZXIoMSwgbGVuLCB0aGlzLmN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGRhdGFbaV0gPSBNYXRoLnJhbmRvbSgpICogMiAtIDE7XG4gICAgfVxuICAgIHRoaXMubm9pc2VCdWZmZXIgPSBidWY7XG4gICAgcmV0dXJuIGJ1ZjtcbiAgfVxuXG4gIHB1YmxpYyBzZXRWYWx2ZUFjdGl2ZSh2YWx2ZTogJ2luc3VsaW4nIHwgJ2dsdWNhZ29uJyB8IG51bGwpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHggfHwgIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHZhbHZlID0gbnVsbDtcbiAgICB9XG4gICAgaWYgKHRoaXMuYWN0aXZlVmFsdmUgPT09IHZhbHZlKSByZXR1cm47XG5cbiAgICAvLyBUZWFyIGRvd24gcHJldmlvdXMgdmFsdmUgaHVtIHNtb290aGx5XG4gICAgaWYgKHRoaXMudmFsdmVHYWluICYmIHRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMudmFsdmVHYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKG5vdyk7XG4gICAgICAgIHRoaXMudmFsdmVHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAuMDAwMSwgbm93LCAwLjA0KTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBpZ25vcmVcbiAgICAgIH1cbiAgICAgIGNvbnN0IG9sZE9zYyA9IHRoaXMudmFsdmVPc2M7XG4gICAgICBjb25zdCBvbGROb2lzZSA9IHRoaXMudmFsdmVOb2lzZTtcbiAgICAgIHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICB0cnkgeyBvbGRPc2M/LnN0b3AoKTsgfSBjYXRjaCB7IC8qIGlnbm9yZSAqLyB9XG4gICAgICAgIHRyeSB7IG9sZE5vaXNlPy5zdG9wKCk7IH0gY2F0Y2ggeyAvKiBpZ25vcmUgKi8gfVxuICAgICAgfSwgMTUwKTtcbiAgICAgIHRoaXMudmFsdmVHYWluID0gbnVsbDtcbiAgICAgIHRoaXMudmFsdmVPc2MgPSBudWxsO1xuICAgICAgdGhpcy52YWx2ZU5vaXNlID0gbnVsbDtcbiAgICB9XG5cbiAgICB0aGlzLmFjdGl2ZVZhbHZlID0gdmFsdmU7XG4gICAgaWYgKCF2YWx2ZSB8fCAhdGhpcy5jdHgpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG1hc3RlckdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgbWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBtYXN0ZXJHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjA3NSwgbm93ICsgMC4wOCk7XG4gICAgbWFzdGVyR2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcblxuICAgIC8vIFJlc29uYW50IGJpby1zeW50aCB0b25lXG4gICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUodmFsdmUgPT09ICdpbnN1bGluJyA/IDQ0MCA6IDI5My42Niwgbm93KTtcbiAgICBjb25zdCBvc2NHYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zY0dhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjQyLCBub3cpO1xuICAgIG9zYy5jb25uZWN0KG9zY0dhaW4pO1xuICAgIG9zY0dhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICBvc2Muc3RhcnQobm93KTtcblxuICAgIC8vIFNvZnQgZmlsdGVyZWQgdmFsdmUgaGlzc1xuICAgIGNvbnN0IGJ1ZiA9IHRoaXMuZ2V0Tm9pc2VCdWZmZXIoKTtcbiAgICBsZXQgbm9pc2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZSB8IG51bGwgPSBudWxsO1xuICAgIGlmIChidWYpIHtcbiAgICAgIG5vaXNlID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBub2lzZS5idWZmZXIgPSBidWY7XG4gICAgICBub2lzZS5sb29wID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGZpbHRlciA9IHRoaXMuY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSh2YWx2ZSA9PT0gJ2luc3VsaW4nID8gMTg1MCA6IDEyMDAsIG5vdyk7XG4gICAgICBmaWx0ZXIuUS5zZXRWYWx1ZUF0VGltZSgyLjIsIG5vdyk7XG4gICAgICBjb25zdCBuR2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG5HYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yOCwgbm93KTtcbiAgICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgIGZpbHRlci5jb25uZWN0KG5HYWluKTtcbiAgICAgIG5HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBub2lzZS5zdGFydChub3cpO1xuICAgIH1cblxuICAgIHRoaXMudmFsdmVHYWluID0gbWFzdGVyR2FpbjtcbiAgICB0aGlzLnZhbHZlT3NjID0gb3NjO1xuICAgIHRoaXMudmFsdmVOb2lzZSA9IG5vaXNlO1xuXG4gICAgLy8gU29mdCBvbnNldCBjaGltZVxuICAgIHRoaXMucGxheVZhbHZlQ2hpbWUodmFsdmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5VmFsdmVDaGltZSh2YWx2ZTogJ2luc3VsaW4nIHwgJ2dsdWNhZ29uJyk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBjb25zdCBzdGFydEZyZXEgPSB2YWx2ZSA9PT0gJ2luc3VsaW4nID8gNjYwIDogMzkyO1xuICAgIGNvbnN0IGVuZEZyZXEgPSB2YWx2ZSA9PT0gJ2luc3VsaW4nID8gNTI4IDogNDk0O1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoc3RhcnRGcmVxLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShlbmRGcmVxLCBub3cgKyAwLjEyKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wNiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIDAuMTQpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xNSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUhlYXJ0YmVhdChpbnRlbnNpdHk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IHZvbCA9IDAuMDQ1ICsgaW50ZW5zaXR5ICogMC4wNjU7XG5cbiAgICAvLyBMdWJcbiAgICB0aGlzLnNjaGVkdWxlVGh1bXAobm93LCA3MiwgNDIsIHZvbCwgMC4wOSk7XG4gICAgLy8gRHViXG4gICAgdGhpcy5zY2hlZHVsZVRodW1wKG5vdyArIDAuMTQsIDg4LCA0OCwgdm9sICogMC43MiwgMC4wOCk7XG4gIH1cblxuICBwcml2YXRlIHNjaGVkdWxlVGh1bXAodGltZTogbnVtYmVyLCBmMDogbnVtYmVyLCBmMTogbnVtYmVyLCB2b2w6IG51bWJlciwgZHVyOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmMCwgdGltZSk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGYxLCB0aW1lICsgZHVyKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCB0aW1lKTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodm9sLCB0aW1lICsgMC4wMTIpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgdGltZSArIGR1cik7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBvc2Muc3RhcnQodGltZSk7XG4gICAgb3NjLnN0b3AodGltZSArIGR1ciArIDAuMDEpO1xuICB9XG5cbiAgcHVibGljIHBsYXlXYXJuaW5nUGlwKGlzQ3JpdGljYWw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHggfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGlzQ3JpdGljYWwgPyA5ODAgOiA3NDAsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoaXNDcml0aWNhbCA/IDAuMDggOiAwLjA0NSwgbm93ICsgMC4wMSk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyAoaXNDcml0aWNhbCA/IDAuMTEgOiAwLjA4KSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjEzKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RXZlbnRBbGVydCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHggfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBmcmVxcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5XTtcbiAgICBmcmVxcy5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA3NTtcbiAgICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjA1NSwgdCArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgdCArIDAuMjIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMjQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlVaUNsaWNrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg4NDAsIG5vdyArIDAuMDUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA1LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMC4wNik7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA3KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RW5kRmFuZmFyZSh2aWN0b3J5OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zZXRWYWx2ZUFjdGl2ZShudWxsKTtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHggfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IHZpY3RvcnkgPyBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XSA6IFszOTIsIDM0OS4yMywgMzExLjEzLCAyNjEuNjNdO1xuICAgIG5vdGVzLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmN0eCkgcmV0dXJuO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMTE7XG4gICAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMDc1LCB0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHQgKyAwLjM2KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjM4KTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFNhdmVSZWNvcmQgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnZ2x1Y29zZV90aGVybW9zdGF0X3YxJztcbmNvbnN0IG1lbW9yeVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuY29uc3QgREVGQVVMVF9SRUNPUkQ6IFNhdmVSZWNvcmQgPSB7XG4gIGJlc3RTY29yZTogMCxcbiAgYmVzdFRpbWVJblJhbmdlOiAwLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiByZWFkTG9jYWxGYWxsYmFjayhrZXk6IHN0cmluZyk6IHN0cmluZyB8IG51bGwge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG1lbW9yeVN0b3JlLmdldChrZXkpID8/IG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbEZhbGxiYWNrKGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nKTogdm9pZCB7XG4gIG1lbW9yeVN0b3JlLnNldChrZXksIHZhbHVlKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCB2YWx1ZSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBTZWN1cml0eUVycm9yIGluIHNhbmRib3hlZCBpZnJhbWVzXG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlUmVjb3JkKCk6IFByb21pc2U8U2F2ZVJlY29yZD4ge1xuICB0cnkge1xuICAgIGxldCByYXc6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZT8uZ2V0KSB7XG4gICAgICBjb25zdCB0aW1lb3V0ID0gbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNTAwKSk7XG4gICAgICByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW3dpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2UuZ2V0KFNUT1JBR0VfS0VZKSwgdGltZW91dF0pO1xuICAgIH0gZWxzZSB7XG4gICAgICByYXcgPSByZWFkTG9jYWxGYWxsYmFjayhTVE9SQUdFX0tFWSk7XG4gICAgfVxuICAgIGlmICghcmF3KSByZXR1cm4geyAuLi5ERUZBVUxUX1JFQ09SRCB9O1xuICAgIGNvbnN0IHBhcnNlZCA9IEpTT04ucGFyc2UocmF3KSBhcyBQYXJ0aWFsPFNhdmVSZWNvcmQ+O1xuICAgIHJldHVybiB7XG4gICAgICBiZXN0U2NvcmU6IHR5cGVvZiBwYXJzZWQuYmVzdFNjb3JlID09PSAnbnVtYmVyJyA/IHBhcnNlZC5iZXN0U2NvcmUgOiAwLFxuICAgICAgYmVzdFRpbWVJblJhbmdlOiB0eXBlb2YgcGFyc2VkLmJlc3RUaW1lSW5SYW5nZSA9PT0gJ251bWJlcicgPyBwYXJzZWQuYmVzdFRpbWVJblJhbmdlIDogMCxcbiAgICAgIG11dGVkOiB0eXBlb2YgcGFyc2VkLm11dGVkID09PSAnYm9vbGVhbicgPyBwYXJzZWQubXV0ZWQgOiBmYWxzZSxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1JFQ09SRCB9O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwZXJzaXN0U2F2ZVJlY29yZChyZWNvcmQ6IFNhdmVSZWNvcmQpOiB2b2lkIHtcbiAgY29uc3QgcGF5bG9hZCA9IEpTT04uc3RyaW5naWZ5KHJlY29yZCk7XG4gIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZT8uc2V0KSB7XG4gICAgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIHBheWxvYWQpLmNhdGNoKCgpID0+IHt9KTtcbiAgfSBlbHNlIHtcbiAgICB3cml0ZUxvY2FsRmFsbGJhY2soU1RPUkFHRV9LRVksIHBheWxvYWQpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0NvYXJzZVBvaW50ZXIoKTogYm9vbGVhbiB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxufVxuIiwgImltcG9ydCB7IERhaWx5RXZlbnQsIEdsdWNvc2VTYW1wbGUsIEdsdWNvc2Vab25lLCBTaW11bGF0aW9uU25hcHNob3QgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdMVUNPU0VfTUlOID0gNDA7XG5leHBvcnQgY29uc3QgR0xVQ09TRV9NQVggPSAyMjA7XG5leHBvcnQgY29uc3QgVEFSR0VUX0xPVyA9IDgwO1xuZXhwb3J0IGNvbnN0IFRBUkdFVF9ISUdIID0gMTMwO1xuZXhwb3J0IGNvbnN0IENBVVRJT05fTE9XID0gNzA7XG5leHBvcnQgY29uc3QgQ0FVVElPTl9ISUdIID0gMTYwO1xuZXhwb3J0IGNvbnN0IFRPVEFMX0NZQ0xFX1NFQyA9IDEyMDsgLy8gMjQgc2ltdWxhdGVkIGhvdXJzICg1cyBwZXIgc2ltdWxhdGVkIGhvdXIpXG5cbmV4cG9ydCBjb25zdCBCQVNFTElORV9FVkVOVDogRGFpbHlFdmVudCA9IHtcbiAgaWQ6ICdiYXNlbGluZScsXG4gIG5hbWU6ICdSZXN0aW5nIEhvbWVvc3Rhc2lzJyxcbiAgc2hvcnROYW1lOiAnUkVTVElORycsXG4gIHN0YXJ0SG91cjogMCxcbiAgZW5kSG91cjogMjQsXG4gIGdsdWNvc2VEZWx0YVBlclNlYzogLTAuNyxcbiAgbXVzY2xlRGVtYW5kOiAwLjEyLFxuICBub2lzZUFtcDogMC4zNSxcbiAgbm9pc2VGcmVxOiAwLjM1LFxuICBjb2xvcjogMHgzOGJkZjgsXG4gIGhleENvbG9yOiAnIzM4YmRmOCcsXG4gIGtpbmQ6ICdiYXNlbGluZScsXG4gIGJpb1RpcDogJ1N0ZWFkeSBiYXNhbCBtZXRhYm9saXNtIFx1MjAxNCBwcmVwYXJlIGZvciB0aGUgbmV4dCBzaGlmdC4nLFxufTtcblxuZXhwb3J0IGNvbnN0IERBSUxZX1NDSEVEVUxFOiBEYWlseUV2ZW50W10gPSBbXG4gIHtcbiAgICBpZDogJ2JyZWFrZmFzdCcsXG4gICAgbmFtZTogJ01vcm5pbmcgQnJlYWtmYXN0IFNwaWtlJyxcbiAgICBzaG9ydE5hbWU6ICdCUkVBS0ZBU1QnLFxuICAgIHN0YXJ0SG91cjogMC41LCAvLyAwNzozMCBBTVxuICAgIGVuZEhvdXI6IDMuMCwgLy8gMTA6MDAgQU1cbiAgICBnbHVjb3NlRGVsdGFQZXJTZWM6IDEyLjUsXG4gICAgbXVzY2xlRGVtYW5kOiAwLjE1LFxuICAgIG5vaXNlQW1wOiAwLjksXG4gICAgbm9pc2VGcmVxOiAwLjUsXG4gICAgY29sb3I6IDB4ZjU5ZTBiLFxuICAgIGhleENvbG9yOiAnI2Y1OWUwYicsXG4gICAga2luZDogJ21lYWwnLFxuICAgIGJpb1RpcDogJ0NhcmJzIGFic29yYmVkISBSZWxlYXNlIElOU1VMSU4gc28gbGl2ZXIgJiBtdXNjbGUgc3RvcmUgZ2x5Y29nZW4uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FmZmVpbmUnLFxuICAgIG5hbWU6ICdNaWRkYXkgQ2FmZmVpbmUgU3VyZ2UnLFxuICAgIHNob3J0TmFtZTogJ0NBRkZFSU5FJyxcbiAgICBzdGFydEhvdXI6IDQuMCwgLy8gMTE6MDAgQU1cbiAgICBlbmRIb3VyOiA1LjgsIC8vIDEyOjQ4IFBNXG4gICAgZ2x1Y29zZURlbHRhUGVyU2VjOiA5LjIsXG4gICAgbXVzY2xlRGVtYW5kOiAwLjIsXG4gICAgbm9pc2VBbXA6IDIuOCxcbiAgICBub2lzZUZyZXE6IDEuNCxcbiAgICBjb2xvcjogMHhmYmJmMjQsXG4gICAgaGV4Q29sb3I6ICcjZmJiZjI0JyxcbiAgICBraW5kOiAnY2FmZmVpbmUnLFxuICAgIGJpb1RpcDogJ0NhZmZlaW5lIHRyaWdnZXJzIGxpdmVyIGdsdWNvc2UgcmVsZWFzZSBcdTIwMTQgcHVsc2UgSU5TVUxJTiBnZW50bHkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWRyZW5hbGluZScsXG4gICAgbmFtZTogJ0FkcmVuYWxpbmUgU3RyZXNzIFNwaWtlJyxcbiAgICBzaG9ydE5hbWU6ICdBRFJFTkFMSU5FJyxcbiAgICBzdGFydEhvdXI6IDYuOCwgLy8gMDE6NDggUE1cbiAgICBlbmRIb3VyOiA4LjQsIC8vIDAzOjI0IFBNXG4gICAgZ2x1Y29zZURlbHRhUGVyU2VjOiAxMC44LFxuICAgIG11c2NsZURlbWFuZDogMC4zNSxcbiAgICBub2lzZUFtcDogMy44LFxuICAgIG5vaXNlRnJlcTogMS45LFxuICAgIGNvbG9yOiAweGY0M2Y1ZSxcbiAgICBoZXhDb2xvcjogJyNmNDNmNWUnLFxuICAgIGtpbmQ6ICdhZHJlbmFsaW5lJyxcbiAgICBiaW9UaXA6ICdGaWdodC1vci1mbGlnaHQgc3VyZ2UhIENvdW50ZXIgdGhlIHNwaWtlIHdpdGhvdXQgb3ZlcnNob290aW5nLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NvY2NlcicsXG4gICAgbmFtZTogJ0FmdGVybm9vbiBTb2NjZXIgUHJhY3RpY2UnLFxuICAgIHNob3J0TmFtZTogJ1NPQ0NFUicsXG4gICAgc3RhcnRIb3VyOiA5LjIsIC8vIDA0OjEyIFBNXG4gICAgZW5kSG91cjogMTIuMCwgLy8gMDc6MDAgUE1cbiAgICBnbHVjb3NlRGVsdGFQZXJTZWM6IC0xMy41LFxuICAgIG11c2NsZURlbWFuZDogMC45NSxcbiAgICBub2lzZUFtcDogMS44LFxuICAgIG5vaXNlRnJlcTogMS4xLFxuICAgIGNvbG9yOiAweDNiODJmNixcbiAgICBoZXhDb2xvcjogJyMzYjgyZjYnLFxuICAgIGtpbmQ6ICdleGVyY2lzZScsXG4gICAgYmlvVGlwOiAnTXVzY2xlcyBidXJuaW5nIGdsdWNvc2UgZmFzdCEgUmVsZWFzZSBHTFVDQUdPTiB0byB0YXAgbGl2ZXIgZ2x5Y29nZW4uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGVhdHdhdmUnLFxuICAgIG5hbWU6ICdUcm9waWNhbCBIZWF0IFdhdmUnLFxuICAgIHNob3J0TmFtZTogJ0hFQVQgV0FWRScsXG4gICAgc3RhcnRIb3VyOiAxMi44LCAvLyAwNzo0OCBQTVxuICAgIGVuZEhvdXI6IDE0LjQsIC8vIDA5OjI0IFBNXG4gICAgZ2x1Y29zZURlbHRhUGVyU2VjOiAtNi44LFxuICAgIG11c2NsZURlbWFuZDogMC40NSxcbiAgICBub2lzZUFtcDogMy40LFxuICAgIG5vaXNlRnJlcTogMS4zLFxuICAgIGNvbG9yOiAweGZiNzE4NSxcbiAgICBoZXhDb2xvcjogJyNmYjcxODUnLFxuICAgIGtpbmQ6ICdoZWF0JyxcbiAgICBiaW9UaXA6ICdIZWF0IHN0cmVzcyBzcGVlZHMgbWV0YWJvbGlzbSAmIGZsdWN0dWF0ZXMgZ2x1Y29zZSBcdTIwMTQgc3RheSBhbGVydCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzbmFjaycsXG4gICAgbmFtZTogJ0V2ZW5pbmcgQ2FyYiBSZWNvdmVyeScsXG4gICAgc2hvcnROYW1lOiAnRVZFTklORyBNRUFMJyxcbiAgICBzdGFydEhvdXI6IDE1LjIsIC8vIDEwOjEyIFBNXG4gICAgZW5kSG91cjogMTcuMiwgLy8gMTI6MTIgQU1cbiAgICBnbHVjb3NlRGVsdGFQZXJTZWM6IDExLjQsXG4gICAgbXVzY2xlRGVtYW5kOiAwLjEyLFxuICAgIG5vaXNlQW1wOiAwLjgsXG4gICAgbm9pc2VGcmVxOiAwLjUsXG4gICAgY29sb3I6IDB4MzRkMzk5LFxuICAgIGhleENvbG9yOiAnIzM0ZDM5OScsXG4gICAga2luZDogJ21lYWwnLFxuICAgIGJpb1RpcDogJ1JlZmlsbCBHTFlDT0dFTiB3aXRoIElOU1VMSU4gYmVmb3JlIG92ZXJuaWdodCBmYXN0aW5nIGJlZ2lucyEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmYXN0aW5nJyxcbiAgICBuYW1lOiAnT3Zlcm5pZ2h0IEZhc3RpbmcnLFxuICAgIHNob3J0TmFtZTogJ0ZBU1RJTkcnLFxuICAgIHN0YXJ0SG91cjogMTguMiwgLy8gMDE6MTIgQU1cbiAgICBlbmRIb3VyOiAyMy40LCAvLyAwNjoyNCBBTVxuICAgIGdsdWNvc2VEZWx0YVBlclNlYzogLTcuOCxcbiAgICBtdXNjbGVEZW1hbmQ6IDAuMDgsXG4gICAgbm9pc2VBbXA6IDAuNSxcbiAgICBub2lzZUZyZXE6IDAuMyxcbiAgICBjb2xvcjogMHg4MThjZjgsXG4gICAgaGV4Q29sb3I6ICcjODE4Y2Y4JyxcbiAgICBraW5kOiAnZmFzdGluZycsXG4gICAgYmlvVGlwOiAnTm8gZm9vZCBpbnRha2UgXHUyMDE0IHJhdGlvbiBHTFVDQUdPTiBwdWxzZXMgdG8gc3VzdGFpbiBibG9vZCBzdWdhci4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNsYXNzaWZ5Wm9uZShnbHVjb3NlOiBudW1iZXIpOiBHbHVjb3NlWm9uZSB7XG4gIGlmIChnbHVjb3NlIDwgQ0FVVElPTl9MT1cpIHJldHVybiAnaHlwb19kYW5nZXInO1xuICBpZiAoZ2x1Y29zZSA8IFRBUkdFVF9MT1cpIHJldHVybiAnaHlwb19jYXV0aW9uJztcbiAgaWYgKGdsdWNvc2UgPD0gVEFSR0VUX0hJR0gpIHJldHVybiAnb3B0aW1hbCc7XG4gIGlmIChnbHVjb3NlIDw9IENBVVRJT05fSElHSCkgcmV0dXJuICdoeXBlcl9jYXV0aW9uJztcbiAgcmV0dXJuICdoeXBlcl9kYW5nZXInO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0U2ltQ2xvY2soc2ltSG91ck9mZnNldDogbnVtYmVyKTogc3RyaW5nIHtcbiAgLy8gMC4wID0gMDc6MDAgQU1cbiAgY29uc3QgdG90YWxNaW51dGVzID0gTWF0aC5mbG9vcigoNyAqIDYwICsgc2ltSG91ck9mZnNldCAqIDYwKSAlICgyNCAqIDYwKSk7XG4gIGNvbnN0IGgyNCA9IE1hdGguZmxvb3IodG90YWxNaW51dGVzIC8gNjApO1xuICBjb25zdCBtaW5zID0gdG90YWxNaW51dGVzICUgNjA7XG4gIGNvbnN0IHN1ZmZpeCA9IGgyNCA+PSAxMiA/ICdQTScgOiAnQU0nO1xuICBjb25zdCBoMTIgPSBoMjQgJSAxMiA9PT0gMCA/IDEyIDogaDI0ICUgMTI7XG4gIGNvbnN0IG1tID0gbWlucyA8IDEwID8gYDAke21pbnN9YCA6IGAke21pbnN9YDtcbiAgcmV0dXJuIGAke2gxMn06JHttbX0gJHtzdWZmaXh9YDtcbn1cblxuZXhwb3J0IGNsYXNzIEdsdWNvc2VTaW11bGF0aW9uIHtcbiAgcHVibGljIGVsYXBzZWRTZWMgPSAwO1xuICBwdWJsaWMgZ2x1Y29zZSA9IDEwMjtcbiAgcHVibGljIGdsdWNvc2VWZWxvY2l0eSA9IDA7XG4gIHB1YmxpYyBpbnN1bGluTGV2ZWwgPSAwLjA4O1xuICBwdWJsaWMgZ2x1Y2Fnb25MZXZlbCA9IDAuMDg7XG4gIHB1YmxpYyBnbHljb2dlbiA9IDUyOyAvLyAwLi4xMDAgJVxuICBwdWJsaWMgc3RhYmlsaXR5ID0gMTAwOyAvLyAwLi4xMDAgJVxuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgdGltZUluUmFuZ2VTZWMgPSAwO1xuICBwdWJsaWMgZGFuZ2VyRHVyYXRpb25TZWMgPSAwO1xuICBwdWJsaWMgb3V0Y29tZTogJ25vbmUnIHwgJ3ZpY3RvcnknIHwgJ2RlZmVhdCcgPSAnbm9uZSc7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgaW5zdWxpblZhbHZlT3BlbiA9IGZhbHNlO1xuICBwdWJsaWMgZ2x1Y2Fnb25WYWx2ZU9wZW4gPSBmYWxzZTtcblxuICBwdWJsaWMgaGlzdG9yeTogR2x1Y29zZVNhbXBsZVtdID0gW107XG4gIHByaXZhdGUgaGlzdG9yeU1heFNlYyA9IDI0O1xuICBwcml2YXRlIHNhbXBsZUFjY3VtID0gMDtcbiAgcHJpdmF0ZSBsYXN0RXZlbnRJZCA9ICdiYXNlbGluZSc7XG5cbiAgLy8gQ2FsbGJhY2sgaG9va3MgZm9yIGF1ZGlvL1VJIHRyYW5zaXRpb25zXG4gIHB1YmxpYyBvbkV2ZW50Q2hhbmdlPzogKGV2OiBEYWlseUV2ZW50KSA9PiB2b2lkO1xuICBwdWJsaWMgb25PdXRjb21lPzogKG91dGNvbWU6ICd2aWN0b3J5JyB8ICdkZWZlYXQnKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMucmVzZXQoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldCgpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRTZWMgPSAwO1xuICAgIHRoaXMuZ2x1Y29zZSA9IDEwMjtcbiAgICB0aGlzLmdsdWNvc2VWZWxvY2l0eSA9IDA7XG4gICAgdGhpcy5pbnN1bGluTGV2ZWwgPSAwLjA2O1xuICAgIHRoaXMuZ2x1Y2Fnb25MZXZlbCA9IDAuMDY7XG4gICAgdGhpcy5nbHljb2dlbiA9IDUyO1xuICAgIHRoaXMuc3RhYmlsaXR5ID0gMTAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMudGltZUluUmFuZ2VTZWMgPSAwO1xuICAgIHRoaXMuZGFuZ2VyRHVyYXRpb25TZWMgPSAwO1xuICAgIHRoaXMub3V0Y29tZSA9ICdub25lJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuaW5zdWxpblZhbHZlT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuZ2x1Y2Fnb25WYWx2ZU9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmxhc3RFdmVudElkID0gJ2Jhc2VsaW5lJztcbiAgICB0aGlzLnNhbXBsZUFjY3VtID0gMDtcbiAgICB0aGlzLmhpc3RvcnkgPSBbXTtcblxuICAgIC8vIFNlZWQgMjQgc2Vjb25kcyBvZiBjYWxtIGJhc2VsaW5lIHdhdmUgaGlzdG9yeSBzbyBvc2NpbGxvc2NvcGUgc3RhcnRzIHBvcHVsYXRlZFxuICAgIGNvbnN0IHBvaW50cyA9IDEyMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBwb2ludHM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IC10aGlzLmhpc3RvcnlNYXhTZWMgKyAoaSAvIHBvaW50cykgKiB0aGlzLmhpc3RvcnlNYXhTZWM7XG4gICAgICBjb25zdCBnID0gMTAyICsgTWF0aC5zaW4odCAqIDAuOSkgKiAyLjU7XG4gICAgICB0aGlzLmhpc3RvcnkucHVzaCh7IHRpbWVTZWM6IHQsIGdsdWNvc2U6IGcsIHpvbmU6IGNsYXNzaWZ5Wm9uZShnKSB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0U2ltSG91ck9mZnNldCgpOiBudW1iZXIge1xuICAgIHJldHVybiAodGhpcy5lbGFwc2VkU2VjIC8gVE9UQUxfQ1lDTEVfU0VDKSAqIDI0O1xuICB9XG5cbiAgcHVibGljIGdldEFjdGl2ZUV2ZW50KGhvdXJPZmZzZXQgPSB0aGlzLmdldFNpbUhvdXJPZmZzZXQoKSk6IERhaWx5RXZlbnQge1xuICAgIGZvciAoY29uc3QgZXYgb2YgREFJTFlfU0NIRURVTEUpIHtcbiAgICAgIGlmIChob3VyT2Zmc2V0ID49IGV2LnN0YXJ0SG91ciAmJiBob3VyT2Zmc2V0IDwgZXYuZW5kSG91cikge1xuICAgICAgICByZXR1cm4gZXY7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBCQVNFTElORV9FVkVOVDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRVcGNvbWluZ0V2ZW50KGhvdXJPZmZzZXQgPSB0aGlzLmdldFNpbUhvdXJPZmZzZXQoKSk6IHsgZXZlbnQ6IERhaWx5RXZlbnQgfCBudWxsOyBpblNlYzogbnVtYmVyIH0ge1xuICAgIGZvciAoY29uc3QgZXYgb2YgREFJTFlfU0NIRURVTEUpIHtcbiAgICAgIGlmIChldi5zdGFydEhvdXIgPiBob3VyT2Zmc2V0KSB7XG4gICAgICAgIGNvbnN0IGhvdXJzVW50aWwgPSBldi5zdGFydEhvdXIgLSBob3VyT2Zmc2V0O1xuICAgICAgICByZXR1cm4geyBldmVudDogZXYsIGluU2VjOiAoaG91cnNVbnRpbCAvIDI0KSAqIFRPVEFMX0NZQ0xFX1NFQyB9O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4geyBldmVudDogbnVsbCwgaW5TZWM6IDAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIsIGlzUGxheWluZzogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmIChkdCA8PSAwKSByZXR1cm47XG4gICAgaWYgKCFpc1BsYXlpbmcpIHtcbiAgICAgIC8vIEdlbnRsZSBpZGxlIG9zY2lsbG9zY29wZSBvc2NpbGxhdGlvbiBvbiB0aXRsZSBzY3JlZW5cbiAgICAgIHRoaXMuZWxhcHNlZFNlYyArPSBkdDtcbiAgICAgIGNvbnN0IGlkbGVHID0gMTA0ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogMS4xNSkgKiAxNCArIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDAuNDMpICogNjtcbiAgICAgIHRoaXMuZ2x1Y29zZSA9IGlkbGVHO1xuICAgICAgdGhpcy5nbHVjb3NlVmVsb2NpdHkgPSBNYXRoLmNvcyh0aGlzLmVsYXBzZWRTZWMgKiAxLjE1KSAqIDE2O1xuICAgICAgdGhpcy5yZWNvcmRTYW1wbGUoZHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBhdXNlZCB8fCB0aGlzLm91dGNvbWUgIT09ICdub25lJykgcmV0dXJuO1xuXG4gICAgLy8gU3ViLXN0ZXAgZm9yIG51bWVyaWNhbCBzbW9vdGhuZXNzXG4gICAgY29uc3QgbWF4U3RlcCA9IDAuMDU7XG4gICAgbGV0IHJlbWFpbmluZyA9IGR0O1xuICAgIHdoaWxlIChyZW1haW5pbmcgPiAwKSB7XG4gICAgICBjb25zdCBoID0gTWF0aC5taW4ocmVtYWluaW5nLCBtYXhTdGVwKTtcbiAgICAgIHRoaXMuc3RlcFBoeXNpY3MoaCk7XG4gICAgICByZW1haW5pbmcgLT0gaDtcbiAgICAgIGlmICh0aGlzLm91dGNvbWUgIT09ICdub25lJykgYnJlYWs7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwUGh5c2ljcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkU2VjICs9IGR0O1xuICAgIGNvbnN0IGhvdXJPZmZzZXQgPSB0aGlzLmdldFNpbUhvdXJPZmZzZXQoKTtcbiAgICBjb25zdCBhY3RpdmVFdmVudCA9IHRoaXMuZ2V0QWN0aXZlRXZlbnQoaG91ck9mZnNldCk7XG5cbiAgICBpZiAoYWN0aXZlRXZlbnQuaWQgIT09IHRoaXMubGFzdEV2ZW50SWQpIHtcbiAgICAgIHRoaXMubGFzdEV2ZW50SWQgPSBhY3RpdmVFdmVudC5pZDtcbiAgICAgIGlmIChhY3RpdmVFdmVudC5pZCAhPT0gJ2Jhc2VsaW5lJykge1xuICAgICAgICB0aGlzLm9uRXZlbnRDaGFuZ2U/LihhY3RpdmVFdmVudCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMS4gSG9ybW9uZSBzZWNyZXRpb24gJiBjbGVhcmFuY2UgKEZlZWRiYWNrIERlbGF5IC8gTW9tZW50dW0pXG4gICAgLy8gU21vb3RoIGZpcnN0LW9yZGVyIGxhZzogcHJlc3NpbmcgdmFsdmUgcmFtcHMgaG9ybW9uZSB1cCwgcmVsZWFzaW5nIGRlY2F5cyBzbW9vdGhseVxuICAgIGNvbnN0IGluc3VsaW5UYXJnZXQgPSB0aGlzLmluc3VsaW5WYWx2ZU9wZW4gPyAxLjAgOiAwLjA7XG4gICAgY29uc3QgZ2x1Y2Fnb25UYXJnZXQgPSB0aGlzLmdsdWNhZ29uVmFsdmVPcGVuID8gMS4wIDogMC4wO1xuXG4gICAgY29uc3QgcmlzZVJhdGUgPSAxLjY1OyAvLyB+MC42cyByYW1wIHVwXG4gICAgY29uc3QgZGVjYXlSYXRlID0gMC41ODsgLy8gfjEuN3MgY2xlYXJhbmNlIHRhaWwgZm9yIHJlYWxpc3RpYyBtb21lbnR1bVxuXG4gICAgdGhpcy5pbnN1bGluTGV2ZWwgKz0gKGluc3VsaW5UYXJnZXQgLSB0aGlzLmluc3VsaW5MZXZlbCkgKiAodGhpcy5pbnN1bGluVmFsdmVPcGVuID8gcmlzZVJhdGUgOiBkZWNheVJhdGUpICogZHQ7XG4gICAgdGhpcy5nbHVjYWdvbkxldmVsICs9IChnbHVjYWdvblRhcmdldCAtIHRoaXMuZ2x1Y2Fnb25MZXZlbCkgKiAodGhpcy5nbHVjYWdvblZhbHZlT3BlbiA/IHJpc2VSYXRlIDogZGVjYXlSYXRlKSAqIGR0O1xuICAgIHRoaXMuaW5zdWxpbkxldmVsID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdGhpcy5pbnN1bGluTGV2ZWwpKTtcbiAgICB0aGlzLmdsdWNhZ29uTGV2ZWwgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0aGlzLmdsdWNhZ29uTGV2ZWwpKTtcblxuICAgIC8vIDIuIEV4dGVybmFsIGV2ZW50IGdsdWNvc2UgZmx1eCArIHNtb290aCBiZWxsLWN1cnZlIGVudmVsb3BlIGluc2lkZSBldmVudCB3aW5kb3dcbiAgICBsZXQgZXZlbnRGbHV4ID0gYWN0aXZlRXZlbnQuZ2x1Y29zZURlbHRhUGVyU2VjO1xuICAgIGlmIChhY3RpdmVFdmVudC5pZCAhPT0gJ2Jhc2VsaW5lJykge1xuICAgICAgY29uc3Qgc3BhbiA9IE1hdGgubWF4KDAuMDEsIGFjdGl2ZUV2ZW50LmVuZEhvdXIgLSBhY3RpdmVFdmVudC5zdGFydEhvdXIpO1xuICAgICAgY29uc3QgcHJvZ3Jlc3MgPSAoaG91ck9mZnNldCAtIGFjdGl2ZUV2ZW50LnN0YXJ0SG91cikgLyBzcGFuO1xuICAgICAgLy8gU21vb3RoIHJhbXAtaW4gKGZpcnN0IDE1JSkgYW5kIHJhbXAtb3V0IChsYXN0IDE1JSkgc28gdHJhbnNpdGlvbnMgZmVlbCBvcmdhbmljXG4gICAgICBsZXQgZW52ID0gMS4wO1xuICAgICAgaWYgKHByb2dyZXNzIDwgMC4xNSkgZW52ID0gcHJvZ3Jlc3MgLyAwLjE1O1xuICAgICAgZWxzZSBpZiAocHJvZ3Jlc3MgPiAwLjg1KSBlbnYgPSAoMSAtIHByb2dyZXNzKSAvIDAuMTU7XG4gICAgICBldmVudEZsdXggKj0gMC4zNSArIDAuNjUgKiBlbnY7XG4gICAgfVxuXG4gICAgLy8gRXJyYXRpYyBjYWZmZWluZSAvIGFkcmVuYWxpbmUgLyBoZWF0d2F2ZSBwaHlzaW9sb2dpY2FsIGppdHRlclxuICAgIGNvbnN0IGppdHRlciA9XG4gICAgICBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiBhY3RpdmVFdmVudC5ub2lzZUZyZXEgKiBNYXRoLlBJICogMikgKiBhY3RpdmVFdmVudC5ub2lzZUFtcCArXG4gICAgICBNYXRoLmNvcyh0aGlzLmVsYXBzZWRTZWMgKiBhY3RpdmVFdmVudC5ub2lzZUZyZXEgKiAxLjczICogTWF0aC5QSSAqIDIpICogKGFjdGl2ZUV2ZW50Lm5vaXNlQW1wICogMC40NSk7XG5cbiAgICAvLyAzLiBJbnN1bGluIGFjdGlvbjogbG93ZXJzIGJsb29kIGdsdWNvc2UgJiBzdG9yZXMgR2x5Y29nZW4gaW4gbGl2ZXIvbXVzY2xlXG4gICAgLy8gTW9yZSBlZmZlY3RpdmUgd2hlbiBibG9vZCBnbHVjb3NlIGlzIGVsZXZhdGVkXG4gICAgY29uc3QgZ2x1Y29zZUF2YWlsYWJpbGl0eSA9IE1hdGgubWF4KDAuMjUsIE1hdGgubWluKDEuNCwgKHRoaXMuZ2x1Y29zZSAtIDQ1KSAvIDc1KSk7XG4gICAgY29uc3QgaW5zdWxpbkRyb3AgPSB0aGlzLmluc3VsaW5MZXZlbCAqIDIyLjUgKiBnbHVjb3NlQXZhaWxhYmlsaXR5O1xuXG4gICAgLy8gNC4gR2x1Y2Fnb24gYWN0aW9uOiBicmVha3MgZG93biBsaXZlciBHbHljb2dlbiAtPiByZWxlYXNlcyBnbHVjb3NlXG4gICAgLy8gUmVxdWlyZXMgYXZhaWxhYmxlIGdseWNvZ2VuIHN0b3JlIVxuICAgIGNvbnN0IGdseWNvZ2VuRmFjdG9yID0gdGhpcy5nbHljb2dlbiA+IDggPyAxLjAgOiBNYXRoLm1heCgwLjA1LCB0aGlzLmdseWNvZ2VuIC8gOCk7XG4gICAgY29uc3QgZ2x1Y2Fnb25SaXNlID0gdGhpcy5nbHVjYWdvbkxldmVsICogMjMuMCAqIGdseWNvZ2VuRmFjdG9yO1xuXG4gICAgLy8gNS4gVXBkYXRlIEdseWNvZ2VuIFJlc2Vydm9pclxuICAgIC8vIEluc3VsaW4gc3RvcmVzIGFic29yYmVkIGdsdWNvc2UgYXMgZ2x5Y29nZW47IEdsdWNhZ29uICYgaW50ZW5zZSBleGVyY2lzZSBkcmFpbiBpdFxuICAgIGNvbnN0IGdseWNvZ2VuR2FpbiA9IGluc3VsaW5Ecm9wICogMC41NSAqIGR0O1xuICAgIGNvbnN0IGdseWNvZ2VuRHJhaW4gPSAoZ2x1Y2Fnb25SaXNlICogMC41MiArIGFjdGl2ZUV2ZW50Lm11c2NsZURlbWFuZCAqIDEuMykgKiBkdDtcbiAgICB0aGlzLmdseWNvZ2VuID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB0aGlzLmdseWNvZ2VuICsgZ2x5Y29nZW5HYWluIC0gZ2x5Y29nZW5EcmFpbikpO1xuXG4gICAgLy8gNi4gTmV0IGdsdWNvc2UgYWNjZWxlcmF0aW9uIC8gdmVsb2NpdHkgd2l0aCBzdWJ0bGUgcGh5c2lvbG9naWNhbCBkYW1waW5nXG4gICAgY29uc3QgZGVzaXJlZFZlbG9jaXR5ID0gZXZlbnRGbHV4ICsgaml0dGVyIC0gaW5zdWxpbkRyb3AgKyBnbHVjYWdvblJpc2U7XG4gICAgY29uc3QgbW9tZW50dW1CbGVuZCA9IDEgLSBNYXRoLmV4cCgtMy40ICogZHQpO1xuICAgIHRoaXMuZ2x1Y29zZVZlbG9jaXR5ICs9IChkZXNpcmVkVmVsb2NpdHkgLSB0aGlzLmdsdWNvc2VWZWxvY2l0eSkgKiBtb21lbnR1bUJsZW5kO1xuXG4gICAgdGhpcy5nbHVjb3NlICs9IHRoaXMuZ2x1Y29zZVZlbG9jaXR5ICogZHQ7XG4gICAgaWYgKHRoaXMuZ2x1Y29zZSA8IEdMVUNPU0VfTUlOKSB7XG4gICAgICB0aGlzLmdsdWNvc2UgPSBHTFVDT1NFX01JTjtcbiAgICAgIGlmICh0aGlzLmdsdWNvc2VWZWxvY2l0eSA8IDApIHRoaXMuZ2x1Y29zZVZlbG9jaXR5ID0gMDtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZ2x1Y29zZSA+IEdMVUNPU0VfTUFYKSB7XG4gICAgICB0aGlzLmdsdWNvc2UgPSBHTFVDT1NFX01BWDtcbiAgICAgIGlmICh0aGlzLmdsdWNvc2VWZWxvY2l0eSA+IDApIHRoaXMuZ2x1Y29zZVZlbG9jaXR5ID0gMDtcbiAgICB9XG5cbiAgICAvLyA3LiBab25lIHNjb3JpbmcgJiBQYXRpZW50IFN0YWJpbGl0eVxuICAgIGNvbnN0IHpvbmUgPSBjbGFzc2lmeVpvbmUodGhpcy5nbHVjb3NlKTtcbiAgICBpZiAoem9uZSA9PT0gJ29wdGltYWwnKSB7XG4gICAgICB0aGlzLnRpbWVJblJhbmdlU2VjICs9IGR0O1xuICAgICAgLy8gQm9udXMgcG9pbnRzIGZvciBzdGF5aW5nIHJpZ2h0IG5lYXIgdGhlIDEwNSBtZy9kTCBzd2VldCBzcG90XG4gICAgICBjb25zdCBjZW50ZXJEaXN0ID0gTWF0aC5hYnModGhpcy5nbHVjb3NlIC0gMTA1KSAvIDI1O1xuICAgICAgY29uc3QgcmF0ZSA9IDEyMCAtIGNlbnRlckRpc3QgKiAzNTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gcmF0ZSAqIGR0O1xuICAgICAgdGhpcy5zdGFiaWxpdHkgPSBNYXRoLm1pbigxMDAsIHRoaXMuc3RhYmlsaXR5ICsgNC4yICogZHQpO1xuICAgICAgdGhpcy5kYW5nZXJEdXJhdGlvblNlYyA9IE1hdGgubWF4KDAsIHRoaXMuZGFuZ2VyRHVyYXRpb25TZWMgLSBkdCAqIDEuNSk7XG4gICAgfSBlbHNlIGlmICh6b25lID09PSAnaHlwb19jYXV0aW9uJyB8fCB6b25lID09PSAnaHlwZXJfY2F1dGlvbicpIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMzAgKiBkdDtcbiAgICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5zdGFiaWxpdHkgLSAxLjQgKiBkdCk7XG4gICAgICB0aGlzLmRhbmdlckR1cmF0aW9uU2VjID0gTWF0aC5tYXgoMCwgdGhpcy5kYW5nZXJEdXJhdGlvblNlYyAtIGR0ICogMC41KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRGFuZ2VyIHpvbmU6IEh5cG9nbHljZW1pYSAoPDcwKSBvciBIeXBlcmdseWNlbWlhICg+MTYwKVxuICAgICAgY29uc3Qgc2V2ZXJpdHkgPVxuICAgICAgICB6b25lID09PSAnaHlwb19kYW5nZXInXG4gICAgICAgICAgPyAoQ0FVVElPTl9MT1cgLSB0aGlzLmdsdWNvc2UpIC8gMzBcbiAgICAgICAgICA6ICh0aGlzLmdsdWNvc2UgLSBDQVVUSU9OX0hJR0gpIC8gNjA7XG4gICAgICBjb25zdCBkcmFpbiA9IDkuNSArIE1hdGgubWluKDEuNSwgc2V2ZXJpdHkpICogMTQuMDtcbiAgICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5zdGFiaWxpdHkgLSBkcmFpbiAqIGR0KTtcbiAgICAgIHRoaXMuZGFuZ2VyRHVyYXRpb25TZWMgKz0gZHQ7XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvcmRTYW1wbGUoZHQpO1xuXG4gICAgLy8gOC4gQ2hlY2sgV2luIC8gTG9zcyBjb25kaXRpb25zXG4gICAgaWYgKHRoaXMuc3RhYmlsaXR5IDw9IDApIHtcbiAgICAgIHRoaXMuc3RhYmlsaXR5ID0gMDtcbiAgICAgIHRoaXMub3V0Y29tZSA9ICdkZWZlYXQnO1xuICAgICAgdGhpcy5vbk91dGNvbWU/LignZGVmZWF0Jyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmVsYXBzZWRTZWMgPj0gVE9UQUxfQ1lDTEVfU0VDKSB7XG4gICAgICB0aGlzLmVsYXBzZWRTZWMgPSBUT1RBTF9DWUNMRV9TRUM7XG4gICAgICB0aGlzLm91dGNvbWUgPSAndmljdG9yeSc7XG4gICAgICB0aGlzLm9uT3V0Y29tZT8uKCd2aWN0b3J5Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWNvcmRTYW1wbGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2FtcGxlQWNjdW0gKz0gZHQ7XG4gICAgaWYgKHRoaXMuc2FtcGxlQWNjdW0gPj0gMC4wOCkge1xuICAgICAgdGhpcy5zYW1wbGVBY2N1bSA9IDA7XG4gICAgICB0aGlzLmhpc3RvcnkucHVzaCh7XG4gICAgICAgIHRpbWVTZWM6IHRoaXMuZWxhcHNlZFNlYyxcbiAgICAgICAgZ2x1Y29zZTogdGhpcy5nbHVjb3NlLFxuICAgICAgICB6b25lOiBjbGFzc2lmeVpvbmUodGhpcy5nbHVjb3NlKSxcbiAgICAgIH0pO1xuICAgICAgY29uc3QgY3V0b2ZmID0gdGhpcy5lbGFwc2VkU2VjIC0gdGhpcy5oaXN0b3J5TWF4U2VjO1xuICAgICAgd2hpbGUgKHRoaXMuaGlzdG9yeS5sZW5ndGggPiAyICYmIHRoaXMuaGlzdG9yeVswXS50aW1lU2VjIDwgY3V0b2ZmKSB7XG4gICAgICAgIHRoaXMuaGlzdG9yeS5zaGlmdCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBTaW11bGF0aW9uU25hcHNob3Qge1xuICAgIGNvbnN0IGhvdXJPZmZzZXQgPSB0aGlzLmdldFNpbUhvdXJPZmZzZXQoKTtcbiAgICBjb25zdCBhY3RpdmVFdmVudCA9IHRoaXMuZ2V0QWN0aXZlRXZlbnQoaG91ck9mZnNldCk7XG4gICAgY29uc3QgeyBldmVudDogdXBjb21pbmdFdmVudCwgaW5TZWM6IHVwY29taW5nSW5TZWMgfSA9IHRoaXMuZ2V0VXBjb21pbmdFdmVudChob3VyT2Zmc2V0KTtcbiAgICBjb25zdCB6b25lID0gY2xhc3NpZnlab25lKHRoaXMuZ2x1Y29zZSk7XG4gICAgY29uc3QgbG93R2x5Y29nZW5XYXJuaW5nID0gdGhpcy5nbHljb2dlbiA8IDE1O1xuXG4gICAgLy8gSGVhcnQgcmF0ZSByZXNwb25kcyB0byBleGVyY2lzZSwgYWRyZW5hbGluZSwgYW5kIGdseWNlbWljIHN0cmVzc1xuICAgIGxldCBicG0gPSA2OCArIGFjdGl2ZUV2ZW50Lm11c2NsZURlbWFuZCAqIDQ4O1xuICAgIGlmIChhY3RpdmVFdmVudC5raW5kID09PSAnYWRyZW5hbGluZScgfHwgYWN0aXZlRXZlbnQua2luZCA9PT0gJ2NhZmZlaW5lJykgYnBtICs9IDIyO1xuICAgIGlmICh6b25lID09PSAnaHlwb19jYXV0aW9uJyB8fCB6b25lID09PSAnaHlwZXJfY2F1dGlvbicpIGJwbSArPSAxNDtcbiAgICBpZiAoem9uZSA9PT0gJ2h5cG9fZGFuZ2VyJyB8fCB6b25lID09PSAnaHlwZXJfZGFuZ2VyJykgYnBtICs9IDM0O1xuICAgIGJwbSA9IE1hdGgucm91bmQoTWF0aC5taW4oMTY4LCBicG0pKTtcblxuICAgIC8vIEVkdWNhdGlvbmFsIG5lZ2F0aXZlLWZlZWRiYWNrIHN0YXR1cyBiYW5uZXJcbiAgICBsZXQgZmVlZGJhY2tCYW5uZXIgPSAnSE9NRU9TVEFTSVMgT1BUSU1BTCBcdTIwMTQgQkxPT0QgR0xVQ09TRSBJTiBHUkVFTiBUQVJHRVQgQkFORCc7XG4gICAgaWYgKHpvbmUgPT09ICdoeXBvX2RhbmdlcicpIHtcbiAgICAgIGZlZWRiYWNrQmFubmVyID0gbG93R2x5Y29nZW5XYXJuaW5nXG4gICAgICAgID8gJ0NSSVRJQ0FMIEhZUE9HTFlDRU1JQSBcdTIwMTQgR0xZQ09HRU4gREVQTEVURUQhJ1xuICAgICAgICA6ICdIWVBPR0xZQ0VNSUEgQUxFUlQgXHUyMDE0IE9QRU4gR0xVQ0FHT04gVkFMVkUgVE8gUkVMRUFTRSBHTFlDT0dFTiEnO1xuICAgIH0gZWxzZSBpZiAoem9uZSA9PT0gJ2h5cGVyX2RhbmdlcicpIHtcbiAgICAgIGZlZWRiYWNrQmFubmVyID0gJ0hZUEVSR0xZQ0VNSUEgQUxFUlQgXHUyMDE0IE9QRU4gSU5TVUxJTiBWQUxWRSBUTyBTVE9SRSBHTFVDT1NFISc7XG4gICAgfSBlbHNlIGlmICh0aGlzLmluc3VsaW5MZXZlbCA+IDAuMjUgJiYgdGhpcy5pbnN1bGluTGV2ZWwgPj0gdGhpcy5nbHVjYWdvbkxldmVsKSB7XG4gICAgICBmZWVkYmFja0Jhbm5lciA9ICdJTlNVTElOIEFDVElWRSBcdTIxOTIgTElWRVIgJiBNVVNDTEUgQUJTT1JCSU5HIEdMVUNPU0UgSU5UTyBHTFlDT0dFTic7XG4gICAgfSBlbHNlIGlmICh0aGlzLmdsdWNhZ29uTGV2ZWwgPiAwLjI1KSB7XG4gICAgICBmZWVkYmFja0Jhbm5lciA9IGxvd0dseWNvZ2VuV2FybmluZ1xuICAgICAgICA/ICdMT1cgR0xZQ09HRU4gUkVTRVJWRSBcdTIwMTQgR0xVQ0FHT04gT1VUUFVUIFJFRFVDRUQhJ1xuICAgICAgICA6ICdHTFVDQUdPTiBBQ1RJVkUgXHUyMTkyIExJVkVSIEJSRUFLSU5HIERPV04gR0xZQ09HRU4gSU5UTyBCTE9PRCBHTFVDT1NFJztcbiAgICB9IGVsc2UgaWYgKHpvbmUgPT09ICdoeXBlcl9jYXV0aW9uJykge1xuICAgICAgZmVlZGJhY2tCYW5uZXIgPSAnR0xVQ09TRSBSSVNJTkcgXHUyMDE0IFBSRVBBUkUgSU5TVUxJTiBUTyBDT1VOVEVSIFNQSUtFJztcbiAgICB9IGVsc2UgaWYgKHpvbmUgPT09ICdoeXBvX2NhdXRpb24nKSB7XG4gICAgICBmZWVkYmFja0Jhbm5lciA9ICdHTFVDT1NFIERJUFBJTkcgXHUyMDE0IFBSRVBBUkUgR0xVQ0FHT04gVE8gU1RBQklMSVpFJztcbiAgICB9XG5cbiAgICBjb25zdCB0aW1lSW5SYW5nZVBjdCA9XG4gICAgICB0aGlzLmVsYXBzZWRTZWMgPiAwLjEgPyBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKHRoaXMudGltZUluUmFuZ2VTZWMgLyB0aGlzLmVsYXBzZWRTZWMpICogMTAwKSkgOiAxMDA7XG5cbiAgICByZXR1cm4ge1xuICAgICAgZWxhcHNlZFNlYzogdGhpcy5lbGFwc2VkU2VjLFxuICAgICAgdG90YWxEdXJhdGlvblNlYzogVE9UQUxfQ1lDTEVfU0VDLFxuICAgICAgc2ltSG91ck9mZnNldDogaG91ck9mZnNldCxcbiAgICAgIGNsb2NrTGFiZWw6IGZvcm1hdFNpbUNsb2NrKGhvdXJPZmZzZXQpLFxuICAgICAgZ2x1Y29zZTogdGhpcy5nbHVjb3NlLFxuICAgICAgZ2x1Y29zZVZlbG9jaXR5OiB0aGlzLmdsdWNvc2VWZWxvY2l0eSxcbiAgICAgIHpvbmUsXG4gICAgICBpbnN1bGluTGV2ZWw6IHRoaXMuaW5zdWxpbkxldmVsLFxuICAgICAgZ2x1Y2Fnb25MZXZlbDogdGhpcy5nbHVjYWdvbkxldmVsLFxuICAgICAgZ2x5Y29nZW46IHRoaXMuZ2x5Y29nZW4sXG4gICAgICBzdGFiaWxpdHk6IHRoaXMuc3RhYmlsaXR5LFxuICAgICAgaGVhcnRCcG06IGJwbSxcbiAgICAgIHNjb3JlOiBNYXRoLnJvdW5kKHRoaXMuc2NvcmUpLFxuICAgICAgdGltZUluUmFuZ2VTZWM6IHRoaXMudGltZUluUmFuZ2VTZWMsXG4gICAgICB0aW1lSW5SYW5nZVBjdCxcbiAgICAgIGluc3VsaW5WYWx2ZU9wZW46IHRoaXMuaW5zdWxpblZhbHZlT3BlbixcbiAgICAgIGdsdWNhZ29uVmFsdmVPcGVuOiB0aGlzLmdsdWNhZ29uVmFsdmVPcGVuLFxuICAgICAgYWN0aXZlRXZlbnQsXG4gICAgICB1cGNvbWluZ0V2ZW50LFxuICAgICAgdXBjb21pbmdJblNlYyxcbiAgICAgIGZlZWRiYWNrQmFubmVyLFxuICAgICAgbG93R2x5Y29nZW5XYXJuaW5nLFxuICAgICAgZGFuZ2VyRHVyYXRpb25TZWM6IHRoaXMuZGFuZ2VyRHVyYXRpb25TZWMsXG4gICAgICBvdXRjb21lOiB0aGlzLm91dGNvbWUsXG4gICAgICBwYXVzZWQ6IHRoaXMucGF1c2VkLFxuICAgIH07XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDQVosTUFBTSxlQUFOLE1BQW1CO0FBQUEsSUFDaEIsTUFBMkI7QUFBQSxJQUMzQixRQUFpQztBQUFBLElBQ2pDLFdBQVc7QUFBQSxJQUNYLFFBQVE7QUFBQTtBQUFBLElBR1IsWUFBNkI7QUFBQSxJQUM3QixXQUFrQztBQUFBLElBQ2xDLGFBQTJDO0FBQUEsSUFDM0MsY0FBNkM7QUFBQSxJQUM3QyxjQUFrQztBQUFBLElBRTFDLFlBQVksZUFBZSxPQUFPO0FBQ2hDLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxJQUVPLFVBQW1CO0FBQ3hCLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVPLFNBQWU7QUFDcEIsVUFBSSxDQUFDLEtBQUssS0FBSztBQUNiLGNBQU0sV0FBVyxPQUFPLGdCQUFpQixPQUFrRTtBQUMzRyxZQUFJLFVBQVU7QUFDWixlQUFLLE1BQU0sSUFBSSxTQUFTO0FBQUEsUUFDMUI7QUFBQSxNQUNGO0FBQ0EsVUFBSSxLQUFLLE9BQU8sS0FBSyxJQUFJLFVBQVUsYUFBYTtBQUM5QyxhQUFLLElBQUksT0FBTyxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBQUMsQ0FBQztBQUFBLE1BQ2xDO0FBQ0EsVUFBSSxDQUFDLEtBQUssVUFBVTtBQUNsQixhQUFLLFdBQVc7QUFDaEIsYUFBSyxRQUFRO0FBQUEsTUFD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QUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsdUJBQWUsa0JBQWtCLE9BQU87QUFBQSxNQUMxQztBQUFBLE1BQ0EsUUFBUTtBQUNOLHVCQUFlLFlBQVksSUFBSTtBQUFBLE1BQ2pDO0FBQUEsTUFDQSxTQUFTO0FBQ1AsdUJBQWUsWUFBWSxLQUFLO0FBQUEsTUFDbEM7QUFBQSxNQUNBLFVBQVUsU0FBa0IsVUFBbUI7QUFDN0MsdUJBQWUsaUJBQWlCLFNBQVMsUUFBUTtBQUFBLE1BQ25EO0FBQUEsTUFDQSxZQUFZO0FBQ1YsdUJBQWUsV0FBVztBQUFBLE1BQzVCO0FBQUEsTUFDQSxjQUFjO0FBQ1osdUJBQWUsV0FBVztBQUFBLE1BQzVCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFHQSxNQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxhQUFTLE1BQU0sTUFBTSxLQUFLLFlBQVksVUFBVTtBQUFBLEVBQ2xELE9BQU87QUFDTCxlQUFXO0FBQUEsRUFDYjsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJub3ciLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
