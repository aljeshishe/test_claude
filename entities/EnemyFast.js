import { Enemy } from './Enemy.js';
import { ENEMY_CONFIGS } from '../systems/Constants.js';

export class EnemyFast extends Enemy {
    constructor(scene, x, y) {
        super(scene, x, y, 'enemy_fast_f0', ENEMY_CONFIGS.fast);
        this.animationKey = 'enemy_fast_idle';
        this.body.setCircle(8, 3, 3);

        this.zigzagTimer  = 0;
        this.zigzagDir    = Phaser.Math.Between(0, 1) === 0 ? 1 : -1;
        this.zigzagPeriod = 500;
    }

    update(delta, playerX, playerY) {
        if (!this.active) return;

        this.zigzagTimer += delta;
        if (this.zigzagTimer >= this.zigzagPeriod) {
            this.zigzagDir   *= -1;
            this.zigzagTimer  = 0;
        }

        const angle     = Phaser.Math.Angle.Between(this.x, this.y, playerX, playerY);
        const perpAngle = angle + (Math.PI / 2) * this.zigzagDir;
        const main      = this.speed * 0.82;
        const perp      = this.speed * 0.55;

        this.body.velocity.x = Math.cos(angle) * main + Math.cos(perpAngle) * perp;
        this.body.velocity.y = Math.sin(angle) * main + Math.sin(perpAngle) * perp;
        this.setRotation(angle - Math.PI / 2);

        if (this._hitFlashTimer > 0) {
            this._hitFlashTimer -= delta;
            if (this._hitFlashTimer <= 0) this.clearTint();
        }
    }
}
