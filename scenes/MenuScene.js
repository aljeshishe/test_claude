import { GAME_WIDTH, GAME_HEIGHT } from '../systems/Constants.js';
import { GameState } from '../systems/GameState.js';

export class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'Menu' });
    }

    create() {
        GameState.loadHighScore();

        const cx = GAME_WIDTH / 2;
        const cy = GAME_HEIGHT / 2;

        // Tiled background
        this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'floor_tile')
            .setOrigin(0, 0)
            .setAlpha(0.6);

        // Decorative scanlines overlay
        this._addScanlines();

        // Title
        this.add.text(cx, cy - 160, 'SECTOR', {
            fontFamily: "'Press Start 2P'",
            fontSize: '52px',
            color: '#00e5ff',
            stroke: '#003344',
            strokeThickness: 6,
            shadow: { x: 4, y: 4, color: '#003344', blur: 0, fill: true }
        }).setOrigin(0.5);

        this.add.text(cx, cy - 90, 'BREACH', {
            fontFamily: "'Press Start 2P'",
            fontSize: '52px',
            color: '#ffffff',
            stroke: '#003344',
            strokeThickness: 6,
            shadow: { x: 4, y: 4, color: '#003344', blur: 0, fill: true }
        }).setOrigin(0.5);

        // Animated subtitle line
        const subLine = this.add.text(cx, cy - 20, '── TOP-DOWN SURVIVAL SHOOTER ──', {
            fontFamily: "'Press Start 2P'",
            fontSize: '8px',
            color: '#004466'
        }).setOrigin(0.5);

        // High score
        this.add.text(cx, cy + 20, `HI-SCORE  ${String(GameState.highScore).padStart(8, '0')}`, {
            fontFamily: "'Press Start 2P'",
            fontSize: '12px',
            color: '#ffcc00'
        }).setOrigin(0.5);

        // Instructions
        const controls = [
            'ARROW KEYS / WASD  ─  MOVE',
            'MOUSE              ─  AIM',
            'LEFT CLICK         ─  FIRE',
        ];
        controls.forEach((line, i) => {
            this.add.text(cx, cy + 80 + i * 28, line, {
                fontFamily: "'Press Start 2P'",
                fontSize: '9px',
                color: '#668899'
            }).setOrigin(0.5);
        });

        // Press Enter
        const pressEnter = this.add.text(cx, cy + 200, 'PRESS  ENTER  TO  START', {
            fontFamily: "'Press Start 2P'",
            fontSize: '13px',
            color: '#00e5ff'
        }).setOrigin(0.5);

        // Blink tween
        this.tweens.add({
            targets: pressEnter,
            alpha: 0,
            duration: 600,
            yoyo: true,
            repeat: -1,
            ease: 'Stepped',
            easeParams: [2]
        });

        // Animated player sprite demo
        const demoPlayer = this.add.sprite(cx, cy + 290, 'player_f0')
            .setScale(2.5)
            .setAlpha(0.5);
        demoPlayer.play('player_idle');

        // Input
        this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

        // Click anywhere also starts
        this.input.once('pointerdown', () => this._startGame());
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.enterKey) ||
            Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
            this._startGame();
        }
    }

    _startGame() {
        GameState.reset();
        this.cameras.main.fadeOut(400, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('Game', { level: 1 });
        });
    }

    _addScanlines() {
        const g = this.add.graphics();
        for (let y = 0; y < GAME_HEIGHT; y += 4) {
            g.fillStyle(0x000000, 0.15);
            g.fillRect(0, y, GAME_WIDTH, 2);
        }
        g.setDepth(50);
    }
}
