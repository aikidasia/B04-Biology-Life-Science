import type {
  BarrierType,
  ClimateType,
  IsolationScores,
  LineageSample,
  MuseumEntry,
  OrganismMode,
  PopulationTraits,
  RadicalMutation,
  ReconnectionResult,
  SimSnapshot,
  ValleySide,
} from '../types';

export const RADICAL_MUTATIONS: RadicalMutation[] = [
  {
    id: 'gliding_patagium',
    name: 'Gliding Patagium Membrane',
    organism: 'squirrel',
    description: 'Furry wrist-to-ankle gliding folds allow dramatic leaps across canyon updrafts.',
    dominoTitle: 'Canopy Pollinator Boom',
    dominoEffect: 'Gliding squirrels disperse high-canopy pine cones across cliff ledges, sparking a vertical forest bloom.',
    colorTint: 0xffd59a,
    sizeBonus: 1.12,
  },
  {
    id: 'ultrasonic_trill',
    name: 'Ultrasonic Canyon Duet',
    organism: 'squirrel',
    description: 'High-frequency acoustic harmonics echo off sandstone walls to warn kin of hawks.',
    dominoTitle: 'Raptor Niche Shift',
    dominoEffect: 'Canyon hawks fail ambush hunts and shift prey toward desert reptiles, letting meadow wildflowers flourish.',
    colorTint: 0x9ef0ff,
    sizeBonus: 1.04,
  },
  {
    id: 'cactus_alkaloid',
    name: 'Cactus Alkaloid Immunity',
    organism: 'squirrel',
    description: 'Specialized gut enzymes unlock toxic prickly-pear nectar as an exclusive drought food.',
    dominoTitle: 'Desert Flora Radiation',
    dominoEffect: 'Protected cactus groves expand along the mesa rim, creating cool micro-habitats for lizards and insects.',
    colorTint: 0xff9f6e,
    sizeBonus: 1.08,
  },
  {
    id: 'bioluminescent_crest',
    name: 'Iridescent Courtship Crest',
    organism: 'cichlid',
    description: 'Reflective guanine scales flash rhythmic ultraviolet pulses in deep twilight waters.',
    dominoTitle: 'Twilight Reef Radiation',
    dominoEffect: 'Deep-water courtship drives rapid cichlid niche partitioning across sunlit shallows and rocky depths.',
    colorTint: 0x8be8ff,
    sizeBonus: 1.1,
  },
  {
    id: 'crushing_pharyngeal',
    name: 'Shell-Crushing Pharyngeal Jaw',
    organism: 'cichlid',
    description: 'Reinforced throat jaws crack hard lake snails unreachable by ancestral cousins.',
    dominoTitle: 'Algal Grazer Cascade',
    dominoEffect: 'Reduced snail grazing allows lush submerged reed meadows to expand and clarify the lake water.',
    colorTint: 0xffb074,
    sizeBonus: 1.14,
  },
  {
    id: 'mouthbrooding_guard',
    name: 'Vocal Mouthbrooding Guard',
    organism: 'cichlid',
    description: 'Parents shelter fry inside their mouths while humming low-frequency territory pulses.',
    dominoTitle: 'Predator Pike Decline',
    dominoEffect: 'High fry survival reshapes the lake food web, stabilizing plankton blooms and shoreline reeds.',
    colorTint: 0xc2a8ff,
    sizeBonus: 1.06,
  },
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function createAncestralTraits(): PopulationTraits {
  return {
    climate: 'meadow',
    morphAxis: 0,
    bodySize: 1.0,
    crestSize: 0.25,
    tailVolume: 0.5,
    songBeats: 3.5,
    songPitch: 1.0,
    breedingMonth: 4.0, // April
    geneticVector: 0,
    predatorPressure: 0.2,
    radicalMutationId: null,
  };
}

function circularMonthDiff(a: number, b: number): number {
  const diff = Math.abs(((a % 12) + 12) % 12 - ((b % 12) + 12) % 12);
  return Math.min(diff, 12 - diff);
}

export class EvolutionSim {
  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public organism: OrganismMode = 'squirrel';
  public barrierType: BarrierType = 'none';
  public barrierStrength = 0; // 0..1
  public millennia = 0;
  public geneFlow = 100;
  public divergence = 0;
  public isolation: IsolationScores = { behavioral: 0, temporal: 0, genetic: 0 };
  public west: PopulationTraits = createAncestralTraits();
  public east: PopulationTraits = createAncestralTraits();
  public speciated = false;
  public reconnecting = false;
  public reconnectTimer = 0;
  public timeScale = 1;
  public paused = false;
  public score = 0;
  public activeDomino: string | null = null;
  public lineageHistory: LineageSample[] = [];
  public catalog: MuseumEntry[] = [];

  private sampleAccum = 0;
  private mutationAccum = 0;
  private preReconnectBarrier: BarrierType = 'none';
  private preReconnectStrength = 0;

  public onMutationEvent?: (side: ValleySide, message: string) => void;
  public onReconnectComplete?: (result: ReconnectionResult) => void;

  constructor() {
    this.resetRun('squirrel');
  }

  public resetRun(organism: OrganismMode = this.organism): void {
    this.organism = organism;
    this.barrierType = 'none';
    this.barrierStrength = 0;
    this.millennia = 0;
    this.geneFlow = 100;
    this.divergence = 0;
    this.isolation = { behavioral: 0, temporal: 0, genetic: 0 };
    this.west = createAncestralTraits();
    this.east = createAncestralTraits();
    this.speciated = false;
    this.reconnecting = false;
    this.reconnectTimer = 0;
    this.activeDomino = null;
    this.sampleAccum = 0;
    this.mutationAccum = 0;
    this.lineageHistory = [
      { millennia: 0, divergence: 0, geneFlow: 100, speciated: false },
    ];
  }

  public setBarrier(type: BarrierType, strength?: number): void {
    this.barrierType = type;
    if (type === 'none') {
      this.barrierStrength = 0;
    } else if (typeof strength === 'number') {
      this.barrierStrength = clamp(strength, 0, 1);
    } else if (this.barrierStrength < 0.25) {
      this.barrierStrength = 0.85;
    }
  }

  public setBarrierStrength(strength: number): void {
    this.barrierStrength = clamp(strength, 0, 1);
    if (this.barrierStrength <= 0.02) {
      this.barrierStrength = 0;
      this.barrierType = 'none';
    } else if (this.barrierType === 'none') {
      this.barrierType = 'canyon';
    }
  }

  public setClimate(side: ValleySide, climate: ClimateType): void {
    const pop = side === 'west' ? this.west : this.east;
    pop.climate = climate;
    pop.predatorPressure = climate === 'arid' ? 0.65 : climate === 'alpine' ? 0.5 : 0.25;
  }

  public applyRadicalMutation(mutationId: string): RadicalMutation | null {
    const mut = RADICAL_MUTATIONS.find((m) => m.id === mutationId);
    if (!mut) return null;
    this.east.radicalMutationId = mut.id;
    this.east.bodySize = clamp(this.east.bodySize * mut.sizeBonus, 0.85, 1.32);
    this.activeDomino = `${mut.dominoTitle}: ${mut.dominoEffect}`;
    this.score += 250;

    // Attach to latest museum entry if present
    if (this.catalog.length > 0) {
      this.catalog[0].radicalMutationName = mut.name;
      this.catalog[0].dominoEffect = this.activeDomino;
    }
    return mut;
  }

  public startReconnectionTest(): ReconnectionResult | null {
    if (this.reconnecting) return null;
    this.preReconnectBarrier = this.barrierType;
    this.preReconnectStrength = this.barrierStrength;
    // Lower physical barrier so both populations meet in the contact zone
    this.barrierType = 'none';
    this.barrierStrength = 0;
    this.reconnecting = true;
    this.reconnectTimer = 2.6;
    return null;
  }

  public evaluateReconnectionNow(): ReconnectionResult {
    this.reconnecting = false;
    this.reconnectTimer = 0;

    const maxIso = Math.max(
      this.isolation.behavioral,
      this.isolation.temporal,
      this.isolation.genetic
    );
    const dominantIsolation: 'Behavioral' | 'Temporal' | 'Genetic' =
      this.isolation.behavioral >= this.isolation.temporal &&
      this.isolation.behavioral >= this.isolation.genetic
        ? 'Behavioral'
        : this.isolation.temporal >= this.isolation.genetic
          ? 'Temporal'
          : 'Genetic';

    const isolatedEnough = this.divergence >= 75 || maxIso >= 80;

    if (isolatedEnough) {
      this.speciated = true;
      this.geneFlow = 0;
      this.divergence = Math.max(this.divergence, 100);
      this.score += 500 + Math.round(this.divergence * 5);

      const entry = this.buildMuseumEntry(dominantIsolation);
      this.catalog.unshift(entry);
      this.lineageHistory.push({
        millennia: this.millennia,
        divergence: 100,
        geneFlow: 0,
        speciated: true,
      });

      const result: ReconnectionResult = {
        speciated: true,
        dominantIsolation,
        reason: `Reproductive isolation confirmed via ${dominantIsolation} incompatibility! Even without a barrier, the two populations no longer interbreed.`,
        entry,
      };
      this.onReconnectComplete?.(result);
      return result;
    } else {
      // Interbreeding resumes and homogenizes traits
      this.geneFlow = 85;
      this.divergence = Math.max(5, this.divergence * 0.45);
      this.isolation.behavioral *= 0.5;
      this.isolation.temporal *= 0.5;
      this.isolation.genetic *= 0.55;
      // Blend traits halfway back toward average
      const avgMorph = (this.west.morphAxis + this.east.morphAxis) * 0.5;
      this.west.morphAxis = this.west.morphAxis * 0.45 + avgMorph * 0.55;
      this.east.morphAxis = this.east.morphAxis * 0.45 + avgMorph * 0.55;
      const avgBeats = (this.west.songBeats + this.east.songBeats) * 0.5;
      this.west.songBeats = this.west.songBeats * 0.45 + avgBeats * 0.55;
      this.east.songBeats = this.east.songBeats * 0.45 + avgBeats * 0.55;

      const result: ReconnectionResult = {
        speciated: false,
        dominantIsolation,
        reason: `Not yet isolated (${Math.round(this.divergence)}% divergence). Populations interbred in the contact zone and gene flow surged! Raise a barrier longer or contrast climates.`,
      };
      this.onReconnectComplete?.(result);
      return result;
    }
  }

  private buildMuseumEntry(
    dominantIsolation: 'Behavioral' | 'Temporal' | 'Genetic'
  ): MuseumEntry {
    const isSquirrel = this.organism === 'squirrel';
    const genus = isSquirrel ? 'Sciurus' : 'Haplochromis';
    const epithetMap: Record<ClimateType, [string, string]> = isSquirrel
      ? {
          meadow: ['vallensis', 'Valley Squirrel'],
          arid: ['mesarufus', 'Red-Mesa Tuft Squirrel'],
          alpine: ['alpinus', 'Alpine Shadow Squirrel'],
        }
      : {
          meadow: ['limnaeus', 'Basin Cichlid'],
          arid: ['ignis', 'Crimson Reef Cichlid'],
          alpine: ['azureus', 'Deep-Cobalt Cichlid'],
        };

    const [wEpithet, wCommon] = epithetMap[this.west.climate];
    let [eEpithet, eCommon] = epithetMap[this.east.climate];
    if (eEpithet === wEpithet) {
      eEpithet = isSquirrel ? 'canyonis' : 'sonorus';
      eCommon = isSquirrel ? 'Canyon-Song Squirrel' : 'Echo-Rhythm Cichlid';
    }

    return {
      id: `sp_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      timestamp: Date.now(),
      organism: this.organism,
      westSpeciesName: `${genus} ${wEpithet}`,
      eastSpeciesName: `${genus} ${eEpithet}`,
      westCommonName: wCommon,
      eastCommonName: eCommon,
      westClimate: this.west.climate,
      eastClimate: this.east.climate,
      barrierUsed:
        this.preReconnectBarrier !== 'none'
          ? this.preReconnectBarrier
          : 'sympatric',
      millenniaTaken: Math.max(1, Math.round(this.millennia)),
      dominantIsolation,
      divergenceAtSplit: Math.round(this.divergence),
      radicalMutationName: null,
      dominoEffect: null,
    };
  }

  public step(rawDt: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    const dt = clamp(rawDt, 0, 0.1) * this.timeScale;
    if (dt <= 0) return;

    // Handle active reconnection test countdown
    if (this.reconnecting) {
      this.reconnectTimer -= rawDt; // real-time countdown so player watches contact zone
      if (this.reconnectTimer <= 0) {
        this.evaluateReconnectionNow();
      }
      return;
    }

    // Advance millennia (1 real second at 1x = 12 kyr)
    this.millennia += dt * 12;

    // 1. Compute effective Gene Flow (0..100)
    let barrierCut = 0;
    if (this.barrierType === 'canyon') {
      barrierCut = this.barrierStrength * 98;
    } else if (this.barrierType === 'river') {
      // Rivers strongly block squirrels, moderately partition cichlids by current depth
      barrierCut = this.barrierStrength * (this.organism === 'squirrel' ? 92 : 76);
    } else if (this.barrierType === 'sympatric') {
      // Sympatric mating-song & niche shift cuts effective gene flow via assortative mating
      barrierCut = this.barrierStrength * 84;
    }

    const reproductiveBlock = this.speciated
      ? 100
      : Math.max(
          this.isolation.behavioral * 0.72,
          this.isolation.temporal * 0.72,
          this.isolation.genetic * 0.85
        );

    const targetGeneFlow = this.speciated
      ? 0
      : clamp(100 - Math.max(barrierCut, reproductiveBlock), 0, 100);

    this.geneFlow += (targetGeneFlow - this.geneFlow) * clamp(dt * 2.5, 0, 1);

    const isolationFactor = clamp((100 - this.geneFlow) / 100, 0, 1);
    const climateContrast = this.west.climate !== this.east.climate ? 1.55 : 0.95;

    // 2. Evolve West & East Traits
    this.evolveSide(this.west, 'west', dt, isolationFactor);
    this.evolveSide(this.east, 'east', dt, isolationFactor);

    // 3. Gene flow homogenizes traits when valley is open
    if (this.geneFlow > 18 && !this.speciated) {
      const mix = ((this.geneFlow - 18) / 82) * dt * 0.45;
      const blend = (a: number, b: number): [number, number] => {
        const m = (a + b) * 0.5;
        return [a + (m - a) * mix, b + (m - b) * mix];
      };
      [this.west.morphAxis, this.east.morphAxis] = blend(
        this.west.morphAxis,
        this.east.morphAxis
      );
      [this.west.songBeats, this.east.songBeats] = blend(
        this.west.songBeats,
        this.east.songBeats
      );
      [this.west.songPitch, this.east.songPitch] = blend(
        this.west.songPitch,
        this.east.songPitch
      );
      [this.west.geneticVector, this.east.geneticVector] = blend(
        this.west.geneticVector,
        this.east.geneticVector
      );
      [this.west.breedingMonth, this.east.breedingMonth] = blend(
        this.west.breedingMonth,
        this.east.breedingMonth
      );
    }

    // 4. Update Isolation Mechanisms (0..100)
    if (isolationFactor > 0.25) {
      const sympatricBoost = this.barrierType === 'sympatric' ? 1.85 : 1.0;
      const riverBoost = this.barrierType === 'river' ? 1.25 : 1.0;

      // Behavioral: mating-song rhythm & pitch divergence
      const songDiff =
        Math.abs(this.west.songBeats - this.east.songBeats) * 14 +
        Math.abs(this.west.songPitch - this.east.songPitch) * 60;
      const behRate =
        dt * isolationFactor * (3.2 * sympatricBoost + songDiff * 0.08);
      this.isolation.behavioral = clamp(this.isolation.behavioral + behRate, 0, 100);

      // Temporal: breeding season divergence (accelerated by climate contrast)
      const monthDiff = circularMonthDiff(
        this.west.breedingMonth,
        this.east.breedingMonth
      );
      const tempRate =
        dt *
        isolationFactor *
        climateContrast *
        (2.6 * riverBoost + monthDiff * 0.45);
      this.isolation.temporal = clamp(this.isolation.temporal + tempRate, 0, 100);

      // Genetic: steady accumulation of independent mutations & chromosomal drift
      const genDiff = Math.abs(this.west.geneticVector - this.east.geneticVector);
      const genRate =
        dt * isolationFactor * climateContrast * (2.4 + genDiff * 0.03);
      this.isolation.genetic = clamp(this.isolation.genetic + genRate, 0, 100);
    } else if (!this.speciated) {
      // High gene flow erodes incomplete isolation
      const erode = dt * (1 - isolationFactor) * 4.5;
      this.isolation.behavioral = clamp(this.isolation.behavioral - erode, 0, 100);
      this.isolation.temporal = clamp(this.isolation.temporal - erode, 0, 100);
      this.isolation.genetic = clamp(this.isolation.genetic - erode * 0.6, 0, 100);
    }

    // 5. Overall Divergence %
    const computedDiv =
      this.isolation.behavioral * 0.34 +
      this.isolation.temporal * 0.3 +
      this.isolation.genetic * 0.36;
    this.divergence = this.speciated
      ? 100
      : clamp(computedDiv, 0, 100);

    // Passive score ticks for active divergence
    if (isolationFactor > 0.4) {
      this.score += dt * 4;
    }

    // 6. Periodic organic mutation notifications
    this.mutationAccum += dt;
    if (this.mutationAccum >= 5.5 && isolationFactor > 0.45 && !this.speciated) {
      this.mutationAccum = 0;
      const side: ValleySide = Math.random() < 0.5 ? 'west' : 'east';
      const pop = side === 'west' ? this.west : this.east;
      const msg = this.describeMutation(side, pop);
      this.onMutationEvent?.(side, msg);
    }

    // 7. Record Cladogram Timeline samples
    this.sampleAccum += dt;
    if (this.sampleAccum >= 0.9) {
      this.sampleAccum = 0;
      this.lineageHistory.push({
        millennia: this.millennia,
        divergence: this.divergence,
        geneFlow: this.geneFlow,
        speciated: this.speciated,
      });
      if (this.lineageHistory.length > 64) {
        this.lineageHistory.shift();
      }
    }
  }

  private evolveSide(
    pop: PopulationTraits,
    side: ValleySide,
    dt: number,
    isolationFactor: number
  ): void {
    const dir = side === 'west' ? -1 : 1;
    const rate = dt * (0.25 + isolationFactor * 0.85);

    // Target morphology by climate
    const targetMorph =
      pop.climate === 'arid' ? -1 : pop.climate === 'alpine' ? 1 : dir * 0.25 * isolationFactor;
    pop.morphAxis += (targetMorph - pop.morphAxis) * clamp(rate * 0.55, 0, 1);

    const targetSize =
      pop.climate === 'alpine' ? 1.16 : pop.climate === 'arid' ? 0.9 : 1.0;
    pop.bodySize += (targetSize - pop.bodySize) * clamp(rate * 0.4, 0, 1);

    const targetCrest = pop.climate === 'arid' ? 0.95 : pop.climate === 'alpine' ? 0.35 : 0.5;
    pop.crestSize += (targetCrest - pop.crestSize) * clamp(rate * 0.45, 0, 1);

    const targetTail = pop.climate === 'alpine' ? 0.95 : pop.climate === 'arid' ? 0.2 : 0.55;
    pop.tailVolume += (targetTail - pop.tailVolume) * clamp(rate * 0.45, 0, 1);

    // Mating song rhythm & pitch drift apart when isolated
    if (isolationFactor > 0.2) {
      const targetBeats = side === 'west' ? 2.0 : 6.0;
      const targetPitch = side === 'west' ? 0.78 : 1.34;
      const songSpeed =
        this.barrierType === 'sympatric' ? rate * 0.55 : rate * 0.28;
      pop.songBeats += (targetBeats - pop.songBeats) * clamp(songSpeed, 0, 1);
      pop.songPitch += (targetPitch - pop.songPitch) * clamp(songSpeed, 0, 1);

      // Breeding season shifts based on climate
      const targetMonth =
        pop.climate === 'arid'
          ? 2.0 // Early spring before heat
          : pop.climate === 'alpine'
            ? 7.5 // Mid summer thaw
            : side === 'west'
              ? 3.5
              : 6.0;
      pop.breedingMonth += (targetMonth - pop.breedingMonth) * clamp(rate * 0.3, 0, 1);

      // Independent genetic drift
      pop.geneticVector = clamp(
        pop.geneticVector + dir * dt * isolationFactor * 3.8,
        -100,
        100
      );
    }
  }

  private describeMutation(side: ValleySide, pop: PopulationTraits): string {
    const label = side === 'west' ? 'West' : 'East';
    if (this.organism === 'squirrel') {
      if (pop.climate === 'arid') {
        return `${label} Mutation: Sandy heat-reflective coat & longer ear tufts selected!`;
      }
      if (pop.climate === 'alpine') {
        return `${label} Mutation: Dense dark alpine fur & bushy insulated tail emerged!`;
      }
      return `${label} Mutation: Distinct ${Math.round(pop.songBeats)}-beat mating-song chirp rhythm fixed!`;
    } else {
      if (pop.climate === 'arid') {
        return `${label} Mutation: Vivid crimson courtship scales adapted to bright shallows!`;
      }
      if (pop.climate === 'alpine') {
        return `${label} Mutation: Deep cobalt-blue scales & broad fins adapted to cool depths!`;
      }
      return `${label} Mutation: Divergent breeding-season timing shifted to Month ${Math.round(pop.breedingMonth) + 1}!`;
    }
  }

  public getSnapshot(): SimSnapshot {
    return {
      screen: this.screen,
      organism: this.organism,
      barrierType: this.barrierType,
      barrierStrength: this.barrierStrength,
      millennia: this.millennia,
      geneFlow: this.geneFlow,
      divergence: this.divergence,
      isolation: { ...this.isolation },
      west: { ...this.west },
      east: { ...this.east },
      speciated: this.speciated,
      reconnecting: this.reconnecting,
      reconnectTimer: this.reconnectTimer,
      timeScale: this.timeScale,
      paused: this.paused,
      score: Math.round(this.score),
      speciesCatalogCount: this.catalog.length,
      activeDomino: this.activeDomino,
      lineageHistory: this.lineageHistory,
    };
  }
}
