import EventEmitter from 'eventemitter3';
import {
  CellType,
  FailReason,
  FluidParticle,
  GateState,
  MembraneTear,
  SalinityWave,
  ScreenState,
  TonicityState,
  WaveConfig,
} from './types';
import {
  getWaveConfig,
  ISOTONIC_SOLUTE,
  SAFE_VOL_MAX,
  SAFE_VOL_MIN,
  WARN_VOL_MAX,
  WARN_VOL_MIN,
  WAVES,
} from './waves';

export interface SimEvents {
  gateToggled: (gate: GateState) => void;
  gateJammed: (gate: GateState) => void;
  gateUnjammed: (gate: GateState) => void;
  gateOverheated: (gate: GateState) => void;
  tearOpened: (tear: MembraneTear) => void;
  tearPatched: (tear: MembraneTear, bonus: number) => void;
  vacuolePumped: (expelledAmount: number) => void;
  bufferReleased: () => void;
  pressureBlowout: (angle: number, inward: boolean) => void;
  warningPulse: (reason: 'lysis' | 'crenation') => void;
  waveCleared: (waveNumber: number, nextConfig: WaveConfig) => void;
  lifeLost: (reason: 'lysis' | 'crenation', livesRemaining: number) => void;
  gameOver: (reason: 'lysis' | 'crenation', score: number) => void;
  floatingText: (text: string, color: string, xNorm: number, yNorm: number) => void;
}

const GATE_ANGLES = [
  -Math.PI * 0.72, // Top-Left: Aquaporin 1
  -Math.PI * 0.28, // Top-Right: Aquaporin 2
  Math.PI * 0.72,  // Bottom-Left: Solute Gate 1
  Math.PI * 0.28,  // Bottom-Right: Solute Gate 2
];

export class OsmosisSimulation extends EventEmitter<SimEvents> {
  public screen: ScreenState = 'title';
  public score = 0;
  public highScore = 0;
  public lives = 3;
  public waveNumber = 1;
  public waveTime = 0;
  public waveConfig: WaveConfig = WAVES[0];
  public cellType: CellType = 'rbc';
  public failReason: FailReason = null;

  // Core osmotic physics variables
  public volume = 50; // 0..100 (50 is ideal isotonic; <2 crenation fail, >98 lysis fail)
  public extSolute = ISOTONIC_SOLUTE; // % NaCl equivalent outside (0.05..2.0)
  public intSolute = ISOTONIC_SOLUTE; // % NaCl equivalent inside (0.2..1.8)
  public bufferTimer = 0; // active isotonic buffer effect seconds
  public bufferCooldown = 0; // seconds until buffer can be used again
  public readonly bufferMaxCooldown = 11;

  // Paramecium contractile vacuole
  public vacuoleCharge = 35; // 0..100
  public vacuolePumpAnim = 0; // 0..1 visual contraction pulse

  // Entities
  public gates: GateState[] = [];
  public tears: MembraneTear[] = [];
  public salinityWaves: SalinityWave[] = [];
  public particles: FluidParticle[] = [];

  // Visual / feel timers
  public simTime = 0;
  public distortionIntensity = 0; // 0..1 fluid warping
  public blowoutFlash = 0;
  public recoveryInvuln = 0;
  public warningPulseCooldown = 0;
  public stableStreak = 0;

  // Spawners
  private nextSalinityWaveTimer = 6;
  private nextTearTimer = 10;
  private nextJamTimer = 14;
  private nextBlowoutCooldown = 8;
  private nextEntityId = 1;

  constructor() {
    super();
    this.initGates();
    this.initParticles();
  }

  private initGates(): void {
    this.gates = [
      {
        id: 0,
        kind: 'aquaporin',
        label: 'AQP-1',
        hotkey: '1',
        angle: GATE_ANGLES[0],
        open: false,
        heat: 0,
        overheated: false,
        overheatTimer: 0,
        jammed: false,
        jamTimer: 0,
        flashTimer: 0,
      },
      {
        id: 1,
        kind: 'aquaporin',
        label: 'AQP-2',
        hotkey: '2',
        angle: GATE_ANGLES[1],
        open: false,
        heat: 0,
        overheated: false,
        overheatTimer: 0,
        jammed: false,
        jamTimer: 0,
        flashTimer: 0,
      },
      {
        id: 2,
        kind: 'solute',
        label: 'ION-1',
        hotkey: '3',
        angle: GATE_ANGLES[2],
        open: false,
        heat: 0,
        overheated: false,
        overheatTimer: 0,
        jammed: false,
        jamTimer: 0,
        flashTimer: 0,
      },
      {
        id: 3,
        kind: 'solute',
        label: 'ION-2',
        hotkey: '4',
        angle: GATE_ANGLES[3],
        open: false,
        heat: 0,
        overheated: false,
        overheatTimer: 0,
        jammed: false,
        jamTimer: 0,
        flashTimer: 0,
      },
    ];
  }

  private initParticles(): void {
    this.particles = [];
    // Normalized coordinates relative to cell center: radius ~ 1.0 is the cell membrane
    const waterCount = 110;
    const soluteCount = 74;

    for (let i = 0; i < waterCount; i++) {
      const inside = i < waterCount * 0.45;
      const angle = Math.random() * Math.PI * 2;
      const r = inside ? 0.15 + Math.random() * 0.72 : 1.18 + Math.random() * 1.1;
      this.particles.push({
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        kind: 'water',
        inside,
        size: 2.6 + Math.random() * 2.2,
        alpha: 0.6 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        streamingGateId: null,
        streamingTearId: null,
      });
    }

    for (let i = 0; i < soluteCount; i++) {
      const inside = i < soluteCount * 0.42;
      const angle = Math.random() * Math.PI * 2;
      const r = inside ? 0.16 + Math.random() * 0.7 : 1.16 + Math.random() * 1.12;
      this.particles.push({
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        kind: 'solute',
        inside,
        size: 3.0 + Math.random() * 2.2,
        alpha: 0.7 + Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2,
        streamingGateId: null,
        streamingTearId: null,
      });
    }
  }

  public startNewGame(): void {
    this.screen = 'playing';
    this.score = 0;
    this.lives = 3;
    this.failReason = null;
    this.loadWave(1);
  }

  public loadWave(waveNum: number): void {
    this.waveNumber = waveNum;
    this.waveConfig = getWaveConfig(waveNum);
    this.cellType = this.waveConfig.cellType;
    this.waveTime = 0;
    this.volume = 50;
    this.intSolute = ISOTONIC_SOLUTE;
    this.extSolute = this.waveConfig.baseExtSolute;
    this.bufferTimer = 0;
    this.bufferCooldown = 0;
    this.vacuoleCharge = this.cellType === 'paramecium' ? 40 : 0;
    this.vacuolePumpAnim = 0;
    this.tears = [];
    this.salinityWaves = [];
    this.recoveryInvuln = 1.2;
    this.stableStreak = 0;

    this.initGates();
    this.nextSalinityWaveTimer = Math.max(4.5, this.waveConfig.waveIntervalSec * 0.6);
    this.nextTearTimer = this.waveConfig.tearIntervalSec > 0 ? this.waveConfig.tearIntervalSec * 0.7 : 999;
    this.nextJamTimer = this.waveConfig.jamIntervalSec > 0 ? this.waveConfig.jamIntervalSec * 0.75 : 999;
    this.nextBlowoutCooldown = 9;
  }

  public getTonicity(): TonicityState {
    const diff = this.extSolute - this.intSolute;
    if (diff < -0.14) return 'hypotonic';
    if (diff > 0.14) return 'hypertonic';
    return 'isotonic';
  }

  public getOsmoticGradient(): number {
    // Positive = higher solute inside => water diffuses IN (swelling)
    // Negative = higher solute outside => water diffuses OUT (shriveling)
    return this.intSolute - this.extSolute;
  }

  public toggleGate(index: number): boolean {
    if (this.screen !== 'playing') return false;
    const gate = this.gates[index];
    if (!gate) return false;

    // Clicking a jammed gate repairs/clears the jam!
    if (gate.jammed) {
      gate.jammed = false;
      gate.jamTimer = 0;
      gate.flashTimer = 0.35;
      this.score += 35;
      this.emit('gateUnjammed', gate);
      this.emit('floatingText', `${gate.label} CLEARED +35`, '#7ef9ff', Math.cos(gate.angle) * 0.9, Math.sin(gate.angle) * 0.9);
      return true;
    }

    if (gate.overheated) {
      gate.flashTimer = 0.25;
      this.emit('floatingText', `${gate.label} COOLING!`, '#ff8a4c', Math.cos(gate.angle) * 0.9, Math.sin(gate.angle) * 0.9);
      return false;
    }

    gate.open = !gate.open;
    gate.flashTimer = 0.2;
    this.emit('gateToggled', gate);
    return true;
  }

  public triggerBuffer(): boolean {
    if (this.screen !== 'playing') return false;
    if (this.bufferCooldown > 0) return false;

    this.bufferTimer = 4.2;
    this.bufferCooldown = this.bufferMaxCooldown;
    // Immediate partial stabilization toward isotonic
    this.extSolute += (this.intSolute - this.extSolute) * 0.45;
    this.emit('bufferReleased');
    this.emit('floatingText', 'ISOTONIC BUFFER ACTIVE', '#4fffb0', 0, -0.55);
    return true;
  }

  public triggerVacuole(): boolean {
    if (this.screen !== 'playing') return false;
    if (this.cellType !== 'paramecium') return false;
    if (this.vacuoleCharge < 25) {
      this.emit('floatingText', 'VACUOLE CHARGING...', '#88e8ff', 0, 0.1);
      return false;
    }

    const expel = Math.min(22, 10 + (this.vacuoleCharge / 100) * 14);
    this.volume = Math.max(16, this.volume - expel);
    this.vacuoleCharge = 0;
    this.vacuolePumpAnim = 1.0;
    this.score += 40;
    this.emit('vacuolePumped', expel);
    this.emit('floatingText', `H2O EXPELLED -${Math.round(expel)}%`, '#66f7ff', 0, 0.15);
    return true;
  }

  public patchTear(tearId: number): boolean {
    if (this.screen !== 'playing') return false;
    const idx = this.tears.findIndex((t) => t.id === tearId);
    if (idx === -1) return false;
    const [tear] = this.tears.splice(idx, 1);
    const bonus = 50;
    this.score += bonus;
    this.emit('tearPatched', tear, bonus);
    this.emit('floatingText', `TEAR PATCHED +${bonus}`, '#72ffbf', Math.cos(tear.angle) * 1.0, Math.sin(tear.angle) * 1.0);
    return true;
  }

  public patchNearestTear(): boolean {
    if (this.tears.length === 0) return false;
    return this.patchTear(this.tears[0].id);
  }

  public step(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.simTime += clampedDt;

    if (this.screen === 'title') {
      // Gentle living animation on title screen
      this.extSolute = ISOTONIC_SOLUTE + Math.sin(this.simTime * 0.45) * 0.35;
      this.volume = 50 + Math.sin(this.simTime * 0.65) * 10;
      this.distortionIntensity = 0.08 + Math.abs(Math.sin(this.simTime * 0.5)) * 0.12;
      this.updateParticles(clampedDt);
      return;
    }

    if (this.screen !== 'playing') {
      return;
    }

    this.waveTime += clampedDt;
    if (this.recoveryInvuln > 0) this.recoveryInvuln = Math.max(0, this.recoveryInvuln - clampedDt);
    if (this.bufferTimer > 0) this.bufferTimer = Math.max(0, this.bufferTimer - clampedDt);
    if (this.bufferCooldown > 0) this.bufferCooldown = Math.max(0, this.bufferCooldown - clampedDt);
    if (this.vacuolePumpAnim > 0) this.vacuolePumpAnim = Math.max(0, this.vacuolePumpAnim - clampedDt * 2.2);
    if (this.blowoutFlash > 0) this.blowoutFlash = Math.max(0, this.blowoutFlash - clampedDt * 2.5);
    if (this.warningPulseCooldown > 0) this.warningPulseCooldown = Math.max(0, this.warningPulseCooldown - clampedDt);

    // 1. Update external salinity environment (gradual osmotic shift + sweeping salinity waves)
    const cfg = this.waveConfig;
    const gradualTarget =
      cfg.baseExtSolute +
      Math.sin((this.waveTime / cfg.shiftPeriodSec) * Math.PI * 2) * cfg.shiftAmplitude;

    // Spawn sweeping salinity waves
    this.nextSalinityWaveTimer -= clampedDt;
    if (this.nextSalinityWaveTimer <= 0) {
      this.nextSalinityWaveTimer = cfg.waveIntervalSec * (0.85 + Math.random() * 0.3);
      const isSaltWave = this.cellType === 'paramecium'
        ? Math.random() < 0.38 // Paramecium faces more hypotonic freshwater waves
        : Math.random() < 0.55;
      this.salinityWaves.push({
        id: this.nextEntityId++,
        x: -0.18,
        speed: 0.16 + Math.random() * 0.06,
        deltaSolute: (isSaltWave ? 1 : -1) * cfg.waveStrength * (0.85 + Math.random() * 0.3),
        width: 0.24 + Math.random() * 0.08,
        active: true,
      });
    }

    let waveInfluence = 0;
    for (let i = this.salinityWaves.length - 1; i >= 0; i--) {
      const sw = this.salinityWaves[i];
      sw.x += sw.speed * clampedDt;
      // Cell sits at x = 0.5
      const dist = Math.abs(sw.x - 0.5);
      if (dist < sw.width) {
        const weight = Math.cos((dist / sw.width) * (Math.PI * 0.5));
        waveInfluence += sw.deltaSolute * weight;
      }
      if (sw.x > 1.25) {
        this.salinityWaves.splice(i, 1);
      }
    }

    let targetExt = Math.max(0.05, Math.min(2.0, gradualTarget + waveInfluence));
    if (this.bufferTimer > 0) {
      // Buffer pulls external solute strongly toward intracellular solute (isotonic)
      targetExt = targetExt * 0.25 + this.intSolute * 0.75;
    }
    this.extSolute += (targetExt - this.extSolute) * Math.min(1, clampedDt * 1.4);

    // 2. Update gates (heat buildup, overheat lockouts, jams)
    let openAquaporins = 0;
    let openSoluteGates = 0;
    for (const gate of this.gates) {
      if (gate.flashTimer > 0) gate.flashTimer = Math.max(0, gate.flashTimer - clampedDt);

      if (gate.jammed) {
        gate.jamTimer -= clampedDt;
        if (gate.jamTimer <= 0) {
          gate.jammed = false;
          this.emit('gateUnjammed', gate);
        }
      }

      if (gate.overheated) {
        gate.overheatTimer -= clampedDt;
        gate.heat = Math.max(0, gate.heat - 24 * clampedDt);
        if (gate.overheatTimer <= 0 || gate.heat <= 10) {
          gate.overheated = false;
          gate.heat = Math.min(gate.heat, 15);
        }
      } else if (gate.open) {
        // Heat builds faster in later waves
        const heatRate = this.waveNumber >= 5 ? 16.5 : this.waveNumber >= 3 ? 12.5 : 8.5;
        gate.heat = Math.min(100, gate.heat + heatRate * clampedDt);
        if (gate.heat >= 100) {
          gate.overheated = true;
          gate.overheatTimer = 4.2;
          gate.open = false;
          gate.flashTimer = 0.5;
          this.emit('gateOverheated', gate);
          this.emit('floatingText', `${gate.label} OVERHEAT!`, '#ff6b3d', Math.cos(gate.angle) * 0.9, Math.sin(gate.angle) * 0.9);
        }
      } else {
        gate.heat = Math.max(0, gate.heat - 22 * clampedDt);
      }

      if (gate.open) {
        if (gate.kind === 'aquaporin') openAquaporins++;
        else openSoluteGates++;
      }
    }

    // 3. Spawn membrane tears
    if (cfg.tearIntervalSec > 0) {
      this.nextTearTimer -= clampedDt;
      if (this.nextTearTimer <= 0 && this.tears.length < 2) {
        this.nextTearTimer = cfg.tearIntervalSec * (0.85 + Math.random() * 0.3);
        // Pick an angle clear of existing gates
        const candidateAngles = [0, Math.PI, -Math.PI * 0.5, Math.PI * 0.5];
        const angle = candidateAngles[Math.floor(Math.random() * candidateAngles.length)] + (Math.random() - 0.5) * 0.25;
        const tear: MembraneTear = {
          id: this.nextEntityId++,
          angle,
          severity: 0.75 + Math.random() * 0.35,
          age: 0,
          pulsePhase: 0,
        };
        this.tears.push(tear);
        this.emit('tearOpened', tear);
      }
    }

    for (const tear of this.tears) {
      tear.age += clampedDt;
      tear.pulsePhase += clampedDt * 6;
    }

    // 4. Spawn temporary gate jams
    if (cfg.jamIntervalSec > 0) {
      this.nextJamTimer -= clampedDt;
      if (this.nextJamTimer <= 0) {
        this.nextJamTimer = cfg.jamIntervalSec * (0.85 + Math.random() * 0.35);
        const unjammed = this.gates.filter((g) => !g.jammed && !g.overheated);
        if (unjammed.length > 1) {
          const target = unjammed[Math.floor(Math.random() * unjammed.length)];
          target.jammed = true;
          target.jamTimer = 7.5;
          target.flashTimer = 0.6;
          this.emit('gateJammed', target);
          this.emit('floatingText', `${target.label} JAMMED!`, '#ffd147', Math.cos(target.angle) * 0.9, Math.sin(target.angle) * 0.9);
        }
      }
    }

    // 5. Osmosis & Diffusion Physics
    const osmoticGradient = this.intSolute - this.extSolute; // >0 water enters; <0 water leaves

    // Baseline semipermeable bilayer water diffusion + open aquaporin flux + tear leak
    const baseBilayerPermeability = 3.2;
    const aquaporinFlux = openAquaporins * 9.5;
    let tearWaterLeak = 0;
    let tearSoluteLeak = 0;
    for (const tear of this.tears) {
      tearWaterLeak += 7.2 * tear.severity;
      tearSoluteLeak += 0.14 * tear.severity;
    }

    const totalWaterPermeability = baseBilayerPermeability + aquaporinFlux + tearWaterLeak;
    let volumeDelta = osmoticGradient * totalWaterPermeability * clampedDt;

    // Gentle homeostatic restorative drift when nearly isotonic
    if (Math.abs(osmoticGradient) < 0.14 && this.tears.length === 0) {
      volumeDelta += (50 - this.volume) * 0.35 * clampedDt;
    }

    // Solute diffusion across open solute gates (equalizes internal solute toward external solute)
    const solutePermeability = openSoluteGates * 0.24 + tearSoluteLeak;
    if (solutePermeability > 0) {
      const soluteDelta = (this.extSolute - this.intSolute) * solutePermeability * clampedDt;
      this.intSolute = Math.max(0.2, Math.min(1.8, this.intSolute + soluteDelta));
    }

    // Slight natural cellular metabolism nudges internal solute slowly back toward 0.9% baseline
    this.intSolute += (ISOTONIC_SOLUTE - this.intSolute) * 0.035 * clampedDt;

    // Paramecium contractile vacuole fills naturally, faster when cell volume is high
    if (this.cellType === 'paramecium') {
      const fillRate = 11 + Math.max(0, (this.volume - 45) * 0.45);
      this.vacuoleCharge = Math.min(100, this.vacuoleCharge + fillRate * clampedDt);
    }

    // 6. Pressure Blowouts (extreme pressure + active wave 5+)
    const pressureStress = Math.abs(osmoticGradient) * 0.7 + Math.abs(this.volume - 50) / 50;
    if (cfg.blowoutEnabled) {
      this.nextBlowoutCooldown -= clampedDt;
      if (this.nextBlowoutCooldown <= 0 && pressureStress > 1.05) {
        this.nextBlowoutCooldown = 10.5;
        const stressedGate = this.gates[Math.floor(Math.random() * this.gates.length)];
        const inward = osmoticGradient > 0;
        const jolt = inward ? 10.5 : -10.5;
        this.volume = Math.max(4, Math.min(96, this.volume + jolt));
        this.blowoutFlash = 1.0;
        stressedGate.flashTimer = 0.7;
        this.emit('pressureBlowout', stressedGate.angle, inward);
        this.emit('floatingText', 'PRESSURE BLOWOUT!', '#ff5277', Math.cos(stressedGate.angle) * 0.85, Math.sin(stressedGate.angle) * 0.85);
      }
    }

    this.volume = Math.max(0, Math.min(100, this.volume + volumeDelta));

    // Distortion intensity scales with how far volume is from safe zone + blowout
    const excessDist = Math.max(0, SAFE_VOL_MIN - this.volume, this.volume - SAFE_VOL_MAX) / 32;
    this.distortionIntensity = Math.min(1, excessDist * 0.95 + this.blowoutFlash * 0.5);

    // 7. Scoring & Warnings
    const inSafeZone = this.volume >= SAFE_VOL_MIN && this.volume <= SAFE_VOL_MAX;
    if (inSafeZone) {
      this.stableStreak += clampedDt;
      const multiplier = this.stableStreak > 8 ? 2 : 1;
      this.score += Math.round(12 * multiplier * clampedDt * 10) / 10;
    } else {
      this.stableStreak = 0;
      if ((this.volume >= WARN_VOL_MAX || this.volume <= WARN_VOL_MIN) && this.warningPulseCooldown <= 0) {
        this.warningPulseCooldown = 0.85;
        this.emit('warningPulse', this.volume >= WARN_VOL_MAX ? 'lysis' : 'crenation');
      }
    }

    if (this.score > this.highScore) {
      this.highScore = Math.floor(this.score);
    }

    // 8. Check Lysis / Crenation failure
    if (this.recoveryInvuln <= 0 && (this.volume >= 98 || this.volume <= 2)) {
      const reason: 'lysis' | 'crenation' = this.volume >= 98 ? 'lysis' : 'crenation';
      this.lives -= 1;
      if (this.lives <= 0) {
        this.failReason = reason;
        this.screen = 'gameover';
        this.score = Math.floor(this.score);
        this.highScore = Math.max(this.highScore, this.score);
        this.emit('gameOver', reason, this.score);
      } else {
        // Emergency cellular recovery
        this.volume = 50;
        this.intSolute = ISOTONIC_SOLUTE;
        this.extSolute = this.extSolute * 0.4 + ISOTONIC_SOLUTE * 0.6;
        this.tears = [];
        this.recoveryInvuln = 2.5;
        this.emit('lifeLost', reason, this.lives);
      }
      return;
    }

    // 9. Check Wave Clear
    if (this.waveTime >= cfg.durationSec) {
      const waveBonus = 200 + this.waveNumber * 50;
      this.score = Math.floor(this.score + waveBonus);
      this.highScore = Math.max(this.highScore, this.score);
      const clearedNum = this.waveNumber;
      this.loadWave(this.waveNumber + 1);
      this.emit('waveCleared', clearedNum, this.waveConfig);
    }

    // 10. Update fluid particles
    this.updateParticles(clampedDt);
  }

  private updateParticles(dt: number): void {
    const grad = this.getOsmoticGradient(); // >0 water enters, <0 water leaves
    const soluteGrad = this.extSolute - this.intSolute; // >0 solute enters, <0 solute leaves
    const openAqps = this.gates.filter((g) => g.kind === 'aquaporin' && g.open);
    const openIons = this.gates.filter((g) => g.kind === 'solute' && g.open);

    for (const p of this.particles) {
      p.phase += dt * 3.2;

      // Ambient Brownian thermal drift
      p.vx += (Math.cos(p.phase * 1.7 + p.y * 3) * 0.35 + (Math.random() - 0.5) * 0.4) * dt;
      p.vy += (Math.sin(p.phase * 1.3 + p.x * 3) * 0.35 + (Math.random() - 0.5) * 0.4) * dt;

      // Subtle extracellular salinity wave current
      if (!p.inside) {
        p.vx += 0.08 * dt;
      }

      // Check streaming attraction toward open gates or membrane tears
      let attracted = false;
      if (p.kind === 'water' && (openAqps.length > 0 || this.tears.length > 0)) {
        const flowIn = grad > 0.05;
        const flowOut = grad < -0.05;
        if ((flowIn && !p.inside) || (flowOut && p.inside)) {
          // Find nearest open aquaporin or tear
          let bestAngle: number | null = null;
          let bestDist = 0.65;
          for (const g of openAqps) {
            const gx = Math.cos(g.angle);
            const gy = Math.sin(g.angle);
            const d = Math.hypot(p.x - gx, p.y - gy);
            if (d < bestDist) {
              bestDist = d;
              bestAngle = g.angle;
            }
          }
          for (const t of this.tears) {
            const tx = Math.cos(t.angle);
            const ty = Math.sin(t.angle);
            const d = Math.hypot(p.x - tx, p.y - ty);
            if (d < bestDist) {
              bestDist = d;
              bestAngle = t.angle;
            }
          }
          if (bestAngle !== null) {
            const gx = Math.cos(bestAngle) * (flowIn ? 0.72 : 1.28);
            const gy = Math.sin(bestAngle) * (flowIn ? 0.72 : 1.28);
            const dx = gx - p.x;
            const dy = gy - p.y;
            const len = Math.hypot(dx, dy) || 1;
            const speed = 1.6 + Math.abs(grad) * 1.8;
            p.vx += (dx / len) * speed * dt * 4;
            p.vy += (dy / len) * speed * dt * 4;
            attracted = true;
          }
        }
      } else if (p.kind === 'solute' && (openIons.length > 0 || this.tears.length > 0)) {
        const flowIn = soluteGrad > 0.08;
        const flowOut = soluteGrad < -0.08;
        if ((flowIn && !p.inside) || (flowOut && p.inside)) {
          let bestAngle: number | null = null;
          let bestDist = 0.62;
          for (const g of openIons) {
            const gx = Math.cos(g.angle);
            const gy = Math.sin(g.angle);
            const d = Math.hypot(p.x - gx, p.y - gy);
            if (d < bestDist) {
              bestDist = d;
              bestAngle = g.angle;
            }
          }
          if (bestAngle !== null) {
            const gx = Math.cos(bestAngle) * (flowIn ? 0.72 : 1.28);
            const gy = Math.sin(bestAngle) * (flowIn ? 0.72 : 1.28);
            const dx = gx - p.x;
            const dy = gy - p.y;
            const len = Math.hypot(dx, dy) || 1;
            const speed = 1.3 + Math.abs(soluteGrad) * 1.5;
            p.vx += (dx / len) * speed * dt * 4;
            p.vy += (dy / len) * speed * dt * 4;
            attracted = true;
          }
        }
      }

      // Damping
      p.vx *= Math.pow(0.25, dt);
      p.vy *= Math.pow(0.25, dt);

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const r = Math.hypot(p.x, p.y) || 0.001;
      const nx = p.x / r;
      const ny = p.y / r;

      if (attracted) {
        // Allow crossing the membrane smoothly when streaming
        if (p.inside && r > 1.12) {
          p.inside = false;
        } else if (!p.inside && r < 0.88) {
          p.inside = true;
        }
      } else {
        // Keep separated by the phospholipid bilayer
        if (p.inside && r > 0.86) {
          p.x = nx * 0.86;
          p.y = ny * 0.86;
          p.vx -= nx * 0.4;
          p.vy -= ny * 0.4;
        } else if (!p.inside && r < 1.14) {
          p.x = nx * 1.14;
          p.y = ny * 1.14;
          p.vx += nx * 0.4;
          p.vy += ny * 0.4;
        }
      }

      // Outer chamber wrap-around bounds
      if (!p.inside && r > 2.35) {
        const wrapAngle = Math.random() * Math.PI * 2;
        const wrapR = 1.3 + Math.random() * 0.9;
        p.x = Math.cos(wrapAngle) * wrapR;
        p.y = Math.sin(wrapAngle) * wrapR;
        p.vx = 0;
        p.vy = 0;
      }
    }
  }
}
