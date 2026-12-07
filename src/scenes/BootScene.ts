import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // Placeholder colored rectangles as temporary assets
    // Later we replace with real anime sprites
    this.load.image('logo', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==');
  }

  create() {
    // Generate simple procedural textures for MVP
    this.createPlaceholderTextures();
    this.scene.start('CharacterCreateScene');
  }

  private createPlaceholderTextures() {
    // Player base body (anime-ish silhouette)
    const g = this.make.graphics({ x: 0, y: 0 });
    
    // Body
    g.fillStyle(0xffb6c1, 1);
    g.fillRoundedRect(16, 20, 32, 40, 8);
    // Head
    g.fillStyle(0xffdbac, 1);
    g.fillCircle(32, 16, 14);
    g.generateTexture('player_base', 64, 64);
    g.clear();

    // Hair variants
    const hairColors = [0x2c1a1a, 0x4a2c0a, 0xff69b4, 0x1a1a3a, 0xc0c0c0, 0xffd700];
    hairColors.forEach((color, i) => {
      g.fillStyle(color, 1);
      g.fillEllipse(32, 12, 30, 22);
      g.generateTexture(`hair_${i}`, 64, 64);
      g.clear();
    });

    // Eyes
    g.fillStyle(0xffffff, 1);
    g.fillCircle(26, 14, 5);
    g.fillCircle(38, 14, 5);
    g.fillStyle(0x2222aa, 1);
    g.fillCircle(26, 14, 2.5);
    g.fillCircle(38, 14, 2.5);
    g.generateTexture('eyes_default', 64, 64);
    g.clear();

    // Clothes
    g.fillStyle(0x4169e1, 1);
    g.fillRoundedRect(14, 28, 36, 28, 4);
    g.generateTexture('clothes_basic', 64, 64);
    g.clear();

    // Zombie
    g.fillStyle(0x6b8e23, 1);
    g.fillRoundedRect(16, 20, 32, 40, 6);
    g.fillStyle(0x556b2f, 1);
    g.fillCircle(32, 16, 14);
    g.generateTexture('zombie', 64, 64);
    g.clear();

    // Ground tile
    g.fillStyle(0x3d5a3d, 1);
    g.fillRect(0, 0, 64, 64);
    g.lineStyle(1, 0x2a3f2a, 0.5);
    g.strokeRect(0, 0, 64, 64);
    g.generateTexture('grass', 64, 64);
    g.clear();

    // Item / resource
    g.fillStyle(0x8b4513, 1);
    g.fillRect(20, 20, 24, 24);
    g.generateTexture('wood', 64, 64);
    g.clear();

    g.fillStyle(0x708090, 1);
    g.fillCircle(32, 32, 12);
    g.generateTexture('scrap', 64, 64);
    g.clear();

    g.fillStyle(0xc0c0c0, 1);
    g.fillRect(24, 16, 16, 32);
    g.generateTexture('knife', 64, 64);
    g.destroy();
  }
}