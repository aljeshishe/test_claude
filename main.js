import { BootScene }          from './scenes/BootScene.js';
import { MenuScene }          from './scenes/MenuScene.js';
import { GameScene }          from './scenes/GameScene.js';
import { HUDScene }           from './scenes/HUDScene.js';
import { LevelCompleteScene } from './scenes/LevelCompleteScene.js';
import { GameOverScene }      from './scenes/GameOverScene.js';
import { GameState }          from './systems/GameState.js';
import { GAME_WIDTH, GAME_HEIGHT } from './systems/Constants.js';

const config = {
    type: Phaser.AUTO,
    width:  GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#0d1117',
    parent: document.body,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { x: 0, y: 0 },
            debug:   false
        }
    },
    scene: [
        BootScene,
        MenuScene,
        GameScene,
        HUDScene,
        LevelCompleteScene,
        GameOverScene
    ]
};

const game = new Phaser.Game(config);
game.registry.set('gameState', GameState);
GameState.loadHighScore();
