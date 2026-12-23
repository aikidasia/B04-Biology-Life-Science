import Phaser from 'phaser';
import { AudioManager } from './audio';
import { GameController } from './gameController';
import { GreenhouseScene } from './scenes/GreenhouseScene';
import { OverlayUI } from './ui/OverlayUI';

async function boot(): Promise<void> {
  // Wait briefly for offline OFL fonts so Canvas/WebGL labels render crisply
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 600)),
    ]);
  } catch {
    // Proceed even if fonts.ready rejects
  }

  const audio = new AudioManager();
  const controller = new GameController(audio);
  const greenhouseScene = new GreenhouseScene();
  greenhouseScene.setController(controller);

  new OverlayUI(controller, audio);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2f2419',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [greenhouseScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  // Unlock audio on any first pointer or keyboard gesture
  const unlockOnce = () => {
    audio.unlock();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });
}

void boot();
