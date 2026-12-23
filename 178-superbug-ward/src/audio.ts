import { Howl, Howler } from 'howler';

export type SfxKey =
  | 'pipette_dose'
  | 'plate_cured'
  | 'incomplete_warn'
  | 'mutation_warn'
  | 'uv_sterilize'
  | 'outbreak_alarm'
  | 'ui_click';

const SFX_FILES: Record<SfxKey, { src: string; volume: number }> = {
  pipette_dose: { src: 'assets/audio/pipette_dose.wav', volume: 0.55 },
  plate_cured: { src: 'assets/audio/plate_cured.wav', volume: 0.65 },
  incomplete_warn: { src: 'assets/audio/incomplete_warn.wav', volume: 0.6 },
  mutation_warn: { src: 'assets/audio/mutation_warn.wav', volume: 0.5 },
  uv_sterilize: { src: 'assets/audio/uv_sterilize.wav', volume: 0.6 },
  outbreak_alarm: { src: 'assets/audio/outbreak_alarm.wav', volume: 0.65 },
  ui_click: { src: 'assets/audio/ui_click.wav', volume: 0.45 },
};

export class SoundManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private unlocked = false;
  private muted = false;
  private bgmStarted = false;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
    Howler.mute(this.muted);
  }

  public init(): void {
    if (this.bgm) return;
    this.bgm = new Howl({
      src: ['assets/audio/bgm_clinic.mp3'],
      loop: true,
      volume: 0.28,
      preload: true,
    });

    (Object.keys(SFX_FILES) as SfxKey[]).forEach((key) => {
      const cfg = SFX_FILES[key];
      this.sfx[key] = new Howl({
        src: [cfg.src],
        volume: cfg.volume,
        preload: true,
      });
    });
  }

  public unlockAndStartBgm(): void {
    if (!this.bgm) this.init();
    this.unlocked = true;
    if (Howler.ctx && Howler.ctx.state === 'suspended') {
      Howler.ctx.resume().catch(() => {});
    }
    if (!this.bgmStarted && this.bgm) {
      this.bgmStarted = true;
      if (!this.bgm.playing()) {
        this.bgm.play();
      }
    }
  }

  public play(key: SfxKey): void {
    if (this.muted || !this.unlocked) return;
    const sound = this.sfx[key];
    if (sound) {
      sound.play();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }
}
