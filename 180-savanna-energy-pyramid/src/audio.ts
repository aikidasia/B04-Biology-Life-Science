import { Howl, Howler } from 'howler';

export type SfxKey =
  | 'click'
  | 'feed_drop'
  | 'transfer_chime'
  | 'drought_warn'
  | 'collapse_alert'
  | 'season_success';

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private unlocked = false;
  private muted = false;

  public init(initialMuted = false): void {
    this.muted = initialMuted;
    Howler.mute(this.muted);

    this.bgm = new Howl({
      src: ['assets/audio/savanna_bgm.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    const sfxList: Array<[SfxKey, string, number]> = [
      ['click', 'assets/audio/click.wav', 0.48],
      ['feed_drop', 'assets/audio/feed_drop.wav', 0.58],
      ['transfer_chime', 'assets/audio/transfer_chime.wav', 0.52],
      ['drought_warn', 'assets/audio/drought_warn.wav', 0.62],
      ['collapse_alert', 'assets/audio/collapse_alert.wav', 0.65],
      ['season_success', 'assets/audio/season_success.wav', 0.65],
    ];

    for (const [key, src, volume] of sfxList) {
      this.sfx[key] = new Howl({
        src: [src],
        volume,
        preload: true,
      });
    }
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume();
      }
      if (this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
    } catch {
      // Ignore autoplay blocks in headless environments
    }
  }

  public playSfx(key: SfxKey): void {
    if (this.muted) return;
    if (!this.unlocked) this.unlockAndStartBgm();
    try {
      this.sfx[key]?.play();
    } catch {
      // ignore playback error
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    Howler.mute(this.muted);
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }
}
