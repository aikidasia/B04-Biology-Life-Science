import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import type { BarrierType, OrganismMode, ValleySide } from '../types';

export class Soundscape {
  private audio: AudioManager;
  private bgmStarted = false;
  private bgmLoaded = false;
  private lastChirpTime = 0;
  private lastSlideTime = 0;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.65,
      muteStorageKey: 'canyon_divergence_muted',
      defaultSfxMinGapMs: 60,
    });
  }

  public async preload(): Promise<void> {
    const res = await this.audio.load({
      ambient: 'assets/audio/canyon_ambient.mp3',
    });
    this.bgmLoaded = res.loaded.includes('ambient');
    if (this.bgmLoaded && this.bgmStarted && !this.audio.isMuted()) {
      this.audio.playBgm('ambient', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      if (this.bgmLoaded) {
        this.audio.playBgm('ambient', { loop: true, volume: 0.36, fadeMs: 700 });
      }
    }
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted && this.bgmLoaded && this.bgmStarted) {
      this.audio.playBgm('ambient', { loop: true, volume: 0.36, fadeMs: 300 });
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  private getCtxAndOut(): { ctx: AudioContext; out: GainNode } | null {
    if (this.audio.isMuted()) return null;
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || ctx.state !== 'running') return null;
    return { ctx, out };
  }

  public playClick(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.055);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  public playBarrierSound(type: BarrierType): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const nowMs = performance.now();
    if (nowMs - this.lastSlideTime < 140) return;
    this.lastSlideTime = nowMs;

    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    if (type === 'canyon') {
      // Deep tectonic stone rumble
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(92, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.24);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(260, now);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.28);
    } else if (type === 'river') {
      // Shimmering filtered water rush
      const bufferSize = Math.floor(ctx.sampleRate * 0.25);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.5;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(750, now);
      filter.frequency.exponentialRampToValueAtTime(1450, now + 0.22);
      filter.Q.value = 2.2;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      noise.start(now);
      noise.stop(now + 0.26);
    } else if (type === 'sympatric') {
      // Resonant harmonic interval for mating-song niche shift
      [440, 659.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.05);
        gain.gain.setValueAtTime(0.11, now + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.28);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + idx * 0.05);
        osc.stop(now + idx * 0.05 + 0.3);
      });
    } else {
      this.playClick();
    }
  }

  public playMatingChirp(
    side: ValleySide,
    beats: number,
    pitch: number,
    organism: OrganismMode
  ): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const nowMs = performance.now();
    if (nowMs - this.lastChirpTime < 550) return;
    this.lastChirpTime = nowMs;

    const { ctx, out } = nodes;
    const now = ctx.currentTime;
    const pulseCount = Math.max(2, Math.min(4, Math.round(beats * 0.65)));
    const baseFreq = organism === 'squirrel' ? (side === 'west' ? 760 : 940) : (side === 'west' ? 420 : 560);
    const freq = baseFreq * pitch;

    for (let i = 0; i < pulseCount; i++) {
      const t = now + i * (0.11 / Math.max(0.7, beats / 3.5));
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = organism === 'squirrel' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * (1 + i * 0.08), t);
      osc.frequency.exponentialRampToValueAtTime(freq * (organism === 'squirrel' ? 1.28 : 0.85), t + 0.065);
      gain.gain.setValueAtTime(0.065, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.08);
    }
  }

  public playMutationPop(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const t = now + i * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.22);
    });
  }

  public playReconnectionResult(speciated: boolean): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    if (speciated) {
      // Triumphant speciation fanfare
      const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
      notes.forEach((freq, i) => {
        const t = now + i * 0.085;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    } else {
      // Gentle homogenizing blend chord
      const notes = [440, 392, 349.23];
      notes.forEach((freq, i) => {
        const t = now + i * 0.09;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    }
  }
}
