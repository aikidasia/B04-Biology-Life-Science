import type {
  CampMilestone,
  Molecule,
  RedBloodCell,
  SimState,
  TrappedBubble,
  WeatherKind,
} from './types';

export const CAMPS: CampMilestone[] = [
  { name: 'Base Camp', shortName: 'BASE', altitude: 5364, ambientO2Factor: 1.0 },
  { name: 'Camp 1', shortName: 'C1', altitude: 6065, ambientO2Factor: 0.91 },
  { name: 'Camp 2', shortName: 'C2', altitude: 6400, ambientO2Factor: 0.84 },
  { name: 'Camp 3', shortName: 'C3', altitude: 7200, ambientO2Factor: 0.75 },
  { name: 'Summit', shortName: 'SUMMIT', altitude: 8848, ambientO2Factor: 0.64 },
];

export const START_ALTITUDE = CAMPS[0].altitude;
export const SUMMIT_ALTITUDE = CAMPS[CAMPS.length - 1].altitude;

export interface SimCallbacks {
  onBreathChange?: (inhaling: boolean) => void;
  onBubblePop?: (x: number, y: number, points: number) => void;
  onValveActivate?: () => void;
  onCampReached?: (camp: CampMilestone) => void;
  onWeatherStart?: (kind: WeatherKind, label: string) => void;
  onVictory?: () => void;
  onGameOver?: (reason: 'hypoxia' | 'hypercapnia') => void;
  onDangerPulse?: () => void;
  onRhythmBonus?: (streak: number) => void;
}

const WEATHER_LABELS: Record<WeatherKind, string> = {
  clear: 'CLEAR SKIES',
  thin_air: 'THIN AIR PRESSURE DROP',
  blizzard: 'BLINDING BLIZZARD',
  wind_gust: 'GALE WIND GUST',
  rockslide: 'RUMBLING ROCKSLIDE',
};

export class RespiratorySim {
  public state: SimState;
  private nextId = 1;
  private bubbleSpawnTimer = 4.5;
  private callbacks: SimCallbacks;

  constructor(callbacks: SimCallbacks = {}, highScore = 0) {
    this.callbacks = callbacks;
    this.state = this.createInitialState(highScore);
    this.seedEntities();
  }

  public setCallbacks(callbacks: SimCallbacks): void {
    this.callbacks = callbacks;
  }

  public createInitialState(highScore = 0): SimState {
    return {
      screen: 'title',
      time: 0,
      altitude: START_ALTITUDE,
      campIndex: 0,
      score: 0,
      highScore,

      diaphragmContracted: false,
      capillaryFlow: 0.85,
      optimalFlow: 0.85,
      valveActiveTimer: 0,
      valveCooldown: 0,

      lungVolume: 0.52,
      lungPressure: 0,
      airflow: 0,
      alveolarO2: 96,
      alveolarCO2: 36,
      spO2: 95,
      co2Toxicity: 14,
      membraneEfficiency: 1,
      rhythmStreak: 0,
      lastBreathPhase: 'exhale',
      breathPhasePeak: 0.52,
      breathPhaseTrough: 0.52,
      breathCycles: 0,

      climbRate: 0,
      bubblesPopped: 0,
      peakSpO2Avg: 95,
      spO2SampleSum: 95,
      spO2SampleCount: 1,
      lossReason: '',

      weather: 'clear',
      weatherLabel: WEATHER_LABELS.clear,
      weatherTimer: 0,
      weatherCooldown: 11,
      weatherIntensity: 0,
      pressureDisturbance: 0,

      molecules: [],
      rbcs: [],
      bubbles: [],
    };
  }

  public reset(startImmediately: boolean): void {
    const prevHigh = Math.max(this.state.highScore, Math.round(this.state.score));
    this.state = this.createInitialState(prevHigh);
    this.state.screen = startImmediately ? 'playing' : 'title';
    this.bubbleSpawnTimer = 4.2;
    this.seedEntities();
  }

  private seedEntities(): void {
    this.state.molecules = [];
    this.state.rbcs = [];
    this.state.bubbles = [];

    // 11 Red Blood Cells evenly spaced along the capillary loop
    const rbcCount = 11;
    for (let i = 0; i < rbcCount; i++) {
      const t = i / rbcCount;
      this.state.rbcs.push({
        id: this.nextId++,
        t,
        o2Load: t > 0.5 ? 0.85 : 0.25,
        co2Load: t > 0.5 ? 0.2 : 0.8,
        laneOffset: (i % 2 === 0 ? 1 : -1) * 0.22,
        rot: Math.random() * Math.PI * 2,
      });
    }

    // Seed crisp O2 (cyan) and CO2 (amber) molecules
    for (let i = 0; i < 34; i++) {
      this.state.molecules.push(this.spawnMolecule('o2', i < 24 ? 'alveolus' : 'capillary'));
    }
    for (let i = 0; i < 24; i++) {
      this.state.molecules.push(this.spawnMolecule('co2', i < 12 ? 'alveolus' : 'capillary'));
    }
  }

  private spawnMolecule(kind: 'o2' | 'co2', zone: Molecule['zone']): Molecule {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.random() * 0.65;
    return {
      id: this.nextId++,
      kind,
      zone,
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist * 0.72,
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.55,
      capT: Math.random(),
      diffT: 0,
      radius: kind === 'o2' ? 4.4 : 5.2,
      alpha: 0.92,
      life: 1,
    };
  }

  public setDiaphragm(contracted: boolean): void {
    if (this.state.screen !== 'playing') return;
    if (this.state.diaphragmContracted !== contracted) {
      this.state.diaphragmContracted = contracted;
      this.callbacks.onBreathChange?.(contracted);
    }
  }

  public adjustFlow(delta: number): void {
    if (this.state.screen !== 'playing') return;
    this.state.capillaryFlow = clamp(this.state.capillaryFlow + delta, 0.3, 1.5);
  }

  public setFlow(value: number): void {
    if (this.state.screen !== 'playing') return;
    this.state.capillaryFlow = clamp(value, 0.3, 1.5);
  }

  public triggerPressureValve(): boolean {
    const s = this.state;
    if (s.screen !== 'playing') return false;
    if (s.valveCooldown > 0 || s.valveActiveTimer > 0) return false;

    s.valveActiveTimer = 4.5;
    s.valveCooldown = 8.5;
    s.pressureDisturbance *= 0.15;
    s.alveolarCO2 = Math.max(26, s.alveolarCO2 - 9);
    s.co2Toxicity = Math.max(4, s.co2Toxicity - 6);
    s.score += 75;

    // Also clear 1 active foggy CO2 bubble if present
    const target = s.bubbles.find((b) => !b.popped);
    if (target) {
      target.popped = true;
      s.bubblesPopped += 1;
      this.callbacks.onBubblePop?.(target.nx, target.ny, 60);
      s.score += 60;
    }

    this.callbacks.onValveActivate?.();
    return true;
  }

  public popBubbleById(id: number): boolean {
    const s = this.state;
    if (s.screen !== 'playing') return false;
    const idx = s.bubbles.findIndex((b) => b.id === id && !b.popped);
    if (idx === -1) return false;
    const b = s.bubbles[idx];
    b.popped = true;
    s.bubblesPopped += 1;
    const pts = 90 + s.rhythmStreak * 15;
    s.score += pts;
    s.alveolarCO2 = Math.max(24, s.alveolarCO2 - 6.5);
    s.co2Toxicity = Math.max(4, s.co2Toxicity - 4.5);
    s.spO2 = Math.min(100, s.spO2 + 1.4);
    this.callbacks.onBubblePop?.(b.nx, b.ny, pts);
    return true;
  }

  public popNearestBubble(): boolean {
    const b = this.state.bubbles.find((item) => !item.popped);
    if (!b) return false;
    return this.popBubbleById(b.id);
  }

  public getAltitudeProgress(): number {
    return clamp(
      (this.state.altitude - START_ALTITUDE) / (SUMMIT_ALTITUDE - START_ALTITUDE),
      0,
      1,
    );
  }

  public getAmbientO2(): number {
    const prog = this.getAltitudeProgress();
    // Ambient O2 drops from 108 mmHg at Base Camp to ~70 mmHg near Summit
    let base = 108 - prog * 36;
    if (this.state.weather === 'thin_air') {
      const penalty = this.state.valveActiveTimer > 0 ? 4 : 17;
      base -= penalty * this.state.weatherIntensity;
    }
    return Math.max(48, base);
  }

  public step(dt: number): void {
    const clampedDt = Math.min(Math.max(dt, 0), 0.08);
    const s = this.state;
    s.time += clampedDt;

    if (s.screen === 'title') {
      // Gentle living breathing preview on title screen
      const wave = 0.5 + 0.32 * Math.sin(s.time * 1.45);
      const prevVol = s.lungVolume;
      s.lungVolume = wave;
      s.airflow = (wave - prevVol) / Math.max(clampedDt, 0.001);
      s.lungPressure = -s.airflow * 7.5;
      this.updateEntities(clampedDt, 0.5, 0.35);
      return;
    }

    if (s.screen !== 'playing') {
      this.updateEntities(clampedDt, 0.25, 0.15);
      return;
    }

    // 1. Update valve timers
    if (s.valveActiveTimer > 0) {
      s.valveActiveTimer = Math.max(0, s.valveActiveTimer - clampedDt);
    }
    if (s.valveCooldown > 0) {
      s.valveCooldown = Math.max(0, s.valveCooldown - clampedDt);
    }

    // 2. Dynamic Weather Events
    this.updateWeather(clampedDt);

    // 3. Diaphragm & Boyle's Law (Volume <-> Intrapulmonary Pressure)
    const targetVol = s.diaphragmContracted ? 0.98 : 0.22;
    const breathSpeed = s.diaphragmContracted ? 0.58 : 0.52;
    const prevVol = s.lungVolume;
    const volDelta = (targetVol - s.lungVolume) * Math.min(1, clampedDt * (2.6 * breathSpeed));
    // Add subtle pressure disturbance from wind/blizzard when valve isn't stabilizing
    const distScale = s.valveActiveTimer > 0 ? 0.15 : 1.0;
    const weatherVolJostle = s.pressureDisturbance * 0.008 * distScale * clampedDt;
    s.lungVolume = clamp(s.lungVolume + volDelta + weatherVolJostle, 0.18, 1.0);
    s.airflow = (s.lungVolume - prevVol) / Math.max(clampedDt, 0.001);

    // Intrapulmonary pressure (mmHg relative to ambient): negative during inhale, positive during exhale
    const rawPressure = -s.airflow * 10.5 + s.pressureDisturbance * distScale;
    s.lungPressure = lerp(s.lungPressure, clamp(rawPressure, -9.5, 9.5), clampedDt * 8);

    // Detect clean breathing rhythm cycles
    if (s.diaphragmContracted) {
      if (s.lastBreathPhase === 'exhale') {
        if (s.breathPhaseTrough < 0.42) {
          s.breathCycles += 1;
          s.rhythmStreak = Math.min(6, s.rhythmStreak + 1);
          s.score += 35 + s.rhythmStreak * 10;
          this.callbacks.onRhythmBonus?.(s.rhythmStreak);
        } else {
          s.rhythmStreak = Math.max(0, s.rhythmStreak - 1);
        }
        s.lastBreathPhase = 'inhale';
        s.breathPhasePeak = s.lungVolume;
      }
      s.breathPhasePeak = Math.max(s.breathPhasePeak, s.lungVolume);
    } else {
      if (s.lastBreathPhase === 'inhale') {
        if (s.breathPhasePeak > 0.74) {
          s.rhythmStreak = Math.min(6, s.rhythmStreak + 1);
          s.score += 35 + s.rhythmStreak * 10;
        } else {
          s.rhythmStreak = Math.max(0, s.rhythmStreak - 1);
        }
        s.lastBreathPhase = 'exhale';
        s.breathPhaseTrough = s.lungVolume;
      }
      s.breathPhaseTrough = Math.min(s.breathPhaseTrough, s.lungVolume);
    }

    // 4. Alveolar Gas Ventilation (Inhale brings fresh O2; Exhale vents CO2)
    const ambientO2 = this.getAmbientO2();
    const inhaleRate = Math.max(0, s.airflow);
    const exhaleRate = Math.max(0, -s.airflow);

    if (inhaleRate > 0.01) {
      // Fresh ambient air replenishes alveolar O2 and slightly dilutes alveolar CO2
      const pull = inhaleRate * 46 * clampedDt;
      s.alveolarO2 = clamp(s.alveolarO2 + (ambientO2 - s.alveolarO2) * Math.min(0.9, pull * 0.055), 35, 118);
      s.alveolarCO2 = clamp(s.alveolarCO2 - pull * 0.16, 22, 85);
    }
    if (exhaleRate > 0.01) {
      // Exhaling vents CO2 out through the bronchiole
      const vent = exhaleRate * 44 * clampedDt;
      s.alveolarCO2 = clamp(s.alveolarCO2 - vent * 0.62, 22, 85);
    }

    // 5. Trapped CO2 Bubbles (Foggy Air Pockets)
    s.bubbles = s.bubbles.filter((b) => !b.popped);
    for (const b of s.bubbles) {
      b.age += clampedDt;
      b.pulsePhase += clampedDt * 3.4;
      b.radius = lerp(b.radius, b.maxRadius, clampedDt * 3.5);
    }
    this.bubbleSpawnTimer -= clampedDt * (s.weather === 'blizzard' ? 1.55 : 1.0);
    if (this.bubbleSpawnTimer <= 0 && s.bubbles.length < 4) {
      const prog = this.getAltitudeProgress();
      this.spawnTrappedBubble();
      this.bubbleSpawnTimer = Math.max(3.2, 6.2 - prog * 2.2) + Math.random() * 1.8;
    }

    // Membrane efficiency reduced by trapped CO2 pockets
    s.membraneEfficiency = clamp(1.0 - s.bubbles.length * 0.14, 0.4, 1.0);

    // 6. Capillary Blood Flow & Partial-Pressure Gradient Diffusion
    const prog = this.getAltitudeProgress();
    const rockslideExertion = s.weather === 'rockslide' ? 0.22 * s.weatherIntensity : 0;
    s.optimalFlow = clamp(0.84 + prog * 0.22 + rockslideExertion, 0.75, 1.25);

    // Transit time efficiency (penalizes rushing blood too fast)
    const transitEfficiency =
      s.capillaryFlow <= 1.05
        ? 1.0
        : clamp(1.0 - (s.capillaryFlow - 1.05) * 0.75, 0.45, 1.0);
    // Delivery efficiency (penalizes flow too far from optimal)
    const flowDiff = Math.abs(s.capillaryFlow - s.optimalFlow);
    const flowBalance = clamp(1.0 - flowDiff * 0.85, 0.42, 1.0);

    // Partial pressure gradients across thin alveolar-capillary membrane
    const venousO2 = 40 + (s.spO2 - 40) * 0.42;
    const o2Gradient = Math.max(0, s.alveolarO2 - venousO2);
    const o2DiffusionRate = (o2Gradient / 52) * s.membraneEfficiency * transitEfficiency * flowBalance;

    const bloodCO2Pressure = 42 + s.co2Toxicity * 0.48;
    const co2Gradient = Math.max(0, bloodCO2Pressure - s.alveolarCO2);
    const co2DiffusionRate = (co2Gradient / 34) * s.membraneEfficiency * transitEfficiency * flowBalance;

    // Alveolar gas exchange back-reaction (blood pulls O2 from alveolus & dumps CO2 into alveolus)
    s.alveolarO2 = clamp(s.alveolarO2 - o2DiffusionRate * 8.2 * clampedDt, 34, 118);
    s.alveolarCO2 = clamp(s.alveolarCO2 + (4.2 + co2DiffusionRate * 5.8 + s.bubbles.length * 1.1) * clampedDt, 22, 85);

    // Metabolic demand increases with altitude and rockslides
    const o2Demand = 5.4 + prog * 2.2 + (s.weather === 'rockslide' ? 2.4 * s.weatherIntensity : 0);
    const co2Production = 4.6 + prog * 1.7 + (s.weather === 'rockslide' ? 2.1 * s.weatherIntensity : 0);

    // Update Blood SpO2 & CO2 Toxicity
    const netO2 = o2DiffusionRate * 11.4 - o2Demand;
    const netCO2 = co2Production - co2DiffusionRate * 8.6 + s.bubbles.length * 0.9;

    s.spO2 = clamp(s.spO2 + netO2 * clampedDt, 38, 100);
    s.co2Toxicity = clamp(s.co2Toxicity + netCO2 * clampedDt, 4, 100);

    // Danger alarm pulse
    if (s.spO2 < 64 || s.co2Toxicity > 76) {
      this.callbacks.onDangerPulse?.();
    }

    // Track average SpO2
    s.spO2SampleSum += s.spO2;
    s.spO2SampleCount += 1;
    s.peakSpO2Avg = s.spO2SampleSum / s.spO2SampleCount;

    // 7. Mountaineer Ascent Progress
    const healthFactor =
      clamp((s.spO2 - 58) / 36, 0, 1.15) * clamp((88 - s.co2Toxicity) / 68, 0.1, 1.1);
    const streakBonus = 1 + Math.min(s.rhythmStreak, 5) * 0.06;
    const weatherSlow = s.weather === 'blizzard' ? 0.82 : s.weather === 'wind_gust' ? 0.88 : 1.0;
    s.climbRate = 42 * healthFactor * streakBonus * weatherSlow;
    s.altitude = Math.min(SUMMIT_ALTITUDE, s.altitude + s.climbRate * clampedDt);
    s.score += s.climbRate * 0.65 * clampedDt;

    // Check Camp Milestones
    for (let i = s.campIndex + 1; i < CAMPS.length; i++) {
      if (s.altitude >= CAMPS[i].altitude) {
        s.campIndex = i;
        s.score += 300 * i;
        this.callbacks.onCampReached?.(CAMPS[i]);
      }
    }

    // 8. Win / Loss Checks
    if (s.altitude >= SUMMIT_ALTITUDE) {
      s.screen = 'victory';
      s.score += 1000 + Math.round(s.spO2 * 10);
      s.highScore = Math.max(s.highScore, Math.round(s.score));
      this.callbacks.onVictory?.();
    } else if (s.spO2 <= 40) {
      s.screen = 'gameover';
      s.lossReason = 'hypoxia';
      s.highScore = Math.max(s.highScore, Math.round(s.score));
      this.callbacks.onGameOver?.('hypoxia');
    } else if (s.co2Toxicity >= 100) {
      s.screen = 'gameover';
      s.lossReason = 'hypercapnia';
      s.highScore = Math.max(s.highScore, Math.round(s.score));
      this.callbacks.onGameOver?.('hypercapnia');
    }

    // 9. Update Visual Molecules & Red Blood Cells
    this.updateEntities(clampedDt, o2DiffusionRate, co2DiffusionRate);
  }

  private updateWeather(dt: number): void {
    const s = this.state;
    if (s.weather !== 'clear') {
      s.weatherTimer -= dt;
      s.weatherIntensity = lerp(s.weatherIntensity, 1, dt * 2.2);

      // Compute dynamic pressure disturbance
      if (s.weather === 'wind_gust') {
        s.pressureDisturbance = Math.sin(s.time * 5.2) * 4.5 + Math.cos(s.time * 2.7) * 2.2;
      } else if (s.weather === 'blizzard') {
        s.pressureDisturbance = Math.sin(s.time * 2.8) * 3.2;
      } else if (s.weather === 'thin_air') {
        s.pressureDisturbance = -2.8;
      } else if (s.weather === 'rockslide') {
        s.pressureDisturbance = Math.sin(s.time * 11.5) * 2.6;
      }

      if (s.weatherTimer <= 0) {
        s.weather = 'clear';
        s.weatherLabel = WEATHER_LABELS.clear;
        s.weatherCooldown = Math.max(7.5, 13 - this.getAltitudeProgress() * 4.5);
        s.pressureDisturbance = 0;
      }
    } else {
      s.weatherIntensity = lerp(s.weatherIntensity, 0, dt * 2.5);
      s.pressureDisturbance = lerp(s.pressureDisturbance, 0, dt * 4);
      if (s.altitude > START_ALTITUDE + 220) {
        s.weatherCooldown -= dt;
        if (s.weatherCooldown <= 0) {
          const pool: WeatherKind[] = ['thin_air', 'blizzard', 'wind_gust', 'rockslide'];
          const pick = pool[Math.floor(Math.random() * pool.length)];
          s.weather = pick;
          s.weatherLabel = WEATHER_LABELS[pick];
          s.weatherTimer = 10 + Math.random() * 4;
          this.callbacks.onWeatherStart?.(pick, s.weatherLabel);
        }
      }
    }
  }

  private spawnTrappedBubble(): void {
    const angle = Math.random() * Math.PI * 2;
    const dist = 0.14 + Math.random() * 0.34;
    this.state.bubbles.push({
      id: this.nextId++,
      nx: Math.cos(angle) * dist,
      ny: -0.05 + Math.sin(angle) * dist * 0.72,
      radius: 8,
      maxRadius: 24 + Math.random() * 7,
      age: 0,
      pulsePhase: Math.random() * Math.PI * 2,
      popped: false,
    });
  }

  private updateEntities(dt: number, o2Diff: number, co2Diff: number): void {
    const s = this.state;

    // Update Red Blood Cells moving through capillary
    const rbcSpeed = 0.14 * s.capillaryFlow;
    for (const rbc of s.rbcs) {
      rbc.t += rbcSpeed * dt;
      rbc.rot += (0.8 + s.capillaryFlow * 0.6) * dt;
      if (rbc.t >= 1) {
        rbc.t -= 1;
        // Entering from venous side: dark deoxygenated blood
        rbc.o2Load = 0.22;
        rbc.co2Load = 0.85;
      }
      // In exchange zone (t in 0.22..0.78), blood picks up O2 and releases CO2
      if (rbc.t > 0.22 && rbc.t < 0.78) {
        rbc.o2Load = clamp(rbc.o2Load + o2Diff * 1.15 * dt, 0.18, 1.0);
        rbc.co2Load = clamp(rbc.co2Load - co2Diff * 1.05 * dt, 0.1, 0.95);
      }
    }

    // Update O2 & CO2 molecule dots
    const gustX =
      s.weather === 'wind_gust' || s.weather === 'blizzard'
        ? Math.sin(s.time * 4.5) * 0.55 * s.weatherIntensity * (s.valveActiveTimer > 0 ? 0.2 : 1)
        : 0;

    for (const m of s.molecules) {
      if (m.zone === 'airway') {
        m.vy += (s.airflow > 0 ? 1.8 : -1.8) * dt;
        m.x = clamp(m.x + (m.vx + gustX * 0.4) * dt, -0.22, 0.22);
        m.y += m.vy * dt;
        if (m.y > -0.45) {
          m.zone = 'alveolus';
          m.vy = 0.35;
        } else if (m.y < -1.35) {
          // Exited airway; respawn appropriately
          if (m.kind === 'o2') {
            m.y = -1.25;
            m.vy = 0.4;
          } else {
            m.zone = 'capillary';
            m.capT = 0.05 + Math.random() * 0.2;
          }
        }
      } else if (m.zone === 'alveolus') {
        // Brownian thermal motion + airflow bias
        m.vx += ((Math.random() - 0.5) * 2.2 + gustX) * dt;
        m.vy += ((Math.random() - 0.5) * 2.2 + (s.airflow > 0.05 ? 0.45 : s.airflow < -0.05 ? -0.75 : 0)) * dt;
        m.vx *= 0.96;
        m.vy *= 0.96;
        m.x += m.vx * dt;
        m.y += m.vy * dt;

        // Keep inside alveolar lumen ellipse
        const r2 = (m.x / 0.72) ** 2 + (m.y / 0.62) ** 2;
        if (r2 > 1) {
          // Top opening -> airway on exhale for CO2
          if (m.y < -0.42 && Math.abs(m.x) < 0.25 && s.airflow < -0.04) {
            m.zone = 'airway';
            m.vy = -0.9;
          } else if (m.kind === 'o2' && m.y > 0.36 && o2Diff > 0.25 && Math.random() < o2Diff * 0.45) {
            // Diffuse O2 across thin lower membrane into capillary!
            m.zone = 'membrane';
            m.diffT = 0;
          } else {
            const scale = 1 / Math.sqrt(r2);
            m.x *= scale * 0.96;
            m.y *= scale * 0.96;
            m.vx *= -0.6;
            m.vy *= -0.6;
          }
        }
      } else if (m.zone === 'membrane') {
        m.diffT += dt * (m.kind === 'o2' ? 1.5 + o2Diff : 1.4 + co2Diff);
        if (m.diffT >= 1) {
          if (m.kind === 'o2') {
            m.zone = 'capillary';
            m.capT = 0.45 + Math.random() * 0.25;
          } else {
            m.zone = 'alveolus';
            m.x = (Math.random() - 0.5) * 0.8;
            m.y = 0.38;
            m.vy = -0.45;
          }
        }
      } else if (m.zone === 'capillary') {
        m.capT += rbcSpeed * dt;
        if (m.kind === 'co2' && m.capT > 0.28 && m.capT < 0.68 && co2Diff > 0.2 && Math.random() < co2Diff * 0.08) {
          // CO2 diffuses upward from capillary across membrane into alveolus!
          m.zone = 'membrane';
          m.diffT = 0;
          m.x = (m.capT - 0.5) * 1.1;
        }
        if (m.capT >= 1) {
          if (m.kind === 'o2') {
            // Delivered to body! Respawn fresh O2 in airway/alveolus
            m.zone = 'airway';
            m.x = (Math.random() - 0.5) * 0.2;
            m.y = -1.2;
            m.vy = 0.45;
          } else {
            m.capT -= 1;
          }
        }
      }
    }
  }
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}
