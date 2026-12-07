import Phaser from 'phaser';

interface CharacterData {
  name: string;
  hairIndex: number;
  hairColor: number;
  eyeColor: number;
  clothesColor: number;
  gender: 'male' | 'female' | 'other';
  skillPoints: {
    strength: number;
    agility: number;
    survival: number;
    crafting: number;
  };
}

export class CharacterCreateScene extends Phaser.Scene {
  private character: CharacterData = {
    name: 'Survivor',
    hairIndex: 0,
    hairColor: 0,
    eyeColor: 0,
    clothesColor: 0,
    gender: 'female',
    skillPoints: { strength: 5, agility: 5, survival: 5, crafting: 5 }
  };

  private previewContainer!: Phaser.GameObjects.Container;
  private nameText!: Phaser.GameObjects.Text;
  private pointsLeft = 10;
  private pointsText!: Phaser.GameObjects.Text;

  constructor() {
    super('CharacterCreateScene');
  }

  create() {
    const { width, height } = this.cameras.main;

    // Background
    this.add.rectangle(0, 0, width, height, 0x0f0f1a).setOrigin(0);

    // Title
    this.add.text(width / 2, 40, 'DEAD Z', {
      fontSize: '48px',
      color: '#e040fb',
      fontStyle: 'bold',
      stroke: '#000',
      strokeThickness: 4
    }).setOrigin(0.5);

    this.add.text(width / 2, 90, 'Cria\u00e7\u00e3o de Personagem', {
      fontSize: '24px',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Character Preview
    this.previewContainer = this.add.container(width / 2 - 280, height / 2 - 20);
    this.updatePreview();

    // Name input simulation
    this.nameText = this.add.text(width / 2 - 280, height / 2 + 120, `Nome: ${this.character.name}`, {
      fontSize: '20px',
      color: '#fff',
      backgroundColor: '#222',
      padding: { x: 12, y: 8 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    this.nameText.on('pointerdown', () => {
      const newName = prompt('Digite o nome do personagem:', this.character.name);
      if (newName && newName.trim()) {
        this.character.name = newName.trim().substring(0, 16);
        this.nameText.setText(`Nome: ${this.character.name}`);
      }
    });

    // Options panel
    this.createOptionsPanel(width / 2 + 80, 160);

    // Skill points
    this.createSkillPanel(width / 2 + 80, 420);

    // Start button
    const startBtn = this.add.text(width / 2, height - 60, 'COME\u00c7AR A SOBREVIVER', {
      fontSize: '28px',
      color: '#fff',
      backgroundColor: '#7b1fa2',
      padding: { x: 30, y: 14 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    startBtn.on('pointerover', () => startBtn.setStyle({ backgroundColor: '#9c27b0' }));
    startBtn.on('pointerout', () => startBtn.setStyle({ backgroundColor: '#7b1fa2' }));
    startBtn.on('pointerdown', () => this.startGame());
  }

  private updatePreview() {
    this.previewContainer.removeAll(true);

    // Base body
    const body = this.add.image(0, 0, 'player_base').setScale(3);
    this.previewContainer.add(body);

    // Clothes
    const clothes = this.add.image(0, 0, 'clothes_basic').setScale(3);
    clothes.setTint(this.getClothesColor());
    this.previewContainer.add(clothes);

    // Hair
    const hair = this.add.image(0, -10, `hair_${this.character.hairIndex}`).setScale(3);
    this.previewContainer.add(hair);

    // Eyes
    const eyes = this.add.image(0, 0, 'eyes_default').setScale(3);
    this.previewContainer.add(eyes);
  }

  private getClothesColor(): number {
    const colors = [0x4169e1, 0xe91e63, 0x4caf50, 0xff9800, 0x9c27b0, 0x00bcd4];
    return colors[this.character.clothesColor % colors.length];
  }

  private createOptionsPanel(x: number, y: number) {
    const options = [
      { label: 'Cabelo', key: 'hairIndex', max: 5 },
      { label: 'Roupa', key: 'clothesColor', max: 5 },
      { label: 'G\u00eanero', key: 'gender', max: 2 }
    ];

    options.forEach((opt, i) => {
      const yy = y + i * 55;

      this.add.text(x, yy, opt.label, {
        fontSize: '18px',
        color: '#ccc'
      });

      const prev = this.add.text(x + 140, yy, '<', {
        fontSize: '24px',
        color: '#e040fb',
        backgroundColor: '#222',
        padding: { x: 10, y: 4 }
      }).setInteractive({ useHandCursor: true });

      const next = this.add.text(x + 220, yy, '>', {
        fontSize: '24px',
        color: '#e040fb',
        backgroundColor: '#222',
        padding: { x: 10, y: 4 }
      }).setInteractive({ useHandCursor: true });

      prev.on('pointerdown', () => this.changeOption(opt.key as any, -1, opt.max));
      next.on('pointerdown', () => this.changeOption(opt.key as any, 1, opt.max));
    });
  }

  private changeOption(key: string, delta: number, max: number) {
    if (key === 'gender') {
      const genders: Array<'male' | 'female' | 'other'> = ['female', 'male', 'other'];
      const idx = genders.indexOf(this.character.gender);
      this.character.gender = genders[(idx + delta + 3) % 3];
    } else {
      (this.character as any)[key] = ((this.character as any)[key] + delta + (max + 1)) % (max + 1);
    }
    this.updatePreview();
  }

  private createSkillPanel(x: number, y: number) {
    this.add.text(x, y - 30, 'Pontos de Habilidade', {
      fontSize: '20px',
      color: '#e040fb'
    });

    this.pointsText = this.add.text(x + 220, y - 30, `Restantes: ${this.pointsLeft}`, {
      fontSize: '18px',
      color: '#fff'
    });

    const skills = [
      { key: 'strength', label: 'For\u00e7a' },
      { key: 'agility', label: 'Agilidade' },
      { key: 'survival', label: 'Sobreviv\u00eancia' },
      { key: 'crafting', label: 'Craft' }
    ];

    skills.forEach((s, i) => {
      const yy = y + 10 + i * 36;

      this.add.text(x, yy, s.label, { fontSize: '16px', color: '#ddd' });

      const valueText = this.add.text(x + 130, yy, String((this.character.skillPoints as any)[s.key]), {
        fontSize: '16px',
        color: '#fff'
      });

      const minus = this.add.text(x + 170, yy, '-', {
        fontSize: '20px',
        color: '#ff5252',
        backgroundColor: '#333',
        padding: { x: 8, y: 2 }
      }).setInteractive({ useHandCursor: true });

      const plus = this.add.text(x + 210, yy, '+', {
        fontSize: '20px',
        color: '#69f0ae',
        backgroundColor: '#333',
        padding: { x: 8, y: 2 }
      }).setInteractive({ useHandCursor: true });

      minus.on('pointerdown', () => {
        if ((this.character.skillPoints as any)[s.key] > 1) {
          (this.character.skillPoints as any)[s.key]--;
          this.pointsLeft++;
          valueText.setText(String((this.character.skillPoints as any)[s.key]));
          this.pointsText.setText(`Restantes: ${this.pointsLeft}`);
        }
      });

      plus.on('pointerdown', () => {
        if (this.pointsLeft > 0) {
          (this.character.skillPoints as any)[s.key]++;
          this.pointsLeft--;
          valueText.setText(String((this.character.skillPoints as any)[s.key]));
          this.pointsText.setText(`Restantes: ${this.pointsLeft}`);
        }
      });
    });
  }

  private startGame() {
    // Pass character data to next scene
    this.registry.set('character', this.character);
    this.scene.start('GameScene');
    this.scene.launch('UIScene');
  }
}