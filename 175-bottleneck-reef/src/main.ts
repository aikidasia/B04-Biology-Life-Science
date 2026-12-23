import Phaser from 'phaser';
import { ReefScene } from './scenes/ReefScene';
import './types';

async function bootGame(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback if fonts API rejects
    }
  }

  const scene = new ReefScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b3954',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      roundPixels: false,
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  window.game = {
    state: {
      screen: 'title',
      score: 0,
      lives: 1,
      season: 1,
      maxSeasons: 6,
      phase: 'calm',
      corridorActive: false,
      corridorCharges: 2,
      lagoonCount: 40,
      islandCount: 0,
      lagoonDiversity: 100,
      islandDiversity: 0,
      outbreakActive: false,
      player: { x: 640, y: 440 },
    },
    sim(seconds: number): void {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause(): void {
      scene.setPaused(true);
    },
    resume(): void {
      scene.setPaused(false);
    },
    startGame(): void {
      scene.startSimulation();
    },
    triggerAction(): void {
      scene.handlePrimaryAction();
    },
    placeCorridor(): void {
      scene.tryPlaceCorridor();
    },
  };
}

bootGame();
