import { MUTATION_NAMES } from './levels';
import {
  DisruptionDef,
  EnergyLink,
  SpeciesCardDef,
  SpeciesRuntime,
  StageDef,
  TrophicRole,
  UpgradeState,
} from './types';

export interface LinkValidationResult {
  valid: boolean;
  reason: string;
}

export interface SimEvent {
  type: 'disruption_start' | 'disruption_end' | 'mutation' | 'warning' | 'victory' | 'collapse';
  title: string;
  detail: string;
  speciesId?: string;
}

export interface StageResult {
  won: boolean;
  stars: number;
  avgStability: number;
  scienceEarned: number;
  mutationsCount: number;
  reason: string;
}

export function validateLink(
  from: SpeciesCardDef,
  to: SpeciesCardDef,
  existingLinks: EnergyLink[]
): LinkValidationResult {
  if (from.id === to.id) {
    return { valid: false, reason: 'Cannot connect a species to itself.' };
  }
  if (existingLinks.some((l) => l.fromId === from.id && l.toId === to.id)) {
    return { valid: false, reason: 'Energy thread already exists.' };
  }
  if (to.role === 'sun') {
    return { valid: false, reason: 'Arrows point from energy source to eater — nothing eats the Sun!' };
  }
  if (to.isInvasive) {
    return { valid: false, reason: 'Do not feed the Invasive Viper! Sever its red link or route it to a Carnivore/Decomposer.' };
  }

  // Strict trophic energy flow rules: eaten -> eater
  const f = from.role;
  const t = to.role;

  if (f === 'sun') {
    if (t === 'producer') return { valid: true, reason: 'Photosynthesis link wired!' };
    return { valid: false, reason: 'Sunlight flows strictly into Producers (plants & lichen).' };
  }

  if (f === 'producer') {
    if (t === 'herbivore') return { valid: true, reason: 'Grazing link wired!' };
    if (t === 'decomposer') return { valid: true, reason: 'Plant litter routed to Decomposer!' };
    if (t === 'carnivore') {
      return { valid: false, reason: 'Carnivores cannot eat Producers directly — wire a Herbivore in between.' };
    }
    return { valid: false, reason: 'Producers feed Herbivores or Decomposers.' };
  }

  if (f === 'herbivore') {
    if (t === 'carnivore') return { valid: true, reason: 'Predation link wired!' };
    if (t === 'decomposer') return { valid: true, reason: 'Organic matter routed to Decomposer!' };
    if (t === 'producer') {
      return { valid: false, reason: 'Energy flows from eaten to eater! Wire Producer → Herbivore instead.' };
    }
    return { valid: false, reason: 'Herbivores pass energy to Carnivores or Decomposers.' };
  }

  if (f === 'carnivore') {
    if (t === 'decomposer') return { valid: true, reason: 'Apex detritus routed to Decomposer!' };
    if (from.isInvasive && t === 'carnivore') {
      return { valid: true, reason: 'Apex predator suppresses Invasive Viper!' };
    }
    if (t === 'herbivore') {
      return { valid: false, reason: 'Reverse arrow! Wire Herbivore → Carnivore (eaten → eater).' };
    }
    return { valid: false, reason: 'Carnivores return organic matter to Decomposers.' };
  }

  if (f === 'decomposer') {
    if (t === 'producer') return { valid: true, reason: 'Nutrient recycling loop completed!' };
    return { valid: false, reason: 'Decomposers recycle soil nutrients strictly back to Producers!' };
  }

  return { valid: false, reason: 'Invalid trophic connection.' };
}

export class EcosystemSimulation {
  public stage: StageDef;
  public species = new Map<string, SpeciesRuntime>();
  public links: EnergyLink[] = [];
  public running = false;
  public speedMultiplier = 1;
  public elapsedSec = 0;
  public stability = 100;
  public avgStabilityAccum = 0;
  public avgStabilitySamples = 0;
  public collapseWarnings = 0;
  public mutationsCount = 0;
  public activeDisruption: DisruptionDef | null = null;
  public disruptionRemainingSec = 0;
  public triggeredDisruptions = new Set<number>();
  public finished = false;
  public seedPlantedCount = 0;
  public invasiveId: string | null = null;
  public lastWarningCooldown = 0;
  public mutationTimer = 7.5;
  public upgrades: UpgradeState;

  private linkCounter = 1;

  constructor(stage: StageDef, upgrades: UpgradeState) {
    this.stage = stage;
    this.upgrades = { ...upgrades };
    this.reset(stage, upgrades);
  }

  public reset(stage: StageDef, upgrades: UpgradeState): void {
    this.stage = stage;
    this.upgrades = { ...upgrades };
    this.species.clear();
    this.links = [];
    this.running = false;
    this.elapsedSec = 0;
    this.stability = 100;
    this.avgStabilityAccum = 0;
    this.avgStabilitySamples = 0;
    this.collapseWarnings = 0;
    this.mutationsCount = 0;
    this.activeDisruption = null;
    this.disruptionRemainingSec = 0;
    this.triggeredDisruptions.clear();
    this.finished = false;
    this.seedPlantedCount = 0;
    this.invasiveId = null;
    this.lastWarningCooldown = 0;
    this.mutationTimer = 7.5;

    for (const def of stage.species) {
      this.species.set(def.id, {
        def,
        energy: def.startEnergy,
        soilNutrients: 100,
        inflow: 0,
        outflow: 0,
        status: 'healthy',
        statusReason: '',
        mutated: false,
        mutationName: '',
        pulseTimer: 0,
      });
    }

    if (stage.presetLinks) {
      for (const [fromId, toId] of stage.presetLinks) {
        this.addLink(fromId, toId, true);
      }
    }
  }

  public addLink(fromId: string, toId: string, silent = false): LinkValidationResult {
    const from = this.species.get(fromId);
    const to = this.species.get(toId);
    if (!from || !to) return { valid: false, reason: 'Species not found.' };

    const check = validateLink(from.def, to.def, this.links);
    if (!check.valid && !silent) return check;

    this.links.push({
      id: `link_${this.linkCounter++}`,
      fromId,
      toId,
      flowRate: 0.6,
      health: 'healthy',
    });
    return check;
  }

  public removeLink(linkId: string): boolean {
    const idx = this.links.findIndex((l) => l.id === linkId);
    if (idx === -1) return false;
    const removed = this.links[idx];
    this.links.splice(idx, 1);

    // If we severed the invasive viper's siphon and it has no links left, banish it!
    if (removed.isInvasiveSiphon && this.invasiveId) {
      const stillSiphoning = this.links.some((l) => l.toId === this.invasiveId && l.isInvasiveSiphon);
      if (!stillSiphoning) {
        this.removeInvasive();
      }
    }
    return true;
  }

  public clearPlayerLinks(): void {
    this.links = this.links.filter((l) => l.isInvasiveSiphon);
  }

  public plantResilientSeed(): SpeciesRuntime | null {
    if (this.seedPlantedCount >= this.upgrades.seedBank) return null;
    const base = this.stage.resilientSeedDef;
    const id = `${base.id}_${this.seedPlantedCount + 1}`;
    const offsetY = this.seedPlantedCount * -0.1;
    const def: SpeciesCardDef = {
      ...base,
      id,
      yNorm: Math.max(0.22, Math.min(0.84, base.yNorm + offsetY)),
    };
    const rt: SpeciesRuntime = {
      def,
      energy: def.startEnergy,
      soilNutrients: 100,
      inflow: 0,
      outflow: 0,
      status: 'healthy',
      statusReason: 'Resilient Seed',
      mutated: false,
      mutationName: '',
      pulseTimer: 0,
    };
    this.species.set(id, rt);
    this.seedPlantedCount++;
    // Auto-wire Sun -> new resilient producer for instant tactile reward
    if (this.species.has('sun')) {
      this.addLink('sun', id, true);
    }
    return rt;
  }

  private spawnInvasive(): void {
    if (this.invasiveId) return;
    const id = 'invasive_viper';
    const def: SpeciesCardDef = {
      id,
      name: 'Invasive Viper',
      latinName: 'Vipera invasor',
      role: 'carnivore',
      spriteKey: 'invasive_viper',
      xNorm: 0.72,
      yNorm: 0.78,
      startEnergy: 65,
      isInvasive: true,
    };
    this.species.set(id, {
      def,
      energy: 65,
      soilNutrients: 100,
      inflow: 0,
      outflow: 0,
      status: 'invasive',
      statusReason: 'Invasive! Cut red link',
      mutated: false,
      mutationName: '',
      pulseTimer: 0,
    });
    this.invasiveId = id;

    // Attach a crimson siphon link from a random herbivore to the invasive viper
    const herbs = [...this.species.values()].filter((s) => s.def.role === 'herbivore');
    if (herbs.length > 0) {
      const target = herbs[Math.floor(Math.random() * herbs.length)];
      this.links.push({
        id: `link_${this.linkCounter++}`,
        fromId: target.def.id,
        toId: id,
        flowRate: 1.2,
        health: 'invasive',
        isInvasiveSiphon: true,
      });
    }
  }

  private removeInvasive(): void {
    if (!this.invasiveId) return;
    const id = this.invasiveId;
    this.species.delete(id);
    this.links = this.links.filter((l) => l.fromId !== id && l.toId !== id);
    this.invasiveId = null;
  }

  public step(rawDt: number): { events: SimEvent[]; result: StageResult | null } {
    const events: SimEvent[] = [];
    if (!this.running || this.finished) {
      return { events, result: null };
    }

    const dt = Math.min(rawDt, 0.1) * this.speedMultiplier;
    this.elapsedSec += dt;
    this.lastWarningCooldown = Math.max(0, this.lastWarningCooldown - dt);

    // 1. Trigger scheduled natural disruptions
    this.stage.disruptions.forEach((d, idx) => {
      if (!this.triggeredDisruptions.has(idx) && this.elapsedSec >= d.triggerAtSec) {
        this.triggeredDisruptions.add(idx);
        this.activeDisruption = d;
        this.disruptionRemainingSec = d.durationSec;
        events.push({
          type: 'disruption_start',
          title: d.title,
          detail: d.description,
        });
        if (d.type === 'invasive') {
          this.spawnInvasive();
        } else if (d.type === 'migration') {
          for (const s of this.species.values()) {
            if (s.def.role === 'herbivore') {
              s.energy = Math.min(96, s.energy + 18);
            }
          }
        }
      }
    });

    if (this.activeDisruption) {
      this.disruptionRemainingSec -= dt;
      if (this.disruptionRemainingSec <= 0) {
        const ended = this.activeDisruption;
        this.activeDisruption = null;
        if (ended.type === 'invasive') {
          this.removeInvasive();
        }
        events.push({
          type: 'disruption_end',
          title: `${ended.title} Passed`,
          detail: 'Habitat conditions are stabilizing.',
        });
      }
    }

    // 2. Compute modifiers from disruptions & upgrades
    const dtype = this.activeDisruption?.type ?? null;
    const sunMod = dtype === 'drought' ? 0.58 : dtype === 'monsoon' ? 1.24 : 1.0;
    const decompUpgradeMod = 1 + this.upgrades.nutrientBooster * 0.35;
    const blightMod = dtype === 'blight' ? (this.upgrades.nutrientBooster > 0 ? 0.78 : 0.55) : 1.0;
    const droneStabilityBonus = 1 + this.upgrades.ecoDrone * 0.18;

    // Reset flow accumulators
    for (const s of this.species.values()) {
      s.inflow = 0;
      s.outflow = 0;
      s.pulseTimer += dt;
    }

    // Map outgoing counts per source so energy divides gracefully across branches
    const outCounts = new Map<string, number>();
    for (const l of this.links) {
      outCounts.set(l.fromId, (outCounts.get(l.fromId) ?? 0) + 1);
    }

    // Track which producers are receiving active nutrient recycling from a fed decomposer
    const decomposerFed = new Set<string>();
    for (const l of this.links) {
      const from = this.species.get(l.fromId);
      const to = this.species.get(l.toId);
      if (from && to && to.def.role === 'decomposer' && from.energy > 12) {
        decomposerFed.add(to.def.id);
      }
    }

    const producerHasNutrients = new Set<string>();

    // 3. Evaluate energy transfers along every link
    for (const l of this.links) {
      const from = this.species.get(l.fromId);
      const to = this.species.get(l.toId);
      if (!from || !to) continue;

      const split = Math.max(1, outCounts.get(l.fromId) ?? 1);
      const splitFactor = 1 / Math.pow(split, 0.72);

      if (l.isInvasiveSiphon) {
        const drain = 13.5;
        from.outflow += drain;
        to.inflow += drain * 0.9;
        l.flowRate = 1.4;
        l.health = 'invasive';
        continue;
      }

      if (from.def.role === 'sun' && to.def.role === 'producer') {
        const firePenalty = dtype === 'wildfire' && !to.def.isResilient ? 0.65 : 1.0;
        const droughtResilience = dtype === 'drought' && to.def.isResilient ? 1.35 : 1.0;
        const nutrientFactor = 0.25 + 0.75 * (to.soilNutrients / 100);
        const amount =
          this.stage.sunOutput *
          sunMod *
          firePenalty *
          droughtResilience *
          nutrientFactor *
          splitFactor *
          0.52;
        to.inflow += amount;
        l.flowRate = Math.min(1.5, amount / 14);
        l.health = amount < 6 ? 'starved' : amount < 11 ? 'weak' : 'healthy';
      } else if (from.def.role === 'decomposer' && to.def.role === 'producer') {
        // Decomposer recycles nutrients back into producer soil!
        const active = from.energy > 15 && decomposerFed.has(from.def.id);
        if (active) {
          producerHasNutrients.add(to.def.id);
          const recycle = 15 * decompUpgradeMod * blightMod * splitFactor;
          to.soilNutrients = Math.min(100, to.soilNutrients + recycle * dt);
          to.inflow += 3.2 * decompUpgradeMod * blightMod * splitFactor;
          from.outflow += 2.2 * splitFactor;
          l.flowRate = Math.min(1.4, (recycle / 12));
          l.health = blightMod < 0.7 ? 'weak' : 'healthy';
        } else {
          l.flowRate = 0.12;
          l.health = 'starved';
        }
      } else if (to.def.role === 'decomposer') {
        // Organic matter / detritus into decomposers (light drain on donor)
        const active = from.energy > 8;
        const amount = active ? (9.5 + from.energy * 0.09) * decompUpgradeMod * blightMod * splitFactor : 0;
        to.inflow += amount;
        from.outflow += active ? 3.2 * splitFactor : 0;
        l.flowRate = active ? Math.min(1.3, amount / 11) : 0.08;
        l.health = !active ? 'starved' : blightMod < 0.7 ? 'weak' : 'healthy';
      } else {
        // Producer -> Herbivore or Herbivore -> Carnivore
        // If producer is collapsed (<= 4 energy), consumer link immediately starves!
        if (from.energy <= 4) {
          l.flowRate = 0.05;
          l.health = 'starved';
        } else {
          const baseTransfer = (7.5 + from.energy * 0.16) * splitFactor * droneStabilityBonus;
          // Consumers take slightly more when source is abundant (natural regulation)
          const abundanceBoost = from.energy > 75 ? 1.25 : 1.0;
          const transfer = baseTransfer * abundanceBoost;
          to.inflow += transfer * 0.86;
          from.outflow += transfer * 0.62;
          l.flowRate = Math.min(1.5, transfer / 13);
          l.health = from.energy < 22 ? 'weak' : 'healthy';
        }
      }
    }

    // 4. Update each species energy, soil nutrients, and status
    let livingCount = 0;
    let healthyScoreSum = 0;
    let anyCollapsed = false;
    let collapsedName = '';
    let warningTriggered = false;

    for (const s of this.species.values()) {
      if (s.def.role === 'sun') {
        s.energy = 100 * sunMod;
        s.status = dtype === 'drought' ? 'starving' : 'healthy';
        s.statusReason = dtype === 'drought' ? 'Dimmed by Drought' : 'Radiant';
        continue;
      }

      if (s.def.isInvasive) {
        // If connected to a carnivore or decomposer, it drains quickly!
        const attacked = this.links.some((l) => l.fromId === s.def.id);
        if (attacked) {
          s.energy -= 22 * dt;
          if (s.energy <= 0) {
            this.removeInvasive();
            continue;
          }
        }
        continue;
      }

      livingCount++;

      // Soil nutrient decay for producers without active decomposer recycling
      if (s.def.role === 'producer') {
        if (!producerHasNutrients.has(s.def.id)) {
          s.soilNutrients = Math.max(0, s.soilNutrients - 8.5 * dt);
        }
      }

      // Natural metabolic respiration
      const baseMetabolism =
        s.def.role === 'producer'
          ? 4.6
          : s.def.role === 'herbivore'
            ? 6.4
            : s.def.role === 'carnivore'
              ? 6.0
              : 5.5;

      // Net change
      const net = s.inflow - s.outflow - baseMetabolism;

      // Gentle equilibrium damping inside healthy band (35..80) so well-wired webs feel stable!
      let delta = net * 0.68;
      if (s.inflow > baseMetabolism * 0.85 && s.outflow > 1.5 && s.energy > 38 && s.energy < 78) {
        delta *= 0.45;
      }

      s.energy = Math.max(0, Math.min(100, s.energy + delta * dt));

      // Determine status & ecological feedback
      if (s.energy <= 0.5) {
        s.status = 'collapsed';
        s.statusReason = s.def.role === 'producer' && s.soilNutrients < 25 ? 'No Soil Nutrients!' : 'Starved!';
        anyCollapsed = true;
        collapsedName = s.def.name;
      } else if (s.energy >= 96) {
        s.status = 'overrun';
        s.statusReason = 'Overrun! Add Consumer';
        warningTriggered = true;
        healthyScoreSum += 25;
      } else if (s.energy < 24) {
        s.status = 'starving';
        s.statusReason =
          s.def.role === 'producer' && s.soilNutrients < 35
            ? 'Needs Decomposer!'
            : 'Starving!';
        warningTriggered = true;
        healthyScoreSum += 45;
      } else if (s.def.role === 'producer' && s.soilNutrients < 35) {
        s.status = 'starving';
        s.statusReason = 'Soil Depleted!';
        warningTriggered = true;
        healthyScoreSum += 62;
      } else if (s.energy > 86) {
        s.status = 'overrun';
        s.statusReason = 'Overpopulating!';
        healthyScoreSum += 70;
      } else {
        s.status = 'healthy';
        s.statusReason = s.mutated ? `★ ${s.mutationName}` : 'Balanced';
        healthyScoreSum += 100;
      }
    }

    // 5. Compute overall habitat stability
    this.stability = livingCount > 0 ? Math.round(healthyScoreSum / livingCount) : 0;
    this.avgStabilityAccum += this.stability;
    this.avgStabilitySamples++;

    if (warningTriggered && this.lastWarningCooldown <= 0) {
      this.collapseWarnings++;
      this.lastWarningCooldown = 4.5;
      events.push({
        type: 'warning',
        title: 'Imbalance Detected!',
        detail: 'Check pulsing amber/red cards — add food, predator, or decomposer links.',
      });
    }

    // 6. Random wildlife mutations during healthy balance!
    this.mutationTimer -= dt;
    if (this.mutationTimer <= 0 && this.stability >= 82) {
      const candidates = [...this.species.values()].filter(
        (s) => s.def.role !== 'sun' && !s.def.isInvasive && !s.mutated && s.status === 'healthy'
      );
      if (candidates.length > 0) {
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        pick.mutated = true;
        pick.mutationName = MUTATION_NAMES[Math.floor(Math.random() * MUTATION_NAMES.length)];
        this.mutationsCount++;
        events.push({
          type: 'mutation',
          title: `Mutation: ${pick.mutationName}!`,
          detail: `${pick.def.name} evolved a beneficial trait (+150 Science)!`,
          speciesId: pick.def.id,
        });
      }
      this.mutationTimer = 9.5;
    }

    // 7. Check Collapse Failure
    if (anyCollapsed) {
      this.finished = true;
      this.running = false;
      const avgStab = Math.round(this.avgStabilityAccum / Math.max(1, this.avgStabilitySamples));
      return {
        events: [
          ...events,
          {
            type: 'collapse',
            title: `${collapsedName} Collapsed!`,
            detail: 'A trophic link broke down. Re-wire energy & decomposer loops and test again.',
          },
        ],
        result: {
          won: false,
          stars: 0,
          avgStability: avgStab,
          scienceEarned: Math.round(this.elapsedSec * 4),
          mutationsCount: this.mutationsCount,
          reason: `${collapsedName} ran out of energy before the habitat stabilized.`,
        },
      };
    }

    // 8. Check Victory (survived target duration!)
    if (this.elapsedSec >= this.stage.targetDurationSec) {
      this.finished = true;
      this.running = false;
      const avgStab = Math.round(this.avgStabilityAccum / Math.max(1, this.avgStabilitySamples));
      let stars = 1;
      if (avgStab >= 75) stars = 2;
      if (avgStab >= 88 && this.collapseWarnings <= 1) stars = 3;

      const rareCount = [...this.species.values()].filter((s) => s.def.isRare).length;
      const scienceEarned =
        120 +
        stars * 65 +
        this.mutationsCount * 150 +
        rareCount * 40 +
        Math.round(avgStab * 1.2);

      return {
        events: [
          ...events,
          {
            type: 'victory',
            title: 'Habitat Stabilized!',
            detail: `Earned ${stars}★ Medal and +${scienceEarned} Science!`,
          },
        ],
        result: {
          won: true,
          stars,
          avgStability: avgStab,
          scienceEarned,
          mutationsCount: this.mutationsCount,
          reason:
            stars === 3
              ? 'Masterful ecological balance! Every trophic level thrived through every disruption.'
              : stars === 2
                ? 'Strong, resilient food web! Fine-tune your links for a 3-star medal.'
                : 'Habitat survived! Strengthen decomposer loops and predator balance for more stars.',
        },
      };
    }

    return { events, result: null };
  }

  public getMostFragileLink(): EnergyLink | null {
    let worst: EnergyLink | null = null;
    for (const l of this.links) {
      if (l.health === 'invasive' || l.health === 'starved') return l;
      if (l.health === 'weak' && (!worst || l.flowRate < worst.flowRate)) {
        worst = l;
      }
    }
    return worst;
  }
}
