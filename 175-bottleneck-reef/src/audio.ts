import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

export class ReefAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.7,
      muteStorageKey: 'bottleneck_reef_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/reef_bgm.mp3',
      bubble: 'assets/audio/bubble_pop.wav',
      marble: 'assets/audio/marble_clink.wav',
      storm: 'assets/audio/storm_whoosh.wav',
      corridor: 'assets/audio/corridor_chime.wav',
      warning: 'assets/audio/warning_pulse.wav',
      wipeout: 'assets/audio/wipeout_hit.wav',
      immune: 'assets/audio/immune_sparkle.wav',
      fanfare: 'assets/audio/rescue_fanfare.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 600 });
    }
  }

  play(
    key: 'bubble' | 'marble' | 'storm' | 'corridor' | 'warning' | 'wipeout' | 'immune' | 'fanfare',
    opts?: { volume?: number; rate?: number; jitter?: number }
  ): void {
    this.mgr.playSfx(key, opts);
  }

  toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const reefAudio = new ReefAudio();
