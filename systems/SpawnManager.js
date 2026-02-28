import { GAME_WIDTH, GAME_HEIGHT } from './Constants.js';

export class SpawnManager {
    constructor(scene, levelConfig, spawnCallback) {
        this.scene         = scene;
        this.levelConfig   = levelConfig;
        this.spawnCallback = spawnCallback; // fn(type, x, y)
        this.timers        = [];
        this.spawnsRemaining = 0;
        this.totalSpawned  = 0;
    }

    startWave(waveIndex) {
        this.clearTimers();
        this.spawnsRemaining = 0;
        this.totalSpawned    = 0;

        const wave = this.levelConfig.waves[waveIndex];
        if (!wave) return;

        // Count total enemies to spawn
        wave.spawns.forEach(s => {
            this.spawnsRemaining += (s.count || 1);
        });

        wave.spawns.forEach(spawnDef => {
            const count    = spawnDef.count    || 1;
            const interval = spawnDef.interval || 500;
            const edge     = spawnDef.edge     || 'any';
            const type     = spawnDef.type;

            if (count === 1) {
                const timer = this.scene.time.delayedCall(spawnDef.delay, () => {
                    const pos = this._edgePos(edge);
                    this.spawnCallback(type, pos.x, pos.y);
                    this.totalSpawned++;
                });
                this.timers.push(timer);
            } else {
                // First spawn after delay, then repeat every interval
                for (let i = 0; i < count; i++) {
                    const timer = this.scene.time.delayedCall(
                        spawnDef.delay + i * interval,
                        () => {
                            const pos = this._edgePos(edge);
                            this.spawnCallback(type, pos.x, pos.y);
                            this.totalSpawned++;
                        }
                    );
                    this.timers.push(timer);
                }
            }
        });
    }

    _edgePos(edge) {
        const M = 40; // margin off-screen
        const W = GAME_WIDTH;
        const H = GAME_HEIGHT;
        const r = () => Phaser.Math.Between;

        const edges = {
            top:    () => ({ x: r()(M, W - M), y: -M }),
            bottom: () => ({ x: r()(M, W - M), y: H + M }),
            left:   () => ({ x: -M, y: r()(M, H - M) }),
            right:  () => ({ x: W + M, y: r()(M, H - M) }),
        };

        if (edge === 'any') {
            const keys = Object.keys(edges);
            return edges[keys[Phaser.Math.Between(0, keys.length - 1)]]();
        }
        return edges[edge] ? edges[edge]() : edges.top();
    }

    get allSpawnsDispatched() {
        return this.timers.every(t => !t.getProgress || t.getProgress() >= 1);
    }

    clearTimers() {
        this.timers.forEach(t => {
            if (t && t.remove) t.remove(false);
        });
        this.timers = [];
    }

    destroy() {
        this.clearTimers();
    }
}
