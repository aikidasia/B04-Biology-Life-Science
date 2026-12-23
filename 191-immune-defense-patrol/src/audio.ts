import { Howl, Howler } from 'howler';

export type SfxKey =
  | 'place'
  | 'engulf'
  | 'antibody'
  | 'tcell'
  | 'memory_swarm'
  | 'fever'
  | 'chemical'
  | 'lymph'
  | 'barrier'
  | 'wave'
  | 'hit_tissue'
  | 'ui';

const SFX_FILES: Record<SfxKey, { src: string; vol: number }> = {
  place: { src: 'assets/audio/sfx_place.wav', vol: 0.55 },
  engulf: { src: 'assets/audio/sfx_engulf.wav', vol: 0.45 },
  antibody: { src: 'assets/audio/sfx_antibody.wav', vol: 0.35 },
  tcell: { src: 'assets/audio/sfx_tcell.wav', vol: 0.35 },
  memory_swarm: { src: 'assets/audio/sfx_memory_swarm.wav', vol: 0.6 },
  fever: { src: 'assets/audio/sfx_fever.wav', vol: 0.6 },
  chemical: { src: 'assets/audio/sfx_chemical.wav', vol: 0.58 },
  lymph: { src: 'assets/audio/sfx_lymph.wav', vol: 0.55 },
  barrier: { src: 'assets/audio/sfx_barrier.wav', vol: 0.52 },
  wave: { src: 'assets/audio/sfx_wave.wav', vol: 0.52 },
  hit_tissue: { src: 'assets/audio/sfx_hit_tissue.wav', vol: 0.65 },
  ui: { src: 'assets/audio/sfx_ui.wav', vol: 0.38 },
};

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private unlocked = false;
  private muted = false;
  private lastPlayedAt: Partial<Record<SfxKey, number>> = {};

  constructor(initialMuted = false) {
    this.muted = initialMuted;
    Howler.mute(this.muted);
  }

  public unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;

    try {
      this.bgm = new Howl({
        src: ['assets/audio/bgm_immune_force.mp3'],
        loop: true,
        volume: 0.32,
      });
      if (!this.muted) {
        this.bgm.play();
      }
      (Object.keys(SFX_FILES) as SfxKey[]).forEach((key) => {
        const cfg = SFX_FILES[key];
        this.sfx[key] = new Howl({
          src: [cfg.src],
          volume: cfg.vol,
        });
      });
    } catch {
      // Ignore audio initialization errors in headless environments
    }
  }

  public play(key: SfxKey, minIntervalMs = 55): void {
    if (!this.unlocked || this.muted) return;
    const now = performance.now();
    const prev = this.lastPlayedAt[key] ?? 0;
    if (now - prev < minIntervalMs) return;
    this.lastPlayedAt[key] = now;
    try {
      this.sfx[key]?.play();
    } catch {
      // Ignore playback errors
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);
    if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }
}
