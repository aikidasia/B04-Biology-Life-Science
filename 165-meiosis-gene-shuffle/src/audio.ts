import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/lab_bgm.mp3',
  crossover: 'assets/audio/sfx_crossover.wav',
  split: 'assets/audio/sfx_split.wav',
  flip: 'assets/audio/sfx_flip.wav',
  error: 'assets/audio/sfx_error.wav',
  powerup: 'assets/audio/sfx_powerup.wav',
  mutation: 'assets/audio/sfx_mutation.wav',
  rayClear: 'assets/audio/sfx_ray_clear.wav',
  victory: 'assets/audio/sfx_victory.wav',
  click: 'assets/audio/sfx_click.wav',
};

class LabAudio {
  private mgr: AudioManager;
  private loadingStarted = false;
  private loadedReady = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.65,
      muteStorageKey: 'meiosis_gene_shuffle_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public async unlockAndStart(): Promise<void> {
    await this.mgr.unlock();
    if (!this.loadingStarted) {
      this.loadingStarted = true;
      await this.mgr.load(TRACKS);
      this.loadedReady = true;
    }
    if (this.loadedReady && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  private safeSfx(key: string, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    if (!this.loadedReady) return;
    this.mgr.playSfx(key, opts);
  }

  public playCrossover(combo: number): void {
    const rate = Math.min(1.45, 0.96 + combo * 0.08);
    this.safeSfx('crossover', { volume: 0.7, rate });
  }

  public playSplit(): void {
    this.safeSfx('split', { volume: 0.72, jitter: 0.05 });
  }

  public playFlip(): void {
    this.safeSfx('flip', { volume: 0.58, jitter: 0.06 });
  }

  public playError(): void {
    this.safeSfx('error', { volume: 0.78 });
  }

  public playPowerup(): void {
    this.safeSfx('powerup', { volume: 0.75 });
  }

  public playMutation(): void {
    this.safeSfx('mutation', { volume: 0.78 });
  }

  public playRayClear(): void {
    this.safeSfx('rayClear', { volume: 0.65, jitter: 0.08 });
  }

  public playVictory(): void {
    this.safeSfx('victory', { volume: 0.8 });
  }

  public playClick(): void {
    this.safeSfx('click', { volume: 0.45 });
  }

  public toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const labAudio = new LabAudio();
