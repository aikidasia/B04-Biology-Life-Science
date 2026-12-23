export class LabAudio {
  private ctx: AudioContext | null = null;
  private bgm: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;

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
        try {
          this.ctx = new AudioCtx();
        } catch {
          this.ctx = null;
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.bgm) {
      const audio = new Audio('assets/audio/lab_ambient.mp3');
      audio.loop = true;
      audio.volume = 0.24;
      audio.muted = this.muted;
      this.bgm = audio;
    }
    if (!this.unlocked) {
      this.unlocked = true;
      if (!this.muted && this.bgm) {
        this.bgm.play().catch(() => {});
      }
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.bgm) {
      this.bgm.muted = mute;
      if (!mute && this.unlocked) {
        this.bgm.play().catch(() => {});
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainVal = 0.08,
    delay = 0,
    endFreq?: number
  ): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public click(): void {
    this.playTone(680, 0.045, 'triangle', 0.06, 0, 520);
  }

  public scanCodon(index: number): void {
    const baseFreq = 440 + (index % 8) * 55;
    this.playTone(baseFreq, 0.065, 'sine', 0.065, 0, baseFreq * 1.12);
  }

  public editBase(): void {
    this.playTone(540, 0.055, 'triangle', 0.07, 0, 740);
  }

  public uvZap(): void {
    this.playTone(980, 0.14, 'sawtooth', 0.05, 0, 260);
    this.playTone(620, 0.12, 'triangle', 0.05, 0.04, 180);
  }

  public correct(): void {
    this.playTone(523.25, 0.11, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.09, 0.07);
    this.playTone(783.99, 0.18, 'sine', 0.1, 0.14);
  }

  public wrong(): void {
    this.playTone(230, 0.15, 'sawtooth', 0.075, 0, 170);
    this.playTone(175, 0.18, 'sawtooth', 0.075, 0.09, 130);
  }

  public fanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.22, 'triangle', 0.095, i * 0.085);
    });
  }
}
