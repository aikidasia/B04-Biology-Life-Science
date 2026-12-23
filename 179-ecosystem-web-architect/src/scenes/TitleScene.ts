import Phaser from 'phaser';

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private gfx!: Phaser.GameObjects.Graphics;
  private motes: Array<{ x: number; y: number; r: number; vx: number; vy: number; phase: number }> = [];
  private timeAccum = 0;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public preload(): void {
    if (!this.textures.exists('title_bg')) {
      this.load.image('title_bg', 'assets/backgrounds/title_biome_spread.png');
    }
    if (!this.textures.exists('desk_parchment')) {
      this.load.image('desk_parchment', 'assets/backgrounds/desk_parchment.png');
    }

    const sprites = [
      'sun',
      'grass_prairie',
      'grass_acacia',
      'herb_hare',
      'herb_gazelle',
      'carn_fox',
      'carn_hawk',
      'decomp_mushroom',
      'rain_fern',
      'rain_toucan',
      'rain_jaguar',
      'rain_fungi',
      'arctic_lichen',
      'arctic_lemming',
      'arctic_owl',
      'arctic_mold',
      'invasive_viper',
      'eco_drone',
    ];

    for (const key of sprites) {
      if (!this.textures.exists(key)) {
        this.load.image(key, `assets/sprites/${key}.png`);
      }
    }
  }

  public create(): void {
    this.timeAccum = 0;
    this.motes = [];

    this.bg = this.add.image(0, 0, 'title_bg').setOrigin(0.5, 0.5);
    this.gfx = this.add.graphics().setDepth(2);

    for (let i = 0; i < 36; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 2 + Math.random() * 3.5,
        vx: (Math.random() - 0.5) * 0.014,
        vy: -0.008 - Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.layout(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });
  }

  private layout(w: number, h: number): void {
    if (!this.bg || !this.bg.scene) return;
    const scale = Math.max(w / this.bg.width, h / this.bg.height);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(scale);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.timeAccum += dt;
    const w = this.scale.width;
    const h = this.scale.height;

    this.gfx.clear();

    // Subtle glowing golden energy arcs drifting across the panoramic biomes
    const arcs = [
      { x0: w * 0.12, y0: h * 0.72, cx: w * 0.31, cy: h * 0.34, x1: w * 0.5, y1: h * 0.58 },
      { x0: w * 0.5, y0: h * 0.58, cx: w * 0.7, cy: h * 0.28, x1: w * 0.88, y1: h * 0.66 },
    ];

    for (let a = 0; a < arcs.length; a++) {
      const arc = arcs[a];
      const curve = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(arc.x0, arc.y0),
        new Phaser.Math.Vector2(arc.cx, arc.cy),
        new Phaser.Math.Vector2(arc.x1, arc.y1)
      );
      this.gfx.lineStyle(3, 0xf7d06b, 0.32);
      curve.draw(this.gfx, 28);

      for (let p = 0; p < 3; p++) {
        const t = (this.timeAccum * 0.22 + p / 3 + a * 0.17) % 1;
        const pt = curve.getPoint(t);
        this.gfx.fillStyle(0xfff1b8, 0.75);
        this.gfx.fillCircle(pt.x, pt.y, 4.5);
      }
    }

    // Floating sunlit pollen / energy motes
    for (const m of this.motes) {
      m.x = (m.x + m.vx * dt + 1) % 1;
      m.y = (m.y + m.vy * dt + 1) % 1;
      const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(this.timeAccum * 2.2 + m.phase));
      this.gfx.fillStyle(0xffea9f, alpha);
      this.gfx.fillCircle(m.x * w, m.y * h, m.r);
    }
  }
}
