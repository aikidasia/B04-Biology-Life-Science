import {
  AlertBanner,
  BannerTone,
  ChallengeId,
  ControlMode,
  JointPairState,
  LadderChallengeState,
  MuscleState,
  PairAction,
  SequenceStep,
  SimEvent,
  SoccerChallengeState,
  WeightChallengeState,
} from '../types';

export interface LimbGeometry {
  originX: number;
  originY: number;
  jointX: number;
  jointY: number;
  tipX: number;
  tipY: number;
  seg1Angle: number;
  seg2Angle: number;
  // Secondary limb for ladder climb (leg)
  hipX?: number;
  hipY?: number;
  kneeX?: number;
  kneeY?: number;
  footX?: number;
  footY?: number;
}

export const LADDER_X = 68;
export const LADDER_RUNGS_Y = [155, 95, 35, -25, -85, -145];
export const GROUND_Y = 190;
export const GOAL_X = 285;
export const GOAL_TOP_Y = 22;
export const BALL_RADIUS = 22;

function makeMuscle(name: string, role: string): MuscleState {
  return {
    name,
    role,
    activation: 0,
    input: false,
    fatigue: 0,
    loadPulse: 0,
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export class BiomechanicalSim {
  public challenge: ChallengeId = 'weight';
  public mode: ControlMode = 'manual';
  public score = 0;
  public completed: Record<ChallengeId, boolean> = {
    weight: false,
    soccer: false,
    ladder: false,
  };
  public time = 0;
  public demoMode = true; // Active on title screen for live animated flexing

  public pair0!: JointPairState;
  public pair1!: JointPairState;

  public weight: WeightChallengeState = {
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
    inTargetZone: false,
  };

  public soccer: SoccerChallengeState = {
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
    prevFootY: 160,
  };

  public ladder: LadderChallengeState = {
    bodyY: 0,
    bodyVy: 0,
    handLatchedRung: 2,
    footLatchedRung: 0,
    highestRung: 0,
    climbsCompleted: 0,
    prevHandY: 35,
    prevFootY: 155,
    lastGrabbedRung: -1,
  };

  // Programmable 4-step sequence
  public sequence: SequenceStep[] = [];
  public seqRunning = false;
  public seqStepIndex = 0;
  public seqStepTimer = 0;

  public banner: AlertBanner = { text: '', tone: 'info', timer: 0 };
  public events: SimEvent[] = [];

  constructor() {
    this.setupChallenge('weight');
  }

  public setBanner(text: string, tone: BannerTone, duration = 2.2): void {
    this.banner = { text, tone, timer: duration };
  }

  public pushEvent(ev: SimEvent): void {
    this.events.push(ev);
  }

  public drainEvents(): SimEvent[] {
    if (this.events.length === 0) return [];
    const out = this.events;
    this.events = [];
    return out;
  }

  public getOptimalPreset(id: ChallengeId): SequenceStep[] {
    if (id === 'weight') {
      return [
        { pair0: 'flex', pair1: 'flex', duration: 0.9 },
        { pair0: 'flex', pair1: 'flex', duration: 0.9 },
        { pair0: 'flex', pair1: 'off', duration: 0.9 },
        { pair0: 'ext', pair1: 'ext', duration: 0.8 },
      ];
    }
    if (id === 'soccer') {
      return [
        { pair0: 'ext', pair1: 'ext', duration: 0.65 },
        { pair0: 'flex', pair1: 'ext', duration: 0.35 },
        { pair0: 'flex', pair1: 'flex', duration: 0.55 },
        { pair0: 'off', pair1: 'off', duration: 0.8 },
      ];
    }
    // ladder: alternate Reach+Tuck then Pull+Push
    return [
      { pair0: 'ext', pair1: 'ext', duration: 0.75 },
      { pair0: 'flex', pair1: 'flex', duration: 0.85 },
      { pair0: 'ext', pair1: 'ext', duration: 0.75 },
      { pair0: 'flex', pair1: 'flex', duration: 0.85 },
    ];
  }

  public getConflictPreset(): SequenceStep[] {
    return [
      { pair0: 'both', pair1: 'both', duration: 1.0 },
      { pair0: 'both', pair1: 'off', duration: 0.9 },
      { pair0: 'off', pair1: 'off', duration: 0.7 },
      { pair0: 'flex', pair1: 'ext', duration: 0.6 },
    ];
  }

  public setupChallenge(id: ChallengeId): void {
    this.challenge = id;
    this.seqRunning = false;
    this.seqStepIndex = 0;
    this.seqStepTimer = 0;
    this.sequence = this.getOptimalPreset(id);

    if (id === 'weight') {
      this.pair0 = {
        id: 'elbow',
        label: 'ELBOW HINGE',
        angle: 0.35,
        omega: 0,
        minAngle: 0.06,
        maxAngle: 2.38,
        restAngle: 0.32,
        flexDir: 1,
        strength: 12.5,
        flexor: makeMuscle('BICEPS', 'FLEXOR (CURL UP)'),
        extensor: makeMuscle('TRICEPS', 'EXTENSOR (STRAIGHTEN)'),
        stress: 0,
        coContraction: 0,
        coContractTimer: 0,
        vibrationStrain: 0,
        floppyTimer: 0,
        snapped: false,
        snapTimer: 0,
        dislocationX: 0,
        dislocationY: 0,
        prevActivationSum: 0,
      };
      this.pair1 = {
        id: 'shoulder',
        label: 'SHOULDER JOINT',
        angle: 0.25,
        omega: 0,
        minAngle: -0.35,
        maxAngle: 1.55,
        restAngle: 0.22,
        flexDir: 1,
        strength: 11.5,
        flexor: makeMuscle('DELTOID', 'FLEXOR (RAISE ARM)'),
        extensor: makeMuscle('LATISSIMUS', 'EXTENSOR (LOWER ARM)'),
        stress: 0,
        coContraction: 0,
        coContractTimer: 0,
        vibrationStrain: 0,
        floppyTimer: 0,
        snapped: false,
        snapTimer: 0,
        dislocationX: 0,
        dislocationY: 0,
        prevActivationSum: 0,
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
    } else if (id === 'soccer') {
      this.pair0 = {
        id: 'hip',
        label: 'HIP JOINT',
        angle: -0.12,
        omega: 0,
        minAngle: -0.95,
        maxAngle: 1.25,
        restAngle: -0.12,
        flexDir: 1,
        strength: 16.0,
        flexor: makeMuscle('ILIOPSOAS', 'FLEXOR (SWING FWD)'),
        extensor: makeMuscle('GLUTEUS', 'EXTENSOR (WIND BACK)'),
        stress: 0,
        coContraction: 0,
        coContractTimer: 0,
        vibrationStrain: 0,
        floppyTimer: 0,
        snapped: false,
        snapTimer: 0,
        dislocationX: 0,
        dislocationY: 0,
        prevActivationSum: 0,
      };
      this.pair1 = {
        id: 'knee',
        label: 'KNEE HINGE',
        angle: -0.28,
        omega: 0,
        minAngle: -2.05,
        maxAngle: 0.08,
        restAngle: -0.25,
        flexDir: 1,
        strength: 17.5,
        flexor: makeMuscle('QUADRICEPS', 'EXTENSOR (KICK FWD)'),
        extensor: makeMuscle('HAMSTRINGS', 'FLEXOR (BEND BACK)'),
        stress: 0,
        coContraction: 0,
        coContractTimer: 0,
        vibrationStrain: 0,
        floppyTimer: 0,
        snapped: false,
        snapTimer: 0,
        dislocationX: 0,
        dislocationY: 0,
        prevActivationSum: 0,
      };

      this.resetSoccerBall();
    } else {
      // Ladder Climb: Pair 0 = Arm (Biceps Pull / Triceps Reach), Pair 1 = Leg (Quads Push / Hamstrings Tuck)
      this.pair0 = {
        id: 'arm_climb',
        label: 'ARM (ELBOW)',
        angle: 1.15,
        omega: 0,
        minAngle: 0.35,
        maxAngle: 2.25,
        restAngle: 1.1,
        flexDir: -1, // Biceps flex pulls hand DOWN relative to shoulder (lifting body up when latched!)
        strength: 13.0,
        flexor: makeMuscle('BICEPS', 'PULL BODY UP'),
        extensor: makeMuscle('TRICEPS', 'REACH NEXT RUNG'),
        stress: 0,
        coContraction: 0,
        coContractTimer: 0,
        vibrationStrain: 0,
        floppyTimer: 0,
        snapped: false,
        snapTimer: 0,
        dislocationX: 0,
        dislocationY: 0,
        prevActivationSum: 0,
      };
      this.pair1 = {
        id: 'leg_climb',
        label: 'LEG (KNEE)',
        angle: 1.05,
        omega: 0,
        minAngle: 0.30,
        maxAngle: 2.15,
        restAngle: 1.0,
        flexDir: -1, // Quads push foot DOWN relative to hip (lifting body up when latched!)
        strength: 13.5,
        flexor: makeMuscle('QUADRICEPS', 'PUSH BODY UP'),
        extensor: makeMuscle('HAMSTRINGS', 'TUCK FOOT UP'),
        stress: 0,
        coContraction: 0,
        coContractTimer: 0,
        vibrationStrain: 0,
        floppyTimer: 0,
        snapped: false,
        snapTimer: 0,
        dislocationX: 0,
        dislocationY: 0,
        prevActivationSum: 0,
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

  public resetSoccerBall(): void {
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

  public setWeightKg(kg: 20 | 45 | 80): void {
    this.weight.weightKg = kg;
    this.weight.holdProgress = 0;
    this.weight.barbellDropped = false;
    this.pushEvent({ type: 'barbell_clank' });
  }

  public setManualInput(pairIdx: 0 | 1, which: 'flex' | 'ext', pressed: boolean): void {
    const pair = pairIdx === 0 ? this.pair0 : this.pair1;
    if (which === 'flex') pair.flexor.input = pressed;
    else pair.extensor.input = pressed;
  }

  public clearInputs(): void {
    this.pair0.flexor.input = false;
    this.pair0.extensor.input = false;
    this.pair1.flexor.input = false;
    this.pair1.extensor.input = false;
  }

  public startSequence(): void {
    this.seqRunning = true;
    this.seqStepIndex = 0;
    this.seqStepTimer = 0;
    if (this.challenge === 'soccer' && this.soccer.kicked) {
      this.resetSoccerBall();
    }
    if (this.challenge === 'weight' && this.weight.barbellDropped) {
      this.weight.barbellDropped = false;
    }
  }

  public stopSequence(): void {
    this.seqRunning = false;
    this.clearInputs();
  }

  public getGeometry(): LimbGeometry {
    if (this.challenge === 'weight') {
      const originX = -150;
      const originY = -62;
      const L1 = 112;
      const L2 = 112;
      const a1 = this.pair1.angle;
      const a2 = a1 + this.pair0.angle;
      const jointX = originX + Math.sin(a1) * L1 + this.pair1.dislocationX;
      const jointY = originY + Math.cos(a1) * L1 + this.pair1.dislocationY;
      const tipX = jointX + Math.sin(a2) * L2 + this.pair0.dislocationX;
      const tipY = jointY + Math.cos(a2) * L2 + this.pair0.dislocationY;
      return { originX, originY, jointX, jointY, tipX, tipY, seg1Angle: a1, seg2Angle: a2 };
    }

    if (this.challenge === 'soccer') {
      const originX = -235;
      const originY = -68;
      const L1 = 128;
      const L2 = 128;
      const a1 = this.pair0.angle;
      const a2 = a1 + this.pair1.angle;
      const jointX = originX + Math.sin(a1) * L1 + this.pair0.dislocationX;
      const jointY = originY + Math.cos(a1) * L1 + this.pair0.dislocationY;
      const tipX = jointX + Math.sin(a2) * L2 + this.pair1.dislocationX;
      const tipY = jointY + Math.cos(a2) * L2 + this.pair1.dislocationY;
      return { originX, originY, jointX, jointY, tipX, tipY, seg1Angle: a1, seg2Angle: a2 };
    }

    // Ladder climb puppet geometry
    const torsoX = -78;
    const torsoCenterY = 85 - this.ladder.bodyY;
    const originX = torsoX + 12;
    const originY = torsoCenterY - 42;
    // Arm reaches toward ladder X=68; angle controls hand elevation relative to shoulder
    const armReachY = originY + 12 - (this.pair0.angle - 0.35) * 68;
    const handX = LADDER_X - 4 + this.pair0.dislocationX;
    const handY = armReachY + this.pair0.dislocationY;
    const elbowX = (originX + handX) * 0.5 - 26;
    const elbowY = (originY + handY) * 0.5 + 24;

    const hipX = torsoX + 8;
    const hipY = torsoCenterY + 34;
    const footReachY = hipY + 95 - (this.pair1.angle - 0.30) * 62;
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
      footY,
    };
  }

  public step(dt: number): void {
    const safeDt = clamp(dt, 0.001, 0.05);
    this.time += safeDt;

    if (this.banner.timer > 0) {
      this.banner.timer = Math.max(0, this.banner.timer - safeDt);
    }

    // Title screen live biomechanical flexing demo
    if (this.demoMode) {
      const cycle = Math.sin(this.time * 1.45);
      this.pair0.flexor.input = cycle > 0.15;
      this.pair0.extensor.input = cycle < -0.25;
      this.pair1.flexor.input = Math.sin(this.time * 0.9) > 0.3;
      this.pair1.extensor.input = false;
    } else if (this.mode === 'sequence' && this.seqRunning) {
      this.stepSequencer(safeDt);
    }

    const loadFactor = this.getLoadFactor();
    this.stepJointPair(this.pair0, safeDt, loadFactor.p0Gravity, loadFactor.p0Load);
    this.stepJointPair(this.pair1, safeDt, loadFactor.p1Gravity, loadFactor.p1Load);

    if (this.challenge === 'weight') {
      this.stepWeightChallenge(safeDt);
    } else if (this.challenge === 'soccer') {
      this.stepSoccerChallenge(safeDt);
    } else {
      this.stepLadderChallenge(safeDt);
    }
  }

  private stepSequencer(dt: number): void {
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
        // In ladder climb, loop sequence until top or stopped; otherwise stop cleanly
        if (this.challenge === 'ladder' && this.ladder.bodyY < 250) {
          this.seqStepIndex = 0;
        } else {
          this.seqRunning = false;
          this.seqStepIndex = 0;
          this.clearInputs();
        }
      }
    }
  }

  private applyPairAction(pair: JointPairState, action: PairAction): void {
    pair.flexor.input = action === 'flex' || action === 'both';
    pair.extensor.input = action === 'ext' || action === 'both';
  }

  private getLoadFactor(): { p0Gravity: number; p1Gravity: number; p0Load: number; p1Load: number } {
    if (this.challenge === 'weight') {
      const massRatio = this.weight.barbellDropped ? 0.15 : this.weight.weightKg / 45;
      const a1 = this.pair1.angle;
      const a2 = a1 + this.pair0.angle;
      const p0Gravity = -Math.sin(a2) * (3.6 * massRatio + 1.0);
      const p1Gravity = -Math.sin(a1) * (2.6 * massRatio + 1.2) - Math.sin(a2) * (2.2 * massRatio);
      return {
        p0Gravity,
        p1Gravity,
        p0Load: massRatio,
        p1Load: massRatio * 0.85,
      };
    }

    if (this.challenge === 'soccer') {
      const a1 = this.pair0.angle;
      const a2 = a1 + this.pair1.angle;
      return {
        p0Gravity: -Math.sin(a1) * 3.8,
        p1Gravity: -Math.sin(a2) * 3.2,
        p0Load: 0.7,
        p1Load: 0.75,
      };
    }

    // Ladder climb
    return {
      p0Gravity: -0.4,
      p1Gravity: -0.4,
      p0Load: 0.9,
      p1Load: 0.9,
    };
  }

  private stepJointPair(pair: JointPairState, dt: number, gravityTorque: number, loadScale: number): void {
    // Handle snapped recovery timer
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
        this.setBanner(`${pair.label} REPAIRED — RESUME TESTING`, 'info', 1.5);
      }
      return;
    }

    // Floppy drop timer
    if (pair.floppyTimer > 0) {
      pair.floppyTimer = Math.max(0, pair.floppyTimer - dt);
    }

    // Muscle contraction ramp (muscles only pull; ramp smoothly so rapid overload can be felt)
    const rampUp = 2.6;
    const rampDown = 2.9;

    const updateMuscle = (m: MuscleState) => {
      const target = pair.floppyTimer > 0 ? 0 : m.input ? 1 : 0;
      if (target > m.activation) {
        m.activation = Math.min(1, m.activation + rampUp * dt);
      } else {
        m.activation = Math.max(0, m.activation - rampDown * dt);
      }

      // Fatigue builds at high contraction + heavy load, recovers when relaxed
      if (m.activation > 0.45) {
        const rate = (0.095 + loadScale * 0.085) * (m.activation - 0.35);
        m.fatigue = Math.min(1, m.fatigue + rate * dt);
      } else {
        m.fatigue = Math.max(0, m.fatigue - 0.18 * dt);
      }

      // High-load orange pulse indicator
      const loadIntensity = m.activation * (0.65 + loadScale * 0.45);
      m.loadPulse = clamp((loadIntensity - 0.68) / 0.35, 0, 1);
    };

    updateMuscle(pair.flexor);
    updateMuscle(pair.extensor);

    // Check dangerous fatigue warning
    const maxFatigue = Math.max(pair.flexor.fatigue, pair.extensor.fatigue);
    if (!this.demoMode && maxFatigue > 0.72 && this.banner.timer <= 0.1) {
      this.setBanner(`DANGEROUS FATIGUE (${pair.label}) — RELAX TO RECOVER`, 'fatigue', 1.6);
      this.pushEvent({ type: 'fatigue_warn' });
    }

    // Co-contraction (antagonistic pair fighting itself!)
    pair.coContraction = Math.min(pair.flexor.activation, pair.extensor.activation);
    if (pair.coContraction > 0.3) {
      pair.vibrationStrain = clamp((pair.coContraction - 0.25) / 0.55, 0, 1);
      pair.coContractTimer += dt;
      // Fighting muscles rapidly build fatigue and joint stress
      pair.flexor.fatigue = Math.min(1, pair.flexor.fatigue + 0.24 * pair.coContraction * dt);
      pair.extensor.fatigue = Math.min(1, pair.extensor.fatigue + 0.24 * pair.coContraction * dt);
      pair.stress = Math.min(1, pair.stress + 0.32 * pair.coContraction * dt);

      if (!this.demoMode && pair.coContractTimer > 0.18 && this.banner.timer <= 0.2) {
        this.setBanner(`VIBRATION STRAIN! Opposing muscles are pulling against each other!`, 'warning', 1.4);
        this.pushEvent({ type: 'vibration_strain' });
      }

      // Sustained opposing tension triggers Floppy Drop!
      if (!this.demoMode && pair.coContractTimer > 0.72) {
        pair.floppyTimer = 1.35;
        pair.coContractTimer = 0;
        pair.vibrationStrain = 0;
        this.setBanner(`FLOPPY DROP! Opposing tension canceled out — muscles gave way!`, 'danger', 2.2);
        this.pushEvent({ type: 'floppy_drop' });
        if (this.challenge === 'weight' && !this.weight.barbellDropped) {
          this.dropBarbell();
        }
      }
    } else {
      pair.vibrationStrain = Math.max(0, pair.vibrationStrain - dt * 3.5);
      pair.coContractTimer = Math.max(0, pair.coContractTimer - dt * 2.0);
    }

    // Torque calculation: muscles ONLY pull!
    const flexFatigueMult = 1 - pair.flexor.fatigue * 0.48;
    const extFatigueMult = 1 - pair.extensor.fatigue * 0.48;

    const flexTorque = pair.flexor.activation * pair.strength * flexFatigueMult * pair.flexDir;
    const extTorque = -pair.extensor.activation * pair.strength * extFatigueMult * pair.flexDir;

    // Opposing pull stiffens the hinge
    const damping = 3.2 + pair.coContraction * 10.0;
    const netTorque = pair.floppyTimer > 0 ? gravityTorque * 1.35 : flexTorque + extTorque + gravityTorque;

    pair.omega += (netTorque - pair.omega * damping) * dt;
    pair.angle += pair.omega * dt;

    // Rapid activation spike under heavy load increases stress
    const actSum = pair.flexor.activation + pair.extensor.activation;
    const spike = Math.abs(actSum - pair.prevActivationSum) / dt;
    pair.prevActivationSum = actSum;
    if (!this.demoMode && loadScale > 1.25 && spike > 2.2) {
      pair.stress = Math.min(1, pair.stress + (spike - 2.0) * 0.12 * loadScale * dt);
    }

    // Joint limit check & Over-contraction Joint Snap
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

    const pushingIntoMin = pair.angle <= pair.minAngle + 0.03 && ((pair.flexDir < 0 && pair.flexor.activation > 0.72) || (pair.flexDir > 0 && pair.extensor.activation > 0.72));
    const pushingIntoMax = pair.angle >= pair.maxAngle - 0.03 && ((pair.flexDir > 0 && pair.flexor.activation > 0.72) || (pair.flexDir < 0 && pair.extensor.activation > 0.72));

    if (!this.demoMode && (pushingIntoMin || pushingIntoMax || hittingLimit)) {
      pair.stress = Math.min(1, pair.stress + (0.55 + loadScale * 0.35) * dt);
      if (pair.stress > 0.5 && this.banner.timer <= 0.15) {
        this.setBanner(`OVER-CONTRACTION WARNING (${pair.label}) — JOINT AT LIMIT!`, 'warning', 1.2);
      }
    } else if (pair.coContraction <= 0.3) {
      pair.stress = Math.max(0, pair.stress - 0.38 * dt);
    }

    // Trigger Joint Snap if stress reaches 1.0
    if (!this.demoMode && pair.stress >= 0.99) {
      pair.snapped = true;
      pair.snapTimer = 1.9;
      pair.dislocationX = (Math.random() > 0.5 ? 1 : -1) * 14;
      pair.dislocationY = 12;
      pair.omega = -pair.omega * 0.6;
      this.setBanner(`JOINT SNAP! ${pair.label} overloaded — repairing ligament...`, 'danger', 2.0);
      this.pushEvent({ type: 'joint_snap' });
      if (this.challenge === 'weight' && !this.weight.barbellDropped) {
        this.dropBarbell();
      }
    }
  }

  private dropBarbell(): void {
    const g = this.getGeometry();
    this.weight.barbellDropped = true;
    this.weight.droppedY = g.tipY;
    this.weight.droppedVelY = 40;
    this.weight.holdProgress = 0;
  }

  private stepWeightChallenge(dt: number): void {
    const g = this.getGeometry();
    const vx = (g.tipX - this.weight.prevHandX) / dt;
    const vy = (g.tipY - this.weight.prevHandY) / dt;
    this.weight.prevHandX = g.tipX;
    this.weight.prevHandY = g.tipY;

    // Pendulum sway of heavy barbell discs
    const swayDrive = clamp(-vx * 0.0042 - vy * 0.0012, -14, 14);
    const massInertia = this.weight.weightKg / 45;
    this.weight.barbellSwayVel += (swayDrive - this.weight.barbellSway * (14 / Math.sqrt(massInertia)) - this.weight.barbellSwayVel * 2.6) * dt;
    this.weight.barbellSway = clamp(this.weight.barbellSway + this.weight.barbellSwayVel * dt, -0.78, 0.78);

    // Heavy overload snap-back if jerking 80kg aggressively
    if (!this.demoMode && !this.weight.barbellDropped && this.weight.weightKg >= 80 && Math.abs(this.weight.barbellSway) > 0.52) {
      this.pair0.stress = Math.min(1, this.pair0.stress + 0.65 * dt);
    }

    // Floppy drop if lifting high and suddenly relaxing both elbow muscles
    if (
      !this.demoMode &&
      !this.weight.barbellDropped &&
      g.tipY < -10 &&
      this.pair0.flexor.activation < 0.08 &&
      this.pair0.extensor.activation < 0.08 &&
      this.pair0.omega < -1.8
    ) {
      this.pair0.floppyTimer = 0.9;
      this.setBanner(`FLOPPY DROP! Released biceps tension under ${this.weight.weightKg} kg load!`, 'warning', 1.8);
      this.pushEvent({ type: 'floppy_drop' });
    }

    // Handle dropped barbell physics
    if (this.weight.barbellDropped) {
      this.weight.droppedVelY += 720 * dt;
      this.weight.droppedY += this.weight.droppedVelY * dt;
      if (this.weight.droppedY >= GROUND_Y - 34) {
        this.weight.droppedY = GROUND_Y - 34;
        if (Math.abs(this.weight.droppedVelY) > 120) {
          this.pushEvent({ type: 'barbell_clank' });
        }
        this.weight.droppedVelY = -this.weight.droppedVelY * 0.28;
        if (Math.abs(this.weight.droppedVelY) < 25) {
          this.weight.droppedVelY = 0;
        }
      }
      // Auto re-grip once joints repaired and hand lowered
      if (!this.pair0.snapped && !this.pair1.snapped && this.pair0.floppyTimer <= 0 && g.tipY > 40) {
        this.weight.barbellDropped = false;
        this.pushEvent({ type: 'joint_click' });
      }
      return;
    }

    // Target lift zone: hand raised above y = -92 with controlled sway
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
        this.setBanner(`LIFT COMPLETE! +${pts} PTS (${this.weight.weightKg} kg controlled lift)`, 'success', 2.4);
        this.pushEvent({ type: 'challenge_complete', x: g.tipX, y: g.tipY });
        // Gently lower after rep
        this.pair0.flexor.activation *= 0.4;
      }
    } else {
      this.weight.holdProgress = Math.max(0, this.weight.holdProgress - dt * 0.55);
    }
  }

  private stepSoccerChallenge(dt: number): void {
    const g = this.getGeometry();
    const footVx = (g.tipX - this.soccer.prevFootX) / dt;
    const footVy = (g.tipY - this.soccer.prevFootY) / dt;
    this.soccer.prevFootX = g.tipX;
    this.soccer.prevFootY = g.tipY;

    if (this.soccer.netRipple > 0) {
      this.soccer.netRipple = Math.max(0, this.soccer.netRipple - dt * 2.2);
    }

    // Check foot-to-ball strike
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
        this.soccer.shotSpeedMps = Math.round((power / 24) * 10) / 10;
        this.pushEvent({ type: 'soccer_kick', x: this.soccer.ballX, y: this.soccer.ballY });
        this.setBanner(`BALL STRUCK! Launch speed: ${this.soccer.shotSpeedMps} m/s`, 'info', 1.6);
      }
    }

    if (this.soccer.kicked) {
      this.soccer.ballVy += 640 * dt;
      this.soccer.ballVx *= 1 - 0.14 * dt;
      this.soccer.ballX += this.soccer.ballVx * dt;
      this.soccer.ballY += this.soccer.ballVy * dt;
      this.soccer.ballAngle += this.soccer.ballSpin * dt;

      // Ground bounce
      if (this.soccer.ballY > GROUND_Y - BALL_RADIUS) {
        this.soccer.ballY = GROUND_Y - BALL_RADIUS;
        if (Math.abs(this.soccer.ballVy) > 90) {
          this.pushEvent({ type: 'soccer_kick', x: this.soccer.ballX, y: this.soccer.ballY });
        }
        this.soccer.ballVy = -this.soccer.ballVy * 0.56;
        this.soccer.ballVx *= 0.84;
        this.soccer.ballSpin *= 0.8;
      }

      // Goal detection (x >= GOAL_X + 10 and below crossbar GOAL_TOP_Y)
      if (!this.soccer.scored && this.soccer.ballX >= GOAL_X + 12 && this.soccer.ballY >= GOAL_TOP_Y + 8 && this.soccer.ballY <= GROUND_Y) {
        this.soccer.scored = true;
        this.soccer.goalsScored += 1;
        this.soccer.netRipple = 1.0;
        this.soccer.ballVx *= 0.25;
        this.soccer.ballVy *= 0.35;
        const pts = Math.min(300, Math.round(150 + this.soccer.shotSpeedMps * 4));
        this.score += pts;
        this.completed.soccer = true;
        this.setBanner(`GOAL SCORED! +${pts} PTS (${this.soccer.shotSpeedMps} m/s strike)`, 'success', 2.6);
        this.pushEvent({ type: 'goal_scored', x: this.soccer.ballX, y: this.soccer.ballY });
      }

      // Back of net clamp
      if (this.soccer.scored && this.soccer.ballX > GOAL_X + 82) {
        this.soccer.ballX = GOAL_X + 82;
        this.soccer.ballVx *= -0.2;
      }

      // Crossbar bounce
      if (!this.soccer.scored && Math.abs(this.soccer.ballX - GOAL_X) < 16 && Math.abs(this.soccer.ballY - GOAL_TOP_Y) < 18) {
        this.soccer.ballVx = -Math.abs(this.soccer.ballVx) * 0.5;
        this.soccer.ballVy = -Math.abs(this.soccer.ballVy) * 0.5;
        this.pushEvent({ type: 'barbell_clank' });
      }

      // Auto-reset timer after ball settles or leaves screen
      if (this.soccer.scored || this.soccer.ballX > 460 || (Math.abs(this.soccer.ballVx) < 18 && this.soccer.ballY >= GROUND_Y - BALL_RADIUS - 2)) {
        this.soccer.resetTimer += dt;
        if (this.soccer.resetTimer > 2.2) {
          this.resetSoccerBall();
        }
      }
    }
  }

  private stepLadderChallenge(dt: number): void {
    const g = this.getGeometry();
    const handY = g.tipY;
    const footY = g.footY ?? 155;

    const handDeltaY = handY - this.ladder.prevHandY;
    const footDeltaY = footY - this.ladder.prevFootY;
    this.ladder.prevHandY = handY;
    this.ladder.prevFootY = footY;

    // Find nearest rung to hand and foot
    const findNearestRung = (y: number): number => {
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

    // Reaching up (Triceps) releases old rung and grabs higher rung; Pulling (Biceps) latches current rung
    if (this.pair0.extensor.activation > 0.35) {
      if (nearHand > this.ladder.handLatchedRung) {
        this.ladder.handLatchedRung = nearHand;
        if (nearHand !== this.ladder.lastGrabbedRung) {
          this.ladder.lastGrabbedRung = nearHand;
          this.pushEvent({ type: 'rung_grab', x: LADDER_X, y: LADDER_RUNGS_Y[nearHand] });
        }
      }
    } else if (nearHand >= 0 && this.pair0.flexor.activation > 0.2) {
      if (this.ladder.handLatchedRung !== nearHand) {
        this.ladder.handLatchedRung = nearHand;
        this.pushEvent({ type: 'rung_grab', x: LADDER_X, y: LADDER_RUNGS_Y[nearHand] });
      }
    }

    // Tucking foot (Hamstrings) grabs higher rung; Pushing (Quadriceps) latches current rung
    if (this.pair1.extensor.activation > 0.35) {
      if (nearFoot > this.ladder.footLatchedRung) {
        this.ladder.footLatchedRung = nearFoot;
        this.pushEvent({ type: 'rung_grab', x: LADDER_X, y: LADDER_RUNGS_Y[nearFoot] });
      }
    } else if (nearFoot >= 0 && this.pair1.flexor.activation > 0.2) {
      this.ladder.footLatchedRung = nearFoot;
    }

    // Pulling down with latched hand (Biceps) + pushing down with latched foot (Quads) lifts bodyY!
    let climbLift = 0;
    if (!this.pair0.snapped && this.pair0.floppyTimer <= 0 && this.ladder.handLatchedRung >= 0 && this.pair0.flexor.activation > 0.25 && handDeltaY > 0) {
      climbLift += handDeltaY * 0.92;
    }
    if (!this.pair1.snapped && this.pair1.floppyTimer <= 0 && this.ladder.footLatchedRung >= 0 && this.pair1.flexor.activation > 0.25 && footDeltaY > 0) {
      climbLift += footDeltaY * 0.92;
    }

    // Floppy drop or snap makes puppet slip downward slightly
    if (this.pair0.floppyTimer > 0 || this.pair1.floppyTimer > 0 || this.pair0.snapped || this.pair1.snapped) {
      this.ladder.bodyVy -= 140 * dt;
    } else {
      this.ladder.bodyVy *= 1 - 6.0 * dt;
    }

    this.ladder.bodyY = clamp(this.ladder.bodyY + climbLift + this.ladder.bodyVy * dt, 0, 265);
    if (this.ladder.bodyY <= 0) this.ladder.bodyVy = 0;

    // Score each new rung climbed
    const currentRung = Math.max(this.ladder.handLatchedRung, this.ladder.footLatchedRung);
    if (!this.demoMode && currentRung > this.ladder.highestRung) {
      this.ladder.highestRung = currentRung;
      this.score += 75;
    }

    // Top platform reached!
    if (!this.demoMode && this.ladder.bodyY >= 245) {
      this.ladder.climbsCompleted += 1;
      this.score += 350;
      this.completed.ladder = true;
      this.setBanner(`SUMMIT REACHED! +350 PTS — Coordinated climb complete!`, 'success', 2.8);
      this.pushEvent({ type: 'challenge_complete', x: LADDER_X, y: LADDER_RUNGS_Y[5] });
      this.ladder.bodyY = 0;
      this.ladder.handLatchedRung = 2;
      this.ladder.footLatchedRung = 0;
      this.ladder.highestRung = 0;
      this.seqRunning = false;
    }
  }
}
