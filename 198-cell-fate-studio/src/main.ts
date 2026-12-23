import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { StudioScene } from './scenes/StudioScene';
import { StudioHUD } from './ui/StudioHUD';
import { BiotechAudio } from './audio/BiotechAudio';
import { GeneId } from './types';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font promise rejects
    }
  }

  const bus = new EventEmitter();
  const audio = new BiotechAudio();
  new StudioHUD(bus, audio);

  const scene = new StudioScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#06101c',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Pass shared bus & audio into scene before/at boot
  scene.bus = bus;
  scene.audio = audio;

  // Wire UI actions -> StudioScene
  bus.on('ui:start', () => scene.startNewGame());
  bus.on('ui:nextOrgan', () => scene.startNextOrgan());
  bus.on('ui:toggleGene', (gene: GeneId) => scene.toggleGene(gene));
  bus.on('ui:selectReagent', (id: string) => scene.selectReagent(id));
  bus.on('ui:resynth', () => scene.resynthesizeReagents());
  bus.on('ui:calibrate', () => scene.calibrateSurge());

  // Graceful WebGL context loss handler
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (ev) => {
        ev.preventDefault();
      });
    }
  });
}

boot();
