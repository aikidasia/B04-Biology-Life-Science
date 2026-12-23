import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'photon'
  | 'bubble'
  | 'valve'
  | 'glucose'
  | 'shield'
  | 'upgrade'
  | 'hazard';

export class AudioController {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.55,
      muteStorageKey: 'chloroplast_canopy_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_chloroplast.mp3',
      photon: 'assets/audio/sfx_photon.wav',
      bubble: 'assets/audio/sfx_bubble.wav',
      valve: 'assets/audio/sfx_valve.wav',
      glucose: 'assets/audio/sfx_glucose.wav',
      shield: 'assets/audio/sfx_shield.wav',
      upgrade: 'assets/audio/sfx_upgrade.wav',
      hazard: 'assets/audio/sfx_hazard.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  public play(key: SfxKey, opts?: { volume?: number; jitter?: number; minGapMs?: number }): void {
    this.manager.playSfx(key, {
      volume: opts?.volume ?? 0.6,
      jitter: opts?.jitter ?? 0.08,
      minGapMs: opts?.minGapMs ?? 90,
    });
  }

  public toggleMute(): boolean {
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}
