import { COLORS } from './Constants.js';

export class TextureFactory {

    static generateAll(scene) {
        this.makeFloorTile(scene);
        this.makePlayer(scene);
        this.makeBullet(scene);
        this.makeEnemyBasic(scene);
        this.makeEnemyFast(scene);
        this.makeEnemyTank(scene);
        this.makePixel(scene);
        this.makeHealthBar(scene);
    }

    static _make(scene, key, w, h, drawFn) {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        drawFn(g);
        g.generateTexture(key, w, h);
        g.destroy();
    }

    static makeFloorTile(scene) {
        this._make(scene, 'floor_tile', 32, 32, (g) => {
            g.fillStyle(COLORS.floorBg, 1);
            g.fillRect(0, 0, 32, 32);
            g.lineStyle(1, COLORS.floorLine, 1);
            g.strokeRect(0, 0, 32, 32);
            g.lineStyle(1, COLORS.floorAccent, 0.5);
            g.lineBetween(0, 16, 32, 16);
            g.lineBetween(16, 0, 16, 32);
        });
    }

    static makePlayer(scene) {
        // Generate 4 animation frames for the player (slight engine pulse)
        for (let f = 0; f < 4; f++) {
            const engineGlow = f % 2 === 0 ? 0xff9800 : 0xffb74d;
            const engineH    = f % 2 === 0 ? 4 : 5;
            this._make(scene, `player_f${f}`, 32, 32, (g) => {
                // Ship hull (triangle pointing up)
                g.fillStyle(COLORS.playerBody, 1);
                g.fillTriangle(16, 1, 1, 31, 31, 31);

                // Hull highlight
                g.fillStyle(0x5a82c0, 1);
                g.fillTriangle(16, 5, 6, 27, 26, 27);

                // Cockpit
                g.fillStyle(COLORS.playerCockpit, 1);
                g.fillCircle(16, 15, 5);
                g.fillStyle(0x80f0ff, 0.6);
                g.fillCircle(14, 13, 2);

                // Engine nozzles
                g.fillStyle(engineGlow, 1);
                g.fillRect(5, 27, 8, engineH);
                g.fillRect(19, 27, 8, engineH);

                // Engine inner glow
                g.fillStyle(0xffffff, 0.8);
                g.fillRect(7, 28, 4, engineH - 1);
                g.fillRect(21, 28, 4, engineH - 1);

                // Hull outline
                g.lineStyle(1, 0x7aadff, 0.7);
                g.strokeTriangle(16, 1, 1, 31, 31, 31);
            });
        }

        // Single static texture for physics body sizing
        this._make(scene, 'player', 32, 32, (g) => {
            g.fillStyle(COLORS.playerBody, 1);
            g.fillTriangle(16, 1, 1, 31, 31, 31);
            g.fillStyle(0x5a82c0, 1);
            g.fillTriangle(16, 5, 6, 27, 26, 27);
            g.fillStyle(COLORS.playerCockpit, 1);
            g.fillCircle(16, 15, 5);
            g.fillStyle(0x80f0ff, 0.6);
            g.fillCircle(14, 13, 2);
            g.fillStyle(COLORS.playerEngine, 1);
            g.fillRect(5, 27, 8, 4);
            g.fillRect(19, 27, 8, 4);
            g.fillStyle(0xffffff, 0.8);
            g.fillRect(7, 28, 4, 3);
            g.fillRect(21, 28, 4, 3);
            g.lineStyle(1, 0x7aadff, 0.7);
            g.strokeTriangle(16, 1, 1, 31, 31, 31);
        });
    }

    static makeBullet(scene) {
        this._make(scene, 'bullet', 6, 14, (g) => {
            // Outer glow
            g.fillStyle(0x004466, 0.7);
            g.fillRect(0, 0, 6, 14);
            // Body
            g.fillStyle(COLORS.bulletBody, 1);
            g.fillRect(1, 1, 4, 12);
            // Core
            g.fillStyle(COLORS.bulletCore, 1);
            g.fillRect(2, 3, 2, 8);
            // Tip
            g.fillStyle(0xffffff, 1);
            g.fillRect(2, 1, 2, 2);
        });
    }

    static makeEnemyBasic(scene) {
        // 4 frames: pulsing eye glow
        const eyeColors = [0xff0000, 0xff4444, 0xff0000, 0xcc0000];
        for (let f = 0; f < 4; f++) {
            this._make(scene, `enemy_basic_f${f}`, 28, 28, (g) => {
                // Body
                g.fillStyle(COLORS.enemyBasicBody, 1);
                g.fillRect(3, 3, 22, 22);
                // Face highlight
                g.fillStyle(COLORS.enemyBasicFace, 1);
                g.fillRect(5, 5, 18, 10);
                // Corner bolts
                g.fillStyle(0x8b0000, 1);
                g.fillRect(3, 3, 4, 4);
                g.fillRect(21, 3, 4, 4);
                g.fillRect(3, 21, 4, 4);
                g.fillRect(21, 21, 4, 4);
                // Eye socket
                g.fillStyle(COLORS.enemyBasicEye, 1);
                g.fillCircle(14, 14, 5);
                // Pupil
                g.fillStyle(eyeColors[f], 1);
                g.fillCircle(14, 14, 3);
                g.fillStyle(0xff8888, 0.8);
                g.fillCircle(13, 13, 1);
                // Outline
                g.lineStyle(2, 0xff4444, 0.9);
                g.strokeRect(3, 3, 22, 22);
            });
        }
        this._make(scene, 'enemy_basic', 28, 28, (g) => {
            g.fillStyle(COLORS.enemyBasicBody, 1);
            g.fillRect(3, 3, 22, 22);
            g.fillStyle(COLORS.enemyBasicFace, 1);
            g.fillRect(5, 5, 18, 10);
            g.fillStyle(0x8b0000, 1);
            g.fillRect(3, 3, 4, 4);
            g.fillRect(21, 3, 4, 4);
            g.fillRect(3, 21, 4, 4);
            g.fillRect(21, 21, 4, 4);
            g.fillStyle(COLORS.enemyBasicEye, 1);
            g.fillCircle(14, 14, 5);
            g.fillStyle(0xff0000, 1);
            g.fillCircle(14, 14, 3);
            g.lineStyle(2, 0xff4444, 0.9);
            g.strokeRect(3, 3, 22, 22);
        });
    }

    static makeEnemyFast(scene) {
        // 4 frames: rotating diamond (simulate rotation via different shapes)
        const innerColors = [0xff00ff, 0xee00ee, 0xff00ff, 0xdd00ff];
        for (let f = 0; f < 4; f++) {
            const offset = f * 1;
            this._make(scene, `enemy_fast_f${f}`, 22, 22, (g) => {
                // Diamond (rotated square)
                g.fillStyle(COLORS.enemyFastA, 1);
                g.fillTriangle(11, 1+offset, 1, 11, 11, 21-offset);   // left
                g.fillTriangle(11, 1+offset, 21, 11, 11, 21-offset);  // right
                // Inner highlight
                g.fillStyle(COLORS.enemyFastB, 1);
                g.fillTriangle(11, 5+offset, 5, 11, 11, 17-offset);
                g.fillTriangle(11, 5+offset, 17, 11, 11, 17-offset);
                // Core
                g.fillStyle(innerColors[f], 1);
                g.fillCircle(11, 11, 3);
                g.fillStyle(0xffffff, 0.9);
                g.fillCircle(10, 10, 1);
            });
        }
        this._make(scene, 'enemy_fast', 22, 22, (g) => {
            g.fillStyle(COLORS.enemyFastA, 1);
            g.fillTriangle(11, 1, 1, 11, 11, 21);
            g.fillTriangle(11, 1, 21, 11, 11, 21);
            g.fillStyle(COLORS.enemyFastB, 1);
            g.fillTriangle(11, 5, 5, 11, 11, 17);
            g.fillTriangle(11, 5, 17, 11, 11, 17);
            g.fillStyle(COLORS.enemyFastCore, 1);
            g.fillCircle(11, 11, 3);
            g.fillStyle(0xffffff, 0.9);
            g.fillCircle(10, 10, 1);
        });
    }

    static makeEnemyTank(scene) {
        // 2 frames: barrel idle / barrel extended
        for (let f = 0; f < 2; f++) {
            const barrelLen = f === 0 ? 12 : 10;
            this._make(scene, `enemy_tank_f${f}`, 42, 42, (g) => {
                // Hex body (approximated with rects + triangles)
                g.fillStyle(COLORS.enemyTankBody, 1);
                g.fillRect(10, 4, 22, 34);
                g.fillTriangle(10, 4, 21, 1, 32, 4);
                g.fillTriangle(10, 38, 21, 41, 32, 38);
                g.fillTriangle(4, 14, 10, 4, 10, 24);
                g.fillTriangle(4, 28, 10, 18, 10, 38);
                g.fillTriangle(38, 14, 32, 4, 32, 24);
                g.fillTriangle(38, 28, 32, 18, 32, 38);
                // Armor plates
                g.fillStyle(0x2d6b44, 1);
                g.fillRect(12, 6, 18, 30);
                // Turret base
                g.fillStyle(COLORS.enemyTankTurret, 1);
                g.fillCircle(21, 21, 9);
                // Barrel
                g.fillStyle(COLORS.enemyTankBarrel, 1);
                g.fillRect(19, 5, 4, barrelLen);
                // Rivets
                g.fillStyle(0x55ff99, 0.7);
                g.fillCircle(14, 10, 2);
                g.fillCircle(28, 10, 2);
                g.fillCircle(14, 32, 2);
                g.fillCircle(28, 32, 2);
                // Outline
                g.lineStyle(2, 0x55ff55, 0.7);
                g.strokeCircle(21, 21, 17);
            });
        }
        this._make(scene, 'enemy_tank', 42, 42, (g) => {
            g.fillStyle(COLORS.enemyTankBody, 1);
            g.fillRect(10, 4, 22, 34);
            g.fillTriangle(10, 4, 21, 1, 32, 4);
            g.fillTriangle(10, 38, 21, 41, 32, 38);
            g.fillTriangle(4, 14, 10, 4, 10, 24);
            g.fillTriangle(4, 28, 10, 18, 10, 38);
            g.fillTriangle(38, 14, 32, 4, 32, 24);
            g.fillTriangle(38, 28, 32, 18, 32, 38);
            g.fillStyle(0x2d6b44, 1);
            g.fillRect(12, 6, 18, 30);
            g.fillStyle(COLORS.enemyTankTurret, 1);
            g.fillCircle(21, 21, 9);
            g.fillStyle(COLORS.enemyTankBarrel, 1);
            g.fillRect(19, 5, 4, 12);
            g.fillStyle(0x55ff99, 0.7);
            g.fillCircle(14, 10, 2);
            g.fillCircle(28, 10, 2);
            g.fillCircle(14, 32, 2);
            g.fillCircle(28, 32, 2);
            g.lineStyle(2, 0x55ff55, 0.7);
            g.strokeCircle(21, 21, 17);
        });
    }

    // 1x1 white pixel for particles
    static makePixel(scene) {
        this._make(scene, 'pixel', 4, 4, (g) => {
            g.fillStyle(0xffffff, 1);
            g.fillRect(0, 0, 4, 4);
        });
    }

    // Health bar background + fill textures
    static makeHealthBar(scene) {
        this._make(scene, 'hpbar_bg', 204, 18, (g) => {
            g.fillStyle(0x000000, 0.8);
            g.fillRect(0, 0, 204, 18);
            g.lineStyle(2, 0x004466, 1);
            g.strokeRect(0, 0, 204, 18);
        });
        this._make(scene, 'hpbar_fill', 200, 14, (g) => {
            g.fillStyle(0x00e5ff, 1);
            g.fillRect(0, 0, 200, 14);
            g.fillStyle(0x80f5ff, 0.5);
            g.fillRect(0, 0, 200, 4);
        });
    }
}
