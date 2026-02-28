import { PLAYER_SPEED, PLAYER_HP, PLAYER_FIRE_RATE, BULLET_SPEED, INVINCIBLE_MS } from '../systems/Constants.js';

export class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'player_f0');
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.hp           = PLAYER_HP;
        this.maxHp        = PLAYER_HP;
        this.speed        = PLAYER_SPEED;
        this.fireRate     = PLAYER_FIRE_RATE;
        this.lastFired    = 0;
        this.invincMs     = 0;        // remaining invincibility ms
        this.isAlive      = true;

        // Circular physics body, smaller than sprite for fair hitbox
        this.body.setCircle(9, 7, 7);
        this.setDepth(8);
        this.setCollideWorldBounds(true);

        // Start idle animation
        this.play('player_idle');
    }

    update(time, delta, cursors, wasd, pointer, bulletGroup) {
        if (!this.isAlive) return;

        // Invincibility countdown
        if (this.invincMs > 0) {
            this.invincMs -= delta;
            // Flicker effect
            this.setVisible(Math.floor(this.invincMs / 80) % 2 === 0);
        } else {
            this.setVisible(true);
        }

        // Movement
        let vx = 0, vy = 0;

        const left  = cursors.left.isDown  || wasd.A.isDown;
        const right = cursors.right.isDown || wasd.D.isDown;
        const up    = cursors.up.isDown    || wasd.W.isDown;
        const down  = cursors.down.isDown  || wasd.S.isDown;

        if (left)  vx -= this.speed;
        if (right) vx += this.speed;
        if (up)    vy -= this.speed;
        if (down)  vy += this.speed;

        // Normalize diagonal
        if (vx !== 0 && vy !== 0) {
            vx *= 0.7071;
            vy *= 0.7071;
        }
        this.body.setVelocity(vx, vy);

        // Aim: rotate to face the mouse pointer
        const angle = Phaser.Math.Angle.Between(this.x, this.y, pointer.worldX, pointer.worldY);
        this.setRotation(angle + Math.PI / 2);

        // Auto-fire while holding left button
        if (pointer.leftButtonDown()) {
            this.shoot(time, bulletGroup, pointer);
        }
    }

    shoot(time, bulletGroup, pointer) {
        if (!this.isAlive) return;
        if (time < this.lastFired + this.fireRate) return;
        this.lastFired = time;

        const angle = Phaser.Math.Angle.Between(this.x, this.y, pointer.worldX, pointer.worldY);

        // Get a bullet from pool
        const bullet = bulletGroup.get(this.x, this.y, 'bullet');
        if (!bullet) return;

        bullet.fire(this.x, this.y, angle, BULLET_SPEED);

        // Muzzle flash: brief alpha dip
        this.scene.tweens.add({
            targets: this,
            alpha: 0.65,
            duration: 50,
            yoyo: true,
            ease: 'Linear'
        });

        // Emit shoot sound event (scene can handle)
        this.scene.game.events.emit('playerShot');
    }

    takeDamage(amount) {
        if (!this.isAlive || this.invincMs > 0) return;
        this.hp      -= amount;
        this.invincMs = INVINCIBLE_MS;

        // Red tint flash
        this.setTint(0xff2200);
        this.scene.time.delayedCall(350, () => {
            if (this.isAlive) this.clearTint();
        });

        // Emit health update
        this.scene.game.events.emit('healthUpdate', this.hp, this.maxHp);

        if (this.hp <= 0) {
            this.hp      = 0;
            this.isAlive = false;
            this.scene.game.events.emit('playerDied');
        }
    }

    heal(amount) {
        this.hp = Math.min(this.hp + amount, this.maxHp);
        this.scene.game.events.emit('healthUpdate', this.hp, this.maxHp);
    }
}
