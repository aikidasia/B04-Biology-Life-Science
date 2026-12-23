import { SeasonConfig, WeatherType } from './types';

export const MAX_SEASONS = 20;

export const SEASON_SCHEDULE: SeasonConfig[] = [
  {
    season: 1,
    weather: 'berry_boom',
    label: 'Rainy Berry Boom',
    badgeClass: '',
    berryRate: 1.35,
    seedRate: 0.65,
    hawkActivity: 0.15,
    tideRise: false,
    windStrength: 0.1,
    heatDrain: 0.0,
    summaryHint: 'Gentle rains burst the shrubs with soft ruby berries and nectar.'
  },
  {
    season: 2,
    weather: 'berry_boom',
    label: 'Lush Berry Season',
    badgeClass: '',
    berryRate: 1.45,
    seedRate: 0.55,
    hawkActivity: 0.25,
    tideRise: false,
    windStrength: 0.12,
    heatDrain: 0.0,
    summaryHint: 'Abundant berries reward nimble, slender-beaked foragers.'
  },
  {
    season: 3,
    weather: 'drought',
    label: 'Hard-Seed Drought',
    badgeClass: 'drought',
    berryRate: 0.22,
    seedRate: 1.45,
    hawkActivity: 0.35,
    tideRise: false,
    windStrength: 0.2,
    heatDrain: 0.25,
    summaryHint: 'Dry trade winds wither soft fruit; only thick-shelled thorny seeds endure.'
  },
  {
    season: 4,
    weather: 'drought',
    label: 'Severe Drought',
    badgeClass: 'drought',
    berryRate: 0.12,
    seedRate: 1.55,
    hawkActivity: 0.45,
    tideRise: false,
    windStrength: 0.25,
    heatDrain: 0.35,
    summaryHint: 'Drought deepens! Only deep, heavy beaks can crack the woody nuts.'
  },
  {
    season: 5,
    weather: 'monsoon',
    label: 'Monsoon Deluge',
    badgeClass: 'monsoon',
    berryRate: 1.4,
    seedRate: 0.25,
    hawkActivity: 0.15,
    tideRise: false,
    windStrength: 0.4,
    heatDrain: 0.0,
    summaryHint: 'Torrential monsoons rot hard nuts on the ground while tender shoots explode.'
  },
  {
    season: 6,
    weather: 'rising_tides',
    label: 'Rising Tides',
    badgeClass: 'monsoon',
    berryRate: 1.0,
    seedRate: 0.85,
    hawkActivity: 0.5,
    tideRise: true,
    windStrength: 0.25,
    heatDrain: 0.0,
    summaryHint: 'High tides flood low coastal patches, crowding birds onto rocky ledges.'
  },
  {
    season: 7,
    weather: 'volcanic_ash',
    label: 'Volcanic Ash Fall',
    badgeClass: 'ash',
    berryRate: 0.1,
    seedRate: 1.35,
    hawkActivity: 0.3,
    tideRise: false,
    windStrength: 0.3,
    heatDrain: 0.2,
    summaryHint: 'Ash blankets soft blossoms; hardy thorny seed pods remain the sole meal.'
  },
  {
    season: 8,
    weather: 'heatwave',
    label: 'Scorching Heatwave',
    badgeClass: 'danger',
    berryRate: 0.35,
    seedRate: 1.3,
    hawkActivity: 0.55,
    tideRise: false,
    windStrength: 0.15,
    heatDrain: 0.85,
    summaryHint: 'Blistering heat dries up shallow springs, draining energy across the flock.'
  },
  {
    season: 9,
    weather: 'berry_boom',
    label: 'Rainy Berry Boom',
    badgeClass: '',
    berryRate: 1.5,
    seedRate: 0.45,
    hawkActivity: 0.25,
    tideRise: false,
    windStrength: 0.1,
    heatDrain: 0.0,
    summaryHint: 'Warm rains restore emerald berry shrubs across the volcanic terraces.'
  },
  {
    season: 10,
    weather: 'windstorm',
    label: 'Gale Windstorm',
    badgeClass: 'monsoon',
    berryRate: 0.85,
    seedRate: 0.55,
    hawkActivity: 0.4,
    tideRise: false,
    windStrength: 0.95,
    heatDrain: 0.1,
    summaryHint: 'Fierce gusts sweep loose seeds away; agile birds cling to sheltered bushes.'
  },
  {
    season: 11,
    weather: 'drought',
    label: 'Hard-Seed Drought',
    badgeClass: 'drought',
    berryRate: 0.2,
    seedRate: 1.5,
    hawkActivity: 0.5,
    tideRise: false,
    windStrength: 0.2,
    heatDrain: 0.3,
    summaryHint: 'Rain clouds bypass the archipelago, leaving tough woody seed pods.'
  },
  {
    season: 12,
    weather: 'volcanic_ash',
    label: 'Volcanic Ash Fall',
    badgeClass: 'ash',
    berryRate: 0.08,
    seedRate: 1.4,
    hawkActivity: 0.35,
    tideRise: false,
    windStrength: 0.35,
    heatDrain: 0.25,
    summaryHint: 'A distant caldera vents ash; only heavy-beaked seed crackers thrive.'
  },
  {
    season: 13,
    weather: 'monsoon',
    label: 'Monsoon Deluge',
    badgeClass: 'monsoon',
    berryRate: 1.45,
    seedRate: 0.2,
    hawkActivity: 0.2,
    tideRise: true,
    windStrength: 0.45,
    heatDrain: 0.0,
    summaryHint: 'Soaking monsoons rot hard nuts and raise coastal water levels.'
  },
  {
    season: 14,
    weather: 'berry_boom',
    label: 'Nectar & Berry Bloom',
    badgeClass: '',
    berryRate: 1.5,
    seedRate: 0.5,
    hawkActivity: 0.45,
    tideRise: false,
    windStrength: 0.12,
    heatDrain: 0.0,
    summaryHint: 'Sunlit blooms feed slender-beaked finches while hawks patrol the cliffs.'
  },
  {
    season: 15,
    weather: 'heatwave',
    label: 'Relentless Heatwave',
    badgeClass: 'danger',
    berryRate: 0.25,
    seedRate: 1.4,
    hawkActivity: 0.65,
    tideRise: false,
    windStrength: 0.18,
    heatDrain: 0.95,
    summaryHint: 'Parched watering holes and patrolling hawks test every finch.'
  },
  {
    season: 16,
    weather: 'windstorm',
    label: 'Coastal Windstorm',
    badgeClass: 'monsoon',
    berryRate: 0.75,
    seedRate: 0.7,
    hawkActivity: 0.45,
    tideRise: false,
    windStrength: 0.9,
    heatDrain: 0.1,
    summaryHint: 'Salt gales scatter seeds down the slopes; only well-fed birds endure.'
  },
  {
    season: 17,
    weather: 'drought',
    label: 'Severe Drought',
    badgeClass: 'drought',
    berryRate: 0.12,
    seedRate: 1.55,
    hawkActivity: 0.6,
    tideRise: false,
    windStrength: 0.22,
    heatDrain: 0.4,
    summaryHint: 'Cracked earth and thorny scrub push heavy-beak alleles to the fore.'
  },
  {
    season: 18,
    weather: 'rising_tides',
    label: 'High Spring Tides',
    badgeClass: 'monsoon',
    berryRate: 1.15,
    seedRate: 0.75,
    hawkActivity: 0.55,
    tideRise: true,
    windStrength: 0.3,
    heatDrain: 0.0,
    summaryHint: 'Surging tides cover lowland scrub, forcing flocks onto upland ridges.'
  },
  {
    season: 19,
    weather: 'berry_boom',
    label: 'Late Rainy Boom',
    badgeClass: '',
    berryRate: 1.35,
    seedRate: 0.65,
    hawkActivity: 0.35,
    tideRise: false,
    windStrength: 0.12,
    heatDrain: 0.0,
    summaryHint: 'A burst of soft berries tests whether thin-beak alleles survived.'
  },
  {
    season: 20,
    weather: 'drought',
    label: 'Final Dry Season',
    badgeClass: 'drought',
    berryRate: 0.25,
    seedRate: 1.45,
    hawkActivity: 0.5,
    tideRise: false,
    windStrength: 0.2,
    heatDrain: 0.35,
    summaryHint: 'Final season of the expedition—logging the evolved beak distribution.'
  }
];

export function getSeasonConfig(seasonNum: number): SeasonConfig {
  const idx = ((seasonNum - 1) % SEASON_SCHEDULE.length + SEASON_SCHEDULE.length) % SEASON_SCHEDULE.length;
  return SEASON_SCHEDULE[idx];
}

export function buildFieldNote(params: {
  season: number;
  weather: WeatherType;
  meanBeak: number;
  prevMeanBeak: number | null;
  barrierActive: boolean;
  leftMean: number | null;
  rightMean: number | null;
  warmingTrend: number;
}): string {
  const { season, weather, meanBeak, prevMeanBeak, barrierActive, leftMean, rightMean, warmingTrend } = params;

  if (barrierActive && leftMean !== null && rightMean !== null) {
    const gap = Math.abs(rightMean - leftMean);
    if (gap >= 1.2) {
      return `Speciation in progress! West Cove (${leftMean.toFixed(1)}mm) & East Ridge (${rightMean.toFixed(1)}mm) have diverged by ${gap.toFixed(1)}mm across the volcanic barrier.`;
    }
    return `Island split: West Cove favors soft berries (${leftMean.toFixed(1)}mm) while rain-shadowed East Ridge favors hard seeds (${rightMean.toFixed(1)}mm).`;
  }

  if (prevMeanBeak !== null) {
    const delta = meanBeak - prevMeanBeak;
    if (delta >= 0.35) {
      return `Season ${season}: Thick-beaked survivors dominated reproduction, shifting the flock average up +${delta.toFixed(1)}mm to ${meanBeak.toFixed(1)}mm.`;
    }
    if (delta <= -0.35) {
      return `Season ${season}: Slender-beaked finches thrived on soft food, shifting the next generation down ${delta.toFixed(1)}mm to ${meanBeak.toFixed(1)}mm.`;
    }
  }

  if (warmingTrend >= 60 && season >= 8) {
    return `Warming trend (${warmingTrend}%) is permanently drying flora toward thorny scrub, favoring thicker beaks (${meanBeak.toFixed(1)}mm).`;
  }

  const cfg = getSeasonConfig(season);
  return cfg.summaryHint;
}
