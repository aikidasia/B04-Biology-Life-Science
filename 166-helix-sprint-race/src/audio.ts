import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACK_MAP: Record<string, string> = {
  bgm: 'assets/audio/helix_bgm.mp3',
  pair_ok: 'assets/audio/pair_ok.wav',
  pair_combo: 'assets/audio/pair_combo.wav',
  ligase_stitch: 'assets/audio/ligase_stitch.wav',
  mismatch_buzz: 'assets/audio/mismatch_buzz.wav',
  uv_warn: 'assets/audio/uv_warn.wav',
  uv_clear: 'assets/audio/uv_clear.wav',
  surge_boost: 'assets/audio/surge_boost.wav',
  pulse_blast: 'assets/audio/pulse_blast.wav',
  echo_spawn: 'assets/audio/echo_spawn.wav',
  mitosis_fanfare: 'assets/audio/mitosis_fanfare.wav',
  ui_click: 'assets/audio/ui_click.wav',
  upgrade_buy: 'assets/audio/upgrade_buy.wav',
};

class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.72,
      muteStorageKey: 'helix_sprint_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load(TRACK_MAP);
  }

  unlockAndPlayBgm(): void {
    void this.mgr.unlock().then(() => {
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 400 });
      }
    });
  }

  playSfx(key: keyof typeof TRACK_MAP, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    void this.mgr.unlock();
    this.mgr.playSfx(key, opts);
  }

  toggleMute(): boolean {
    const next = this.mgr.toggleMute();
    if (!next && !this.bgmStarted) {
      this.unlockAndPlayBgm();
    }
    return next;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const gameAudio = new GameAudio();
