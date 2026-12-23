import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundEngine {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private heartbeatAcc = 0;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'cellular_architect_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  public async preload(): Promise<void> {
    try {
      const res = await this.audio.load({
        bgm: 'assets/audio/bgm_microscope.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  private getCtx(): { ctx: AudioContext; out: GainNode } | null {
    if (this.audio.isMuted()) return null;
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || ctx.state !== 'running') return null;
    return { ctx, out };
  }

  public playSnap(): void {
    const s = this.getCtx();
    if (!s) return;
    const now = s.ctx.currentTime;
    const osc = s.ctx.createOscillator();
    const gain = s.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(s.out);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playRemove(): void {
    const s = this.getCtx();
    if (!s) return;
    const now = s.ctx.currentTime;
    const osc = s.ctx.createOscillator();
    const gain = s.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.1);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(s.out);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playLocked(): void {
    const s = this.getCtx();
    if (!s) return;
    const now = s.ctx.currentTime;
    const osc = s.ctx.createOscillator();
    const gain = s.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.setValueAtTime(115, now + 0.06);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(s.out);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playHarvest(): void {
    const s = this.getCtx();
    if (!s) return;
    const now = s.ctx.currentTime;
    const freqs = [660, 990];
    freqs.forEach((f, i) => {
      const osc = s.ctx.createOscillator();
      const gain = s.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.04);
      osc.frequency.exponentialRampToValueAtTime(f * 1.18, now + i * 0.04 + 0.11);
      gain.gain.setValueAtTime(0.13, now + i * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.15);
      osc.connect(gain);
      gain.connect(s.out);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.16);
    });
  }

  public playWater(): void {
    const s = this.getCtx();
    if (!s) return;
    const now = s.ctx.currentTime;
    const osc = s.ctx.createOscillator();
    const gain = s.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.12);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(s.out);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playPulse(): void {
    const s = this.getCtx();
    if (!s) return;
    const now = s.ctx.currentTime;
    const osc = s.ctx.createOscillator();
    const gain = s.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.28);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(s.out);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  public playEnemyPop(): void {
    const s = this.getCtx();
    if (!s) return;
    const now = s.ctx.currentTime;
    const osc = s.ctx.createOscillator();
    const gain = s.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(s.out);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playDamage(): void {
    const s = this.getCtx();
    if (!s) return;
    const now = s.ctx.currentTime;
    const osc = s.ctx.createOscillator();
    const gain = s.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.2);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(s.out);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  public playVictory(): void {
    const s = this.getCtx();
    if (!s) return;
    const now = s.ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      const osc = s.ctx.createOscillator();
      const gain = s.ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.08;
      osc.frequency.setValueAtTime(n, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain);
      gain.connect(s.out);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  public playGameOver(): void {
    const s = this.getCtx();
    if (!s) return;
    const now = s.ctx.currentTime;
    const notes = [330, 293.66, 220];
    notes.forEach((n, idx) => {
      const osc = s.ctx.createOscillator();
      const gain = s.ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.16;
      osc.frequency.setValueAtTime(n, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(s.out);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  /**
   * Heartbeat sound quickens as the environment becomes hostile or energy/water drops.
   * stress in [0, 1]
   */
  public updateHeartbeat(dt: number, stress: number): void {
    if (stress <= 0.12) {
      this.heartbeatAcc = 0;
      return;
    }
    const clamped = Math.min(1, Math.max(0, stress));
    const bpm = 64 + clamped * 92; // 64 BPM up to 156 BPM
    const interval = 60 / bpm;
    this.heartbeatAcc += dt;
    if (this.heartbeatAcc >= interval) {
      this.heartbeatAcc -= interval;
      this.playHeartbeatThump(0.1 + clamped * 0.18);
    }
  }

  private playHeartbeatThump(vol: number): void {
    const s = this.getCtx();
    if (!s) return;
    const now = s.ctx.currentTime;
    // Lub-dub double thump
    const beats = [
      { delay: 0, freq: 68, gain: vol },
      { delay: 0.13, freq: 56, gain: vol * 0.72 },
    ];
    for (const b of beats) {
      const osc = s.ctx.createOscillator();
      const gain = s.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(b.freq, now + b.delay);
      osc.frequency.exponentialRampToValueAtTime(34, now + b.delay + 0.1);
      gain.gain.setValueAtTime(b.gain, now + b.delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + b.delay + 0.12);
      osc.connect(gain);
      gain.connect(s.out);
      osc.start(now + b.delay);
      osc.stop(now + b.delay + 0.13);
    }
  }
}
