import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class CellAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.65,
      muteStorageKey: 'cell_city_command_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_cell_city.mp3',
      atp: 'assets/audio/sfx_atp.wav',
      vesicle: 'assets/audio/sfx_vesicle.wav',
      mrna: 'assets/audio/sfx_mrna.wav',
      alarm: 'assets/audio/sfx_alarm.wav',
      scrub: 'assets/audio/sfx_scrub.wav',
      upgrade: 'assets/audio/sfx_upgrade.wav',
      steam: 'assets/audio/sfx_steam.wav',
      mote: 'assets/audio/sfx_mote.wav',
      click: 'assets/audio/sfx_click.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  public play(key: string, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.manager.unlock();
    this.manager.playSfx(key, {
      volume: opts?.volume ?? 0.72,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.06,
    });
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}
