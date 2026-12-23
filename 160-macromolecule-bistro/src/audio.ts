/**
 * AudioManager: combines generated looping BGM (assets/audio/bistro_theme.mp3)
 * with rich procedural Web Audio API sound effects (clinks, water pops, chemical fizz,
 * bubbling beakers, rush ticks, and serving chimes).
 */
class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmEl: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;
  private rushMode = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.7;
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.bgmEl) {
      const audio = new Audio('assets/audio/bistro_theme.mp3');
      audio.loop = true;
      audio.volume = this.muted ? 0 : 0.28;
      this.bgmEl = audio;
    }
    if (!this.unlocked) {
      this.unlocked = true;
      if (!this.muted && this.bgmEl) {
        this.bgmEl.play().catch(() => {});
      }
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : 0.7,
        this.ctx.currentTime,
        0.02,
      );
    }
    if (this.bgmEl) {
      this.bgmEl.volume = this.muted ? 0 : this.rushMode ? 0.34 : 0.28;
      if (this.muted) {
        this.bgmEl.pause();
      } else if (this.unlocked) {
        this.bgmEl.play().catch(() => {});
      }
    }
    return this.muted;
  }

  public setRushMode(active: boolean): void {
    if (this.rushMode === active) return;
    this.rushMode = active;
    if (this.bgmEl) {
      this.bgmEl.playbackRate = active ? 1.12 : 1.0;
      if (!this.muted) {
        this.bgmEl.volume = active ? 0.34 : 0.28;
      }
    }
  }

  private getReadyContext(): { ctx: AudioContext; out: GainNode } | null {
    if (this.muted || !this.ctx || !this.masterGain) return null;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return { ctx: this.ctx, out: this.masterGain };
  }

  public playClick(): void {
    const r = this.getReadyContext();
    if (!r) return;
    const { ctx, out } = r;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.055);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playPickup(): void {
    const r = this.getReadyContext();
    if (!r) return;
    const { ctx, out } = r;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.08);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  public playSnap(chainLength = 1): void {
    const r = this.getReadyContext();
    if (!r) return;
    const { ctx, out } = r;
    const now = ctx.currentTime;
    const baseFreq = 540 + Math.min(chainLength, 5) * 85;

    // Soft glass/ceramic clink
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc2.frequency.setValueAtTime(baseFreq * 1.5, now);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc1.connect(g);
    osc2.connect(g);
    g.connect(out);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.15);
    osc2.stop(now + 0.15);
  }

  public playDehydrate(): void {
    const r = this.getReadyContext();
    if (!r) return;
    const { ctx, out } = r;
    const now = ctx.currentTime;

    // Cute water droplet pop!
    const pop = ctx.createOscillator();
    const popG = ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(320, now);
    pop.frequency.exponentialRampToValueAtTime(980, now + 0.09);
    popG.gain.setValueAtTime(0.26, now);
    popG.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    pop.connect(popG);
    popG.connect(out);
    pop.start(now);
    pop.stop(now + 0.12);

    // Bright harmonic covalent-bond chord
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const t = now + 0.04 + idx * 0.04;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.23);
    });
  }

  public playHydrolyze(): void {
    const r = this.getReadyContext();
    if (!r) return;
    const { ctx, out } = r;
    const now = ctx.currentTime;

    // Water splash noise burst
    const bufLen = Math.floor(ctx.sampleRate * 0.18);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.35));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(650, now + 0.16);
    filter.Q.value = 1.6;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.24, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    noise.connect(filter);
    filter.connect(ng);
    ng.connect(out);
    noise.start(now);

    // Crisp split chime
    [880, 740, 587.33].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const t = now + idx * 0.045;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  public playServe(combo = 1): void {
    const r = this.getReadyContext();
    if (!r) return;
    const { ctx, out } = r;
    const now = ctx.currentTime;
    const shift = Math.pow(1.06, Math.min(combo - 1, 6));
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const t = now + idx * 0.055;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n * shift, t);
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playFizzError(): void {
    const r = this.getReadyContext();
    if (!r) return;
    const { ctx, out } = r;
    const now = ctx.currentTime;

    // Chemical fizz hiss
    const bufLen = Math.floor(ctx.sampleRate * 0.32);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.45));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.22, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    noise.connect(filter);
    filter.connect(ng);
    ng.connect(out);
    noise.start(now);

    // Funny low buzz/boing
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.24);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  public playBubble(): void {
    const r = this.getReadyContext();
    if (!r) return;
    const { ctx, out } = r;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const startF = 240 + Math.random() * 140;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(startF * 2.1, now + 0.09);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playRogueZap(): void {
    const r = this.getReadyContext();
    if (!r) return;
    const { ctx, out } = r;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.11);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playEventFanfare(isAlert: boolean): void {
    const r = this.getReadyContext();
    if (!r) return;
    const { ctx, out } = r;
    const now = ctx.currentTime;
    const freqs = isAlert
      ? [587.33, 440, 587.33, 440]
      : [440, 554.37, 659.25, 880];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const t = now + idx * 0.08;
      osc.type = isAlert ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(isAlert ? 0.12 : 0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  public playRushTick(): void {
    const r = this.getReadyContext();
    if (!r) return;
    const { ctx, out } = r;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(840, now);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.05);
  }
}

export const audio = new AudioManager();
