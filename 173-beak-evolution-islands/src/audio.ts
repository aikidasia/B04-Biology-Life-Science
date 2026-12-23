import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class IslandAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.45,
      muteStorageKey: 'beak_evolution_muted',
      defaultSfxMinGapMs: 110
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/island_theme.mp3',
      chirp_thin: 'assets/audio/chirp_thin.wav',
      chirp_thick: 'assets/audio/chirp_thick.wav',
      seed_crack: 'assets/audio/seed_crack.wav',
      berry_eat: 'assets/audio/berry_eat.wav',
      hawk_cry: 'assets/audio/hawk_cry.wav',
      season_chime: 'assets/audio/season_chime.wav',
      ui_click: 'assets/audio/ui_click.wav'
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  playChirp(beakDepth: number): void {
    const key = beakDepth >= 10.5 ? 'chirp_thick' : 'chirp_thin';
    const rate = beakDepth >= 10.5 ? 0.92 + (14 - beakDepth) * 0.04 : 0.95 + (10 - beakDepth) * 0.05;
    this.mgr.playSfx(key, { volume: 0.22, rate, jitter: 0.08, minGapMs: 420 });
  }

  playSeedCrack(): void {
    this.mgr.playSfx('seed_crack', { volume: 0.35, jitter: 0.12, minGapMs: 160 });
  }

  playBerryEat(): void {
    this.mgr.playSfx('berry_eat', { volume: 0.28, jitter: 0.12, minGapMs: 180 });
  }

  playHawkCry(): void {
    this.mgr.playSfx('hawk_cry', { volume: 0.32, jitter: 0.05, minGapMs: 3500 });
  }

  playSeasonChime(): void {
    this.mgr.playSfx('season_chime', { volume: 0.42, minGapMs: 500 });
  }

  playUiClick(): void {
    this.mgr.playSfx('ui_click', { volume: 0.38, minGapMs: 50 });
  }

  toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
