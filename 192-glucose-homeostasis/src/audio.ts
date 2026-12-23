export class AudioManager {
  private ctx: AudioContext | null = null;
  private bgmEl: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;

  // Continuous valve sound nodes
  private valveGain: GainNode | null = null;
  private valveOsc: OscillatorNode | null = null;
  private valveNoise: AudioBufferSourceNode | null = null;
  private activeValve: 'insulin' | 'glucagon' | null = null;
  private noiseBuffer: AudioBuffer | null = null;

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
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.unlocked) {
      this.unlocked = true;
      this.initBgm();
    }
    if (this.bgmEl && !this.muted && this.bgmEl.paused) {
      this.bgmEl.play().catch(() => {});
    }
  }

  private initBgm(): void {
    if (this.bgmEl) return;
    try {
      const el = new Audio('assets/audio/ambient_pulse.mp3');
      el.loop = true;
      el.volume = this.muted ? 0 : 0.24;
      el.preload = 'auto';
      this.bgmEl = el;
      if (!this.muted) {
        el.play().catch(() => {});
      }
    } catch {
      // Audio element optional
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.bgmEl) {
      this.bgmEl.volume = this.muted ? 0 : 0.24;
      if (!this.muted && this.unlocked && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {});
      }
    }
    if (this.muted) {
      this.setValveActive(null);
    }
    return this.muted;
  }

  private getNoiseBuffer(): AudioBuffer | null {
    if (!this.ctx) return null;
    if (this.noiseBuffer) return this.noiseBuffer;
    const len = this.ctx.sampleRate * 1.5;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  public setValveActive(valve: 'insulin' | 'glucagon' | null): void {
    if (this.muted || !this.ctx || !this.unlocked) {
      valve = null;
    }
    if (this.activeValve === valve) return;

    // Tear down previous valve hum smoothly
    if (this.valveGain && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        this.valveGain.gain.cancelScheduledValues(now);
        this.valveGain.gain.setTargetAtTime(0.0001, now, 0.04);
      } catch {
        // ignore
      }
      const oldOsc = this.valveOsc;
      const oldNoise = this.valveNoise;
      setTimeout(() => {
        try { oldOsc?.stop(); } catch { /* ignore */ }
        try { oldNoise?.stop(); } catch { /* ignore */ }
      }, 150);
      this.valveGain = null;
      this.valveOsc = null;
      this.valveNoise = null;
    }

    this.activeValve = valve;
    if (!valve || !this.ctx) return;

    const now = this.ctx.currentTime;
    const masterGain = this.ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.075, now + 0.08);
    masterGain.connect(this.ctx.destination);

    // Resonant bio-synth tone
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(valve === 'insulin' ? 440 : 293.66, now);
    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(0.42, now);
    osc.connect(oscGain);
    oscGain.connect(masterGain);
    osc.start(now);

    // Soft filtered valve hiss
    const buf = this.getNoiseBuffer();
    let noise: AudioBufferSourceNode | null = null;
    if (buf) {
      noise = this.ctx.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(valve === 'insulin' ? 1850 : 1200, now);
      filter.Q.setValueAtTime(2.2, now);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.28, now);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(masterGain);
      noise.start(now);
    }

    this.valveGain = masterGain;
    this.valveOsc = osc;
    this.valveNoise = noise;

    // Soft onset chime
    this.playValveChime(valve);
  }

  private playValveChime(valve: 'insulin' | 'glucagon'): void {
    if (this.muted || !this.ctx || !this.unlocked) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const startFreq = valve === 'insulin' ? 660 : 392;
    const endFreq = valve === 'insulin' ? 528 : 494;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.12);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playHeartbeat(intensity: number): void {
    if (this.muted || !this.ctx || !this.unlocked) return;
    const now = this.ctx.currentTime;
    const vol = 0.045 + intensity * 0.065;

    // Lub
    this.scheduleThump(now, 72, 42, vol, 0.09);
    // Dub
    this.scheduleThump(now + 0.14, 88, 48, vol * 0.72, 0.08);
  }

  private scheduleThump(time: number, f0: number, f1: number, vol: number, dur: number): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f0, time);
    osc.frequency.exponentialRampToValueAtTime(f1, time + dur);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(time);
    osc.stop(time + dur + 0.01);
  }

  public playWarningPip(isCritical: boolean): void {
    if (this.muted || !this.ctx || !this.unlocked) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isCritical ? 980 : 740, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(isCritical ? 0.08 : 0.045, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (isCritical ? 0.11 : 0.08));
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playEventAlert(): void {
    if (this.muted || !this.ctx || !this.unlocked) return;
    const now = this.ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99];
    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const t = now + idx * 0.075;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.055, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playUiClick(): void {
    if (this.muted || !this.ctx || !this.unlocked) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.05);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playEndFanfare(victory: boolean): void {
    this.setValveActive(null);
    if (this.muted || !this.ctx || !this.unlocked) return;
    const now = this.ctx.currentTime;
    const notes = victory ? [523.25, 659.25, 783.99, 1046.5] : [392, 349.23, 311.13, 261.63];
    notes.forEach((f, idx) => {
      if (!this.ctx) return;
      const t = now + idx * 0.11;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }
}
