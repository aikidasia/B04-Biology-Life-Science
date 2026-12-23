import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/jungle_camp_bgm.mp3',
  page_flip: 'assets/audio/page_flip.wav',
  gate_yes: 'assets/audio/gate_yes.wav',
  stamp_thud: 'assets/audio/stamp_thud.wav',
  watercolor_chime: 'assets/audio/watercolor_chime.wav',
  wrong_choice: 'assets/audio/wrong_choice.wav',
  lens_slide: 'assets/audio/lens_slide.wav',
  panic_tick: 'assets/audio/panic_tick.wav',
};

export class SafariAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'dks_muted_v1',
      defaultSfxMinGapMs: 70,
    });
  }

  public async unlockAndStart(): Promise<void> {
    this.mgr.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.mgr.load(TRACKS);
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  public playPageFlip(): void {
    this.mgr.playSfx('page_flip', { volume: 0.65, jitter: 0.08 });
  }

  public playGateStep(): void {
    this.mgr.playSfx('gate_yes', { volume: 0.62, jitter: 0.05 });
  }

  public playCatalogCelebration(): void {
    this.mgr.playSfx('stamp_thud', { volume: 0.85, jitter: 0.03 });
    window.setTimeout(() => {
      this.mgr.playSfx('watercolor_chime', { volume: 0.62, jitter: 0.04 });
    }, 110);
  }

  public playWrongChoice(): void {
    this.mgr.playSfx('wrong_choice', { volume: 0.75, jitter: 0.04 });
  }

  public playLensFocus(): void {
    this.mgr.playSfx('lens_slide', { volume: 0.24, jitter: 0.1, minGapMs: 260 });
  }

  public playPanicTick(): void {
    this.mgr.playSfx('panic_tick', { volume: 0.35, minGapMs: 850 });
  }

  public toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    return muted;
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
