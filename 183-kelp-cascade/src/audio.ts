import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'splash'
  | 'otter'
  | 'sonar'
  | 'spore'
  | 'urchin'
  | 'kelp'
  | 'grant'
  | 'storm'
  | 'click';

export class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.58,
      muteStorageKey: 'kelp_cascade_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.mgr.load({
        bgm: 'assets/audio/kelp_theme.mp3',
        splash: 'assets/audio/sfx_splash.wav',
        otter: 'assets/audio/sfx_otter.wav',
        sonar: 'assets/audio/sfx_sonar.wav',
        spore: 'assets/audio/sfx_spore.wav',
        urchin: 'assets/audio/sfx_urchin.wav',
        kelp: 'assets/audio/sfx_kelp.wav',
        grant: 'assets/audio/sfx_grant.wav',
        storm: 'assets/audio/sfx_storm.wav',
        click: 'assets/audio/sfx_click.wav',
      });
    } catch {
      // Audio decode may defer until unlock in strict browsers
    }
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.mgr.playSfx(key, {
      volume: opts?.volume ?? 0.65,
      rate: opts?.rate ?? 1.0,
      jitter: opts?.jitter ?? 0.06,
    });
  }

  public toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
