import EventEmitter from 'eventemitter3';
import {
  ANTIBIOTICS,
  DISH_INNER_RADIUS,
  MAX_COLONIES_PER_PLATE,
  PATIENTS_PER_SHIFT,
  STRAINS,
  UV_COOLDOWN_SECONDS,
  WARD_SIZE,
} from './config';
import type {
  AntibioticId,
  ClinicEventState,
  ColonyEntity,
  ColonyKind,
  DiagnosticStats,
  GameScreen,
  GameStateSnapshot,
  PatientPlate,
  StrainType,
} from './types';

export interface SimEvents {
  sfx: [
    | 'pipette_dose'
    | 'plate_cured'
    | 'incomplete_warn'
    | 'mutation_warn'
    | 'uv_sterilize'
    | 'outbreak_alarm'
    | 'ui_click'
  ];
  plateCured: [slotIndex: number, isVip: boolean, bonusScore: number];
  courseAborted: [slotIndex: number];
  uvFlash: [slotIndex: number];
  lockdown: [reason: string];
  milestone: [];
}

const STRAIN_LIST: StrainType[] = ['alpha', 'beta', 'gamma'];
const NARROW_DRUGS: AntibioticId[] = ['penicillin', 'macrolide', 'fluoroquin'];
const BED_LABELS = ['BED A', 'BED B', 'BED C'];

export class ClinicSimulation {
  public readonly events = new EventEmitter<SimEvents>();

  private screen: GameScreen = 'title';
  private score = 0;
  private highScore = 0;
  private shift = 1;
  private curedCount = 0;
  private outbreakMeter = 0;
  private activeSlot = 0;
  private uvCooldown = 0;
  private paused = false;

  private nextPlateId = 1;
  private nextColonyId = 1;
  private plates: PatientPlate[] = [];
  private activeEvent: ClinicEventState = {
    type: 'none',
    title: '',
    detail: '',
    timer: 0,
    affectedDrug: null,
    affectedSlot: null,
  };
  private nextEventTimer = 16;
  private alertText = 'Select a patient plate and apply its matched narrow-spectrum antibiotic.';
  private alertTone: 'info' | 'good' | 'warn' | 'danger' = 'info';
  private alertDecay = 0;
  private lockdownReason = '';

  private stats: DiagnosticStats = {
    coursesCompleted: 0,
    coursesAborted: 0,
    broadSpecUses: 0,
    rotationsUsed: 0,
    uvPurgesUsed: 0,
    vipsCured: 0,
    mutantsEmerged: 0,
  };

  /** Deterministic PRNG for reproducible simulation steps */
  private rngState = 133742;

  constructor() {
    this.initDemoPlates();
  }

  private rand(): number {
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 0x100000000;
  }

  private randRange(min: number, max: number): number {
    return min + this.rand() * (max - min);
  }

  public setHighScore(hs: number): void {
    this.highScore = Math.max(this.highScore, hs);
  }

  public getHighScore(): number {
    return this.highScore;
  }

  private initDemoPlates(): void {
    this.plates = [];
    for (let i = 0; i < WARD_SIZE; i++) {
      this.plates.push(this.createPlate(i, STRAIN_LIST[i % STRAIN_LIST.length], false, 9, 2));
    }
    this.activeSlot = 0;
  }

  public startNewGame(): void {
    this.screen = 'playing';
    this.score = 0;
    this.shift = 1;
    this.curedCount = 0;
    this.outbreakMeter = 0;
    this.activeSlot = 0;
    this.uvCooldown = 0;
    this.paused = false;
    this.lockdownReason = '';
    this.nextEventTimer = 17;
    this.activeEvent = {
      type: 'none',
      title: '',
      detail: '',
      timer: 0,
      affectedDrug: null,
      affectedSlot: null,
    };
    this.stats = {
      coursesCompleted: 0,
      coursesAborted: 0,
      broadSpecUses: 0,
      rotationsUsed: 0,
      uvPurgesUsed: 0,
      vipsCured: 0,
      mutantsEmerged: 0,
    };
    this.plates = [
      this.createPlate(0, 'alpha', false, 8, 1),
      this.createPlate(1, 'beta', false, 7, 1),
      this.createPlate(2, 'gamma', false, 6, 1),
    ];
    this.setAlert(
      'Match narrow-spectrum antibiotics to each strain & finish full courses!',
      'info',
      8
    );
  }

  private createPlate(
    slotIndex: number,
    strain: StrainType,
    isVip: boolean,
    sensitiveCount: number,
    resistantCount: number
  ): PatientPlate {
    const colonies: ColonyEntity[] = [];
    for (let i = 0; i < sensitiveCount; i++) {
      colonies.push(this.spawnColony('sensitive'));
    }
    for (let i = 0; i < resistantCount; i++) {
      colonies.push(this.spawnColony('resistant'));
    }
    return {
      id: this.nextPlateId++,
      slotIndex,
      label: isVip ? `VIP ${BED_LABELS[slotIndex]}` : BED_LABELS[slotIndex],
      strain,
      isVip,
      colonies,
      course: null,
      resistanceByDrug: {
        penicillin: 0,
        macrolide: 0,
        fluoroquin: 0,
        broad: 0,
      },
      lastCompletedDrug: null,
      mutationSurgeTimer: 0,
      releaseSurgeTimer: 0,
      uvFlashTimer: 0,
      curedTimer: 0,
      age: 0,
      statusBanner: isVip ? 'VIP PRIORITY' : 'AWAITING DOSE',
      statusTone: isVip ? 'warn' : 'neutral',
    };
  }

  private spawnColony(
    kind: ColonyKind,
    nearX?: number,
    nearY?: number
  ): ColonyEntity {
    let x = 0;
    let y = 0;
    if (nearX !== undefined && nearY !== undefined) {
      const a = this.randRange(0, Math.PI * 2);
      const d = this.randRange(0.08, 0.16);
      x = nearX + Math.cos(a) * d;
      y = nearY + Math.sin(a) * d;
    } else {
      const a = this.randRange(0, Math.PI * 2);
      const r = Math.sqrt(this.rand()) * (DISH_INNER_RADIUS * 0.88);
      x = Math.cos(a) * r;
      y = Math.sin(a) * r;
    }
    const dist = Math.hypot(x, y);
    if (dist > DISH_INNER_RADIUS) {
      x = (x / dist) * DISH_INNER_RADIUS;
      y = (y / dist) * DISH_INNER_RADIUS;
    }
    return {
      id: this.nextColonyId++,
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      size: this.randRange(0.42, 0.65),
      hp: 1.0,
      phase: this.randRange(0, Math.PI * 2),
      mutateTimer: kind === 'mutating' ? 1.8 : 0,
      dissolving: 0,
      angle: this.randRange(0, Math.PI * 2),
    };
  }

  public setAlert(
    text: string,
    tone: 'info' | 'good' | 'warn' | 'danger',
    duration = 6
  ): void {
    this.alertText = text;
    this.alertTone = tone;
    this.alertDecay = duration;
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public selectPlate(slotIndex: number): void {
    if (slotIndex < 0 || slotIndex >= this.plates.length) return;
    if (this.activeSlot !== slotIndex) {
      this.activeSlot = slotIndex;
      this.events.emit('sfx', 'ui_click');
    }
  }

  public applyAntibiotic(drugId: AntibioticId): void {
    if (this.screen !== 'playing' || this.paused) return;
    const plate = this.plates[this.activeSlot];
    if (!plate || plate.curedTimer > 0) return;

    // Check supply shortage
    if (
      this.activeEvent.type === 'supply_shortage' &&
      this.activeEvent.affectedDrug === drugId
    ) {
      this.setAlert(
        `${ANTIBIOTICS[drugId].name} is in Supply Shortage! Rotate drugs or use Broad-Spec.`,
        'warn',
        5
      );
      this.events.emit('sfx', 'mutation_warn');
      return;
    }

    // If same course is already running, ignore duplicate click
    if (plate.course && plate.course.drugId === drugId) {
      return;
    }

    // Switching off an incomplete course triggers Competitive Release!
    if (plate.course && plate.course.progress >= 0.08 && plate.course.progress < 0.94) {
      this.triggerIncompleteCoursePenalty(plate, 'Switched mid-course');
    }

    const drug = ANTIBIOTICS[drugId];
    const matched = drug.broadSpectrum || drug.targetStrain === plate.strain;
    const isRotation =
      plate.lastCompletedDrug !== null &&
      plate.lastCompletedDrug !== drugId &&
      !drug.broadSpectrum;

    if (drug.broadSpectrum) {
      this.stats.broadSpecUses++;
      this.outbreakMeter = Math.min(100, this.outbreakMeter + 3.5);
    } else if (isRotation) {
      this.stats.rotationsUsed++;
      // Rotating to a fresh narrow-spectrum drug slightly reduces single-drug resistance
      plate.resistanceByDrug[plate.lastCompletedDrug!] = Math.max(
        0,
        plate.resistanceByDrug[plate.lastCompletedDrug!] - 0.18
      );
    }

    plate.course = {
      drugId,
      progress: 0,
      duration: drug.courseDuration,
      matched,
    };

    if (drug.broadSpectrum) {
      plate.statusBanner = 'BROAD-SPEC ACTIVE (HIGH MUTATION RISK)';
      plate.statusTone = 'warn';
      this.setAlert(
        `${plate.label}: Broad-Spec started — finishes fast, but accelerates mutant evolution!`,
        'warn',
        5
      );
    } else if (matched) {
      plate.statusBanner = `${drug.shortName} COURSE IN PROGRESS`;
      plate.statusTone = 'good';
      this.setAlert(
        `${plate.label}: Targeted ${drug.name} applied. Let the full course reach 100%!`,
        'info',
        4.5
      );
    } else {
      plate.statusBanner = `MISMATCHED DRUG (${drug.shortName})`;
      plate.statusTone = 'warn';
      this.setAlert(
        `${plate.label} has ${STRAINS[plate.strain].name} — ${ANTIBIOTICS[STRAINS[plate.strain].targetDrug].name} is optimal!`,
        'warn',
        5
      );
    }

    this.events.emit('sfx', 'pipette_dose');
  }

  public stopAntibiotic(): void {
    if (this.screen !== 'playing' || this.paused) return;
    const plate = this.plates[this.activeSlot];
    if (!plate || !plate.course) return;

    const progress = plate.course.progress;
    plate.course = null;

    if (progress >= 0.08 && progress < 0.94) {
      this.triggerIncompleteCoursePenalty(plate, 'Stopped halfway');
    } else {
      plate.statusBanner = 'TREATMENT PAUSED';
      plate.statusTone = 'neutral';
      this.events.emit('sfx', 'ui_click');
    }
  }

  private triggerIncompleteCoursePenalty(plate: PatientPlate, reason: string): void {
    this.stats.coursesAborted++;
    const abortedDrug = plate.course?.drugId;
    if (abortedDrug) {
      plate.resistanceByDrug[abortedDrug] = Math.min(
        0.95,
        plate.resistanceByDrug[abortedDrug] + 0.24
      );
    }

    // Competitive release! Surviving resistant mutants multiply without green competition.
    plate.releaseSurgeTimer = 7.5;
    plate.statusBanner = 'COURSE ABORTED — RESISTANT SURGE!';
    plate.statusTone = 'danger';

    // Ensure natural selection visibly manifests resistant survivors
    const aliveResistant = plate.colonies.filter(
      (c) => c.dissolving === 0 && c.kind === 'resistant'
    );
    const needed = Math.max(0, 3 - aliveResistant.length);
    for (let i = 0; i < needed; i++) {
      if (plate.colonies.length < MAX_COLONIES_PER_PLATE) {
        plate.colonies.push(this.spawnColony('resistant'));
        this.stats.mutantsEmerged++;
      }
    }
    // Existing resistant colonies swell immediately from competitive release
    for (const c of plate.colonies) {
      if (c.kind === 'resistant' && c.dissolving === 0) {
        c.hp = 1.0;
        c.size = Math.min(1.12, c.size + 0.22);
      }
    }

    this.outbreakMeter = Math.min(100, this.outbreakMeter + 6.5);
    this.setAlert(
      `${reason} on ${plate.label}! Green sensitive cells died, freeing crimson mutants to multiply!`,
      'danger',
      7
    );
    this.events.emit('sfx', 'incomplete_warn');
    this.events.emit('courseAborted', plate.slotIndex);
  }

  public triggerUvPurge(): void {
    if (this.screen !== 'playing' || this.paused) return;
    if (this.uvCooldown > 0) return;

    const plate = this.plates[this.activeSlot];
    if (!plate || plate.curedTimer > 0) return;

    this.uvCooldown = UV_COOLDOWN_SECONDS;
    this.stats.uvPurgesUsed++;
    plate.uvFlashTimer = 0.85;
    plate.mutationSurgeTimer = 0;
    plate.releaseSurgeTimer = Math.max(0, plate.releaseSurgeTimer - 5.0);

    // Dissolve 65% of crimson resistant & mutating colonies
    const targets = plate.colonies.filter(
      (c) => c.dissolving === 0 && (c.kind === 'resistant' || c.kind === 'mutating')
    );
    const killCount = Math.ceil(targets.length * 0.65);
    for (let i = 0; i < killCount; i++) {
      targets[i].hp = 0;
      targets[i].dissolving = 0.01;
    }

    // Slightly cool down drug resistance on this plate
    for (const key of Object.keys(plate.resistanceByDrug) as AntibioticId[]) {
      plate.resistanceByDrug[key] = Math.max(0, plate.resistanceByDrug[key] - 0.12);
    }

    plate.statusBanner = 'UV PURGE APPLIED';
    plate.statusTone = 'good';
    this.outbreakMeter = Math.max(0, this.outbreakMeter - 5);
    this.setAlert(
      `UV Sterilize blasted resistant mutants on ${plate.label}! Complete a targeted course now.`,
      'good',
      5
    );
    this.events.emit('sfx', 'uv_sterilize');
    this.events.emit('uvFlash', plate.slotIndex);
  }

  public step(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(dt, 0.1);

    if (this.screen === 'title') {
      // Gentle living petri dish animation behind the title overlay
      for (const plate of this.plates) {
        this.stepColonyPhysics(plate, clampedDt, false);
      }
      return;
    }

    if (this.screen !== 'playing') return;

    if (this.uvCooldown > 0) {
      this.uvCooldown = Math.max(0, this.uvCooldown - clampedDt);
    }

    if (this.alertDecay > 0) {
      this.alertDecay = Math.max(0, this.alertDecay - clampedDt);
    }

    this.stepClinicEvents(clampedDt);

    let totalDangerPressure = 0;

    for (const plate of this.plates) {
      plate.age += clampedDt;
      if (plate.uvFlashTimer > 0) {
        plate.uvFlashTimer = Math.max(0, plate.uvFlashTimer - clampedDt);
      }
      if (plate.mutationSurgeTimer > 0) {
        plate.mutationSurgeTimer = Math.max(0, plate.mutationSurgeTimer - clampedDt);
      }
      if (plate.releaseSurgeTimer > 0) {
        plate.releaseSurgeTimer = Math.max(0, plate.releaseSurgeTimer - clampedDt);
      }

      // If plate is in cured celebration state, wait then spawn next patient
      if (plate.curedTimer > 0) {
        plate.curedTimer -= clampedDt;
        this.stepColonyPhysics(plate, clampedDt, true);
        if (plate.curedTimer <= 0) {
          this.replaceCuredPlate(plate.slotIndex);
        }
        continue;
      }

      // If supply shortage affects this plate's active course, interrupt it!
      if (
        plate.course &&
        this.activeEvent.type === 'supply_shortage' &&
        this.activeEvent.affectedDrug === plate.course.drugId
      ) {
        this.triggerIncompleteCoursePenalty(plate, 'Supply shortage interrupted course');
        plate.course = null;
      }

      this.stepPlateBiology(plate, clampedDt);
      this.stepColonyPhysics(plate, clampedDt, true);

      // Compute resistant pressure from this plate
      const counts = this.getPlateCounts(plate);
      const totalAlive = counts.sensitive + counts.mutating + counts.resistant;
      const resistantFrac = totalAlive > 0 ? counts.resistant / totalAlive : 0;

      if (counts.resistant >= 10 || (totalAlive >= 8 && resistantFrac >= 0.55)) {
        totalDangerPressure += 2.2 + counts.resistant * 0.28 + (plate.isVip ? 1.5 : 0);
        if (!plate.course && plate.statusTone !== 'danger') {
          plate.statusBanner = 'SUPERBUG DOMINANCE!';
          plate.statusTone = 'danger';
        }
      } else if (counts.resistant >= 6) {
        totalDangerPressure += 0.75 + (plate.isVip ? 0.6 : 0);
      }

      // Check if plate is cleared naturally after a completed course
      if (totalAlive === 0 && plate.curedTimer === 0) {
        this.markPlateCured(plate);
      }
    }

    // Update Outbreak Lockdown meter
    if (totalDangerPressure > 0) {
      const shiftScale = 1 + (this.shift - 1) * 0.12;
      this.outbreakMeter = Math.min(
        100,
        this.outbreakMeter + totalDangerPressure * shiftScale * clampedDt
      );
    } else {
      // Gentle natural recovery when all wards are under control
      this.outbreakMeter = Math.max(0, this.outbreakMeter - 0.65 * clampedDt);
    }

    if (this.outbreakMeter >= 100) {
      this.triggerOutbreakLockdown();
    }
  }

  private stepPlateBiology(plate: PatientPlate, dt: number): void {
    const strain = STRAINS[plate.strain];
    const counts = this.getPlateCounts(plate);
    const totalAlive = counts.sensitive + counts.mutating + counts.resistant;
    const crowding = Math.min(1, totalAlive / (MAX_COLONIES_PER_PLATE * 0.85));

    // Competitive suppression: abundant green sensitive bacteria crowd out crimson mutants!
    const sensitiveSuppression = Math.min(0.78, counts.sensitive * 0.065);

    const course = plate.course;
    let drugResist = 0;
    if (course) {
      drugResist = plate.resistanceByDrug[course.drugId];
      course.progress = Math.min(1, course.progress + dt / course.duration);
    }

    const newColonies: ColonyEntity[] = [];

    for (const c of plate.colonies) {
      if (c.dissolving > 0) {
        c.dissolving += dt * 2.4;
        continue;
      }

      // Mutating transition to resistant
      if (c.kind === 'mutating') {
        c.mutateTimer -= dt;
        if (c.mutateTimer <= 0) {
          c.kind = 'resistant';
          this.stats.mutantsEmerged++;
        }
      }

      // Antibiotic action
      if (course) {
        const drug = ANTIBIOTICS[course.drugId];
        const matchFactor = course.matched ? 1.0 : 0.42;
        const resistPenalty = 1 - drugResist * 0.68;

        if (c.kind === 'sensitive') {
          // Phase 1 & 2: Sensitive bacteria dissolve quickly under antibiotics
          const killRate = 0.55 * matchFactor * (drug.broadSpectrum ? 1.25 : 1.0);
          c.hp -= killRate * dt;
          c.size = Math.max(0.28, c.size - 0.14 * dt);

          // Chance to mutate into resistant during antibiotic stress (much higher with Broad-Spec or Surge)
          const surgeMult = plate.mutationSurgeTimer > 0 ? 3.2 : 1.0;
          const shiftMult = 1 + (this.shift - 1) * 0.15;
          const mutChance =
            0.018 *
            drug.mutationMultiplier *
            surgeMult *
            shiftMult *
            (course.matched ? 0.8 : 1.6) *
            dt;
          if (c.hp > 0.2 && this.rand() < mutChance) {
            c.kind = 'mutating';
            c.mutateTimer = 1.6;
            c.hp = 0.85;
          }
        } else {
          // Resistant / mutating colonies survive the first half of the course,
          // and only succumb during sustained Full-Course Penetration (progress >= 0.52)
          if (course.progress >= 0.52) {
            const fullCoursePower =
              0.52 * matchFactor * resistPenalty * (drug.broadSpectrum ? 0.72 : 1.15);
            c.hp -= fullCoursePower * dt;
            c.size = Math.max(0.32, c.size - 0.1 * dt);
          } else {
            // Early phase of treatment: resistant colonies are barely scratched
            c.hp -= 0.04 * dt;
          }
        }

        if (c.hp <= 0) {
          c.hp = 0;
          c.dissolving = 0.01;
          continue;
        }
      } else {
        // Untreated growth & natural selection
        c.hp = Math.min(1, c.hp + 0.15 * dt);
        const shiftRate = 1 + (this.shift - 1) * 0.08 + (plate.isVip ? 0.18 : 0);

        if (c.kind === 'sensitive') {
          const growRate = 0.13 * strain.growthRate * shiftRate * (1 - crowding * 0.82);
          c.size = Math.min(1.05, c.size + growRate * dt);

          // Background mutation during division
          const surgeMult = plate.mutationSurgeTimer > 0 ? 4.5 : 1.0;
          if (this.rand() < 0.008 * surgeMult * dt) {
            c.kind = 'mutating';
            c.mutateTimer = 2.0;
          }

          if (
            c.size >= 0.92 &&
            plate.colonies.length + newColonies.length < MAX_COLONIES_PER_PLATE
          ) {
            c.size = 0.55;
            newColonies.push(this.spawnColony('sensitive', c.x, c.y));
          }
        } else if (c.kind === 'resistant') {
          // Resistant mutants have a fitness cost when sensitive competitors are present,
          // but explode in growth when freed from competition (releaseSurgeTimer or low sensitive count)!
          const releaseBoost = plate.releaseSurgeTimer > 0 ? 2.55 : 1.0;
          const freeSpaceBoost = counts.sensitive <= 2 ? 1.55 : 1.0;
          const growRate =
            0.145 *
            shiftRate *
            (1 - sensitiveSuppression) *
            releaseBoost *
            freeSpaceBoost *
            (1 - crowding * 0.65);
          c.size = Math.min(1.12, c.size + growRate * dt);

          if (
            c.size >= 0.88 &&
            plate.colonies.length + newColonies.length < MAX_COLONIES_PER_PLATE
          ) {
            c.size = 0.56;
            newColonies.push(this.spawnColony('resistant', c.x, c.y));
          }
        }
      }
    }

    // Remove finished dissolving colonies and append newly divided daughters
    plate.colonies = plate.colonies.filter((c) => c.dissolving < 1);
    for (const nc of newColonies) {
      plate.colonies.push(nc);
    }

    // Handle full course completion (100%)
    if (course && course.progress >= 1) {
      this.completeCourse(plate);
    }
  }

  private completeCourse(plate: PatientPlate): void {
    const course = plate.course;
    if (!course) return;

    this.stats.coursesCompleted++;
    plate.lastCompletedDrug = course.drugId;
    plate.course = null;

    const resist = plate.resistanceByDrug[course.drugId];
    const drug = ANTIBIOTICS[course.drugId];

    // Completing a full course delivers a terminal bactericidal clearance wave!
    // If single-drug resistance was very high (> 0.6) or drug was mismatched, some hardy mutants survive,
    // teaching the player to rotate to another antibiotic or UV Purge.
    let survivors = 0;
    for (const c of plate.colonies) {
      if (c.dissolving > 0) continue;
      if (c.kind === 'sensitive') {
        c.hp = 0;
        c.dissolving = 0.01;
      } else {
        const clearChance = course.matched
          ? Math.max(0.35, 0.96 - resist * 0.65)
          : Math.max(0.2, 0.55 - resist * 0.5);
        if (this.rand() < clearChance) {
          c.hp = 0;
          c.dissolving = 0.01;
        } else {
          survivors++;
        }
      }
    }

    // Record modest drug exposure so repeated identical courses eventually need rotation
    plate.resistanceByDrug[course.drugId] = Math.min(
      0.9,
      plate.resistanceByDrug[course.drugId] + (drug.broadSpectrum ? 0.34 : 0.16)
    );

    if (survivors === 0) {
      this.markPlateCured(plate);
    } else {
      plate.statusBanner = `${survivors} RESISTANT SURVIVORS — ROTATE DRUG!`;
      plate.statusTone = 'warn';
      this.setAlert(
        `${plate.label}: Full course finished, but ${survivors} resistant mutant(s) survived. Rotate antibiotic or UV Purge!`,
        'warn',
        6
      );
      this.events.emit('sfx', 'mutation_warn');
    }
  }

  private markPlateCured(plate: PatientPlate): void {
    plate.curedTimer = 1.45;
    plate.course = null;
    plate.mutationSurgeTimer = 0;
    plate.releaseSurgeTimer = 0;
    plate.statusBanner = 'INFECTION CLEARED!';
    plate.statusTone = 'good';

    this.curedCount++;
    const baseReward = plate.isVip ? 250 : 120;
    const shiftBonus = (this.shift - 1) * 20;
    const totalReward = baseReward + shiftBonus;
    this.score += totalReward;
    if (plate.isVip) this.stats.vipsCured++;

    if (this.score > this.highScore) {
      this.highScore = this.score;
    }

    this.outbreakMeter = Math.max(0, this.outbreakMeter - (plate.isVip ? 16 : 11));

    const newShift = 1 + Math.floor(this.curedCount / PATIENTS_PER_SHIFT);
    if (newShift > this.shift) {
      this.shift = newShift;
      this.setAlert(
        `SHIFT ${this.shift} STARTED! +${totalReward} pts — Watch for surges & shortages.`,
        'good',
        6
      );
    } else {
      this.setAlert(
        `${plate.label} CURED! +${totalReward} pts — Full-course stewardship suppressed resistance.`,
        'good',
        4.5
      );
    }

    this.events.emit('sfx', 'plate_cured');
    this.events.emit('plateCured', plate.slotIndex, plate.isVip, totalReward);
    this.events.emit('milestone');
  }

  private replaceCuredPlate(slotIndex: number): void {
    const strain = STRAIN_LIST[Math.floor(this.rand() * STRAIN_LIST.length)];
    const sensitiveCount = Math.min(11, 7 + Math.floor(this.shift * 0.7));
    const resistantCount = Math.min(4, 1 + Math.floor(this.shift * 0.5));
    this.plates[slotIndex] = this.createPlate(
      slotIndex,
      strain,
      false,
      sensitiveCount,
      resistantCount
    );
  }

  private stepColonyPhysics(plate: PatientPlate, dt: number, allowDrift: boolean): void {
    const cols = plate.colonies;
    for (let i = 0; i < cols.length; i++) {
      const a = cols[i];
      a.phase += dt * (a.kind === 'resistant' ? 3.2 : 2.1);

      if (!allowDrift) continue;

      // Gentle soft repulsion between overlapping colonies
      for (let j = i + 1; j < cols.length; j++) {
        const b = cols[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const minDist = (a.size + b.size) * 0.145;
        if (dist < minDist) {
          const push = (minDist - dist) * 1.8 * dt;
          const nx = dx / dist;
          const ny = dy / dist;
          a.vx -= nx * push;
          a.vy -= ny * push;
          b.vx += nx * push;
          b.vy += ny * push;
        }
      }

      a.x += a.vx;
      a.y += a.vy;
      a.vx *= 0.85;
      a.vy *= 0.85;

      // Keep inside agar dish circle
      const r = Math.hypot(a.x, a.y);
      if (r > DISH_INNER_RADIUS) {
        a.x = (a.x / r) * DISH_INNER_RADIUS;
        a.y = (a.y / r) * DISH_INNER_RADIUS;
      }
    }
  }

  private stepClinicEvents(dt: number): void {
    if (this.activeEvent.type !== 'none') {
      this.activeEvent.timer -= dt;
      if (this.activeEvent.timer <= 0) {
        this.activeEvent = {
          type: 'none',
          title: '',
          detail: '',
          timer: 0,
          affectedDrug: null,
          affectedSlot: null,
        };
      }
      return;
    }

    this.nextEventTimer -= dt;
    if (this.nextEventTimer > 0) return;

    this.nextEventTimer = Math.max(12, 21 - this.shift * 1.4);
    const roll = this.rand();

    if (roll < 0.38) {
      // Mutation Surge on an active non-cured plate
      const candidates = this.plates.filter((p) => p.curedTimer === 0);
      if (candidates.length === 0) return;
      const target = candidates[Math.floor(this.rand() * candidates.length)];
      target.mutationSurgeTimer = 10;
      target.statusBanner = 'MUTATION SURGE!';
      target.statusTone = 'danger';
      // Immediately spark 1-2 mutating colonies
      for (const c of target.colonies) {
        if (c.kind === 'sensitive' && c.dissolving === 0) {
          c.kind = 'mutating';
          c.mutateTimer = 1.8;
          break;
        }
      }
      this.activeEvent = {
        type: 'mutation_surge',
        title: 'MUTATION SURGE',
        detail: `${target.label} experiencing rapid mutations! Treat or UV Purge.`,
        timer: 10,
        affectedDrug: null,
        affectedSlot: target.slotIndex,
      };
      this.setAlert(this.activeEvent.detail, 'warn', 6);
      this.events.emit('sfx', 'mutation_warn');
    } else if (roll < 0.72) {
      // Supply Shortage locking one narrow-spectrum antibiotic
      const drugId = NARROW_DRUGS[Math.floor(this.rand() * NARROW_DRUGS.length)];
      this.activeEvent = {
        type: 'supply_shortage',
        title: 'SUPPLY SHORTAGE',
        detail: `${ANTIBIOTICS[drugId].name} out of stock for 11s — rotate or triage!`,
        timer: 11,
        affectedDrug: drugId,
        affectedSlot: null,
      };
      this.setAlert(this.activeEvent.detail, 'warn', 6);
      this.events.emit('sfx', 'mutation_warn');
    } else {
      // VIP Patient Arrival on an uncured/idle slot (or least-treated slot)
      const idle = this.plates.filter((p) => p.curedTimer === 0 && !p.isVip && !p.course);
      const target =
        idle.length > 0
          ? idle[Math.floor(this.rand() * idle.length)]
          : this.plates[Math.floor(this.rand() * this.plates.length)];
      const strain = STRAIN_LIST[Math.floor(this.rand() * STRAIN_LIST.length)];
      this.plates[target.slotIndex] = this.createPlate(
        target.slotIndex,
        strain,
        true,
        8,
        3
      );
      this.activeEvent = {
        type: 'vip_arrival',
        title: 'VIP PATIENT ARRIVAL',
        detail: `VIP on ${BED_LABELS[target.slotIndex]} (${STRAINS[strain].name}) — +250 pts bonus!`,
        timer: 8,
        affectedDrug: null,
        affectedSlot: target.slotIndex,
      };
      this.setAlert(this.activeEvent.detail, 'warn', 6);
      this.events.emit('sfx', 'mutation_warn');
    }
  }

  private triggerOutbreakLockdown(): void {
    this.screen = 'gameover';
    this.outbreakMeter = 100;

    // Generate tailored biological diagnosis
    if (this.stats.coursesAborted >= 2) {
      this.lockdownReason = `Incomplete antibiotic courses (${this.stats.coursesAborted} aborted) killed green sensitive bacteria while leaving crimson mutants free from competition.`;
    } else if (this.stats.broadSpecUses >= 3) {
      this.lockdownReason = `Heavy Broad-Spectrum usage (${this.stats.broadSpecUses}×) accelerated mutation rates across the ward, selecting for multidrug-resistant superbugs.`;
    } else {
      this.lockdownReason =
        'Resistant crimson colonies outgrew containment across the ward. Match narrow-spectrum drugs, complete full courses, and rotate or UV Purge mutants early.';
    }

    this.events.emit('sfx', 'outbreak_alarm');
    this.events.emit('lockdown', this.lockdownReason);
    this.events.emit('milestone');
  }

  public getPlateCounts(plate: PatientPlate): {
    sensitive: number;
    mutating: number;
    resistant: number;
  } {
    let sensitive = 0;
    let mutating = 0;
    let resistant = 0;
    for (const c of plate.colonies) {
      if (c.dissolving > 0) continue;
      if (c.kind === 'sensitive') sensitive++;
      else if (c.kind === 'mutating') mutating++;
      else resistant++;
    }
    return { sensitive, mutating, resistant };
  }

  public getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      highScore: this.highScore,
      shift: this.shift,
      curedCount: this.curedCount,
      outbreakMeter: Math.round(this.outbreakMeter * 10) / 10,
      activeSlot: this.activeSlot,
      uvCooldown: Math.round(this.uvCooldown * 10) / 10,
      uvMaxCooldown: UV_COOLDOWN_SECONDS,
      paused: this.paused,
      plates: this.plates,
      activeEvent: this.activeEvent,
      stats: this.stats,
      alertText: this.alertText,
      alertTone: this.alertTone,
      lockdownReason: this.lockdownReason,
      lives: Math.max(0, Math.round(100 - this.outbreakMeter)),
      player: {
        activeSlot: this.activeSlot,
        score: this.score,
        shift: this.shift,
      },
    };
  }
}
