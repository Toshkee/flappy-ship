import { AUTO, Game, Scale } from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from './constants';
import { Boot } from './scenes/Boot';
import { Preloader } from './scenes/Preloader';
import { MainMenu } from './scenes/MainMenu';
import { GameScene } from './scenes/GameScene';
import { GameOver } from './scenes/GameOver';

const StartGame = (parent: string) => {
    return new Game({
        type: AUTO,
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
        parent,
        backgroundColor: '#001133',
        physics: {
            default: 'arcade',
            arcade: {
                gravity: { x: 0, y: 1350 },
                debug: false,
            },
        },
        scale: {
            mode: Scale.FIT,
            autoCenter: Scale.CENTER_BOTH,
        },
        input: {
            activePointers: 3,
        },
        scene: [Boot, Preloader, MainMenu, GameScene, GameOver],
    });
};

export default StartGame;
