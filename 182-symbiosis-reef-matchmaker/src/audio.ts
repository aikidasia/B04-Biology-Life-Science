import { Howl, Howler } from 'howler';

export type SfxKey =
  | 'place'
  | 'mutualism'
  | 'commensalism'
  | 'parasite'
  | 'cleaner'
  | 'collapse'
  | 'apex'
  | 'event'
  | 'ui_click';

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private muted = false;
  private unlocked = false;

  constructor() {
    this.bgm = new Howl({
      src: ['assets/audio/tropical_theme.mp3'],
      loop: true,
      volume: 0.28,
      preload: true,
    });

    const keys: SfxKey[] = [
      'place',
      'mutualism',
      'commensalism',
      'parasite',
      'cleaner',
      'collapse',
      'apex',
      'event',
      'ui_click',
    ];
    for (const key of keys) {
      this.sfx[key] = new Howl({
        src: [`assets/audio/${key}.wav`],
        volume: key === 'ui_click' ? 0.35 : 0.55,
        preload: true,
      });
    }
  }

  public unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume();
      }
      if (!this.muted && this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
    } catch {
      // Ignore autoplay errors in headless contexts
    }
  }

  public play(key: SfxKey): void {
    if (this.muted || !this.unlocked) return;
    try {
      this.sfx[key]?.play();
    } catch {
      // Ignore playback errors
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    Howler.mute(this.muted);
    if (!this.muted && this.unlocked && this.bgm && !this.bgm.playing()) {
      try {
        this.bgm.play();
      } catch {
        // Ignore
      }
    }
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }
}
