import { Enemy } from './Enemy.js';
import { ENEMY_CONFIGS } from '../systems/Constants.js';

const STATE = { IDLE: 'idle', CHARGING: 'charging', RECOVERING: 'recovering' };

export class EnemyTank extends Enemy {
    constructor(scene, x, y) {
        super(scene, x, y, 'enemy_tank_f0', ENEMY_CONFIGS.tank);
        this.animationKey = 'enemy_tank_idle';
        this.body.setCircle(16, 5, 5);

        this.state        = STATE.IDLE;
        this.stateTimer   = 0;
        this.chargeAngle  = 0;

        this.IDLE_DUR     = 1400;
        this.CHARGE_DUR   = 550;
        this.RECOVER_DUR  = 900;
        this.CHARGE_SPEED = 290;
        this.CREEP_SPEED  = 28;
    }

    update(delta, playerX, playerY) {
        if (!this.active) return;

        this.stateTimer += delta;

        switch (this.state) {
            case STATE.IDLE:
                this._idleUpdate(playerX, playerY);
                break;
            case STATE.CHARGING:
                this._chargeUpdate();
                break;
            case STATE.RECOVERING:
                this._recoverUpdate();
                break;
        }

        if (this._hitFlashTimer > 0) {
            this._hitFlashTimer -= delta;
            if (this._hitFlashTimer <= 0) this.clearTint();
        }
    }

    _idleUpdate(playerX, playerY) {
        const angle = Phaser.Math.Angle.Between(this.x, this.y, playerX, playerY);
        this.scene.physics.velocityFromRotation(angle, this.CREEP_SPEED, this.body.velocity);
        this.setRotation(angle - Math.PI / 2);

        if (this.stateTimer >= this.IDLE_DUR) {
            // Lock target angle and telegraph
            this.chargeAngle = Phaser.Math.Angle.Between(this.x, this.y, playerX, playerY);
            this.setTint(0xff8800);
            this.state      = STATE.CHARGING;
            this.stateTimer = 0;
        }
    }

    _chargeUpdate() {
        this.scene.physics.velocityFromRotation(this.chargeAngle, this.CHARGE_SPEED, this.body.velocity);
        this.setRotation(this.chargeAngle - Math.PI / 2);

        if (this.stateTimer >= this.CHARGE_DUR) {
            this.body.setVelocity(0, 0);
            this.clearTint();
            this.state      = STATE.RECOVERING;
            this.stateTimer = 0;
        }
    }

    _recoverUpdate() {
        this.body.setVelocity(0, 0);
        // Pulse tint while recovering
        const alpha = Math.sin(this.stateTimer / 100) * 0.3 + 0.7;
        this.setAlpha(alpha);

        if (this.stateTimer >= this.RECOVER_DUR) {
            this.setAlpha(1);
            this.state      = STATE.IDLE;
            this.stateTimer = 0;
        }
    }

    spawn(x, y) {
        super.spawn(x, y);
        this.state      = STATE.IDLE;
        this.stateTimer = 0;
        this.setAlpha(1);
    }
}
