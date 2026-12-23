import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const SFX_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_osmosis.mp3',
  gate_open: 'assets/audio/sfx_gate_open.wav',
  gate_close: 'assets/audio/sfx_gate_close.wav',
  tear_alert: 'assets/audio/sfx_tear_alert.wav',
  tear_patch: 'assets/audio/sfx_tear_patch.wav',
  vacuole_pump: 'assets/audio/sfx_vacuole_pump.wav',
  buffer_release: 'assets/audio/sfx_buffer_release.wav',
  jam_alarm: 'assets/audio/sfx_jam_alarm.wav',
  overheat: 'assets/audio/sfx_overheat.wav',
  blowout: 'assets/audio/sfx_blowout.wav',
  warning_pulse: 'assets/audio/sfx_warning_pulse.wav',
  wave_clear: 'assets/audio/sfx_wave_clear.wav',
  cell_fail: 'assets/audio/sfx_cell_fail.wav',
  ui_click: 'assets/audio/sfx_ui_click.wav',
};

export class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.65,
      muteStorageKey: 'membrane_gatekeeper_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.mgr.load(SFX_TRACKS);
    } catch {
      // Non-fatal in headless environments
    }
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  public playSfx(
    key: keyof typeof SFX_TRACKS,
    opts?: { volume?: number; rate?: number; jitter?: number; minGapMs?: number }
  ): void {
    if (key === 'bgm') return;
    this.mgr.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  public dispose(): void {
    this.mgr.dispose();
  }
}
