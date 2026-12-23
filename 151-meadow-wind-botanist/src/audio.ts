type SfxName =
  | 'launch'
  | 'attach'
  | 'wind'
  | 'splash'
  | 'critter'
  | 'bloom'
  | 'fail'
  | 'rain';

const SFX_URLS: Record<SfxName, string> = {
  launch: 'assets/audio/sfx_launch.wav',
  attach: 'assets/audio/sfx_attach.wav',
  wind: 'assets/audio/sfx_wind.wav',
  splash: 'assets/audio/sfx_splash.wav',
  critter: 'assets/audio/sfx_critter.wav',
  bloom: 'assets/audio/sfx_bloom.wav',
  fail: 'assets/audio/sfx_fail.wav',
  rain: 'assets/audio/sfx_rain.wav',
};

export class MeadowAudio {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxName, AudioBuffer>();
  private bgm: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;
  private loadingStarted = false;

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgm) {
      this.bgm.muted = muted;
      if (!muted && this.unlocked && this.bgm.paused) {
        this.bgm.play().catch(() => {});
      }
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.bgm && !this.muted && this.bgm.paused) {
        this.bgm.play().catch(() => {});
      }
      return;
    }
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

    if (!this.bgm) {
      this.bgm = new Audio('assets/audio/meadow_theme.mp3');
      this.bgm.loop = true;
      this.bgm.volume = 0.28;
      this.bgm.muted = this.muted;
    }
    if (!this.muted) {
      this.bgm.play().catch(() => {});
    }

    if (!this.loadingStarted) {
      this.loadingStarted = true;
      this.preloadSfx();
    }
  }

  private preloadSfx(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    (Object.keys(SFX_URLS) as SfxName[]).forEach((name) => {
      fetch(SFX_URLS[name])
        .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject()))
        .then((buf) => ctx.decodeAudioData(buf))
        .then((decoded) => {
          this.buffers.set(name, decoded);
        })
        .catch(() => {});
    });
  }

  play(name: SfxName, volume = 0.6): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    const buf = this.buffers.get(name);
    if (!buf) return;
    try {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    } catch {
      // Ignore audio hiccups
    }
  }
}
