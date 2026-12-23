import {
  DropletEntity,
  EmbolismBubble,
  PestEntity,
  SeasonConfig,
  SeasonId,
  SimEvent,
  SimState,
  SoilMineral,
} from './types';

export const SEASONS: Record<SeasonId, SeasonConfig> = {
  spring: {
    id: 'spring',
    name: 'Spring Thaw',
    subtitle: 'Mineral Flushes & Rising Sap',
    baseSun: 66,
    baseHeat: 38,
    soilRegen: 3.8,
    pestInterval: 9.5,
    mineralInterval: 4.5,
    tintHex: 0xd9f5d2,
    badgeColor: '#3f8f54',
  },
  summer: {
    id: 'summer',
    name: 'Summer Heatwave',
    subtitle: 'Close Stomata in Scorching Heat',
    baseSun: 90,
    baseHeat: 62,
    soilRegen: 1.7,
    pestInterval: 6.2,
    mineralInterval: 9.0,
    tintHex: 0xffe4b5,
    badgeColor: '#c96228',
  },
  autumn: {
    id: 'autumn',
    name: 'Autumn Frost',
    subtitle: 'Thick Sap & Final Push to 100m',
    baseSun: 54,
    baseHeat: 32,
    soilRegen: 2.3,
    pestInterval: 5.5,
    mineralInterval: 6.8,
    tintHex: 0xdfd8f8,
    badgeColor: '#6f599e',
  },
};

export class VascularSimulation {
  public state: SimState;
  private nextId = 1;
  private waterSpawnAccum = 0;
  private sugarSpawnAccum = 0;
  private pestSpawnTimer = 4.5;
  private mineralSpawnTimer = 2.0;
  private embolismBuildTimer = 0;
  private pulseCooldown = 0;
  private weatherCooldown = 6.0;
  private endlessMode = false;

  constructor(highScore = 0) {
    this.state = this.createInitialState(highScore);
    this.seedAmbientDroplets();
  }

  private createInitialState(highScore: number): SimState {
    return {
      screen: 'title',
      time: 0,
      score: 0,
      highScore,
      heightMeters: 12.0,
      targetMeters: 100.0,
      stomataOpen: true,
      hydration: 82,
      soilMoisture: 78,
      tension: 30,
      sugarReserve: 45,
      sunlight: 66,
      heat: 38,
      xylemFlow: 0.65,
      phloemFlow: 0.55,
      season: 'spring',
      seasonTimer: 0,
      weatherEvent: 'calm',
      weatherTimer: 0,
      weatherBanner: '',
      strainWarning: 0,
      rootLevel: 1,
      sugarsDelivered: 0,
      pestsBlocked: 0,
      mineralsAbsorbed: 0,
      embolismsCleared: 0,
      lives: 3,
      droplets: [],
      embolisms: [],
      pests: [],
      minerals: [],
      pulses: [],
    };
  }

  private seedAmbientDroplets(): void {
    this.state.droplets = [];
    for (let i = 0; i < 8; i++) {
      this.state.droplets.push({
        id: this.nextId++,
        kind: 'water',
        yNorm: i / 8,
        lane: (i % 3 - 1) * 0.45,
        speed: 0.24,
        size: 0.9 + (i % 2) * 0.15,
      });
    }
    for (let i = 0; i < 6; i++) {
      this.state.droplets.push({
        id: this.nextId++,
        kind: 'sugar',
        yNorm: (i + 0.4) / 6,
        lane: (i % 3 - 1) * 0.42,
        speed: 0.2,
        size: 0.92 + (i % 2) * 0.14,
      });
    }
  }

  public startNewRun(highScore?: number): void {
    const hs = highScore !== undefined ? Math.max(highScore, this.state.highScore) : this.state.highScore;
    this.state = this.createInitialState(hs);
    this.state.screen = 'playing';
    this.endlessMode = false;
    this.waterSpawnAccum = 0;
    this.sugarSpawnAccum = 0;
    this.pestSpawnTimer = 5.0;
    this.mineralSpawnTimer = 2.2;
    this.embolismBuildTimer = 0;
    this.pulseCooldown = 0;
    this.weatherCooldown = 6.5;
    this.seedAmbientDroplets();
    // Spawn one welcoming mineral crystal in the spring soil right away
    this.spawnSoilMineral();
  }

  public continueEndless(): void {
    this.endlessMode = true;
    this.state.screen = 'playing';
    this.state.targetMeters = Math.ceil(this.state.heightMeters / 50) * 50 + 50;
  }

  public toggleStomata(): SimEvent[] {
    if (this.state.screen !== 'playing') return [];
    this.state.stomataOpen = !this.state.stomataOpen;
    const events: SimEvent[] = [
      { type: 'guard_toggle', value: this.state.stomataOpen ? 1 : 0 },
    ];
    if (this.state.stomataOpen && this.state.soilMoisture > 20 && this.state.embolisms.length < 3) {
      this.spawnPulse('sapphire', 0.85);
      events.push({ type: 'pulse_wave', yNorm: 0 });
    }
    return events;
  }

  public tapMineral(mineralId: number): SimEvent[] {
    if (this.state.screen !== 'playing') return [];
    const idx = this.state.minerals.findIndex((m) => m.id === mineralId);
    if (idx === -1) return [];
    const m = this.state.minerals[idx];
    this.state.minerals.splice(idx, 1);

    this.state.soilMoisture = Math.min(100, this.state.soilMoisture + 14);
    this.state.mineralsAbsorbed += 1;
    this.state.score += 75;
    this.state.tension = Math.max(10, this.state.tension - 8);

    // Inject two supercharged mineral-water beads into the xylem
    for (let i = 0; i < 2; i++) {
      this.state.droplets.push({
        id: this.nextId++,
        kind: 'mineral_water',
        yNorm: 0.02 + i * 0.04,
        lane: (i === 0 ? -0.35 : 0.35),
        speed: 0.36,
        size: 1.15,
      });
    }
    this.spawnPulse('teal', 1.0);

    return [
      {
        type: 'mineral_absorbed',
        xNorm: m.xNorm,
        yNorm: m.yNorm,
        label: '+14% Soil & Mineral Boost!',
        value: 75,
      },
    ];
  }

  public tapNearestMineral(): SimEvent[] {
    if (this.state.minerals.length === 0) return [];
    return this.tapMineral(this.state.minerals[0].id);
  }

  public tapPest(pestId: number): SimEvent[] {
    if (this.state.screen !== 'playing') return [];
    const idx = this.state.pests.findIndex((p) => p.id === pestId);
    if (idx === -1) return [];
    const pest = this.state.pests[idx];
    pest.hp -= 1;

    if (pest.hp <= 0) {
      this.state.pests.splice(idx, 1);
      this.state.pestsBlocked += 1;
      const pts = pest.kind === 'beetle' ? 120 : 80;
      this.state.score += pts;
      return [
        {
          type: 'pest_blocked',
          yNorm: pest.yNorm,
          label: pest.kind === 'beetle' ? 'Beetle Blocked! +120' : 'Aphid Swatted! +80',
          value: pts,
        },
      ];
    } else {
      // Knock beetle back slightly
      pest.distance = Math.min(1.0, pest.distance + 0.25);
      return [
        {
          type: 'pest_hit',
          yNorm: pest.yNorm,
          label: 'Crack!',
        },
      ];
    }
  }

  public tapNearestPest(): SimEvent[] {
    if (this.state.pests.length === 0) return [];
    // Prioritize closest pest to phloem
    let best = this.state.pests[0];
    for (const p of this.state.pests) {
      if (p.distance < best.distance) best = p;
    }
    return this.tapPest(best.id);
  }

  public tapEmbolism(bubbleId: number): SimEvent[] {
    if (this.state.screen !== 'playing') return [];
    const idx = this.state.embolisms.findIndex((b) => b.id === bubbleId);
    if (idx === -1) return [];
    const b = this.state.embolisms[idx];
    // Easier to dissolve when guard cells are closed or tension is moderate
    const reduction = this.state.stomataOpen ? 0.42 : 0.72;
    b.severity -= reduction;
    if (b.severity <= 0.08) {
      this.state.embolisms.splice(idx, 1);
      this.state.embolismsCleared += 1;
      this.state.score += 100;
      this.spawnPulse('sapphire', 0.9);
      return [
        {
          type: 'embolism_cleared',
          yNorm: b.yNorm,
          label: 'Air Bubble Flushed! +100',
          value: 100,
        },
      ];
    }
    return [{ type: 'bubble_warn', yNorm: b.yNorm, label: 'Dissolving...' }];
  }

  public tapNearestEmbolism(): SimEvent[] {
    if (this.state.embolisms.length === 0) return [];
    return this.tapEmbolism(this.state.embolisms[0].id);
  }

  private spawnPulse(color: 'sapphire' | 'gold' | 'teal', strength: number): void {
    this.state.pulses.push({
      id: this.nextId++,
      yNorm: color === 'gold' ? 1.0 : 0.0,
      color,
      strength,
    });
  }

  private spawnSoilMineral(): void {
    if (this.state.minerals.length >= 3) return;
    this.state.minerals.push({
      id: this.nextId++,
      xNorm: (Math.random() * 1.6 - 0.8),
      yNorm: 0.2 + Math.random() * 0.6,
      ttl: 9.5,
      maxTtl: 9.5,
      pulsePhase: Math.random() * Math.PI * 2,
    });
  }

  private spawnPest(): void {
    if (this.state.pests.length >= 3) return;
    const isBeetle =
      this.state.season === 'spring'
        ? Math.random() < 0.35
        : Math.random() < 0.55;
    this.state.pests.push({
      id: this.nextId++,
      kind: isBeetle ? 'beetle' : 'aphid',
      yNorm: 0.22 + Math.random() * 0.56,
      distance: 1.0,
      hp: isBeetle ? 2 : 1,
      maxHp: isBeetle ? 2 : 1,
      chewTimer: 0,
      wobblePhase: Math.random() * Math.PI * 2,
    });
  }

  public step(dt: number): SimEvent[] {
    const clampedDt = Math.min(Math.max(dt, 0), 0.1);
    const events: SimEvent[] = [];
    const s = this.state;

    s.time += clampedDt;

    // On title/gameover/victory, animate gentle ambient sap flow only
    if (s.screen !== 'playing') {
      this.stepAmbient(clampedDt);
      return events;
    }

    // 1. Season progression by tree height
    const targetSeason: SeasonId =
      s.heightMeters < 35
        ? 'spring'
        : s.heightMeters < 70
          ? 'summer'
          : 'autumn';
    if (targetSeason !== s.season) {
      s.season = targetSeason;
      s.seasonTimer = 0;
      s.weatherEvent = 'calm';
      s.weatherTimer = 0;
      s.weatherBanner = `${SEASONS[targetSeason].name}: ${SEASONS[targetSeason].subtitle}`;
      this.weatherCooldown = 4.0;
      events.push({ type: 'season_change', label: SEASONS[targetSeason].name });
    }
    s.seasonTimer += clampedDt;

    const cfg = SEASONS[s.season];

    // 2. Dynamic Weather Events (Spring Mineral Flush, Summer Heatwave, Autumn Frost)
    if (s.weatherTimer > 0) {
      s.weatherTimer -= clampedDt;
      if (s.weatherTimer <= 0) {
        s.weatherEvent = 'calm';
        s.weatherBanner = '';
        this.weatherCooldown = s.season === 'summer' ? 6.5 : 7.5;
      }
    } else {
      this.weatherCooldown -= clampedDt;
      if (this.weatherCooldown <= 0) {
        if (s.season === 'spring') {
          s.weatherEvent = 'mineral_flush';
          s.weatherTimer = 8.5;
          s.weatherBanner = 'Spring Mineral Flush — Tap Crystals & Open Stomata!';
          this.spawnSoilMineral();
          this.spawnSoilMineral();
        } else if (s.season === 'summer') {
          s.weatherEvent = 'heatwave';
          s.weatherTimer = 7.5;
          s.weatherBanner = 'Afternoon Heatwave! Close Guard Cells to Prevent Embolisms';
        } else {
          // Autumn alternates between frost chills and crisp dry gusts
          if (Math.random() < 0.65) {
            s.weatherEvent = 'frost';
            s.weatherTimer = 7.5;
            s.weatherBanner = 'Autumn Frost Chill — Sap Thickens! Feed Roots Sugar';
          } else {
            s.weatherEvent = 'heatwave';
            s.weatherTimer = 6.0;
            s.weatherBanner = 'Dry Autumn Wind — Watch Xylem Tension!';
          }
        }
        events.push({ type: 'weather_alert', label: s.weatherBanner });
      }
    }

    // Target sunlight & heat
    const sunWave = Math.sin(s.time * 0.45) * 8;
    let targetSun = cfg.baseSun + sunWave;
    let targetHeat = cfg.baseHeat + Math.sin(s.time * 0.35 + 1.0) * 6;

    if (s.weatherEvent === 'heatwave') {
      targetSun = Math.min(100, targetSun + 16);
      targetHeat = Math.min(100, targetHeat + 36);
    } else if (s.weatherEvent === 'frost') {
      targetSun = Math.max(35, targetSun - 14);
      targetHeat = Math.max(12, targetHeat - 22);
    } else if (s.weatherEvent === 'mineral_flush') {
      targetSun = Math.min(92, targetSun + 10);
    }

    s.sunlight += (targetSun - s.sunlight) * Math.min(1, clampedDt * 2.2);
    s.heat += (targetHeat - s.heat) * Math.min(1, clampedDt * 2.0);

    // 3. Cohesion-Tension Xylem Physics
    const embolismPenalty = Math.max(0.15, 1.0 - s.embolisms.length * 0.3);
    const frostViscosity = s.weatherEvent === 'frost' ? 0.68 : 1.0;
    const rootBonus = 1.0 + (s.rootLevel - 1) * 0.14;

    if (s.stomataOpen) {
      // Transpiration pull driven by heat/sun
      const evapPull = (0.35 + (s.heat / 100) * 0.95);
      // Low soil moisture spikes negative tension sharply!
      const soilStress = Math.max(0, (55 - s.soilMoisture) / 55) * 34;
      const heatStress = Math.max(0, (s.heat - 58) / 42) * 44;
      const targetTension = Math.min(100, 28 + evapPull * 28 + soilStress + heatStress + s.embolisms.length * 10);
      s.tension += (targetTension - s.tension) * Math.min(1, clampedDt * 1.45);

      const soilSupply = Math.min(1, s.soilMoisture / 28);
      s.xylemFlow = Math.min(1.0, (0.35 + (s.tension / 100) * 0.65) * soilSupply * embolismPenalty * frostViscosity);

      // Soil moisture consumed by transpiration, offset by root absorption
      const soilDrain = (2.8 + (s.heat / 100) * 4.8) * clampedDt;
      const soilRefill = cfg.soilRegen * rootBonus * (s.weatherEvent === 'mineral_flush' ? 1.8 : 1.0) * clampedDt;
      s.soilMoisture = Math.max(0, Math.min(100, s.soilMoisture - soilDrain + soilRefill));

      // Canopy hydration gains from xylem flow, loses to heat evaporation
      const evapLoss = (2.1 + (s.heat / 100) * 5.4) * clampedDt;
      const waterDelivery = s.xylemFlow * 8.6 * clampedDt;
      s.hydration = Math.max(0, Math.min(100, s.hydration + waterDelivery - evapLoss));
    } else {
      // Guard cells closed: tension drops, soil moisture recovers, water conserved
      s.tension = Math.max(8, s.tension - 24 * clampedDt);
      s.xylemFlow = Math.max(0.04, s.xylemFlow - 1.6 * clampedDt);
      const soilRefill = (cfg.soilRegen * 1.55 * rootBonus) * clampedDt;
      s.soilMoisture = Math.min(100, s.soilMoisture + soilRefill);
      // Very slight gentle hydration drift when closed (minimal cuticular loss)
      const cuticularLoss = (0.65 + (s.heat / 100) * 0.8) * clampedDt;
      s.hydration = Math.max(0, s.hydration - cuticularLoss);
    }

    // 4. Bubble Strain Warning & Embolism Cavitation
    if (s.tension > 74) {
      s.strainWarning = Math.min(1, (s.tension - 74) / 22);
      if (s.strainWarning > 0.35 && Math.random() < clampedDt * 2.2) {
        events.push({ type: 'bubble_warn' });
      }
      if (s.tension > 87 && s.embolisms.length < 3) {
        this.embolismBuildTimer += clampedDt * ((s.tension - 84) / 10);
        if (this.embolismBuildTimer >= 1.85) {
          this.embolismBuildTimer = 0;
          const yNorm = 0.25 + Math.random() * 0.52;
          s.embolisms.push({
            id: this.nextId++,
            yNorm,
            severity: 0.85,
            phase: Math.random() * Math.PI * 2,
          });
          events.push({
            type: 'embolism_formed',
            yNorm,
            label: 'Embolism! Close Stomata & Tap Bubble',
          });
        }
      }
    } else {
      s.strainWarning = Math.max(0, s.strainWarning - clampedDt * 2.5);
      this.embolismBuildTimer = Math.max(0, this.embolismBuildTimer - clampedDt * 1.5);
    }

    // Natural embolism healing when guard cells are closed & tension is low
    for (let i = s.embolisms.length - 1; i >= 0; i--) {
      const b = s.embolisms[i];
      b.phase += clampedDt * 4.5;
      if (!s.stomataOpen && s.tension < 48) {
        b.severity -= clampedDt * 0.22;
        if (b.severity <= 0.08) {
          s.embolisms.splice(i, 1);
          s.embolismsCleared += 1;
          s.score += 60;
          events.push({ type: 'embolism_cleared', yNorm: b.yNorm, label: 'Bubble Dissolved!' });
        }
      }
    }

    // 5. Photosynthesis & Phloem Sugar Flow
    const latchedPests = s.pests.filter((p) => p.distance <= 0.05);
    const phloemBlock = Math.max(0.15, 1.0 - latchedPests.length * 0.42);
    const canPhotosynthesize = s.stomataOpen && s.hydration > 20;
    if (canPhotosynthesize) {
      const sugarRate = (s.sunlight / 100) * (0.45 + s.xylemFlow * 0.75) * 11.0;
      s.sugarReserve = Math.min(100, s.sugarReserve + sugarRate * clampedDt);
    } else {
      s.sugarReserve = Math.max(0, s.sugarReserve - 2.2 * clampedDt);
    }
    s.phloemFlow = Math.min(1.0, (0.25 + (s.sugarReserve / 100) * 0.75) * phloemBlock * frostViscosity);

    // 6. Trunk Pulse Waves when xylem pulls strongly
    this.pulseCooldown -= clampedDt;
    if (s.stomataOpen && s.xylemFlow > 0.62 && this.pulseCooldown <= 0) {
      this.pulseCooldown = 2.4;
      this.spawnPulse('sapphire', s.xylemFlow);
      events.push({ type: 'pulse_wave', yNorm: 0 });
    }
    for (let i = s.pulses.length - 1; i >= 0; i--) {
      const p = s.pulses[i];
      const dir = p.color === 'gold' ? -1 : 1;
      p.yNorm += dir * clampedDt * 0.68;
      if (p.yNorm > 1.08 || p.yNorm < -0.08) {
        s.pulses.splice(i, 1);
      }
    }

    // 7. Spawn & Move Xylem Water Beads & Phloem Sugar Drops
    this.waterSpawnAccum += clampedDt * (0.6 + s.xylemFlow * 3.4);
    if (this.waterSpawnAccum >= 1.0 && s.droplets.length < 36) {
      this.waterSpawnAccum = 0;
      s.droplets.push({
        id: this.nextId++,
        kind: 'water',
        yNorm: 0.0,
        lane: (Math.random() * 1.4 - 0.7),
        speed: 0.24 + s.xylemFlow * 0.22,
        size: 0.82 + Math.random() * 0.25,
      });
    }

    if (s.sugarReserve > 18) {
      this.sugarSpawnAccum += clampedDt * (0.38 + s.phloemFlow * 1.65);
      if (this.sugarSpawnAccum >= 1.0 && s.droplets.length < 36) {
        this.sugarSpawnAccum = 0;
        s.sugarReserve = Math.max(0, s.sugarReserve - 6.5);
        s.droplets.push({
          id: this.nextId++,
          kind: 'sugar',
          yNorm: 1.0,
          lane: (Math.random() * 1.3 - 0.65),
          speed: 0.2 + s.phloemFlow * 0.2,
          size: 0.88 + Math.random() * 0.22,
        });
      }
    }

    for (let i = s.droplets.length - 1; i >= 0; i--) {
      const d = s.droplets[i];
      if (d.kind === 'water' || d.kind === 'mineral_water') {
        const move = (0.05 + s.xylemFlow * 0.44) * (d.kind === 'mineral_water' ? 1.25 : 1.0);
        d.yNorm += move * clampedDt;
        if (d.yNorm >= 1.0) {
          if (d.kind === 'mineral_water') {
            s.hydration = Math.min(100, s.hydration + 5.5);
            s.sugarReserve = Math.min(100, s.sugarReserve + 12);
            s.heightMeters += 0.9;
            s.score += 50;
          }
          s.droplets.splice(i, 1);
        }
      } else {
        // Golden sugar drop descending phloem
        const move = (0.07 + s.phloemFlow * 0.36);
        d.yNorm -= move * clampedDt;

        // Check if a latched pest siphons this sugar drop!
        let siphoned = false;
        for (const p of latchedPests) {
          if (Math.abs(p.yNorm - d.yNorm) < 0.055) {
            siphoned = true;
            events.push({ type: 'pest_siphon', yNorm: d.yNorm });
            break;
          }
        }
        if (siphoned) {
          s.droplets.splice(i, 1);
          continue;
        }

        if (d.yNorm <= 0.0) {
          // Delivered to growing roots!
          s.droplets.splice(i, 1);
          s.sugarsDelivered += 1;
          s.soilMoisture = Math.min(100, s.soilMoisture + 4.5);
          const heightGain = 1.65;
          s.heightMeters += heightGain;
          s.score += 45;
          s.rootLevel = Math.min(5, 1 + Math.floor(s.sugarsDelivered / 7));
          this.spawnPulse('gold', 0.75);
          events.push({
            type: 'sugar_delivered',
            yNorm: 0,
            label: `+${heightGain.toFixed(1)}m Growth`,
            value: 45,
          });
        }
      }
    }

    // 8. Soil Minerals
    this.mineralSpawnTimer -= clampedDt * (s.weatherEvent === 'mineral_flush' ? 2.2 : 1.0);
    if (this.mineralSpawnTimer <= 0) {
      this.mineralSpawnTimer = cfg.mineralInterval;
      this.spawnSoilMineral();
    }
    for (let i = s.minerals.length - 1; i >= 0; i--) {
      const m = s.minerals[i];
      m.ttl -= clampedDt;
      m.pulsePhase += clampedDt * 3.8;
      if (m.ttl <= 0) {
        s.minerals.splice(i, 1);
      }
    }

    // 9. Invasive Phloem Pests
    this.pestSpawnTimer -= clampedDt;
    if (this.pestSpawnTimer <= 0) {
      this.pestSpawnTimer = cfg.pestInterval * (0.85 + Math.random() * 0.35);
      this.spawnPest();
    }
    for (const p of s.pests) {
      p.wobblePhase += clampedDt * 6.5;
      if (p.distance > 0) {
        const approachSpeed = p.kind === 'aphid' ? 0.24 : 0.16;
        p.distance = Math.max(0, p.distance - approachSpeed * clampedDt);
      } else {
        p.chewTimer += clampedDt;
      }
    }

    // 10. Lives indicator (vascular health tiers) & Win/Loss Checks
    s.lives = s.hydration > 60 ? 3 : s.hydration > 30 ? 2 : s.hydration > 0 ? 1 : 0;

    if (s.score > s.highScore) {
      s.highScore = s.score;
    }

    if (s.hydration <= 0.1) {
      s.hydration = 0;
      s.screen = 'gameover';
      events.push({ type: 'gameover', label: 'Canopy Wilted!' });
    } else if (!this.endlessMode && s.heightMeters >= s.targetMeters) {
      s.heightMeters = s.targetMeters;
      s.score += 500;
      if (s.score > s.highScore) s.highScore = s.score;
      s.screen = 'victory';
      events.push({ type: 'victory', label: '100m Giant Redwood!' });
    }

    return events;
  }

  private stepAmbient(dt: number): void {
    const s = this.state;
    for (const d of s.droplets) {
      if (d.kind === 'water' || d.kind === 'mineral_water') {
        d.yNorm += 0.18 * dt;
        if (d.yNorm > 1) d.yNorm -= 1;
      } else {
        d.yNorm -= 0.15 * dt;
        if (d.yNorm < 0) d.yNorm += 1;
      }
    }
  }
}
