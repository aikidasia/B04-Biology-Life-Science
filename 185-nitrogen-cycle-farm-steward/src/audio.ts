import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GameAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'ncfs_muted',
      defaultSfxMinGapMs: 65,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/pastoral_bgm.mp3',
      plant: 'assets/audio/plant.wav',
      water: 'assets/audio/water.wav',
      fertilize: 'assets/audio/fertilize.wav',
      harvest: 'assets/audio/harvest.wav',
      upgrade: 'assets/audio/upgrade.wav',
      alert: 'assets/audio/alert.wav',
      click: 'assets/audio/click.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  play(key: 'plant' | 'water' | 'fertilize' | 'harvest' | 'upgrade' | 'alert' | 'click', jitter = 0.06): void {
    this.audio.unlock();
    this.audio.playSfx(key, { jitter });
  }

  toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  dispose(): void {
    this.audio.dispose();
  }
}
