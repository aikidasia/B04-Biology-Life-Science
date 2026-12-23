import { Howl, Howler } from 'howler';

export type SfxKey =
  | 'valve_click'
  | 'atp_chime'
  | 'stadium_roar'
  | 'stumble_alarm'
  | 'upgrade'
  | 'round_clear';

class SoundManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private unlocked = false;
  private muted = false;
  private lastRoarAt = 0;
  private lastChimeAt = 0;

  public init(): void {
    if (this.bgm) return;

    this.bgm = new Howl({
      src: ['assets/audio/bgm_synthwave.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    const sfxFiles: Record<SfxKey, { src: string; vol: number }> = {
      valve_click: { src: 'assets/audio/sfx_valve_click.wav', vol: 0.45 },
      atp_chime: { src: 'assets/audio/sfx_atp_chime.wav', vol: 0.35 },
      stadium_roar: { src: 'assets/audio/sfx_stadium_roar.wav', vol: 0.5 },
      stumble_alarm: { src: 'assets/audio/sfx_stumble_alarm.wav', vol: 0.55 },
      upgrade: { src: 'assets/audio/sfx_upgrade.wav', vol: 0.5 },
      round_clear: { src: 'assets/audio/sfx_round_clear.wav', vol: 0.55 },
    };

    for (const [key, cfg] of Object.entries(sfxFiles) as Array<[SfxKey, { src: string; vol: number }]>) {
      this.sfx[key] = new Howl({
        src: [cfg.src],
        volume: cfg.vol,
        preload: true,
      });
    }
  }

  public unlockAndStartBgm(): void {
    this.init();
    if (Howler.ctx && Howler.ctx.state === 'suspended') {
      Howler.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    if (!this.muted && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    Howler.mute(mute);
    if (!mute && this.unlocked && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public playSfx(key: SfxKey, rate = 1.0): void {
    if (!this.unlocked || this.muted) return;
    const now = performance.now();
    if (key === 'stadium_roar') {
      if (now - this.lastRoarAt < 2800) return;
      this.lastRoarAt = now;
    } else if (key === 'atp_chime') {
      if (now - this.lastChimeAt < 450) return;
      this.lastChimeAt = now;
    }
    const sound = this.sfx[key];
    if (sound) {
      const id = sound.play();
      sound.rate(rate, id);
    }
  }

  public setBgmIntensity(surge: boolean): void {
    if (!this.bgm || this.muted) return;
    this.bgm.rate(surge ? 1.06 : 1.0);
    this.bgm.volume(surge ? 0.42 : 0.34);
  }
}

export const soundManager = new SoundManager();
