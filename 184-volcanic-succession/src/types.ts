export type ScenarioId = 'primary' | 'secondary';

export type SpeciesId = 'lichen' | 'grass' | 'shrub' | 'pine' | 'oak';

export type WeatherKind = 'sunny' | 'rain' | 'ash';

export type SuccessionStage =
  | 'Bare Basalt'
  | 'Charred Remnant'
  | 'Pioneer Stage'
  | 'Meadow & Shrubs'
  | 'Young Woodland'
  | 'Climax Woodland';

export interface SpeciesSpec {
  id: SpeciesId;
  name: string;
  textureKey: string;
  minSoil: number; // 0-100
  minShade: number; // 0-100 (optional preference)
  shadeTolerant: boolean;
  soilBuildRate: number; // soil added per year per mature unit
  nutrientRate: number; // nutrient glow added per year
  canopyContribution: number; // canopy % contribution at maturity
  growthRate: number; // fraction of maturity gained per year (base)
  maxHeightPx: number; // reference display height at world scale
  tooltip: string;
}

export interface IslandColumn {
  index: number;
  xNorm: number; // 0..1 across island span
  elevationNorm: number; // 0..1 hill height profile
  soilDepth: number; // 0..100
  nutrients: number; // 0..100
  moisture: number; // 0..100
  shade: number; // 0..100
  lichen: number; // 0..1 maturity
  grass: number; // 0..1
  shrub: number; // 0..1
  pine: number; // 0..1
  oak: number; // 0..1
  hasSnag: boolean;
  burnTimer: number; // >0 if currently experiencing spot fire
  beetleTimer: number; // >0 if targeted by beetle swarm
}

export interface EcologySnapshot {
  screen: 'title' | 'playing' | 'gameover';
  scenario: ScenarioId;
  year: number;
  maxYears: number;
  speed: number;
  selectedSpecies: SpeciesId;
  avgSoil: number;
  avgNutrients: number;
  canopyCover: number;
  biodiversity: number;
  stage: SuccessionStage;
  weather: WeatherKind;
  activeEvent: string | null;
  plantCount: number;
  faunaCount: number;
  score: number;
  lives: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: EcologySnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startScenario(id: ScenarioId): void;
  setSpeed(mult: number): void;
  selectSpecies(id: SpeciesId): void;
  disperseAtNorm(xNorm: number, species?: SpeciesId): boolean;
  triggerEvent(kind: 'rain' | 'ash' | 'beetle' | 'fire'): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
