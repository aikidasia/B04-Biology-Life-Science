export class LabAudio {
  private ctx: AudioContext | null = null;
  private bgm: HTMLAudioElement | null = null;
  private muted = false;
  private unlocked = false;
  private alarmCooldown = 0;
  private bubbleCooldown = 0;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch {
          this.ctx = null;
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    if (!this.bgm) {
      try {
        this.bgm = new Audio('assets/audio/bgm_lab.mp3');
        this.bgm.loop = true;
        this.bgm.volume = this.muted ? 0 : 0.28;
      } catch {
        this.bgm = null;
      }
    }
    if (!this.unlocked) {
      this.unlocked = true;
      if (this.bgm && !this.muted) {
        void this.bgm.play().catch(() => {});
      }
    }
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    if (this.bgm) {
      this.bgm.volume = m ? 0 : 0.28;
      if (m) {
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

  public updateAmbience(dt: number, maxStress: number, isPlaying: boolean): void {
    if (!isPlaying || this.muted || !this.ctx || this.ctx.state !== 'running') return;

    // Gentle bubbling vat ambience
    this.bubbleCooldown -= dt;
    if (this.bubbleCooldown <= 0) {
      this.bubbleCooldown = 1.4 + Math.random() * 2.2;
      this.playBubblePop();
    }

    // Rising-pitch alarm soundscape during thermal/pH danger
    if (maxStress > 0.48) {
      this.alarmCooldown -= dt;
      if (this.alarmCooldown <= 0) {
        const urgency = Math.min(1, (maxStress - 0.48) / 0.52);
        this.alarmCooldown = 0.65 - urgency * 0.38;
        this.playAlarmPulse(urgency);
      }
    } else {
      this.alarmCooldown = 0.1;
    }
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    delay = 0,
  ): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.02, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(duration: number, filterFreqStart: number, filterFreqEnd: number, gainPeak: number): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const sampleRate = this.ctx.sampleRate;
    const len = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const now = this.ctx.currentTime;
    filter.frequency.setValueAtTime(filterFreqStart, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, filterFreqEnd), now + duration);
    filter.Q.value = 1.8;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  public playBubblePop(): void {
    const base = 260 + Math.random() * 240;
    this.playTone(base, base * 1.85, 0.08, 'sine', 0.035);
  }

  public playPlace(): void {
    this.playTone(320, 520, 0.09, 'triangle', 0.14);
    this.playTone(640, 760, 0.07, 'sine', 0.08, 0.03);
  }

  public playCatalyze(combo: number): void {
    const semi = Math.min(combo, 12);
    const root = 440 * Math.pow(2, semi / 12);
    // Lock-and-key snap + bright harmonic pop
    this.playTone(root * 0.75, root, 0.08, 'triangle', 0.16);
    this.playTone(root * 1.25, root * 1.5, 0.14, 'sine', 0.14, 0.05);
    if (combo >= 3) {
      this.playTone(root * 2, root * 2.25, 0.16, 'sine', 0.1, 0.09);
    }
  }

  public playMutate(): void {
    this.playTone(540, 780, 0.09, 'sine', 0.07);
    this.playTone(780, 480, 0.09, 'triangle', 0.06, 0.07);
  }

  public playInhibitorClog(): void {
    this.playTone(210, 115, 0.18, 'sawtooth', 0.11);
    this.playTone(165, 95, 0.16, 'square', 0.07, 0.06);
  }

  public playInhibitorCleared(): void {
    this.playTone(380, 760, 0.12, 'triangle', 0.14);
    this.playTone(760, 1020, 0.14, 'sine', 0.11, 0.06);
  }

  public playDenature(): void {
    // Unraveling crumble + hiss
    this.playTone(420, 140, 0.28, 'sawtooth', 0.12);
    this.playTone(310, 95, 0.34, 'triangle', 0.11, 0.07);
    this.playNoise(0.28, 1200, 320, 0.09);
  }

  public playDebrisClear(): void {
    this.playNoise(0.12, 1600, 2800, 0.08);
    this.playTone(460, 690, 0.1, 'sine', 0.12, 0.04);
  }

  public playCoolFlush(): void {
    this.playNoise(0.45, 2800, 480, 0.16);
    this.playTone(880, 520, 0.25, 'sine', 0.11, 0.04);
    this.playTone(1320, 780, 0.22, 'triangle', 0.08, 0.1);
  }

  public playShield(): void {
    this.playTone(523, 784, 0.14, 'sine', 0.13);
    this.playTone(784, 1046, 0.18, 'triangle', 0.11, 0.07);
  }

  public playSubstrateBoost(): void {
    this.playTone(330, 660, 0.18, 'triangle', 0.13);
    this.playTone(440, 880, 0.22, 'sine', 0.12, 0.07);
  }

  public playAlarmPulse(urgency: number): void {
    const freq = 620 + urgency * 460;
    this.playTone(freq, freq * 1.12, 0.11, 'sine', 0.055 + urgency * 0.05);
  }

  public playLevelWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.02, 0.2, 'triangle', 0.14, idx * 0.09);
    });
  }

  public playGameOver(): void {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 0.96, 0.24, 'sawtooth', 0.09, idx * 0.12);
    });
  }

  public playClick(): void {
    this.playTone(540, 680, 0.05, 'sine', 0.09);
  }
}
