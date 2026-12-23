export type SfxKey =
  | 'swoop'
  | 'snatch'
  | 'flutter'
  | 'click'
  | 'breed'
  | 'chime'
  | 'disruption';

const SFX_URLS: Record<SfxKey, string> = {
  swoop: 'assets/audio/sfx_swoop.wav',
  snatch: 'assets/audio/sfx_snatch.wav',
  flutter: 'assets/audio/sfx_flutter.wav',
  click: 'assets/audio/sfx_click.wav',
  breed: 'assets/audio/sfx_breed.wav',
  chime: 'assets/audio/sfx_chime.wav',
  disruption: 'assets/audio/sfx_disruption.wav',
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgm: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;
  private loadingStarted = false;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    if (!this.loadingStarted) {
      this.loadingStarted = true;
      void this.preloadSfx();
    }
    if (!this.bgm) {
      const el = new Audio('assets/audio/canopy_theme.mp3');
      el.loop = true;
      el.volume = this.muted ? 0 : 0.28;
      this.bgm = el;
    }
    this.unlocked = true;
    if (!this.muted && this.bgm && this.bgm.paused) {
      void this.bgm.play().catch(() => {});
    }
  }

  private async preloadSfx(): Promise<void> {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_URLS) as Array<[SfxKey, string]>;
    await Promise.all(
      entries.map(async ([key, url]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          if (this.ctx) {
            const decoded = await this.ctx.decodeAudioData(arr);
            this.buffers.set(key, decoded);
          }
        } catch {
          // Ignore audio decode failures in headless browsers
        }
      })
    );
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.bgm) {
      this.bgm.volume = this.muted ? 0 : 0.28;
      if (this.muted) {
        this.bgm.pause();
      } else if (this.unlocked) {
        void this.bgm.play().catch(() => {});
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public playSfx(key: SfxKey, volume = 0.55): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    const buf = this.buffers.get(key);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buf;
      // Slight pitch variation for organic feel
      src.playbackRate.value = 0.94 + Math.random() * 0.12;
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Safe no-op
    }
  }
}
