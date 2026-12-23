import Phaser from 'phaser';
import { AudioManager } from './audio';
import { loadSaveData, persistSaveData, SaveData } from './platform';
import { DioramaScene } from './scenes/DioramaScene';
import { SEASONS } from './seasons';
import { evaluateAllocation } from './simulation';
import { GameHandle, GameScreen, GameStateSnapshot, TrophicAllocation } from './types';
import { UIController } from './ui';

class SavannaGameController {
  private screen: GameScreen = 'title';
  private seasonIndex = 0;
  private score = 0;
  private lives = 3;
  private saveData: SaveData = { bestScore: 0, highestSeason: 0, muted: false };
  private allocation: TrophicAllocation = {
    acres: SEASONS[0].startAcres,
    zebras: SEASONS[0].startZebras,
    lions: SEASONS[0].startLions,
    feedBales: 0,
  };

  private phaserGame!: Phaser.Game;
  private scene!: DioramaScene;
  private ui!: UIController;
  private audio = new AudioManager();

  public async boot(): Promise<void> {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font loading fails
    }

    this.audio.init(false);

    this.scene = new DioramaScene();
    this.scene.setCallbacks({
      onSimPhaseSound: (phase) => {
        if (phase === 'drought') this.audio.playSfx('drought_warn');
        else this.audio.playSfx('transfer_chime');
      },
      onSimComplete: () => this.finishSeasonSimulation(),
    });

    this.ui = new UIController({
      onStart: () => this.startGame(),
      onAdjust: (tier, delta) => this.adjustTier(tier, delta),
      onRunSeason: () => this.runSeason(),
      onRetry: () => this.retrySeason(),
      onNextSeason: () => this.advanceSeason(),
      onToggleMute: () => this.toggleMute(),
    });

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: 'game-root',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#2b180a',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [this.scene],
    };

    this.phaserGame = new Phaser.Game(config);

    // Handle WebGL context loss gracefully
    this.phaserGame.events.once('ready', () => {
      const canvas = this.phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      }
      this.syncAll();
    });

    // Hydrate persisted save data asynchronously without blocking boot
    void loadSaveData().then((saved) => {
      this.saveData = saved;
      if (saved.muted && !this.audio.isMuted()) {
        this.audio.toggleMute();
        this.ui.setMuted(true);
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        this.toggleMute();
      } else if (e.key === 'g' || e.key === 'G') {
        if (this.screen === 'playing') this.ui.toggleGuide();
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (this.screen === 'title') {
          e.preventDefault();
          this.startGame();
        } else if (this.screen === 'playing') {
          e.preventDefault();
          this.runSeason();
        }
      }
    });

    this.exposeHandle();
    this.syncAll();
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('click');
    this.screen = 'playing';
    this.seasonIndex = 0;
    this.score = 0;
    this.lives = 3;
    this.loadSeasonDefaults(0);
    this.scene.setDockVisible(true);
    this.syncAll();
  }

  private loadSeasonDefaults(index: number): void {
    const season = SEASONS[index];
    this.allocation = {
      acres: season.startAcres,
      zebras: season.startZebras,
      lions: season.startLions,
      feedBales: 0,
    };
  }

  public adjustTier(tier: keyof TrophicAllocation, delta: number): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    const season = SEASONS[this.seasonIndex];

    if (tier === 'acres') {
      this.allocation.acres = Phaser.Math.Clamp(this.allocation.acres + delta, 0, season.maxAcres);
      this.audio.playSfx('click');
    } else if (tier === 'zebras') {
      this.allocation.zebras = Phaser.Math.Clamp(this.allocation.zebras + delta, 0, 120);
      this.audio.playSfx('click');
    } else if (tier === 'lions') {
      this.allocation.lions = Phaser.Math.Clamp(this.allocation.lions + delta, 1, 12);
      this.audio.playSfx('click');
    } else if (tier === 'feedBales') {
      const next = Phaser.Math.Clamp(this.allocation.feedBales + delta, 0, season.maxFeedBales);
      if (next !== this.allocation.feedBales) {
        this.allocation.feedBales = next;
        this.audio.playSfx(delta > 0 ? 'feed_drop' : 'click');
      }
    }
    this.syncAll();
  }

  public setAllocation(partial: Partial<TrophicAllocation>): void {
    const season = SEASONS[this.seasonIndex];
    if (typeof partial.acres === 'number') {
      this.allocation.acres = Phaser.Math.Clamp(partial.acres, 0, season.maxAcres);
    }
    if (typeof partial.zebras === 'number') {
      this.allocation.zebras = Phaser.Math.Clamp(partial.zebras, 0, 120);
    }
    if (typeof partial.lions === 'number') {
      this.allocation.lions = Phaser.Math.Clamp(partial.lions, 1, 12);
    }
    if (typeof partial.feedBales === 'number') {
      this.allocation.feedBales = Phaser.Math.Clamp(partial.feedBales, 0, season.maxFeedBales);
    }
    this.syncAll();
  }

  public runSeason(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('click');
    this.screen = 'simulating';
    this.scene.startSeasonSimulation();
    this.syncAll();
  }

  private finishSeasonSimulation(): void {
    const season = SEASONS[this.seasonIndex];
    const report = evaluateAllocation(season, this.allocation);
    if (report.sustained) {
      this.score += report.scoreEarned;
      this.audio.playSfx('season_success');
      if (this.score > this.saveData.bestScore) {
        this.saveData.bestScore = this.score;
      }
      if (this.seasonIndex + 1 > this.saveData.highestSeason) {
        this.saveData.highestSeason = this.seasonIndex + 1;
      }
      persistSaveData(this.saveData);
      this.screen = 'result';
    } else {
      this.lives = Math.max(0, this.lives - 1);
      this.audio.playSfx('collapse_alert');
      this.screen = 'result';
    }
    this.syncAll();
  }

  private retrySeason(): void {
    this.audio.playSfx('click');
    this.screen = 'playing';
    this.syncAll();
  }

  private advanceSeason(): void {
    this.audio.playSfx('click');
    if (this.seasonIndex >= SEASONS.length - 1) {
      this.seasonIndex = 0;
      this.score = 0;
      this.lives = 3;
    } else {
      this.seasonIndex += 1;
    }
    this.loadSeasonDefaults(this.seasonIndex);
    this.screen = 'playing';
    this.syncAll();
  }

  private toggleMute(): void {
    const muted = this.audio.toggleMute();
    this.ui.setMuted(muted);
    this.saveData.muted = muted;
    persistSaveData(this.saveData);
  }

  private getSnapshot(): GameStateSnapshot {
    const season = SEASONS[this.seasonIndex];
    const report = evaluateAllocation(season, this.allocation);
    return {
      screen: this.screen === 'simulating' ? 'playing' : this.screen,
      phase: this.screen,
      seasonIndex: this.seasonIndex,
      seasonName: season.name,
      score: this.score,
      lives: this.lives,
      bestScore: this.saveData.bestScore,
      allocation: { ...this.allocation },
      report,
      player: {
        targetLions: season.targetLions,
        droughtPenalty: season.droughtPenalty,
        maxAcres: season.maxAcres,
        maxFeedBales: season.maxFeedBales,
      },
    };
  }

  private syncAll(): void {
    const season = SEASONS[this.seasonIndex];
    const report = evaluateAllocation(season, this.allocation);
    this.scene.syncState(season, this.allocation, report);
    this.ui.render(
      this.screen,
      season,
      this.allocation,
      report,
      this.score,
      this.seasonIndex === SEASONS.length - 1
    );
    if (window.game) {
      window.game.state = this.getSnapshot();
    }
  }

  private exposeHandle(): void {
    const handle: GameHandle = {
      state: this.getSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.scene.stepDeterministic(dt);
        }
        handle.state = this.getSnapshot();
      },
      pause: () => {
        this.phaserGame.scene.pause('DioramaScene');
      },
      resume: () => {
        this.phaserGame.scene.resume('DioramaScene');
      },
      setAllocation: (partial) => this.setAllocation(partial),
      runSeason: () => this.runSeason(),
      startGame: () => this.startGame(),
    };
    window.game = handle;
  }
}

const controller = new SavannaGameController();
void controller.boot();
