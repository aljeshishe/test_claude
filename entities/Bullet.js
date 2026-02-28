import { BULLET_DAMAGE } from '../systems/Constants.js';

export class Bullet extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'bullet');
        this.damage = BULLET_DAMAGE;
    }

    // Called by Group.get() to recycle
    fire(x, y, angle, speed) {
        this.setPosition(x, y);
        this.setActive(true);
        this.setVisible(true);
        this.setRotation(angle + Math.PI / 2);
        this.body.reset(x, y);
        this.scene.physics.velocityFromRotation(angle, speed, this.body.velocity);
        this.setDepth(10);
    }

    preUpdate(time, delta) {
        super.preUpdate(time, delta);
        // Deactivate if out of world bounds
        const b = this.scene.physics.world.bounds;
        const margin = 60;
        if (
            this.x < b.left   - margin ||
            this.x > b.right  + margin ||
            this.y < b.top    - margin ||
            this.y > b.bottom + margin
        ) {
            this.setActive(false);
            this.setVisible(false);
        }
    }
}
