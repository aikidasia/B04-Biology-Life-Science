import { PathwayMode, RaceZoneType, RoundConfig, SimulationState, UpgradeLevels } from './types';

export const ROUND_CONFIGS: RoundConfig[] = [
  {
    round: 1,
    name: 'STAGE 1: STARTING BLOCKS (1.5K)',
    distanceMeters: 1500,
    parSeconds: 38,
    baseDemand: 28,
    zones: [
      { startPct: 0.0, endPct: 0.25, type: 'cruise', label: 'AEROBIC CRUISE', demandMult: 0.9, o2SupplyMult: 1.0 },
      { startPct: 0.25, endPct: 0.48, type: 'sprint', label: 'SPRINT ZONE (HIGH DEMAND)', demandMult: 1.45, o2SupplyMult: 0.72 },
      { startPct: 0.48, endPct: 0.75, type: 'cruise', label: 'RECOVERY FLAT', demandMult: 0.85, o2SupplyMult: 1.05 },
      { startPct: 0.75, endPct: 1.0, type: 'kick', label: 'FINAL KICK!', demandMult: 1.6, o2SupplyMult: 0.65 },
    ],
  },
  {
    round: 2,
    name: 'STAGE 2: TEMPO HILLS (3.0K)',
    distanceMeters: 3000,
    parSeconds: 58,
    baseDemand: 34,
    zones: [
      { startPct: 0.0, endPct: 0.22, type: 'cruise', label: 'STEADY PACE', demandMult: 0.95, o2SupplyMult: 1.0 },
      { startPct: 0.22, endPct: 0.46, type: 'hill', label: 'O2 DEBT HILL CLIMB', demandMult: 1.55, o2SupplyMult: 0.56 },
      { startPct: 0.46, endPct: 0.68, type: 'cruise', label: 'DOWNHILL RECOVERY', demandMult: 0.85, o2SupplyMult: 1.05 },
      { startPct: 0.68, endPct: 0.85, type: 'sprint', label: 'BREAKAWAY SPRINT', demandMult: 1.62, o2SupplyMult: 0.64 },
      { startPct: 0.85, endPct: 1.0, type: 'kick', label: 'STADIUM FINISH KICK!', demandMult: 1.75, o2SupplyMult: 0.58 },
    ],
  },
  {
    round: 3,
    name: 'STAGE 3: 5K CHAMPIONSHIP (5.0K)',
    distanceMeters: 5000,
    parSeconds: 82,
    baseDemand: 40,
    zones: [
      { startPct: 0.0, endPct: 0.18, type: 'cruise', label: 'OPENING LAP', demandMult: 1.0, o2SupplyMult: 1.0 },
      { startPct: 0.18, endPct: 0.36, type: 'sprint', label: 'PACK SURGE', demandMult: 1.55, o2SupplyMult: 0.68 },
      { startPct: 0.36, endPct: 0.52, type: 'cruise', label: 'AEROBIC RHYTHM', demandMult: 0.9, o2SupplyMult: 1.05 },
      { startPct: 0.52, endPct: 0.72, type: 'hill', label: 'HEARTBREAK RIDGE (O2 DEBT)', demandMult: 1.7, o2SupplyMult: 0.5 },
      { startPct: 0.72, endPct: 0.84, type: 'cruise', label: 'BREATHER STRAIGHT', demandMult: 0.88, o2SupplyMult: 1.02 },
      { startPct: 0.84, endPct: 1.0, type: 'kick', label: '5K FINAL KICK!', demandMult: 1.9, o2SupplyMult: 0.52 },
    ],
  },
];

export const UPGRADE_COSTS = [110, 210, 340, 500];
export const MAX_UPGRADE_LEVEL = 4;

export interface SimStepEvents {
  overloadTriggered: boolean;
  surgeStarted: boolean;
  atpBurst: boolean;
  roundFinished: boolean;
  roundFailed: boolean;
  zoneChanged: string | null;
}

export function getUpgradeCost(level: number): number | null {
  if (level >= MAX_UPGRADE_LEVEL) return null;
  return UPGRADE_COSTS[level] ?? 500;
}

export function createInitialState(
  upgrades: UpgradeLevels,
  highScore = 0,
  best5kTime: number | null = null
): SimulationState {
  const cfg = ROUND_CONFIGS[0];
  return {
    screen: 'title',
    round: 1,
    roundName: cfg.name,
    distance: 0,
    targetDistance: cfg.distanceMeters,
    raceTime: 0,
    parTime: cfg.parSeconds,
    score: 0,
    atpCredits: 0,
    totalAtpGenerated: 0,
    pathway: 'aerobic',
    glucoseFlow: 0.72,
    oxygenFlow: 0.82,
    oxygenSupply: 95,
    pyruvateBuffer: 40,
    atpOutputRate: 36,
    atpDemandRate: cfg.baseDemand,
    stamina: 90,
    lacticAcid: 0,
    runnerSpeed: 42,
    stumbleTimer: 0,
    acidBoostTimer: 0,
    fatigueTimer: 0,
    overloadCount: 0,
    surgeActive: false,
    crowdExcitement: 0.2,
    currentZone: 'cruise',
    currentZoneLabel: cfg.zones[0].label,
    upgrades: { ...upgrades },
    highScore,
    best5kTime,
    statusBanner: '',
    statusBannerTimer: 0,
    lastResultWon: false,
  };
}

export function startRoundState(state: SimulationState, roundNum: number): void {
  const clamped = Math.max(1, Math.min(ROUND_CONFIGS.length, roundNum));
  const cfg = ROUND_CONFIGS[clamped - 1];
  state.screen = 'playing';
  state.round = clamped;
  state.roundName = cfg.name;
  state.distance = 0;
  state.targetDistance = cfg.distanceMeters;
  state.raceTime = 0;
  state.parTime = cfg.parSeconds;
  state.pathway = 'aerobic';
  state.glucoseFlow = 0.72;
  state.oxygenFlow = 0.82;
  state.oxygenSupply = 95;
  state.pyruvateBuffer = 45;
  state.stamina = 92;
  state.lacticAcid = 0;
  state.stumbleTimer = 0;
  state.acidBoostTimer = 0;
  state.fatigueTimer = 0;
  state.overloadCount = 0;
  state.surgeActive = false;
  state.crowdExcitement = 0.25;
  state.currentZone = cfg.zones[0].type;
  state.currentZoneLabel = cfg.zones[0].label;
  state.statusBanner = `ROUND ${clamped}: ${cfg.zones[0].label}`;
  state.statusBannerTimer = 2.4;
  state.lastResultWon = false;
}

export function triggerLacticOverload(state: SimulationState): void {
  const enzymeLvl = state.upgrades.enzyme;
  const recoveryFactor = Math.max(0.4, 1 - enzymeLvl * 0.16);

  state.overloadCount += 1;
  state.lacticAcid = 82; // Drops slightly as overload discharges, then continues clearing

  // ALL THREE PENALTY/RISK EFFECTS TRIGGERED SIMULTANEOUSLY:
  // 1. Sudden stumble costing precious seconds
  state.stumbleTimer = 1.45 * recoveryFactor;
  // 2. High-risk acid-boost speed surge (kicks in immediately out of stumble shock!)
  state.acidBoostTimer = 2.8;
  // 3. Temporary fatigue slow-down (lingering metabolic drag)
  state.fatigueTimer = 4.6 * recoveryFactor;

  state.surgeActive = true;
  state.crowdExcitement = 1.0;
  state.statusBanner = 'LACTIC OVERLOAD! STUMBLE + ACID-BOOST SURGE + FATIGUE!';
  state.statusBannerTimer = 3.2;
}

export function stepSimulation(state: SimulationState, rawDt: number): SimStepEvents {
  const events: SimStepEvents = {
    overloadTriggered: false,
    surgeStarted: false,
    atpBurst: false,
    roundFinished: false,
    roundFailed: false,
    zoneChanged: null,
  };

  if (state.screen !== 'playing') return events;
  const dt = Math.min(Math.max(rawDt, 0), 0.1);
  if (dt <= 0) return events;

  const cfg = ROUND_CONFIGS[Math.max(0, Math.min(ROUND_CONFIGS.length - 1, state.round - 1))];
  const progress = Math.min(1, state.distance / Math.max(1, state.targetDistance));

  // Determine current race zone
  let zone = cfg.zones[cfg.zones.length - 1];
  for (const z of cfg.zones) {
    if (progress >= z.startPct && progress < z.endPct) {
      zone = z;
      break;
    }
  }
  if (zone.label !== state.currentZoneLabel) {
    state.currentZone = zone.type;
    state.currentZoneLabel = zone.label;
    events.zoneChanged = zone.label;
    state.statusBanner = `${zone.label}`;
    state.statusBannerTimer = 2.2;
  }

  // Upgrade multipliers
  const mitoMult = 1 + state.upgrades.mitochondria * 0.25;
  const vascularMult = 1 + state.upgrades.vascular * 0.25;
  const enzymeClearMult = 1 + state.upgrades.enzyme * 0.35;

  // Decrement active timers
  if (state.statusBannerTimer > 0) {
    state.statusBannerTimer = Math.max(0, state.statusBannerTimer - dt);
  }
  if (state.stumbleTimer > 0) {
    state.stumbleTimer = Math.max(0, state.stumbleTimer - dt);
  }
  if (state.acidBoostTimer > 0) {
    state.acidBoostTimer = Math.max(0, state.acidBoostTimer - dt);
  }
  if (state.fatigueTimer > 0) {
    state.fatigueTimer = Math.max(0, state.fatigueTimer - dt);
  }

  // Oxygen supply dynamics: vascular valve + zone O2 availability + Vascular Upgrade
  const targetO2 = Math.min(
    100,
    state.oxygenFlow * 100 * zone.o2SupplyMult * (0.88 + vascularMult * 0.18)
  );
  const o2Rate = state.pathway === 'aerobic' ? 2.6 * vascularMult : 4.2 * vascularMult;
  state.oxygenSupply += (targetO2 - state.oxygenSupply) * Math.min(1, dt * o2Rate);

  // Glycolysis splits Glucose -> Pyruvate (+2 ATP baseline)
  const glycolysisRate = state.glucoseFlow * 30 * (state.pathway === 'anaerobic' ? 1.55 : 1.0);
  state.pyruvateBuffer = Math.max(
    0,
    Math.min(100, state.pyruvateBuffer + (glycolysisRate - 22) * dt)
  );

  // Metabolic ATP generation
  const fatiguePenalty = state.fatigueTimer > 0 ? 0.68 + state.upgrades.enzyme * 0.05 : 1.0;
  let atpRate = 0;

  if (state.pathway === 'aerobic') {
    // High-yield Aerobic Respiration (~36 ATP per glucose when O2 is plentiful!)
    const o2Factor = Math.min(1, state.oxygenSupply / 62);
    const substrateFactor = Math.min(1, state.glucoseFlow * 1.25);
    // ~36 ATP scaling
    atpRate = (6 + 52 * o2Factor * substrateFactor) * mitoMult * fatiguePenalty;

    // Lactic acid naturally clears in Aerobic mode when O2 is present
    const clearRate = (11 + 12 * o2Factor) * enzymeClearMult;
    state.lacticAcid = Math.max(0, state.lacticAcid - clearRate * dt);
  } else {
    // Anaerobic Lactic-Acid Fermentation (2 ATP rapid bursts without needing O2!)
    // Glycolysis runs at hyper-speed to sustain sprint bursts, producing immediate ATP + Lactic Acid
    const burstFactor = 0.55 + state.glucoseFlow * 0.85;
    atpRate = (38 + 34 * burstFactor) * (0.85 + mitoMult * 0.15) * (state.fatigueTimer > 0 ? 0.84 : 1.0);

    // Lactic acid builds rapidly during fermentation
    const buildupRate = (15 + state.glucoseFlow * 16) / (1 + state.upgrades.enzyme * 0.1);
    state.lacticAcid = Math.min(100, state.lacticAcid + buildupRate * dt);
  }

  // Trigger Lactic Acid Overload when hitting 100%
  if (state.lacticAcid >= 100 && state.stumbleTimer <= 0) {
    triggerLacticOverload(state);
    events.overloadTriggered = true;
  }

  state.atpOutputRate = atpRate;
  state.atpDemandRate = cfg.baseDemand * zone.demandMult;

  // Stamina tracks balance between ATP output and Runner demand
  const energyDelta = (state.atpOutputRate - state.atpDemandRate) * 0.55;
  state.stamina = Math.max(8, Math.min(100, state.stamina + energyDelta * dt));

  // Runner Speed (meters/sec)
  const basePace = state.targetDistance / state.parTime; // Par speed needed to beat clock
  const energyRatio = Math.min(1.42, Math.max(0.38, state.atpOutputRate / Math.max(12, state.atpDemandRate)));
  const staminaFactor = 0.58 + (state.stamina / 100) * 0.56;

  let speedMult = energyRatio * staminaFactor;

  // Apply the 3 overload effects to speed:
  if (state.stumbleTimer > 0) {
    // 1. Sudden stumble drops speed sharply for ~1.4s
    speedMult *= 0.28;
  } else if (state.acidBoostTimer > 0) {
    // 2. High-risk acid-boost speed surge rockets the runner forward!
    speedMult *= 1.48;
  } else if (state.fatigueTimer > 0) {
    // 3. Temporary fatigue slow-down drags speed until enzymes recover
    speedMult *= 0.72 + state.upgrades.enzyme * 0.04;
  }

  // Anaerobic sprint bonus in sprint/kick zones
  if (state.pathway === 'anaerobic' && (zone.type === 'sprint' || zone.type === 'kick') && state.stumbleTimer <= 0) {
    speedMult *= 1.14;
  }

  state.runnerSpeed = Math.max(10, basePace * speedMult);
  state.distance = Math.min(state.targetDistance, state.distance + state.runnerSpeed * dt);
  state.raceTime += dt;

  // Accumulate ATP Credits & Score
  const atpGain = state.atpOutputRate * dt * 0.32;
  state.totalAtpGenerated += atpGain;
  state.score += Math.round(state.runnerSpeed * dt * (state.surgeActive ? 1.8 : 1.0));

  // Surge & Stadium Crowd Excitement
  const wasSurging = state.surgeActive;
  const isHighOutputSurge =
    state.stumbleTimer <= 0 &&
    (state.acidBoostTimer > 0 ||
      (energyRatio > 1.12 && state.stamina > 55) ||
      (state.pathway === 'anaerobic' && (zone.type === 'sprint' || zone.type === 'kick')));

  state.surgeActive = isHighOutputSurge;
  if (state.surgeActive && !wasSurging) {
    events.surgeStarted = true;
  }
  if (energyRatio > 1.18 && Math.random() < dt * 1.4) {
    events.atpBurst = true;
  }

  const targetCrowd = state.surgeActive ? 1.0 : zone.type === 'kick' ? 0.75 : 0.22;
  state.crowdExcitement += (targetCrowd - state.crowdExcitement) * Math.min(1, dt * 3.5);

  // Check Round Finish or Time Expiry
  if (state.distance >= state.targetDistance) {
    const timeBonus = Math.max(0, Math.round((state.parTime - state.raceTime) * 18));
    const earnedCredits = Math.round(95 + state.round * 45 + timeBonus * 0.65);
    state.atpCredits += earnedCredits;
    state.score += 350 * state.round + timeBonus * 5;
    state.highScore = Math.max(state.highScore, state.score);
    state.lastResultWon = true;

    if (state.round >= ROUND_CONFIGS.length) {
      if (state.best5kTime === null || state.raceTime < state.best5kTime) {
        state.best5kTime = Math.round(state.raceTime * 10) / 10;
      }
      state.screen = 'victory';
    } else {
      state.screen = 'upgrade';
    }
    events.roundFinished = true;
  } else if (state.raceTime >= state.parTime + 18) {
    // Missed cutoff time by too much -> allow upgrades with consolation ATP or retry
    const consolation = Math.round(60 + progress * 70);
    state.atpCredits += consolation;
    state.highScore = Math.max(state.highScore, state.score);
    state.lastResultWon = false;
    state.screen = 'gameover';
    events.roundFailed = true;
  }

  return events;
}

export function purchaseUpgrade(
  state: SimulationState,
  key: keyof UpgradeLevels
): boolean {
  const current = state.upgrades[key];
  const cost = getUpgradeCost(current);
  if (cost === null || state.atpCredits < cost) return false;
  state.atpCredits -= cost;
  state.upgrades[key] = current + 1;
  return true;
}

export function setPathwayMode(state: SimulationState, mode: PathwayMode): boolean {
  if (state.pathway === mode) return false;
  state.pathway = mode;
  return true;
}
