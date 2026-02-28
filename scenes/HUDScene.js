import { GAME_WIDTH, GAME_HEIGHT, HUD_HEIGHT, HUD_HP_W, HUD_HP_H } from '../systems/Constants.js';

export class HUDScene extends Phaser.Scene {
    constructor() {
        super({ key: 'HUD' });
    }

    create() {
        // HUD background strip at the top
        const hudBg = this.add.graphics();
        hudBg.fillStyle(0x000000, 0.75);
        hudBg.fillRect(0, 0, GAME_WIDTH, HUD_HEIGHT);
        hudBg.lineStyle(1, 0x004466, 1);
        hudBg.lineBetween(0, HUD_HEIGHT, GAME_WIDTH, HUD_HEIGHT);

        // ─── Health ───────────────────────────────────────────────
        this.add.text(12, 14, 'HP', {
            fontFamily: "'Press Start 2P'",
            fontSize: '9px',
            color: '#00e5ff'
        }).setOrigin(0, 0.5);

        // HP bar background
        this.hpBg = this.add.graphics();
        this.hpBg.fillStyle(0x0a1a2a, 1);
        this.hpBg.fillRect(40, 17, HUD_HP_W + 4, HUD_HP_H + 4);
        this.hpBg.lineStyle(1, 0x004466, 1);
        this.hpBg.strokeRect(40, 17, HUD_HP_W + 4, HUD_HP_H + 4);

        // HP bar fill (drawn via cropping a rect graphics)
        this.hpFill = this.add.graphics();
        this._drawHpBar(100, 100);

        // HP number
        this.hpText = this.add.text(250, 24, '100', {
            fontFamily: "'Press Start 2P'",
            fontSize: '9px',
            color: '#80f5ff'
        }).setOrigin(0, 0.5);

        // ─── Score ────────────────────────────────────────────────
        this.scoreText = this.add.text(GAME_WIDTH / 2, 24, 'SCORE  00000000', {
            fontFamily: "'Press Start 2P'",
            fontSize: '10px',
            color: '#ffffff'
        }).setOrigin(0.5, 0.5);

        // ─── Level / Wave ─────────────────────────────────────────
        this.levelText = this.add.text(GAME_WIDTH - 14, 14, 'LVL 1', {
            fontFamily: "'Press Start 2P'",
            fontSize: '9px',
            color: '#ffcc00'
        }).setOrigin(1, 0.5);

        this.waveText = this.add.text(GAME_WIDTH - 14, 34, 'WAVE 1/3', {
            fontFamily: "'Press Start 2P'",
            fontSize: '8px',
            color: '#aaaaaa'
        }).setOrigin(1, 0.5);

        // ─── Listen to global events ──────────────────────────────
        this.game.events.on('healthUpdate', this._onHealthUpdate, this);
        this.game.events.on('scoreUpdate',  this._onScoreUpdate,  this);
        this.game.events.on('waveUpdate',   this._onWaveUpdate,   this);
        this.game.events.on('levelUpdate',  this._onLevelUpdate,  this);

        // Clean up on scene shutdown
        this.events.on('shutdown', () => {
            this.game.events.off('healthUpdate', this._onHealthUpdate, this);
            this.game.events.off('scoreUpdate',  this._onScoreUpdate,  this);
            this.game.events.off('waveUpdate',   this._onWaveUpdate,   this);
            this.game.events.off('levelUpdate',  this._onLevelUpdate,  this);
        });
    }

    _drawHpBar(hp, maxHp) {
        this.hpFill.clear();
        const ratio  = Math.max(0, hp / maxHp);
        const fillW  = Math.floor(HUD_HP_W * ratio);
        const color  = ratio > 0.5 ? 0x00e5ff : ratio > 0.25 ? 0xffcc00 : 0xff3300;

        if (fillW > 0) {
            this.hpFill.fillStyle(color, 1);
            this.hpFill.fillRect(42, 19, fillW, HUD_HP_H);
            // Highlight strip
            this.hpFill.fillStyle(0xffffff, 0.3);
            this.hpFill.fillRect(42, 19, fillW, 4);
        }
    }

    _onHealthUpdate(hp, maxHp) {
        this._drawHpBar(hp, maxHp);
        this.hpText.setText(String(Math.max(0, hp)));

        // Flash text red on low HP
        if (hp / maxHp <= 0.25) {
            this.hpText.setColor('#ff3300');
        } else if (hp / maxHp <= 0.5) {
            this.hpText.setColor('#ffcc00');
        } else {
            this.hpText.setColor('#80f5ff');
        }
    }

    _onScoreUpdate(score) {
        this.scoreText.setText('SCORE  ' + String(score).padStart(8, '0'));
    }

    _onWaveUpdate(wave, totalWaves) {
        this.waveText.setText(`WAVE ${wave}/${totalWaves}`);
    }

    _onLevelUpdate(level) {
        this.levelText.setText(`LVL ${level}`);
    }
}
