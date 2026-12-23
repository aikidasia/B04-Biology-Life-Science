import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

export class BiotechAudio {
  private audio: AudioManager;
  private bgmTimer: number | null = null;
  private bgmRunning = false;
  private stepIndex = 0;

  // C Lydian / lush futuristic biotech ambient chord progression (Hz)
  private readonly chords: number[][] = [
    [130.81, 196.0, 246.94, 293.66], // Cmaj9
    [146.83, 220.0, 261.63, 329.63], // Dm9
    [110.0, 164.81, 246.94, 329.63], // Am9
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
  ];

  private readonly arpNotes: number[] = [
    523.25, 587.33, 659.25, 739.99, 783.99, 987.77, 783.99, 659.25,
  ];

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'cell_fate_studio_muted',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmRunning) {
      this.startAmbientBgm();
    }
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  private startAmbientBgm(): void {
    if (this.bgmRunning) return;
    this.bgmRunning = true;
    this.scheduleBgmBeat();
    this.bgmTimer = window.setInterval(() => this.scheduleBgmBeat(), 1200);
  }

  private scheduleBgmBeat(): void {
    const ctx = this.audio.context;
    const bgmGain = this.audio.bgmGain;
    if (!ctx || !bgmGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    // Warm filtered bio-pad every 4 beats (4.8s)
    if (this.stepIndex % 4 === 0) {
      const chord = this.chords[(this.stepIndex / 4) % this.chords.length];
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(520, now);
        filter.frequency.exponentialRampToValueAtTime(920, now + 2.4);
        filter.frequency.exponentialRampToValueAtTime(420, now + 4.7);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.12 : 0.055, now + 1.1);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.8);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(bgmGain);

        osc.start(now);
        osc.stop(now + 4.9);
      });
    }

    // Soft crystalline bio-pulse arpeggio
    const note = this.arpNotes[this.stepIndex % this.arpNotes.length];
    const arpOsc = ctx.createOscillator();
    const arpGain = ctx.createGain();
    arpOsc.type = 'sine';
    arpOsc.frequency.setValueAtTime(note, now + 0.05);
    arpGain.gain.setValueAtTime(0.0001, now + 0.05);
    arpGain.gain.linearRampToValueAtTime(0.045, now + 0.09);
    arpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
    arpOsc.connect(arpGain);
    arpGain.connect(bgmGain);
    arpOsc.start(now + 0.05);
    arpOsc.stop(now + 1.0);

    this.stepIndex++;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ): void {
    const ctx = this.audio.context;
    const sfxGain = this.audio.sfxGain;
    if (!ctx || !sfxGain || ctx.state !== 'running') return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, start);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + duration);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  public playGeneSwitch(isOn: boolean): void {
    this.audio.unlock();
    if (isOn) {
      this.playTone(523.25, 783.99, 0.16, 'sine', 0.24, 0);
      this.playTone(1046.5, 1046.5, 0.22, 'triangle', 0.14, 0.05);
    } else {
      this.playTone(659.25, 440.0, 0.16, 'sine', 0.2, 0);
      this.playTone(392.0, 329.63, 0.18, 'triangle', 0.11, 0.04);
    }
  }

  public playPipetteLoad(): void {
    this.audio.unlock();
    this.playTone(340, 680, 0.1, 'sine', 0.18, 0);
  }

  public playPipetteDrop(): void {
    this.audio.unlock();
    this.playTone(720, 280, 0.12, 'sine', 0.22, 0);
    this.playTone(420, 880, 0.14, 'sine', 0.16, 0.06);
  }

  public playPathwayShockwave(): void {
    this.audio.unlock();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.01, 0.42, 'sine', 0.2, i * 0.055);
      this.playTone(n * 2, n * 2, 0.26, 'triangle', 0.07, i * 0.055 + 0.02);
    });
    this.playTone(130.81, 65.4, 0.45, 'sine', 0.26, 0);
  }

  public playOrganHealed(): void {
    this.audio.unlock();
    const fanfare = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
    fanfare.forEach((n, i) => {
      this.playTone(n, n, 0.65, 'triangle', 0.18, i * 0.07);
      this.playTone(n * 0.5, n * 0.5, 0.7, 'sine', 0.14, i * 0.07);
    });
  }

  public playWarning(severe = false): void {
    this.audio.unlock();
    if (severe) {
      this.playTone(210, 120, 0.28, 'sawtooth', 0.22, 0);
      this.playTone(175, 95, 0.32, 'sawtooth', 0.22, 0.16);
    } else {
      this.playTone(280, 180, 0.22, 'sawtooth', 0.16, 0);
    }
  }

  public playSporeZap(): void {
    this.audio.unlock();
    this.playTone(1180, 420, 0.12, 'triangle', 0.2, 0);
    this.playTone(880, 1320, 0.16, 'sine', 0.16, 0.05);
  }

  public playPowerSurge(): void {
    this.audio.unlock();
    this.playTone(140, 260, 0.25, 'sawtooth', 0.15, 0);
    this.playTone(260, 140, 0.25, 'sawtooth', 0.15, 0.24);
  }

  public playCalibrateSuccess(): void {
    this.audio.unlock();
    this.playTone(440, 880, 0.16, 'sine', 0.22, 0);
    this.playTone(880, 1174.66, 0.24, 'triangle', 0.18, 0.09);
  }

  public playResynth(): void {
    this.audio.unlock();
    this.playTone(392, 587.33, 0.14, 'sine', 0.16, 0);
    this.playTone(587.33, 783.99, 0.18, 'sine', 0.14, 0.08);
  }

  public dispose(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.audio.dispose();
  }
}
