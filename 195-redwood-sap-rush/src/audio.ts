import Phaser from 'phaser';

export type SfxKey =
  | 'guard_open'
  | 'guard_close'
  | 'sugar_chime'
  | 'pest_squish'
  | 'bubble_warn'
  | 'embolism_pop'
  | 'pulse_whoosh'
  | 'mineral_pickup'
  | 'season_shift';

export class BotanicalAudio {
  private scene: Phaser.Scene;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private unlocked = false;
  public muted = false;
  private lastWarnTime = 0;
  private lastWhooshTime = 0;
  private chimeStep = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) {
      if (this.bgm && !this.bgm.isPlaying && !this.muted) {
        try {
          this.bgm.play();
        } catch {
          // Ignore autoplay restrictions
        }
      }
      return;
    }
    this.unlocked = true;

    try {
      const ctx = (this.scene.sound as unknown as { context?: AudioContext }).context;
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume();
      }
    } catch {
      // Ignore
    }

    if (this.scene.cache.audio.exists('forest_bgm')) {
      try {
        this.bgm = this.scene.sound.add('forest_bgm', {
          loop: true,
          volume: this.muted ? 0 : 0.34,
        });
        if (!this.muted) {
          this.bgm.play();
        }
      } catch {
        // Ignore audio errors in headless environments
      }
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.bgm) {
      try {
        if (this.muted) {
          this.bgm.pause();
        } else {
          if (this.bgm.isPaused) {
            this.bgm.resume();
          } else {
            this.bgm.play();
          }
        }
      } catch {
        // Ignore
      }
    }
    return this.muted;
  }

  public play(key: SfxKey, volume = 0.5): void {
    if (this.muted || !this.unlocked) return;
    if (!this.scene.cache.audio.exists(key)) return;

    const now = this.scene.time.now;
    if (key === 'bubble_warn') {
      if (now - this.lastWarnTime < 750) return;
      this.lastWarnTime = now;
    }
    if (key === 'pulse_whoosh') {
      if (now - this.lastWhooshTime < 900) return;
      this.lastWhooshTime = now;
    }

    let rate = 1.0;
    if (key === 'sugar_chime') {
      // Gentle pentatonic pitch drift for harmonic rustling chimes
      const ratios = [1.0, 1.06, 1.12, 1.2, 0.94];
      rate = ratios[this.chimeStep % ratios.length];
      this.chimeStep++;
    } else if (key === 'pest_squish') {
      rate = 0.92 + Math.random() * 0.18;
    }

    try {
      this.scene.sound.play(key, { volume, rate });
    } catch {
      // Ignore playback errors
    }
  }

  public destroy(): void {
    try {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = null;
      }
    } catch {
      // Ignore
    }
  }
}
