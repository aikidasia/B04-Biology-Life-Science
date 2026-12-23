import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_reclaim'
  | 'sfx_water'
  | 'sfx_adh'
  | 'sfx_pump_toggle'
  | 'sfx_acid_hit'
  | 'sfx_valve_seal'
  | 'sfx_urea_leak'
  | 'sfx_surge_alarm'
  | 'sfx_powerup'
  | 'sfx_ui_click'
  | 'sfx_wave_clear';

export class AudioManager {
  private scene: Phaser.Scene;
  private bgm?: Phaser.Sound.BaseSound;
  private muted = false;
  private unlocked = false;
  private lastPlayTime = new Map<string, number>();

  constructor(scene: Phaser.Scene, initialMuted = false) {
    this.scene = scene;
    this.muted = initialMuted;
    this.scene.sound.mute = this.muted;
  }

  public unlockAndStartBgm(): void {
    const soundMgr = this.scene.sound as Phaser.Sound.WebAudioSoundManager;
    if (soundMgr?.context && soundMgr.context.state === 'suspended') {
      soundMgr.context.resume().catch(() => {});
    }
    this.unlocked = true;
    this.startBgm();
  }

  public startBgm(): void {
    if (!this.unlocked) return;
    if (!this.scene.cache.audio.exists('bgm_nephron')) return;
    if (this.bgm) {
      if (!this.bgm.isPlaying) {
        this.bgm.play();
      }
      return;
    }
    this.bgm = this.scene.sound.add('bgm_nephron', {
      loop: true,
      volume: 0.32,
    });
    this.bgm.play();
  }

  public play(key: SfxKey, volume = 0.6, minGapMs = 45): void {
    if (this.muted || !this.unlocked) return;
    if (!this.scene.cache.audio.exists(key)) return;
    const now = performance.now();
    const prev = this.lastPlayTime.get(key) ?? 0;
    if (now - prev < minGapMs) return;
    this.lastPlayTime.set(key, now);
    this.scene.sound.play(key, { volume });
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.scene.sound.mute = this.muted;
    if (!this.muted) {
      this.unlockAndStartBgm();
      this.play('sfx_ui_click', 0.45, 0);
    }
    return this.muted;
  }

  public setMuted(val: boolean): void {
    this.muted = val;
    this.scene.sound.mute = val;
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = undefined;
    }
  }
}
