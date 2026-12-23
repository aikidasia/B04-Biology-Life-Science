import Phaser from 'phaser';

export class AudioController {
  private scene: Phaser.Scene;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private crackle: Phaser.Sound.BaseSound | null = null;
  private unlocked = false;
  public muted = false;

  constructor(scene: Phaser.Scene, initialMuted = false) {
    this.scene = scene;
    this.muted = initialMuted;
    this.scene.sound.mute = initialMuted;
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) {
      if (this.bgm && !this.bgm.isPlaying) {
        this.bgm.play();
      }
      return;
    }
    this.unlocked = true;
    try {
      const ctx = (this.scene.sound as Phaser.Sound.WebAudioSoundManager).context;
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore audio context errors in headless environments
    }

    if (this.scene.cache.audio.exists('bgm_molecular')) {
      this.bgm = this.scene.sound.add('bgm_molecular', {
        loop: true,
        volume: 0.36,
      });
      this.bgm.play();
    }
    if (this.scene.cache.audio.exists('sfx_crackle')) {
      this.crackle = this.scene.sound.add('sfx_crackle', {
        loop: true,
        volume: 0,
      });
      this.crackle.play();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.scene.sound.mute = muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public playSfx(key: string, volume = 0.65, rate = 1.0): void {
    if (!this.unlocked || this.muted) return;
    if (!this.scene.cache.audio.exists(key)) return;
    try {
      this.scene.sound.play(key, { volume, rate });
    } catch {
      // Ignore playback errors
    }
  }

  public updateDangerCrackle(dangerLevel: number): void {
    if (!this.crackle || !this.unlocked) return;
    const targetVol = dangerLevel > 0.15 ? Math.min(0.42, (dangerLevel - 0.15) * 0.5) : 0;
    const soundObj = this.crackle as Phaser.Sound.WebAudioSound;
    if (typeof soundObj.setVolume === 'function') {
      soundObj.setVolume(targetVol);
    }
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = null;
    }
    if (this.crackle) {
      this.crackle.stop();
      this.crackle.destroy();
      this.crackle = null;
    }
  }
}
