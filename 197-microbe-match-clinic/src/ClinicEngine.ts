import EventEmitter from 'eventemitter3';
import { ClinicAudio } from './audio';
import { createPatient, evaluateTreatment, resetPatientIdCounter, UPGRADE_DEFS } from './pathogens';
import { loadBestScore, saveBestScore } from './platform';
import {
  ClinicEventFeedback,
  GameScreen,
  GameStateSnapshot,
  PatientRecord,
  TreatmentType,
  UpgradeLevels,
} from './types';

export interface ClinicEvents {
  stateChanged: (snapshot: GameStateSnapshot, patients: PatientRecord[]) => void;
  patientLoaded: (patient: PatientRecord | null) => void;
  treatmentVfx: (vfxType: string, patient: PatientRecord) => void;
  feedback: (fb: ClinicEventFeedback) => void;
  scannerReady: (patient: PatientRecord) => void;
}

export class ClinicEngine extends EventEmitter<ClinicEvents> {
  public screen: GameScreen = 'title';
  public paused = false;

  public score = 0;
  public bestScore = 0;
  public shift = 1;
  public shiftCured = 0;
  public shiftTarget = 6;
  public funds = 100;
  public reputation = 100;
  public resistance = 0;
  public combo = 0;

  public totalCured = 0;
  public totalAttempts = 0;
  public correctAttempts = 0;
  public consecutiveMistakes = 0;

  public auditActive = false;
  public auditCleanNeeded = 0;

  public readonly maxQueue = 6;
  public patients: PatientRecord[] = [];
  public activePatientId: number | null = null;

  public stocks = {
    antibiotic: 6,
    vaccine_a: 3,
    vaccine_b: 2,
  };

  public centrifugeRunning = false;
  public centrifugeElapsed = 0;
  public centrifugeDuration = 3.5;

  public upgrades: UpgradeLevels = {
    scanner: 0,
    centrifuge: 0,
    vip: 0,
  };

  public gameOverReason = '';
  public gameOverDetail = '';

  private spawnTimer = 0;
  private scanTimer = 0;
  private scanEmittedForId: number | null = null;
  private audio: ClinicAudio;

  constructor(audio: ClinicAudio) {
    super();
    this.audio = audio;
    void loadBestScore().then((best) => {
      if (best > this.bestScore) {
        this.bestScore = best;
        this.emitState();
      }
    });
  }

  public getSnapshot(): GameStateSnapshot {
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
      centrifugeProgress: this.centrifugeRunning
        ? Math.min(1, this.centrifugeElapsed / this.centrifugeDuration)
        : 0,
      upgrades: { ...this.upgrades },
      player: {
        activeSlide: active ? active.pathogen.id : null,
        paused: this.paused,
      },
      gameOverReason: this.gameOverReason || undefined,
      gameOverDetail: this.gameOverDetail || undefined,
    };
  }

  public getActivePatient(): PatientRecord | null {
    if (this.activePatientId === null) return null;
    return this.patients.find((p) => p.id === this.activePatientId) ?? null;
  }

  public startNewGame(): void {
    this.audio.unlock();
    this.audio.uiClick();
    resetPatientIdCounter();

    this.screen = 'playing';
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
    this.gameOverReason = '';
    this.gameOverDetail = '';

    this.patients = [];
    this.activePatientId = null;
    this.spawnTimer = 4.5;

    // Seed 2 initial patients and auto-load the first slide so gameplay starts immediately
    const first = createPatient(this.shift, this.upgrades.vip, this.resistance);
    const second = createPatient(this.shift, this.upgrades.vip, this.resistance);
    this.patients.push(first, second);
    this.selectPatient(first.id, true);

    this.emit('feedback', {
      text: 'Shift 1 started! Inspect the slide under the microscope and prescribe therapy.',
      tone: 'info',
    });
    this.emitState();
  }

  public startNextShift(): void {
    this.audio.uiClick();
    this.shift += 1;
    this.shiftCured = 0;
    this.shiftTarget = 6 + (this.shift - 1) * 2;
    this.screen = 'playing';
    this.paused = false;
    this.patients = [];
    this.activePatientId = null;
    this.spawnTimer = 3.5;

    // Small between-shift supply grant
    this.stocks.antibiotic += 2;
    this.stocks.vaccine_a += 1;
    this.stocks.vaccine_b += 1;

    const first = createPatient(this.shift, this.upgrades.vip, this.resistance);
    const second = createPatient(this.shift, this.upgrades.vip, this.resistance);
    this.patients.push(first, second);
    this.selectPatient(first.id, true);

    const shiftMsg =
      this.shift === 2
        ? 'Shift 2: Mutating ◇ Beta-Crystal viruses detected! Check spike shapes closely.'
        : `Shift ${this.shift} underway! Patients arriving faster.`;
    this.emit('feedback', { text: shiftMsg, tone: 'info' });
    this.emitState();
  }

  public selectPatient(id: number, silent = false): void {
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
    this.emit('patientLoaded', found);
    if (this.upgrades.scanner >= 2) {
      this.scanEmittedForId = found.id;
      this.emit('scannerReady', found);
    }
    this.emitState();
  }

  public prescribe(tx: TreatmentType): void {
    if (this.screen !== 'playing' || this.paused) return;
    const patient = this.getActivePatient();
    if (!patient) {
      this.emit('feedback', { text: 'Load a patient slide onto the microscope first!', tone: 'warn' });
      return;
    }

    // Check stock
    if (tx === 'antibiotic' && this.stocks.antibiotic <= 0) {
      this.audio.errorBuzz();
      this.emit('feedback', { text: 'Out of Antibiotics! Order restock ($15).', tone: 'warn' });
      return;
    }
    if (tx === 'vaccine_a' && this.stocks.vaccine_a <= 0) {
      this.audio.errorBuzz();
      this.emit('feedback', { text: 'Out of Vaccine △ Alpha! Spin Centrifuge or use Antivirals.', tone: 'warn' });
      return;
    }
    if (tx === 'vaccine_b' && this.stocks.vaccine_b <= 0) {
      this.audio.errorBuzz();
      this.emit('feedback', { text: 'Out of Vaccine ◇ Beta! Spin Centrifuge or use Antivirals.', tone: 'warn' });
      return;
    }

    // Consume stock
    if (tx === 'antibiotic') this.stocks.antibiotic -= 1;
    if (tx === 'vaccine_a') this.stocks.vaccine_a -= 1;
    if (tx === 'vaccine_b') this.stocks.vaccine_b -= 1;

    this.audio.dispense();
    this.totalAttempts += 1;

    const result = evaluateTreatment(patient, tx, this.combo);
    this.emit('treatmentVfx', result.vfxType, patient);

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
          this.emit('feedback', {
            text: 'Health Inspector Audit CLEARED! Clinic reputation restored (+10%).',
            tone: 'good',
          });
        } else {
          this.emit('feedback', { text: result.feedback, tone: result.tone });
        }
      } else {
        this.emit('feedback', { text: result.feedback, tone: result.tone });
      }

      // Remove cured patient
      this.patients = this.patients.filter((p) => p.id !== patient.id);
      if (this.patients.length > 0) {
        this.selectPatient(this.patients[0].id, true);
      } else {
        this.activePatientId = null;
        this.emit('patientLoaded', null);
      }

      // Check shift clear
      if (this.shiftCured >= this.shiftTarget) {
        this.audio.shiftComplete();
        this.screen = 'shift_summary';
        this.centrifugeRunning = false;
        this.emitState();
        return;
      }
    } else {
      patient.wrongAttempts += 1;
      patient.patience = Math.max(1, patient.patience - 5);
      this.combo = 0;
      this.consecutiveMistakes += 1;

      if (result.vfxType === 'fail_resistance') {
        this.audio.resistanceAlarm();
      } else {
        this.audio.errorBuzz();
      }
      this.emit('feedback', { text: result.feedback, tone: result.tone });

      this.checkAuditTrigger();
    }

    this.checkGameOver();
    this.emitState();
  }

  public restockAntibiotics(): void {
    if (this.screen !== 'playing' || this.paused) return;
    if (this.funds < 15) {
      this.audio.errorBuzz();
      this.emit('feedback', { text: 'Need $15 to order Antibiotic supply!', tone: 'warn' });
      return;
    }
    this.funds -= 15;
    this.stocks.antibiotic += 4;
    this.audio.uiClick();
    this.emit('feedback', { text: 'Ordered +4 Antibiotics (-$15).', tone: 'info' });
    this.emitState();
  }

  public startCentrifuge(): void {
    if (this.screen !== 'playing' || this.paused) return;
    if (this.centrifugeRunning) return;
    this.centrifugeRunning = true;
    this.centrifugeElapsed = 0;
    this.centrifugeDuration =
      this.upgrades.centrifuge === 0 ? 3.5 : this.upgrades.centrifuge === 1 ? 2.4 : 1.5;
    this.audio.centrifugeSpin();
    this.emit('feedback', { text: 'Centrifuge spinning — synthesizing vaccine batch...', tone: 'info' });
    this.emitState();
  }

  public buyUpgrade(id: keyof UpgradeLevels): boolean {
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

    // If VIP Lounge upgraded mid-shift, boost waiting patients slightly
    if (id === 'vip') {
      for (const p of this.patients) {
        p.patience = Math.min(p.maxPatience * 1.35, p.patience + 8);
        p.maxPatience = Math.round(p.maxPatience * 1.25);
      }
    }
    if (id === 'scanner' && this.upgrades.scanner >= 2) {
      const active = this.getActivePatient();
      if (active) {
        this.scanEmittedForId = active.id;
        this.emit('scannerReady', active);
      }
    }

    this.emit('feedback', { text: `Upgraded ${def.title} to Lv ${this.upgrades[id]}!`, tone: 'good' });
    this.emitState();
    return true;
  }

  public step(dt: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    const clampedDt = Math.min(dt, 0.25);

    // Centrifuge synthesis progress
    if (this.centrifugeRunning) {
      this.centrifugeElapsed += clampedDt;
      if (this.centrifugeElapsed >= this.centrifugeDuration) {
        this.centrifugeRunning = false;
        this.centrifugeElapsed = 0;
        const yieldCount = this.upgrades.centrifuge === 0 ? 2 : this.upgrades.centrifuge === 1 ? 3 : 5;
        this.stocks.vaccine_a += yieldCount;
        this.stocks.vaccine_b += yieldCount;
        this.audio.cureChime();
        this.emit('feedback', {
          text: `Centrifuge ready! +${yieldCount} Vaccine △ Alpha & +${yieldCount} ◇ Beta.`,
          tone: 'good',
        });
      }
    }

    // AI Sample Scanner Lv1 timer
    const active = this.getActivePatient();
    if (active && this.upgrades.scanner === 1 && this.scanEmittedForId !== active.id) {
      this.scanTimer += clampedDt;
      if (this.scanTimer >= 1.2) {
        this.scanEmittedForId = active.id;
        this.emit('scannerReady', active);
      }
    }

    // Spawn new patients
    const spawnInterval = Math.max(3.6, 8.2 - (this.shift - 1) * 0.9);
    this.spawnTimer -= clampedDt;
    if (this.spawnTimer <= 0 || this.patients.length === 0) {
      this.spawnTimer = spawnInterval;
      if (this.patients.length >= this.maxQueue) {
        this.triggerGameOver(
          'Waiting Room Overflow',
          'More than 6 patients crowded the waiting room without timely triage.'
        );
        return;
      }
      const nextP = createPatient(this.shift, this.upgrades.vip, this.resistance);
      this.patients.push(nextP);
      if (this.activePatientId === null) {
        this.selectPatient(nextP.id, true);
      }
    }

    // Tick patient patience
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
        this.emit('feedback', {
          text: `${p.name} left an angry 1-star review! Reputation dropped.`,
          tone: 'bad',
        });
        this.checkAuditTrigger();
        if (wasActive) {
          if (this.patients.length > 0) {
            this.selectPatient(this.patients[0].id, true);
          } else {
            this.activePatientId = null;
            this.emit('patientLoaded', null);
          }
        }
      }
    }

    if (patientLeft) {
      this.checkGameOver();
    }

    this.emitState();
  }

  private checkAuditTrigger(): void {
    if (!this.auditActive && (this.reputation <= 55 || this.consecutiveMistakes >= 3)) {
      this.auditActive = true;
      this.auditCleanNeeded = 2;
      this.funds = Math.max(0, this.funds - 25);
      this.audio.resistanceAlarm();
      this.emit('feedback', {
        text: 'HEALTH INSPECTOR AUDIT! -$25 fine — cure 2 patients cleanly to clear!',
        tone: 'bad',
      });
    }
  }

  private checkGameOver(): void {
    if (this.resistance >= 100) {
      this.triggerGameOver(
        'Superbug Outbreak!',
        'Excessive antibiotic misuse on viruses drove clinic resistance to 100%.'
      );
    } else if (this.reputation <= 0) {
      this.triggerGameOver(
        'Clinic License Suspended',
        'Health Inspector revoked clinic certification after repeated triage failures.'
      );
    }
  }

  private triggerGameOver(reason: string, detail: string): void {
    this.screen = 'gameover';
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

  public emitState(): void {
    this.emit('stateChanged', this.getSnapshot(), this.patients);
  }
}
