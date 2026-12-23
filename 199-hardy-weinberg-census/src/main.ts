import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { sanctuaryAudio } from './audio';
import { ClipboardUI } from './clipboardUi';
import {
  buildAuditRun,
  computeCensusStats,
  HW_CONDITIONS,
  MIN_STAMP_SAMPLE,
  TARGET_SAMPLE_SIZE,
} from './genetics';
import { MeadowScene } from './MeadowScene';
import {
  AuditPhase,
  CensusStats,
  GenerationResult,
  GenerationScenario,
  HWConditionId,
  MorphCounts,
  MorphType,
  SavedProfile,
  ScreenState,
} from './types';

const DEFAULT_PROFILE: SavedProfile = {
  schemaVersion: 1,
  highScore: 0,
  runsCompleted: 0,
  bestAccuracy: 0,
  conditionsMastered: [],
};

// Phaser 4 TileSprite hardware-repeat mipmap seam fix
function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => unknown } })
    ?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as
    | { _renderOptions: { wrapFrame: boolean } }
    | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | {
        _hwRepeatPatched?: boolean;
        run: (ctx: unknown, go: unknown, el: unknown) => void;
        frame?: {
          u0: number;
          v0: number;
          u1: number;
          v1: number;
          source?: { glTexture?: { wrapS: number; wrapT: number } };
        };
        uvMatrix: { quad: number[] };
      }
    | undefined;
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (ctx: unknown, go: { isCropped?: boolean }, el: unknown) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f?.u0 === 0 &&
      f?.v0 === 1 &&
      f?.u1 === 1 &&
      f?.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

class HardyWeinbergApp {
  private phaserGame!: Phaser.Game;
  private scene!: MeadowScene;
  private ui!: ClipboardUI;
  private profile: SavedProfile = structuredClone(DEFAULT_PROFILE);

  private screen: ScreenState = 'title';
  private phase: AuditPhase = 'sampling';
  private runIndex = 0;
  private scenarios: GenerationScenario[] = [];
  private genIndex = 0;
  private score = 0;
  private prevP: number | null = null;
  private counts: MorphCounts = { AA: 0, Aa: 0, aa: 0, mutant: 0 };
  private stats: CensusStats = computeCensusStats(this.counts, null);
  private results: GenerationResult[] = [];
  private pendingVerdict: 'equilibrium' | 'evolving' | null = null;

  private trapCooldown = 0;
  private gelCooldown = 0;
  private isPaused = false;

  public async boot(): Promise<void> {
    // Wait for offline OFL fonts before rendering
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    const loaded = await loadState<Partial<SavedProfile>>('hw_census_profile', DEFAULT_PROFILE);
    this.profile = {
      ...structuredClone(DEFAULT_PROFILE),
      ...(loaded && typeof loaded === 'object' ? loaded : {}),
      highScore: Number.isFinite(loaded?.highScore) ? Number(loaded.highScore) : 0,
      runsCompleted: Number.isFinite(loaded?.runsCompleted) ? Number(loaded.runsCompleted) : 0,
      bestAccuracy: Number.isFinite(loaded?.bestAccuracy) ? Number(loaded.bestAccuracy) : 0,
      conditionsMastered: Array.isArray(loaded?.conditionsMastered)
        ? loaded.conditionsMastered
        : [],
    };

    this.ui = new ClipboardUI({
      onStartGame: () => this.startNewRun(),
      onToggleMute: () => {
        const muted = sanctuaryAudio.toggleMute();
        this.ui.setMuted(muted);
      },
      onUseTrap: () => this.activateTrap(),
      onUseGelScan: () => this.activateGelScan(),
      onStampVerdict: (verdict) => this.handleVerdictStamp(verdict),
      onPickCondition: (cond) => this.handleConditionSelection(cond),
      onNextGeneration: () => this.advanceGeneration(),
      onReplay: () => this.startNewRun(),
    });
    this.ui.setMuted(sanctuaryAudio.isMuted());

    this.scene = new MeadowScene();
    this.scene.setCallbacks({
      onReady: () => {
        this.ui.setReadyToStart(this.profile.highScore);
        this.syncWindowHandle();
      },
      onButterflyTagged: (morph, isMutant) => this.handleButterflyTagged(morph, isMutant),
      onNetSwoosh: () => sanctuaryAudio.playNetSwoosh(),
    });

    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#2f4b3c',
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: '100%',
        height: '100%',
      },
      render: {
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
        antialias: true,
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat,
      },
      scene: [this.scene],
    });

    // Handle WebGL context loss gracefully
    this.phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startNewRun();
        return;
      }
      if (this.screen !== 'playing' || this.phase !== 'sampling') return;
      if (e.key === 't' || e.key === 'T') this.activateTrap();
      if (e.key === 'g' || e.key === 'G') this.activateGelScan();
    });

    // Cooldown ticker
    window.setInterval(() => {
      if (!this.isPaused && this.screen === 'playing') {
        this.tickCooldowns(0.25);
      }
    }, 250);

    registerAutoSave(() => ({ hw_census_profile: this.profile }), { intervalMs: 15000 });
    this.registerWindowHandle();
  }

  private tickCooldowns(dt: number): void {
    if (this.trapCooldown > 0) this.trapCooldown = Math.max(0, this.trapCooldown - dt);
    if (this.gelCooldown > 0) this.gelCooldown = Math.max(0, this.gelCooldown - dt);
    this.ui.updateToolCooldowns(
      this.trapCooldown,
      this.gelCooldown,
      this.phase !== 'sampling',
    );
  }

  public startNewRun(): void {
    sanctuaryAudio.playUiClick();
    void sanctuaryAudio.initAndPlayBgm();

    this.screen = 'playing';
    this.scenarios = buildAuditRun(this.runIndex++);
    this.genIndex = 0;
    this.score = 0;
    this.prevP = null;
    this.results = [];
    this.ui.showGameplay();
    this.beginGeneration(0);
  }

  private beginGeneration(idx: number): void {
    this.genIndex = idx;
    this.phase = 'sampling';
    this.pendingVerdict = null;
    this.counts = { AA: 0, Aa: 0, aa: 0, mutant: 0 };
    this.stats = computeCensusStats(this.counts, this.prevP);
    this.trapCooldown = 0;
    this.gelCooldown = 0;

    const scenario = this.scenarios[idx];
    this.ui.startGeneration(scenario, this.score, this.prevP);
    this.ui.updateStats(this.stats, this.prevP, true);
    this.ui.updateToolCooldowns(0, 0, false);
    this.scene.loadScenario(scenario);
    this.syncWindowHandle();
  }

  private handleButterflyTagged(morph: MorphType, isMutant: boolean): void {
    if (this.phase !== 'sampling') return;
    this.counts[morph] += 1;
    if (isMutant) this.counts.mutant += 1;

    sanctuaryAudio.playDataPing(morph, isMutant);
    this.stats = computeCensusStats(this.counts, this.prevP);
    this.ui.updateStats(this.stats, this.prevP, true);
    this.syncWindowHandle();
  }

  private activateTrap(): void {
    if (this.phase !== 'sampling' || this.trapCooldown > 0) return;
    if (this.scene.deployAutoTrap()) {
      this.trapCooldown = 6.5;
      sanctuaryAudio.playTrapDeploy();
      this.ui.updateToolCooldowns(this.trapCooldown, this.gelCooldown, false);
    }
  }

  private activateGelScan(): void {
    if (this.phase !== 'sampling' || this.gelCooldown > 0) return;
    const res = this.scene.triggerGelScanner();
    if (res.tagged > 0) {
      this.gelCooldown = 6.0;
      sanctuaryAudio.playGelScan();
      this.ui.flashGelScan(res.foundMutant);
      this.ui.updateToolCooldowns(this.trapCooldown, this.gelCooldown, false);
    }
  }

  private handleVerdictStamp(verdict: 'equilibrium' | 'evolving'): void {
    if (this.phase !== 'sampling' || this.stats.total < MIN_STAMP_SAMPLE) return;

    const scenario = this.scenarios[this.genIndex];
    const expectedVerdict = scenario.isEquilibrium ? 'equilibrium' : 'evolving';
    const verdictCorrect = verdict === expectedVerdict;

    this.pendingVerdict = verdict;
    this.scene.setSamplingEnabled(false);
    this.ui.updateStats(this.stats, this.prevP, false);
    this.ui.updateToolCooldowns(this.trapCooldown, this.gelCooldown, true);
    this.ui.showStamp(expectedVerdict);
    sanctuaryAudio.playStampThud(verdictCorrect);

    if (!scenario.isEquilibrium) {
      // Evolving generation -> trigger field investigation to pinpoint which HW condition broke
      this.phase = 'investigating';
      this.syncWindowHandle();
      window.setTimeout(() => {
        if (this.phase === 'investigating') {
          this.ui.openInvestigation(scenario, this.stats, this.prevP);
        }
      }, 420);
      return;
    }

    // Equilibrium generation -> conclude immediately
    const points = verdictCorrect ? 200 : 40;
    this.score += points;
    this.ui.updateScore(this.score);

    this.results.push({
      generation: scenario.generation,
      scenarioTitle: scenario.title,
      expectedVerdict,
      playerVerdict: verdict,
      verdictCorrect,
      expectedCondition: null,
      playerCondition: null,
      conditionCorrect: true,
      stats: { ...this.stats },
      pointsEarned: points,
    });

    this.finishGenerationCelebration(
      verdictCorrect,
      verdictCorrect ? 'EQUILIBRIUM VERIFIED' : 'ACTUALLY EQUILIBRIUM',
      verdictCorrect ? `Generation ${scenario.generation} Verified! +${points}` : 'Equilibrium Missed',
      verdictCorrect
        ? `Observed frequencies matched p² + 2pq + q² (p=${this.stats.p.toFixed(2)}, q=${this.stats.q.toFixed(2)}).`
        : `Observed morphs stayed close to p² + 2pq + q² with no allele shift—this generation was in Hardy-Weinberg Equilibrium.`,
    );
  }

  private handleConditionSelection(chosen: HWConditionId): void {
    if (this.phase !== 'investigating') return;

    const scenario = this.scenarios[this.genIndex];
    const expectedCond = scenario.brokenCondition!;
    const condCorrect = chosen === expectedCond;
    const verdictCorrect = this.pendingVerdict === 'evolving';

    this.ui.closeInvestigation();
    sanctuaryAudio.playStampThud(condCorrect);

    const points = (verdictCorrect ? 150 : 40) + (condCorrect ? 150 : 0);
    this.score += points;
    this.ui.updateScore(this.score);

    if (condCorrect && !this.profile.conditionsMastered.includes(expectedCond)) {
      this.profile.conditionsMastered.push(expectedCond);
    }

    const info = HW_CONDITIONS[expectedCond];
    this.results.push({
      generation: scenario.generation,
      scenarioTitle: scenario.title,
      expectedVerdict: 'evolving',
      playerVerdict: this.pendingVerdict ?? 'evolving',
      verdictCorrect,
      expectedCondition: expectedCond,
      playerCondition: chosen,
      conditionCorrect: condCorrect,
      stats: { ...this.stats },
      pointsEarned: points,
    });

    this.finishGenerationCelebration(
      verdictCorrect && condCorrect,
      condCorrect ? info.shortName.toUpperCase() : `CAUSE: ${info.shortName.toUpperCase()}`,
      condCorrect
        ? `Pinpointed ${info.shortName}! +${points}`
        : `Broken Condition: ${info.shortName}`,
      info.explanation,
    );
  }

  private finishGenerationCelebration(
    celebrate: boolean,
    badge: string,
    title: string,
    description: string,
  ): void {
    this.phase = 'celebrating';
    this.prevP = this.stats.p;
    if (celebrate) {
      this.scene.playMorphDance();
      sanctuaryAudio.playMorphDance();
    }
    const isFinal = this.genIndex >= this.scenarios.length - 1;
    this.ui.showGenerationToast(celebrate, badge, title, description, isFinal);
    this.syncWindowHandle();
  }

  private advanceGeneration(): void {
    sanctuaryAudio.playUiClick();
    if (this.genIndex + 1 < this.scenarios.length) {
      this.beginGeneration(this.genIndex + 1);
      return;
    }

    // Complete 5-generation audit -> show Sanctuary Report
    this.screen = 'gameover';
    this.phase = 'report';
    this.profile.runsCompleted += 1;
    this.profile.highScore = Math.max(this.profile.highScore, this.score);
    void saveState('hw_census_profile', this.profile);

    this.ui.showFinalReport(this.results, this.score, this.profile.highScore);
    this.syncWindowHandle();
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        phase: this.phase,
        score: this.score,
        lives: 5,
        generation: this.genIndex + 1,
        sampledCount: this.stats.total,
        targetSample: TARGET_SAMPLE_SIZE,
        p: Number(this.stats.p.toFixed(3)),
        q: Number(this.stats.q.toFixed(3)),
        player: { x: 0, y: 0 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.scene?.simStep(dt);
          this.tickCooldowns(dt);
        }
        this.syncWindowHandle();
      },
      pause: () => {
        this.isPaused = true;
        this.scene?.scene.pause();
      },
      resume: () => {
        this.isPaused = false;
        this.scene?.scene.resume();
      },
      startAudit: () => this.startNewRun(),
      quickSampleAll: () => this.scene?.tagAllRemainingForTest(),
    };
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    window.game.state = {
      screen: this.screen,
      phase: this.phase,
      score: this.score,
      lives: 5,
      generation: this.genIndex + 1,
      sampledCount: this.stats.total,
      targetSample: TARGET_SAMPLE_SIZE,
      p: Number(this.stats.p.toFixed(3)),
      q: Number(this.stats.q.toFixed(3)),
      player: this.scene ? this.scene.getPlayerCursor() : { x: 0, y: 0 },
    };
  }
}

const app = new HardyWeinbergApp();
void app.boot();
