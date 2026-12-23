import EventEmitter from 'eventemitter3';
import type {
  BiomeType,
  Creature,
  Genome,
  IsolationMetrics,
  LineageBranch,
  SimSnapshot,
  SpeciesMode,
} from '../types';
import { WORLD_H, WORLD_W, WorldGrid } from './WorldGrid';

export interface SongEvent {
  x: number;
  y: number;
  cladeId: number;
  songPitch: number;
  songRhythm: number;
  rejected?: boolean;
}

export interface FloodEvent {
  washedCount: number;
}

const CLADE_COLORS = ['#c69c6d', '#3e847b', '#d97138', '#8b5fbf'];
const CLADE_NAMES_SQUIRREL = [
  'Ancestral Valley Squirrel',
  'Alpine Pine Squirrel',
  'Mesa Canyon Squirrel',
  'Plateau Founder Squirrel',
];
const CLADE_NAMES_CICHLID = [
  'Ancestral Rift Cichlid',
  'Deep Sapphire Cichlid',
  'Sunlit Amber Cichlid',
  'Atoll Founder Cichlid',
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function circularDist01(a: number, b: number): number {
  const d = Math.abs(a - b);
  return Math.min(d, 1 - d);
}

function cloneGenome(g: Genome): Genome {
  return {
    coatTone: g.coatTone,
    earTailSize: g.earTailSize,
    bodySize: g.bodySize,
    crestMark: g.crestMark,
    songPitch: g.songPitch,
    songRhythm: g.songRhythm,
    breedSeason: g.breedSeason,
    danceStyle: g.danceStyle,
    geneticSeq: [...g.geneticSeq],
  };
}

function createAncestralGenome(): Genome {
  return {
    coatTone: 0.48 + (Math.random() - 0.5) * 0.08,
    earTailSize: 0.5 + (Math.random() - 0.5) * 0.08,
    bodySize: 0.5 + (Math.random() - 0.5) * 0.08,
    crestMark: 0.25 + (Math.random() - 0.5) * 0.08,
    songPitch: 0.5 + (Math.random() - 0.5) * 0.06,
    songRhythm: 0.5 + (Math.random() - 0.5) * 0.06,
    breedSeason: 0.45 + (Math.random() - 0.5) * 0.06,
    danceStyle: 0.5 + (Math.random() - 0.5) * 0.06,
    geneticSeq: Array.from({ length: 8 }, () => 0.5 + (Math.random() - 0.5) * 0.06),
  };
}

function biomeOptima(biome: BiomeType): {
  coatTone: number;
  earTailSize: number;
  bodySize: number;
  breedSeason: number;
  songPitch: number;
  songRhythm: number;
  danceStyle: number;
  crestMark: number;
} {
  switch (biome) {
    case 'arid':
      return {
        coatTone: 0.08,
        earTailSize: 0.94,
        bodySize: 0.24,
        breedSeason: 0.12,
        songPitch: 0.88,
        songRhythm: 0.86,
        danceStyle: 0.88,
        crestMark: 0.85,
      };
    case 'alpine':
      return {
        coatTone: 0.94,
        earTailSize: 0.08,
        bodySize: 0.86,
        breedSeason: 0.64,
        songPitch: 0.14,
        songRhythm: 0.16,
        danceStyle: 0.14,
        crestMark: 0.72,
      };
    case 'ash':
      return {
        coatTone: 0.82,
        earTailSize: 0.45,
        bodySize: 0.42,
        breedSeason: 0.82,
        songPitch: 0.28,
        songRhythm: 0.78,
        danceStyle: 0.75,
        crestMark: 0.92,
      };
    default:
      return {
        coatTone: 0.48,
        earTailSize: 0.5,
        bodySize: 0.5,
        breedSeason: 0.45,
        songPitch: 0.5,
        songRhythm: 0.5,
        danceStyle: 0.5,
        crestMark: 0.28,
      };
  }
}

export class EvolutionSim {
  public readonly grid: WorldGrid;
  public readonly events = new EventEmitter();
  public creatures: Creature[] = [];
  public millennia = 0; // in kyr (thousands of years)
  public speed = 1;
  public speciesMode: SpeciesMode = 'squirrel';

  public metrics: IsolationMetrics = {
    geneFlow: 100,
    behavioral: 0,
    temporal: 0,
    genetic: 0,
    combined: 0,
    regionCount: 1,
    speciesCount: 1,
    speciationAchieved: false,
    barrierTested: false,
    barrierTestResult: 'none',
    hybridAttempts: 0,
    hybridRejections: 0,
  };

  public branches: LineageBranch[] = [];

  private nextCreatureId = 1;
  private metricAccum = 0;
  private floodTimer = 18;
  private hadSplitBeforeRemoval = false;
  private splitStartKyr: number | null = null;
  private founderCladeCreated = false;
  private speciationNotified = false;
  private testResultNotified = false;

  constructor(grid: WorldGrid) {
    this.grid = grid;
    this.reset();
  }

  public reset(): void {
    this.grid.reset();
    this.creatures = [];
    this.millennia = 0;
    this.metricAccum = 0;
    this.floodTimer = 18;
    this.hadSplitBeforeRemoval = false;
    this.splitStartKyr = null;
    this.founderCladeCreated = false;
    this.speciationNotified = false;
    this.testResultNotified = false;

    this.metrics = {
      geneFlow: 100,
      behavioral: 0,
      temporal: 0,
      genetic: 0,
      combined: 0,
      regionCount: 1,
      speciesCount: 1,
      speciationAchieved: false,
      barrierTested: false,
      barrierTestResult: 'none',
      hybridAttempts: 0,
      hybridRejections: 0,
    };

    const names = this.speciesMode === 'squirrel' ? CLADE_NAMES_SQUIRREL : CLADE_NAMES_CICHLID;
    this.branches = [
      {
        id: 0,
        parentId: null,
        name: names[0],
        color: CLADE_COLORS[0],
        startKyr: 0,
        divergence: 0,
        population: 56,
        speciated: false,
        dominantBiome: 'valley',
        avgSongPitch: 0.5,
      },
    ];

    // Spawn initial ancestral population distributed smoothly across the valley
    for (let i = 0; i < 56; i++) {
      const x = 140 + Math.random() * (WORLD_W - 280);
      const y = 120 + Math.random() * (WORLD_H - 240);
      this.spawnCreature(x, y, createAncestralGenome(), 0);
    }
    this.recomputeMetrics();
  }

  public setSpeciesMode(mode: SpeciesMode): void {
    if (this.speciesMode === mode) return;
    this.speciesMode = mode;
    const names = mode === 'squirrel' ? CLADE_NAMES_SQUIRREL : CLADE_NAMES_CICHLID;
    for (const b of this.branches) {
      b.name = names[b.id] ?? b.name;
    }
    this.events.emit('speciesModeChanged', mode);
  }

  public spawnCreature(x: number, y: number, genome: Genome, cladeId: number): Creature {
    const cell = this.grid.getCellAtWorld(x, y);
    const angle = Math.random() * Math.PI * 2;
    const c: Creature = {
      id: this.nextCreatureId++,
      x,
      y,
      vx: Math.cos(angle) * 28,
      vy: Math.sin(angle) * 28,
      angle,
      age: Math.random() * 14,
      energy: 0.75 + Math.random() * 0.25,
      matingCooldown: 2 + Math.random() * 4,
      songTimer: 1.5 + Math.random() * 5,
      regionId: cell ? cell.regionId : 0,
      cladeId,
      genome,
      alertness: 0.4 + Math.random() * 0.2,
      alive: true,
    };
    this.creatures.push(c);
    return c;
  }

  /**
   * Volcanic ash blast: localized mass die-off bottleneck + rapid drift on survivors.
   */
  public triggerVolcanicAsh(worldX: number, worldY: number): number {
    this.grid.paintBiome(worldX, worldY, 'ash', 4.5);
    let casualties = 0;
    for (const c of this.creatures) {
      if (!c.alive) continue;
      const d = Math.hypot(c.x - worldX, c.y - worldY);
      if (d < 155) {
        if (Math.random() < 0.62 && this.creatures.length - casualties > 16) {
          c.alive = false;
          casualties++;
        } else {
          // Bottleneck survivors undergo strong genetic drift shift
          for (let i = 0; i < c.genome.geneticSeq.length; i++) {
            c.genome.geneticSeq[i] = clamp01(c.genome.geneticSeq[i] + (Math.random() - 0.5) * 0.22);
          }
          c.genome.coatTone = clamp01(c.genome.coatTone + 0.14);
        }
      }
    }
    this.creatures = this.creatures.filter((c) => c.alive);
    this.events.emit('volcano', { x: worldX, y: worldY, casualties });
    return casualties;
  }

  /**
   * Island Hopping: transfers a small founder group onto a target pocket plateau
   * with immediate Founder Effect divergence.
   */
  public triggerIslandHop(worldX: number, worldY: number): number {
    if (!this.grid.isPassableWorld(worldX, worldY)) return 0;
    if (this.creatures.length === 0) return 0;

    // Pick a founder genome from an existing creature and apply Founder Effect drift
    const source = this.creatures[Math.floor(Math.random() * this.creatures.length)];
    const founderBase = cloneGenome(source.genome);
    founderBase.coatTone = clamp01(founderBase.coatTone + (Math.random() > 0.5 ? 0.22 : -0.22));
    founderBase.songPitch = clamp01(founderBase.songPitch + (Math.random() > 0.5 ? 0.25 : -0.25));
    founderBase.breedSeason = (founderBase.breedSeason + 0.28) % 1;
    for (let i = 0; i < founderBase.geneticSeq.length; i++) {
      founderBase.geneticSeq[i] = clamp01(founderBase.geneticSeq[i] + (Math.random() - 0.5) * 0.3);
    }

    const cladeId = 3;
    let spawned = 0;
    for (let i = 0; i < 6; i++) {
      if (this.creatures.length >= 96) break;
      const ox = worldX + (Math.random() - 0.5) * 44;
      const oy = worldY + (Math.random() - 0.5) * 44;
      if (this.grid.isPassableWorld(ox, oy)) {
        const g = cloneGenome(founderBase);
        g.coatTone = clamp01(g.coatTone + (Math.random() - 0.5) * 0.06);
        this.spawnCreature(ox, oy, g, cladeId);
        spawned++;
      }
    }

    if (spawned > 0 && !this.founderCladeCreated) {
      this.founderCladeCreated = true;
      const names = this.speciesMode === 'squirrel' ? CLADE_NAMES_SQUIRREL : CLADE_NAMES_CICHLID;
      this.branches.push({
        id: 3,
        parentId: 0,
        name: names[3],
        color: CLADE_COLORS[3],
        startKyr: this.millennia,
        divergence: 0.35,
        population: spawned,
        speciated: false,
        dominantBiome: this.grid.getCellAtWorld(worldX, worldY)?.biome ?? 'valley',
        avgSongPitch: founderBase.songPitch,
      });
    }
    this.events.emit('islandHop', { x: worldX, y: worldY, count: spawned });
    return spawned;
  }

  public notifyBarrierRemoved(): void {
    if (this.hadSplitBeforeRemoval && this.grid.regionCount === 1) {
      this.metrics.barrierTested = true;
    }
  }

  public step(rawDt: number): void {
    const dt = Math.min(rawDt, 0.08) * this.speed;
    if (dt <= 0) return;

    // 1 real second at 1x speed = ~2.4 millennia (kyr) so a full speciation arc takes ~30-50s at 2x-4x
    this.millennia += dt * 2.4;
    this.grid.update(dt);

    // Occasional river flood pulse
    this.floodTimer -= dt;
    if (this.floodTimer <= 0) {
      this.floodTimer = 14 + Math.random() * 10;
      if (this.grid.triggerRiverFlood()) {
        let washedCount = 0;
        for (const c of this.creatures) {
          const cell = this.grid.getCellAtWorld(c.x, c.y);
          if (!cell) continue;
          // Check adjacent river cell
          const nearRiver =
            this.grid.getCell(cell.col - 1, cell.row)?.barrier === 'river' ||
            this.grid.getCell(cell.col + 1, cell.row)?.barrier === 'river' ||
            this.grid.getCell(cell.col, cell.row - 1)?.barrier === 'river' ||
            this.grid.getCell(cell.col, cell.row + 1)?.barrier === 'river';
          if (nearRiver) {
            c.vy += 45;
            if (Math.random() < 0.25 && this.creatures.length - washedCount > 18) {
              c.alive = false;
              washedCount++;
            }
          }
        }
        if (washedCount > 0) {
          this.creatures = this.creatures.filter((c) => c.alive);
          this.events.emit('flood', { washedCount } as FloodEvent);
        }
      }
    }

    // Track whether the landscape has been split into >=2 populated regions
    if (this.grid.regionCount >= 2 && !this.hadSplitBeforeRemoval) {
      this.hadSplitBeforeRemoval = true;
      this.splitStartKyr = this.millennia;
      this.ensureSplitBranches();
    }

    // Update each creature's movement, adaptation, predation, and courtship
    const newborn: Creature[] = [];
    const maxPop = 88;

    for (const c of this.creatures) {
      if (!c.alive) continue;
      c.age += dt;
      c.matingCooldown = Math.max(0, c.matingCooldown - dt);
      c.songTimer -= dt;

      const cell = this.grid.getCellAtWorld(c.x, c.y);
      if (cell && cell.barrier !== 'none') {
        // Push creature smoothly off newly placed barrier into nearest passable cell
        this.nudgeOutOfBarrier(c);
      }

      const curCell = this.grid.getCellAtWorld(c.x, c.y);
      if (curCell) {
        c.regionId = curCell.regionId;
        // Assign clade ID cleanly when split into distinct geographic regions (West vs East)
        if (this.grid.regionCount >= 2 && c.cladeId === 0) {
          c.cladeId = c.x < WORLD_W * 0.5 ? 1 : 2;
        }
      }

      // Gentle wandering + obstacle avoidance steering
      const turn = (Math.random() - 0.5) * 2.6 * dt;
      const speedMag = 26 + (1 - c.genome.bodySize) * 18;
      let desiredAngle = c.angle + turn;

      // Flee predators if inside a hawk hunting circle
      for (const pred of this.grid.predators) {
        const dx = c.x - pred.x;
        const dy = c.y - pred.y;
        const dist = Math.hypot(dx, dy);
        if (dist < pred.radius) {
          desiredAngle = Math.atan2(dy, dx);
          // Camouflage survival check: mismatch between coatTone and biome increases predation risk
          const opt = biomeOptima(curCell?.biome ?? 'valley');
          const camoMismatch = Math.abs(c.genome.coatTone - opt.coatTone);
          const risk = (0.045 + camoMismatch * 0.22 - c.alertness * 0.04) * dt;
          if (Math.random() < risk && this.creatures.length > 20) {
            c.alive = false;
            break;
          }
          // Surviving predators increases alertness trait
          c.alertness = clamp01(c.alertness + dt * 0.03);
        }
      }
      if (!c.alive) continue;

      // Test next position; bounce gently off walls & barriers
      const nx = c.x + Math.cos(desiredAngle) * speedMag * dt;
      const ny = c.y + Math.sin(desiredAngle) * speedMag * dt;
      if (this.grid.isPassableWorld(nx, ny)) {
        c.x = nx;
        c.y = ny;
        c.angle = desiredAngle;
      } else {
        // Reflect / steer along barrier
        c.angle += Math.PI * 0.65 + (Math.random() - 0.5) * 0.8;
      }

      // Local selection pressure & evolutionary drift when isolated or under strong biome pressure
      const biome = curCell?.biome ?? 'valley';
      const opt = biomeOptima(biome);
      const scarcity = curCell?.scarcity ?? 0;
      const isIsolated = this.grid.regionCount >= 2 || this.metrics.combined > 85;
      const adaptRate = (isIsolated ? 0.052 : 0.012) * (1 + scarcity * 0.9) * dt;

      // Selection nudges population traits over generations
      if (biome !== 'valley' || isIsolated) {
        // Even in valley vs valley, separated clades drift in opposite song/season directions!
        const cladeBias = c.cladeId === 1 ? -1 : c.cladeId === 2 ? 1 : 0.6;
        const targetCoat = biome === 'valley' ? clamp01(0.5 + cladeBias * 0.32) : opt.coatTone;
        const targetEar = biome === 'valley' ? clamp01(0.5 + cladeBias * 0.34) : opt.earTailSize;
        const targetBody = biome === 'valley' ? clamp01(0.5 - cladeBias * 0.28) : opt.bodySize;
        const targetSongPitch = biome === 'valley' ? clamp01(0.5 + cladeBias * 0.42) : opt.songPitch;
        const targetSongRhythm = biome === 'valley' ? clamp01(0.5 + cladeBias * 0.4) : opt.songRhythm;
        const targetDance = biome === 'valley' ? clamp01(0.5 + cladeBias * 0.42) : opt.danceStyle;
        const targetSeason = biome === 'valley' ? (0.45 + cladeBias * 0.25 + 1) % 1 : opt.breedSeason;

        c.genome.coatTone = clamp01(c.genome.coatTone + (targetCoat - c.genome.coatTone) * adaptRate);
        c.genome.earTailSize = clamp01(c.genome.earTailSize + (targetEar - c.genome.earTailSize) * adaptRate);
        c.genome.bodySize = clamp01(c.genome.bodySize + (targetBody - c.genome.bodySize) * adaptRate);
        c.genome.crestMark = clamp01(c.genome.crestMark + (opt.crestMark - c.genome.crestMark) * adaptRate * 0.8);
        c.genome.songPitch = clamp01(c.genome.songPitch + (targetSongPitch - c.genome.songPitch) * adaptRate * 1.15);
        c.genome.songRhythm = clamp01(c.genome.songRhythm + (targetSongRhythm - c.genome.songRhythm) * adaptRate * 1.15);
        c.genome.danceStyle = clamp01(c.genome.danceStyle + (targetDance - c.genome.danceStyle) * adaptRate * 1.15);

        // Cyclic breeding season shift
        const seasonDiff = ((targetSeason - c.genome.breedSeason + 1.5) % 1) - 0.5;
        c.genome.breedSeason = (c.genome.breedSeason + seasonDiff * adaptRate * 1.2 + 1) % 1;

        // Independent genetic locus divergence (Dobzhansky-Muller accumulation)
        for (let l = 0; l < c.genome.geneticSeq.length; l++) {
          const locusTarget = c.cladeId === 1
            ? (l % 2 === 0 ? 0.1 : 0.9)
            : c.cladeId === 2
              ? (l % 2 === 0 ? 0.9 : 0.1)
              : (l % 3 === 0 ? 0.92 : 0.15);
          c.genome.geneticSeq[l] = clamp01(
            c.genome.geneticSeq[l] + (locusTarget - c.genome.geneticSeq[l]) * adaptRate * 0.95
          );
        }
      }

      // Emit periodic courtship mating song visual + audio cue
      if (c.songTimer <= 0) {
        c.songTimer = 3.2 + Math.random() * 4.5;
        this.events.emit('song', {
          x: c.x,
          y: c.y,
          cladeId: c.cladeId,
          songPitch: c.genome.songPitch,
          songRhythm: c.genome.songRhythm,
        } as SongEvent);
      }

      // Mating & gene flow between nearby creatures in the SAME reachable region
      if (c.matingCooldown <= 0 && this.creatures.length + newborn.length < maxPop) {
        const partner = this.findNearbyMate(c);
        if (partner) {
          const compat = this.computeCompatibility(c.genome, partner.genome);
          const crossClade = c.cladeId !== partner.cladeId && c.cladeId !== 0 && partner.cladeId !== 0;

          if (crossClade) {
            this.metrics.hybridAttempts++;
          }

          if (compat >= 0.42 && Math.random() < compat) {
            // Successful interbreeding!
            c.matingCooldown = 6.5;
            partner.matingCooldown = 6.5;
            const childGenome = this.recombine(c.genome, partner.genome);
            const childClade = crossClade ? 0 : c.cladeId;
            // If cross-clade interbreeding succeeds after barrier removal, traits blend!
            if (crossClade && this.metrics.barrierTested && this.metrics.combined < 85) {
              c.cladeId = 0;
              partner.cladeId = 0;
            }
            const child = this.spawnDeferredChild(c.x, c.y, childGenome, childClade);
            newborn.push(child);
          } else if (crossClade) {
            // Reproductive isolation in action: courtship rejected!
            this.metrics.hybridRejections++;
            c.matingCooldown = 2.5;
            this.events.emit('song', {
              x: (c.x + partner.x) * 0.5,
              y: (c.y + partner.y) * 0.5,
              cladeId: c.cladeId,
              songPitch: c.genome.songPitch,
              songRhythm: c.genome.songRhythm,
              rejected: true,
            } as SongEvent);
          }
        }
      }

      // Natural lifespan turnover (keeps generations cycling!)
      if (c.age > 34 + Math.random() * 14 && this.creatures.length > 26) {
        c.alive = false;
      }
    }

    if (newborn.length > 0) {
      for (const n of newborn) this.creatures.push(n);
    }
    this.creatures = this.creatures.filter((c) => c.alive);

    // Ensure minimum viable population never crashes to 0
    if (this.creatures.length < 22) {
      const ref = this.creatures[0];
      const g = ref ? cloneGenome(ref.genome) : createAncestralGenome();
      const x = 140 + Math.random() * (WORLD_W - 280);
      const y = 120 + Math.random() * (WORLD_H - 240);
      if (this.grid.isPassableWorld(x, y)) {
        this.spawnCreature(x, y, g, ref ? ref.cladeId : 0);
      }
    }

    this.metricAccum += rawDt;
    if (this.metricAccum >= 0.25) {
      this.metricAccum = 0;
      this.recomputeMetrics();
    }
  }

  private spawnDeferredChild(x: number, y: number, genome: Genome, cladeId: number): Creature {
    const cell = this.grid.getCellAtWorld(x, y);
    const angle = Math.random() * Math.PI * 2;
    return {
      id: this.nextCreatureId++,
      x,
      y,
      vx: Math.cos(angle) * 28,
      vy: Math.sin(angle) * 28,
      angle,
      age: 0,
      energy: 0.9,
      matingCooldown: 4,
      songTimer: 2 + Math.random() * 3,
      regionId: cell ? cell.regionId : 0,
      cladeId,
      genome,
      alertness: 0.45,
      alive: true,
    };
  }

  private findNearbyMate(c: Creature): Creature | null {
    let best: Creature | null = null;
    let bestDist = 85;
    for (const other of this.creatures) {
      if (other.id === c.id || !other.alive || other.matingCooldown > 0) continue;
      if (other.regionId !== c.regionId) continue; // Geographic barrier blocks mating!
      const d = Math.hypot(other.x - c.x, other.y - c.y);
      if (d < bestDist) {
        bestDist = d;
        best = other;
      }
    }
    return best;
  }

  private computeCompatibility(a: Genome, b: Genome): number {
    const behavDist =
      (Math.abs(a.songPitch - b.songPitch) +
        Math.abs(a.songRhythm - b.songRhythm) +
        Math.abs(a.danceStyle - b.danceStyle)) /
      3;
    const tempDist = circularDist01(a.breedSeason, b.breedSeason) * 2; // 0..1
    let genSum = 0;
    for (let i = 0; i < a.geneticSeq.length; i++) {
      genSum += Math.abs(a.geneticSeq[i] - b.geneticSeq[i]);
    }
    const genDist = genSum / a.geneticSeq.length;

    const totalDiv = behavDist * 0.36 + tempDist * 0.3 + genDist * 0.34;
    return clamp01(1 - totalDiv * 1.45);
  }

  private recombine(a: Genome, b: Genome): Genome {
    const mut = (v: number, mag = 0.035) => clamp01(v + (Math.random() - 0.5) * mag);
    return {
      coatTone: mut((a.coatTone + b.coatTone) * 0.5),
      earTailSize: mut((a.earTailSize + b.earTailSize) * 0.5),
      bodySize: mut((a.bodySize + b.bodySize) * 0.5),
      crestMark: mut((a.crestMark + b.crestMark) * 0.5),
      songPitch: mut((a.songPitch + b.songPitch) * 0.5, 0.045),
      songRhythm: mut((a.songRhythm + b.songRhythm) * 0.5, 0.045),
      breedSeason: (a.breedSeason + (((b.breedSeason - a.breedSeason + 1.5) % 1) - 0.5) * 0.5 + (Math.random() - 0.5) * 0.04 + 1) % 1,
      danceStyle: mut((a.danceStyle + b.danceStyle) * 0.5, 0.045),
      geneticSeq: a.geneticSeq.map((val, i) => mut((val + b.geneticSeq[i]) * 0.5, 0.05)),
    };
  }

  private nudgeOutOfBarrier(c: Creature): void {
    const step = 26;
    for (let r = 1; r <= 6; r++) {
      const dirs = [
        [r * step, 0],
        [-r * step, 0],
        [0, r * step],
        [0, -r * step],
      ];
      for (const [dx, dy] of dirs) {
        if (this.grid.isPassableWorld(c.x + dx, c.y + dy)) {
          c.x += dx;
          c.y += dy;
          return;
        }
      }
    }
  }

  private ensureSplitBranches(): void {
    if (this.branches.some((b) => b.id === 1)) return;
    const names = this.speciesMode === 'squirrel' ? CLADE_NAMES_SQUIRREL : CLADE_NAMES_CICHLID;
    const startKyr = this.splitStartKyr ?? this.millennia;
    this.branches.push(
      {
        id: 1,
        parentId: 0,
        name: names[1],
        color: CLADE_COLORS[1],
        startKyr,
        divergence: 0.05,
        population: 0,
        speciated: false,
        dominantBiome: 'alpine',
        avgSongPitch: 0.5,
      },
      {
        id: 2,
        parentId: 0,
        name: names[2],
        color: CLADE_COLORS[2],
        startKyr,
        divergence: 0.05,
        population: 0,
        speciated: false,
        dominantBiome: 'arid',
        avgSongPitch: 0.5,
      }
    );
  }

  public recomputeMetrics(): void {
    this.metrics.regionCount = this.grid.regionCount;

    // Group creatures by clade (1, 2, 3) or by West/East half if still clade 0
    const groups = new Map<number, Creature[]>();
    for (const c of this.creatures) {
      const key = c.cladeId > 0 ? c.cladeId : (this.grid.regionCount >= 2 ? (c.x < WORLD_W * 0.5 ? 1 : 2) : 0);
      const list = groups.get(key) ?? [];
      list.push(c);
      groups.set(key, list);
    }

    // Update branch populations & average traits
    for (const b of this.branches) {
      const list = groups.get(b.id) ?? [];
      b.population = list.length;
      if (list.length > 0) {
        b.avgSongPitch = list.reduce((acc, c) => acc + c.genome.songPitch, 0) / list.length;
      }
    }

    // Find the two largest distinct clades/regions to measure reproductive isolation
    const sortedClades = [...groups.entries()]
      .filter(([id, list]) => id !== 0 && list.length >= 3)
      .sort((a, b) => b[1].length - a[1].length);

    if (sortedClades.length >= 2) {
      const popA = sortedClades[0][1];
      const popB = sortedClades[1][1];
      const meanA = this.meanGenome(popA);
      const meanB = this.meanGenome(popB);

      // 1. Behavioral Isolation (song pitch, rhythm, dance style)
      const behavRaw =
        (Math.abs(meanA.songPitch - meanB.songPitch) +
          Math.abs(meanA.songRhythm - meanB.songRhythm) +
          Math.abs(meanA.danceStyle - meanB.danceStyle)) /
        3;
      const behavioral = clamp01(behavRaw / 0.66) * 100;

      // 2. Temporal Isolation (breeding season shift)
      const tempRaw = circularDist01(meanA.breedSeason, meanB.breedSeason) * 2;
      const temporal = clamp01(tempRaw / 0.72) * 100;

      // 3. Genetic Isolation (8-locus sequence distance)
      let genSum = 0;
      for (let i = 0; i < meanA.geneticSeq.length; i++) {
        genSum += Math.abs(meanA.geneticSeq[i] - meanB.geneticSeq[i]);
      }
      const genRaw = genSum / meanA.geneticSeq.length;
      const genetic = clamp01(genRaw / 0.68) * 100;

      const combined = clamp01((behavioral * 0.36 + temporal * 0.3 + genetic * 0.34) / 100) * 100;

      this.metrics.behavioral = Math.round(behavioral);
      this.metrics.temporal = Math.round(temporal);
      this.metrics.genetic = Math.round(genetic);
      this.metrics.combined = Math.round(combined);

      // Gene flow: 0% when geographically separated; if barrier removed, depends on remaining compatibility
      if (this.grid.regionCount >= 2) {
        this.metrics.geneFlow = 0;
      } else {
        this.metrics.geneFlow = Math.round(Math.max(0, 100 - combined * 1.08));
      }

      // Update branch divergence & speciation flags
      for (const b of this.branches) {
        if (b.id > 0) {
          b.divergence = combined / 100;
          if (combined >= 96) b.speciated = true;
        }
      }

      if (combined >= 96 && !this.metrics.speciationAchieved) {
        this.metrics.speciationAchieved = true;
        this.metrics.speciesCount = Math.max(2, sortedClades.length);
        if (!this.speciationNotified) {
          this.speciationNotified = true;
          this.events.emit('speciationAchieved', this.metrics);
        }
      } else if (this.metrics.speciationAchieved) {
        this.metrics.speciesCount = Math.max(2, sortedClades.length);
      }

      // Evaluate Barrier Removal Test if the player lowered the barrier
      if (this.metrics.barrierTested && this.grid.regionCount === 1 && !this.testResultNotified) {
        if (combined >= 88 && (this.metrics.hybridRejections >= 2 || this.metrics.speciationAchieved)) {
          this.metrics.barrierTestResult = 'confirmed';
          this.testResultNotified = true;
          this.events.emit('barrierTestResult', 'confirmed');
        } else if (combined < 75 && this.metrics.geneFlow > 35) {
          this.metrics.barrierTestResult = 'merged';
          this.testResultNotified = true;
          this.events.emit('barrierTestResult', 'merged');
        }
      }
    } else {
      // Single panmictic population
      this.metrics.geneFlow = this.grid.regionCount >= 2 ? 12 : 100;
      this.metrics.behavioral = Math.max(0, this.metrics.behavioral - 3);
      this.metrics.temporal = Math.max(0, this.metrics.temporal - 3);
      this.metrics.genetic = Math.max(0, this.metrics.genetic - 2);
      this.metrics.combined = Math.round(
        this.metrics.behavioral * 0.36 + this.metrics.temporal * 0.3 + this.metrics.genetic * 0.34
      );
      if (this.metrics.barrierTested && this.metrics.combined < 40 && !this.testResultNotified) {
        this.metrics.barrierTestResult = 'merged';
        this.testResultNotified = true;
        this.events.emit('barrierTestResult', 'merged');
      }
    }
  }

  private meanGenome(list: Creature[]): Genome {
    const n = Math.max(1, list.length);
    const out: Genome = {
      coatTone: 0,
      earTailSize: 0,
      bodySize: 0,
      crestMark: 0,
      songPitch: 0,
      songRhythm: 0,
      breedSeason: 0,
      danceStyle: 0,
      geneticSeq: Array(8).fill(0),
    };
    let sinSeason = 0;
    let cosSeason = 0;
    for (const c of list) {
      out.coatTone += c.genome.coatTone;
      out.earTailSize += c.genome.earTailSize;
      out.bodySize += c.genome.bodySize;
      out.crestMark += c.genome.crestMark;
      out.songPitch += c.genome.songPitch;
      out.songRhythm += c.genome.songRhythm;
      out.danceStyle += c.genome.danceStyle;
      sinSeason += Math.sin(c.genome.breedSeason * Math.PI * 2);
      cosSeason += Math.cos(c.genome.breedSeason * Math.PI * 2);
      for (let i = 0; i < 8; i++) out.geneticSeq[i] += c.genome.geneticSeq[i];
    }
    out.coatTone /= n;
    out.earTailSize /= n;
    out.bodySize /= n;
    out.crestMark /= n;
    out.songPitch /= n;
    out.songRhythm /= n;
    out.danceStyle /= n;
    out.breedSeason = ((Math.atan2(sinSeason, cosSeason) / (Math.PI * 2)) + 1) % 1;
    for (let i = 0; i < 8; i++) out.geneticSeq[i] /= n;
    return out;
  }

  public getSnapshot(): SimSnapshot {
    let objectiveStep = 'STEP 1 · ISOLATE';
    let objectiveText = 'Raise a Canyon Ridge or Carve a River across the valley to cut Gene Flow to 0%.';
    let showQuickSplit = !this.grid.hasAnyBarrier();

    if (this.metrics.barrierTestResult === 'confirmed') {
      objectiveStep = 'SPECIATION PROVEN';
      objectiveText = 'Both species coexist without interbreeding! Try Island Hopping or Volcanic Ash to radiate a 3rd species.';
      showQuickSplit = false;
    } else if (this.metrics.speciationAchieved) {
      objectiveStep = 'STEP 3 · TEST';
      objectiveText = '100% Reproductive Isolation reached! Use Remove Barrier to lower the canyon and verify they do not merge.';
      showQuickSplit = false;
    } else if (this.grid.regionCount >= 2) {
      objectiveStep = 'STEP 2 · DIVERGE';
      objectiveText = `Gene Flow cut! Shift Climates, add Predators, or speed up (2x–4x) until Isolation hits 100% (${this.metrics.combined}%).`;
      showQuickSplit = false;
    } else if (this.metrics.barrierTestResult === 'merged') {
      objectiveStep = 'MERGED BACK';
      objectiveText = 'Barrier lowered too early—populations interbred! Rebuild the barrier and let isolation reach 100%.';
      showQuickSplit = true;
    }

    return {
      millennia: this.millennia,
      population: this.creatures.length,
      speed: this.speed,
      speciesMode: this.speciesMode,
      metrics: { ...this.metrics },
      branches: this.branches.map((b) => ({ ...b })),
      objectiveText,
      objectiveStep,
      showQuickSplit,
    };
  }
}
