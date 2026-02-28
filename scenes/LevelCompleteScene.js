import { GAME_WIDTH, GAME_HEIGHT } from '../systems/Constants.js';
import { GameState } from '../systems/GameState.js';
import { LEVELS } from '../systems/LevelConfig.js';

export class LevelCompleteScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LevelComplete' });
    }

    create(data) {
        const cx = GAME_WIDTH / 2;
        const cy = GAME_HEIGHT / 2;

        // Dim overlay
        this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.7);

        // Scanlines
        const g = this.add.graphics();
        for (let y = 0; y < GAME_HEIGHT; y += 4) {
            g.fillStyle(0x000000, 0.12);
            g.fillRect(0, y, GAME_WIDTH, 2);
        }

        // ── Header ─────────────────────────────────────────
        this.add.text(cx, cy - 170, 'SECTOR', {
            fontFamily: "'Press Start 2P'",
            fontSize: '14px',
            color: '#aaaaaa'
        }).setOrigin(0.5);

        this.add.text(cx, cy - 140, 'CLEARED', {
            fontFamily: "'Press Start 2P'",
            fontSize: '28px',
            color: '#00e5ff',
            stroke: '#003344',
            strokeThickness: 4
        }).setOrigin(0.5);

        // ── Level name ──────────────────────────────────────
        const completedLevel = LEVELS[GameState.level - 2]; // level was already advanced
        const levelName = completedLevel ? completedLevel.name : `SECTOR ${GameState.level - 1}`;
        this.add.text(cx, cy - 100, levelName, {
            fontFamily: "'Press Start 2P'",
            fontSize: '14px',
            color: '#ffcc00'
        }).setOrigin(0.5);

        // ── Stats ───────────────────────────────────────────
        const panelX = cx - 180;
        const panelY = cy - 60;

        this._addStatRow(panelX, panelY,      'LEVEL SCORE',  String(GameState.levelScore - (data.prevLevelScore || 0)).padStart(8, '0'));
        this._addStatRow(panelX, panelY + 36, 'TOTAL SCORE',  String(GameState.score).padStart(8, '0'));
        this._addStatRow(panelX, panelY + 72, 'HIGH SCORE',   String(GameState.highScore).padStart(8, '0'));

        // ── Next level info ─────────────────────────────────
        const nextLevel = LEVELS[GameState.level - 1];
        if (nextLevel) {
            this.add.text(cx, cy + 60, `NEXT: ${nextLevel.name}`, {
                fontFamily: "'Press Start 2P'",
                fontSize: '11px',
                color: '#668899'
            }).setOrigin(0.5);
            this.add.text(cx, cy + 85, nextLevel.subtitle, {
                fontFamily: "'Press Start 2P'",
                fontSize: '9px',
                color: '#445566'
            }).setOrigin(0.5);
        }

        // ── Buttons ─────────────────────────────────────────
        const continueBtn = this._makeButton(cx, cy + 145, 'CONTINUE  ►', () => {
            this._launchNextLevel();
        });

        const menuBtn = this._makeButton(cx, cy + 185, 'MAIN MENU', () => {
            this.scene.stop('HUD');
            this.scene.stop('Game');
            this.scene.start('Menu');
        });
        menuBtn.label.setColor('#668899');

        // Auto-continue prompt
        const autoText = this.add.text(cx, cy + 225, 'or press ENTER', {
            fontFamily: "'Press Start 2P'",
            fontSize: '8px',
            color: '#445566'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: autoText,
            alpha: 0,
            duration: 700,
            yoyo: true,
            repeat: -1
        });

        this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

        // Entrance animation
        this.cameras.main.fadeIn(300, 0, 0, 0);
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
            this._launchNextLevel();
        }
    }

    _launchNextLevel() {
        this.cameras.main.fadeOut(300, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.stop('Game');
            this.scene.stop('HUD');
            this.scene.start('Game', { level: GameState.level });
            this.scene.stop();
        });
    }

    _addStatRow(x, y, label, value) {
        this.add.text(x, y, label, {
            fontFamily: "'Press Start 2P'",
            fontSize: '8px',
            color: '#668899'
        });
        this.add.text(x + 360, y, value, {
            fontFamily: "'Press Start 2P'",
            fontSize: '8px',
            color: '#ffffff'
        }).setOrigin(1, 0);
    }

    _makeButton(x, y, text, callback) {
        const label = this.add.text(x, y, text, {
            fontFamily: "'Press Start 2P'",
            fontSize: '12px',
            color: '#00e5ff'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        label.on('pointerover',  () => label.setColor('#ffffff'));
        label.on('pointerout',   () => label.setColor('#00e5ff'));
        label.on('pointerdown',  callback);

        return { label };
    }
}
