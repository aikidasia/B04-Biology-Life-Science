import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_base_click'
  | 'sfx_wheel_tick'
  | 'sfx_bead_snap'
  | 'sfx_mistake'
  | 'sfx_order_bell'
  | 'sfx_cool_vent'
  | 'sfx_recycle'
  | 'sfx_alert';

class AudioManager {
  private muted = false;
  private bgm?: Phaser.Sound.BaseSound;
  private unlocked = false;

  public unlockAndStartBgm(scene: Phaser.Scene): void {
    this.unlocked = true;
    if (this.muted) return;
    if (scene.sound.locked) {
      scene.sound.once(Phaser.Sound.Events.UNLOCKED, () => {
        this.ensureBgm(scene);
      });
    } else {
      this.ensureBgm(scene);
    }
  }

  private ensureBgm(scene: Phaser.Scene): void {
    if (this.muted || !scene.cache.audio.exists('kitchen_bgm')) return;
    if (this.bgm && this.bgm.isPlaying) return;
    try {
      if (this.bgm) {
        this.bgm.play();
      } else {
        this.bgm = scene.sound.add('kitchen_bgm', { loop: true, volume: 0.28 });
        this.bgm.play();
      }
    } catch {
      // Ignore audio autoplay block until next gesture
    }
  }

  public playSfx(scene: Phaser.Scene, key: SfxKey, volume = 0.65, rate = 1.0): void {
    if (this.muted || !scene.cache.audio.exists(key)) return;
    try {
      scene.sound.play(key, { volume, rate });
    } catch {
      // Ignore if audio context locked
    }
  }

  public toggleMute(scene: Phaser.Scene): boolean {
    this.muted = !this.muted;
    scene.sound.mute = this.muted;
    if (!this.muted && this.unlocked) {
      this.ensureBgm(scene);
    }
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }
}

export const audioManager = new AudioManager();
