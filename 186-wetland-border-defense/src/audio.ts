import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const SFX_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/wetland_bgm.mp3',
  clear_chime: 'assets/audio/clear_chime.wav',
  water_ripple: 'assets/audio/water_ripple.wav',
  ranger_cheer: 'assets/audio/ranger_cheer.wav',
  deploy_station: 'assets/audio/deploy_station.wav',
  boat_whistle: 'assets/audio/boat_whistle.wav',
  debris_clear: 'assets/audio/debris_clear.wav',
  emergency_alert: 'assets/audio/emergency_alert.wav',
  upgrade_fanfare: 'assets/audio/upgrade_fanfare.wav',
  ui_click: 'assets/audio/ui_click.wav',
};

export class WetlandAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'wetland_border_defense_mute',
      defaultSfxMinGapMs: 55,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load(SFX_TRACKS);
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playSfx(key: keyof typeof SFX_TRACKS, opts?: { volume?: number; jitter?: number }): void {
    if (key === 'bgm') return;
    this.mgr.playSfx(key, {
      volume: opts?.volume ?? 0.72,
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

export const wetlandAudio = new WetlandAudio();
