import { GAME_WIDTH, GAME_HEIGHT } from '../systems/Constants.js';
import { GameState } from '../systems/GameState.js';

export class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOver' });
    }

    create() {
        const cx = GAME_WIDTH / 2;
        const cy = GAME_HEIGHT / 2;

        GameState.saveHighScore();

        // Dark overlay
        this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.85);

        // Scanlines
        const g = this.add.graphics();
        for (let y = 0; y < GAME_HEIGHT; y += 4) {
            g.fillStyle(0x000000, 0.1);
            g.fillRect(0, y, GAME_WIDTH, 2);
        }

        // ── Title ────────────────────────────────────────────
        this.add.text(cx, cy - 175, 'GAME', {
            fontFamily: "'Press Start 2P'",
            fontSize: '52px',
            color: '#ff2200',
            stroke: '#440000',
            strokeThickness: 6,
        }).setOrigin(0.5);

        this.add.text(cx, cy - 105, 'OVER', {
            fontFamily: "'Press Start 2P'",
            fontSize: '52px',
            color: '#ff4400',
            stroke: '#440000',
            strokeThickness: 6,
        }).setOrigin(0.5);

        // Red glitch line decoration
        const redLine = this.add.graphics();
        redLine.lineStyle(2, 0xff2200, 0.7);
        redLine.lineBetween(cx - 240, cy - 60, cx + 240, cy - 60);

        // ── Reached level ────────────────────────────────────
        this.add.text(cx, cy - 35, `REACHED SECTOR ${GameState.level}`, {
            fontFamily: "'Press Start 2P'",
            fontSize: '10px',
            color: '#668899'
        }).setOrigin(0.5);

        // ── Scores ───────────────────────────────────────────
        const isNewHigh = GameState.score >= GameState.highScore && GameState.score > 0;

        this.add.text(cx, cy + 5, `SCORE  ${String(GameState.score).padStart(8, '0')}`, {
            fontFamily: "'Press Start 2P'",
            fontSize: '14px',
            color: '#ffffff'
        }).setOrigin(0.5);

        const hsColor = isNewHigh ? '#ffcc00' : '#668899';
        const hsLabel = isNewHigh ? '★ NEW HI-SCORE ★' : 'HI-SCORE';
        this.add.text(cx, cy + 38, `${hsLabel}  ${String(GameState.highScore).padStart(8, '0')}`, {
            fontFamily: "'Press Start 2P'",
            fontSize: '10px',
            color: hsColor
        }).setOrigin(0.5);

        if (isNewHigh) {
            this.tweens.add({
                targets: this.children.list[this.children.list.length - 1],
                alpha: 0.3,
                duration: 400,
                yoyo: true,
                repeat: -1
            });
        }

        // ── Buttons ──────────────────────────────────────────
        const retryBtn = this._makeButton(cx, cy + 115, '► PLAY AGAIN', 0x00e5ff, () => {
            this._restart();
        });

        this._makeButton(cx, cy + 158, 'MAIN MENU', 0x668899, () => {
            this.scene.stop('HUD');
            this.scene.stop('Game');
            this.scene.stop();
            this.scene.start('Menu');
        });

        // Prompt
        const hint = this.add.text(cx, cy + 205, 'PRESS ENTER TO RETRY', {
            fontFamily: "'Press Start 2P'",
            fontSize: '8px',
            color: '#334455'
        }).setOrigin(0.5);
        this.tweens.add({ targets: hint, alpha: 0, duration: 600, yoyo: true, repeat: -1 });

        this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

        this.cameras.main.fadeIn(400, 0, 0, 0);
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
            this._restart();
        }
    }

    _restart() {
        GameState.reset();
        this.cameras.main.fadeOut(300, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.stop('HUD');
            this.scene.stop('Game');
            this.scene.stop();
            this.scene.start('Game', { level: 1 });
        });
    }

    _makeButton(x, y, text, color, callback) {
        const hexStr = '#' + color.toString(16).padStart(6, '0');
        const label = this.add.text(x, y, text, {
            fontFamily: "'Press Start 2P'",
            fontSize: '12px',
            color: hexStr
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        label.on('pointerover',  () => label.setColor('#ffffff'));
        label.on('pointerout',   () => label.setColor(hexStr));
        label.on('pointerdown',  callback);
        return label;
    }
}
