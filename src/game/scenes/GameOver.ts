import { Scene } from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants';
import { ScoreManager } from '../utils/ScoreManager';

interface GameOverData {
    score: number;
}

export class GameOver extends Scene {
    private score: number;

    constructor() {
        super('GameOver');
    }

    init(data: GameOverData) {
        this.score = data.score;
    }

    create() {
        const highScore = ScoreManager.getHighScore();
        const isNewRecord = this.score > 0 && this.score >= highScore;

        // Dim overlay
        this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.62);

        // Panel
        this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT * 0.45, 310, 420, 0x0d1f35, 0.96)
            .setStrokeStyle(3, 0xffd700);

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.28, 'GAME OVER', {
            fontFamily: 'Arial Black',
            fontSize: 42,
            color: '#FF4444',
            stroke: '#000000',
            strokeThickness: 6,
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.37, `Score: ${this.score}`, {
            fontFamily: 'Arial Black',
            fontSize: 34,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.44, `Best: ${highScore}`, {
            fontFamily: 'Arial Black',
            fontSize: 28,
            color: '#FFD700',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5);

        if (isNewRecord) {
            const banner = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.51, 'NEW RECORD!', {
                fontFamily: 'Arial Black',
                fontSize: 26,
                color: '#FFD700',
                stroke: '#000000',
                strokeThickness: 3,
            }).setOrigin(0.5);

            this.tweens.add({
                targets: banner,
                scaleX: 1.15,
                scaleY: 1.15,
                duration: 400,
                ease: 'Sine.easeInOut',
                yoyo: true,
                repeat: -1,
            });
        }

        const playBtn = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.595, 'PLAY AGAIN', {
            fontFamily: 'Arial Black',
            fontSize: 34,
            color: '#ffffff',
            backgroundColor: '#5C3317',
            padding: { x: 22, y: 14 },
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        playBtn.on('pointerover', () => playBtn.setColor('#FFD700'));
        playBtn.on('pointerout', () => playBtn.setColor('#ffffff'));

        const menuBtn = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.675, 'MENU', {
            fontFamily: 'Arial Black',
            fontSize: 26,
            color: '#99aacc',
            stroke: '#000000',
            strokeThickness: 2,
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        menuBtn.on('pointerover', () => menuBtn.setColor('#ffffff'));
        menuBtn.on('pointerout', () => menuBtn.setColor('#99aacc'));

        // Use a flag so whichever handler fires first wins and the others skip.
        let transitioning = false;
        const goGame = () => { if (!transitioning) { transitioning = true; this.scene.start('Game'); } };
        const goMenu = () => { if (!transitioning) { transitioning = true; this.scene.start('MainMenu'); } };

        playBtn.on('pointerdown', goGame);
        menuBtn.on('pointerdown', goMenu);

        // After a short delay, make the whole scene tappable to restart —
        // this is the reliable fallback when text hit-areas miss on touch.
        this.time.delayedCall(800, () => {
            this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
                if (menuBtn.getBounds().contains(ptr.x, ptr.y)) {
                    goMenu();
                } else {
                    goGame();
                }
            });
            this.input.keyboard?.once('keydown-SPACE', goGame);
        });
    }
}
