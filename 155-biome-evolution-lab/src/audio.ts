import { Howl, Howler } from 'howler';

export type SfxName =
  | 'equip'
  | 'shed'
  | 'adapt'
  | 'alert'
  | 'ripple'
  | 'pickup'
  | 'crash'
  | 'victory'
  | 'click';

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxName, Howl>> = {};
  private unlocked = false;
  private muted = false;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
    Howler.mute(initialMuted);
  }

  public init(): void {
    if (this.bgm) return;

    this.bgm = new Howl({
      src: ['assets/audio/bgm_lab.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    const files: Record<SfxName, [string, number]> = {
      equip: ['assets/audio/sfx_equip.wav', 0.55],
      shed: ['assets/audio/sfx_shed.wav', 0.6],
      adapt: ['assets/audio/sfx_adapt.wav', 0.58],
      alert: ['assets/audio/sfx_alert.wav', 0.58],
      ripple: ['assets/audio/sfx_ripple.wav', 0.5],
      pickup: ['assets/audio/sfx_pickup.wav', 0.5],
      crash: ['assets/audio/sfx_crash.wav', 0.6],
      victory: ['assets/audio/sfx_victory.wav', 0.62],
      click: ['assets/audio/sfx_click.wav', 0.4],
    };

    for (const [key, [src, volume]] of Object.entries(files) as [
      SfxName,
      [string, number]
    ][]) {
      this.sfx[key] = new Howl({
        src: [src],
        volume,
        preload: true,
      });
    }
  }

  public unlockAndStartBgm(): void {
    this.init();
    if (this.unlocked) {
      if (this.bgm && !this.bgm.playing() && !this.muted) {
        this.bgm.play();
      }
      return;
    }
    this.unlocked = true;
    try {
      const ctx = Howler.ctx;
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
    } catch {
      // Ignore autoplay errors until next gesture
    }
  }

  public play(name: SfxName): void {
    if (this.muted) return;
    this.init();
    const sound = this.sfx[name];
    if (sound) {
      try {
        sound.play();
      } catch {
        // ignore
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);
    if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }
}
