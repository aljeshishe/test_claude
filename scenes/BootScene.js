import { TextureFactory } from '../systems/TextureFactory.js';

export class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'Boot' });
    }

    create() {
        TextureFactory.generateAll(this);

        // Create player animation from frames
        this.anims.create({
            key: 'player_idle',
            frames: [
                { key: 'player_f0' },
                { key: 'player_f1' },
                { key: 'player_f2' },
                { key: 'player_f3' },
            ],
            frameRate: 6,
            repeat: -1
        });

        // Enemy basic animation
        this.anims.create({
            key: 'enemy_basic_idle',
            frames: [
                { key: 'enemy_basic_f0' },
                { key: 'enemy_basic_f1' },
                { key: 'enemy_basic_f2' },
                { key: 'enemy_basic_f3' },
            ],
            frameRate: 8,
            repeat: -1
        });

        // Enemy fast animation
        this.anims.create({
            key: 'enemy_fast_idle',
            frames: [
                { key: 'enemy_fast_f0' },
                { key: 'enemy_fast_f1' },
                { key: 'enemy_fast_f2' },
                { key: 'enemy_fast_f3' },
            ],
            frameRate: 12,
            repeat: -1
        });

        // Enemy tank animation
        this.anims.create({
            key: 'enemy_tank_idle',
            frames: [
                { key: 'enemy_tank_f0' },
                { key: 'enemy_tank_f1' },
            ],
            frameRate: 3,
            repeat: -1
        });

        this.scene.start('Menu');
    }
}
