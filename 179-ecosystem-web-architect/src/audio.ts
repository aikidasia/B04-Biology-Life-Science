import { Howl, Howler } from 'howler';

export type SfxName =
  | 'connect'
  | 'disconnect'
  | 'invalid'
  | 'click'
  | 'warning'
  | 'mutation'
  | 'victory'
  | 'upgrade';

class SoundManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxName, Howl>> = {};
  private unlocked = false;
  private muted = false;

  public init(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);

    this.bgm = new Howl({
      src: ['assets/audio/bgm_field_guide.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    const map: Record<SfxName, string> = {
      connect: 'assets/audio/sfx_connect.wav',
      disconnect: 'assets/audio/sfx_disconnect.wav',
      invalid: 'assets/audio/sfx_invalid.wav',
      click: 'assets/audio/sfx_click.wav',
      warning: 'assets/audio/sfx_warning.wav',
      mutation: 'assets/audio/sfx_mutation.wav',
      victory: 'assets/audio/sfx_victory.wav',
      upgrade: 'assets/audio/sfx_upgrade.wav',
    };

    for (const [key, src] of Object.entries(map) as Array<[SfxName, string]>) {
      this.sfx[key] = new Howl({
        src: [src],
        volume: key === 'click' ? 0.45 : 0.62,
        preload: true,
      });
    }
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    if (Howler.ctx && Howler.ctx.state === 'suspended') {
      Howler.ctx.resume().catch(() => {});
    }
    if (this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
  }

  public play(name: SfxName): void {
    if (this.muted) return;
    if (!this.unlocked) this.unlockAndStartBgm();
    this.sfx[name]?.play();
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    Howler.mute(m);
  }

  public isMuted(): boolean {
    return this.muted;
  }
}

export const soundManager = new SoundManager();
