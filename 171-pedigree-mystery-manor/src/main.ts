import Phaser from 'phaser';
import { AudioManager } from './audio';
import { TRAIT_CASES } from './data/cases';
import { loadSavedBestScore, saveBestScore } from './platform';
import { ManorScene } from './scenes/ManorScene';
import {
  PedigreeVariant,
  PlayerNodePin,
  RuntimeGameState,
  TraitCase,
  TransmissionMode,
} from './types';
import { DossierUI } from './ui/DossierUI';

const MAX_CASE_FILES = 4;

class PedigreeManorApp {
  private audio = new AudioManager();
  private scene = new ManorScene();
  private ui!: DossierUI;
  private phaserGame!: Phaser.Game;

  private pins = new Map<string, PlayerNodePin>();
  private bestScore = 0;
  private paused = false;

  public state: RuntimeGameState = {
    screen: 'title',
    caseIndex: 0,
    variantIndex: 0,
    score: 0,
    lives: MAX_CASE_FILES,
    maxLives: MAX_CASE_FILES,
    casesSolved: 0,
    selectedNodeId: null,
    selectedMode: null,
    selectedProbability: null,
    reshuffleCountdown: 22,
    reshuffleDuration: 22,
    muted: false,
    player: {
      selectedNode: null,
      pinnedCount: 0,
      casesSolved: 0,
    },
  };

  public async boot(): Promise<void> {
    // Wait for Spectral offline fonts so canvas text renders with editorial serif
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    } catch {
      // ignore
    }

    // Hydrate best score asynchronously without blocking boot
    loadSavedBestScore().then((val) => {
      this.bestScore = val;
    });

    this.ui = new DossierUI({
      onStartGame: () => this.startGame(),
      onToggleMute: () => this.toggleMute(),
      onPinGenotype: (nodeId, tag) => this.pinGenotype(nodeId, tag),
      onToggleCarrier: (nodeId) => this.toggleCarrier(nodeId),
      onUnveilNode: (nodeId) => this.unveilNode(nodeId),
      onSelectMode: (mode) => this.selectMode(mode),
      onSelectProbability: (prob) => this.selectProbability(prob),
      onSubmitDeduction: () => this.submitCurrentDeduction(),
      onModalNext: () => this.handleModalNext(),
    });

    this.scene.setHooks({
      onReady: () => this.onSceneReady(),
      onSelectNode: (nodeId) => this.selectNode(nodeId),
      onReshuffleTick: (ratio) => {
        this.state.reshuffleCountdown = this.scene.getReshuffleCountdown();
        this.ui.syncReshuffleMeter(ratio);
      },
      onAutoReshuffle: () => {
        this.audio.playSfx('reshuffle');
        this.refreshInspector();
      },
    });

    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#0e1914',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [this.scene],
    });

    // Handle WebGL context loss gracefully
    this.phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    // Global keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        this.toggleMute();
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (this.state.screen === 'title') {
          e.preventDefault();
          this.startGame();
        } else if (
          this.state.screen === 'solved' ||
          this.state.screen === 'gameover' ||
          this.state.screen === 'victory'
        ) {
          e.preventDefault();
          this.handleModalNext();
        }
      }
    });

    // Keep board insets synced when window resizes
    window.addEventListener('resize', () => {
      this.syncBoardInsets();
    });

    this.registerWindowHandle();
  }

  private onSceneReady(): void {
    // Load Case 1 behind the live title plaque so the glowing Victorian tree is alive immediately
    this.loadCurrentCase(false);
    this.ui.syncScreen('title');
    this.syncBoardInsets();
  }

  private syncBoardInsets(): void {
    if (!this.scene.sys || !this.scene.sys.isActive()) return;
    if (this.state.screen === 'title') {
      this.scene.setBoardInsets(16, 16);
    } else {
      this.scene.setBoardInsets(this.ui.getBoardTopInset(), this.ui.getBoardRightInset());
    }
  }

  private getCurrentCase(): TraitCase {
    return TRAIT_CASES[this.state.caseIndex % TRAIT_CASES.length];
  }

  private getCurrentVariant(): PedigreeVariant {
    const tc = this.getCurrentCase();
    return tc.variants[this.state.variantIndex % tc.variants.length];
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('inspect');

    this.state.screen = 'playing';
    this.state.caseIndex = 0;
    this.state.variantIndex = 0;
    this.state.score = 0;
    this.state.lives = MAX_CASE_FILES;
    this.state.casesSolved = 0;
    this.state.player.casesSolved = 0;
    this.state.selectedMode = null;
    this.state.selectedProbability = null;

    this.ui.syncScreen('playing');
    this.syncBoardInsets();
    this.loadCurrentCase(false);
    this.scene.setReshuffleActive(true, true);
  }

  private loadCurrentCase(animateMutation: boolean): void {
    const tc = this.getCurrentCase();
    const variant = this.getCurrentVariant();

    this.pins.clear();
    this.state.selectedMode = null;
    this.state.selectedProbability = null;
    this.state.selectedNodeId = variant.targetNodeId;
    this.state.player.selectedNode = variant.targetNodeId;
    this.state.player.pinnedCount = 0;

    this.scene.loadVariant(tc, variant, this.pins, variant.targetNodeId, animateMutation);
    this.ui.syncHud(this.state, tc, TRAIT_CASES.length, variant);
    this.refreshInspector();
  }

  public selectNode(nodeId: string): void {
    this.audio.unlockAndStartBgm();
    if (this.state.screen !== 'playing') return;
    this.audio.playSfx('inspect');
    this.state.selectedNodeId = nodeId;
    this.state.player.selectedNode = nodeId;
    this.scene.setSelectedNode(nodeId);
    this.refreshInspector();
  }

  private refreshInspector(): void {
    const tc = this.getCurrentCase();
    const variant = this.getCurrentVariant();
    const node = variant.nodes.find((n) => n.id === this.state.selectedNodeId) ?? null;
    const isVeiled = node ? this.scene.isNodeVeiled(node.id) : false;
    const pin = node ? (this.pins.get(node.id) ?? null) : null;
    this.ui.syncInspector(node, isVeiled, pin, tc);
  }

  private pinGenotype(nodeId: string, tag: string | null): void {
    this.audio.unlockAndStartBgm();
    if (this.state.screen !== 'playing') return;
    const pin = this.pins.get(nodeId) ?? {
      genotypeTag: null,
      markedCarrier: false,
      manuallyUnveiled: false,
    };
    pin.genotypeTag = tag;
    this.pins.set(nodeId, pin);
    this.state.player.pinnedCount = Array.from(this.pins.values()).filter(
      (p) => p.genotypeTag !== null || p.markedCarrier
    ).length;

    this.audio.playSfx('pin');
    this.scene.refreshPins(this.pins, nodeId);
    this.refreshInspector();
  }

  private toggleCarrier(nodeId: string): void {
    this.audio.unlockAndStartBgm();
    if (this.state.screen !== 'playing') return;
    const pin = this.pins.get(nodeId) ?? {
      genotypeTag: null,
      markedCarrier: false,
      manuallyUnveiled: false,
    };
    pin.markedCarrier = !pin.markedCarrier;
    this.pins.set(nodeId, pin);
    this.state.player.pinnedCount = Array.from(this.pins.values()).filter(
      (p) => p.genotypeTag !== null || p.markedCarrier
    ).length;

    this.audio.playSfx('pin');
    this.scene.refreshPins(this.pins, nodeId);
    this.refreshInspector();
  }

  private unveilNode(nodeId: string): void {
    this.audio.unlockAndStartBgm();
    if (this.state.screen !== 'playing') return;
    this.audio.playSfx('reshuffle');
    this.scene.unveilNode(nodeId);
    this.refreshInspector();
  }

  private selectMode(mode: TransmissionMode): void {
    this.audio.unlockAndStartBgm();
    if (this.state.screen !== 'playing') return;
    this.audio.playSfx('pin');
    this.state.selectedMode = mode;
    this.ui.syncHud(this.state, this.getCurrentCase(), TRAIT_CASES.length, this.getCurrentVariant());
  }

  private selectProbability(prob: number): void {
    this.audio.unlockAndStartBgm();
    if (this.state.screen !== 'playing') return;
    this.audio.playSfx('pin');
    this.state.selectedProbability = prob;
    this.ui.syncHud(this.state, this.getCurrentCase(), TRAIT_CASES.length, this.getCurrentVariant());
  }

  private submitCurrentDeduction(): boolean {
    if (
      this.state.screen !== 'playing' ||
      this.state.selectedMode === null ||
      this.state.selectedProbability === null
    ) {
      return false;
    }
    return this.evaluateDeduction(this.state.selectedMode, this.state.selectedProbability);
  }

  public evaluateDeduction(mode: TransmissionMode, probability: number): boolean {
    this.audio.unlockAndStartBgm();
    if (this.state.screen !== 'playing') return false;

    const tc = this.getCurrentCase();
    const variant = this.getCurrentVariant();
    const modeCorrect = mode === tc.mode;
    const probCorrect = probability === variant.correctProbability;

    if (modeCorrect && probCorrect) {
      // Calculate genotype pinning bonus
      let correctPins = 0;
      for (const node of variant.nodes) {
        const pin = this.pins.get(node.id);
        if (!pin?.genotypeTag) continue;
        const valid = node.acceptableGenotypes ?? [node.genotype];
        if (valid.includes(pin.genotypeTag)) {
          correctPins++;
        }
      }

      const caseBonus = 250;
      const pinBonus = correctPins * 35;
      this.state.score += caseBonus + pinBonus;
      this.state.casesSolved += 1;
      this.state.player.casesSolved = this.state.casesSolved;

      if (this.state.score > this.bestScore) {
        this.bestScore = this.state.score;
        saveBestScore(this.bestScore);
      }

      this.scene.setReshuffleActive(false);
      this.scene.playSolvedCelebration();
      this.audio.playSfx('solved');
      this.ui.hideNudge();

      const isLastCase = this.state.caseIndex >= TRAIT_CASES.length - 1;
      this.state.screen = isLastCase ? 'victory' : 'solved';
      this.ui.syncScreen(this.state.screen);
      this.ui.syncHud(this.state, tc, TRAIT_CASES.length, variant);

      this.ui.showModal({
        stamp: isLastCase ? 'Archive Mastered' : 'Case Solved',
        body: variant.solvedSummary,
        stats: [
          `Case +${caseBonus}`,
          `Pin Bonus +${pinBonus} (${correctPins})`,
          `Total: ${this.state.score}`,
        ],
        buttonLabel: isLastCase ? 'Begin New Investigation' : 'Next Case',
      });
      return true;
    }

    // Incorrect deduction: gentle nudge, cost 1 Case File, and mutate family tree!
    this.state.lives = Math.max(0, this.state.lives - 1);
    const nudgeMsg = !modeCorrect ? variant.modeNudge : variant.probNudge;

    if (this.state.lives <= 0) {
      this.scene.setReshuffleActive(false);
      this.audio.playSfx('gameover');
      this.state.screen = 'gameover';
      this.ui.syncScreen('gameover');
      this.ui.syncHud(this.state, tc, TRAIT_CASES.length, variant);
      this.ui.showModal({
        stamp: 'Case Files Exhausted',
        body: `${nudgeMsg} Your parlor archive has run out of Case Files — open a fresh ledger to continue your inquiry.`,
        stats: [`Cases Solved: ${this.state.casesSolved} / ${TRAIT_CASES.length}`, `Score: ${this.state.score}`],
        buttonLabel: 'Retry Archive',
      });
      return false;
    }

    // Mutate to the next valid variant of this trait case & reshuffle clues
    this.audio.playSfx('nudge');
    this.scene.playMutationPulse();
    this.state.variantIndex = (this.state.variantIndex + 1) % tc.variants.length;
    this.loadCurrentCase(true);
    this.ui.showNudge(nudgeMsg);
    return false;
  }

  private handleModalNext(): void {
    this.audio.unlockAndStartBgm();
    if (this.state.screen === 'solved') {
      this.state.caseIndex += 1;
      this.state.variantIndex = 0;
      this.state.screen = 'playing';
      this.ui.syncScreen('playing');
      this.syncBoardInsets();
      this.loadCurrentCase(true);
      this.scene.setReshuffleActive(true, true);
      this.audio.playSfx('inspect');
    } else if (this.state.screen === 'gameover' || this.state.screen === 'victory') {
      this.startGame();
    }
  }

  private toggleMute(): void {
    this.state.muted = this.audio.toggleMute();
    this.ui.syncHud(this.state, this.getCurrentCase(), TRAIT_CASES.length, this.getCurrentVariant());
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.state,
      sim: (seconds: number) => {
        if (this.paused) return;
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.scene.stepSimulation(dt);
        }
      },
      pause: () => {
        this.paused = true;
        this.scene.setReshuffleActive(false);
      },
      resume: () => {
        this.paused = false;
        if (this.state.screen === 'playing') {
          this.scene.setReshuffleActive(true);
        }
      },
      startGame: () => this.startGame(),
      selectNode: (nodeId: string) => this.selectNode(nodeId),
      submitDeduction: (mode: TransmissionMode, prob: number) => {
        this.state.selectedMode = mode;
        this.state.selectedProbability = prob;
        return this.evaluateDeduction(mode, prob);
      },
      triggerReshuffle: () => {
        this.scene.performClueReshuffle();
        this.refreshInspector();
      },
    };
  }
}

const app = new PedigreeManorApp();
app.boot();
