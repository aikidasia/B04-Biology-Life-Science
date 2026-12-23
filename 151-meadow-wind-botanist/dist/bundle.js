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

  // ../tmp/pf-build-phaser-shim-SamJc1/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-SamJc1/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/MeadowScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_URLS = {
    launch: "assets/audio/sfx_launch.wav",
    attach: "assets/audio/sfx_attach.wav",
    wind: "assets/audio/sfx_wind.wav",
    splash: "assets/audio/sfx_splash.wav",
    critter: "assets/audio/sfx_critter.wav",
    bloom: "assets/audio/sfx_bloom.wav",
    fail: "assets/audio/sfx_fail.wav",
    rain: "assets/audio/sfx_rain.wav"
  };
  var MeadowAudio = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgm = null;
    unlocked = false;
    muted = false;
    loadingStarted = false;
    setMuted(muted) {
      this.muted = muted;
      if (this.bgm) {
        this.bgm.muted = muted;
        if (!muted && this.unlocked && this.bgm.paused) {
          this.bgm.play().catch(() => {
          });
        }
      }
    }
    isMuted() {
      return this.muted;
    }
    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
        }
        if (this.bgm && !this.muted && this.bgm.paused) {
          this.bgm.play().catch(() => {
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
        }
      } catch {
        this.ctx = null;
      }
      if (!this.bgm) {
        this.bgm = new Audio("assets/audio/meadow_theme.mp3");
        this.bgm.loop = true;
        this.bgm.volume = 0.28;
        this.bgm.muted = this.muted;
      }
      if (!this.muted) {
        this.bgm.play().catch(() => {
        });
      }
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        this.preloadSfx();
      }
    }
    preloadSfx() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      Object.keys(SFX_URLS).forEach((name) => {
        fetch(SFX_URLS[name]).then((res) => res.ok ? res.arrayBuffer() : Promise.reject()).then((buf) => ctx.decodeAudioData(buf)).then((decoded) => {
          this.buffers.set(name, decoded);
        }).catch(() => {
        });
      });
    }
    play(name, volume = 0.6) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      const buf = this.buffers.get(name);
      if (!buf) return;
      try {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const gain = this.ctx.createGain();
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start();
      } catch {
      }
    }
  };

  // src/levels.ts
  var TRAIT_CATALOG = [
    {
      id: "parachute",
      name: "Parachute",
      hint: "Floats on thermals",
      description: "Feathery dandelion plume lifts high on warm thermals, but rain weighs it down.",
      icon: "assets/sprites/trait_parachute.png",
      unlockStage: 0
    },
    {
      id: "samara",
      name: "Samara Wing",
      hint: "Steady low glide",
      description: "Spinning maple blades glide smoothly past gusts, but overgrown briars snag low flyers.",
      icon: "assets/sprites/trait_samara.png",
      unlockStage: 0
    },
    {
      id: "coconut",
      name: "Coconut Husk",
      hint: "Rides rivers",
      description: "Waterproof buoyant husk floats across bubbling streams and ignores rainstorms.",
      icon: "assets/sprites/trait_coconut.png",
      unlockStage: 1
    },
    {
      id: "burr",
      name: "Hooked Burr",
      hint: "Clings to critters",
      description: "Tiny hooks hitchhike on passing foxes, rabbits, and deer right past briars and shade.",
      icon: "assets/sprites/trait_burr.png",
      unlockStage: 2
    },
    {
      id: "shell",
      name: "Nut Shell",
      hint: "Resists gales & birds",
      description: "Sturdy walnut coat shields pods from hungry birds and anchors against autumn gales.",
      icon: "assets/sprites/trait_shell.png",
      unlockStage: 3
    }
  ];
  var STAGES = [
    {
      index: 0,
      name: "1. Sunlit Hillside",
      subtitle: "Catch breezes & thermals past the parent oak shade",
      worldWidth: 1900,
      groundY: 590,
      botanistX: 266,
      botanistY: 432,
      shadeEndX: 465,
      baseWind: 42,
      clearings: [
        { id: "s1_c1", x: 860, y: 590, width: 175, label: "Clover Glade" },
        { id: "s1_c2", x: 1470, y: 590, width: 185, label: "High Sun Meadow" }
      ],
      thermals: [
        { x: 640, width: 130, bottomY: 585, topY: 160, lift: 290 },
        { x: 1120, width: 140, bottomY: 585, topY: 140, lift: 310 }
      ],
      rivers: [],
      critters: [
        { kind: "rabbit", minX: 540, maxX: 980, y: 590, speed: 68, startX: 650 }
      ],
      briars: [],
      rainClouds: [],
      birds: [],
      canopyBranches: [],
      rewardSprout: true,
      rewardCompanion: "rabbit",
      tip: "Drag from the botanist to aim! Use Parachute on thermals or Samara to glide past the shaded oak."
    },
    {
      index: 1,
      name: "2. Bubbling Brook",
      subtitle: "Float coconut husks on currents & dodge passing rain",
      worldWidth: 2050,
      groundY: 590,
      botanistX: 266,
      botanistY: 432,
      shadeEndX: 455,
      baseWind: 35,
      clearings: [
        { id: "s2_c1", x: 1225, y: 590, width: 170, label: "Riverbank Glade" },
        { id: "s2_c2", x: 1715, y: 590, width: 180, label: "Fern Hollow" }
      ],
      thermals: [
        { x: 1365, width: 125, bottomY: 585, topY: 165, lift: 295 }
      ],
      rivers: [
        { x: 620, width: 510, surfaceY: 596, flowSpeed: 135, rapid: false }
      ],
      critters: [],
      briars: [],
      rainClouds: [
        { minX: 780, maxX: 1520, y: 155, speed: 58, width: 185 }
      ],
      birds: [],
      canopyBranches: [],
      rewardCompanion: "fox",
      tip: "Waterproof Coconut Husks ride the stream to Riverbank! Time your Parachute or Samara around the raincloud."
    },
    {
      index: 2,
      name: "3. Briar Critter Trail",
      subtitle: "Hitchhike on woodland critters past thorny thickets",
      worldWidth: 2150,
      groundY: 590,
      botanistX: 266,
      botanistY: 432,
      shadeEndX: 455,
      baseWind: 30,
      clearings: [
        { id: "s3_c1", x: 1120, y: 590, width: 170, label: "Foxglove Patch" },
        { id: "s3_c2", x: 1760, y: 590, width: 185, label: "Dandelion Knoll" }
      ],
      thermals: [
        { x: 1350, width: 130, bottomY: 585, topY: 160, lift: 315 }
      ],
      rivers: [],
      critters: [
        { kind: "rabbit", minX: 480, maxX: 1200, y: 590, speed: 78, startX: 600 },
        { kind: "fox", minX: 980, maxX: 1840, y: 590, speed: 94, startX: 1260 }
      ],
      briars: [
        { x: 770, y: 590, width: 165, height: 110 },
        { x: 1495, y: 590, width: 170, height: 115 }
      ],
      rainClouds: [],
      birds: [],
      canopyBranches: [],
      rewardSprout: true,
      tip: "Attach a Hooked Burr and drop it onto a passing rabbit or fox to hitchhike right past thorny briars!"
    },
    {
      index: 3,
      name: "4. Autumn Gale Ridge",
      subtitle: "Weather sudden gusts, hungry jays & shifting canopy",
      worldWidth: 2220,
      groundY: 590,
      botanistX: 266,
      botanistY: 432,
      shadeEndX: 455,
      baseWind: 45,
      hasGales: true,
      clearings: [
        { id: "s4_c1", x: 1090, y: 590, width: 175, label: "Golden Clearing" },
        { id: "s4_c2", x: 1820, y: 590, width: 185, label: "Breeze Terrace" }
      ],
      thermals: [
        { x: 740, width: 135, bottomY: 585, topY: 150, lift: 310 },
        { x: 1410, width: 135, bottomY: 585, topY: 150, lift: 320 }
      ],
      rivers: [],
      critters: [
        { kind: "fox", minX: 520, maxX: 1220, y: 590, speed: 88, startX: 700 }
      ],
      briars: [
        { x: 1290, y: 590, width: 155, height: 108 }
      ],
      rainClouds: [],
      birds: [
        { homeX: 1150, homeY: 265, patrolRadius: 180, speed: 115 },
        { homeX: 1620, homeY: 245, patrolRadius: 170, speed: 122 }
      ],
      canopyBranches: [
        { x: 1820, y: 470, closedX: 1820, openX: 2040, periodSec: 7, phase: 0 }
      ],
      rewardCompanion: "deer",
      tip: "Pair Nut Shell with Parachute or Samara to resist sudden autumn gales and bounce off hungry jays!"
    },
    {
      index: 4,
      name: "5. Misty Coastline",
      subtitle: "Master wind, rapids, fog & wildlife to bloom the island",
      worldWidth: 2420,
      groundY: 590,
      botanistX: 266,
      botanistY: 432,
      shadeEndX: 455,
      baseWind: 50,
      hasGales: true,
      hasFog: true,
      fogStartX: 1320,
      clearings: [
        { id: "s5_c1", x: 1160, y: 590, width: 165, label: "Rapids Landing" },
        { id: "s5_c2", x: 1675, y: 590, width: 165, label: "Misty Glade" },
        { id: "s5_c3", x: 2140, y: 590, width: 185, label: "Sunlit Overlook" }
      ],
      thermals: [
        { x: 1330, width: 135, bottomY: 585, topY: 145, lift: 325 },
        { x: 1860, width: 135, bottomY: 585, topY: 145, lift: 325 }
      ],
      rivers: [
        { x: 580, width: 495, surfaceY: 596, flowSpeed: 175, rapid: true }
      ],
      critters: [
        { kind: "deer", minX: 1120, maxX: 2220, y: 590, speed: 84, startX: 1420 }
      ],
      briars: [
        { x: 1485, y: 590, width: 155, height: 110 }
      ],
      rainClouds: [
        { minX: 980, maxX: 1780, y: 150, speed: 62, width: 185 }
      ],
      birds: [
        { homeX: 1720, homeY: 250, patrolRadius: 190, speed: 125 }
      ],
      canopyBranches: [
        { x: 2140, y: 465, closedX: 2140, openX: 2370, periodSec: 7.5, phase: 1.2 }
      ],
      tip: "Combine traits across your slots! Ride swollen rapids with Coconut Husk, or hitchhike on the spotted deer."
    }
  ];

  // src/platform.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedStage: 0,
    completedStages: [],
    totalBlooms: 0,
    ancientSprouts: 0,
    companions: [],
    crownUnlocked: false,
    muted: false
  };
  var SAVE_KEY = "meadow_botanist_save_v1";
  var memFallback = /* @__PURE__ */ new Map();
  function readFallback(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      const raw = memFallback.get(key);
      return raw ? JSON.parse(raw) : null;
    }
  }
  function writeFallback(key, value) {
    const str = JSON.stringify(value);
    try {
      window.localStorage.setItem(key, str);
    } catch {
      memFallback.set(key, str);
    }
  }
  async function loadSaveData() {
    let raw = null;
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        raw = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } else {
        raw = readFallback(SAVE_KEY);
      }
    } catch {
      raw = readFallback(SAVE_KEY);
    }
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, completedStages: [], companions: [] };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      unlockedStage: Number.isFinite(obj.unlockedStage) ? Math.max(0, Math.min(4, Number(obj.unlockedStage))) : 0,
      completedStages: Array.isArray(obj.completedStages) ? obj.completedStages.filter((n) => Number.isFinite(n)) : [],
      totalBlooms: Number.isFinite(obj.totalBlooms) ? Math.max(0, Number(obj.totalBlooms)) : 0,
      ancientSprouts: Number.isFinite(obj.ancientSprouts) ? Math.max(0, Math.min(2, Number(obj.ancientSprouts))) : 0,
      companions: Array.isArray(obj.companions) ? obj.companions.filter(
        (c) => c === "fox" || c === "rabbit" || c === "deer"
      ) : [],
      crownUnlocked: Boolean(obj.crownUnlocked),
      muted: Boolean(obj.muted)
    };
  }
  function persistSaveData(data) {
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(SAVE_KEY, data).catch(() => {
      });
    } else {
      writeFallback(SAVE_KEY, data);
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), { intervalMs: 12e3 });
    }
    return () => {
    };
  }

  // src/ui.ts
  var MeadowUI = class {
    titleOverlay;
    hudTop;
    workshopTray;
    toastBanner;
    modalOverlay;
    modalContent;
    hudStageName;
    hudBlooms;
    hudSprouts;
    hudWeather;
    hudWindLabel;
    btnAudio;
    btnLaunch;
    slotList;
    traitCards;
    toastTimer = null;
    callbacks;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudTop = document.getElementById("hud-top");
      this.workshopTray = document.getElementById("workshop-tray");
      this.toastBanner = document.getElementById("toast-banner");
      this.modalOverlay = document.getElementById("modal-overlay");
      this.modalContent = document.getElementById("modal-content");
      this.hudStageName = document.getElementById("hud-stage-name");
      this.hudBlooms = document.getElementById("hud-blooms");
      this.hudSprouts = document.getElementById("hud-sprouts");
      this.hudWeather = document.getElementById("hud-weather");
      this.hudWindLabel = document.getElementById("hud-wind-label");
      this.btnAudio = document.getElementById("btn-audio");
      this.btnLaunch = document.getElementById("btn-launch");
      this.slotList = document.getElementById("slot-list");
      this.traitCards = document.getElementById("trait-cards");
      this.bindStaticButtons();
    }
    bindStaticButtons() {
      const startBtn = document.getElementById("btn-start");
      if (startBtn) {
        startBtn.disabled = false;
        startBtn.textContent = "Start Planting";
      }
      const startHandler = (e) => {
        e.stopPropagation();
        this.hideTitle();
        this.callbacks.onStartGame();
      };
      startBtn?.addEventListener("click", startHandler);
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.hideTitle();
          this.callbacks.onStartGame();
        }
      });
      document.getElementById("btn-launch")?.addEventListener("click", () => {
        this.callbacks.onLaunchSeed();
      });
      document.getElementById("btn-reset-seed")?.addEventListener("click", () => {
        this.callbacks.onResetSeed();
      });
      document.getElementById("btn-scout")?.addEventListener("click", () => {
        this.callbacks.onScoutMeadow();
      });
      document.getElementById("btn-stages")?.addEventListener("click", () => {
        this.openStageSelect();
      });
      this.btnAudio.addEventListener("click", () => {
        this.callbacks.onToggleAudio();
      });
    }
    latestSave = null;
    latestStageIndex = 0;
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudTop.style.display = "none";
      this.workshopTray.style.display = "none";
      this.hideModal();
    }
    hideTitle() {
      this.titleOverlay.classList.add("hidden");
      this.hudTop.style.display = "flex";
      this.workshopTray.style.display = "flex";
    }
    isTitleVisible() {
      return !this.titleOverlay.classList.contains("hidden");
    }
    isModalVisible() {
      return !this.modalOverlay.classList.contains("hidden");
    }
    hideModal() {
      this.modalOverlay.classList.add("hidden");
    }
    setMutedLabel(muted) {
      this.btnAudio.textContent = muted ? "Sound Off" : "Sound On";
    }
    setLaunchEnabled(enabled) {
      this.btnLaunch.textContent = enabled ? "Release Seed" : "In Flight...";
      this.btnLaunch.disabled = !enabled;
      this.btnLaunch.style.opacity = enabled ? "1" : "0.7";
    }
    updateHud(stage, bloomsFound, slots, attachedTraits, save) {
      this.latestSave = save;
      this.latestStageIndex = stage.index;
      this.hudStageName.textContent = stage.name;
      this.hudBlooms.textContent = `Blooms ${bloomsFound}/${stage.clearings.length}`;
      this.hudSprouts.textContent = `Slots: ${slots}`;
      this.renderSlots(slots, attachedTraits);
      this.renderTraitCards(stage.index, attachedTraits, save);
    }
    updateWeather(text, isGale) {
      this.hudWindLabel.textContent = text;
      this.hudWeather.classList.toggle("gale", isGale);
    }
    showToast(message, warn = false, durationMs = 2400) {
      this.toastBanner.textContent = message;
      this.toastBanner.classList.toggle("warn", warn);
      this.toastBanner.classList.add("visible");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("visible");
        this.toastTimer = null;
      }, durationMs);
    }
    renderSlots(slots, attached) {
      this.slotList.innerHTML = "";
      for (let i = 0; i < slots; i++) {
        const traitId = attached[i];
        const slotEl = document.createElement("div");
        slotEl.className = "seed-slot" + (traitId ? " filled" : "");
        slotEl.title = traitId ? "Click to remove trait" : "Drop or click a trait to attach";
        if (traitId) {
          const meta = TRAIT_CATALOG.find((t) => t.id === traitId);
          if (meta) {
            const img = document.createElement("img");
            img.src = meta.icon;
            img.alt = meta.name;
            slotEl.appendChild(img);
          }
          slotEl.addEventListener("click", () => this.callbacks.onRemoveSlot(i));
        } else {
          const plus = document.createElement("span");
          plus.className = "slot-plus";
          plus.textContent = "+";
          slotEl.appendChild(plus);
        }
        slotEl.addEventListener("dragover", (e) => {
          e.preventDefault();
          slotEl.classList.add("drag-over");
        });
        slotEl.addEventListener("dragleave", () => {
          slotEl.classList.remove("drag-over");
        });
        slotEl.addEventListener("drop", (e) => {
          e.preventDefault();
          slotEl.classList.remove("drag-over");
          const dropped = e.dataTransfer?.getData("text/plain");
          if (dropped) {
            this.callbacks.onAttachTrait(dropped);
          }
        });
        this.slotList.appendChild(slotEl);
      }
    }
    renderTraitCards(stageIndex, attached, save) {
      const maxStageReached = Math.max(stageIndex, save.unlockedStage);
      this.traitCards.innerHTML = "";
      for (const trait of TRAIT_CATALOG) {
        const unlocked = maxStageReached >= trait.unlockStage;
        const isAttached = attached.includes(trait.id);
        const card = document.createElement("button");
        card.type = "button";
        card.className = "trait-card" + (isAttached ? " active" : "") + (!unlocked ? " locked" : "");
        card.title = unlocked ? trait.description : `Unlocks in Stage ${trait.unlockStage + 1}`;
        card.draggable = unlocked;
        const img = document.createElement("img");
        img.src = trait.icon;
        img.alt = trait.name;
        card.appendChild(img);
        const meta = document.createElement("div");
        meta.className = "trait-meta";
        const nameEl = document.createElement("span");
        nameEl.className = "trait-name";
        nameEl.textContent = trait.name;
        const hintEl = document.createElement("span");
        hintEl.className = "trait-hint";
        hintEl.textContent = unlocked ? trait.hint : `Stage ${trait.unlockStage + 1}`;
        meta.appendChild(nameEl);
        meta.appendChild(hintEl);
        card.appendChild(meta);
        if (unlocked) {
          card.addEventListener("click", () => this.callbacks.onAttachTrait(trait.id));
          card.addEventListener("dragstart", (e) => {
            e.dataTransfer?.setData("text/plain", trait.id);
          });
        }
        this.traitCards.appendChild(card);
      }
    }
    openStageSelect() {
      const save = this.latestSave;
      const unlocked = save ? save.unlockedStage : 0;
      const completed = new Set(save ? save.completedStages : []);
      let gridHtml = '<div class="stage-grid">';
      for (const s of STAGES) {
        const isUnlocked = s.index <= unlocked || completed.has(s.index);
        const isDone = completed.has(s.index);
        const isCurrent = s.index === this.latestStageIndex;
        gridHtml += `
        <button class="btn-botanical stage-btn ${isCurrent ? "current" : ""}" data-stage="${s.index}" ${!isUnlocked ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ""}>
          <strong>${s.name}</strong>
          <span style="font-size:11px;color:#5d4a34;">${isDone ? "Golden Blooms!" : isUnlocked ? "Open" : "Locked"}</span>
        </button>
      `;
      }
      gridHtml += "</div>";
      this.modalContent.innerHTML = `
      <h2 class="modal-title">Island Meadow Map</h2>
      <p class="modal-body">Choose a sunlit meadow clearing to colonize with your custom seed pods.</p>
      ${gridHtml}
      <button class="btn-botanical" id="btn-close-modal">Close</button>
    `;
      this.modalContent.querySelectorAll("[data-stage]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.stage);
          this.hideModal();
          this.callbacks.onSelectStage(idx);
        });
      });
      this.modalContent.querySelector("#btn-close-modal")?.addEventListener("click", () => {
        this.hideModal();
      });
      this.modalOverlay.classList.remove("hidden");
    }
    showStageComplete(stage, isFinalVictory, slots) {
      const rewards = [`Golden Blooms (${stage.clearings.length}/${stage.clearings.length})`];
      if (stage.rewardSprout) {
        rewards.push(`Ancient Sprout! (${slots} Design Slots)`);
      }
      if (stage.rewardCompanion) {
        const nameMap = { rabbit: "Meadow Rabbit", fox: "Woodland Fox", deer: "Spotted Fawn" };
        rewards.push(`Companion: ${nameMap[stage.rewardCompanion]}`);
      }
      if (isFinalVictory) {
        rewards.push("Wildflower Crown Unlocked!");
        rewards.push("Grand Canopy Blooms!");
        rewards.push("Seasonal Critter Feast!");
      }
      const rewardHtml = rewards.map((r) => `<span class="reward-chip">${r}</span>`).join("");
      const nextIdx = stage.index + 1;
      const hasNext = nextIdx < STAGES.length;
      this.modalContent.innerHTML = `
      <h2 class="modal-title">${isFinalVictory ? "Island Meadow Conquered!" : `${stage.name} Colonized!`}</h2>
      <p class="modal-body">
        ${isFinalVictory ? "Grand canopy blooms shimmer across the hillside! The botanist wears the Wildflower Crown as woodland critters gather for a festive seasonal feast." : "Every sunlit clearing is bursting with golden blooms! Your dispersed seeds escaped the shade and took root."}
      </p>
      <div class="reward-row">${rewardHtml}</div>
      <div class="title-actions">
        ${hasNext ? `<button class="btn-botanical btn-primary" id="btn-next-stage">Next Meadow</button>` : `<button class="btn-botanical btn-gold" id="btn-play-again">Celebrate in Meadow</button>`}
        <button class="btn-botanical" id="btn-map-modal">Meadow Map</button>
      </div>
    `;
      this.modalContent.querySelector("#btn-next-stage")?.addEventListener("click", () => {
        this.hideModal();
        this.callbacks.onSelectStage(nextIdx);
      });
      this.modalContent.querySelector("#btn-play-again")?.addEventListener("click", () => {
        this.hideModal();
      });
      this.modalContent.querySelector("#btn-map-modal")?.addEventListener("click", () => {
        this.openStageSelect();
      });
      this.modalOverlay.classList.remove("hidden");
    }
  };

  // src/scenes/MeadowScene.ts
  var ANIM_KEYS = [
    "botanist_idle",
    "botanist_toss",
    "botanist_cheer",
    "fox_trot",
    "rabbit_hop",
    "deer_walk",
    "bird_fly"
  ];
  var MeadowScene = class extends import_phaser.default.Scene {
    ui;
    audio = new MeadowAudio();
    save = { ...DEFAULT_SAVE, completedStages: [], companions: [] };
    unsubscribeAutoSave = null;
    stageIndex = 0;
    stage = STAGES[0];
    colonizedIds = /* @__PURE__ */ new Set();
    attachedTraits = ["parachute"];
    // World layers & visuals
    bgSky;
    bgHillsFar;
    bgHillsMid;
    groundTile;
    worldContainer;
    fxGraphics;
    aimGraphics;
    fogGraphics;
    botanist;
    crownSprite = null;
    botanistBusy = false;
    critters = [];
    birds = [];
    rainClouds = [];
    branches = [];
    clearingBlooms = /* @__PURE__ */ new Map();
    companionsContainer;
    feastContainer;
    seed = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      traits: [],
      inWater: false,
      hitchCritter: null,
      soakedTimer: 0,
      age: 0,
      container: null,
      spinAngle: 0
    };
    // Aim & camera state
    aimAngleDeg = 38;
    aimPower = 0.72;
    isDraggingAim = false;
    isPanningCamera = false;
    panStartX = 0;
    panCamStartX = 0;
    scouting = false;
    scoutTimer = 0;
    // Weather & time state
    elapsedSec = 0;
    currentWind = 40;
    isGaleActive = false;
    puffs = [];
    lastEvent = "ready";
    screenState = "title";
    paused = false;
    gamepadLaunchLatch = false;
    animMeta = /* @__PURE__ */ new Map();
    resizeHandler = null;
    constructor() {
      super({ key: "MeadowScene" });
    }
    preload() {
      this.load.image("meadow_sky", "assets/backgrounds/meadow_sky.png");
      this.load.image("meadow_hills_far", "assets/backgrounds/meadow_hills_far.png");
      this.load.image("meadow_hills_mid", "assets/backgrounds/meadow_hills_mid.png");
      this.load.image("ground_soil", "assets/backgrounds/ground_soil.png");
      this.load.image("parent_tree", "assets/sprites/parent_tree.png");
      this.load.image("seed_core", "assets/sprites/seed_core.png");
      this.load.image("trait_parachute", "assets/sprites/trait_parachute.png");
      this.load.image("trait_samara", "assets/sprites/trait_samara.png");
      this.load.image("trait_coconut", "assets/sprites/trait_coconut.png");
      this.load.image("trait_burr", "assets/sprites/trait_burr.png");
      this.load.image("trait_shell", "assets/sprites/trait_shell.png");
      this.load.image("golden_bloom", "assets/sprites/golden_bloom.png");
      this.load.image("briar_thicket", "assets/sprites/briar_thicket.png");
      this.load.image("rain_cloud", "assets/sprites/rain_cloud.png");
      this.load.image("canopy_branch", "assets/sprites/canopy_branch.png");
      this.load.image("flower_crown", "assets/sprites/flower_crown.png");
      this.load.image("botanist_idle_fallback", "assets/botanist_idle.png");
      this.load.image("fox_idle_fallback", "assets/fox_idle.png");
      this.load.image("rabbit_idle_fallback", "assets/rabbit_idle.png");
      this.load.image("deer_idle_fallback", "assets/deer_idle.png");
      this.load.image("bird_idle_fallback", "assets/bird_idle.png");
      for (const key of ANIM_KEYS) {
        this.load.pack(`${key}_pack`, `assets/${key}/pack.json`);
      }
    }
    create() {
      this.screenState = "title";
      this.paused = false;
      this.botanistBusy = false;
      this.scouting = false;
      this.isDraggingAim = false;
      this.isPanningCamera = false;
      this.panStartX = 0;
      this.panCamStartX = 0;
      this.elapsedSec = 0;
      this.animMeta.clear();
      for (const key of ANIM_KEYS) {
        const json = this.cache.json.get(`${key}__anims`);
        if (json) {
          this.animMeta.set(key, json);
        }
      }
      this.bgSky = this.add.tileSprite(0, 0, 2600, 1024, "meadow_sky").setOrigin(0.5, 0.5).setScrollFactor(0, 0);
      this.bgHillsFar = this.add.tileSprite(0, 598, 2600, 720, "meadow_hills_far").setOrigin(0.5, 1).setScrollFactor(0, 1);
      this.bgHillsMid = this.add.tileSprite(0, 608, 2600, 680, "meadow_hills_mid").setOrigin(0.5, 1).setScrollFactor(0, 1);
      this.worldContainer = this.add.container(0, 0);
      this.groundTile = this.add.tileSprite(0, 590, 2600, 280, "ground_soil").setOrigin(0, 0);
      this.fxGraphics = this.add.graphics();
      this.aimGraphics = this.add.graphics();
      this.fogGraphics = this.add.graphics();
      this.companionsContainer = this.add.container(0, 0);
      this.feastContainer = this.add.container(0, 0);
      this.bgSky.setDepth(0);
      this.bgHillsFar.setDepth(1);
      this.bgHillsMid.setDepth(2);
      this.groundTile.setDepth(3);
      this.worldContainer.setDepth(5);
      this.companionsContainer.setDepth(7);
      this.feastContainer.setDepth(8);
      this.fxGraphics.setDepth(12);
      this.aimGraphics.setDepth(14);
      this.fogGraphics.setDepth(16);
      this.puffs = [];
      for (let i = 0; i < 28; i++) {
        this.puffs.push({
          x: Math.random() * 2400,
          y: 80 + Math.random() * 480,
          vx: 14 + Math.random() * 22,
          vy: -5 + Math.random() * 10,
          size: 2.5 + Math.random() * 3.5,
          alpha: 0.45 + Math.random() * 0.4,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.ui = new MeadowUI({
        onStartGame: () => {
          this.audio.unlock();
          this.screenState = "playing";
          this.ui.showToast(this.stage.tip, false, 3600);
          this.syncWindowHandle();
        },
        onAttachTrait: (trait) => {
          this.audio.unlock();
          this.attachTrait(trait);
        },
        onRemoveSlot: (slotIdx) => {
          this.audio.unlock();
          this.removeSlot(slotIdx);
        },
        onLaunchSeed: () => {
          this.audio.unlock();
          this.launchSeed();
        },
        onResetSeed: () => {
          this.audio.unlock();
          this.resetActiveSeed("Fresh seed pod ready!");
        },
        onScoutMeadow: () => {
          this.audio.unlock();
          this.startScoutPan();
        },
        onSelectStage: (idx) => {
          this.audio.unlock();
          this.loadStage(idx);
        },
        onToggleAudio: () => {
          this.audio.unlock();
          const nextMuted = !this.audio.isMuted();
          this.audio.setMuted(nextMuted);
          this.save.muted = nextMuted;
          this.ui.setMutedLabel(nextMuted);
          persistSaveData(this.save);
        }
      });
      this.setupInputs();
      this.loadStage(0);
      this.updateCameraLayout();
      this.resizeHandler = () => this.updateCameraLayout();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = null;
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
      });
      loadSaveData().then((loaded) => {
        this.save = loaded;
        this.audio.setMuted(this.save.muted);
        this.ui.setMutedLabel(this.save.muted);
        this.refreshCompanionsAndCrown();
        this.refreshHud();
        this.unsubscribeAutoSave = registerAutoSave(() => this.save);
      });
      this.registerWindowHandle();
    }
    getAvailableSlots() {
      return Math.min(3, 1 + this.save.ancientSprouts);
    }
    playSpriteAnim(sprite, key, ignoreIfPlaying = true) {
      const meta = this.animMeta.get(key);
      const ox = meta?.origin?.[0] ?? 0.5;
      const oy = meta?.origin?.[1] ?? 0.96;
      sprite.setOrigin(ox, oy);
      sprite.setScale(1);
      if (this.anims.exists(key)) {
        sprite.play(key, ignoreIfPlaying);
      }
    }
    loadStage(index) {
      this.stageIndex = import_phaser.default.Math.Clamp(index, 0, STAGES.length - 1);
      this.stage = STAGES[this.stageIndex];
      this.colonizedIds.clear();
      this.clearActiveSeed();
      this.scouting = false;
      this.worldContainer.removeAll(true);
      this.critters = [];
      this.birds = [];
      this.rainClouds = [];
      this.branches = [];
      this.clearingBlooms.clear();
      const s = this.stage;
      this.groundTile.setPosition(0, s.groundY).setSize(s.worldWidth + 200, 320);
      const tree = this.add.image(s.botanistX - 60, s.groundY + 18, "parent_tree").setOrigin(0.5, 1).setScale(0.76);
      this.worldContainer.add(tree);
      const botTex = this.textures.exists("botanist_idle__f000") ? "botanist_idle__f000" : "botanist_idle_fallback";
      this.botanist = this.add.sprite(s.botanistX, s.botanistY, botTex);
      this.playSpriteAnim(this.botanist, "botanist_idle", false);
      this.worldContainer.add(this.botanist);
      this.crownSprite = this.add.image(s.botanistX, s.botanistY - 94, "flower_crown").setScale(0.18).setVisible(this.save.crownUnlocked);
      this.worldContainer.add(this.crownSprite);
      for (const c of s.clearings) {
        const label = this.add.text(c.x, c.y + 24, c.label, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "14px",
          color: "#fff9e6",
          stroke: "#3a2b1c",
          strokeThickness: 4
        }).setOrigin(0.5, 0);
        this.worldContainer.add(label);
      }
      const shadeLabel = this.add.text(s.shadeEndX - 115, s.groundY + 24, "Parent Tree Shade", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#dce8d5",
        stroke: "#253322",
        strokeThickness: 3
      }).setOrigin(0.5, 0);
      this.worldContainer.add(shadeLabel);
      for (const b of s.briars) {
        const briar = this.add.image(b.x, b.y + 8, "briar_thicket").setOrigin(0.5, 1).setDisplaySize(b.width + 20, b.height + 16);
        this.worldContainer.add(briar);
      }
      for (const cCfg of s.critters) {
        const animKey = cCfg.kind === "rabbit" ? "rabbit_hop" : cCfg.kind === "fox" ? "fox_trot" : "deer_walk";
        const fallback = `${cCfg.kind}_idle_fallback`;
        const texKey = this.textures.exists(`${animKey}__f000`) ? `${animKey}__f000` : fallback;
        const sp = this.add.sprite(cCfg.startX, cCfg.y + 4, texKey);
        this.playSpriteAnim(sp, animKey, false);
        const onScreenH = cCfg.kind === "rabbit" ? 54 : cCfg.kind === "fox" ? 68 : 96;
        const meta = this.animMeta.get(animKey);
        const cycleSec = meta?.cycleSeconds ?? 0.6;
        const stride = meta?.strideHeights ?? 1;
        const rate = import_phaser.default.Math.Clamp(cCfg.speed * cycleSec / (stride * onScreenH), 0.6, 2);
        sp.anims.timeScale = rate;
        this.worldContainer.add(sp);
        this.critters.push({
          kind: cCfg.kind,
          sprite: sp,
          minX: cCfg.minX,
          maxX: cCfg.maxX,
          y: cCfg.y,
          speed: cCfg.speed,
          dir: 1,
          animKey,
          onScreenHeight: onScreenH
        });
      }
      for (const rc of s.rainClouds) {
        const cloud = this.add.image((rc.minX + rc.maxX) * 0.5, rc.y, "rain_cloud").setOrigin(0.5, 0.5).setDisplaySize(rc.width + 45, 125);
        this.worldContainer.add(cloud);
        this.rainClouds.push({
          sprite: cloud,
          minX: rc.minX,
          maxX: rc.maxX,
          y: rc.y,
          speed: rc.speed,
          dir: 1,
          width: rc.width
        });
      }
      for (let i = 0; i < s.birds.length; i++) {
        const bCfg = s.birds[i];
        const texKey = this.textures.exists("bird_fly__f000") ? "bird_fly__f000" : "bird_idle_fallback";
        const sp = this.add.sprite(bCfg.homeX, bCfg.homeY, texKey);
        this.playSpriteAnim(sp, "bird_fly", false);
        this.worldContainer.add(sp);
        this.birds.push({
          sprite: sp,
          homeX: bCfg.homeX,
          homeY: bCfg.homeY,
          patrolRadius: bCfg.patrolRadius,
          speed: bCfg.speed,
          phase: i * 1.9,
          swooping: false,
          stunTimer: 0
        });
      }
      for (const cb of s.canopyBranches) {
        const sp = this.add.image(cb.openX, cb.y, "canopy_branch").setOrigin(0.15, 0.5).setFlipX(true).setScale(0.68);
        this.worldContainer.add(sp);
        this.branches.push({
          sprite: sp,
          cfg: cb,
          currentX: cb.openX
        });
      }
      const maxStageReached = Math.max(this.stageIndex, this.save.unlockedStage);
      this.attachedTraits = this.attachedTraits.filter((t) => {
        const meta = TRAIT_CATALOG.find((m) => m.id === t);
        return meta && meta.unlockStage <= maxStageReached;
      });
      const slots = this.getAvailableSlots();
      if (this.attachedTraits.length > slots) {
        this.attachedTraits = this.attachedTraits.slice(0, slots);
      }
      if (this.attachedTraits.length === 0) {
        const suggested = this.stageIndex === 1 ? "coconut" : this.stageIndex === 2 ? "burr" : "parachute";
        this.attachedTraits = [suggested];
      }
      this.cameras.main.setBounds(0, 0, s.worldWidth, 720);
      this.cameras.main.scrollX = 0;
      this.refreshCompanionsAndCrown();
      this.refreshHud();
      if (this.screenState === "playing") {
        this.ui.showToast(s.tip, false, 3600);
      }
      this.syncWindowHandle();
    }
    refreshCompanionsAndCrown() {
      if (this.crownSprite) {
        this.crownSprite.setVisible(this.save.crownUnlocked);
      }
      this.companionsContainer.removeAll(true);
      const baseX = this.stage.botanistX - 155;
      const baseY = this.stage.groundY + 4;
      this.save.companions.forEach((comp, idx) => {
        const animKey = comp === "rabbit" ? "rabbit_hop" : comp === "fox" ? "fox_trot" : "deer_walk";
        const fallback = `${comp}_idle_fallback`;
        const texKey = this.textures.exists(`${animKey}__f000`) ? `${animKey}__f000` : fallback;
        const sp = this.add.sprite(baseX + idx * 54, baseY, texKey);
        this.playSpriteAnim(sp, animKey, false);
        sp.anims.timeScale = 0.65;
        this.companionsContainer.add(sp);
      });
      this.feastContainer.removeAll(true);
      if (this.save.crownUnlocked) {
        const positions = [150, 230, 320, 400];
        positions.forEach((px, i) => {
          const bloom = this.add.image(px, this.stage.groundY - 4 - i % 2 * 10, "golden_bloom").setOrigin(0.5, 1).setScale(0.24 + i % 2 * 0.05);
          this.feastContainer.add(bloom);
        });
      }
    }
    updateCameraLayout() {
      const cam = this.cameras.main;
      if (!cam) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const zoom = import_phaser.default.Math.Clamp(h / 720, 0.54, 1.35);
      cam.setZoom(zoom);
      cam.setBounds(0, 0, this.stage.worldWidth, 720);
      const visibleH = h / zoom;
      const targetScrollY = 720 - visibleH;
      cam.scrollY = Math.max(0, targetScrollY * 0.5);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const coverW = w / zoom + 240;
      const coverH = h / zoom + 240;
      const skyScale = coverH / 1024;
      this.bgSky.setPosition(cx, cy).setSize(coverW, coverH).setTileScale(skyScale, skyScale);
      const farH = 620;
      const farScale = farH / 1024;
      this.bgHillsFar.setPosition(cx, this.stage.groundY + 6).setSize(coverW, farH).setTileScale(farScale, farScale);
      const midH = 540;
      const midScale = midH / 1024;
      this.bgHillsMid.setPosition(cx, this.stage.groundY + 12).setSize(coverW, midH).setTileScale(midScale, midScale);
    }
    setupInputs() {
      this.input.on("pointerdown", (pointer) => {
        if (this.screenState !== "playing" || this.ui.isModalVisible()) return;
        this.audio.unlock();
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const distToBotanist = import_phaser.default.Math.Distance.Between(
          worldPt.x,
          worldPt.y,
          this.stage.botanistX + 20,
          this.stage.botanistY - 45
        );
        if (!this.seed.active && (distToBotanist < 260 || worldPt.x < this.stage.botanistX + 280)) {
          this.isDraggingAim = true;
          this.scouting = false;
          this.updateAimFromWorldPoint(worldPt.x, worldPt.y);
        } else {
          this.isPanningCamera = true;
          this.scouting = false;
          this.panStartX = pointer.x;
          this.panCamStartX = this.cameras.main.scrollX;
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.isDraggingAim) {
          const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
          this.updateAimFromWorldPoint(worldPt.x, worldPt.y);
        } else if (this.isPanningCamera && pointer.isDown) {
          const dx = (this.panStartX - pointer.x) / this.cameras.main.zoom;
          this.cameras.main.scrollX = import_phaser.default.Math.Clamp(
            this.panCamStartX + dx,
            0,
            Math.max(0, this.stage.worldWidth - this.scale.width / this.cameras.main.zoom)
          );
        }
      });
      this.input.on("pointerup", () => {
        if (this.isDraggingAim) {
          this.isDraggingAim = false;
          if (!this.seed.active && this.screenState === "playing") {
            this.launchSeed();
          }
        }
        this.isPanningCamera = false;
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.ui.isTitleVisible()) {
          this.ui.hideTitle();
          this.audio.unlock();
          this.screenState = "playing";
          this.syncWindowHandle();
          return;
        }
        if (this.screenState === "playing" && !this.ui.isModalVisible()) {
          this.audio.unlock();
          if (!this.seed.active) this.launchSeed();
          else this.resetActiveSeed("Fresh seed pod ready!");
        }
      });
      this.input.keyboard?.on("keydown-R", () => {
        if (this.screenState === "playing") {
          this.resetActiveSeed("Fresh seed pod ready!");
        }
      });
    }
    updateAimFromWorldPoint(wx, wy) {
      const originX = this.stage.botanistX + 26;
      const originY = this.stage.botanistY - 58;
      let dx = wx - originX;
      let dy = originY - wy;
      if (dx < -20) {
        dx = -dx;
        dy = -dy;
      }
      const dist = Math.hypot(dx, dy);
      const angle = import_phaser.default.Math.RadToDeg(Math.atan2(dy, Math.max(18, dx)));
      this.aimAngleDeg = import_phaser.default.Math.Clamp(angle, -12, 74);
      this.aimPower = import_phaser.default.Math.Clamp(dist / 220, 0.35, 1);
    }
    attachTrait(trait) {
      const meta = TRAIT_CATALOG.find((t) => t.id === trait);
      const maxStageReached = Math.max(this.stageIndex, this.save.unlockedStage);
      if (!meta || meta.unlockStage > maxStageReached) return;
      const existingIdx = this.attachedTraits.indexOf(trait);
      if (existingIdx >= 0) {
        this.attachedTraits.splice(existingIdx, 1);
        this.audio.play("attach", 0.45);
        this.refreshHud();
        this.syncWindowHandle();
        return;
      }
      const slots = this.getAvailableSlots();
      if (this.attachedTraits.length >= slots) {
        this.attachedTraits.shift();
      }
      this.attachedTraits.push(trait);
      this.audio.play("attach", 0.55);
      this.refreshHud();
      this.syncWindowHandle();
    }
    removeSlot(slotIdx) {
      if (slotIdx >= 0 && slotIdx < this.attachedTraits.length) {
        this.attachedTraits.splice(slotIdx, 1);
        this.audio.play("attach", 0.4);
        this.refreshHud();
        this.syncWindowHandle();
      }
    }
    startScoutPan() {
      if (this.seed.active) return;
      this.scouting = true;
      this.scoutTimer = 0;
    }
    launchSeed(angleDeg, power) {
      if (this.seed.active) return;
      if (typeof angleDeg === "number") this.aimAngleDeg = import_phaser.default.Math.Clamp(angleDeg, -12, 74);
      if (typeof power === "number") this.aimPower = import_phaser.default.Math.Clamp(power, 0.3, 1);
      this.scouting = false;
      const originX = this.stage.botanistX + 28;
      const originY = this.stage.botanistY - 58;
      const traits = [...this.attachedTraits];
      this.botanistBusy = true;
      this.playSpriteAnim(this.botanist, "botanist_toss", false);
      this.botanist.once("animationcomplete", () => {
        this.botanistBusy = false;
        this.playSpriteAnim(this.botanist, "botanist_idle", false);
      });
      const container = this.add.container(originX, originY).setDepth(11);
      const core = this.add.image(0, 0, "seed_core").setScale(0.14);
      container.add(core);
      if (traits.includes("coconut")) {
        container.add(this.add.image(0, 6, "trait_coconut").setScale(0.2));
      }
      if (traits.includes("burr")) {
        container.add(this.add.image(0, 0, "trait_burr").setScale(0.18));
      }
      if (traits.includes("shell")) {
        container.add(this.add.image(0, -4, "trait_shell").setScale(0.17));
      }
      if (traits.includes("samara")) {
        container.add(this.add.image(0, -14, "trait_samara").setScale(0.22));
      }
      if (traits.includes("parachute")) {
        container.add(this.add.image(0, -24, "trait_parachute").setScale(0.24));
      }
      const hasParachute = traits.includes("parachute");
      const hasSamara = traits.includes("samara");
      const hasCoconut = traits.includes("coconut");
      const baseSpeed = 420 + this.aimPower * 270;
      const speedFactor = hasCoconut ? 0.92 : hasParachute ? 0.84 : hasSamara ? 1.04 : 0.96;
      const rad = import_phaser.default.Math.DegToRad(this.aimAngleDeg);
      this.seed = {
        active: true,
        x: originX,
        y: originY,
        vx: Math.cos(rad) * baseSpeed * speedFactor,
        vy: -Math.sin(rad) * baseSpeed * speedFactor,
        traits,
        inWater: false,
        hitchCritter: null,
        soakedTimer: 0,
        age: 0,
        container,
        spinAngle: 0
      };
      this.audio.play("launch", 0.65);
      this.ui.setLaunchEnabled(false);
      this.lastEvent = "launched";
      this.syncWindowHandle();
    }
    clearActiveSeed() {
      if (this.seed.container) {
        this.seed.container.destroy(true);
        this.seed.container = null;
      }
      this.seed.active = false;
      this.seed.hitchCritter = null;
      this.seed.inWater = false;
      this.ui?.setLaunchEnabled(true);
    }
    resetActiveSeed(reason, warn = false) {
      this.clearActiveSeed();
      if (reason) {
        this.ui.showToast(reason, warn, 2400);
      }
      this.syncWindowHandle();
    }
    refreshHud() {
      this.ui.updateHud(
        this.stage,
        this.colonizedIds.size,
        this.getAvailableSlots(),
        this.attachedTraits,
        this.save
      );
    }
    update(_time, deltaMs) {
      if (this.paused) return;
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsedSec += dt;
      this.pollHardwareGamepad(dt);
      this.updateWeather(dt);
      this.updateCritters(dt);
      this.updateRainClouds(dt);
      this.updateBranches();
      this.updateBirds(dt);
      this.updateAmbientPuffs(dt);
      if (this.seed.active) {
        this.updateSeedPhysics(dt);
      }
      this.updateCamera(dt);
      this.renderEffects();
      this.syncWindowHandle();
    }
    pollHardwareGamepad(dt) {
      if (this.screenState !== "playing" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const axisY = pad.axes[1] ?? 0;
      if (Math.abs(axisY) > 0.25 && !this.seed.active) {
        this.aimAngleDeg = import_phaser.default.Math.Clamp(this.aimAngleDeg - axisY * 55 * dt, -12, 74);
      }
      const pressedA = Boolean(pad.buttons[0]?.pressed);
      if (pressedA && !this.gamepadLaunchLatch) {
        this.gamepadLaunchLatch = true;
        if (!this.seed.active) this.launchSeed();
      } else if (!pressedA) {
        this.gamepadLaunchLatch = false;
      }
    }
    updateWeather(dt) {
      const s = this.stage;
      let wind = s.baseWind + Math.sin(this.elapsedSec * 0.8) * 14;
      let galeNow = false;
      if (s.hasGales) {
        const cycle = this.elapsedSec % 9.5;
        if (cycle > 5.8 && cycle < 8.6) {
          galeNow = true;
          wind = -175;
        } else if (cycle > 4.6 && cycle <= 5.8) {
          wind = -25;
        }
      }
      if (galeNow && !this.isGaleActive && this.screenState === "playing") {
        this.audio.play("wind", 0.5);
      }
      this.isGaleActive = galeNow;
      this.currentWind = import_phaser.default.Math.Linear(this.currentWind, wind, Math.min(1, dt * 4));
      if (galeNow) {
        this.ui.updateWeather("Autumn Gale \u2190!", true);
      } else if (s.hasGales && this.elapsedSec % 9.5 > 4.6 && this.elapsedSec % 9.5 <= 5.8) {
        this.ui.updateWeather("Gale Brewing...", true);
      } else if (s.hasFog) {
        this.ui.updateWeather("Misty Breeze \u2192", false);
      } else if (s.rainClouds.length > 0) {
        this.ui.updateWeather("Breeze & Showers \u2192", false);
      } else {
        this.ui.updateWeather("Sunlit Breeze \u2192", false);
      }
    }
    updateCritters(dt) {
      for (const c of this.critters) {
        c.sprite.x += c.dir * c.speed * dt;
        if (c.sprite.x >= c.maxX) {
          c.sprite.x = c.maxX;
          c.dir = -1;
          c.sprite.setFlipX(true);
        } else if (c.sprite.x <= c.minX) {
          c.sprite.x = c.minX;
          c.dir = 1;
          c.sprite.setFlipX(false);
        }
      }
    }
    updateRainClouds(dt) {
      for (const rc of this.rainClouds) {
        rc.sprite.x += rc.dir * rc.speed * dt;
        if (rc.sprite.x >= rc.maxX) {
          rc.sprite.x = rc.maxX;
          rc.dir = -1;
        } else if (rc.sprite.x <= rc.minX) {
          rc.sprite.x = rc.minX;
          rc.dir = 1;
        }
      }
    }
    updateBranches() {
      for (const b of this.branches) {
        const wave = 0.5 + 0.5 * Math.sin(this.elapsedSec * Math.PI * 2 / b.cfg.periodSec + b.cfg.phase);
        b.currentX = import_phaser.default.Math.Linear(b.cfg.closedX, b.cfg.openX, wave);
        b.sprite.x = b.currentX;
      }
    }
    updateBirds(dt) {
      for (const b of this.birds) {
        if (b.stunTimer > 0) {
          b.stunTimer -= dt;
          b.sprite.y -= 40 * dt;
          continue;
        }
        b.phase += dt * 1.4;
        let targetX = b.homeX + Math.cos(b.phase) * b.patrolRadius;
        let targetY = b.homeY + Math.sin(b.phase * 1.7) * 32;
        b.swooping = false;
        if (this.seed.active && !this.seed.inWater && !this.seed.hitchCritter) {
          const dist = import_phaser.default.Math.Distance.Between(b.sprite.x, b.sprite.y, this.seed.x, this.seed.y);
          if (dist < 270 && this.seed.y < this.stage.groundY - 40) {
            targetX = this.seed.x;
            targetY = this.seed.y;
            b.swooping = true;
          }
        }
        const dx = targetX - b.sprite.x;
        const dy = targetY - b.sprite.y;
        const d = Math.hypot(dx, dy) || 1;
        const spd = b.swooping ? b.speed * 1.45 : b.speed;
        b.sprite.x += dx / d * Math.min(d, spd * dt);
        b.sprite.y += dy / d * Math.min(d, spd * dt);
        b.sprite.setFlipX(dx < 0);
        if (this.seed.active && !this.seed.inWater && !this.seed.hitchCritter) {
          const hitDist = import_phaser.default.Math.Distance.Between(b.sprite.x, b.sprite.y, this.seed.x, this.seed.y);
          if (hitDist < 34) {
            if (this.seed.traits.includes("shell")) {
              b.stunTimer = 1.4;
              this.audio.play("critter", 0.55);
              this.ui.showToast("Nut Shell deflected the hungry jay!", false, 1800);
            } else {
              this.audio.play("fail", 0.65);
              this.lastEvent = "bird_snatched";
              this.resetActiveSeed("A hungry jay snatched the exposed pod! Try a Nut Shell.", true);
              return;
            }
          }
        }
      }
    }
    updateAmbientPuffs(dt) {
      for (const p of this.puffs) {
        p.phase += dt * 2;
        p.x += (p.vx + this.currentWind * 0.45) * dt;
        p.y += (p.vy + Math.sin(p.phase) * 10) * dt;
        if (p.x > this.stage.worldWidth + 60) p.x = -40;
        if (p.x < -60) p.x = this.stage.worldWidth + 40;
        if (p.y < 50) p.y = 520;
        if (p.y > 570) p.y = 80;
      }
    }
    updateSeedPhysics(dt) {
      const seed = this.seed;
      seed.age += dt;
      const hasParachute = seed.traits.includes("parachute");
      const hasSamara = seed.traits.includes("samara");
      const hasCoconut = seed.traits.includes("coconut");
      const hasBurr = seed.traits.includes("burr");
      const hasShell = seed.traits.includes("shell");
      if (seed.hitchCritter) {
        const c = seed.hitchCritter;
        seed.x = c.sprite.x;
        seed.y = c.y - c.onScreenHeight * 0.72;
        if (seed.container) {
          seed.container.setPosition(seed.x, seed.y);
          seed.container.setRotation(Math.sin(this.elapsedSec * 12) * 0.12);
        }
        const clearing = this.findUncolonizedClearingAt(seed.x);
        if (clearing && !this.isClearingShadedByBranch(clearing)) {
          this.colonizeClearing(clearing);
          return;
        }
        if (seed.age > 18) {
          this.resetActiveSeed("The critter wandered off\u2014try launching again!", false);
        }
        return;
      }
      if (seed.inWater) {
        const river = this.stage.rivers.find((r) => seed.x >= r.x && seed.x <= r.x + r.width);
        if (river) {
          seed.x += river.flowSpeed * dt;
          seed.y = river.surfaceY - 8 + Math.sin(this.elapsedSec * 9) * 3.5;
          if (seed.container) {
            seed.container.setPosition(seed.x, seed.y);
            seed.container.setRotation(Math.sin(this.elapsedSec * 6) * 0.14);
          }
          return;
        } else {
          seed.inWater = false;
          seed.vx = 145;
          seed.vy = -120;
        }
      }
      let gravity = 330;
      let windInfluence = 1;
      let drag = 0.25;
      if (hasParachute) {
        gravity = seed.soakedTimer > 0 ? 410 : 95;
        windInfluence = hasShell ? 0.55 : 1.55;
        drag = 0.85;
      } else if (hasSamara) {
        gravity = 165;
        windInfluence = hasShell ? 0.35 : 0.75;
        drag = 0.45;
      } else if (hasCoconut) {
        gravity = 420;
        windInfluence = 0.2;
        drag = 0.12;
      }
      if (hasShell) {
        gravity += 45;
        windInfluence *= 0.4;
      }
      for (const th of this.stage.thermals) {
        if (seed.x >= th.x - th.width * 0.5 && seed.x <= th.x + th.width * 0.5 && seed.y <= th.bottomY && seed.y >= th.topY) {
          if (hasParachute && seed.soakedTimer <= 0) {
            seed.vy -= th.lift * dt;
          } else if (hasSamara) {
            seed.vy -= th.lift * 0.42 * dt;
          }
        }
      }
      if (seed.soakedTimer > 0) seed.soakedTimer -= dt;
      for (const rc of this.rainClouds) {
        if (Math.abs(seed.x - rc.sprite.x) < rc.width * 0.5 && seed.y > rc.y + 10 && seed.y < this.stage.groundY) {
          if (hasParachute && !hasCoconut) {
            if (seed.soakedTimer <= 0) {
              this.audio.play("rain", 0.55);
              this.ui.showToast("Rain soaked the fragile parachute!", true, 1600);
            }
            seed.soakedTimer = 0.6;
            seed.vy += 260 * dt;
          }
        }
      }
      seed.vx += (this.currentWind * windInfluence - seed.vx * drag) * dt;
      seed.vy += gravity * dt;
      if (hasParachute && seed.soakedTimer <= 0) {
        seed.vy = Math.min(seed.vy, 95);
      } else if (hasSamara) {
        seed.vy = Math.min(seed.vy, 165);
      }
      seed.x += seed.vx * dt;
      seed.y += seed.vy * dt;
      if (seed.container) {
        seed.container.setPosition(seed.x, seed.y);
        if (hasSamara) {
          seed.spinAngle += dt * 11;
          seed.container.setRotation(Math.sin(seed.spinAngle) * 0.35);
        } else if (hasParachute) {
          seed.container.setRotation(import_phaser.default.Math.Clamp(seed.vx * 14e-4, -0.35, 0.35));
        } else {
          seed.container.setRotation(seed.container.rotation + dt * 3.5);
        }
      }
      if (hasBurr) {
        for (const c of this.critters) {
          const dx = Math.abs(seed.x - c.sprite.x);
          const dy = Math.abs(seed.y - (c.y - c.onScreenHeight * 0.5));
          if (dx < 52 && dy < c.onScreenHeight * 0.65) {
            seed.hitchCritter = c;
            this.audio.play("critter", 0.7);
            this.lastEvent = "hitchhiking";
            this.ui.showToast(`Hooked Burr latched onto the ${c.kind}!`, false, 2200);
            return;
          }
        }
      }
      for (const b of this.stage.briars) {
        if (Math.abs(seed.x - b.x) < b.width * 0.45 && seed.y > b.y - b.height * 0.85 && seed.y <= b.y + 10) {
          this.audio.play("fail", 0.6);
          this.lastEvent = "briar_snagged";
          this.resetActiveSeed("Snagged in overgrown briars! Float higher or hitchhike with a Burr.", true);
          return;
        }
      }
      for (const br of this.branches) {
        const branchLeft = br.currentX - 185;
        const branchRight = br.currentX + 35;
        if (seed.x >= branchLeft && seed.x <= branchRight && Math.abs(seed.y - br.cfg.y) < 34) {
          this.audio.play("fail", 0.55);
          this.lastEvent = "canopy_blocked";
          this.resetActiveSeed("Blocked by closing canopy branches! Time your launch when they sway open.", true);
          return;
        }
      }
      if (seed.x < 10 || seed.x > this.stage.worldWidth + 40 || seed.y < -220 || seed.age > 20) {
        this.audio.play("fail", 0.5);
        this.lastEvent = "out_of_bounds";
        this.resetActiveSeed("Carried out of the meadow! Adjust your angle or seed traits.", true);
        return;
      }
      if (seed.y >= this.stage.groundY - 8) {
        const river = this.stage.rivers.find((r) => seed.x >= r.x && seed.x <= r.x + r.width);
        if (river) {
          this.audio.play("splash", 0.7);
          if (hasCoconut && (!river.rapid || hasShell || hasCoconut)) {
            seed.inWater = true;
            seed.y = river.surfaceY - 8;
            this.lastEvent = "river_float";
            this.ui.showToast("Waterproof Coconut Husk rides the river current!", false, 2e3);
            return;
          } else {
            this.lastEvent = "river_swept";
            this.resetActiveSeed("Swept away by the river! Attach a Waterproof Coconut Husk.", true);
            return;
          }
        }
        if (seed.x < this.stage.shadeEndX) {
          this.audio.play("fail", 0.65);
          this.lastEvent = "shaded_out";
          this.resetActiveSeed("Shaded out! Too close to the parent tree\u2014disperse further into sunlight.", true);
          return;
        }
        const clearing = this.findUncolonizedClearingAt(seed.x);
        if (clearing) {
          if (this.isClearingShadedByBranch(clearing)) {
            this.audio.play("fail", 0.6);
            this.lastEvent = "shaded_by_branch";
            this.resetActiveSeed("Canopy branches shaded this clearing! Wait for sunlight to open.", true);
            return;
          }
          this.colonizeClearing(clearing);
          return;
        }
        const anyClearing = this.stage.clearings.find((c) => Math.abs(seed.x - c.x) <= c.width * 0.55);
        if (anyClearing) {
          this.resetActiveSeed("Already blooming here! Aim for another sunlit clearing.", false);
        } else {
          this.audio.play("fail", 0.5);
          this.lastEvent = "missed_clearing";
          this.resetActiveSeed("Landed in rocky grass\u2014aim for a glowing sunlit soil clearing!", true);
        }
      }
    }
    findUncolonizedClearingAt(x) {
      return this.stage.clearings.find(
        (c) => !this.colonizedIds.has(c.id) && Math.abs(x - c.x) <= c.width * 0.55
      );
    }
    isClearingShadedByBranch(clearing) {
      return this.branches.some((br) => Math.abs(br.currentX - 85 - clearing.x) < clearing.width * 0.45);
    }
    colonizeClearing(clearing) {
      this.colonizedIds.add(clearing.id);
      this.clearActiveSeed();
      this.audio.play("bloom", 0.75);
      this.lastEvent = "golden_bloom";
      const bloom = this.add.image(clearing.x, clearing.y + 4, "golden_bloom").setOrigin(0.5, 1).setScale(0.05);
      this.worldContainer.add(bloom);
      this.clearingBlooms.set(clearing.id, bloom);
      this.tweens.add({
        targets: bloom,
        scale: 0.36,
        duration: 620,
        ease: "Back.easeOut"
      });
      this.botanistBusy = true;
      this.playSpriteAnim(this.botanist, "botanist_cheer", false);
      this.botanist.once("animationcomplete", () => {
        this.botanistBusy = false;
        this.playSpriteAnim(this.botanist, "botanist_idle", false);
      });
      this.save.totalBlooms += 1;
      this.ui.showToast(`Golden Bloom sprouted at ${clearing.label}!`, false, 2400);
      if (this.colonizedIds.size >= this.stage.clearings.length) {
        if (!this.save.completedStages.includes(this.stageIndex)) {
          this.save.completedStages.push(this.stageIndex);
        }
        if (this.stageIndex + 1 > this.save.unlockedStage && this.stageIndex + 1 < STAGES.length) {
          this.save.unlockedStage = this.stageIndex + 1;
        }
        if (this.stage.rewardSprout && this.save.ancientSprouts < 2) {
          const expectedSprouts = this.stageIndex === 0 ? 1 : 2;
          this.save.ancientSprouts = Math.max(this.save.ancientSprouts, expectedSprouts);
        }
        if (this.stage.rewardCompanion && !this.save.companions.includes(this.stage.rewardCompanion)) {
          this.save.companions.push(this.stage.rewardCompanion);
        }
        const isFinalVictory = this.stageIndex === STAGES.length - 1;
        if (isFinalVictory) {
          this.save.crownUnlocked = true;
        }
        persistSaveData(this.save);
        this.refreshCompanionsAndCrown();
        this.refreshHud();
        this.time.delayedCall(900, () => {
          this.ui.showStageComplete(this.stage, isFinalVictory, this.getAvailableSlots());
        });
      } else {
        persistSaveData(this.save);
        this.refreshHud();
      }
      this.syncWindowHandle();
    }
    updateCamera(dt) {
      const cam = this.cameras.main;
      const viewW = this.scale.width / cam.zoom;
      const maxScroll = Math.max(0, this.stage.worldWidth - viewW);
      if (this.seed.active) {
        const target = import_phaser.default.Math.Clamp(this.seed.x - viewW * 0.42, 0, maxScroll);
        cam.scrollX = import_phaser.default.Math.Linear(cam.scrollX, target, Math.min(1, dt * 6));
      } else if (this.scouting) {
        this.scoutTimer += dt;
        const half = 2.6;
        const t = this.scoutTimer < half ? this.scoutTimer / half : Math.max(0, 1 - (this.scoutTimer - half) / half);
        cam.scrollX = import_phaser.default.Math.SmoothStep(t, 0, 1) * maxScroll;
        if (this.scoutTimer >= half * 2) {
          this.scouting = false;
        }
      } else if (!this.isPanningCamera && !this.isDraggingAim) {
        cam.scrollX = import_phaser.default.Math.Linear(cam.scrollX, 0, Math.min(1, dt * 2.5));
      }
      this.bgSky.tilePositionX = cam.scrollX * 0.08 + this.elapsedSec * 4;
      this.bgHillsFar.tilePositionX = cam.scrollX * 0.25;
      this.bgHillsMid.tilePositionX = cam.scrollX * 0.5;
    }
    renderEffects() {
      const g = this.fxGraphics;
      g.clear();
      const s = this.stage;
      g.fillStyle(7183941, 0.96);
      g.fillRect(0, s.groundY - 5, s.worldWidth + 120, 10);
      g.fillStyle(9355867, 0.85);
      g.fillRect(0, s.groundY - 7, s.worldWidth + 120, 4);
      g.fillStyle(2044706, 0.24);
      g.fillRect(0, s.groundY - 12, s.shadeEndX, 34);
      g.lineStyle(2, 3889468, 0.45);
      g.lineBetween(s.shadeEndX, s.groundY - 18, s.shadeEndX, s.groundY + 18);
      for (const c of s.clearings) {
        const done = this.colonizedIds.has(c.id);
        const shaded = this.isClearingShadedByBranch(c);
        if (!shaded) {
          g.fillStyle(done ? 16770170 : 16774064, done ? 0.18 : 0.14);
          g.beginPath();
          g.moveTo(c.x - c.width * 0.42, s.groundY);
          g.lineTo(c.x + c.width * 0.42, s.groundY);
          g.lineTo(c.x + c.width * 0.15, 0);
          g.lineTo(c.x - c.width * 0.65, 0);
          g.closePath();
          g.fillPath();
        }
        g.fillStyle(done ? 14264116 : shaded ? 6050626 : 9264948, 0.92);
        g.fillRoundedRect(c.x - c.width * 0.48, s.groundY - 7, c.width * 0.96, 18, 9);
        g.lineStyle(2.5, done ? 16769642 : shaded ? 4538421 : 16240485, 0.95);
        g.strokeRoundedRect(c.x - c.width * 0.48, s.groundY - 7, c.width * 0.96, 18, 9);
      }
      for (const r of s.rivers) {
        g.fillStyle(r.rapid ? 2916008 : 4891592, 0.88);
        g.fillRect(r.x, r.surfaceY - 8, r.width, 130);
        g.fillStyle(10215671, 0.55);
        g.fillRect(r.x, r.surfaceY - 8, r.width, 6);
        g.lineStyle(2.5, 15268863, 0.82);
        const spacing = 75;
        const offset = this.elapsedSec * r.flowSpeed * 0.55 % spacing;
        for (let ax = r.x + 20 + offset; ax < r.x + r.width - 25; ax += spacing) {
          const ay = r.surfaceY + 12 + Math.sin(ax * 0.05 + this.elapsedSec * 4) * 3;
          g.lineBetween(ax - 12, ay, ax + 10, ay);
          g.lineBetween(ax + 3, ay - 5, ax + 10, ay);
          g.lineBetween(ax + 3, ay + 5, ax + 10, ay);
        }
      }
      for (const th of s.thermals) {
        g.fillStyle(16774592, 0.11);
        g.fillRect(th.x - th.width * 0.5, th.topY, th.width, th.bottomY - th.topY);
        g.lineStyle(2, 16771205, 0.55);
        for (let i = 0; i < 3; i++) {
          const rx = th.x - th.width * 0.3 + i * (th.width * 0.3);
          const progress = (this.elapsedSec * 0.55 + i * 0.33) % 1;
          const ry = import_phaser.default.Math.Linear(th.bottomY - 12, th.topY + 20, progress);
          g.beginPath();
          g.moveTo(rx + Math.sin(progress * 8) * 6, ry + 26);
          g.lineTo(rx - Math.sin(progress * 8) * 6, ry);
          g.strokePath();
        }
      }
      for (const rc of this.rainClouds) {
        g.lineStyle(1.8, 8234180, 0.65);
        for (let i = 0; i < 14; i++) {
          const rx = rc.sprite.x - rc.width * 0.45 + (i * 29 + this.elapsedSec * 40) % (rc.width * 0.9);
          const ry = rc.y + 38 + (i * 57 + this.elapsedSec * 290) % (s.groundY - rc.y - 45);
          g.lineBetween(rx, ry, rx - 4, ry + 14);
        }
      }
      for (const p of this.puffs) {
        if (this.isGaleActive) {
          g.fillStyle(14252841, 0.78);
          g.fillEllipse(p.x, p.y, p.size * 2.4, p.size * 1.1);
        } else {
          g.fillStyle(16776690, p.alpha);
          g.fillCircle(p.x, p.y, p.size);
        }
      }
      const ag = this.aimGraphics;
      ag.clear();
      if (!this.seed.active && this.screenState === "playing" && !this.ui.isModalVisible()) {
        const ox = s.botanistX + 28;
        const oy = s.botanistY - 58;
        const rad = import_phaser.default.Math.DegToRad(this.aimAngleDeg);
        const hasParachute = this.attachedTraits.includes("parachute");
        const hasSamara = this.attachedTraits.includes("samara");
        const hasCoconut = this.attachedTraits.includes("coconut");
        const speedFactor = hasCoconut ? 0.92 : hasParachute ? 0.84 : hasSamara ? 1.04 : 0.96;
        const spd = (420 + this.aimPower * 270) * speedFactor;
        let px = ox;
        let py = oy;
        let vx = Math.cos(rad) * spd;
        let vy = -Math.sin(rad) * spd;
        const grav = hasParachute ? 95 : hasSamara ? 165 : hasCoconut ? 420 : 330;
        const windInf = hasParachute ? 1.55 : hasSamara ? 0.75 : hasCoconut ? 0.2 : 1;
        for (let step = 1; step <= 14; step++) {
          const dtStep = 0.075;
          vx += this.currentWind * windInf * dtStep;
          vy += grav * dtStep;
          px += vx * dtStep;
          py += vy * dtStep;
          if (py > s.groundY) break;
          const alpha = (1 - step / 16) * (this.isDraggingAim ? 0.92 : 0.55);
          ag.fillStyle(16776690, alpha);
          ag.fillCircle(px, py, this.isDraggingAim ? 5 : 3.5);
          ag.lineStyle(1.5, 4943924, alpha);
          ag.strokeCircle(px, py, this.isDraggingAim ? 5 : 3.5);
        }
      }
      const fg = this.fogGraphics;
      fg.clear();
      if (s.hasFog && s.fogStartX) {
        const clearDist = this.seed.active ? Math.max(0, this.seed.x - s.fogStartX + 180) : 0;
        const fogAlpha = import_phaser.default.Math.Clamp(0.55 - clearDist * 55e-5, 0.1, 0.55);
        fg.fillStyle(15397614, fogAlpha);
        fg.fillRect(s.fogStartX, 0, s.worldWidth - s.fogStartX + 100, s.groundY + 120);
      }
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: this.screenState,
          score: this.save.totalBlooms,
          lives: 3,
          stageIndex: this.stageIndex,
          stageName: this.stage.name,
          bloomsFound: this.colonizedIds.size,
          bloomsTarget: this.stage.clearings.length,
          slots: this.getAvailableSlots(),
          attachedTraits: [...this.attachedTraits],
          seedActive: this.seed.active,
          player: { x: this.stage.botanistX, y: this.stage.botanistY },
          lastEvent: this.lastEvent
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startStage: (idx) => {
          this.ui.hideTitle();
          this.ui.hideModal();
          this.screenState = "playing";
          this.loadStage(idx);
        },
        attachTrait: (trait) => {
          this.attachTrait(trait);
        },
        launchSeed: (angleDeg, power) => {
          this.ui.hideTitle();
          this.screenState = "playing";
          this.launchSeed(angleDeg, power);
        }
      };
    }
    syncWindowHandle() {
      if (!window.game) return;
      window.game.state.screen = this.screenState;
      window.game.state.score = this.save.totalBlooms;
      window.game.state.stageIndex = this.stageIndex;
      window.game.state.stageName = this.stage.name;
      window.game.state.bloomsFound = this.colonizedIds.size;
      window.game.state.bloomsTarget = this.stage.clearings.length;
      window.game.state.slots = this.getAvailableSlots();
      window.game.state.attachedTraits = [...this.attachedTraits];
      window.game.state.seedActive = this.seed.active;
      window.game.state.player = { x: this.stage.botanistX, y: this.stage.botanistY };
      window.game.state.lastEvent = this.lastEvent;
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
      if (submitter._renderOptions) {
        submitter._renderOptions.wrapFrame = !hwRepeat;
      }
      if (hwRepeat && this.uvMatrix?.quad) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  function bootGame() {
    const parent = document.getElementById("game-root");
    if (!parent) return;
    const config = {
      type: import_phaser2.default.AUTO,
      parent,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#e9f2e1",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [MeadowScene],
      callbacks: {
        postBoot: (game) => {
          enableTileSpriteHardwareRepeat(game);
          const canvas = game.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        }
      }
    };
    new import_phaser2.default.Game(config);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(bootGame).catch(bootGame);
  } else {
    bootGame();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVNhbUpjMS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvTWVhZG93U2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBNZWFkb3dTY2VuZSB9IGZyb20gJy4vc2NlbmVzL01lYWRvd1NjZW5lJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7XG4gICAgcmVuZGVyTm9kZXM/OiB7XG4gICAgICBnZXROb2RlPyhuYW1lOiBzdHJpbmcpOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVuZGVmaW5lZDtcbiAgICB9O1xuICB9KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKSBhc1xuICAgIHwgeyBfcmVuZGVyT3B0aW9ucz86IHsgd3JhcEZyYW1lPzogYm9vbGVhbiB9IH1cbiAgICB8IHVuZGVmaW5lZDtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKSBhc1xuICAgIHwge1xuICAgICAgICBfaHdSZXBlYXRQYXRjaGVkPzogYm9vbGVhbjtcbiAgICAgICAgcnVuPzogKC4uLmFyZ3M6IHVua25vd25bXSkgPT4gdm9pZDtcbiAgICAgICAgZnJhbWU/OiB7XG4gICAgICAgICAgc291cmNlPzogeyBnbFRleHR1cmU/OiB7IHdyYXBTPzogbnVtYmVyOyB3cmFwVD86IG51bWJlciB9IH07XG4gICAgICAgICAgdTA/OiBudW1iZXI7XG4gICAgICAgICAgdjA/OiBudW1iZXI7XG4gICAgICAgICAgdTE/OiBudW1iZXI7XG4gICAgICAgICAgdjE/OiBudW1iZXI7XG4gICAgICAgIH07XG4gICAgICAgIHV2TWF0cml4PzogeyBxdWFkPzogbnVtYmVyW10gfTtcbiAgICAgIH1cbiAgICB8IHVuZGVmaW5lZDtcblxuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCB8fCAhdGV4dHVyZXIucnVuKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAoY3R4OiB1bmtub3duLCBnbzogeyBpc0Nyb3BwZWQ/OiBib29sZWFuIH0sIGVsOiB1bmtub3duKSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmPy51MCA9PT0gMCAmJlxuICAgICAgZj8udjAgPT09IDEgJiZcbiAgICAgIGY/LnUxID09PSAxICYmXG4gICAgICBmPy52MSA9PT0gMDtcbiAgICBpZiAoc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zKSB7XG4gICAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIH1cbiAgICBpZiAoaHdSZXBlYXQgJiYgdGhpcy51dk1hdHJpeD8ucXVhZCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmZ1bmN0aW9uIGJvb3RHYW1lKCk6IHZvaWQge1xuICBjb25zdCBwYXJlbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1yb290Jyk7XG4gIGlmICghcGFyZW50KSByZXR1cm47XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudCxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2U5ZjJlMScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtNZWFkb3dTY2VuZV0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogKGdhbWUpID0+IHtcbiAgICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9LFxuICB9O1xuXG4gIG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xufVxuXG5pZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbihib290R2FtZSkuY2F0Y2goYm9vdEdhbWUpO1xufSBlbHNlIHtcbiAgYm9vdEdhbWUoKTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBNZWFkb3dBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IFNUQUdFUywgVFJBSVRfQ0FUQUxPRyB9IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgeyBERUZBVUxUX1NBVkUsIGxvYWRTYXZlRGF0YSwgcGVyc2lzdFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgQnJpYXJDb25maWcsXG4gIENhbm9weUJyYW5jaENvbmZpZyxcbiAgQ2xlYXJpbmdDb25maWcsXG4gIFNhdmVEYXRhLFxuICBTdGFnZUNvbmZpZyxcbiAgVHJhaXRJZCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgTWVhZG93VUkgfSBmcm9tICcuLi91aSc7XG5cbmludGVyZmFjZSBBbmltTWFuaWZlc3Qge1xuICBvcmlnaW4/OiBbbnVtYmVyLCBudW1iZXJdO1xuICBjeWNsZVNlY29uZHM/OiBudW1iZXI7XG4gIHN0cmlkZUhlaWdodHM/OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDcml0dGVyQWN0b3Ige1xuICBraW5kOiAncmFiYml0JyB8ICdmb3gnIHwgJ2RlZXInO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIG1pblg6IG51bWJlcjtcbiAgbWF4WDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGRpcjogbnVtYmVyO1xuICBhbmltS2V5OiBzdHJpbmc7XG4gIG9uU2NyZWVuSGVpZ2h0OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCaXJkQWN0b3Ige1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIGhvbWVYOiBudW1iZXI7XG4gIGhvbWVZOiBudW1iZXI7XG4gIHBhdHJvbFJhZGl1czogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzd29vcGluZzogYm9vbGVhbjtcbiAgc3R1blRpbWVyOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBSYWluQWN0b3Ige1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbWluWDogbnVtYmVyO1xuICBtYXhYOiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgZGlyOiBudW1iZXI7XG4gIHdpZHRoOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCcmFuY2hBY3RvciB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBjZmc6IENhbm9weUJyYW5jaENvbmZpZztcbiAgY3VycmVudFg6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNlZWRTdGF0ZSB7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHRyYWl0czogVHJhaXRJZFtdO1xuICBpbldhdGVyOiBib29sZWFuO1xuICBoaXRjaENyaXR0ZXI6IENyaXR0ZXJBY3RvciB8IG51bGw7XG4gIHNvYWtlZFRpbWVyOiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgfCBudWxsO1xuICBzcGluQW5nbGU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEFtYmllbnRQdWZmIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuY29uc3QgQU5JTV9LRVlTID0gW1xuICAnYm90YW5pc3RfaWRsZScsXG4gICdib3RhbmlzdF90b3NzJyxcbiAgJ2JvdGFuaXN0X2NoZWVyJyxcbiAgJ2ZveF90cm90JyxcbiAgJ3JhYmJpdF9ob3AnLFxuICAnZGVlcl93YWxrJyxcbiAgJ2JpcmRfZmx5Jyxcbl0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjbGFzcyBNZWFkb3dTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgdWkhOiBNZWFkb3dVSTtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBNZWFkb3dBdWRpbygpO1xuICBwcml2YXRlIHNhdmU6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUsIGNvbXBsZXRlZFN0YWdlczogW10sIGNvbXBhbmlvbnM6IFtdIH07XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBzdGFnZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzdGFnZTogU3RhZ2VDb25maWcgPSBTVEFHRVNbMF07XG4gIHByaXZhdGUgY29sb25pemVkSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgYXR0YWNoZWRUcmFpdHM6IFRyYWl0SWRbXSA9IFsncGFyYWNodXRlJ107XG5cbiAgLy8gV29ybGQgbGF5ZXJzICYgdmlzdWFsc1xuICBwcml2YXRlIGJnU2t5ITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgYmdIaWxsc0ZhciE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGJnSGlsbHNNaWQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBncm91bmRUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgd29ybGRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGZ4R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYWltR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZm9nR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBib3RhbmlzdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgY3Jvd25TcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJvdGFuaXN0QnVzeSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgY3JpdHRlcnM6IENyaXR0ZXJBY3RvcltdID0gW107XG4gIHByaXZhdGUgYmlyZHM6IEJpcmRBY3RvcltdID0gW107XG4gIHByaXZhdGUgcmFpbkNsb3VkczogUmFpbkFjdG9yW10gPSBbXTtcbiAgcHJpdmF0ZSBicmFuY2hlczogQnJhbmNoQWN0b3JbXSA9IFtdO1xuICBwcml2YXRlIGNsZWFyaW5nQmxvb21zID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBjb21wYW5pb25zQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBmZWFzdENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgcHJpdmF0ZSBzZWVkOiBTZWVkU3RhdGUgPSB7XG4gICAgYWN0aXZlOiBmYWxzZSxcbiAgICB4OiAwLFxuICAgIHk6IDAsXG4gICAgdng6IDAsXG4gICAgdnk6IDAsXG4gICAgdHJhaXRzOiBbXSxcbiAgICBpbldhdGVyOiBmYWxzZSxcbiAgICBoaXRjaENyaXR0ZXI6IG51bGwsXG4gICAgc29ha2VkVGltZXI6IDAsXG4gICAgYWdlOiAwLFxuICAgIGNvbnRhaW5lcjogbnVsbCxcbiAgICBzcGluQW5nbGU6IDAsXG4gIH07XG5cbiAgLy8gQWltICYgY2FtZXJhIHN0YXRlXG4gIHByaXZhdGUgYWltQW5nbGVEZWcgPSAzODtcbiAgcHJpdmF0ZSBhaW1Qb3dlciA9IDAuNzI7XG4gIHByaXZhdGUgaXNEcmFnZ2luZ0FpbSA9IGZhbHNlO1xuICBwcml2YXRlIGlzUGFubmluZ0NhbWVyYSA9IGZhbHNlO1xuICBwcml2YXRlIHBhblN0YXJ0WCA9IDA7XG4gIHByaXZhdGUgcGFuQ2FtU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBzY291dGluZyA9IGZhbHNlO1xuICBwcml2YXRlIHNjb3V0VGltZXIgPSAwO1xuXG4gIC8vIFdlYXRoZXIgJiB0aW1lIHN0YXRlXG4gIHByaXZhdGUgZWxhcHNlZFNlYyA9IDA7XG4gIHByaXZhdGUgY3VycmVudFdpbmQgPSA0MDtcbiAgcHJpdmF0ZSBpc0dhbGVBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwdWZmczogQW1iaWVudFB1ZmZbXSA9IFtdO1xuICBwcml2YXRlIGxhc3RFdmVudCA9ICdyZWFkeSc7XG4gIHByaXZhdGUgc2NyZWVuU3RhdGU6ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBnYW1lcGFkTGF1bmNoTGF0Y2ggPSBmYWxzZTtcblxuICBwcml2YXRlIGFuaW1NZXRhID0gbmV3IE1hcDxzdHJpbmcsIEFuaW1NYW5pZmVzdD4oKTtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ01lYWRvd1NjZW5lJyB9KTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgLy8gQmFja2dyb3VuZHNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21lYWRvd19za3knLCAnYXNzZXRzL2JhY2tncm91bmRzL21lYWRvd19za3kucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtZWFkb3dfaGlsbHNfZmFyJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9tZWFkb3dfaGlsbHNfZmFyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWVhZG93X2hpbGxzX21pZCcsICdhc3NldHMvYmFja2dyb3VuZHMvbWVhZG93X2hpbGxzX21pZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dyb3VuZF9zb2lsJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9ncm91bmRfc29pbC5wbmcnKTtcblxuICAgIC8vIFN0YXRpYyBzcHJpdGVzICYgdHJhaXRzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdwYXJlbnRfdHJlZScsICdhc3NldHMvc3ByaXRlcy9wYXJlbnRfdHJlZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NlZWRfY29yZScsICdhc3NldHMvc3ByaXRlcy9zZWVkX2NvcmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0cmFpdF9wYXJhY2h1dGUnLCAnYXNzZXRzL3Nwcml0ZXMvdHJhaXRfcGFyYWNodXRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHJhaXRfc2FtYXJhJywgJ2Fzc2V0cy9zcHJpdGVzL3RyYWl0X3NhbWFyYS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyYWl0X2NvY29udXQnLCAnYXNzZXRzL3Nwcml0ZXMvdHJhaXRfY29jb251dC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyYWl0X2J1cnInLCAnYXNzZXRzL3Nwcml0ZXMvdHJhaXRfYnVyci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyYWl0X3NoZWxsJywgJ2Fzc2V0cy9zcHJpdGVzL3RyYWl0X3NoZWxsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ29sZGVuX2Jsb29tJywgJ2Fzc2V0cy9zcHJpdGVzL2dvbGRlbl9ibG9vbS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JyaWFyX3RoaWNrZXQnLCAnYXNzZXRzL3Nwcml0ZXMvYnJpYXJfdGhpY2tldC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JhaW5fY2xvdWQnLCAnYXNzZXRzL3Nwcml0ZXMvcmFpbl9jbG91ZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nhbm9weV9icmFuY2gnLCAnYXNzZXRzL3Nwcml0ZXMvY2Fub3B5X2JyYW5jaC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zsb3dlcl9jcm93bicsICdhc3NldHMvc3ByaXRlcy9mbG93ZXJfY3Jvd24ucG5nJyk7XG5cbiAgICAvLyBJbi1nYW1lIGlkbGUgZmFsbGJhY2tzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdib3RhbmlzdF9pZGxlX2ZhbGxiYWNrJywgJ2Fzc2V0cy9ib3RhbmlzdF9pZGxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZm94X2lkbGVfZmFsbGJhY2snLCAnYXNzZXRzL2ZveF9pZGxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmFiYml0X2lkbGVfZmFsbGJhY2snLCAnYXNzZXRzL3JhYmJpdF9pZGxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGVlcl9pZGxlX2ZhbGxiYWNrJywgJ2Fzc2V0cy9kZWVyX2lkbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiaXJkX2lkbGVfZmFsbGJhY2snLCAnYXNzZXRzL2JpcmRfaWRsZS5wbmcnKTtcblxuICAgIC8vIEFuaW1hdGVkIHNwcml0ZSBwYWNrc1xuICAgIGZvciAoY29uc3Qga2V5IG9mIEFOSU1fS0VZUykge1xuICAgICAgdGhpcy5sb2FkLnBhY2soYCR7a2V5fV9wYWNrYCwgYGFzc2V0cy8ke2tleX0vcGFjay5qc29uYCk7XG4gICAgfVxuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5ib3RhbmlzdEJ1c3kgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3V0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5pc0RyYWdnaW5nQWltID0gZmFsc2U7XG4gICAgdGhpcy5pc1Bhbm5pbmdDYW1lcmEgPSBmYWxzZTtcbiAgICB0aGlzLnBhblN0YXJ0WCA9IDA7XG4gICAgdGhpcy5wYW5DYW1TdGFydFggPSAwO1xuICAgIHRoaXMuZWxhcHNlZFNlYyA9IDA7XG5cbiAgICAvLyBDYWNoZSBhbmltYXRpb24gbWV0YWRhdGFcbiAgICB0aGlzLmFuaW1NZXRhLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBrZXkgb2YgQU5JTV9LRVlTKSB7XG4gICAgICBjb25zdCBqc29uID0gdGhpcy5jYWNoZS5qc29uLmdldChgJHtrZXl9X19hbmltc2ApIGFzIEFuaW1NYW5pZmVzdCB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChqc29uKSB7XG4gICAgICAgIHRoaXMuYW5pbU1ldGEuc2V0KGtleSwganNvbik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUGFyYWxsYXggYmFja2dyb3VuZHM6IGZ1bGwtYmxlZWQgc2t5ICsgYm90dG9tLWFuY2hvcmVkIGhpbGxzIHBpbm5lZCB0byBncm91bmRZXG4gICAgdGhpcy5iZ1NreSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgMjYwMCwgMTAyNCwgJ21lYWRvd19za3knKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldFNjcm9sbEZhY3RvcigwLCAwKTtcbiAgICB0aGlzLmJnSGlsbHNGYXIgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDU5OCwgMjYwMCwgNzIwLCAnbWVhZG93X2hpbGxzX2ZhcicpLnNldE9yaWdpbigwLjUsIDEpLnNldFNjcm9sbEZhY3RvcigwLCAxKTtcbiAgICB0aGlzLmJnSGlsbHNNaWQgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDYwOCwgMjYwMCwgNjgwLCAnbWVhZG93X2hpbGxzX21pZCcpLnNldE9yaWdpbigwLjUsIDEpLnNldFNjcm9sbEZhY3RvcigwLCAxKTtcblxuICAgIHRoaXMud29ybGRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5ncm91bmRUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCA1OTAsIDI2MDAsIDI4MCwgJ2dyb3VuZF9zb2lsJykuc2V0T3JpZ2luKDAsIDApO1xuICAgIHRoaXMuZnhHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5haW1HcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5mb2dHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLmNvbXBhbmlvbnNDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5mZWFzdENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIC8vIEVuc3VyZSBwcm9wZXIgZGVwdGggbGF5ZXJpbmdcbiAgICB0aGlzLmJnU2t5LnNldERlcHRoKDApO1xuICAgIHRoaXMuYmdIaWxsc0Zhci5zZXREZXB0aCgxKTtcbiAgICB0aGlzLmJnSGlsbHNNaWQuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5ncm91bmRUaWxlLnNldERlcHRoKDMpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5jb21wYW5pb25zQ29udGFpbmVyLnNldERlcHRoKDcpO1xuICAgIHRoaXMuZmVhc3RDb250YWluZXIuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5meEdyYXBoaWNzLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmFpbUdyYXBoaWNzLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLmZvZ0dyYXBoaWNzLnNldERlcHRoKDE2KTtcblxuICAgIC8vIEluaXRpYWxpemUgYW1iaWVudCBkYW5kZWxpb24gcHVmZnNcbiAgICB0aGlzLnB1ZmZzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyODsgaSsrKSB7XG4gICAgICB0aGlzLnB1ZmZzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogMjQwMCxcbiAgICAgICAgeTogODAgKyBNYXRoLnJhbmRvbSgpICogNDgwLFxuICAgICAgICB2eDogMTQgKyBNYXRoLnJhbmRvbSgpICogMjIsXG4gICAgICAgIHZ5OiAtNSArIE1hdGgucmFuZG9tKCkgKiAxMCxcbiAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgICAgYWxwaGE6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC40LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQmluZCBVSVxuICAgIHRoaXMudWkgPSBuZXcgTWVhZG93VUkoe1xuICAgICAgb25TdGFydEdhbWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcbiAgICAgICAgdGhpcy51aS5zaG93VG9hc3QodGhpcy5zdGFnZS50aXAsIGZhbHNlLCAzNjAwKTtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICB9LFxuICAgICAgb25BdHRhY2hUcmFpdDogKHRyYWl0KSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuYXR0YWNoVHJhaXQodHJhaXQpO1xuICAgICAgfSxcbiAgICAgIG9uUmVtb3ZlU2xvdDogKHNsb3RJZHgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5yZW1vdmVTbG90KHNsb3RJZHgpO1xuICAgICAgfSxcbiAgICAgIG9uTGF1bmNoU2VlZDogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLmxhdW5jaFNlZWQoKTtcbiAgICAgIH0sXG4gICAgICBvblJlc2V0U2VlZDogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLnJlc2V0QWN0aXZlU2VlZCgnRnJlc2ggc2VlZCBwb2QgcmVhZHkhJyk7XG4gICAgICB9LFxuICAgICAgb25TY291dE1lYWRvdzogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLnN0YXJ0U2NvdXRQYW4oKTtcbiAgICAgIH0sXG4gICAgICBvblNlbGVjdFN0YWdlOiAoaWR4KSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMubG9hZFN0YWdlKGlkeCk7XG4gICAgICB9LFxuICAgICAgb25Ub2dnbGVBdWRpbzogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICBjb25zdCBuZXh0TXV0ZWQgPSAhdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQobmV4dE11dGVkKTtcbiAgICAgICAgdGhpcy5zYXZlLm11dGVkID0gbmV4dE11dGVkO1xuICAgICAgICB0aGlzLnVpLnNldE11dGVkTGFiZWwobmV4dE11dGVkKTtcbiAgICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZSk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy5zZXR1cElucHV0cygpO1xuICAgIHRoaXMubG9hZFN0YWdlKDApO1xuICAgIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIHJlc2l6ZSBoYW5kbGluZ1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKSB7XG4gICAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSgpO1xuICAgICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBudWxsO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCBwcm9ncmVzcyBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICAgIHRoaXMuc2F2ZSA9IGxvYWRlZDtcbiAgICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQodGhpcy5zYXZlLm11dGVkKTtcbiAgICAgIHRoaXMudWkuc2V0TXV0ZWRMYWJlbCh0aGlzLnNhdmUubXV0ZWQpO1xuICAgICAgdGhpcy5yZWZyZXNoQ29tcGFuaW9uc0FuZENyb3duKCk7XG4gICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QXZhaWxhYmxlU2xvdHMoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gTWF0aC5taW4oMywgMSArIHRoaXMuc2F2ZS5hbmNpZW50U3Byb3V0cyk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlTcHJpdGVBbmltKHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZSwga2V5OiBzdHJpbmcsIGlnbm9yZUlmUGxheWluZyA9IHRydWUpOiB2b2lkIHtcbiAgICBjb25zdCBtZXRhID0gdGhpcy5hbmltTWV0YS5nZXQoa2V5KTtcbiAgICBjb25zdCBveCA9IG1ldGE/Lm9yaWdpbj8uWzBdID8/IDAuNTtcbiAgICBjb25zdCBveSA9IG1ldGE/Lm9yaWdpbj8uWzFdID8/IDAuOTY7XG4gICAgc3ByaXRlLnNldE9yaWdpbihveCwgb3kpO1xuICAgIHNwcml0ZS5zZXRTY2FsZSgxKTtcbiAgICBpZiAodGhpcy5hbmltcy5leGlzdHMoa2V5KSkge1xuICAgICAgc3ByaXRlLnBsYXkoa2V5LCBpZ25vcmVJZlBsYXlpbmcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9hZFN0YWdlKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YWdlSW5kZXggPSBQaGFzZXIuTWF0aC5DbGFtcChpbmRleCwgMCwgU1RBR0VTLmxlbmd0aCAtIDEpO1xuICAgIHRoaXMuc3RhZ2UgPSBTVEFHRVNbdGhpcy5zdGFnZUluZGV4XTtcbiAgICB0aGlzLmNvbG9uaXplZElkcy5jbGVhcigpO1xuICAgIHRoaXMuY2xlYXJBY3RpdmVTZWVkKCk7XG4gICAgdGhpcy5zY291dGluZyA9IGZhbHNlO1xuXG4gICAgLy8gQ2xlYXIgcHJldmlvdXMgd29ybGQgb2JqZWN0c1xuICAgIHRoaXMud29ybGRDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMuY3JpdHRlcnMgPSBbXTtcbiAgICB0aGlzLmJpcmRzID0gW107XG4gICAgdGhpcy5yYWluQ2xvdWRzID0gW107XG4gICAgdGhpcy5icmFuY2hlcyA9IFtdO1xuICAgIHRoaXMuY2xlYXJpbmdCbG9vbXMuY2xlYXIoKTtcblxuICAgIGNvbnN0IHMgPSB0aGlzLnN0YWdlO1xuICAgIHRoaXMuZ3JvdW5kVGlsZS5zZXRQb3NpdGlvbigwLCBzLmdyb3VuZFkpLnNldFNpemUocy53b3JsZFdpZHRoICsgMjAwLCAzMjApO1xuXG4gICAgLy8gUGFyZW50IHRyZWUgb24gdGhlIGhpbGxzaWRlIGxlZnRcbiAgICBjb25zdCB0cmVlID0gdGhpcy5hZGQuaW1hZ2Uocy5ib3RhbmlzdFggLSA2MCwgcy5ncm91bmRZICsgMTgsICdwYXJlbnRfdHJlZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXRTY2FsZSgwLjc2KTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZCh0cmVlKTtcblxuICAgIC8vIEJvdGFuaXN0IG9uIHRoZSBsb29rb3V0IHBsYXRmb3JtXG4gICAgY29uc3QgYm90VGV4ID0gdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2JvdGFuaXN0X2lkbGVfX2YwMDAnKVxuICAgICAgPyAnYm90YW5pc3RfaWRsZV9fZjAwMCdcbiAgICAgIDogJ2JvdGFuaXN0X2lkbGVfZmFsbGJhY2snO1xuICAgIHRoaXMuYm90YW5pc3QgPSB0aGlzLmFkZC5zcHJpdGUocy5ib3RhbmlzdFgsIHMuYm90YW5pc3RZLCBib3RUZXgpO1xuICAgIHRoaXMucGxheVNwcml0ZUFuaW0odGhpcy5ib3RhbmlzdCwgJ2JvdGFuaXN0X2lkbGUnLCBmYWxzZSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQodGhpcy5ib3RhbmlzdCk7XG5cbiAgICAvLyBDcm93biBzcHJpdGUgKHZpc2libGUgaWYgdW5sb2NrZWQpXG4gICAgdGhpcy5jcm93blNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHMuYm90YW5pc3RYLCBzLmJvdGFuaXN0WSAtIDk0LCAnZmxvd2VyX2Nyb3duJylcbiAgICAgIC5zZXRTY2FsZSgwLjE4KVxuICAgICAgLnNldFZpc2libGUodGhpcy5zYXZlLmNyb3duVW5sb2NrZWQpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHRoaXMuY3Jvd25TcHJpdGUpO1xuXG4gICAgLy8gQ2xlYXJpbmdzIGxhYmVscyAmIHN1bmxpdCBzb2lsIG1hcmtlcnNcbiAgICBmb3IgKGNvbnN0IGMgb2Ygcy5jbGVhcmluZ3MpIHtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGQudGV4dChjLngsIGMueSArIDI0LCBjLmxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjllNicsXG4gICAgICAgIHN0cm9rZTogJyMzYTJiMWMnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41LCAwKTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKGxhYmVsKTtcbiAgICB9XG5cbiAgICAvLyBTaGFkZSB6b25lIGxhYmVsIHVuZGVyIHBhcmVudCBvYWtcbiAgICBjb25zdCBzaGFkZUxhYmVsID0gdGhpcy5hZGQudGV4dChzLnNoYWRlRW5kWCAtIDExNSwgcy5ncm91bmRZICsgMjQsICdQYXJlbnQgVHJlZSBTaGFkZScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgY29sb3I6ICcjZGNlOGQ1JyxcbiAgICAgIHN0cm9rZTogJyMyNTMzMjInLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDApO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHNoYWRlTGFiZWwpO1xuXG4gICAgLy8gT3Zlcmdyb3duIEJyaWFyc1xuICAgIGZvciAoY29uc3QgYiBvZiBzLmJyaWFycykge1xuICAgICAgY29uc3QgYnJpYXIgPSB0aGlzLmFkZC5pbWFnZShiLngsIGIueSArIDgsICdicmlhcl90aGlja2V0JylcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZShiLndpZHRoICsgMjAsIGIuaGVpZ2h0ICsgMTYpO1xuICAgICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQoYnJpYXIpO1xuICAgIH1cblxuICAgIC8vIFdvb2RsYW5kIENyaXR0ZXJzXG4gICAgZm9yIChjb25zdCBjQ2ZnIG9mIHMuY3JpdHRlcnMpIHtcbiAgICAgIGNvbnN0IGFuaW1LZXkgPVxuICAgICAgICBjQ2ZnLmtpbmQgPT09ICdyYWJiaXQnID8gJ3JhYmJpdF9ob3AnIDogY0NmZy5raW5kID09PSAnZm94JyA/ICdmb3hfdHJvdCcgOiAnZGVlcl93YWxrJztcbiAgICAgIGNvbnN0IGZhbGxiYWNrID0gYCR7Y0NmZy5raW5kfV9pZGxlX2ZhbGxiYWNrYDtcbiAgICAgIGNvbnN0IHRleEtleSA9IHRoaXMudGV4dHVyZXMuZXhpc3RzKGAke2FuaW1LZXl9X19mMDAwYCkgPyBgJHthbmltS2V5fV9fZjAwMGAgOiBmYWxsYmFjaztcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuc3ByaXRlKGNDZmcuc3RhcnRYLCBjQ2ZnLnkgKyA0LCB0ZXhLZXkpO1xuICAgICAgdGhpcy5wbGF5U3ByaXRlQW5pbShzcCwgYW5pbUtleSwgZmFsc2UpO1xuICAgICAgY29uc3Qgb25TY3JlZW5IID0gY0NmZy5raW5kID09PSAncmFiYml0JyA/IDU0IDogY0NmZy5raW5kID09PSAnZm94JyA/IDY4IDogOTY7XG4gICAgICBjb25zdCBtZXRhID0gdGhpcy5hbmltTWV0YS5nZXQoYW5pbUtleSk7XG4gICAgICBjb25zdCBjeWNsZVNlYyA9IG1ldGE/LmN5Y2xlU2Vjb25kcyA/PyAwLjY7XG4gICAgICBjb25zdCBzdHJpZGUgPSBtZXRhPy5zdHJpZGVIZWlnaHRzID8/IDEuMDtcbiAgICAgIGNvbnN0IHJhdGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgoY0NmZy5zcGVlZCAqIGN5Y2xlU2VjKSAvIChzdHJpZGUgKiBvblNjcmVlbkgpLCAwLjYsIDIuMCk7XG4gICAgICBzcC5hbmltcy50aW1lU2NhbGUgPSByYXRlO1xuXG4gICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChzcCk7XG4gICAgICB0aGlzLmNyaXR0ZXJzLnB1c2goe1xuICAgICAgICBraW5kOiBjQ2ZnLmtpbmQsXG4gICAgICAgIHNwcml0ZTogc3AsXG4gICAgICAgIG1pblg6IGNDZmcubWluWCxcbiAgICAgICAgbWF4WDogY0NmZy5tYXhYLFxuICAgICAgICB5OiBjQ2ZnLnksXG4gICAgICAgIHNwZWVkOiBjQ2ZnLnNwZWVkLFxuICAgICAgICBkaXI6IDEsXG4gICAgICAgIGFuaW1LZXksXG4gICAgICAgIG9uU2NyZWVuSGVpZ2h0OiBvblNjcmVlbkgsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBQYXNzaW5nIFJhaW4gQ2xvdWRzXG4gICAgZm9yIChjb25zdCByYyBvZiBzLnJhaW5DbG91ZHMpIHtcbiAgICAgIGNvbnN0IGNsb3VkID0gdGhpcy5hZGQuaW1hZ2UoKHJjLm1pblggKyByYy5tYXhYKSAqIDAuNSwgcmMueSwgJ3JhaW5fY2xvdWQnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0RGlzcGxheVNpemUocmMud2lkdGggKyA0NSwgMTI1KTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKGNsb3VkKTtcbiAgICAgIHRoaXMucmFpbkNsb3Vkcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBjbG91ZCxcbiAgICAgICAgbWluWDogcmMubWluWCxcbiAgICAgICAgbWF4WDogcmMubWF4WCxcbiAgICAgICAgeTogcmMueSxcbiAgICAgICAgc3BlZWQ6IHJjLnNwZWVkLFxuICAgICAgICBkaXI6IDEsXG4gICAgICAgIHdpZHRoOiByYy53aWR0aCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEh1bmdyeSBCaXJkc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcy5iaXJkcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYkNmZyA9IHMuYmlyZHNbaV07XG4gICAgICBjb25zdCB0ZXhLZXkgPSB0aGlzLnRleHR1cmVzLmV4aXN0cygnYmlyZF9mbHlfX2YwMDAnKSA/ICdiaXJkX2ZseV9fZjAwMCcgOiAnYmlyZF9pZGxlX2ZhbGxiYWNrJztcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuc3ByaXRlKGJDZmcuaG9tZVgsIGJDZmcuaG9tZVksIHRleEtleSk7XG4gICAgICB0aGlzLnBsYXlTcHJpdGVBbmltKHNwLCAnYmlyZF9mbHknLCBmYWxzZSk7XG4gICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChzcCk7XG4gICAgICB0aGlzLmJpcmRzLnB1c2goe1xuICAgICAgICBzcHJpdGU6IHNwLFxuICAgICAgICBob21lWDogYkNmZy5ob21lWCxcbiAgICAgICAgaG9tZVk6IGJDZmcuaG9tZVksXG4gICAgICAgIHBhdHJvbFJhZGl1czogYkNmZy5wYXRyb2xSYWRpdXMsXG4gICAgICAgIHNwZWVkOiBiQ2ZnLnNwZWVkLFxuICAgICAgICBwaGFzZTogaSAqIDEuOSxcbiAgICAgICAgc3dvb3Bpbmc6IGZhbHNlLFxuICAgICAgICBzdHVuVGltZXI6IDAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBDbG9zaW5nIENhbm9weSBCcmFuY2hlc1xuICAgIGZvciAoY29uc3QgY2Igb2Ygcy5jYW5vcHlCcmFuY2hlcykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZShjYi5vcGVuWCwgY2IueSwgJ2Nhbm9weV9icmFuY2gnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuMTUsIDAuNSlcbiAgICAgICAgLnNldEZsaXBYKHRydWUpXG4gICAgICAgIC5zZXRTY2FsZSgwLjY4KTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHNwKTtcbiAgICAgIHRoaXMuYnJhbmNoZXMucHVzaCh7XG4gICAgICAgIHNwcml0ZTogc3AsXG4gICAgICAgIGNmZzogY2IsXG4gICAgICAgIGN1cnJlbnRYOiBjYi5vcGVuWCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIERlZmF1bHQgaGVscGZ1bCB0cmFpdCBmb3IgdGhlIHN0YWdlIGlmIHNsb3RzIGVtcHR5IG9yIGxvY2tlZFxuICAgIGNvbnN0IG1heFN0YWdlUmVhY2hlZCA9IE1hdGgubWF4KHRoaXMuc3RhZ2VJbmRleCwgdGhpcy5zYXZlLnVubG9ja2VkU3RhZ2UpO1xuICAgIHRoaXMuYXR0YWNoZWRUcmFpdHMgPSB0aGlzLmF0dGFjaGVkVHJhaXRzLmZpbHRlcigodCkgPT4ge1xuICAgICAgY29uc3QgbWV0YSA9IFRSQUlUX0NBVEFMT0cuZmluZCgobSkgPT4gbS5pZCA9PT0gdCk7XG4gICAgICByZXR1cm4gbWV0YSAmJiBtZXRhLnVubG9ja1N0YWdlIDw9IG1heFN0YWdlUmVhY2hlZDtcbiAgICB9KTtcbiAgICBjb25zdCBzbG90cyA9IHRoaXMuZ2V0QXZhaWxhYmxlU2xvdHMoKTtcbiAgICBpZiAodGhpcy5hdHRhY2hlZFRyYWl0cy5sZW5ndGggPiBzbG90cykge1xuICAgICAgdGhpcy5hdHRhY2hlZFRyYWl0cyA9IHRoaXMuYXR0YWNoZWRUcmFpdHMuc2xpY2UoMCwgc2xvdHMpO1xuICAgIH1cbiAgICBpZiAodGhpcy5hdHRhY2hlZFRyYWl0cy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnN0IHN1Z2dlc3RlZDogVHJhaXRJZCA9XG4gICAgICAgIHRoaXMuc3RhZ2VJbmRleCA9PT0gMSA/ICdjb2NvbnV0JyA6IHRoaXMuc3RhZ2VJbmRleCA9PT0gMiA/ICdidXJyJyA6ICdwYXJhY2h1dGUnO1xuICAgICAgdGhpcy5hdHRhY2hlZFRyYWl0cyA9IFtzdWdnZXN0ZWRdO1xuICAgIH1cblxuICAgIC8vIFJlc2V0IGNhbWVyYSB0byBib3RhbmlzdFxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJvdW5kcygwLCAwLCBzLndvcmxkV2lkdGgsIDcyMCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWCA9IDA7XG5cbiAgICB0aGlzLnJlZnJlc2hDb21wYW5pb25zQW5kQ3Jvd24oKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdChzLnRpcCwgZmFsc2UsIDM2MDApO1xuICAgIH1cbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaENvbXBhbmlvbnNBbmRDcm93bigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jcm93blNwcml0ZSkge1xuICAgICAgdGhpcy5jcm93blNwcml0ZS5zZXRWaXNpYmxlKHRoaXMuc2F2ZS5jcm93blVubG9ja2VkKTtcbiAgICB9XG4gICAgdGhpcy5jb21wYW5pb25zQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCBiYXNlWCA9IHRoaXMuc3RhZ2UuYm90YW5pc3RYIC0gMTU1O1xuICAgIGNvbnN0IGJhc2VZID0gdGhpcy5zdGFnZS5ncm91bmRZICsgNDtcbiAgICB0aGlzLnNhdmUuY29tcGFuaW9ucy5mb3JFYWNoKChjb21wLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGFuaW1LZXkgPSBjb21wID09PSAncmFiYml0JyA/ICdyYWJiaXRfaG9wJyA6IGNvbXAgPT09ICdmb3gnID8gJ2ZveF90cm90JyA6ICdkZWVyX3dhbGsnO1xuICAgICAgY29uc3QgZmFsbGJhY2sgPSBgJHtjb21wfV9pZGxlX2ZhbGxiYWNrYDtcbiAgICAgIGNvbnN0IHRleEtleSA9IHRoaXMudGV4dHVyZXMuZXhpc3RzKGAke2FuaW1LZXl9X19mMDAwYCkgPyBgJHthbmltS2V5fV9fZjAwMGAgOiBmYWxsYmFjaztcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuc3ByaXRlKGJhc2VYICsgaWR4ICogNTQsIGJhc2VZLCB0ZXhLZXkpO1xuICAgICAgdGhpcy5wbGF5U3ByaXRlQW5pbShzcCwgYW5pbUtleSwgZmFsc2UpO1xuICAgICAgc3AuYW5pbXMudGltZVNjYWxlID0gMC42NTtcbiAgICAgIHRoaXMuY29tcGFuaW9uc0NvbnRhaW5lci5hZGQoc3ApO1xuICAgIH0pO1xuXG4gICAgLy8gSWYgYWxsIDUgc3RhZ2VzIGNvbXBsZXRlZCwgc2hvdyBHcmFuZCBDYW5vcHkgQmxvb21zICYgRmVhc3QgZGVjb3JhdGlvbnMhXG4gICAgdGhpcy5mZWFzdENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgaWYgKHRoaXMuc2F2ZS5jcm93blVubG9ja2VkKSB7XG4gICAgICBjb25zdCBwb3NpdGlvbnMgPSBbMTUwLCAyMzAsIDMyMCwgNDAwXTtcbiAgICAgIHBvc2l0aW9ucy5mb3JFYWNoKChweCwgaSkgPT4ge1xuICAgICAgICBjb25zdCBibG9vbSA9IHRoaXMuYWRkLmltYWdlKHB4LCB0aGlzLnN0YWdlLmdyb3VuZFkgLSA0IC0gKGkgJSAyKSAqIDEwLCAnZ29sZGVuX2Jsb29tJylcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgICAgICAuc2V0U2NhbGUoMC4yNCArIChpICUgMikgKiAwLjA1KTtcbiAgICAgICAgdGhpcy5mZWFzdENvbnRhaW5lci5hZGQoYmxvb20pO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYW1lcmFMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgLy8gU2NhbGUgdmVydGljYWxseSBzbyB0aGUgNzIwcHggd29ybGQgaGVpZ2h0IGZpbGxzIHZpZXdwb3J0IG5pY2VseSB3aXRob3V0IGNyb3BwaW5nXG4gICAgY29uc3Qgem9vbSA9IFBoYXNlci5NYXRoLkNsYW1wKGggLyA3MjAsIDAuNTQsIDEuMzUpO1xuICAgIGNhbS5zZXRab29tKHpvb20pO1xuICAgIGNhbS5zZXRCb3VuZHMoMCwgMCwgdGhpcy5zdGFnZS53b3JsZFdpZHRoLCA3MjApO1xuICAgIC8vIEtlZXAgZ3JvdW5kIG5pY2VseSBhYm92ZSBib3R0b20gd29ya3Nob3AgdHJheVxuICAgIGNvbnN0IHZpc2libGVIID0gaCAvIHpvb207XG4gICAgY29uc3QgdGFyZ2V0U2Nyb2xsWSA9IDcyMCAtIHZpc2libGVIO1xuICAgIGNhbS5zY3JvbGxZID0gTWF0aC5tYXgoMCwgdGFyZ2V0U2Nyb2xsWSAqIDAuNSk7XG5cbiAgICBjb25zdCBjeCA9IHcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoICogMC41O1xuICAgIGNvbnN0IGNvdmVyVyA9IHcgLyB6b29tICsgMjQwO1xuICAgIGNvbnN0IGNvdmVySCA9IGggLyB6b29tICsgMjQwO1xuICAgIGNvbnN0IHNreVNjYWxlID0gY292ZXJIIC8gMTAyNDtcbiAgICB0aGlzLmJnU2t5LnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0U2l6ZShjb3ZlclcsIGNvdmVySCkuc2V0VGlsZVNjYWxlKHNreVNjYWxlLCBza3lTY2FsZSk7XG5cbiAgICBjb25zdCBmYXJIID0gNjIwO1xuICAgIGNvbnN0IGZhclNjYWxlID0gZmFySCAvIDEwMjQ7XG4gICAgdGhpcy5iZ0hpbGxzRmFyLnNldFBvc2l0aW9uKGN4LCB0aGlzLnN0YWdlLmdyb3VuZFkgKyA2KS5zZXRTaXplKGNvdmVyVywgZmFySCkuc2V0VGlsZVNjYWxlKGZhclNjYWxlLCBmYXJTY2FsZSk7XG5cbiAgICBjb25zdCBtaWRIID0gNTQwO1xuICAgIGNvbnN0IG1pZFNjYWxlID0gbWlkSCAvIDEwMjQ7XG4gICAgdGhpcy5iZ0hpbGxzTWlkLnNldFBvc2l0aW9uKGN4LCB0aGlzLnN0YWdlLmdyb3VuZFkgKyAxMikuc2V0U2l6ZShjb3ZlclcsIG1pZEgpLnNldFRpbGVTY2FsZShtaWRTY2FsZSwgbWlkU2NhbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0cygpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnVpLmlzTW9kYWxWaXNpYmxlKCkpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG5cbiAgICAgIGNvbnN0IHdvcmxkUHQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGNvbnN0IGRpc3RUb0JvdGFuaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihcbiAgICAgICAgd29ybGRQdC54LFxuICAgICAgICB3b3JsZFB0LnksXG4gICAgICAgIHRoaXMuc3RhZ2UuYm90YW5pc3RYICsgMjAsXG4gICAgICAgIHRoaXMuc3RhZ2UuYm90YW5pc3RZIC0gNDVcbiAgICAgICk7XG5cbiAgICAgIGlmICghdGhpcy5zZWVkLmFjdGl2ZSAmJiAoZGlzdFRvQm90YW5pc3QgPCAyNjAgfHwgd29ybGRQdC54IDwgdGhpcy5zdGFnZS5ib3RhbmlzdFggKyAyODApKSB7XG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZ0FpbSA9IHRydWU7XG4gICAgICAgIHRoaXMuc2NvdXRpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy51cGRhdGVBaW1Gcm9tV29ybGRQb2ludCh3b3JsZFB0LngsIHdvcmxkUHQueSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmlzUGFubmluZ0NhbWVyYSA9IHRydWU7XG4gICAgICAgIHRoaXMuc2NvdXRpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5wYW5TdGFydFggPSBwb2ludGVyLng7XG4gICAgICAgIHRoaXMucGFuQ2FtU3RhcnRYID0gdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5pc0RyYWdnaW5nQWltKSB7XG4gICAgICAgIGNvbnN0IHdvcmxkUHQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgdGhpcy51cGRhdGVBaW1Gcm9tV29ybGRQb2ludCh3b3JsZFB0LngsIHdvcmxkUHQueSk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuaXNQYW5uaW5nQ2FtZXJhICYmIHBvaW50ZXIuaXNEb3duKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gKHRoaXMucGFuU3RhcnRYIC0gcG9pbnRlci54KSAvIHRoaXMuY2FtZXJhcy5tYWluLnpvb207XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFggPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgICAgICB0aGlzLnBhbkNhbVN0YXJ0WCArIGR4LFxuICAgICAgICAgIDAsXG4gICAgICAgICAgTWF0aC5tYXgoMCwgdGhpcy5zdGFnZS53b3JsZFdpZHRoIC0gdGhpcy5zY2FsZS53aWR0aCAvIHRoaXMuY2FtZXJhcy5tYWluLnpvb20pXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5pc0RyYWdnaW5nQWltKSB7XG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZ0FpbSA9IGZhbHNlO1xuICAgICAgICBpZiAoIXRoaXMuc2VlZC5hY3RpdmUgJiYgdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy5sYXVuY2hTZWVkKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuaXNQYW5uaW5nQ2FtZXJhID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnVpLmlzVGl0bGVWaXNpYmxlKCkpIHtcbiAgICAgICAgdGhpcy51aS5oaWRlVGl0bGUoKTtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcbiAgICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycgJiYgIXRoaXMudWkuaXNNb2RhbFZpc2libGUoKSkge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICBpZiAoIXRoaXMuc2VlZC5hY3RpdmUpIHRoaXMubGF1bmNoU2VlZCgpO1xuICAgICAgICBlbHNlIHRoaXMucmVzZXRBY3RpdmVTZWVkKCdGcmVzaCBzZWVkIHBvZCByZWFkeSEnKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMucmVzZXRBY3RpdmVTZWVkKCdGcmVzaCBzZWVkIHBvZCByZWFkeSEnKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQWltRnJvbVdvcmxkUG9pbnQod3g6IG51bWJlciwgd3k6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG9yaWdpblggPSB0aGlzLnN0YWdlLmJvdGFuaXN0WCArIDI2O1xuICAgIGNvbnN0IG9yaWdpblkgPSB0aGlzLnN0YWdlLmJvdGFuaXN0WSAtIDU4O1xuICAgIC8vIEFsbG93IGVpdGhlciBmb3J3YXJkLWFpbWluZyAocG9pbnRpbmcgdG93YXJkIHRhcmdldCkgb3Igc2xpbmdzaG90IHB1bGxiYWNrXG4gICAgbGV0IGR4ID0gd3ggLSBvcmlnaW5YO1xuICAgIGxldCBkeSA9IG9yaWdpblkgLSB3eTtcbiAgICBpZiAoZHggPCAtMjApIHtcbiAgICAgIC8vIFNsaW5nc2hvdCBwdWxsYmFjayBtb2RlXG4gICAgICBkeCA9IC1keDtcbiAgICAgIGR5ID0gLWR5O1xuICAgIH1cbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgIGNvbnN0IGFuZ2xlID0gUGhhc2VyLk1hdGguUmFkVG9EZWcoTWF0aC5hdGFuMihkeSwgTWF0aC5tYXgoMTgsIGR4KSkpO1xuICAgIHRoaXMuYWltQW5nbGVEZWcgPSBQaGFzZXIuTWF0aC5DbGFtcChhbmdsZSwgLTEyLCA3NCk7XG4gICAgdGhpcy5haW1Qb3dlciA9IFBoYXNlci5NYXRoLkNsYW1wKGRpc3QgLyAyMjAsIDAuMzUsIDEuMCk7XG4gIH1cblxuICBwdWJsaWMgYXR0YWNoVHJhaXQodHJhaXQ6IFRyYWl0SWQpOiB2b2lkIHtcbiAgICBjb25zdCBtZXRhID0gVFJBSVRfQ0FUQUxPRy5maW5kKCh0KSA9PiB0LmlkID09PSB0cmFpdCk7XG4gICAgY29uc3QgbWF4U3RhZ2VSZWFjaGVkID0gTWF0aC5tYXgodGhpcy5zdGFnZUluZGV4LCB0aGlzLnNhdmUudW5sb2NrZWRTdGFnZSk7XG4gICAgaWYgKCFtZXRhIHx8IG1ldGEudW5sb2NrU3RhZ2UgPiBtYXhTdGFnZVJlYWNoZWQpIHJldHVybjtcblxuICAgIGNvbnN0IGV4aXN0aW5nSWR4ID0gdGhpcy5hdHRhY2hlZFRyYWl0cy5pbmRleE9mKHRyYWl0KTtcbiAgICBpZiAoZXhpc3RpbmdJZHggPj0gMCkge1xuICAgICAgLy8gQ2xpY2tpbmcgYW4gYWxyZWFkeS1hdHRhY2hlZCB0cmFpdCByZW1vdmVzIGl0IGlmID4gMFxuICAgICAgdGhpcy5hdHRhY2hlZFRyYWl0cy5zcGxpY2UoZXhpc3RpbmdJZHgsIDEpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdhdHRhY2gnLCAwLjQ1KTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc2xvdHMgPSB0aGlzLmdldEF2YWlsYWJsZVNsb3RzKCk7XG4gICAgaWYgKHRoaXMuYXR0YWNoZWRUcmFpdHMubGVuZ3RoID49IHNsb3RzKSB7XG4gICAgICAvLyBSZXBsYWNlIHRoZSBvbGRlc3QgdHJhaXQgZm9yIGVmZm9ydGxlc3MgSy1HNCBzd2FwcGluZ1xuICAgICAgdGhpcy5hdHRhY2hlZFRyYWl0cy5zaGlmdCgpO1xuICAgIH1cbiAgICB0aGlzLmF0dGFjaGVkVHJhaXRzLnB1c2godHJhaXQpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnYXR0YWNoJywgMC41NSk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbW92ZVNsb3Qoc2xvdElkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHNsb3RJZHggPj0gMCAmJiBzbG90SWR4IDwgdGhpcy5hdHRhY2hlZFRyYWl0cy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuYXR0YWNoZWRUcmFpdHMuc3BsaWNlKHNsb3RJZHgsIDEpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdhdHRhY2gnLCAwLjQpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0U2NvdXRQYW4oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VlZC5hY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLnNjb3V0aW5nID0gdHJ1ZTtcbiAgICB0aGlzLnNjb3V0VGltZXIgPSAwO1xuICB9XG5cbiAgcHVibGljIGxhdW5jaFNlZWQoYW5nbGVEZWc/OiBudW1iZXIsIHBvd2VyPzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VlZC5hY3RpdmUpIHJldHVybjtcbiAgICBpZiAodHlwZW9mIGFuZ2xlRGVnID09PSAnbnVtYmVyJykgdGhpcy5haW1BbmdsZURlZyA9IFBoYXNlci5NYXRoLkNsYW1wKGFuZ2xlRGVnLCAtMTIsIDc0KTtcbiAgICBpZiAodHlwZW9mIHBvd2VyID09PSAnbnVtYmVyJykgdGhpcy5haW1Qb3dlciA9IFBoYXNlci5NYXRoLkNsYW1wKHBvd2VyLCAwLjMsIDEuMCk7XG5cbiAgICB0aGlzLnNjb3V0aW5nID0gZmFsc2U7XG4gICAgY29uc3Qgb3JpZ2luWCA9IHRoaXMuc3RhZ2UuYm90YW5pc3RYICsgMjg7XG4gICAgY29uc3Qgb3JpZ2luWSA9IHRoaXMuc3RhZ2UuYm90YW5pc3RZIC0gNTg7XG4gICAgY29uc3QgdHJhaXRzID0gWy4uLnRoaXMuYXR0YWNoZWRUcmFpdHNdO1xuXG4gICAgLy8gUGxheSBib3RhbmlzdCB0b3NzIGFuaW1hdGlvblxuICAgIHRoaXMuYm90YW5pc3RCdXN5ID0gdHJ1ZTtcbiAgICB0aGlzLnBsYXlTcHJpdGVBbmltKHRoaXMuYm90YW5pc3QsICdib3RhbmlzdF90b3NzJywgZmFsc2UpO1xuICAgIHRoaXMuYm90YW5pc3Qub25jZSgnYW5pbWF0aW9uY29tcGxldGUnLCAoKSA9PiB7XG4gICAgICB0aGlzLmJvdGFuaXN0QnVzeSA9IGZhbHNlO1xuICAgICAgdGhpcy5wbGF5U3ByaXRlQW5pbSh0aGlzLmJvdGFuaXN0LCAnYm90YW5pc3RfaWRsZScsIGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIEJ1aWxkIHNlZWQgcG9kIGNvbnRhaW5lclxuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihvcmlnaW5YLCBvcmlnaW5ZKS5zZXREZXB0aCgxMSk7XG4gICAgY29uc3QgY29yZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzZWVkX2NvcmUnKS5zZXRTY2FsZSgwLjE0KTtcbiAgICBjb250YWluZXIuYWRkKGNvcmUpO1xuXG4gICAgaWYgKHRyYWl0cy5pbmNsdWRlcygnY29jb251dCcpKSB7XG4gICAgICBjb250YWluZXIuYWRkKHRoaXMuYWRkLmltYWdlKDAsIDYsICd0cmFpdF9jb2NvbnV0Jykuc2V0U2NhbGUoMC4yKSk7XG4gICAgfVxuICAgIGlmICh0cmFpdHMuaW5jbHVkZXMoJ2J1cnInKSkge1xuICAgICAgY29udGFpbmVyLmFkZCh0aGlzLmFkZC5pbWFnZSgwLCAwLCAndHJhaXRfYnVycicpLnNldFNjYWxlKDAuMTgpKTtcbiAgICB9XG4gICAgaWYgKHRyYWl0cy5pbmNsdWRlcygnc2hlbGwnKSkge1xuICAgICAgY29udGFpbmVyLmFkZCh0aGlzLmFkZC5pbWFnZSgwLCAtNCwgJ3RyYWl0X3NoZWxsJykuc2V0U2NhbGUoMC4xNykpO1xuICAgIH1cbiAgICBpZiAodHJhaXRzLmluY2x1ZGVzKCdzYW1hcmEnKSkge1xuICAgICAgY29udGFpbmVyLmFkZCh0aGlzLmFkZC5pbWFnZSgwLCAtMTQsICd0cmFpdF9zYW1hcmEnKS5zZXRTY2FsZSgwLjIyKSk7XG4gICAgfVxuICAgIGlmICh0cmFpdHMuaW5jbHVkZXMoJ3BhcmFjaHV0ZScpKSB7XG4gICAgICBjb250YWluZXIuYWRkKHRoaXMuYWRkLmltYWdlKDAsIC0yNCwgJ3RyYWl0X3BhcmFjaHV0ZScpLnNldFNjYWxlKDAuMjQpKTtcbiAgICB9XG5cbiAgICAvLyBDYWxjdWxhdGUgaW5pdGlhbCB2ZWxvY2l0eVxuICAgIGNvbnN0IGhhc1BhcmFjaHV0ZSA9IHRyYWl0cy5pbmNsdWRlcygncGFyYWNodXRlJyk7XG4gICAgY29uc3QgaGFzU2FtYXJhID0gdHJhaXRzLmluY2x1ZGVzKCdzYW1hcmEnKTtcbiAgICBjb25zdCBoYXNDb2NvbnV0ID0gdHJhaXRzLmluY2x1ZGVzKCdjb2NvbnV0Jyk7XG4gICAgY29uc3QgYmFzZVNwZWVkID0gNDIwICsgdGhpcy5haW1Qb3dlciAqIDI3MDtcbiAgICBjb25zdCBzcGVlZEZhY3RvciA9IGhhc0NvY29udXQgPyAwLjkyIDogaGFzUGFyYWNodXRlID8gMC44NCA6IGhhc1NhbWFyYSA/IDEuMDQgOiAwLjk2O1xuICAgIGNvbnN0IHJhZCA9IFBoYXNlci5NYXRoLkRlZ1RvUmFkKHRoaXMuYWltQW5nbGVEZWcpO1xuXG4gICAgdGhpcy5zZWVkID0ge1xuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgeDogb3JpZ2luWCxcbiAgICAgIHk6IG9yaWdpblksXG4gICAgICB2eDogTWF0aC5jb3MocmFkKSAqIGJhc2VTcGVlZCAqIHNwZWVkRmFjdG9yLFxuICAgICAgdnk6IC1NYXRoLnNpbihyYWQpICogYmFzZVNwZWVkICogc3BlZWRGYWN0b3IsXG4gICAgICB0cmFpdHMsXG4gICAgICBpbldhdGVyOiBmYWxzZSxcbiAgICAgIGhpdGNoQ3JpdHRlcjogbnVsbCxcbiAgICAgIHNvYWtlZFRpbWVyOiAwLFxuICAgICAgYWdlOiAwLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgc3BpbkFuZ2xlOiAwLFxuICAgIH07XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2xhdW5jaCcsIDAuNjUpO1xuICAgIHRoaXMudWkuc2V0TGF1bmNoRW5hYmxlZChmYWxzZSk7XG4gICAgdGhpcy5sYXN0RXZlbnQgPSAnbGF1bmNoZWQnO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckFjdGl2ZVNlZWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VlZC5jb250YWluZXIpIHtcbiAgICAgIHRoaXMuc2VlZC5jb250YWluZXIuZGVzdHJveSh0cnVlKTtcbiAgICAgIHRoaXMuc2VlZC5jb250YWluZXIgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLnNlZWQuYWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zZWVkLmhpdGNoQ3JpdHRlciA9IG51bGw7XG4gICAgdGhpcy5zZWVkLmluV2F0ZXIgPSBmYWxzZTtcbiAgICB0aGlzLnVpPy5zZXRMYXVuY2hFbmFibGVkKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldEFjdGl2ZVNlZWQocmVhc29uPzogc3RyaW5nLCB3YXJuID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyQWN0aXZlU2VlZCgpO1xuICAgIGlmIChyZWFzb24pIHtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KHJlYXNvbiwgd2FybiwgMjQwMCk7XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSHVkKCk6IHZvaWQge1xuICAgIHRoaXMudWkudXBkYXRlSHVkKFxuICAgICAgdGhpcy5zdGFnZSxcbiAgICAgIHRoaXMuY29sb25pemVkSWRzLnNpemUsXG4gICAgICB0aGlzLmdldEF2YWlsYWJsZVNsb3RzKCksXG4gICAgICB0aGlzLmF0dGFjaGVkVHJhaXRzLFxuICAgICAgdGhpcy5zYXZlXG4gICAgKTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhTXMgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkU2VjICs9IGR0O1xuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZChkdCk7XG4gICAgdGhpcy51cGRhdGVXZWF0aGVyKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUNyaXR0ZXJzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVJhaW5DbG91ZHMoZHQpO1xuICAgIHRoaXMudXBkYXRlQnJhbmNoZXMoKTtcbiAgICB0aGlzLnVwZGF0ZUJpcmRzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUFtYmllbnRQdWZmcyhkdCk7XG5cbiAgICBpZiAodGhpcy5zZWVkLmFjdGl2ZSkge1xuICAgICAgdGhpcy51cGRhdGVTZWVkUGh5c2ljcyhkdCk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVDYW1lcmEoZHQpO1xuICAgIHRoaXMucmVuZGVyRWZmZWN0cygpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsSGFyZHdhcmVHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG4gICAgY29uc3QgYXhpc1kgPSBwYWQuYXhlc1sxXSA/PyAwO1xuICAgIGlmIChNYXRoLmFicyhheGlzWSkgPiAwLjI1ICYmICF0aGlzLnNlZWQuYWN0aXZlKSB7XG4gICAgICB0aGlzLmFpbUFuZ2xlRGVnID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5haW1BbmdsZURlZyAtIGF4aXNZICogNTUgKiBkdCwgLTEyLCA3NCk7XG4gICAgfVxuICAgIGNvbnN0IHByZXNzZWRBID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCk7XG4gICAgaWYgKHByZXNzZWRBICYmICF0aGlzLmdhbWVwYWRMYXVuY2hMYXRjaCkge1xuICAgICAgdGhpcy5nYW1lcGFkTGF1bmNoTGF0Y2ggPSB0cnVlO1xuICAgICAgaWYgKCF0aGlzLnNlZWQuYWN0aXZlKSB0aGlzLmxhdW5jaFNlZWQoKTtcbiAgICB9IGVsc2UgaWYgKCFwcmVzc2VkQSkge1xuICAgICAgdGhpcy5nYW1lcGFkTGF1bmNoTGF0Y2ggPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVdlYXRoZXIoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YWdlO1xuICAgIGxldCB3aW5kID0gcy5iYXNlV2luZCArIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDAuOCkgKiAxNDtcbiAgICBsZXQgZ2FsZU5vdyA9IGZhbHNlO1xuXG4gICAgaWYgKHMuaGFzR2FsZXMpIHtcbiAgICAgIC8vIFBlcmlvZGljIDktc2Vjb25kIGN5Y2xlOiAyLjhzIHN1ZGRlbiBhdXR1bW4gZ2FsZSBibG93aW5nIGJhY2t3YXJkIVxuICAgICAgY29uc3QgY3ljbGUgPSB0aGlzLmVsYXBzZWRTZWMgJSA5LjU7XG4gICAgICBpZiAoY3ljbGUgPiA1LjggJiYgY3ljbGUgPCA4LjYpIHtcbiAgICAgICAgZ2FsZU5vdyA9IHRydWU7XG4gICAgICAgIHdpbmQgPSAtMTc1O1xuICAgICAgfSBlbHNlIGlmIChjeWNsZSA+IDQuNiAmJiBjeWNsZSA8PSA1LjgpIHtcbiAgICAgICAgLy8gVGVsZWdyYXBoaW5nIGd1c3Qgd2FybmluZ1xuICAgICAgICB3aW5kID0gLTI1O1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChnYWxlTm93ICYmICF0aGlzLmlzR2FsZUFjdGl2ZSAmJiB0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnd2luZCcsIDAuNSk7XG4gICAgfVxuICAgIHRoaXMuaXNHYWxlQWN0aXZlID0gZ2FsZU5vdztcbiAgICB0aGlzLmN1cnJlbnRXaW5kID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuY3VycmVudFdpbmQsIHdpbmQsIE1hdGgubWluKDEsIGR0ICogNCkpO1xuXG4gICAgLy8gVXBkYXRlIHdlYXRoZXIgSFVEIHBpbGxcbiAgICBpZiAoZ2FsZU5vdykge1xuICAgICAgdGhpcy51aS51cGRhdGVXZWF0aGVyKCdBdXR1bW4gR2FsZSBcdTIxOTAhJywgdHJ1ZSk7XG4gICAgfSBlbHNlIGlmIChzLmhhc0dhbGVzICYmIHRoaXMuZWxhcHNlZFNlYyAlIDkuNSA+IDQuNiAmJiB0aGlzLmVsYXBzZWRTZWMgJSA5LjUgPD0gNS44KSB7XG4gICAgICB0aGlzLnVpLnVwZGF0ZVdlYXRoZXIoJ0dhbGUgQnJld2luZy4uLicsIHRydWUpO1xuICAgIH0gZWxzZSBpZiAocy5oYXNGb2cpIHtcbiAgICAgIHRoaXMudWkudXBkYXRlV2VhdGhlcignTWlzdHkgQnJlZXplIFx1MjE5MicsIGZhbHNlKTtcbiAgICB9IGVsc2UgaWYgKHMucmFpbkNsb3Vkcy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnVpLnVwZGF0ZVdlYXRoZXIoJ0JyZWV6ZSAmIFNob3dlcnMgXHUyMTkyJywgZmFsc2UpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnVpLnVwZGF0ZVdlYXRoZXIoJ1N1bmxpdCBCcmVlemUgXHUyMTkyJywgZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ3JpdHRlcnMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNyaXR0ZXJzKSB7XG4gICAgICBjLnNwcml0ZS54ICs9IGMuZGlyICogYy5zcGVlZCAqIGR0O1xuICAgICAgaWYgKGMuc3ByaXRlLnggPj0gYy5tYXhYKSB7XG4gICAgICAgIGMuc3ByaXRlLnggPSBjLm1heFg7XG4gICAgICAgIGMuZGlyID0gLTE7XG4gICAgICAgIGMuc3ByaXRlLnNldEZsaXBYKHRydWUpO1xuICAgICAgfSBlbHNlIGlmIChjLnNwcml0ZS54IDw9IGMubWluWCkge1xuICAgICAgICBjLnNwcml0ZS54ID0gYy5taW5YO1xuICAgICAgICBjLmRpciA9IDE7XG4gICAgICAgIGMuc3ByaXRlLnNldEZsaXBYKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVJhaW5DbG91ZHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcmMgb2YgdGhpcy5yYWluQ2xvdWRzKSB7XG4gICAgICByYy5zcHJpdGUueCArPSByYy5kaXIgKiByYy5zcGVlZCAqIGR0O1xuICAgICAgaWYgKHJjLnNwcml0ZS54ID49IHJjLm1heFgpIHtcbiAgICAgICAgcmMuc3ByaXRlLnggPSByYy5tYXhYO1xuICAgICAgICByYy5kaXIgPSAtMTtcbiAgICAgIH0gZWxzZSBpZiAocmMuc3ByaXRlLnggPD0gcmMubWluWCkge1xuICAgICAgICByYy5zcHJpdGUueCA9IHJjLm1pblg7XG4gICAgICAgIHJjLmRpciA9IDE7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVCcmFuY2hlcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5icmFuY2hlcykge1xuICAgICAgY29uc3Qgd2F2ZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKCh0aGlzLmVsYXBzZWRTZWMgKiBNYXRoLlBJICogMikgLyBiLmNmZy5wZXJpb2RTZWMgKyBiLmNmZy5waGFzZSk7XG4gICAgICBiLmN1cnJlbnRYID0gUGhhc2VyLk1hdGguTGluZWFyKGIuY2ZnLmNsb3NlZFgsIGIuY2ZnLm9wZW5YLCB3YXZlKTtcbiAgICAgIGIuc3ByaXRlLnggPSBiLmN1cnJlbnRYO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQmlyZHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJpcmRzKSB7XG4gICAgICBpZiAoYi5zdHVuVGltZXIgPiAwKSB7XG4gICAgICAgIGIuc3R1blRpbWVyIC09IGR0O1xuICAgICAgICBiLnNwcml0ZS55IC09IDQwICogZHQ7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgYi5waGFzZSArPSBkdCAqIDEuNDtcbiAgICAgIGxldCB0YXJnZXRYID0gYi5ob21lWCArIE1hdGguY29zKGIucGhhc2UpICogYi5wYXRyb2xSYWRpdXM7XG4gICAgICBsZXQgdGFyZ2V0WSA9IGIuaG9tZVkgKyBNYXRoLnNpbihiLnBoYXNlICogMS43KSAqIDMyO1xuICAgICAgYi5zd29vcGluZyA9IGZhbHNlO1xuXG4gICAgICAvLyBTd29vcCB0b3dhcmQgYWlyYm9ybmUgZXhwb3NlZCBzZWVkIGlmIHdpdGhpbiByYW5nZVxuICAgICAgaWYgKHRoaXMuc2VlZC5hY3RpdmUgJiYgIXRoaXMuc2VlZC5pbldhdGVyICYmICF0aGlzLnNlZWQuaGl0Y2hDcml0dGVyKSB7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGIuc3ByaXRlLngsIGIuc3ByaXRlLnksIHRoaXMuc2VlZC54LCB0aGlzLnNlZWQueSk7XG4gICAgICAgIGlmIChkaXN0IDwgMjcwICYmIHRoaXMuc2VlZC55IDwgdGhpcy5zdGFnZS5ncm91bmRZIC0gNDApIHtcbiAgICAgICAgICB0YXJnZXRYID0gdGhpcy5zZWVkLng7XG4gICAgICAgICAgdGFyZ2V0WSA9IHRoaXMuc2VlZC55O1xuICAgICAgICAgIGIuc3dvb3BpbmcgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGR4ID0gdGFyZ2V0WCAtIGIuc3ByaXRlLng7XG4gICAgICBjb25zdCBkeSA9IHRhcmdldFkgLSBiLnNwcml0ZS55O1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoZHgsIGR5KSB8fCAxO1xuICAgICAgY29uc3Qgc3BkID0gYi5zd29vcGluZyA/IGIuc3BlZWQgKiAxLjQ1IDogYi5zcGVlZDtcbiAgICAgIGIuc3ByaXRlLnggKz0gKGR4IC8gZCkgKiBNYXRoLm1pbihkLCBzcGQgKiBkdCk7XG4gICAgICBiLnNwcml0ZS55ICs9IChkeSAvIGQpICogTWF0aC5taW4oZCwgc3BkICogZHQpO1xuICAgICAgYi5zcHJpdGUuc2V0RmxpcFgoZHggPCAwKTtcblxuICAgICAgLy8gQ2hlY2sgY29sbGlzaW9uIHdpdGggc2VlZFxuICAgICAgaWYgKHRoaXMuc2VlZC5hY3RpdmUgJiYgIXRoaXMuc2VlZC5pbldhdGVyICYmICF0aGlzLnNlZWQuaGl0Y2hDcml0dGVyKSB7XG4gICAgICAgIGNvbnN0IGhpdERpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGIuc3ByaXRlLngsIGIuc3ByaXRlLnksIHRoaXMuc2VlZC54LCB0aGlzLnNlZWQueSk7XG4gICAgICAgIGlmIChoaXREaXN0IDwgMzQpIHtcbiAgICAgICAgICBpZiAodGhpcy5zZWVkLnRyYWl0cy5pbmNsdWRlcygnc2hlbGwnKSkge1xuICAgICAgICAgICAgYi5zdHVuVGltZXIgPSAxLjQ7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NyaXR0ZXInLCAwLjU1KTtcbiAgICAgICAgICAgIHRoaXMudWkuc2hvd1RvYXN0KCdOdXQgU2hlbGwgZGVmbGVjdGVkIHRoZSBodW5ncnkgamF5IScsIGZhbHNlLCAxODAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdmYWlsJywgMC42NSk7XG4gICAgICAgICAgICB0aGlzLmxhc3RFdmVudCA9ICdiaXJkX3NuYXRjaGVkJztcbiAgICAgICAgICAgIHRoaXMucmVzZXRBY3RpdmVTZWVkKCdBIGh1bmdyeSBqYXkgc25hdGNoZWQgdGhlIGV4cG9zZWQgcG9kISBUcnkgYSBOdXQgU2hlbGwuJywgdHJ1ZSk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBbWJpZW50UHVmZnMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnB1ZmZzKSB7XG4gICAgICBwLnBoYXNlICs9IGR0ICogMjtcbiAgICAgIHAueCArPSAocC52eCArIHRoaXMuY3VycmVudFdpbmQgKiAwLjQ1KSAqIGR0O1xuICAgICAgcC55ICs9IChwLnZ5ICsgTWF0aC5zaW4ocC5waGFzZSkgKiAxMCkgKiBkdDtcbiAgICAgIGlmIChwLnggPiB0aGlzLnN0YWdlLndvcmxkV2lkdGggKyA2MCkgcC54ID0gLTQwO1xuICAgICAgaWYgKHAueCA8IC02MCkgcC54ID0gdGhpcy5zdGFnZS53b3JsZFdpZHRoICsgNDA7XG4gICAgICBpZiAocC55IDwgNTApIHAueSA9IDUyMDtcbiAgICAgIGlmIChwLnkgPiA1NzApIHAueSA9IDgwO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU2VlZFBoeXNpY3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNlZWQgPSB0aGlzLnNlZWQ7XG4gICAgc2VlZC5hZ2UgKz0gZHQ7XG4gICAgY29uc3QgaGFzUGFyYWNodXRlID0gc2VlZC50cmFpdHMuaW5jbHVkZXMoJ3BhcmFjaHV0ZScpO1xuICAgIGNvbnN0IGhhc1NhbWFyYSA9IHNlZWQudHJhaXRzLmluY2x1ZGVzKCdzYW1hcmEnKTtcbiAgICBjb25zdCBoYXNDb2NvbnV0ID0gc2VlZC50cmFpdHMuaW5jbHVkZXMoJ2NvY29udXQnKTtcbiAgICBjb25zdCBoYXNCdXJyID0gc2VlZC50cmFpdHMuaW5jbHVkZXMoJ2J1cnInKTtcbiAgICBjb25zdCBoYXNTaGVsbCA9IHNlZWQudHJhaXRzLmluY2x1ZGVzKCdzaGVsbCcpO1xuXG4gICAgLy8gTW9kZSBBOiBIaXRjaGhpa2luZyBvbiBhIHdvb2RsYW5kIGNyaXR0ZXIhXG4gICAgaWYgKHNlZWQuaGl0Y2hDcml0dGVyKSB7XG4gICAgICBjb25zdCBjID0gc2VlZC5oaXRjaENyaXR0ZXI7XG4gICAgICBzZWVkLnggPSBjLnNwcml0ZS54O1xuICAgICAgc2VlZC55ID0gYy55IC0gYy5vblNjcmVlbkhlaWdodCAqIDAuNzI7XG4gICAgICBpZiAoc2VlZC5jb250YWluZXIpIHtcbiAgICAgICAgc2VlZC5jb250YWluZXIuc2V0UG9zaXRpb24oc2VlZC54LCBzZWVkLnkpO1xuICAgICAgICBzZWVkLmNvbnRhaW5lci5zZXRSb3RhdGlvbihNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAxMikgKiAwLjEyKTtcbiAgICAgIH1cbiAgICAgIC8vIERyb3Agb2ZmIGF1dG9tYXRpY2FsbHkgd2hlbiBwYXNzaW5nIGFuIHVuY29sb25pemVkIHN1bmxpdCBjbGVhcmluZyFcbiAgICAgIGNvbnN0IGNsZWFyaW5nID0gdGhpcy5maW5kVW5jb2xvbml6ZWRDbGVhcmluZ0F0KHNlZWQueCk7XG4gICAgICBpZiAoY2xlYXJpbmcgJiYgIXRoaXMuaXNDbGVhcmluZ1NoYWRlZEJ5QnJhbmNoKGNsZWFyaW5nKSkge1xuICAgICAgICB0aGlzLmNvbG9uaXplQ2xlYXJpbmcoY2xlYXJpbmcpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoc2VlZC5hZ2UgPiAxOCkge1xuICAgICAgICB0aGlzLnJlc2V0QWN0aXZlU2VlZCgnVGhlIGNyaXR0ZXIgd2FuZGVyZWQgb2ZmXHUyMDE0dHJ5IGxhdW5jaGluZyBhZ2FpbiEnLCBmYWxzZSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gTW9kZSBCOiBGbG9hdGluZyBpbiBhIGJ1YmJsaW5nIHJpdmVyXG4gICAgaWYgKHNlZWQuaW5XYXRlcikge1xuICAgICAgY29uc3Qgcml2ZXIgPSB0aGlzLnN0YWdlLnJpdmVycy5maW5kKChyKSA9PiBzZWVkLnggPj0gci54ICYmIHNlZWQueCA8PSByLnggKyByLndpZHRoKTtcbiAgICAgIGlmIChyaXZlcikge1xuICAgICAgICAvLyBTd29sbGVuIHJhcGlkcyByZXF1aXJlIGNvY29udXQgaHVzayAoYW5kIGdlbnRseSByZXdhcmQgc2hlbGwgc3RhYmlsaXR5KVxuICAgICAgICBzZWVkLnggKz0gcml2ZXIuZmxvd1NwZWVkICogZHQ7XG4gICAgICAgIHNlZWQueSA9IHJpdmVyLnN1cmZhY2VZIC0gOCArIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDkpICogMy41O1xuICAgICAgICBpZiAoc2VlZC5jb250YWluZXIpIHtcbiAgICAgICAgICBzZWVkLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzZWVkLngsIHNlZWQueSk7XG4gICAgICAgICAgc2VlZC5jb250YWluZXIuc2V0Um90YXRpb24oTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogNikgKiAwLjE0KTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBFeGl0ZWQgcmlnaHQgYmFuayBvZiByaXZlciAtPiBob3Agc21vb3RobHkgb250byByaXZlcmJhbmshXG4gICAgICAgIHNlZWQuaW5XYXRlciA9IGZhbHNlO1xuICAgICAgICBzZWVkLnZ4ID0gMTQ1O1xuICAgICAgICBzZWVkLnZ5ID0gLTEyMDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBNb2RlIEM6IEFpcmJvcm5lIGZsaWdodCBwaHlzaWNzXG4gICAgbGV0IGdyYXZpdHkgPSAzMzA7XG4gICAgbGV0IHdpbmRJbmZsdWVuY2UgPSAxLjA7XG4gICAgbGV0IGRyYWcgPSAwLjI1O1xuXG4gICAgaWYgKGhhc1BhcmFjaHV0ZSkge1xuICAgICAgZ3Jhdml0eSA9IHNlZWQuc29ha2VkVGltZXIgPiAwID8gNDEwIDogOTU7XG4gICAgICB3aW5kSW5mbHVlbmNlID0gaGFzU2hlbGwgPyAwLjU1IDogMS41NTtcbiAgICAgIGRyYWcgPSAwLjg1O1xuICAgIH0gZWxzZSBpZiAoaGFzU2FtYXJhKSB7XG4gICAgICBncmF2aXR5ID0gMTY1O1xuICAgICAgd2luZEluZmx1ZW5jZSA9IGhhc1NoZWxsID8gMC4zNSA6IDAuNzU7XG4gICAgICBkcmFnID0gMC40NTtcbiAgICB9IGVsc2UgaWYgKGhhc0NvY29udXQpIHtcbiAgICAgIGdyYXZpdHkgPSA0MjA7XG4gICAgICB3aW5kSW5mbHVlbmNlID0gMC4yO1xuICAgICAgZHJhZyA9IDAuMTI7XG4gICAgfVxuXG4gICAgaWYgKGhhc1NoZWxsKSB7XG4gICAgICBncmF2aXR5ICs9IDQ1O1xuICAgICAgd2luZEluZmx1ZW5jZSAqPSAwLjQ7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgdGhlcm1hbCB1cGRyYWZ0c1xuICAgIGZvciAoY29uc3QgdGggb2YgdGhpcy5zdGFnZS50aGVybWFscykge1xuICAgICAgaWYgKFxuICAgICAgICBzZWVkLnggPj0gdGgueCAtIHRoLndpZHRoICogMC41ICYmXG4gICAgICAgIHNlZWQueCA8PSB0aC54ICsgdGgud2lkdGggKiAwLjUgJiZcbiAgICAgICAgc2VlZC55IDw9IHRoLmJvdHRvbVkgJiZcbiAgICAgICAgc2VlZC55ID49IHRoLnRvcFlcbiAgICAgICkge1xuICAgICAgICBpZiAoaGFzUGFyYWNodXRlICYmIHNlZWQuc29ha2VkVGltZXIgPD0gMCkge1xuICAgICAgICAgIHNlZWQudnkgLT0gdGgubGlmdCAqIGR0O1xuICAgICAgICB9IGVsc2UgaWYgKGhhc1NhbWFyYSkge1xuICAgICAgICAgIHNlZWQudnkgLT0gdGgubGlmdCAqIDAuNDIgKiBkdDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIHBhc3NpbmcgcmFpbnN0b3Jtc1xuICAgIGlmIChzZWVkLnNvYWtlZFRpbWVyID4gMCkgc2VlZC5zb2FrZWRUaW1lciAtPSBkdDtcbiAgICBmb3IgKGNvbnN0IHJjIG9mIHRoaXMucmFpbkNsb3Vkcykge1xuICAgICAgaWYgKFxuICAgICAgICBNYXRoLmFicyhzZWVkLnggLSByYy5zcHJpdGUueCkgPCByYy53aWR0aCAqIDAuNSAmJlxuICAgICAgICBzZWVkLnkgPiByYy55ICsgMTAgJiZcbiAgICAgICAgc2VlZC55IDwgdGhpcy5zdGFnZS5ncm91bmRZXG4gICAgICApIHtcbiAgICAgICAgaWYgKGhhc1BhcmFjaHV0ZSAmJiAhaGFzQ29jb251dCkge1xuICAgICAgICAgIGlmIChzZWVkLnNvYWtlZFRpbWVyIDw9IDApIHtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgncmFpbicsIDAuNTUpO1xuICAgICAgICAgICAgdGhpcy51aS5zaG93VG9hc3QoJ1JhaW4gc29ha2VkIHRoZSBmcmFnaWxlIHBhcmFjaHV0ZSEnLCB0cnVlLCAxNjAwKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgc2VlZC5zb2FrZWRUaW1lciA9IDAuNjtcbiAgICAgICAgICBzZWVkLnZ5ICs9IDI2MCAqIGR0O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gV2luZCAmIGdyYXZpdHkgaW50ZWdyYXRpb25cbiAgICBzZWVkLnZ4ICs9ICh0aGlzLmN1cnJlbnRXaW5kICogd2luZEluZmx1ZW5jZSAtIHNlZWQudnggKiBkcmFnKSAqIGR0O1xuICAgIHNlZWQudnkgKz0gZ3Jhdml0eSAqIGR0O1xuICAgIGlmIChoYXNQYXJhY2h1dGUgJiYgc2VlZC5zb2FrZWRUaW1lciA8PSAwKSB7XG4gICAgICBzZWVkLnZ5ID0gTWF0aC5taW4oc2VlZC52eSwgOTUpO1xuICAgIH0gZWxzZSBpZiAoaGFzU2FtYXJhKSB7XG4gICAgICBzZWVkLnZ5ID0gTWF0aC5taW4oc2VlZC52eSwgMTY1KTtcbiAgICB9XG5cbiAgICBzZWVkLnggKz0gc2VlZC52eCAqIGR0O1xuICAgIHNlZWQueSArPSBzZWVkLnZ5ICogZHQ7XG5cbiAgICAvLyBTcGluIHZpc3VhbFxuICAgIGlmIChzZWVkLmNvbnRhaW5lcikge1xuICAgICAgc2VlZC5jb250YWluZXIuc2V0UG9zaXRpb24oc2VlZC54LCBzZWVkLnkpO1xuICAgICAgaWYgKGhhc1NhbWFyYSkge1xuICAgICAgICBzZWVkLnNwaW5BbmdsZSArPSBkdCAqIDExO1xuICAgICAgICBzZWVkLmNvbnRhaW5lci5zZXRSb3RhdGlvbihNYXRoLnNpbihzZWVkLnNwaW5BbmdsZSkgKiAwLjM1KTtcbiAgICAgIH0gZWxzZSBpZiAoaGFzUGFyYWNodXRlKSB7XG4gICAgICAgIHNlZWQuY29udGFpbmVyLnNldFJvdGF0aW9uKFBoYXNlci5NYXRoLkNsYW1wKHNlZWQudnggKiAwLjAwMTQsIC0wLjM1LCAwLjM1KSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWVkLmNvbnRhaW5lci5zZXRSb3RhdGlvbihzZWVkLmNvbnRhaW5lci5yb3RhdGlvbiArIGR0ICogMy41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGVjayBoaXRjaGhpa2luZyBvbnRvIGNyaXR0ZXJzIChmb3IgSG9va2VkIEJ1cnIpXG4gICAgaWYgKGhhc0J1cnIpIHtcbiAgICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNyaXR0ZXJzKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gTWF0aC5hYnMoc2VlZC54IC0gYy5zcHJpdGUueCk7XG4gICAgICAgIGNvbnN0IGR5ID0gTWF0aC5hYnMoc2VlZC55IC0gKGMueSAtIGMub25TY3JlZW5IZWlnaHQgKiAwLjUpKTtcbiAgICAgICAgaWYgKGR4IDwgNTIgJiYgZHkgPCBjLm9uU2NyZWVuSGVpZ2h0ICogMC42NSkge1xuICAgICAgICAgIHNlZWQuaGl0Y2hDcml0dGVyID0gYztcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NyaXR0ZXInLCAwLjcpO1xuICAgICAgICAgIHRoaXMubGFzdEV2ZW50ID0gJ2hpdGNoaGlraW5nJztcbiAgICAgICAgICB0aGlzLnVpLnNob3dUb2FzdChgSG9va2VkIEJ1cnIgbGF0Y2hlZCBvbnRvIHRoZSAke2Mua2luZH0hYCwgZmFsc2UsIDIyMDApO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIG92ZXJncm93biBicmlhciBjb2xsaXNpb25cbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5zdGFnZS5icmlhcnMpIHtcbiAgICAgIGlmIChcbiAgICAgICAgTWF0aC5hYnMoc2VlZC54IC0gYi54KSA8IGIud2lkdGggKiAwLjQ1ICYmXG4gICAgICAgIHNlZWQueSA+IGIueSAtIGIuaGVpZ2h0ICogMC44NSAmJlxuICAgICAgICBzZWVkLnkgPD0gYi55ICsgMTBcbiAgICAgICkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2ZhaWwnLCAwLjYpO1xuICAgICAgICB0aGlzLmxhc3RFdmVudCA9ICdicmlhcl9zbmFnZ2VkJztcbiAgICAgICAgdGhpcy5yZXNldEFjdGl2ZVNlZWQoJ1NuYWdnZWQgaW4gb3Zlcmdyb3duIGJyaWFycyEgRmxvYXQgaGlnaGVyIG9yIGhpdGNoaGlrZSB3aXRoIGEgQnVyci4nLCB0cnVlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIGNsb3NpbmcgY2Fub3B5IGJyYW5jaCBibG9ja2luZ1xuICAgIGZvciAoY29uc3QgYnIgb2YgdGhpcy5icmFuY2hlcykge1xuICAgICAgY29uc3QgYnJhbmNoTGVmdCA9IGJyLmN1cnJlbnRYIC0gMTg1O1xuICAgICAgY29uc3QgYnJhbmNoUmlnaHQgPSBici5jdXJyZW50WCArIDM1O1xuICAgICAgaWYgKFxuICAgICAgICBzZWVkLnggPj0gYnJhbmNoTGVmdCAmJlxuICAgICAgICBzZWVkLnggPD0gYnJhbmNoUmlnaHQgJiZcbiAgICAgICAgTWF0aC5hYnMoc2VlZC55IC0gYnIuY2ZnLnkpIDwgMzRcbiAgICAgICkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2ZhaWwnLCAwLjU1KTtcbiAgICAgICAgdGhpcy5sYXN0RXZlbnQgPSAnY2Fub3B5X2Jsb2NrZWQnO1xuICAgICAgICB0aGlzLnJlc2V0QWN0aXZlU2VlZCgnQmxvY2tlZCBieSBjbG9zaW5nIGNhbm9weSBicmFuY2hlcyEgVGltZSB5b3VyIGxhdW5jaCB3aGVuIHRoZXkgc3dheSBvcGVuLicsIHRydWUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gT3V0IG9mIGJvdW5kc1xuICAgIGlmIChzZWVkLnggPCAxMCB8fCBzZWVkLnggPiB0aGlzLnN0YWdlLndvcmxkV2lkdGggKyA0MCB8fCBzZWVkLnkgPCAtMjIwIHx8IHNlZWQuYWdlID4gMjApIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnZmFpbCcsIDAuNSk7XG4gICAgICB0aGlzLmxhc3RFdmVudCA9ICdvdXRfb2ZfYm91bmRzJztcbiAgICAgIHRoaXMucmVzZXRBY3RpdmVTZWVkKCdDYXJyaWVkIG91dCBvZiB0aGUgbWVhZG93ISBBZGp1c3QgeW91ciBhbmdsZSBvciBzZWVkIHRyYWl0cy4nLCB0cnVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBHcm91bmQgJiBSaXZlciBsYW5kaW5nIGNoZWNrXG4gICAgaWYgKHNlZWQueSA+PSB0aGlzLnN0YWdlLmdyb3VuZFkgLSA4KSB7XG4gICAgICAvLyBEaWQgaXQgaGl0IGEgcml2ZXI/XG4gICAgICBjb25zdCByaXZlciA9IHRoaXMuc3RhZ2Uucml2ZXJzLmZpbmQoKHIpID0+IHNlZWQueCA+PSByLnggJiYgc2VlZC54IDw9IHIueCArIHIud2lkdGgpO1xuICAgICAgaWYgKHJpdmVyKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3BsYXNoJywgMC43KTtcbiAgICAgICAgaWYgKGhhc0NvY29udXQgJiYgKCFyaXZlci5yYXBpZCB8fCBoYXNTaGVsbCB8fCBoYXNDb2NvbnV0KSkge1xuICAgICAgICAgIHNlZWQuaW5XYXRlciA9IHRydWU7XG4gICAgICAgICAgc2VlZC55ID0gcml2ZXIuc3VyZmFjZVkgLSA4O1xuICAgICAgICAgIHRoaXMubGFzdEV2ZW50ID0gJ3JpdmVyX2Zsb2F0JztcbiAgICAgICAgICB0aGlzLnVpLnNob3dUb2FzdCgnV2F0ZXJwcm9vZiBDb2NvbnV0IEh1c2sgcmlkZXMgdGhlIHJpdmVyIGN1cnJlbnQhJywgZmFsc2UsIDIwMDApO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmxhc3RFdmVudCA9ICdyaXZlcl9zd2VwdCc7XG4gICAgICAgICAgdGhpcy5yZXNldEFjdGl2ZVNlZWQoJ1N3ZXB0IGF3YXkgYnkgdGhlIHJpdmVyISBBdHRhY2ggYSBXYXRlcnByb29mIENvY29udXQgSHVzay4nLCB0cnVlKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgUGFyZW50IFRyZWUgU2hhZGUgcnVsZSFcbiAgICAgIGlmIChzZWVkLnggPCB0aGlzLnN0YWdlLnNoYWRlRW5kWCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2ZhaWwnLCAwLjY1KTtcbiAgICAgICAgdGhpcy5sYXN0RXZlbnQgPSAnc2hhZGVkX291dCc7XG4gICAgICAgIHRoaXMucmVzZXRBY3RpdmVTZWVkKCdTaGFkZWQgb3V0ISBUb28gY2xvc2UgdG8gdGhlIHBhcmVudCB0cmVlXHUyMDE0ZGlzcGVyc2UgZnVydGhlciBpbnRvIHN1bmxpZ2h0LicsIHRydWUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIFN1bmxpdCBDbGVhcmluZ3MhXG4gICAgICBjb25zdCBjbGVhcmluZyA9IHRoaXMuZmluZFVuY29sb25pemVkQ2xlYXJpbmdBdChzZWVkLngpO1xuICAgICAgaWYgKGNsZWFyaW5nKSB7XG4gICAgICAgIGlmICh0aGlzLmlzQ2xlYXJpbmdTaGFkZWRCeUJyYW5jaChjbGVhcmluZykpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2ZhaWwnLCAwLjYpO1xuICAgICAgICAgIHRoaXMubGFzdEV2ZW50ID0gJ3NoYWRlZF9ieV9icmFuY2gnO1xuICAgICAgICAgIHRoaXMucmVzZXRBY3RpdmVTZWVkKCdDYW5vcHkgYnJhbmNoZXMgc2hhZGVkIHRoaXMgY2xlYXJpbmchIFdhaXQgZm9yIHN1bmxpZ2h0IHRvIG9wZW4uJywgdHJ1ZSk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuY29sb25pemVDbGVhcmluZyhjbGVhcmluZyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgaXQgbGFuZGVkIG9uIGFuIGFscmVhZHkgY29sb25pemVkIGNsZWFyaW5nXG4gICAgICBjb25zdCBhbnlDbGVhcmluZyA9IHRoaXMuc3RhZ2UuY2xlYXJpbmdzLmZpbmQoKGMpID0+IE1hdGguYWJzKHNlZWQueCAtIGMueCkgPD0gYy53aWR0aCAqIDAuNTUpO1xuICAgICAgaWYgKGFueUNsZWFyaW5nKSB7XG4gICAgICAgIHRoaXMucmVzZXRBY3RpdmVTZWVkKCdBbHJlYWR5IGJsb29taW5nIGhlcmUhIEFpbSBmb3IgYW5vdGhlciBzdW5saXQgY2xlYXJpbmcuJywgZmFsc2UpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdmYWlsJywgMC41KTtcbiAgICAgICAgdGhpcy5sYXN0RXZlbnQgPSAnbWlzc2VkX2NsZWFyaW5nJztcbiAgICAgICAgdGhpcy5yZXNldEFjdGl2ZVNlZWQoJ0xhbmRlZCBpbiByb2NreSBncmFzc1x1MjAxNGFpbSBmb3IgYSBnbG93aW5nIHN1bmxpdCBzb2lsIGNsZWFyaW5nIScsIHRydWUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluZFVuY29sb25pemVkQ2xlYXJpbmdBdCh4OiBudW1iZXIpOiBDbGVhcmluZ0NvbmZpZyB8IHVuZGVmaW5lZCB7XG4gICAgcmV0dXJuIHRoaXMuc3RhZ2UuY2xlYXJpbmdzLmZpbmQoXG4gICAgICAoYykgPT4gIXRoaXMuY29sb25pemVkSWRzLmhhcyhjLmlkKSAmJiBNYXRoLmFicyh4IC0gYy54KSA8PSBjLndpZHRoICogMC41NVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGlzQ2xlYXJpbmdTaGFkZWRCeUJyYW5jaChjbGVhcmluZzogQ2xlYXJpbmdDb25maWcpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5icmFuY2hlcy5zb21lKChicikgPT4gTWF0aC5hYnMoYnIuY3VycmVudFggLSA4NSAtIGNsZWFyaW5nLngpIDwgY2xlYXJpbmcud2lkdGggKiAwLjQ1KTtcbiAgfVxuXG4gIHByaXZhdGUgY29sb25pemVDbGVhcmluZyhjbGVhcmluZzogQ2xlYXJpbmdDb25maWcpOiB2b2lkIHtcbiAgICB0aGlzLmNvbG9uaXplZElkcy5hZGQoY2xlYXJpbmcuaWQpO1xuICAgIHRoaXMuY2xlYXJBY3RpdmVTZWVkKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdibG9vbScsIDAuNzUpO1xuICAgIHRoaXMubGFzdEV2ZW50ID0gJ2dvbGRlbl9ibG9vbSc7XG5cbiAgICAvLyBTcHJvdXQgYSBnbG93aW5nIGdvbGRlbiBibG9vbSFcbiAgICBjb25zdCBibG9vbSA9IHRoaXMuYWRkLmltYWdlKGNsZWFyaW5nLngsIGNsZWFyaW5nLnkgKyA0LCAnZ29sZGVuX2Jsb29tJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldFNjYWxlKDAuMDUpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKGJsb29tKTtcbiAgICB0aGlzLmNsZWFyaW5nQmxvb21zLnNldChjbGVhcmluZy5pZCwgYmxvb20pO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGJsb29tLFxuICAgICAgc2NhbGU6IDAuMzYsXG4gICAgICBkdXJhdGlvbjogNjIwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICAvLyBCb3RhbmlzdCBjaGVlcnMhXG4gICAgdGhpcy5ib3RhbmlzdEJ1c3kgPSB0cnVlO1xuICAgIHRoaXMucGxheVNwcml0ZUFuaW0odGhpcy5ib3RhbmlzdCwgJ2JvdGFuaXN0X2NoZWVyJywgZmFsc2UpO1xuICAgIHRoaXMuYm90YW5pc3Qub25jZSgnYW5pbWF0aW9uY29tcGxldGUnLCAoKSA9PiB7XG4gICAgICB0aGlzLmJvdGFuaXN0QnVzeSA9IGZhbHNlO1xuICAgICAgdGhpcy5wbGF5U3ByaXRlQW5pbSh0aGlzLmJvdGFuaXN0LCAnYm90YW5pc3RfaWRsZScsIGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIFNhdmUgcHJvZ3Jlc3NcbiAgICB0aGlzLnNhdmUudG90YWxCbG9vbXMgKz0gMTtcbiAgICB0aGlzLnVpLnNob3dUb2FzdChgR29sZGVuIEJsb29tIHNwcm91dGVkIGF0ICR7Y2xlYXJpbmcubGFiZWx9IWAsIGZhbHNlLCAyNDAwKTtcblxuICAgIC8vIENoZWNrIHN0YWdlIGNvbXBsZXRpb24hXG4gICAgaWYgKHRoaXMuY29sb25pemVkSWRzLnNpemUgPj0gdGhpcy5zdGFnZS5jbGVhcmluZ3MubGVuZ3RoKSB7XG4gICAgICBpZiAoIXRoaXMuc2F2ZS5jb21wbGV0ZWRTdGFnZXMuaW5jbHVkZXModGhpcy5zdGFnZUluZGV4KSkge1xuICAgICAgICB0aGlzLnNhdmUuY29tcGxldGVkU3RhZ2VzLnB1c2godGhpcy5zdGFnZUluZGV4KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnN0YWdlSW5kZXggKyAxID4gdGhpcy5zYXZlLnVubG9ja2VkU3RhZ2UgJiYgdGhpcy5zdGFnZUluZGV4ICsgMSA8IFNUQUdFUy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy5zYXZlLnVubG9ja2VkU3RhZ2UgPSB0aGlzLnN0YWdlSW5kZXggKyAxO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc3RhZ2UucmV3YXJkU3Byb3V0ICYmIHRoaXMuc2F2ZS5hbmNpZW50U3Byb3V0cyA8IDIpIHtcbiAgICAgICAgY29uc3QgZXhwZWN0ZWRTcHJvdXRzID0gdGhpcy5zdGFnZUluZGV4ID09PSAwID8gMSA6IDI7XG4gICAgICAgIHRoaXMuc2F2ZS5hbmNpZW50U3Byb3V0cyA9IE1hdGgubWF4KHRoaXMuc2F2ZS5hbmNpZW50U3Byb3V0cywgZXhwZWN0ZWRTcHJvdXRzKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnN0YWdlLnJld2FyZENvbXBhbmlvbiAmJiAhdGhpcy5zYXZlLmNvbXBhbmlvbnMuaW5jbHVkZXModGhpcy5zdGFnZS5yZXdhcmRDb21wYW5pb24pKSB7XG4gICAgICAgIHRoaXMuc2F2ZS5jb21wYW5pb25zLnB1c2godGhpcy5zdGFnZS5yZXdhcmRDb21wYW5pb24pO1xuICAgICAgfVxuICAgICAgY29uc3QgaXNGaW5hbFZpY3RvcnkgPSB0aGlzLnN0YWdlSW5kZXggPT09IFNUQUdFUy5sZW5ndGggLSAxO1xuICAgICAgaWYgKGlzRmluYWxWaWN0b3J5KSB7XG4gICAgICAgIHRoaXMuc2F2ZS5jcm93blVubG9ja2VkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmUpO1xuICAgICAgdGhpcy5yZWZyZXNoQ29tcGFuaW9uc0FuZENyb3duKCk7XG4gICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcblxuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDkwMCwgKCkgPT4ge1xuICAgICAgICB0aGlzLnVpLnNob3dTdGFnZUNvbXBsZXRlKHRoaXMuc3RhZ2UsIGlzRmluYWxWaWN0b3J5LCB0aGlzLmdldEF2YWlsYWJsZVNsb3RzKCkpO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmUpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNhbWVyYShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgY29uc3Qgdmlld1cgPSB0aGlzLnNjYWxlLndpZHRoIC8gY2FtLnpvb207XG4gICAgY29uc3QgbWF4U2Nyb2xsID0gTWF0aC5tYXgoMCwgdGhpcy5zdGFnZS53b3JsZFdpZHRoIC0gdmlld1cpO1xuXG4gICAgaWYgKHRoaXMuc2VlZC5hY3RpdmUpIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuc2VlZC54IC0gdmlld1cgKiAwLjQyLCAwLCBtYXhTY3JvbGwpO1xuICAgICAgY2FtLnNjcm9sbFggPSBQaGFzZXIuTWF0aC5MaW5lYXIoY2FtLnNjcm9sbFgsIHRhcmdldCwgTWF0aC5taW4oMSwgZHQgKiA2KSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjb3V0aW5nKSB7XG4gICAgICB0aGlzLnNjb3V0VGltZXIgKz0gZHQ7XG4gICAgICBjb25zdCBoYWxmID0gMi42O1xuICAgICAgY29uc3QgdCA9IHRoaXMuc2NvdXRUaW1lciA8IGhhbGYgPyB0aGlzLnNjb3V0VGltZXIgLyBoYWxmIDogTWF0aC5tYXgoMCwgMSAtICh0aGlzLnNjb3V0VGltZXIgLSBoYWxmKSAvIGhhbGYpO1xuICAgICAgY2FtLnNjcm9sbFggPSBQaGFzZXIuTWF0aC5TbW9vdGhTdGVwKHQsIDAsIDEpICogbWF4U2Nyb2xsO1xuICAgICAgaWYgKHRoaXMuc2NvdXRUaW1lciA+PSBoYWxmICogMikge1xuICAgICAgICB0aGlzLnNjb3V0aW5nID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICghdGhpcy5pc1Bhbm5pbmdDYW1lcmEgJiYgIXRoaXMuaXNEcmFnZ2luZ0FpbSkge1xuICAgICAgLy8gR2VudGx5IGRyaWZ0IGJhY2sgdG93YXJkIGJvdGFuaXN0IHdoZW4gaWRsZVxuICAgICAgY2FtLnNjcm9sbFggPSBQaGFzZXIuTWF0aC5MaW5lYXIoY2FtLnNjcm9sbFgsIDAsIE1hdGgubWluKDEsIGR0ICogMi41KSk7XG4gICAgfVxuXG4gICAgdGhpcy5iZ1NreS50aWxlUG9zaXRpb25YID0gY2FtLnNjcm9sbFggKiAwLjA4ICsgdGhpcy5lbGFwc2VkU2VjICogNDtcbiAgICB0aGlzLmJnSGlsbHNGYXIudGlsZVBvc2l0aW9uWCA9IGNhbS5zY3JvbGxYICogMC4yNTtcbiAgICB0aGlzLmJnSGlsbHNNaWQudGlsZVBvc2l0aW9uWCA9IGNhbS5zY3JvbGxYICogMC41O1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFZmZlY3RzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgcyA9IHRoaXMuc3RhZ2U7XG5cbiAgICAvLyAwLiBMdXNoIHBhaW50ZXJseSBncmFzcyByaW0gYWxvbmcgdGhlIHRvcCBvZiB0aGUgc29pbCBjcm9zcy1zZWN0aW9uXG4gICAgZy5maWxsU3R5bGUoMHg2ZDllNDUsIDAuOTYpO1xuICAgIGcuZmlsbFJlY3QoMCwgcy5ncm91bmRZIC0gNSwgcy53b3JsZFdpZHRoICsgMTIwLCAxMCk7XG4gICAgZy5maWxsU3R5bGUoMHg4ZWMyNWIsIDAuODUpO1xuICAgIGcuZmlsbFJlY3QoMCwgcy5ncm91bmRZIC0gNywgcy53b3JsZFdpZHRoICsgMTIwLCA0KTtcblxuICAgIC8vIDEuIFBhcmVudCBUcmVlIFNoYWRlIFpvbmUgKGNvb2wgdHJhbnNsdWNlbnQgZm9yZXN0IHNoYWRvdylcbiAgICBnLmZpbGxTdHlsZSgweDFmMzMyMiwgMC4yNCk7XG4gICAgZy5maWxsUmVjdCgwLCBzLmdyb3VuZFkgLSAxMiwgcy5zaGFkZUVuZFgsIDM0KTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDNiNTkzYywgMC40NSk7XG4gICAgZy5saW5lQmV0d2VlbihzLnNoYWRlRW5kWCwgcy5ncm91bmRZIC0gMTgsIHMuc2hhZGVFbmRYLCBzLmdyb3VuZFkgKyAxOCk7XG5cbiAgICAvLyAyLiBTdW5saXQgQ2xlYXJpbmdzICh3YXJtIGdvbGRlbiBzdW5iZWFtcyArIGZlcnRpbGUgc29pbCBwYXRjaClcbiAgICBmb3IgKGNvbnN0IGMgb2Ygcy5jbGVhcmluZ3MpIHtcbiAgICAgIGNvbnN0IGRvbmUgPSB0aGlzLmNvbG9uaXplZElkcy5oYXMoYy5pZCk7XG4gICAgICBjb25zdCBzaGFkZWQgPSB0aGlzLmlzQ2xlYXJpbmdTaGFkZWRCeUJyYW5jaChjKTtcbiAgICAgIGlmICghc2hhZGVkKSB7XG4gICAgICAgIC8vIFdhcm0gZGlhZ29uYWwgc3VuYmVhbVxuICAgICAgICBnLmZpbGxTdHlsZShkb25lID8gMHhmZmU0N2EgOiAweGZmZjNiMCwgZG9uZSA/IDAuMTggOiAwLjE0KTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oYy54IC0gYy53aWR0aCAqIDAuNDIsIHMuZ3JvdW5kWSk7XG4gICAgICAgIGcubGluZVRvKGMueCArIGMud2lkdGggKiAwLjQyLCBzLmdyb3VuZFkpO1xuICAgICAgICBnLmxpbmVUbyhjLnggKyBjLndpZHRoICogMC4xNSwgMCk7XG4gICAgICAgIGcubGluZVRvKGMueCAtIGMud2lkdGggKiAwLjY1LCAwKTtcbiAgICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgICAgZy5maWxsUGF0aCgpO1xuICAgICAgfVxuICAgICAgLy8gRmVydGlsZSBzdW5saXQgc29pbCBvdmFsXG4gICAgICBnLmZpbGxTdHlsZShkb25lID8gMHhkOWE3MzQgOiBzaGFkZWQgPyAweDVjNTM0MiA6IDB4OGQ1ZjM0LCAwLjkyKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGMueCAtIGMud2lkdGggKiAwLjQ4LCBzLmdyb3VuZFkgLSA3LCBjLndpZHRoICogMC45NiwgMTgsIDkpO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCBkb25lID8gMHhmZmUyNmEgOiBzaGFkZWQgPyAweDQ1NDAzNSA6IDB4ZjdjZjY1LCAwLjk1KTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoYy54IC0gYy53aWR0aCAqIDAuNDgsIHMuZ3JvdW5kWSAtIDcsIGMud2lkdGggKiAwLjk2LCAxOCwgOSk7XG4gICAgfVxuXG4gICAgLy8gMy4gQnViYmxpbmcgUml2ZXJzICYgQ3VycmVudCBBcnJvd3NcbiAgICBmb3IgKGNvbnN0IHIgb2Ygcy5yaXZlcnMpIHtcbiAgICAgIGcuZmlsbFN0eWxlKHIucmFwaWQgPyAweDJjN2VhOCA6IDB4NGFhM2M4LCAwLjg4KTtcbiAgICAgIGcuZmlsbFJlY3Qoci54LCByLnN1cmZhY2VZIC0gOCwgci53aWR0aCwgMTMwKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4OWJlMGY3LCAwLjU1KTtcbiAgICAgIGcuZmlsbFJlY3Qoci54LCByLnN1cmZhY2VZIC0gOCwgci53aWR0aCwgNik7XG5cbiAgICAgIC8vIEFuaW1hdGVkIGN1cnJlbnQgYXJyb3dzXG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZThmYmZmLCAwLjgyKTtcbiAgICAgIGNvbnN0IHNwYWNpbmcgPSA3NTtcbiAgICAgIGNvbnN0IG9mZnNldCA9ICh0aGlzLmVsYXBzZWRTZWMgKiByLmZsb3dTcGVlZCAqIDAuNTUpICUgc3BhY2luZztcbiAgICAgIGZvciAobGV0IGF4ID0gci54ICsgMjAgKyBvZmZzZXQ7IGF4IDwgci54ICsgci53aWR0aCAtIDI1OyBheCArPSBzcGFjaW5nKSB7XG4gICAgICAgIGNvbnN0IGF5ID0gci5zdXJmYWNlWSArIDEyICsgTWF0aC5zaW4oYXggKiAwLjA1ICsgdGhpcy5lbGFwc2VkU2VjICogNCkgKiAzO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKGF4IC0gMTIsIGF5LCBheCArIDEwLCBheSk7XG4gICAgICAgIGcubGluZUJldHdlZW4oYXggKyAzLCBheSAtIDUsIGF4ICsgMTAsIGF5KTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihheCArIDMsIGF5ICsgNSwgYXggKyAxMCwgYXkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFRoZXJtYWwgVXBkcmFmdCBDb2x1bW5zIChzaGltbWVyaW5nIHJpc2luZyByaWJib25zKVxuICAgIGZvciAoY29uc3QgdGggb2Ygcy50aGVybWFscykge1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmY1YzAsIDAuMTEpO1xuICAgICAgZy5maWxsUmVjdCh0aC54IC0gdGgud2lkdGggKiAwLjUsIHRoLnRvcFksIHRoLndpZHRoLCB0aC5ib3R0b21ZIC0gdGgudG9wWSk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGZmZTg4NSwgMC41NSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICBjb25zdCByeCA9IHRoLnggLSB0aC53aWR0aCAqIDAuMyArIGkgKiAodGgud2lkdGggKiAwLjMpO1xuICAgICAgICBjb25zdCBwcm9ncmVzcyA9ICh0aGlzLmVsYXBzZWRTZWMgKiAwLjU1ICsgaSAqIDAuMzMpICUgMTtcbiAgICAgICAgY29uc3QgcnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGguYm90dG9tWSAtIDEyLCB0aC50b3BZICsgMjAsIHByb2dyZXNzKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8ocnggKyBNYXRoLnNpbihwcm9ncmVzcyAqIDgpICogNiwgcnkgKyAyNik7XG4gICAgICAgIGcubGluZVRvKHJ4IC0gTWF0aC5zaW4ocHJvZ3Jlc3MgKiA4KSAqIDYsIHJ5KTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gUmFpbmRyb3BzIHVuZGVyIHBhc3NpbmcgcmFpbiBjbG91ZHNcbiAgICBmb3IgKGNvbnN0IHJjIG9mIHRoaXMucmFpbkNsb3Vkcykge1xuICAgICAgZy5saW5lU3R5bGUoMS44LCAweDdkYTRjNCwgMC42NSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgICAgY29uc3QgcnggPSByYy5zcHJpdGUueCAtIHJjLndpZHRoICogMC40NSArICgoaSAqIDI5ICsgdGhpcy5lbGFwc2VkU2VjICogNDApICUgKHJjLndpZHRoICogMC45KSk7XG4gICAgICAgIGNvbnN0IHJ5ID0gcmMueSArIDM4ICsgKChpICogNTcgKyB0aGlzLmVsYXBzZWRTZWMgKiAyOTApICUgKHMuZ3JvdW5kWSAtIHJjLnkgLSA0NSkpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKHJ4LCByeSwgcnggLSA0LCByeSArIDE0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBBbWJpZW50IGRyaWZ0aW5nIGRhbmRlbGlvbiBwdWZmcyAmIGF1dHVtbiBnYWxlIGxlYXZlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnB1ZmZzKSB7XG4gICAgICBpZiAodGhpcy5pc0dhbGVBY3RpdmUpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhkOTdiMjksIDAuNzgpO1xuICAgICAgICBnLmZpbGxFbGxpcHNlKHAueCwgcC55LCBwLnNpemUgKiAyLjQsIHAuc2l6ZSAqIDEuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZmZmRmMiwgcC5hbHBoYSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA3LiBTdWJ0bGUgQWltICYgV2luZC1QcmV2aWV3IEFyYyB3aGVuIHJlYWR5IHRvIGxhdW5jaFxuICAgIGNvbnN0IGFnID0gdGhpcy5haW1HcmFwaGljcztcbiAgICBhZy5jbGVhcigpO1xuICAgIGlmICghdGhpcy5zZWVkLmFjdGl2ZSAmJiB0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycgJiYgIXRoaXMudWkuaXNNb2RhbFZpc2libGUoKSkge1xuICAgICAgY29uc3Qgb3ggPSBzLmJvdGFuaXN0WCArIDI4O1xuICAgICAgY29uc3Qgb3kgPSBzLmJvdGFuaXN0WSAtIDU4O1xuICAgICAgY29uc3QgcmFkID0gUGhhc2VyLk1hdGguRGVnVG9SYWQodGhpcy5haW1BbmdsZURlZyk7XG4gICAgICBjb25zdCBoYXNQYXJhY2h1dGUgPSB0aGlzLmF0dGFjaGVkVHJhaXRzLmluY2x1ZGVzKCdwYXJhY2h1dGUnKTtcbiAgICAgIGNvbnN0IGhhc1NhbWFyYSA9IHRoaXMuYXR0YWNoZWRUcmFpdHMuaW5jbHVkZXMoJ3NhbWFyYScpO1xuICAgICAgY29uc3QgaGFzQ29jb251dCA9IHRoaXMuYXR0YWNoZWRUcmFpdHMuaW5jbHVkZXMoJ2NvY29udXQnKTtcbiAgICAgIGNvbnN0IHNwZWVkRmFjdG9yID0gaGFzQ29jb251dCA/IDAuOTIgOiBoYXNQYXJhY2h1dGUgPyAwLjg0IDogaGFzU2FtYXJhID8gMS4wNCA6IDAuOTY7XG4gICAgICBjb25zdCBzcGQgPSAoNDIwICsgdGhpcy5haW1Qb3dlciAqIDI3MCkgKiBzcGVlZEZhY3RvcjtcblxuICAgICAgbGV0IHB4ID0gb3g7XG4gICAgICBsZXQgcHkgPSBveTtcbiAgICAgIGxldCB2eCA9IE1hdGguY29zKHJhZCkgKiBzcGQ7XG4gICAgICBsZXQgdnkgPSAtTWF0aC5zaW4ocmFkKSAqIHNwZDtcbiAgICAgIGNvbnN0IGdyYXYgPSBoYXNQYXJhY2h1dGUgPyA5NSA6IGhhc1NhbWFyYSA/IDE2NSA6IGhhc0NvY29udXQgPyA0MjAgOiAzMzA7XG4gICAgICBjb25zdCB3aW5kSW5mID0gaGFzUGFyYWNodXRlID8gMS41NSA6IGhhc1NhbWFyYSA/IDAuNzUgOiBoYXNDb2NvbnV0ID8gMC4yIDogMS4wO1xuXG4gICAgICBmb3IgKGxldCBzdGVwID0gMTsgc3RlcCA8PSAxNDsgc3RlcCsrKSB7XG4gICAgICAgIGNvbnN0IGR0U3RlcCA9IDAuMDc1O1xuICAgICAgICB2eCArPSB0aGlzLmN1cnJlbnRXaW5kICogd2luZEluZiAqIGR0U3RlcDtcbiAgICAgICAgdnkgKz0gZ3JhdiAqIGR0U3RlcDtcbiAgICAgICAgcHggKz0gdnggKiBkdFN0ZXA7XG4gICAgICAgIHB5ICs9IHZ5ICogZHRTdGVwO1xuICAgICAgICBpZiAocHkgPiBzLmdyb3VuZFkpIGJyZWFrO1xuICAgICAgICBjb25zdCBhbHBoYSA9ICgxIC0gc3RlcCAvIDE2KSAqICh0aGlzLmlzRHJhZ2dpbmdBaW0gPyAwLjkyIDogMC41NSk7XG4gICAgICAgIGFnLmZpbGxTdHlsZSgweGZmZmRmMiwgYWxwaGEpO1xuICAgICAgICBhZy5maWxsQ2lyY2xlKHB4LCBweSwgdGhpcy5pc0RyYWdnaW5nQWltID8gNSA6IDMuNSk7XG4gICAgICAgIGFnLmxpbmVTdHlsZSgxLjUsIDB4NGI3MDM0LCBhbHBoYSk7XG4gICAgICAgIGFnLnN0cm9rZUNpcmNsZShweCwgcHksIHRoaXMuaXNEcmFnZ2luZ0FpbSA/IDUgOiAzLjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDguIERlbnNlIEZvZyAoU3RhZ2UgNSkgdGhhdCBjbGVhcnMgc29mdGx5IGFzIHNlZWQgYXBwcm9hY2hlc1xuICAgIGNvbnN0IGZnID0gdGhpcy5mb2dHcmFwaGljcztcbiAgICBmZy5jbGVhcigpO1xuICAgIGlmIChzLmhhc0ZvZyAmJiBzLmZvZ1N0YXJ0WCkge1xuICAgICAgY29uc3QgY2xlYXJEaXN0ID0gdGhpcy5zZWVkLmFjdGl2ZSA/IE1hdGgubWF4KDAsIHRoaXMuc2VlZC54IC0gcy5mb2dTdGFydFggKyAxODApIDogMDtcbiAgICAgIGNvbnN0IGZvZ0FscGhhID0gUGhhc2VyLk1hdGguQ2xhbXAoMC41NSAtIGNsZWFyRGlzdCAqIDAuMDAwNTUsIDAuMSwgMC41NSk7XG4gICAgICBmZy5maWxsU3R5bGUoMHhlYWYyZWUsIGZvZ0FscGhhKTtcbiAgICAgIGZnLmZpbGxSZWN0KHMuZm9nU3RhcnRYLCAwLCBzLndvcmxkV2lkdGggLSBzLmZvZ1N0YXJ0WCArIDEwMCwgcy5ncm91bmRZICsgMTIwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlblN0YXRlLFxuICAgICAgICBzY29yZTogdGhpcy5zYXZlLnRvdGFsQmxvb21zLFxuICAgICAgICBsaXZlczogMyxcbiAgICAgICAgc3RhZ2VJbmRleDogdGhpcy5zdGFnZUluZGV4LFxuICAgICAgICBzdGFnZU5hbWU6IHRoaXMuc3RhZ2UubmFtZSxcbiAgICAgICAgYmxvb21zRm91bmQ6IHRoaXMuY29sb25pemVkSWRzLnNpemUsXG4gICAgICAgIGJsb29tc1RhcmdldDogdGhpcy5zdGFnZS5jbGVhcmluZ3MubGVuZ3RoLFxuICAgICAgICBzbG90czogdGhpcy5nZXRBdmFpbGFibGVTbG90cygpLFxuICAgICAgICBhdHRhY2hlZFRyYWl0czogWy4uLnRoaXMuYXR0YWNoZWRUcmFpdHNdLFxuICAgICAgICBzZWVkQWN0aXZlOiB0aGlzLnNlZWQuYWN0aXZlLFxuICAgICAgICBwbGF5ZXI6IHsgeDogdGhpcy5zdGFnZS5ib3RhbmlzdFgsIHk6IHRoaXMuc3RhZ2UuYm90YW5pc3RZIH0sXG4gICAgICAgIGxhc3RFdmVudDogdGhpcy5sYXN0RXZlbnQsXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRTdGFnZTogKGlkeDogbnVtYmVyKSA9PiB7XG4gICAgICAgIHRoaXMudWkuaGlkZVRpdGxlKCk7XG4gICAgICAgIHRoaXMudWkuaGlkZU1vZGFsKCk7XG4gICAgICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG4gICAgICAgIHRoaXMubG9hZFN0YWdlKGlkeCk7XG4gICAgICB9LFxuICAgICAgYXR0YWNoVHJhaXQ6ICh0cmFpdDogVHJhaXRJZCkgPT4ge1xuICAgICAgICB0aGlzLmF0dGFjaFRyYWl0KHRyYWl0KTtcbiAgICAgIH0sXG4gICAgICBsYXVuY2hTZWVkOiAoYW5nbGVEZWc/OiBudW1iZXIsIHBvd2VyPzogbnVtYmVyKSA9PiB7XG4gICAgICAgIHRoaXMudWkuaGlkZVRpdGxlKCk7XG4gICAgICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG4gICAgICAgIHRoaXMubGF1bmNoU2VlZChhbmdsZURlZywgcG93ZXIpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSB0aGlzLnNjcmVlblN0YXRlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gdGhpcy5zYXZlLnRvdGFsQmxvb21zO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnN0YWdlSW5kZXggPSB0aGlzLnN0YWdlSW5kZXg7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc3RhZ2VOYW1lID0gdGhpcy5zdGFnZS5uYW1lO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmJsb29tc0ZvdW5kID0gdGhpcy5jb2xvbml6ZWRJZHMuc2l6ZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5ibG9vbXNUYXJnZXQgPSB0aGlzLnN0YWdlLmNsZWFyaW5ncy5sZW5ndGg7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2xvdHMgPSB0aGlzLmdldEF2YWlsYWJsZVNsb3RzKCk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuYXR0YWNoZWRUcmFpdHMgPSBbLi4udGhpcy5hdHRhY2hlZFRyYWl0c107XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2VlZEFjdGl2ZSA9IHRoaXMuc2VlZC5hY3RpdmU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucGxheWVyID0geyB4OiB0aGlzLnN0YWdlLmJvdGFuaXN0WCwgeTogdGhpcy5zdGFnZS5ib3RhbmlzdFkgfTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5sYXN0RXZlbnQgPSB0aGlzLmxhc3RFdmVudDtcbiAgfVxufVxuIiwgInR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2xhdW5jaCdcbiAgfCAnYXR0YWNoJ1xuICB8ICd3aW5kJ1xuICB8ICdzcGxhc2gnXG4gIHwgJ2NyaXR0ZXInXG4gIHwgJ2Jsb29tJ1xuICB8ICdmYWlsJ1xuICB8ICdyYWluJztcblxuY29uc3QgU0ZYX1VSTFM6IFJlY29yZDxTZnhOYW1lLCBzdHJpbmc+ID0ge1xuICBsYXVuY2g6ICdhc3NldHMvYXVkaW8vc2Z4X2xhdW5jaC53YXYnLFxuICBhdHRhY2g6ICdhc3NldHMvYXVkaW8vc2Z4X2F0dGFjaC53YXYnLFxuICB3aW5kOiAnYXNzZXRzL2F1ZGlvL3NmeF93aW5kLndhdicsXG4gIHNwbGFzaDogJ2Fzc2V0cy9hdWRpby9zZnhfc3BsYXNoLndhdicsXG4gIGNyaXR0ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X2NyaXR0ZXIud2F2JyxcbiAgYmxvb206ICdhc3NldHMvYXVkaW8vc2Z4X2Jsb29tLndhdicsXG4gIGZhaWw6ICdhc3NldHMvYXVkaW8vc2Z4X2ZhaWwud2F2JyxcbiAgcmFpbjogJ2Fzc2V0cy9hdWRpby9zZnhfcmFpbi53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIE1lYWRvd0F1ZGlvIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeE5hbWUsIEF1ZGlvQnVmZmVyPigpO1xuICBwcml2YXRlIGJnbTogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkaW5nU3RhcnRlZCA9IGZhbHNlO1xuXG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20ubXV0ZWQgPSBtdXRlZDtcbiAgICAgIGlmICghbXV0ZWQgJiYgdGhpcy51bmxvY2tlZCAmJiB0aGlzLmJnbS5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5tdXRlZCAmJiB0aGlzLmJnbS5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG5cbiAgICB0cnkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5jdHggPSBudWxsO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vbWVhZG93X3RoZW1lLm1wMycpO1xuICAgICAgdGhpcy5iZ20ubG9vcCA9IHRydWU7XG4gICAgICB0aGlzLmJnbS52b2x1bWUgPSAwLjI4O1xuICAgICAgdGhpcy5iZ20ubXV0ZWQgPSB0aGlzLm11dGVkO1xuICAgIH1cbiAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmxvYWRpbmdTdGFydGVkKSB7XG4gICAgICB0aGlzLmxvYWRpbmdTdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMucHJlbG9hZFNmeCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcHJlbG9hZFNmeCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgKE9iamVjdC5rZXlzKFNGWF9VUkxTKSBhcyBTZnhOYW1lW10pLmZvckVhY2goKG5hbWUpID0+IHtcbiAgICAgIGZldGNoKFNGWF9VUkxTW25hbWVdKVxuICAgICAgICAudGhlbigocmVzKSA9PiAocmVzLm9rID8gcmVzLmFycmF5QnVmZmVyKCkgOiBQcm9taXNlLnJlamVjdCgpKSlcbiAgICAgICAgLnRoZW4oKGJ1ZikgPT4gY3R4LmRlY29kZUF1ZGlvRGF0YShidWYpKVxuICAgICAgICAudGhlbigoZGVjb2RlZCkgPT4ge1xuICAgICAgICAgIHRoaXMuYnVmZmVycy5zZXQobmFtZSwgZGVjb2RlZCk7XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5KG5hbWU6IFNmeE5hbWUsIHZvbHVtZSA9IDAuNik6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IGJ1ZiA9IHRoaXMuYnVmZmVycy5nZXQobmFtZSk7XG4gICAgaWYgKCFidWYpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgICBjb25zdCBzcmMgPSB0aGlzLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNyYy5idWZmZXIgPSBidWY7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdm9sdW1lO1xuICAgICAgc3JjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgc3JjLnN0YXJ0KCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gaGljY3Vwc1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IFN0YWdlQ29uZmlnLCBUcmFpdE1ldGEgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRSQUlUX0NBVEFMT0c6IFRyYWl0TWV0YVtdID0gW1xuICB7XG4gICAgaWQ6ICdwYXJhY2h1dGUnLFxuICAgIG5hbWU6ICdQYXJhY2h1dGUnLFxuICAgIGhpbnQ6ICdGbG9hdHMgb24gdGhlcm1hbHMnLFxuICAgIGRlc2NyaXB0aW9uOiAnRmVhdGhlcnkgZGFuZGVsaW9uIHBsdW1lIGxpZnRzIGhpZ2ggb24gd2FybSB0aGVybWFscywgYnV0IHJhaW4gd2VpZ2hzIGl0IGRvd24uJyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvdHJhaXRfcGFyYWNodXRlLnBuZycsXG4gICAgdW5sb2NrU3RhZ2U6IDAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NhbWFyYScsXG4gICAgbmFtZTogJ1NhbWFyYSBXaW5nJyxcbiAgICBoaW50OiAnU3RlYWR5IGxvdyBnbGlkZScsXG4gICAgZGVzY3JpcHRpb246ICdTcGlubmluZyBtYXBsZSBibGFkZXMgZ2xpZGUgc21vb3RobHkgcGFzdCBndXN0cywgYnV0IG92ZXJncm93biBicmlhcnMgc25hZyBsb3cgZmx5ZXJzLicsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL3RyYWl0X3NhbWFyYS5wbmcnLFxuICAgIHVubG9ja1N0YWdlOiAwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb2NvbnV0JyxcbiAgICBuYW1lOiAnQ29jb251dCBIdXNrJyxcbiAgICBoaW50OiAnUmlkZXMgcml2ZXJzJyxcbiAgICBkZXNjcmlwdGlvbjogJ1dhdGVycHJvb2YgYnVveWFudCBodXNrIGZsb2F0cyBhY3Jvc3MgYnViYmxpbmcgc3RyZWFtcyBhbmQgaWdub3JlcyByYWluc3Rvcm1zLicsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL3RyYWl0X2NvY29udXQucG5nJyxcbiAgICB1bmxvY2tTdGFnZTogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYnVycicsXG4gICAgbmFtZTogJ0hvb2tlZCBCdXJyJyxcbiAgICBoaW50OiAnQ2xpbmdzIHRvIGNyaXR0ZXJzJyxcbiAgICBkZXNjcmlwdGlvbjogJ1RpbnkgaG9va3MgaGl0Y2hoaWtlIG9uIHBhc3NpbmcgZm94ZXMsIHJhYmJpdHMsIGFuZCBkZWVyIHJpZ2h0IHBhc3QgYnJpYXJzIGFuZCBzaGFkZS4nLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy90cmFpdF9idXJyLnBuZycsXG4gICAgdW5sb2NrU3RhZ2U6IDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NoZWxsJyxcbiAgICBuYW1lOiAnTnV0IFNoZWxsJyxcbiAgICBoaW50OiAnUmVzaXN0cyBnYWxlcyAmIGJpcmRzJyxcbiAgICBkZXNjcmlwdGlvbjogJ1N0dXJkeSB3YWxudXQgY29hdCBzaGllbGRzIHBvZHMgZnJvbSBodW5ncnkgYmlyZHMgYW5kIGFuY2hvcnMgYWdhaW5zdCBhdXR1bW4gZ2FsZXMuJyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvdHJhaXRfc2hlbGwucG5nJyxcbiAgICB1bmxvY2tTdGFnZTogMyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTVEFHRVM6IFN0YWdlQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpbmRleDogMCxcbiAgICBuYW1lOiAnMS4gU3VubGl0IEhpbGxzaWRlJyxcbiAgICBzdWJ0aXRsZTogJ0NhdGNoIGJyZWV6ZXMgJiB0aGVybWFscyBwYXN0IHRoZSBwYXJlbnQgb2FrIHNoYWRlJyxcbiAgICB3b3JsZFdpZHRoOiAxOTAwLFxuICAgIGdyb3VuZFk6IDU5MCxcbiAgICBib3RhbmlzdFg6IDI2NixcbiAgICBib3RhbmlzdFk6IDQzMixcbiAgICBzaGFkZUVuZFg6IDQ2NSxcbiAgICBiYXNlV2luZDogNDIsXG4gICAgY2xlYXJpbmdzOiBbXG4gICAgICB7IGlkOiAnczFfYzEnLCB4OiA4NjAsIHk6IDU5MCwgd2lkdGg6IDE3NSwgbGFiZWw6ICdDbG92ZXIgR2xhZGUnIH0sXG4gICAgICB7IGlkOiAnczFfYzInLCB4OiAxNDcwLCB5OiA1OTAsIHdpZHRoOiAxODUsIGxhYmVsOiAnSGlnaCBTdW4gTWVhZG93JyB9LFxuICAgIF0sXG4gICAgdGhlcm1hbHM6IFtcbiAgICAgIHsgeDogNjQwLCB3aWR0aDogMTMwLCBib3R0b21ZOiA1ODUsIHRvcFk6IDE2MCwgbGlmdDogMjkwIH0sXG4gICAgICB7IHg6IDExMjAsIHdpZHRoOiAxNDAsIGJvdHRvbVk6IDU4NSwgdG9wWTogMTQwLCBsaWZ0OiAzMTAgfSxcbiAgICBdLFxuICAgIHJpdmVyczogW10sXG4gICAgY3JpdHRlcnM6IFtcbiAgICAgIHsga2luZDogJ3JhYmJpdCcsIG1pblg6IDU0MCwgbWF4WDogOTgwLCB5OiA1OTAsIHNwZWVkOiA2OCwgc3RhcnRYOiA2NTAgfSxcbiAgICBdLFxuICAgIGJyaWFyczogW10sXG4gICAgcmFpbkNsb3VkczogW10sXG4gICAgYmlyZHM6IFtdLFxuICAgIGNhbm9weUJyYW5jaGVzOiBbXSxcbiAgICByZXdhcmRTcHJvdXQ6IHRydWUsXG4gICAgcmV3YXJkQ29tcGFuaW9uOiAncmFiYml0JyxcbiAgICB0aXA6ICdEcmFnIGZyb20gdGhlIGJvdGFuaXN0IHRvIGFpbSEgVXNlIFBhcmFjaHV0ZSBvbiB0aGVybWFscyBvciBTYW1hcmEgdG8gZ2xpZGUgcGFzdCB0aGUgc2hhZGVkIG9hay4nLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDEsXG4gICAgbmFtZTogJzIuIEJ1YmJsaW5nIEJyb29rJyxcbiAgICBzdWJ0aXRsZTogJ0Zsb2F0IGNvY29udXQgaHVza3Mgb24gY3VycmVudHMgJiBkb2RnZSBwYXNzaW5nIHJhaW4nLFxuICAgIHdvcmxkV2lkdGg6IDIwNTAsXG4gICAgZ3JvdW5kWTogNTkwLFxuICAgIGJvdGFuaXN0WDogMjY2LFxuICAgIGJvdGFuaXN0WTogNDMyLFxuICAgIHNoYWRlRW5kWDogNDU1LFxuICAgIGJhc2VXaW5kOiAzNSxcbiAgICBjbGVhcmluZ3M6IFtcbiAgICAgIHsgaWQ6ICdzMl9jMScsIHg6IDEyMjUsIHk6IDU5MCwgd2lkdGg6IDE3MCwgbGFiZWw6ICdSaXZlcmJhbmsgR2xhZGUnIH0sXG4gICAgICB7IGlkOiAnczJfYzInLCB4OiAxNzE1LCB5OiA1OTAsIHdpZHRoOiAxODAsIGxhYmVsOiAnRmVybiBIb2xsb3cnIH0sXG4gICAgXSxcbiAgICB0aGVybWFsczogW1xuICAgICAgeyB4OiAxMzY1LCB3aWR0aDogMTI1LCBib3R0b21ZOiA1ODUsIHRvcFk6IDE2NSwgbGlmdDogMjk1IH0sXG4gICAgXSxcbiAgICByaXZlcnM6IFtcbiAgICAgIHsgeDogNjIwLCB3aWR0aDogNTEwLCBzdXJmYWNlWTogNTk2LCBmbG93U3BlZWQ6IDEzNSwgcmFwaWQ6IGZhbHNlIH0sXG4gICAgXSxcbiAgICBjcml0dGVyczogW10sXG4gICAgYnJpYXJzOiBbXSxcbiAgICByYWluQ2xvdWRzOiBbXG4gICAgICB7IG1pblg6IDc4MCwgbWF4WDogMTUyMCwgeTogMTU1LCBzcGVlZDogNTgsIHdpZHRoOiAxODUgfSxcbiAgICBdLFxuICAgIGJpcmRzOiBbXSxcbiAgICBjYW5vcHlCcmFuY2hlczogW10sXG4gICAgcmV3YXJkQ29tcGFuaW9uOiAnZm94JyxcbiAgICB0aXA6ICdXYXRlcnByb29mIENvY29udXQgSHVza3MgcmlkZSB0aGUgc3RyZWFtIHRvIFJpdmVyYmFuayEgVGltZSB5b3VyIFBhcmFjaHV0ZSBvciBTYW1hcmEgYXJvdW5kIHRoZSByYWluY2xvdWQuJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAyLFxuICAgIG5hbWU6ICczLiBCcmlhciBDcml0dGVyIFRyYWlsJyxcbiAgICBzdWJ0aXRsZTogJ0hpdGNoaGlrZSBvbiB3b29kbGFuZCBjcml0dGVycyBwYXN0IHRob3JueSB0aGlja2V0cycsXG4gICAgd29ybGRXaWR0aDogMjE1MCxcbiAgICBncm91bmRZOiA1OTAsXG4gICAgYm90YW5pc3RYOiAyNjYsXG4gICAgYm90YW5pc3RZOiA0MzIsXG4gICAgc2hhZGVFbmRYOiA0NTUsXG4gICAgYmFzZVdpbmQ6IDMwLFxuICAgIGNsZWFyaW5nczogW1xuICAgICAgeyBpZDogJ3MzX2MxJywgeDogMTEyMCwgeTogNTkwLCB3aWR0aDogMTcwLCBsYWJlbDogJ0ZveGdsb3ZlIFBhdGNoJyB9LFxuICAgICAgeyBpZDogJ3MzX2MyJywgeDogMTc2MCwgeTogNTkwLCB3aWR0aDogMTg1LCBsYWJlbDogJ0RhbmRlbGlvbiBLbm9sbCcgfSxcbiAgICBdLFxuICAgIHRoZXJtYWxzOiBbXG4gICAgICB7IHg6IDEzNTAsIHdpZHRoOiAxMzAsIGJvdHRvbVk6IDU4NSwgdG9wWTogMTYwLCBsaWZ0OiAzMTUgfSxcbiAgICBdLFxuICAgIHJpdmVyczogW10sXG4gICAgY3JpdHRlcnM6IFtcbiAgICAgIHsga2luZDogJ3JhYmJpdCcsIG1pblg6IDQ4MCwgbWF4WDogMTIwMCwgeTogNTkwLCBzcGVlZDogNzgsIHN0YXJ0WDogNjAwIH0sXG4gICAgICB7IGtpbmQ6ICdmb3gnLCBtaW5YOiA5ODAsIG1heFg6IDE4NDAsIHk6IDU5MCwgc3BlZWQ6IDk0LCBzdGFydFg6IDEyNjAgfSxcbiAgICBdLFxuICAgIGJyaWFyczogW1xuICAgICAgeyB4OiA3NzAsIHk6IDU5MCwgd2lkdGg6IDE2NSwgaGVpZ2h0OiAxMTAgfSxcbiAgICAgIHsgeDogMTQ5NSwgeTogNTkwLCB3aWR0aDogMTcwLCBoZWlnaHQ6IDExNSB9LFxuICAgIF0sXG4gICAgcmFpbkNsb3VkczogW10sXG4gICAgYmlyZHM6IFtdLFxuICAgIGNhbm9weUJyYW5jaGVzOiBbXSxcbiAgICByZXdhcmRTcHJvdXQ6IHRydWUsXG4gICAgdGlwOiAnQXR0YWNoIGEgSG9va2VkIEJ1cnIgYW5kIGRyb3AgaXQgb250byBhIHBhc3NpbmcgcmFiYml0IG9yIGZveCB0byBoaXRjaGhpa2UgcmlnaHQgcGFzdCB0aG9ybnkgYnJpYXJzIScsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICBuYW1lOiAnNC4gQXV0dW1uIEdhbGUgUmlkZ2UnLFxuICAgIHN1YnRpdGxlOiAnV2VhdGhlciBzdWRkZW4gZ3VzdHMsIGh1bmdyeSBqYXlzICYgc2hpZnRpbmcgY2Fub3B5JyxcbiAgICB3b3JsZFdpZHRoOiAyMjIwLFxuICAgIGdyb3VuZFk6IDU5MCxcbiAgICBib3RhbmlzdFg6IDI2NixcbiAgICBib3RhbmlzdFk6IDQzMixcbiAgICBzaGFkZUVuZFg6IDQ1NSxcbiAgICBiYXNlV2luZDogNDUsXG4gICAgaGFzR2FsZXM6IHRydWUsXG4gICAgY2xlYXJpbmdzOiBbXG4gICAgICB7IGlkOiAnczRfYzEnLCB4OiAxMDkwLCB5OiA1OTAsIHdpZHRoOiAxNzUsIGxhYmVsOiAnR29sZGVuIENsZWFyaW5nJyB9LFxuICAgICAgeyBpZDogJ3M0X2MyJywgeDogMTgyMCwgeTogNTkwLCB3aWR0aDogMTg1LCBsYWJlbDogJ0JyZWV6ZSBUZXJyYWNlJyB9LFxuICAgIF0sXG4gICAgdGhlcm1hbHM6IFtcbiAgICAgIHsgeDogNzQwLCB3aWR0aDogMTM1LCBib3R0b21ZOiA1ODUsIHRvcFk6IDE1MCwgbGlmdDogMzEwIH0sXG4gICAgICB7IHg6IDE0MTAsIHdpZHRoOiAxMzUsIGJvdHRvbVk6IDU4NSwgdG9wWTogMTUwLCBsaWZ0OiAzMjAgfSxcbiAgICBdLFxuICAgIHJpdmVyczogW10sXG4gICAgY3JpdHRlcnM6IFtcbiAgICAgIHsga2luZDogJ2ZveCcsIG1pblg6IDUyMCwgbWF4WDogMTIyMCwgeTogNTkwLCBzcGVlZDogODgsIHN0YXJ0WDogNzAwIH0sXG4gICAgXSxcbiAgICBicmlhcnM6IFtcbiAgICAgIHsgeDogMTI5MCwgeTogNTkwLCB3aWR0aDogMTU1LCBoZWlnaHQ6IDEwOCB9LFxuICAgIF0sXG4gICAgcmFpbkNsb3VkczogW10sXG4gICAgYmlyZHM6IFtcbiAgICAgIHsgaG9tZVg6IDExNTAsIGhvbWVZOiAyNjUsIHBhdHJvbFJhZGl1czogMTgwLCBzcGVlZDogMTE1IH0sXG4gICAgICB7IGhvbWVYOiAxNjIwLCBob21lWTogMjQ1LCBwYXRyb2xSYWRpdXM6IDE3MCwgc3BlZWQ6IDEyMiB9LFxuICAgIF0sXG4gICAgY2Fub3B5QnJhbmNoZXM6IFtcbiAgICAgIHsgeDogMTgyMCwgeTogNDcwLCBjbG9zZWRYOiAxODIwLCBvcGVuWDogMjA0MCwgcGVyaW9kU2VjOiA3LjAsIHBoYXNlOiAwIH0sXG4gICAgXSxcbiAgICByZXdhcmRDb21wYW5pb246ICdkZWVyJyxcbiAgICB0aXA6ICdQYWlyIE51dCBTaGVsbCB3aXRoIFBhcmFjaHV0ZSBvciBTYW1hcmEgdG8gcmVzaXN0IHN1ZGRlbiBhdXR1bW4gZ2FsZXMgYW5kIGJvdW5jZSBvZmYgaHVuZ3J5IGpheXMhJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiA0LFxuICAgIG5hbWU6ICc1LiBNaXN0eSBDb2FzdGxpbmUnLFxuICAgIHN1YnRpdGxlOiAnTWFzdGVyIHdpbmQsIHJhcGlkcywgZm9nICYgd2lsZGxpZmUgdG8gYmxvb20gdGhlIGlzbGFuZCcsXG4gICAgd29ybGRXaWR0aDogMjQyMCxcbiAgICBncm91bmRZOiA1OTAsXG4gICAgYm90YW5pc3RYOiAyNjYsXG4gICAgYm90YW5pc3RZOiA0MzIsXG4gICAgc2hhZGVFbmRYOiA0NTUsXG4gICAgYmFzZVdpbmQ6IDUwLFxuICAgIGhhc0dhbGVzOiB0cnVlLFxuICAgIGhhc0ZvZzogdHJ1ZSxcbiAgICBmb2dTdGFydFg6IDEzMjAsXG4gICAgY2xlYXJpbmdzOiBbXG4gICAgICB7IGlkOiAnczVfYzEnLCB4OiAxMTYwLCB5OiA1OTAsIHdpZHRoOiAxNjUsIGxhYmVsOiAnUmFwaWRzIExhbmRpbmcnIH0sXG4gICAgICB7IGlkOiAnczVfYzInLCB4OiAxNjc1LCB5OiA1OTAsIHdpZHRoOiAxNjUsIGxhYmVsOiAnTWlzdHkgR2xhZGUnIH0sXG4gICAgICB7IGlkOiAnczVfYzMnLCB4OiAyMTQwLCB5OiA1OTAsIHdpZHRoOiAxODUsIGxhYmVsOiAnU3VubGl0IE92ZXJsb29rJyB9LFxuICAgIF0sXG4gICAgdGhlcm1hbHM6IFtcbiAgICAgIHsgeDogMTMzMCwgd2lkdGg6IDEzNSwgYm90dG9tWTogNTg1LCB0b3BZOiAxNDUsIGxpZnQ6IDMyNSB9LFxuICAgICAgeyB4OiAxODYwLCB3aWR0aDogMTM1LCBib3R0b21ZOiA1ODUsIHRvcFk6IDE0NSwgbGlmdDogMzI1IH0sXG4gICAgXSxcbiAgICByaXZlcnM6IFtcbiAgICAgIHsgeDogNTgwLCB3aWR0aDogNDk1LCBzdXJmYWNlWTogNTk2LCBmbG93U3BlZWQ6IDE3NSwgcmFwaWQ6IHRydWUgfSxcbiAgICBdLFxuICAgIGNyaXR0ZXJzOiBbXG4gICAgICB7IGtpbmQ6ICdkZWVyJywgbWluWDogMTEyMCwgbWF4WDogMjIyMCwgeTogNTkwLCBzcGVlZDogODQsIHN0YXJ0WDogMTQyMCB9LFxuICAgIF0sXG4gICAgYnJpYXJzOiBbXG4gICAgICB7IHg6IDE0ODUsIHk6IDU5MCwgd2lkdGg6IDE1NSwgaGVpZ2h0OiAxMTAgfSxcbiAgICBdLFxuICAgIHJhaW5DbG91ZHM6IFtcbiAgICAgIHsgbWluWDogOTgwLCBtYXhYOiAxNzgwLCB5OiAxNTAsIHNwZWVkOiA2Miwgd2lkdGg6IDE4NSB9LFxuICAgIF0sXG4gICAgYmlyZHM6IFtcbiAgICAgIHsgaG9tZVg6IDE3MjAsIGhvbWVZOiAyNTAsIHBhdHJvbFJhZGl1czogMTkwLCBzcGVlZDogMTI1IH0sXG4gICAgXSxcbiAgICBjYW5vcHlCcmFuY2hlczogW1xuICAgICAgeyB4OiAyMTQwLCB5OiA0NjUsIGNsb3NlZFg6IDIxNDAsIG9wZW5YOiAyMzcwLCBwZXJpb2RTZWM6IDcuNSwgcGhhc2U6IDEuMiB9LFxuICAgIF0sXG4gICAgdGlwOiAnQ29tYmluZSB0cmFpdHMgYWNyb3NzIHlvdXIgc2xvdHMhIFJpZGUgc3dvbGxlbiByYXBpZHMgd2l0aCBDb2NvbnV0IEh1c2ssIG9yIGhpdGNoaGlrZSBvbiB0aGUgc3BvdHRlZCBkZWVyLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZFN0YWdlOiAwLFxuICBjb21wbGV0ZWRTdGFnZXM6IFtdLFxuICB0b3RhbEJsb29tczogMCxcbiAgYW5jaWVudFNwcm91dHM6IDAsXG4gIGNvbXBhbmlvbnM6IFtdLFxuICBjcm93blVubG9ja2VkOiBmYWxzZSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuY29uc3QgU0FWRV9LRVkgPSAnbWVhZG93X2JvdGFuaXN0X3NhdmVfdjEnO1xuY29uc3QgbWVtRmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5mdW5jdGlvbiByZWFkRmFsbGJhY2soa2V5OiBzdHJpbmcpOiB1bmtub3duIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICByZXR1cm4gcmF3ID8gSlNPTi5wYXJzZShyYXcpIDogbnVsbDtcbiAgfSBjYXRjaCB7XG4gICAgY29uc3QgcmF3ID0gbWVtRmFsbGJhY2suZ2V0KGtleSk7XG4gICAgcmV0dXJuIHJhdyA/IEpTT04ucGFyc2UocmF3KSA6IG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVGYWxsYmFjayhrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgY29uc3Qgc3RyID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHN0cik7XG4gIH0gY2F0Y2gge1xuICAgIG1lbUZhbGxiYWNrLnNldChrZXksIHN0cik7XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGxldCByYXc6IHVua25vd24gPSBudWxsO1xuICB0cnkge1xuICAgIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAoc3RvcmFnZSkge1xuICAgICAgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQoU0FWRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgIH0gZWxzZSB7XG4gICAgICByYXcgPSByZWFkRmFsbGJhY2soU0FWRV9LRVkpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgcmF3ID0gcmVhZEZhbGxiYWNrKFNBVkVfS0VZKTtcbiAgfVxuXG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCBjb21wbGV0ZWRTdGFnZXM6IFtdLCBjb21wYW5pb25zOiBbXSB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBQYXJ0aWFsPFNhdmVEYXRhPjtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHVubG9ja2VkU3RhZ2U6IE51bWJlci5pc0Zpbml0ZShvYmoudW5sb2NrZWRTdGFnZSlcbiAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oNCwgTnVtYmVyKG9iai51bmxvY2tlZFN0YWdlKSkpXG4gICAgICA6IDAsXG4gICAgY29tcGxldGVkU3RhZ2VzOiBBcnJheS5pc0FycmF5KG9iai5jb21wbGV0ZWRTdGFnZXMpXG4gICAgICA/IG9iai5jb21wbGV0ZWRTdGFnZXMuZmlsdGVyKChuKSA9PiBOdW1iZXIuaXNGaW5pdGUobikpXG4gICAgICA6IFtdLFxuICAgIHRvdGFsQmxvb21zOiBOdW1iZXIuaXNGaW5pdGUob2JqLnRvdGFsQmxvb21zKSA/IE1hdGgubWF4KDAsIE51bWJlcihvYmoudG90YWxCbG9vbXMpKSA6IDAsXG4gICAgYW5jaWVudFNwcm91dHM6IE51bWJlci5pc0Zpbml0ZShvYmouYW5jaWVudFNwcm91dHMpXG4gICAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKDIsIE51bWJlcihvYmouYW5jaWVudFNwcm91dHMpKSlcbiAgICAgIDogMCxcbiAgICBjb21wYW5pb25zOiBBcnJheS5pc0FycmF5KG9iai5jb21wYW5pb25zKVxuICAgICAgPyBvYmouY29tcGFuaW9ucy5maWx0ZXIoKGMpOiBjIGlzICdmb3gnIHwgJ3JhYmJpdCcgfCAnZGVlcicgPT5cbiAgICAgICAgICBjID09PSAnZm94JyB8fCBjID09PSAncmFiYml0JyB8fCBjID09PSAnZGVlcidcbiAgICAgICAgKVxuICAgICAgOiBbXSxcbiAgICBjcm93blVubG9ja2VkOiBCb29sZWFuKG9iai5jcm93blVubG9ja2VkKSxcbiAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICBzdG9yYWdlLnNldChTQVZFX0tFWSwgZGF0YSkuY2F0Y2goKCkgPT4ge30pO1xuICB9IGVsc2Uge1xuICAgIHdyaXRlRmFsbGJhY2soU0FWRV9LRVksIGRhdGEpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiBnZXRTbmFwc2hvdCgpIH0pLCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cbiIsICJpbXBvcnQgeyBTVEFHRVMsIFRSQUlUX0NBVEFMT0cgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyBTYXZlRGF0YSwgU3RhZ2VDb25maWcsIFRyYWl0SWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUNhbGxiYWNrcyB7XG4gIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvbkF0dGFjaFRyYWl0OiAodHJhaXQ6IFRyYWl0SWQpID0+IHZvaWQ7XG4gIG9uUmVtb3ZlU2xvdDogKHNsb3RJbmRleDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkxhdW5jaFNlZWQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVzZXRTZWVkOiAoKSA9PiB2b2lkO1xuICBvblNjb3V0TWVhZG93OiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdFN0YWdlOiAoc3RhZ2VJbmRleDogbnVtYmVyKSA9PiB2b2lkO1xuICBvblRvZ2dsZUF1ZGlvOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgTWVhZG93VUkge1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkVG9wOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB3b3Jrc2hvcFRyYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0QmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbE92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQ29udGVudDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRTdGFnZU5hbWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEJsb29tczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU3Byb3V0czogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkV2VhdGhlcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkV2luZExhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5BdWRpbzogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTGF1bmNoOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzbG90TGlzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHJhaXRDYXJkczogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFVJQ2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogVUlDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5odWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgICB0aGlzLndvcmtzaG9wVHJheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3b3Jrc2hvcC10cmF5JykhO1xuICAgIHRoaXMudG9hc3RCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtYmFubmVyJykhO1xuICAgIHRoaXMubW9kYWxPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLW92ZXJsYXknKSE7XG4gICAgdGhpcy5tb2RhbENvbnRlbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY29udGVudCcpITtcblxuICAgIHRoaXMuaHVkU3RhZ2VOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdGFnZS1uYW1lJykhO1xuICAgIHRoaXMuaHVkQmxvb21zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ibG9vbXMnKSE7XG4gICAgdGhpcy5odWRTcHJvdXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zcHJvdXRzJykhO1xuICAgIHRoaXMuaHVkV2VhdGhlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd2VhdGhlcicpITtcbiAgICB0aGlzLmh1ZFdpbmRMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd2luZC1sYWJlbCcpITtcbiAgICB0aGlzLmJ0bkF1ZGlvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hdWRpbycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuTGF1bmNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sYXVuY2gnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnNsb3RMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nsb3QtbGlzdCcpITtcbiAgICB0aGlzLnRyYWl0Q2FyZHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJhaXQtY2FyZHMnKSE7XG5cbiAgICB0aGlzLmJpbmRTdGF0aWNCdXR0b25zKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTdGF0aWNCdXR0b25zKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcbiAgICBpZiAoc3RhcnRCdG4pIHtcbiAgICAgIHN0YXJ0QnRuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgICBzdGFydEJ0bi50ZXh0Q29udGVudCA9ICdTdGFydCBQbGFudGluZyc7XG4gICAgfVxuICAgIGNvbnN0IHN0YXJ0SGFuZGxlciA9IChlOiBFdmVudCkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuaGlkZVRpdGxlKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0R2FtZSgpO1xuICAgIH07XG4gICAgc3RhcnRCdG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgc3RhcnRIYW5kbGVyKTtcblxuICAgIC8vIEFsbG93IHRhcHBpbmcgYW55d2hlcmUgb24gdGl0bGUgb3ZlcmxheSB0byBzdGFydCBjbGVhbmx5XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkge1xuICAgICAgICB0aGlzLmhpZGVUaXRsZSgpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sYXVuY2gnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkxhdW5jaFNlZWQoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0LXNlZWQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlc2V0U2VlZCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2NvdXQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNjb3V0TWVhZG93KCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFnZXMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm9wZW5TdGFnZVNlbGVjdCgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuQXVkaW8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZUF1ZGlvKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGxhdGVzdFNhdmU6IFNhdmVEYXRhIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGF0ZXN0U3RhZ2VJbmRleCA9IDA7XG5cbiAgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkVG9wLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgdGhpcy53b3Jrc2hvcFRyYXkuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICB0aGlzLmhpZGVNb2RhbCgpO1xuICB9XG5cbiAgaGlkZVRpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkVG9wLnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7XG4gICAgdGhpcy53b3Jrc2hvcFRyYXkuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgfVxuXG4gIGlzVGl0bGVWaXNpYmxlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAhdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgfVxuXG4gIGlzTW9kYWxWaXNpYmxlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAhdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgfVxuXG4gIGhpZGVNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNldE11dGVkTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bkF1ZGlvLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQgT2ZmJyA6ICdTb3VuZCBPbic7XG4gIH1cblxuICBzZXRMYXVuY2hFbmFibGVkKGVuYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bkxhdW5jaC50ZXh0Q29udGVudCA9IGVuYWJsZWQgPyAnUmVsZWFzZSBTZWVkJyA6ICdJbiBGbGlnaHQuLi4nO1xuICAgIHRoaXMuYnRuTGF1bmNoLmRpc2FibGVkID0gIWVuYWJsZWQ7XG4gICAgdGhpcy5idG5MYXVuY2guc3R5bGUub3BhY2l0eSA9IGVuYWJsZWQgPyAnMScgOiAnMC43JztcbiAgfVxuXG4gIHVwZGF0ZUh1ZChcbiAgICBzdGFnZTogU3RhZ2VDb25maWcsXG4gICAgYmxvb21zRm91bmQ6IG51bWJlcixcbiAgICBzbG90czogbnVtYmVyLFxuICAgIGF0dGFjaGVkVHJhaXRzOiBUcmFpdElkW10sXG4gICAgc2F2ZTogU2F2ZURhdGFcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5sYXRlc3RTYXZlID0gc2F2ZTtcbiAgICB0aGlzLmxhdGVzdFN0YWdlSW5kZXggPSBzdGFnZS5pbmRleDtcblxuICAgIHRoaXMuaHVkU3RhZ2VOYW1lLnRleHRDb250ZW50ID0gc3RhZ2UubmFtZTtcbiAgICB0aGlzLmh1ZEJsb29tcy50ZXh0Q29udGVudCA9IGBCbG9vbXMgJHtibG9vbXNGb3VuZH0vJHtzdGFnZS5jbGVhcmluZ3MubGVuZ3RofWA7XG4gICAgdGhpcy5odWRTcHJvdXRzLnRleHRDb250ZW50ID0gYFNsb3RzOiAke3Nsb3RzfWA7XG5cbiAgICB0aGlzLnJlbmRlclNsb3RzKHNsb3RzLCBhdHRhY2hlZFRyYWl0cyk7XG4gICAgdGhpcy5yZW5kZXJUcmFpdENhcmRzKHN0YWdlLmluZGV4LCBhdHRhY2hlZFRyYWl0cywgc2F2ZSk7XG4gIH1cblxuICB1cGRhdGVXZWF0aGVyKHRleHQ6IHN0cmluZywgaXNHYWxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5odWRXaW5kTGFiZWwudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuaHVkV2VhdGhlci5jbGFzc0xpc3QudG9nZ2xlKCdnYWxlJywgaXNHYWxlKTtcbiAgfVxuXG4gIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcsIHdhcm4gPSBmYWxzZSwgZHVyYXRpb25NcyA9IDI0MDApOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0QmFubmVyLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ3dhcm4nLCB3YXJuKTtcbiAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lcik7XG4gICAgfVxuICAgIHRoaXMudG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy50b2FzdFRpbWVyID0gbnVsbDtcbiAgICB9LCBkdXJhdGlvbk1zKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2xvdHMoc2xvdHM6IG51bWJlciwgYXR0YWNoZWQ6IFRyYWl0SWRbXSk6IHZvaWQge1xuICAgIHRoaXMuc2xvdExpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzbG90czsgaSsrKSB7XG4gICAgICBjb25zdCB0cmFpdElkID0gYXR0YWNoZWRbaV07XG4gICAgICBjb25zdCBzbG90RWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHNsb3RFbC5jbGFzc05hbWUgPSAnc2VlZC1zbG90JyArICh0cmFpdElkID8gJyBmaWxsZWQnIDogJycpO1xuICAgICAgc2xvdEVsLnRpdGxlID0gdHJhaXRJZCA/ICdDbGljayB0byByZW1vdmUgdHJhaXQnIDogJ0Ryb3Agb3IgY2xpY2sgYSB0cmFpdCB0byBhdHRhY2gnO1xuXG4gICAgICBpZiAodHJhaXRJZCkge1xuICAgICAgICBjb25zdCBtZXRhID0gVFJBSVRfQ0FUQUxPRy5maW5kKCh0KSA9PiB0LmlkID09PSB0cmFpdElkKTtcbiAgICAgICAgaWYgKG1ldGEpIHtcbiAgICAgICAgICBjb25zdCBpbWcgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdpbWcnKTtcbiAgICAgICAgICBpbWcuc3JjID0gbWV0YS5pY29uO1xuICAgICAgICAgIGltZy5hbHQgPSBtZXRhLm5hbWU7XG4gICAgICAgICAgc2xvdEVsLmFwcGVuZENoaWxkKGltZyk7XG4gICAgICAgIH1cbiAgICAgICAgc2xvdEVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25SZW1vdmVTbG90KGkpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHBsdXMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIHBsdXMuY2xhc3NOYW1lID0gJ3Nsb3QtcGx1cyc7XG4gICAgICAgIHBsdXMudGV4dENvbnRlbnQgPSAnKyc7XG4gICAgICAgIHNsb3RFbC5hcHBlbmRDaGlsZChwbHVzKTtcbiAgICAgIH1cblxuICAgICAgLy8gSFRNTDUgZHJhZy1hbmQtZHJvcCB0YXJnZXRcbiAgICAgIHNsb3RFbC5hZGRFdmVudExpc3RlbmVyKCdkcmFnb3ZlcicsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc2xvdEVsLmNsYXNzTGlzdC5hZGQoJ2RyYWctb3ZlcicpO1xuICAgICAgfSk7XG4gICAgICBzbG90RWwuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ2xlYXZlJywgKCkgPT4ge1xuICAgICAgICBzbG90RWwuY2xhc3NMaXN0LnJlbW92ZSgnZHJhZy1vdmVyJyk7XG4gICAgICB9KTtcbiAgICAgIHNsb3RFbC5hZGRFdmVudExpc3RlbmVyKCdkcm9wJywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBzbG90RWwuY2xhc3NMaXN0LnJlbW92ZSgnZHJhZy1vdmVyJyk7XG4gICAgICAgIGNvbnN0IGRyb3BwZWQgPSBlLmRhdGFUcmFuc2Zlcj8uZ2V0RGF0YSgndGV4dC9wbGFpbicpIGFzIFRyYWl0SWQgfCB1bmRlZmluZWQ7XG4gICAgICAgIGlmIChkcm9wcGVkKSB7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25BdHRhY2hUcmFpdChkcm9wcGVkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuc2xvdExpc3QuYXBwZW5kQ2hpbGQoc2xvdEVsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRyYWl0Q2FyZHMoc3RhZ2VJbmRleDogbnVtYmVyLCBhdHRhY2hlZDogVHJhaXRJZFtdLCBzYXZlOiBTYXZlRGF0YSk6IHZvaWQge1xuICAgIGNvbnN0IG1heFN0YWdlUmVhY2hlZCA9IE1hdGgubWF4KHN0YWdlSW5kZXgsIHNhdmUudW5sb2NrZWRTdGFnZSk7XG4gICAgdGhpcy50cmFpdENhcmRzLmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCB0cmFpdCBvZiBUUkFJVF9DQVRBTE9HKSB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IG1heFN0YWdlUmVhY2hlZCA+PSB0cmFpdC51bmxvY2tTdGFnZTtcbiAgICAgIGNvbnN0IGlzQXR0YWNoZWQgPSBhdHRhY2hlZC5pbmNsdWRlcyh0cmFpdC5pZCk7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNhcmQudHlwZSA9ICdidXR0b24nO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAndHJhaXQtY2FyZCcgKyAoaXNBdHRhY2hlZCA/ICcgYWN0aXZlJyA6ICcnKSArICghdW5sb2NrZWQgPyAnIGxvY2tlZCcgOiAnJyk7XG4gICAgICBjYXJkLnRpdGxlID0gdW5sb2NrZWQgPyB0cmFpdC5kZXNjcmlwdGlvbiA6IGBVbmxvY2tzIGluIFN0YWdlICR7dHJhaXQudW5sb2NrU3RhZ2UgKyAxfWA7XG4gICAgICBjYXJkLmRyYWdnYWJsZSA9IHVubG9ja2VkO1xuXG4gICAgICBjb25zdCBpbWcgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdpbWcnKTtcbiAgICAgIGltZy5zcmMgPSB0cmFpdC5pY29uO1xuICAgICAgaW1nLmFsdCA9IHRyYWl0Lm5hbWU7XG4gICAgICBjYXJkLmFwcGVuZENoaWxkKGltZyk7XG5cbiAgICAgIGNvbnN0IG1ldGEgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIG1ldGEuY2xhc3NOYW1lID0gJ3RyYWl0LW1ldGEnO1xuICAgICAgY29uc3QgbmFtZUVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgbmFtZUVsLmNsYXNzTmFtZSA9ICd0cmFpdC1uYW1lJztcbiAgICAgIG5hbWVFbC50ZXh0Q29udGVudCA9IHRyYWl0Lm5hbWU7XG4gICAgICBjb25zdCBoaW50RWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBoaW50RWwuY2xhc3NOYW1lID0gJ3RyYWl0LWhpbnQnO1xuICAgICAgaGludEVsLnRleHRDb250ZW50ID0gdW5sb2NrZWQgPyB0cmFpdC5oaW50IDogYFN0YWdlICR7dHJhaXQudW5sb2NrU3RhZ2UgKyAxfWA7XG4gICAgICBtZXRhLmFwcGVuZENoaWxkKG5hbWVFbCk7XG4gICAgICBtZXRhLmFwcGVuZENoaWxkKGhpbnRFbCk7XG4gICAgICBjYXJkLmFwcGVuZENoaWxkKG1ldGEpO1xuXG4gICAgICBpZiAodW5sb2NrZWQpIHtcbiAgICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uQXR0YWNoVHJhaXQodHJhaXQuaWQpKTtcbiAgICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdkcmFnc3RhcnQnLCAoZSkgPT4ge1xuICAgICAgICAgIGUuZGF0YVRyYW5zZmVyPy5zZXREYXRhKCd0ZXh0L3BsYWluJywgdHJhaXQuaWQpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy50cmFpdENhcmRzLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIG9wZW5TdGFnZVNlbGVjdCgpOiB2b2lkIHtcbiAgICBjb25zdCBzYXZlID0gdGhpcy5sYXRlc3RTYXZlO1xuICAgIGNvbnN0IHVubG9ja2VkID0gc2F2ZSA/IHNhdmUudW5sb2NrZWRTdGFnZSA6IDA7XG4gICAgY29uc3QgY29tcGxldGVkID0gbmV3IFNldChzYXZlID8gc2F2ZS5jb21wbGV0ZWRTdGFnZXMgOiBbXSk7XG5cbiAgICBsZXQgZ3JpZEh0bWwgPSAnPGRpdiBjbGFzcz1cInN0YWdlLWdyaWRcIj4nO1xuICAgIGZvciAoY29uc3QgcyBvZiBTVEFHRVMpIHtcbiAgICAgIGNvbnN0IGlzVW5sb2NrZWQgPSBzLmluZGV4IDw9IHVubG9ja2VkIHx8IGNvbXBsZXRlZC5oYXMocy5pbmRleCk7XG4gICAgICBjb25zdCBpc0RvbmUgPSBjb21wbGV0ZWQuaGFzKHMuaW5kZXgpO1xuICAgICAgY29uc3QgaXNDdXJyZW50ID0gcy5pbmRleCA9PT0gdGhpcy5sYXRlc3RTdGFnZUluZGV4O1xuICAgICAgZ3JpZEh0bWwgKz0gYFxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLWJvdGFuaWNhbCBzdGFnZS1idG4gJHtpc0N1cnJlbnQgPyAnY3VycmVudCcgOiAnJ31cIiBkYXRhLXN0YWdlPVwiJHtzLmluZGV4fVwiICR7IWlzVW5sb2NrZWQgPyAnZGlzYWJsZWQgc3R5bGU9XCJvcGFjaXR5OjAuNTtjdXJzb3I6bm90LWFsbG93ZWQ7XCInIDogJyd9PlxuICAgICAgICAgIDxzdHJvbmc+JHtzLm5hbWV9PC9zdHJvbmc+XG4gICAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MTFweDtjb2xvcjojNWQ0YTM0O1wiPiR7aXNEb25lID8gJ0dvbGRlbiBCbG9vbXMhJyA6IGlzVW5sb2NrZWQgPyAnT3BlbicgOiAnTG9ja2VkJ308L3NwYW4+XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgYDtcbiAgICB9XG4gICAgZ3JpZEh0bWwgKz0gJzwvZGl2Pic7XG5cbiAgICB0aGlzLm1vZGFsQ29udGVudC5pbm5lckhUTUwgPSBgXG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPklzbGFuZCBNZWFkb3cgTWFwPC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPkNob29zZSBhIHN1bmxpdCBtZWFkb3cgY2xlYXJpbmcgdG8gY29sb25pemUgd2l0aCB5b3VyIGN1c3RvbSBzZWVkIHBvZHMuPC9wPlxuICAgICAgJHtncmlkSHRtbH1cbiAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tYm90YW5pY2FsXCIgaWQ9XCJidG4tY2xvc2UtbW9kYWxcIj5DbG9zZTwvYnV0dG9uPlxuICAgIGA7XG5cbiAgICB0aGlzLm1vZGFsQ29udGVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtc3RhZ2VdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihidG4uZGF0YXNldC5zdGFnZSk7XG4gICAgICAgIHRoaXMuaGlkZU1vZGFsKCk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0U3RhZ2UoaWR4KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbENvbnRlbnQucXVlcnlTZWxlY3RvcignI2J0bi1jbG9zZS1tb2RhbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGlkZU1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dTdGFnZUNvbXBsZXRlKHN0YWdlOiBTdGFnZUNvbmZpZywgaXNGaW5hbFZpY3Rvcnk6IGJvb2xlYW4sIHNsb3RzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByZXdhcmRzOiBzdHJpbmdbXSA9IFtgR29sZGVuIEJsb29tcyAoJHtzdGFnZS5jbGVhcmluZ3MubGVuZ3RofS8ke3N0YWdlLmNsZWFyaW5ncy5sZW5ndGh9KWBdO1xuICAgIGlmIChzdGFnZS5yZXdhcmRTcHJvdXQpIHtcbiAgICAgIHJld2FyZHMucHVzaChgQW5jaWVudCBTcHJvdXQhICgke3Nsb3RzfSBEZXNpZ24gU2xvdHMpYCk7XG4gICAgfVxuICAgIGlmIChzdGFnZS5yZXdhcmRDb21wYW5pb24pIHtcbiAgICAgIGNvbnN0IG5hbWVNYXAgPSB7IHJhYmJpdDogJ01lYWRvdyBSYWJiaXQnLCBmb3g6ICdXb29kbGFuZCBGb3gnLCBkZWVyOiAnU3BvdHRlZCBGYXduJyB9O1xuICAgICAgcmV3YXJkcy5wdXNoKGBDb21wYW5pb246ICR7bmFtZU1hcFtzdGFnZS5yZXdhcmRDb21wYW5pb25dfWApO1xuICAgIH1cbiAgICBpZiAoaXNGaW5hbFZpY3RvcnkpIHtcbiAgICAgIHJld2FyZHMucHVzaCgnV2lsZGZsb3dlciBDcm93biBVbmxvY2tlZCEnKTtcbiAgICAgIHJld2FyZHMucHVzaCgnR3JhbmQgQ2Fub3B5IEJsb29tcyEnKTtcbiAgICAgIHJld2FyZHMucHVzaCgnU2Vhc29uYWwgQ3JpdHRlciBGZWFzdCEnKTtcbiAgICB9XG5cbiAgICBjb25zdCByZXdhcmRIdG1sID0gcmV3YXJkcy5tYXAoKHIpID0+IGA8c3BhbiBjbGFzcz1cInJld2FyZC1jaGlwXCI+JHtyfTwvc3Bhbj5gKS5qb2luKCcnKTtcbiAgICBjb25zdCBuZXh0SWR4ID0gc3RhZ2UuaW5kZXggKyAxO1xuICAgIGNvbnN0IGhhc05leHQgPSBuZXh0SWR4IDwgU1RBR0VTLmxlbmd0aDtcblxuICAgIHRoaXMubW9kYWxDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtpc0ZpbmFsVmljdG9yeSA/ICdJc2xhbmQgTWVhZG93IENvbnF1ZXJlZCEnIDogYCR7c3RhZ2UubmFtZX0gQ29sb25pemVkIWB9PC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICAke1xuICAgICAgICAgIGlzRmluYWxWaWN0b3J5XG4gICAgICAgICAgICA/ICdHcmFuZCBjYW5vcHkgYmxvb21zIHNoaW1tZXIgYWNyb3NzIHRoZSBoaWxsc2lkZSEgVGhlIGJvdGFuaXN0IHdlYXJzIHRoZSBXaWxkZmxvd2VyIENyb3duIGFzIHdvb2RsYW5kIGNyaXR0ZXJzIGdhdGhlciBmb3IgYSBmZXN0aXZlIHNlYXNvbmFsIGZlYXN0LidcbiAgICAgICAgICAgIDogJ0V2ZXJ5IHN1bmxpdCBjbGVhcmluZyBpcyBidXJzdGluZyB3aXRoIGdvbGRlbiBibG9vbXMhIFlvdXIgZGlzcGVyc2VkIHNlZWRzIGVzY2FwZWQgdGhlIHNoYWRlIGFuZCB0b29rIHJvb3QuJ1xuICAgICAgICB9XG4gICAgICA8L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwicmV3YXJkLXJvd1wiPiR7cmV3YXJkSHRtbH08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1hY3Rpb25zXCI+XG4gICAgICAgICR7XG4gICAgICAgICAgaGFzTmV4dFxuICAgICAgICAgICAgPyBgPGJ1dHRvbiBjbGFzcz1cImJ0bi1ib3RhbmljYWwgYnRuLXByaW1hcnlcIiBpZD1cImJ0bi1uZXh0LXN0YWdlXCI+TmV4dCBNZWFkb3c8L2J1dHRvbj5gXG4gICAgICAgICAgICA6IGA8YnV0dG9uIGNsYXNzPVwiYnRuLWJvdGFuaWNhbCBidG4tZ29sZFwiIGlkPVwiYnRuLXBsYXktYWdhaW5cIj5DZWxlYnJhdGUgaW4gTWVhZG93PC9idXR0b24+YFxuICAgICAgICB9XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tYm90YW5pY2FsXCIgaWQ9XCJidG4tbWFwLW1vZGFsXCI+TWVhZG93IE1hcDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMubW9kYWxDb250ZW50LnF1ZXJ5U2VsZWN0b3IoJyNidG4tbmV4dC1zdGFnZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGlkZU1vZGFsKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFN0YWdlKG5leHRJZHgpO1xuICAgIH0pO1xuICAgIHRoaXMubW9kYWxDb250ZW50LnF1ZXJ5U2VsZWN0b3IoJyNidG4tcGxheS1hZ2FpbicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGlkZU1vZGFsKCk7XG4gICAgfSk7XG4gICAgdGhpcy5tb2RhbENvbnRlbnQucXVlcnlTZWxlY3RvcignI2J0bi1tYXAtbW9kYWwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm9wZW5TdGFnZVNlbGVjdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDVW5CLE1BQU0sV0FBb0M7QUFBQSxJQUN4QyxRQUFRO0FBQUEsSUFDUixRQUFRO0FBQUEsSUFDUixNQUFNO0FBQUEsSUFDTixRQUFRO0FBQUEsSUFDUixTQUFTO0FBQUEsSUFDVCxPQUFPO0FBQUEsSUFDUCxNQUFNO0FBQUEsSUFDTixNQUFNO0FBQUEsRUFDUjtBQUVPLE1BQU0sY0FBTixNQUFrQjtBQUFBLElBQ2YsTUFBMkI7QUFBQSxJQUMzQixVQUFVLG9CQUFJLElBQTBCO0FBQUEsSUFDeEMsTUFBK0I7QUFBQSxJQUMvQixXQUFXO0FBQUEsSUFDWCxRQUFRO0FBQUEsSUFDUixpQkFBaUI7QUFBQSxJQUV6QixTQUFTLE9BQXNCO0FBQzdCLFdBQUssUUFBUTtBQUNiLFVBQUksS0FBSyxLQUFLO0FBQ1osYUFBSyxJQUFJLFFBQVE7QUFDakIsWUFBSSxDQUFDLFNBQVMsS0FBSyxZQUFZLEtBQUssSUFBSSxRQUFRO0FBQzlDLGVBQUssSUFBSSxLQUFLLEVBQUUsTUFBTSxNQUFNO0FBQUEsVUFBQyxDQUFDO0FBQUEsUUFDaEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRUEsVUFBbUI7QUFDakIsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRUEsU0FBZTtBQUNiLFVBQUksS0FBSyxVQUFVO0FBQ2pCLFlBQUksS0FBSyxPQUFPLEtBQUssSUFBSSxVQUFVLGFBQWE7QUFDOUMsZUFBSyxJQUFJLE9BQU8sRUFBRSxNQUFNLE1BQU07QUFBQSxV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QyxHQUFHLE9BQU8sS0FDVixHQUFHLE9BQU8sS0FDVixHQUFHLE9BQU8sS0FDVixHQUFHLE9BQU87QUFDWixVQUFJLFVBQVUsZ0JBQWdCO0FBQzVCLGtCQUFVLGVBQWUsWUFBWSxDQUFDO0FBQUEsTUFDeEM7QUFDQSxVQUFJLFlBQVksS0FBSyxVQUFVLE1BQU07QUFDbkMsY0FBTSxJQUFJLEtBQUssU0FBUztBQUN4QixVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxXQUFTLFdBQWlCO0FBQ3hCLFVBQU0sU0FBUyxTQUFTLGVBQWUsV0FBVztBQUNsRCxRQUFJLENBQUMsT0FBUTtBQUViLFVBQU0sU0FBdUM7QUFBQSxNQUMzQyxNQUFNLGVBQUFBLFFBQU87QUFBQSxNQUNiO0FBQUEsTUFDQSxPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2YsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU87QUFBQSxRQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU8sQ0FBQyxXQUFXO0FBQUEsTUFDbkIsV0FBVztBQUFBLFFBQ1QsVUFBVSxDQUFDLFNBQVM7QUFDbEIseUNBQStCLElBQUk7QUFDbkMsZ0JBQU0sU0FBUyxLQUFLO0FBQ3BCLGNBQUksUUFBUTtBQUNWLG1CQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELGdCQUFFLGVBQWU7QUFBQSxZQUNuQixDQUFDO0FBQUEsVUFDSDtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUVBLFFBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFBQSxFQUN4QjtBQUVBLE1BQUksU0FBUyxTQUFTLFNBQVMsTUFBTSxPQUFPO0FBQzFDLGFBQVMsTUFBTSxNQUFNLEtBQUssUUFBUSxFQUFFLE1BQU0sUUFBUTtBQUFBLEVBQ3BELE9BQU87QUFDTCxhQUFTO0FBQUEsRUFDWDsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
