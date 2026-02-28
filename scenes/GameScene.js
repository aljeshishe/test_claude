import { GAME_WIDTH, GAME_HEIGHT, HUD_HEIGHT, COLORS } from '../systems/Constants.js';
import { GameState } from '../systems/GameState.js';
import { LEVELS } from '../systems/LevelConfig.js';
import { SpawnManager } from '../systems/SpawnManager.js';
import { Player } from '../entities/Player.js';
import { Bullet } from '../entities/Bullet.js';
import { EnemyBasic } from '../entities/EnemyBasic.js';
import { EnemyFast } from '../entities/EnemyFast.js';
import { EnemyTank } from '../entities/EnemyTank.js';

const PLAY_AREA_TOP = HUD_HEIGHT;   // game world starts below HUD

export class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'Game' });
    }

    init(data) {
        this.levelIndex = (data && data.level) ? data.level - 1 : 0;
    }

    create() {
        const levelCfg = LEVELS[this.levelIndex];
        if (!levelCfg) {
            // Beaten all levels — victory!
            this._showVictory();
            return;
        }

        // ── Background ──────────────────────────────────────────
        this.add.tileSprite(0, PLAY_AREA_TOP, GAME_WIDTH, GAME_HEIGHT - PLAY_AREA_TOP, 'floor_tile')
            .setOrigin(0, 0)
            .setDepth(0);

        // Vignette overlay
        this._addVignette();

        // ── Physics world ───────────────────────────────────────
        this.physics.world.setBounds(0, PLAY_AREA_TOP, GAME_WIDTH, GAME_HEIGHT - PLAY_AREA_TOP);

        // ── Cursor / input ──────────────────────────────────────
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd    = this.input.keyboard.addKeys({
            W: Phaser.Input.Keyboard.KeyCodes.W,
            A: Phaser.Input.Keyboard.KeyCodes.A,
            S: Phaser.Input.Keyboard.KeyCodes.S,
            D: Phaser.Input.Keyboard.KeyCodes.D,
        });
        // Prevent default for arrow keys (stop page scroll)
        this.input.keyboard.on('keydown', (e) => {
            if ([37, 38, 39, 40].includes(e.keyCode)) e.preventDefault();
        });

        // ── Bullet group (pool) ──────────────────────────────────
        this.bulletGroup = this.physics.add.group({
            classType: Bullet,
            maxSize:   50,
            runChildUpdate: true,
            createCallback: (b) => {
                b.setActive(false).setVisible(false);
            }
        });

        // ── Enemy groups ─────────────────────────────────────────
        this.enemyGroups = {
            basic: this.physics.add.group({ runChildUpdate: false }),
            fast:  this.physics.add.group({ runChildUpdate: false }),
            tank:  this.physics.add.group({ runChildUpdate: false }),
        };

        // ── Player ───────────────────────────────────────────────
        this.player = new Player(this, GAME_WIDTH / 2, GAME_HEIGHT / 2);
        this.player.setDepth(8);

        // ── Physics overlaps ─────────────────────────────────────
        Object.values(this.enemyGroups).forEach(grp => {
            this.physics.add.overlap(this.bulletGroup, grp, this._onBulletHitEnemy, null, this);
            this.physics.add.overlap(this.player,       grp, this._onPlayerHitEnemy, null, this);
        });

        // ── Particle emitter for explosions ──────────────────────
        // We'll create emitters on-demand per explosion

        // ── Spawn manager ────────────────────────────────────────
        this.spawnManager = new SpawnManager(this, levelCfg, (type, x, y) => {
            this._spawnEnemy(type, x, y);
        });

        // ── State ────────────────────────────────────────────────
        this.currentWave       = 0;
        this.waveComplete      = false;
        this.waveTransitioning = true;  // true until first wave starts (prevents premature completion)
        this.totalWaves       = levelCfg.waveCount;
        this.gameOver         = false;
        this.levelDone        = false;

        // ── Launch HUD (if not already running) ──────────────────
        if (!this.scene.isActive('HUD')) {
            this.scene.launch('HUD');
        }

        // Sync HUD state
        this.game.events.emit('levelUpdate', GameState.level);
        this.game.events.emit('waveUpdate',  1, this.totalWaves);
        this.game.events.emit('healthUpdate', this.player.hp, this.player.maxHp);
        this.game.events.emit('scoreUpdate',  GameState.score);

        // ── Listen to player events ───────────────────────────────
        this.game.events.once('playerDied', this._onPlayerDied, this);

        // ── Start first wave ─────────────────────────────────────
        this.time.delayedCall(800, () => {
            this._startWave(0);
        });
    }

    // ── Update ────────────────────────────────────────────────────
    update(time, delta) {
        if (this.gameOver || this.levelDone) return;

        this.player.update(time, delta, this.cursors, this.wasd, this.input.activePointer, this.bulletGroup);

        // Update all active enemies
        const px = this.player.x, py = this.player.y;
        Object.values(this.enemyGroups).forEach(grp => {
            grp.getChildren().forEach(e => {
                if (e.active) e.update(delta, px, py);
            });
        });

        // Wave completion check (throttled every 500ms)
        if (!this.waveComplete && !this.waveTransitioning) {
            this._checkWaveComplete();
        }
    }

    // ── Wave logic ─────────────────────────────────────────────────
    _startWave(waveIndex) {
        this.currentWave       = waveIndex;
        this.waveComplete      = false;
        this.waveTransitioning = false;
        this._spawnedCount     = 0;
        this._waveEnemyCount   = 0;  // track per wave

        const levelCfg = LEVELS[this.levelIndex];
        const waveCfg  = levelCfg.waves[waveIndex];
        if (!waveCfg) return;

        // Count expected enemies for this wave
        waveCfg.spawns.forEach(s => { this._waveEnemyCount += (s.count || 1); });

        GameState.wave = waveIndex + 1;
        this.game.events.emit('waveUpdate', waveIndex + 1, this.totalWaves);

        // Wave announcement
        this._showWaveAnnouncement(waveCfg.label);

        this.spawnManager.startWave(waveIndex);
    }

    _checkWaveComplete() {
        // All timers done?
        const allDispatched = this.spawnManager.timers.every(t => {
            return t.getProgress() >= 1;
        });
        if (!allDispatched) return;

        // Any active enemies?
        const anyActive = Object.values(this.enemyGroups).some(g =>
            g.getChildren().some(e => e.active)
        );
        if (anyActive) return;

        this.waveComplete      = true;
        this.waveTransitioning = true;
        this.spawnManager.clearTimers();

        const nextWave = this.currentWave + 1;
        if (nextWave < this.totalWaves) {
            // Brief pause then next wave
            this.time.delayedCall(1200, () => {
                this._startWave(nextWave);
            });
        } else {
            // Level complete!
            this.time.delayedCall(1500, () => {
                this._completLevel();
            });
        }
    }

    _completLevel() {
        if (this.levelDone) return;
        this.levelDone = true;

        GameState.saveHighScore();

        // Flash + advance
        this.cameras.main.flash(600, 0, 229, 255, false);
        this.cameras.main.once('cameraflashcomplete', () => {
            GameState.advanceLevel();
            this.game.events.emit('levelUpdate', GameState.level);
            this.scene.pause();
            this.scene.launch('LevelComplete', { prevLevelScore: 0 });
        });
    }

    // ── Spawn ──────────────────────────────────────────────────────
    _spawnEnemy(type, x, y) {
        const grp = this.enemyGroups[type];
        if (!grp) return;

        let enemy;
        // Try to recycle an inactive enemy first
        const inactive = grp.getChildren().find(e => !e.active);
        if (inactive) {
            enemy = inactive;
        } else {
            // Create new instance
            switch (type) {
                case 'basic': enemy = new EnemyBasic(this, x, y); break;
                case 'fast':  enemy = new EnemyFast(this, x, y);  break;
                case 'tank':  enemy = new EnemyTank(this, x, y);  break;
                default: return;
            }
            grp.add(enemy);
        }

        enemy.spawn(x, y);
    }

    // Called by Enemy.die()
    onEnemyDied(x, y, type, scoreValue) {
        const earned = GameState.addScore(scoreValue);
        this.game.events.emit('scoreUpdate', GameState.score);

        this._spawnExplosion(x, y, type);
        this._spawnFloatingScore(x, y, earned);
    }

    // ── Collision handlers ─────────────────────────────────────────
    _onBulletHitEnemy(bullet, enemy) {
        if (!bullet.active || !enemy.active) return;
        bullet.setActive(false).setVisible(false);
        enemy.takeDamage(bullet.damage);
    }

    _onPlayerHitEnemy(player, enemy) {
        if (!player.isAlive || !enemy.active) return;
        player.takeDamage(enemy.damage);
        this.cameras.main.shake(110, 0.009);
    }

    _onPlayerDied() {
        if (this.gameOver) return;
        this.gameOver = true;

        GameState.saveHighScore();

        // Death explosion
        this._spawnExplosion(this.player.x, this.player.y, 'player');
        this.player.setVisible(false);
        this.player.body.setVelocity(0, 0);

        this.cameras.main.shake(300, 0.02);
        this.cameras.main.flash(200, 255, 0, 0, false);

        this.time.delayedCall(1400, () => {
            this.game.events.off('playerDied', this._onPlayerDied, this);
            this.scene.pause();
            this.scene.launch('GameOver');
        });
    }

    // ── Visual effects ─────────────────────────────────────────────
    _spawnExplosion(x, y, type) {
        let tints;
        let count = 12;
        switch (type) {
            case 'basic':  tints = COLORS.explosionBasic; count = 10; break;
            case 'fast':   tints = COLORS.explosionFast;  count = 8;  break;
            case 'tank':   tints = COLORS.explosionTank;  count = 18; break;
            case 'player': tints = [0xffffff, 0x00e5ff, 0xff8800]; count = 22; break;
            default:       tints = [0xffffff]; break;
        }

        // Use Phaser particles
        const emitter = this.add.particles(x, y, 'pixel', {
            speed:     { min: 50, max: 220 },
            angle:     { min: 0, max: 360 },
            scale:     { start: 1.5, end: 0 },
            tint:      tints,
            lifespan:  { min: 300, max: 600 },
            quantity:  count,
            emitting:  false,
            depth:     15,
            gravityY:  0
        });
        emitter.explode(count);

        this.time.delayedCall(700, () => {
            if (emitter && emitter.active) emitter.destroy();
        });
    }

    _spawnFloatingScore(x, y, points) {
        const txt = this.add.text(x, y - 10, `+${points}`, {
            fontFamily: "'Press Start 2P'",
            fontSize:   '10px',
            color:      '#ffff00',
            stroke:     '#000000',
            strokeThickness: 3
        }).setOrigin(0.5).setDepth(20);

        this.tweens.add({
            targets:  txt,
            y:        y - 55,
            alpha:    0,
            duration: 900,
            ease:     'Quad.Out',
            onComplete: () => txt.destroy()
        });
    }

    _showWaveAnnouncement(label) {
        const cx = GAME_WIDTH / 2;
        const cy = GAME_HEIGHT / 2;

        const txt = this.add.text(cx, cy, label, {
            fontFamily: "'Press Start 2P'",
            fontSize:   '22px',
            color:      '#ffffff',
            stroke:     '#000000',
            strokeThickness: 5,
            alpha:      0
        }).setOrigin(0.5).setDepth(25);

        this.tweens.add({
            targets:  txt,
            alpha:    1,
            duration: 250,
            hold:     1000,
            yoyo:     true,
            ease:     'Linear',
            onComplete: () => txt.destroy()
        });
    }

    _addVignette() {
        const g = this.add.graphics().setDepth(30).setAlpha(0.35);
        // Draw simple corner-darkening gradient using layered semi-transparent rects
        const W = GAME_WIDTH, H = GAME_HEIGHT;
        const steps = 12;
        for (let i = 0; i < steps; i++) {
            const t   = i / steps;
            const a   = t * t * 0.18;
            const pad = i * (Math.min(W, H) / 2 / steps);
            g.fillStyle(0x000000, a);
            // Top strip
            g.fillRect(pad, PLAY_AREA_TOP + pad, W - pad * 2, (H - PLAY_AREA_TOP) * 0.12 - pad);
            // Bottom strip
            g.fillRect(pad, H - (H - PLAY_AREA_TOP) * 0.12, W - pad * 2, (H - PLAY_AREA_TOP) * 0.12);
        }
    }

    _showVictory() {
        // Shouldn't normally show since level 5 uses LevelComplete,
        // but just in case: return to menu
        GameState.saveHighScore();
        this.scene.stop('HUD');
        this.scene.start('Menu');
    }

    shutdown() {
        this.game.events.off('playerDied', this._onPlayerDied, this);
        if (this.spawnManager) this.spawnManager.destroy();
    }
}
