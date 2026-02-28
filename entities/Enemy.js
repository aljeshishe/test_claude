export class Enemy extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, textureKey, config) {
        super(scene, x, y, textureKey);
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.hp         = config.hp;
        this.maxHp      = config.hp;
        this.speed      = config.speed;
        this.damage     = config.damage;
        this.scoreValue = config.scoreValue;
        this.enemyType  = config.type;

        this.setCollideWorldBounds(false);
        this.setDepth(5);
        this.setActive(false);
        this.setVisible(false);

        this._hitFlashTimer = 0;
        this.animationKey   = null;  // subclasses set this
    }

    // Called when recycled from the group
    spawn(x, y) {
        // Kill any leftover tweens from previous life
        this.scene.tweens.killTweensOf(this);

        this.setPosition(x, y);
        this.setActive(true);
        this.setVisible(true);
        this.setAlpha(1);
        this.setScale(1);
        this.hp = this.maxHp;
        this._hitFlashTimer = 0;
        this.clearTint();
        this.body.enable = true;
        this.body.reset(x, y);

        // Play animation using the stored key (not texture key)
        if (this.animationKey && this.scene.anims.exists(this.animationKey)) {
            this.play(this.animationKey);
        }

        // Entrance scale pop
        this.setScale(0.1);
        this.scene.tweens.add({
            targets: this,
            scaleX: 1,
            scaleY: 1,
            duration: 200,
            ease: 'Back.Out'
        });
    }

    update(delta, playerX, playerY) {
        if (!this.active) return;

        // Base: move directly toward player
        const angle = Phaser.Math.Angle.Between(this.x, this.y, playerX, playerY);
        this.scene.physics.velocityFromRotation(angle, this.speed, this.body.velocity);
        this.setRotation(angle);

        // Hit flash countdown
        if (this._hitFlashTimer > 0) {
            this._hitFlashTimer -= delta;
            if (this._hitFlashTimer <= 0) {
                this.clearTint();
            }
        }
    }

    takeDamage(amount) {
        if (!this.active) return;
        this.hp -= amount;

        // White flash on hit
        this.setTint(0xffffff);
        this._hitFlashTimer = 80;

        if (this.hp <= 0) {
            this.die();
        }
    }

    die() {
        this.setActive(false);
        this.setVisible(false);
        this.body.setVelocity(0, 0);
        this.body.enable = false;

        // Notify scene
        this.scene.onEnemyDied(this.x, this.y, this.enemyType, this.scoreValue);
    }

    // Override in subclasses for different AI
    getAIVelocity(playerX, playerY, delta) {
        const angle = Phaser.Math.Angle.Between(this.x, this.y, playerX, playerY);
        return {
            vx: Math.cos(angle) * this.speed,
            vy: Math.sin(angle) * this.speed,
            rotation: angle
        };
    }
}
