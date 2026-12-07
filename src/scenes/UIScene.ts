import Phaser from 'phaser';

export class UIScene extends Phaser.Scene {
  private hpBar!: Phaser.GameObjects.Graphics;
  private hungerBar!: Phaser.GameObjects.Graphics;
  private inventoryText!: Phaser.GameObjects.Text;
  private messageText!: Phaser.GameObjects.Text;
  private nameText!: Phaser.GameObjects.Text;

  constructor() {
    super('UIScene');
  }

  create() {
    const character = this.registry.get('character');

    // Top bar background
    this.add.rectangle(0, 0, 1280, 70, 0x000000, 0.6).setOrigin(0).setScrollFactor(0);

    this.nameText = this.add.text(20, 12, character?.name || 'Survivor', {
      fontSize: '18px',
      color: '#e040fb',
      fontStyle: 'bold'
    }).setScrollFactor(0);

    // HP Bar
    this.add.text(20, 40, 'HP', { fontSize: '14px', color: '#fff' }).setScrollFactor(0);
    this.hpBar = this.add.graphics().setScrollFactor(0);

    // Hunger
    this.add.text(220, 40, 'Fome', { fontSize: '14px', color: '#fff' }).setScrollFactor(0);
    this.hungerBar = this.add.graphics().setScrollFactor(0);

    // Inventory
    this.inventoryText = this.add.text(450, 18, '', {
      fontSize: '16px',
      color: '#ddd'
    }).setScrollFactor(0);

    // Message
    this.messageText = this.add.text(640, 100, '', {
      fontSize: '20px',
      color: '#ffeb3b',
      backgroundColor: '#000000aa',
      padding: { x: 16, y: 8 }
    }).setOrigin(0.5).setScrollFactor(0).setAlpha(0);

    // Instructions
    this.add.text(20, 680, 'WASD / Setas = Mover | ESPA\u00c7O = Atacar | Colete madeira e sucata para craftar faca',
      { fontSize: '14px', color: '#aaaaaa' }).setScrollFactor(0);

    // Listen to GameScene events
    const gameScene = this.scene.get('GameScene');
    gameScene.events.on('updateStats', (stats: any) => this.updateBars(stats));
    gameScene.events.on('updateInventory', (inv: any) => this.updateInventory(inv));
    gameScene.events.on('message', (msg: string) => this.showMessage(msg));
  }

  private updateBars(stats: any) {
    this.hpBar.clear();
    this.hpBar.fillStyle(0x333333, 1);
    this.hpBar.fillRect(50, 42, 150, 14);
    this.hpBar.fillStyle(0xe53935, 1);
    this.hpBar.fillRect(50, 42, 150 * (stats.hp / stats.maxHp), 14);

    this.hungerBar.clear();
    this.hungerBar.fillStyle(0x333333, 1);
    this.hungerBar.fillRect(270, 42, 150, 14);
    this.hungerBar.fillStyle(0xff9800, 1);
    this.hungerBar.fillRect(270, 42, 150 * (stats.hunger / 100), 14);
  }

  private updateInventory(inv: any) {
    this.inventoryText.setText(
      `Madeira: ${inv.wood || 0}   |   Sucata: ${inv.scrap || 0}   |   Faca: ${inv.knife || 0}`
    );
  }

  private showMessage(msg: string) {
    this.messageText.setText(msg);
    this.messageText.setAlpha(1);
    this.tweens.add({
      targets: this.messageText,
      alpha: 0,
      delay: 2000,
      duration: 800
    });
  }
}