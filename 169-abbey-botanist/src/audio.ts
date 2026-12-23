import { Howl, Howler } from 'howler';

export type SfxKey =
  | 'pot_place'
  | 'brush'
  | 'cell_click'
  | 'bloom_chime'
  | 'rare_bloom'
  | 'badge_jingle'
  | 'coin'
  | 'error';

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private unlocked = false;
  private muted = false;

  constructor() {
    this.bgm = new Howl({
      src: ['assets/audio/conservatory_bgm.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    const files: Record<SfxKey, string> = {
      pot_place: 'assets/audio/sfx_pot_place.wav',
      brush: 'assets/audio/sfx_brush.wav',
      cell_click: 'assets/audio/sfx_cell_click.wav',
      bloom_chime: 'assets/audio/sfx_bloom_chime.wav',
      rare_bloom: 'assets/audio/sfx_rare_bloom.wav',
      badge_jingle: 'assets/audio/sfx_badge_jingle.wav',
      coin: 'assets/audio/sfx_coin.wav',
      error: 'assets/audio/sfx_error.wav',
    };

    (Object.keys(files) as SfxKey[]).forEach((key) => {
      this.sfx[key] = new Howl({
        src: [files[key]],
        volume: key === 'cell_click' ? 0.45 : 0.62,
        preload: true,
      });
    });
  }

  unlock(): void {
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
      // Ignore autoplay errors in headless browsers
    }
  }

  play(key: SfxKey): void {
    if (this.muted) return;
    if (!this.unlocked) this.unlock();
    try {
      this.sfx[key]?.play();
    } catch {
      // Ignore playback errors
    }
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    Howler.mute(this.muted);
    if (!this.muted && this.unlocked && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
    return this.muted;
  }

  isMuted(): boolean {
    return this.muted;
  }
}
