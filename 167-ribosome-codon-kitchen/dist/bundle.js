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

  // ../tmp/pf-build-phaser-shim-hmhY4i/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-hmhY4i/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser6 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var STORAGE_KEY = "ribosome_codon_kitchen_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestShift: 1,
    totalProteins: 0
  };
  var memoryStore = /* @__PURE__ */ new Map();
  function readLocalFallback(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {
      const mem = memoryStore.get(key);
      if (mem) {
        try {
          return JSON.parse(mem);
        } catch {
          return fallback;
        }
      }
    }
    return fallback;
  }
  function writeLocalFallback(key, value) {
    const str = JSON.stringify(value);
    memoryStore.set(key, str);
    try {
      window.localStorage.setItem(key, str);
    } catch {
    }
  }
  async function loadSaveData() {
    try {
      const storage = window.pillowfort?.storage;
      let raw = null;
      if (storage) {
        raw = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } else {
        raw = readLocalFallback(STORAGE_KEY, null);
      }
      if (!raw || typeof raw !== "object") {
        return { ...DEFAULT_SAVE };
      }
      return {
        schemaVersion: DEFAULT_SAVE.schemaVersion,
        highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
        bestShift: Number.isFinite(raw.bestShift) ? Math.max(1, Number(raw.bestShift)) : 1,
        totalProteins: Number.isFinite(raw.totalProteins) ? Math.max(0, Number(raw.totalProteins)) : 0
      };
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  function persistSaveData(data) {
    const payload = {
      schemaVersion: DEFAULT_SAVE.schemaVersion,
      highScore: Math.max(0, Math.floor(data.highScore)),
      bestShift: Math.max(1, Math.floor(data.bestShift)),
      totalProteins: Math.max(0, Math.floor(data.totalProteins))
    };
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(STORAGE_KEY, payload).catch(() => {
      });
    } else {
      writeLocalFallback(STORAGE_KEY, payload);
    }
  }
  function registerAutoSave(getter) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [STORAGE_KEY]: getter() }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }
  function vibrateLight(ms = 14) {
    try {
      navigator.vibrate?.(ms);
    } catch {
    }
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 467499);
      const barBg = this.add.rectangle(width / 2, height / 2 + 24, 280, 18, 932681).setStrokeStyle(2, 3718648);
      const barFill = this.add.rectangle(width / 2 - 136, height / 2 + 24, 0, 12, 5431399).setOrigin(0, 0.5);
      const label = this.add.text(width / 2, height / 2 - 12, "Warming up Ribosome...", {
        fontFamily: "sans-serif",
        fontSize: "20px",
        color: "#a5f3fc"
      }).setOrigin(0.5);
      this.load.on("progress", (val) => {
        barFill.width = 272 * val;
      });
      this.load.on("complete", () => {
        bg.destroy();
        barBg.destroy();
        barFill.destroy();
        label.destroy();
      });
      this.load.image("cytoplasm_bg", "assets/backgrounds/cytoplasm_kitchen.png");
      this.load.image("chef_ribosome", "assets/sprites/chef_ribosome.png");
      this.load.image("ribosome_counter", "assets/sprites/ribosome_counter.png");
      this.load.image("trna_carrier", "assets/sprites/trna_carrier.png");
      this.load.image("cooling_vent", "assets/sprites/cooling_vent.png");
      this.load.image("recycle_enzyme", "assets/sprites/recycle_enzyme.png");
      this.load.audio("kitchen_bgm", "assets/audio/kitchen_bgm.mp3");
      this.load.audio("sfx_base_click", "assets/audio/sfx_base_click.wav");
      this.load.audio("sfx_wheel_tick", "assets/audio/sfx_wheel_tick.wav");
      this.load.audio("sfx_bead_snap", "assets/audio/sfx_bead_snap.wav");
      this.load.audio("sfx_mistake", "assets/audio/sfx_mistake.wav");
      this.load.audio("sfx_order_bell", "assets/audio/sfx_order_bell.wav");
      this.load.audio("sfx_cool_vent", "assets/audio/sfx_cool_vent.wav");
      this.load.audio("sfx_recycle", "assets/audio/sfx_recycle.wav");
      this.load.audio("sfx_alert", "assets/audio/sfx_alert.wav");
    }
    async create() {
      let saveData = null;
      try {
        const fontLoads = document.fonts ? Promise.all([
          document.fonts.load("400 32px LilitaOne"),
          document.fonts.load("400 16px VarelaRound"),
          document.fonts.load("700 16px SpaceMono"),
          document.fonts.ready
        ]) : Promise.resolve();
        await Promise.race([fontLoads, new Promise((resolve) => setTimeout(resolve, 900))]);
        saveData = await loadSaveData();
      } catch {
        saveData = null;
      }
      if (saveData) {
        this.registry.set("saveData", saveData);
      }
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/KitchenScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var AudioManager = class {
    muted = false;
    bgm;
    unlocked = false;
    unlockAndStartBgm(scene) {
      this.unlocked = true;
      if (this.muted) return;
      if (scene.sound.locked) {
        scene.sound.once(import_phaser2.default.Sound.Events.UNLOCKED, () => {
          this.ensureBgm(scene);
        });
      } else {
        this.ensureBgm(scene);
      }
    }
    ensureBgm(scene) {
      if (this.muted || !scene.cache.audio.exists("kitchen_bgm")) return;
      if (this.bgm && this.bgm.isPlaying) return;
      try {
        if (this.bgm) {
          this.bgm.play();
        } else {
          this.bgm = scene.sound.add("kitchen_bgm", { loop: true, volume: 0.28 });
          this.bgm.play();
        }
      } catch {
      }
    }
    playSfx(scene, key, volume = 0.65, rate = 1) {
      if (this.muted || !scene.cache.audio.exists(key)) return;
      try {
        scene.sound.play(key, { volume, rate });
      } catch {
      }
    }
    toggleMute(scene) {
      this.muted = !this.muted;
      scene.sound.mute = this.muted;
      if (!this.muted && this.unlocked) {
        this.ensureBgm(scene);
      }
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
  };
  var audioManager = new AudioManager();

  // src/components/CodonWheel.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/data/biology.ts
  var RNA_BASES = ["U", "C", "A", "G"];
  var BASE_COLORS = {
    A: 16758531,
    // Warm Amber
    U: 16734564,
    // Vibrant Coral
    T: 16020150,
    // Rosy Pink (DNA Thymine)
    C: 54015,
    // Electric Cyan
    G: 5431399
    // Bio Lime
  };
  var BASE_TEXT_COLORS = {
    A: "#3a2200",
    U: "#ffffff",
    T: "#3b0822",
    C: "#042a38",
    G: "#062c11"
  };
  function transcribeBase(dna) {
    switch (dna) {
      case "A":
        return "U";
      case "T":
        return "A";
      case "C":
        return "G";
      case "G":
        return "C";
    }
  }
  function transcribeCodon(dnaTriplet) {
    return dnaTriplet.split("").map((b) => transcribeBase(b)).join("");
  }
  function getAnticodon(rnaCodon) {
    const map = { A: "U", U: "A", C: "G", G: "C" };
    return rnaCodon.split("").map((b) => map[b] ?? "?").join("");
  }
  var AA_DEF = {
    Met: { code: "Met", name: "Methionine (Start)", color: 16761917, isStart: true },
    Phe: { code: "Phe", name: "Phenylalanine", color: 16741775 },
    Leu: { code: "Leu", name: "Leucine", color: 16483584 },
    Ile: { code: "Ile", name: "Isoleucine", color: 16219904 },
    Val: { code: "Val", name: "Valine", color: 9485933 },
    Ser: { code: "Ser", name: "Serine", color: 5032432 },
    Pro: { code: "Pro", name: "Proline", color: 11868062 },
    Thr: { code: "Thr", name: "Threonine", color: 4434571 },
    Ala: { code: "Ala", name: "Alanine", color: 3718648 },
    Tyr: { code: "Tyr", name: "Tyrosine", color: 14711391 },
    His: { code: "His", name: "Histidine", color: 8599788 },
    Gln: { code: "Gln", name: "Glutamine", color: 3835647 },
    Asn: { code: "Asn", name: "Asparagine", color: 448160 },
    Lys: { code: "Lys", name: "Lysine", color: 7473591 },
    Asp: { code: "Asp", name: "Aspartic Acid", color: 15681391 },
    Glu: { code: "Glu", name: "Glutamic Acid", color: 15817653 },
    Cys: { code: "Cys", name: "Cysteine", color: 16770669 },
    Trp: { code: "Trp", name: "Tryptophan", color: 16752412 },
    Arg: { code: "Arg", name: "Arginine", color: 6185166 },
    Gly: { code: "Gly", name: "Glycine", color: 8449433 },
    STOP: { code: "STOP", name: "Stop Codon", color: 16726876, isStop: true }
  };
  var CODON_TABLE = {
    // U--
    UUU: AA_DEF.Phe,
    UUC: AA_DEF.Phe,
    UUA: AA_DEF.Leu,
    UUG: AA_DEF.Leu,
    UCU: AA_DEF.Ser,
    UCC: AA_DEF.Ser,
    UCA: AA_DEF.Ser,
    UCG: AA_DEF.Ser,
    UAU: AA_DEF.Tyr,
    UAC: AA_DEF.Tyr,
    UAA: AA_DEF.STOP,
    UAG: AA_DEF.STOP,
    UGU: AA_DEF.Cys,
    UGC: AA_DEF.Cys,
    UGA: AA_DEF.STOP,
    UGG: AA_DEF.Trp,
    // C--
    CUU: AA_DEF.Leu,
    CUC: AA_DEF.Leu,
    CUA: AA_DEF.Leu,
    CUG: AA_DEF.Leu,
    CCU: AA_DEF.Pro,
    CCC: AA_DEF.Pro,
    CCA: AA_DEF.Pro,
    CCG: AA_DEF.Pro,
    CAU: AA_DEF.His,
    CAC: AA_DEF.His,
    CAA: AA_DEF.Gln,
    CAG: AA_DEF.Gln,
    CGU: AA_DEF.Arg,
    CGC: AA_DEF.Arg,
    CGA: AA_DEF.Arg,
    CGG: AA_DEF.Arg,
    // A--
    AUU: AA_DEF.Ile,
    AUC: AA_DEF.Ile,
    AUA: AA_DEF.Ile,
    AUG: AA_DEF.Met,
    ACU: AA_DEF.Thr,
    ACC: AA_DEF.Thr,
    ACA: AA_DEF.Thr,
    ACG: AA_DEF.Thr,
    AAU: AA_DEF.Asn,
    AAC: AA_DEF.Asn,
    AAA: AA_DEF.Lys,
    AAG: AA_DEF.Lys,
    AGU: AA_DEF.Ser,
    AGC: AA_DEF.Ser,
    AGA: AA_DEF.Arg,
    AGG: AA_DEF.Arg,
    // G--
    GUU: AA_DEF.Val,
    GUC: AA_DEF.Val,
    GUA: AA_DEF.Val,
    GUG: AA_DEF.Val,
    GCU: AA_DEF.Ala,
    GCC: AA_DEF.Ala,
    GCA: AA_DEF.Ala,
    GCG: AA_DEF.Ala,
    GAU: AA_DEF.Asp,
    GAC: AA_DEF.Asp,
    GAA: AA_DEF.Glu,
    GAG: AA_DEF.Glu,
    GGU: AA_DEF.Gly,
    GGC: AA_DEF.Gly,
    GGA: AA_DEF.Gly,
    GGG: AA_DEF.Gly
  };
  function lookupCodon(codon) {
    return CODON_TABLE[codon] ?? AA_DEF.STOP;
  }
  var SHIFT_RECIPES = [
    // Shift 1: Intro Bio-Kitchen (3 codons -> 4 codons: Start + 1-2 AA + Stop)
    [
      {
        id: "insulin-mini",
        name: "Insulin-A",
        subtitle: "Blood Sugar Hormone",
        dnaCodons: ["TAC", "CGA", "ATT"],
        // AUG (Met) - GCU (Ala) - UAA (STOP)
        rewardAtp: 45,
        rewardScore: 200,
        timeLimit: 75
      },
      {
        id: "keratin-curl",
        name: "Keratin Strand",
        subtitle: "Hair & Nail Fiber",
        dnaCodons: ["TAC", "ACA", "CCG", "ATC"],
        // AUG (Met) - UGU (Cys) - GGC (Gly) - UAG (STOP)
        rewardAtp: 55,
        rewardScore: 260,
        timeLimit: 80
      },
      {
        id: "oxytocin-rush",
        name: "Oxytocin",
        subtitle: "Bonding Peptide",
        dnaCodons: ["TAC", "ATA", "GGA", "ACT"],
        // AUG (Met) - UAU (Tyr) - CCU (Pro) - UGA (STOP)
        rewardAtp: 65,
        rewardScore: 300,
        timeLimit: 80
      }
    ],
    // Shift 2: Busy Cellular Lunch (4-5 codons, introduces Thermal Spikes & mRNA Jams)
    [
      {
        id: "hemoglobin-beta",
        name: "Hemoglobin-\u03B2",
        subtitle: "Oxygen Carrier",
        dnaCodons: ["TAC", "CAC", "GTA", "TGA", "ATT"],
        // AUG - GUG (Val) - CAU (His) - ACU (Thr) - UAA
        rewardAtp: 75,
        rewardScore: 360,
        timeLimit: 85
      },
      {
        id: "amylase-chef",
        name: "Amylase",
        subtitle: "Starch Enzyme",
        dnaCodons: ["TAC", "TTT", "CGG", "AGC", "ATC"],
        // AUG - AAA (Lys) - GCC (Ala) - UCG (Ser) - UAG
        rewardAtp: 80,
        rewardScore: 390,
        timeLimit: 85
      },
      {
        id: "vip-adrenaline",
        name: "VIP Dopamine-E",
        subtitle: "\u2605 VIP RUSH ORDER",
        dnaCodons: ["TAC", "GCT", "TTA", "CCG", "ACT"],
        // AUG - CGA (Arg) - AAU (Asn) - GGC (Gly) - UGA
        rewardAtp: 110,
        rewardScore: 520,
        timeLimit: 75,
        isVip: true
      }
    ],
    // Shift 3: End-of-Shift Rush (Mutant mRNA, Giant Collagen, High-Stakes VIP)
    [
      {
        id: "mutant-lactase",
        name: "Lactase (Mutant)",
        subtitle: "\u26A0 Corrupted mRNA!",
        dnaCodons: ["TAC", "CTC", "GGC", "TTT", "ATT"],
        // AUG - GAG (Glu) - CCG (Pro) - AAA (Lys) - UAA
        rewardAtp: 95,
        rewardScore: 460,
        timeLimit: 85,
        mutantIndex: 2
      },
      {
        id: "giant-collagen",
        name: "Collagen Triple-X",
        subtitle: "Giant Structural Chain",
        dnaCodons: ["TAC", "CCA", "GGA", "CCG", "GGA", "ACT"],
        // AUG - GGU (Gly) - CCU (Pro) - GGC (Gly) - CCU (Pro) - UGA
        rewardAtp: 120,
        rewardScore: 600,
        timeLimit: 95,
        isCollagen: true
      },
      {
        id: "vip-antibody",
        name: "VIP Antibody-IgG",
        subtitle: "\u2605 VIP + MUTANT SURGE",
        dnaCodons: ["TAC", "ACA", "GCA", "CTG", "ATT"],
        // AUG - UGU (Cys) - CGU (Arg) - GAC (Asp) - UAA
        rewardAtp: 140,
        rewardScore: 700,
        timeLimit: 80,
        isVip: true,
        mutantIndex: 1
      }
    ]
  ];
  var PROCEDURAL_DNA_POOL = [
    "CGA",
    "ACA",
    "CCG",
    "GGA",
    "CAC",
    "GTA",
    "TGA",
    "TTT",
    "AGC",
    "GCT",
    "TTA",
    "CTC",
    "CTG",
    "ATA",
    "ACC"
  ];
  var STOP_DNA_POOL = ["ATT", "ATC", "ACT"];
  var ENDLESS_NAMES = [
    ["Insulin-Pro", "VIP Hormone Batch"],
    ["Hemoglobin-\u03B1", "High-Flow O2 Carrier"],
    ["Collagen-Max", "Giant Helix Chain"],
    ["Catalase-Z", "Peroxide Buster"],
    ["Myosin-Motor", "Muscle Fiber Engine"]
  ];
  function getRecipesForShift(shift) {
    if (shift <= SHIFT_RECIPES.length) {
      return SHIFT_RECIPES[shift - 1].map((r) => ({ ...r, dnaCodons: [...r.dnaCodons] }));
    }
    const count = 3 + Math.min(2, Math.floor((shift - 3) / 2));
    const list = [];
    for (let i = 0; i < count; i++) {
      const [name, subtitle] = ENDLESS_NAMES[(shift + i) % ENDLESS_NAMES.length];
      const bodyLen = i === 1 ? 4 : 3;
      const codons = ["TAC"];
      for (let k = 0; k < bodyLen; k++) {
        codons.push(PROCEDURAL_DNA_POOL[(shift * 7 + i * 3 + k * 5) % PROCEDURAL_DNA_POOL.length]);
      }
      codons.push(STOP_DNA_POOL[(shift + i) % STOP_DNA_POOL.length]);
      const isVip = i === count - 1;
      const isMutant = i === 0 || isVip;
      list.push({
        id: `shift-${shift}-${i}`,
        name: isVip ? `VIP ${name}` : name,
        subtitle: isVip ? "\u2605 VIP RUSH ORDER" : subtitle,
        dnaCodons: codons,
        rewardAtp: 90 + shift * 15 + (isVip ? 35 : 0),
        rewardScore: 450 + shift * 80 + (isVip ? 200 : 0),
        timeLimit: Math.max(60, 88 - shift * 3),
        isVip,
        isCollagen: bodyLen >= 4,
        mutantIndex: isMutant ? 1 + i % Math.max(1, bodyLen - 1) : void 0
      });
    }
    return list;
  }

  // src/components/CodonWheel.ts
  var CodonWheel = class extends import_phaser3.default.GameObjects.Container {
    radius = 140;
    gfx;
    labelGroup;
    hitZone;
    b1 = null;
    b2 = null;
    hintCodon = null;
    highlightHint = false;
    interactiveEnabled = true;
    centerCodonText;
    centerSubText;
    callbacks;
    constructor(scene, x, y, radius, callbacks) {
      super(scene, x, y);
      this.radius = radius;
      this.callbacks = callbacks;
      this.gfx = scene.add.graphics();
      this.labelGroup = scene.add.container(0, 0);
      this.centerCodonText = scene.add.text(0, -8, "---", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        color: "#ffffff",
        stroke: "#042029",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.centerSubText = scene.add.text(0, 12, "1st Ring", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "11px",
        color: "#8ceeff"
      }).setOrigin(0.5);
      this.hitZone = scene.add.zone(0, 0, radius * 2.15, radius * 2.15).setInteractive({ useHandCursor: true });
      this.hitZone.on("pointerdown", (pointer) => {
        if (!this.interactiveEnabled) return;
        const localX = pointer.x - this.x;
        const localY = pointer.y - this.y;
        this.handleTap(localX, localY);
      });
      this.add([this.gfx, this.labelGroup, this.centerCodonText, this.centerSubText, this.hitZone]);
      this.redraw();
    }
    setWheelRadius(newRadius) {
      this.radius = Math.max(84, newRadius);
      this.hitZone.setSize(this.radius * 2.15, this.radius * 2.15);
      this.hitZone.input?.hitArea?.setTo?.(
        -this.radius * 1.075,
        -this.radius * 1.075,
        this.radius * 2.15,
        this.radius * 2.15
      );
      this.centerCodonText.setFontSize(`${Math.max(13, Math.round(this.radius * 0.14))}px`);
      this.centerSubText.setFontSize(`${Math.max(10, Math.round(this.radius * 0.085))}px`);
      this.centerCodonText.setY(-Math.round(this.radius * 0.06));
      this.centerSubText.setY(Math.round(this.radius * 0.1));
      this.redraw();
    }
    setHint(codon, showHint) {
      this.hintCodon = codon;
      this.highlightHint = showHint;
      this.redraw();
    }
    setEnabled(enabled) {
      this.interactiveEnabled = enabled;
      this.setAlpha(enabled ? 1 : 0.65);
    }
    resetSelection() {
      this.b1 = null;
      this.b2 = null;
      this.redraw();
    }
    getSelectionString() {
      return `${this.b1 ?? "_"}${this.b2 ?? "_"}_`;
    }
    inputBaseFromKeyboard(base) {
      if (!this.interactiveEnabled) return;
      if (!this.b1) {
        this.b1 = base;
        this.callbacks.onSelectTick(1);
        this.redraw();
      } else if (!this.b2) {
        this.b2 = base;
        this.callbacks.onSelectTick(2);
        this.redraw();
      } else {
        const codon = `${this.b1}${this.b2}${base}`;
        this.callbacks.onSelectTick(3);
        this.b1 = null;
        this.b2 = null;
        this.redraw();
        this.callbacks.onCodonComplete(codon);
      }
    }
    handleTap(lx, ly) {
      const dist = Math.hypot(lx, ly);
      const r = this.radius;
      const hubR = r * 0.28;
      const r1 = r * 0.54;
      const r2 = r * 0.77;
      const r3 = r * 1.02;
      if (dist <= hubR) {
        if (this.b1 || this.b2) {
          this.resetSelection();
          this.callbacks.onSelectTick(0);
        }
        return;
      }
      if (dist > r3) return;
      let angle = Math.atan2(ly, lx) + Math.PI / 2;
      if (angle < 0) angle += Math.PI * 2;
      const qIdx = Math.floor(angle / (Math.PI * 2) * 4) % 4;
      const qBase = RNA_BASES[qIdx];
      if (dist <= r1) {
        this.b1 = qBase;
        this.b2 = null;
        this.callbacks.onSelectTick(1);
        this.redraw();
        return;
      }
      if (dist <= r2) {
        const subIdx = Math.floor(angle % (Math.PI / 2) / (Math.PI / 2) * 4) % 4;
        this.b1 = qBase;
        this.b2 = RNA_BASES[subIdx];
        this.callbacks.onSelectTick(2);
        this.redraw();
        return;
      }
      if (this.b1 && this.b2) {
        const b3Idx = Math.floor(angle / (Math.PI * 2) * 4) % 4;
        const b3 = RNA_BASES[b3Idx];
        const codon = `${this.b1}${this.b2}${b3}`;
        this.callbacks.onSelectTick(3);
        this.b1 = null;
        this.b2 = null;
        this.redraw();
        this.callbacks.onCodonComplete(codon);
      } else if (this.b1 && !this.b2) {
        const subIdx = Math.floor(angle % (Math.PI / 2) / (Math.PI / 2) * 4) % 4;
        this.b1 = qBase;
        this.b2 = RNA_BASES[subIdx];
        this.callbacks.onSelectTick(2);
        this.redraw();
      } else {
        this.b1 = qBase;
        this.b2 = null;
        this.callbacks.onSelectTick(1);
        this.redraw();
      }
    }
    drawWedge(innerR, outerR, startAngle, endAngle, fillColor, fillAlpha, strokeColor = 402736, strokeWidth = 2.5) {
      const g = this.gfx;
      const steps = Math.max(8, Math.ceil((endAngle - startAngle) / (Math.PI * 2) * 48));
      g.fillStyle(fillColor, fillAlpha);
      g.beginPath();
      for (let i = 0; i <= steps; i++) {
        const a = startAngle + (endAngle - startAngle) * i / steps;
        const px = Math.cos(a) * outerR;
        const py = Math.sin(a) * outerR;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      for (let i = steps; i >= 0; i--) {
        const a = startAngle + (endAngle - startAngle) * i / steps;
        g.lineTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
      }
      g.closePath();
      g.fillPath();
      if (strokeWidth > 0) {
        g.lineStyle(strokeWidth, strokeColor, 0.95);
        g.strokePath();
      }
    }
    redraw() {
      this.gfx.clear();
      this.labelGroup.removeAll(true);
      const r = this.radius;
      const hubR = r * 0.28;
      const r1 = r * 0.54;
      const r2 = r * 0.77;
      const r3 = r * 1;
      this.gfx.fillStyle(335657, 0.92);
      this.gfx.fillCircle(0, 0, r3 + 6);
      this.gfx.lineStyle(3, 2282478, 0.55);
      this.gfx.strokeCircle(0, 0, r3 + 5);
      const baseOffset = -Math.PI / 2;
      for (let i = 0; i < 4; i++) {
        const base = RNA_BASES[i];
        const a0 = baseOffset + i * Math.PI / 2;
        const a1 = a0 + Math.PI / 2;
        const isSelected = this.b1 === base;
        const isHinted = this.highlightHint && !this.b1 && this.hintCodon?.[0] === base;
        const alpha = this.b1 ? isSelected ? 1 : 0.28 : isHinted ? 1 : 0.88;
        this.drawWedge(
          hubR + 2,
          r1 - 2,
          a0 + 0.02,
          a1 - 0.02,
          BASE_COLORS[base],
          alpha,
          isSelected || isHinted ? 16777215 : 335914,
          isSelected || isHinted ? 3.5 : 2
        );
        const midA = (a0 + a1) / 2;
        const midR = (hubR + r1) / 2;
        const lbl = this.scene.add.text(Math.cos(midA) * midR, Math.sin(midA) * midR, base, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: `${Math.max(15, Math.round(r * 0.145))}px`,
          color: "#ffffff",
          stroke: "#05202a",
          strokeThickness: 4
        }).setOrigin(0.5);
        if (this.b1 && !isSelected) lbl.setAlpha(0.45);
        this.labelGroup.add(lbl);
      }
      for (let q = 0; q < 4; q++) {
        const qBase = RNA_BASES[q];
        const qStart = baseOffset + q * Math.PI / 2;
        const qActive = !this.b1 || this.b1 === qBase;
        for (let s = 0; s < 4; s++) {
          const sBase = RNA_BASES[s];
          const a0 = qStart + s * Math.PI / 8;
          const a1 = a0 + Math.PI / 8;
          const isSelected = this.b1 === qBase && this.b2 === sBase;
          const isHinted = this.highlightHint && this.b1 === qBase && !this.b2 && this.hintCodon?.[0] === qBase && this.hintCodon?.[1] === sBase;
          const alpha = isSelected ? 1 : this.b1 && !this.b2 && qActive ? isHinted ? 1 : 0.85 : this.b2 ? 0.22 : 0.48;
          this.drawWedge(
            r1 + 2,
            r2 - 2,
            a0 + 0.012,
            a1 - 0.012,
            BASE_COLORS[sBase],
            alpha,
            isSelected || isHinted ? 16777215 : 335914,
            isSelected || isHinted ? 3 : 1.5
          );
          const midA = (a0 + a1) / 2;
          const midR = (r1 + r2) / 2;
          const lbl = this.scene.add.text(Math.cos(midA) * midR, Math.sin(midA) * midR, sBase, {
            fontFamily: "SpaceMono, monospace",
            fontSize: `${Math.max(10, Math.round(r * 0.09))}px`,
            color: "#ffffff",
            stroke: "#041d26",
            strokeThickness: 3
          }).setOrigin(0.5);
          if (!qActive && !isSelected) lbl.setAlpha(0.32);
          this.labelGroup.add(lbl);
        }
      }
      if (this.b1 && this.b2) {
        for (let i = 0; i < 4; i++) {
          const b3 = RNA_BASES[i];
          const a0 = baseOffset + i * Math.PI / 2;
          const a1 = a0 + Math.PI / 2;
          const codon = `${this.b1}${this.b2}${b3}`;
          const aa = lookupCodon(codon);
          const isHinted = this.highlightHint && this.hintCodon === codon;
          this.drawWedge(
            r2 + 3,
            r3,
            a0 + 0.025,
            a1 - 0.025,
            aa.color,
            0.95,
            isHinted ? 16777215 : 269606,
            isHinted ? 4 : 2.5
          );
          const midA = (a0 + a1) / 2;
          const midR = (r2 + r3) / 2 + 1;
          const lbl = this.scene.add.text(Math.cos(midA) * midR, Math.sin(midA) * midR, `${b3}: ${aa.code}`, {
            fontFamily: "SpaceMono, monospace",
            fontSize: `${Math.max(11, Math.round(r * 0.095))}px`,
            color: "#ffffff",
            stroke: "#041d26",
            strokeThickness: 4
          }).setOrigin(0.5);
          this.labelGroup.add(lbl);
        }
      } else {
        for (let i = 0; i < 16; i++) {
          const a0 = baseOffset + i * Math.PI / 8;
          const a1 = a0 + Math.PI / 8;
          const qBase = RNA_BASES[Math.floor(i / 4)];
          const sBase = RNA_BASES[i % 4];
          const sampleAA = lookupCodon(`${qBase}${sBase}U`);
          this.drawWedge(r2 + 2, r3, a0 + 0.01, a1 - 0.01, sampleAA.color, 0.35, 335914, 1.2);
        }
        const ringTag = this.scene.add.text(0, -(r2 + r3) / 2, "3rd Base Ring", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: `${Math.max(10, Math.round(r * 0.08))}px`,
          color: "#cffafe",
          stroke: "#041d26",
          strokeThickness: 3
        }).setOrigin(0.5);
        this.labelGroup.add(ringTag);
      }
      this.gfx.fillStyle(470331, 1);
      this.gfx.fillCircle(0, 0, hubR);
      this.gfx.lineStyle(3, 3718648, 0.9);
      this.gfx.strokeCircle(0, 0, hubR);
      if (!this.b1) {
        this.centerCodonText.setText("CODON");
        this.centerSubText.setText("Tap 1st");
      } else if (!this.b2) {
        this.centerCodonText.setText(`${this.b1}_ _`);
        this.centerSubText.setText("Tap 2nd");
      } else {
        const anti = getAnticodon(`${this.b1}${this.b2}U`).slice(0, 2);
        this.centerCodonText.setText(`${this.b1}${this.b2}_`);
        this.centerSubText.setText(`tRNA:${anti}_`);
      }
    }
  };

  // src/scenes/KitchenScene.ts
  var KitchenScene = class extends import_phaser4.default.Scene {
    // Core gameplay state
    screenState = "playing";
    score = 0;
    atp = 0;
    lives = 3;
    shift = 1;
    totalProteins = 0;
    shiftRecipes = [];
    orderIndex = 0;
    currentRecipe;
    orderTimeLeft = 75;
    orderTimeMax = 75;
    // Stage 1: Transcription state
    dnaFlat = [];
    transcribedRna = [];
    transcribedTripletsCount = 0;
    // Stage 2: Translation conveyor state
    conveyorTickets = [];
    activeTicketIndex = 0;
    chainBeads = [];
    nextTicketId = 1;
    // Hazards & Powerups
    temperature = 37;
    thermalSpikeActive = false;
    thermalCooldown = 0;
    isJammed = false;
    jamTimer = 0;
    recycleCharge = 2;
    // Ready at 2/2
    proofreaderLeft = 0;
    // Upgrades
    upgrades = {
      turboSpinner: 0,
      autoProofreader: 0,
      wideConveyor: 0
    };
    // Persistence
    saveData = { schemaVersion: 1, highScore: 0, bestShift: 1, totalProteins: 0 };
    unsubscribeAutoSave;
    // Scene display objects
    bg;
    heatOverlay;
    bubbles = [];
    elapsed = 0;
    // HUD
    hudContainer;
    hudBg;
    shiftText;
    orderCountText;
    scoreText;
    atpText;
    livesText;
    timerBarGfx;
    muteBtn;
    // Left Station: Transcription
    leftContainer;
    leftBg;
    orderTitleText;
    orderSubText;
    proofBadgeText;
    strandContainer;
    keyRuleText;
    baseButtonsContainer;
    // Bottom-Left: Tools & Hazards
    toolsContainer;
    toolsBg;
    ventSprite;
    tempBarGfx;
    tempLabel;
    recycleSprite;
    recycleLabel;
    ventSpinVel = 0.6;
    // Center Station: Ribosome Conveyor & Polypeptide Chain
    centerContainer;
    chainContainer;
    counterSprite;
    chefSprite;
    conveyorContainer;
    actionBtnContainer;
    actionBtnGfx;
    actionBtnText;
    actionBtnZone;
    // Right Station: Codon Wheel
    rightContainer;
    rightBg;
    wheelTitleText;
    wheelReadoutText;
    codonWheel;
    // Floating feedback & Overlays
    fxLayer;
    modalOverlay;
    // Layout metrics
    layoutW = 1280;
    layoutH = 720;
    resizeHandler;
    constructor() {
      super({ key: "KitchenScene" });
    }
    init() {
      this.screenState = "playing";
      this.score = 0;
      this.atp = 0;
      this.lives = 3;
      this.shift = 1;
      this.totalProteins = 0;
      this.upgrades = { turboSpinner: 0, autoProofreader: 0, wideConveyor: 0 };
      this.bubbles = [];
      this.elapsed = 0;
      this.temperature = 37;
      this.thermalSpikeActive = false;
      this.thermalCooldown = 14;
      this.isJammed = false;
      this.jamTimer = 18;
      this.recycleCharge = 2;
      this.nextTicketId = 1;
      this.ventSpinVel = 0.6;
      const regSave = this.registry.get("saveData");
      if (regSave) {
        this.saveData = { ...regSave };
      }
    }
    create() {
      const { width, height } = this.scale;
      this.layoutW = width;
      this.layoutH = height;
      this.bg = this.add.image(width / 2, height / 2, "cytoplasm_bg").setDepth(0);
      for (let i = 0; i < 14; i++) {
        const bx = import_phaser4.default.Math.Between(30, Math.max(60, width - 30));
        const by = import_phaser4.default.Math.Between(30, Math.max(60, height - 30));
        const arc = this.add.circle(bx, by, import_phaser4.default.Math.Between(5, 14), 6809849, import_phaser4.default.Math.FloatBetween(0.06, 0.16)).setDepth(1);
        this.bubbles.push({
          gfx: arc,
          speed: import_phaser4.default.Math.FloatBetween(12, 28),
          phase: import_phaser4.default.Math.FloatBetween(0, Math.PI * 2),
          baseX: bx
        });
      }
      this.heatOverlay = this.add.rectangle(width / 2, height / 2, width, height, 16734751, 0).setDepth(2);
      this.buildTopHud();
      this.buildLeftStation();
      this.buildToolsDock();
      this.buildCenterStation();
      this.buildRightStation();
      this.fxLayer = this.add.container(0, 0).setDepth(40);
      this.modalOverlay = this.add.container(0, 0).setDepth(60).setVisible(false);
      this.startShift(1);
      this.layoutScene(width, height);
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.screenState !== "playing") return;
        const key = ev.key.toUpperCase();
        if (key === "A" || key === "U" || key === "C" || key === "G") {
          audioManager.unlockAndStartBgm(this);
          if (this.transcribedRna.length < this.dnaFlat.length) {
            this.handleTranscribeInput(key);
          } else {
            this.codonWheel.inputBaseFromKeyboard(key);
          }
        } else if (ev.code === "Space" || ev.code === "Enter") {
          this.handleCenterActionClick();
        }
      });
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.unsubscribeAutoSave = registerAutoSave(() => this.getUpdatedSaveData());
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = void 0;
        }
      });
      this.syncWindowGameState();
    }
    // =========================================================================
    // BUILD UI & STATIONS
    // =========================================================================
    buildTopHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(25);
      this.hudBg = this.add.graphics();
      const style = {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#ffffff",
        stroke: "#041d26",
        strokeThickness: 4
      };
      this.shiftText = this.add.text(0, 0, "SHIFT 1", { ...style, color: "#67e8f9" }).setOrigin(0, 0.5);
      this.orderCountText = this.add.text(0, 0, "ORDERS 0/3", style).setOrigin(0, 0.5);
      this.scoreText = this.add.text(0, 0, "SCORE 0", { ...style, color: "#fde68a" }).setOrigin(0, 0.5);
      this.atpText = this.add.text(0, 0, "\u26A1 0 ATP", { ...style, color: "#86efac" }).setOrigin(0, 0.5);
      this.livesText = this.add.text(0, 0, "\u2665\u2665\u2665", { ...style, color: "#ff5964", fontSize: "20px" }).setOrigin(0.5, 0.5);
      this.timerBarGfx = this.add.graphics();
      this.muteBtn = this.add.text(0, 0, audioManager.isMuted() ? "\u{1F507}" : "\u{1F50A}", {
        fontSize: "20px",
        color: "#ffffff"
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      this.muteBtn.on("pointerdown", () => {
        const muted = audioManager.toggleMute(this);
        this.muteBtn.setText(muted ? "\u{1F507}" : "\u{1F50A}");
      });
      this.hudContainer.add([
        this.hudBg,
        this.shiftText,
        this.orderCountText,
        this.scoreText,
        this.atpText,
        this.livesText,
        this.timerBarGfx,
        this.muteBtn
      ]);
    }
    buildLeftStation() {
      this.leftContainer = this.add.container(0, 0).setDepth(15);
      this.leftBg = this.add.graphics();
      this.orderTitleText = this.add.text(0, 0, "INSULIN-A", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color: "#ffe66d",
        stroke: "#041d26",
        strokeThickness: 4
      }).setOrigin(0, 0.5);
      this.orderSubText = this.add.text(0, 0, "Blood Sugar Hormone", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#a5f3fc"
      }).setOrigin(0, 0.5);
      this.proofBadgeText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#38bdf8"
      }).setOrigin(1, 0.5);
      this.strandContainer = this.add.container(0, 0);
      this.keyRuleText = this.add.text(0, 0, "DNA\u2192mRNA:  A\u2192U  \u2022  T\u2192A  \u2022  C\u2194G", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#bae6fd"
      }).setOrigin(0.5);
      this.baseButtonsContainer = this.add.container(0, 0);
      this.leftContainer.add([
        this.leftBg,
        this.orderTitleText,
        this.orderSubText,
        this.proofBadgeText,
        this.strandContainer,
        this.keyRuleText,
        this.baseButtonsContainer
      ]);
    }
    buildToolsDock() {
      this.toolsContainer = this.add.container(0, 0).setDepth(16);
      this.toolsBg = this.add.graphics();
      this.ventSprite = this.add.image(0, 0, "cooling_vent").setInteractive({ useHandCursor: true });
      this.ventSprite.on("pointerdown", () => this.handleCoolingVentClick());
      this.tempBarGfx = this.add.graphics();
      this.tempLabel = this.add.text(0, 0, "37\xB0C COOL", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#a5f3fc"
      }).setOrigin(0, 0.5);
      this.recycleSprite = this.add.image(0, 0, "recycle_enzyme").setInteractive({ useHandCursor: true });
      this.recycleSprite.on("pointerdown", () => this.handleRecycleClick());
      this.recycleLabel = this.add.text(0, 0, "SALVAGE\nREADY!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "12px",
        color: "#86efac",
        align: "center"
      }).setOrigin(0.5);
      this.toolsContainer.add([
        this.toolsBg,
        this.ventSprite,
        this.tempBarGfx,
        this.tempLabel,
        this.recycleSprite,
        this.recycleLabel
      ]);
    }
    buildCenterStation() {
      this.centerContainer = this.add.container(0, 0).setDepth(12);
      this.chainContainer = this.add.container(0, 0);
      this.counterSprite = this.add.image(0, 0, "ribosome_counter").setInteractive({ useHandCursor: true });
      this.counterSprite.on("pointerdown", () => {
        if (this.isJammed) this.unjamConveyor(false);
      });
      this.chefSprite = this.add.image(0, 0, "chef_ribosome");
      this.conveyorContainer = this.add.container(0, 0);
      this.actionBtnContainer = this.add.container(0, 0);
      this.actionBtnGfx = this.add.graphics();
      this.actionBtnText = this.add.text(0, 0, "Transcribe DNA on Left \u2192", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#ffffff",
        stroke: "#041d26",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.actionBtnZone = this.add.zone(0, 0, 260, 52).setInteractive({ useHandCursor: true });
      this.actionBtnZone.on("pointerdown", () => this.handleCenterActionClick());
      this.actionBtnContainer.add([this.actionBtnGfx, this.actionBtnText, this.actionBtnZone]);
      this.centerContainer.add([
        this.chainContainer,
        this.chefSprite,
        this.counterSprite,
        this.conveyorContainer,
        this.actionBtnContainer
      ]);
    }
    buildRightStation() {
      this.rightContainer = this.add.container(0, 0).setDepth(15);
      this.rightBg = this.add.graphics();
      this.wheelTitleText = this.add.text(0, 0, "CODON WHEEL", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "19px",
        color: "#67e8f9",
        stroke: "#041d26",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.codonWheel = new CodonWheel(this, 0, 0, 125, {
        onSelectTick: (step) => {
          audioManager.unlockAndStartBgm(this);
          audioManager.playSfx(this, "sfx_wheel_tick", 0.6, 0.9 + step * 0.12);
          vibrateLight(10);
          this.refreshWheelReadout();
        },
        onCodonComplete: (codon) => {
          this.handleWheelCodonSummon(codon);
        }
      });
      this.wheelReadoutText = this.add.text(0, 0, "Tap 1st \u2192 2nd \u2192 3rd Base", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#fde68a",
        align: "center"
      }).setOrigin(0.5);
      this.rightContainer.add([this.rightBg, this.wheelTitleText, this.codonWheel, this.wheelReadoutText]);
    }
    // =========================================================================
    // RESPONSIVE LAYOUT (Desktop 1280x720, Editor 820px, Phone 844x390)
    // =========================================================================
    layoutScene(w, h) {
      this.layoutW = w;
      this.layoutH = h;
      const compact = h < 480 || w < 860;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      this.heatOverlay.setPosition(w / 2, h / 2).setSize(w, h);
      const hudH = compact ? 44 : 52;
      this.hudBg.clear();
      this.hudBg.fillStyle(269092, 0.88);
      this.hudBg.fillRect(0, 0, w, hudH);
      this.hudBg.lineStyle(2, 2282478, 0.5);
      this.hudBg.lineBetween(0, hudH, w, hudH);
      const hudY = hudH / 2;
      const hudFont = compact ? "14px" : "18px";
      this.shiftText.setFontSize(hudFont).setPosition(56, hudY);
      this.orderCountText.setFontSize(hudFont).setPosition(56 + (compact ? 78 : 98), hudY);
      this.scoreText.setFontSize(hudFont).setPosition(w * 0.36, hudY);
      this.atpText.setFontSize(hudFont).setPosition(w * 0.54, hudY);
      this.livesText.setFontSize(compact ? "16px" : "20px").setPosition(w - (compact ? 82 : 104), hudY);
      this.muteBtn.setFontSize(compact ? "17px" : "21px").setPosition(w - 28, hudY);
      this.redrawTimerBar();
      const pad = compact ? 8 : 14;
      const topY = hudH + pad;
      const workH = Math.max(240, h - topY - pad);
      const leftW = Math.floor(w * (compact ? 0.3 : 0.295));
      const rightW = Math.floor(w * (compact ? 0.32 : 0.315));
      const centerW = w - leftW - rightW - pad * 4;
      const leftX = pad;
      const toolsH = Math.max(72, Math.floor(workH * 0.26));
      const prepH = workH - toolsH - (compact ? 6 : 10);
      this.leftContainer.setPosition(leftX, topY);
      this.leftBg.clear();
      this.leftBg.fillStyle(402222, 0.88);
      this.leftBg.fillRoundedRect(0, 0, leftW, prepH, 16);
      this.leftBg.lineStyle(2.5, 3718648, 0.75);
      this.leftBg.strokeRoundedRect(0, 0, leftW, prepH, 16);
      this.orderTitleText.setFontSize(compact ? "16px" : "21px").setPosition(12, compact ? 18 : 24);
      this.orderSubText.setFontSize(compact ? "10px" : "12px").setPosition(12, compact ? 35 : 44);
      this.proofBadgeText.setFontSize(compact ? "10px" : "11px").setPosition(leftW - 10, compact ? 18 : 24);
      this.strandContainer.setPosition(leftW / 2, Math.floor(prepH * 0.43));
      this.keyRuleText.setFontSize(compact ? "9px" : "11px").setPosition(leftW / 2, Math.floor(prepH * 0.67));
      this.baseButtonsContainer.setPosition(leftW / 2, Math.floor(prepH * 0.84));
      this.rebuildBaseButtons(leftW, compact);
      this.redrawTranscriptionStrand(leftW, compact);
      this.toolsContainer.setPosition(leftX, topY + prepH + (compact ? 6 : 10));
      this.toolsBg.clear();
      this.toolsBg.fillStyle(402222, 0.88);
      this.toolsBg.fillRoundedRect(0, 0, leftW, toolsH, 16);
      this.toolsBg.lineStyle(2, 2282478, 0.65);
      this.toolsBg.strokeRoundedRect(0, 0, leftW, toolsH, 16);
      const iconSize = Math.min(toolsH - 14, compact ? 52 : 68);
      this.ventSprite.setPosition(14 + iconSize / 2, toolsH / 2).setDisplaySize(iconSize, iconSize);
      this.tempLabel.setFontSize(compact ? "10px" : "11px").setPosition(18 + iconSize, toolsH * 0.32);
      this.recycleSprite.setPosition(leftW - 14 - iconSize / 2, toolsH / 2).setDisplaySize(iconSize, iconSize);
      this.recycleLabel.setFontSize(compact ? "9px" : "11px").setPosition(leftW - 14 - iconSize / 2, toolsH - 10).setOrigin(0.5, 1);
      this.redrawTempBar(leftW, toolsH, iconSize);
      const centerX = leftX + leftW + pad + centerW / 2;
      this.centerContainer.setPosition(centerX, topY);
      this.chainContainer.setPosition(0, compact ? 28 : 42);
      const counterScale = Math.min(centerW * 0.84 / 512, workH * 0.44 / 512);
      const counterY = Math.floor(workH * 0.5);
      this.counterSprite.setPosition(0, counterY).setScale(Math.max(0.28, counterScale));
      const chefScale = Math.max(0.22, counterScale * 0.68);
      this.chefSprite.setPosition(-centerW * 0.34, counterY - 12).setScale(chefScale);
      this.conveyorContainer.setPosition(0, counterY + Math.floor(counterScale * 56));
      this.actionBtnContainer.setPosition(0, workH - (compact ? 30 : 38));
      this.redrawChainBeads(centerW, compact);
      this.redrawConveyorTickets(centerW, compact);
      this.redrawCenterActionButton(centerW, compact);
      const rightX = w - pad - rightW;
      this.rightContainer.setPosition(rightX, topY);
      this.rightBg.clear();
      this.rightBg.fillStyle(402222, 0.88);
      this.rightBg.fillRoundedRect(0, 0, rightW, workH, 16);
      this.rightBg.lineStyle(2.5, 3718648, 0.75);
      this.rightBg.strokeRoundedRect(0, 0, rightW, workH, 16);
      this.wheelTitleText.setFontSize(compact ? "15px" : "19px").setPosition(rightW / 2, compact ? 18 : 24);
      const maxWheelR = Math.min((rightW - 24) / 2, (workH - (compact ? 66 : 86)) / 2);
      this.codonWheel.setPosition(rightW / 2, topY * 0 + workH * 0.51);
      this.codonWheel.setWheelRadius(Math.max(76, Math.floor(maxWheelR)));
      this.wheelReadoutText.setFontSize(compact ? "10px" : "12px").setPosition(rightW / 2, workH - (compact ? 16 : 22));
      if (this.modalOverlay.visible) {
        if (this.screenState === "shop") this.openUpgradeShop();
        else if (this.screenState === "gameover") this.openGameOverModal();
      }
    }
    rebuildBaseButtons(leftW, compact) {
      this.baseButtonsContainer.removeAll(true);
      const bases = ["A", "U", "C", "G"];
      const gap = compact ? 6 : 8;
      const btnW = Math.max(42, Math.floor((leftW - 24 - gap * 3) / 4));
      const btnH = compact ? 42 : 50;
      const totalW = btnW * 4 + gap * 3;
      const startX = -totalW / 2 + btnW / 2;
      bases.forEach((base, i) => {
        const bx = startX + i * (btnW + gap);
        const btn = this.add.container(bx, 0);
        const g = this.add.graphics();
        const draw = (down) => {
          g.clear();
          g.fillStyle(268320, 0.85);
          g.fillRoundedRect(-btnW / 2, -btnH / 2 + 4, btnW, btnH, 11);
          g.fillStyle(BASE_COLORS[base], 1);
          g.fillRoundedRect(-btnW / 2, -btnH / 2 + (down ? 2 : 0), btnW, btnH, 11);
          g.lineStyle(2.5, 16777215, 0.9);
          g.strokeRoundedRect(-btnW / 2, -btnH / 2 + (down ? 2 : 0), btnW, btnH, 11);
        };
        draw(false);
        const txt = this.add.text(0, 0, base, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "20px" : "24px",
          color: BASE_TEXT_COLORS[base]
        }).setOrigin(0.5);
        const zone = this.add.zone(0, 0, btnW, btnH).setInteractive({ useHandCursor: true });
        zone.on("pointerdown", () => {
          draw(true);
          audioManager.unlockAndStartBgm(this);
          this.handleTranscribeInput(base);
          this.time.delayedCall(90, () => {
            if (g.scene) draw(false);
          });
        });
        btn.add([g, txt, zone]);
        this.baseButtonsContainer.add(btn);
      });
    }
    // =========================================================================
    // SHIFT & ORDER FLOW
    // =========================================================================
    startShift(shiftNum) {
      this.shift = shiftNum;
      this.screenState = "playing";
      this.modalOverlay.setVisible(false);
      this.shiftRecipes = getRecipesForShift(shiftNum);
      this.orderIndex = 0;
      this.temperature = 37;
      this.thermalSpikeActive = false;
      this.thermalCooldown = Math.max(8, 18 - shiftNum * 2);
      this.isJammed = false;
      this.jamTimer = Math.max(11, 22 - shiftNum * 2);
      this.loadOrder(0);
      this.refreshHud();
      this.spawnFloatingText(
        this.layoutW / 2,
        this.layoutH * 0.28,
        shiftNum === 1 ? "SHIFT 1: BIO-KITCHEN OPEN!" : shiftNum === 3 ? "SHIFT 3: MUTANT & VIP RUSH!" : `SHIFT ${shiftNum}: RUSH HOUR!`,
        "#ffe66d",
        24
      );
    }
    loadOrder(idx) {
      this.orderIndex = idx;
      this.currentRecipe = this.shiftRecipes[idx];
      const extraTime = this.upgrades.wideConveyor * 12;
      this.orderTimeMax = this.currentRecipe.timeLimit + extraTime;
      this.orderTimeLeft = this.orderTimeMax;
      this.dnaFlat = this.currentRecipe.dnaCodons.join("").split("");
      this.transcribedRna = [];
      this.transcribedTripletsCount = 0;
      this.conveyorTickets = [];
      this.activeTicketIndex = 0;
      this.chainBeads = [];
      this.recycleCharge = 2;
      this.proofreaderLeft = this.upgrades.autoProofreader;
      this.codonWheel.resetSelection();
      this.orderTitleText.setText(this.currentRecipe.name.toUpperCase());
      this.orderTitleText.setColor(this.currentRecipe.isVip ? "#fde047" : "#ffe66d");
      this.orderSubText.setText(this.currentRecipe.subtitle);
      this.orderSubText.setColor(
        this.currentRecipe.mutantIndex !== void 0 ? "#f472b6" : this.currentRecipe.isVip ? "#fde047" : "#a5f3fc"
      );
      this.refreshAllDisplays();
    }
    // =========================================================================
    // STAGE 1: DNA -> mRNA TRANSCRIPTION
    // =========================================================================
    handleTranscribeInput(chosenRna) {
      if (this.screenState !== "playing") return;
      if (this.transcribedRna.length >= this.dnaFlat.length) {
        this.spawnFloatingText(
          this.leftContainer.x + 110,
          this.leftContainer.y + 90,
          "mRNA Complete! Use Codon Wheel \u2192",
          "#67e8f9",
          14
        );
        return;
      }
      const idx = this.transcribedRna.length;
      const dnaBase = this.dnaFlat[idx];
      const expectedRna = transcribeBase(dnaBase);
      if (chosenRna === expectedRna) {
        this.transcribedRna.push(chosenRna);
        audioManager.playSfx(this, "sfx_base_click", 0.65, 0.92 + idx % 3 * 0.1);
        vibrateLight(10);
        if (this.transcribedRna.length % 3 === 0) {
          const tripletIdx = this.transcribedTripletsCount;
          this.transcribedTripletsCount++;
          const rnaCodon = transcribeCodon(this.currentRecipe.dnaCodons[tripletIdx]);
          const isMutated = this.currentRecipe.mutantIndex === tripletIdx;
          const ticket = {
            id: this.nextTicketId++,
            codon: isMutated ? `${rnaCodon[0]}?${rnaCodon[2]}` : rnaCodon,
            originalCodon: rnaCodon,
            anticodon: getAnticodon(rnaCodon),
            aminoAcid: lookupCodon(rnaCodon),
            isMutated,
            translated: false
          };
          this.conveyorTickets.push(ticket);
          this.score += 15;
          this.spawnFloatingText(
            this.centerContainer.x,
            this.centerContainer.y + this.layoutH * 0.34,
            isMutated ? `\u26A0 MUTANT CODON ${ticket.codon}!` : `+${rnaCodon} onto Ribosome!`,
            isMutated ? "#f472b6" : "#86efac",
            16
          );
        }
        this.refreshAllDisplays();
      } else {
        audioManager.playSfx(this, "sfx_mistake", 0.55);
        vibrateLight(25);
        this.cameras.main.shake(100, 3e-3);
        this.spawnFloatingText(
          this.leftContainer.x + 110,
          this.leftContainer.y + 110,
          `DNA ${dnaBase} pairs with ${expectedRna}!`,
          "#ff5964",
          15
        );
      }
    }
    // =========================================================================
    // STAGE 2: CODON WHEEL & RIBOSOME TRANSLATION
    // =========================================================================
    getActiveTicket() {
      if (this.activeTicketIndex < this.conveyorTickets.length) {
        return this.conveyorTickets[this.activeTicketIndex];
      }
      return null;
    }
    handleWheelCodonSummon(selectedCodon) {
      if (this.screenState !== "playing") return;
      const active = this.getActiveTicket();
      if (!active) {
        this.spawnFloatingText(
          this.centerContainer.x,
          this.centerContainer.y + 120,
          "Transcribe DNA on the left first!",
          "#fde68a",
          16
        );
        return;
      }
      if (this.isJammed) {
        audioManager.playSfx(this, "sfx_alert", 0.6);
        this.spawnFloatingText(this.centerContainer.x, this.centerContainer.y + 120, "Conveyor Jammed! Tap UNJAM!", "#ffb703", 16);
        return;
      }
      if (active.isMutated) {
        audioManager.playSfx(this, "sfx_alert", 0.6);
        this.spawnFloatingText(this.centerContainer.x, this.centerContainer.y + 120, "Fix Mutation First!", "#f472b6", 16);
        return;
      }
      if (active.aminoAcid.isStop) {
        this.spawnFloatingText(this.centerContainer.x, this.centerContainer.y + 120, "Stop Codon! Tap RELEASE PROTEIN!", "#52e067", 16);
        return;
      }
      const chosenAA = lookupCodon(selectedCodon);
      const isCorrect = selectedCodon === active.codon || !chosenAA.isStop && chosenAA.code === active.aminoAcid.code;
      this.launchTrnaDelivery(selectedCodon, chosenAA.code, chosenAA.color, isCorrect, active);
    }
    launchTrnaDelivery(codon, aaCode, aaColor, isCorrect, targetTicket) {
      const startX = this.rightContainer.x + 60;
      const startY = this.rightContainer.y + this.layoutH * 0.42;
      const destX = this.centerContainer.x;
      const destY = this.centerContainer.y + this.layoutH * 0.36;
      const carrier = this.add.container(startX, startY).setDepth(35);
      const sprite = this.add.image(0, 0, "trna_carrier").setDisplaySize(58, 58);
      const bead = this.add.circle(0, -24, 15, aaColor).setStrokeStyle(2.5, 269606);
      const beadTxt = this.add.text(0, -24, aaCode, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        color: "#ffffff",
        stroke: "#041d26",
        strokeThickness: 3
      }).setOrigin(0.5);
      carrier.add([sprite, bead, beadTxt]);
      this.fxLayer.add(carrier);
      const flightMs = Math.max(180, 340 - this.upgrades.turboSpinner * 55);
      this.tweens.add({
        targets: carrier,
        x: destX,
        y: destY,
        duration: flightMs,
        ease: "Cubic.easeOut",
        onComplete: () => {
          if (!this.scene.isActive()) {
            carrier.destroy();
            return;
          }
          if (isCorrect) {
            carrier.destroy();
            this.onCorrectBeadLinked(targetTicket);
          } else {
            if (this.proofreaderLeft > 0) {
              this.proofreaderLeft--;
              audioManager.playSfx(this, "sfx_cool_vent", 0.55, 1.3);
              this.spawnFloatingText(destX, destY - 36, "\u{1F6E1} Auto-Proofreader Blocked!", "#38bdf8", 16);
              this.refreshAllDisplays();
            } else {
              audioManager.playSfx(this, "sfx_mistake", 0.7);
              vibrateLight(30);
              this.score = Math.max(0, this.score - 15);
              this.orderTimeLeft = Math.max(1, this.orderTimeLeft - 3);
              this.cameras.main.shake(130, 4e-3);
              this.spawnFloatingText(
                destX,
                destY - 36,
                `Bounce! ${codon} (${aaCode}) \u2260 ${targetTicket.codon} (${targetTicket.aminoAcid.code})`,
                "#ff5964",
                14
              );
              this.refreshHud();
            }
            this.tweens.add({
              targets: carrier,
              x: destX + import_phaser4.default.Math.Between(-90, 90),
              y: destY - 110,
              angle: import_phaser4.default.Math.Between(-140, 140),
              alpha: 0,
              duration: 380,
              ease: "Quad.easeOut",
              onComplete: () => carrier.destroy()
            });
          }
        }
      });
    }
    onCorrectBeadLinked(ticket, bonusPoints = 0) {
      if (ticket.translated) return;
      ticket.translated = true;
      this.chainBeads.push({ code: ticket.aminoAcid.code, color: ticket.aminoAcid.color });
      this.activeTicketIndex++;
      this.score += 50 + bonusPoints;
      this.recycleCharge = Math.min(2, this.recycleCharge + 1);
      audioManager.playSfx(this, "sfx_bead_snap", 0.75, 0.95 + this.chainBeads.length * 0.06);
      vibrateLight(14);
      this.tweens.add({
        targets: this.chefSprite,
        scaleY: this.chefSprite.scaleY * 1.16,
        duration: 110,
        yoyo: true
      });
      this.spawnFloatingText(
        this.centerContainer.x,
        this.centerContainer.y + 54,
        `+${ticket.aminoAcid.code} Linked! (${ticket.anticodon})`,
        "#86efac",
        16
      );
      this.refreshAllDisplays();
    }
    handleCenterActionClick() {
      if (this.screenState !== "playing") return;
      audioManager.unlockAndStartBgm(this);
      if (this.isJammed) {
        this.unjamConveyor(false);
        return;
      }
      const active = this.getActiveTicket();
      if (!active) return;
      if (active.isMutated) {
        this.repairMutantCodon(active, false);
        return;
      }
      if (active.aminoAcid.isStop) {
        this.releaseCompletedProtein();
      }
    }
    repairMutantCodon(ticket, viaRecycle) {
      if (!ticket.isMutated) return;
      ticket.isMutated = false;
      ticket.codon = ticket.originalCodon ?? ticket.codon;
      const pts = viaRecycle ? 60 : 30;
      this.score += pts;
      audioManager.playSfx(this, "sfx_recycle", 0.7);
      this.spawnFloatingText(
        this.centerContainer.x,
        this.centerContainer.y + 110,
        `Mutation Repaired \u2192 ${ticket.codon}! +${pts}`,
        "#a5f3fc",
        16
      );
      this.refreshAllDisplays();
    }
    releaseCompletedProtein() {
      const timeBonus = Math.round(this.orderTimeLeft * 2);
      const totalScoreGain = this.currentRecipe.rewardScore + timeBonus;
      const atpGain = this.currentRecipe.rewardAtp;
      this.score += totalScoreGain;
      this.atp += atpGain;
      this.totalProteins++;
      audioManager.playSfx(this, "sfx_order_bell", 0.85);
      vibrateLight(25);
      this.spawnConfetti(this.centerContainer.x, this.centerContainer.y + 90);
      this.spawnFloatingText(
        this.centerContainer.x,
        this.centerContainer.y + 80,
        `\u2605 ${this.currentRecipe.name} FOLDED! +${totalScoreGain} pts  +${atpGain} ATP`,
        "#ffe66d",
        19
      );
      this.saveProgressCheckpoint();
      if (this.orderIndex + 1 < this.shiftRecipes.length) {
        this.loadOrder(this.orderIndex + 1);
      } else {
        this.openUpgradeShop();
      }
    }
    // =========================================================================
    // HAZARDS & SALVAGE TOOLS
    // =========================================================================
    handleCoolingVentClick() {
      if (this.screenState !== "playing") return;
      audioManager.unlockAndStartBgm(this);
      audioManager.playSfx(this, "sfx_cool_vent", 0.75);
      vibrateLight(14);
      this.ventSpinVel = 14;
      const cooled = this.temperature > 48;
      this.temperature = Math.max(37, this.temperature - 38);
      if (this.temperature < 60) {
        this.thermalSpikeActive = false;
      }
      if (cooled) {
        this.score += 20;
        this.spawnFloatingText(
          this.toolsContainer.x + 80,
          this.toolsContainer.y - 10,
          "\u2744 Cooled Down! +20",
          "#67e8f9",
          15
        );
      }
      this.redrawTempBar(
        Math.floor(this.layoutW * (this.layoutH < 480 ? 0.3 : 0.295)),
        Math.max(72, Math.floor((this.layoutH - 68) * 0.26)),
        56
      );
      this.refreshHud();
    }
    unjamConveyor(viaRecycle) {
      if (!this.isJammed) return;
      this.isJammed = false;
      const bonus = viaRecycle ? 50 : 20;
      this.score += bonus;
      audioManager.playSfx(this, "sfx_recycle", 0.7);
      this.spawnFloatingText(
        this.centerContainer.x,
        this.centerContainer.y + 110,
        `Conveyor Unjammed! +${bonus}`,
        "#86efac",
        16
      );
      this.refreshAllDisplays();
    }
    handleRecycleClick() {
      if (this.screenState !== "playing") return;
      audioManager.unlockAndStartBgm(this);
      if (this.recycleCharge < 2) {
        this.spawnFloatingText(
          this.toolsContainer.x + 170,
          this.toolsContainer.y - 10,
          "Link beads to recharge Salvage!",
          "#fde68a",
          13
        );
        return;
      }
      if (this.isJammed) {
        this.recycleCharge = 0;
        this.unjamConveyor(true);
        this.refreshAllDisplays();
        return;
      }
      const active = this.getActiveTicket();
      if (active && active.isMutated) {
        this.recycleCharge = 0;
        this.repairMutantCodon(active, true);
        this.refreshAllDisplays();
        return;
      }
      if (active && !active.aminoAcid.isStop) {
        this.recycleCharge = 0;
        audioManager.playSfx(this, "sfx_recycle", 0.8);
        this.onCorrectBeadLinked(active, 50);
        this.spawnFloatingText(
          this.centerContainer.x,
          this.centerContainer.y + 100,
          `\u267B Salvage Enzyme Auto-Link! +50`,
          "#86efac",
          16
        );
        this.refreshAllDisplays();
        return;
      }
      if (this.transcribedRna.length < this.dnaFlat.length) {
        this.recycleCharge = 0;
        audioManager.playSfx(this, "sfx_recycle", 0.8);
        const rem = Math.min(3, this.dnaFlat.length - this.transcribedRna.length);
        for (let i = 0; i < rem; i++) {
          const nextBase = transcribeBase(this.dnaFlat[this.transcribedRna.length]);
          this.handleTranscribeInput(nextBase);
        }
        this.score += 35;
        this.refreshAllDisplays();
      }
    }
    // =========================================================================
    // RENDERING HELPERS
    // =========================================================================
    refreshAllDisplays() {
      const compact = this.layoutH < 480 || this.layoutW < 860;
      const pad = compact ? 8 : 14;
      const leftW = Math.floor(this.layoutW * (compact ? 0.3 : 0.295));
      const rightW = Math.floor(this.layoutW * (compact ? 0.32 : 0.315));
      const centerW = this.layoutW - leftW - rightW - pad * 4;
      this.refreshHud();
      this.redrawTranscriptionStrand(leftW, compact);
      this.redrawChainBeads(centerW, compact);
      this.redrawConveyorTickets(centerW, compact);
      this.redrawCenterActionButton(centerW, compact);
      this.refreshWheelReadout();
      this.proofBadgeText.setText(this.proofreaderLeft > 0 ? `\u{1F6E1}\xD7${this.proofreaderLeft}` : "");
      const ready = this.recycleCharge >= 2;
      this.recycleSprite.setAlpha(ready ? 1 : 0.42);
      this.recycleLabel.setText(ready ? "SALVAGE\nREADY!" : `CHARGE
${this.recycleCharge}/2`).setColor(ready ? "#86efac" : "#94a3b8");
      const active = this.getActiveTicket();
      const shouldHint = Boolean(active && !active.isMutated && !active.aminoAcid.isStop) && (this.upgrades.turboSpinner > 0 || this.shift === 1 && this.orderIndex === 0 && this.activeTicketIndex === 0);
      this.codonWheel.setHint(active && !active.isMutated ? active.codon : null, shouldHint);
      this.codonWheel.setEnabled(Boolean(active && !active.isMutated && !active.aminoAcid.isStop && !this.isJammed));
      this.syncWindowGameState();
    }
    refreshHud() {
      this.shiftText.setText(`SHIFT ${this.shift}`);
      this.orderCountText.setText(`ORDERS ${this.orderIndex}/${this.shiftRecipes.length}`);
      this.scoreText.setText(`SCORE ${this.score}`);
      this.atpText.setText(`\u26A1 ${this.atp} ATP`);
      this.livesText.setText("\u2665".repeat(Math.max(0, this.lives)) + "\u2661".repeat(Math.max(0, 3 - this.lives)));
      this.redrawTimerBar();
    }
    redrawTimerBar() {
      this.timerBarGfx.clear();
      const compact = this.layoutH < 480 || this.layoutW < 860;
      const hudH = compact ? 44 : 52;
      const barW = Math.max(70, Math.min(160, this.layoutW * 0.14));
      const barH = compact ? 10 : 12;
      const bx = this.layoutW * 0.72;
      const by = hudH / 2 - barH / 2;
      const pct = import_phaser4.default.Math.Clamp(this.orderTimeLeft / Math.max(1, this.orderTimeMax), 0, 1);
      const col = pct > 0.45 ? 5431399 : pct > 0.22 ? 16758531 : 16734564;
      this.timerBarGfx.fillStyle(734533, 1);
      this.timerBarGfx.fillRoundedRect(bx, by, barW, barH, 6);
      this.timerBarGfx.fillStyle(col, 1);
      this.timerBarGfx.fillRoundedRect(bx + 1, by + 1, Math.max(4, (barW - 2) * pct), barH - 2, 5);
      this.timerBarGfx.lineStyle(1.5, 10875900, 0.7);
      this.timerBarGfx.strokeRoundedRect(bx, by, barW, barH, 6);
    }
    redrawTempBar(leftW, toolsH, iconSize) {
      this.tempBarGfx.clear();
      const bx = 18 + iconSize;
      const bw = Math.max(40, leftW - iconSize * 2 - 42);
      const bh = 12;
      const by = toolsH * 0.56;
      const pct = import_phaser4.default.Math.Clamp((this.temperature - 30) / 70, 0, 1);
      const col = this.temperature >= 68 ? 16734564 : this.temperature >= 52 ? 16758531 : 3718648;
      this.tempBarGfx.fillStyle(600888, 1);
      this.tempBarGfx.fillRoundedRect(bx, by, bw, bh, 6);
      this.tempBarGfx.fillStyle(col, 1);
      this.tempBarGfx.fillRoundedRect(bx + 1, by + 1, Math.max(4, (bw - 2) * pct), bh - 2, 5);
      this.tempBarGfx.lineStyle(1.5, 6809849, 0.65);
      this.tempBarGfx.strokeRoundedRect(bx, by, bw, bh, 6);
      const status = this.temperature >= 68 ? "SPIKE! TAP FAN" : `${Math.round(this.temperature)}\xB0C`;
      this.tempLabel.setText(status).setColor(this.temperature >= 68 ? "#ff8fa3" : "#a5f3fc");
    }
    redrawTranscriptionStrand(leftW, compact) {
      this.strandContainer.removeAll(true);
      const total = this.dnaFlat.length;
      if (total === 0) return;
      const curIdx = Math.min(this.transcribedRna.length, total - 1);
      const curTriplet = Math.floor(curIdx / 3);
      const totalTriplets = Math.ceil(total / 3);
      const windowTriplets = Math.min(3, totalTriplets);
      const startTriplet = Math.max(0, Math.min(totalTriplets - windowTriplets, curTriplet - 1));
      const startBase = startTriplet * 3;
      const endBase = Math.min(total, startBase + windowTriplets * 3);
      const visibleCount = endBase - startBase;
      const labelMargin = compact ? 34 : 42;
      const availW = Math.max(120, leftW - labelMargin - 16);
      const cellW = Math.min(compact ? 21 : 27, Math.floor(availW / Math.max(1, visibleCount + 0.6)));
      const cellH = compact ? 22 : 28;
      const tripletGap = compact ? 4 : 6;
      const numGaps = Math.floor((visibleCount - 1) / 3);
      const rowW = visibleCount * cellW + numGaps * tripletGap;
      const startX = -leftW / 2 + labelMargin + (availW - rowW) / 2 + cellW / 2;
      const dnaLbl = this.add.text(-leftW / 2 + 10, -cellH / 2 - 3, "DNA", {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "9px" : "10px",
        color: "#f472b6"
      }).setOrigin(0, 0.5);
      const rnaLbl = this.add.text(-leftW / 2 + 10, cellH / 2 + 3, "mRNA", {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "9px" : "10px",
        color: "#67e8f9"
      }).setOrigin(0, 0.5);
      this.strandContainer.add([dnaLbl, rnaLbl]);
      for (let k = 0; k < visibleCount; k++) {
        const globalIdx = startBase + k;
        const gapOffset = Math.floor(k / 3) * tripletGap;
        const cx = startX + k * cellW + gapOffset;
        const dnaB = this.dnaFlat[globalIdx];
        const isCurrent = globalIdx === this.transcribedRna.length;
        const done = globalIdx < this.transcribedRna.length;
        const dnaBox = this.add.graphics();
        dnaBox.fillStyle(BASE_COLORS[dnaB], done ? 0.5 : 0.95);
        dnaBox.fillRoundedRect(cx - cellW / 2 + 1, -cellH - 3, cellW - 2, cellH, 6);
        if (isCurrent) {
          dnaBox.lineStyle(2.5, 16777215, 1);
          dnaBox.strokeRoundedRect(cx - cellW / 2 + 1, -cellH - 3, cellW - 2, cellH, 6);
        }
        const dnaTxt = this.add.text(cx, -cellH / 2 - 3, dnaB, {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "12px" : "15px",
          color: BASE_TEXT_COLORS[dnaB]
        }).setOrigin(0.5);
        const rnaBox = this.add.graphics();
        if (done) {
          const rb = this.transcribedRna[globalIdx];
          rnaBox.fillStyle(BASE_COLORS[rb], 1);
          rnaBox.fillRoundedRect(cx - cellW / 2 + 1, 3, cellW - 2, cellH, 6);
          const rnaTxt = this.add.text(cx, cellH / 2 + 3, rb, {
            fontFamily: "SpaceMono, monospace",
            fontSize: compact ? "12px" : "15px",
            color: BASE_TEXT_COLORS[rb]
          }).setOrigin(0.5);
          this.strandContainer.add([dnaBox, dnaTxt, rnaBox, rnaTxt]);
        } else {
          rnaBox.fillStyle(734533, 0.9);
          rnaBox.fillRoundedRect(cx - cellW / 2 + 1, 3, cellW - 2, cellH, 6);
          rnaBox.lineStyle(isCurrent ? 2.5 : 1.5, isCurrent ? 16770669 : 3718648, 0.9);
          rnaBox.strokeRoundedRect(cx - cellW / 2 + 1, 3, cellW - 2, cellH, 6);
          const qTxt = this.add.text(cx, cellH / 2 + 3, isCurrent ? "?" : "\xB7", {
            fontFamily: "SpaceMono, monospace",
            fontSize: compact ? "12px" : "14px",
            color: isCurrent ? "#ffe66d" : "#64748b"
          }).setOrigin(0.5);
          this.strandContainer.add([dnaBox, dnaTxt, rnaBox, qTxt]);
        }
      }
    }
    redrawChainBeads(centerW, compact) {
      this.chainContainer.removeAll(true);
      const trayW = Math.min(centerW - 12, 360);
      const trayH = compact ? 42 : 52;
      const bg = this.add.graphics();
      bg.fillStyle(335914, 0.84);
      bg.fillRoundedRect(-trayW / 2, -trayH / 2, trayW, trayH, 14);
      bg.lineStyle(2, 5431399, 0.65);
      bg.strokeRoundedRect(-trayW / 2, -trayH / 2, trayW, trayH, 14);
      this.chainContainer.add(bg);
      if (this.chainBeads.length === 0) {
        const hint = this.add.text(0, 0, "Polypeptide Chain: Start at AUG (Met)", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "11px" : "13px",
          color: "#94a3b8"
        }).setOrigin(0.5);
        this.chainContainer.add(hint);
        return;
      }
      const r = compact ? 15 : 19;
      const spacing = Math.min(r * 2.5, (trayW - 28) / Math.max(1, this.chainBeads.length));
      const startX = -((this.chainBeads.length - 1) * spacing) / 2;
      const lineG = this.add.graphics();
      lineG.lineStyle(4, 16770669, 0.85);
      if (this.chainBeads.length > 1) {
        lineG.lineBetween(startX, 0, startX + (this.chainBeads.length - 1) * spacing, 0);
      }
      this.chainContainer.add(lineG);
      this.chainBeads.forEach((b, i) => {
        const bx = startX + i * spacing;
        const circle = this.add.circle(bx, 0, r, b.color).setStrokeStyle(2.5, 269606);
        const lbl = this.add.text(bx, 0, b.code, {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "9px" : "11px",
          color: "#ffffff",
          stroke: "#041d26",
          strokeThickness: 3
        }).setOrigin(0.5);
        this.chainContainer.add([circle, lbl]);
      });
    }
    redrawConveyorTickets(centerW, compact) {
      this.conveyorContainer.removeAll(true);
      const ticketW = compact ? 62 : 76;
      const ticketH = compact ? 34 : 42;
      const gap = compact ? 6 : 8;
      const maxRightSpace = centerW / 2 - ticketW / 2 - 6;
      const extraSlots = Math.max(0, Math.floor(maxRightSpace / (ticketW + gap)));
      const maxVisible = 1 + Math.min(2, extraSlots);
      const startIdx = this.activeTicketIndex;
      for (let k = 0; k < maxVisible; k++) {
        const idx = startIdx + k;
        if (idx >= this.conveyorTickets.length) break;
        const t = this.conveyorTickets[idx];
        const tx = k * (ticketW + gap);
        const isCurrent = k === 0;
        const box = this.add.graphics();
        const borderCol = t.isMutated ? 16020150 : t.aminoAcid.isStop ? 16734564 : t.aminoAcid.isStart ? 16758531 : 3718648;
        box.fillStyle(isCurrent ? 735818 : 402222, 0.96);
        box.fillRoundedRect(tx - ticketW / 2, -ticketH / 2, ticketW, ticketH, 10);
        box.lineStyle(isCurrent ? 3.5 : 2, borderCol, 1);
        box.strokeRoundedRect(tx - ticketW / 2, -ticketH / 2, ticketW, ticketH, 10);
        const txt = this.add.text(tx, -3, t.codon, {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "15px" : "18px",
          color: isCurrent ? "#ffffff" : "#bae6fd"
        }).setOrigin(0.5);
        const tag = this.add.text(
          tx,
          ticketH / 2 - 7,
          t.isMutated ? "MUTANT!" : t.aminoAcid.isStop ? "STOP" : t.aminoAcid.isStart ? "START" : "mRNA",
          {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: "9px",
            color: t.isMutated ? "#f9a8d4" : t.aminoAcid.isStop ? "#fda4af" : "#67e8f9"
          }
        ).setOrigin(0.5);
        this.conveyorContainer.add([box, txt, tag]);
      }
    }
    redrawCenterActionButton(centerW, compact) {
      const btnW = Math.min(centerW - 18, compact ? 230 : 280);
      const btnH = compact ? 42 : 50;
      const active = this.getActiveTicket();
      let label = "Transcribe DNA on Left \u2192";
      let bgCol = 734533;
      let strokeCol = 3718648;
      let textCol = "#a5f3fc";
      let clickable = false;
      if (this.isJammed) {
        label = "\u26A0 TAP TO UNJAM!";
        bgCol = 14251782;
        strokeCol = 16707722;
        textCol = "#ffffff";
        clickable = true;
      } else if (active && active.isMutated) {
        label = "\u{1F9EC} FIX MUTATION (+30)";
        bgCol = 14362487;
        strokeCol = 16502760;
        textCol = "#ffffff";
        clickable = true;
      } else if (active && active.aminoAcid.isStop) {
        label = "\u{1F514} RELEASE PROTEIN!";
        bgCol = 1483594;
        strokeCol = 8843180;
        textCol = "#ffffff";
        clickable = true;
      } else if (active) {
        label = `TRANSLATE [ ${active.codon} ] \u2192`;
        bgCol = 935001;
        strokeCol = 16770669;
        textCol = "#ffe66d";
        clickable = false;
      }
      this.actionBtnGfx.clear();
      this.actionBtnGfx.fillStyle(bgCol, 0.95);
      this.actionBtnGfx.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 14);
      this.actionBtnGfx.lineStyle(clickable ? 3.5 : 2, strokeCol, 1);
      this.actionBtnGfx.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 14);
      this.actionBtnText.setText(label).setColor(textCol).setFontSize(compact ? "14px" : "17px");
      this.actionBtnZone.setSize(btnW, btnH);
      this.actionBtnZone.input.cursor = clickable ? "pointer" : "default";
    }
    refreshWheelReadout() {
      const active = this.getActiveTicket();
      const sel = this.codonWheel.getSelectionString();
      if (!active) {
        this.wheelReadoutText.setText("Transcribe DNA to feed mRNA");
      } else if (active.isMutated) {
        this.wheelReadoutText.setText("Repair Mutant Codon First!");
      } else if (active.aminoAcid.isStop) {
        this.wheelReadoutText.setText(`${active.codon} = STOP \u2192 Release!`);
      } else {
        this.wheelReadoutText.setText(`Target: ${active.codon}  \u2022  Wheel: ${sel}`);
      }
    }
    // =========================================================================
    // BETWEEN-SHIFT UPGRADE SHOP & GAME OVER MODALS
    // =========================================================================
    openUpgradeShop() {
      this.screenState = "shop";
      this.modalOverlay.removeAll(true);
      this.modalOverlay.setVisible(true);
      const w = this.layoutW;
      const h = this.layoutH;
      const compact = h < 460 || w < 760;
      const dimmer = this.add.rectangle(w / 2, h / 2, w, h, 135704, 0.78).setInteractive();
      const panelW = Math.min(w - 32, compact ? 640 : 740);
      const panelH = Math.min(h - 24, compact ? 330 : 410);
      const px = w / 2;
      const py = h / 2;
      const panel = this.add.graphics();
      panel.fillStyle(468531, 0.96);
      panel.fillRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 22);
      panel.lineStyle(3.5, 5431399, 0.9);
      panel.strokeRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 22);
      const head = this.add.text(px, py - panelH / 2 + (compact ? 26 : 36), `SHIFT ${this.shift} COMPLETE!`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "24px" : "32px",
        color: "#ffe66d",
        stroke: "#041d26",
        strokeThickness: 5
      }).setOrigin(0.5);
      const sub = this.add.text(px, head.y + (compact ? 24 : 30), `Available Energy: \u26A1 ${this.atp} ATP`, {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "13px" : "16px",
        color: "#86efac"
      }).setOrigin(0.5);
      this.modalOverlay.add([dimmer, panel, head, sub]);
      const items = [
        {
          key: "turboSpinner",
          title: "Turbo Spinner",
          desc: "Faster tRNA delivery +\nhighlights target ring",
          costs: [45, 75, 110],
          color: 54015
        },
        {
          key: "autoProofreader",
          title: "Auto-Proofreader",
          desc: "Blocks 1 mistake per\norder with zero penalty",
          costs: [50, 85, 120],
          color: 16758531
        },
        {
          key: "wideConveyor",
          title: "Wide Conveyor",
          desc: "+12s order patience &\nslower thermal rise",
          costs: [45, 80, 115],
          color: 5431399
        }
      ];
      const cardW = (panelW - 56) / 3;
      const cardH = compact ? 156 : 196;
      const cardY = py + (compact ? 2 : 6);
      items.forEach((item, idx) => {
        const cx = px - panelW / 2 + 28 + cardW * idx + cardW / 2;
        const lvl = this.upgrades[item.key];
        const maxed = lvl >= item.costs.length;
        const cost = maxed ? 0 : item.costs[lvl];
        const canBuy = !maxed && this.atp >= cost;
        const cardG = this.add.graphics();
        cardG.fillStyle(734533, 0.95);
        cardG.fillRoundedRect(cx - cardW / 2 + 4, cardY - cardH / 2, cardW - 8, cardH, 14);
        cardG.lineStyle(2.5, item.color, 0.9);
        cardG.strokeRoundedRect(cx - cardW / 2 + 4, cardY - cardH / 2, cardW - 8, cardH, 14);
        const t = this.add.text(cx, cardY - cardH / 2 + (compact ? 22 : 28), item.title, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "15px" : "18px",
          color: "#ffffff"
        }).setOrigin(0.5);
        const lvTxt = this.add.text(cx, t.y + (compact ? 20 : 24), `Level ${lvl} / 3`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "11px" : "12px",
          color: "#fde68a"
        }).setOrigin(0.5);
        const d = this.add.text(cx, lvTxt.y + (compact ? 30 : 38), item.desc, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "11px" : "12px",
          color: "#d8f8ff",
          align: "center"
        }).setOrigin(0.5);
        const bW = cardW - 28;
        const bH = compact ? 36 : 42;
        const bY = cardY + cardH / 2 - (compact ? 26 : 30);
        const buyG = this.add.graphics();
        buyG.fillStyle(maxed ? 3359061 : canBuy ? item.color : 1976635, 1);
        buyG.fillRoundedRect(cx - bW / 2, bY - bH / 2, bW, bH, 10);
        const buyLbl = this.add.text(cx, bY, maxed ? "MAXED" : `BUY \u26A1${cost}`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "14px" : "16px",
          color: maxed ? "#94a3b8" : canBuy ? "#042029" : "#64748b"
        }).setOrigin(0.5);
        this.modalOverlay.add([cardG, t, lvTxt, d, buyG, buyLbl]);
        if (canBuy) {
          const z = this.add.zone(cx, bY, bW, bH).setInteractive({ useHandCursor: true });
          z.on("pointerdown", () => {
            this.atp -= cost;
            this.upgrades[item.key]++;
            audioManager.playSfx(this, "sfx_recycle", 0.8);
            this.openUpgradeShop();
          });
          this.modalOverlay.add(z);
        }
      });
      const nextW = compact ? 220 : 260;
      const nextH = compact ? 44 : 52;
      const nextY = py + panelH / 2 - (compact ? 34 : 42);
      const nextG = this.add.graphics();
      nextG.fillStyle(5431399, 1);
      nextG.fillRoundedRect(px - nextW / 2, nextY - nextH / 2, nextW, nextH, 14);
      nextG.lineStyle(3, 16777215, 0.95);
      nextG.strokeRoundedRect(px - nextW / 2, nextY - nextH / 2, nextW, nextH, 14);
      const nextTxt = this.add.text(px, nextY, `START SHIFT ${this.shift + 1} \u2192`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "19px" : "22px",
        color: "#042a15"
      }).setOrigin(0.5);
      const nextZone = this.add.zone(px, nextY, nextW, nextH).setInteractive({ useHandCursor: true });
      nextZone.on("pointerdown", () => {
        audioManager.playSfx(this, "sfx_order_bell", 0.7);
        this.startShift(this.shift + 1);
      });
      this.modalOverlay.add([nextG, nextTxt, nextZone]);
      this.syncWindowGameState();
    }
    openGameOverModal() {
      this.screenState = "gameover";
      this.saveProgressCheckpoint();
      this.modalOverlay.removeAll(true);
      this.modalOverlay.setVisible(true);
      const w = this.layoutW;
      const h = this.layoutH;
      const compact = h < 460;
      const dimmer = this.add.rectangle(w / 2, h / 2, w, h, 135704, 0.82).setInteractive();
      const panelW = Math.min(w - 40, 480);
      const panelH = Math.min(h - 32, compact ? 280 : 340);
      const px = w / 2;
      const py = h / 2;
      const panel = this.add.graphics();
      panel.fillStyle(467758, 0.96);
      panel.fillRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 22);
      panel.lineStyle(3.5, 16734564, 0.9);
      panel.strokeRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 22);
      const head = this.add.text(px, py - panelH / 2 + 42, "SHIFT ENDED!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "28px" : "36px",
        color: "#ff8fa3",
        stroke: "#041d26",
        strokeThickness: 6
      }).setOrigin(0.5);
      const stats = this.add.text(
        px,
        py - 6,
        `Final Score: ${this.score}
Best Score: ${this.saveData.highScore}
Shift Reached: ${this.shift}   \u2022   Proteins Folded: ${this.totalProteins}`,
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "13px" : "15px",
          color: "#e0f2fe",
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      const btnW = 220;
      const btnH = 50;
      const btnY = py + panelH / 2 - 48;
      const btnG = this.add.graphics();
      btnG.fillStyle(5431399, 1);
      btnG.fillRoundedRect(px - btnW / 2, btnY - btnH / 2, btnW, btnH, 14);
      btnG.lineStyle(3, 16777215, 0.95);
      btnG.strokeRoundedRect(px - btnW / 2, btnY - btnH / 2, btnW, btnH, 14);
      const btnTxt = this.add.text(px, btnY, "PLAY AGAIN", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color: "#042a15"
      }).setOrigin(0.5);
      const btnZone = this.add.zone(px, btnY, btnW, btnH).setInteractive({ useHandCursor: true });
      btnZone.on("pointerdown", () => {
        audioManager.playSfx(this, "sfx_order_bell", 0.7);
        this.scene.restart();
      });
      this.modalOverlay.add([dimmer, panel, head, stats, btnG, btnTxt, btnZone]);
      this.syncWindowGameState();
    }
    // =========================================================================
    // VFX & HELPERS
    // =========================================================================
    spawnFloatingText(x, y, msg, color, size = 16) {
      const txt = this.add.text(x, y, msg, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: `${size}px`,
        color,
        stroke: "#041d26",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(50);
      this.fxLayer.add(txt);
      this.tweens.add({
        targets: txt,
        y: y - 42,
        alpha: 0,
        duration: 1150,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    spawnConfetti(x, y) {
      const colors = [16770669, 5431399, 54015, 16734564, 16020150];
      for (let i = 0; i < 18; i++) {
        const p = this.add.circle(x, y, import_phaser4.default.Math.Between(4, 8), colors[i % colors.length]).setDepth(45);
        this.fxLayer.add(p);
        const angle = import_phaser4.default.Math.FloatBetween(0, Math.PI * 2);
        const dist = import_phaser4.default.Math.Between(55, 140);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist - 20,
          alpha: 0,
          scale: 0.2,
          duration: import_phaser4.default.Math.Between(450, 750),
          ease: "Cubic.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    getUpdatedSaveData() {
      this.saveData = {
        schemaVersion: 1,
        highScore: Math.max(this.saveData.highScore, this.score),
        bestShift: Math.max(this.saveData.bestShift, this.shift),
        totalProteins: Math.max(this.saveData.totalProteins, this.totalProteins)
      };
      this.registry.set("saveData", this.saveData);
      return this.saveData;
    }
    saveProgressCheckpoint() {
      persistSaveData(this.getUpdatedSaveData());
    }
    syncWindowGameState() {
      if (!window.game) return;
      const active = this.getActiveTicket();
      window.game.state = {
        screen: this.screenState,
        score: this.score,
        lives: this.lives,
        atp: this.atp,
        shift: this.shift,
        ordersCompleted: this.orderIndex,
        ordersTarget: this.shiftRecipes.length,
        activeOrderName: this.currentRecipe?.name ?? "",
        activeCodon: active?.codon ?? "",
        transcribeProgress: this.transcribedRna.length,
        transcribeTotal: this.dnaFlat.length,
        chainLength: this.chainBeads.length,
        temperature: Math.round(this.temperature),
        isJammed: this.isJammed,
        recycleReady: this.recycleCharge >= 2,
        upgrades: { ...this.upgrades },
        player: { x: Math.round(this.chefSprite?.x ?? 0), y: Math.round(this.chefSprite?.y ?? 0) }
      };
    }
    // =========================================================================
    // FIXED-STEP SIMULATION UPDATE
    // =========================================================================
    stepSimulation(dt) {
      this.elapsed += dt;
      for (const b of this.bubbles) {
        b.gfx.y -= b.speed * dt;
        b.gfx.x = b.baseX + Math.sin(this.elapsed * 1.3 + b.phase) * 8;
        if (b.gfx.y < -20) b.gfx.y = this.layoutH + 20;
      }
      this.ventSprite.rotation += this.ventSpinVel * dt;
      this.ventSpinVel = import_phaser4.default.Math.Linear(this.ventSpinVel, 0.7, Math.min(1, dt * 2.5));
      if (this.screenState !== "playing") return;
      this.orderTimeLeft -= dt;
      if (this.orderTimeLeft <= 0) {
        this.lives--;
        audioManager.playSfx(this, "sfx_mistake", 0.8);
        this.cameras.main.shake(220, 8e-3);
        if (this.lives <= 0) {
          this.lives = 0;
          this.refreshHud();
          this.openGameOverModal();
          return;
        } else {
          this.spawnFloatingText(
            this.layoutW / 2,
            this.layoutH * 0.35,
            "Recipe Spilled! -1 Heart (Retrying Order)",
            "#ff5964",
            19
          );
          this.loadOrder(this.orderIndex);
          return;
        }
      }
      const heatFactor = Math.max(0.45, 1 - this.upgrades.wideConveyor * 0.18);
      if (this.shift >= 2) {
        this.thermalCooldown -= dt;
        if (this.thermalCooldown <= 0 && !this.thermalSpikeActive) {
          this.thermalSpikeActive = true;
          this.thermalCooldown = Math.max(14, 24 - this.shift * 2);
          audioManager.playSfx(this, "sfx_alert", 0.65);
          this.spawnFloatingText(
            this.toolsContainer.x + 120,
            this.toolsContainer.y - 16,
            "\u{1F525} THERMAL SPIKE! Tap Cooling Fan!",
            "#ff8fa3",
            15
          );
        }
        if (this.thermalSpikeActive) {
          this.temperature = Math.min(100, this.temperature + dt * 5.2 * heatFactor);
        } else {
          this.temperature = Math.min(62, this.temperature + dt * 0.7 * heatFactor);
        }
        if (this.temperature >= 100) {
          this.temperature = 58;
          this.thermalSpikeActive = false;
          this.orderTimeLeft = Math.max(2, this.orderTimeLeft - 8);
          audioManager.playSfx(this, "sfx_mistake", 0.7);
          this.spawnFloatingText(this.layoutW / 2, this.layoutH * 0.3, "Overheated! -8s Patience!", "#ff5964", 17);
        }
        if (!this.isJammed && this.getActiveTicket()) {
          this.jamTimer -= dt;
          if (this.jamTimer <= 0) {
            this.isJammed = true;
            this.jamTimer = Math.max(16, 28 - this.shift * 2);
            audioManager.playSfx(this, "sfx_alert", 0.65);
            this.spawnFloatingText(this.centerContainer.x, this.centerContainer.y + 80, "\u26A0 mRNA JAM! Tap UNJAM!", "#ffb703", 17);
            this.refreshAllDisplays();
          }
        }
      } else {
        this.temperature = Math.min(54, this.temperature + dt * 0.4 * heatFactor);
      }
      const heatAlpha = this.temperature >= 65 ? (this.temperature - 65) / 35 * 0.24 : 0;
      this.heatOverlay.setAlpha(heatAlpha);
      this.redrawTimerBar();
      const compact = this.layoutH < 480 || this.layoutW < 860;
      const leftW = Math.floor(this.layoutW * (compact ? 0.3 : 0.295));
      const toolsH = Math.max(72, Math.floor((this.layoutH - (compact ? 60 : 80)) * 0.26));
      this.redrawTempBar(leftW, toolsH, Math.min(toolsH - 14, compact ? 52 : 68));
      this.syncWindowGameState();
    }
    update(_time, delta) {
      this.stepSimulation(Math.min(delta / 1e3, 0.1));
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser5.default.Scene {
    bg;
    chef;
    counter;
    trna;
    titleGroup;
    bubbles = [];
    starting = false;
    resizeHandler;
    elapsed = 0;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.starting = false;
      this.bubbles = [];
      this.elapsed = 0;
    }
    create() {
      const { width, height } = this.scale;
      this.bg = this.add.image(width / 2, height / 2, "cytoplasm_bg");
      for (let i = 0; i < 16; i++) {
        const bx = import_phaser5.default.Math.Between(40, Math.max(80, width - 40));
        const by = import_phaser5.default.Math.Between(40, Math.max(80, height - 40));
        const radius = import_phaser5.default.Math.Between(6, 18);
        const arc = this.add.circle(bx, by, radius, 6809849, import_phaser5.default.Math.FloatBetween(0.08, 0.22));
        arc.setStrokeStyle(1.5, 10875900, 0.35);
        this.bubbles.push({
          gfx: arc,
          speed: import_phaser5.default.Math.FloatBetween(14, 34),
          wobblePhase: import_phaser5.default.Math.FloatBetween(0, Math.PI * 2),
          baseX: bx
        });
      }
      this.counter = this.add.image(width * 0.5, height * 0.78, "ribosome_counter");
      this.chef = this.add.image(width * 0.24, height * 0.76, "chef_ribosome");
      this.trna = this.add.image(width * 0.76, height * 0.68, "trna_carrier");
      this.titleGroup = this.add.container(width / 2, height / 2);
      this.buildTitleUI();
      this.layoutScene(width, height);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.input.keyboard?.on("keydown-ENTER", () => this.startShift());
      this.input.keyboard?.on("keydown-SPACE", () => this.startShift());
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      if (window.game) {
        window.game.state.screen = "title";
        window.game.state.score = 0;
        window.game.state.lives = 3;
      }
    }
    buildTitleUI() {
      this.titleGroup.removeAll(true);
      const { width, height } = this.scale;
      const compact = height < 460 || width < 700;
      const panelW = Math.min(width - 36, compact ? 580 : 680);
      const panelH = Math.min(height - 28, compact ? 310 : 390);
      const panel = this.add.graphics();
      panel.fillStyle(402222, 0.84);
      panel.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 24);
      panel.lineStyle(3.5, 2282478, 0.85);
      panel.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 24);
      this.titleGroup.add(panel);
      const titleSize = compact ? 32 : 46;
      const title = this.add.text(0, -panelH / 2 + (compact ? 36 : 50), "RIBOSOME CODON KITCHEN", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: `${titleSize}px`,
        color: "#ffe66d",
        stroke: "#041d26",
        strokeThickness: 7
      }).setOrigin(0.5);
      const subtitle = this.add.text(0, title.y + (compact ? 28 : 38), "Transcribe DNA  \u2022  Translate on Ribosome  \u2022  Fold Vital Proteins!", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: `${compact ? 13 : 16}px`,
        color: "#a5f3fc"
      }).setOrigin(0.5);
      this.titleGroup.add([title, subtitle]);
      const steps = [
        { num: "1", title: "TRANSCRIBE", desc: "DNA \u2192 mRNA\n(A\u2192U, T\u2192A, C\u2194G)", color: 16758531 },
        { num: "2", title: "CODON WHEEL", desc: "Start at AUG\nSummon tRNA Beads", color: 54015 },
        { num: "3", title: "RELEASE!", desc: "Stop at UAA/UAG/UGA\nShip Folded Protein", color: 5431399 }
      ];
      const stepW = (panelW - 56) / 3;
      const stepH = compact ? 84 : 104;
      const stepY = compact ? -10 : -8;
      steps.forEach((st, idx) => {
        const sx = -panelW / 2 + 28 + stepW * idx + stepW / 2;
        const box = this.add.graphics();
        box.fillStyle(734533, 0.92);
        box.fillRoundedRect(sx - stepW / 2 + 4, stepY - stepH / 2, stepW - 8, stepH, 14);
        box.lineStyle(2.5, st.color, 0.9);
        box.strokeRoundedRect(sx - stepW / 2 + 4, stepY - stepH / 2, stepW - 8, stepH, 14);
        const badge = this.add.circle(sx - stepW / 2 + 24, stepY - stepH / 2 + 22, 13, st.color);
        const badgeNum = this.add.text(badge.x, badge.y, st.num, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "15px",
          color: "#042029"
        }).setOrigin(0.5);
        const stHead = this.add.text(sx + 10, stepY - stepH / 2 + 22, st.title, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: `${compact ? 14 : 16}px`,
          color: "#ffffff"
        }).setOrigin(0.5);
        const stDesc = this.add.text(sx, stepY + 14, st.desc, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: `${compact ? 11 : 13}px`,
          color: "#d8f8ff",
          align: "center"
        }).setOrigin(0.5);
        this.titleGroup.add([box, badge, badgeNum, stHead, stDesc]);
      });
      const save = this.registry.get("saveData");
      const bestScore = save?.highScore ?? 0;
      const bestShift = save?.bestShift ?? 1;
      const recordText = this.add.text(
        0,
        stepY + stepH / 2 + (compact ? 16 : 22),
        bestScore > 0 ? `Best Score: ${bestScore}   \u2022   Highest Shift: ${bestShift}` : "Tap or Click Controls  \u2022  Optional A / U / C / G Keys",
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: `${compact ? 11 : 13}px`,
          color: "#fde68a"
        }
      ).setOrigin(0.5);
      this.titleGroup.add(recordText);
      const btnW = compact ? 220 : 260;
      const btnH = compact ? 52 : 62;
      const btnY = panelH / 2 - (compact ? 42 : 52);
      const btnContainer = this.add.container(0, btnY);
      const btnBg = this.add.graphics();
      const drawBtn = (hover, down) => {
        btnBg.clear();
        btnBg.fillStyle(269606, 0.8);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 5, btnW, btnH, 18);
        btnBg.fillStyle(down ? 3458905 : hover ? 7268223 : 5431399, 1);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2 + (down ? 3 : 0), btnW, btnH, 18);
        btnBg.lineStyle(3.5, 16777215, 0.95);
        btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2 + (down ? 3 : 0), btnW, btnH, 18);
      };
      drawBtn(false, false);
      const btnLabel = this.add.text(0, 0, "START SHIFT", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: `${compact ? 24 : 28}px`,
        color: "#042a15",
        stroke: "#eafff0",
        strokeThickness: 3
      }).setOrigin(0.5);
      const btnHit = this.add.zone(0, 0, btnW, btnH).setInteractive({ useHandCursor: true });
      btnHit.on("pointerover", () => drawBtn(true, false));
      btnHit.on("pointerout", () => drawBtn(false, false));
      btnHit.on("pointerdown", () => {
        drawBtn(true, true);
        this.startShift();
      });
      btnContainer.add([btnBg, btnLabel, btnHit]);
      this.titleGroup.add(btnContainer);
    }
    layoutScene(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      const spriteScale = Math.min(w / 1280, h / 720);
      this.counter.setPosition(w * 0.5, h * 0.82).setScale(Math.max(0.32, spriteScale * 0.58));
      this.chef.setPosition(w * 0.14, h * 0.78).setScale(Math.max(0.28, spriteScale * 0.48));
      this.trna.setPosition(w * 0.87, h * 0.74).setScale(Math.max(0.28, spriteScale * 0.56));
      this.titleGroup.setPosition(w / 2, h * 0.47);
      this.buildTitleUI();
    }
    startShift() {
      if (this.starting) return;
      this.starting = true;
      audioManager.unlockAndStartBgm(this);
      audioManager.playSfx(this, "sfx_order_bell", 0.7);
      this.scene.start("KitchenScene");
    }
    update(_time, delta) {
      const dt = delta / 1e3;
      this.elapsed += dt;
      const h = this.scale.height;
      for (const b of this.bubbles) {
        b.gfx.y -= b.speed * dt;
        b.gfx.x = b.baseX + Math.sin(this.elapsed * 1.4 + b.wobblePhase) * 10;
        if (b.gfx.y < -24) {
          b.gfx.y = h + 24;
        }
      }
      if (this.chef) {
        this.chef.y = h * 0.78 + Math.sin(this.elapsed * 3) * 6;
      }
      if (this.trna) {
        this.trna.y = h * 0.74 + Math.cos(this.elapsed * 2.4) * 8;
        this.trna.rotation = Math.sin(this.elapsed * 1.8) * 0.08;
      }
    }
  };

  // src/main.ts
  var initialHandle = {
    state: {
      screen: "title",
      score: 0,
      lives: 3,
      atp: 0,
      shift: 1,
      ordersCompleted: 0,
      ordersTarget: 3,
      activeOrderName: "",
      activeCodon: "",
      transcribeProgress: 0,
      transcribeTotal: 0,
      chainLength: 0,
      temperature: 37,
      isJammed: false,
      recycleReady: true,
      upgrades: { turboSpinner: 0, autoProofreader: 0, wideConveyor: 0 },
      player: { x: 0, y: 0 }
    },
    sim(seconds) {
      const kitchen = game.scene.getScene("KitchenScene");
      if (kitchen && game.scene.isActive("KitchenScene")) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          kitchen.stepSimulation(dt);
        }
      }
    },
    pause() {
      game.loop.sleep();
    },
    resume() {
      game.loop.wake();
    }
  };
  window.game = initialHandle;
  var config = {
    type: import_phaser6.default.AUTO,
    parent: "game-root",
    backgroundColor: "#07222b",
    scale: {
      mode: import_phaser6.default.Scale.RESIZE,
      autoCenter: import_phaser6.default.Scale.NO_CENTER,
      width: window.innerWidth,
      height: window.innerHeight
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    audio: {
      disableWebAudio: false
    },
    scene: [BootScene, TitleScene, KitchenScene]
  };
  var game = new import_phaser6.default.Game(config);
  game.events.once(import_phaser6.default.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
      canvas.addEventListener("webglcontextrestored", () => {
        if (game.isBooted) {
          game.scale.refresh();
        }
      });
    }
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWhtaFk0aS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2NlbmVzL0tpdGNoZW5TY2VuZS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2NvbXBvbmVudHMvQ29kb25XaGVlbC50cyIsICIuLi9zcmMvZGF0YS9iaW9sb2d5LnRzIiwgIi4uL3NyYy9zY2VuZXMvVGl0bGVTY2VuZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgS2l0Y2hlblNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvS2l0Y2hlblNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IEdhbWVIYW5kbGUgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgaW5pdGlhbEhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgc3RhdGU6IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgc2NvcmU6IDAsXG4gICAgbGl2ZXM6IDMsXG4gICAgYXRwOiAwLFxuICAgIHNoaWZ0OiAxLFxuICAgIG9yZGVyc0NvbXBsZXRlZDogMCxcbiAgICBvcmRlcnNUYXJnZXQ6IDMsXG4gICAgYWN0aXZlT3JkZXJOYW1lOiAnJyxcbiAgICBhY3RpdmVDb2RvbjogJycsXG4gICAgdHJhbnNjcmliZVByb2dyZXNzOiAwLFxuICAgIHRyYW5zY3JpYmVUb3RhbDogMCxcbiAgICBjaGFpbkxlbmd0aDogMCxcbiAgICB0ZW1wZXJhdHVyZTogMzcsXG4gICAgaXNKYW1tZWQ6IGZhbHNlLFxuICAgIHJlY3ljbGVSZWFkeTogdHJ1ZSxcbiAgICB1cGdyYWRlczogeyB0dXJib1NwaW5uZXI6IDAsIGF1dG9Qcm9vZnJlYWRlcjogMCwgd2lkZUNvbnZleW9yOiAwIH0sXG4gICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgfSxcbiAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgIGNvbnN0IGtpdGNoZW4gPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdLaXRjaGVuU2NlbmUnKSBhcyBLaXRjaGVuU2NlbmUgfCB1bmRlZmluZWQ7XG4gICAgaWYgKGtpdGNoZW4gJiYgZ2FtZS5zY2VuZS5pc0FjdGl2ZSgnS2l0Y2hlblNjZW5lJykpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGtpdGNoZW4uc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH1cbiAgfSxcbiAgcGF1c2UoKSB7XG4gICAgZ2FtZS5sb29wLnNsZWVwKCk7XG4gIH0sXG4gIHJlc3VtZSgpIHtcbiAgICBnYW1lLmxvb3Aud2FrZSgpO1xuICB9LFxufTtcblxud2luZG93LmdhbWUgPSBpbml0aWFsSGFuZGxlO1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcyMjJiJyxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICB9LFxuICByZW5kZXI6IHtcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICB9LFxuICBhdWRpbzoge1xuICAgIGRpc2FibGVXZWJBdWRpbzogZmFsc2UsXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBUaXRsZVNjZW5lLCBLaXRjaGVuU2NlbmVdLFxufTtcblxuY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4vLyBXZWJHTCBjb250ZXh0LWxvc3MgcmVzaWxpZW5jZVxuZ2FtZS5ldmVudHMub25jZShQaGFzZXIuQ29yZS5FdmVudHMuUkVBRFksICgpID0+IHtcbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgaWYgKGdhbWUuaXNCb290ZWQpIHtcbiAgICAgICAgZ2FtZS5zY2FsZS5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cbn0pO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTYXZlRGF0YSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb290U2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiwgd2lkdGgsIGhlaWdodCwgMHgwNzIyMmIpO1xuICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiArIDI0LCAyODAsIDE4LCAweDBlM2I0OSkuc2V0U3Ryb2tlU3R5bGUoMiwgMHgzOGJkZjgpO1xuICAgIGNvbnN0IGJhckZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggLyAyIC0gMTM2LCBoZWlnaHQgLyAyICsgMjQsIDAsIDEyLCAweDUyZTA2Nykuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQod2lkdGggLyAyLCBoZWlnaHQgLyAyIC0gMTIsICdXYXJtaW5nIHVwIFJpYm9zb21lLi4uJywge1xuICAgICAgICBmb250RmFtaWx5OiAnc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2E1ZjNmYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsICh2YWw6IG51bWJlcikgPT4ge1xuICAgICAgYmFyRmlsbC53aWR0aCA9IDI3MiAqIHZhbDtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5vbignY29tcGxldGUnLCAoKSA9PiB7XG4gICAgICBiZy5kZXN0cm95KCk7XG4gICAgICBiYXJCZy5kZXN0cm95KCk7XG4gICAgICBiYXJGaWxsLmRlc3Ryb3koKTtcbiAgICAgIGxhYmVsLmRlc3Ryb3koKTtcbiAgICB9KTtcblxuICAgIC8vIFZpc3VhbCBhc3NldHNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2N5dG9wbGFzbV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvY3l0b3BsYXNtX2tpdGNoZW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaGVmX3JpYm9zb21lJywgJ2Fzc2V0cy9zcHJpdGVzL2NoZWZfcmlib3NvbWUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyaWJvc29tZV9jb3VudGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3JpYm9zb21lX2NvdW50ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0cm5hX2NhcnJpZXInLCAnYXNzZXRzL3Nwcml0ZXMvdHJuYV9jYXJyaWVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29vbGluZ192ZW50JywgJ2Fzc2V0cy9zcHJpdGVzL2Nvb2xpbmdfdmVudC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JlY3ljbGVfZW56eW1lJywgJ2Fzc2V0cy9zcHJpdGVzL3JlY3ljbGVfZW56eW1lLnBuZycpO1xuXG4gICAgLy8gQXVkaW8gYXNzZXRzXG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdraXRjaGVuX2JnbScsICdhc3NldHMvYXVkaW8va2l0Y2hlbl9iZ20ubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfYmFzZV9jbGljaycsICdhc3NldHMvYXVkaW8vc2Z4X2Jhc2VfY2xpY2sud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfd2hlZWxfdGljaycsICdhc3NldHMvYXVkaW8vc2Z4X3doZWVsX3RpY2sud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfYmVhZF9zbmFwJywgJ2Fzc2V0cy9hdWRpby9zZnhfYmVhZF9zbmFwLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X21pc3Rha2UnLCAnYXNzZXRzL2F1ZGlvL3NmeF9taXN0YWtlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X29yZGVyX2JlbGwnLCAnYXNzZXRzL2F1ZGlvL3NmeF9vcmRlcl9iZWxsLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2Nvb2xfdmVudCcsICdhc3NldHMvYXVkaW8vc2Z4X2Nvb2xfdmVudC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9yZWN5Y2xlJywgJ2Fzc2V0cy9hdWRpby9zZnhfcmVjeWNsZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9hbGVydCcsICdhc3NldHMvYXVkaW8vc2Z4X2FsZXJ0LndhdicpO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGNyZWF0ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBsZXQgc2F2ZURhdGE6IFNhdmVEYXRhIHwgbnVsbCA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGZvbnRMb2FkcyA9IGRvY3VtZW50LmZvbnRzXG4gICAgICAgID8gUHJvbWlzZS5hbGwoW1xuICAgICAgICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnNDAwIDMycHggTGlsaXRhT25lJyksXG4gICAgICAgICAgICBkb2N1bWVudC5mb250cy5sb2FkKCc0MDAgMTZweCBWYXJlbGFSb3VuZCcpLFxuICAgICAgICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnNzAwIDE2cHggU3BhY2VNb25vJyksXG4gICAgICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgICBdKVxuICAgICAgICA6IFByb21pc2UucmVzb2x2ZSgpO1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtmb250TG9hZHMsIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDkwMCkpXSk7XG4gICAgICBzYXZlRGF0YSA9IGF3YWl0IGxvYWRTYXZlRGF0YSgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgc2F2ZURhdGEgPSBudWxsO1xuICAgIH1cblxuICAgIGlmIChzYXZlRGF0YSkge1xuICAgICAgdGhpcy5yZWdpc3RyeS5zZXQoJ3NhdmVEYXRhJywgc2F2ZURhdGEpO1xuICAgIH1cblxuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3JpYm9zb21lX2NvZG9uX2tpdGNoZW5fc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RTaGlmdDogMSxcbiAgdG90YWxQcm90ZWluczogMCxcbn07XG5cbmNvbnN0IG1lbW9yeVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZnVuY3Rpb24gcmVhZExvY2FsRmFsbGJhY2s8VD4oa2V5OiBzdHJpbmcsIGZhbGxiYWNrOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdykgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICBjb25zdCBtZW0gPSBtZW1vcnlTdG9yZS5nZXQoa2V5KTtcbiAgICBpZiAobWVtKSB7XG4gICAgICB0cnkge1xuICAgICAgICByZXR1cm4gSlNPTi5wYXJzZShtZW0pIGFzIFQ7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuIGZhbGxiYWNrO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICByZXR1cm4gZmFsbGJhY2s7XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxGYWxsYmFjayhrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgY29uc3Qgc3RyID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICBtZW1vcnlTdG9yZS5zZXQoa2V5LCBzdHIpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHN0cik7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgXHUyMDE0IG1lbW9yeVN0b3JlIHJldGFpbnMgc3RhdGVcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgbGV0IHJhdzogUGFydGlhbDxTYXZlRGF0YT4gfCBudWxsID0gbnVsbDtcbiAgICBpZiAoc3RvcmFnZSkge1xuICAgICAgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQ8UGFydGlhbDxTYXZlRGF0YT4gfCBudWxsPihTVE9SQUdFX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJhdyA9IHJlYWRMb2NhbEZhbGxiYWNrPFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbD4oU1RPUkFHRV9LRVksIG51bGwpO1xuICAgIH1cbiAgICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiBERUZBVUxUX1NBVkUuc2NoZW1hVmVyc2lvbixcbiAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5oaWdoU2NvcmUpKSA6IDAsXG4gICAgICBiZXN0U2hpZnQ6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFNoaWZ0KSA/IE1hdGgubWF4KDEsIE51bWJlcihyYXcuYmVzdFNoaWZ0KSkgOiAxLFxuICAgICAgdG90YWxQcm90ZWluczogTnVtYmVyLmlzRmluaXRlKHJhdy50b3RhbFByb3RlaW5zKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcudG90YWxQcm90ZWlucykpIDogMCxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGNvbnN0IHBheWxvYWQ6IFNhdmVEYXRhID0ge1xuICAgIHNjaGVtYVZlcnNpb246IERFRkFVTFRfU0FWRS5zY2hlbWFWZXJzaW9uLFxuICAgIGhpZ2hTY29yZTogTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihkYXRhLmhpZ2hTY29yZSkpLFxuICAgIGJlc3RTaGlmdDogTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihkYXRhLmJlc3RTaGlmdCkpLFxuICAgIHRvdGFsUHJvdGVpbnM6IE1hdGgubWF4KDAsIE1hdGguZmxvb3IoZGF0YS50b3RhbFByb3RlaW5zKSksXG4gIH07XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICBzdG9yYWdlLnNldChTVE9SQUdFX0tFWSwgcGF5bG9hZCkuY2F0Y2goKCkgPT4ge30pO1xuICB9IGVsc2Uge1xuICAgIHdyaXRlTG9jYWxGYWxsYmFjayhTVE9SQUdFX0tFWSwgcGF5bG9hZCk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0dGVyOiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICgpID0+ICh7IFtTVE9SQUdFX0tFWV06IGdldHRlcigpIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcbiAgfVxuICByZXR1cm4gKCkgPT4ge307XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB2aWJyYXRlTGlnaHQobXMgPSAxNCk6IHZvaWQge1xuICB0cnkge1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4obXMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBVbnN1cHBvcnRlZFxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgQ29kb25XaGVlbCB9IGZyb20gJy4uL2NvbXBvbmVudHMvQ29kb25XaGVlbCc7XG5pbXBvcnQge1xuICBCQVNFX0NPTE9SUyxcbiAgQkFTRV9URVhUX0NPTE9SUyxcbiAgZ2V0QW50aWNvZG9uLFxuICBnZXRSZWNpcGVzRm9yU2hpZnQsXG4gIGxvb2t1cENvZG9uLFxuICB0cmFuc2NyaWJlQmFzZSxcbiAgdHJhbnNjcmliZUNvZG9uLFxufSBmcm9tICcuLi9kYXRhL2Jpb2xvZ3knO1xuaW1wb3J0IHsgcGVyc2lzdFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlLCB2aWJyYXRlTGlnaHQgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBDb2RvblRpY2tldCwgRG5hQmFzZSwgUHJvdGVpblJlY2lwZSwgUm5hQmFzZSwgU2F2ZURhdGEsIFVwZ3JhZGVTdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEJ1YmJsZVNwZWMge1xuICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIGJhc2VYOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBLaXRjaGVuU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICAvLyBDb3JlIGdhbWVwbGF5IHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuU3RhdGU6ICdwbGF5aW5nJyB8ICdzaG9wJyB8ICdnYW1lb3ZlcicgPSAncGxheWluZyc7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGF0cCA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIHNoaWZ0ID0gMTtcbiAgcHJpdmF0ZSB0b3RhbFByb3RlaW5zID0gMDtcblxuICBwcml2YXRlIHNoaWZ0UmVjaXBlczogUHJvdGVpblJlY2lwZVtdID0gW107XG4gIHByaXZhdGUgb3JkZXJJbmRleCA9IDA7XG4gIHByaXZhdGUgY3VycmVudFJlY2lwZSE6IFByb3RlaW5SZWNpcGU7XG4gIHByaXZhdGUgb3JkZXJUaW1lTGVmdCA9IDc1O1xuICBwcml2YXRlIG9yZGVyVGltZU1heCA9IDc1O1xuXG4gIC8vIFN0YWdlIDE6IFRyYW5zY3JpcHRpb24gc3RhdGVcbiAgcHJpdmF0ZSBkbmFGbGF0OiBEbmFCYXNlW10gPSBbXTtcbiAgcHJpdmF0ZSB0cmFuc2NyaWJlZFJuYTogUm5hQmFzZVtdID0gW107XG4gIHByaXZhdGUgdHJhbnNjcmliZWRUcmlwbGV0c0NvdW50ID0gMDtcblxuICAvLyBTdGFnZSAyOiBUcmFuc2xhdGlvbiBjb252ZXlvciBzdGF0ZVxuICBwcml2YXRlIGNvbnZleW9yVGlja2V0czogQ29kb25UaWNrZXRbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZVRpY2tldEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBjaGFpbkJlYWRzOiB7IGNvZGU6IHN0cmluZzsgY29sb3I6IG51bWJlciB9W10gPSBbXTtcbiAgcHJpdmF0ZSBuZXh0VGlja2V0SWQgPSAxO1xuXG4gIC8vIEhhemFyZHMgJiBQb3dlcnVwc1xuICBwcml2YXRlIHRlbXBlcmF0dXJlID0gMzc7XG4gIHByaXZhdGUgdGhlcm1hbFNwaWtlQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgdGhlcm1hbENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBpc0phbW1lZCA9IGZhbHNlO1xuICBwcml2YXRlIGphbVRpbWVyID0gMDtcbiAgcHJpdmF0ZSByZWN5Y2xlQ2hhcmdlID0gMjsgLy8gUmVhZHkgYXQgMi8yXG4gIHByaXZhdGUgcHJvb2ZyZWFkZXJMZWZ0ID0gMDtcblxuICAvLyBVcGdyYWRlc1xuICBwcml2YXRlIHVwZ3JhZGVzOiBVcGdyYWRlU3RhdGUgPSB7XG4gICAgdHVyYm9TcGlubmVyOiAwLFxuICAgIGF1dG9Qcm9vZnJlYWRlcjogMCxcbiAgICB3aWRlQ29udmV5b3I6IDAsXG4gIH07XG5cbiAgLy8gUGVyc2lzdGVuY2VcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IHNjaGVtYVZlcnNpb246IDEsIGhpZ2hTY29yZTogMCwgYmVzdFNoaWZ0OiAxLCB0b3RhbFByb3RlaW5zOiAwIH07XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZT86ICgpID0+IHZvaWQ7XG5cbiAgLy8gU2NlbmUgZGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgaGVhdE92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGJ1YmJsZXM6IEJ1YmJsZVNwZWNbXSA9IFtdO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIC8vIEhVRFxuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2hpZnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3JkZXJDb3VudFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhdHBUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGl2ZXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGltZXJCYXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIExlZnQgU3RhdGlvbjogVHJhbnNjcmlwdGlvblxuICBwcml2YXRlIGxlZnRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGxlZnRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvcmRlclRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG9yZGVyU3ViVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByb29mQmFkZ2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RyYW5kQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBrZXlSdWxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJhc2VCdXR0b25zQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBCb3R0b20tTGVmdDogVG9vbHMgJiBIYXphcmRzXG4gIHByaXZhdGUgdG9vbHNDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRvb2xzQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdmVudFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0ZW1wQmFyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRlbXBMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlY3ljbGVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmVjeWNsZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdmVudFNwaW5WZWwgPSAwLjY7XG5cbiAgLy8gQ2VudGVyIFN0YXRpb246IFJpYm9zb21lIENvbnZleW9yICYgUG9seXBlcHRpZGUgQ2hhaW5cbiAgcHJpdmF0ZSBjZW50ZXJDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNoYWluQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBjb3VudGVyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNoZWZTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY29udmV5b3JDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGFjdGlvbkJ0bkNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYWN0aW9uQnRuR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGFjdGlvbkJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhY3Rpb25CdG5ab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgLy8gUmlnaHQgU3RhdGlvbjogQ29kb24gV2hlZWxcbiAgcHJpdmF0ZSByaWdodENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcmlnaHRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3aGVlbFRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHdoZWVsUmVhZG91dFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjb2RvbldoZWVsITogQ29kb25XaGVlbDtcblxuICAvLyBGbG9hdGluZyBmZWVkYmFjayAmIE92ZXJsYXlzXG4gIHByaXZhdGUgZnhMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbW9kYWxPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBMYXlvdXQgbWV0cmljc1xuICBwcml2YXRlIGxheW91dFcgPSAxMjgwO1xuICBwcml2YXRlIGxheW91dEggPSA3MjA7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0tpdGNoZW5TY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuYXRwID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLnNoaWZ0ID0gMTtcbiAgICB0aGlzLnRvdGFsUHJvdGVpbnMgPSAwO1xuICAgIHRoaXMudXBncmFkZXMgPSB7IHR1cmJvU3Bpbm5lcjogMCwgYXV0b1Byb29mcmVhZGVyOiAwLCB3aWRlQ29udmV5b3I6IDAgfTtcbiAgICB0aGlzLmJ1YmJsZXMgPSBbXTtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMudGVtcGVyYXR1cmUgPSAzNztcbiAgICB0aGlzLnRoZXJtYWxTcGlrZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMudGhlcm1hbENvb2xkb3duID0gMTQ7XG4gICAgdGhpcy5pc0phbW1lZCA9IGZhbHNlO1xuICAgIHRoaXMuamFtVGltZXIgPSAxODtcbiAgICB0aGlzLnJlY3ljbGVDaGFyZ2UgPSAyO1xuICAgIHRoaXMubmV4dFRpY2tldElkID0gMTtcbiAgICB0aGlzLnZlbnRTcGluVmVsID0gMC42O1xuXG4gICAgY29uc3QgcmVnU2F2ZSA9IHRoaXMucmVnaXN0cnkuZ2V0KCdzYXZlRGF0YScpIGFzIFNhdmVEYXRhIHwgdW5kZWZpbmVkO1xuICAgIGlmIChyZWdTYXZlKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhID0geyAuLi5yZWdTYXZlIH07XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgdGhpcy5sYXlvdXRXID0gd2lkdGg7XG4gICAgdGhpcy5sYXlvdXRIID0gaGVpZ2h0O1xuXG4gICAgLy8gQmFja2dyb3VuZCArIGJ1YmJsZXNcbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2Uod2lkdGggLyAyLCBoZWlnaHQgLyAyLCAnY3l0b3BsYXNtX2JnJykuc2V0RGVwdGgoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB7XG4gICAgICBjb25zdCBieCA9IFBoYXNlci5NYXRoLkJldHdlZW4oMzAsIE1hdGgubWF4KDYwLCB3aWR0aCAtIDMwKSk7XG4gICAgICBjb25zdCBieSA9IFBoYXNlci5NYXRoLkJldHdlZW4oMzAsIE1hdGgubWF4KDYwLCBoZWlnaHQgLSAzMCkpO1xuICAgICAgY29uc3QgYXJjID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZShieCwgYnksIFBoYXNlci5NYXRoLkJldHdlZW4oNSwgMTQpLCAweDY3ZThmOSwgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMDYsIDAuMTYpKVxuICAgICAgICAuc2V0RGVwdGgoMSk7XG4gICAgICB0aGlzLmJ1YmJsZXMucHVzaCh7XG4gICAgICAgIGdmeDogYXJjLFxuICAgICAgICBzcGVlZDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEyLCAyOCksXG4gICAgICAgIHBoYXNlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpLFxuICAgICAgICBiYXNlWDogYngsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmhlYXRPdmVybGF5ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUod2lkdGggLyAyLCBoZWlnaHQgLyAyLCB3aWR0aCwgaGVpZ2h0LCAweGZmNWExZiwgMClcbiAgICAgIC5zZXREZXB0aCgyKTtcblxuICAgIC8vIEJ1aWxkIGFsbCBzY2VuZSBjb250YWluZXJzXG4gICAgdGhpcy5idWlsZFRvcEh1ZCgpO1xuICAgIHRoaXMuYnVpbGRMZWZ0U3RhdGlvbigpO1xuICAgIHRoaXMuYnVpbGRUb29sc0RvY2soKTtcbiAgICB0aGlzLmJ1aWxkQ2VudGVyU3RhdGlvbigpO1xuICAgIHRoaXMuYnVpbGRSaWdodFN0YXRpb24oKTtcblxuICAgIHRoaXMuZnhMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0MCk7XG4gICAgdGhpcy5tb2RhbE92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNjApLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gU3RhcnQgU2hpZnQgMVxuICAgIHRoaXMuc3RhcnRTaGlmdCgxKTtcbiAgICB0aGlzLmxheW91dFNjZW5lKHdpZHRoLCBoZWlnaHQpO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIChBIC8gVSAvIEMgLyBHICsgU3BhY2UvRW50ZXIgZm9yIHJlbGVhc2UpXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24nLCAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IGtleSA9IGV2LmtleS50b1VwcGVyQ2FzZSgpO1xuICAgICAgaWYgKGtleSA9PT0gJ0EnIHx8IGtleSA9PT0gJ1UnIHx8IGtleSA9PT0gJ0MnIHx8IGtleSA9PT0gJ0cnKSB7XG4gICAgICAgIGF1ZGlvTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICAgICAgaWYgKHRoaXMudHJhbnNjcmliZWRSbmEubGVuZ3RoIDwgdGhpcy5kbmFGbGF0Lmxlbmd0aCkge1xuICAgICAgICAgIHRoaXMuaGFuZGxlVHJhbnNjcmliZUlucHV0KGtleSBhcyBSbmFCYXNlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmNvZG9uV2hlZWwuaW5wdXRCYXNlRnJvbUtleWJvYXJkKGtleSBhcyBSbmFCYXNlKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVDZW50ZXJBY3Rpb25DbGljaygpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUmVzaXplIGxpc3RlbmVyIHdpdGggY2xlYW4gdGVhcmRvd25cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgLy8gQXV0by1zYXZlIGxpZmVjeWNsZVxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5nZXRVcGRhdGVkU2F2ZURhdGEoKSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc3luY1dpbmRvd0dhbWVTdGF0ZSgpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBCVUlMRCBVSSAmIFNUQVRJT05TXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIGJ1aWxkVG9wSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDI1KTtcbiAgICB0aGlzLmh1ZEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIGNvbnN0IHN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIHN0cm9rZTogJyMwNDFkMjYnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH07XG5cbiAgICB0aGlzLnNoaWZ0VGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NISUZUIDEnLCB7IC4uLnN0eWxlLCBjb2xvcjogJyM2N2U4ZjknIH0pLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMub3JkZXJDb3VudFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdPUkRFUlMgMC8zJywgc3R5bGUpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuc2NvcmVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU0NPUkUgMCcsIHsgLi4uc3R5bGUsIGNvbG9yOiAnI2ZkZTY4YScgfSkuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5hdHBUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnXHUyNkExIDAgQVRQJywgeyAuLi5zdHlsZSwgY29sb3I6ICcjODZlZmFjJyB9KS5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmxpdmVzVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1x1MjY2NVx1MjY2NVx1MjY2NScsIHsgLi4uc3R5bGUsIGNvbG9yOiAnI2ZmNTk2NCcsIGZvbnRTaXplOiAnMjBweCcgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnRpbWVyQmFyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBhdWRpb01hbmFnZXIuaXNNdXRlZCgpID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJywge1xuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IGF1ZGlvTWFuYWdlci50b2dnbGVNdXRlKHRoaXMpO1xuICAgICAgdGhpcy5tdXRlQnRuLnNldFRleHQobXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmh1ZEJnLFxuICAgICAgdGhpcy5zaGlmdFRleHQsXG4gICAgICB0aGlzLm9yZGVyQ291bnRUZXh0LFxuICAgICAgdGhpcy5zY29yZVRleHQsXG4gICAgICB0aGlzLmF0cFRleHQsXG4gICAgICB0aGlzLmxpdmVzVGV4dCxcbiAgICAgIHRoaXMudGltZXJCYXJHZngsXG4gICAgICB0aGlzLm11dGVCdG4sXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTGVmdFN0YXRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5sZWZ0Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE1KTtcbiAgICB0aGlzLmxlZnRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLm9yZGVyVGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdJTlNVTElOLUEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogJyNmZmU2NmQnLFxuICAgICAgICBzdHJva2U6ICcjMDQxZDI2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMub3JkZXJTdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdCbG9vZCBTdWdhciBIb3Jtb25lJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNhNWYzZmMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMucHJvb2ZCYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICB0aGlzLnN0cmFuZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIHRoaXMua2V5UnVsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0ROQVx1MjE5Mm1STkE6ICBBXHUyMTkyVSAgXHUyMDIyICBUXHUyMTkyQSAgXHUyMDIyICBDXHUyMTk0RycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjYmFlNmZkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmJhc2VCdXR0b25zQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgdGhpcy5sZWZ0Q29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmxlZnRCZyxcbiAgICAgIHRoaXMub3JkZXJUaXRsZVRleHQsXG4gICAgICB0aGlzLm9yZGVyU3ViVGV4dCxcbiAgICAgIHRoaXMucHJvb2ZCYWRnZVRleHQsXG4gICAgICB0aGlzLnN0cmFuZENvbnRhaW5lcixcbiAgICAgIHRoaXMua2V5UnVsZVRleHQsXG4gICAgICB0aGlzLmJhc2VCdXR0b25zQ29udGFpbmVyLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRvb2xzRG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLnRvb2xzQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE2KTtcbiAgICB0aGlzLnRvb2xzQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy52ZW50U3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnY29vbGluZ192ZW50JylcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy52ZW50U3ByaXRlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuaGFuZGxlQ29vbGluZ1ZlbnRDbGljaygpKTtcblxuICAgIHRoaXMudGVtcEJhckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50ZW1wTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzM3XHUwMEIwQyBDT09MJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNhNWYzZmMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMucmVjeWNsZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3JlY3ljbGVfZW56eW1lJylcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5yZWN5Y2xlU3ByaXRlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuaGFuZGxlUmVjeWNsZUNsaWNrKCkpO1xuXG4gICAgdGhpcy5yZWN5Y2xlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NBTFZBR0VcXG5SRUFEWSEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyM4NmVmYWMnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50b29sc0NvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy50b29sc0JnLFxuICAgICAgdGhpcy52ZW50U3ByaXRlLFxuICAgICAgdGhpcy50ZW1wQmFyR2Z4LFxuICAgICAgdGhpcy50ZW1wTGFiZWwsXG4gICAgICB0aGlzLnJlY3ljbGVTcHJpdGUsXG4gICAgICB0aGlzLnJlY3ljbGVMYWJlbCxcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDZW50ZXJTdGF0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMuY2VudGVyQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMuY2hhaW5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5jb3VudGVyU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAncmlib3NvbWVfY291bnRlcicpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuY291bnRlclNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5pc0phbW1lZCkgdGhpcy51bmphbUNvbnZleW9yKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY2hlZlNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjaGVmX3JpYm9zb21lJyk7XG4gICAgdGhpcy5jb252ZXlvckNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIC8vIENlbnRlciBBY3Rpb24gQnV0dG9uIChSZWxlYXNlIFByb3RlaW4gLyBGaXggTXV0YXRpb24gLyBVbmphbSAvIEFjdGl2ZSBDb2RvbiBHdWlkZSlcbiAgICB0aGlzLmFjdGlvbkJ0bkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmFjdGlvbkJ0bkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5hY3Rpb25CdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdUcmFuc2NyaWJlIEROQSBvbiBMZWZ0IFx1MjE5MicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMwNDFkMjYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYWN0aW9uQnRuWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMjYwLCA1Mikuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuYWN0aW9uQnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmhhbmRsZUNlbnRlckFjdGlvbkNsaWNrKCkpO1xuICAgIHRoaXMuYWN0aW9uQnRuQ29udGFpbmVyLmFkZChbdGhpcy5hY3Rpb25CdG5HZngsIHRoaXMuYWN0aW9uQnRuVGV4dCwgdGhpcy5hY3Rpb25CdG5ab25lXSk7XG5cbiAgICB0aGlzLmNlbnRlckNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5jaGFpbkNvbnRhaW5lcixcbiAgICAgIHRoaXMuY2hlZlNwcml0ZSxcbiAgICAgIHRoaXMuY291bnRlclNwcml0ZSxcbiAgICAgIHRoaXMuY29udmV5b3JDb250YWluZXIsXG4gICAgICB0aGlzLmFjdGlvbkJ0bkNvbnRhaW5lcixcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRSaWdodFN0YXRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5yaWdodENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy5yaWdodEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMud2hlZWxUaXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NPRE9OIFdIRUVMJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOXB4JyxcbiAgICAgICAgY29sb3I6ICcjNjdlOGY5JyxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MWQyNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmNvZG9uV2hlZWwgPSBuZXcgQ29kb25XaGVlbCh0aGlzLCAwLCAwLCAxMjUsIHtcbiAgICAgIG9uU2VsZWN0VGljazogKHN0ZXApID0+IHtcbiAgICAgICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3doZWVsX3RpY2snLCAwLjYsIDAuOSArIHN0ZXAgKiAwLjEyKTtcbiAgICAgICAgdmlicmF0ZUxpZ2h0KDEwKTtcbiAgICAgICAgdGhpcy5yZWZyZXNoV2hlZWxSZWFkb3V0KCk7XG4gICAgICB9LFxuICAgICAgb25Db2RvbkNvbXBsZXRlOiAoY29kb24pID0+IHtcbiAgICAgICAgdGhpcy5oYW5kbGVXaGVlbENvZG9uU3VtbW9uKGNvZG9uKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLndoZWVsUmVhZG91dFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1RhcCAxc3QgXHUyMTkyIDJuZCBcdTIxOTIgM3JkIEJhc2UnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTY4YScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnJpZ2h0Q29udGFpbmVyLmFkZChbdGhpcy5yaWdodEJnLCB0aGlzLndoZWVsVGl0bGVUZXh0LCB0aGlzLmNvZG9uV2hlZWwsIHRoaXMud2hlZWxSZWFkb3V0VGV4dF0pO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBSRVNQT05TSVZFIExBWU9VVCAoRGVza3RvcCAxMjgweDcyMCwgRWRpdG9yIDgyMHB4LCBQaG9uZSA4NDR4MzkwKVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0VyA9IHc7XG4gICAgdGhpcy5sYXlvdXRIID0gaDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgODYwO1xuXG4gICAgLy8gQmFja2dyb3VuZCBjb3ZlclxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcbiAgICB0aGlzLmhlYXRPdmVybGF5LnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2l6ZSh3LCBoKTtcblxuICAgIC8vIDEuIFRvcCBIVUQgQmFyIChjbGVhciBvZiB0b3AtbGVmdCBob3N0IFBsYXkgbWVudSBieSBzdGFydGluZyBhdCB4PTU2KVxuICAgIGNvbnN0IGh1ZEggPSBjb21wYWN0ID8gNDQgOiA1MjtcbiAgICB0aGlzLmh1ZEJnLmNsZWFyKCk7XG4gICAgdGhpcy5odWRCZy5maWxsU3R5bGUoMHgwNDFiMjQsIDAuODgpO1xuICAgIHRoaXMuaHVkQmcuZmlsbFJlY3QoMCwgMCwgdywgaHVkSCk7XG4gICAgdGhpcy5odWRCZy5saW5lU3R5bGUoMiwgMHgyMmQzZWUsIDAuNSk7XG4gICAgdGhpcy5odWRCZy5saW5lQmV0d2VlbigwLCBodWRILCB3LCBodWRIKTtcblxuICAgIGNvbnN0IGh1ZFkgPSBodWRIIC8gMjtcbiAgICBjb25zdCBodWRGb250ID0gY29tcGFjdCA/ICcxNHB4JyA6ICcxOHB4JztcbiAgICB0aGlzLnNoaWZ0VGV4dC5zZXRGb250U2l6ZShodWRGb250KS5zZXRQb3NpdGlvbig1NiwgaHVkWSk7XG4gICAgdGhpcy5vcmRlckNvdW50VGV4dC5zZXRGb250U2l6ZShodWRGb250KS5zZXRQb3NpdGlvbig1NiArIChjb21wYWN0ID8gNzggOiA5OCksIGh1ZFkpO1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldEZvbnRTaXplKGh1ZEZvbnQpLnNldFBvc2l0aW9uKHcgKiAwLjM2LCBodWRZKTtcbiAgICB0aGlzLmF0cFRleHQuc2V0Rm9udFNpemUoaHVkRm9udCkuc2V0UG9zaXRpb24odyAqIDAuNTQsIGh1ZFkpO1xuICAgIHRoaXMubGl2ZXNUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTZweCcgOiAnMjBweCcpLnNldFBvc2l0aW9uKHcgLSAoY29tcGFjdCA/IDgyIDogMTA0KSwgaHVkWSk7XG4gICAgdGhpcy5tdXRlQnRuLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTdweCcgOiAnMjFweCcpLnNldFBvc2l0aW9uKHcgLSAyOCwgaHVkWSk7XG4gICAgdGhpcy5yZWRyYXdUaW1lckJhcigpO1xuXG4gICAgLy8gV29ya3NwYWNlIGJvdW5kcyBiZWxvdyBIVURcbiAgICBjb25zdCBwYWQgPSBjb21wYWN0ID8gOCA6IDE0O1xuICAgIGNvbnN0IHRvcFkgPSBodWRIICsgcGFkO1xuICAgIGNvbnN0IHdvcmtIID0gTWF0aC5tYXgoMjQwLCBoIC0gdG9wWSAtIHBhZCk7XG5cbiAgICBjb25zdCBsZWZ0VyA9IE1hdGguZmxvb3IodyAqIChjb21wYWN0ID8gMC4zMCA6IDAuMjk1KSk7XG4gICAgY29uc3QgcmlnaHRXID0gTWF0aC5mbG9vcih3ICogKGNvbXBhY3QgPyAwLjMyIDogMC4zMTUpKTtcbiAgICBjb25zdCBjZW50ZXJXID0gdyAtIGxlZnRXIC0gcmlnaHRXIC0gcGFkICogNDtcblxuICAgIC8vIDIuIExlZnQgQ29sdW1uOiBUcmFuc2NyaXB0aW9uIFByZXAgKHRvcCA3MiUpICsgVG9vbHMgRG9jayAoYm90dG9tIDI2JSlcbiAgICBjb25zdCBsZWZ0WCA9IHBhZDtcbiAgICBjb25zdCB0b29sc0ggPSBNYXRoLm1heCg3MiwgTWF0aC5mbG9vcih3b3JrSCAqIDAuMjYpKTtcbiAgICBjb25zdCBwcmVwSCA9IHdvcmtIIC0gdG9vbHNIIC0gKGNvbXBhY3QgPyA2IDogMTApO1xuXG4gICAgdGhpcy5sZWZ0Q29udGFpbmVyLnNldFBvc2l0aW9uKGxlZnRYLCB0b3BZKTtcbiAgICB0aGlzLmxlZnRCZy5jbGVhcigpO1xuICAgIHRoaXMubGVmdEJnLmZpbGxTdHlsZSgweDA2MjMyZSwgMC44OCk7XG4gICAgdGhpcy5sZWZ0QmcuZmlsbFJvdW5kZWRSZWN0KDAsIDAsIGxlZnRXLCBwcmVwSCwgMTYpO1xuICAgIHRoaXMubGVmdEJnLmxpbmVTdHlsZSgyLjUsIDB4MzhiZGY4LCAwLjc1KTtcbiAgICB0aGlzLmxlZnRCZy5zdHJva2VSb3VuZGVkUmVjdCgwLCAwLCBsZWZ0VywgcHJlcEgsIDE2KTtcblxuICAgIHRoaXMub3JkZXJUaXRsZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE2cHgnIDogJzIxcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKDEyLCBjb21wYWN0ID8gMTggOiAyNCk7XG4gICAgdGhpcy5vcmRlclN1YlRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKVxuICAgICAgLnNldFBvc2l0aW9uKDEyLCBjb21wYWN0ID8gMzUgOiA0NCk7XG4gICAgdGhpcy5wcm9vZkJhZGdlVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcpXG4gICAgICAuc2V0UG9zaXRpb24obGVmdFcgLSAxMCwgY29tcGFjdCA/IDE4IDogMjQpO1xuXG4gICAgdGhpcy5zdHJhbmRDb250YWluZXIuc2V0UG9zaXRpb24obGVmdFcgLyAyLCBNYXRoLmZsb29yKHByZXBIICogMC40MykpO1xuICAgIHRoaXMua2V5UnVsZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzlweCcgOiAnMTFweCcpXG4gICAgICAuc2V0UG9zaXRpb24obGVmdFcgLyAyLCBNYXRoLmZsb29yKHByZXBIICogMC42NykpO1xuICAgIHRoaXMuYmFzZUJ1dHRvbnNDb250YWluZXIuc2V0UG9zaXRpb24obGVmdFcgLyAyLCBNYXRoLmZsb29yKHByZXBIICogMC44NCkpO1xuICAgIHRoaXMucmVidWlsZEJhc2VCdXR0b25zKGxlZnRXLCBjb21wYWN0KTtcbiAgICB0aGlzLnJlZHJhd1RyYW5zY3JpcHRpb25TdHJhbmQobGVmdFcsIGNvbXBhY3QpO1xuXG4gICAgLy8gVG9vbHMgRG9jayAoQm90dG9tLUxlZnQpXG4gICAgdGhpcy50b29sc0NvbnRhaW5lci5zZXRQb3NpdGlvbihsZWZ0WCwgdG9wWSArIHByZXBIICsgKGNvbXBhY3QgPyA2IDogMTApKTtcbiAgICB0aGlzLnRvb2xzQmcuY2xlYXIoKTtcbiAgICB0aGlzLnRvb2xzQmcuZmlsbFN0eWxlKDB4MDYyMzJlLCAwLjg4KTtcbiAgICB0aGlzLnRvb2xzQmcuZmlsbFJvdW5kZWRSZWN0KDAsIDAsIGxlZnRXLCB0b29sc0gsIDE2KTtcbiAgICB0aGlzLnRvb2xzQmcubGluZVN0eWxlKDIsIDB4MjJkM2VlLCAwLjY1KTtcbiAgICB0aGlzLnRvb2xzQmcuc3Ryb2tlUm91bmRlZFJlY3QoMCwgMCwgbGVmdFcsIHRvb2xzSCwgMTYpO1xuXG4gICAgY29uc3QgaWNvblNpemUgPSBNYXRoLm1pbih0b29sc0ggLSAxNCwgY29tcGFjdCA/IDUyIDogNjgpO1xuICAgIHRoaXMudmVudFNwcml0ZS5zZXRQb3NpdGlvbigxNCArIGljb25TaXplIC8gMiwgdG9vbHNIIC8gMikuc2V0RGlzcGxheVNpemUoaWNvblNpemUsIGljb25TaXplKTtcbiAgICB0aGlzLnRlbXBMYWJlbFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcpXG4gICAgICAuc2V0UG9zaXRpb24oMTggKyBpY29uU2l6ZSwgdG9vbHNIICogMC4zMik7XG5cbiAgICB0aGlzLnJlY3ljbGVTcHJpdGVcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0VyAtIDE0IC0gaWNvblNpemUgLyAyLCB0b29sc0ggLyAyKVxuICAgICAgLnNldERpc3BsYXlTaXplKGljb25TaXplLCBpY29uU2l6ZSk7XG4gICAgdGhpcy5yZWN5Y2xlTGFiZWxcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzlweCcgOiAnMTFweCcpXG4gICAgICAuc2V0UG9zaXRpb24obGVmdFcgLSAxNCAtIGljb25TaXplIC8gMiwgdG9vbHNIIC0gMTApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSk7XG5cbiAgICB0aGlzLnJlZHJhd1RlbXBCYXIobGVmdFcsIHRvb2xzSCwgaWNvblNpemUpO1xuXG4gICAgLy8gMy4gQ2VudGVyIENvbHVtbjogUG9seXBlcHRpZGUgQ2hhaW4gKyBSaWJvc29tZSBDb3VudGVyICsgQ29udmV5b3IgKyBBY3Rpb24gQnV0dG9uXG4gICAgY29uc3QgY2VudGVyWCA9IGxlZnRYICsgbGVmdFcgKyBwYWQgKyBjZW50ZXJXIC8gMjtcbiAgICB0aGlzLmNlbnRlckNvbnRhaW5lci5zZXRQb3NpdGlvbihjZW50ZXJYLCB0b3BZKTtcblxuICAgIHRoaXMuY2hhaW5Db250YWluZXIuc2V0UG9zaXRpb24oMCwgY29tcGFjdCA/IDI4IDogNDIpO1xuICAgIGNvbnN0IGNvdW50ZXJTY2FsZSA9IE1hdGgubWluKChjZW50ZXJXICogMC44NCkgLyA1MTIsICh3b3JrSCAqIDAuNDQpIC8gNTEyKTtcbiAgICBjb25zdCBjb3VudGVyWSA9IE1hdGguZmxvb3Iod29ya0ggKiAwLjUwKTtcbiAgICB0aGlzLmNvdW50ZXJTcHJpdGUuc2V0UG9zaXRpb24oMCwgY291bnRlclkpLnNldFNjYWxlKE1hdGgubWF4KDAuMjgsIGNvdW50ZXJTY2FsZSkpO1xuXG4gICAgY29uc3QgY2hlZlNjYWxlID0gTWF0aC5tYXgoMC4yMiwgY291bnRlclNjYWxlICogMC42OCk7XG4gICAgdGhpcy5jaGVmU3ByaXRlLnNldFBvc2l0aW9uKC1jZW50ZXJXICogMC4zNCwgY291bnRlclkgLSAxMikuc2V0U2NhbGUoY2hlZlNjYWxlKTtcblxuICAgIHRoaXMuY29udmV5b3JDb250YWluZXIuc2V0UG9zaXRpb24oMCwgY291bnRlclkgKyBNYXRoLmZsb29yKGNvdW50ZXJTY2FsZSAqIDU2KSk7XG4gICAgdGhpcy5hY3Rpb25CdG5Db250YWluZXIuc2V0UG9zaXRpb24oMCwgd29ya0ggLSAoY29tcGFjdCA/IDMwIDogMzgpKTtcblxuICAgIHRoaXMucmVkcmF3Q2hhaW5CZWFkcyhjZW50ZXJXLCBjb21wYWN0KTtcbiAgICB0aGlzLnJlZHJhd0NvbnZleW9yVGlja2V0cyhjZW50ZXJXLCBjb21wYWN0KTtcbiAgICB0aGlzLnJlZHJhd0NlbnRlckFjdGlvbkJ1dHRvbihjZW50ZXJXLCBjb21wYWN0KTtcblxuICAgIC8vIDQuIFJpZ2h0IENvbHVtbjogQ29kb24gV2hlZWxcbiAgICBjb25zdCByaWdodFggPSB3IC0gcGFkIC0gcmlnaHRXO1xuICAgIHRoaXMucmlnaHRDb250YWluZXIuc2V0UG9zaXRpb24ocmlnaHRYLCB0b3BZKTtcbiAgICB0aGlzLnJpZ2h0QmcuY2xlYXIoKTtcbiAgICB0aGlzLnJpZ2h0QmcuZmlsbFN0eWxlKDB4MDYyMzJlLCAwLjg4KTtcbiAgICB0aGlzLnJpZ2h0QmcuZmlsbFJvdW5kZWRSZWN0KDAsIDAsIHJpZ2h0Vywgd29ya0gsIDE2KTtcbiAgICB0aGlzLnJpZ2h0QmcubGluZVN0eWxlKDIuNSwgMHgzOGJkZjgsIDAuNzUpO1xuICAgIHRoaXMucmlnaHRCZy5zdHJva2VSb3VuZGVkUmVjdCgwLCAwLCByaWdodFcsIHdvcmtILCAxNik7XG5cbiAgICB0aGlzLndoZWVsVGl0bGVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNXB4JyA6ICcxOXB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihyaWdodFcgLyAyLCBjb21wYWN0ID8gMTggOiAyNCk7XG5cbiAgICBjb25zdCBtYXhXaGVlbFIgPSBNYXRoLm1pbigocmlnaHRXIC0gMjQpIC8gMiwgKHdvcmtIIC0gKGNvbXBhY3QgPyA2NiA6IDg2KSkgLyAyKTtcbiAgICB0aGlzLmNvZG9uV2hlZWwuc2V0UG9zaXRpb24ocmlnaHRXIC8gMiwgdG9wWSAqIDAgKyB3b3JrSCAqIDAuNTEpO1xuICAgIHRoaXMuY29kb25XaGVlbC5zZXRXaGVlbFJhZGl1cyhNYXRoLm1heCg3NiwgTWF0aC5mbG9vcihtYXhXaGVlbFIpKSk7XG5cbiAgICB0aGlzLndoZWVsUmVhZG91dFRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHJpZ2h0VyAvIDIsIHdvcmtIIC0gKGNvbXBhY3QgPyAxNiA6IDIyKSk7XG5cbiAgICAvLyBSZS1sYXlvdXQgbW9kYWwgaWYgb3BlblxuICAgIGlmICh0aGlzLm1vZGFsT3ZlcmxheS52aXNpYmxlKSB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3Nob3AnKSB0aGlzLm9wZW5VcGdyYWRlU2hvcCgpO1xuICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ2dhbWVvdmVyJykgdGhpcy5vcGVuR2FtZU92ZXJNb2RhbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZEJhc2VCdXR0b25zKGxlZnRXOiBudW1iZXIsIGNvbXBhY3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJhc2VCdXR0b25zQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCBiYXNlczogUm5hQmFzZVtdID0gWydBJywgJ1UnLCAnQycsICdHJ107XG4gICAgY29uc3QgZ2FwID0gY29tcGFjdCA/IDYgOiA4O1xuICAgIGNvbnN0IGJ0blcgPSBNYXRoLm1heCg0MiwgTWF0aC5mbG9vcigobGVmdFcgLSAyNCAtIGdhcCAqIDMpIC8gNCkpO1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gNDIgOiA1MDtcbiAgICBjb25zdCB0b3RhbFcgPSBidG5XICogNCArIGdhcCAqIDM7XG4gICAgY29uc3Qgc3RhcnRYID0gLXRvdGFsVyAvIDIgKyBidG5XIC8gMjtcblxuICAgIGJhc2VzLmZvckVhY2goKGJhc2UsIGkpID0+IHtcbiAgICAgIGNvbnN0IGJ4ID0gc3RhcnRYICsgaSAqIChidG5XICsgZ2FwKTtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcihieCwgMCk7XG4gICAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGRyYXcgPSAoZG93bjogYm9vbGVhbikgPT4ge1xuICAgICAgICBnLmNsZWFyKCk7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MDQxODIwLCAwLjg1KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIgKyA0LCBidG5XLCBidG5ILCAxMSk7XG4gICAgICAgIGcuZmlsbFN0eWxlKEJBU0VfQ09MT1JTW2Jhc2VdLCAxKTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIgKyAoZG93biA/IDIgOiAwKSwgYnRuVywgYnRuSCwgMTEpO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZmZmZmZmLCAwLjkpO1xuICAgICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyICsgKGRvd24gPyAyIDogMCksIGJ0blcsIGJ0bkgsIDExKTtcbiAgICAgIH07XG4gICAgICBkcmF3KGZhbHNlKTtcblxuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgYmFzZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzIwcHgnIDogJzI0cHgnLFxuICAgICAgICAgIGNvbG9yOiBCQVNFX1RFWFRfQ09MT1JTW2Jhc2VdLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IHpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIGJ0blcsIGJ0bkgpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIHpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBkcmF3KHRydWUpO1xuICAgICAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgICAgIHRoaXMuaGFuZGxlVHJhbnNjcmliZUlucHV0KGJhc2UpO1xuICAgICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoOTAsICgpID0+IHtcbiAgICAgICAgICBpZiAoZy5zY2VuZSkgZHJhdyhmYWxzZSk7XG4gICAgICAgIH0pO1xuICAgICAgfSk7XG5cbiAgICAgIGJ0bi5hZGQoW2csIHR4dCwgem9uZV0pO1xuICAgICAgdGhpcy5iYXNlQnV0dG9uc0NvbnRhaW5lci5hZGQoYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gU0hJRlQgJiBPUkRFUiBGTE9XXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIHN0YXJ0U2hpZnQoc2hpZnROdW06IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2hpZnQgPSBzaGlmdE51bTtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubW9kYWxPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc2hpZnRSZWNpcGVzID0gZ2V0UmVjaXBlc0ZvclNoaWZ0KHNoaWZ0TnVtKTtcbiAgICB0aGlzLm9yZGVySW5kZXggPSAwO1xuICAgIHRoaXMudGVtcGVyYXR1cmUgPSAzNztcbiAgICB0aGlzLnRoZXJtYWxTcGlrZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMudGhlcm1hbENvb2xkb3duID0gTWF0aC5tYXgoOCwgMTggLSBzaGlmdE51bSAqIDIpO1xuICAgIHRoaXMuaXNKYW1tZWQgPSBmYWxzZTtcbiAgICB0aGlzLmphbVRpbWVyID0gTWF0aC5tYXgoMTEsIDIyIC0gc2hpZnROdW0gKiAyKTtcblxuICAgIHRoaXMubG9hZE9yZGVyKDApO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICB0aGlzLmxheW91dFcgLyAyLFxuICAgICAgdGhpcy5sYXlvdXRIICogMC4yOCxcbiAgICAgIHNoaWZ0TnVtID09PSAxXG4gICAgICAgID8gJ1NISUZUIDE6IEJJTy1LSVRDSEVOIE9QRU4hJ1xuICAgICAgICA6IHNoaWZ0TnVtID09PSAzXG4gICAgICAgID8gJ1NISUZUIDM6IE1VVEFOVCAmIFZJUCBSVVNIISdcbiAgICAgICAgOiBgU0hJRlQgJHtzaGlmdE51bX06IFJVU0ggSE9VUiFgLFxuICAgICAgJyNmZmU2NmQnLFxuICAgICAgMjRcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkT3JkZXIoaWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm9yZGVySW5kZXggPSBpZHg7XG4gICAgdGhpcy5jdXJyZW50UmVjaXBlID0gdGhpcy5zaGlmdFJlY2lwZXNbaWR4XTtcbiAgICBjb25zdCBleHRyYVRpbWUgPSB0aGlzLnVwZ3JhZGVzLndpZGVDb252ZXlvciAqIDEyO1xuICAgIHRoaXMub3JkZXJUaW1lTWF4ID0gdGhpcy5jdXJyZW50UmVjaXBlLnRpbWVMaW1pdCArIGV4dHJhVGltZTtcbiAgICB0aGlzLm9yZGVyVGltZUxlZnQgPSB0aGlzLm9yZGVyVGltZU1heDtcblxuICAgIC8vIEZsYXR0ZW4gRE5BIGJhc2VzXG4gICAgdGhpcy5kbmFGbGF0ID0gdGhpcy5jdXJyZW50UmVjaXBlLmRuYUNvZG9ucy5qb2luKCcnKS5zcGxpdCgnJykgYXMgRG5hQmFzZVtdO1xuICAgIHRoaXMudHJhbnNjcmliZWRSbmEgPSBbXTtcbiAgICB0aGlzLnRyYW5zY3JpYmVkVHJpcGxldHNDb3VudCA9IDA7XG5cbiAgICAvLyBSZXNldCBjb252ZXlvciAmIGNoYWluXG4gICAgdGhpcy5jb252ZXlvclRpY2tldHMgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZVRpY2tldEluZGV4ID0gMDtcbiAgICB0aGlzLmNoYWluQmVhZHMgPSBbXTtcbiAgICB0aGlzLnJlY3ljbGVDaGFyZ2UgPSAyOyAvLyBTdGFydCBlYWNoIG9yZGVyIHJlYWR5IHRvIHNhbHZhZ2UhXG4gICAgdGhpcy5wcm9vZnJlYWRlckxlZnQgPSB0aGlzLnVwZ3JhZGVzLmF1dG9Qcm9vZnJlYWRlcjtcbiAgICB0aGlzLmNvZG9uV2hlZWwucmVzZXRTZWxlY3Rpb24oKTtcblxuICAgIC8vIFVwZGF0ZSBsYWJlbHNcbiAgICB0aGlzLm9yZGVyVGl0bGVUZXh0LnNldFRleHQodGhpcy5jdXJyZW50UmVjaXBlLm5hbWUudG9VcHBlckNhc2UoKSk7XG4gICAgdGhpcy5vcmRlclRpdGxlVGV4dC5zZXRDb2xvcih0aGlzLmN1cnJlbnRSZWNpcGUuaXNWaXAgPyAnI2ZkZTA0NycgOiAnI2ZmZTY2ZCcpO1xuICAgIHRoaXMub3JkZXJTdWJUZXh0LnNldFRleHQodGhpcy5jdXJyZW50UmVjaXBlLnN1YnRpdGxlKTtcbiAgICB0aGlzLm9yZGVyU3ViVGV4dC5zZXRDb2xvcihcbiAgICAgIHRoaXMuY3VycmVudFJlY2lwZS5tdXRhbnRJbmRleCAhPT0gdW5kZWZpbmVkXG4gICAgICAgID8gJyNmNDcyYjYnXG4gICAgICAgIDogdGhpcy5jdXJyZW50UmVjaXBlLmlzVmlwXG4gICAgICAgID8gJyNmZGUwNDcnXG4gICAgICAgIDogJyNhNWYzZmMnXG4gICAgKTtcblxuICAgIHRoaXMucmVmcmVzaEFsbERpc3BsYXlzKCk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIFNUQUdFIDE6IEROQSAtPiBtUk5BIFRSQU5TQ1JJUFRJT05cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgaGFuZGxlVHJhbnNjcmliZUlucHV0KGNob3NlblJuYTogUm5hQmFzZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy50cmFuc2NyaWJlZFJuYS5sZW5ndGggPj0gdGhpcy5kbmFGbGF0Lmxlbmd0aCkge1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgdGhpcy5sZWZ0Q29udGFpbmVyLnggKyAxMTAsXG4gICAgICAgIHRoaXMubGVmdENvbnRhaW5lci55ICsgOTAsXG4gICAgICAgICdtUk5BIENvbXBsZXRlISBVc2UgQ29kb24gV2hlZWwgXHUyMTkyJyxcbiAgICAgICAgJyM2N2U4ZjknLFxuICAgICAgICAxNFxuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBpZHggPSB0aGlzLnRyYW5zY3JpYmVkUm5hLmxlbmd0aDtcbiAgICBjb25zdCBkbmFCYXNlID0gdGhpcy5kbmFGbGF0W2lkeF07XG4gICAgY29uc3QgZXhwZWN0ZWRSbmEgPSB0cmFuc2NyaWJlQmFzZShkbmFCYXNlKTtcblxuICAgIGlmIChjaG9zZW5SbmEgPT09IGV4cGVjdGVkUm5hKSB7XG4gICAgICB0aGlzLnRyYW5zY3JpYmVkUm5hLnB1c2goY2hvc2VuUm5hKTtcbiAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfYmFzZV9jbGljaycsIDAuNjUsIDAuOTIgKyAoaWR4ICUgMykgKiAwLjEpO1xuICAgICAgdmlicmF0ZUxpZ2h0KDEwKTtcblxuICAgICAgLy8gRXZlcnkgMyBiYXNlcyBmb3JtcyBhIENvZG9uIFRpY2tldCBvbiB0aGUgUmlib3NvbWUgQ29udmV5b3IhXG4gICAgICBpZiAodGhpcy50cmFuc2NyaWJlZFJuYS5sZW5ndGggJSAzID09PSAwKSB7XG4gICAgICAgIGNvbnN0IHRyaXBsZXRJZHggPSB0aGlzLnRyYW5zY3JpYmVkVHJpcGxldHNDb3VudDtcbiAgICAgICAgdGhpcy50cmFuc2NyaWJlZFRyaXBsZXRzQ291bnQrKztcbiAgICAgICAgY29uc3Qgcm5hQ29kb24gPSB0cmFuc2NyaWJlQ29kb24odGhpcy5jdXJyZW50UmVjaXBlLmRuYUNvZG9uc1t0cmlwbGV0SWR4XSk7XG4gICAgICAgIGNvbnN0IGlzTXV0YXRlZCA9IHRoaXMuY3VycmVudFJlY2lwZS5tdXRhbnRJbmRleCA9PT0gdHJpcGxldElkeDtcbiAgICAgICAgY29uc3QgdGlja2V0OiBDb2RvblRpY2tldCA9IHtcbiAgICAgICAgICBpZDogdGhpcy5uZXh0VGlja2V0SWQrKyxcbiAgICAgICAgICBjb2RvbjogaXNNdXRhdGVkID8gYCR7cm5hQ29kb25bMF19PyR7cm5hQ29kb25bMl19YCA6IHJuYUNvZG9uLFxuICAgICAgICAgIG9yaWdpbmFsQ29kb246IHJuYUNvZG9uLFxuICAgICAgICAgIGFudGljb2RvbjogZ2V0QW50aWNvZG9uKHJuYUNvZG9uKSxcbiAgICAgICAgICBhbWlub0FjaWQ6IGxvb2t1cENvZG9uKHJuYUNvZG9uKSxcbiAgICAgICAgICBpc011dGF0ZWQsXG4gICAgICAgICAgdHJhbnNsYXRlZDogZmFsc2UsXG4gICAgICAgIH07XG4gICAgICAgIHRoaXMuY29udmV5b3JUaWNrZXRzLnB1c2godGlja2V0KTtcbiAgICAgICAgdGhpcy5zY29yZSArPSAxNTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgICB0aGlzLmNlbnRlckNvbnRhaW5lci54LFxuICAgICAgICAgIHRoaXMuY2VudGVyQ29udGFpbmVyLnkgKyB0aGlzLmxheW91dEggKiAwLjM0LFxuICAgICAgICAgIGlzTXV0YXRlZCA/IGBcdTI2QTAgTVVUQU5UIENPRE9OICR7dGlja2V0LmNvZG9ufSFgIDogYCske3JuYUNvZG9ufSBvbnRvIFJpYm9zb21lIWAsXG4gICAgICAgICAgaXNNdXRhdGVkID8gJyNmNDcyYjYnIDogJyM4NmVmYWMnLFxuICAgICAgICAgIDE2XG4gICAgICAgICk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMucmVmcmVzaEFsbERpc3BsYXlzKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFdyb25nIHRyYW5zY3JpcHRpb24gYmFzZVxuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9taXN0YWtlJywgMC41NSk7XG4gICAgICB2aWJyYXRlTGlnaHQoMjUpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTAwLCAwLjAwMyk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICB0aGlzLmxlZnRDb250YWluZXIueCArIDExMCxcbiAgICAgICAgdGhpcy5sZWZ0Q29udGFpbmVyLnkgKyAxMTAsXG4gICAgICAgIGBETkEgJHtkbmFCYXNlfSBwYWlycyB3aXRoICR7ZXhwZWN0ZWRSbmF9IWAsXG4gICAgICAgICcjZmY1OTY0JyxcbiAgICAgICAgMTVcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBTVEFHRSAyOiBDT0RPTiBXSEVFTCAmIFJJQk9TT01FIFRSQU5TTEFUSU9OXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIGdldEFjdGl2ZVRpY2tldCgpOiBDb2RvblRpY2tldCB8IG51bGwge1xuICAgIGlmICh0aGlzLmFjdGl2ZVRpY2tldEluZGV4IDwgdGhpcy5jb252ZXlvclRpY2tldHMubGVuZ3RoKSB7XG4gICAgICByZXR1cm4gdGhpcy5jb252ZXlvclRpY2tldHNbdGhpcy5hY3RpdmVUaWNrZXRJbmRleF07XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVXaGVlbENvZG9uU3VtbW9uKHNlbGVjdGVkQ29kb246IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSB0aGlzLmdldEFjdGl2ZVRpY2tldCgpO1xuICAgIGlmICghYWN0aXZlKSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICB0aGlzLmNlbnRlckNvbnRhaW5lci54LFxuICAgICAgICB0aGlzLmNlbnRlckNvbnRhaW5lci55ICsgMTIwLFxuICAgICAgICAnVHJhbnNjcmliZSBETkEgb24gdGhlIGxlZnQgZmlyc3QhJyxcbiAgICAgICAgJyNmZGU2OGEnLFxuICAgICAgICAxNlxuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5pc0phbW1lZCkge1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9hbGVydCcsIDAuNik7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMuY2VudGVyQ29udGFpbmVyLngsIHRoaXMuY2VudGVyQ29udGFpbmVyLnkgKyAxMjAsICdDb252ZXlvciBKYW1tZWQhIFRhcCBVTkpBTSEnLCAnI2ZmYjcwMycsIDE2KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoYWN0aXZlLmlzTXV0YXRlZCkge1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9hbGVydCcsIDAuNik7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMuY2VudGVyQ29udGFpbmVyLngsIHRoaXMuY2VudGVyQ29udGFpbmVyLnkgKyAxMjAsICdGaXggTXV0YXRpb24gRmlyc3QhJywgJyNmNDcyYjYnLCAxNik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGFjdGl2ZS5hbWlub0FjaWQuaXNTdG9wKSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMuY2VudGVyQ29udGFpbmVyLngsIHRoaXMuY2VudGVyQ29udGFpbmVyLnkgKyAxMjAsICdTdG9wIENvZG9uISBUYXAgUkVMRUFTRSBQUk9URUlOIScsICcjNTJlMDY3JywgMTYpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGNob3NlbkFBID0gbG9va3VwQ29kb24oc2VsZWN0ZWRDb2Rvbik7XG4gICAgY29uc3QgaXNDb3JyZWN0ID1cbiAgICAgIHNlbGVjdGVkQ29kb24gPT09IGFjdGl2ZS5jb2RvbiB8fFxuICAgICAgKCFjaG9zZW5BQS5pc1N0b3AgJiYgY2hvc2VuQUEuY29kZSA9PT0gYWN0aXZlLmFtaW5vQWNpZC5jb2RlKTtcblxuICAgIHRoaXMubGF1bmNoVHJuYURlbGl2ZXJ5KHNlbGVjdGVkQ29kb24sIGNob3NlbkFBLmNvZGUsIGNob3NlbkFBLmNvbG9yLCBpc0NvcnJlY3QsIGFjdGl2ZSk7XG4gIH1cblxuICBwcml2YXRlIGxhdW5jaFRybmFEZWxpdmVyeShcbiAgICBjb2Rvbjogc3RyaW5nLFxuICAgIGFhQ29kZTogc3RyaW5nLFxuICAgIGFhQ29sb3I6IG51bWJlcixcbiAgICBpc0NvcnJlY3Q6IGJvb2xlYW4sXG4gICAgdGFyZ2V0VGlja2V0OiBDb2RvblRpY2tldFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydFggPSB0aGlzLnJpZ2h0Q29udGFpbmVyLnggKyA2MDtcbiAgICBjb25zdCBzdGFydFkgPSB0aGlzLnJpZ2h0Q29udGFpbmVyLnkgKyB0aGlzLmxheW91dEggKiAwLjQyO1xuICAgIGNvbnN0IGRlc3RYID0gdGhpcy5jZW50ZXJDb250YWluZXIueDtcbiAgICBjb25zdCBkZXN0WSA9IHRoaXMuY2VudGVyQ29udGFpbmVyLnkgKyB0aGlzLmxheW91dEggKiAwLjM2O1xuXG4gICAgY29uc3QgY2FycmllciA9IHRoaXMuYWRkLmNvbnRhaW5lcihzdGFydFgsIHN0YXJ0WSkuc2V0RGVwdGgoMzUpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0cm5hX2NhcnJpZXInKS5zZXREaXNwbGF5U2l6ZSg1OCwgNTgpO1xuICAgIGNvbnN0IGJlYWQgPSB0aGlzLmFkZC5jaXJjbGUoMCwgLTI0LCAxNSwgYWFDb2xvcikuc2V0U3Ryb2tlU3R5bGUoMi41LCAweDA0MWQyNik7XG4gICAgY29uc3QgYmVhZFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMjQsIGFhQ29kZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjMDQxZDI2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjYXJyaWVyLmFkZChbc3ByaXRlLCBiZWFkLCBiZWFkVHh0XSk7XG4gICAgdGhpcy5meExheWVyLmFkZChjYXJyaWVyKTtcblxuICAgIGNvbnN0IGZsaWdodE1zID0gTWF0aC5tYXgoMTgwLCAzNDAgLSB0aGlzLnVwZ3JhZGVzLnR1cmJvU3Bpbm5lciAqIDU1KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBjYXJyaWVyLFxuICAgICAgeDogZGVzdFgsXG4gICAgICB5OiBkZXN0WSxcbiAgICAgIGR1cmF0aW9uOiBmbGlnaHRNcyxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgaWYgKCF0aGlzLnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgICAgICBjYXJyaWVyLmRlc3Ryb3koKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGlzQ29ycmVjdCkge1xuICAgICAgICAgIGNhcnJpZXIuZGVzdHJveSgpO1xuICAgICAgICAgIHRoaXMub25Db3JyZWN0QmVhZExpbmtlZCh0YXJnZXRUaWNrZXQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIE1pc3Rha2UgQm91bmNlIVxuICAgICAgICAgIGlmICh0aGlzLnByb29mcmVhZGVyTGVmdCA+IDApIHtcbiAgICAgICAgICAgIHRoaXMucHJvb2ZyZWFkZXJMZWZ0LS07XG4gICAgICAgICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2Nvb2xfdmVudCcsIDAuNTUsIDEuMyk7XG4gICAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGRlc3RYLCBkZXN0WSAtIDM2LCAnXHVEODNEXHVERUUxIEF1dG8tUHJvb2ZyZWFkZXIgQmxvY2tlZCEnLCAnIzM4YmRmOCcsIDE2KTtcbiAgICAgICAgICAgIHRoaXMucmVmcmVzaEFsbERpc3BsYXlzKCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfbWlzdGFrZScsIDAuNyk7XG4gICAgICAgICAgICB2aWJyYXRlTGlnaHQoMzApO1xuICAgICAgICAgICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmUgLSAxNSk7XG4gICAgICAgICAgICB0aGlzLm9yZGVyVGltZUxlZnQgPSBNYXRoLm1heCgxLCB0aGlzLm9yZGVyVGltZUxlZnQgLSAzKTtcbiAgICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDEzMCwgMC4wMDQpO1xuICAgICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgICAgICAgZGVzdFgsXG4gICAgICAgICAgICAgIGRlc3RZIC0gMzYsXG4gICAgICAgICAgICAgIGBCb3VuY2UhICR7Y29kb259ICgke2FhQ29kZX0pIFx1MjI2MCAke3RhcmdldFRpY2tldC5jb2Rvbn0gKCR7dGFyZ2V0VGlja2V0LmFtaW5vQWNpZC5jb2RlfSlgLFxuICAgICAgICAgICAgICAnI2ZmNTk2NCcsXG4gICAgICAgICAgICAgIDE0XG4gICAgICAgICAgICApO1xuICAgICAgICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIC8vIENhcnRvb24gYm91bmNlLWF3YXkgYXJjXG4gICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgIHRhcmdldHM6IGNhcnJpZXIsXG4gICAgICAgICAgICB4OiBkZXN0WCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTkwLCA5MCksXG4gICAgICAgICAgICB5OiBkZXN0WSAtIDExMCxcbiAgICAgICAgICAgIGFuZ2xlOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xNDAsIDE0MCksXG4gICAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAzODAsXG4gICAgICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGNhcnJpZXIuZGVzdHJveSgpLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvbkNvcnJlY3RCZWFkTGlua2VkKHRpY2tldDogQ29kb25UaWNrZXQsIGJvbnVzUG9pbnRzID0gMCk6IHZvaWQge1xuICAgIGlmICh0aWNrZXQudHJhbnNsYXRlZCkgcmV0dXJuO1xuICAgIHRpY2tldC50cmFuc2xhdGVkID0gdHJ1ZTtcbiAgICB0aGlzLmNoYWluQmVhZHMucHVzaCh7IGNvZGU6IHRpY2tldC5hbWlub0FjaWQuY29kZSwgY29sb3I6IHRpY2tldC5hbWlub0FjaWQuY29sb3IgfSk7XG4gICAgdGhpcy5hY3RpdmVUaWNrZXRJbmRleCsrO1xuICAgIHRoaXMuc2NvcmUgKz0gNTAgKyBib251c1BvaW50cztcbiAgICB0aGlzLnJlY3ljbGVDaGFyZ2UgPSBNYXRoLm1pbigyLCB0aGlzLnJlY3ljbGVDaGFyZ2UgKyAxKTtcblxuICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfYmVhZF9zbmFwJywgMC43NSwgMC45NSArIHRoaXMuY2hhaW5CZWFkcy5sZW5ndGggKiAwLjA2KTtcbiAgICB2aWJyYXRlTGlnaHQoMTQpO1xuXG4gICAgLy8gQ2hlZiBoYXBweSBib3VuY2VcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5jaGVmU3ByaXRlLFxuICAgICAgc2NhbGVZOiB0aGlzLmNoZWZTcHJpdGUuc2NhbGVZICogMS4xNixcbiAgICAgIGR1cmF0aW9uOiAxMTAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgIHRoaXMuY2VudGVyQ29udGFpbmVyLngsXG4gICAgICB0aGlzLmNlbnRlckNvbnRhaW5lci55ICsgNTQsXG4gICAgICBgKyR7dGlja2V0LmFtaW5vQWNpZC5jb2RlfSBMaW5rZWQhICgke3RpY2tldC5hbnRpY29kb259KWAsXG4gICAgICAnIzg2ZWZhYycsXG4gICAgICAxNlxuICAgICk7XG5cbiAgICB0aGlzLnJlZnJlc2hBbGxEaXNwbGF5cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDZW50ZXJBY3Rpb25DbGljaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuXG4gICAgaWYgKHRoaXMuaXNKYW1tZWQpIHtcbiAgICAgIHRoaXMudW5qYW1Db252ZXlvcihmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5nZXRBY3RpdmVUaWNrZXQoKTtcbiAgICBpZiAoIWFjdGl2ZSkgcmV0dXJuO1xuXG4gICAgaWYgKGFjdGl2ZS5pc011dGF0ZWQpIHtcbiAgICAgIHRoaXMucmVwYWlyTXV0YW50Q29kb24oYWN0aXZlLCBmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGFjdGl2ZS5hbWlub0FjaWQuaXNTdG9wKSB7XG4gICAgICB0aGlzLnJlbGVhc2VDb21wbGV0ZWRQcm90ZWluKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXBhaXJNdXRhbnRDb2Rvbih0aWNrZXQ6IENvZG9uVGlja2V0LCB2aWFSZWN5Y2xlOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKCF0aWNrZXQuaXNNdXRhdGVkKSByZXR1cm47XG4gICAgdGlja2V0LmlzTXV0YXRlZCA9IGZhbHNlO1xuICAgIHRpY2tldC5jb2RvbiA9IHRpY2tldC5vcmlnaW5hbENvZG9uID8/IHRpY2tldC5jb2RvbjtcbiAgICBjb25zdCBwdHMgPSB2aWFSZWN5Y2xlID8gNjAgOiAzMDtcbiAgICB0aGlzLnNjb3JlICs9IHB0cztcbiAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3JlY3ljbGUnLCAwLjcpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICB0aGlzLmNlbnRlckNvbnRhaW5lci54LFxuICAgICAgdGhpcy5jZW50ZXJDb250YWluZXIueSArIDExMCxcbiAgICAgIGBNdXRhdGlvbiBSZXBhaXJlZCBcdTIxOTIgJHt0aWNrZXQuY29kb259ISArJHtwdHN9YCxcbiAgICAgICcjYTVmM2ZjJyxcbiAgICAgIDE2XG4gICAgKTtcbiAgICB0aGlzLnJlZnJlc2hBbGxEaXNwbGF5cygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWxlYXNlQ29tcGxldGVkUHJvdGVpbigpOiB2b2lkIHtcbiAgICBjb25zdCB0aW1lQm9udXMgPSBNYXRoLnJvdW5kKHRoaXMub3JkZXJUaW1lTGVmdCAqIDIpO1xuICAgIGNvbnN0IHRvdGFsU2NvcmVHYWluID0gdGhpcy5jdXJyZW50UmVjaXBlLnJld2FyZFNjb3JlICsgdGltZUJvbnVzO1xuICAgIGNvbnN0IGF0cEdhaW4gPSB0aGlzLmN1cnJlbnRSZWNpcGUucmV3YXJkQXRwO1xuXG4gICAgdGhpcy5zY29yZSArPSB0b3RhbFNjb3JlR2FpbjtcbiAgICB0aGlzLmF0cCArPSBhdHBHYWluO1xuICAgIHRoaXMudG90YWxQcm90ZWlucysrO1xuXG4gICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9vcmRlcl9iZWxsJywgMC44NSk7XG4gICAgdmlicmF0ZUxpZ2h0KDI1KTtcbiAgICB0aGlzLnNwYXduQ29uZmV0dGkodGhpcy5jZW50ZXJDb250YWluZXIueCwgdGhpcy5jZW50ZXJDb250YWluZXIueSArIDkwKTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgdGhpcy5jZW50ZXJDb250YWluZXIueCxcbiAgICAgIHRoaXMuY2VudGVyQ29udGFpbmVyLnkgKyA4MCxcbiAgICAgIGBcdTI2MDUgJHt0aGlzLmN1cnJlbnRSZWNpcGUubmFtZX0gRk9MREVEISArJHt0b3RhbFNjb3JlR2Fpbn0gcHRzICArJHthdHBHYWlufSBBVFBgLFxuICAgICAgJyNmZmU2NmQnLFxuICAgICAgMTlcbiAgICApO1xuXG4gICAgdGhpcy5zYXZlUHJvZ3Jlc3NDaGVja3BvaW50KCk7XG5cbiAgICAvLyBBZHZhbmNlIHRvIG5leHQgb3JkZXIgb3IgYmV0d2Vlbi1zaGlmdCBVcGdyYWRlIFNob3BcbiAgICBpZiAodGhpcy5vcmRlckluZGV4ICsgMSA8IHRoaXMuc2hpZnRSZWNpcGVzLmxlbmd0aCkge1xuICAgICAgdGhpcy5sb2FkT3JkZXIodGhpcy5vcmRlckluZGV4ICsgMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub3BlblVwZ3JhZGVTaG9wKCk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBIQVpBUkRTICYgU0FMVkFHRSBUT09MU1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiAgcHJpdmF0ZSBoYW5kbGVDb29saW5nVmVudENsaWNrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9jb29sX3ZlbnQnLCAwLjc1KTtcbiAgICB2aWJyYXRlTGlnaHQoMTQpO1xuXG4gICAgdGhpcy52ZW50U3BpblZlbCA9IDE0O1xuICAgIGNvbnN0IGNvb2xlZCA9IHRoaXMudGVtcGVyYXR1cmUgPiA0ODtcbiAgICB0aGlzLnRlbXBlcmF0dXJlID0gTWF0aC5tYXgoMzcsIHRoaXMudGVtcGVyYXR1cmUgLSAzOCk7XG4gICAgaWYgKHRoaXMudGVtcGVyYXR1cmUgPCA2MCkge1xuICAgICAgdGhpcy50aGVybWFsU3Bpa2VBY3RpdmUgPSBmYWxzZTtcbiAgICB9XG4gICAgaWYgKGNvb2xlZCkge1xuICAgICAgdGhpcy5zY29yZSArPSAyMDtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHRoaXMudG9vbHNDb250YWluZXIueCArIDgwLFxuICAgICAgICB0aGlzLnRvb2xzQ29udGFpbmVyLnkgLSAxMCxcbiAgICAgICAgJ1x1Mjc0NCBDb29sZWQgRG93biEgKzIwJyxcbiAgICAgICAgJyM2N2U4ZjknLFxuICAgICAgICAxNVxuICAgICAgKTtcbiAgICB9XG4gICAgdGhpcy5yZWRyYXdUZW1wQmFyKFxuICAgICAgTWF0aC5mbG9vcih0aGlzLmxheW91dFcgKiAodGhpcy5sYXlvdXRIIDwgNDgwID8gMC4zMCA6IDAuMjk1KSksXG4gICAgICBNYXRoLm1heCg3MiwgTWF0aC5mbG9vcigodGhpcy5sYXlvdXRIIC0gNjgpICogMC4yNikpLFxuICAgICAgNTZcbiAgICApO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1bmphbUNvbnZleW9yKHZpYVJlY3ljbGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaXNKYW1tZWQpIHJldHVybjtcbiAgICB0aGlzLmlzSmFtbWVkID0gZmFsc2U7XG4gICAgY29uc3QgYm9udXMgPSB2aWFSZWN5Y2xlID8gNTAgOiAyMDtcbiAgICB0aGlzLnNjb3JlICs9IGJvbnVzO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfcmVjeWNsZScsIDAuNyk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgIHRoaXMuY2VudGVyQ29udGFpbmVyLngsXG4gICAgICB0aGlzLmNlbnRlckNvbnRhaW5lci55ICsgMTEwLFxuICAgICAgYENvbnZleW9yIFVuamFtbWVkISArJHtib251c31gLFxuICAgICAgJyM4NmVmYWMnLFxuICAgICAgMTZcbiAgICApO1xuICAgIHRoaXMucmVmcmVzaEFsbERpc3BsYXlzKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlY3ljbGVDbGljaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgIGlmICh0aGlzLnJlY3ljbGVDaGFyZ2UgPCAyKSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICB0aGlzLnRvb2xzQ29udGFpbmVyLnggKyAxNzAsXG4gICAgICAgIHRoaXMudG9vbHNDb250YWluZXIueSAtIDEwLFxuICAgICAgICAnTGluayBiZWFkcyB0byByZWNoYXJnZSBTYWx2YWdlIScsXG4gICAgICAgICcjZmRlNjhhJyxcbiAgICAgICAgMTNcbiAgICAgICk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUHJpb3JpdHkgMTogQ2xlYXIgSmFtXG4gICAgaWYgKHRoaXMuaXNKYW1tZWQpIHtcbiAgICAgIHRoaXMucmVjeWNsZUNoYXJnZSA9IDA7XG4gICAgICB0aGlzLnVuamFtQ29udmV5b3IodHJ1ZSk7XG4gICAgICB0aGlzLnJlZnJlc2hBbGxEaXNwbGF5cygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlVGlja2V0KCk7XG4gICAgLy8gUHJpb3JpdHkgMjogUmVwYWlyIE11dGFudCBDb2RvblxuICAgIGlmIChhY3RpdmUgJiYgYWN0aXZlLmlzTXV0YXRlZCkge1xuICAgICAgdGhpcy5yZWN5Y2xlQ2hhcmdlID0gMDtcbiAgICAgIHRoaXMucmVwYWlyTXV0YW50Q29kb24oYWN0aXZlLCB0cnVlKTtcbiAgICAgIHRoaXMucmVmcmVzaEFsbERpc3BsYXlzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUHJpb3JpdHkgMzogQXV0by10cmFuc2xhdGUgYWN0aXZlIG5vbi1zdG9wIGNvZG9uIGZvciArNTAgYm9udXMhXG4gICAgaWYgKGFjdGl2ZSAmJiAhYWN0aXZlLmFtaW5vQWNpZC5pc1N0b3ApIHtcbiAgICAgIHRoaXMucmVjeWNsZUNoYXJnZSA9IDA7XG4gICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3JlY3ljbGUnLCAwLjgpO1xuICAgICAgdGhpcy5vbkNvcnJlY3RCZWFkTGlua2VkKGFjdGl2ZSwgNTApO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgdGhpcy5jZW50ZXJDb250YWluZXIueCxcbiAgICAgICAgdGhpcy5jZW50ZXJDb250YWluZXIueSArIDEwMCxcbiAgICAgICAgYFx1MjY3QiBTYWx2YWdlIEVuenltZSBBdXRvLUxpbmshICs1MGAsXG4gICAgICAgICcjODZlZmFjJyxcbiAgICAgICAgMTZcbiAgICAgICk7XG4gICAgICB0aGlzLnJlZnJlc2hBbGxEaXNwbGF5cygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFByaW9yaXR5IDQ6IEF1dG8tdHJhbnNjcmliZSAxIHRyaXBsZXQgaWYgbm90aGluZyBvbiBjb252ZXlvciB5ZXRcbiAgICBpZiAodGhpcy50cmFuc2NyaWJlZFJuYS5sZW5ndGggPCB0aGlzLmRuYUZsYXQubGVuZ3RoKSB7XG4gICAgICB0aGlzLnJlY3ljbGVDaGFyZ2UgPSAwO1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9yZWN5Y2xlJywgMC44KTtcbiAgICAgIGNvbnN0IHJlbSA9IE1hdGgubWluKDMsIHRoaXMuZG5hRmxhdC5sZW5ndGggLSB0aGlzLnRyYW5zY3JpYmVkUm5hLmxlbmd0aCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJlbTsgaSsrKSB7XG4gICAgICAgIGNvbnN0IG5leHRCYXNlID0gdHJhbnNjcmliZUJhc2UodGhpcy5kbmFGbGF0W3RoaXMudHJhbnNjcmliZWRSbmEubGVuZ3RoXSk7XG4gICAgICAgIHRoaXMuaGFuZGxlVHJhbnNjcmliZUlucHV0KG5leHRCYXNlKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2NvcmUgKz0gMzU7XG4gICAgICB0aGlzLnJlZnJlc2hBbGxEaXNwbGF5cygpO1xuICAgIH1cbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gUkVOREVSSU5HIEhFTFBFUlNcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgcmVmcmVzaEFsbERpc3BsYXlzKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLmxheW91dEggPCA0ODAgfHwgdGhpcy5sYXlvdXRXIDwgODYwO1xuICAgIGNvbnN0IHBhZCA9IGNvbXBhY3QgPyA4IDogMTQ7XG4gICAgY29uc3QgbGVmdFcgPSBNYXRoLmZsb29yKHRoaXMubGF5b3V0VyAqIChjb21wYWN0ID8gMC4zMCA6IDAuMjk1KSk7XG4gICAgY29uc3QgcmlnaHRXID0gTWF0aC5mbG9vcih0aGlzLmxheW91dFcgKiAoY29tcGFjdCA/IDAuMzIgOiAwLjMxNSkpO1xuICAgIGNvbnN0IGNlbnRlclcgPSB0aGlzLmxheW91dFcgLSBsZWZ0VyAtIHJpZ2h0VyAtIHBhZCAqIDQ7XG5cbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICB0aGlzLnJlZHJhd1RyYW5zY3JpcHRpb25TdHJhbmQobGVmdFcsIGNvbXBhY3QpO1xuICAgIHRoaXMucmVkcmF3Q2hhaW5CZWFkcyhjZW50ZXJXLCBjb21wYWN0KTtcbiAgICB0aGlzLnJlZHJhd0NvbnZleW9yVGlja2V0cyhjZW50ZXJXLCBjb21wYWN0KTtcbiAgICB0aGlzLnJlZHJhd0NlbnRlckFjdGlvbkJ1dHRvbihjZW50ZXJXLCBjb21wYWN0KTtcbiAgICB0aGlzLnJlZnJlc2hXaGVlbFJlYWRvdXQoKTtcblxuICAgIC8vIFByb29mcmVhZGVyIGJhZGdlXG4gICAgdGhpcy5wcm9vZkJhZGdlVGV4dC5zZXRUZXh0KHRoaXMucHJvb2ZyZWFkZXJMZWZ0ID4gMCA/IGBcdUQ4M0RcdURFRTFcdTAwRDcke3RoaXMucHJvb2ZyZWFkZXJMZWZ0fWAgOiAnJyk7XG5cbiAgICAvLyBSZWN5Y2xlIEVuenltZSBzdGF0dXNcbiAgICBjb25zdCByZWFkeSA9IHRoaXMucmVjeWNsZUNoYXJnZSA+PSAyO1xuICAgIHRoaXMucmVjeWNsZVNwcml0ZS5zZXRBbHBoYShyZWFkeSA/IDEgOiAwLjQyKTtcbiAgICB0aGlzLnJlY3ljbGVMYWJlbFxuICAgICAgLnNldFRleHQocmVhZHkgPyAnU0FMVkFHRVxcblJFQURZIScgOiBgQ0hBUkdFXFxuJHt0aGlzLnJlY3ljbGVDaGFyZ2V9LzJgKVxuICAgICAgLnNldENvbG9yKHJlYWR5ID8gJyM4NmVmYWMnIDogJyM5NGEzYjgnKTtcblxuICAgIC8vIFVwZGF0ZSBDb2RvbiBXaGVlbCBoaW50IChhbHdheXMgaGludCAxc3QgY29kb24gb2YgU2hpZnQgMSBvciB3aGVuIFR1cmJvIFNwaW5uZXIgb3duZWQpXG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5nZXRBY3RpdmVUaWNrZXQoKTtcbiAgICBjb25zdCBzaG91bGRIaW50ID1cbiAgICAgIEJvb2xlYW4oYWN0aXZlICYmICFhY3RpdmUuaXNNdXRhdGVkICYmICFhY3RpdmUuYW1pbm9BY2lkLmlzU3RvcCkgJiZcbiAgICAgICh0aGlzLnVwZ3JhZGVzLnR1cmJvU3Bpbm5lciA+IDAgfHwgKHRoaXMuc2hpZnQgPT09IDEgJiYgdGhpcy5vcmRlckluZGV4ID09PSAwICYmIHRoaXMuYWN0aXZlVGlja2V0SW5kZXggPT09IDApKTtcbiAgICB0aGlzLmNvZG9uV2hlZWwuc2V0SGludChhY3RpdmUgJiYgIWFjdGl2ZS5pc011dGF0ZWQgPyBhY3RpdmUuY29kb24gOiBudWxsLCBzaG91bGRIaW50KTtcbiAgICB0aGlzLmNvZG9uV2hlZWwuc2V0RW5hYmxlZChCb29sZWFuKGFjdGl2ZSAmJiAhYWN0aXZlLmlzTXV0YXRlZCAmJiAhYWN0aXZlLmFtaW5vQWNpZC5pc1N0b3AgJiYgIXRoaXMuaXNKYW1tZWQpKTtcblxuICAgIHRoaXMuc3luY1dpbmRvd0dhbWVTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuc2hpZnRUZXh0LnNldFRleHQoYFNISUZUICR7dGhpcy5zaGlmdH1gKTtcbiAgICB0aGlzLm9yZGVyQ291bnRUZXh0LnNldFRleHQoYE9SREVSUyAke3RoaXMub3JkZXJJbmRleH0vJHt0aGlzLnNoaWZ0UmVjaXBlcy5sZW5ndGh9YCk7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0VGV4dChgU0NPUkUgJHt0aGlzLnNjb3JlfWApO1xuICAgIHRoaXMuYXRwVGV4dC5zZXRUZXh0KGBcdTI2QTEgJHt0aGlzLmF0cH0gQVRQYCk7XG4gICAgdGhpcy5saXZlc1RleHQuc2V0VGV4dCgnXHUyNjY1Jy5yZXBlYXQoTWF0aC5tYXgoMCwgdGhpcy5saXZlcykpICsgJ1x1MjY2MScucmVwZWF0KE1hdGgubWF4KDAsIDMgLSB0aGlzLmxpdmVzKSkpO1xuICAgIHRoaXMucmVkcmF3VGltZXJCYXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3VGltZXJCYXIoKTogdm9pZCB7XG4gICAgdGhpcy50aW1lckJhckdmeC5jbGVhcigpO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLmxheW91dEggPCA0ODAgfHwgdGhpcy5sYXlvdXRXIDwgODYwO1xuICAgIGNvbnN0IGh1ZEggPSBjb21wYWN0ID8gNDQgOiA1MjtcbiAgICBjb25zdCBiYXJXID0gTWF0aC5tYXgoNzAsIE1hdGgubWluKDE2MCwgdGhpcy5sYXlvdXRXICogMC4xNCkpO1xuICAgIGNvbnN0IGJhckggPSBjb21wYWN0ID8gMTAgOiAxMjtcbiAgICBjb25zdCBieCA9IHRoaXMubGF5b3V0VyAqIDAuNzI7XG4gICAgY29uc3QgYnkgPSBodWRIIC8gMiAtIGJhckggLyAyO1xuXG4gICAgY29uc3QgcGN0ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5vcmRlclRpbWVMZWZ0IC8gTWF0aC5tYXgoMSwgdGhpcy5vcmRlclRpbWVNYXgpLCAwLCAxKTtcbiAgICBjb25zdCBjb2wgPSBwY3QgPiAwLjQ1ID8gMHg1MmUwNjcgOiBwY3QgPiAwLjIyID8gMHhmZmI3MDMgOiAweGZmNTk2NDtcblxuICAgIHRoaXMudGltZXJCYXJHZnguZmlsbFN0eWxlKDB4MGIzNTQ1LCAxKTtcbiAgICB0aGlzLnRpbWVyQmFyR2Z4LmZpbGxSb3VuZGVkUmVjdChieCwgYnksIGJhclcsIGJhckgsIDYpO1xuICAgIHRoaXMudGltZXJCYXJHZnguZmlsbFN0eWxlKGNvbCwgMSk7XG4gICAgdGhpcy50aW1lckJhckdmeC5maWxsUm91bmRlZFJlY3QoYnggKyAxLCBieSArIDEsIE1hdGgubWF4KDQsIChiYXJXIC0gMikgKiBwY3QpLCBiYXJIIC0gMiwgNSk7XG4gICAgdGhpcy50aW1lckJhckdmeC5saW5lU3R5bGUoMS41LCAweGE1ZjNmYywgMC43KTtcbiAgICB0aGlzLnRpbWVyQmFyR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGJ4LCBieSwgYmFyVywgYmFySCwgNik7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1RlbXBCYXIobGVmdFc6IG51bWJlciwgdG9vbHNIOiBudW1iZXIsIGljb25TaXplOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRlbXBCYXJHZnguY2xlYXIoKTtcbiAgICBjb25zdCBieCA9IDE4ICsgaWNvblNpemU7XG4gICAgY29uc3QgYncgPSBNYXRoLm1heCg0MCwgbGVmdFcgLSBpY29uU2l6ZSAqIDIgLSA0Mik7XG4gICAgY29uc3QgYmggPSAxMjtcbiAgICBjb25zdCBieSA9IHRvb2xzSCAqIDAuNTY7XG4gICAgY29uc3QgcGN0ID0gUGhhc2VyLk1hdGguQ2xhbXAoKHRoaXMudGVtcGVyYXR1cmUgLSAzMCkgLyA3MCwgMCwgMSk7XG4gICAgY29uc3QgY29sID0gdGhpcy50ZW1wZXJhdHVyZSA+PSA2OCA/IDB4ZmY1OTY0IDogdGhpcy50ZW1wZXJhdHVyZSA+PSA1MiA/IDB4ZmZiNzAzIDogMHgzOGJkZjg7XG5cbiAgICB0aGlzLnRlbXBCYXJHZnguZmlsbFN0eWxlKDB4MDkyYjM4LCAxKTtcbiAgICB0aGlzLnRlbXBCYXJHZnguZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgYncsIGJoLCA2KTtcbiAgICB0aGlzLnRlbXBCYXJHZnguZmlsbFN0eWxlKGNvbCwgMSk7XG4gICAgdGhpcy50ZW1wQmFyR2Z4LmZpbGxSb3VuZGVkUmVjdChieCArIDEsIGJ5ICsgMSwgTWF0aC5tYXgoNCwgKGJ3IC0gMikgKiBwY3QpLCBiaCAtIDIsIDUpO1xuICAgIHRoaXMudGVtcEJhckdmeC5saW5lU3R5bGUoMS41LCAweDY3ZThmOSwgMC42NSk7XG4gICAgdGhpcy50ZW1wQmFyR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGJ4LCBieSwgYncsIGJoLCA2KTtcblxuICAgIGNvbnN0IHN0YXR1cyA9IHRoaXMudGVtcGVyYXR1cmUgPj0gNjggPyAnU1BJS0UhIFRBUCBGQU4nIDogYCR7TWF0aC5yb3VuZCh0aGlzLnRlbXBlcmF0dXJlKX1cdTAwQjBDYDtcbiAgICB0aGlzLnRlbXBMYWJlbC5zZXRUZXh0KHN0YXR1cykuc2V0Q29sb3IodGhpcy50ZW1wZXJhdHVyZSA+PSA2OCA/ICcjZmY4ZmEzJyA6ICcjYTVmM2ZjJyk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1RyYW5zY3JpcHRpb25TdHJhbmQobGVmdFc6IG51bWJlciwgY29tcGFjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc3RyYW5kQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB0b3RhbCA9IHRoaXMuZG5hRmxhdC5sZW5ndGg7XG4gICAgaWYgKHRvdGFsID09PSAwKSByZXR1cm47XG5cbiAgICAvLyBTaG93IGEgc2xpZGluZyB3aW5kb3cgb2YgdXAgdG8gOSBiYXNlcyAoMyB0cmlwbGV0cykgc28gbG9uZyBDb2xsYWdlbiBjaGFpbnMgbmV2ZXIgY2xpcCFcbiAgICBjb25zdCBjdXJJZHggPSBNYXRoLm1pbih0aGlzLnRyYW5zY3JpYmVkUm5hLmxlbmd0aCwgdG90YWwgLSAxKTtcbiAgICBjb25zdCBjdXJUcmlwbGV0ID0gTWF0aC5mbG9vcihjdXJJZHggLyAzKTtcbiAgICBjb25zdCB0b3RhbFRyaXBsZXRzID0gTWF0aC5jZWlsKHRvdGFsIC8gMyk7XG4gICAgY29uc3Qgd2luZG93VHJpcGxldHMgPSBNYXRoLm1pbigzLCB0b3RhbFRyaXBsZXRzKTtcbiAgICBjb25zdCBzdGFydFRyaXBsZXQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbih0b3RhbFRyaXBsZXRzIC0gd2luZG93VHJpcGxldHMsIGN1clRyaXBsZXQgLSAxKSk7XG4gICAgY29uc3Qgc3RhcnRCYXNlID0gc3RhcnRUcmlwbGV0ICogMztcbiAgICBjb25zdCBlbmRCYXNlID0gTWF0aC5taW4odG90YWwsIHN0YXJ0QmFzZSArIHdpbmRvd1RyaXBsZXRzICogMyk7XG4gICAgY29uc3QgdmlzaWJsZUNvdW50ID0gZW5kQmFzZSAtIHN0YXJ0QmFzZTtcblxuICAgIGNvbnN0IGxhYmVsTWFyZ2luID0gY29tcGFjdCA/IDM0IDogNDI7XG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMTIwLCBsZWZ0VyAtIGxhYmVsTWFyZ2luIC0gMTYpO1xuICAgIGNvbnN0IGNlbGxXID0gTWF0aC5taW4oY29tcGFjdCA/IDIxIDogMjcsIE1hdGguZmxvb3IoYXZhaWxXIC8gTWF0aC5tYXgoMSwgdmlzaWJsZUNvdW50ICsgMC42KSkpO1xuICAgIGNvbnN0IGNlbGxIID0gY29tcGFjdCA/IDIyIDogMjg7XG4gICAgY29uc3QgdHJpcGxldEdhcCA9IGNvbXBhY3QgPyA0IDogNjtcbiAgICBjb25zdCBudW1HYXBzID0gTWF0aC5mbG9vcigodmlzaWJsZUNvdW50IC0gMSkgLyAzKTtcbiAgICBjb25zdCByb3dXID0gdmlzaWJsZUNvdW50ICogY2VsbFcgKyBudW1HYXBzICogdHJpcGxldEdhcDtcbiAgICBjb25zdCBzdGFydFggPSAtbGVmdFcgLyAyICsgbGFiZWxNYXJnaW4gKyAoYXZhaWxXIC0gcm93VykgLyAyICsgY2VsbFcgLyAyO1xuXG4gICAgLy8gUm93IGxhYmVsc1xuICAgIGNvbnN0IGRuYUxibCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtbGVmdFcgLyAyICsgMTAsIC1jZWxsSCAvIDIgLSAzLCAnRE5BJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICc5cHgnIDogJzEwcHgnLFxuICAgICAgICBjb2xvcjogJyNmNDcyYjYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIGNvbnN0IHJuYUxibCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtbGVmdFcgLyAyICsgMTAsIGNlbGxIIC8gMiArIDMsICdtUk5BJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICc5cHgnIDogJzEwcHgnLFxuICAgICAgICBjb2xvcjogJyM2N2U4ZjknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuc3RyYW5kQ29udGFpbmVyLmFkZChbZG5hTGJsLCBybmFMYmxdKTtcblxuICAgIGZvciAobGV0IGsgPSAwOyBrIDwgdmlzaWJsZUNvdW50OyBrKyspIHtcbiAgICAgIGNvbnN0IGdsb2JhbElkeCA9IHN0YXJ0QmFzZSArIGs7XG4gICAgICBjb25zdCBnYXBPZmZzZXQgPSBNYXRoLmZsb29yKGsgLyAzKSAqIHRyaXBsZXRHYXA7XG4gICAgICBjb25zdCBjeCA9IHN0YXJ0WCArIGsgKiBjZWxsVyArIGdhcE9mZnNldDtcbiAgICAgIGNvbnN0IGRuYUIgPSB0aGlzLmRuYUZsYXRbZ2xvYmFsSWR4XTtcbiAgICAgIGNvbnN0IGlzQ3VycmVudCA9IGdsb2JhbElkeCA9PT0gdGhpcy50cmFuc2NyaWJlZFJuYS5sZW5ndGg7XG4gICAgICBjb25zdCBkb25lID0gZ2xvYmFsSWR4IDwgdGhpcy50cmFuc2NyaWJlZFJuYS5sZW5ndGg7XG5cbiAgICAgIC8vIEROQSB0aWxlICh0b3ApXG4gICAgICBjb25zdCBkbmFCb3ggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgZG5hQm94LmZpbGxTdHlsZShCQVNFX0NPTE9SU1tkbmFCXSwgZG9uZSA/IDAuNSA6IDAuOTUpO1xuICAgICAgZG5hQm94LmZpbGxSb3VuZGVkUmVjdChjeCAtIGNlbGxXIC8gMiArIDEsIC1jZWxsSCAtIDMsIGNlbGxXIC0gMiwgY2VsbEgsIDYpO1xuICAgICAgaWYgKGlzQ3VycmVudCkge1xuICAgICAgICBkbmFCb3gubGluZVN0eWxlKDIuNSwgMHhmZmZmZmYsIDEpO1xuICAgICAgICBkbmFCb3guc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjZWxsVyAvIDIgKyAxLCAtY2VsbEggLSAzLCBjZWxsVyAtIDIsIGNlbGxILCA2KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZG5hVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIC1jZWxsSCAvIDIgLSAzLCBkbmFCLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogQkFTRV9URVhUX0NPTE9SU1tkbmFCXSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICAvLyBtUk5BIHRpbGUgKGJvdHRvbSlcbiAgICAgIGNvbnN0IHJuYUJveCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBpZiAoZG9uZSkge1xuICAgICAgICBjb25zdCByYiA9IHRoaXMudHJhbnNjcmliZWRSbmFbZ2xvYmFsSWR4XTtcbiAgICAgICAgcm5hQm94LmZpbGxTdHlsZShCQVNFX0NPTE9SU1tyYl0sIDEpO1xuICAgICAgICBybmFCb3guZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2VsbFcgLyAyICsgMSwgMywgY2VsbFcgLSAyLCBjZWxsSCwgNik7XG4gICAgICAgIGNvbnN0IHJuYVR4dCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoY3gsIGNlbGxIIC8gMiArIDMsIHJiLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTVweCcsXG4gICAgICAgICAgICBjb2xvcjogQkFTRV9URVhUX0NPTE9SU1tyYl0sXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICAgIHRoaXMuc3RyYW5kQ29udGFpbmVyLmFkZChbZG5hQm94LCBkbmFUeHQsIHJuYUJveCwgcm5hVHh0XSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBybmFCb3guZmlsbFN0eWxlKDB4MGIzNTQ1LCAwLjkpO1xuICAgICAgICBybmFCb3guZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2VsbFcgLyAyICsgMSwgMywgY2VsbFcgLSAyLCBjZWxsSCwgNik7XG4gICAgICAgIHJuYUJveC5saW5lU3R5bGUoaXNDdXJyZW50ID8gMi41IDogMS41LCBpc0N1cnJlbnQgPyAweGZmZTY2ZCA6IDB4MzhiZGY4LCAwLjkpO1xuICAgICAgICBybmFCb3guc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjZWxsVyAvIDIgKyAxLCAzLCBjZWxsVyAtIDIsIGNlbGxILCA2KTtcbiAgICAgICAgY29uc3QgcVR4dCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoY3gsIGNlbGxIIC8gMiArIDMsIGlzQ3VycmVudCA/ICc/JyA6ICdcdTAwQjcnLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcsXG4gICAgICAgICAgICBjb2xvcjogaXNDdXJyZW50ID8gJyNmZmU2NmQnIDogJyM2NDc0OGInLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgICB0aGlzLnN0cmFuZENvbnRhaW5lci5hZGQoW2RuYUJveCwgZG5hVHh0LCBybmFCb3gsIHFUeHRdKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0NoYWluQmVhZHMoY2VudGVyVzogbnVtYmVyLCBjb21wYWN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5jaGFpbkNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdHJheVcgPSBNYXRoLm1pbihjZW50ZXJXIC0gMTIsIDM2MCk7XG4gICAgY29uc3QgdHJheUggPSBjb21wYWN0ID8gNDIgOiA1MjtcblxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgwNTIwMmEsIDAuODQpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdHJheVcgLyAyLCAtdHJheUggLyAyLCB0cmF5VywgdHJheUgsIDE0KTtcbiAgICBiZy5saW5lU3R5bGUoMiwgMHg1MmUwNjcsIDAuNjUpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC10cmF5VyAvIDIsIC10cmF5SCAvIDIsIHRyYXlXLCB0cmF5SCwgMTQpO1xuICAgIHRoaXMuY2hhaW5Db250YWluZXIuYWRkKGJnKTtcblxuICAgIGlmICh0aGlzLmNoYWluQmVhZHMubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zdCBoaW50ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJ1BvbHlwZXB0aWRlIENoYWluOiBTdGFydCBhdCBBVUcgKE1ldCknLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLmNoYWluQ29udGFpbmVyLmFkZChoaW50KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCByID0gY29tcGFjdCA/IDE1IDogMTk7XG4gICAgY29uc3Qgc3BhY2luZyA9IE1hdGgubWluKHIgKiAyLjUsICh0cmF5VyAtIDI4KSAvIE1hdGgubWF4KDEsIHRoaXMuY2hhaW5CZWFkcy5sZW5ndGgpKTtcbiAgICBjb25zdCBzdGFydFggPSAtKCh0aGlzLmNoYWluQmVhZHMubGVuZ3RoIC0gMSkgKiBzcGFjaW5nKSAvIDI7XG5cbiAgICAvLyBDb25uZWN0aW5nIHBlcHRpZGUgYm9uZHNcbiAgICBjb25zdCBsaW5lRyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbGluZUcubGluZVN0eWxlKDQsIDB4ZmZlNjZkLCAwLjg1KTtcbiAgICBpZiAodGhpcy5jaGFpbkJlYWRzLmxlbmd0aCA+IDEpIHtcbiAgICAgIGxpbmVHLmxpbmVCZXR3ZWVuKHN0YXJ0WCwgMCwgc3RhcnRYICsgKHRoaXMuY2hhaW5CZWFkcy5sZW5ndGggLSAxKSAqIHNwYWNpbmcsIDApO1xuICAgIH1cbiAgICB0aGlzLmNoYWluQ29udGFpbmVyLmFkZChsaW5lRyk7XG5cbiAgICB0aGlzLmNoYWluQmVhZHMuZm9yRWFjaCgoYiwgaSkgPT4ge1xuICAgICAgY29uc3QgYnggPSBzdGFydFggKyBpICogc3BhY2luZztcbiAgICAgIGNvbnN0IGNpcmNsZSA9IHRoaXMuYWRkLmNpcmNsZShieCwgMCwgciwgYi5jb2xvcikuc2V0U3Ryb2tlU3R5bGUoMi41LCAweDA0MWQyNik7XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChieCwgMCwgYi5jb2RlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICc5cHgnIDogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgICAgc3Ryb2tlOiAnIzA0MWQyNicsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLmNoYWluQ29udGFpbmVyLmFkZChbY2lyY2xlLCBsYmxdKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3Q29udmV5b3JUaWNrZXRzKGNlbnRlclc6IG51bWJlciwgY29tcGFjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuY29udmV5b3JDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgLy8gU2hvdyBhY3RpdmUgdGlja2V0IGNlbnRlcmVkIGluIHJpYm9zb21lIHJlYWRpbmcgc2xvdCArIHVwY29taW5nIHRpY2tldHMgbmVhdGx5IGluc2lkZSBjZW50ZXJXXG4gICAgY29uc3QgdGlja2V0VyA9IGNvbXBhY3QgPyA2MiA6IDc2O1xuICAgIGNvbnN0IHRpY2tldEggPSBjb21wYWN0ID8gMzQgOiA0MjtcbiAgICBjb25zdCBnYXAgPSBjb21wYWN0ID8gNiA6IDg7XG4gICAgY29uc3QgbWF4UmlnaHRTcGFjZSA9IGNlbnRlclcgLyAyIC0gdGlja2V0VyAvIDIgLSA2O1xuICAgIGNvbnN0IGV4dHJhU2xvdHMgPSBNYXRoLm1heCgwLCBNYXRoLmZsb29yKG1heFJpZ2h0U3BhY2UgLyAodGlja2V0VyArIGdhcCkpKTtcbiAgICBjb25zdCBtYXhWaXNpYmxlID0gMSArIE1hdGgubWluKDIsIGV4dHJhU2xvdHMpO1xuXG4gICAgY29uc3Qgc3RhcnRJZHggPSB0aGlzLmFjdGl2ZVRpY2tldEluZGV4O1xuICAgIGZvciAobGV0IGsgPSAwOyBrIDwgbWF4VmlzaWJsZTsgaysrKSB7XG4gICAgICBjb25zdCBpZHggPSBzdGFydElkeCArIGs7XG4gICAgICBpZiAoaWR4ID49IHRoaXMuY29udmV5b3JUaWNrZXRzLmxlbmd0aCkgYnJlYWs7XG4gICAgICBjb25zdCB0ID0gdGhpcy5jb252ZXlvclRpY2tldHNbaWR4XTtcbiAgICAgIGNvbnN0IHR4ID0gayAqICh0aWNrZXRXICsgZ2FwKTtcbiAgICAgIGNvbnN0IGlzQ3VycmVudCA9IGsgPT09IDA7XG5cbiAgICAgIGNvbnN0IGJveCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBib3JkZXJDb2wgPSB0LmlzTXV0YXRlZFxuICAgICAgICA/IDB4ZjQ3MmI2XG4gICAgICAgIDogdC5hbWlub0FjaWQuaXNTdG9wXG4gICAgICAgID8gMHhmZjU5NjRcbiAgICAgICAgOiB0LmFtaW5vQWNpZC5pc1N0YXJ0XG4gICAgICAgID8gMHhmZmI3MDNcbiAgICAgICAgOiAweDM4YmRmODtcblxuICAgICAgYm94LmZpbGxTdHlsZShpc0N1cnJlbnQgPyAweDBiM2E0YSA6IDB4MDYyMzJlLCAwLjk2KTtcbiAgICAgIGJveC5maWxsUm91bmRlZFJlY3QodHggLSB0aWNrZXRXIC8gMiwgLXRpY2tldEggLyAyLCB0aWNrZXRXLCB0aWNrZXRILCAxMCk7XG4gICAgICBib3gubGluZVN0eWxlKGlzQ3VycmVudCA/IDMuNSA6IDIsIGJvcmRlckNvbCwgMSk7XG4gICAgICBib3guc3Ryb2tlUm91bmRlZFJlY3QodHggLSB0aWNrZXRXIC8gMiwgLXRpY2tldEggLyAyLCB0aWNrZXRXLCB0aWNrZXRILCAxMCk7XG5cbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHR4LCAtMywgdC5jb2Rvbiwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTVweCcgOiAnMThweCcsXG4gICAgICAgICAgY29sb3I6IGlzQ3VycmVudCA/ICcjZmZmZmZmJyA6ICcjYmFlNmZkJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCB0YWcgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChcbiAgICAgICAgICB0eCxcbiAgICAgICAgICB0aWNrZXRIIC8gMiAtIDcsXG4gICAgICAgICAgdC5pc011dGF0ZWQgPyAnTVVUQU5UIScgOiB0LmFtaW5vQWNpZC5pc1N0b3AgPyAnU1RPUCcgOiB0LmFtaW5vQWNpZC5pc1N0YXJ0ID8gJ1NUQVJUJyA6ICdtUk5BJyxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6ICc5cHgnLFxuICAgICAgICAgICAgY29sb3I6IHQuaXNNdXRhdGVkID8gJyNmOWE4ZDQnIDogdC5hbWlub0FjaWQuaXNTdG9wID8gJyNmZGE0YWYnIDogJyM2N2U4ZjknLFxuICAgICAgICAgIH1cbiAgICAgICAgKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIHRoaXMuY29udmV5b3JDb250YWluZXIuYWRkKFtib3gsIHR4dCwgdGFnXSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdDZW50ZXJBY3Rpb25CdXR0b24oY2VudGVyVzogbnVtYmVyLCBjb21wYWN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgYnRuVyA9IE1hdGgubWluKGNlbnRlclcgLSAxOCwgY29tcGFjdCA/IDIzMCA6IDI4MCk7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0MiA6IDUwO1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlVGlja2V0KCk7XG5cbiAgICBsZXQgbGFiZWwgPSAnVHJhbnNjcmliZSBETkEgb24gTGVmdCBcdTIxOTInO1xuICAgIGxldCBiZ0NvbCA9IDB4MGIzNTQ1O1xuICAgIGxldCBzdHJva2VDb2wgPSAweDM4YmRmODtcbiAgICBsZXQgdGV4dENvbCA9ICcjYTVmM2ZjJztcbiAgICBsZXQgY2xpY2thYmxlID0gZmFsc2U7XG5cbiAgICBpZiAodGhpcy5pc0phbW1lZCkge1xuICAgICAgbGFiZWwgPSAnXHUyNkEwIFRBUCBUTyBVTkpBTSEnO1xuICAgICAgYmdDb2wgPSAweGQ5NzcwNjtcbiAgICAgIHN0cm9rZUNvbCA9IDB4ZmVmMDhhO1xuICAgICAgdGV4dENvbCA9ICcjZmZmZmZmJztcbiAgICAgIGNsaWNrYWJsZSA9IHRydWU7XG4gICAgfSBlbHNlIGlmIChhY3RpdmUgJiYgYWN0aXZlLmlzTXV0YXRlZCkge1xuICAgICAgbGFiZWwgPSAnXHVEODNFXHVEREVDIEZJWCBNVVRBVElPTiAoKzMwKSc7XG4gICAgICBiZ0NvbCA9IDB4ZGIyNzc3O1xuICAgICAgc3Ryb2tlQ29sID0gMHhmYmNmZTg7XG4gICAgICB0ZXh0Q29sID0gJyNmZmZmZmYnO1xuICAgICAgY2xpY2thYmxlID0gdHJ1ZTtcbiAgICB9IGVsc2UgaWYgKGFjdGl2ZSAmJiBhY3RpdmUuYW1pbm9BY2lkLmlzU3RvcCkge1xuICAgICAgbGFiZWwgPSAnXHVEODNEXHVERDE0IFJFTEVBU0UgUFJPVEVJTiEnO1xuICAgICAgYmdDb2wgPSAweDE2YTM0YTtcbiAgICAgIHN0cm9rZUNvbCA9IDB4ODZlZmFjO1xuICAgICAgdGV4dENvbCA9ICcjZmZmZmZmJztcbiAgICAgIGNsaWNrYWJsZSA9IHRydWU7XG4gICAgfSBlbHNlIGlmIChhY3RpdmUpIHtcbiAgICAgIGxhYmVsID0gYFRSQU5TTEFURSBbICR7YWN0aXZlLmNvZG9ufSBdIFx1MjE5MmA7XG4gICAgICBiZ0NvbCA9IDB4MGU0NDU5O1xuICAgICAgc3Ryb2tlQ29sID0gMHhmZmU2NmQ7XG4gICAgICB0ZXh0Q29sID0gJyNmZmU2NmQnO1xuICAgICAgY2xpY2thYmxlID0gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5hY3Rpb25CdG5HZnguY2xlYXIoKTtcbiAgICB0aGlzLmFjdGlvbkJ0bkdmeC5maWxsU3R5bGUoYmdDb2wsIDAuOTUpO1xuICAgIHRoaXMuYWN0aW9uQnRuR2Z4LmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgMTQpO1xuICAgIHRoaXMuYWN0aW9uQnRuR2Z4LmxpbmVTdHlsZShjbGlja2FibGUgPyAzLjUgOiAyLCBzdHJva2VDb2wsIDEpO1xuICAgIHRoaXMuYWN0aW9uQnRuR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCAxNCk7XG5cbiAgICB0aGlzLmFjdGlvbkJ0blRleHQuc2V0VGV4dChsYWJlbCkuc2V0Q29sb3IodGV4dENvbCkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNHB4JyA6ICcxN3B4Jyk7XG4gICAgdGhpcy5hY3Rpb25CdG5ab25lLnNldFNpemUoYnRuVywgYnRuSCk7XG4gICAgdGhpcy5hY3Rpb25CdG5ab25lLmlucHV0IS5jdXJzb3IgPSBjbGlja2FibGUgPyAncG9pbnRlcicgOiAnZGVmYXVsdCc7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hXaGVlbFJlYWRvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5nZXRBY3RpdmVUaWNrZXQoKTtcbiAgICBjb25zdCBzZWwgPSB0aGlzLmNvZG9uV2hlZWwuZ2V0U2VsZWN0aW9uU3RyaW5nKCk7XG4gICAgaWYgKCFhY3RpdmUpIHtcbiAgICAgIHRoaXMud2hlZWxSZWFkb3V0VGV4dC5zZXRUZXh0KCdUcmFuc2NyaWJlIEROQSB0byBmZWVkIG1STkEnKTtcbiAgICB9IGVsc2UgaWYgKGFjdGl2ZS5pc011dGF0ZWQpIHtcbiAgICAgIHRoaXMud2hlZWxSZWFkb3V0VGV4dC5zZXRUZXh0KCdSZXBhaXIgTXV0YW50IENvZG9uIEZpcnN0IScpO1xuICAgIH0gZWxzZSBpZiAoYWN0aXZlLmFtaW5vQWNpZC5pc1N0b3ApIHtcbiAgICAgIHRoaXMud2hlZWxSZWFkb3V0VGV4dC5zZXRUZXh0KGAke2FjdGl2ZS5jb2Rvbn0gPSBTVE9QIFx1MjE5MiBSZWxlYXNlIWApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLndoZWVsUmVhZG91dFRleHQuc2V0VGV4dChgVGFyZ2V0OiAke2FjdGl2ZS5jb2Rvbn0gIFx1MjAyMiAgV2hlZWw6ICR7c2VsfWApO1xuICAgIH1cbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gQkVUV0VFTi1TSElGVCBVUEdSQURFIFNIT1AgJiBHQU1FIE9WRVIgTU9EQUxTXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIG9wZW5VcGdyYWRlU2hvcCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3Nob3AnO1xuICAgIHRoaXMubW9kYWxPdmVybGF5LnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgY29uc3QgdyA9IHRoaXMubGF5b3V0VztcbiAgICBjb25zdCBoID0gdGhpcy5sYXlvdXRIO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDYwIHx8IHcgPCA3NjA7XG5cbiAgICBjb25zdCBkaW1tZXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUodyAvIDIsIGggLyAyLCB3LCBoLCAweDAyMTIxOCwgMC43OCkuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICBjb25zdCBwYW5lbFcgPSBNYXRoLm1pbih3IC0gMzIsIGNvbXBhY3QgPyA2NDAgOiA3NDApO1xuICAgIGNvbnN0IHBhbmVsSCA9IE1hdGgubWluKGggLSAyNCwgY29tcGFjdCA/IDMzMCA6IDQxMCk7XG4gICAgY29uc3QgcHggPSB3IC8gMjtcbiAgICBjb25zdCBweSA9IGggLyAyO1xuXG4gICAgY29uc3QgcGFuZWwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBhbmVsLmZpbGxTdHlsZSgweDA3MjYzMywgMC45Nik7XG4gICAgcGFuZWwuZmlsbFJvdW5kZWRSZWN0KHB4IC0gcGFuZWxXIC8gMiwgcHkgLSBwYW5lbEggLyAyLCBwYW5lbFcsIHBhbmVsSCwgMjIpO1xuICAgIHBhbmVsLmxpbmVTdHlsZSgzLjUsIDB4NTJlMDY3LCAwLjkpO1xuICAgIHBhbmVsLnN0cm9rZVJvdW5kZWRSZWN0KHB4IC0gcGFuZWxXIC8gMiwgcHkgLSBwYW5lbEggLyAyLCBwYW5lbFcsIHBhbmVsSCwgMjIpO1xuXG4gICAgY29uc3QgaGVhZCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChweCwgcHkgLSBwYW5lbEggLyAyICsgKGNvbXBhY3QgPyAyNiA6IDM2KSwgYFNISUZUICR7dGhpcy5zaGlmdH0gQ09NUExFVEUhYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjRweCcgOiAnMzJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTY2ZCcsXG4gICAgICAgIHN0cm9rZTogJyMwNDFkMjYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3ViID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHB4LCBoZWFkLnkgKyAoY29tcGFjdCA/IDI0IDogMzApLCBgQXZhaWxhYmxlIEVuZXJneTogXHUyNkExICR7dGhpcy5hdHB9IEFUUGAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnIzg2ZWZhYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5tb2RhbE92ZXJsYXkuYWRkKFtkaW1tZXIsIHBhbmVsLCBoZWFkLCBzdWJdKTtcblxuICAgIGNvbnN0IGl0ZW1zOiB7XG4gICAgICBrZXk6IGtleW9mIFVwZ3JhZGVTdGF0ZTtcbiAgICAgIHRpdGxlOiBzdHJpbmc7XG4gICAgICBkZXNjOiBzdHJpbmc7XG4gICAgICBjb3N0czogbnVtYmVyW107XG4gICAgICBjb2xvcjogbnVtYmVyO1xuICAgIH1bXSA9IFtcbiAgICAgIHtcbiAgICAgICAga2V5OiAndHVyYm9TcGlubmVyJyxcbiAgICAgICAgdGl0bGU6ICdUdXJibyBTcGlubmVyJyxcbiAgICAgICAgZGVzYzogJ0Zhc3RlciB0Uk5BIGRlbGl2ZXJ5ICtcXG5oaWdobGlnaHRzIHRhcmdldCByaW5nJyxcbiAgICAgICAgY29zdHM6IFs0NSwgNzUsIDExMF0sXG4gICAgICAgIGNvbG9yOiAweDAwZDJmZixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGtleTogJ2F1dG9Qcm9vZnJlYWRlcicsXG4gICAgICAgIHRpdGxlOiAnQXV0by1Qcm9vZnJlYWRlcicsXG4gICAgICAgIGRlc2M6ICdCbG9ja3MgMSBtaXN0YWtlIHBlclxcbm9yZGVyIHdpdGggemVybyBwZW5hbHR5JyxcbiAgICAgICAgY29zdHM6IFs1MCwgODUsIDEyMF0sXG4gICAgICAgIGNvbG9yOiAweGZmYjcwMyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGtleTogJ3dpZGVDb252ZXlvcicsXG4gICAgICAgIHRpdGxlOiAnV2lkZSBDb252ZXlvcicsXG4gICAgICAgIGRlc2M6ICcrMTJzIG9yZGVyIHBhdGllbmNlICZcXG5zbG93ZXIgdGhlcm1hbCByaXNlJyxcbiAgICAgICAgY29zdHM6IFs0NSwgODAsIDExNV0sXG4gICAgICAgIGNvbG9yOiAweDUyZTA2NyxcbiAgICAgIH0sXG4gICAgXTtcblxuICAgIGNvbnN0IGNhcmRXID0gKHBhbmVsVyAtIDU2KSAvIDM7XG4gICAgY29uc3QgY2FyZEggPSBjb21wYWN0ID8gMTU2IDogMTk2O1xuICAgIGNvbnN0IGNhcmRZID0gcHkgKyAoY29tcGFjdCA/IDIgOiA2KTtcblxuICAgIGl0ZW1zLmZvckVhY2goKGl0ZW0sIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY3ggPSBweCAtIHBhbmVsVyAvIDIgKyAyOCArIGNhcmRXICogaWR4ICsgY2FyZFcgLyAyO1xuICAgICAgY29uc3QgbHZsID0gdGhpcy51cGdyYWRlc1tpdGVtLmtleV07XG4gICAgICBjb25zdCBtYXhlZCA9IGx2bCA+PSBpdGVtLmNvc3RzLmxlbmd0aDtcbiAgICAgIGNvbnN0IGNvc3QgPSBtYXhlZCA/IDAgOiBpdGVtLmNvc3RzW2x2bF07XG4gICAgICBjb25zdCBjYW5CdXkgPSAhbWF4ZWQgJiYgdGhpcy5hdHAgPj0gY29zdDtcblxuICAgICAgY29uc3QgY2FyZEcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY2FyZEcuZmlsbFN0eWxlKDB4MGIzNTQ1LCAwLjk1KTtcbiAgICAgIGNhcmRHLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiArIDQsIGNhcmRZIC0gY2FyZEggLyAyLCBjYXJkVyAtIDgsIGNhcmRILCAxNCk7XG4gICAgICBjYXJkRy5saW5lU3R5bGUoMi41LCBpdGVtLmNvbG9yLCAwLjkpO1xuICAgICAgY2FyZEcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIgKyA0LCBjYXJkWSAtIGNhcmRIIC8gMiwgY2FyZFcgLSA4LCBjYXJkSCwgMTQpO1xuXG4gICAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIGNhcmRZIC0gY2FyZEggLyAyICsgKGNvbXBhY3QgPyAyMiA6IDI4KSwgaXRlbS50aXRsZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgbHZUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCwgdC55ICsgKGNvbXBhY3QgPyAyMCA6IDI0KSwgYExldmVsICR7bHZsfSAvIDNgLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZGU2OGEnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IGQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCwgbHZUeHQueSArIChjb21wYWN0ID8gMzAgOiAzOCksIGl0ZW0uZGVzYywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZDhmOGZmJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgYlcgPSBjYXJkVyAtIDI4O1xuICAgICAgY29uc3QgYkggPSBjb21wYWN0ID8gMzYgOiA0MjtcbiAgICAgIGNvbnN0IGJZID0gY2FyZFkgKyBjYXJkSCAvIDIgLSAoY29tcGFjdCA/IDI2IDogMzApO1xuICAgICAgY29uc3QgYnV5RyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBidXlHLmZpbGxTdHlsZShtYXhlZCA/IDB4MzM0MTU1IDogY2FuQnV5ID8gaXRlbS5jb2xvciA6IDB4MWUyOTNiLCAxKTtcbiAgICAgIGJ1eUcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gYlcgLyAyLCBiWSAtIGJIIC8gMiwgYlcsIGJILCAxMCk7XG5cbiAgICAgIGNvbnN0IGJ1eUxibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4LCBiWSwgbWF4ZWQgPyAnTUFYRUQnIDogYEJVWSBcdTI2QTEke2Nvc3R9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE2cHgnLFxuICAgICAgICAgIGNvbG9yOiBtYXhlZCA/ICcjOTRhM2I4JyA6IGNhbkJ1eSA/ICcjMDQyMDI5JyA6ICcjNjQ3NDhiJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICB0aGlzLm1vZGFsT3ZlcmxheS5hZGQoW2NhcmRHLCB0LCBsdlR4dCwgZCwgYnV5RywgYnV5TGJsXSk7XG5cbiAgICAgIGlmIChjYW5CdXkpIHtcbiAgICAgICAgY29uc3QgeiA9IHRoaXMuYWRkLnpvbmUoY3gsIGJZLCBiVywgYkgpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgICAgei5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5hdHAgLT0gY29zdDtcbiAgICAgICAgICB0aGlzLnVwZ3JhZGVzW2l0ZW0ua2V5XSsrO1xuICAgICAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfcmVjeWNsZScsIDAuOCk7XG4gICAgICAgICAgdGhpcy5vcGVuVXBncmFkZVNob3AoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMubW9kYWxPdmVybGF5LmFkZCh6KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIE5leHQgU2hpZnQgYnV0dG9uXG4gICAgY29uc3QgbmV4dFcgPSBjb21wYWN0ID8gMjIwIDogMjYwO1xuICAgIGNvbnN0IG5leHRIID0gY29tcGFjdCA/IDQ0IDogNTI7XG4gICAgY29uc3QgbmV4dFkgPSBweSArIHBhbmVsSCAvIDIgLSAoY29tcGFjdCA/IDM0IDogNDIpO1xuICAgIGNvbnN0IG5leHRHID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBuZXh0Ry5maWxsU3R5bGUoMHg1MmUwNjcsIDEpO1xuICAgIG5leHRHLmZpbGxSb3VuZGVkUmVjdChweCAtIG5leHRXIC8gMiwgbmV4dFkgLSBuZXh0SCAvIDIsIG5leHRXLCBuZXh0SCwgMTQpO1xuICAgIG5leHRHLmxpbmVTdHlsZSgzLCAweGZmZmZmZiwgMC45NSk7XG4gICAgbmV4dEcuc3Ryb2tlUm91bmRlZFJlY3QocHggLSBuZXh0VyAvIDIsIG5leHRZIC0gbmV4dEggLyAyLCBuZXh0VywgbmV4dEgsIDE0KTtcblxuICAgIGNvbnN0IG5leHRUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocHgsIG5leHRZLCBgU1RBUlQgU0hJRlQgJHt0aGlzLnNoaWZ0ICsgMX0gXHUyMTkyYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTlweCcgOiAnMjJweCcsXG4gICAgICAgIGNvbG9yOiAnIzA0MmExNScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgbmV4dFpvbmUgPSB0aGlzLmFkZC56b25lKHB4LCBuZXh0WSwgbmV4dFcsIG5leHRIKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgbmV4dFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9vcmRlcl9iZWxsJywgMC43KTtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCh0aGlzLnNoaWZ0ICsgMSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5hZGQoW25leHRHLCBuZXh0VHh0LCBuZXh0Wm9uZV0pO1xuICAgIHRoaXMuc3luY1dpbmRvd0dhbWVTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuR2FtZU92ZXJNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnNhdmVQcm9ncmVzc0NoZWNrcG9pbnQoKTtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5tb2RhbE92ZXJsYXkuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLmxheW91dFc7XG4gICAgY29uc3QgaCA9IHRoaXMubGF5b3V0SDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ2MDtcblxuICAgIGNvbnN0IGRpbW1lciA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIHcsIGgsIDB4MDIxMjE4LCAwLjgyKS5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIGNvbnN0IHBhbmVsVyA9IE1hdGgubWluKHcgLSA0MCwgNDgwKTtcbiAgICBjb25zdCBwYW5lbEggPSBNYXRoLm1pbihoIC0gMzIsIGNvbXBhY3QgPyAyODAgOiAzNDApO1xuICAgIGNvbnN0IHB4ID0gdyAvIDI7XG4gICAgY29uc3QgcHkgPSBoIC8gMjtcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHgwNzIzMmUsIDAuOTYpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdChweCAtIHBhbmVsVyAvIDIsIHB5IC0gcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDIyKTtcbiAgICBwYW5lbC5saW5lU3R5bGUoMy41LCAweGZmNTk2NCwgMC45KTtcbiAgICBwYW5lbC5zdHJva2VSb3VuZGVkUmVjdChweCAtIHBhbmVsVyAvIDIsIHB5IC0gcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDIyKTtcblxuICAgIGNvbnN0IGhlYWQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocHgsIHB5IC0gcGFuZWxIIC8gMiArIDQyLCAnU0hJRlQgRU5ERUQhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjhweCcgOiAnMzZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmOGZhMycsXG4gICAgICAgIHN0cm9rZTogJyMwNDFkMjYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIHB4LFxuICAgICAgICBweSAtIDYsXG4gICAgICAgIGBGaW5hbCBTY29yZTogJHt0aGlzLnNjb3JlfVxcbkJlc3QgU2NvcmU6ICR7dGhpcy5zYXZlRGF0YS5oaWdoU2NvcmV9XFxuU2hpZnQgUmVhY2hlZDogJHt0aGlzLnNoaWZ0fSAgIFx1MjAyMiAgIFByb3RlaW5zIEZvbGRlZDogJHt0aGlzLnRvdGFsUHJvdGVpbnN9YCxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjZTBmMmZlJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDgsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJ0blcgPSAyMjA7XG4gICAgY29uc3QgYnRuSCA9IDUwO1xuICAgIGNvbnN0IGJ0blkgPSBweSArIHBhbmVsSCAvIDIgLSA0ODtcbiAgICBjb25zdCBidG5HID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBidG5HLmZpbGxTdHlsZSgweDUyZTA2NywgMSk7XG4gICAgYnRuRy5maWxsUm91bmRlZFJlY3QocHggLSBidG5XIC8gMiwgYnRuWSAtIGJ0bkggLyAyLCBidG5XLCBidG5ILCAxNCk7XG4gICAgYnRuRy5saW5lU3R5bGUoMywgMHhmZmZmZmYsIDAuOTUpO1xuICAgIGJ0bkcuc3Ryb2tlUm91bmRlZFJlY3QocHggLSBidG5XIC8gMiwgYnRuWSAtIGJ0bkggLyAyLCBidG5XLCBidG5ILCAxNCk7XG5cbiAgICBjb25zdCBidG5UeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocHgsIGJ0blksICdQTEFZIEFHQUlOJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgY29sb3I6ICcjMDQyYTE1JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5ab25lID0gdGhpcy5hZGQuem9uZShweCwgYnRuWSwgYnRuVywgYnRuSCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGJ0blpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9vcmRlcl9iZWxsJywgMC43KTtcbiAgICAgIHRoaXMuc2NlbmUucmVzdGFydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbE92ZXJsYXkuYWRkKFtkaW1tZXIsIHBhbmVsLCBoZWFkLCBzdGF0cywgYnRuRywgYnRuVHh0LCBidG5ab25lXSk7XG4gICAgdGhpcy5zeW5jV2luZG93R2FtZVN0YXRlKCk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIFZGWCAmIEhFTFBFUlNcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1zZzogc3RyaW5nLCBjb2xvcjogc3RyaW5nLCBzaXplID0gMTYpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbXNnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYCR7c2l6ZX1weGAsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDQxZDI2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDUwKTtcbiAgICB0aGlzLmZ4TGF5ZXIuYWRkKHR4dCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHkgLSA0MixcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDExNTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNvbmZldHRpKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29sb3JzID0gWzB4ZmZlNjZkLCAweDUyZTA2NywgMHgwMGQyZmYsIDB4ZmY1OTY0LCAweGY0NzJiNl07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxODsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5hZGQuY2lyY2xlKHgsIHksIFBoYXNlci5NYXRoLkJldHdlZW4oNCwgOCksIGNvbG9yc1tpICUgY29sb3JzLmxlbmd0aF0pLnNldERlcHRoKDQ1KTtcbiAgICAgIHRoaXMuZnhMYXllci5hZGQocCk7XG4gICAgICBjb25zdCBhbmdsZSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMik7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguQmV0d2Vlbig1NSwgMTQwKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHAsXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCAtIDIwLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDAuMixcbiAgICAgICAgZHVyYXRpb246IFBoYXNlci5NYXRoLkJldHdlZW4oNDUwLCA3NTApLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHAuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRVcGRhdGVkU2F2ZURhdGEoKTogU2F2ZURhdGEge1xuICAgIHRoaXMuc2F2ZURhdGEgPSB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBiZXN0U2hpZnQ6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdFNoaWZ0LCB0aGlzLnNoaWZ0KSxcbiAgICAgIHRvdGFsUHJvdGVpbnM6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEudG90YWxQcm90ZWlucywgdGhpcy50b3RhbFByb3RlaW5zKSxcbiAgICB9O1xuICAgIHRoaXMucmVnaXN0cnkuc2V0KCdzYXZlRGF0YScsIHRoaXMuc2F2ZURhdGEpO1xuICAgIHJldHVybiB0aGlzLnNhdmVEYXRhO1xuICB9XG5cbiAgcHJpdmF0ZSBzYXZlUHJvZ3Jlc3NDaGVja3BvaW50KCk6IHZvaWQge1xuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLmdldFVwZGF0ZWRTYXZlRGF0YSgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jV2luZG93R2FtZVN0YXRlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSB0aGlzLmdldEFjdGl2ZVRpY2tldCgpO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlblN0YXRlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIGF0cDogdGhpcy5hdHAsXG4gICAgICBzaGlmdDogdGhpcy5zaGlmdCxcbiAgICAgIG9yZGVyc0NvbXBsZXRlZDogdGhpcy5vcmRlckluZGV4LFxuICAgICAgb3JkZXJzVGFyZ2V0OiB0aGlzLnNoaWZ0UmVjaXBlcy5sZW5ndGgsXG4gICAgICBhY3RpdmVPcmRlck5hbWU6IHRoaXMuY3VycmVudFJlY2lwZT8ubmFtZSA/PyAnJyxcbiAgICAgIGFjdGl2ZUNvZG9uOiBhY3RpdmU/LmNvZG9uID8/ICcnLFxuICAgICAgdHJhbnNjcmliZVByb2dyZXNzOiB0aGlzLnRyYW5zY3JpYmVkUm5hLmxlbmd0aCxcbiAgICAgIHRyYW5zY3JpYmVUb3RhbDogdGhpcy5kbmFGbGF0Lmxlbmd0aCxcbiAgICAgIGNoYWluTGVuZ3RoOiB0aGlzLmNoYWluQmVhZHMubGVuZ3RoLFxuICAgICAgdGVtcGVyYXR1cmU6IE1hdGgucm91bmQodGhpcy50ZW1wZXJhdHVyZSksXG4gICAgICBpc0phbW1lZDogdGhpcy5pc0phbW1lZCxcbiAgICAgIHJlY3ljbGVSZWFkeTogdGhpcy5yZWN5Y2xlQ2hhcmdlID49IDIsXG4gICAgICB1cGdyYWRlczogeyAuLi50aGlzLnVwZ3JhZGVzIH0sXG4gICAgICBwbGF5ZXI6IHsgeDogTWF0aC5yb3VuZCh0aGlzLmNoZWZTcHJpdGU/LnggPz8gMCksIHk6IE1hdGgucm91bmQodGhpcy5jaGVmU3ByaXRlPy55ID8/IDApIH0sXG4gICAgfTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gRklYRUQtU1RFUCBTSU1VTEFUSU9OIFVQREFURVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBBbWJpZW50IGJ1YmJsZXMgJiBjb29saW5nIGZhbiByb3RhdGlvblxuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJ1YmJsZXMpIHtcbiAgICAgIGIuZ2Z4LnkgLT0gYi5zcGVlZCAqIGR0O1xuICAgICAgYi5nZngueCA9IGIuYmFzZVggKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjMgKyBiLnBoYXNlKSAqIDg7XG4gICAgICBpZiAoYi5nZngueSA8IC0yMCkgYi5nZngueSA9IHRoaXMubGF5b3V0SCArIDIwO1xuICAgIH1cblxuICAgIHRoaXMudmVudFNwcml0ZS5yb3RhdGlvbiArPSB0aGlzLnZlbnRTcGluVmVsICogZHQ7XG4gICAgdGhpcy52ZW50U3BpblZlbCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnZlbnRTcGluVmVsLCAwLjcsIE1hdGgubWluKDEsIGR0ICogMi41KSk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAvLyBPcmRlciBQYXRpZW5jZSBUaW1lclxuICAgIHRoaXMub3JkZXJUaW1lTGVmdCAtPSBkdDtcbiAgICBpZiAodGhpcy5vcmRlclRpbWVMZWZ0IDw9IDApIHtcbiAgICAgIHRoaXMubGl2ZXMtLTtcbiAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfbWlzdGFrZScsIDAuOCk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMjAsIDAuMDA4KTtcbiAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgdGhpcy5saXZlcyA9IDA7XG4gICAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgICAgICB0aGlzLm9wZW5HYW1lT3Zlck1vZGFsKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgICAgdGhpcy5sYXlvdXRXIC8gMixcbiAgICAgICAgICB0aGlzLmxheW91dEggKiAwLjM1LFxuICAgICAgICAgICdSZWNpcGUgU3BpbGxlZCEgLTEgSGVhcnQgKFJldHJ5aW5nIE9yZGVyKScsXG4gICAgICAgICAgJyNmZjU5NjQnLFxuICAgICAgICAgIDE5XG4gICAgICAgICk7XG4gICAgICAgIHRoaXMubG9hZE9yZGVyKHRoaXMub3JkZXJJbmRleCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBIYXphcmRzIChhY3RpdmUgZnJvbSBTaGlmdCAyKywgZ2VudGxlIHRoZXJtYWwgZHJpZnQgaW4gU2hpZnQgMSlcbiAgICBjb25zdCBoZWF0RmFjdG9yID0gTWF0aC5tYXgoMC40NSwgMSAtIHRoaXMudXBncmFkZXMud2lkZUNvbnZleW9yICogMC4xOCk7XG4gICAgaWYgKHRoaXMuc2hpZnQgPj0gMikge1xuICAgICAgdGhpcy50aGVybWFsQ29vbGRvd24gLT0gZHQ7XG4gICAgICBpZiAodGhpcy50aGVybWFsQ29vbGRvd24gPD0gMCAmJiAhdGhpcy50aGVybWFsU3Bpa2VBY3RpdmUpIHtcbiAgICAgICAgdGhpcy50aGVybWFsU3Bpa2VBY3RpdmUgPSB0cnVlO1xuICAgICAgICB0aGlzLnRoZXJtYWxDb29sZG93biA9IE1hdGgubWF4KDE0LCAyNCAtIHRoaXMuc2hpZnQgKiAyKTtcbiAgICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9hbGVydCcsIDAuNjUpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICAgIHRoaXMudG9vbHNDb250YWluZXIueCArIDEyMCxcbiAgICAgICAgICB0aGlzLnRvb2xzQ29udGFpbmVyLnkgLSAxNixcbiAgICAgICAgICAnXHVEODNEXHVERDI1IFRIRVJNQUwgU1BJS0UhIFRhcCBDb29saW5nIEZhbiEnLFxuICAgICAgICAgICcjZmY4ZmEzJyxcbiAgICAgICAgICAxNVxuICAgICAgICApO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy50aGVybWFsU3Bpa2VBY3RpdmUpIHtcbiAgICAgICAgdGhpcy50ZW1wZXJhdHVyZSA9IE1hdGgubWluKDEwMCwgdGhpcy50ZW1wZXJhdHVyZSArIGR0ICogNS4yICogaGVhdEZhY3Rvcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnRlbXBlcmF0dXJlID0gTWF0aC5taW4oNjIsIHRoaXMudGVtcGVyYXR1cmUgKyBkdCAqIDAuNyAqIGhlYXRGYWN0b3IpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy50ZW1wZXJhdHVyZSA+PSAxMDApIHtcbiAgICAgICAgdGhpcy50ZW1wZXJhdHVyZSA9IDU4O1xuICAgICAgICB0aGlzLnRoZXJtYWxTcGlrZUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLm9yZGVyVGltZUxlZnQgPSBNYXRoLm1heCgyLCB0aGlzLm9yZGVyVGltZUxlZnQgLSA4KTtcbiAgICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9taXN0YWtlJywgMC43KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLmxheW91dFcgLyAyLCB0aGlzLmxheW91dEggKiAwLjMsICdPdmVyaGVhdGVkISAtOHMgUGF0aWVuY2UhJywgJyNmZjU5NjQnLCAxNyk7XG4gICAgICB9XG5cbiAgICAgIC8vIFBlcmlvZGljIG1STkEgSmFtIGlmIGNvbnZleW9yIGhhcyBhY3RpdmUgdGlja2V0c1xuICAgICAgaWYgKCF0aGlzLmlzSmFtbWVkICYmIHRoaXMuZ2V0QWN0aXZlVGlja2V0KCkpIHtcbiAgICAgICAgdGhpcy5qYW1UaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuamFtVGltZXIgPD0gMCkge1xuICAgICAgICAgIHRoaXMuaXNKYW1tZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuamFtVGltZXIgPSBNYXRoLm1heCgxNiwgMjggLSB0aGlzLnNoaWZ0ICogMik7XG4gICAgICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9hbGVydCcsIDAuNjUpO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5jZW50ZXJDb250YWluZXIueCwgdGhpcy5jZW50ZXJDb250YWluZXIueSArIDgwLCAnXHUyNkEwIG1STkEgSkFNISBUYXAgVU5KQU0hJywgJyNmZmI3MDMnLCAxNyk7XG4gICAgICAgICAgdGhpcy5yZWZyZXNoQWxsRGlzcGxheXMoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBHZW50bGUgd2FybS11cCBpbiBTaGlmdCAxIHNvIHBsYXllciBjYW4gc3RpbGwgdGVzdCB0aGUgQ29vbGluZyBGYW5cbiAgICAgIHRoaXMudGVtcGVyYXR1cmUgPSBNYXRoLm1pbig1NCwgdGhpcy50ZW1wZXJhdHVyZSArIGR0ICogMC40ICogaGVhdEZhY3Rvcik7XG4gICAgfVxuXG4gICAgLy8gSGVhdCB2aWduZXR0ZSBnbG93XG4gICAgY29uc3QgaGVhdEFscGhhID0gdGhpcy50ZW1wZXJhdHVyZSA+PSA2NSA/ICgodGhpcy50ZW1wZXJhdHVyZSAtIDY1KSAvIDM1KSAqIDAuMjQgOiAwO1xuICAgIHRoaXMuaGVhdE92ZXJsYXkuc2V0QWxwaGEoaGVhdEFscGhhKTtcblxuICAgIC8vIFJlZnJlc2ggYmFycyBzbW9vdGhseVxuICAgIHRoaXMucmVkcmF3VGltZXJCYXIoKTtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy5sYXlvdXRIIDwgNDgwIHx8IHRoaXMubGF5b3V0VyA8IDg2MDtcbiAgICBjb25zdCBsZWZ0VyA9IE1hdGguZmxvb3IodGhpcy5sYXlvdXRXICogKGNvbXBhY3QgPyAwLjMwIDogMC4yOTUpKTtcbiAgICBjb25zdCB0b29sc0ggPSBNYXRoLm1heCg3MiwgTWF0aC5mbG9vcigodGhpcy5sYXlvdXRIIC0gKGNvbXBhY3QgPyA2MCA6IDgwKSkgKiAwLjI2KSk7XG4gICAgdGhpcy5yZWRyYXdUZW1wQmFyKGxlZnRXLCB0b29sc0gsIE1hdGgubWluKHRvb2xzSCAtIDE0LCBjb21wYWN0ID8gNTIgOiA2OCkpO1xuICAgIHRoaXMuc3luY1dpbmRvd0dhbWVTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMSkpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdzZnhfYmFzZV9jbGljaydcbiAgfCAnc2Z4X3doZWVsX3RpY2snXG4gIHwgJ3NmeF9iZWFkX3NuYXAnXG4gIHwgJ3NmeF9taXN0YWtlJ1xuICB8ICdzZnhfb3JkZXJfYmVsbCdcbiAgfCAnc2Z4X2Nvb2xfdmVudCdcbiAgfCAnc2Z4X3JlY3ljbGUnXG4gIHwgJ3NmeF9hbGVydCc7XG5cbmNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ20/OiBQaGFzZXIuU291bmQuQmFzZVNvdW5kO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICBpZiAodGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGlmIChzY2VuZS5zb3VuZC5sb2NrZWQpIHtcbiAgICAgIHNjZW5lLnNvdW5kLm9uY2UoUGhhc2VyLlNvdW5kLkV2ZW50cy5VTkxPQ0tFRCwgKCkgPT4ge1xuICAgICAgICB0aGlzLmVuc3VyZUJnbShzY2VuZSk7XG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbnN1cmVCZ20oc2NlbmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlQmdtKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCdraXRjaGVuX2JnbScpKSByZXR1cm47XG4gICAgaWYgKHRoaXMuYmdtICYmIHRoaXMuYmdtLmlzUGxheWluZykgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5iZ20gPSBzY2VuZS5zb3VuZC5hZGQoJ2tpdGNoZW5fYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjggfSk7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBhdXRvcGxheSBibG9jayB1bnRpbCBuZXh0IGdlc3R1cmVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChzY2VuZTogUGhhc2VyLlNjZW5lLCBrZXk6IFNmeEtleSwgdm9sdW1lID0gMC42NSwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICFzY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBzY2VuZS5zb3VuZC5wbGF5KGtleSwgeyB2b2x1bWUsIHJhdGUgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgaWYgYXVkaW8gY29udGV4dCBsb2NrZWRcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZShzY2VuZTogUGhhc2VyLlNjZW5lKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIHNjZW5lLnNvdW5kLm11dGUgPSB0aGlzLm11dGVkO1xuICAgIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLmVuc3VyZUJnbShzY2VuZSk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGF1ZGlvTWFuYWdlciA9IG5ldyBBdWRpb01hbmFnZXIoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCQVNFX0NPTE9SUywgZ2V0QW50aWNvZG9uLCBsb29rdXBDb2RvbiwgUk5BX0JBU0VTIH0gZnJvbSAnLi4vZGF0YS9iaW9sb2d5JztcbmltcG9ydCB7IFJuYUJhc2UgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ29kb25XaGVlbENhbGxiYWNrcyB7XG4gIG9uU2VsZWN0VGljazogKHN0ZXA6IG51bWJlcikgPT4gdm9pZDtcbiAgb25Db2RvbkNvbXBsZXRlOiAoY29kb246IHN0cmluZykgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIENvZG9uV2hlZWwgZXh0ZW5kcyBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgcHJpdmF0ZSByYWRpdXMgPSAxNDA7XG4gIHByaXZhdGUgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGFiZWxHcm91cDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICBwcml2YXRlIGIxOiBSbmFCYXNlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYjI6IFJuYUJhc2UgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBoaW50Q29kb246IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhpZ2hsaWdodEhpbnQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpbnRlcmFjdGl2ZUVuYWJsZWQgPSB0cnVlO1xuXG4gIHByaXZhdGUgY2VudGVyQ29kb25UZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjZW50ZXJTdWJUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IENvZG9uV2hlZWxDYWxsYmFja3M7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSwgeDogbnVtYmVyLCB5OiBudW1iZXIsIHJhZGl1czogbnVtYmVyLCBjYWxsYmFja3M6IENvZG9uV2hlZWxDYWxsYmFja3MpIHtcbiAgICBzdXBlcihzY2VuZSwgeCwgeSk7XG4gICAgdGhpcy5yYWRpdXMgPSByYWRpdXM7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG5cbiAgICB0aGlzLmdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubGFiZWxHcm91cCA9IHNjZW5lLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICB0aGlzLmNlbnRlckNvZG9uVGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgLTgsICctLS0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMwNDIwMjknLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5jZW50ZXJTdWJUZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAxMiwgJzFzdCBSaW5nJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyM4Y2VlZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuaGl0Wm9uZSA9IHNjZW5lLmFkZFxuICAgICAgLnpvbmUoMCwgMCwgcmFkaXVzICogMi4xNSwgcmFkaXVzICogMi4xNSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLmhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaW50ZXJhY3RpdmVFbmFibGVkKSByZXR1cm47XG4gICAgICBjb25zdCBsb2NhbFggPSBwb2ludGVyLnggLSB0aGlzLng7XG4gICAgICBjb25zdCBsb2NhbFkgPSBwb2ludGVyLnkgLSB0aGlzLnk7XG4gICAgICB0aGlzLmhhbmRsZVRhcChsb2NhbFgsIGxvY2FsWSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmFkZChbdGhpcy5nZngsIHRoaXMubGFiZWxHcm91cCwgdGhpcy5jZW50ZXJDb2RvblRleHQsIHRoaXMuY2VudGVyU3ViVGV4dCwgdGhpcy5oaXRab25lXSk7XG4gICAgdGhpcy5yZWRyYXcoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRXaGVlbFJhZGl1cyhuZXdSYWRpdXM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmFkaXVzID0gTWF0aC5tYXgoODQsIG5ld1JhZGl1cyk7XG4gICAgdGhpcy5oaXRab25lLnNldFNpemUodGhpcy5yYWRpdXMgKiAyLjE1LCB0aGlzLnJhZGl1cyAqIDIuMTUpO1xuICAgIHRoaXMuaGl0Wm9uZS5pbnB1dD8uaGl0QXJlYT8uc2V0VG8/LihcbiAgICAgIC10aGlzLnJhZGl1cyAqIDEuMDc1LFxuICAgICAgLXRoaXMucmFkaXVzICogMS4wNzUsXG4gICAgICB0aGlzLnJhZGl1cyAqIDIuMTUsXG4gICAgICB0aGlzLnJhZGl1cyAqIDIuMTVcbiAgICApO1xuICAgIHRoaXMuY2VudGVyQ29kb25UZXh0LnNldEZvbnRTaXplKGAke01hdGgubWF4KDEzLCBNYXRoLnJvdW5kKHRoaXMucmFkaXVzICogMC4xNCkpfXB4YCk7XG4gICAgdGhpcy5jZW50ZXJTdWJUZXh0LnNldEZvbnRTaXplKGAke01hdGgubWF4KDEwLCBNYXRoLnJvdW5kKHRoaXMucmFkaXVzICogMC4wODUpKX1weGApO1xuICAgIHRoaXMuY2VudGVyQ29kb25UZXh0LnNldFkoLU1hdGgucm91bmQodGhpcy5yYWRpdXMgKiAwLjA2KSk7XG4gICAgdGhpcy5jZW50ZXJTdWJUZXh0LnNldFkoTWF0aC5yb3VuZCh0aGlzLnJhZGl1cyAqIDAuMSkpO1xuICAgIHRoaXMucmVkcmF3KCk7XG4gIH1cblxuICBwdWJsaWMgc2V0SGludChjb2Rvbjogc3RyaW5nIHwgbnVsbCwgc2hvd0hpbnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmhpbnRDb2RvbiA9IGNvZG9uO1xuICAgIHRoaXMuaGlnaGxpZ2h0SGludCA9IHNob3dIaW50O1xuICAgIHRoaXMucmVkcmF3KCk7XG4gIH1cblxuICBwdWJsaWMgc2V0RW5hYmxlZChlbmFibGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pbnRlcmFjdGl2ZUVuYWJsZWQgPSBlbmFibGVkO1xuICAgIHRoaXMuc2V0QWxwaGEoZW5hYmxlZCA/IDEgOiAwLjY1KTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldFNlbGVjdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLmIxID0gbnVsbDtcbiAgICB0aGlzLmIyID0gbnVsbDtcbiAgICB0aGlzLnJlZHJhdygpO1xuICB9XG5cbiAgcHVibGljIGdldFNlbGVjdGlvblN0cmluZygpOiBzdHJpbmcge1xuICAgIHJldHVybiBgJHt0aGlzLmIxID8/ICdfJ30ke3RoaXMuYjIgPz8gJ18nfV9gO1xuICB9XG5cbiAgcHVibGljIGlucHV0QmFzZUZyb21LZXlib2FyZChiYXNlOiBSbmFCYXNlKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmludGVyYWN0aXZlRW5hYmxlZCkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5iMSkge1xuICAgICAgdGhpcy5iMSA9IGJhc2U7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFRpY2soMSk7XG4gICAgICB0aGlzLnJlZHJhdygpO1xuICAgIH0gZWxzZSBpZiAoIXRoaXMuYjIpIHtcbiAgICAgIHRoaXMuYjIgPSBiYXNlO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RUaWNrKDIpO1xuICAgICAgdGhpcy5yZWRyYXcoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgY29kb24gPSBgJHt0aGlzLmIxfSR7dGhpcy5iMn0ke2Jhc2V9YDtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0VGljaygzKTtcbiAgICAgIHRoaXMuYjEgPSBudWxsO1xuICAgICAgdGhpcy5iMiA9IG51bGw7XG4gICAgICB0aGlzLnJlZHJhdygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Db2RvbkNvbXBsZXRlKGNvZG9uKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVRhcChseDogbnVtYmVyLCBseTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QobHgsIGx5KTtcbiAgICBjb25zdCByID0gdGhpcy5yYWRpdXM7XG4gICAgY29uc3QgaHViUiA9IHIgKiAwLjI4O1xuICAgIGNvbnN0IHIxID0gciAqIDAuNTQ7XG4gICAgY29uc3QgcjIgPSByICogMC43NztcbiAgICBjb25zdCByMyA9IHIgKiAxLjAyO1xuXG4gICAgaWYgKGRpc3QgPD0gaHViUikge1xuICAgICAgaWYgKHRoaXMuYjEgfHwgdGhpcy5iMikge1xuICAgICAgICB0aGlzLnJlc2V0U2VsZWN0aW9uKCk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0VGljaygwKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGRpc3QgPiByMykgcmV0dXJuO1xuXG4gICAgLy8gQW5nbGUgaW4gWzAsIDIqUEkpIHN0YXJ0aW5nIGZyb20gdG9wICgtUEkvMikgY2xvY2t3aXNlXG4gICAgbGV0IGFuZ2xlID0gTWF0aC5hdGFuMihseSwgbHgpICsgTWF0aC5QSSAvIDI7XG4gICAgaWYgKGFuZ2xlIDwgMCkgYW5nbGUgKz0gTWF0aC5QSSAqIDI7XG5cbiAgICBjb25zdCBxSWR4ID0gTWF0aC5mbG9vcigoYW5nbGUgLyAoTWF0aC5QSSAqIDIpKSAqIDQpICUgNDtcbiAgICBjb25zdCBxQmFzZSA9IFJOQV9CQVNFU1txSWR4XTtcblxuICAgIGlmIChkaXN0IDw9IHIxKSB7XG4gICAgICAvLyBJbm5lciBSaW5nOiBzZWxlY3QgMXN0IGJhc2VcbiAgICAgIHRoaXMuYjEgPSBxQmFzZTtcbiAgICAgIHRoaXMuYjIgPSBudWxsO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RUaWNrKDEpO1xuICAgICAgdGhpcy5yZWRyYXcoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoZGlzdCA8PSByMikge1xuICAgICAgLy8gTWlkZGxlIFJpbmc6IDQgc3ViLXNlY3RvcnMgcGVyIHF1YWRyYW50ICgxNiB0b3RhbClcbiAgICAgIC8vIElmIGIxIGlzIGFscmVhZHkgY2hvc2VuIGFuZCB1c2VyIHRhcHMgaW5zaWRlIGIxJ3MgcXVhZHJhbnQsIG9yIHRhcHMgYW55IHF1YWRyYW50IGRpcmVjdGx5OlxuICAgICAgY29uc3Qgc3ViSWR4ID0gTWF0aC5mbG9vcigoKGFuZ2xlICUgKE1hdGguUEkgLyAyKSkgLyAoTWF0aC5QSSAvIDIpKSAqIDQpICUgNDtcbiAgICAgIHRoaXMuYjEgPSBxQmFzZTtcbiAgICAgIHRoaXMuYjIgPSBSTkFfQkFTRVNbc3ViSWR4XTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0VGljaygyKTtcbiAgICAgIHRoaXMucmVkcmF3KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gT3V0ZXIgUmluZzogd2hlbiBiMSAmIGIyIGFyZSBzZWxlY3RlZCwgdGhlIGVudGlyZSBvdXRlciByaW5nIHNob3dzIDQgZ2lhbnQgZWFzeS10by10YXAgM3JkLWJhc2UgYXJjc1xuICAgIC8vIGFyb3VuZCB0aGUgYWN0aXZlIHF1YWRyYW50IChvciBmdWxsIGNpcmNsZSBtYXBwZWQgY2xlYW5seSkgc28gbW9iaWxlIHRodW1icyBuZXZlciBzdHJ1Z2dsZSB3aXRoIDY0IHRpbnkgc2xpdmVycyFcbiAgICBpZiAodGhpcy5iMSAmJiB0aGlzLmIyKSB7XG4gICAgICBjb25zdCBiM0lkeCA9IE1hdGguZmxvb3IoKGFuZ2xlIC8gKE1hdGguUEkgKiAyKSkgKiA0KSAlIDQ7XG4gICAgICBjb25zdCBiMyA9IFJOQV9CQVNFU1tiM0lkeF07XG4gICAgICBjb25zdCBjb2RvbiA9IGAke3RoaXMuYjF9JHt0aGlzLmIyfSR7YjN9YDtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0VGljaygzKTtcbiAgICAgIHRoaXMuYjEgPSBudWxsO1xuICAgICAgdGhpcy5iMiA9IG51bGw7XG4gICAgICB0aGlzLnJlZHJhdygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Db2RvbkNvbXBsZXRlKGNvZG9uKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYjEgJiYgIXRoaXMuYjIpIHtcbiAgICAgIC8vIEZyaWVuZGx5IGZhbGxiYWNrOiB0YXBwaW5nIG91dGVyIHJpbmcgcGlja3MgMm5kIGJhc2VcbiAgICAgIGNvbnN0IHN1YklkeCA9IE1hdGguZmxvb3IoKChhbmdsZSAlIChNYXRoLlBJIC8gMikpIC8gKE1hdGguUEkgLyAyKSkgKiA0KSAlIDQ7XG4gICAgICB0aGlzLmIxID0gcUJhc2U7XG4gICAgICB0aGlzLmIyID0gUk5BX0JBU0VTW3N1YklkeF07XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFRpY2soMik7XG4gICAgICB0aGlzLnJlZHJhdygpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBGcmllbmRseSBmYWxsYmFjazogdGFwcGluZyBvdXRlciByaW5nIGJlZm9yZSAxc3QgYmFzZSBzZWxlY3RzIDFzdCBiYXNlXG4gICAgICB0aGlzLmIxID0gcUJhc2U7XG4gICAgICB0aGlzLmIyID0gbnVsbDtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0VGljaygxKTtcbiAgICAgIHRoaXMucmVkcmF3KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V2VkZ2UoXG4gICAgaW5uZXJSOiBudW1iZXIsXG4gICAgb3V0ZXJSOiBudW1iZXIsXG4gICAgc3RhcnRBbmdsZTogbnVtYmVyLFxuICAgIGVuZEFuZ2xlOiBudW1iZXIsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgZmlsbEFscGhhOiBudW1iZXIsXG4gICAgc3Ryb2tlQ29sb3IgPSAweDA2MjUzMCxcbiAgICBzdHJva2VXaWR0aCA9IDIuNVxuICApOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5nZng7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCg4LCBNYXRoLmNlaWwoKChlbmRBbmdsZSAtIHN0YXJ0QW5nbGUpIC8gKE1hdGguUEkgKiAyKSkgKiA0OCkpO1xuICAgIGcuZmlsbFN0eWxlKGZpbGxDb2xvciwgZmlsbEFscGhhKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBzdGFydEFuZ2xlICsgKChlbmRBbmdsZSAtIHN0YXJ0QW5nbGUpICogaSkgLyBzdGVwcztcbiAgICAgIGNvbnN0IHB4ID0gTWF0aC5jb3MoYSkgKiBvdXRlclI7XG4gICAgICBjb25zdCBweSA9IE1hdGguc2luKGEpICogb3V0ZXJSO1xuICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHB4LCBweSk7XG4gICAgICBlbHNlIGcubGluZVRvKHB4LCBweSk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSBzdGVwczsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGEgPSBzdGFydEFuZ2xlICsgKChlbmRBbmdsZSAtIHN0YXJ0QW5nbGUpICogaSkgLyBzdGVwcztcbiAgICAgIGcubGluZVRvKE1hdGguY29zKGEpICogaW5uZXJSLCBNYXRoLnNpbihhKSAqIGlubmVyUik7XG4gICAgfVxuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuICAgIGlmIChzdHJva2VXaWR0aCA+IDApIHtcbiAgICAgIGcubGluZVN0eWxlKHN0cm9rZVdpZHRoLCBzdHJva2VDb2xvciwgMC45NSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVkcmF3KCk6IHZvaWQge1xuICAgIHRoaXMuZ2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5sYWJlbEdyb3VwLnJlbW92ZUFsbCh0cnVlKTtcblxuICAgIGNvbnN0IHIgPSB0aGlzLnJhZGl1cztcbiAgICBjb25zdCBodWJSID0gciAqIDAuMjg7XG4gICAgY29uc3QgcjEgPSByICogMC41NDtcbiAgICBjb25zdCByMiA9IHIgKiAwLjc3O1xuICAgIGNvbnN0IHIzID0gciAqIDEuMDtcblxuICAgIC8vIE91dGVyIGdsb3dpbmcgaGFsbyBwbGF0ZVxuICAgIHRoaXMuZ2Z4LmZpbGxTdHlsZSgweDA1MWYyOSwgMC45Mik7XG4gICAgdGhpcy5nZnguZmlsbENpcmNsZSgwLCAwLCByMyArIDYpO1xuICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgzLCAweDIyZDNlZSwgMC41NSk7XG4gICAgdGhpcy5nZnguc3Ryb2tlQ2lyY2xlKDAsIDAsIHIzICsgNSk7XG5cbiAgICBjb25zdCBiYXNlT2Zmc2V0ID0gLU1hdGguUEkgLyAyO1xuXG4gICAgLy8gMS4gSU5ORVIgUklORyAoMXN0IEJhc2U6IFUsIEMsIEEsIEcpXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IGJhc2UgPSBSTkFfQkFTRVNbaV07XG4gICAgICBjb25zdCBhMCA9IGJhc2VPZmZzZXQgKyAoaSAqIE1hdGguUEkpIC8gMjtcbiAgICAgIGNvbnN0IGExID0gYTAgKyBNYXRoLlBJIC8gMjtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLmIxID09PSBiYXNlO1xuICAgICAgY29uc3QgaXNIaW50ZWQgPSB0aGlzLmhpZ2hsaWdodEhpbnQgJiYgIXRoaXMuYjEgJiYgdGhpcy5oaW50Q29kb24/LlswXSA9PT0gYmFzZTtcbiAgICAgIGNvbnN0IGFscGhhID0gdGhpcy5iMSA/IChpc1NlbGVjdGVkID8gMSA6IDAuMjgpIDogaXNIaW50ZWQgPyAxIDogMC44ODtcbiAgICAgIHRoaXMuZHJhd1dlZGdlKFxuICAgICAgICBodWJSICsgMixcbiAgICAgICAgcjEgLSAyLFxuICAgICAgICBhMCArIDAuMDIsXG4gICAgICAgIGExIC0gMC4wMixcbiAgICAgICAgQkFTRV9DT0xPUlNbYmFzZV0sXG4gICAgICAgIGFscGhhLFxuICAgICAgICBpc1NlbGVjdGVkIHx8IGlzSGludGVkID8gMHhmZmZmZmYgOiAweDA1MjAyYSxcbiAgICAgICAgaXNTZWxlY3RlZCB8fCBpc0hpbnRlZCA/IDMuNSA6IDJcbiAgICAgICk7XG5cbiAgICAgIGNvbnN0IG1pZEEgPSAoYTAgKyBhMSkgLyAyO1xuICAgICAgY29uc3QgbWlkUiA9IChodWJSICsgcjEpIC8gMjtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAgIC50ZXh0KE1hdGguY29zKG1pZEEpICogbWlkUiwgTWF0aC5zaW4obWlkQSkgKiBtaWRSLCBiYXNlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGAke01hdGgubWF4KDE1LCBNYXRoLnJvdW5kKHIgKiAwLjE0NSkpfXB4YCxcbiAgICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICAgIHN0cm9rZTogJyMwNTIwMmEnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgaWYgKHRoaXMuYjEgJiYgIWlzU2VsZWN0ZWQpIGxibC5zZXRBbHBoYSgwLjQ1KTtcbiAgICAgIHRoaXMubGFiZWxHcm91cC5hZGQobGJsKTtcbiAgICB9XG5cbiAgICAvLyAyLiBNSURETEUgUklORyAoMm5kIEJhc2U6IDE2IHNlY3RvcnMsIDQgcGVyIHF1YWRyYW50KVxuICAgIGZvciAobGV0IHEgPSAwOyBxIDwgNDsgcSsrKSB7XG4gICAgICBjb25zdCBxQmFzZSA9IFJOQV9CQVNFU1txXTtcbiAgICAgIGNvbnN0IHFTdGFydCA9IGJhc2VPZmZzZXQgKyAocSAqIE1hdGguUEkpIC8gMjtcbiAgICAgIGNvbnN0IHFBY3RpdmUgPSAhdGhpcy5iMSB8fCB0aGlzLmIxID09PSBxQmFzZTtcblxuICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPCA0OyBzKyspIHtcbiAgICAgICAgY29uc3Qgc0Jhc2UgPSBSTkFfQkFTRVNbc107XG4gICAgICAgIGNvbnN0IGEwID0gcVN0YXJ0ICsgKHMgKiBNYXRoLlBJKSAvIDg7XG4gICAgICAgIGNvbnN0IGExID0gYTAgKyBNYXRoLlBJIC8gODtcbiAgICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHRoaXMuYjEgPT09IHFCYXNlICYmIHRoaXMuYjIgPT09IHNCYXNlO1xuICAgICAgICBjb25zdCBpc0hpbnRlZCA9XG4gICAgICAgICAgdGhpcy5oaWdobGlnaHRIaW50ICYmXG4gICAgICAgICAgdGhpcy5iMSA9PT0gcUJhc2UgJiZcbiAgICAgICAgICAhdGhpcy5iMiAmJlxuICAgICAgICAgIHRoaXMuaGludENvZG9uPy5bMF0gPT09IHFCYXNlICYmXG4gICAgICAgICAgdGhpcy5oaW50Q29kb24/LlsxXSA9PT0gc0Jhc2U7XG5cbiAgICAgICAgY29uc3QgYWxwaGEgPSBpc1NlbGVjdGVkXG4gICAgICAgICAgPyAxXG4gICAgICAgICAgOiB0aGlzLmIxICYmICF0aGlzLmIyICYmIHFBY3RpdmVcbiAgICAgICAgICA/IGlzSGludGVkXG4gICAgICAgICAgICA/IDFcbiAgICAgICAgICAgIDogMC44NVxuICAgICAgICAgIDogdGhpcy5iMlxuICAgICAgICAgID8gMC4yMlxuICAgICAgICAgIDogMC40ODtcblxuICAgICAgICB0aGlzLmRyYXdXZWRnZShcbiAgICAgICAgICByMSArIDIsXG4gICAgICAgICAgcjIgLSAyLFxuICAgICAgICAgIGEwICsgMC4wMTIsXG4gICAgICAgICAgYTEgLSAwLjAxMixcbiAgICAgICAgICBCQVNFX0NPTE9SU1tzQmFzZV0sXG4gICAgICAgICAgYWxwaGEsXG4gICAgICAgICAgaXNTZWxlY3RlZCB8fCBpc0hpbnRlZCA/IDB4ZmZmZmZmIDogMHgwNTIwMmEsXG4gICAgICAgICAgaXNTZWxlY3RlZCB8fCBpc0hpbnRlZCA/IDMgOiAxLjVcbiAgICAgICAgKTtcblxuICAgICAgICBjb25zdCBtaWRBID0gKGEwICsgYTEpIC8gMjtcbiAgICAgICAgY29uc3QgbWlkUiA9IChyMSArIHIyKSAvIDI7XG4gICAgICAgIGNvbnN0IGxibCA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAgICAgLnRleHQoTWF0aC5jb3MobWlkQSkgKiBtaWRSLCBNYXRoLnNpbihtaWRBKSAqIG1pZFIsIHNCYXNlLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgZm9udFNpemU6IGAke01hdGgubWF4KDEwLCBNYXRoLnJvdW5kKHIgKiAwLjA5KSl9cHhgLFxuICAgICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICAgIHN0cm9rZTogJyMwNDFkMjYnLFxuICAgICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgICBpZiAoIXFBY3RpdmUgJiYgIWlzU2VsZWN0ZWQpIGxibC5zZXRBbHBoYSgwLjMyKTtcbiAgICAgICAgdGhpcy5sYWJlbEdyb3VwLmFkZChsYmwpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIE9VVEVSIFJJTkcgKDNyZCBCYXNlICsgQW1pbm8gQWNpZCEpXG4gICAgaWYgKHRoaXMuYjEgJiYgdGhpcy5iMikge1xuICAgICAgLy8gU2hvdyA0IGJpZywgdWx0cmEtcmVhZGFibGUgM3JkLWJhc2UgYXJjcyB3aXRoIHRoZWlyIGV4YWN0IEFtaW5vIEFjaWQgbmFtZSFcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGIzID0gUk5BX0JBU0VTW2ldO1xuICAgICAgICBjb25zdCBhMCA9IGJhc2VPZmZzZXQgKyAoaSAqIE1hdGguUEkpIC8gMjtcbiAgICAgICAgY29uc3QgYTEgPSBhMCArIE1hdGguUEkgLyAyO1xuICAgICAgICBjb25zdCBjb2RvbiA9IGAke3RoaXMuYjF9JHt0aGlzLmIyfSR7YjN9YDtcbiAgICAgICAgY29uc3QgYWEgPSBsb29rdXBDb2Rvbihjb2Rvbik7XG4gICAgICAgIGNvbnN0IGlzSGludGVkID0gdGhpcy5oaWdobGlnaHRIaW50ICYmIHRoaXMuaGludENvZG9uID09PSBjb2RvbjtcblxuICAgICAgICB0aGlzLmRyYXdXZWRnZShcbiAgICAgICAgICByMiArIDMsXG4gICAgICAgICAgcjMsXG4gICAgICAgICAgYTAgKyAwLjAyNSxcbiAgICAgICAgICBhMSAtIDAuMDI1LFxuICAgICAgICAgIGFhLmNvbG9yLFxuICAgICAgICAgIDAuOTUsXG4gICAgICAgICAgaXNIaW50ZWQgPyAweGZmZmZmZiA6IDB4MDQxZDI2LFxuICAgICAgICAgIGlzSGludGVkID8gNCA6IDIuNVxuICAgICAgICApO1xuXG4gICAgICAgIGNvbnN0IG1pZEEgPSAoYTAgKyBhMSkgLyAyO1xuICAgICAgICBjb25zdCBtaWRSID0gKHIyICsgcjMpIC8gMiArIDE7XG4gICAgICAgIGNvbnN0IGxibCA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAgICAgLnRleHQoTWF0aC5jb3MobWlkQSkgKiBtaWRSLCBNYXRoLnNpbihtaWRBKSAqIG1pZFIsIGAke2IzfTogJHthYS5jb2RlfWAsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogYCR7TWF0aC5tYXgoMTEsIE1hdGgucm91bmQociAqIDAuMDk1KSl9cHhgLFxuICAgICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICAgIHN0cm9rZTogJyMwNDFkMjYnLFxuICAgICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgICB0aGlzLmxhYmVsR3JvdXAuYWRkKGxibCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIElkbGUgZGVjb3JhdGl2ZSBvdXRlciByaW5nIHNob3dpbmcgYW1pbm8gYWNpZCByaW5nIG1hcmtpbmdzXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgICAgY29uc3QgYTAgPSBiYXNlT2Zmc2V0ICsgKGkgKiBNYXRoLlBJKSAvIDg7XG4gICAgICAgIGNvbnN0IGExID0gYTAgKyBNYXRoLlBJIC8gODtcbiAgICAgICAgY29uc3QgcUJhc2UgPSBSTkFfQkFTRVNbTWF0aC5mbG9vcihpIC8gNCldO1xuICAgICAgICBjb25zdCBzQmFzZSA9IFJOQV9CQVNFU1tpICUgNF07XG4gICAgICAgIGNvbnN0IHNhbXBsZUFBID0gbG9va3VwQ29kb24oYCR7cUJhc2V9JHtzQmFzZX1VYCk7XG4gICAgICAgIHRoaXMuZHJhd1dlZGdlKHIyICsgMiwgcjMsIGEwICsgMC4wMSwgYTEgLSAwLjAxLCBzYW1wbGVBQS5jb2xvciwgMC4zNSwgMHgwNTIwMmEsIDEuMik7XG4gICAgICB9XG4gICAgICAvLyBTdWJ0bGUgcmluZyBsYWJlbHMgYXQgY2FyZGluYWwgcG9pbnRzXG4gICAgICBjb25zdCByaW5nVGFnID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgICAgLnRleHQoMCwgLShyMiArIHIzKSAvIDIsICczcmQgQmFzZSBSaW5nJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGAke01hdGgubWF4KDEwLCBNYXRoLnJvdW5kKHIgKiAwLjA4KSl9cHhgLFxuICAgICAgICAgIGNvbG9yOiAnI2NmZmFmZScsXG4gICAgICAgICAgc3Ryb2tlOiAnIzA0MWQyNicsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLmxhYmVsR3JvdXAuYWRkKHJpbmdUYWcpO1xuICAgIH1cblxuICAgIC8vIENlbnRlciBIdWJcbiAgICB0aGlzLmdmeC5maWxsU3R5bGUoMHgwNzJkM2IsIDEpO1xuICAgIHRoaXMuZ2Z4LmZpbGxDaXJjbGUoMCwgMCwgaHViUik7XG4gICAgdGhpcy5nZngubGluZVN0eWxlKDMsIDB4MzhiZGY4LCAwLjkpO1xuICAgIHRoaXMuZ2Z4LnN0cm9rZUNpcmNsZSgwLCAwLCBodWJSKTtcblxuICAgIGlmICghdGhpcy5iMSkge1xuICAgICAgdGhpcy5jZW50ZXJDb2RvblRleHQuc2V0VGV4dCgnQ09ET04nKTtcbiAgICAgIHRoaXMuY2VudGVyU3ViVGV4dC5zZXRUZXh0KCdUYXAgMXN0Jyk7XG4gICAgfSBlbHNlIGlmICghdGhpcy5iMikge1xuICAgICAgdGhpcy5jZW50ZXJDb2RvblRleHQuc2V0VGV4dChgJHt0aGlzLmIxfV8gX2ApO1xuICAgICAgdGhpcy5jZW50ZXJTdWJUZXh0LnNldFRleHQoJ1RhcCAybmQnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgYW50aSA9IGdldEFudGljb2RvbihgJHt0aGlzLmIxfSR7dGhpcy5iMn1VYCkuc2xpY2UoMCwgMik7XG4gICAgICB0aGlzLmNlbnRlckNvZG9uVGV4dC5zZXRUZXh0KGAke3RoaXMuYjF9JHt0aGlzLmIyfV9gKTtcbiAgICAgIHRoaXMuY2VudGVyU3ViVGV4dC5zZXRUZXh0KGB0Uk5BOiR7YW50aX1fYCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgQW1pbm9BY2lkSW5mbywgRG5hQmFzZSwgUHJvdGVpblJlY2lwZSwgUm5hQmFzZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFJOQV9CQVNFUzogUm5hQmFzZVtdID0gWydVJywgJ0MnLCAnQScsICdHJ107XG5cbmV4cG9ydCBjb25zdCBCQVNFX0NPTE9SUzogUmVjb3JkPERuYUJhc2UgfCBSbmFCYXNlLCBudW1iZXI+ID0ge1xuICBBOiAweGZmYjcwMywgLy8gV2FybSBBbWJlclxuICBVOiAweGZmNTk2NCwgLy8gVmlicmFudCBDb3JhbFxuICBUOiAweGY0NzJiNiwgLy8gUm9zeSBQaW5rIChETkEgVGh5bWluZSlcbiAgQzogMHgwMGQyZmYsIC8vIEVsZWN0cmljIEN5YW5cbiAgRzogMHg1MmUwNjcsIC8vIEJpbyBMaW1lXG59O1xuXG5leHBvcnQgY29uc3QgQkFTRV9URVhUX0NPTE9SUzogUmVjb3JkPERuYUJhc2UgfCBSbmFCYXNlLCBzdHJpbmc+ID0ge1xuICBBOiAnIzNhMjIwMCcsXG4gIFU6ICcjZmZmZmZmJyxcbiAgVDogJyMzYjA4MjInLFxuICBDOiAnIzA0MmEzOCcsXG4gIEc6ICcjMDYyYzExJyxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFuc2NyaWJlQmFzZShkbmE6IERuYUJhc2UpOiBSbmFCYXNlIHtcbiAgc3dpdGNoIChkbmEpIHtcbiAgICBjYXNlICdBJzogcmV0dXJuICdVJztcbiAgICBjYXNlICdUJzogcmV0dXJuICdBJztcbiAgICBjYXNlICdDJzogcmV0dXJuICdHJztcbiAgICBjYXNlICdHJzogcmV0dXJuICdDJztcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gdHJhbnNjcmliZUNvZG9uKGRuYVRyaXBsZXQ6IHN0cmluZyk6IHN0cmluZyB7XG4gIHJldHVybiBkbmFUcmlwbGV0XG4gICAgLnNwbGl0KCcnKVxuICAgIC5tYXAoKGIpID0+IHRyYW5zY3JpYmVCYXNlKGIgYXMgRG5hQmFzZSkpXG4gICAgLmpvaW4oJycpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0QW50aWNvZG9uKHJuYUNvZG9uOiBzdHJpbmcpOiBzdHJpbmcge1xuICBjb25zdCBtYXA6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7IEE6ICdVJywgVTogJ0EnLCBDOiAnRycsIEc6ICdDJyB9O1xuICByZXR1cm4gcm5hQ29kb25cbiAgICAuc3BsaXQoJycpXG4gICAgLm1hcCgoYikgPT4gbWFwW2JdID8/ICc/JylcbiAgICAuam9pbignJyk7XG59XG5cbmNvbnN0IEFBX0RFRjogUmVjb3JkPHN0cmluZywgQW1pbm9BY2lkSW5mbz4gPSB7XG4gIE1ldDogeyBjb2RlOiAnTWV0JywgbmFtZTogJ01ldGhpb25pbmUgKFN0YXJ0KScsIGNvbG9yOiAweGZmYzQzZCwgaXNTdGFydDogdHJ1ZSB9LFxuICBQaGU6IHsgY29kZTogJ1BoZScsIG5hbWU6ICdQaGVueWxhbGFuaW5lJywgY29sb3I6IDB4ZmY3NThmIH0sXG4gIExldTogeyBjb2RlOiAnTGV1JywgbmFtZTogJ0xldWNpbmUnLCBjb2xvcjogMHhmYjg1MDAgfSxcbiAgSWxlOiB7IGNvZGU6ICdJbGUnLCBuYW1lOiAnSXNvbGV1Y2luZScsIGNvbG9yOiAweGY3N2YwMCB9LFxuICBWYWw6IHsgY29kZTogJ1ZhbCcsIG5hbWU6ICdWYWxpbmUnLCBjb2xvcjogMHg5MGJlNmQgfSxcbiAgU2VyOiB7IGNvZGU6ICdTZXInLCBuYW1lOiAnU2VyaW5lJywgY29sb3I6IDB4NGNjOWYwIH0sXG4gIFBybzogeyBjb2RlOiAnUHJvJywgbmFtZTogJ1Byb2xpbmUnLCBjb2xvcjogMHhiNTE3OWUgfSxcbiAgVGhyOiB7IGNvZGU6ICdUaHInLCBuYW1lOiAnVGhyZW9uaW5lJywgY29sb3I6IDB4NDNhYThiIH0sXG4gIEFsYTogeyBjb2RlOiAnQWxhJywgbmFtZTogJ0FsYW5pbmUnLCBjb2xvcjogMHgzOGJkZjggfSxcbiAgVHlyOiB7IGNvZGU6ICdUeXInLCBuYW1lOiAnVHlyb3NpbmUnLCBjb2xvcjogMHhlMDdhNWYgfSxcbiAgSGlzOiB7IGNvZGU6ICdIaXMnLCBuYW1lOiAnSGlzdGlkaW5lJywgY29sb3I6IDB4ODMzOGVjIH0sXG4gIEdsbjogeyBjb2RlOiAnR2xuJywgbmFtZTogJ0dsdXRhbWluZScsIGNvbG9yOiAweDNhODZmZiB9LFxuICBBc246IHsgY29kZTogJ0FzbicsIG5hbWU6ICdBc3BhcmFnaW5lJywgY29sb3I6IDB4MDZkNmEwIH0sXG4gIEx5czogeyBjb2RlOiAnTHlzJywgbmFtZTogJ0x5c2luZScsIGNvbG9yOiAweDcyMDliNyB9LFxuICBBc3A6IHsgY29kZTogJ0FzcCcsIG5hbWU6ICdBc3BhcnRpYyBBY2lkJywgY29sb3I6IDB4ZWY0NzZmIH0sXG4gIEdsdTogeyBjb2RlOiAnR2x1JywgbmFtZTogJ0dsdXRhbWljIEFjaWQnLCBjb2xvcjogMHhmMTViYjUgfSxcbiAgQ3lzOiB7IGNvZGU6ICdDeXMnLCBuYW1lOiAnQ3lzdGVpbmUnLCBjb2xvcjogMHhmZmU2NmQgfSxcbiAgVHJwOiB7IGNvZGU6ICdUcnAnLCBuYW1lOiAnVHJ5cHRvcGhhbicsIGNvbG9yOiAweGZmOWYxYyB9LFxuICBBcmc6IHsgY29kZTogJ0FyZycsIG5hbWU6ICdBcmdpbmluZScsIGNvbG9yOiAweDVlNjBjZSB9LFxuICBHbHk6IHsgY29kZTogJ0dseScsIG5hbWU6ICdHbHljaW5lJywgY29sb3I6IDB4ODBlZDk5IH0sXG4gIFNUT1A6IHsgY29kZTogJ1NUT1AnLCBuYW1lOiAnU3RvcCBDb2RvbicsIGNvbG9yOiAweGZmM2I1YywgaXNTdG9wOiB0cnVlIH0sXG59O1xuXG4vLyBDb21wbGV0ZSBzdGFuZGFyZCA2NC1jb2RvbiBnZW5ldGljIGNvZGUgdGFibGUgKDUnIC0+IDMnIG1STkEpXG5leHBvcnQgY29uc3QgQ09ET05fVEFCTEU6IFJlY29yZDxzdHJpbmcsIEFtaW5vQWNpZEluZm8+ID0ge1xuICAvLyBVLS1cbiAgVVVVOiBBQV9ERUYuUGhlLCBVVUM6IEFBX0RFRi5QaGUsIFVVQTogQUFfREVGLkxldSwgVVVHOiBBQV9ERUYuTGV1LFxuICBVQ1U6IEFBX0RFRi5TZXIsIFVDQzogQUFfREVGLlNlciwgVUNBOiBBQV9ERUYuU2VyLCBVQ0c6IEFBX0RFRi5TZXIsXG4gIFVBVTogQUFfREVGLlR5ciwgVUFDOiBBQV9ERUYuVHlyLCBVQUE6IEFBX0RFRi5TVE9QLCBVQUc6IEFBX0RFRi5TVE9QLFxuICBVR1U6IEFBX0RFRi5DeXMsIFVHQzogQUFfREVGLkN5cywgVUdBOiBBQV9ERUYuU1RPUCwgVUdHOiBBQV9ERUYuVHJwLFxuICAvLyBDLS1cbiAgQ1VVOiBBQV9ERUYuTGV1LCBDVUM6IEFBX0RFRi5MZXUsIENVQTogQUFfREVGLkxldSwgQ1VHOiBBQV9ERUYuTGV1LFxuICBDQ1U6IEFBX0RFRi5Qcm8sIENDQzogQUFfREVGLlBybywgQ0NBOiBBQV9ERUYuUHJvLCBDQ0c6IEFBX0RFRi5Qcm8sXG4gIENBVTogQUFfREVGLkhpcywgQ0FDOiBBQV9ERUYuSGlzLCBDQUE6IEFBX0RFRi5HbG4sIENBRzogQUFfREVGLkdsbixcbiAgQ0dVOiBBQV9ERUYuQXJnLCBDR0M6IEFBX0RFRi5BcmcsIENHQTogQUFfREVGLkFyZywgQ0dHOiBBQV9ERUYuQXJnLFxuICAvLyBBLS1cbiAgQVVVOiBBQV9ERUYuSWxlLCBBVUM6IEFBX0RFRi5JbGUsIEFVQTogQUFfREVGLklsZSwgQVVHOiBBQV9ERUYuTWV0LFxuICBBQ1U6IEFBX0RFRi5UaHIsIEFDQzogQUFfREVGLlRociwgQUNBOiBBQV9ERUYuVGhyLCBBQ0c6IEFBX0RFRi5UaHIsXG4gIEFBVTogQUFfREVGLkFzbiwgQUFDOiBBQV9ERUYuQXNuLCBBQUE6IEFBX0RFRi5MeXMsIEFBRzogQUFfREVGLkx5cyxcbiAgQUdVOiBBQV9ERUYuU2VyLCBBR0M6IEFBX0RFRi5TZXIsIEFHQTogQUFfREVGLkFyZywgQUdHOiBBQV9ERUYuQXJnLFxuICAvLyBHLS1cbiAgR1VVOiBBQV9ERUYuVmFsLCBHVUM6IEFBX0RFRi5WYWwsIEdVQTogQUFfREVGLlZhbCwgR1VHOiBBQV9ERUYuVmFsLFxuICBHQ1U6IEFBX0RFRi5BbGEsIEdDQzogQUFfREVGLkFsYSwgR0NBOiBBQV9ERUYuQWxhLCBHQ0c6IEFBX0RFRi5BbGEsXG4gIEdBVTogQUFfREVGLkFzcCwgR0FDOiBBQV9ERUYuQXNwLCBHQUE6IEFBX0RFRi5HbHUsIEdBRzogQUFfREVGLkdsdSxcbiAgR0dVOiBBQV9ERUYuR2x5LCBHR0M6IEFBX0RFRi5HbHksIEdHQTogQUFfREVGLkdseSwgR0dHOiBBQV9ERUYuR2x5LFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGxvb2t1cENvZG9uKGNvZG9uOiBzdHJpbmcpOiBBbWlub0FjaWRJbmZvIHtcbiAgcmV0dXJuIENPRE9OX1RBQkxFW2NvZG9uXSA/PyBBQV9ERUYuU1RPUDtcbn1cblxuLy8gQ3VyYXRlZCBzaGlmdCBvcmRlcnMgcHJvZ3Jlc3NpbmcgZnJvbSBjbGVhbiBpbnRybyBob3Jtb25lcyB0byBydXNoLWhvdXIgbXV0YW50cyAmIGNvbGxhZ2VuIGNoYWluc1xuZXhwb3J0IGNvbnN0IFNISUZUX1JFQ0lQRVM6IFByb3RlaW5SZWNpcGVbXVtdID0gW1xuICAvLyBTaGlmdCAxOiBJbnRybyBCaW8tS2l0Y2hlbiAoMyBjb2RvbnMgLT4gNCBjb2RvbnM6IFN0YXJ0ICsgMS0yIEFBICsgU3RvcClcbiAgW1xuICAgIHtcbiAgICAgIGlkOiAnaW5zdWxpbi1taW5pJyxcbiAgICAgIG5hbWU6ICdJbnN1bGluLUEnLFxuICAgICAgc3VidGl0bGU6ICdCbG9vZCBTdWdhciBIb3Jtb25lJyxcbiAgICAgIGRuYUNvZG9uczogWydUQUMnLCAnQ0dBJywgJ0FUVCddLCAvLyBBVUcgKE1ldCkgLSBHQ1UgKEFsYSkgLSBVQUEgKFNUT1ApXG4gICAgICByZXdhcmRBdHA6IDQ1LFxuICAgICAgcmV3YXJkU2NvcmU6IDIwMCxcbiAgICAgIHRpbWVMaW1pdDogNzUsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2tlcmF0aW4tY3VybCcsXG4gICAgICBuYW1lOiAnS2VyYXRpbiBTdHJhbmQnLFxuICAgICAgc3VidGl0bGU6ICdIYWlyICYgTmFpbCBGaWJlcicsXG4gICAgICBkbmFDb2RvbnM6IFsnVEFDJywgJ0FDQScsICdDQ0cnLCAnQVRDJ10sIC8vIEFVRyAoTWV0KSAtIFVHVSAoQ3lzKSAtIEdHQyAoR2x5KSAtIFVBRyAoU1RPUClcbiAgICAgIHJld2FyZEF0cDogNTUsXG4gICAgICByZXdhcmRTY29yZTogMjYwLFxuICAgICAgdGltZUxpbWl0OiA4MCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnb3h5dG9jaW4tcnVzaCcsXG4gICAgICBuYW1lOiAnT3h5dG9jaW4nLFxuICAgICAgc3VidGl0bGU6ICdCb25kaW5nIFBlcHRpZGUnLFxuICAgICAgZG5hQ29kb25zOiBbJ1RBQycsICdBVEEnLCAnR0dBJywgJ0FDVCddLCAvLyBBVUcgKE1ldCkgLSBVQVUgKFR5cikgLSBDQ1UgKFBybykgLSBVR0EgKFNUT1ApXG4gICAgICByZXdhcmRBdHA6IDY1LFxuICAgICAgcmV3YXJkU2NvcmU6IDMwMCxcbiAgICAgIHRpbWVMaW1pdDogODAsXG4gICAgfSxcbiAgXSxcbiAgLy8gU2hpZnQgMjogQnVzeSBDZWxsdWxhciBMdW5jaCAoNC01IGNvZG9ucywgaW50cm9kdWNlcyBUaGVybWFsIFNwaWtlcyAmIG1STkEgSmFtcylcbiAgW1xuICAgIHtcbiAgICAgIGlkOiAnaGVtb2dsb2Jpbi1iZXRhJyxcbiAgICAgIG5hbWU6ICdIZW1vZ2xvYmluLVx1MDNCMicsXG4gICAgICBzdWJ0aXRsZTogJ094eWdlbiBDYXJyaWVyJyxcbiAgICAgIGRuYUNvZG9uczogWydUQUMnLCAnQ0FDJywgJ0dUQScsICdUR0EnLCAnQVRUJ10sIC8vIEFVRyAtIEdVRyAoVmFsKSAtIENBVSAoSGlzKSAtIEFDVSAoVGhyKSAtIFVBQVxuICAgICAgcmV3YXJkQXRwOiA3NSxcbiAgICAgIHJld2FyZFNjb3JlOiAzNjAsXG4gICAgICB0aW1lTGltaXQ6IDg1LFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdhbXlsYXNlLWNoZWYnLFxuICAgICAgbmFtZTogJ0FteWxhc2UnLFxuICAgICAgc3VidGl0bGU6ICdTdGFyY2ggRW56eW1lJyxcbiAgICAgIGRuYUNvZG9uczogWydUQUMnLCAnVFRUJywgJ0NHRycsICdBR0MnLCAnQVRDJ10sIC8vIEFVRyAtIEFBQSAoTHlzKSAtIEdDQyAoQWxhKSAtIFVDRyAoU2VyKSAtIFVBR1xuICAgICAgcmV3YXJkQXRwOiA4MCxcbiAgICAgIHJld2FyZFNjb3JlOiAzOTAsXG4gICAgICB0aW1lTGltaXQ6IDg1LFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICd2aXAtYWRyZW5hbGluZScsXG4gICAgICBuYW1lOiAnVklQIERvcGFtaW5lLUUnLFxuICAgICAgc3VidGl0bGU6ICdcdTI2MDUgVklQIFJVU0ggT1JERVInLFxuICAgICAgZG5hQ29kb25zOiBbJ1RBQycsICdHQ1QnLCAnVFRBJywgJ0NDRycsICdBQ1QnXSwgLy8gQVVHIC0gQ0dBIChBcmcpIC0gQUFVIChBc24pIC0gR0dDIChHbHkpIC0gVUdBXG4gICAgICByZXdhcmRBdHA6IDExMCxcbiAgICAgIHJld2FyZFNjb3JlOiA1MjAsXG4gICAgICB0aW1lTGltaXQ6IDc1LFxuICAgICAgaXNWaXA6IHRydWUsXG4gICAgfSxcbiAgXSxcbiAgLy8gU2hpZnQgMzogRW5kLW9mLVNoaWZ0IFJ1c2ggKE11dGFudCBtUk5BLCBHaWFudCBDb2xsYWdlbiwgSGlnaC1TdGFrZXMgVklQKVxuICBbXG4gICAge1xuICAgICAgaWQ6ICdtdXRhbnQtbGFjdGFzZScsXG4gICAgICBuYW1lOiAnTGFjdGFzZSAoTXV0YW50KScsXG4gICAgICBzdWJ0aXRsZTogJ1x1MjZBMCBDb3JydXB0ZWQgbVJOQSEnLFxuICAgICAgZG5hQ29kb25zOiBbJ1RBQycsICdDVEMnLCAnR0dDJywgJ1RUVCcsICdBVFQnXSwgLy8gQVVHIC0gR0FHIChHbHUpIC0gQ0NHIChQcm8pIC0gQUFBIChMeXMpIC0gVUFBXG4gICAgICByZXdhcmRBdHA6IDk1LFxuICAgICAgcmV3YXJkU2NvcmU6IDQ2MCxcbiAgICAgIHRpbWVMaW1pdDogODUsXG4gICAgICBtdXRhbnRJbmRleDogMixcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnZ2lhbnQtY29sbGFnZW4nLFxuICAgICAgbmFtZTogJ0NvbGxhZ2VuIFRyaXBsZS1YJyxcbiAgICAgIHN1YnRpdGxlOiAnR2lhbnQgU3RydWN0dXJhbCBDaGFpbicsXG4gICAgICBkbmFDb2RvbnM6IFsnVEFDJywgJ0NDQScsICdHR0EnLCAnQ0NHJywgJ0dHQScsICdBQ1QnXSwgLy8gQVVHIC0gR0dVIChHbHkpIC0gQ0NVIChQcm8pIC0gR0dDIChHbHkpIC0gQ0NVIChQcm8pIC0gVUdBXG4gICAgICByZXdhcmRBdHA6IDEyMCxcbiAgICAgIHJld2FyZFNjb3JlOiA2MDAsXG4gICAgICB0aW1lTGltaXQ6IDk1LFxuICAgICAgaXNDb2xsYWdlbjogdHJ1ZSxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAndmlwLWFudGlib2R5JyxcbiAgICAgIG5hbWU6ICdWSVAgQW50aWJvZHktSWdHJyxcbiAgICAgIHN1YnRpdGxlOiAnXHUyNjA1IFZJUCArIE1VVEFOVCBTVVJHRScsXG4gICAgICBkbmFDb2RvbnM6IFsnVEFDJywgJ0FDQScsICdHQ0EnLCAnQ1RHJywgJ0FUVCddLCAvLyBBVUcgLSBVR1UgKEN5cykgLSBDR1UgKEFyZykgLSBHQUMgKEFzcCkgLSBVQUFcbiAgICAgIHJld2FyZEF0cDogMTQwLFxuICAgICAgcmV3YXJkU2NvcmU6IDcwMCxcbiAgICAgIHRpbWVMaW1pdDogODAsXG4gICAgICBpc1ZpcDogdHJ1ZSxcbiAgICAgIG11dGFudEluZGV4OiAxLFxuICAgIH0sXG4gIF0sXG5dO1xuXG5jb25zdCBQUk9DRURVUkFMX0ROQV9QT09MID0gW1xuICAnQ0dBJywgJ0FDQScsICdDQ0cnLCAnR0dBJywgJ0NBQycsICdHVEEnLCAnVEdBJywgJ1RUVCcsICdBR0MnLCAnR0NUJywgJ1RUQScsICdDVEMnLCAnQ1RHJywgJ0FUQScsICdBQ0MnLFxuXTtcbmNvbnN0IFNUT1BfRE5BX1BPT0wgPSBbJ0FUVCcsICdBVEMnLCAnQUNUJ107XG5jb25zdCBFTkRMRVNTX05BTUVTID0gW1xuICBbJ0luc3VsaW4tUHJvJywgJ1ZJUCBIb3Jtb25lIEJhdGNoJ10sXG4gIFsnSGVtb2dsb2Jpbi1cdTAzQjEnLCAnSGlnaC1GbG93IE8yIENhcnJpZXInXSxcbiAgWydDb2xsYWdlbi1NYXgnLCAnR2lhbnQgSGVsaXggQ2hhaW4nXSxcbiAgWydDYXRhbGFzZS1aJywgJ1Blcm94aWRlIEJ1c3RlciddLFxuICBbJ015b3Npbi1Nb3RvcicsICdNdXNjbGUgRmliZXIgRW5naW5lJ10sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UmVjaXBlc0ZvclNoaWZ0KHNoaWZ0OiBudW1iZXIpOiBQcm90ZWluUmVjaXBlW10ge1xuICBpZiAoc2hpZnQgPD0gU0hJRlRfUkVDSVBFUy5sZW5ndGgpIHtcbiAgICByZXR1cm4gU0hJRlRfUkVDSVBFU1tzaGlmdCAtIDFdLm1hcCgocikgPT4gKHsgLi4uciwgZG5hQ29kb25zOiBbLi4uci5kbmFDb2RvbnNdIH0pKTtcbiAgfVxuICAvLyBQcm9jZWR1cmFsIFNoaWZ0IDQrXG4gIGNvbnN0IGNvdW50ID0gMyArIE1hdGgubWluKDIsIE1hdGguZmxvb3IoKHNoaWZ0IC0gMykgLyAyKSk7XG4gIGNvbnN0IGxpc3Q6IFByb3RlaW5SZWNpcGVbXSA9IFtdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICBjb25zdCBbbmFtZSwgc3VidGl0bGVdID0gRU5ETEVTU19OQU1FU1soc2hpZnQgKyBpKSAlIEVORExFU1NfTkFNRVMubGVuZ3RoXTtcbiAgICBjb25zdCBib2R5TGVuID0gaSA9PT0gMSA/IDQgOiAzO1xuICAgIGNvbnN0IGNvZG9ucyA9IFsnVEFDJ107XG4gICAgZm9yIChsZXQgayA9IDA7IGsgPCBib2R5TGVuOyBrKyspIHtcbiAgICAgIGNvZG9ucy5wdXNoKFBST0NFRFVSQUxfRE5BX1BPT0xbKHNoaWZ0ICogNyArIGkgKiAzICsgayAqIDUpICUgUFJPQ0VEVVJBTF9ETkFfUE9PTC5sZW5ndGhdKTtcbiAgICB9XG4gICAgY29kb25zLnB1c2goU1RPUF9ETkFfUE9PTFsoc2hpZnQgKyBpKSAlIFNUT1BfRE5BX1BPT0wubGVuZ3RoXSk7XG4gICAgY29uc3QgaXNWaXAgPSBpID09PSBjb3VudCAtIDE7XG4gICAgY29uc3QgaXNNdXRhbnQgPSBpID09PSAwIHx8IGlzVmlwO1xuICAgIGxpc3QucHVzaCh7XG4gICAgICBpZDogYHNoaWZ0LSR7c2hpZnR9LSR7aX1gLFxuICAgICAgbmFtZTogaXNWaXAgPyBgVklQICR7bmFtZX1gIDogbmFtZSxcbiAgICAgIHN1YnRpdGxlOiBpc1ZpcCA/ICdcdTI2MDUgVklQIFJVU0ggT1JERVInIDogc3VidGl0bGUsXG4gICAgICBkbmFDb2RvbnM6IGNvZG9ucyxcbiAgICAgIHJld2FyZEF0cDogOTAgKyBzaGlmdCAqIDE1ICsgKGlzVmlwID8gMzUgOiAwKSxcbiAgICAgIHJld2FyZFNjb3JlOiA0NTAgKyBzaGlmdCAqIDgwICsgKGlzVmlwID8gMjAwIDogMCksXG4gICAgICB0aW1lTGltaXQ6IE1hdGgubWF4KDYwLCA4OCAtIHNoaWZ0ICogMyksXG4gICAgICBpc1ZpcCxcbiAgICAgIGlzQ29sbGFnZW46IGJvZHlMZW4gPj0gNCxcbiAgICAgIG11dGFudEluZGV4OiBpc011dGFudCA/IDEgKyAoaSAlIE1hdGgubWF4KDEsIGJvZHlMZW4gLSAxKSkgOiB1bmRlZmluZWQsXG4gICAgfSk7XG4gIH1cbiAgcmV0dXJuIGxpc3Q7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBCdWJibGVTcGVjIHtcbiAgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBzcGVlZDogbnVtYmVyO1xuICB3b2JibGVQaGFzZTogbnVtYmVyO1xuICBiYXNlWDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgVGl0bGVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2hlZiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjb3VudGVyITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRybmEhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdGl0bGVHcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYnViYmxlczogQnViYmxlU3BlY1tdID0gW107XG4gIHByaXZhdGUgc3RhcnRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGl0bGVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5idWJibGVzID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuXG4gICAgLy8gTGl2ZSBhbmltYXRlZCBiaW8ta2l0Y2hlbiBiYWNrZHJvcFxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIsICdjeXRvcGxhc21fYmcnKTtcblxuICAgIC8vIEZsb2F0aW5nIGN5dG9wbGFzbSBidWJibGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjsgaSsrKSB7XG4gICAgICBjb25zdCBieCA9IFBoYXNlci5NYXRoLkJldHdlZW4oNDAsIE1hdGgubWF4KDgwLCB3aWR0aCAtIDQwKSk7XG4gICAgICBjb25zdCBieSA9IFBoYXNlci5NYXRoLkJldHdlZW4oNDAsIE1hdGgubWF4KDgwLCBoZWlnaHQgLSA0MCkpO1xuICAgICAgY29uc3QgcmFkaXVzID0gUGhhc2VyLk1hdGguQmV0d2Vlbig2LCAxOCk7XG4gICAgICBjb25zdCBhcmMgPSB0aGlzLmFkZC5jaXJjbGUoYngsIGJ5LCByYWRpdXMsIDB4NjdlOGY5LCBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4wOCwgMC4yMikpO1xuICAgICAgYXJjLnNldFN0cm9rZVN0eWxlKDEuNSwgMHhhNWYzZmMsIDAuMzUpO1xuICAgICAgdGhpcy5idWJibGVzLnB1c2goe1xuICAgICAgICBnZng6IGFyYyxcbiAgICAgICAgc3BlZWQ6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxNCwgMzQpLFxuICAgICAgICB3b2JibGVQaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKSxcbiAgICAgICAgYmFzZVg6IGJ4LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gSGVybyBzcHJpdGVzIGRlY29yYXRpbmcgdGhlIGxpdmUga2l0Y2hlbiBmbG9vclxuICAgIHRoaXMuY291bnRlciA9IHRoaXMuYWRkLmltYWdlKHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjc4LCAncmlib3NvbWVfY291bnRlcicpO1xuICAgIHRoaXMuY2hlZiA9IHRoaXMuYWRkLmltYWdlKHdpZHRoICogMC4yNCwgaGVpZ2h0ICogMC43NiwgJ2NoZWZfcmlib3NvbWUnKTtcbiAgICB0aGlzLnRybmEgPSB0aGlzLmFkZC5pbWFnZSh3aWR0aCAqIDAuNzYsIGhlaWdodCAqIDAuNjgsICd0cm5hX2NhcnJpZXInKTtcblxuICAgIC8vIFVJIG92ZXJsYXkgY29udGFpbmVyIGluLWNhbnZhc1xuICAgIHRoaXMudGl0bGVHcm91cCA9IHRoaXMuYWRkLmNvbnRhaW5lcih3aWR0aCAvIDIsIGhlaWdodCAvIDIpO1xuICAgIHRoaXMuYnVpbGRUaXRsZVVJKCk7XG5cbiAgICB0aGlzLmxheW91dFNjZW5lKHdpZHRoLCBoZWlnaHQpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5zdGFydFNoaWZ0KCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4gdGhpcy5zdGFydFNoaWZ0KCkpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY29yZSA9IDA7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5saXZlcyA9IDM7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlVUkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZUdyb3VwLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3QgY29tcGFjdCA9IGhlaWdodCA8IDQ2MCB8fCB3aWR0aCA8IDcwMDtcblxuICAgIC8vIEJhY2tpbmcgcGFuZWwgKGRpZWdldGljIHRyYW5zbHVjZW50IGJpby1nbGFzcyBjYXJkLCBjb21wYWN0ICYgY2xlYW4pXG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4od2lkdGggLSAzNiwgY29tcGFjdCA/IDU4MCA6IDY4MCk7XG4gICAgY29uc3QgcGFuZWxIID0gTWF0aC5taW4oaGVpZ2h0IC0gMjgsIGNvbXBhY3QgPyAzMTAgOiAzOTApO1xuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHgwNjIzMmUsIDAuODQpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdCgtcGFuZWxXIC8gMiwgLXBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAyNCk7XG4gICAgcGFuZWwubGluZVN0eWxlKDMuNSwgMHgyMmQzZWUsIDAuODUpO1xuICAgIHBhbmVsLnN0cm9rZVJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyLCAtcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDI0KTtcbiAgICB0aGlzLnRpdGxlR3JvdXAuYWRkKHBhbmVsKTtcblxuICAgIC8vIFRpdGxlIEJhbm5lclxuICAgIGNvbnN0IHRpdGxlU2l6ZSA9IGNvbXBhY3QgPyAzMiA6IDQ2O1xuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC1wYW5lbEggLyAyICsgKGNvbXBhY3QgPyAzNiA6IDUwKSwgJ1JJQk9TT01FIENPRE9OIEtJVENIRU4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYCR7dGl0bGVTaXplfXB4YCxcbiAgICAgICAgY29sb3I6ICcjZmZlNjZkJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MWQyNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdWJ0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCB0aXRsZS55ICsgKGNvbXBhY3QgPyAyOCA6IDM4KSwgJ1RyYW5zY3JpYmUgRE5BICBcdTIwMjIgIFRyYW5zbGF0ZSBvbiBSaWJvc29tZSAgXHUyMDIyICBGb2xkIFZpdGFsIFByb3RlaW5zIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGAke2NvbXBhY3QgPyAxMyA6IDE2fXB4YCxcbiAgICAgICAgY29sb3I6ICcjYTVmM2ZjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnRpdGxlR3JvdXAuYWRkKFt0aXRsZSwgc3VidGl0bGVdKTtcblxuICAgIC8vIDMtU3RlcCBWaXN1YWwgSG93LVRvLVBsYXkgU3RyaXBcbiAgICBjb25zdCBzdGVwcyA9IFtcbiAgICAgIHsgbnVtOiAnMScsIHRpdGxlOiAnVFJBTlNDUklCRScsIGRlc2M6ICdETkEgXHUyMTkyIG1STkFcXG4oQVx1MjE5MlUsIFRcdTIxOTJBLCBDXHUyMTk0RyknLCBjb2xvcjogMHhmZmI3MDMgfSxcbiAgICAgIHsgbnVtOiAnMicsIHRpdGxlOiAnQ09ET04gV0hFRUwnLCBkZXNjOiAnU3RhcnQgYXQgQVVHXFxuU3VtbW9uIHRSTkEgQmVhZHMnLCBjb2xvcjogMHgwMGQyZmYgfSxcbiAgICAgIHsgbnVtOiAnMycsIHRpdGxlOiAnUkVMRUFTRSEnLCBkZXNjOiAnU3RvcCBhdCBVQUEvVUFHL1VHQVxcblNoaXAgRm9sZGVkIFByb3RlaW4nLCBjb2xvcjogMHg1MmUwNjcgfSxcbiAgICBdO1xuXG4gICAgY29uc3Qgc3RlcFcgPSAocGFuZWxXIC0gNTYpIC8gMztcbiAgICBjb25zdCBzdGVwSCA9IGNvbXBhY3QgPyA4NCA6IDEwNDtcbiAgICBjb25zdCBzdGVwWSA9IGNvbXBhY3QgPyAtMTAgOiAtODtcblxuICAgIHN0ZXBzLmZvckVhY2goKHN0LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHN4ID0gLXBhbmVsVyAvIDIgKyAyOCArIHN0ZXBXICogaWR4ICsgc3RlcFcgLyAyO1xuICAgICAgY29uc3QgYm94ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGJveC5maWxsU3R5bGUoMHgwYjM1NDUsIDAuOTIpO1xuICAgICAgYm94LmZpbGxSb3VuZGVkUmVjdChzeCAtIHN0ZXBXIC8gMiArIDQsIHN0ZXBZIC0gc3RlcEggLyAyLCBzdGVwVyAtIDgsIHN0ZXBILCAxNCk7XG4gICAgICBib3gubGluZVN0eWxlKDIuNSwgc3QuY29sb3IsIDAuOSk7XG4gICAgICBib3guc3Ryb2tlUm91bmRlZFJlY3Qoc3ggLSBzdGVwVyAvIDIgKyA0LCBzdGVwWSAtIHN0ZXBIIC8gMiwgc3RlcFcgLSA4LCBzdGVwSCwgMTQpO1xuXG4gICAgICBjb25zdCBiYWRnZSA9IHRoaXMuYWRkLmNpcmNsZShzeCAtIHN0ZXBXIC8gMiArIDI0LCBzdGVwWSAtIHN0ZXBIIC8gMiArIDIyLCAxMywgc3QuY29sb3IpO1xuICAgICAgY29uc3QgYmFkZ2VOdW0gPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChiYWRnZS54LCBiYWRnZS55LCBzdC5udW0sIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzA0MjAyOScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3Qgc3RIZWFkID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoc3ggKyAxMCwgc3RlcFkgLSBzdGVwSCAvIDIgKyAyMiwgc3QudGl0bGUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogYCR7Y29tcGFjdCA/IDE0IDogMTZ9cHhgLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3Qgc3REZXNjID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoc3gsIHN0ZXBZICsgMTQsIHN0LmRlc2MsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBgJHtjb21wYWN0ID8gMTEgOiAxM31weGAsXG4gICAgICAgICAgY29sb3I6ICcjZDhmOGZmJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgdGhpcy50aXRsZUdyb3VwLmFkZChbYm94LCBiYWRnZSwgYmFkZ2VOdW0sIHN0SGVhZCwgc3REZXNjXSk7XG4gICAgfSk7XG5cbiAgICAvLyBIaWdoIFNjb3JlIGJhZGdlIGlmIGF2YWlsYWJsZVxuICAgIGNvbnN0IHNhdmUgPSB0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZURhdGEnKSBhcyBTYXZlRGF0YSB8IHVuZGVmaW5lZDtcbiAgICBjb25zdCBiZXN0U2NvcmUgPSBzYXZlPy5oaWdoU2NvcmUgPz8gMDtcbiAgICBjb25zdCBiZXN0U2hpZnQgPSBzYXZlPy5iZXN0U2hpZnQgPz8gMTtcbiAgICBjb25zdCByZWNvcmRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICBzdGVwWSArIHN0ZXBIIC8gMiArIChjb21wYWN0ID8gMTYgOiAyMiksXG4gICAgICAgIGJlc3RTY29yZSA+IDBcbiAgICAgICAgICA/IGBCZXN0IFNjb3JlOiAke2Jlc3RTY29yZX0gICBcdTIwMjIgICBIaWdoZXN0IFNoaWZ0OiAke2Jlc3RTaGlmdH1gXG4gICAgICAgICAgOiAnVGFwIG9yIENsaWNrIENvbnRyb2xzICBcdTIwMjIgIE9wdGlvbmFsIEEgLyBVIC8gQyAvIEcgS2V5cycsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBgJHtjb21wYWN0ID8gMTEgOiAxM31weGAsXG4gICAgICAgICAgY29sb3I6ICcjZmRlNjhhJyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudGl0bGVHcm91cC5hZGQocmVjb3JkVGV4dCk7XG5cbiAgICAvLyBCaWcgVGFjdGlsZSBTVEFSVCBTSElGVCBCdXR0b25cbiAgICBjb25zdCBidG5XID0gY29tcGFjdCA/IDIyMCA6IDI2MDtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDUyIDogNjI7XG4gICAgY29uc3QgYnRuWSA9IHBhbmVsSCAvIDIgLSAoY29tcGFjdCA/IDQyIDogNTIpO1xuXG4gICAgY29uc3QgYnRuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIGJ0blkpO1xuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3QnRuID0gKGhvdmVyOiBib29sZWFuLCBkb3duOiBib29sZWFuKSA9PiB7XG4gICAgICBidG5CZy5jbGVhcigpO1xuICAgICAgYnRuQmcuZmlsbFN0eWxlKDB4MDQxZDI2LCAwLjgpO1xuICAgICAgYnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyICsgNSwgYnRuVywgYnRuSCwgMTgpO1xuICAgICAgYnRuQmcuZmlsbFN0eWxlKGRvd24gPyAweDM0Yzc1OSA6IGhvdmVyID8gMHg2ZWU3N2YgOiAweDUyZTA2NywgMSk7XG4gICAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIgKyAoZG93biA/IDMgOiAwKSwgYnRuVywgYnRuSCwgMTgpO1xuICAgICAgYnRuQmcubGluZVN0eWxlKDMuNSwgMHhmZmZmZmYsIDAuOTUpO1xuICAgICAgYnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIgKyAoZG93biA/IDMgOiAwKSwgYnRuVywgYnRuSCwgMTgpO1xuICAgIH07XG4gICAgZHJhd0J0bihmYWxzZSwgZmFsc2UpO1xuXG4gICAgY29uc3QgYnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NUQVJUIFNISUZUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGAke2NvbXBhY3QgPyAyNCA6IDI4fXB4YCxcbiAgICAgICAgY29sb3I6ICcjMDQyYTE1JyxcbiAgICAgICAgc3Ryb2tlOiAnI2VhZmZmMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5IaXQgPSB0aGlzLmFkZC56b25lKDAsIDAsIGJ0blcsIGJ0bkgpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBidG5IaXQub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gZHJhd0J0bih0cnVlLCBmYWxzZSkpO1xuICAgIGJ0bkhpdC5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdCdG4oZmFsc2UsIGZhbHNlKSk7XG4gICAgYnRuSGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGRyYXdCdG4odHJ1ZSwgdHJ1ZSk7XG4gICAgICB0aGlzLnN0YXJ0U2hpZnQoKTtcbiAgICB9KTtcblxuICAgIGJ0bkNvbnRhaW5lci5hZGQoW2J0bkJnLCBidG5MYWJlbCwgYnRuSGl0XSk7XG4gICAgdGhpcy50aXRsZUdyb3VwLmFkZChidG5Db250YWluZXIpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIENvdmVyLXNjYWxlIGJhY2tncm91bmRcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICBjb25zdCBzcHJpdGVTY2FsZSA9IE1hdGgubWluKHcgLyAxMjgwLCBoIC8gNzIwKTtcbiAgICB0aGlzLmNvdW50ZXIuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuODIpLnNldFNjYWxlKE1hdGgubWF4KDAuMzIsIHNwcml0ZVNjYWxlICogMC41OCkpO1xuICAgIHRoaXMuY2hlZi5zZXRQb3NpdGlvbih3ICogMC4xNCwgaCAqIDAuNzgpLnNldFNjYWxlKE1hdGgubWF4KDAuMjgsIHNwcml0ZVNjYWxlICogMC40OCkpO1xuICAgIHRoaXMudHJuYS5zZXRQb3NpdGlvbih3ICogMC44NywgaCAqIDAuNzQpLnNldFNjYWxlKE1hdGgubWF4KDAuMjgsIHNwcml0ZVNjYWxlICogMC41NikpO1xuXG4gICAgdGhpcy50aXRsZUdyb3VwLnNldFBvc2l0aW9uKHcgLyAyLCBoICogMC40Nyk7XG4gICAgdGhpcy5idWlsZFRpdGxlVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRTaGlmdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFydGluZykgcmV0dXJuO1xuICAgIHRoaXMuc3RhcnRpbmcgPSB0cnVlO1xuICAgIGF1ZGlvTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X29yZGVyX2JlbGwnLCAwLjcpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0tpdGNoZW5TY2VuZScpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBkZWx0YSAvIDEwMDA7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJ1YmJsZXMpIHtcbiAgICAgIGIuZ2Z4LnkgLT0gYi5zcGVlZCAqIGR0O1xuICAgICAgYi5nZngueCA9IGIuYmFzZVggKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjQgKyBiLndvYmJsZVBoYXNlKSAqIDEwO1xuICAgICAgaWYgKGIuZ2Z4LnkgPCAtMjQpIHtcbiAgICAgICAgYi5nZngueSA9IGggKyAyNDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5jaGVmKSB7XG4gICAgICB0aGlzLmNoZWYueSA9IGggKiAwLjc4ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy4wKSAqIDY7XG4gICAgfVxuICAgIGlmICh0aGlzLnRybmEpIHtcbiAgICAgIHRoaXMudHJuYS55ID0gaCAqIDAuNzQgKyBNYXRoLmNvcyh0aGlzLmVsYXBzZWQgKiAyLjQpICogODtcbiAgICAgIHRoaXMudHJuYS5yb3RhdGlvbiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuOCkgKiAwLjA4O1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUNFbkIsTUFBTSxjQUFjO0FBRWIsTUFBTSxlQUF5QjtBQUFBLElBQ3BDLGVBQWU7QUFBQSxJQUNmLFdBQVc7QUFBQSxJQUNYLFdBQVc7QUFBQSxJQUNYLGVBQWU7QUFBQSxFQUNqQjtBQUVBLE1BQU0sY0FBYyxvQkFBSSxJQUFvQjtBQUU1QyxXQUFTLGtCQUFxQixLQUFhLFVBQWdCO0FBQ3pELFFBQUk7QUFDRixZQUFNLE1BQU0sT0FBTyxhQUFhLFFBQVEsR0FBRztBQUMzQyxVQUFJLElBQUssUUFBTyxLQUFLLE1BQU0sR0FBRztBQUFBLElBQ2hDLFFBQVE7QUFDTixZQUFNLE1BQU0sWUFBWSxJQUFJLEdBQUc7QUFDL0IsVUFBSSxLQUFLO0FBQ1AsWUFBSTtBQUNGLGlCQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsUUFDdkIsUUFBUTtBQUNOLGlCQUFPO0FBQUEsUUFDVDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7QUFFQSxXQUFTLG1CQUFtQixLQUFhLE9BQXNCO0FBQzdELFVBQU0sTUFBTSxLQUFLLFVBQVUsS0FBSztBQUNoQyxnQkFBWSxJQUFJLEtBQUssR0FBRztBQUN4QixRQUFJO0FBQ0YsYUFBTyxhQUFhLFFBQVEsS0FBSyxHQUFHO0FBQUEsSUFDdEMsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBRUEsaUJBQXNCLGVBQWtDO0FBQ3RELFFBQUk7QUFDRixZQUFNLFVBQVUsT0FBTyxZQUFZO0FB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QUFLLE9BQU87QUFBQSxJQUFLLEtBQUssT0FBTztBQUFBLElBQUssS0FBSyxPQUFPO0FBQUEsSUFBTSxLQUFLLE9BQU87QUFBQTtBQUFBLElBRWhFLEtBQUssT0FBTztBQUFBLElBQUssS0FBSyxPQUFPO0FBQUEsSUFBSyxLQUFLLE9BQU87QUFBQSxJQUFLLEtBQUssT0FBTztBQUFBLElBQy9ELEtBQUssT0FBTztBQUFBLElBQUssS0FBSyxPQUFPO0FBQUEsSUFBSyxLQUFLLE9BQU87QUFBQSxJQUFLLEtBQUssT0FBTztBQUFBLElBQy9ELEtBQUssT0FBTztBQUFBLElBQUssS0FBSyxPQUFPO0FBQUEsSUFBSyxLQUFLLE9BQU87QUFBQSxJQUFLLEtBQUssT0FBTztBQUFBLElBQy9ELEtBQUssT0FBTztBQUFBLElBQUssS0FBSyxPQUFPO0FBQUEsSUFBSyxLQUFLLE9BQU87QUFBQSxJQUFLLEtBQUssT0FBTztBQUFBO0FBQUEsSUFFL0QsS0FBSyxPQUFPO0FBQUEsSUFBSyxLQUFLLE9BQU87QUFBQSxJQUFLLEtBQUssT0FBTztBQUFBLElBQUssS0FBSyxPQUFPO0FBQUEsSUFDL0QsS0FBSyxPQUFPO0FBQUEsSUFBSyxLQUFLLE9BQU87QUFBQSxJQUFLLEtBQUssT0FBTztBQUFBLElBQUssS0FBSyxPQUFPO0FBQUEsSUFDL0QsS0FBSyxPQUFPO0FBQUEsSUFBSyxLQUFLLE9BQU87QUFBQSxJQUFLLEtBQUssT0FBTztBQUFBLElBQUssS0FBSyxPQUFPO0FBQUEsSUFDL0QsS0FBSyxPQUFPO0FBQUEsSUFBSyxLQUFLLE9BQU87QUFBQSxJQUFLLEtBQUssT0FBTztBQUFBLElBQUssS0FBSyxPQUFPO0FBQUE7QUFBQSxJQUUvRCxLQUFLLE9BQU87QUFBQSxJQUFLLEtBQUssT0FBTztBQUFBLElBQUssS0FBSyxPQUFPO0FBQUEsSUFBSyxLQUFLLE9BQU87QUFBQSxJQUMvRCxLQUFLLE9BQU87QUFBQSxJQUFLLEtBQUssT0FBTztBQUFBLElBQUssS0FBSyxPQUFPO0FBQUEsSUFBSyxLQUFLLE9BQU87QUFBQSxJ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SyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixrQkFBUSxlQUFlLEVBQUU7QUFBQSxRQUMzQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQSxRQUFRO0FBQ04sV0FBSyxLQUFLLE1BQU07QUFBQSxJQUNsQjtBQUFBLElBQ0EsU0FBUztBQUNQLFdBQUssS0FBSyxLQUFLO0FBQUEsSUFDakI7QUFBQSxFQUNGO0FBRUEsU0FBTyxPQUFPO0FBRWQsTUFBTSxTQUF1QztBQUFBLElBQzNDLE1BQU0sZUFBQUMsUUFBTztBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQ3pCLE9BQU8sT0FBTztBQUFBLE1BQ2QsUUFBUSxPQUFPO0FBQUEsSUFDakI7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0EsT0FBTztBQUFBLE1BQ0wsaUJBQWlCO0FBQUEsSUFDbkI7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLFlBQVksWUFBWTtBQUFBLEVBQzdDO0FBRUEsTUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHbkMsT0FBSyxPQUFPLEtBQUssZUFBQUEsUUFBTyxLQUFLLE9BQU8sT0FBTyxNQUFNO0FBQy9DLFVBQU0sU0FBUyxLQUFLO0FBQ3BCLFFBQUksUUFBUTtBQUNWLGFBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsVUFBRSxlQUFlO0FBQUEsTUFDbkIsQ0FBQztBQUNELGFBQU8saUJBQWlCLHdCQUF3QixNQUFNO0FBQ3BELFlBQUksS0FBSyxVQUFVO0FBQ2pCLGVBQUssTUFBTSxRQUFRO0FBQUEsUUFDckI7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRixDQUFDOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
