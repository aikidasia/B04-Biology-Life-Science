import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'bubble_pop'
  | 'microbe_grow'
  | 'shield_pulse'
  | 'antibiotic_warn'
  | 'bloom_fanfare'
  | 'pathogen_zap'
  | 'spore_rest'
  | 'ui_click';

const AUDIO_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_cozy_garden.mp3',
  bubble_pop: 'assets/audio/bubble_pop.wav',
  microbe_grow: 'assets/audio/microbe_grow.wav',
  shield_pulse: 'assets/audio/shield_pulse.wav',
  antibiotic_warn: 'assets/audio/antibiotic_warn.wav',
  bloom_fanfare: 'assets/audio/bloom_fanfare.wav',
  pathogen_zap: 'assets/audio/pathogen_zap.wav',
  spore_rest: 'assets/audio/spore_rest.wav',
  ui_click: 'assets/audio/ui_click.wav',
};

export class GardenAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'microbial_gut_garden_mute',
      defaultSfxMinGapMs: 45,
    });
  }

  async initAndUnlock(): Promise<void> {
    try {
      await this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load(AUDIO_TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      }
    } catch {
      // Ignore audio unlock rejections in headless environments
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    if (!this.loaded) return;
    this.mgr.playSfx(key, {
      volume: opts?.volume ?? 0.65,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.06,
    });
  }

  toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
