import { DailyEvent, GlucoseSample, GlucoseZone, SimulationSnapshot } from './types';

export const GLUCOSE_MIN = 40;
export const GLUCOSE_MAX = 220;
export const TARGET_LOW = 80;
export const TARGET_HIGH = 130;
export const CAUTION_LOW = 70;
export const CAUTION_HIGH = 160;
export const TOTAL_CYCLE_SEC = 120; // 24 simulated hours (5s per simulated hour)

export const BASELINE_EVENT: DailyEvent = {
  id: 'baseline',
  name: 'Resting Homeostasis',
  shortName: 'RESTING',
  startHour: 0,
  endHour: 24,
  glucoseDeltaPerSec: -0.7,
  muscleDemand: 0.12,
  noiseAmp: 0.35,
  noiseFreq: 0.35,
  color: 0x38bdf8,
  hexColor: '#38bdf8',
  kind: 'baseline',
  bioTip: 'Steady basal metabolism — prepare for the next shift.',
};

export const DAILY_SCHEDULE: DailyEvent[] = [
  {
    id: 'breakfast',
    name: 'Morning Breakfast Spike',
    shortName: 'BREAKFAST',
    startHour: 0.5, // 07:30 AM
    endHour: 3.0, // 10:00 AM
    glucoseDeltaPerSec: 12.5,
    muscleDemand: 0.15,
    noiseAmp: 0.9,
    noiseFreq: 0.5,
    color: 0xf59e0b,
    hexColor: '#f59e0b',
    kind: 'meal',
    bioTip: 'Carbs absorbed! Release INSULIN so liver & muscle store glycogen.',
  },
  {
    id: 'caffeine',
    name: 'Midday Caffeine Surge',
    shortName: 'CAFFEINE',
    startHour: 4.0, // 11:00 AM
    endHour: 5.8, // 12:48 PM
    glucoseDeltaPerSec: 9.2,
    muscleDemand: 0.2,
    noiseAmp: 2.8,
    noiseFreq: 1.4,
    color: 0xfbbf24,
    hexColor: '#fbbf24',
    kind: 'caffeine',
    bioTip: 'Caffeine triggers liver glucose release — pulse INSULIN gently.',
  },
  {
    id: 'adrenaline',
    name: 'Adrenaline Stress Spike',
    shortName: 'ADRENALINE',
    startHour: 6.8, // 01:48 PM
    endHour: 8.4, // 03:24 PM
    glucoseDeltaPerSec: 10.8,
    muscleDemand: 0.35,
    noiseAmp: 3.8,
    noiseFreq: 1.9,
    color: 0xf43f5e,
    hexColor: '#f43f5e',
    kind: 'adrenaline',
    bioTip: 'Fight-or-flight surge! Counter the spike without overshooting.',
  },
  {
    id: 'soccer',
    name: 'Afternoon Soccer Practice',
    shortName: 'SOCCER',
    startHour: 9.2, // 04:12 PM
    endHour: 12.0, // 07:00 PM
    glucoseDeltaPerSec: -13.5,
    muscleDemand: 0.95,
    noiseAmp: 1.8,
    noiseFreq: 1.1,
    color: 0x3b82f6,
    hexColor: '#3b82f6',
    kind: 'exercise',
    bioTip: 'Muscles burning glucose fast! Release GLUCAGON to tap liver glycogen.',
  },
  {
    id: 'heatwave',
    name: 'Tropical Heat Wave',
    shortName: 'HEAT WAVE',
    startHour: 12.8, // 07:48 PM
    endHour: 14.4, // 09:24 PM
    glucoseDeltaPerSec: -6.8,
    muscleDemand: 0.45,
    noiseAmp: 3.4,
    noiseFreq: 1.3,
    color: 0xfb7185,
    hexColor: '#fb7185',
    kind: 'heat',
    bioTip: 'Heat stress speeds metabolism & fluctuates glucose — stay alert!',
  },
  {
    id: 'snack',
    name: 'Evening Carb Recovery',
    shortName: 'EVENING MEAL',
    startHour: 15.2, // 10:12 PM
    endHour: 17.2, // 12:12 AM
    glucoseDeltaPerSec: 11.4,
    muscleDemand: 0.12,
    noiseAmp: 0.8,
    noiseFreq: 0.5,
    color: 0x34d399,
    hexColor: '#34d399',
    kind: 'meal',
    bioTip: 'Refill GLYCOGEN with INSULIN before overnight fasting begins!',
  },
  {
    id: 'fasting',
    name: 'Overnight Fasting',
    shortName: 'FASTING',
    startHour: 18.2, // 01:12 AM
    endHour: 23.4, // 06:24 AM
    glucoseDeltaPerSec: -7.8,
    muscleDemand: 0.08,
    noiseAmp: 0.5,
    noiseFreq: 0.3,
    color: 0x818cf8,
    hexColor: '#818cf8',
    kind: 'fasting',
    bioTip: 'No food intake — ration GLUCAGON pulses to sustain blood sugar.',
  },
];

export function classifyZone(glucose: number): GlucoseZone {
  if (glucose < CAUTION_LOW) return 'hypo_danger';
  if (glucose < TARGET_LOW) return 'hypo_caution';
  if (glucose <= TARGET_HIGH) return 'optimal';
  if (glucose <= CAUTION_HIGH) return 'hyper_caution';
  return 'hyper_danger';
}

export function formatSimClock(simHourOffset: number): string {
  // 0.0 = 07:00 AM
  const totalMinutes = Math.floor((7 * 60 + simHourOffset * 60) % (24 * 60));
  const h24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const mm = mins < 10 ? `0${mins}` : `${mins}`;
  return `${h12}:${mm} ${suffix}`;
}

export class GlucoseSimulation {
  public elapsedSec = 0;
  public glucose = 102;
  public glucoseVelocity = 0;
  public insulinLevel = 0.08;
  public glucagonLevel = 0.08;
  public glycogen = 52; // 0..100 %
  public stability = 100; // 0..100 %
  public score = 0;
  public timeInRangeSec = 0;
  public dangerDurationSec = 0;
  public outcome: 'none' | 'victory' | 'defeat' = 'none';
  public paused = false;

  public insulinValveOpen = false;
  public glucagonValveOpen = false;

  public history: GlucoseSample[] = [];
  private historyMaxSec = 24;
  private sampleAccum = 0;
  private lastEventId = 'baseline';

  // Callback hooks for audio/UI transitions
  public onEventChange?: (ev: DailyEvent) => void;
  public onOutcome?: (outcome: 'victory' | 'defeat') => void;

  constructor() {
    this.reset();
  }

  public reset(): void {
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
    this.outcome = 'none';
    this.paused = false;
    this.insulinValveOpen = false;
    this.glucagonValveOpen = false;
    this.lastEventId = 'baseline';
    this.sampleAccum = 0;
    this.history = [];

    // Seed 24 seconds of calm baseline wave history so oscilloscope starts populated
    const points = 120;
    for (let i = 0; i <= points; i++) {
      const t = -this.historyMaxSec + (i / points) * this.historyMaxSec;
      const g = 102 + Math.sin(t * 0.9) * 2.5;
      this.history.push({ timeSec: t, glucose: g, zone: classifyZone(g) });
    }
  }

  public getSimHourOffset(): number {
    return (this.elapsedSec / TOTAL_CYCLE_SEC) * 24;
  }

  public getActiveEvent(hourOffset = this.getSimHourOffset()): DailyEvent {
    for (const ev of DAILY_SCHEDULE) {
      if (hourOffset >= ev.startHour && hourOffset < ev.endHour) {
        return ev;
      }
    }
    return BASELINE_EVENT;
  }

  public getUpcomingEvent(hourOffset = this.getSimHourOffset()): { event: DailyEvent | null; inSec: number } {
    for (const ev of DAILY_SCHEDULE) {
      if (ev.startHour > hourOffset) {
        const hoursUntil = ev.startHour - hourOffset;
        return { event: ev, inSec: (hoursUntil / 24) * TOTAL_CYCLE_SEC };
      }
    }
    return { event: null, inSec: 0 };
  }

  public step(dt: number, isPlaying: boolean): void {
    if (dt <= 0) return;
    if (!isPlaying) {
      // Gentle idle oscilloscope oscillation on title screen
      this.elapsedSec += dt;
      const idleG = 104 + Math.sin(this.elapsedSec * 1.15) * 14 + Math.sin(this.elapsedSec * 0.43) * 6;
      this.glucose = idleG;
      this.glucoseVelocity = Math.cos(this.elapsedSec * 1.15) * 16;
      this.recordSample(dt);
      return;
    }

    if (this.paused || this.outcome !== 'none') return;

    // Sub-step for numerical smoothness
    const maxStep = 0.05;
    let remaining = dt;
    while (remaining > 0) {
      const h = Math.min(remaining, maxStep);
      this.stepPhysics(h);
      remaining -= h;
      if (this.outcome !== 'none') break;
    }
  }

  private stepPhysics(dt: number): void {
    this.elapsedSec += dt;
    const hourOffset = this.getSimHourOffset();
    const activeEvent = this.getActiveEvent(hourOffset);

    if (activeEvent.id !== this.lastEventId) {
      this.lastEventId = activeEvent.id;
      if (activeEvent.id !== 'baseline') {
        this.onEventChange?.(activeEvent);
      }
    }

    // 1. Hormone secretion & clearance (Feedback Delay / Momentum)
    // Smooth first-order lag: pressing valve ramps hormone up, releasing decays smoothly
    const insulinTarget = this.insulinValveOpen ? 1.0 : 0.0;
    const glucagonTarget = this.glucagonValveOpen ? 1.0 : 0.0;

    const riseRate = 1.65; // ~0.6s ramp up
    const decayRate = 0.58; // ~1.7s clearance tail for realistic momentum

    this.insulinLevel += (insulinTarget - this.insulinLevel) * (this.insulinValveOpen ? riseRate : decayRate) * dt;
    this.glucagonLevel += (glucagonTarget - this.glucagonLevel) * (this.glucagonValveOpen ? riseRate : decayRate) * dt;
    this.insulinLevel = Math.max(0, Math.min(1, this.insulinLevel));
    this.glucagonLevel = Math.max(0, Math.min(1, this.glucagonLevel));

    // 2. External event glucose flux + smooth bell-curve envelope inside event window
    let eventFlux = activeEvent.glucoseDeltaPerSec;
    if (activeEvent.id !== 'baseline') {
      const span = Math.max(0.01, activeEvent.endHour - activeEvent.startHour);
      const progress = (hourOffset - activeEvent.startHour) / span;
      // Smooth ramp-in (first 15%) and ramp-out (last 15%) so transitions feel organic
      let env = 1.0;
      if (progress < 0.15) env = progress / 0.15;
      else if (progress > 0.85) env = (1 - progress) / 0.15;
      eventFlux *= 0.35 + 0.65 * env;
    }

    // Erratic caffeine / adrenaline / heatwave physiological jitter
    const jitter =
      Math.sin(this.elapsedSec * activeEvent.noiseFreq * Math.PI * 2) * activeEvent.noiseAmp +
      Math.cos(this.elapsedSec * activeEvent.noiseFreq * 1.73 * Math.PI * 2) * (activeEvent.noiseAmp * 0.45);

    // 3. Insulin action: lowers blood glucose & stores Glycogen in liver/muscle
    // More effective when blood glucose is elevated
    const glucoseAvailability = Math.max(0.25, Math.min(1.4, (this.glucose - 45) / 75));
    const insulinDrop = this.insulinLevel * 22.5 * glucoseAvailability;

    // 4. Glucagon action: breaks down liver Glycogen -> releases glucose
    // Requires available glycogen store!
    const glycogenFactor = this.glycogen > 8 ? 1.0 : Math.max(0.05, this.glycogen / 8);
    const glucagonRise = this.glucagonLevel * 23.0 * glycogenFactor;

    // 5. Update Glycogen Reservoir
    // Insulin stores absorbed glucose as glycogen; Glucagon & intense exercise drain it
    const glycogenGain = insulinDrop * 0.55 * dt;
    const glycogenDrain = (glucagonRise * 0.52 + activeEvent.muscleDemand * 1.3) * dt;
    this.glycogen = Math.max(0, Math.min(100, this.glycogen + glycogenGain - glycogenDrain));

    // 6. Net glucose acceleration / velocity with subtle physiological damping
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

    // 7. Zone scoring & Patient Stability
    const zone = classifyZone(this.glucose);
    if (zone === 'optimal') {
      this.timeInRangeSec += dt;
      // Bonus points for staying right near the 105 mg/dL sweet spot
      const centerDist = Math.abs(this.glucose - 105) / 25;
      const rate = 120 - centerDist * 35;
      this.score += rate * dt;
      this.stability = Math.min(100, this.stability + 4.2 * dt);
      this.dangerDurationSec = Math.max(0, this.dangerDurationSec - dt * 1.5);
    } else if (zone === 'hypo_caution' || zone === 'hyper_caution') {
      this.score += 30 * dt;
      this.stability = Math.max(0, this.stability - 1.4 * dt);
      this.dangerDurationSec = Math.max(0, this.dangerDurationSec - dt * 0.5);
    } else {
      // Danger zone: Hypoglycemia (<70) or Hyperglycemia (>160)
      const severity =
        zone === 'hypo_danger'
          ? (CAUTION_LOW - this.glucose) / 30
          : (this.glucose - CAUTION_HIGH) / 60;
      const drain = 9.5 + Math.min(1.5, severity) * 14.0;
      this.stability = Math.max(0, this.stability - drain * dt);
      this.dangerDurationSec += dt;
    }

    this.recordSample(dt);

    // 8. Check Win / Loss conditions
    if (this.stability <= 0) {
      this.stability = 0;
      this.outcome = 'defeat';
      this.onOutcome?.('defeat');
    } else if (this.elapsedSec >= TOTAL_CYCLE_SEC) {
      this.elapsedSec = TOTAL_CYCLE_SEC;
      this.outcome = 'victory';
      this.onOutcome?.('victory');
    }
  }

  private recordSample(dt: number): void {
    this.sampleAccum += dt;
    if (this.sampleAccum >= 0.08) {
      this.sampleAccum = 0;
      this.history.push({
        timeSec: this.elapsedSec,
        glucose: this.glucose,
        zone: classifyZone(this.glucose),
      });
      const cutoff = this.elapsedSec - this.historyMaxSec;
      while (this.history.length > 2 && this.history[0].timeSec < cutoff) {
        this.history.shift();
      }
    }
  }

  public getSnapshot(): SimulationSnapshot {
    const hourOffset = this.getSimHourOffset();
    const activeEvent = this.getActiveEvent(hourOffset);
    const { event: upcomingEvent, inSec: upcomingInSec } = this.getUpcomingEvent(hourOffset);
    const zone = classifyZone(this.glucose);
    const lowGlycogenWarning = this.glycogen < 15;

    // Heart rate responds to exercise, adrenaline, and glycemic stress
    let bpm = 68 + activeEvent.muscleDemand * 48;
    if (activeEvent.kind === 'adrenaline' || activeEvent.kind === 'caffeine') bpm += 22;
    if (zone === 'hypo_caution' || zone === 'hyper_caution') bpm += 14;
    if (zone === 'hypo_danger' || zone === 'hyper_danger') bpm += 34;
    bpm = Math.round(Math.min(168, bpm));

    // Educational negative-feedback status banner
    let feedbackBanner = 'HOMEOSTASIS OPTIMAL — BLOOD GLUCOSE IN GREEN TARGET BAND';
    if (zone === 'hypo_danger') {
      feedbackBanner = lowGlycogenWarning
        ? 'CRITICAL HYPOGLYCEMIA — GLYCOGEN DEPLETED!'
        : 'HYPOGLYCEMIA ALERT — OPEN GLUCAGON VALVE TO RELEASE GLYCOGEN!';
    } else if (zone === 'hyper_danger') {
      feedbackBanner = 'HYPERGLYCEMIA ALERT — OPEN INSULIN VALVE TO STORE GLUCOSE!';
    } else if (this.insulinLevel > 0.25 && this.insulinLevel >= this.glucagonLevel) {
      feedbackBanner = 'INSULIN ACTIVE → LIVER & MUSCLE ABSORBING GLUCOSE INTO GLYCOGEN';
    } else if (this.glucagonLevel > 0.25) {
      feedbackBanner = lowGlycogenWarning
        ? 'LOW GLYCOGEN RESERVE — GLUCAGON OUTPUT REDUCED!'
        : 'GLUCAGON ACTIVE → LIVER BREAKING DOWN GLYCOGEN INTO BLOOD GLUCOSE';
    } else if (zone === 'hyper_caution') {
      feedbackBanner = 'GLUCOSE RISING — PREPARE INSULIN TO COUNTER SPIKE';
    } else if (zone === 'hypo_caution') {
      feedbackBanner = 'GLUCOSE DIPPING — PREPARE GLUCAGON TO STABILIZE';
    }

    const timeInRangePct =
      this.elapsedSec > 0.1 ? Math.min(100, Math.round((this.timeInRangeSec / this.elapsedSec) * 100)) : 100;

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
      paused: this.paused,
    };
  }
}
