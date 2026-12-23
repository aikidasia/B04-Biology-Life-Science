import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'blockade'
  | 'season'
  | 'blizzard'
  | 'report'
  | 'perk'
  | 'warning';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/alpine_ambience.mp3',
  click: 'assets/audio/sfx_click.wav',
  blockade: 'assets/audio/sfx_blockade.wav',
  season: 'assets/audio/sfx_season.wav',
  blizzard: 'assets/audio/sfx_blizzard.wav',
  report: 'assets/audio/sfx_report.wav',
  perk: 'assets/audio/sfx_perk.wav',
  warning: 'assets/audio/sfx_warning.wav',
};

export class AlpineAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;
  private loadingPromise: Promise<void> | null = null;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.65,
      muteStorageKey: 'ten_alpine_winters_muted',
      defaultSfxMinGapMs: 60,
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.audio
        .load(TRACKS)
        .then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 900 });
          }
        })
        .catch(() => {
          // Graceful fallback if audio unavailable in headless test
        });
    } else if (this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 600 });
    }
  }

  public play(key: SfxKey, volume = 0.7): void {
    if (!this.loaded) return;
    this.audio.playSfx(key, { volume, jitter: 0.04 });
  }

  public toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
