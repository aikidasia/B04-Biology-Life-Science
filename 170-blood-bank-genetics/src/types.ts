export type BloodType = 'A' | 'B' | 'AB' | 'O';

export type StationId = 'blood_bank' | 'greenhouse';

export type DisasterType = 'none' | 'ambulance_rush' | 'power_outage' | 'weed_outbreak';

export type FlowerVariety = 'red' | 'white' | 'pink' | 'mutant';

export interface BloodProfile {
  type: BloodType;
  genotypes: string[];
  antigens: string[];
  antibodies: string[];
  antigenLabel: string;
  antibodyLabel: string;
  roleTag: string;
}

export interface TransfusionResult {
  safe: boolean;
  reason: string;
  clumpingAntibody?: string;
  attackedAntigen?: string;
}

export interface PatientCase {
  id: number;
  slotIndex: number;
  name: string;
  portraitFrame: number;
  bloodType: BloodType;
  genotype: string;
  isTrauma: boolean;
  timeRemaining: number;
  maxTime: number;
}

export interface DonorBagData {
  id: number;
  slotIndex: number;
  bloodType: BloodType;
  genotype: string;
}

export interface FlowerOrder {
  target: FlowerVariety;
  label: string;
  genotypeHint: string;
  rewardScore: number;
  rewardTrust: number;
}

export interface GameHandleState {
  screen: 'title' | 'playing' | 'gameover';
  station: StationId;
  score: number;
  bestScore: number;
  trust: number;
  lives: number;
  wave: number;
  transfusions: number;
  blooms: number;
  mutants: number;
  disaster: DisasterType;
  disasterTimeLeft: number;
  activePatients: number;
  activeWeeds: number;
  player: {
    x: number;
    y: number;
    selectedBagType: BloodType | null;
  };
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  switchStation(station: StationId): void;
  triggerDisaster(type: DisasterType): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
      };
      gamepad?: {
        setControls(config: unknown): void;
      };
    };
  }
}
