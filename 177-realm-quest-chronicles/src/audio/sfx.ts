import { createAudio } from '@pillowfort/web-kit/audio';

const audio = createAudio({
  bgmVolume: 0.36,
  sfxVolume: 0.72,
  muteStorageKey: 'cladogram_detective_muted',
});

let bgmLoaded = false;
let bgmStarted = false;

export async function initAudioAssets(): Promise<void> {
  if (bgmLoaded) return;
  bgmLoaded = true;
  await audio.load({
    museum_bgm: 'assets/audio/museum_bgm.mp3',
  });
}

export function unlockAndStartBgm(): void {
  audio.unlock();
  if (!bgmStarted) {
    bgmStarted = true;
    audio.playBgm('museum_bgm', { loop: true, volume: 0.36, fadeMs: 900 });
  }
}

export function isAudioMuted(): boolean {
  return audio.isMuted();
}

export function toggleAudioMute(): boolean {
  audio.unlock();
  return audio.toggleMute();
}

function withSfxContext(fn: (ctx: AudioContext, dest: GainNode, now: number) => void): void {
  if (audio.isMuted()) return;
  audio.unlock();
  const ctx = audio.context;
  const dest = audio.sfxGain;
  if (!ctx || !dest) return;
  if (ctx.state === 'suspended') {
    void ctx.resume();
  }
  fn(ctx, dest, ctx.currentTime);
}

/** Soft museum slate tap on pickup */
export function playPickupSfx(): void {
  withSfxContext((ctx, dest, now) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.055);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.08);
  });
}

/** Tactile stone/brass click on drop or UI tap */
export function playClickSfx(): void {
  withSfxContext((ctx, dest, now) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.05);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.07);
  });
}

/** Resonant brass/crystal chime on accurate clade lock */
export function playLockSfx(progressIndex = 0): void {
  withSfxContext((ctx, dest, now) => {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const base = scale[progressIndex % scale.length];
    const freqs = [base, base * 1.5];

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.045);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.045);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.22 : 0.12, now + idx * 0.045 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.045 + 0.45);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.48);
    });
  });
}

/** Gentle low slate thud on parsimony mismatch */
export function playMismatchSfx(): void {
  withSfxContext((ctx, dest, now) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.16);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.21);
  });
}

/** Delicate shimmering bell for Hint */
export function playHintSfx(): void {
  withSfxContext((ctx, dest, now) => {
    [659.25, 987.77].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.07);
      gain.gain.setValueAtTime(0.14, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.35);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.38);
    });
  });
}

/** Rich celebratory museum harp/brass chord on Clade Verified */
export function playVictorySfx(): void {
  withSfxContext((ctx, dest, now) => {
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
    chord.forEach((f, i) => {
      const t = now + i * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 1.15);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 1.2);
    });
  });
}
