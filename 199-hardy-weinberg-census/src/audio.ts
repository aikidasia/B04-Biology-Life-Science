import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import { MorphType } from './types';

class SanctuaryAudio {
  private mgr: AudioManager;
  private bgmStarted = false;
  private loaded = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.72,
      muteStorageKey: 'hw_census_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async initAndPlayBgm(): Promise<void> {
    this.mgr.unlock();
    if (!this.loaded) {
      this.loaded = true;
      try {
        await this.mgr.load({ bgm: 'assets/audio/bgm_sanctuary.mp3' });
      } catch {
        // Non-fatal if audio fails in headless environment
      }
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 600 });
    }
  }

  public toggleMute(): boolean {
    this.mgr.unlock();
    const next = this.mgr.toggleMute();
    if (!next && !this.bgmStarted) {
      void this.initAndPlayBgm();
    }
    return next;
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  private getCtxAndOut(): { ctx: AudioContext; out: GainNode } | null {
    if (this.mgr.isMuted()) return null;
    this.mgr.unlock();
    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    if (!ctx || !out || ctx.state !== 'running') return null;
    return { ctx, out };
  }

  public playUiClick(): void {
    const ao = this.getCtxAndOut();
    if (!ao) return;
    const { ctx, out } = ao;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(990, now + 0.045);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playNetSwoosh(): void {
    const ao = this.getCtxAndOut();
    if (!ao) return;
    const { ctx, out } = ao;
    const now = ctx.currentTime;

    // Short filtered noise burst for butterfly net air swoosh
    const dur = 0.16;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(750, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + dur);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(now);
  }

  public playDataPing(morph: MorphType, isMutant = false): void {
    const ao = this.getCtxAndOut();
    if (!ao) return;
    const { ctx, out } = ao;
    const now = ctx.currentTime;

    const freqMap: Record<MorphType, number> = {
      AA: 523.25, // C5
      Aa: 659.25, // E5
      aa: 783.99, // G5
    };
    const baseFreq = isMutant ? 932.33 : freqMap[morph]; // Bb5 for mutant alert

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.015, now + 0.08);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(baseFreq * 2, now);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.08, now);
    overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(out);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 0.24);
    overtone.stop(now + 0.12);
  }

  public playTrapDeploy(): void {
    const ao = this.getCtxAndOut();
    if (!ao) return;
    const { ctx, out } = ao;
    const now = ctx.currentTime;

    const notes = [392.0, 587.33]; // G4 -> D5 brass ping
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.07;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playGelScan(): void {
    const ao = this.getCtxAndOut();
    if (!ao) return;
    const { ctx, out } = ao;
    const now = ctx.currentTime;

    const notes = [440, 554.37, 659.25, 880]; // A major lab-chime sweep
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.055;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playStampThud(isCorrect: boolean): void {
    const ao = this.getCtxAndOut();
    if (!ao) return;
    const { ctx, out } = ao;
    const now = ctx.currentTime;

    // Punchy mechanical rubber-stamp thud
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(155, now);
    thud.frequency.exponentialRampToValueAtTime(46, now + 0.13);
    thudGain.gain.setValueAtTime(0.45, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    thud.connect(thudGain);
    thudGain.connect(out);
    thud.start(now);
    thud.stop(now + 0.18);

    // Feedback chime or muted double-buzz
    const fb = ctx.createOscillator();
    const fbGain = ctx.createGain();
    fb.type = isCorrect ? 'triangle' : 'sawtooth';
    const t = now + 0.09;
    if (isCorrect) {
      fb.frequency.setValueAtTime(587.33, t);
      fb.frequency.setValueAtTime(880, t + 0.08);
      fbGain.gain.setValueAtTime(0.18, t);
      fbGain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
    } else {
      fb.frequency.setValueAtTime(220, t);
      fb.frequency.linearRampToValueAtTime(165, t + 0.22);
      fbGain.gain.setValueAtTime(0.14, t);
      fbGain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    }
    fb.connect(fbGain);
    fbGain.connect(out);
    fb.start(t);
    fb.stop(t + 0.36);
  }

  public playMorphDance(): void {
    const ao = this.getCtxAndOut();
    if (!ao) return;
    const { ctx, out } = ao;
    const now = ctx.currentTime;

    // Lush celebratory major-9th arpeggio
    const chord = [523.25, 659.25, 783.99, 987.77, 1174.66];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.075;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.17, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.68);
    });
  }
}

export const sanctuaryAudio = new SanctuaryAudio();
