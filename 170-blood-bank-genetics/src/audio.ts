import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_pickup'
  | 'sfx_drop'
  | 'sfx_transfuse'
  | 'sfx_clump'
  | 'sfx_bloom'
  | 'sfx_weed'
  | 'sfx_click'
  | 'sfx_siren';

export class AudioManager {
  private scene: Phaser.Scene;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public unlockAndStartBgm(): void {
    this.unlocked = true;
    try {
      const ctx = (this.scene.sound as Phaser.Sound.WebAudioSoundManager).context;
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume();
      }
    } catch {
      // Ignore if HTML5 audio manager
    }

    if (!this.bgm && this.scene.cache.audio.exists('lab_bgm')) {
      this.bgm = this.scene.sound.add('lab_bgm', {
        loop: true,
        volume: this.muted ? 0 : 0.34,
      });
      this.bgm.play();
    } else if (this.bgm && !this.bgm.isPlaying && !this.muted) {
      this.bgm.play();
    }
  }

  public playSfx(key: SfxKey, volume = 0.65): void {
    if (this.muted || !this.unlocked) return;
    if (!this.scene.cache.audio.exists(key)) return;
    try {
      this.scene.sound.play(key, { volume });
    } catch {
      // Safe guard if audio context is locked
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.scene.sound.mute = this.muted;
    if (this.bgm && 'setVolume' in this.bgm) {
      (this.bgm as Phaser.Sound.WebAudioSound).setVolume(this.muted ? 0 : 0.34);
    }
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = null;
    }
  }
}
