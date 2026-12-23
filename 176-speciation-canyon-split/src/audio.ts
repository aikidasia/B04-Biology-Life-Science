import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundController {
  private audio: AudioManager;
  private loadStarted = false;
  private loadReady = false;
  private bgmStarted = false;
  private lastChimeTime = 0;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.62,
      muteStorageKey: 'speciation_canyon_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  public async initAndUnlock(): Promise<void> {
    this.audio.unlock();
    if (!this.loadStarted) {
      this.loadStarted = true;
      await this.audio.load({
        bgm: 'assets/audio/ambient_bgm.mp3',
        canyon: 'assets/audio/sfx_canyon.wav',
        river: 'assets/audio/sfx_river.wav',
        climate: 'assets/audio/sfx_climate.wav',
        predator: 'assets/audio/sfx_predator.wav',
        volcano: 'assets/audio/sfx_volcano.wav',
        remove: 'assets/audio/sfx_remove.wav',
        click: 'assets/audio/sfx_click.wav',
        speciation: 'assets/audio/sfx_speciation.wav',
      });
      this.loadReady = true;
    }
    if (!this.bgmStarted && this.loadReady) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 1000 });
    }
  }

  public playSfx(
    key: 'canyon' | 'river' | 'climate' | 'predator' | 'volcano' | 'remove' | 'click' | 'speciation',
    opts?: { volume?: number; rate?: number; jitter?: number }
  ): void {
    if (!this.loadReady || this.audio.isMuted()) return;
    this.audio.playSfx(key, opts);
  }

  /**
   * Synthesize a delicate organic mating-song chime on the shared WebAudio context
   * routed through audio.sfxGain so mute/volume buses apply automatically.
   * Distinct evolved populations literally sing at different pitches and rhythms!
   */
  public playMatingSongChime(songPitch: number, songRhythm: number): void {
    if (this.audio.isMuted()) return;
    const ctx = this.audio.context;
    const dest = this.audio.sfxGain;
    if (!ctx || !dest || ctx.state !== 'running') return;

    const nowMs = performance.now();
    if (nowMs - this.lastChimeTime < 550) return;
    this.lastChimeTime = nowMs;

    const now = ctx.currentTime;
    // Map songPitch 0..1 to pentatonic-friendly warm bird/marimba range (380 Hz .. 1080 Hz)
    const baseFreq = 380 + songPitch * 680;
    const secondOffset = 0.08 + (1 - songRhythm) * 0.11;
    const secondFreq = baseFreq * (songRhythm > 0.5 ? 1.25 : 1.125);

    const playNote = (startTime: number, freq: number, gainPeak: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = songPitch > 0.55 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, startTime + 0.09);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.18);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + 0.2);
    };

    playNote(now, baseFreq, 0.11);
    playNote(now + secondOffset, secondFreq, 0.085);
  }

  public toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
