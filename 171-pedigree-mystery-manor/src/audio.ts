import { Howl, Howler } from 'howler';

export type SfxName = 'pin' | 'inspect' | 'nudge' | 'reshuffle' | 'solved' | 'gameover';

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Record<SfxName, Howl> | null = null;
  private unlocked = false;
  private muted = false;

  public unlockAndStartBgm(): void {
    if (this.unlocked) {
      if (this.bgm && !this.bgm.playing() && !this.muted) {
        this.bgm.play();
      }
      return;
    }
    this.unlocked = true;

    this.bgm = new Howl({
      src: ['assets/audio/manor_theme.mp3'],
      loop: true,
      volume: 0.32,
      html5: false,
    });

    this.sfx = {
      pin: new Howl({ src: ['assets/audio/sfx_pin.wav'], volume: 0.58 }),
      inspect: new Howl({ src: ['assets/audio/sfx_inspect.wav'], volume: 0.45 }),
      nudge: new Howl({ src: ['assets/audio/sfx_nudge.wav'], volume: 0.55 }),
      reshuffle: new Howl({ src: ['assets/audio/sfx_reshuffle.wav'], volume: 0.52 }),
      solved: new Howl({ src: ['assets/audio/sfx_solved.wav'], volume: 0.65 }),
      gameover: new Howl({ src: ['assets/audio/sfx_gameover.wav'], volume: 0.55 }),
    };

    Howler.mute(this.muted);
    if (!this.muted) {
      this.bgm.play();
    }
  }

  public playSfx(name: SfxName): void {
    if (!this.unlocked || this.muted || !this.sfx) return;
    const sound = this.sfx[name];
    if (sound) {
      sound.play();
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    Howler.mute(this.muted);
    if (!this.muted && this.unlocked && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }
}
