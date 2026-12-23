export class ClinicAudio {
  private ctx: AudioContext | null = null;
  private bgm: HTMLAudioElement | null = null;
  private muted = false;
  private unlocked = false;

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
      void this.ctx.resume();
    }
    if (!this.bgm) {
      try {
        this.bgm = new Audio('assets/audio/clinic_bgm.mp3');
        this.bgm.loop = true;
        this.bgm.volume = this.muted ? 0 : 0.24;
      } catch {
        this.bgm = null;
      }
    }
    if (!this.unlocked) {
      this.unlocked = true;
      if (this.bgm && !this.muted) {
        void this.bgm.play().catch(() => {
          // Autoplay blocked until next gesture
        });
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.bgm) {
      this.bgm.volume = this.muted ? 0 : 0.24;
      if (!this.muted && this.unlocked) {
        void this.bgm.play().catch(() => {});
      }
    }
    return this.muted;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.14,
    delay = 0
  ): void {
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors
    }
  }

  public slideClink(): void {
    this.playTone(1380, 1760, 0.06, 'triangle', 0.11, 0);
    this.playTone(2100, 1620, 0.07, 'sine', 0.07, 0.035);
  }

  public focusHum(): void {
    this.playTone(240, 420, 0.18, 'sine', 0.08, 0);
    this.playTone(540, 680, 0.12, 'triangle', 0.05, 0.08);
  }

  public dispense(): void {
    this.playTone(460, 740, 0.09, 'sine', 0.1, 0);
  }

  public cureChime(): void {
    this.playTone(523.25, 523.25, 0.14, 'triangle', 0.13, 0);
    this.playTone(659.25, 659.25, 0.16, 'triangle', 0.13, 0.07);
    this.playTone(783.99, 1046.5, 0.24, 'sine', 0.14, 0.14);
  }

  public errorBuzz(): void {
    this.playTone(190, 130, 0.22, 'sawtooth', 0.11, 0);
    this.playTone(150, 110, 0.2, 'square', 0.06, 0.09);
  }

  public resistanceAlarm(): void {
    this.playTone(680, 420, 0.14, 'sawtooth', 0.11, 0);
    this.playTone(680, 380, 0.18, 'sawtooth', 0.12, 0.17);
  }

  public centrifugeSpin(): void {
    this.playTone(180, 520, 0.32, 'sine', 0.09, 0);
    this.playTone(360, 760, 0.25, 'triangle', 0.06, 0.12);
  }

  public upgradeChime(): void {
    this.playTone(440, 440, 0.11, 'triangle', 0.12, 0);
    this.playTone(554.37, 554.37, 0.11, 'triangle', 0.12, 0.07);
    this.playTone(659.25, 659.25, 0.12, 'triangle', 0.12, 0.14);
    this.playTone(880, 880, 0.24, 'sine', 0.14, 0.21);
  }

  public shiftComplete(): void {
    this.playTone(523.25, 523.25, 0.16, 'triangle', 0.13, 0);
    this.playTone(659.25, 659.25, 0.16, 'triangle', 0.13, 0.09);
    this.playTone(783.99, 783.99, 0.18, 'triangle', 0.13, 0.18);
    this.playTone(1046.5, 1046.5, 0.34, 'sine', 0.15, 0.27);
  }

  public uiClick(): void {
    this.playTone(760, 920, 0.04, 'sine', 0.07, 0);
  }
}
