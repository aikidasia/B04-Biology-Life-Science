import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_synaptic.mp3',
  zap: 'assets/audio/sfx_zap.wav',
  pulse: 'assets/audio/sfx_pulse.wav',
  synapse: 'assets/audio/sfx_synapse_chime.wav',
  hazard: 'assets/audio/sfx_hazard_buzz.wav',
  blockBreak: 'assets/audio/sfx_block_break.wav',
  powerup: 'assets/audio/sfx_powerup.wav',
  victory: 'assets/audio/sfx_victory.wav',
  burnAlert: 'assets/audio/sfx_burn_alert.wav',
};

class SoundController {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'synaptic_surge_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load(TRACKS);
    } catch {
      // Ignore load errors in headless environments
    }
  }

  public unlockAndPlayBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 400 });
    }
  }

  public playSfx(
    key: keyof typeof TRACKS,
    opts?: { volume?: number; rate?: number; jitter?: number }
  ): void {
    this.manager.unlock();
    this.manager.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    return this.manager.toggleMute();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const sound = new SoundController();
