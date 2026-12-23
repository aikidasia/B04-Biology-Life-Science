import EventEmitter from 'eventemitter3';
import {
  CROP_CONFIG,
  FERTILIZER_COST,
  IRRIGATE_COST,
  NUM_PLOTS,
  SEASONS,
  STARTING_COINS,
  UPGRADE_CONFIG,
  WETLAND_FILTER_RATES,
} from './config';
import {
  CropType,
  PlotState,
  PondState,
  ScreenMode,
  SeasonConfig,
  SeasonSummary,
  SimEventMap,
  ToolType,
  UpgradeKey,
  UpgradesState,
} from './types';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export class FarmSimulation {
  public events = new EventEmitter<SimEventMap>();

  public screen: ScreenMode = 'title';
  public paused = false;
  public selectedTool: ToolType = 'clover';

  public coins = STARTING_COINS;
  public score = 0;
  public seasonIndex = 0;
  public seasonElapsed = 0;

  public plots: PlotState[] = [];
  public pond: PondState = this.createInitialPond();
  public upgrades: UpgradesState = {
    soilLab: 0,
    seedVault: 0,
    wetlandBuffer: 0,
  };

  private seasonHarvests = 0;
  private seasonCoinsEarned = 0;
  private seasonRunoffEvents = 0;
  private runoffVisualAccum = 0;
  private n2VisualAccum = 0;
  private lowDoAlertCooldown = 0;
  private dryAlertCooldown = 0;
  private pestAlertCooldown = 0;

  constructor() {
    this.resetWorldForDemo();
  }

  private createInitialPond(): PondState {
    return {
      nitrate: 4,
      algaeBloom: 3,
      decayingAlgae: 1,
      dissolvedOxygen: 92,
      fishAlive: 5,
      lowOxygenTimer: 0,
    };
  }

  public getCurrentSeason(): SeasonConfig {
    return SEASONS[clamp(this.seasonIndex, 0, SEASONS.length - 1)];
  }

  public getSeasonTimeLeft(): number {
    return Math.max(0, this.getCurrentSeason().durationSec - this.seasonElapsed);
  }

  public resetWorldForDemo(): void {
    this.screen = 'title';
    this.paused = false;
    this.selectedTool = 'clover';
    this.coins = STARTING_COINS;
    this.score = 0;
    this.seasonIndex = 0;
    this.seasonElapsed = 0;
    this.seasonHarvests = 0;
    this.seasonCoinsEarned = 0;
    this.seasonRunoffEvents = 0;
    this.upgrades = { soilLab: 0, seedVault: 0, wetlandBuffer: 0 };
    this.pond = this.createInitialPond();

    this.plots = [
      this.makePlot(0, 'clover', 0.72, 58, 0, 74, 78),
      this.makePlot(1, 'wheat', 0.52, 66, 0, 56, 75),
      this.makePlot(2, null, 0, 26, 0, 42, 72),
      this.makePlot(3, null, 0, 74, 0, 62, 76),
      this.makePlot(4, 'marigold', 0.65, 50, 0, 58, 74),
    ];
    this.recomputeCompanionProtection();
    this.events.emit('state_changed');
  }

  public startNewGame(): void {
    this.resetWorldForDemo();
    this.screen = 'playing';
    this.events.emit('state_changed');
  }

  private makePlot(
    id: number,
    crop: CropType | null,
    growth: number,
    soilNitrogen: number,
    syntheticNitrate: number,
    soilBacteria: number,
    moisture: number
  ): PlotState {
    return {
      id,
      crop,
      growth,
      soilNitrogen,
      syntheticNitrate,
      soilBacteria,
      moisture,
      pestDamage: 0,
      hasPests: false,
      protectedByCompanion: false,
      lastCrop: null,
      matureNotified: growth >= 1,
    };
  }

  public selectTool(tool: ToolType): void {
    this.selectedTool = tool;
    this.events.emit('state_changed');
  }

  public interactPlot(plotId: number): boolean {
    if (this.screen !== 'playing') return false;
    const plot = this.plots[plotId];
    if (!plot) return false;

    // Auto-harvest any mature crop regardless of selected tool for smooth UX!
    if (plot.crop && plot.growth >= 1) {
      return this.harvestPlot(plot);
    }

    if (this.selectedTool === 'harvest') {
      if (!plot.crop) {
        this.events.emit('alert', {
          message: 'Plot is empty — select Clover, Wheat, or Marigold to plant.',
          severity: 'info',
        });
      } else {
        this.events.emit('alert', {
          message: `${CROP_CONFIG[plot.crop].label} is still growing (${Math.round(plot.growth * 100)}%).`,
          severity: 'info',
        });
      }
      return false;
    }

    if (this.selectedTool === 'irrigate') {
      if (plot.moisture >= 96) {
        this.events.emit('alert', {
          message: 'Soil is already well watered!',
          severity: 'info',
        });
        return false;
      }
      if (this.coins < IRRIGATE_COST) {
        this.events.emit('alert', {
          message: `Need $${IRRIGATE_COST} to irrigate!`,
          severity: 'warn',
        });
        return false;
      }
      this.coins -= IRRIGATE_COST;
      plot.moisture = 100;
      this.events.emit('irrigated', { plotId });
      this.events.emit('state_changed');
      return true;
    }

    if (this.selectedTool === 'fertilizer') {
      if (this.coins < FERTILIZER_COST) {
        this.events.emit('alert', {
          message: `Need $${FERTILIZER_COST} for Synthetic Fertilizer!`,
          severity: 'warn',
        });
        return false;
      }
      this.coins -= FERTILIZER_COST;
      plot.syntheticNitrate = clamp(plot.syntheticNitrate + 44, 0, 100);
      // Heavy synthetic fertilizer slightly stresses natural soil bacteria
      plot.soilBacteria = clamp(plot.soilBacteria - 6, 15, 100);
      this.events.emit('fertilized', { plotId });
      if (this.getCurrentSeason().rainIntensity >= 0.6) {
        this.events.emit('alert', {
          message: 'Warning: Rain will wash synthetic nitrate into the pond!',
          severity: 'warn',
        });
      }
      this.events.emit('state_changed');
      return true;
    }

    // Planting a crop
    const crop: CropType = this.selectedTool;
    if (plot.crop !== null) {
      this.events.emit('alert', {
        message: 'Wait for this crop to mature before replanting.',
        severity: 'info',
      });
      return false;
    }

    const cfg = CROP_CONFIG[crop];
    if (this.coins < cfg.cost) {
      this.events.emit('alert', {
        message: `Need $${cfg.cost} to plant ${cfg.label}!`,
        severity: 'warn',
      });
      return false;
    }

    this.coins -= cfg.cost;
    plot.crop = crop;
    plot.growth = 0.04;
    plot.pestDamage = 0;
    plot.hasPests = false;
    plot.matureNotified = false;
    this.recomputeCompanionProtection();
    this.events.emit('planted', { plotId, crop });
    this.events.emit('state_changed');
    return true;
  }

  public harvestAllMature(): number {
    if (this.screen !== 'playing') return 0;
    let count = 0;
    for (const plot of this.plots) {
      if (plot.crop && plot.growth >= 1) {
        if (this.harvestPlot(plot)) count++;
      }
    }
    return count;
  }

  private harvestPlot(plot: PlotState): boolean {
    if (!plot.crop || plot.growth < 1) return false;
    const crop = plot.crop;
    const cfg = CROP_CONFIG[crop];

    const seedYieldMult = 1 + this.upgrades.seedVault * 0.22;
    const rotationBonus =
      crop === 'wheat' && plot.lastCrop === 'clover' ? 1.2 : 1.0;
    const healthFactor = clamp(1 - plot.pestDamage * 0.45, 0.45, 1);

    const coinsEarned = Math.round(
      cfg.harvestCoins * seedYieldMult * rotationBonus * healthFactor
    );
    const scoreEarned = Math.round(
      cfg.harvestScore * seedYieldMult * rotationBonus * healthFactor
    );

    this.coins += coinsEarned;
    this.score += scoreEarned;
    this.seasonHarvests += 1;
    this.seasonCoinsEarned += coinsEarned;

    let bonusN = 0;
    if (cfg.tillOrganicN > 0) {
      const labMult = 1 + this.upgrades.soilLab * 0.25;
      bonusN = Math.round(cfg.tillOrganicN * labMult);
      plot.soilNitrogen = clamp(plot.soilNitrogen + bonusN, 0, 100);
      plot.soilBacteria = clamp(plot.soilBacteria + 14, 0, 100);
    }

    plot.lastCrop = crop;
    plot.crop = null;
    plot.growth = 0;
    plot.pestDamage = 0;
    plot.hasPests = false;
    plot.matureNotified = false;
    this.recomputeCompanionProtection();

    this.events.emit('harvested', {
      plotId: plot.id,
      crop,
      coins: coinsEarned,
      score: scoreEarned,
      bonusN,
    });
    this.events.emit('state_changed');
    return true;
  }

  public buyUpgrade(key: UpgradeKey): boolean {
    const level = this.upgrades[key];
    if (level >= 3) return false;
    const cost = UPGRADE_CONFIG[key].costs[level];
    if (this.coins < cost) return false;

    this.coins -= cost;
    this.upgrades[key] = level + 1;

    // Immediate thematic benefit
    if (key === 'soilLab') {
      for (const p of this.plots) {
        p.soilBacteria = clamp(p.soilBacteria + 12, 0, 100);
      }
    } else if (key === 'wetlandBuffer') {
      this.pond.dissolvedOxygen = clamp(this.pond.dissolvedOxygen + 8, 0, 100);
    }

    this.events.emit('upgrade_bought', { key, level: this.upgrades[key] });
    this.events.emit('state_changed');
    return true;
  }

  public nextSeason(): void {
    if (this.screen !== 'upgrades') return;
    if (this.seasonIndex + 1 >= SEASONS.length) {
      this.screen = 'victory';
      this.events.emit('victory', {
        totalScore: this.score,
        pondDO: Math.round(this.pond.dissolvedOxygen),
      });
      this.events.emit('state_changed');
      return;
    }

    this.seasonIndex += 1;
    this.seasonElapsed = 0;
    this.seasonHarvests = 0;
    this.seasonCoinsEarned = 0;
    this.seasonRunoffEvents = 0;
    this.screen = 'playing';

    // Gentle between-season moisture refresh if rainy season begins
    const season = this.getCurrentSeason();
    if (season.rainIntensity > 0.4) {
      for (const p of this.plots) {
        p.moisture = clamp(p.moisture + 25, 0, 100);
      }
    }
    this.events.emit('state_changed');
  }

  private recomputeCompanionProtection(): void {
    for (let i = 0; i < this.plots.length; i++) {
      let protectedPlot = false;
      for (let j = Math.max(0, i - 1); j <= Math.min(NUM_PLOTS - 1, i + 1); j++) {
        if (this.plots[j].crop === 'marigold') {
          protectedPlot = true;
          break;
        }
      }
      this.plots[i].protectedByCompanion = protectedPlot;
      if (protectedPlot && this.plots[i].hasPests) {
        this.plots[i].hasPests = false;
        this.events.emit('pest_deterred', { plotId: i });
      }
    }
  }

  public step(dt: number): void {
    if (this.paused) return;
    if (this.screen !== 'playing') return;

    const clampedDt = Math.min(dt, 0.25);
    const season = this.getCurrentSeason();

    this.seasonElapsed += clampedDt;
    this.lowDoAlertCooldown = Math.max(0, this.lowDoAlertCooldown - clampedDt);
    this.dryAlertCooldown = Math.max(0, this.dryAlertCooldown - clampedDt);
    this.pestAlertCooldown = Math.max(0, this.pestAlertCooldown - clampedDt);

    const labFixMult = 1 + this.upgrades.soilLab * 0.35;
    const seedSpeedMult = 1 + this.upgrades.seedVault * 0.22;
    const seedResist = 1 - this.upgrades.seedVault * 0.22;
    const wetlandFilter = WETLAND_FILTER_RATES[this.upgrades.wetlandBuffer] ?? 0;

    let totalLeachedThisTick = 0;
    let leachingPlotId = -1;

    // 1. Update each farm plot
    for (const plot of this.plots) {
      // Moisture balance
      const evapRate = (1.6 + season.heatIntensity * 5.2) * seedResist;
      const rainGain = season.rainIntensity * 6.5;
      plot.moisture = clamp(plot.moisture + (rainGain - evapRate) * clampedDt, 0, 100);

      if (plot.moisture < 20 && plot.crop && this.dryAlertCooldown <= 0) {
        this.dryAlertCooldown = 7;
        this.events.emit('alert', {
          message: 'Crops are parched! Select Irrigate (5) and tap dry plots.',
          severity: 'warn',
        });
      }

      // Synthetic fertilizer leaching into groundwater -> pond
      if (plot.syntheticNitrate > 0.2) {
        const leachRate = 0.65 + season.rainIntensity * 3.8;
        const leached = Math.min(plot.syntheticNitrate, leachRate * clampedDt);
        plot.syntheticNitrate = Math.max(0, plot.syntheticNitrate - leached);
        totalLeachedThisTick += leached;
        leachingPlotId = plot.id;
      }

      // Crop growth & nitrogen cycle
      if (plot.crop) {
        const cfg = CROP_CONFIG[plot.crop];

        // Pest outbreak pressure on non-companion crops (especially monoculture wheat)
        if (season.pestPressure > 0.25 && plot.crop !== 'marigold') {
          if (!plot.protectedByCompanion && plot.growth > 0.2 && plot.growth < 1) {
            plot.hasPests = true;
            plot.pestDamage = clamp(
              plot.pestDamage + season.pestPressure * 0.055 * seedResist * clampedDt,
              0,
              0.85
            );
            if (this.pestAlertCooldown <= 0) {
              this.pestAlertCooldown = 8;
              this.events.emit('alert', {
                message: 'Pests attacking crops! Plant Marigold (3) beside Wheat to deter them.',
                severity: 'warn',
              });
            }
          } else {
            plot.hasPests = false;
          }
        } else {
          plot.hasPests = false;
        }

        const moistureFactor =
          plot.moisture >= 30 ? 1.0 : 0.25 + (plot.moisture / 30) * 0.75;
        const pestFactor = plot.hasPests ? 0.55 : 1.0;

        if (plot.crop === 'clover') {
          // Clover fixes atmospheric N2 via Rhizobium root-nodule bacteria!
          const bacteriaFactor = 0.55 + (plot.soilBacteria / 100) * 0.85;
          const fixedN =
            cfg.nitrogenFixPerSec * labFixMult * bacteriaFactor * moistureFactor * clampedDt;
          plot.soilNitrogen = clamp(plot.soilNitrogen + fixedN, 0, 100);
          plot.soilBacteria = clamp(plot.soilBacteria + 2.2 * labFixMult * clampedDt, 0, 100);

          this.n2VisualAccum += clampedDt;
          if (this.n2VisualAccum >= 1.15) {
            this.n2VisualAccum = 0;
            this.events.emit('n2_fixed', { plotId: plot.id, amount: fixedN });
          }

          const growDelta = (clampedDt / cfg.baseGrowSec) * seedSpeedMult * moistureFactor;
          plot.growth = clamp(plot.growth + growDelta, 0, 1);
        } else {
          // Wheat & Marigold consume available soil nitrogen (organic first or synthetic)
          const totalAvailableN = plot.soilNitrogen + plot.syntheticNitrate;
          const nFactor =
            totalAvailableN >= 25
              ? 1.0 + Math.min(0.45, (totalAvailableN - 25) / 140)
              : 0.22 + (totalAvailableN / 25) * 0.78;

          const neededN = cfg.nitrogenNeedPerSec * clampedDt * moistureFactor;
          // Synthetic nitrate is absorbed fast if present, otherwise organic soil N
          if (plot.syntheticNitrate >= neededN) {
            plot.syntheticNitrate -= neededN;
          } else {
            const rem = neededN - plot.syntheticNitrate;
            plot.syntheticNitrate = 0;
            plot.soilNitrogen = Math.max(0, plot.soilNitrogen - rem);
          }

          const growDelta =
            (clampedDt / cfg.baseGrowSec) *
            seedSpeedMult *
            moistureFactor *
            nFactor *
            pestFactor;
          plot.growth = clamp(plot.growth + growDelta, 0, 1);
        }

        if (plot.growth >= 1 && !plot.matureNotified) {
          plot.matureNotified = true;
          plot.hasPests = false;
          this.events.emit('crop_mature', { plotId: plot.id, crop: plot.crop });
        }
      } else {
        // Gentle natural bacteria recovery when fallow with organic nitrogen
        if (plot.soilNitrogen > 30) {
          plot.soilBacteria = clamp(plot.soilBacteria + 0.45 * clampedDt, 0, 100);
        }
      }
    }

    // 2. Pond Eutrophication Biogeochemistry
    if (totalLeachedThisTick > 0) {
      const enteringPond = totalLeachedThisTick * (1 - wetlandFilter);
      this.pond.nitrate = clamp(this.pond.nitrate + enteringPond * 1.1, 0, 100);

      this.runoffVisualAccum += clampedDt;
      if (this.runoffVisualAccum >= 0.55) {
        this.runoffVisualAccum = 0;
        this.seasonRunoffEvents += 1;
        this.events.emit('runoff', {
          plotId: leachingPlotId >= 0 ? leachingPlotId : 4,
          amount: enteringPond,
          filtered: wetlandFilter >= 0.45,
        });
      }
    }

    // Pond nitrate fuels algae bloom; algae consumes pond nitrate
    if (this.pond.nitrate > 3) {
      const algaeGrowth = this.pond.nitrate * 0.115 * clampedDt;
      this.pond.algaeBloom = clamp(this.pond.algaeBloom + algaeGrowth, 0, 100);
      this.pond.nitrate = Math.max(0, this.pond.nitrate - algaeGrowth * 0.65);
    } else {
      // Natural clearing when nitrate is minimal
      this.pond.algaeBloom = Math.max(0, this.pond.algaeBloom - 1.1 * clampedDt);
    }

    // Thick algae dies and sinks -> aerobic decomposers strip Dissolved Oxygen!
    const decayProduction = Math.max(0, this.pond.algaeBloom - 14) * 0.095 * clampedDt;
    this.pond.decayingAlgae = clamp(
      this.pond.decayingAlgae + decayProduction - 1.35 * clampedDt,
      0,
      100
    );

    const oxygenConsumption =
      (this.pond.decayingAlgae * 0.19 + Math.max(0, this.pond.algaeBloom - 28) * 0.065) *
      clampedDt;
    const wetlandAerationBonus = this.upgrades.wetlandBuffer * 0.5;
    const naturalAeration = (1.65 + wetlandAerationBonus) * clampedDt;

    this.pond.dissolvedOxygen = clamp(
      this.pond.dissolvedOxygen + naturalAeration - oxygenConsumption,
      0,
      100
    );

    // Update live fish count based on DO
    if (this.pond.dissolvedOxygen > 65) {
      this.pond.fishAlive = 5;
      this.pond.lowOxygenTimer = 0;
    } else if (this.pond.dissolvedOxygen > 45) {
      this.pond.fishAlive = 4;
      this.pond.lowOxygenTimer = 0;
    } else if (this.pond.dissolvedOxygen > 25) {
      this.pond.fishAlive = 3;
      this.pond.lowOxygenTimer = 0;
    } else if (this.pond.dissolvedOxygen > 8) {
      this.pond.fishAlive = 2;
      this.pond.lowOxygenTimer = 0;
    } else {
      this.pond.fishAlive = this.pond.dissolvedOxygen <= 1 ? 0 : 1;
      this.pond.lowOxygenTimer += clampedDt;
    }

    if (this.pond.dissolvedOxygen < 42 && this.lowDoAlertCooldown <= 0) {
      this.lowDoAlertCooldown = 6;
      this.events.emit('alert', {
        message: 'Algae decay is stripping Pond O₂! Stop fertilizer & build Wetland Buffer!',
        severity: 'danger',
      });
    }

    // Check Eutrophication Game Over
    if (this.pond.dissolvedOxygen <= 1 && this.pond.lowOxygenTimer >= 1.5) {
      this.screen = 'gameover';
      this.events.emit('gameover', {
        reason: 'Eutrophication Fish Kill',
        summary:
          'Excess synthetic nitrate washed into the pond, triggering a massive algae bloom. As the algae died and decomposed, bacteria consumed almost all Dissolved Oxygen (O₂), suffocating the pond fish. Rotate nitrogen-fixing Clover and install Wetland Buffers to keep the lake alive!',
      });
      this.events.emit('state_changed');
      return;
    }

    // Check End of Season
    if (this.seasonElapsed >= season.durationSec) {
      // Final season -> Victory!
      if (this.seasonIndex + 1 >= SEASONS.length) {
        const pondBonus = this.pond.dissolvedOxygen >= 75 ? 150 : 60;
        this.score += pondBonus;
        this.screen = 'victory';
        this.events.emit('victory', {
          totalScore: this.score,
          pondDO: Math.round(this.pond.dissolvedOxygen),
        });
        this.events.emit('state_changed');
        return;
      }

      const pondDO = Math.round(this.pond.dissolvedOxygen);
      const pondHealthBonus = pondDO >= 80 ? 25 : pondDO >= 60 ? 12 : 0;
      this.coins += pondHealthBonus;
      this.score += pondHealthBonus * 2;

      const eduNote =
        this.seasonRunoffEvents > 4
          ? 'Nitrate runoff reached the pond this season! Synthetic fertilizer leaches quickly in rain — invest in a Wetland Buffer or rotate Red Clover to fix N₂ organically.'
          : pondDO >= 80
            ? 'Excellent stewardship! Healthy root-nodule bacteria fixed atmospheric N₂ into soil nitrates without polluting the pond, earning you a Clean Water Bonus!'
            : 'Good progress! Keep rotating Clover before Wheat to build soil microbes and keep Dissolved Oxygen high.';

      const summary: SeasonSummary = {
        seasonNumber: season.seasonNumber,
        seasonName: season.name,
        harvestsCount: this.seasonHarvests,
        seasonCoinsEarned: this.seasonCoinsEarned,
        pondHealthBonus,
        pondDO,
        runoffEvents: this.seasonRunoffEvents,
        eduNote,
      };
      this.screen = 'upgrades';
      this.events.emit('season_end', summary);
      this.events.emit('state_changed');
    }
  }
}
