import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'spray'
  | 'hcl'
  | 'hit'
  | 'emulsify'
  | 'absorb'
  | 'water'
  | 'combo'
  | 'mismatch'
  | 'click';

class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'enzyme_express_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_enzyme_express.mp3',
      spray: 'assets/audio/sfx_spray.wav',
      hcl: 'assets/audio/sfx_hcl.wav',
      hit: 'assets/audio/sfx_hit.wav',
      emulsify: 'assets/audio/sfx_emulsify.wav',
      absorb: 'assets/audio/sfx_absorb.wav',
      water: 'assets/audio/sfx_water.wav',
      combo: 'assets/audio/sfx_combo.wav',
      mismatch: 'assets/audio/sfx_mismatch.wav',
      click: 'assets/audio/sfx_click.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
    }
  }

  public play(key: SfxKey, rate = 1.0, jitter = 0.04): void {
    this.audio.playSfx(key, { rate, jitter });
  }

  public toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}

export const sound = new SoundController();
