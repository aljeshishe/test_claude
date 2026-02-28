// Game dimensions
export const GAME_WIDTH  = 960;
export const GAME_HEIGHT = 640;

// Player
export const PLAYER_SPEED     = 220;
export const PLAYER_HP        = 100;
export const PLAYER_FIRE_RATE = 180;   // ms between shots
export const BULLET_SPEED     = 680;
export const BULLET_DAMAGE    = 10;
export const INVINCIBLE_MS    = 800;

// Enemy configs
export const ENEMY_CONFIGS = {
    basic: {
        textureKey:  'enemy_basic',
        hp:          30,
        speed:       90,
        damage:      15,
        scoreValue:  100,
        type:        'basic',
        scale:       1.0
    },
    fast: {
        textureKey:  'enemy_fast',
        hp:          12,
        speed:       185,
        damage:      10,
        scoreValue:  150,
        type:        'fast',
        scale:       1.0
    },
    tank: {
        textureKey:  'enemy_tank',
        hp:          120,
        speed:       45,
        damage:      35,
        scoreValue:  300,
        type:        'tank',
        scale:       1.0
    }
};

// Colors
export const COLORS = {
    playerBody:    0x4a6fa5,
    playerCockpit: 0x00e5ff,
    playerEngine:  0xff9800,

    bulletBody:    0x00e5ff,
    bulletCore:    0xffffff,

    enemyBasicBody: 0xc0392b,
    enemyBasicFace: 0xff6b6b,
    enemyBasicEye:  0x1a1a2e,
    enemyBasicPupil:0xff0000,

    enemyFastA:    0x8e44ad,
    enemyFastB:    0xb56fcf,
    enemyFastCore: 0xff00ff,

    enemyTankBody:   0x1a472a,
    enemyTankTurret: 0x27ae60,
    enemyTankBarrel: 0x2ecc71,

    floorBg:       0x0d1117,
    floorLine:     0x1c2128,
    floorAccent:   0x161b22,

    hudBg:         0x000000,
    hudHpFill:     0x00e5ff,
    hudHpEmpty:    0x1a2a3a,
    hudText:       '#00e5ff',
    hudTextAlt:    '#ffffff',

    explosionBasic: [0xff4444, 0xff8800, 0xffaa00],
    explosionFast:  [0xcc00cc, 0xff00ff, 0xaa00ff],
    explosionTank:  [0x00ff88, 0xffff00, 0x00cc66],
};

// HUD layout
export const HUD_HEIGHT = 48;
export const HUD_HP_W   = 200;
export const HUD_HP_H   = 14;
