import { Scene, GameObjects } from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants';
import { ScoreManager } from '../utils/ScoreManager';

export class MainMenu extends Scene {
    private tapText: GameObjects.Text;
    private bgStars: GameObjects.TileSprite;
    private bgClouds: GameObjects.TileSprite;
    private bgCliffs: GameObjects.TileSprite;
    private bgOcean: GameObjects.TileSprite;

    constructor() {
        super('MainMenu');
    }

    create() {
        this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'sky');
        this.bgStars  = this.add.tileSprite(0, 0, GAME_WIDTH, 200, 'stars').setOrigin(0, 0);
        this.bgClouds = this.add.tileSprite(0, 60, GAME_WIDTH, 100, 'clouds').setOrigin(0, 0);
        this.bgCliffs = this.add.tileSprite(0, GAME_HEIGHT - 260, GAME_WIDTH, 260, 'cliffs').setOrigin(0, 0);
        this.bgOcean  = this.add.tileSprite(0, GAME_HEIGHT - 160, GAME_WIDTH, 160, 'ocean').setOrigin(0, 0);

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.2, 'FLAPPY', {
            fontFamily: 'Arial Black',
            fontSize: 62,
            color: '#FFD700',
            stroke: '#5C3317',
            strokeThickness: 7,
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.3, 'SHIP', {
            fontFamily: 'Arial Black',
            fontSize: 78,
            color: '#FFD700',
            stroke: '#5C3317',
            strokeThickness: 9,
        }).setOrigin(0.5);

        const shipPreview = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT * 0.5, 'ship')
            .setScale(2.5);

        this.tweens.add({
            targets: shipPreview,
            y: GAME_HEIGHT * 0.5 - 12,
            duration: 1200,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1,
        });

        this.tapText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.7, 'TAP TO SAIL!', {
            fontFamily: 'Arial Black',
            fontSize: 34,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 5,
        }).setOrigin(0.5);

        this.tweens.add({
            targets: this.tapText,
            alpha: 0.1,
            duration: 700,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1,
        });

        const highScore = ScoreManager.getHighScore();
        if (highScore > 0) {
            this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.82, `Best: ${highScore}`, {
                fontFamily: 'Arial Black',
                fontSize: 26,
                color: '#FFD700',
                stroke: '#000000',
                strokeThickness: 3,
            }).setOrigin(0.5);
        }

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.93, 'Tap or press SPACE', {
            fontSize: 18,
            color: '#8899aa',
        }).setOrigin(0.5);

        this.input.once('pointerdown', () => this.scene.start('Game'));
        this.input.keyboard?.once('keydown-SPACE', () => this.scene.start('Game'));
    }

    update() {
        this.bgStars.tilePositionX  += 0.1;
        this.bgClouds.tilePositionX += 0.18;
        this.bgCliffs.tilePositionX += 0.3;
        this.bgOcean.tilePositionX  += 0.6;
    }
}
