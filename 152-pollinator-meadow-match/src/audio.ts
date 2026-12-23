import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_pollen'
  | 'sfx_fertilize'
  | 'sfx_bloom'
  | 'sfx_nudge'
  | 'sfx_glass'
  | 'sfx_smoke'
  | 'sfx_ladybug'
  | 'sfx_wind'
  | 'sfx_click';

export class AudioController {
  private scene: Phaser.Scene;
  private bgm?: Phaser.Sound.BaseSound;
  private unlocked = false;
  public muted = false;

  constructor(scene: Phaser.Scene, initialMuted = false) {
    this.scene = scene;
    this.muted = initialMuted;
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) {
      if (this.bgm && !this.bgm.isPlaying && !this.muted) {
        try {
          this.bgm.play();
        } catch {
          // Ignore autoplay restriction
        }
      }
      return;
    }
    this.unlocked = true;
    try {
      const ctx = (this.scene.sound as Phaser.Sound.WebAudioSoundManager)?.context;
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume();
      }
      if (!this.bgm && this.scene.cache.audio.exists('bgm_meadow')) {
        this.bgm = this.scene.sound.add('bgm_meadow', {
          loop: true,
          volume: this.muted ? 0 : 0.34,
        });
        if (!this.muted) {
          this.bgm.play();
        }
      }
    } catch {
      // Safe fallback if audio device unavailable
    }
  }

  public play(key: SfxKey, volume = 0.55, rate = 1.0): void {
    if (this.muted) return;
    try {
      if (!this.scene.cache.audio.exists(key)) return;
      this.scene.sound.play(key, { volume, rate });
    } catch {
      // Ignore audio errors
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    try {
      this.scene.sound.mute = muted;
      if (this.bgm) {
        if (muted && this.bgm.isPlaying) {
          this.bgm.pause();
        } else if (!muted && this.unlocked) {
          if (this.bgm.isPaused) {
            this.bgm.resume();
          } else if (!this.bgm.isPlaying) {
            this.bgm.play();
          }
        }
      }
    } catch {
      // Ignore
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public destroy(): void {
    try {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = undefined;
      }
    } catch {
      // Ignore
    }
  }
}
