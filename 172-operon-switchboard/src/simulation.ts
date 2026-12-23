import {
  FloatingDelta,
  GameStateSnapshot,
  LactaseOrb,
  OperonMode,
  RnaPolymerase,
  ScreenState,
  StatusKind,
  SugarMolecule,
  WaveConfig,
} from './types';

export interface SimCallbacks {
  onClamp?: (open: boolean) => void;
  onModeSwitch?: (mode: OperonMode) => void;
  onLactoseBind?: () => void;
  onTranscribe?: (overload: boolean) => void;
  onAlert?: (kind: 'wave' | 'shock' | 'decay' | 'waste') => void;
  onResolution?: (victory: boolean) => void;
  onScorePersist?: (score: number, efficiency: number, victory: boolean) => void;
}

export const CAMPAIGN_WAVES: WaveConfig[] = [
  {
    index: 1,
    name: 'GLUCOSE BASELINE',
    shortLabel: 'GLUCOSE ONLY',
    duration: 16,
    glucoseTarget: 85,
    lactoseTarget: 0,
    hasDecay: false,
    hasOsmoticShock: false,
    hint: 'Glucose abundant — keep Operon CLAMPED to save ATP.',
  },
  {
    index: 2,
    name: 'LACTOSE ARRIVAL',
    shortLabel: 'LACTOSE ONLY',
    duration: 19,
    glucoseTarget: 0,
    lactoseTarget: 88,
    hasDecay: false,
    hasOsmoticShock: false,
    hint: 'Glucose depleted, Lactose arrived — OPEN the Operon!',
  },
  {
    index: 3,
    name: 'GLUCOSE SPIKE',
    shortLabel: 'CATABOLITE SPIKE',
    duration: 18,
    glucoseTarget: 92,
    lactoseTarget: 45,
    hasDecay: false,
    hasOsmoticShock: false,
    hint: 'Glucose preferred! CLAMP Operon or use DUAL HARVEST [2].',
  },
  {
    index: 4,
    name: 'MIXED SUGAR WAVE',
    shortLabel: 'MIXED + DECAY',
    duration: 21,
    glucoseTarget: 68,
    lactoseTarget: 76,
    hasDecay: true,
    hasOsmoticShock: false,
    hint: 'Mixed diet + enzyme decay — DUAL HARVEST [2] shines here!',
  },
  {
    index: 5,
    name: 'LACTOSE SURGE',
    shortLabel: 'SURGE + DECAY',
    duration: 22,
    glucoseTarget: 0,
    lactoseTarget: 100,
    hasDecay: true,
    hasOsmoticShock: false,
    hint: 'Massive Lactose surge! Use ENZYME OVERLOAD [3] for 3x lactase.',
  },
  {
    index: 6,
    name: 'OSMOTIC SHOCK',
    shortLabel: 'SENSOR GLITCH',
    duration: 24,
    glucoseTarget: 0,
    lactoseTarget: 86,
    hasDecay: true,
    hasOsmoticShock: true,
    hint: 'Sensors scrambled! Watch actual glowing molecules in chamber.',
  },
];

export class OperonSimulation {
  public screen: ScreenState = 'title';
  public waveIndex = 0; // 0-based into CAMPAIGN_WAVES (or higher in endless)
  public waveTime = 0;
  public endlessMode = false;

  public glucoseLevel = 80;
  public lactoseLevel = 0;
  public operonOpen = false;
  public mode: OperonMode = 'standard';

  public atp = 78;
  public rawMaterials = 100;
  public lactasePool = 18;

  public capBound = false;
  public lactoseBoundToRepressor = false;
  public clampAnim = 0; // 0 = fully clamped onto rail, 1 = fully open/retracted

  public osmoticShockTimer = 0;
  public enzymeDecayFlash = 0;
  public geneFlashZ = 0;
  public geneFlashY = 0;
  public geneFlashA = 0;
  public shockGlitchSeed = 0;
  public elapsed = 0;

  public score = 0;
  public bestScore = 0;
  public optimalTime = 0;
  public totalTime = 0;
  public moleculesDigested = 0;

  public statusKind: StatusKind = 'optimal';
  public statusMessage = 'SYSTEM READY — Monitor sugar sensors and toggle the lac operon.';

  public polymerases: RnaPolymerase[] = [];
  public sugarMolecules: SugarMolecule[] = [];
  public lactaseOrbs: LactaseOrb[] = [];
  public floatingDeltas: FloatingDelta[] = [];

  private nextId = 1;
  private polySpawnTimer = 0;
  private sugarSpawnTimer = 0;
  private decayEventTimer = 7.5;
  private shockEventTimer = 6.0;
  private deltaEmitTimer = 0;
  private wasLactoseBound = false;
  private callbacks: SimCallbacks;
  private currentWaveConfig: WaveConfig = CAMPAIGN_WAVES[0];
  private nextWaveConfig: WaveConfig = CAMPAIGN_WAVES[1];

  constructor(callbacks: SimCallbacks = {}) {
    this.callbacks = callbacks;
    this.seedAmbientMolecules();
  }

  public setBestScore(best: number): void {
    this.bestScore = Math.max(this.bestScore, best);
  }

  public getCurrentWave(): WaveConfig {
    return this.currentWaveConfig;
  }

  public getNextWave(): WaveConfig {
    return this.nextWaveConfig;
  }

  public getEfficiencyPercent(): number {
    if (this.totalTime < 0.5) return 100;
    return Math.min(100, Math.round((this.optimalTime / this.totalTime) * 100));
  }

  public startNewShift(endless = false): void {
    this.screen = 'playing';
    this.endlessMode = endless;
    this.waveIndex = 0;
    this.waveTime = 0;
    this.currentWaveConfig = CAMPAIGN_WAVES[0];
    this.nextWaveConfig = CAMPAIGN_WAVES[1];

    this.glucoseLevel = 82;
    this.lactoseLevel = 0;
    this.operonOpen = false;
    this.mode = 'standard';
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
    this.decayEventTimer = 8.0;
    this.shockEventTimer = 6.0;
    this.wasLactoseBound = false;

    this.seedWaveMolecules(this.currentWaveConfig);
    this.updateBiologicalState(0.016);
    this.callbacks.onAlert?.('wave');
  }

  public continueEndless(): void {
    this.endlessMode = true;
    this.screen = 'playing';
    this.advanceWave();
  }

  public togglePause(): void {
    if (this.screen === 'playing') {
      this.screen = 'paused';
    } else if (this.screen === 'paused') {
      this.screen = 'playing';
    }
  }

  public toggleOperon(): void {
    if (this.screen !== 'playing') return;
    this.operonOpen = !this.operonOpen;
    this.callbacks.onClamp?.(this.operonOpen);
    if (this.operonOpen && this.lactoseLevel >= 22) {
      this.callbacks.onLactoseBind?.();
    }
  }

  public setMode(mode: OperonMode): void {
    if (this.screen !== 'playing') return;
    if (mode === 'overload' && this.rawMaterials < 8) {
      this.pushDelta('LOW RAW MATERIALS', '#f43f5e', 0.5, 0.44);
      this.callbacks.onAlert?.('waste');
      return;
    }
    if (this.mode !== mode) {
      this.mode = mode;
      if (mode === 'overload' || mode === 'dual') {
        this.operonOpen = true;
      }
      this.callbacks.onModeSwitch?.(mode);
    }
  }

  public step(rawDt: number): void {
    const dt = Math.min(Math.max(rawDt, 0), 0.1);
    this.elapsed += dt;

    if (this.screen === 'title') {
      this.stepTitleAmbient(dt);
      return;
    }
    if (this.screen !== 'playing') {
      return;
    }

    this.totalTime += dt;
    this.waveTime += dt;

    // Smoothly approach wave sugar targets (with mid-wave shift on Wave 6!)
    let targetG = this.currentWaveConfig.glucoseTarget;
    let targetL = this.currentWaveConfig.lactoseTarget;
    if (this.currentWaveConfig.index === 6) {
      // Dynamic mid-wave diet flip during Osmotic Shock!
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

    // Stage events: Enzyme Decay
    if (this.currentWaveConfig.hasDecay) {
      this.decayEventTimer -= dt;
      if (this.decayEventTimer <= 0) {
        this.decayEventTimer = 8.5;
        this.enzymeDecayFlash = 1.6;
        this.lactasePool = Math.max(0, this.lactasePool - 28);
        this.pushDelta('ENZYME DECAY -28%', '#f59e0b', 0.68, 0.36);
        this.callbacks.onAlert?.('decay');
      }
    }

    // Stage events: Osmotic Shock
    if (this.currentWaveConfig.hasOsmoticShock) {
      this.shockEventTimer -= dt;
      if (this.shockEventTimer <= 0) {
        this.shockEventTimer = 11.5;
        this.osmoticShockTimer = 5.5;
        this.pushDelta('OSMOTIC SHOCK!', '#a855f7', 0.25, 0.24);
        this.callbacks.onAlert?.('shock');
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

    // Animate repressor clamp position
    const targetClamp = this.operonOpen ? 1 : 0;
    this.clampAnim += (targetClamp - this.clampAnim) * Math.min(1, dt * 12);

    // Biological state & ATP calculation
    this.updateBiologicalState(dt);

    // Update entities
    this.stepPolymerases(dt);
    this.stepSugarMolecules(dt);
    this.stepLactaseOrbs(dt);
    this.stepFloatingDeltas(dt);

    // Check Wave completion
    if (this.waveTime >= this.currentWaveConfig.duration) {
      if (!this.endlessMode && this.waveIndex >= CAMPAIGN_WAVES.length - 1) {
        this.screen = 'victory';
        this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
        this.callbacks.onResolution?.(true);
        this.callbacks.onScorePersist?.(Math.floor(this.score), this.getEfficiencyPercent(), true);
        return;
      }
      this.advanceWave();
    }

    // Check Game Over
    if (this.atp <= 0) {
      this.atp = 0;
      this.screen = 'gameover';
      this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
      this.callbacks.onResolution?.(false);
      this.callbacks.onScorePersist?.(Math.floor(this.score), this.getEfficiencyPercent(), false);
    }
  }

  private advanceWave(): void {
    this.waveIndex += 1;
    this.waveTime = 0;
    this.currentWaveConfig = this.buildWaveConfig(this.waveIndex);
    this.nextWaveConfig = this.buildWaveConfig(this.waveIndex + 1);
    this.decayEventTimer = 6.5;
    this.shockEventTimer = this.currentWaveConfig.index === 6 ? 3.5 : 5.5;
    this.pushDelta(`WAVE ${this.currentWaveConfig.index}: ${this.currentWaveConfig.name}`, '#38bdf8', 0.5, 0.25);
    this.callbacks.onAlert?.('wave');
  }

  private buildWaveConfig(idx: number): WaveConfig {
    if (idx < CAMPAIGN_WAVES.length) {
      return CAMPAIGN_WAVES[idx];
    }
    const cycle = (idx - CAMPAIGN_WAVES.length) % 4;
    const waveNum = idx + 1;
    if (cycle === 0) {
      return {
        index: waveNum,
        name: 'ENDLESS LACTOSE SURGE',
        shortLabel: 'LACTOSE SURGE',
        duration: 20,
        glucoseTarget: 0,
        lactoseTarget: 100,
        hasDecay: true,
        hasOsmoticShock: false,
        hint: 'Massive lactose wave — use Overload [3] while raw materials last.',
      };
    }
    if (cycle === 1) {
      return {
        index: waveNum,
        name: 'MIXED SHOCK WAVE',
        shortLabel: 'MIXED + SHOCK',
        duration: 20,
        glucoseTarget: 75,
        lactoseTarget: 80,
        hasDecay: true,
        hasOsmoticShock: true,
        hint: 'Mixed sugars + osmotic shock — Dual Harvest [2] or Clamp.',
      };
    }
    if (cycle === 2) {
      return {
        index: waveNum,
        name: 'NUTRIENT DROUGHT',
        shortLabel: 'LOW SUGAR',
        duration: 15,
        glucoseTarget: 0,
        lactoseTarget: 0,
        hasDecay: true,
        hasOsmoticShock: false,
        hint: 'Zero sugars detected — CLAMP Operon to conserve ATP!',
      };
    }
    return {
      index: waveNum,
      name: 'GLUCOSE FLOOD',
      shortLabel: 'GLUCOSE FLOOD',
      duration: 18,
      glucoseTarget: 95,
      lactoseTarget: 35,
      hasDecay: false,
      hasOsmoticShock: true,
      hint: 'Glucose spike! Keep Operon clamped or Dual Harvest [2].',
    };
  }

  private updateBiologicalState(dt: number): void {
    const hasGlucose = this.glucoseLevel >= 22;
    const hasLactose = this.lactoseLevel >= 22;

    this.capBound = !hasGlucose;
    this.lactoseBoundToRepressor = this.operonOpen && hasLactose;

    if (this.lactoseBoundToRepressor && !this.wasLactoseBound) {
      this.callbacks.onLactoseBind?.();
    }
    this.wasLactoseBound = this.lactoseBoundToRepressor;

    // Natural lactase enzyme decay
    const naturalDecay = this.currentWaveConfig.hasDecay ? 5.2 : 3.2;
    this.lactasePool = Math.max(0, this.lactasePool - naturalDecay * dt);

    // Raw materials consumption & regeneration
    if (this.operonOpen && this.mode === 'overload') {
      this.rawMaterials = Math.max(0, this.rawMaterials - 14.5 * dt);
      if (this.rawMaterials <= 0.5) {
        this.rawMaterials = 0;
        this.mode = 'standard';
        this.pushDelta('RAW MATERIALS EMPTY → STANDARD', '#f59e0b', 0.5, 0.44);
        this.callbacks.onAlert?.('decay');
      }
    } else if (!this.operonOpen) {
      this.rawMaterials = Math.min(100, this.rawMaterials + 7.5 * dt);
    } else if (this.mode === 'dual') {
      this.rawMaterials = Math.min(100, this.rawMaterials + 3.2 * dt);
    } else {
      this.rawMaterials = Math.min(100, this.rawMaterials + 1.8 * dt);
    }

    // Evaluate ATP rate & status message
    let atpDelta = 0;
    let scoreRate = 0;
    let isOptimal = false;

    if (hasGlucose && !hasLactose) {
      if (!this.operonOpen) {
        atpDelta = 2.4;
        scoreRate = 24;
        isOptimal = true;
        this.statusKind = 'optimal';
        this.statusMessage = 'OPTIMAL: Glucose glycolysis active • Repressor clamped, zero ATP wasted.';
      } else {
        atpDelta = this.mode === 'overload' ? -8.5 : -5.2;
        scoreRate = 2;
        this.statusKind = 'waste';
        this.statusMessage = 'WASTING ATP: No lactose present during Glucose — CLAMP Operon [SPACE]!';
      }
    } else if (!hasGlucose && hasLactose) {
      const surge = this.lactoseLevel >= 92;
      if (this.operonOpen) {
        if (this.mode === 'overload') {
          atpDelta = surge ? 4.8 : 3.2;
          scoreRate = surge ? 54 : 36;
          isOptimal = true;
          this.statusKind = 'optimal';
          this.statusMessage = 'OVERLOAD 3x: Tripling lactase synthesis — watch Raw Materials!';
        } else if (this.mode === 'dual') {
          atpDelta = 1.6;
          scoreRate = 20;
          isOptimal = true;
          this.statusKind = 'caution';
          this.statusMessage = 'HALF SPEED: Dual Harvest active — switch to STANDARD [1] or OVERLOAD [3]!';
        } else if (this.lactasePool >= 22) {
          atpDelta = surge ? 2.4 : 3.4;
          scoreRate = surge ? 32 : 38;
          isOptimal = true;
          this.statusKind = 'optimal';
          this.statusMessage = 'OPTIMAL: Lactose pulls repressor off • CAP active • Digesting Lactose!';
        } else {
          atpDelta = 0.6;
          scoreRate = 16;
          isOptimal = true;
          this.statusKind = 'caution';
          this.statusMessage = 'BUILDING LACTASE: Transcribing lacZ/Y/A (use OVERLOAD [3] to boost!)';
        }
      } else {
        if (this.lactasePool > 20) {
          atpDelta = -1.6;
          scoreRate = 6;
          this.statusKind = 'caution';
          this.statusMessage = 'LACTASE LOW: Residual enzymes fading — OPEN Operon [SPACE] for Lactose!';
        } else {
          atpDelta = -5.8;
          scoreRate = 0;
          this.statusKind = 'starve';
          this.statusMessage = 'STARVING: Glucose gone & Lactose untouched — OPEN Operon [SPACE]!';
        }
      }
    } else if (hasGlucose && hasLactose) {
      if (this.operonOpen && this.mode === 'dual') {
        atpDelta = 3.4;
        scoreRate = 40;
        isOptimal = true;
        this.statusKind = 'optimal';
        this.statusMessage = 'DUAL HARVEST: Consuming Glucose + Lactose simultaneously at 0.5x speed!';
      } else if (!this.operonOpen) {
        atpDelta = 2.1;
        scoreRate = 26;
        isOptimal = true;
        this.statusKind = 'optimal';
        this.statusMessage = 'CATABOLITE REPRESSION: Glucose preferred • Operon clamped (or try DUAL [2]).';
      } else {
        atpDelta = this.mode === 'overload' ? -7.5 : -4.6;
        scoreRate = 5;
        this.statusKind = 'waste';
        this.statusMessage = 'CATABOLITE WASTE: Glucose present — CLAMP [SPACE] or switch to DUAL [2]!';
      }
    } else {
      // No sugar
      if (!this.operonOpen) {
        atpDelta = 0.9;
        scoreRate = 16;
        isOptimal = true;
        this.statusKind = 'optimal';
        this.statusMessage = 'ENERGY CONSERVED: Nutrient drought • Repressor clamped on Operator.';
      } else {
        atpDelta = -6.0;
        scoreRate = 0;
        this.statusKind = 'waste';
        this.statusMessage = 'IDLE WASTE: Zero sugar available — CLAMP Operon [SPACE] immediately!';
      }
    }

    if (this.osmoticShockTimer > 0 && isOptimal) {
      this.statusKind = 'shock';
      this.statusMessage = 'OSMOTIC SHOCK: Digital sensors scrambled — track physical sugar molecules!';
    }

    if (isOptimal) {
      this.optimalTime += dt;
    } else if (this.statusKind === 'waste' || this.statusKind === 'starve') {
      this.callbacks.onAlert?.('waste');
    }

    this.atp = Math.max(0, Math.min(100, this.atp + atpDelta * dt));
    this.score += scoreRate * dt;
    if (this.score > this.bestScore) {
      this.bestScore = Math.floor(this.score);
    }

    this.deltaEmitTimer -= dt;
    if (this.deltaEmitTimer <= 0) {
      this.deltaEmitTimer = 1.35;
      if (atpDelta >= 2.0) {
        this.pushDelta('+ATP', '#22e5b8', 0.84, 0.25);
      } else if (atpDelta <= -3.5) {
        this.pushDelta(this.statusKind === 'starve' ? '-ATP STARVE' : '-ATP WASTE', '#f43f5e', 0.84, 0.25);
      }
    }
  }

  private stepPolymerases(dt: number): void {
    const spawnInterval =
      !this.operonOpen ? 2.4 :
      this.mode === 'overload' ? 0.48 :
      this.mode === 'dual' ? 1.85 :
      this.capBound ? 0.95 : 1.35;

    this.polySpawnTimer -= dt;
    if (this.polySpawnTimer <= 0 && this.polymerases.length < 10) {
      this.polySpawnTimer = spawnInterval;
      this.polymerases.push({
        id: this.nextId++,
        x: 0.14, // Promoter P
        speed: this.mode === 'overload' ? 0.34 : this.mode === 'dual' ? 0.17 : 0.24,
        blocked: false,
        reboundTimer: 0,
        overload: this.operonOpen && this.mode === 'overload',
        emittedZ: false,
        emittedY: false,
        emittedA: false,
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

      // Check collision with Repressor Clamp at Operator O
      if (!this.operonOpen && p.x >= operatorX - 0.025 && p.x <= operatorX + 0.04) {
        p.blocked = true;
        p.reboundTimer = 0.42;
        continue;
      }

      // Structural gene transcription milestones (lacZ, lacY, lacA)
      if (!p.emittedZ && p.x >= 0.44) {
        p.emittedZ = true;
        this.geneFlashZ = 1.0;
        this.spawnLactaseOrb(0.44, p.overload);
      }
      if (!p.emittedY && p.x >= 0.65) {
        p.emittedY = true;
        this.geneFlashY = 1.0;
        this.spawnLactaseOrb(0.65, p.overload);
      }
      if (!p.emittedA && p.x >= 0.85) {
        p.emittedA = true;
        this.geneFlashA = 1.0;
        this.spawnLactaseOrb(0.85, p.overload);
        this.callbacks.onTranscribe?.(p.overload);
      }

      if (p.x >= 0.98) {
        this.polymerases.splice(i, 1);
      }
    }
  }

  private spawnLactaseOrb(normX: number, overload: boolean): void {
    const lactaseGain = overload ? 17 : this.mode === 'dual' ? 5.5 : 8.5;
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
        maxLife: 2.2,
      });
    }
  }

  private stepSugarMolecules(dt: number): void {
    this.sugarSpawnTimer -= dt;
    if (this.sugarSpawnTimer <= 0 && this.sugarMolecules.length < 28) {
      this.sugarSpawnTimer = 0.26;
      if (this.glucoseLevel > 12 && Math.random() * 100 < this.glucoseLevel) {
        this.sugarMolecules.push({
          id: this.nextId++,
          kind: 'glucose',
          x: -0.04,
          y: 0.18 + Math.random() * 0.34,
          vx: 0.11 + Math.random() * 0.05,
          phase: Math.random() * Math.PI * 2,
          digested: false,
          digestFlash: 0,
        });
      }
      if (this.lactoseLevel > 12 && Math.random() * 100 < this.lactoseLevel) {
        this.sugarMolecules.push({
          id: this.nextId++,
          kind: 'lactose',
          x: -0.04,
          y: 0.48 + Math.random() * 0.38,
          vx: 0.095 + Math.random() * 0.05,
          phase: Math.random() * Math.PI * 2,
          digested: false,
          digestFlash: 0,
        });
      }
    }

    for (let i = this.sugarMolecules.length - 1; i >= 0; i--) {
      const m = this.sugarMolecules[i];
      m.x += m.vx * dt;
      m.phase += dt * 2.5;

      if (m.digested) {
        m.digestFlash -= dt * 3.0;
        if (m.digestFlash <= 0) {
          this.sugarMolecules.splice(i, 1);
        }
        continue;
      }

      // Visually cleave lactose when lactase pool is healthy
      if (m.kind === 'lactose' && this.lactasePool >= 20 && m.x > 0.36 && m.x < 0.86) {
        const chance = (this.lactasePool / 100) * dt * (this.mode === 'overload' ? 3.2 : 1.4);
        if (Math.random() < chance) {
          m.digested = true;
          m.digestFlash = 1.0;
          this.moleculesDigested += 1;
        }
      }

      if (m.x > 1.06) {
        this.sugarMolecules.splice(i, 1);
      }
    }
  }

  private stepLactaseOrbs(dt: number): void {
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

  private stepFloatingDeltas(dt: number): void {
    for (let i = this.floatingDeltas.length - 1; i >= 0; i--) {
      const d = this.floatingDeltas[i];
      d.age += dt;
      d.y -= 0.055 * dt;
      if (d.age >= d.duration) {
        this.floatingDeltas.splice(i, 1);
      }
    }
  }

  private pushDelta(text: string, color: string, x: number, y: number): void {
    this.floatingDeltas.push({
      id: this.nextId++,
      text,
      color,
      x,
      y,
      age: 0,
      duration: 1.5,
    });
    if (this.floatingDeltas.length > 10) {
      this.floatingDeltas.shift();
    }
  }

  private seedAmbientMolecules(): void {
    this.sugarMolecules = [];
    for (let i = 0; i < 12; i++) {
      const isLactose = i % 2 === 0;
      this.sugarMolecules.push({
        id: this.nextId++,
        kind: isLactose ? 'lactose' : 'glucose',
        x: Math.random(),
        y: isLactose ? 0.5 + Math.random() * 0.34 : 0.16 + Math.random() * 0.34,
        vx: 0.08 + Math.random() * 0.04,
        phase: Math.random() * Math.PI * 2,
        digested: false,
        digestFlash: 0,
      });
    }
  }

  private seedWaveMolecules(wave: WaveConfig): void {
    this.sugarMolecules = [];
    for (let i = 0; i < 10; i++) {
      if (wave.glucoseTarget > 20) {
        this.sugarMolecules.push({
          id: this.nextId++,
          kind: 'glucose',
          x: Math.random() * 0.9,
          y: 0.18 + Math.random() * 0.34,
          vx: 0.11 + Math.random() * 0.04,
          phase: Math.random() * Math.PI * 2,
          digested: false,
          digestFlash: 0,
        });
      }
      if (wave.lactoseTarget > 20) {
        this.sugarMolecules.push({
          id: this.nextId++,
          kind: 'lactose',
          x: Math.random() * 0.9,
          y: 0.5 + Math.random() * 0.34,
          vx: 0.095 + Math.random() * 0.04,
          phase: Math.random() * Math.PI * 2,
          digested: false,
          digestFlash: 0,
        });
      }
    }
  }

  private stepTitleAmbient(dt: number): void {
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

  public getSnapshot(): GameStateSnapshot {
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
        atp: Math.round(this.atp),
      },
    };
  }
}
