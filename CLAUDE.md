# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the Game

ES modules require an HTTP server (cannot open `index.html` directly via `file://`):

```bash
python3 -m http.server 8080
# Then open: http://localhost:8080
```

Alternatives: `npx serve .` or `npx http-server .`

No build step, no dependencies to install. Phaser 3.60.0 loads from CDN.

## Architecture Overview

**SECTOR BREACH** is a top-down shooter built with Phaser 3 (Arcade Physics, 960×640). All sprites are generated programmatically at boot — there are no image asset files.

### Scene Flow

```
BootScene → MenuScene → GameScene ──────────────────────┐
                            │ (launches in parallel)     │ restart
                            ├─► HUDScene (always on top) │
                            │                            │
                            ├─► LevelCompleteScene ──────┘ (next level)
                            └─► GameOverScene ───────────┘ (retry)
```

Scenes communicate exclusively via `this.game.events` (global emitter). HUDScene never touches GameScene directly — it only listens to events (`healthUpdate`, `scoreUpdate`, `waveUpdate`, `levelUpdate`).

### Systems

- **`systems/Constants.js`** — Single source of truth for all numeric constants, colors, and `ENEMY_CONFIGS` (hp, speed, damage, scoreValue, textureKey per enemy type).
- **`systems/GameState.js`** — Plain singleton object. Tracks score, highScore (localStorage key: `sector_breach_hs`), level, wave, lives. Score multiplier is `1 + (wave - 1) * 0.25`.
- **`systems/TextureFactory.js`** — Called once in `BootScene.create()`. Generates all textures using `scene.make.graphics({add:false})` → `generateTexture(key, w, h)` → `destroy()`. Generates 4 animation frames per entity type (e.g., `player_f0`–`player_f3`).
- **`systems/LevelConfig.js`** — Array of 5 level objects. Each level has a `waves[]` array; each wave has `spawns[]` of `{ type, edge, delay, count, interval }`.
- **`systems/SpawnManager.js`** — Creates one `scene.time.delayedCall` per enemy spawn in a wave. Stores all timers in `this.timers[]`. `clearTimers()` must be called on wave transition.

### Entities

- **`entities/Enemy.js`** — Base class. `spawn(x, y)` resets all state (kills tweens, re-enables body, resets HP). `die()` sets `body.enable = false` and calls `scene.onEnemyDied()`. Subclasses set `this.animationKey` in their constructor.
- **`entities/EnemyBasic/Fast/Tank.js`** — Override `update(delta, playerX, playerY)` for AI. Tank has a state machine: `idle → charging → recovering`.
- **`entities/Player.js`** — Circular hitbox (radius 9). `invincMs` counts down post-hit invincibility (800ms flicker). Auto-fires on held left mouse button.
- **`entities/Bullet.js`** — Pooled via `bulletGroup.get()`. Deactivates itself in `preUpdate` when outside world bounds.

### GameScene Details

**Play area** starts at `y = HUD_HEIGHT (48px)`. Physics world bounds are set to `(0, 48, 960, 592)`.

**Enemy pooling**: `_spawnEnemy(type, x, y)` searches for inactive enemies in the type's group first; creates a new instance only if none are available, then calls `grp.add()`.

**Wave completion check** runs every frame in `update()` but only when `!waveComplete && !waveTransitioning`. It requires:
1. All `spawnManager.timers` have `getProgress() >= 1`
2. No active enemies in any group

`waveTransitioning` is initialized to `true` in `create()` to prevent a false-positive completion before the first wave starts.

**Overlap callbacks** are registered per-group (not on a combined group):
```js
Object.values(this.enemyGroups).forEach(grp => {
    this.physics.add.overlap(bulletGroup, grp, _onBulletHitEnemy, null, this);
    this.physics.add.overlap(player,      grp, _onPlayerHitEnemy, null, this);
});
```

### Adding Content

**New enemy type**: Add config to `ENEMY_CONFIGS` in `Constants.js`, generate textures in `TextureFactory`, add animation in `BootScene`, create class extending `Enemy`, add case to `GameScene._spawnEnemy()`.

**New level**: Append to the `LEVELS` array in `LevelConfig.js`. The game automatically handles up to N levels; after the last level, it falls back to the menu via `GameScene._showVictory()`.

**New texture**: Use the `TextureFactory._make(scene, key, w, h, drawFn)` pattern. Call it from `TextureFactory.generateAll()`.
