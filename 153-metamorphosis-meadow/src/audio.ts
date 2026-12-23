export type SfxKey =
  | 'nibble'
  | 'splash'
  | 'metamorphosis'
  | 'badge'
  | 'rain'
  | 'frog_leap'
  | 'mirror'
  | 'ui';

const SFX_PATHS: Record<SfxKey, string> = {
  nibble: 'assets/audio/sfx_nibble.wav',
  splash: 'assets/audio/sfx_splash.wav',
  metamorphosis: 'assets/audio/sfx_metamorphosis.wav',
  badge: 'assets/audio/sfx_badge.wav',
  rain: 'assets/audio/sfx_rain.wav',
  frog_leap: 'assets/audio/sfx_frog_leap.wav',
  mirror: 'assets/audio/sfx_mirror.wav',
  ui: 'assets/audio/sfx_ui.wav',
};

export class MeadowAudio {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;
  private loadingPromise: Promise<void> | null = null;

  public unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      }
    } catch {
      this.ctx = null;
    }

    if (!this.bgmEl) {
      this.bgmEl = new Audio('assets/audio/meadow_bgm.mp3');
      this.bgmEl.loop = true;
      this.bgmEl.volume = 0.28;
    }

    if (!this.muted) {
      this.bgmEl.play().catch(() => {});
    }

    this.preloadSfx();
  }

  private preloadSfx(): void {
    if (!this.ctx || this.loadingPromise) return;
    const ctx = this.ctx;
    this.loadingPromise = Promise.all(
      (Object.keys(SFX_PATHS) as SfxKey[]).map(async (key) => {
        try {
          const resp = await fetch(SFX_PATHS[key]);
          if (!resp.ok) return;
          const arr = await resp.arrayBuffer();
          const decoded = await ctx.decodeAudioData(arr);
          this.buffers.set(key, decoded);
        } catch {
          // Graceful fallback if audio decode unavailable
        }
      })
    ).then(() => {});
  }

  public playSfx(key: SfxKey, volume = 0.55): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const buf = this.buffers.get(key);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.buffer = buf;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Ignore transient WebAudio errors
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.bgmEl) {
      if (this.muted) {
        this.bgmEl.pause();
      } else if (this.unlocked) {
        this.bgmEl.play().catch(() => {});
      }
    }
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }
}

export const meadowAudio = new MeadowAudio();
