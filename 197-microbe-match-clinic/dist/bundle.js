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

  // ../tmp/pf-build-phaser-shim-18SSZm/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-18SSZm/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var ClinicAudio = class {
    ctx = null;
    bgm = null;
    muted = false;
    unlocked = false;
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
        void this.ctx.resume();
      }
      if (!this.bgm) {
        try {
          this.bgm = new Audio("assets/audio/clinic_bgm.mp3");
          this.bgm.loop = true;
          this.bgm.volume = this.muted ? 0 : 0.24;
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
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.bgm) {
        this.bgm.volume = this.muted ? 0 : 0.24;
        if (!this.muted && this.unlocked) {
          void this.bgm.play().catch(() => {
          });
        }
      }
      return this.muted;
    }
    playTone(freqStart, freqEnd, duration, type = "sine", gainPeak = 0.14, delay = 0) {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, now);
        if (freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
        }
        gain.gain.setValueAtTime(1e-4, now);
        gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch {
      }
    }
    slideClink() {
      this.playTone(1380, 1760, 0.06, "triangle", 0.11, 0);
      this.playTone(2100, 1620, 0.07, "sine", 0.07, 0.035);
    }
    focusHum() {
      this.playTone(240, 420, 0.18, "sine", 0.08, 0);
      this.playTone(540, 680, 0.12, "triangle", 0.05, 0.08);
    }
    dispense() {
      this.playTone(460, 740, 0.09, "sine", 0.1, 0);
    }
    cureChime() {
      this.playTone(523.25, 523.25, 0.14, "triangle", 0.13, 0);
      this.playTone(659.25, 659.25, 0.16, "triangle", 0.13, 0.07);
      this.playTone(783.99, 1046.5, 0.24, "sine", 0.14, 0.14);
    }
    errorBuzz() {
      this.playTone(190, 130, 0.22, "sawtooth", 0.11, 0);
      this.playTone(150, 110, 0.2, "square", 0.06, 0.09);
    }
    resistanceAlarm() {
      this.playTone(680, 420, 0.14, "sawtooth", 0.11, 0);
      this.playTone(680, 380, 0.18, "sawtooth", 0.12, 0.17);
    }
    centrifugeSpin() {
      this.playTone(180, 520, 0.32, "sine", 0.09, 0);
      this.playTone(360, 760, 0.25, "triangle", 0.06, 0.12);
    }
    upgradeChime() {
      this.playTone(440, 440, 0.11, "triangle", 0.12, 0);
      this.playTone(554.37, 554.37, 0.11, "triangle", 0.12, 0.07);
      this.playTone(659.25, 659.25, 0.12, "triangle", 0.12, 0.14);
      this.playTone(880, 880, 0.24, "sine", 0.14, 0.21);
    }
    shiftComplete() {
      this.playTone(523.25, 523.25, 0.16, "triangle", 0.13, 0);
      this.playTone(659.25, 659.25, 0.16, "triangle", 0.13, 0.09);
      this.playTone(783.99, 783.99, 0.18, "triangle", 0.13, 0.18);
      this.playTone(1046.5, 1046.5, 0.34, "sine", 0.15, 0.27);
    }
    uiClick() {
      this.playTone(760, 920, 0.04, "sine", 0.07, 0);
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/pathogens.ts
  var PATHOGENS = {
    bacteria_rod: {
      id: "bacteria_rod",
      name: "Bacillus Rod",
      kind: "bacteria",
      spriteKey: "bacteria_rod",
      cycle: "none",
      spikeType: "none",
      markerSummary: "CELLULAR \u2022 Cell Wall + Ribosomes + Flagella \u2192 BACTERIA",
      accentColor: 2286987,
      accentHex: "#22e58b",
      minShift: 1
    },
    bacteria_coccus: {
      id: "bacteria_coccus",
      name: "Coccus Cluster",
      kind: "bacteria",
      spriteKey: "bacteria_coccus",
      cycle: "none",
      spikeType: "none",
      markerSummary: "CELLULAR \u2022 Thick Cell Wall + Ribosomes + Pili \u2192 BACTERIA",
      accentColor: 3462041,
      accentHex: "#34d399",
      minShift: 1
    },
    virus_phage: {
      id: "virus_phage",
      name: "Geometric Phage",
      kind: "virus",
      spriteKey: "virus_phage",
      cycle: "lytic",
      spikeType: "alpha",
      markerSummary: "NON-LIVING \u2022 Capsid + Tail Fibers (LYTIC) \u2192 VIRUS \u25B3 Alpha",
      accentColor: 15747256,
      accentHex: "#f048b8",
      minShift: 1
    },
    virus_spiked: {
      id: "virus_spiked",
      name: "Alpha-Spike Virus",
      kind: "virus",
      spriteKey: "virus_spiked",
      cycle: "lysogenic",
      spikeType: "alpha",
      markerSummary: "NON-LIVING \u2022 \u25B3 Surface Spikes (LYSOGENIC) \u2192 VIRUS \u25B3 Alpha",
      accentColor: 16007006,
      accentHex: "#f43f5e",
      minShift: 1
    },
    virus_diamond: {
      id: "virus_diamond",
      name: "Beta-Crystal Virus",
      kind: "virus",
      spriteKey: "virus_diamond",
      cycle: "lytic",
      spikeType: "beta",
      markerSummary: "NON-LIVING \u2022 \u25C7 Diamond Spikes (LYTIC) \u2192 VIRUS \u25C7 Beta",
      accentColor: 3729653,
      accentHex: "#38e8f5",
      minShift: 2
    }
  };
  var UPGRADE_DEFS = [
    {
      id: "scanner",
      title: "AI Sample Scanner",
      costs: [75, 145],
      descriptions: [
        "Scans loaded slides and labels Cell Wall / Capsid markers.",
        "Lv1 Active: Labels Bacteria vs. Virus after 1.2s scan. Lv2: Instant scan + spike match.",
        "MAXED: Instant AI marker & spike geometry callout on load."
      ]
    },
    {
      id: "centrifuge",
      title: "Double Centrifuge",
      costs: [85, 160],
      descriptions: [
        "Doubles vaccine synthesis yield (+4 each) and cuts spin time.",
        "Lv1 Active: +3 \u25B3 / +3 \u25C7 in 2.4s. Lv2: +5 \u25B3 / +5 \u25C7 in 1.5s!",
        "MAXED: Rapid twin-rotor synthesis (+5 \u25B3 / +5 \u25C7 in 1.5s)."
      ]
    },
    {
      id: "vip",
      title: "VIP Lounge",
      costs: [70, 140],
      descriptions: [
        "Comfortable waiting room extends patient patience by +35%.",
        "Lv1 Active: +35% patient patience. Lv2: +70% patience + calmer queue.",
        "MAXED: +70% patience buffer for urgent triage waves."
      ]
    }
  ];
  var FIRST_NAMES = [
    "Maya",
    "Devon",
    "Priya",
    "Lucas",
    "Sora",
    "Elena",
    "Mateo",
    "Nadia",
    "Owen",
    "Hana",
    "Tariq",
    "Chloe",
    "Aiden",
    "Zara",
    "Leo",
    "Mina",
    "Julian",
    "Camila",
    "Noah",
    "Amara"
  ];
  var LAST_INITIALS = ["K.", "R.", "T.", "M.", "S.", "P.", "L.", "W.", "D.", "N."];
  var SYMPTOM_POOL = [
    "High Fever",
    "Sore Throat",
    "Dry Cough",
    "Body Aches",
    "Fatigue",
    "Swollen Lymphs",
    "Chills",
    "Congestion",
    "Headache"
  ];
  var nextPatientId = 1;
  function resetPatientIdCounter() {
    nextPatientId = 1;
  }
  function createPatient(shift, vipLevel, resistance) {
    const pool = shift <= 1 ? ["bacteria_rod", "bacteria_coccus", "virus_phage", "virus_spiked"] : ["bacteria_rod", "bacteria_coccus", "virus_phage", "virus_spiked", "virus_diamond"];
    const chosenId = pool[Math.floor(Math.random() * pool.length)];
    const baseSpec = PATHOGENS[chosenId];
    let cycle = baseSpec.cycle;
    if (baseSpec.kind === "virus" && shift >= 2) {
      cycle = Math.random() < 0.52 ? "lytic" : "lysogenic";
    }
    const markerSummary = baseSpec.kind === "bacteria" ? baseSpec.markerSummary : `NON-LIVING \u2022 ${baseSpec.spikeType === "beta" ? "\u25C7 Diamond Spikes" : "\u25B3 Alpha Spikes"} (${cycle.toUpperCase()}) \u2192 VIRUS`;
    const pathogen = {
      ...baseSpec,
      cycle,
      markerSummary
    };
    const name = `${FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)]} ${LAST_INITIALS[Math.floor(Math.random() * LAST_INITIALS.length)]}`;
    const s1Idx = Math.floor(Math.random() * SYMPTOM_POOL.length);
    const s2Idx = (s1Idx + 1 + Math.floor(Math.random() * (SYMPTOM_POOL.length - 1))) % SYMPTOM_POOL.length;
    const basePatience = Math.max(20, 34 - (shift - 1) * 2.5);
    const vipMult = vipLevel === 0 ? 1 : vipLevel === 1 ? 1.35 : 1.7;
    const resistancePenalty = resistance >= 50 ? 0.88 : 1;
    const maxPatience = Math.round(basePatience * vipMult * resistancePenalty);
    return {
      id: nextPatientId++,
      name,
      symptoms: [SYMPTOM_POOL[s1Idx], SYMPTOM_POOL[s2Idx]],
      pathogen,
      maxPatience,
      patience: maxPatience,
      wrongAttempts: 0,
      inspected: false
    };
  }
  function evaluateTreatment(patient, tx, combo) {
    const p = patient.pathogen;
    const comboMult = 1 + Math.min(combo, 6) * 0.12;
    if (tx === "antibiotic") {
      if (p.kind === "bacteria") {
        return {
          cured: true,
          fundsDelta: 30,
          scoreDelta: Math.round(110 * comboMult),
          repDelta: 6,
          resistanceDelta: -3,
          vfxType: "cure_antibiotic",
          feedback: `Bacterial cell wall & ribosomes disrupted! ${patient.name} cured (+$30).`,
          tone: "good"
        };
      }
      return {
        cured: false,
        fundsDelta: -5,
        scoreDelta: 0,
        repDelta: -14,
        resistanceDelta: 22,
        vfxType: "fail_resistance",
        feedback: "ZERO EFFECT! Antibiotics cannot harm non-living viruses \u2014 Resistance +22%!",
        tone: "bad"
      };
    }
    if (tx === "vaccine_a" || tx === "vaccine_b") {
      if (p.kind === "bacteria") {
        return {
          cured: false,
          fundsDelta: 0,
          scoreDelta: 0,
          repDelta: -8,
          resistanceDelta: 0,
          vfxType: "fail_mismatch",
          feedback: "Viral vaccine missed! Bacteria have cellular walls \u2014 prescribe Antibiotics.",
          tone: "warn"
        };
      }
      const expected = p.spikeType === "beta" ? "vaccine_b" : "vaccine_a";
      if (tx === expected) {
        const cycleNote = p.cycle === "lysogenic" ? "Dormant lysogenic strain blocked!" : "Antibodies locked onto viral surface spikes!";
        return {
          cured: true,
          fundsDelta: 45,
          scoreDelta: Math.round(150 * comboMult),
          repDelta: 9,
          resistanceDelta: -4,
          vfxType: "cure_vaccine",
          feedback: `${cycleNote} ${patient.name} cleared (+$45).`,
          tone: "good"
        };
      }
      return {
        cured: false,
        fundsDelta: 0,
        scoreDelta: 0,
        repDelta: -9,
        resistanceDelta: 0,
        vfxType: "fail_mismatch",
        feedback: `Spike shape mismatch! Look closely at \u25B3 Alpha vs \u25C7 Beta surface spikes.`,
        tone: "warn"
      };
    }
    if (p.kind === "virus") {
      const isLytic = p.cycle === "lytic";
      const funds = isLytic ? 35 : 22;
      const pts = isLytic ? 125 : 85;
      return {
        cured: true,
        fundsDelta: funds,
        scoreDelta: Math.round(pts * comboMult),
        repDelta: 6,
        resistanceDelta: -2,
        vfxType: "cure_antiviral",
        feedback: isLytic ? `Antivirals halted active Lytic viral burst! ${patient.name} recovering (+$${funds}).` : `Antivirals & rest stabilized viral case safely (+$${funds}).`,
        tone: "good"
      };
    }
    return {
      cured: false,
      fundsDelta: 0,
      scoreDelta: 0,
      repDelta: -8,
      resistanceDelta: 0,
      vfxType: "fail_mismatch",
      feedback: "Antivirals do not dissolve bacterial cell walls! Use Antibiotics for bacteria.",
      tone: "warn"
    };
  }

  // src/platform.ts
  var memStore = /* @__PURE__ */ new Map();
  var BEST_SCORE_KEY = "microbe_match_clinic_best_v1";
  async function loadBestScore() {
    try {
      if (window.pillowfort?.storage?.get) {
        const raw = await Promise.race([
          window.pillowfort.storage.get(BEST_SCORE_KEY, 0),
          new Promise((resolve) => setTimeout(() => resolve(null), 400))
        ]);
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed > 0) return parsed;
      }
    } catch {
    }
    try {
      const raw = window.localStorage.getItem(BEST_SCORE_KEY);
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    } catch {
    }
    const mem = memStore.get(BEST_SCORE_KEY) ?? 0;
    return Number.isFinite(mem) && mem > 0 ? mem : 0;
  }
  function saveBestScore(score) {
    const val = Math.max(0, Math.floor(score));
    memStore.set(BEST_SCORE_KEY, val);
    try {
      if (window.pillowfort?.storage?.set) {
        void window.pillowfort.storage.set(BEST_SCORE_KEY, val);
        return;
      }
    } catch {
    }
    try {
      window.localStorage.setItem(BEST_SCORE_KEY, String(val));
    } catch {
    }
  }

  // src/ClinicEngine.ts
  var ClinicEngine = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    score = 0;
    bestScore = 0;
    shift = 1;
    shiftCured = 0;
    shiftTarget = 6;
    funds = 100;
    reputation = 100;
    resistance = 0;
    combo = 0;
    totalCured = 0;
    totalAttempts = 0;
    correctAttempts = 0;
    consecutiveMistakes = 0;
    auditActive = false;
    auditCleanNeeded = 0;
    maxQueue = 6;
    patients = [];
    activePatientId = null;
    stocks = {
      antibiotic: 6,
      vaccine_a: 3,
      vaccine_b: 2
    };
    centrifugeRunning = false;
    centrifugeElapsed = 0;
    centrifugeDuration = 3.5;
    upgrades = {
      scanner: 0,
      centrifuge: 0,
      vip: 0
    };
    gameOverReason = "";
    gameOverDetail = "";
    spawnTimer = 0;
    scanTimer = 0;
    scanEmittedForId = null;
    audio;
    constructor(audio) {
      super();
      this.audio = audio;
      void loadBestScore().then((best) => {
        if (best > this.bestScore) {
          this.bestScore = best;
          this.emitState();
        }
      });
    }
    getSnapshot() {
      const active = this.getActivePatient();
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.bestScore,
        lives: Math.max(0, Math.ceil(this.reputation / 20)),
        shift: this.shift,
        shiftCured: this.shiftCured,
        shiftTarget: this.shiftTarget,
        funds: this.funds,
        reputation: Math.round(this.reputation),
        resistance: Math.round(this.resistance),
        combo: this.combo,
        totalCured: this.totalCured,
        totalAttempts: this.totalAttempts,
        correctAttempts: this.correctAttempts,
        auditActive: this.auditActive,
        auditCleanNeeded: this.auditCleanNeeded,
        queueCount: this.patients.length,
        maxQueue: this.maxQueue,
        activePatientId: this.activePatientId,
        stocks: { ...this.stocks },
        centrifugeRunning: this.centrifugeRunning,
        centrifugeProgress: this.centrifugeRunning ? Math.min(1, this.centrifugeElapsed / this.centrifugeDuration) : 0,
        upgrades: { ...this.upgrades },
        player: {
          activeSlide: active ? active.pathogen.id : null,
          paused: this.paused
        },
        gameOverReason: this.gameOverReason || void 0,
        gameOverDetail: this.gameOverDetail || void 0
      };
    }
    getActivePatient() {
      if (this.activePatientId === null) return null;
      return this.patients.find((p) => p.id === this.activePatientId) ?? null;
    }
    startNewGame() {
      this.audio.unlock();
      this.audio.uiClick();
      resetPatientIdCounter();
      this.screen = "playing";
      this.paused = false;
      this.score = 0;
      this.shift = 1;
      this.shiftCured = 0;
      this.shiftTarget = 6;
      this.funds = 100;
      this.reputation = 100;
      this.resistance = 0;
      this.combo = 0;
      this.totalCured = 0;
      this.totalAttempts = 0;
      this.correctAttempts = 0;
      this.consecutiveMistakes = 0;
      this.auditActive = false;
      this.auditCleanNeeded = 0;
      this.stocks = { antibiotic: 6, vaccine_a: 3, vaccine_b: 2 };
      this.centrifugeRunning = false;
      this.centrifugeElapsed = 0;
      this.upgrades = { scanner: 0, centrifuge: 0, vip: 0 };
      this.gameOverReason = "";
      this.gameOverDetail = "";
      this.patients = [];
      this.activePatientId = null;
      this.spawnTimer = 4.5;
      const first = createPatient(this.shift, this.upgrades.vip, this.resistance);
      const second = createPatient(this.shift, this.upgrades.vip, this.resistance);
      this.patients.push(first, second);
      this.selectPatient(first.id, true);
      this.emit("feedback", {
        text: "Shift 1 started! Inspect the slide under the microscope and prescribe therapy.",
        tone: "info"
      });
      this.emitState();
    }
    startNextShift() {
      this.audio.uiClick();
      this.shift += 1;
      this.shiftCured = 0;
      this.shiftTarget = 6 + (this.shift - 1) * 2;
      this.screen = "playing";
      this.paused = false;
      this.patients = [];
      this.activePatientId = null;
      this.spawnTimer = 3.5;
      this.stocks.antibiotic += 2;
      this.stocks.vaccine_a += 1;
      this.stocks.vaccine_b += 1;
      const first = createPatient(this.shift, this.upgrades.vip, this.resistance);
      const second = createPatient(this.shift, this.upgrades.vip, this.resistance);
      this.patients.push(first, second);
      this.selectPatient(first.id, true);
      const shiftMsg = this.shift === 2 ? "Shift 2: Mutating \u25C7 Beta-Crystal viruses detected! Check spike shapes closely." : `Shift ${this.shift} underway! Patients arriving faster.`;
      this.emit("feedback", { text: shiftMsg, tone: "info" });
      this.emitState();
    }
    selectPatient(id, silent = false) {
      const found = this.patients.find((p) => p.id === id);
      if (!found) return;
      found.inspected = true;
      this.activePatientId = found.id;
      this.scanTimer = 0;
      this.scanEmittedForId = null;
      if (!silent) {
        this.audio.slideClink();
        this.audio.focusHum();
      }
      this.emit("patientLoaded", found);
      if (this.upgrades.scanner >= 2) {
        this.scanEmittedForId = found.id;
        this.emit("scannerReady", found);
      }
      this.emitState();
    }
    prescribe(tx) {
      if (this.screen !== "playing" || this.paused) return;
      const patient = this.getActivePatient();
      if (!patient) {
        this.emit("feedback", { text: "Load a patient slide onto the microscope first!", tone: "warn" });
        return;
      }
      if (tx === "antibiotic" && this.stocks.antibiotic <= 0) {
        this.audio.errorBuzz();
        this.emit("feedback", { text: "Out of Antibiotics! Order restock ($15).", tone: "warn" });
        return;
      }
      if (tx === "vaccine_a" && this.stocks.vaccine_a <= 0) {
        this.audio.errorBuzz();
        this.emit("feedback", { text: "Out of Vaccine \u25B3 Alpha! Spin Centrifuge or use Antivirals.", tone: "warn" });
        return;
      }
      if (tx === "vaccine_b" && this.stocks.vaccine_b <= 0) {
        this.audio.errorBuzz();
        this.emit("feedback", { text: "Out of Vaccine \u25C7 Beta! Spin Centrifuge or use Antivirals.", tone: "warn" });
        return;
      }
      if (tx === "antibiotic") this.stocks.antibiotic -= 1;
      if (tx === "vaccine_a") this.stocks.vaccine_a -= 1;
      if (tx === "vaccine_b") this.stocks.vaccine_b -= 1;
      this.audio.dispense();
      this.totalAttempts += 1;
      const result = evaluateTreatment(patient, tx, this.combo);
      this.emit("treatmentVfx", result.vfxType, patient);
      this.funds = Math.max(0, this.funds + result.fundsDelta);
      this.score = Math.max(0, this.score + result.scoreDelta);
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        saveBestScore(this.bestScore);
      }
      const repPenaltyScale = this.auditActive && result.repDelta < 0 ? 1.4 : 1;
      this.reputation = Math.max(0, Math.min(100, this.reputation + result.repDelta * repPenaltyScale));
      this.resistance = Math.max(0, Math.min(100, this.resistance + result.resistanceDelta));
      if (result.cured) {
        this.audio.cureChime();
        this.correctAttempts += 1;
        this.totalCured += 1;
        this.shiftCured += 1;
        this.combo += 1;
        this.consecutiveMistakes = 0;
        if (this.auditActive) {
          this.auditCleanNeeded -= 1;
          if (this.auditCleanNeeded <= 0) {
            this.auditActive = false;
            this.reputation = Math.min(100, this.reputation + 10);
            this.emit("feedback", {
              text: "Health Inspector Audit CLEARED! Clinic reputation restored (+10%).",
              tone: "good"
            });
          } else {
            this.emit("feedback", { text: result.feedback, tone: result.tone });
          }
        } else {
          this.emit("feedback", { text: result.feedback, tone: result.tone });
        }
        this.patients = this.patients.filter((p) => p.id !== patient.id);
        if (this.patients.length > 0) {
          this.selectPatient(this.patients[0].id, true);
        } else {
          this.activePatientId = null;
          this.emit("patientLoaded", null);
        }
        if (this.shiftCured >= this.shiftTarget) {
          this.audio.shiftComplete();
          this.screen = "shift_summary";
          this.centrifugeRunning = false;
          this.emitState();
          return;
        }
      } else {
        patient.wrongAttempts += 1;
        patient.patience = Math.max(1, patient.patience - 5);
        this.combo = 0;
        this.consecutiveMistakes += 1;
        if (result.vfxType === "fail_resistance") {
          this.audio.resistanceAlarm();
        } else {
          this.audio.errorBuzz();
        }
        this.emit("feedback", { text: result.feedback, tone: result.tone });
        this.checkAuditTrigger();
      }
      this.checkGameOver();
      this.emitState();
    }
    restockAntibiotics() {
      if (this.screen !== "playing" || this.paused) return;
      if (this.funds < 15) {
        this.audio.errorBuzz();
        this.emit("feedback", { text: "Need $15 to order Antibiotic supply!", tone: "warn" });
        return;
      }
      this.funds -= 15;
      this.stocks.antibiotic += 4;
      this.audio.uiClick();
      this.emit("feedback", { text: "Ordered +4 Antibiotics (-$15).", tone: "info" });
      this.emitState();
    }
    startCentrifuge() {
      if (this.screen !== "playing" || this.paused) return;
      if (this.centrifugeRunning) return;
      this.centrifugeRunning = true;
      this.centrifugeElapsed = 0;
      this.centrifugeDuration = this.upgrades.centrifuge === 0 ? 3.5 : this.upgrades.centrifuge === 1 ? 2.4 : 1.5;
      this.audio.centrifugeSpin();
      this.emit("feedback", { text: "Centrifuge spinning \u2014 synthesizing vaccine batch...", tone: "info" });
      this.emitState();
    }
    buyUpgrade(id) {
      const def = UPGRADE_DEFS.find((u) => u.id === id);
      if (!def) return false;
      const currentLv = this.upgrades[id];
      if (currentLv >= 2) return false;
      const cost = def.costs[currentLv];
      if (this.funds < cost) {
        this.audio.errorBuzz();
        return false;
      }
      this.funds -= cost;
      this.upgrades[id] = currentLv + 1;
      this.audio.upgradeChime();
      if (id === "vip") {
        for (const p of this.patients) {
          p.patience = Math.min(p.maxPatience * 1.35, p.patience + 8);
          p.maxPatience = Math.round(p.maxPatience * 1.25);
        }
      }
      if (id === "scanner" && this.upgrades.scanner >= 2) {
        const active = this.getActivePatient();
        if (active) {
          this.scanEmittedForId = active.id;
          this.emit("scannerReady", active);
        }
      }
      this.emit("feedback", { text: `Upgraded ${def.title} to Lv ${this.upgrades[id]}!`, tone: "good" });
      this.emitState();
      return true;
    }
    step(dt) {
      if (this.screen !== "playing" || this.paused) return;
      const clampedDt = Math.min(dt, 0.25);
      if (this.centrifugeRunning) {
        this.centrifugeElapsed += clampedDt;
        if (this.centrifugeElapsed >= this.centrifugeDuration) {
          this.centrifugeRunning = false;
          this.centrifugeElapsed = 0;
          const yieldCount = this.upgrades.centrifuge === 0 ? 2 : this.upgrades.centrifuge === 1 ? 3 : 5;
          this.stocks.vaccine_a += yieldCount;
          this.stocks.vaccine_b += yieldCount;
          this.audio.cureChime();
          this.emit("feedback", {
            text: `Centrifuge ready! +${yieldCount} Vaccine \u25B3 Alpha & +${yieldCount} \u25C7 Beta.`,
            tone: "good"
          });
        }
      }
      const active = this.getActivePatient();
      if (active && this.upgrades.scanner === 1 && this.scanEmittedForId !== active.id) {
        this.scanTimer += clampedDt;
        if (this.scanTimer >= 1.2) {
          this.scanEmittedForId = active.id;
          this.emit("scannerReady", active);
        }
      }
      const spawnInterval = Math.max(3.6, 8.2 - (this.shift - 1) * 0.9);
      this.spawnTimer -= clampedDt;
      if (this.spawnTimer <= 0 || this.patients.length === 0) {
        this.spawnTimer = spawnInterval;
        if (this.patients.length >= this.maxQueue) {
          this.triggerGameOver(
            "Waiting Room Overflow",
            "More than 6 patients crowded the waiting room without timely triage."
          );
          return;
        }
        const nextP = createPatient(this.shift, this.upgrades.vip, this.resistance);
        this.patients.push(nextP);
        if (this.activePatientId === null) {
          this.selectPatient(nextP.id, true);
        }
      }
      let patientLeft = false;
      for (let i = this.patients.length - 1; i >= 0; i--) {
        const p = this.patients[i];
        p.patience -= clampedDt;
        if (p.patience <= 0) {
          patientLeft = true;
          const wasActive = p.id === this.activePatientId;
          this.patients.splice(i, 1);
          this.combo = 0;
          this.reputation = Math.max(0, this.reputation - (this.auditActive ? 22 : 16));
          this.audio.errorBuzz();
          this.emit("feedback", {
            text: `${p.name} left an angry 1-star review! Reputation dropped.`,
            tone: "bad"
          });
          this.checkAuditTrigger();
          if (wasActive) {
            if (this.patients.length > 0) {
              this.selectPatient(this.patients[0].id, true);
            } else {
              this.activePatientId = null;
              this.emit("patientLoaded", null);
            }
          }
        }
      }
      if (patientLeft) {
        this.checkGameOver();
      }
      this.emitState();
    }
    checkAuditTrigger() {
      if (!this.auditActive && (this.reputation <= 55 || this.consecutiveMistakes >= 3)) {
        this.auditActive = true;
        this.auditCleanNeeded = 2;
        this.funds = Math.max(0, this.funds - 25);
        this.audio.resistanceAlarm();
        this.emit("feedback", {
          text: "HEALTH INSPECTOR AUDIT! -$25 fine \u2014 cure 2 patients cleanly to clear!",
          tone: "bad"
        });
      }
    }
    checkGameOver() {
      if (this.resistance >= 100) {
        this.triggerGameOver(
          "Superbug Outbreak!",
          "Excessive antibiotic misuse on viruses drove clinic resistance to 100%."
        );
      } else if (this.reputation <= 0) {
        this.triggerGameOver(
          "Clinic License Suspended",
          "Health Inspector revoked clinic certification after repeated triage failures."
        );
      }
    }
    triggerGameOver(reason, detail) {
      this.screen = "gameover";
      this.gameOverReason = reason;
      this.gameOverDetail = detail;
      this.centrifugeRunning = false;
      this.audio.resistanceAlarm();
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        saveBestScore(this.bestScore);
      }
      this.emitState();
    }
    emitState() {
      this.emit("stateChanged", this.getSnapshot(), this.patients);
    }
  };

  // src/MicroscopeScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var MicroscopeScene = class extends import_phaser.default.Scene {
    engine;
    benchBg;
    scopeRing;
    lensWellGfx;
    reticleGfx;
    cycleGfx;
    dropHighlightGfx;
    scanLineGfx;
    specimenContainer;
    maskGfx;
    lensMask;
    specimens = [];
    particles = [];
    scopeX = 640;
    scopeY = 360;
    scopeRadius = 155;
    dropHover = false;
    focusProgress = 1;
    scanAnim = 0;
    elapsed = 0;
    currentPatient = null;
    flashAlpha = 0;
    flashColor = 2286987;
    boundResize;
    boundPatientLoaded;
    boundTreatmentVfx;
    constructor() {
      super({ key: "MicroscopeScene" });
    }
    bindEngine(engine) {
      this.engine = engine;
    }
    setDropHover(active) {
      this.dropHover = active;
    }
    isPointOverStage(clientX, clientY) {
      const dx = clientX - this.scopeX;
      const dy = clientY - this.scopeY;
      return Math.hypot(dx, dy) <= this.scopeRadius * 1.45;
    }
    preload() {
      this.load.image("lab_bench", "assets/backgrounds/lab_bench.png");
      this.load.image("microscope_ring", "assets/sprites/microscope_ring.png");
      this.load.image("bacteria_rod", "assets/sprites/bacteria_rod.png");
      this.load.image("bacteria_coccus", "assets/sprites/bacteria_coccus.png");
      this.load.image("virus_phage", "assets/sprites/virus_phage.png");
      this.load.image("virus_spiked", "assets/sprites/virus_spiked.png");
      this.load.image("virus_diamond", "assets/sprites/virus_diamond.png");
    }
    create() {
      this.specimens = [];
      this.particles = [];
      this.elapsed = 0;
      this.focusProgress = 1;
      this.benchBg = this.add.image(0, 0, "lab_bench").setOrigin(0.5, 0.5).setDepth(0);
      this.scopeRing = this.add.image(0, 0, "microscope_ring").setOrigin(0.5, 0.5).setDepth(2);
      this.lensWellGfx = this.add.graphics().setDepth(3);
      this.maskGfx = this.make.graphics();
      this.lensMask = this.maskGfx.createGeometryMask();
      this.cycleGfx = this.add.graphics().setDepth(4);
      this.cycleGfx.setMask(this.lensMask);
      this.specimenContainer = this.add.container(0, 0).setDepth(5);
      this.specimenContainer.setMask(this.lensMask);
      this.scanLineGfx = this.add.graphics().setDepth(6);
      this.scanLineGfx.setMask(this.lensMask);
      this.reticleGfx = this.add.graphics().setDepth(7);
      this.dropHighlightGfx = this.add.graphics().setDepth(8);
      this.layout(this.scale.width, this.scale.height);
      this.boundResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResize);
      this.boundPatientLoaded = (patient) => {
        this.loadSpecimen(patient);
      };
      this.boundTreatmentVfx = (vfxType, patient) => {
        this.playTreatmentVfx(vfxType, patient);
      };
      if (this.engine) {
        this.engine.on("patientLoaded", this.boundPatientLoaded);
        this.engine.on("treatmentVfx", this.boundTreatmentVfx);
        if (this.engine.screen === "title") {
          this.populateTitleDemo();
        } else {
          this.loadSpecimen(this.engine.getActivePatient());
        }
      } else {
        this.populateTitleDemo();
      }
      this.events.once("shutdown", () => {
        if (this.boundResize) this.scale.off("resize", this.boundResize);
        if (this.engine) {
          if (this.boundPatientLoaded) this.engine.off("patientLoaded", this.boundPatientLoaded);
          if (this.boundTreatmentVfx) this.engine.off("treatmentVfx", this.boundTreatmentVfx);
        }
      });
    }
    layout(w, h) {
      const cx = w * 0.5;
      const cy = h * 0.52;
      this.scopeX = cx;
      this.scopeY = cy;
      const bgTex = this.textures.get("lab_bench").getSourceImage();
      const bgScale = Math.max(w / (bgTex.width || 2048), h / (bgTex.height || 1024));
      this.benchBg.setPosition(cx, h * 0.5).setScale(bgScale);
      const sideAllowance = w < 960 ? 450 : 610;
      const availW = Math.max(200, w - sideAllowance);
      const availH = Math.max(190, h - 140);
      const ringDiameter = Math.min(availW, availH, 440);
      const ringScale = ringDiameter / 512;
      this.scopeRing.setPosition(cx, cy).setScale(ringScale);
      this.scopeRadius = ringDiameter * 0.61 * 0.5;
      this.specimenContainer.setPosition(cx, cy);
      this.maskGfx.clear();
      this.maskGfx.fillStyle(16777215, 1);
      this.maskGfx.fillCircle(cx, cy, this.scopeRadius - 2);
      this.drawLensAndReticle();
    }
    drawLensAndReticle() {
      const cx = this.scopeX;
      const cy = this.scopeY;
      const r = this.scopeRadius;
      const accent = this.currentPatient ? this.currentPatient.pathogen.accentColor : 3729653;
      this.lensWellGfx.clear();
      this.lensWellGfx.fillStyle(267036, 1);
      this.lensWellGfx.fillCircle(cx, cy, r);
      this.lensWellGfx.fillStyle(accent, 0.08);
      this.lensWellGfx.fillCircle(cx, cy, r * 0.88);
      this.lensWellGfx.fillStyle(accent, 0.06);
      this.lensWellGfx.fillCircle(cx, cy, r * 0.55);
      this.reticleGfx.clear();
      this.reticleGfx.lineStyle(1.5, 3729653, 0.28);
      this.reticleGfx.strokeCircle(cx, cy, r - 2);
      this.reticleGfx.lineStyle(1, 3729653, 0.16);
      this.reticleGfx.strokeCircle(cx, cy, r * 0.62);
      this.reticleGfx.strokeCircle(cx, cy, r * 0.28);
      this.reticleGfx.beginPath();
      this.reticleGfx.moveTo(cx - r + 8, cy);
      this.reticleGfx.lineTo(cx - 14, cy);
      this.reticleGfx.moveTo(cx + 14, cy);
      this.reticleGfx.lineTo(cx + r - 8, cy);
      this.reticleGfx.moveTo(cx, cy - r + 8);
      this.reticleGfx.lineTo(cx, cy - 14);
      this.reticleGfx.moveTo(cx, cy + 14);
      this.reticleGfx.lineTo(cx, cy + r - 8);
      this.reticleGfx.strokePath();
    }
    clearSpecimens() {
      for (const s of this.specimens) {
        s.sprite.destroy();
      }
      this.specimens = [];
      this.cycleGfx.clear();
    }
    populateTitleDemo() {
      this.clearSpecimens();
      this.currentPatient = null;
      const keys = ["bacteria_rod", "virus_phage", "bacteria_coccus", "virus_spiked", "virus_diamond"];
      const r = this.scopeRadius * 0.55;
      keys.forEach((key, idx) => {
        const ang = idx / keys.length * Math.PI * 2;
        const bx = Math.cos(ang) * r * 0.72;
        const by = Math.sin(ang) * r * 0.72;
        const sprite = this.add.image(bx, by, key).setOrigin(0.5);
        const scale = this.scopeRadius / 155 * 0.34;
        sprite.setScale(scale);
        this.specimenContainer.add(sprite);
        this.specimens.push({
          sprite,
          baseX: bx,
          baseY: by,
          vx: (Math.random() - 0.5) * 16,
          vy: (Math.random() - 0.5) * 16,
          rotSpeed: (Math.random() - 0.5) * 0.45,
          phase: Math.random() * Math.PI * 2,
          baseScale: scale
        });
      });
      this.drawLensAndReticle();
    }
    loadSpecimen(patient) {
      this.clearSpecimens();
      this.currentPatient = patient;
      this.focusProgress = 0;
      this.scanAnim = 0;
      if (!patient) {
        this.drawLensAndReticle();
        return;
      }
      const p = patient.pathogen;
      const count = p.kind === "bacteria" ? 4 : p.cycle === "lytic" ? 6 : 4;
      const scaleFactor = this.scopeRadius / 155;
      for (let i = 0; i < count; i++) {
        const ang = i / count * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        const dist = i === 0 ? this.scopeRadius * 0.14 : this.scopeRadius * (0.38 + Math.random() * 0.25);
        const bx = Math.cos(ang) * dist;
        const by = Math.sin(ang) * dist;
        const sprite = this.add.image(bx, by, p.spriteKey).setOrigin(0.5);
        const baseScale = scaleFactor * (i === 0 ? 0.46 : 0.3 + Math.random() * 0.1) * (p.kind === "bacteria" ? 1.05 : 0.98);
        sprite.setScale(baseScale * 0.5);
        sprite.setAlpha(0.2);
        this.specimenContainer.add(sprite);
        this.specimens.push({
          sprite,
          baseX: bx,
          baseY: by,
          vx: (Math.random() - 0.5) * (p.cycle === "lytic" ? 28 : 16),
          vy: (Math.random() - 0.5) * (p.cycle === "lytic" ? 28 : 16),
          rotSpeed: (Math.random() - 0.5) * (p.kind === "bacteria" ? 0.35 : 0.65),
          phase: Math.random() * Math.PI * 2,
          baseScale
        });
      }
      this.drawLensAndReticle();
    }
    playTreatmentVfx(vfxType, _patient) {
      const cx = this.scopeX;
      const cy = this.scopeY;
      const r = this.scopeRadius * 0.72;
      if (vfxType === "cure_antibiotic") {
        this.flashColor = 2286987;
        this.flashAlpha = 0.42;
        for (let i = 0; i < 18; i++) {
          const ang = i / 18 * Math.PI * 2;
          const spd = 45 + Math.random() * 75;
          const dot = this.add.circle(cx, cy, 4 + Math.random() * 4, 2286987, 0.95).setDepth(9);
          this.particles.push({ gfx: dot, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0, maxLife: 0.65 });
        }
      } else if (vfxType === "cure_vaccine") {
        this.flashColor = 3729653;
        this.flashAlpha = 0.42;
        for (let i = 0; i < 14; i++) {
          const ang = i / 14 * Math.PI * 2;
          const sx = cx + Math.cos(ang) * r;
          const sy = cy + Math.sin(ang) * r;
          const ab = this.add.text(sx, sy, "Y", {
            fontFamily: "Space Mono, monospace",
            fontSize: "18px",
            fontStyle: "bold",
            color: "#38e8f5"
          }).setOrigin(0.5).setDepth(9);
          this.particles.push({
            gfx: ab,
            vx: -Math.cos(ang) * 95,
            vy: -Math.sin(ang) * 95,
            life: 0,
            maxLife: 0.68
          });
        }
      } else if (vfxType === "cure_antiviral") {
        this.flashColor = 16498468;
        this.flashAlpha = 0.36;
        for (let i = 0; i < 14; i++) {
          const ang = i / 14 * Math.PI * 2;
          const spd = 40 + Math.random() * 55;
          const dot = this.add.circle(cx, cy, 5, 16498468, 0.9).setDepth(9);
          this.particles.push({ gfx: dot, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0, maxLife: 0.6 });
        }
      } else {
        this.flashColor = 16731501;
        this.flashAlpha = 0.52;
        this.cameras.main.shake(180, 6e-3);
        for (let i = 0; i < 12; i++) {
          const ang = i / 12 * Math.PI * 2;
          const dot = this.add.circle(cx, cy, 4, 16731501, 0.9).setDepth(9);
          this.particles.push({
            gfx: dot,
            vx: Math.cos(ang) * 80,
            vy: Math.sin(ang) * 80,
            life: 0,
            maxLife: 0.45
          });
        }
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsed += dt;
      if (this.engine) {
        this.engine.step(dt);
      }
      if (this.focusProgress < 1) {
        this.focusProgress = Math.min(1, this.focusProgress + dt * 3.2);
      }
      const maxDrift = this.scopeRadius * 0.72;
      const isLytic = this.currentPatient?.pathogen.cycle === "lytic";
      for (const s of this.specimens) {
        s.baseX += s.vx * dt;
        s.baseY += s.vy * dt;
        const dist = Math.hypot(s.baseX, s.baseY);
        if (dist > maxDrift) {
          const nx = s.baseX / dist;
          const ny = s.baseY / dist;
          s.baseX = nx * maxDrift;
          s.baseY = ny * maxDrift;
          s.vx = -s.vx * 0.9;
          s.vy = -s.vy * 0.9;
        }
        const wobbleX = Math.sin(this.elapsed * 2.3 + s.phase) * 4;
        const wobbleY = Math.cos(this.elapsed * 1.9 + s.phase) * 4;
        s.sprite.setPosition(s.baseX + wobbleX, s.baseY + wobbleY);
        s.sprite.rotation += s.rotSpeed * dt;
        const pulse = 1 + Math.sin(this.elapsed * (isLytic ? 6.5 : 3) + s.phase) * 0.055;
        const easedFocus = 0.65 + 0.35 * this.focusProgress;
        s.sprite.setScale(s.baseScale * pulse * easedFocus);
        s.sprite.setAlpha(0.25 + 0.75 * this.focusProgress);
      }
      this.cycleGfx.clear();
      if (this.currentPatient) {
        const p = this.currentPatient.pathogen;
        const cx = this.scopeX;
        const cy = this.scopeY;
        if (p.kind === "virus" && p.cycle === "lytic") {
          const burst = this.elapsed * 0.75 % 1;
          const hr = this.scopeRadius * (0.28 + burst * 0.45);
          this.cycleGfx.lineStyle(2.5, 16731501, (1 - burst) * 0.75);
          this.cycleGfx.strokeCircle(cx, cy, hr);
          this.cycleGfx.lineStyle(1.5, 16498468, (1 - burst) * 0.5);
          this.cycleGfx.strokeCircle(cx, cy, hr * 0.72);
        } else if (p.kind === "virus" && p.cycle === "lysogenic") {
          const hr = this.scopeRadius * 0.56;
          const pulse = 0.55 + Math.sin(this.elapsed * 2.2) * 0.15;
          this.cycleGfx.lineStyle(2, 11032055, 0.35);
          this.cycleGfx.strokeCircle(cx, cy, hr);
          this.cycleGfx.lineStyle(3, 15747256, pulse);
          this.cycleGfx.strokeCircle(cx, cy, hr * 0.36);
        } else if (p.kind === "bacteria") {
          const pulse = 0.12 + Math.sin(this.elapsed * 2.5) * 0.05;
          this.cycleGfx.fillStyle(2286987, pulse);
          this.cycleGfx.fillCircle(cx, cy, this.scopeRadius * 0.68);
        }
      }
      this.scanLineGfx.clear();
      if (this.currentPatient && this.engine && this.engine.upgrades.scanner > 0) {
        this.scanAnim = (this.scanAnim + dt * 0.75) % 1;
        const y = this.scopeY - this.scopeRadius + this.scanAnim * this.scopeRadius * 2;
        this.scanLineGfx.lineStyle(2, 3729653, 0.55);
        this.scanLineGfx.beginPath();
        this.scanLineGfx.moveTo(this.scopeX - this.scopeRadius, y);
        this.scanLineGfx.lineTo(this.scopeX + this.scopeRadius, y);
        this.scanLineGfx.strokePath();
      }
      this.dropHighlightGfx.clear();
      if (this.dropHover) {
        const pulse = 0.65 + Math.sin(this.elapsed * 10) * 0.25;
        this.dropHighlightGfx.lineStyle(5, 3729653, pulse);
        this.dropHighlightGfx.strokeCircle(this.scopeX, this.scopeY, this.scopeRadius + 10);
      }
      if (this.flashAlpha > 0.01) {
        this.dropHighlightGfx.fillStyle(this.flashColor, this.flashAlpha);
        this.dropHighlightGfx.fillCircle(this.scopeX, this.scopeY, this.scopeRadius);
        this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.45);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          pt.gfx.destroy();
          this.particles.splice(i, 1);
        } else {
          pt.gfx.x += pt.vx * dt;
          pt.gfx.y += pt.vy * dt;
          pt.gfx.setAlpha(1 - pt.life / pt.maxLife);
        }
      }
    }
  };

  // src/UIManager.ts
  var UIManager = class {
    engine;
    audio;
    scene;
    hudShift = document.getElementById("hud-shift");
    hudShiftProg = document.getElementById("hud-shift-prog");
    hudFunds = document.getElementById("hud-funds");
    hudScore = document.getElementById("hud-score");
    hudRepVal = document.getElementById("hud-rep-val");
    hudRepBar = document.getElementById("hud-rep-bar");
    hudResVal = document.getElementById("hud-res-val");
    hudResBar = document.getElementById("hud-res-bar");
    hudQueueCount = document.getElementById("hud-queue-count");
    hudCombo = document.getElementById("hud-combo");
    auditBanner = document.getElementById("audit-banner");
    auditDetail = document.getElementById("audit-detail");
    triageList = document.getElementById("triage-list");
    queueHint = document.getElementById("queue-hint");
    scopeStatusText = document.getElementById("scope-status-text");
    aiScannerPill = document.getElementById("ai-scanner-pill");
    feedbackToast = document.getElementById("feedback-toast");
    stockAb = document.getElementById("stock-ab");
    stockVa = document.getElementById("stock-va");
    stockVb = document.getElementById("stock-vb");
    btnTxAb = document.getElementById("tx-antibiotic");
    btnTxVa = document.getElementById("tx-vaccine-a");
    btnTxVb = document.getElementById("tx-vaccine-b");
    btnTxAv = document.getElementById("tx-antiviral");
    btnRestockAb = document.getElementById("btn-restock-ab");
    btnCentrifuge = document.getElementById("btn-centrifuge");
    centrifugeLabel = document.getElementById("centrifuge-label");
    centrifugeSub = document.getElementById("centrifuge-sub");
    centrifugeBar = document.getElementById("centrifuge-bar");
    btnUpgrades = document.getElementById("btn-upgrades");
    btnMute = document.getElementById("btn-mute");
    titleOverlay = document.getElementById("title-overlay");
    shiftOverlay = document.getElementById("shift-overlay");
    upgradeOverlay = document.getElementById("upgrade-overlay");
    gameoverOverlay = document.getElementById("gameover-overlay");
    dragGhost = document.getElementById("drag-slide-ghost");
    draggingPatientId = null;
    dragStartX = 0;
    dragStartY = 0;
    dragMoved = false;
    toastTimeout = null;
    lastQueueSignature = "";
    constructor(engine, audio, scene) {
      this.engine = engine;
      this.audio = audio;
      this.scene = scene;
      if (window.matchMedia("(pointer: coarse)").matches) {
        this.queueHint.textContent = "Tap or drag a slide to inspect under microscope";
      }
      this.bindControls();
      this.bindEngineEvents();
      this.renderState(this.engine.getSnapshot(), this.engine.patients);
    }
    bindControls() {
      const startBtn = document.getElementById("btn-start");
      startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.engine.startNewGame();
      });
      this.titleOverlay.addEventListener("click", () => {
        if (this.engine.screen === "title") {
          this.engine.startNewGame();
        }
      });
      document.getElementById("btn-next-shift").addEventListener("click", () => {
        this.engine.startNextShift();
      });
      document.getElementById("btn-restart").addEventListener("click", () => {
        this.engine.startNewGame();
      });
      this.btnTxAb.addEventListener("click", () => this.engine.prescribe("antibiotic"));
      this.btnTxVa.addEventListener("click", () => this.engine.prescribe("vaccine_a"));
      this.btnTxVb.addEventListener("click", () => this.engine.prescribe("vaccine_b"));
      this.btnTxAv.addEventListener("click", () => this.engine.prescribe("antiviral"));
      this.btnRestockAb.addEventListener("click", () => this.engine.restockAntibiotics());
      this.btnCentrifuge.addEventListener("click", () => this.engine.startCentrifuge());
      this.btnMute.addEventListener("click", () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "Muted" : "SFX On";
      });
      this.btnUpgrades.addEventListener("click", () => {
        if (this.engine.screen !== "playing") return;
        this.audio.uiClick();
        this.engine.paused = true;
        this.renderUpgradeGrid(document.getElementById("drawer-upgrade-grid"));
        document.getElementById("drawer-funds").textContent = `$${this.engine.funds}`;
        this.upgradeOverlay.classList.add("visible");
      });
      document.getElementById("btn-close-upgrades").addEventListener("click", () => {
        this.audio.uiClick();
        this.upgradeOverlay.classList.remove("visible");
        this.engine.paused = false;
      });
      window.addEventListener("keydown", (e) => {
        if (this.engine.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.engine.startNewGame();
          return;
        }
        if (this.engine.screen === "shift_summary" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.engine.startNextShift();
          return;
        }
        if (this.engine.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.engine.startNewGame();
          return;
        }
        if (this.engine.screen !== "playing" || this.engine.paused) return;
        if (e.key === "1") this.engine.prescribe("antibiotic");
        else if (e.key === "2") this.engine.prescribe("vaccine_a");
        else if (e.key === "3") this.engine.prescribe("vaccine_b");
        else if (e.key === "4") this.engine.prescribe("antiviral");
        else if (e.key.toLowerCase() === "r") this.engine.restockAntibiotics();
        else if (e.key.toLowerCase() === "c") this.engine.startCentrifuge();
      });
      window.addEventListener("pointermove", (e) => {
        if (this.draggingPatientId === null) return;
        const dist = Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY);
        if (dist > 8) {
          this.dragMoved = true;
          this.dragGhost.style.display = "block";
          this.dragGhost.style.left = `${e.clientX}px`;
          this.dragGhost.style.top = `${e.clientY}px`;
          this.scene.setDropHover(this.scene.isPointOverStage(e.clientX, e.clientY));
        }
      });
      window.addEventListener("pointerup", (e) => {
        if (this.draggingPatientId === null) return;
        const pid = this.draggingPatientId;
        const moved = this.dragMoved;
        this.draggingPatientId = null;
        this.dragMoved = false;
        this.dragGhost.style.display = "none";
        this.scene.setDropHover(false);
        if (!moved || this.scene.isPointOverStage(e.clientX, e.clientY)) {
          this.engine.selectPatient(pid);
        }
      });
    }
    bindEngineEvents() {
      this.engine.on("stateChanged", (snap, patients) => {
        this.renderState(snap, patients);
      });
      this.engine.on("patientLoaded", (patient) => {
        if (!patient) {
          this.scopeStatusText.textContent = "OPTICAL STAGE \u2022 LOAD A PATIENT SLIDE";
          this.aiScannerPill.classList.remove("visible");
          return;
        }
        const cycleHint = patient.pathogen.kind === "virus" ? patient.pathogen.cycle === "lytic" ? " \u2022 ACTIVE BURST" : " \u2022 DORMANT RING" : " \u2022 CELLULAR SAMPLE";
        this.scopeStatusText.textContent = `SLIDE: ${patient.name.toUpperCase()}${cycleHint}`;
        if (this.engine.upgrades.scanner === 0) {
          this.aiScannerPill.classList.remove("visible");
        } else if (this.engine.upgrades.scanner === 1) {
          this.aiScannerPill.textContent = "AI SCANNER: Analyzing cellular markers...";
          this.aiScannerPill.classList.add("visible");
        }
      });
      this.engine.on("scannerReady", (patient) => {
        this.aiScannerPill.textContent = `AI SCAN: ${patient.pathogen.markerSummary}`;
        this.aiScannerPill.classList.add("visible");
      });
      this.engine.on("feedback", (fb) => {
        this.showFeedback(fb);
      });
    }
    showFeedback(fb) {
      this.feedbackToast.textContent = fb.text;
      this.feedbackToast.className = `visible ${fb.tone}`;
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.feedbackToast.classList.remove("visible");
      }, 3400);
    }
    renderState(snap, patients) {
      this.hudShift.textContent = String(snap.shift);
      this.hudShiftProg.textContent = `${snap.shiftCured}/${snap.shiftTarget}`;
      this.hudFunds.textContent = `$${snap.funds}`;
      this.hudScore.textContent = String(snap.score);
      this.hudRepVal.textContent = `${snap.reputation}%`;
      this.hudRepBar.style.width = `${snap.reputation}%`;
      const repColor = snap.reputation > 60 ? "var(--emerald)" : snap.reputation > 30 ? "var(--amber)" : "var(--crimson)";
      this.hudRepBar.style.background = repColor;
      this.hudRepVal.style.color = repColor;
      this.hudResVal.textContent = `${snap.resistance}%`;
      this.hudResBar.style.width = `${snap.resistance}%`;
      const resColor = snap.resistance < 40 ? "var(--cyan)" : snap.resistance < 70 ? "var(--amber)" : "var(--crimson)";
      this.hudResVal.style.color = resColor;
      this.hudResBar.style.background = resColor;
      this.hudQueueCount.textContent = `${snap.queueCount} / ${snap.maxQueue}`;
      this.hudQueueCount.className = snap.queueCount >= 5 ? "panel-badge danger" : "panel-badge";
      this.hudCombo.textContent = `Combo x${Math.max(1, snap.combo)}`;
      if (snap.auditActive) {
        this.auditBanner.classList.add("visible");
        this.auditDetail.textContent = `Cure ${snap.auditCleanNeeded} patient${snap.auditCleanNeeded === 1 ? "" : "s"} cleanly to clear audit!`;
      } else {
        this.auditBanner.classList.remove("visible");
      }
      const canAffordUpgrade = UPGRADE_DEFS.some(
        (u) => snap.upgrades[u.id] < 2 && snap.funds >= u.costs[snap.upgrades[u.id]]
      );
      this.btnUpgrades.classList.toggle("highlight", canAffordUpgrade);
      const hasSlide = snap.activePatientId !== null && snap.screen === "playing";
      this.stockAb.textContent = String(snap.stocks.antibiotic);
      this.stockAb.classList.toggle("low", snap.stocks.antibiotic <= 1);
      this.stockVa.textContent = String(snap.stocks.vaccine_a);
      this.stockVa.classList.toggle("low", snap.stocks.vaccine_a <= 1);
      this.stockVb.textContent = String(snap.stocks.vaccine_b);
      this.stockVb.classList.toggle("low", snap.stocks.vaccine_b <= 1);
      this.btnTxAb.disabled = !hasSlide || snap.stocks.antibiotic <= 0;
      this.btnTxVa.disabled = !hasSlide || snap.stocks.vaccine_a <= 0;
      this.btnTxVb.disabled = !hasSlide || snap.stocks.vaccine_b <= 0;
      this.btnTxAv.disabled = !hasSlide;
      this.btnRestockAb.disabled = snap.screen !== "playing" || snap.funds < 15;
      this.btnCentrifuge.disabled = snap.screen !== "playing" || snap.centrifugeRunning;
      const yieldAmt = snap.upgrades.centrifuge === 0 ? 2 : snap.upgrades.centrifuge === 1 ? 3 : 5;
      this.centrifugeLabel.textContent = snap.centrifugeRunning ? "Spinning..." : "Spin Centrifuge";
      this.centrifugeSub.textContent = `+${yieldAmt} \u25B3 / +${yieldAmt} \u25C7`;
      this.centrifugeBar.style.width = `${Math.round(snap.centrifugeProgress * 100)}%`;
      this.renderTriageQueue(patients, snap.activePatientId);
      const hudRoot = document.getElementById("hud-root");
      if (hudRoot) {
        hudRoot.classList.toggle("hidden", snap.screen === "title");
      }
      this.titleOverlay.classList.toggle("visible", snap.screen === "title");
      this.shiftOverlay.classList.toggle("visible", snap.screen === "shift_summary");
      this.gameoverOverlay.classList.toggle("visible", snap.screen === "gameover");
      if (snap.screen === "shift_summary") {
        const acc = snap.totalAttempts > 0 ? Math.round(snap.correctAttempts / snap.totalAttempts * 100) : 100;
        document.getElementById("shift-heading").textContent = `Shift ${snap.shift} Cleared!`;
        document.getElementById("sum-cured").textContent = String(snap.shiftCured);
        document.getElementById("sum-acc").textContent = `${acc}%`;
        document.getElementById("sum-funds").textContent = `$${snap.funds}`;
        document.getElementById("sum-res").textContent = `${snap.resistance}%`;
        this.renderUpgradeGrid(document.getElementById("shift-upgrade-grid"));
      }
      if (snap.screen === "gameover") {
        const acc = snap.totalAttempts > 0 ? Math.round(snap.correctAttempts / snap.totalAttempts * 100) : 0;
        document.getElementById("go-reason").textContent = snap.gameOverReason || "Clinic Shutdown";
        document.getElementById("go-detail").textContent = snap.gameOverDetail || "";
        document.getElementById("go-score").textContent = String(snap.score);
        document.getElementById("go-best").textContent = String(snap.bestScore);
        document.getElementById("go-cured").textContent = String(snap.totalCured);
        document.getElementById("go-acc").textContent = `${acc}%`;
      }
    }
    renderTriageQueue(patients, activeId) {
      const sig = patients.map((p) => `${p.id}:${p.id === activeId ? 1 : 0}`).join("|");
      if (sig !== this.lastQueueSignature) {
        this.lastQueueSignature = sig;
        this.triageList.innerHTML = "";
        for (const p of patients) {
          const card = document.createElement("div");
          card.className = `patient-card${p.id === activeId ? " active" : ""}`;
          card.dataset.pid = String(p.id);
          const top = document.createElement("div");
          top.className = "p-top";
          const nameEl = document.createElement("div");
          nameEl.className = "p-name";
          nameEl.textContent = p.name;
          const slideChip = document.createElement("div");
          slideChip.className = "slide-chip";
          slideChip.textContent = p.id === activeId ? "ON STAGE" : "SLIDE \u2197";
          top.appendChild(nameEl);
          top.appendChild(slideChip);
          const symWrap = document.createElement("div");
          symWrap.className = "p-symptoms";
          for (const sym of p.symptoms) {
            const tag = document.createElement("span");
            tag.className = "symptom-tag";
            tag.textContent = sym;
            symWrap.appendChild(tag);
          }
          const track = document.createElement("div");
          track.className = "patience-track";
          const fill = document.createElement("div");
          fill.className = "patience-fill";
          fill.id = `pbar-${p.id}`;
          track.appendChild(fill);
          card.appendChild(top);
          card.appendChild(symWrap);
          card.appendChild(track);
          card.addEventListener("pointerdown", (e) => {
            this.audio.unlock();
            this.draggingPatientId = p.id;
            this.dragStartX = e.clientX;
            this.dragStartY = e.clientY;
            this.dragMoved = false;
            this.dragGhost.textContent = `SLIDE: ${p.name}`;
          });
          this.triageList.appendChild(card);
        }
      }
      for (const p of patients) {
        const fill = document.getElementById(`pbar-${p.id}`);
        if (!fill) continue;
        const pct = Math.max(0, Math.min(100, p.patience / p.maxPatience * 100));
        fill.style.width = `${pct}%`;
        fill.style.background = pct > 50 ? "var(--emerald)" : pct > 25 ? "var(--amber)" : "var(--crimson)";
        const card = fill.closest(".patient-card");
        if (card) {
          card.classList.toggle("urgent", pct <= 25);
        }
      }
    }
    renderUpgradeGrid(container) {
      container.innerHTML = "";
      for (const def of UPGRADE_DEFS) {
        const lv = this.engine.upgrades[def.id];
        const maxed = lv >= 2;
        const cost = maxed ? 0 : def.costs[lv];
        const card = document.createElement("div");
        card.className = "upgrade-card";
        const top = document.createElement("div");
        const h4 = document.createElement("h4");
        h4.textContent = def.title;
        const lvEl = document.createElement("div");
        lvEl.className = "upgrade-lv";
        lvEl.textContent = maxed ? "LEVEL MAX" : `LEVEL ${lv} / 2`;
        const desc = document.createElement("p");
        desc.textContent = def.descriptions[lv];
        top.appendChild(h4);
        top.appendChild(lvEl);
        top.appendChild(desc);
        const btn = document.createElement("button");
        btn.className = "buy-btn";
        btn.type = "button";
        btn.textContent = maxed ? "Installed" : `Upgrade ($${cost})`;
        btn.disabled = maxed || this.engine.funds < cost;
        btn.addEventListener("click", () => {
          if (this.engine.buyUpgrade(def.id)) {
            const drawerFunds = document.getElementById("drawer-funds");
            if (drawerFunds) drawerFunds.textContent = `$${this.engine.funds}`;
            this.renderUpgradeGrid(container);
          }
        });
        card.appendChild(top);
        card.appendChild(btn);
        container.appendChild(card);
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    const audio = new ClinicAudio();
    const engine = new ClinicEngine(audio);
    const microscopeScene = new MicroscopeScene();
    microscopeScene.bindEngine(engine);
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#07131a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [microscopeScene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    new UIManager(engine, audio, microscopeScene);
    const unlockOnce = () => {
      audio.unlock();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    window.game = {
      get state() {
        return engine.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds * 30));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          engine.step(dt);
        }
      },
      pause() {
        engine.paused = true;
        engine.emitState();
      },
      resume() {
        engine.paused = false;
        engine.emitState();
      },
      startGame() {
        engine.startNewGame();
      },
      selectPatient(id) {
        engine.selectPatient(id);
      },
      prescribe(tx) {
        engine.prescribe(tx);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTE4U1NabS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvcGF0aG9nZW5zLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvQ2xpbmljRW5naW5lLnRzIiwgIi4uL3NyYy9NaWNyb3Njb3BlU2NlbmUudHMiLCAiLi4vc3JjL1VJTWFuYWdlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQ2xpbmljQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENsaW5pY0VuZ2luZSB9IGZyb20gJy4vQ2xpbmljRW5naW5lJztcbmltcG9ydCB7IE1pY3Jvc2NvcGVTY2VuZSB9IGZyb20gJy4vTWljcm9zY29wZVNjZW5lJztcbmltcG9ydCB7IFRyZWF0bWVudFR5cGUgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IFVJTWFuYWdlciB9IGZyb20gJy4vVUlNYW5hZ2VyJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgIF0pO1xuICB9IGNhdGNoIHtcbiAgICAvLyBQcm9jZWVkIHdpdGggZmFsbGJhY2sgZm9udHNcbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IENsaW5pY0F1ZGlvKCk7XG4gIGNvbnN0IGVuZ2luZSA9IG5ldyBDbGluaWNFbmdpbmUoYXVkaW8pO1xuICBjb25zdCBtaWNyb3Njb3BlU2NlbmUgPSBuZXcgTWljcm9zY29wZVNjZW5lKCk7XG4gIG1pY3Jvc2NvcGVTY2VuZS5iaW5kRW5naW5lKGVuZ2luZSk7XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcxMzFhJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbbWljcm9zY29wZVNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIHBoYXNlckdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIG5ldyBVSU1hbmFnZXIoZW5naW5lLCBhdWRpbywgbWljcm9zY29wZVNjZW5lKTtcblxuICAvLyBVbmxvY2sgYXVkaW8gb24gZmlyc3QgcG9pbnRlciBvciBrZXkgZ2VzdHVyZVxuICBjb25zdCB1bmxvY2tPbmNlID0gKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9jaygpO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHVubG9ja09uY2UpO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrT25jZSk7XG4gIH07XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHVubG9ja09uY2UsIHsgcGFzc2l2ZTogdHJ1ZSB9KTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlLCB7IHBhc3NpdmU6IHRydWUgfSk7XG5cbiAgLy8gUmVnaXN0ZXIgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gZW5naW5lLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzICogMzApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGVuZ2luZS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZW5naW5lLnBhdXNlZCA9IHRydWU7XG4gICAgICBlbmdpbmUuZW1pdFN0YXRlKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBlbmdpbmUucGF1c2VkID0gZmFsc2U7XG4gICAgICBlbmdpbmUuZW1pdFN0YXRlKCk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBlbmdpbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSxcbiAgICBzZWxlY3RQYXRpZW50KGlkOiBudW1iZXIpIHtcbiAgICAgIGVuZ2luZS5zZWxlY3RQYXRpZW50KGlkKTtcbiAgICB9LFxuICAgIHByZXNjcmliZSh0eDogVHJlYXRtZW50VHlwZSkge1xuICAgICAgZW5naW5lLnByZXNjcmliZSh0eCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICJleHBvcnQgY2xhc3MgQ2xpbmljQXVkaW8ge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICB0aGlzLmN0eCA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuY3R4ICYmIHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdm9pZCB0aGlzLmN0eC5yZXN1bWUoKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbSkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5iZ20gPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9jbGluaWNfYmdtLm1wMycpO1xuICAgICAgICB0aGlzLmJnbS5sb29wID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5iZ20udm9sdW1lID0gdGhpcy5tdXRlZCA/IDAgOiAwLjI0O1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHRoaXMuYmdtID0gbnVsbDtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5tdXRlZCkge1xuICAgICAgICB2b2lkIHRoaXMuYmdtLnBsYXkoKS5jYXRjaCgoKSA9PiB7XG4gICAgICAgICAgLy8gQXV0b3BsYXkgYmxvY2tlZCB1bnRpbCBuZXh0IGdlc3R1cmVcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbS52b2x1bWUgPSB0aGlzLm11dGVkID8gMCA6IDAuMjQ7XG4gICAgICBpZiAoIXRoaXMubXV0ZWQgJiYgdGhpcy51bmxvY2tlZCkge1xuICAgICAgICB2b2lkIHRoaXMuYmdtLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5VG9uZShcbiAgICBmcmVxU3RhcnQ6IG51bWJlcixcbiAgICBmcmVxRW5kOiBudW1iZXIsXG4gICAgZHVyYXRpb246IG51bWJlcixcbiAgICB0eXBlOiBPc2NpbGxhdG9yVHlwZSA9ICdzaW5lJyxcbiAgICBnYWluUGVhayA9IDAuMTQsXG4gICAgZGVsYXkgPSAwXG4gICk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZSArIGRlbGF5O1xuICAgICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gdHlwZTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcVN0YXJ0LCBub3cpO1xuICAgICAgaWYgKGZyZXFFbmQgIT09IGZyZXFTdGFydCkge1xuICAgICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoTWF0aC5tYXgoNDAsIGZyZXFFbmQpLCBub3cgKyBkdXJhdGlvbik7XG4gICAgICB9XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKGdhaW5QZWFrLCBub3cgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGR1cmF0aW9uKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgZHVyYXRpb24gKyAwLjAyKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2xpZGVDbGluaygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDEzODAsIDE3NjAsIDAuMDYsICd0cmlhbmdsZScsIDAuMTEsIDApO1xuICAgIHRoaXMucGxheVRvbmUoMjEwMCwgMTYyMCwgMC4wNywgJ3NpbmUnLCAwLjA3LCAwLjAzNSk7XG4gIH1cblxuICBwdWJsaWMgZm9jdXNIdW0oKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSgyNDAsIDQyMCwgMC4xOCwgJ3NpbmUnLCAwLjA4LCAwKTtcbiAgICB0aGlzLnBsYXlUb25lKDU0MCwgNjgwLCAwLjEyLCAndHJpYW5nbGUnLCAwLjA1LCAwLjA4KTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwZW5zZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDQ2MCwgNzQwLCAwLjA5LCAnc2luZScsIDAuMSwgMCk7XG4gIH1cblxuICBwdWJsaWMgY3VyZUNoaW1lKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoNTIzLjI1LCA1MjMuMjUsIDAuMTQsICd0cmlhbmdsZScsIDAuMTMsIDApO1xuICAgIHRoaXMucGxheVRvbmUoNjU5LjI1LCA2NTkuMjUsIDAuMTYsICd0cmlhbmdsZScsIDAuMTMsIDAuMDcpO1xuICAgIHRoaXMucGxheVRvbmUoNzgzLjk5LCAxMDQ2LjUsIDAuMjQsICdzaW5lJywgMC4xNCwgMC4xNCk7XG4gIH1cblxuICBwdWJsaWMgZXJyb3JCdXp6KCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoMTkwLCAxMzAsIDAuMjIsICdzYXd0b290aCcsIDAuMTEsIDApO1xuICAgIHRoaXMucGxheVRvbmUoMTUwLCAxMTAsIDAuMiwgJ3NxdWFyZScsIDAuMDYsIDAuMDkpO1xuICB9XG5cbiAgcHVibGljIHJlc2lzdGFuY2VBbGFybSgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDY4MCwgNDIwLCAwLjE0LCAnc2F3dG9vdGgnLCAwLjExLCAwKTtcbiAgICB0aGlzLnBsYXlUb25lKDY4MCwgMzgwLCAwLjE4LCAnc2F3dG9vdGgnLCAwLjEyLCAwLjE3KTtcbiAgfVxuXG4gIHB1YmxpYyBjZW50cmlmdWdlU3BpbigpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDE4MCwgNTIwLCAwLjMyLCAnc2luZScsIDAuMDksIDApO1xuICAgIHRoaXMucGxheVRvbmUoMzYwLCA3NjAsIDAuMjUsICd0cmlhbmdsZScsIDAuMDYsIDAuMTIpO1xuICB9XG5cbiAgcHVibGljIHVwZ3JhZGVDaGltZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDQ0MCwgNDQwLCAwLjExLCAndHJpYW5nbGUnLCAwLjEyLCAwKTtcbiAgICB0aGlzLnBsYXlUb25lKDU1NC4zNywgNTU0LjM3LCAwLjExLCAndHJpYW5nbGUnLCAwLjEyLCAwLjA3KTtcbiAgICB0aGlzLnBsYXlUb25lKDY1OS4yNSwgNjU5LjI1LCAwLjEyLCAndHJpYW5nbGUnLCAwLjEyLCAwLjE0KTtcbiAgICB0aGlzLnBsYXlUb25lKDg4MCwgODgwLCAwLjI0LCAnc2luZScsIDAuMTQsIDAuMjEpO1xuICB9XG5cbiAgcHVibGljIHNoaWZ0Q29tcGxldGUoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSg1MjMuMjUsIDUyMy4yNSwgMC4xNiwgJ3RyaWFuZ2xlJywgMC4xMywgMCk7XG4gICAgdGhpcy5wbGF5VG9uZSg2NTkuMjUsIDY1OS4yNSwgMC4xNiwgJ3RyaWFuZ2xlJywgMC4xMywgMC4wOSk7XG4gICAgdGhpcy5wbGF5VG9uZSg3ODMuOTksIDc4My45OSwgMC4xOCwgJ3RyaWFuZ2xlJywgMC4xMywgMC4xOCk7XG4gICAgdGhpcy5wbGF5VG9uZSgxMDQ2LjUsIDEwNDYuNSwgMC4zNCwgJ3NpbmUnLCAwLjE1LCAwLjI3KTtcbiAgfVxuXG4gIHB1YmxpYyB1aUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoNzYwLCA5MjAsIDAuMDQsICdzaW5lJywgMC4wNywgMCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgeyBQYXRob2dlbklkLCBQYXRob2dlblNwZWMsIFBhdGllbnRSZWNvcmQsIFRyZWF0bWVudFR5cGUsIFVwZ3JhZGVEZWYgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBBVEhPR0VOUzogUmVjb3JkPFBhdGhvZ2VuSWQsIFBhdGhvZ2VuU3BlYz4gPSB7XG4gIGJhY3RlcmlhX3JvZDoge1xuICAgIGlkOiAnYmFjdGVyaWFfcm9kJyxcbiAgICBuYW1lOiAnQmFjaWxsdXMgUm9kJyxcbiAgICBraW5kOiAnYmFjdGVyaWEnLFxuICAgIHNwcml0ZUtleTogJ2JhY3RlcmlhX3JvZCcsXG4gICAgY3ljbGU6ICdub25lJyxcbiAgICBzcGlrZVR5cGU6ICdub25lJyxcbiAgICBtYXJrZXJTdW1tYXJ5OiAnQ0VMTFVMQVIgXHUyMDIyIENlbGwgV2FsbCArIFJpYm9zb21lcyArIEZsYWdlbGxhIFx1MjE5MiBCQUNURVJJQScsXG4gICAgYWNjZW50Q29sb3I6IDB4MjJlNThiLFxuICAgIGFjY2VudEhleDogJyMyMmU1OGInLFxuICAgIG1pblNoaWZ0OiAxLFxuICB9LFxuICBiYWN0ZXJpYV9jb2NjdXM6IHtcbiAgICBpZDogJ2JhY3RlcmlhX2NvY2N1cycsXG4gICAgbmFtZTogJ0NvY2N1cyBDbHVzdGVyJyxcbiAgICBraW5kOiAnYmFjdGVyaWEnLFxuICAgIHNwcml0ZUtleTogJ2JhY3RlcmlhX2NvY2N1cycsXG4gICAgY3ljbGU6ICdub25lJyxcbiAgICBzcGlrZVR5cGU6ICdub25lJyxcbiAgICBtYXJrZXJTdW1tYXJ5OiAnQ0VMTFVMQVIgXHUyMDIyIFRoaWNrIENlbGwgV2FsbCArIFJpYm9zb21lcyArIFBpbGkgXHUyMTkyIEJBQ1RFUklBJyxcbiAgICBhY2NlbnRDb2xvcjogMHgzNGQzOTksXG4gICAgYWNjZW50SGV4OiAnIzM0ZDM5OScsXG4gICAgbWluU2hpZnQ6IDEsXG4gIH0sXG4gIHZpcnVzX3BoYWdlOiB7XG4gICAgaWQ6ICd2aXJ1c19waGFnZScsXG4gICAgbmFtZTogJ0dlb21ldHJpYyBQaGFnZScsXG4gICAga2luZDogJ3ZpcnVzJyxcbiAgICBzcHJpdGVLZXk6ICd2aXJ1c19waGFnZScsXG4gICAgY3ljbGU6ICdseXRpYycsXG4gICAgc3Bpa2VUeXBlOiAnYWxwaGEnLFxuICAgIG1hcmtlclN1bW1hcnk6ICdOT04tTElWSU5HIFx1MjAyMiBDYXBzaWQgKyBUYWlsIEZpYmVycyAoTFlUSUMpIFx1MjE5MiBWSVJVUyBcdTI1QjMgQWxwaGEnLFxuICAgIGFjY2VudENvbG9yOiAweGYwNDhiOCxcbiAgICBhY2NlbnRIZXg6ICcjZjA0OGI4JyxcbiAgICBtaW5TaGlmdDogMSxcbiAgfSxcbiAgdmlydXNfc3Bpa2VkOiB7XG4gICAgaWQ6ICd2aXJ1c19zcGlrZWQnLFxuICAgIG5hbWU6ICdBbHBoYS1TcGlrZSBWaXJ1cycsXG4gICAga2luZDogJ3ZpcnVzJyxcbiAgICBzcHJpdGVLZXk6ICd2aXJ1c19zcGlrZWQnLFxuICAgIGN5Y2xlOiAnbHlzb2dlbmljJyxcbiAgICBzcGlrZVR5cGU6ICdhbHBoYScsXG4gICAgbWFya2VyU3VtbWFyeTogJ05PTi1MSVZJTkcgXHUyMDIyIFx1MjVCMyBTdXJmYWNlIFNwaWtlcyAoTFlTT0dFTklDKSBcdTIxOTIgVklSVVMgXHUyNUIzIEFscGhhJyxcbiAgICBhY2NlbnRDb2xvcjogMHhmNDNmNWUsXG4gICAgYWNjZW50SGV4OiAnI2Y0M2Y1ZScsXG4gICAgbWluU2hpZnQ6IDEsXG4gIH0sXG4gIHZpcnVzX2RpYW1vbmQ6IHtcbiAgICBpZDogJ3ZpcnVzX2RpYW1vbmQnLFxuICAgIG5hbWU6ICdCZXRhLUNyeXN0YWwgVmlydXMnLFxuICAgIGtpbmQ6ICd2aXJ1cycsXG4gICAgc3ByaXRlS2V5OiAndmlydXNfZGlhbW9uZCcsXG4gICAgY3ljbGU6ICdseXRpYycsXG4gICAgc3Bpa2VUeXBlOiAnYmV0YScsXG4gICAgbWFya2VyU3VtbWFyeTogJ05PTi1MSVZJTkcgXHUyMDIyIFx1MjVDNyBEaWFtb25kIFNwaWtlcyAoTFlUSUMpIFx1MjE5MiBWSVJVUyBcdTI1QzcgQmV0YScsXG4gICAgYWNjZW50Q29sb3I6IDB4MzhlOGY1LFxuICAgIGFjY2VudEhleDogJyMzOGU4ZjUnLFxuICAgIG1pblNoaWZ0OiAyLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFVQR1JBREVfREVGUzogVXBncmFkZURlZltdID0gW1xuICB7XG4gICAgaWQ6ICdzY2FubmVyJyxcbiAgICB0aXRsZTogJ0FJIFNhbXBsZSBTY2FubmVyJyxcbiAgICBjb3N0czogWzc1LCAxNDVdLFxuICAgIGRlc2NyaXB0aW9uczogW1xuICAgICAgJ1NjYW5zIGxvYWRlZCBzbGlkZXMgYW5kIGxhYmVscyBDZWxsIFdhbGwgLyBDYXBzaWQgbWFya2Vycy4nLFxuICAgICAgJ0x2MSBBY3RpdmU6IExhYmVscyBCYWN0ZXJpYSB2cy4gVmlydXMgYWZ0ZXIgMS4ycyBzY2FuLiBMdjI6IEluc3RhbnQgc2NhbiArIHNwaWtlIG1hdGNoLicsXG4gICAgICAnTUFYRUQ6IEluc3RhbnQgQUkgbWFya2VyICYgc3Bpa2UgZ2VvbWV0cnkgY2FsbG91dCBvbiBsb2FkLicsXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2VudHJpZnVnZScsXG4gICAgdGl0bGU6ICdEb3VibGUgQ2VudHJpZnVnZScsXG4gICAgY29zdHM6IFs4NSwgMTYwXSxcbiAgICBkZXNjcmlwdGlvbnM6IFtcbiAgICAgICdEb3VibGVzIHZhY2NpbmUgc3ludGhlc2lzIHlpZWxkICgrNCBlYWNoKSBhbmQgY3V0cyBzcGluIHRpbWUuJyxcbiAgICAgICdMdjEgQWN0aXZlOiArMyBcdTI1QjMgLyArMyBcdTI1QzcgaW4gMi40cy4gTHYyOiArNSBcdTI1QjMgLyArNSBcdTI1QzcgaW4gMS41cyEnLFxuICAgICAgJ01BWEVEOiBSYXBpZCB0d2luLXJvdG9yIHN5bnRoZXNpcyAoKzUgXHUyNUIzIC8gKzUgXHUyNUM3IGluIDEuNXMpLicsXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAndmlwJyxcbiAgICB0aXRsZTogJ1ZJUCBMb3VuZ2UnLFxuICAgIGNvc3RzOiBbNzAsIDE0MF0sXG4gICAgZGVzY3JpcHRpb25zOiBbXG4gICAgICAnQ29tZm9ydGFibGUgd2FpdGluZyByb29tIGV4dGVuZHMgcGF0aWVudCBwYXRpZW5jZSBieSArMzUlLicsXG4gICAgICAnTHYxIEFjdGl2ZTogKzM1JSBwYXRpZW50IHBhdGllbmNlLiBMdjI6ICs3MCUgcGF0aWVuY2UgKyBjYWxtZXIgcXVldWUuJyxcbiAgICAgICdNQVhFRDogKzcwJSBwYXRpZW5jZSBidWZmZXIgZm9yIHVyZ2VudCB0cmlhZ2Ugd2F2ZXMuJyxcbiAgICBdLFxuICB9LFxuXTtcblxuY29uc3QgRklSU1RfTkFNRVMgPSBbXG4gICdNYXlhJywgJ0Rldm9uJywgJ1ByaXlhJywgJ0x1Y2FzJywgJ1NvcmEnLCAnRWxlbmEnLCAnTWF0ZW8nLCAnTmFkaWEnLFxuICAnT3dlbicsICdIYW5hJywgJ1RhcmlxJywgJ0NobG9lJywgJ0FpZGVuJywgJ1phcmEnLCAnTGVvJywgJ01pbmEnLFxuICAnSnVsaWFuJywgJ0NhbWlsYScsICdOb2FoJywgJ0FtYXJhJyxcbl07XG5cbmNvbnN0IExBU1RfSU5JVElBTFMgPSBbJ0suJywgJ1IuJywgJ1QuJywgJ00uJywgJ1MuJywgJ1AuJywgJ0wuJywgJ1cuJywgJ0QuJywgJ04uJ107XG5cbi8vIEludGVudGlvbmFsbHkgb3ZlcmxhcHBpbmcgY2xpbmljIHN5bXB0b21zIHNvIHBsYXllcnMgbXVzdCBpbnNwZWN0IHRoZSBtaWNyb3Njb3BlIHNsaWRlIVxuY29uc3QgU1lNUFRPTV9QT09MID0gW1xuICAnSGlnaCBGZXZlcicsXG4gICdTb3JlIFRocm9hdCcsXG4gICdEcnkgQ291Z2gnLFxuICAnQm9keSBBY2hlcycsXG4gICdGYXRpZ3VlJyxcbiAgJ1N3b2xsZW4gTHltcGhzJyxcbiAgJ0NoaWxscycsXG4gICdDb25nZXN0aW9uJyxcbiAgJ0hlYWRhY2hlJyxcbl07XG5cbmxldCBuZXh0UGF0aWVudElkID0gMTtcblxuZXhwb3J0IGZ1bmN0aW9uIHJlc2V0UGF0aWVudElkQ291bnRlcigpOiB2b2lkIHtcbiAgbmV4dFBhdGllbnRJZCA9IDE7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVQYXRpZW50KHNoaWZ0OiBudW1iZXIsIHZpcExldmVsOiBudW1iZXIsIHJlc2lzdGFuY2U6IG51bWJlcik6IFBhdGllbnRSZWNvcmQge1xuICBjb25zdCBwb29sOiBQYXRob2dlbklkW10gPVxuICAgIHNoaWZ0IDw9IDFcbiAgICAgID8gWydiYWN0ZXJpYV9yb2QnLCAnYmFjdGVyaWFfY29jY3VzJywgJ3ZpcnVzX3BoYWdlJywgJ3ZpcnVzX3NwaWtlZCddXG4gICAgICA6IFsnYmFjdGVyaWFfcm9kJywgJ2JhY3RlcmlhX2NvY2N1cycsICd2aXJ1c19waGFnZScsICd2aXJ1c19zcGlrZWQnLCAndmlydXNfZGlhbW9uZCddO1xuXG4gIGNvbnN0IGNob3NlbklkID0gcG9vbFtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwb29sLmxlbmd0aCldO1xuICBjb25zdCBiYXNlU3BlYyA9IFBBVEhPR0VOU1tjaG9zZW5JZF07XG5cbiAgLy8gRm9yIHZpcnVzZXMgb24gc2hpZnQgMissIGFsbG93IGVpdGhlciBseXRpYyBvciBseXNvZ2VuaWMgcHJlc2VudGF0aW9uIGZvciB2YXJpZXR5XG4gIGxldCBjeWNsZSA9IGJhc2VTcGVjLmN5Y2xlO1xuICBpZiAoYmFzZVNwZWMua2luZCA9PT0gJ3ZpcnVzJyAmJiBzaGlmdCA+PSAyKSB7XG4gICAgY3ljbGUgPSBNYXRoLnJhbmRvbSgpIDwgMC41MiA/ICdseXRpYycgOiAnbHlzb2dlbmljJztcbiAgfVxuXG4gIGNvbnN0IG1hcmtlclN1bW1hcnkgPVxuICAgIGJhc2VTcGVjLmtpbmQgPT09ICdiYWN0ZXJpYSdcbiAgICAgID8gYmFzZVNwZWMubWFya2VyU3VtbWFyeVxuICAgICAgOiBgTk9OLUxJVklORyBcdTIwMjIgJHtiYXNlU3BlYy5zcGlrZVR5cGUgPT09ICdiZXRhJyA/ICdcdTI1QzcgRGlhbW9uZCBTcGlrZXMnIDogJ1x1MjVCMyBBbHBoYSBTcGlrZXMnfSAoJHtjeWNsZS50b1VwcGVyQ2FzZSgpfSkgXHUyMTkyIFZJUlVTYDtcblxuICBjb25zdCBwYXRob2dlbjogUGF0aG9nZW5TcGVjID0ge1xuICAgIC4uLmJhc2VTcGVjLFxuICAgIGN5Y2xlLFxuICAgIG1hcmtlclN1bW1hcnksXG4gIH07XG5cbiAgY29uc3QgbmFtZSA9IGAke0ZJUlNUX05BTUVTW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIEZJUlNUX05BTUVTLmxlbmd0aCldfSAke1xuICAgIExBU1RfSU5JVElBTFNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogTEFTVF9JTklUSUFMUy5sZW5ndGgpXVxuICB9YDtcblxuICBjb25zdCBzMUlkeCA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIFNZTVBUT01fUE9PTC5sZW5ndGgpO1xuICBjb25zdCBzMklkeCA9IChzMUlkeCArIDEgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoU1lNUFRPTV9QT09MLmxlbmd0aCAtIDEpKSkgJSBTWU1QVE9NX1BPT0wubGVuZ3RoO1xuXG4gIGNvbnN0IGJhc2VQYXRpZW5jZSA9IE1hdGgubWF4KDIwLCAzNCAtIChzaGlmdCAtIDEpICogMi41KTtcbiAgY29uc3QgdmlwTXVsdCA9IHZpcExldmVsID09PSAwID8gMSA6IHZpcExldmVsID09PSAxID8gMS4zNSA6IDEuNztcbiAgY29uc3QgcmVzaXN0YW5jZVBlbmFsdHkgPSByZXNpc3RhbmNlID49IDUwID8gMC44OCA6IDE7XG4gIGNvbnN0IG1heFBhdGllbmNlID0gTWF0aC5yb3VuZChiYXNlUGF0aWVuY2UgKiB2aXBNdWx0ICogcmVzaXN0YW5jZVBlbmFsdHkpO1xuXG4gIHJldHVybiB7XG4gICAgaWQ6IG5leHRQYXRpZW50SWQrKyxcbiAgICBuYW1lLFxuICAgIHN5bXB0b21zOiBbU1lNUFRPTV9QT09MW3MxSWR4XSwgU1lNUFRPTV9QT09MW3MySWR4XV0sXG4gICAgcGF0aG9nZW4sXG4gICAgbWF4UGF0aWVuY2UsXG4gICAgcGF0aWVuY2U6IG1heFBhdGllbmNlLFxuICAgIHdyb25nQXR0ZW1wdHM6IDAsXG4gICAgaW5zcGVjdGVkOiBmYWxzZSxcbiAgfTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBEaWFnbm9zaXNSZXN1bHQge1xuICBjdXJlZDogYm9vbGVhbjtcbiAgZnVuZHNEZWx0YTogbnVtYmVyO1xuICBzY29yZURlbHRhOiBudW1iZXI7XG4gIHJlcERlbHRhOiBudW1iZXI7XG4gIHJlc2lzdGFuY2VEZWx0YTogbnVtYmVyO1xuICB2ZnhUeXBlOiAnY3VyZV9hbnRpYmlvdGljJyB8ICdjdXJlX3ZhY2NpbmUnIHwgJ2N1cmVfYW50aXZpcmFsJyB8ICdmYWlsX3Jlc2lzdGFuY2UnIHwgJ2ZhaWxfbWlzbWF0Y2gnO1xuICBmZWVkYmFjazogc3RyaW5nO1xuICB0b25lOiAnZ29vZCcgfCAnYmFkJyB8ICd3YXJuJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlVHJlYXRtZW50KHBhdGllbnQ6IFBhdGllbnRSZWNvcmQsIHR4OiBUcmVhdG1lbnRUeXBlLCBjb21ibzogbnVtYmVyKTogRGlhZ25vc2lzUmVzdWx0IHtcbiAgY29uc3QgcCA9IHBhdGllbnQucGF0aG9nZW47XG4gIGNvbnN0IGNvbWJvTXVsdCA9IDEgKyBNYXRoLm1pbihjb21ibywgNikgKiAwLjEyO1xuXG4gIGlmICh0eCA9PT0gJ2FudGliaW90aWMnKSB7XG4gICAgaWYgKHAua2luZCA9PT0gJ2JhY3RlcmlhJykge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgY3VyZWQ6IHRydWUsXG4gICAgICAgIGZ1bmRzRGVsdGE6IDMwLFxuICAgICAgICBzY29yZURlbHRhOiBNYXRoLnJvdW5kKDExMCAqIGNvbWJvTXVsdCksXG4gICAgICAgIHJlcERlbHRhOiA2LFxuICAgICAgICByZXNpc3RhbmNlRGVsdGE6IC0zLFxuICAgICAgICB2ZnhUeXBlOiAnY3VyZV9hbnRpYmlvdGljJyxcbiAgICAgICAgZmVlZGJhY2s6IGBCYWN0ZXJpYWwgY2VsbCB3YWxsICYgcmlib3NvbWVzIGRpc3J1cHRlZCEgJHtwYXRpZW50Lm5hbWV9IGN1cmVkICgrJDMwKS5gLFxuICAgICAgICB0b25lOiAnZ29vZCcsXG4gICAgICB9O1xuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgY3VyZWQ6IGZhbHNlLFxuICAgICAgZnVuZHNEZWx0YTogLTUsXG4gICAgICBzY29yZURlbHRhOiAwLFxuICAgICAgcmVwRGVsdGE6IC0xNCxcbiAgICAgIHJlc2lzdGFuY2VEZWx0YTogMjIsXG4gICAgICB2ZnhUeXBlOiAnZmFpbF9yZXNpc3RhbmNlJyxcbiAgICAgIGZlZWRiYWNrOiAnWkVSTyBFRkZFQ1QhIEFudGliaW90aWNzIGNhbm5vdCBoYXJtIG5vbi1saXZpbmcgdmlydXNlcyBcdTIwMTQgUmVzaXN0YW5jZSArMjIlIScsXG4gICAgICB0b25lOiAnYmFkJyxcbiAgICB9O1xuICB9XG5cbiAgaWYgKHR4ID09PSAndmFjY2luZV9hJyB8fCB0eCA9PT0gJ3ZhY2NpbmVfYicpIHtcbiAgICBpZiAocC5raW5kID09PSAnYmFjdGVyaWEnKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBjdXJlZDogZmFsc2UsXG4gICAgICAgIGZ1bmRzRGVsdGE6IDAsXG4gICAgICAgIHNjb3JlRGVsdGE6IDAsXG4gICAgICAgIHJlcERlbHRhOiAtOCxcbiAgICAgICAgcmVzaXN0YW5jZURlbHRhOiAwLFxuICAgICAgICB2ZnhUeXBlOiAnZmFpbF9taXNtYXRjaCcsXG4gICAgICAgIGZlZWRiYWNrOiAnVmlyYWwgdmFjY2luZSBtaXNzZWQhIEJhY3RlcmlhIGhhdmUgY2VsbHVsYXIgd2FsbHMgXHUyMDE0IHByZXNjcmliZSBBbnRpYmlvdGljcy4nLFxuICAgICAgICB0b25lOiAnd2FybicsXG4gICAgICB9O1xuICAgIH1cblxuICAgIGNvbnN0IGV4cGVjdGVkOiBUcmVhdG1lbnRUeXBlID0gcC5zcGlrZVR5cGUgPT09ICdiZXRhJyA/ICd2YWNjaW5lX2InIDogJ3ZhY2NpbmVfYSc7XG4gICAgaWYgKHR4ID09PSBleHBlY3RlZCkge1xuICAgICAgY29uc3QgY3ljbGVOb3RlID1cbiAgICAgICAgcC5jeWNsZSA9PT0gJ2x5c29nZW5pYydcbiAgICAgICAgICA/ICdEb3JtYW50IGx5c29nZW5pYyBzdHJhaW4gYmxvY2tlZCEnXG4gICAgICAgICAgOiAnQW50aWJvZGllcyBsb2NrZWQgb250byB2aXJhbCBzdXJmYWNlIHNwaWtlcyEnO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgY3VyZWQ6IHRydWUsXG4gICAgICAgIGZ1bmRzRGVsdGE6IDQ1LFxuICAgICAgICBzY29yZURlbHRhOiBNYXRoLnJvdW5kKDE1MCAqIGNvbWJvTXVsdCksXG4gICAgICAgIHJlcERlbHRhOiA5LFxuICAgICAgICByZXNpc3RhbmNlRGVsdGE6IC00LFxuICAgICAgICB2ZnhUeXBlOiAnY3VyZV92YWNjaW5lJyxcbiAgICAgICAgZmVlZGJhY2s6IGAke2N5Y2xlTm90ZX0gJHtwYXRpZW50Lm5hbWV9IGNsZWFyZWQgKCskNDUpLmAsXG4gICAgICAgIHRvbmU6ICdnb29kJyxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIGN1cmVkOiBmYWxzZSxcbiAgICAgIGZ1bmRzRGVsdGE6IDAsXG4gICAgICBzY29yZURlbHRhOiAwLFxuICAgICAgcmVwRGVsdGE6IC05LFxuICAgICAgcmVzaXN0YW5jZURlbHRhOiAwLFxuICAgICAgdmZ4VHlwZTogJ2ZhaWxfbWlzbWF0Y2gnLFxuICAgICAgZmVlZGJhY2s6IGBTcGlrZSBzaGFwZSBtaXNtYXRjaCEgTG9vayBjbG9zZWx5IGF0IFx1MjVCMyBBbHBoYSB2cyBcdTI1QzcgQmV0YSBzdXJmYWNlIHNwaWtlcy5gLFxuICAgICAgdG9uZTogJ3dhcm4nLFxuICAgIH07XG4gIH1cblxuICAvLyB0eCA9PT0gJ2FudGl2aXJhbCdcbiAgaWYgKHAua2luZCA9PT0gJ3ZpcnVzJykge1xuICAgIGNvbnN0IGlzTHl0aWMgPSBwLmN5Y2xlID09PSAnbHl0aWMnO1xuICAgIGNvbnN0IGZ1bmRzID0gaXNMeXRpYyA/IDM1IDogMjI7XG4gICAgY29uc3QgcHRzID0gaXNMeXRpYyA/IDEyNSA6IDg1O1xuICAgIHJldHVybiB7XG4gICAgICBjdXJlZDogdHJ1ZSxcbiAgICAgIGZ1bmRzRGVsdGE6IGZ1bmRzLFxuICAgICAgc2NvcmVEZWx0YTogTWF0aC5yb3VuZChwdHMgKiBjb21ib011bHQpLFxuICAgICAgcmVwRGVsdGE6IDYsXG4gICAgICByZXNpc3RhbmNlRGVsdGE6IC0yLFxuICAgICAgdmZ4VHlwZTogJ2N1cmVfYW50aXZpcmFsJyxcbiAgICAgIGZlZWRiYWNrOiBpc0x5dGljXG4gICAgICAgID8gYEFudGl2aXJhbHMgaGFsdGVkIGFjdGl2ZSBMeXRpYyB2aXJhbCBidXJzdCEgJHtwYXRpZW50Lm5hbWV9IHJlY292ZXJpbmcgKCskJHtmdW5kc30pLmBcbiAgICAgICAgOiBgQW50aXZpcmFscyAmIHJlc3Qgc3RhYmlsaXplZCB2aXJhbCBjYXNlIHNhZmVseSAoKyQke2Z1bmRzfSkuYCxcbiAgICAgIHRvbmU6ICdnb29kJyxcbiAgICB9O1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBjdXJlZDogZmFsc2UsXG4gICAgZnVuZHNEZWx0YTogMCxcbiAgICBzY29yZURlbHRhOiAwLFxuICAgIHJlcERlbHRhOiAtOCxcbiAgICByZXNpc3RhbmNlRGVsdGE6IDAsXG4gICAgdmZ4VHlwZTogJ2ZhaWxfbWlzbWF0Y2gnLFxuICAgIGZlZWRiYWNrOiAnQW50aXZpcmFscyBkbyBub3QgZGlzc29sdmUgYmFjdGVyaWFsIGNlbGwgd2FsbHMhIFVzZSBBbnRpYmlvdGljcyBmb3IgYmFjdGVyaWEuJyxcbiAgICB0b25lOiAnd2FybicsXG4gIH07XG59XG4iLCAiY29uc3QgbWVtU3RvcmUgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuY29uc3QgQkVTVF9TQ09SRV9LRVkgPSAnbWljcm9iZV9tYXRjaF9jbGluaWNfYmVzdF92MSc7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkQmVzdFNjb3JlKCk6IFByb21pc2U8bnVtYmVyPiB7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5nZXQpIHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2UuZ2V0PG51bWJlcj4oQkVTVF9TQ09SRV9LRVksIDApLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA0MDApKSxcbiAgICAgIF0pO1xuICAgICAgY29uc3QgcGFyc2VkID0gTnVtYmVyKHJhdyk7XG4gICAgICBpZiAoTnVtYmVyLmlzRmluaXRlKHBhcnNlZCkgJiYgcGFyc2VkID4gMCkgcmV0dXJuIHBhcnNlZDtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGxiYWNrIGJlbG93XG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShCRVNUX1NDT1JFX0tFWSk7XG4gICAgY29uc3QgcGFyc2VkID0gTnVtYmVyKHJhdyk7XG4gICAgaWYgKE51bWJlci5pc0Zpbml0ZShwYXJzZWQpICYmIHBhcnNlZCA+IDApIHJldHVybiBwYXJzZWQ7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgZmFsbGJhY2tcbiAgfVxuXG4gIGNvbnN0IG1lbSA9IG1lbVN0b3JlLmdldChCRVNUX1NDT1JFX0tFWSkgPz8gMDtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZShtZW0pICYmIG1lbSA+IDAgPyBtZW0gOiAwO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2F2ZUJlc3RTY29yZShzY29yZTogbnVtYmVyKTogdm9pZCB7XG4gIGNvbnN0IHZhbCA9IE1hdGgubWF4KDAsIE1hdGguZmxvb3Ioc2NvcmUpKTtcbiAgbWVtU3RvcmUuc2V0KEJFU1RfU0NPUkVfS0VZLCB2YWwpO1xuICB0cnkge1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZT8uc2V0KSB7XG4gICAgICB2b2lkIHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2Uuc2V0KEJFU1RfU0NPUkVfS0VZLCB2YWwpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIHN0b3JhZ2UgZXJyb3JzXG4gIH1cblxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShCRVNUX1NDT1JFX0tFWSwgU3RyaW5nKHZhbCkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgc2FuZGJveGVkIGxvY2FsU3RvcmFnZSBlcnJvcnNcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBDbGluaWNBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgY3JlYXRlUGF0aWVudCwgZXZhbHVhdGVUcmVhdG1lbnQsIHJlc2V0UGF0aWVudElkQ291bnRlciwgVVBHUkFERV9ERUZTIH0gZnJvbSAnLi9wYXRob2dlbnMnO1xuaW1wb3J0IHsgbG9hZEJlc3RTY29yZSwgc2F2ZUJlc3RTY29yZSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgQ2xpbmljRXZlbnRGZWVkYmFjayxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFBhdGllbnRSZWNvcmQsXG4gIFRyZWF0bWVudFR5cGUsXG4gIFVwZ3JhZGVMZXZlbHMsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIENsaW5pY0V2ZW50cyB7XG4gIHN0YXRlQ2hhbmdlZDogKHNuYXBzaG90OiBHYW1lU3RhdGVTbmFwc2hvdCwgcGF0aWVudHM6IFBhdGllbnRSZWNvcmRbXSkgPT4gdm9pZDtcbiAgcGF0aWVudExvYWRlZDogKHBhdGllbnQ6IFBhdGllbnRSZWNvcmQgfCBudWxsKSA9PiB2b2lkO1xuICB0cmVhdG1lbnRWZng6ICh2ZnhUeXBlOiBzdHJpbmcsIHBhdGllbnQ6IFBhdGllbnRSZWNvcmQpID0+IHZvaWQ7XG4gIGZlZWRiYWNrOiAoZmI6IENsaW5pY0V2ZW50RmVlZGJhY2spID0+IHZvaWQ7XG4gIHNjYW5uZXJSZWFkeTogKHBhdGllbnQ6IFBhdGllbnRSZWNvcmQpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBDbGluaWNFbmdpbmUgZXh0ZW5kcyBFdmVudEVtaXR0ZXI8Q2xpbmljRXZlbnRzPiB7XG4gIHB1YmxpYyBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIGJlc3RTY29yZSA9IDA7XG4gIHB1YmxpYyBzaGlmdCA9IDE7XG4gIHB1YmxpYyBzaGlmdEN1cmVkID0gMDtcbiAgcHVibGljIHNoaWZ0VGFyZ2V0ID0gNjtcbiAgcHVibGljIGZ1bmRzID0gMTAwO1xuICBwdWJsaWMgcmVwdXRhdGlvbiA9IDEwMDtcbiAgcHVibGljIHJlc2lzdGFuY2UgPSAwO1xuICBwdWJsaWMgY29tYm8gPSAwO1xuXG4gIHB1YmxpYyB0b3RhbEN1cmVkID0gMDtcbiAgcHVibGljIHRvdGFsQXR0ZW1wdHMgPSAwO1xuICBwdWJsaWMgY29ycmVjdEF0dGVtcHRzID0gMDtcbiAgcHVibGljIGNvbnNlY3V0aXZlTWlzdGFrZXMgPSAwO1xuXG4gIHB1YmxpYyBhdWRpdEFjdGl2ZSA9IGZhbHNlO1xuICBwdWJsaWMgYXVkaXRDbGVhbk5lZWRlZCA9IDA7XG5cbiAgcHVibGljIHJlYWRvbmx5IG1heFF1ZXVlID0gNjtcbiAgcHVibGljIHBhdGllbnRzOiBQYXRpZW50UmVjb3JkW10gPSBbXTtcbiAgcHVibGljIGFjdGl2ZVBhdGllbnRJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgcHVibGljIHN0b2NrcyA9IHtcbiAgICBhbnRpYmlvdGljOiA2LFxuICAgIHZhY2NpbmVfYTogMyxcbiAgICB2YWNjaW5lX2I6IDIsXG4gIH07XG5cbiAgcHVibGljIGNlbnRyaWZ1Z2VSdW5uaW5nID0gZmFsc2U7XG4gIHB1YmxpYyBjZW50cmlmdWdlRWxhcHNlZCA9IDA7XG4gIHB1YmxpYyBjZW50cmlmdWdlRHVyYXRpb24gPSAzLjU7XG5cbiAgcHVibGljIHVwZ3JhZGVzOiBVcGdyYWRlTGV2ZWxzID0ge1xuICAgIHNjYW5uZXI6IDAsXG4gICAgY2VudHJpZnVnZTogMCxcbiAgICB2aXA6IDAsXG4gIH07XG5cbiAgcHVibGljIGdhbWVPdmVyUmVhc29uID0gJyc7XG4gIHB1YmxpYyBnYW1lT3ZlckRldGFpbCA9ICcnO1xuXG4gIHByaXZhdGUgc3Bhd25UaW1lciA9IDA7XG4gIHByaXZhdGUgc2NhblRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzY2FuRW1pdHRlZEZvcklkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhdWRpbzogQ2xpbmljQXVkaW87XG5cbiAgY29uc3RydWN0b3IoYXVkaW86IENsaW5pY0F1ZGlvKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdm9pZCBsb2FkQmVzdFNjb3JlKCkudGhlbigoYmVzdCkgPT4ge1xuICAgICAgaWYgKGJlc3QgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgICB0aGlzLmJlc3RTY29yZSA9IGJlc3Q7XG4gICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlUGF0aWVudCgpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBiZXN0U2NvcmU6IHRoaXMuYmVzdFNjb3JlLFxuICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLnJlcHV0YXRpb24gLyAyMCkpLFxuICAgICAgc2hpZnQ6IHRoaXMuc2hpZnQsXG4gICAgICBzaGlmdEN1cmVkOiB0aGlzLnNoaWZ0Q3VyZWQsXG4gICAgICBzaGlmdFRhcmdldDogdGhpcy5zaGlmdFRhcmdldCxcbiAgICAgIGZ1bmRzOiB0aGlzLmZ1bmRzLFxuICAgICAgcmVwdXRhdGlvbjogTWF0aC5yb3VuZCh0aGlzLnJlcHV0YXRpb24pLFxuICAgICAgcmVzaXN0YW5jZTogTWF0aC5yb3VuZCh0aGlzLnJlc2lzdGFuY2UpLFxuICAgICAgY29tYm86IHRoaXMuY29tYm8sXG4gICAgICB0b3RhbEN1cmVkOiB0aGlzLnRvdGFsQ3VyZWQsXG4gICAgICB0b3RhbEF0dGVtcHRzOiB0aGlzLnRvdGFsQXR0ZW1wdHMsXG4gICAgICBjb3JyZWN0QXR0ZW1wdHM6IHRoaXMuY29ycmVjdEF0dGVtcHRzLFxuICAgICAgYXVkaXRBY3RpdmU6IHRoaXMuYXVkaXRBY3RpdmUsXG4gICAgICBhdWRpdENsZWFuTmVlZGVkOiB0aGlzLmF1ZGl0Q2xlYW5OZWVkZWQsXG4gICAgICBxdWV1ZUNvdW50OiB0aGlzLnBhdGllbnRzLmxlbmd0aCxcbiAgICAgIG1heFF1ZXVlOiB0aGlzLm1heFF1ZXVlLFxuICAgICAgYWN0aXZlUGF0aWVudElkOiB0aGlzLmFjdGl2ZVBhdGllbnRJZCxcbiAgICAgIHN0b2NrczogeyAuLi50aGlzLnN0b2NrcyB9LFxuICAgICAgY2VudHJpZnVnZVJ1bm5pbmc6IHRoaXMuY2VudHJpZnVnZVJ1bm5pbmcsXG4gICAgICBjZW50cmlmdWdlUHJvZ3Jlc3M6IHRoaXMuY2VudHJpZnVnZVJ1bm5pbmdcbiAgICAgICAgPyBNYXRoLm1pbigxLCB0aGlzLmNlbnRyaWZ1Z2VFbGFwc2VkIC8gdGhpcy5jZW50cmlmdWdlRHVyYXRpb24pXG4gICAgICAgIDogMCxcbiAgICAgIHVwZ3JhZGVzOiB7IC4uLnRoaXMudXBncmFkZXMgfSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBhY3RpdmVTbGlkZTogYWN0aXZlID8gYWN0aXZlLnBhdGhvZ2VuLmlkIDogbnVsbCxcbiAgICAgICAgcGF1c2VkOiB0aGlzLnBhdXNlZCxcbiAgICAgIH0sXG4gICAgICBnYW1lT3ZlclJlYXNvbjogdGhpcy5nYW1lT3ZlclJlYXNvbiB8fCB1bmRlZmluZWQsXG4gICAgICBnYW1lT3ZlckRldGFpbDogdGhpcy5nYW1lT3ZlckRldGFpbCB8fCB1bmRlZmluZWQsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRBY3RpdmVQYXRpZW50KCk6IFBhdGllbnRSZWNvcmQgfCBudWxsIHtcbiAgICBpZiAodGhpcy5hY3RpdmVQYXRpZW50SWQgPT09IG51bGwpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB0aGlzLnBhdGllbnRzLmZpbmQoKHApID0+IHAuaWQgPT09IHRoaXMuYWN0aXZlUGF0aWVudElkKSA/PyBudWxsO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8udWlDbGljaygpO1xuICAgIHJlc2V0UGF0aWVudElkQ291bnRlcigpO1xuXG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnNoaWZ0ID0gMTtcbiAgICB0aGlzLnNoaWZ0Q3VyZWQgPSAwO1xuICAgIHRoaXMuc2hpZnRUYXJnZXQgPSA2O1xuICAgIHRoaXMuZnVuZHMgPSAxMDA7XG4gICAgdGhpcy5yZXB1dGF0aW9uID0gMTAwO1xuICAgIHRoaXMucmVzaXN0YW5jZSA9IDA7XG4gICAgdGhpcy5jb21ibyA9IDA7XG4gICAgdGhpcy50b3RhbEN1cmVkID0gMDtcbiAgICB0aGlzLnRvdGFsQXR0ZW1wdHMgPSAwO1xuICAgIHRoaXMuY29ycmVjdEF0dGVtcHRzID0gMDtcbiAgICB0aGlzLmNvbnNlY3V0aXZlTWlzdGFrZXMgPSAwO1xuICAgIHRoaXMuYXVkaXRBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmF1ZGl0Q2xlYW5OZWVkZWQgPSAwO1xuXG4gICAgdGhpcy5zdG9ja3MgPSB7IGFudGliaW90aWM6IDYsIHZhY2NpbmVfYTogMywgdmFjY2luZV9iOiAyIH07XG4gICAgdGhpcy5jZW50cmlmdWdlUnVubmluZyA9IGZhbHNlO1xuICAgIHRoaXMuY2VudHJpZnVnZUVsYXBzZWQgPSAwO1xuICAgIHRoaXMudXBncmFkZXMgPSB7IHNjYW5uZXI6IDAsIGNlbnRyaWZ1Z2U6IDAsIHZpcDogMCB9O1xuICAgIHRoaXMuZ2FtZU92ZXJSZWFzb24gPSAnJztcbiAgICB0aGlzLmdhbWVPdmVyRGV0YWlsID0gJyc7XG5cbiAgICB0aGlzLnBhdGllbnRzID0gW107XG4gICAgdGhpcy5hY3RpdmVQYXRpZW50SWQgPSBudWxsO1xuICAgIHRoaXMuc3Bhd25UaW1lciA9IDQuNTtcblxuICAgIC8vIFNlZWQgMiBpbml0aWFsIHBhdGllbnRzIGFuZCBhdXRvLWxvYWQgdGhlIGZpcnN0IHNsaWRlIHNvIGdhbWVwbGF5IHN0YXJ0cyBpbW1lZGlhdGVseVxuICAgIGNvbnN0IGZpcnN0ID0gY3JlYXRlUGF0aWVudCh0aGlzLnNoaWZ0LCB0aGlzLnVwZ3JhZGVzLnZpcCwgdGhpcy5yZXNpc3RhbmNlKTtcbiAgICBjb25zdCBzZWNvbmQgPSBjcmVhdGVQYXRpZW50KHRoaXMuc2hpZnQsIHRoaXMudXBncmFkZXMudmlwLCB0aGlzLnJlc2lzdGFuY2UpO1xuICAgIHRoaXMucGF0aWVudHMucHVzaChmaXJzdCwgc2Vjb25kKTtcbiAgICB0aGlzLnNlbGVjdFBhdGllbnQoZmlyc3QuaWQsIHRydWUpO1xuXG4gICAgdGhpcy5lbWl0KCdmZWVkYmFjaycsIHtcbiAgICAgIHRleHQ6ICdTaGlmdCAxIHN0YXJ0ZWQhIEluc3BlY3QgdGhlIHNsaWRlIHVuZGVyIHRoZSBtaWNyb3Njb3BlIGFuZCBwcmVzY3JpYmUgdGhlcmFweS4nLFxuICAgICAgdG9uZTogJ2luZm8nLFxuICAgIH0pO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXh0U2hpZnQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51aUNsaWNrKCk7XG4gICAgdGhpcy5zaGlmdCArPSAxO1xuICAgIHRoaXMuc2hpZnRDdXJlZCA9IDA7XG4gICAgdGhpcy5zaGlmdFRhcmdldCA9IDYgKyAodGhpcy5zaGlmdCAtIDEpICogMjtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMucGF0aWVudHMgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZVBhdGllbnRJZCA9IG51bGw7XG4gICAgdGhpcy5zcGF3blRpbWVyID0gMy41O1xuXG4gICAgLy8gU21hbGwgYmV0d2Vlbi1zaGlmdCBzdXBwbHkgZ3JhbnRcbiAgICB0aGlzLnN0b2Nrcy5hbnRpYmlvdGljICs9IDI7XG4gICAgdGhpcy5zdG9ja3MudmFjY2luZV9hICs9IDE7XG4gICAgdGhpcy5zdG9ja3MudmFjY2luZV9iICs9IDE7XG5cbiAgICBjb25zdCBmaXJzdCA9IGNyZWF0ZVBhdGllbnQodGhpcy5zaGlmdCwgdGhpcy51cGdyYWRlcy52aXAsIHRoaXMucmVzaXN0YW5jZSk7XG4gICAgY29uc3Qgc2Vjb25kID0gY3JlYXRlUGF0aWVudCh0aGlzLnNoaWZ0LCB0aGlzLnVwZ3JhZGVzLnZpcCwgdGhpcy5yZXNpc3RhbmNlKTtcbiAgICB0aGlzLnBhdGllbnRzLnB1c2goZmlyc3QsIHNlY29uZCk7XG4gICAgdGhpcy5zZWxlY3RQYXRpZW50KGZpcnN0LmlkLCB0cnVlKTtcblxuICAgIGNvbnN0IHNoaWZ0TXNnID1cbiAgICAgIHRoaXMuc2hpZnQgPT09IDJcbiAgICAgICAgPyAnU2hpZnQgMjogTXV0YXRpbmcgXHUyNUM3IEJldGEtQ3J5c3RhbCB2aXJ1c2VzIGRldGVjdGVkISBDaGVjayBzcGlrZSBzaGFwZXMgY2xvc2VseS4nXG4gICAgICAgIDogYFNoaWZ0ICR7dGhpcy5zaGlmdH0gdW5kZXJ3YXkhIFBhdGllbnRzIGFycml2aW5nIGZhc3Rlci5gO1xuICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7IHRleHQ6IHNoaWZ0TXNnLCB0b25lOiAnaW5mbycgfSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RQYXRpZW50KGlkOiBudW1iZXIsIHNpbGVudCA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgZm91bmQgPSB0aGlzLnBhdGllbnRzLmZpbmQoKHApID0+IHAuaWQgPT09IGlkKTtcbiAgICBpZiAoIWZvdW5kKSByZXR1cm47XG4gICAgZm91bmQuaW5zcGVjdGVkID0gdHJ1ZTtcbiAgICB0aGlzLmFjdGl2ZVBhdGllbnRJZCA9IGZvdW5kLmlkO1xuICAgIHRoaXMuc2NhblRpbWVyID0gMDtcbiAgICB0aGlzLnNjYW5FbWl0dGVkRm9ySWQgPSBudWxsO1xuICAgIGlmICghc2lsZW50KSB7XG4gICAgICB0aGlzLmF1ZGlvLnNsaWRlQ2xpbmsoKTtcbiAgICAgIHRoaXMuYXVkaW8uZm9jdXNIdW0oKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdwYXRpZW50TG9hZGVkJywgZm91bmQpO1xuICAgIGlmICh0aGlzLnVwZ3JhZGVzLnNjYW5uZXIgPj0gMikge1xuICAgICAgdGhpcy5zY2FuRW1pdHRlZEZvcklkID0gZm91bmQuaWQ7XG4gICAgICB0aGlzLmVtaXQoJ3NjYW5uZXJSZWFkeScsIGZvdW5kKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVzY3JpYmUodHg6IFRyZWF0bWVudFR5cGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHBhdGllbnQgPSB0aGlzLmdldEFjdGl2ZVBhdGllbnQoKTtcbiAgICBpZiAoIXBhdGllbnQpIHtcbiAgICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7IHRleHQ6ICdMb2FkIGEgcGF0aWVudCBzbGlkZSBvbnRvIHRoZSBtaWNyb3Njb3BlIGZpcnN0IScsIHRvbmU6ICd3YXJuJyB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBzdG9ja1xuICAgIGlmICh0eCA9PT0gJ2FudGliaW90aWMnICYmIHRoaXMuc3RvY2tzLmFudGliaW90aWMgPD0gMCkge1xuICAgICAgdGhpcy5hdWRpby5lcnJvckJ1enooKTtcbiAgICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7IHRleHQ6ICdPdXQgb2YgQW50aWJpb3RpY3MhIE9yZGVyIHJlc3RvY2sgKCQxNSkuJywgdG9uZTogJ3dhcm4nIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodHggPT09ICd2YWNjaW5lX2EnICYmIHRoaXMuc3RvY2tzLnZhY2NpbmVfYSA8PSAwKSB7XG4gICAgICB0aGlzLmF1ZGlvLmVycm9yQnV6eigpO1xuICAgICAgdGhpcy5lbWl0KCdmZWVkYmFjaycsIHsgdGV4dDogJ091dCBvZiBWYWNjaW5lIFx1MjVCMyBBbHBoYSEgU3BpbiBDZW50cmlmdWdlIG9yIHVzZSBBbnRpdmlyYWxzLicsIHRvbmU6ICd3YXJuJyB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHR4ID09PSAndmFjY2luZV9iJyAmJiB0aGlzLnN0b2Nrcy52YWNjaW5lX2IgPD0gMCkge1xuICAgICAgdGhpcy5hdWRpby5lcnJvckJ1enooKTtcbiAgICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7IHRleHQ6ICdPdXQgb2YgVmFjY2luZSBcdTI1QzcgQmV0YSEgU3BpbiBDZW50cmlmdWdlIG9yIHVzZSBBbnRpdmlyYWxzLicsIHRvbmU6ICd3YXJuJyB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDb25zdW1lIHN0b2NrXG4gICAgaWYgKHR4ID09PSAnYW50aWJpb3RpYycpIHRoaXMuc3RvY2tzLmFudGliaW90aWMgLT0gMTtcbiAgICBpZiAodHggPT09ICd2YWNjaW5lX2EnKSB0aGlzLnN0b2Nrcy52YWNjaW5lX2EgLT0gMTtcbiAgICBpZiAodHggPT09ICd2YWNjaW5lX2InKSB0aGlzLnN0b2Nrcy52YWNjaW5lX2IgLT0gMTtcblxuICAgIHRoaXMuYXVkaW8uZGlzcGVuc2UoKTtcbiAgICB0aGlzLnRvdGFsQXR0ZW1wdHMgKz0gMTtcblxuICAgIGNvbnN0IHJlc3VsdCA9IGV2YWx1YXRlVHJlYXRtZW50KHBhdGllbnQsIHR4LCB0aGlzLmNvbWJvKTtcbiAgICB0aGlzLmVtaXQoJ3RyZWF0bWVudFZmeCcsIHJlc3VsdC52ZnhUeXBlLCBwYXRpZW50KTtcblxuICAgIHRoaXMuZnVuZHMgPSBNYXRoLm1heCgwLCB0aGlzLmZ1bmRzICsgcmVzdWx0LmZ1bmRzRGVsdGEpO1xuICAgIHRoaXMuc2NvcmUgPSBNYXRoLm1heCgwLCB0aGlzLnNjb3JlICsgcmVzdWx0LnNjb3JlRGVsdGEpO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHNhdmVCZXN0U2NvcmUodGhpcy5iZXN0U2NvcmUpO1xuICAgIH1cblxuICAgIGNvbnN0IHJlcFBlbmFsdHlTY2FsZSA9IHRoaXMuYXVkaXRBY3RpdmUgJiYgcmVzdWx0LnJlcERlbHRhIDwgMCA/IDEuNCA6IDE7XG4gICAgdGhpcy5yZXB1dGF0aW9uID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB0aGlzLnJlcHV0YXRpb24gKyByZXN1bHQucmVwRGVsdGEgKiByZXBQZW5hbHR5U2NhbGUpKTtcbiAgICB0aGlzLnJlc2lzdGFuY2UgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHRoaXMucmVzaXN0YW5jZSArIHJlc3VsdC5yZXNpc3RhbmNlRGVsdGEpKTtcblxuICAgIGlmIChyZXN1bHQuY3VyZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8uY3VyZUNoaW1lKCk7XG4gICAgICB0aGlzLmNvcnJlY3RBdHRlbXB0cyArPSAxO1xuICAgICAgdGhpcy50b3RhbEN1cmVkICs9IDE7XG4gICAgICB0aGlzLnNoaWZ0Q3VyZWQgKz0gMTtcbiAgICAgIHRoaXMuY29tYm8gKz0gMTtcbiAgICAgIHRoaXMuY29uc2VjdXRpdmVNaXN0YWtlcyA9IDA7XG5cbiAgICAgIGlmICh0aGlzLmF1ZGl0QWN0aXZlKSB7XG4gICAgICAgIHRoaXMuYXVkaXRDbGVhbk5lZWRlZCAtPSAxO1xuICAgICAgICBpZiAodGhpcy5hdWRpdENsZWFuTmVlZGVkIDw9IDApIHtcbiAgICAgICAgICB0aGlzLmF1ZGl0QWN0aXZlID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5yZXB1dGF0aW9uID0gTWF0aC5taW4oMTAwLCB0aGlzLnJlcHV0YXRpb24gKyAxMCk7XG4gICAgICAgICAgdGhpcy5lbWl0KCdmZWVkYmFjaycsIHtcbiAgICAgICAgICAgIHRleHQ6ICdIZWFsdGggSW5zcGVjdG9yIEF1ZGl0IENMRUFSRUQhIENsaW5pYyByZXB1dGF0aW9uIHJlc3RvcmVkICgrMTAlKS4nLFxuICAgICAgICAgICAgdG9uZTogJ2dvb2QnLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7IHRleHQ6IHJlc3VsdC5mZWVkYmFjaywgdG9uZTogcmVzdWx0LnRvbmUgfSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7IHRleHQ6IHJlc3VsdC5mZWVkYmFjaywgdG9uZTogcmVzdWx0LnRvbmUgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBjdXJlZCBwYXRpZW50XG4gICAgICB0aGlzLnBhdGllbnRzID0gdGhpcy5wYXRpZW50cy5maWx0ZXIoKHApID0+IHAuaWQgIT09IHBhdGllbnQuaWQpO1xuICAgICAgaWYgKHRoaXMucGF0aWVudHMubGVuZ3RoID4gMCkge1xuICAgICAgICB0aGlzLnNlbGVjdFBhdGllbnQodGhpcy5wYXRpZW50c1swXS5pZCwgdHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmFjdGl2ZVBhdGllbnRJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuZW1pdCgncGF0aWVudExvYWRlZCcsIG51bGwpO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBzaGlmdCBjbGVhclxuICAgICAgaWYgKHRoaXMuc2hpZnRDdXJlZCA+PSB0aGlzLnNoaWZ0VGFyZ2V0KSB7XG4gICAgICAgIHRoaXMuYXVkaW8uc2hpZnRDb21wbGV0ZSgpO1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICdzaGlmdF9zdW1tYXJ5JztcbiAgICAgICAgdGhpcy5jZW50cmlmdWdlUnVubmluZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHBhdGllbnQud3JvbmdBdHRlbXB0cyArPSAxO1xuICAgICAgcGF0aWVudC5wYXRpZW5jZSA9IE1hdGgubWF4KDEsIHBhdGllbnQucGF0aWVuY2UgLSA1KTtcbiAgICAgIHRoaXMuY29tYm8gPSAwO1xuICAgICAgdGhpcy5jb25zZWN1dGl2ZU1pc3Rha2VzICs9IDE7XG5cbiAgICAgIGlmIChyZXN1bHQudmZ4VHlwZSA9PT0gJ2ZhaWxfcmVzaXN0YW5jZScpIHtcbiAgICAgICAgdGhpcy5hdWRpby5yZXNpc3RhbmNlQWxhcm0oKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXVkaW8uZXJyb3JCdXp6KCk7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXQoJ2ZlZWRiYWNrJywgeyB0ZXh0OiByZXN1bHQuZmVlZGJhY2ssIHRvbmU6IHJlc3VsdC50b25lIH0pO1xuXG4gICAgICB0aGlzLmNoZWNrQXVkaXRUcmlnZ2VyKCk7XG4gICAgfVxuXG4gICAgdGhpcy5jaGVja0dhbWVPdmVyKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN0b2NrQW50aWJpb3RpY3MoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5mdW5kcyA8IDE1KSB7XG4gICAgICB0aGlzLmF1ZGlvLmVycm9yQnV6eigpO1xuICAgICAgdGhpcy5lbWl0KCdmZWVkYmFjaycsIHsgdGV4dDogJ05lZWQgJDE1IHRvIG9yZGVyIEFudGliaW90aWMgc3VwcGx5IScsIHRvbmU6ICd3YXJuJyB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5mdW5kcyAtPSAxNTtcbiAgICB0aGlzLnN0b2Nrcy5hbnRpYmlvdGljICs9IDQ7XG4gICAgdGhpcy5hdWRpby51aUNsaWNrKCk7XG4gICAgdGhpcy5lbWl0KCdmZWVkYmFjaycsIHsgdGV4dDogJ09yZGVyZWQgKzQgQW50aWJpb3RpY3MgKC0kMTUpLicsIHRvbmU6ICdpbmZvJyB9KTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0Q2VudHJpZnVnZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmNlbnRyaWZ1Z2VSdW5uaW5nKSByZXR1cm47XG4gICAgdGhpcy5jZW50cmlmdWdlUnVubmluZyA9IHRydWU7XG4gICAgdGhpcy5jZW50cmlmdWdlRWxhcHNlZCA9IDA7XG4gICAgdGhpcy5jZW50cmlmdWdlRHVyYXRpb24gPVxuICAgICAgdGhpcy51cGdyYWRlcy5jZW50cmlmdWdlID09PSAwID8gMy41IDogdGhpcy51cGdyYWRlcy5jZW50cmlmdWdlID09PSAxID8gMi40IDogMS41O1xuICAgIHRoaXMuYXVkaW8uY2VudHJpZnVnZVNwaW4oKTtcbiAgICB0aGlzLmVtaXQoJ2ZlZWRiYWNrJywgeyB0ZXh0OiAnQ2VudHJpZnVnZSBzcGlubmluZyBcdTIwMTQgc3ludGhlc2l6aW5nIHZhY2NpbmUgYmF0Y2guLi4nLCB0b25lOiAnaW5mbycgfSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBidXlVcGdyYWRlKGlkOiBrZXlvZiBVcGdyYWRlTGV2ZWxzKTogYm9vbGVhbiB7XG4gICAgY29uc3QgZGVmID0gVVBHUkFERV9ERUZTLmZpbmQoKHUpID0+IHUuaWQgPT09IGlkKTtcbiAgICBpZiAoIWRlZikgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGN1cnJlbnRMdiA9IHRoaXMudXBncmFkZXNbaWRdO1xuICAgIGlmIChjdXJyZW50THYgPj0gMikgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNvc3QgPSBkZWYuY29zdHNbY3VycmVudEx2XTtcbiAgICBpZiAodGhpcy5mdW5kcyA8IGNvc3QpIHtcbiAgICAgIHRoaXMuYXVkaW8uZXJyb3JCdXp6KCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuZnVuZHMgLT0gY29zdDtcbiAgICB0aGlzLnVwZ3JhZGVzW2lkXSA9IGN1cnJlbnRMdiArIDE7XG4gICAgdGhpcy5hdWRpby51cGdyYWRlQ2hpbWUoKTtcblxuICAgIC8vIElmIFZJUCBMb3VuZ2UgdXBncmFkZWQgbWlkLXNoaWZ0LCBib29zdCB3YWl0aW5nIHBhdGllbnRzIHNsaWdodGx5XG4gICAgaWYgKGlkID09PSAndmlwJykge1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGF0aWVudHMpIHtcbiAgICAgICAgcC5wYXRpZW5jZSA9IE1hdGgubWluKHAubWF4UGF0aWVuY2UgKiAxLjM1LCBwLnBhdGllbmNlICsgOCk7XG4gICAgICAgIHAubWF4UGF0aWVuY2UgPSBNYXRoLnJvdW5kKHAubWF4UGF0aWVuY2UgKiAxLjI1KTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGlkID09PSAnc2Nhbm5lcicgJiYgdGhpcy51cGdyYWRlcy5zY2FubmVyID49IDIpIHtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlUGF0aWVudCgpO1xuICAgICAgaWYgKGFjdGl2ZSkge1xuICAgICAgICB0aGlzLnNjYW5FbWl0dGVkRm9ySWQgPSBhY3RpdmUuaWQ7XG4gICAgICAgIHRoaXMuZW1pdCgnc2Nhbm5lclJlYWR5JywgYWN0aXZlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ2ZlZWRiYWNrJywgeyB0ZXh0OiBgVXBncmFkZWQgJHtkZWYudGl0bGV9IHRvIEx2ICR7dGhpcy51cGdyYWRlc1tpZF19IWAsIHRvbmU6ICdnb29kJyB9KTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oZHQsIDAuMjUpO1xuXG4gICAgLy8gQ2VudHJpZnVnZSBzeW50aGVzaXMgcHJvZ3Jlc3NcbiAgICBpZiAodGhpcy5jZW50cmlmdWdlUnVubmluZykge1xuICAgICAgdGhpcy5jZW50cmlmdWdlRWxhcHNlZCArPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5jZW50cmlmdWdlRWxhcHNlZCA+PSB0aGlzLmNlbnRyaWZ1Z2VEdXJhdGlvbikge1xuICAgICAgICB0aGlzLmNlbnRyaWZ1Z2VSdW5uaW5nID0gZmFsc2U7XG4gICAgICAgIHRoaXMuY2VudHJpZnVnZUVsYXBzZWQgPSAwO1xuICAgICAgICBjb25zdCB5aWVsZENvdW50ID0gdGhpcy51cGdyYWRlcy5jZW50cmlmdWdlID09PSAwID8gMiA6IHRoaXMudXBncmFkZXMuY2VudHJpZnVnZSA9PT0gMSA/IDMgOiA1O1xuICAgICAgICB0aGlzLnN0b2Nrcy52YWNjaW5lX2EgKz0geWllbGRDb3VudDtcbiAgICAgICAgdGhpcy5zdG9ja3MudmFjY2luZV9iICs9IHlpZWxkQ291bnQ7XG4gICAgICAgIHRoaXMuYXVkaW8uY3VyZUNoaW1lKCk7XG4gICAgICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7XG4gICAgICAgICAgdGV4dDogYENlbnRyaWZ1Z2UgcmVhZHkhICske3lpZWxkQ291bnR9IFZhY2NpbmUgXHUyNUIzIEFscGhhICYgKyR7eWllbGRDb3VudH0gXHUyNUM3IEJldGEuYCxcbiAgICAgICAgICB0b25lOiAnZ29vZCcsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFJIFNhbXBsZSBTY2FubmVyIEx2MSB0aW1lclxuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlUGF0aWVudCgpO1xuICAgIGlmIChhY3RpdmUgJiYgdGhpcy51cGdyYWRlcy5zY2FubmVyID09PSAxICYmIHRoaXMuc2NhbkVtaXR0ZWRGb3JJZCAhPT0gYWN0aXZlLmlkKSB7XG4gICAgICB0aGlzLnNjYW5UaW1lciArPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5zY2FuVGltZXIgPj0gMS4yKSB7XG4gICAgICAgIHRoaXMuc2NhbkVtaXR0ZWRGb3JJZCA9IGFjdGl2ZS5pZDtcbiAgICAgICAgdGhpcy5lbWl0KCdzY2FubmVyUmVhZHknLCBhY3RpdmUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNwYXduIG5ldyBwYXRpZW50c1xuICAgIGNvbnN0IHNwYXduSW50ZXJ2YWwgPSBNYXRoLm1heCgzLjYsIDguMiAtICh0aGlzLnNoaWZ0IC0gMSkgKiAwLjkpO1xuICAgIHRoaXMuc3Bhd25UaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgaWYgKHRoaXMuc3Bhd25UaW1lciA8PSAwIHx8IHRoaXMucGF0aWVudHMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnNwYXduVGltZXIgPSBzcGF3bkludGVydmFsO1xuICAgICAgaWYgKHRoaXMucGF0aWVudHMubGVuZ3RoID49IHRoaXMubWF4UXVldWUpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoXG4gICAgICAgICAgJ1dhaXRpbmcgUm9vbSBPdmVyZmxvdycsXG4gICAgICAgICAgJ01vcmUgdGhhbiA2IHBhdGllbnRzIGNyb3dkZWQgdGhlIHdhaXRpbmcgcm9vbSB3aXRob3V0IHRpbWVseSB0cmlhZ2UuJ1xuICAgICAgICApO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBuZXh0UCA9IGNyZWF0ZVBhdGllbnQodGhpcy5zaGlmdCwgdGhpcy51cGdyYWRlcy52aXAsIHRoaXMucmVzaXN0YW5jZSk7XG4gICAgICB0aGlzLnBhdGllbnRzLnB1c2gobmV4dFApO1xuICAgICAgaWYgKHRoaXMuYWN0aXZlUGF0aWVudElkID09PSBudWxsKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0UGF0aWVudChuZXh0UC5pZCwgdHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVGljayBwYXRpZW50IHBhdGllbmNlXG4gICAgbGV0IHBhdGllbnRMZWZ0ID0gZmFsc2U7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGF0aWVudHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhdGllbnRzW2ldO1xuICAgICAgcC5wYXRpZW5jZSAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAocC5wYXRpZW5jZSA8PSAwKSB7XG4gICAgICAgIHBhdGllbnRMZWZ0ID0gdHJ1ZTtcbiAgICAgICAgY29uc3Qgd2FzQWN0aXZlID0gcC5pZCA9PT0gdGhpcy5hY3RpdmVQYXRpZW50SWQ7XG4gICAgICAgIHRoaXMucGF0aWVudHMuc3BsaWNlKGksIDEpO1xuICAgICAgICB0aGlzLmNvbWJvID0gMDtcbiAgICAgICAgdGhpcy5yZXB1dGF0aW9uID0gTWF0aC5tYXgoMCwgdGhpcy5yZXB1dGF0aW9uIC0gKHRoaXMuYXVkaXRBY3RpdmUgPyAyMiA6IDE2KSk7XG4gICAgICAgIHRoaXMuYXVkaW8uZXJyb3JCdXp6KCk7XG4gICAgICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7XG4gICAgICAgICAgdGV4dDogYCR7cC5uYW1lfSBsZWZ0IGFuIGFuZ3J5IDEtc3RhciByZXZpZXchIFJlcHV0YXRpb24gZHJvcHBlZC5gLFxuICAgICAgICAgIHRvbmU6ICdiYWQnLFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5jaGVja0F1ZGl0VHJpZ2dlcigpO1xuICAgICAgICBpZiAod2FzQWN0aXZlKSB7XG4gICAgICAgICAgaWYgKHRoaXMucGF0aWVudHMubGVuZ3RoID4gMCkge1xuICAgICAgICAgICAgdGhpcy5zZWxlY3RQYXRpZW50KHRoaXMucGF0aWVudHNbMF0uaWQsIHRydWUpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLmFjdGl2ZVBhdGllbnRJZCA9IG51bGw7XG4gICAgICAgICAgICB0aGlzLmVtaXQoJ3BhdGllbnRMb2FkZWQnLCBudWxsKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAocGF0aWVudExlZnQpIHtcbiAgICAgIHRoaXMuY2hlY2tHYW1lT3ZlcigpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrQXVkaXRUcmlnZ2VyKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hdWRpdEFjdGl2ZSAmJiAodGhpcy5yZXB1dGF0aW9uIDw9IDU1IHx8IHRoaXMuY29uc2VjdXRpdmVNaXN0YWtlcyA+PSAzKSkge1xuICAgICAgdGhpcy5hdWRpdEFjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGl0Q2xlYW5OZWVkZWQgPSAyO1xuICAgICAgdGhpcy5mdW5kcyA9IE1hdGgubWF4KDAsIHRoaXMuZnVuZHMgLSAyNSk7XG4gICAgICB0aGlzLmF1ZGlvLnJlc2lzdGFuY2VBbGFybSgpO1xuICAgICAgdGhpcy5lbWl0KCdmZWVkYmFjaycsIHtcbiAgICAgICAgdGV4dDogJ0hFQUxUSCBJTlNQRUNUT1IgQVVESVQhIC0kMjUgZmluZSBcdTIwMTQgY3VyZSAyIHBhdGllbnRzIGNsZWFubHkgdG8gY2xlYXIhJyxcbiAgICAgICAgdG9uZTogJ2JhZCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucmVzaXN0YW5jZSA+PSAxMDApIHtcbiAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKFxuICAgICAgICAnU3VwZXJidWcgT3V0YnJlYWshJyxcbiAgICAgICAgJ0V4Y2Vzc2l2ZSBhbnRpYmlvdGljIG1pc3VzZSBvbiB2aXJ1c2VzIGRyb3ZlIGNsaW5pYyByZXNpc3RhbmNlIHRvIDEwMCUuJ1xuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucmVwdXRhdGlvbiA8PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcihcbiAgICAgICAgJ0NsaW5pYyBMaWNlbnNlIFN1c3BlbmRlZCcsXG4gICAgICAgICdIZWFsdGggSW5zcGVjdG9yIHJldm9rZWQgY2xpbmljIGNlcnRpZmljYXRpb24gYWZ0ZXIgcmVwZWF0ZWQgdHJpYWdlIGZhaWx1cmVzLidcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIocmVhc29uOiBzdHJpbmcsIGRldGFpbDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuZ2FtZU92ZXJSZWFzb24gPSByZWFzb247XG4gICAgdGhpcy5nYW1lT3ZlckRldGFpbCA9IGRldGFpbDtcbiAgICB0aGlzLmNlbnRyaWZ1Z2VSdW5uaW5nID0gZmFsc2U7XG4gICAgdGhpcy5hdWRpby5yZXNpc3RhbmNlQWxhcm0oKTtcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICBzYXZlQmVzdFNjb3JlKHRoaXMuYmVzdFNjb3JlKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBlbWl0U3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCksIHRoaXMucGF0aWVudHMpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQ2xpbmljRW5naW5lIH0gZnJvbSAnLi9DbGluaWNFbmdpbmUnO1xuaW1wb3J0IHsgUGF0aWVudFJlY29yZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU3BlY2ltZW5FbnRpdHkge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYmFzZVg6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcm90U3BlZWQ6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCdXJzdFBhcnRpY2xlIHtcbiAgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjIHwgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgTWljcm9zY29wZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBlbmdpbmUhOiBDbGluaWNFbmdpbmU7XG4gIHByaXZhdGUgYmVuY2hCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzY29wZVJpbmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGVuc1dlbGxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcmV0aWNsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjeWNsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkcm9wSGlnaGxpZ2h0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNjYW5MaW5lR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNwZWNpbWVuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtYXNrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxlbnNNYXNrITogUGhhc2VyLkRpc3BsYXkuTWFza3MuR2VvbWV0cnlNYXNrO1xuXG4gIHByaXZhdGUgc3BlY2ltZW5zOiBTcGVjaW1lbkVudGl0eVtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBCdXJzdFBhcnRpY2xlW10gPSBbXTtcblxuICBwcml2YXRlIHNjb3BlWCA9IDY0MDtcbiAgcHJpdmF0ZSBzY29wZVkgPSAzNjA7XG4gIHByaXZhdGUgc2NvcGVSYWRpdXMgPSAxNTU7XG4gIHByaXZhdGUgZHJvcEhvdmVyID0gZmFsc2U7XG4gIHByaXZhdGUgZm9jdXNQcm9ncmVzcyA9IDE7XG4gIHByaXZhdGUgc2NhbkFuaW0gPSAwO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIGN1cnJlbnRQYXRpZW50OiBQYXRpZW50UmVjb3JkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZmxhc2hBbHBoYSA9IDA7XG4gIHByaXZhdGUgZmxhc2hDb2xvciA9IDB4MjJlNThiO1xuXG4gIHByaXZhdGUgYm91bmRSZXNpemU/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgYm91bmRQYXRpZW50TG9hZGVkPzogKHBhdGllbnQ6IFBhdGllbnRSZWNvcmQgfCBudWxsKSA9PiB2b2lkO1xuICBwcml2YXRlIGJvdW5kVHJlYXRtZW50VmZ4PzogKHZmeFR5cGU6IHN0cmluZywgcGF0aWVudDogUGF0aWVudFJlY29yZCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ01pY3Jvc2NvcGVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYmluZEVuZ2luZShlbmdpbmU6IENsaW5pY0VuZ2luZSk6IHZvaWQge1xuICAgIHRoaXMuZW5naW5lID0gZW5naW5lO1xuICB9XG5cbiAgcHVibGljIHNldERyb3BIb3ZlcihhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmRyb3BIb3ZlciA9IGFjdGl2ZTtcbiAgfVxuXG4gIHB1YmxpYyBpc1BvaW50T3ZlclN0YWdlKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgZHggPSBjbGllbnRYIC0gdGhpcy5zY29wZVg7XG4gICAgY29uc3QgZHkgPSBjbGllbnRZIC0gdGhpcy5zY29wZVk7XG4gICAgcmV0dXJuIE1hdGguaHlwb3QoZHgsIGR5KSA8PSB0aGlzLnNjb3BlUmFkaXVzICogMS40NTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbGFiX2JlbmNoJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9sYWJfYmVuY2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtaWNyb3Njb3BlX3JpbmcnLCAnYXNzZXRzL3Nwcml0ZXMvbWljcm9zY29wZV9yaW5nLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFjdGVyaWFfcm9kJywgJ2Fzc2V0cy9zcHJpdGVzL2JhY3RlcmlhX3JvZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JhY3RlcmlhX2NvY2N1cycsICdhc3NldHMvc3ByaXRlcy9iYWN0ZXJpYV9jb2NjdXMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2aXJ1c19waGFnZScsICdhc3NldHMvc3ByaXRlcy92aXJ1c19waGFnZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZpcnVzX3NwaWtlZCcsICdhc3NldHMvc3ByaXRlcy92aXJ1c19zcGlrZWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2aXJ1c19kaWFtb25kJywgJ2Fzc2V0cy9zcHJpdGVzL3ZpcnVzX2RpYW1vbmQucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc3BlY2ltZW5zID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuZm9jdXNQcm9ncmVzcyA9IDE7XG5cbiAgICAvLyBMYWIgYmVuY2ggYmFja2dyb3VuZFxuICAgIHRoaXMuYmVuY2hCZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsYWJfYmVuY2gnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gTWljcm9zY29wZSBiZXplbCByaW5nXG4gICAgdGhpcy5zY29wZVJpbmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbWljcm9zY29wZV9yaW5nJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgyKTtcblxuICAgIC8vIElsbHVtaW5hdGVkIGNpcmN1bGFyIG9wdGljYWwgd2VsbFxuICAgIHRoaXMubGVuc1dlbGxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuXG4gICAgLy8gTWFzayBmb3IgY2lyY3VsYXIgc3BlY2ltZW4gbGVuc1xuICAgIHRoaXMubWFza0dmeCA9IHRoaXMubWFrZS5ncmFwaGljcygpO1xuICAgIHRoaXMubGVuc01hc2sgPSB0aGlzLm1hc2tHZnguY3JlYXRlR2VvbWV0cnlNYXNrKCk7XG5cbiAgICAvLyBIb3N0IGNlbGwgJiBjeWNsZSB2aXN1YWwgY3VlcyBsYXllciAobWFza2VkIGluc2lkZSBsZW5zKVxuICAgIHRoaXMuY3ljbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICAgIHRoaXMuY3ljbGVHZnguc2V0TWFzayh0aGlzLmxlbnNNYXNrKTtcblxuICAgIC8vIExpdmUgc3BlY2ltZW4gc3ByaXRlcyBjb250YWluZXIgKG1hc2tlZCBpbnNpZGUgbGVucylcbiAgICB0aGlzLnNwZWNpbWVuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUpO1xuICAgIHRoaXMuc3BlY2ltZW5Db250YWluZXIuc2V0TWFzayh0aGlzLmxlbnNNYXNrKTtcblxuICAgIC8vIEFJIHNjYW4gc3dlZXAgbGluZSAobWFza2VkIGluc2lkZSBsZW5zKVxuICAgIHRoaXMuc2NhbkxpbmVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgIHRoaXMuc2NhbkxpbmVHZnguc2V0TWFzayh0aGlzLmxlbnNNYXNrKTtcblxuICAgIC8vIENyaXNwIG9wdGljYWwgcmV0aWNsZSArIG1hZ25pZmljYXRpb24gcmluZ3NcbiAgICB0aGlzLnJldGljbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDcpO1xuXG4gICAgLy8gRHJhZy1hbmQtZHJvcCBnbG93aW5nIGhhbG9cbiAgICB0aGlzLmRyb3BIaWdobGlnaHRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuXG4gICAgLy8gTGF5b3V0IG9uY2Ugbm93IGFuZCBvbiBldmVyeSByZXNpemVcbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5ib3VuZFJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplKTtcblxuICAgIC8vIFdpcmUgQ2xpbmljRW5naW5lIGV2ZW50c1xuICAgIHRoaXMuYm91bmRQYXRpZW50TG9hZGVkID0gKHBhdGllbnQ6IFBhdGllbnRSZWNvcmQgfCBudWxsKSA9PiB7XG4gICAgICB0aGlzLmxvYWRTcGVjaW1lbihwYXRpZW50KTtcbiAgICB9O1xuICAgIHRoaXMuYm91bmRUcmVhdG1lbnRWZnggPSAodmZ4VHlwZTogc3RyaW5nLCBwYXRpZW50OiBQYXRpZW50UmVjb3JkKSA9PiB7XG4gICAgICB0aGlzLnBsYXlUcmVhdG1lbnRWZngodmZ4VHlwZSwgcGF0aWVudCk7XG4gICAgfTtcblxuICAgIGlmICh0aGlzLmVuZ2luZSkge1xuICAgICAgdGhpcy5lbmdpbmUub24oJ3BhdGllbnRMb2FkZWQnLCB0aGlzLmJvdW5kUGF0aWVudExvYWRlZCk7XG4gICAgICB0aGlzLmVuZ2luZS5vbigndHJlYXRtZW50VmZ4JywgdGhpcy5ib3VuZFRyZWF0bWVudFZmeCk7XG4gICAgICBpZiAodGhpcy5lbmdpbmUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMucG9wdWxhdGVUaXRsZURlbW8oKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubG9hZFNwZWNpbWVuKHRoaXMuZW5naW5lLmdldEFjdGl2ZVBhdGllbnQoKSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucG9wdWxhdGVUaXRsZURlbW8oKTtcbiAgICB9XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJvdW5kUmVzaXplKSB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZSk7XG4gICAgICBpZiAodGhpcy5lbmdpbmUpIHtcbiAgICAgICAgaWYgKHRoaXMuYm91bmRQYXRpZW50TG9hZGVkKSB0aGlzLmVuZ2luZS5vZmYoJ3BhdGllbnRMb2FkZWQnLCB0aGlzLmJvdW5kUGF0aWVudExvYWRlZCk7XG4gICAgICAgIGlmICh0aGlzLmJvdW5kVHJlYXRtZW50VmZ4KSB0aGlzLmVuZ2luZS5vZmYoJ3RyZWF0bWVudFZmeCcsIHRoaXMuYm91bmRUcmVhdG1lbnRWZngpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHcgKiAwLjU7XG4gICAgLy8gU2xpZ2h0IGRvd253YXJkIG9mZnNldCB0byBjbGVhciB0b3AgdGVsZW1ldHJ5IGJhclxuICAgIGNvbnN0IGN5ID0gaCAqIDAuNTI7XG4gICAgdGhpcy5zY29wZVggPSBjeDtcbiAgICB0aGlzLnNjb3BlWSA9IGN5O1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBwcm9wb3J0aW9uYWxseVxuICAgIGNvbnN0IGJnVGV4ID0gdGhpcy50ZXh0dXJlcy5nZXQoJ2xhYl9iZW5jaCcpLmdldFNvdXJjZUltYWdlKCk7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAoYmdUZXgud2lkdGggfHwgMjA0OCksIGggLyAoYmdUZXguaGVpZ2h0IHx8IDEwMjQpKTtcbiAgICB0aGlzLmJlbmNoQmcuc2V0UG9zaXRpb24oY3gsIGggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gRml0IG1pY3Jvc2NvcGUgcmluZyBjbGVhbmx5IGJldHdlZW4gbGVmdC9yaWdodCBwYW5lbHNcbiAgICBjb25zdCBzaWRlQWxsb3dhbmNlID0gdyA8IDk2MCA/IDQ1MCA6IDYxMDtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMDAsIHcgLSBzaWRlQWxsb3dhbmNlKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxOTAsIGggLSAxNDApO1xuICAgIGNvbnN0IHJpbmdEaWFtZXRlciA9IE1hdGgubWluKGF2YWlsVywgYXZhaWxILCA0NDApO1xuICAgIGNvbnN0IHJpbmdTY2FsZSA9IHJpbmdEaWFtZXRlciAvIDUxMjtcblxuICAgIHRoaXMuc2NvcGVSaW5nLnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0U2NhbGUocmluZ1NjYWxlKTtcbiAgICAvLyBJbm5lciBkYXJrIHdlbGwgb2YgbWljcm9zY29wZV9yaW5nLnBuZyBpcyB+MzE1LzUxMiBvZiBkaWFtZXRlclxuICAgIHRoaXMuc2NvcGVSYWRpdXMgPSAocmluZ0RpYW1ldGVyICogMC42MSkgKiAwLjU7XG5cbiAgICB0aGlzLnNwZWNpbWVuQ29udGFpbmVyLnNldFBvc2l0aW9uKGN4LCBjeSk7XG5cbiAgICAvLyBVcGRhdGUgY2lyY3VsYXIgZ2VvbWV0cnkgbWFza1xuICAgIHRoaXMubWFza0dmeC5jbGVhcigpO1xuICAgIHRoaXMubWFza0dmeC5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgIHRoaXMubWFza0dmeC5maWxsQ2lyY2xlKGN4LCBjeSwgdGhpcy5zY29wZVJhZGl1cyAtIDIpO1xuXG4gICAgdGhpcy5kcmF3TGVuc0FuZFJldGljbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xlbnNBbmRSZXRpY2xlKCk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdGhpcy5zY29wZVg7XG4gICAgY29uc3QgY3kgPSB0aGlzLnNjb3BlWTtcbiAgICBjb25zdCByID0gdGhpcy5zY29wZVJhZGl1cztcblxuICAgIC8vIE9wdGljYWwgd2VsbCBncmFkaWVudCBsb29rXG4gICAgY29uc3QgYWNjZW50ID0gdGhpcy5jdXJyZW50UGF0aWVudCA/IHRoaXMuY3VycmVudFBhdGllbnQucGF0aG9nZW4uYWNjZW50Q29sb3IgOiAweDM4ZThmNTtcbiAgICB0aGlzLmxlbnNXZWxsR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5sZW5zV2VsbEdmeC5maWxsU3R5bGUoMHgwNDEzMWMsIDEpO1xuICAgIHRoaXMubGVuc1dlbGxHZnguZmlsbENpcmNsZShjeCwgY3ksIHIpO1xuICAgIHRoaXMubGVuc1dlbGxHZnguZmlsbFN0eWxlKGFjY2VudCwgMC4wOCk7XG4gICAgdGhpcy5sZW5zV2VsbEdmeC5maWxsQ2lyY2xlKGN4LCBjeSwgciAqIDAuODgpO1xuICAgIHRoaXMubGVuc1dlbGxHZnguZmlsbFN0eWxlKGFjY2VudCwgMC4wNik7XG4gICAgdGhpcy5sZW5zV2VsbEdmeC5maWxsQ2lyY2xlKGN4LCBjeSwgciAqIDAuNTUpO1xuXG4gICAgLy8gUmV0aWNsZSBjcm9zc2hhaXJzICYgY2FsaWJyYXRpb24gcmluZ3NcbiAgICB0aGlzLnJldGljbGVHZnguY2xlYXIoKTtcbiAgICB0aGlzLnJldGljbGVHZngubGluZVN0eWxlKDEuNSwgMHgzOGU4ZjUsIDAuMjgpO1xuICAgIHRoaXMucmV0aWNsZUdmeC5zdHJva2VDaXJjbGUoY3gsIGN5LCByIC0gMik7XG4gICAgdGhpcy5yZXRpY2xlR2Z4LmxpbmVTdHlsZSgxLCAweDM4ZThmNSwgMC4xNik7XG4gICAgdGhpcy5yZXRpY2xlR2Z4LnN0cm9rZUNpcmNsZShjeCwgY3ksIHIgKiAwLjYyKTtcbiAgICB0aGlzLnJldGljbGVHZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciAqIDAuMjgpO1xuXG4gICAgLy8gQ3Jvc3NoYWlyIGxpbmVzIHdpdGggb3BlbiBjZW50ZXJcbiAgICB0aGlzLnJldGljbGVHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5yZXRpY2xlR2Z4Lm1vdmVUbyhjeCAtIHIgKyA4LCBjeSk7XG4gICAgdGhpcy5yZXRpY2xlR2Z4LmxpbmVUbyhjeCAtIDE0LCBjeSk7XG4gICAgdGhpcy5yZXRpY2xlR2Z4Lm1vdmVUbyhjeCArIDE0LCBjeSk7XG4gICAgdGhpcy5yZXRpY2xlR2Z4LmxpbmVUbyhjeCArIHIgLSA4LCBjeSk7XG4gICAgdGhpcy5yZXRpY2xlR2Z4Lm1vdmVUbyhjeCwgY3kgLSByICsgOCk7XG4gICAgdGhpcy5yZXRpY2xlR2Z4LmxpbmVUbyhjeCwgY3kgLSAxNCk7XG4gICAgdGhpcy5yZXRpY2xlR2Z4Lm1vdmVUbyhjeCwgY3kgKyAxNCk7XG4gICAgdGhpcy5yZXRpY2xlR2Z4LmxpbmVUbyhjeCwgY3kgKyByIC0gOCk7XG4gICAgdGhpcy5yZXRpY2xlR2Z4LnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJTcGVjaW1lbnMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BlY2ltZW5zKSB7XG4gICAgICBzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuc3BlY2ltZW5zID0gW107XG4gICAgdGhpcy5jeWNsZUdmeC5jbGVhcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3B1bGF0ZVRpdGxlRGVtbygpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyU3BlY2ltZW5zKCk7XG4gICAgdGhpcy5jdXJyZW50UGF0aWVudCA9IG51bGw7XG4gICAgY29uc3Qga2V5cyA9IFsnYmFjdGVyaWFfcm9kJywgJ3ZpcnVzX3BoYWdlJywgJ2JhY3RlcmlhX2NvY2N1cycsICd2aXJ1c19zcGlrZWQnLCAndmlydXNfZGlhbW9uZCddO1xuICAgIGNvbnN0IHIgPSB0aGlzLnNjb3BlUmFkaXVzICogMC41NTtcbiAgICBrZXlzLmZvckVhY2goKGtleSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBhbmcgPSAoaWR4IC8ga2V5cy5sZW5ndGgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBieCA9IE1hdGguY29zKGFuZykgKiByICogMC43MjtcbiAgICAgIGNvbnN0IGJ5ID0gTWF0aC5zaW4oYW5nKSAqIHIgKiAwLjcyO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoYngsIGJ5LCBrZXkpLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3Qgc2NhbGUgPSAodGhpcy5zY29wZVJhZGl1cyAvIDE1NSkgKiAwLjM0O1xuICAgICAgc3ByaXRlLnNldFNjYWxlKHNjYWxlKTtcbiAgICAgIHRoaXMuc3BlY2ltZW5Db250YWluZXIuYWRkKHNwcml0ZSk7XG4gICAgICB0aGlzLnNwZWNpbWVucy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBiYXNlWDogYngsXG4gICAgICAgIGJhc2VZOiBieSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE2LFxuICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTYsXG4gICAgICAgIHJvdFNwZWVkOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ1LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBiYXNlU2NhbGU6IHNjYWxlLFxuICAgICAgfSk7XG4gICAgfSk7XG4gICAgdGhpcy5kcmF3TGVuc0FuZFJldGljbGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkU3BlY2ltZW4ocGF0aWVudDogUGF0aWVudFJlY29yZCB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyU3BlY2ltZW5zKCk7XG4gICAgdGhpcy5jdXJyZW50UGF0aWVudCA9IHBhdGllbnQ7XG4gICAgdGhpcy5mb2N1c1Byb2dyZXNzID0gMDtcbiAgICB0aGlzLnNjYW5BbmltID0gMDtcblxuICAgIGlmICghcGF0aWVudCkge1xuICAgICAgdGhpcy5kcmF3TGVuc0FuZFJldGljbGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBwID0gcGF0aWVudC5wYXRob2dlbjtcbiAgICBjb25zdCBjb3VudCA9IHAua2luZCA9PT0gJ2JhY3RlcmlhJyA/IDQgOiBwLmN5Y2xlID09PSAnbHl0aWMnID8gNiA6IDQ7XG4gICAgY29uc3Qgc2NhbGVGYWN0b3IgPSB0aGlzLnNjb3BlUmFkaXVzIC8gMTU1O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoaSAvIGNvdW50KSAqIE1hdGguUEkgKiAyICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40NTtcbiAgICAgIGNvbnN0IGRpc3QgPSBpID09PSAwID8gdGhpcy5zY29wZVJhZGl1cyAqIDAuMTQgOiB0aGlzLnNjb3BlUmFkaXVzICogKDAuMzggKyBNYXRoLnJhbmRvbSgpICogMC4yNSk7XG4gICAgICBjb25zdCBieCA9IE1hdGguY29zKGFuZykgKiBkaXN0O1xuICAgICAgY29uc3QgYnkgPSBNYXRoLnNpbihhbmcpICogZGlzdDtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKGJ4LCBieSwgcC5zcHJpdGVLZXkpLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3QgYmFzZVNjYWxlID1cbiAgICAgICAgc2NhbGVGYWN0b3IgKlxuICAgICAgICAoaSA9PT0gMCA/IDAuNDYgOiAwLjMgKyBNYXRoLnJhbmRvbSgpICogMC4xKSAqXG4gICAgICAgIChwLmtpbmQgPT09ICdiYWN0ZXJpYScgPyAxLjA1IDogMC45OCk7XG4gICAgICBzcHJpdGUuc2V0U2NhbGUoYmFzZVNjYWxlICogMC41KTtcbiAgICAgIHNwcml0ZS5zZXRBbHBoYSgwLjIpO1xuICAgICAgdGhpcy5zcGVjaW1lbkNvbnRhaW5lci5hZGQoc3ByaXRlKTtcblxuICAgICAgdGhpcy5zcGVjaW1lbnMucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgYmFzZVg6IGJ4LFxuICAgICAgICBiYXNlWTogYnksXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAocC5jeWNsZSA9PT0gJ2x5dGljJyA/IDI4IDogMTYpLFxuICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogKHAuY3ljbGUgPT09ICdseXRpYycgPyAyOCA6IDE2KSxcbiAgICAgICAgcm90U3BlZWQ6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIChwLmtpbmQgPT09ICdiYWN0ZXJpYScgPyAwLjM1IDogMC42NSksXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIGJhc2VTY2FsZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuZHJhd0xlbnNBbmRSZXRpY2xlKCk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlUcmVhdG1lbnRWZngodmZ4VHlwZTogc3RyaW5nLCBfcGF0aWVudDogUGF0aWVudFJlY29yZCk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdGhpcy5zY29wZVg7XG4gICAgY29uc3QgY3kgPSB0aGlzLnNjb3BlWTtcbiAgICBjb25zdCByID0gdGhpcy5zY29wZVJhZGl1cyAqIDAuNzI7XG5cbiAgICBpZiAodmZ4VHlwZSA9PT0gJ2N1cmVfYW50aWJpb3RpYycpIHtcbiAgICAgIHRoaXMuZmxhc2hDb2xvciA9IDB4MjJlNThiO1xuICAgICAgdGhpcy5mbGFzaEFscGhhID0gMC40MjtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgICAgICBjb25zdCBhbmcgPSAoaSAvIDE4KSAqIE1hdGguUEkgKiAyO1xuICAgICAgICBjb25zdCBzcGQgPSA0NSArIE1hdGgucmFuZG9tKCkgKiA3NTtcbiAgICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGQuY2lyY2xlKGN4LCBjeSwgNCArIE1hdGgucmFuZG9tKCkgKiA0LCAweDIyZTU4YiwgMC45NSkuc2V0RGVwdGgoOSk7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goeyBnZng6IGRvdCwgdng6IE1hdGguY29zKGFuZykgKiBzcGQsIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLCBsaWZlOiAwLCBtYXhMaWZlOiAwLjY1IH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodmZ4VHlwZSA9PT0gJ2N1cmVfdmFjY2luZScpIHtcbiAgICAgIHRoaXMuZmxhc2hDb2xvciA9IDB4MzhlOGY1O1xuICAgICAgdGhpcy5mbGFzaEFscGhhID0gMC40MjtcbiAgICAgIC8vIFktc2hhcGVkIGFudGlib2R5IHN3YXJtIG5ldXRyYWxpemluZyB2aXJhbCBzcGlrZXMhXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gKGkgLyAxNCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3Qgc3ggPSBjeCArIE1hdGguY29zKGFuZykgKiByO1xuICAgICAgICBjb25zdCBzeSA9IGN5ICsgTWF0aC5zaW4oYW5nKSAqIHI7XG4gICAgICAgIGNvbnN0IGFiID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChzeCwgc3ksICdZJywge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyMzOGU4ZjUnLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgICAgLnNldERlcHRoKDkpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICBnZng6IGFiLFxuICAgICAgICAgIHZ4OiAtTWF0aC5jb3MoYW5nKSAqIDk1LFxuICAgICAgICAgIHZ5OiAtTWF0aC5zaW4oYW5nKSAqIDk1LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC42OCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh2ZnhUeXBlID09PSAnY3VyZV9hbnRpdmlyYWwnKSB7XG4gICAgICB0aGlzLmZsYXNoQ29sb3IgPSAweGZiYmYyNDtcbiAgICAgIHRoaXMuZmxhc2hBbHBoYSA9IDAuMzY7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gKGkgLyAxNCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3Qgc3BkID0gNDAgKyBNYXRoLnJhbmRvbSgpICogNTU7XG4gICAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkLmNpcmNsZShjeCwgY3ksIDUsIDB4ZmJiZjI0LCAwLjkpLnNldERlcHRoKDkpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHsgZ2Z4OiBkb3QsIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLCB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCwgbGlmZTogMCwgbWF4TGlmZTogMC42IH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBGYWlsdXJlIC8gUmVzaXN0YW5jZSBzcGlrZSBjcmltc29uIGZsYXNoICsgY2FtZXJhIHNoYWtlXG4gICAgICB0aGlzLmZsYXNoQ29sb3IgPSAweGZmNGQ2ZDtcbiAgICAgIHRoaXMuZmxhc2hBbHBoYSA9IDAuNTI7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA2KTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgICBjb25zdCBhbmcgPSAoaSAvIDEyKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZC5jaXJjbGUoY3gsIGN5LCA0LCAweGZmNGQ2ZCwgMC45KS5zZXREZXB0aCg5KTtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgZ2Z4OiBkb3QsXG4gICAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiA4MCxcbiAgICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIDgwLFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC40NSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIERyaXZlIGRldGVybWluaXN0aWMgY2xpbmljIHNpbXVsYXRpb25cbiAgICBpZiAodGhpcy5lbmdpbmUpIHtcbiAgICAgIHRoaXMuZW5naW5lLnN0ZXAoZHQpO1xuICAgIH1cblxuICAgIC8vIEZvY3VzIHpvb20taW4gYW5pbWF0aW9uIG9uIG5ldyBzbGlkZVxuICAgIGlmICh0aGlzLmZvY3VzUHJvZ3Jlc3MgPCAxKSB7XG4gICAgICB0aGlzLmZvY3VzUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB0aGlzLmZvY3VzUHJvZ3Jlc3MgKyBkdCAqIDMuMik7XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZSBzcGVjaW1lbnMgb3JnYW5pY2FsbHkgaW5zaWRlIGNpcmN1bGFyIGxlbnNcbiAgICBjb25zdCBtYXhEcmlmdCA9IHRoaXMuc2NvcGVSYWRpdXMgKiAwLjcyO1xuICAgIGNvbnN0IGlzTHl0aWMgPSB0aGlzLmN1cnJlbnRQYXRpZW50Py5wYXRob2dlbi5jeWNsZSA9PT0gJ2x5dGljJztcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGVjaW1lbnMpIHtcbiAgICAgIHMuYmFzZVggKz0gcy52eCAqIGR0O1xuICAgICAgcy5iYXNlWSArPSBzLnZ5ICogZHQ7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChzLmJhc2VYLCBzLmJhc2VZKTtcbiAgICAgIGlmIChkaXN0ID4gbWF4RHJpZnQpIHtcbiAgICAgICAgY29uc3QgbnggPSBzLmJhc2VYIC8gZGlzdDtcbiAgICAgICAgY29uc3QgbnkgPSBzLmJhc2VZIC8gZGlzdDtcbiAgICAgICAgcy5iYXNlWCA9IG54ICogbWF4RHJpZnQ7XG4gICAgICAgIHMuYmFzZVkgPSBueSAqIG1heERyaWZ0O1xuICAgICAgICBzLnZ4ID0gLXMudnggKiAwLjk7XG4gICAgICAgIHMudnkgPSAtcy52eSAqIDAuOTtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgd29iYmxlWCA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMyArIHMucGhhc2UpICogNDtcbiAgICAgIGNvbnN0IHdvYmJsZVkgPSBNYXRoLmNvcyh0aGlzLmVsYXBzZWQgKiAxLjkgKyBzLnBoYXNlKSAqIDQ7XG4gICAgICBzLnNwcml0ZS5zZXRQb3NpdGlvbihzLmJhc2VYICsgd29iYmxlWCwgcy5iYXNlWSArIHdvYmJsZVkpO1xuICAgICAgcy5zcHJpdGUucm90YXRpb24gKz0gcy5yb3RTcGVlZCAqIGR0O1xuXG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAoaXNMeXRpYyA/IDYuNSA6IDMuMCkgKyBzLnBoYXNlKSAqIDAuMDU1O1xuICAgICAgY29uc3QgZWFzZWRGb2N1cyA9IDAuNjUgKyAwLjM1ICogdGhpcy5mb2N1c1Byb2dyZXNzO1xuICAgICAgcy5zcHJpdGUuc2V0U2NhbGUocy5iYXNlU2NhbGUgKiBwdWxzZSAqIGVhc2VkRm9jdXMpO1xuICAgICAgcy5zcHJpdGUuc2V0QWxwaGEoMC4yNSArIDAuNzUgKiB0aGlzLmZvY3VzUHJvZ3Jlc3MpO1xuICAgIH1cblxuICAgIC8vIERyYXcgbGl2ZSB2aXJhbCBjeWNsZSBjdWVzIChMeXRpYyBob3N0IGNlbGwgYnVyc3QgdnMgTHlzb2dlbmljIGRvcm1hbnQgcmluZykgb3IgYmFjdGVyaWFsIHdhbGwgYXVyYVxuICAgIHRoaXMuY3ljbGVHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5jdXJyZW50UGF0aWVudCkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuY3VycmVudFBhdGllbnQucGF0aG9nZW47XG4gICAgICBjb25zdCBjeCA9IHRoaXMuc2NvcGVYO1xuICAgICAgY29uc3QgY3kgPSB0aGlzLnNjb3BlWTtcbiAgICAgIGlmIChwLmtpbmQgPT09ICd2aXJ1cycgJiYgcC5jeWNsZSA9PT0gJ2x5dGljJykge1xuICAgICAgICAvLyBQdWxzaW5nIGhvc3QgbWVtYnJhbmUgYnVyc3Rpbmcgd2l0aCBhY3RpdmUgdmlyYWwgcmVwbGljYXRpb24hXG4gICAgICAgIGNvbnN0IGJ1cnN0ID0gKHRoaXMuZWxhcHNlZCAqIDAuNzUpICUgMTtcbiAgICAgICAgY29uc3QgaHIgPSB0aGlzLnNjb3BlUmFkaXVzICogKDAuMjggKyBidXJzdCAqIDAuNDUpO1xuICAgICAgICB0aGlzLmN5Y2xlR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmY0ZDZkLCAoMSAtIGJ1cnN0KSAqIDAuNzUpO1xuICAgICAgICB0aGlzLmN5Y2xlR2Z4LnN0cm9rZUNpcmNsZShjeCwgY3ksIGhyKTtcbiAgICAgICAgdGhpcy5jeWNsZUdmeC5saW5lU3R5bGUoMS41LCAweGZiYmYyNCwgKDEgLSBidXJzdCkgKiAwLjUpO1xuICAgICAgICB0aGlzLmN5Y2xlR2Z4LnN0cm9rZUNpcmNsZShjeCwgY3ksIGhyICogMC43Mik7XG4gICAgICB9IGVsc2UgaWYgKHAua2luZCA9PT0gJ3ZpcnVzJyAmJiBwLmN5Y2xlID09PSAnbHlzb2dlbmljJykge1xuICAgICAgICAvLyBDYWxtIGhvc3QgY2VsbCB3aXRoIGludGVncmF0ZWQgZG9ybWFudCB2aXJhbCBETkEgcmluZ1xuICAgICAgICBjb25zdCBociA9IHRoaXMuc2NvcGVSYWRpdXMgKiAwLjU2O1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNTUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjIpICogMC4xNTtcbiAgICAgICAgdGhpcy5jeWNsZUdmeC5saW5lU3R5bGUoMiwgMHhhODU1ZjcsIDAuMzUpO1xuICAgICAgICB0aGlzLmN5Y2xlR2Z4LnN0cm9rZUNpcmNsZShjeCwgY3ksIGhyKTtcbiAgICAgICAgdGhpcy5jeWNsZUdmeC5saW5lU3R5bGUoMywgMHhmMDQ4YjgsIHB1bHNlKTtcbiAgICAgICAgdGhpcy5jeWNsZUdmeC5zdHJva2VDaXJjbGUoY3gsIGN5LCBociAqIDAuMzYpO1xuICAgICAgfSBlbHNlIGlmIChwLmtpbmQgPT09ICdiYWN0ZXJpYScpIHtcbiAgICAgICAgLy8gU29mdCBlbWVyYWxkIGJpby1sdW1pbmVzY2VuY2UgaGFsb1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuMTIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjUpICogMC4wNTtcbiAgICAgICAgdGhpcy5jeWNsZUdmeC5maWxsU3R5bGUoMHgyMmU1OGIsIHB1bHNlKTtcbiAgICAgICAgdGhpcy5jeWNsZUdmeC5maWxsQ2lyY2xlKGN4LCBjeSwgdGhpcy5zY29wZVJhZGl1cyAqIDAuNjgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFJIFNhbXBsZSBTY2FubmVyIHN3ZWVwIGxpbmVcbiAgICB0aGlzLnNjYW5MaW5lR2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuY3VycmVudFBhdGllbnQgJiYgdGhpcy5lbmdpbmUgJiYgdGhpcy5lbmdpbmUudXBncmFkZXMuc2Nhbm5lciA+IDApIHtcbiAgICAgIHRoaXMuc2NhbkFuaW0gPSAodGhpcy5zY2FuQW5pbSArIGR0ICogMC43NSkgJSAxO1xuICAgICAgY29uc3QgeSA9IHRoaXMuc2NvcGVZIC0gdGhpcy5zY29wZVJhZGl1cyArIHRoaXMuc2NhbkFuaW0gKiB0aGlzLnNjb3BlUmFkaXVzICogMjtcbiAgICAgIHRoaXMuc2NhbkxpbmVHZngubGluZVN0eWxlKDIsIDB4MzhlOGY1LCAwLjU1KTtcbiAgICAgIHRoaXMuc2NhbkxpbmVHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLnNjYW5MaW5lR2Z4Lm1vdmVUbyh0aGlzLnNjb3BlWCAtIHRoaXMuc2NvcGVSYWRpdXMsIHkpO1xuICAgICAgdGhpcy5zY2FuTGluZUdmeC5saW5lVG8odGhpcy5zY29wZVggKyB0aGlzLnNjb3BlUmFkaXVzLCB5KTtcbiAgICAgIHRoaXMuc2NhbkxpbmVHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIERyb3AgaGlnaGxpZ2h0ICsgdHJlYXRtZW50IGZsYXNoXG4gICAgdGhpcy5kcm9wSGlnaGxpZ2h0R2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuZHJvcEhvdmVyKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNjUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxMCkgKiAwLjI1O1xuICAgICAgdGhpcy5kcm9wSGlnaGxpZ2h0R2Z4LmxpbmVTdHlsZSg1LCAweDM4ZThmNSwgcHVsc2UpO1xuICAgICAgdGhpcy5kcm9wSGlnaGxpZ2h0R2Z4LnN0cm9rZUNpcmNsZSh0aGlzLnNjb3BlWCwgdGhpcy5zY29wZVksIHRoaXMuc2NvcGVSYWRpdXMgKyAxMCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmZsYXNoQWxwaGEgPiAwLjAxKSB7XG4gICAgICB0aGlzLmRyb3BIaWdobGlnaHRHZnguZmlsbFN0eWxlKHRoaXMuZmxhc2hDb2xvciwgdGhpcy5mbGFzaEFscGhhKTtcbiAgICAgIHRoaXMuZHJvcEhpZ2hsaWdodEdmeC5maWxsQ2lyY2xlKHRoaXMuc2NvcGVYLCB0aGlzLnNjb3BlWSwgdGhpcy5zY29wZVJhZGl1cyk7XG4gICAgICB0aGlzLmZsYXNoQWxwaGEgPSBNYXRoLm1heCgwLCB0aGlzLmZsYXNoQWxwaGEgLSBkdCAqIDEuNDUpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0cmVhdG1lbnQgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwdCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcHQubGlmZSArPSBkdDtcbiAgICAgIGlmIChwdC5saWZlID49IHB0Lm1heExpZmUpIHtcbiAgICAgICAgcHQuZ2Z4LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcHQuZ2Z4LnggKz0gcHQudnggKiBkdDtcbiAgICAgICAgcHQuZ2Z4LnkgKz0gcHQudnkgKiBkdDtcbiAgICAgICAgcHQuZ2Z4LnNldEFscGhhKDEgLSBwdC5saWZlIC8gcHQubWF4TGlmZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgQ2xpbmljQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENsaW5pY0VuZ2luZSB9IGZyb20gJy4vQ2xpbmljRW5naW5lJztcbmltcG9ydCB7IE1pY3Jvc2NvcGVTY2VuZSB9IGZyb20gJy4vTWljcm9zY29wZVNjZW5lJztcbmltcG9ydCB7IFVQR1JBREVfREVGUyB9IGZyb20gJy4vcGF0aG9nZW5zJztcbmltcG9ydCB7IENsaW5pY0V2ZW50RmVlZGJhY2ssIEdhbWVTdGF0ZVNuYXBzaG90LCBQYXRpZW50UmVjb3JkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBVSU1hbmFnZXIge1xuICBwcml2YXRlIGVuZ2luZTogQ2xpbmljRW5naW5lO1xuICBwcml2YXRlIGF1ZGlvOiBDbGluaWNBdWRpbztcbiAgcHJpdmF0ZSBzY2VuZTogTWljcm9zY29wZVNjZW5lO1xuXG4gIHByaXZhdGUgaHVkU2hpZnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNoaWZ0JykhO1xuICBwcml2YXRlIGh1ZFNoaWZ0UHJvZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2hpZnQtcHJvZycpITtcbiAgcHJpdmF0ZSBodWRGdW5kcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZnVuZHMnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGh1ZFJlcFZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcmVwLXZhbCcpITtcbiAgcHJpdmF0ZSBodWRSZXBCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJlcC1iYXInKSE7XG4gIHByaXZhdGUgaHVkUmVzVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yZXMtdmFsJykhO1xuICBwcml2YXRlIGh1ZFJlc0JhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcmVzLWJhcicpITtcbiAgcHJpdmF0ZSBodWRRdWV1ZUNvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1xdWV1ZS1jb3VudCcpITtcbiAgcHJpdmF0ZSBodWRDb21ibyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY29tYm8nKSE7XG5cbiAgcHJpdmF0ZSBhdWRpdEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhdWRpdC1iYW5uZXInKSE7XG4gIHByaXZhdGUgYXVkaXREZXRhaWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXVkaXQtZGV0YWlsJykhO1xuICBwcml2YXRlIHRyaWFnZUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJpYWdlLWxpc3QnKSE7XG4gIHByaXZhdGUgcXVldWVIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3F1ZXVlLWhpbnQnKSE7XG4gIHByaXZhdGUgc2NvcGVTdGF0dXNUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Njb3BlLXN0YXR1cy10ZXh0JykhO1xuICBwcml2YXRlIGFpU2Nhbm5lclBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWktc2Nhbm5lci1waWxsJykhO1xuICBwcml2YXRlIGZlZWRiYWNrVG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stdG9hc3QnKSE7XG5cbiAgcHJpdmF0ZSBzdG9ja0FiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0b2NrLWFiJykhO1xuICBwcml2YXRlIHN0b2NrVmEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RvY2stdmEnKSE7XG4gIHByaXZhdGUgc3RvY2tWYiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdG9jay12YicpITtcbiAgcHJpdmF0ZSBidG5UeEFiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R4LWFudGliaW90aWMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UeFZhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R4LXZhY2NpbmUtYScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blR4VmIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHgtdmFjY2luZS1iJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVHhBdiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0eC1hbnRpdmlyYWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGJ0blJlc3RvY2tBYiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdG9jay1hYicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNlbnRyaWZ1Z2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNlbnRyaWZ1Z2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBjZW50cmlmdWdlTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2VudHJpZnVnZS1sYWJlbCcpITtcbiAgcHJpdmF0ZSBjZW50cmlmdWdlU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NlbnRyaWZ1Z2Utc3ViJykhO1xuICBwcml2YXRlIGNlbnRyaWZ1Z2VCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2VudHJpZnVnZS1iYXInKSE7XG5cbiAgcHJpdmF0ZSBidG5VcGdyYWRlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdXBncmFkZXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBzaGlmdE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hpZnQtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB1cGdyYWRlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZ2FtZW92ZXJPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW92ZXJsYXknKSE7XG5cbiAgcHJpdmF0ZSBkcmFnR2hvc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhZy1zbGlkZS1naG9zdCcpITtcbiAgcHJpdmF0ZSBkcmFnZ2luZ1BhdGllbnRJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgZHJhZ01vdmVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSB0b2FzdFRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RRdWV1ZVNpZ25hdHVyZSA9ICcnO1xuXG4gIGNvbnN0cnVjdG9yKGVuZ2luZTogQ2xpbmljRW5naW5lLCBhdWRpbzogQ2xpbmljQXVkaW8sIHNjZW5lOiBNaWNyb3Njb3BlU2NlbmUpIHtcbiAgICB0aGlzLmVuZ2luZSA9IGVuZ2luZTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuXG4gICAgLy8gRGV2aWNlLWF3YXJlIGNvcHlcbiAgICBpZiAod2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICAgICAgdGhpcy5xdWV1ZUhpbnQudGV4dENvbnRlbnQgPSAnVGFwIG9yIGRyYWcgYSBzbGlkZSB0byBpbnNwZWN0IHVuZGVyIG1pY3Jvc2NvcGUnO1xuICAgIH1cblxuICAgIHRoaXMuYmluZENvbnRyb2xzKCk7XG4gICAgdGhpcy5iaW5kRW5naW5lRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXJTdGF0ZSh0aGlzLmVuZ2luZS5nZXRTbmFwc2hvdCgpLCB0aGlzLmVuZ2luZS5wYXRpZW50cyk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRDb250cm9scygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSE7XG4gICAgc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuZW5naW5lLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gQWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aXRsZSBiYWNrZHJvcCB0byBzdGFydCBpbW1lZGlhdGVseVxuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuZW5naW5lLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLmVuZ2luZS5zdGFydE5ld0dhbWUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1zaGlmdCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW5naW5lLnN0YXJ0TmV4dFNoaWZ0KCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVuZ2luZS5zdGFydE5ld0dhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHhBYi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW5naW5lLnByZXNjcmliZSgnYW50aWJpb3RpYycpKTtcbiAgICB0aGlzLmJ0blR4VmEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVuZ2luZS5wcmVzY3JpYmUoJ3ZhY2NpbmVfYScpKTtcbiAgICB0aGlzLmJ0blR4VmIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVuZ2luZS5wcmVzY3JpYmUoJ3ZhY2NpbmVfYicpKTtcbiAgICB0aGlzLmJ0blR4QXYuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVuZ2luZS5wcmVzY3JpYmUoJ2FudGl2aXJhbCcpKTtcblxuICAgIHRoaXMuYnRuUmVzdG9ja0FiLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbmdpbmUucmVzdG9ja0FudGliaW90aWNzKCkpO1xuICAgIHRoaXMuYnRuQ2VudHJpZnVnZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW5naW5lLnN0YXJ0Q2VudHJpZnVnZSgpKTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ1NGWCBPbic7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blVwZ3JhZGVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuZW5naW5lLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZW5naW5lLnBhdXNlZCA9IHRydWU7XG4gICAgICB0aGlzLnJlbmRlclVwZ3JhZGVHcmlkKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkcmF3ZXItdXBncmFkZS1ncmlkJykhKTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkcmF3ZXItZnVuZHMnKSEudGV4dENvbnRlbnQgPSBgJCR7dGhpcy5lbmdpbmUuZnVuZHN9YDtcbiAgICAgIHRoaXMudXBncmFkZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS11cGdyYWRlcycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udWlDbGljaygpO1xuICAgICAgdGhpcy51cGdyYWRlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLmVuZ2luZS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLmVuZ2luZS5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5lbmdpbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmVuZ2luZS5zY3JlZW4gPT09ICdzaGlmdF9zdW1tYXJ5JyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmVuZ2luZS5zdGFydE5leHRTaGlmdCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5lbmdpbmUuc2NyZWVuID09PSAnZ2FtZW92ZXInICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuZW5naW5lLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5lbmdpbmUuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5lbmdpbmUucGF1c2VkKSByZXR1cm47XG4gICAgICBpZiAoZS5rZXkgPT09ICcxJykgdGhpcy5lbmdpbmUucHJlc2NyaWJlKCdhbnRpYmlvdGljJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzInKSB0aGlzLmVuZ2luZS5wcmVzY3JpYmUoJ3ZhY2NpbmVfYScpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICczJykgdGhpcy5lbmdpbmUucHJlc2NyaWJlKCd2YWNjaW5lX2InKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnNCcpIHRoaXMuZW5naW5lLnByZXNjcmliZSgnYW50aXZpcmFsJyk7XG4gICAgICBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAncicpIHRoaXMuZW5naW5lLnJlc3RvY2tBbnRpYmlvdGljcygpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ2MnKSB0aGlzLmVuZ2luZS5zdGFydENlbnRyaWZ1Z2UoKTtcbiAgICB9KTtcblxuICAgIC8vIEdsb2JhbCBwb2ludGVyIHRyYWNraW5nIGZvciBkcmFnLWFuZC1kcm9wIHNhbXBsZSBzbGlkZXNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuZHJhZ2dpbmdQYXRpZW50SWQgPT09IG51bGwpIHJldHVybjtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGUuY2xpZW50WCAtIHRoaXMuZHJhZ1N0YXJ0WCwgZS5jbGllbnRZIC0gdGhpcy5kcmFnU3RhcnRZKTtcbiAgICAgIGlmIChkaXN0ID4gOCkge1xuICAgICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuZHJhZ0dob3N0LnN0eWxlLmRpc3BsYXkgPSAnYmxvY2snO1xuICAgICAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS5sZWZ0ID0gYCR7ZS5jbGllbnRYfXB4YDtcbiAgICAgICAgdGhpcy5kcmFnR2hvc3Quc3R5bGUudG9wID0gYCR7ZS5jbGllbnRZfXB4YDtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXREcm9wSG92ZXIodGhpcy5zY2VuZS5pc1BvaW50T3ZlclN0YWdlKGUuY2xpZW50WCwgZS5jbGllbnRZKSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nUGF0aWVudElkID09PSBudWxsKSByZXR1cm47XG4gICAgICBjb25zdCBwaWQgPSB0aGlzLmRyYWdnaW5nUGF0aWVudElkO1xuICAgICAgY29uc3QgbW92ZWQgPSB0aGlzLmRyYWdNb3ZlZDtcbiAgICAgIHRoaXMuZHJhZ2dpbmdQYXRpZW50SWQgPSBudWxsO1xuICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICB0aGlzLnNjZW5lLnNldERyb3BIb3ZlcihmYWxzZSk7XG5cbiAgICAgIGlmICghbW92ZWQgfHwgdGhpcy5zY2VuZS5pc1BvaW50T3ZlclN0YWdlKGUuY2xpZW50WCwgZS5jbGllbnRZKSkge1xuICAgICAgICB0aGlzLmVuZ2luZS5zZWxlY3RQYXRpZW50KHBpZCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFbmdpbmVFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5lbmdpbmUub24oJ3N0YXRlQ2hhbmdlZCcsIChzbmFwLCBwYXRpZW50cykgPT4ge1xuICAgICAgdGhpcy5yZW5kZXJTdGF0ZShzbmFwLCBwYXRpZW50cyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVuZ2luZS5vbigncGF0aWVudExvYWRlZCcsIChwYXRpZW50KSA9PiB7XG4gICAgICBpZiAoIXBhdGllbnQpIHtcbiAgICAgICAgdGhpcy5zY29wZVN0YXR1c1RleHQudGV4dENvbnRlbnQgPSAnT1BUSUNBTCBTVEFHRSBcdTIwMjIgTE9BRCBBIFBBVElFTlQgU0xJREUnO1xuICAgICAgICB0aGlzLmFpU2Nhbm5lclBpbGwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBjeWNsZUhpbnQgPVxuICAgICAgICBwYXRpZW50LnBhdGhvZ2VuLmtpbmQgPT09ICd2aXJ1cydcbiAgICAgICAgICA/IHBhdGllbnQucGF0aG9nZW4uY3ljbGUgPT09ICdseXRpYydcbiAgICAgICAgICAgID8gJyBcdTIwMjIgQUNUSVZFIEJVUlNUJ1xuICAgICAgICAgICAgOiAnIFx1MjAyMiBET1JNQU5UIFJJTkcnXG4gICAgICAgICAgOiAnIFx1MjAyMiBDRUxMVUxBUiBTQU1QTEUnO1xuICAgICAgdGhpcy5zY29wZVN0YXR1c1RleHQudGV4dENvbnRlbnQgPSBgU0xJREU6ICR7cGF0aWVudC5uYW1lLnRvVXBwZXJDYXNlKCl9JHtjeWNsZUhpbnR9YDtcbiAgICAgIGlmICh0aGlzLmVuZ2luZS51cGdyYWRlcy5zY2FubmVyID09PSAwKSB7XG4gICAgICAgIHRoaXMuYWlTY2FubmVyUGlsbC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuZW5naW5lLnVwZ3JhZGVzLnNjYW5uZXIgPT09IDEpIHtcbiAgICAgICAgdGhpcy5haVNjYW5uZXJQaWxsLnRleHRDb250ZW50ID0gJ0FJIFNDQU5ORVI6IEFuYWx5emluZyBjZWxsdWxhciBtYXJrZXJzLi4uJztcbiAgICAgICAgdGhpcy5haVNjYW5uZXJQaWxsLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuZW5naW5lLm9uKCdzY2FubmVyUmVhZHknLCAocGF0aWVudCkgPT4ge1xuICAgICAgdGhpcy5haVNjYW5uZXJQaWxsLnRleHRDb250ZW50ID0gYEFJIFNDQU46ICR7cGF0aWVudC5wYXRob2dlbi5tYXJrZXJTdW1tYXJ5fWA7XG4gICAgICB0aGlzLmFpU2Nhbm5lclBpbGwuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbmdpbmUub24oJ2ZlZWRiYWNrJywgKGZiKSA9PiB7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjayhmYik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dGZWVkYmFjayhmYjogQ2xpbmljRXZlbnRGZWVkYmFjayk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tUb2FzdC50ZXh0Q29udGVudCA9IGZiLnRleHQ7XG4gICAgdGhpcy5mZWVkYmFja1RvYXN0LmNsYXNzTmFtZSA9IGB2aXNpYmxlICR7ZmIudG9uZX1gO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZW91dCAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZW91dCk7XG4gICAgfVxuICAgIHRoaXMudG9hc3RUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5mZWVkYmFja1RvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9LCAzNDAwKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3RhdGUoc25hcDogR2FtZVN0YXRlU25hcHNob3QsIHBhdGllbnRzOiBQYXRpZW50UmVjb3JkW10pOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFNoaWZ0LnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc2hpZnQpO1xuICAgIHRoaXMuaHVkU2hpZnRQcm9nLnRleHRDb250ZW50ID0gYCR7c25hcC5zaGlmdEN1cmVkfS8ke3NuYXAuc2hpZnRUYXJnZXR9YDtcbiAgICB0aGlzLmh1ZEZ1bmRzLnRleHRDb250ZW50ID0gYCQke3NuYXAuZnVuZHN9YDtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc2NvcmUpO1xuXG4gICAgdGhpcy5odWRSZXBWYWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLnJlcHV0YXRpb259JWA7XG4gICAgdGhpcy5odWRSZXBCYXIuc3R5bGUud2lkdGggPSBgJHtzbmFwLnJlcHV0YXRpb259JWA7XG4gICAgY29uc3QgcmVwQ29sb3IgPVxuICAgICAgc25hcC5yZXB1dGF0aW9uID4gNjAgPyAndmFyKC0tZW1lcmFsZCknIDogc25hcC5yZXB1dGF0aW9uID4gMzAgPyAndmFyKC0tYW1iZXIpJyA6ICd2YXIoLS1jcmltc29uKSc7XG4gICAgdGhpcy5odWRSZXBCYXIuc3R5bGUuYmFja2dyb3VuZCA9IHJlcENvbG9yO1xuICAgIHRoaXMuaHVkUmVwVmFsLnN0eWxlLmNvbG9yID0gcmVwQ29sb3I7XG5cbiAgICB0aGlzLmh1ZFJlc1ZhbC50ZXh0Q29udGVudCA9IGAke3NuYXAucmVzaXN0YW5jZX0lYDtcbiAgICB0aGlzLmh1ZFJlc0Jhci5zdHlsZS53aWR0aCA9IGAke3NuYXAucmVzaXN0YW5jZX0lYDtcbiAgICBjb25zdCByZXNDb2xvciA9XG4gICAgICBzbmFwLnJlc2lzdGFuY2UgPCA0MCA/ICd2YXIoLS1jeWFuKScgOiBzbmFwLnJlc2lzdGFuY2UgPCA3MCA/ICd2YXIoLS1hbWJlciknIDogJ3ZhcigtLWNyaW1zb24pJztcbiAgICB0aGlzLmh1ZFJlc1ZhbC5zdHlsZS5jb2xvciA9IHJlc0NvbG9yO1xuICAgIHRoaXMuaHVkUmVzQmFyLnN0eWxlLmJhY2tncm91bmQgPSByZXNDb2xvcjtcblxuICAgIHRoaXMuaHVkUXVldWVDb3VudC50ZXh0Q29udGVudCA9IGAke3NuYXAucXVldWVDb3VudH0gLyAke3NuYXAubWF4UXVldWV9YDtcbiAgICB0aGlzLmh1ZFF1ZXVlQ291bnQuY2xhc3NOYW1lID0gc25hcC5xdWV1ZUNvdW50ID49IDUgPyAncGFuZWwtYmFkZ2UgZGFuZ2VyJyA6ICdwYW5lbC1iYWRnZSc7XG4gICAgdGhpcy5odWRDb21iby50ZXh0Q29udGVudCA9IGBDb21ibyB4JHtNYXRoLm1heCgxLCBzbmFwLmNvbWJvKX1gO1xuXG4gICAgLy8gQXVkaXQgYmFubmVyXG4gICAgaWYgKHNuYXAuYXVkaXRBY3RpdmUpIHtcbiAgICAgIHRoaXMuYXVkaXRCYW5uZXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgICAgdGhpcy5hdWRpdERldGFpbC50ZXh0Q29udGVudCA9IGBDdXJlICR7c25hcC5hdWRpdENsZWFuTmVlZGVkfSBwYXRpZW50JHtcbiAgICAgICAgc25hcC5hdWRpdENsZWFuTmVlZGVkID09PSAxID8gJycgOiAncydcbiAgICAgIH0gY2xlYW5seSB0byBjbGVhciBhdWRpdCFgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGl0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9XG5cbiAgICAvLyBIaWdobGlnaHQgdXBncmFkZSBidXR0b24gaWYgcGxheWVyIGNhbiBhZmZvcmQgYW55IHVwZ3JhZGVcbiAgICBjb25zdCBjYW5BZmZvcmRVcGdyYWRlID0gVVBHUkFERV9ERUZTLnNvbWUoXG4gICAgICAodSkgPT4gc25hcC51cGdyYWRlc1t1LmlkXSA8IDIgJiYgc25hcC5mdW5kcyA+PSB1LmNvc3RzW3NuYXAudXBncmFkZXNbdS5pZF1dXG4gICAgKTtcbiAgICB0aGlzLmJ0blVwZ3JhZGVzLmNsYXNzTGlzdC50b2dnbGUoJ2hpZ2hsaWdodCcsIGNhbkFmZm9yZFVwZ3JhZGUpO1xuXG4gICAgLy8gU3RvY2tzICYgVHJlYXRtZW50IGJ1dHRvbnNcbiAgICBjb25zdCBoYXNTbGlkZSA9IHNuYXAuYWN0aXZlUGF0aWVudElkICE9PSBudWxsICYmIHNuYXAuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy5zdG9ja0FiLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc3RvY2tzLmFudGliaW90aWMpO1xuICAgIHRoaXMuc3RvY2tBYi5jbGFzc0xpc3QudG9nZ2xlKCdsb3cnLCBzbmFwLnN0b2Nrcy5hbnRpYmlvdGljIDw9IDEpO1xuICAgIHRoaXMuc3RvY2tWYS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnN0b2Nrcy52YWNjaW5lX2EpO1xuICAgIHRoaXMuc3RvY2tWYS5jbGFzc0xpc3QudG9nZ2xlKCdsb3cnLCBzbmFwLnN0b2Nrcy52YWNjaW5lX2EgPD0gMSk7XG4gICAgdGhpcy5zdG9ja1ZiLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc3RvY2tzLnZhY2NpbmVfYik7XG4gICAgdGhpcy5zdG9ja1ZiLmNsYXNzTGlzdC50b2dnbGUoJ2xvdycsIHNuYXAuc3RvY2tzLnZhY2NpbmVfYiA8PSAxKTtcblxuICAgIHRoaXMuYnRuVHhBYi5kaXNhYmxlZCA9ICFoYXNTbGlkZSB8fCBzbmFwLnN0b2Nrcy5hbnRpYmlvdGljIDw9IDA7XG4gICAgdGhpcy5idG5UeFZhLmRpc2FibGVkID0gIWhhc1NsaWRlIHx8IHNuYXAuc3RvY2tzLnZhY2NpbmVfYSA8PSAwO1xuICAgIHRoaXMuYnRuVHhWYi5kaXNhYmxlZCA9ICFoYXNTbGlkZSB8fCBzbmFwLnN0b2Nrcy52YWNjaW5lX2IgPD0gMDtcbiAgICB0aGlzLmJ0blR4QXYuZGlzYWJsZWQgPSAhaGFzU2xpZGU7XG5cbiAgICB0aGlzLmJ0blJlc3RvY2tBYi5kaXNhYmxlZCA9IHNuYXAuc2NyZWVuICE9PSAncGxheWluZycgfHwgc25hcC5mdW5kcyA8IDE1O1xuICAgIHRoaXMuYnRuQ2VudHJpZnVnZS5kaXNhYmxlZCA9IHNuYXAuc2NyZWVuICE9PSAncGxheWluZycgfHwgc25hcC5jZW50cmlmdWdlUnVubmluZztcblxuICAgIGNvbnN0IHlpZWxkQW10ID0gc25hcC51cGdyYWRlcy5jZW50cmlmdWdlID09PSAwID8gMiA6IHNuYXAudXBncmFkZXMuY2VudHJpZnVnZSA9PT0gMSA/IDMgOiA1O1xuICAgIHRoaXMuY2VudHJpZnVnZUxhYmVsLnRleHRDb250ZW50ID0gc25hcC5jZW50cmlmdWdlUnVubmluZyA/ICdTcGlubmluZy4uLicgOiAnU3BpbiBDZW50cmlmdWdlJztcbiAgICB0aGlzLmNlbnRyaWZ1Z2VTdWIudGV4dENvbnRlbnQgPSBgKyR7eWllbGRBbXR9IFx1MjVCMyAvICske3lpZWxkQW10fSBcdTI1QzdgO1xuICAgIHRoaXMuY2VudHJpZnVnZUJhci5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQoc25hcC5jZW50cmlmdWdlUHJvZ3Jlc3MgKiAxMDApfSVgO1xuXG4gICAgLy8gUmVuZGVyIHdhaXRpbmcgcm9vbSB0cmlhZ2UgY2FyZHMgZWZmaWNpZW50bHlcbiAgICB0aGlzLnJlbmRlclRyaWFnZVF1ZXVlKHBhdGllbnRzLCBzbmFwLmFjdGl2ZVBhdGllbnRJZCk7XG5cbiAgICAvLyBPdmVybGF5c1xuICAgIGNvbnN0IGh1ZFJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvb3QnKTtcbiAgICBpZiAoaHVkUm9vdCkge1xuICAgICAgaHVkUm9vdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgfVxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5zaGlmdE92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHNuYXAuc2NyZWVuID09PSAnc2hpZnRfc3VtbWFyeScpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBzbmFwLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyk7XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdzaGlmdF9zdW1tYXJ5Jykge1xuICAgICAgY29uc3QgYWNjID0gc25hcC50b3RhbEF0dGVtcHRzID4gMCA/IE1hdGgucm91bmQoKHNuYXAuY29ycmVjdEF0dGVtcHRzIC8gc25hcC50b3RhbEF0dGVtcHRzKSAqIDEwMCkgOiAxMDA7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hpZnQtaGVhZGluZycpIS50ZXh0Q29udGVudCA9IGBTaGlmdCAke3NuYXAuc2hpZnR9IENsZWFyZWQhYDtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tY3VyZWQnKSEudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zaGlmdEN1cmVkKTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tYWNjJykhLnRleHRDb250ZW50ID0gYCR7YWNjfSVgO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1mdW5kcycpIS50ZXh0Q29udGVudCA9IGAkJHtzbmFwLmZ1bmRzfWA7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLXJlcycpIS50ZXh0Q29udGVudCA9IGAke3NuYXAucmVzaXN0YW5jZX0lYDtcbiAgICAgIHRoaXMucmVuZGVyVXBncmFkZUdyaWQoZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NoaWZ0LXVwZ3JhZGUtZ3JpZCcpISk7XG4gICAgfVxuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICBjb25zdCBhY2MgPSBzbmFwLnRvdGFsQXR0ZW1wdHMgPiAwID8gTWF0aC5yb3VuZCgoc25hcC5jb3JyZWN0QXR0ZW1wdHMgLyBzbmFwLnRvdGFsQXR0ZW1wdHMpICogMTAwKSA6IDA7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tcmVhc29uJykhLnRleHRDb250ZW50ID0gc25hcC5nYW1lT3ZlclJlYXNvbiB8fCAnQ2xpbmljIFNodXRkb3duJztcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1kZXRhaWwnKSEudGV4dENvbnRlbnQgPSBzbmFwLmdhbWVPdmVyRGV0YWlsIHx8ICcnO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXNjb3JlJykhLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc2NvcmUpO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWJlc3QnKSEudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5iZXN0U2NvcmUpO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWN1cmVkJykhLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAudG90YWxDdXJlZCk7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tYWNjJykhLnRleHRDb250ZW50ID0gYCR7YWNjfSVgO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHJpYWdlUXVldWUocGF0aWVudHM6IFBhdGllbnRSZWNvcmRbXSwgYWN0aXZlSWQ6IG51bWJlciB8IG51bGwpOiB2b2lkIHtcbiAgICBjb25zdCBzaWcgPSBwYXRpZW50cy5tYXAoKHApID0+IGAke3AuaWR9OiR7cC5pZCA9PT0gYWN0aXZlSWQgPyAxIDogMH1gKS5qb2luKCd8Jyk7XG4gICAgaWYgKHNpZyAhPT0gdGhpcy5sYXN0UXVldWVTaWduYXR1cmUpIHtcbiAgICAgIHRoaXMubGFzdFF1ZXVlU2lnbmF0dXJlID0gc2lnO1xuICAgICAgdGhpcy50cmlhZ2VMaXN0LmlubmVySFRNTCA9ICcnO1xuXG4gICAgICBmb3IgKGNvbnN0IHAgb2YgcGF0aWVudHMpIHtcbiAgICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBjYXJkLmNsYXNzTmFtZSA9IGBwYXRpZW50LWNhcmQke3AuaWQgPT09IGFjdGl2ZUlkID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICAgICAgY2FyZC5kYXRhc2V0LnBpZCA9IFN0cmluZyhwLmlkKTtcblxuICAgICAgICBjb25zdCB0b3AgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgdG9wLmNsYXNzTmFtZSA9ICdwLXRvcCc7XG5cbiAgICAgICAgY29uc3QgbmFtZUVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIG5hbWVFbC5jbGFzc05hbWUgPSAncC1uYW1lJztcbiAgICAgICAgbmFtZUVsLnRleHRDb250ZW50ID0gcC5uYW1lO1xuXG4gICAgICAgIGNvbnN0IHNsaWRlQ2hpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBzbGlkZUNoaXAuY2xhc3NOYW1lID0gJ3NsaWRlLWNoaXAnO1xuICAgICAgICBzbGlkZUNoaXAudGV4dENvbnRlbnQgPSBwLmlkID09PSBhY3RpdmVJZCA/ICdPTiBTVEFHRScgOiAnU0xJREUgXHUyMTk3JztcblxuICAgICAgICB0b3AuYXBwZW5kQ2hpbGQobmFtZUVsKTtcbiAgICAgICAgdG9wLmFwcGVuZENoaWxkKHNsaWRlQ2hpcCk7XG5cbiAgICAgICAgY29uc3Qgc3ltV3JhcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBzeW1XcmFwLmNsYXNzTmFtZSA9ICdwLXN5bXB0b21zJztcbiAgICAgICAgZm9yIChjb25zdCBzeW0gb2YgcC5zeW1wdG9tcykge1xuICAgICAgICAgIGNvbnN0IHRhZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgICB0YWcuY2xhc3NOYW1lID0gJ3N5bXB0b20tdGFnJztcbiAgICAgICAgICB0YWcudGV4dENvbnRlbnQgPSBzeW07XG4gICAgICAgICAgc3ltV3JhcC5hcHBlbmRDaGlsZCh0YWcpO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgdHJhY2sgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgdHJhY2suY2xhc3NOYW1lID0gJ3BhdGllbmNlLXRyYWNrJztcbiAgICAgICAgY29uc3QgZmlsbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBmaWxsLmNsYXNzTmFtZSA9ICdwYXRpZW5jZS1maWxsJztcbiAgICAgICAgZmlsbC5pZCA9IGBwYmFyLSR7cC5pZH1gO1xuICAgICAgICB0cmFjay5hcHBlbmRDaGlsZChmaWxsKTtcblxuICAgICAgICBjYXJkLmFwcGVuZENoaWxkKHRvcCk7XG4gICAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoc3ltV3JhcCk7XG4gICAgICAgIGNhcmQuYXBwZW5kQ2hpbGQodHJhY2spO1xuXG4gICAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgICAgdGhpcy5kcmFnZ2luZ1BhdGllbnRJZCA9IHAuaWQ7XG4gICAgICAgICAgdGhpcy5kcmFnU3RhcnRYID0gZS5jbGllbnRYO1xuICAgICAgICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IGUuY2xpZW50WTtcbiAgICAgICAgICB0aGlzLmRyYWdNb3ZlZCA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuZHJhZ0dob3N0LnRleHRDb250ZW50ID0gYFNMSURFOiAke3AubmFtZX1gO1xuICAgICAgICB9KTtcblxuICAgICAgICB0aGlzLnRyaWFnZUxpc3QuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHNtb290aCBwYXRpZW5jZSBiYXJzIHdpdGhvdXQgcmVidWlsZGluZyBET01cbiAgICBmb3IgKGNvbnN0IHAgb2YgcGF0aWVudHMpIHtcbiAgICAgIGNvbnN0IGZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgcGJhci0ke3AuaWR9YCk7XG4gICAgICBpZiAoIWZpbGwpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAocC5wYXRpZW5jZSAvIHAubWF4UGF0aWVuY2UpICogMTAwKSk7XG4gICAgICBmaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgICAgZmlsbC5zdHlsZS5iYWNrZ3JvdW5kID1cbiAgICAgICAgcGN0ID4gNTAgPyAndmFyKC0tZW1lcmFsZCknIDogcGN0ID4gMjUgPyAndmFyKC0tYW1iZXIpJyA6ICd2YXIoLS1jcmltc29uKSc7XG4gICAgICBjb25zdCBjYXJkID0gZmlsbC5jbG9zZXN0KCcucGF0aWVudC1jYXJkJyk7XG4gICAgICBpZiAoY2FyZCkge1xuICAgICAgICBjYXJkLmNsYXNzTGlzdC50b2dnbGUoJ3VyZ2VudCcsIHBjdCA8PSAyNSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJVcGdyYWRlR3JpZChjb250YWluZXI6IEhUTUxFbGVtZW50KTogdm9pZCB7XG4gICAgY29udGFpbmVyLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgZGVmIG9mIFVQR1JBREVfREVGUykge1xuICAgICAgY29uc3QgbHYgPSB0aGlzLmVuZ2luZS51cGdyYWRlc1tkZWYuaWRdO1xuICAgICAgY29uc3QgbWF4ZWQgPSBsdiA+PSAyO1xuICAgICAgY29uc3QgY29zdCA9IG1heGVkID8gMCA6IGRlZi5jb3N0c1tsdl07XG5cbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ3VwZ3JhZGUtY2FyZCc7XG5cbiAgICAgIGNvbnN0IHRvcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY29uc3QgaDQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdoNCcpO1xuICAgICAgaDQudGV4dENvbnRlbnQgPSBkZWYudGl0bGU7XG4gICAgICBjb25zdCBsdkVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBsdkVsLmNsYXNzTmFtZSA9ICd1cGdyYWRlLWx2JztcbiAgICAgIGx2RWwudGV4dENvbnRlbnQgPSBtYXhlZCA/ICdMRVZFTCBNQVgnIDogYExFVkVMICR7bHZ9IC8gMmA7XG4gICAgICBjb25zdCBkZXNjID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgncCcpO1xuICAgICAgZGVzYy50ZXh0Q29udGVudCA9IGRlZi5kZXNjcmlwdGlvbnNbbHZdO1xuICAgICAgdG9wLmFwcGVuZENoaWxkKGg0KTtcbiAgICAgIHRvcC5hcHBlbmRDaGlsZChsdkVsKTtcbiAgICAgIHRvcC5hcHBlbmRDaGlsZChkZXNjKTtcblxuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2J1eS1idG4nO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IG1heGVkID8gJ0luc3RhbGxlZCcgOiBgVXBncmFkZSAoJCR7Y29zdH0pYDtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IG1heGVkIHx8IHRoaXMuZW5naW5lLmZ1bmRzIDwgY29zdDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuZW5naW5lLmJ1eVVwZ3JhZGUoZGVmLmlkKSkge1xuICAgICAgICAgIGNvbnN0IGRyYXdlckZ1bmRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyYXdlci1mdW5kcycpO1xuICAgICAgICAgIGlmIChkcmF3ZXJGdW5kcykgZHJhd2VyRnVuZHMudGV4dENvbnRlbnQgPSBgJCR7dGhpcy5lbmdpbmUuZnVuZHN9YDtcbiAgICAgICAgICB0aGlzLnJlbmRlclVwZ3JhZGVHcmlkKGNvbnRhaW5lcik7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICBjYXJkLmFwcGVuZENoaWxkKHRvcCk7XG4gICAgICBjYXJkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICBjb250YWluZXIuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNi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SyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixpQkFBTyxLQUFLLEVBQUU7QUFBQSxRQUNoQjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixlQUFPLFNBQVM7QUFDaEIsZUFBTyxVQUFVO0FBQUEsTUFDbkI7QUFBQSxNQUNBLFNBQVM7QUFDUCxlQUFPLFNBQVM7QUFDaEIsZUFBTyxVQUFVO0FBQUEsTUFDbkI7QUFBQSxNQUNBLFlBQVk7QUFDVixlQUFPLGFBQWE7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsY0FBYyxJQUFZO0FBQ3hCLGVBQU8sY0FBYyxFQUFFO0FBQUEsTUFDekI7QUFBQSxNQUNBLFVBQVUsSUFBbUI7QUFDM0IsZUFBTyxVQUFVLEVBQUU7QUFBQSxNQUNyQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
