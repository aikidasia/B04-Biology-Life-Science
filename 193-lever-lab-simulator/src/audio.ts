// Audio manager: looping lab BGM, decoded WAV SFX, and dynamic muscle tension hum

export type SfxKey =
  | 'ui_click'
  | 'joint_click'
  | 'joint_snap'
  | 'barbell_clank'
  | 'soccer_kick'
  | 'rung_grab'
  | 'strain_warn'
  | 'success_chime';

const SFX_FILES: Record<SfxKey, string> = {
  ui_click: 'assets/audio/ui_click.wav',
  joint_click: 'assets/audio/joint_click.wav',
  joint_snap: 'assets/audio/joint_snap.wav',
  barbell_clank: 'assets/audio/barbell_clank.wav',
  soccer_kick: 'assets/audio/soccer_kick.wav',
  rung_grab: 'assets/audio/rung_grab.wav',
  strain_warn: 'assets/audio/strain_warn.wav',
  success_chime: 'assets/audio/success_chime.wav',
};

export class LabAudio {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private humOsc: OscillatorNode | null = null;
  private humGain: GainNode | null = null;
  private humFilter: BiquadFilterNode | null = null;
  private unlocked = false;
  private muted = false;
  private loadingStarted = false;
  private lastPlayed = new Map<SfxKey, number>();

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.bgmEl && !this.muted && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {});
      }
      return;
    }

    this.unlocked = true;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this.setupTensionHum();
        this.preloadBuffers();
      }
    } catch {
      // AudioContext unavailable
    }

    try {
      this.bgmEl = new Audio('assets/audio/lab_bgm.mp3');
      this.bgmEl.loop = true;
      this.bgmEl.volume = this.muted ? 0 : 0.28;
      if (!this.muted) {
        this.bgmEl.play().catch(() => {});
      }
    } catch {
      // Ignore BGM playback error
    }
  }

  private setupTensionHum(): void {
    if (!this.ctx) return;
    try {
      this.humOsc = this.ctx.createOscillator();
      this.humFilter = this.ctx.createBiquadFilter();
      this.humGain = this.ctx.createGain();

      this.humOsc.type = 'sawtooth';
      this.humOsc.frequency.value = 68;

      this.humFilter.type = 'lowpass';
      this.humFilter.frequency.value = 210;
      this.humFilter.Q.value = 2.5;

      this.humGain.gain.value = 0.0;

      this.humOsc.connect(this.humFilter);
      this.humFilter.connect(this.humGain);
      this.humGain.connect(this.ctx.destination);
      this.humOsc.start();
    } catch {
      // Ignore hum setup errors
    }
  }

  private preloadBuffers(): void {
    if (this.loadingStarted || !this.ctx) return;
    this.loadingStarted = true;
    const ctx = this.ctx;

    (Object.keys(SFX_FILES) as SfxKey[]).forEach((key) => {
      fetch(SFX_FILES[key])
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => (buf ? ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          if (decoded) this.buffers.set(key, decoded);
        })
        .catch(() => {});
    });
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.bgmEl) {
      this.bgmEl.volume = mute ? 0 : 0.28;
      if (mute) {
        this.bgmEl.pause();
      } else if (this.unlocked) {
        this.bgmEl.play().catch(() => {});
      }
    }
    if (this.humGain && this.ctx) {
      this.humGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.play('ui_click', 0.5);
    }
    return this.muted;
  }

  public updateTensionHum(totalTension: number, strain: number): void {
    if (!this.ctx || !this.humGain || !this.humOsc || !this.humFilter) return;
    const now = this.ctx.currentTime;
    if (this.muted || totalTension < 0.04) {
      this.humGain.gain.setTargetAtTime(0, now, 0.06);
      return;
    }

    const clampedT = Math.min(1, totalTension);
    const targetGain = 0.025 + clampedT * 0.045 + strain * 0.04;
    const targetFreq = 64 + clampedT * 62 + strain * 45;
    const targetCutoff = 180 + clampedT * 260 + strain * 400;

    this.humGain.gain.setTargetAtTime(targetGain, now, 0.05);
    this.humOsc.frequency.setTargetAtTime(targetFreq, now, 0.05);
    this.humFilter.frequency.setTargetAtTime(targetCutoff, now, 0.05);
  }

  public play(key: SfxKey, volume = 0.8, minIntervalMs = 80): void {
    if (this.muted || !this.unlocked || !this.ctx) return;

    const nowMs = performance.now();
    const prev = this.lastPlayed.get(key) ?? 0;
    if (nowMs - prev < minIntervalMs) return;
    this.lastPlayed.set(key, nowMs);

    const buf = this.buffers.get(key);
    if (!buf) return;

    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buf;
      gain.gain.value = Math.max(0, Math.min(1, volume));
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    } catch {
      // Ignore playback errors
    }
  }
}
