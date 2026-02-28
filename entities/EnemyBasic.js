import { Enemy } from './Enemy.js';
import { ENEMY_CONFIGS } from '../systems/Constants.js';

export class EnemyBasic extends Enemy {
    constructor(scene, x, y) {
        super(scene, x, y, 'enemy_basic_f0', ENEMY_CONFIGS.basic);
        this.animationKey = 'enemy_basic_idle';
        this.body.setCircle(11, 3, 3);
    }

    update(delta, playerX, playerY) {
        if (!this.active) return;

        // Direct beeline
        const angle = Phaser.Math.Angle.Between(this.x, this.y, playerX, playerY);
        this.scene.physics.velocityFromRotation(angle, this.speed, this.body.velocity);
        // Don't rotate — face forward, eye always faces player
        this.setRotation(angle - Math.PI / 2);

        if (this._hitFlashTimer > 0) {
            this._hitFlashTimer -= delta;
            if (this._hitFlashTimer <= 0) this.clearTint();
        }
    }
}
