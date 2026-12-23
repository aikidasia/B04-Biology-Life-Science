import {
  CANOPY_STAGES,
  DAY_CYCLE_SECONDS,
  MAX_CANOPY_STAGE,
  PHOTON_BOOST_COOLDOWN,
  SHIELD_IMMUNITY_SECONDS,
  SHIELD_MIN_CHARGE,
  UPGRADE_CONFIGS,
  WATER_PUMP_COOLDOWN,
  WEATHER_META,
  getUpgradeCost,
} from './config';
import {
  FactorySnapshot,
  ScreenState,
  SimEvent,
  StomataState,
  TimePhase,
  UpgradeId,
  UpgradeState,
  WeatherType,
} from './types';

export type SimListener = (event: SimEvent) => void;

const WEATHER_SEQUENCE: WeatherType[] = [
  'clouds',
  'drought',
  'acid_rain',
  'pollen_storm',
  'drought',
  'acid_rain',
];

export class ChloroplastSim {
  public screen: ScreenState = 'title';
  public water = 78;
  public maxWater = 100;
  public co2 = 55;
  public maxCo2 = 100;
  public energy = 45; // ATP + NADPH
  public maxEnergy = 100;
  public glucose = 0;
  public totalGlucose = 0;
  public o2Produced = 0;
  public vitality = 100;
  public shieldCharge = 30;
  public shieldActiveTimer = 0;

  public stomata: StomataState = 'half';
  public canopyStage = 1;
  public upgrades: UpgradeState = { enzyme: 1, stomata: 1, granum: 1 };

  public elapsed = 0;
  public dayNumber = 1;
  public dayProgress = 0.08;
  public sunlight = 0.72;
  public timePhase: TimePhase = 'Morning';

  public weather: WeatherType = 'clear';
  public weatherTimer = 0;
  public upcomingWeather: WeatherType | null = null;
  public upcomingIn = 14;
  private weatherSeqIndex = 0;
  private warnedUpcoming = false;

  public glucoseRate = 0;
  public photonCooldown = 0;
  public waterCooldown = 0;
  public endReason = '';
  public paused = false;

  private glucoseAccum = 0;
  private o2Accum = 0;
  private shuttleAccum = 0;
  private dehydrateTimer = 0;
  private starveTimer = 0;
  private listeners: Set<SimListener> = new Set();

  public onEvent(listener: SimListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(ev: SimEvent): void {
    for (const l of this.listeners) {
      l(ev);
    }
  }

  public start(): void {
    this.reset(true);
  }

  public restart(): void {
    this.reset(true);
  }

  public reset(playImmediately: boolean): void {
    this.screen = playImmediately ? 'playing' : 'title';
    this.water = 78;
    this.maxWater = 100;
    this.co2 = 55;
    this.maxCo2 = 100;
    this.energy = 45;
    this.maxEnergy = 100;
    this.glucose = 0;
    this.totalGlucose = 0;
    this.o2Produced = 0;
    this.vitality = 100;
    this.shieldCharge = 35;
    this.shieldActiveTimer = 0;

    this.stomata = 'half';
    this.canopyStage = 1;
    this.upgrades = { enzyme: 1, stomata: 1, granum: 1 };

    this.elapsed = 0;
    this.dayNumber = 1;
    this.dayProgress = 0.08;
    this.sunlight = 0.72;
    this.timePhase = 'Morning';

    this.weather = 'clear';
    this.weatherTimer = 0;
    this.upcomingWeather = 'clouds';
    this.upcomingIn = 13;
    this.weatherSeqIndex = 0;
    this.warnedUpcoming = false;

    this.glucoseRate = 0;
    this.photonCooldown = 0;
    this.waterCooldown = 0;
    this.endReason = '';
    this.paused = false;

    this.glucoseAccum = 0;
    this.o2Accum = 0;
    this.shuttleAccum = 0;
    this.dehydrateTimer = 0;
    this.starveTimer = 0;
  }

  public get activeGrana(): number {
    return CANOPY_STAGES[this.canopyStage - 1]?.granaUnlocked ?? 1;
  }

  public setStomata(state: StomataState): void {
    if (this.stomata === state) return;
    this.stomata = state;
    this.emit({ type: 'stomata_change' });
  }

  public cycleStomata(): void {
    const order: StomataState[] = ['closed', 'half', 'open'];
    const next = order[(order.indexOf(this.stomata) + 1) % order.length];
    this.setStomata(next);
  }

  public triggerPhotonBoost(): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    if (this.photonCooldown > 0 || this.water < 2) return false;
    this.photonCooldown = PHOTON_BOOST_COOLDOWN;
    const boost = 11 + this.activeGrana * 3 + (this.upgrades.granum - 1) * 3;
    this.water = Math.max(0, this.water - 1.8);
    const overflow = Math.max(0, this.energy + boost - this.maxEnergy);
    this.energy = Math.min(this.maxEnergy, this.energy + boost);
    this.shieldCharge = Math.min(100, this.shieldCharge + overflow * 0.9 + 5);
    this.o2Produced += 3;
    this.emit({ type: 'photon_boost', amount: Math.round(boost) });
    this.emit({ type: 'o2_bubble', amount: 3 });
    return true;
  }

  public triggerRootPump(): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    if (this.waterCooldown > 0) return false;
    this.waterCooldown = WATER_PUMP_COOLDOWN;
    const gain = 14 + (this.canopyStage - 1) * 1.5;
    this.water = Math.min(this.maxWater, this.water + gain);
    this.emit({ type: 'root_pump', amount: Math.round(gain) });
    return true;
  }

  public triggerRadiantShield(): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    if (this.shieldCharge < SHIELD_MIN_CHARGE) return false;
    const spend = this.shieldCharge >= 95 ? 70 : SHIELD_MIN_CHARGE;
    this.shieldCharge = Math.max(0, this.shieldCharge - spend);
    this.shieldActiveTimer = SHIELD_IMMUNITY_SECONDS;

    // Deflect active hazard storms immediately!
    let bonus = 0;
    if (this.weather === 'acid_rain' || this.weather === 'pollen_storm') {
      this.weather = 'clear';
      this.weatherTimer = 0;
      bonus = 10 + this.canopyStage * 2;
      this.glucose += bonus;
      this.totalGlucose += bonus;
      this.vitality = Math.min(100, this.vitality + 8);
    }
    this.emit({ type: 'shield_burst', amount: bonus });
    return true;
  }

  public buyUpgrade(id: UpgradeId): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    const cfg = UPGRADE_CONFIGS[id];
    const current = this.upgrades[id];
    if (current >= cfg.maxLevel) return false;
    const cost = getUpgradeCost(id, current);
    if (this.glucose < cost) return false;

    this.glucose -= cost;
    this.upgrades[id] = current + 1;
    if (id === 'granum') {
      this.maxEnergy = 100 + (this.upgrades.granum - 1) * 20;
    }
    this.emit({ type: 'upgrade_bought', amount: this.upgrades[id] });
    return true;
  }

  public expandCanopy(): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    if (this.canopyStage >= MAX_CANOPY_STAGE) return false;
    const stageCfg = CANOPY_STAGES[this.canopyStage - 1];
    if (this.glucose < stageCfg.expandCost) return false;

    this.glucose -= stageCfg.expandCost;
    this.canopyStage += 1;
    this.vitality = Math.min(100, this.vitality + 18);
    this.water = Math.min(this.maxWater, this.water + 15);
    this.emit({ type: 'canopy_expand', stage: this.canopyStage });

    if (this.canopyStage >= MAX_CANOPY_STAGE) {
      this.screen = 'victory';
      this.endReason = 'Full Rainforest Canopy Bloom achieved!';
      this.emit({ type: 'victory', stage: this.canopyStage });
    }
    return true;
  }

  public setWeather(weather: WeatherType, duration = 14): void {
    this.weather = weather;
    this.weatherTimer = weather === 'clear' ? 0 : duration;
    this.warnedUpcoming = false;
    this.emit({ type: 'weather_start', weather });
  }

  public step(rawDt: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    const dt = Math.min(Math.max(rawDt, 0), 0.1);
    this.elapsed += dt;

    // Cooldowns & active timers
    this.photonCooldown = Math.max(0, this.photonCooldown - dt);
    this.waterCooldown = Math.max(0, this.waterCooldown - dt);
    this.shieldActiveTimer = Math.max(0, this.shieldActiveTimer - dt);

    // Day/time cycle
    this.dayProgress += dt / DAY_CYCLE_SECONDS;
    if (this.dayProgress >= 1) {
      this.dayProgress -= 1;
      this.dayNumber += 1;
    }

    // Diurnal sunlight curve: cloudy morning -> bright midday/afternoon -> softer dusk
    const solarCurve = 0.42 + 0.58 * Math.sin(this.dayProgress * Math.PI);
    if (this.dayProgress < 0.25) this.timePhase = 'Morning';
    else if (this.dayProgress < 0.58) this.timePhase = 'Midday';
    else if (this.dayProgress < 0.82) this.timePhase = 'Afternoon';
    else this.timePhase = 'Dusk';

    // Weather scheduler
    if (this.weather !== 'clear') {
      this.weatherTimer -= dt;
      if (this.weatherTimer <= 0) {
        this.weather = 'clear';
        this.weatherTimer = 0;
        this.upcomingWeather =
          WEATHER_SEQUENCE[this.weatherSeqIndex % WEATHER_SEQUENCE.length];
        this.weatherSeqIndex += 1;
        this.upcomingIn = 11 + Math.max(0, 4 - this.canopyStage);
        this.warnedUpcoming = false;
      }
    } else if (this.upcomingWeather) {
      this.upcomingIn -= dt;
      if (this.upcomingIn <= 4.0 && !this.warnedUpcoming) {
        this.warnedUpcoming = true;
        this.emit({ type: 'weather_warn', weather: this.upcomingWeather });
      }
      if (this.upcomingIn <= 0) {
        const nextW = this.upcomingWeather;
        this.upcomingWeather = null;
        this.setWeather(nextW, nextW === 'drought' ? 12 : 13);
      }
    }

    const wMeta = WEATHER_META[this.weather];
    const shielded = this.shieldActiveTimer > 0;
    const effectiveCo2Mult = shielded ? 1.0 : wMeta.co2Mult;
    const effectiveLight = Math.max(0.18, Math.min(1.0, solarCurve * wMeta.lightMult));
    this.sunlight = effectiveLight;

    // 1. Water (H2O) Balance: Root uptake vs Stomata transpiration & photolysis
    const rootUptake = 4.2 + (this.canopyStage - 1) * 0.45;
    const stomaFactor =
      this.stomata === 'closed' ? 0.08 : this.stomata === 'half' ? 0.52 : 1.0;
    const sealReduction = 1 - (this.upgrades.stomata - 1) * 0.14;
    const middayHeatMult = this.timePhase === 'Midday' ? 1.25 : 1.0;
    const transpiration =
      stomaFactor *
      6.4 *
      wMeta.transpirationMult *
      middayHeatMult *
      Math.max(0.38, sealReduction);

    // 2. Stage 1: Light-Dependent Reactions (Thylakoid Grana)
    const granumPower =
      this.activeGrana * (1 + (this.upgrades.granum - 1) * 0.28);
    const hasWater = this.water > 0.5;
    const photolysisWaterUse = hasWater ? effectiveLight * granumPower * 0.85 : 0;
    const energyGenerated = hasWater ? effectiveLight * granumPower * 7.8 : 0;

    this.water = Math.max(
      0,
      Math.min(this.maxWater, this.water + (rootUptake - transpiration - photolysisWaterUse) * dt)
    );

    // Charge ATP/NADPH and overflow into Radiant Shield
    const prevEnergy = this.energy;
    const newEnergy = prevEnergy + energyGenerated * dt;
    if (newEnergy > this.maxEnergy) {
      const overflow = newEnergy - this.maxEnergy;
      this.shieldCharge = Math.min(100, this.shieldCharge + overflow * 1.35);
      this.energy = this.maxEnergy;
    } else {
      this.energy = newEnergy;
      if (this.energy > this.maxEnergy * 0.72) {
        this.shieldCharge = Math.min(100, this.shieldCharge + effectiveLight * 2.4 * dt);
      }
    }

    // O2 oxygen release proportional to light-dependent water splitting
    if (energyGenerated > 0.5) {
      this.o2Accum += energyGenerated * 0.24 * dt;
      if (this.o2Accum >= 1) {
        const whole = Math.floor(this.o2Accum);
        this.o2Accum -= whole;
        this.o2Produced += whole;
        this.emit({ type: 'o2_bubble', amount: whole });
      }
    }

    // 3. CO2 Intake through Stomata
    const co2Inflow =
      (this.stomata === 'closed' ? 0 : this.stomata === 'half' ? 6.2 : 12.6) *
      effectiveCo2Mult;
    this.co2 = Math.min(this.maxCo2, this.co2 + co2Inflow * dt);

    // 4. Stage 2: Calvin Cycle (Stroma) — fixes CO2 using ATP/NADPH into Glucose
    const enzymeMult = 1 + (this.upgrades.enzyme - 1) * 0.34;
    const calvinCapacity = (4.6 + (this.canopyStage - 1) * 1.1) * enzymeMult;
    const canFix = this.energy > 3 && this.co2 > 2;
    let glucoseProducedRate = 0;

    if (canFix) {
      const rateScale = Math.min(1, this.energy / 14, this.co2 / 14);
      const fixRate = calvinCapacity * rateScale;
      const energyUse = fixRate * 1.32;
      const co2Use = fixRate * 1.18;
      this.energy = Math.max(0, this.energy - energyUse * dt);
      this.co2 = Math.max(0, this.co2 - co2Use * dt);

      glucoseProducedRate = fixRate * 0.68;
      this.glucose += glucoseProducedRate * dt;
      this.totalGlucose += glucoseProducedRate * dt;

      this.glucoseAccum += glucoseProducedRate * dt;
      if (this.glucoseAccum >= 2.5) {
        this.glucoseAccum -= 2.5;
        this.emit({ type: 'glucose_made', amount: 1 });
      }

      this.shuttleAccum += fixRate * dt;
      if (this.shuttleAccum >= 3.2) {
        this.shuttleAccum -= 3.2;
        this.emit({ type: 'shuttle_launch' });
      }
    }

    this.glucoseRate = glucoseProducedRate;

    // 5. Tree Vitality, Hazards & Loss Checks
    let vitalityDelta = 0;

    // Dehydration check
    if (this.water <= 1.0) {
      this.dehydrateTimer += dt;
      vitalityDelta -= 5.5 + Math.min(4, this.dehydrateTimer * 0.5);
    } else {
      this.dehydrateTimer = Math.max(0, this.dehydrateTimer - dt * 2);
    }

    // Hazard damage (Acid Rain / Pollen Storm when not shielded)
    if (!shielded && wMeta.hazardDamage > 0) {
      vitalityDelta -= wMeta.hazardDamage;
    }

    // Metabolic starvation check (stalled Calvin Cycle + zero glucose reserve)
    if (glucoseProducedRate < 0.25 && this.glucose < 1) {
      this.starveTimer += dt;
      if (this.starveTimer > 3.5) {
        vitalityDelta -= 3.2;
      }
    } else {
      this.starveTimer = Math.max(0, this.starveTimer - dt * 2);
    }

    // Healthy recovery when actively photosynthesizing with adequate water
    if (vitalityDelta >= 0 && glucoseProducedRate > 1.2 && this.water > 22) {
      vitalityDelta += 1.6;
    }

    this.vitality = Math.max(0, Math.min(100, this.vitality + vitalityDelta * dt));

    if (this.vitality <= 0) {
      this.screen = 'gameover';
      if (this.water <= 2) {
        this.endReason = 'Dehydration — Close Stomata during Midday Drought to conserve H₂O!';
      } else if (this.weather === 'acid_rain') {
        this.endReason = 'Acid Rain Damage — Fire Radiant Shield (F) to deflect acid squalls!';
      } else {
        this.endReason = 'Metabolic Collapse — Keep CO₂ and ATP/NADPH flowing to the Calvin Cycle!';
      }
      this.emit({ type: 'gameover', reason: this.endReason });
    }
  }

  public getSnapshot(): FactorySnapshot {
    return {
      screen: this.screen,
      score: Math.floor(this.totalGlucose * 10 + this.o2Produced * 2 + (this.canopyStage - 1) * 250),
      lives: Math.ceil(this.vitality / 34),
      water: this.water,
      maxWater: this.maxWater,
      co2: this.co2,
      maxCo2: this.maxCo2,
      energy: this.energy,
      maxEnergy: this.maxEnergy,
      glucose: this.glucose,
      totalGlucose: this.totalGlucose,
      o2Produced: this.o2Produced,
      vitality: this.vitality,
      shieldCharge: this.shieldCharge,
      shieldActiveTimer: this.shieldActiveTimer,
      stomata: this.stomata,
      canopyStage: this.canopyStage,
      maxCanopyStage: MAX_CANOPY_STAGE,
      activeGrana: this.activeGrana,
      upgrades: { ...this.upgrades },
      sunlight: this.sunlight,
      dayNumber: this.dayNumber,
      dayProgress: this.dayProgress,
      timePhase: this.timePhase,
      weather: this.weather,
      weatherTimer: this.weatherTimer,
      upcomingWeather: this.upcomingWeather,
      upcomingIn: this.upcomingIn,
      glucoseRate: this.glucoseRate,
      photonCooldown: this.photonCooldown,
      waterCooldown: this.waterCooldown,
      endReason: this.endReason,
      elapsed: this.elapsed,
      player: {
        stomata: this.stomata,
        canopyStage: this.canopyStage,
        vitality: Math.round(this.vitality),
      },
    };
  }
}
