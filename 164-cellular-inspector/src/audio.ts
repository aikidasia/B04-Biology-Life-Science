import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

export class LabAudio {
  private manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.65,
      muteStorageKey: 'cellular_inspector_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async preloadBgm(): Promise<void> {
    if (this.bgmLoaded) return;
    try {
      const res = await this.manager.load({
        bgm: 'assets/audio/microscopy_bgm.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted && this.bgmLoaded) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    } else if (!this.bgmLoaded) {
      void this.preloadBgm().then(() => {
        if (this.bgmLoaded && !this.bgmStarted) {
          this.bgmStarted = true;
          this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
        }
      });
    }
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  toggleMute(): boolean {
    this.manager.unlock();
    const muted = this.manager.toggleMute();
    if (!muted && !this.bgmStarted && this.bgmLoaded) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 400 });
    }
    return muted;
  }

  private getSfxBus(): { ctx: AudioContext; out: GainNode } | null {
    if (this.manager.isMuted()) return null;
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || ctx.state !== 'running') return null;
    return { ctx, out };
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(duration: number, filterFreq: number, volume: number, delay = 0): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime + delay;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp((-i / bufferSize) * 3.5);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(2.0, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  playScan(): void {
    this.playTone(520, 780, 0.14, 'sine', 0.14);
    this.playTone(1040, 1180, 0.1, 'triangle', 0.08, 0.05);
  }

  playApprove(): void {
    this.playTone(440, 554, 0.11, 'sine', 0.18, 0);
    this.playTone(659, 880, 0.18, 'triangle', 0.16, 0.07);
  }

  playApoptosis(): void {
    this.playTone(620, 180, 0.22, 'sawtooth', 0.11, 0);
    this.playNoise(0.24, 1400, 0.18, 0.02);
    this.playTone(320, 480, 0.16, 'sine', 0.14, 0.15);
  }

  playRepair(): void {
    this.playTone(392, 523, 0.12, 'sine', 0.15, 0);
    this.playTone(523, 659, 0.12, 'sine', 0.15, 0.08);
    this.playTone(659, 1046, 0.2, 'triangle', 0.16, 0.16);
  }

  playGrab(): void {
    this.playTone(340, 460, 0.07, 'sine', 0.12);
  }

  playEquatorSnap(): void {
    this.playTone(587, 880, 0.12, 'triangle', 0.18, 0);
    this.playTone(1174, 1318, 0.09, 'sine', 0.1, 0.04);
  }

  playSpindleAttach(comboIndex: number): void {
    const base = 440 * Math.pow(1.09, Math.min(comboIndex, 10));
    this.playTone(base, base * 1.25, 0.11, 'triangle', 0.17, 0);
    this.playTone(base * 2, base * 2.1, 0.08, 'sine', 0.09, 0.03);
  }

  playAnaphasePull(): void {
    this.playTone(220, 560, 0.35, 'sine', 0.16, 0);
    this.playNoise(0.32, 900, 0.12, 0);
    this.playTone(440, 660, 0.28, 'triangle', 0.12, 0.12);
  }

  playCytokinesisPop(): void {
    this.playTone(330, 660, 0.14, 'sine', 0.2, 0);
    this.playTone(523, 784, 0.16, 'triangle', 0.18, 0.08);
    this.playTone(784, 1046, 0.24, 'sine', 0.18, 0.16);
  }

  playWarningAlarm(): void {
    this.playTone(260, 190, 0.16, 'sawtooth', 0.18, 0);
    this.playTone(230, 150, 0.22, 'sawtooth', 0.2, 0.14);
  }

  playUpgrade(): void {
    this.playTone(523, 659, 0.1, 'triangle', 0.16, 0);
    this.playTone(659, 784, 0.1, 'triangle', 0.16, 0.07);
    this.playTone(784, 1046, 0.2, 'sine', 0.18, 0.14);
  }

  playWaveClear(): void {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.02, 0.18, 'triangle', 0.15, i * 0.08);
    });
  }

  playVictory(): void {
    const notes = [523, 659, 784, 1046, 1318];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.01, 0.28, 'triangle', 0.17, i * 0.1);
    });
  }

  playGameOver(): void {
    const notes = [330, 293, 246, 196];
    notes.forEach((n, i) => {
      this.playTone(n, n * 0.96, 0.28, 'sawtooth', 0.13, i * 0.13);
    });
  }

  playClick(): void {
    this.playTone(680, 520, 0.05, 'sine', 0.1);
  }
}

export const labAudio = new LabAudio();
