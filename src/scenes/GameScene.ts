import Phaser from 'phaser';

export class GameScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: any;
  private zombies!: Phaser.Physics.Arcade.Group;
  private resources!: Phaser.Physics.Arcade.Group;
  private inventory: Record<string, number> = { wood: 0, scrap: 0, knife: 0 };
  private playerStats = {
    hp: 100,
    maxHp: 100,
    hunger: 100,
    speed: 160
  };
  private characterData: any;

  constructor() {
    super('GameScene');
  }

  create() {
    this.characterData = this.registry.get('character') || {
      name: 'Survivor',
      skillPoints: { strength: 5, agility: 5, survival: 5, crafting: 5 }
    };

    // Apply skill bonuses
    this.playerStats.speed += this.characterData.skillPoints.agility * 4;
    this.playerStats.maxHp += this.characterData.skillPoints.survival * 8;
    this.playerStats.hp = this.playerStats.maxHp;

    // Create small map (tilemap simple)
    this.createMap();

    // Player
    this.player = this.physics.add.sprite(400, 300, 'player_base');
    this.player.setCollideWorldBounds(true);
    this.player.setScale(1.5);
    this.player.setDepth(10);

    // Add layers on player for visual
    // (in a real version we would use a container or spine)

    // Controls
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = this.input.keyboard!.addKeys('W,A,S,D');

    // Zombies group
    this.zombies = this.physics.add.group();
    this.spawnZombies(8);

    // Resources
    this.resources = this.physics.add.group();
    this.spawnResources();

    // Collisions
    this.physics.add.overlap(this.player, this.resources, this.collectResource as any, undefined, this);
    this.physics.add.overlap(this.player, this.zombies, this.hitByZombie as any, undefined, this);

    // Camera
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setZoom(1.1);

    // World bounds
    this.physics.world.setBounds(0, 0, 1600, 1200);
    this.cameras.main.setBounds(0, 0, 1600, 1200);

    // Simple attack key
    this.input.keyboard!.on('keydown-SPACE', () => this.attack());

    // Hunger decay
    this.time.addEvent({
      delay: 4000,
      callback: () => {
        this.playerStats.hunger = Math.max(0, this.playerStats.hunger - 1);
        if (this.playerStats.hunger <= 0) {
          this.playerStats.hp = Math.max(0, this.playerStats.hp - 2);
        }
        this.events.emit('updateStats', this.playerStats);
      },
      loop: true
    });

    // Emit initial stats
    this.events.emit('updateStats', this.playerStats);
    this.events.emit('updateInventory', this.inventory);
  }

  private createMap() {
    // Simple grass field
    for (let y = 0; y < 20; y++) {
      for (let x = 0; x < 26; x++) {
        this.add.image(x * 64 + 32, y * 64 + 32, 'grass').setDepth(0);
      }
    }

    // Some "buildings" / obstacles as colored rects
    const obstacles = [
      { x: 200, y: 200, w: 120, h: 80 },
      { x: 800, y: 400, w: 160, h: 100 },
      { x: 1100, y: 700, w: 100, h: 140 },
      { x: 500, y: 900, w: 180, h: 60 }
    ];

    obstacles.forEach(o => {
      const rect = this.add.rectangle(o.x, o.y, o.w, o.h, 0x4a3728).setDepth(1);
      this.physics.add.existing(rect, true); // static body
    });
  }

  private spawnZombies(count: number) {
    for (let i = 0; i < count; i++) {
      const x = Phaser.Math.Between(100, 1500);
      const y = Phaser.Math.Between(100, 1100);
      const z = this.zombies.create(x, y, 'zombie') as Phaser.Physics.Arcade.Sprite;
      z.setScale(1.4);
      z.setData('hp', 30);
      z.setData('speed', Phaser.Math.Between(40, 70));
    }
  }

  private spawnResources() {
    for (let i = 0; i < 15; i++) {
      const x = Phaser.Math.Between(80, 1520);
      const y = Phaser.Math.Between(80, 1120);
      const type = Math.random() > 0.5 ? 'wood' : 'scrap';
      const r = this.resources.create(x, y, type) as Phaser.Physics.Arcade.Sprite;
      r.setScale(0.8);
      r.setData('type', type);
    }
  }

  private collectResource(player: any, resource: any) {
    const type = resource.getData('type');
    this.inventory[type] = (this.inventory[type] || 0) + 1;
    resource.destroy();
    this.events.emit('updateInventory', this.inventory);

    // Simple craft: 2 wood + 1 scrap = knife
    if (this.inventory.wood >= 2 && this.inventory.scrap >= 1 && this.inventory.knife === 0) {
      this.inventory.wood -= 2;
      this.inventory.scrap -= 1;
      this.inventory.knife = 1;
      this.events.emit('updateInventory', this.inventory);
      this.events.emit('message', 'Voc\u00ea craftou uma Faca!');
    }
  }

  private hitByZombie(player: any, zombie: any) {
    // Simple damage with cooldown via timer flag
    if (!this.player.getData('invulnerable')) {
      this.playerStats.hp = Math.max(0, this.playerStats.hp - 8);
      this.player.setData('invulnerable', true);
      this.player.setTint(0xff0000);

      this.time.delayedCall(800, () => {
        this.player.clearTint();
        this.player.setData('invulnerable', false);
      });

      this.events.emit('updateStats', this.playerStats);

      if (this.playerStats.hp <= 0) {
        this.events.emit('message', 'Voc\u00ea morreu... Reiniciando em 3s');
        this.time.delayedCall(3000, () => {
          this.scene.restart();
        });
      }
    }
  }

  private attack() {
    if (this.inventory.knife <= 0) {
      this.events.emit('message', 'Voc\u00ea precisa de uma arma!');
      return;
    }

    // Simple area attack
    this.zombies.getChildren().forEach((z: any) => {
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, z.x, z.y);
      if (dist < 80) {
        let hp = z.getData('hp') - (10 + this.characterData.skillPoints.strength * 2);
        z.setData('hp', hp);
        z.setTint(0xffaaaa);
        this.time.delayedCall(150, () => z.clearTint());

        if (hp <= 0) {
          z.destroy();
          // Drop chance
          if (Math.random() > 0.6) {
            const drop = this.resources.create(z.x, z.y, 'scrap');
            drop.setData('type', 'scrap');
          }
        }
      }
    });
  }

  update() {
    if (!this.player || !this.player.active) return;

    // Movement
    let vx = 0;
    let vy = 0;

    if (this.cursors.left.isDown || this.wasd.A.isDown) vx = -1;
    else if (this.cursors.right.isDown || this.wasd.D.isDown) vx = 1;

    if (this.cursors.up.isDown || this.wasd.W.isDown) vy = -1;
    else if (this.cursors.down.isDown || this.wasd.S.isDown) vy = 1;

    // Normalize diagonal
    if (vx !== 0 && vy !== 0) {
      vx *= 0.707;
      vy *= 0.707;
    }

    this.player.setVelocity(vx * this.playerStats.speed, vy * this.playerStats.speed);

    // Zombies AI - simple chase
    this.zombies.getChildren().forEach((z: any) => {
      if (!z.active) return;
      const speed = z.getData('speed');
      this.physics.moveToObject(z, this.player, speed);
    });
  }
}