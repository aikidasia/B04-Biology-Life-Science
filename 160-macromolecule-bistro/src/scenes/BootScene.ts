import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    this.load.image('lab_counter', 'assets/backgrounds/lab_counter.png');
    this.load.image('monomer_glucose', 'assets/sprites/monomer_glucose.png');
    this.load.image('monomer_glycerol', 'assets/sprites/monomer_glycerol.png');
    this.load.image('monomer_fatty_acid', 'assets/sprites/monomer_fatty_acid.png');
    this.load.image('monomer_amino', 'assets/sprites/monomer_amino.png');
    this.load.image('monomer_nucleotide', 'assets/sprites/monomer_nucleotide.png');
    this.load.image('water_droplet', 'assets/sprites/water_droplet.png');
    this.load.image('rogue_molecule', 'assets/sprites/rogue_molecule.png');
    this.load.image('beaker_prop', 'assets/sprites/beaker_prop.png');
    this.load.image('customer_runner', 'assets/sprites/customer_runner.png');
    this.load.image('customer_bear', 'assets/sprites/customer_bear.png');
    this.load.image('customer_muscle', 'assets/sprites/customer_muscle.png');
    this.load.image('customer_cell', 'assets/sprites/customer_cell.png');
  }

  create(): void {
    const startTitle = () => {
      if (this.scene.isActive('BootScene')) {
        this.scene.start('TitleScene');
      }
    };

    if (document.fonts && typeof document.fonts.load === 'function') {
      Promise.race([
        Promise.all([
          document.fonts.load('400 48px LilitaOne'),
          document.fonts.load('400 16px VarelaRound'),
        ]),
        new Promise<void>((resolve) => setTimeout(resolve, 900)),
      ]).then(startTitle);
    } else {
      startTitle();
    }
  }
}
