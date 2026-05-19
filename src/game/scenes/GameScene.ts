import { Scene, GameObjects, Physics, Time, Math as PhaserMath } from 'phaser';
type ParticleEmitter = GameObjects.Particles.ParticleEmitter;
import { GAME_WIDTH, GAME_HEIGHT } from '../constants';
import { Ship } from '../objects/Ship';
import { Obstacle } from '../objects/Obstacle';
import { ScoreManager } from '../utils/ScoreManager';

export class GameScene extends Scene {
    private ship: Ship;
    private obstacleGroup: Physics.Arcade.Group;
    private obstacleList: Obstacle[];
    private score: number;
    private scoreText: GameObjects.Text;
    private obstacleTimer: Time.TimerEvent;
    private gameOver: boolean;
    private started: boolean;
    private readyText: GameObjects.Text;
    private idleStartTime: number;
    private bgStars: GameObjects.TileSprite;
    private bgClouds: GameObjects.TileSprite;
    private bgCliffs: GameObjects.TileSprite;
    private bgOcean: GameObjects.TileSprite;
    private exhaustEmitter: ParticleEmitter;
    private lastGapY: number | null;

    constructor() {
        super('Game');
    }

    create() {
        this.score = 0;
        this.gameOver = false;
        this.started = false;
        this.obstacleList = [];
        this.lastGapY = null;
        this.idleStartTime = this.time.now;

        // Parallax background layers — back to front
        this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'sky');
        this.bgStars  = this.add.tileSprite(0, 0, GAME_WIDTH, 200, 'stars').setOrigin(0, 0);
        this.bgClouds = this.add.tileSprite(0, 60, GAME_WIDTH, 100, 'clouds').setOrigin(0, 0);
        this.bgCliffs = this.add.tileSprite(0, GAME_HEIGHT - 260, GAME_WIDTH, 260, 'cliffs').setOrigin(0, 0);
        this.bgOcean  = this.add.tileSprite(0, GAME_HEIGHT - 160, GAME_WIDTH, 160, 'ocean').setOrigin(0, 0);

        this.obstacleGroup = this.physics.add.group();

        this.ship = new Ship(this, 100, GAME_HEIGHT / 2);

        // Ship floats until first tap — gravity off, position bobbed manually in update()
        (this.ship.sprite.body as Physics.Arcade.Body).setAllowGravity(false);

        this.exhaustEmitter = this.add.particles(
            this.ship.sprite.x - 22,
            this.ship.sprite.y + 10,
            'particle',
            {
                tint: [0xff4400, 0xff7700, 0xffaa00],
                speed: { min: 40, max: 90 },
                angle: { min: 150, max: 210 },
                lifespan: 480,
                scale: { start: 0.7, end: 0 },
                alpha: { start: 0.9, end: 0 },
                frequency: 30,
                quantity: 2,
                emitting: false,
            },
        );

        this.scoreText = this.add.text(20, 20, '0', {
            fontFamily: 'Arial Black',
            fontSize: 52,
            color: '#FFD700',
            stroke: '#000000',
            strokeThickness: 5,
        });

        this.readyText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.38, 'TAP TO FLY!', {
            fontFamily: 'Arial Black',
            fontSize: 36,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 5,
        }).setOrigin(0.5);

        this.physics.add.overlap(
            this.ship.sprite,
            this.obstacleGroup,
            () => this.handleCollision(),
        );

        this.input.on('pointerdown', this.handleTap, this);
        this.input.keyboard?.on('keydown-SPACE', this.handleTap, this);
    }

    private handleTap() {
        if (this.gameOver) return;

        if (!this.started) {
            this.started = true;
            this.readyText.destroy();

            const body = this.ship.sprite.body as Physics.Arcade.Body;
            body.setAllowGravity(true);
            body.setVelocityY(0);
            this.ship.sprite.y = GAME_HEIGHT / 2;

            this.exhaustEmitter.emitting = true;

            this.obstacleTimer = this.time.addEvent({
                delay: 1300,
                callback: this.spawnObstacle,
                callbackScope: this,
                loop: true,
                startAt: 600,
            });
        }

        // Flap wind burst — one-shot particle puff below the hull
        this.add.particles(this.ship.sprite.x + 5, this.ship.sprite.y + 18, 'particle', {
            speed: { min: 50, max: 120 },
            angle: { min: 100, max: 160 },
            lifespan: 280,
            scale: { start: 0.45, end: 0 },
            quantity: 6,
            duration: 60,
        });

        this.ship.flap();
    }

    private spawnObstacle() {
        if (this.gameOver) return;

        // Wider playable range so gaps vary in height, not clustered around mid-screen.
        // Bounds derived from GAP_SIZE=165, top-of-screen safety, and ocean at y=684.
        const MIN_GAP_Y = 170;
        const MAX_GAP_Y = 580;
        // Per-spawn jump cap keeps consecutive gaps reachable for the ship.
        const MAX_DELTA = 220;

        let gapY: number;
        if (this.lastGapY === null) {
            gapY = PhaserMath.Between(MIN_GAP_Y, MAX_GAP_Y);
        } else {
            const lo = Math.max(MIN_GAP_Y, this.lastGapY - MAX_DELTA);
            const hi = Math.min(MAX_GAP_Y, this.lastGapY + MAX_DELTA);
            gapY = PhaserMath.Between(lo, hi);
        }
        this.lastGapY = gapY;

        const obstacle = new Obstacle(this, this.obstacleGroup, gapY);
        this.obstacleList.push(obstacle);

        // ~1230ms for obstacle to travel from spawn (x=420) to ship (x=100) at 260px/s
        this.time.delayedCall(1230, () => {
            if (!this.gameOver) {
                this.score++;
                this.scoreText.setText(String(this.score));
            }
        });
    }

    private handleCollision() {
        if (this.gameOver) return;
        this.gameOver = true;

        this.obstacleTimer?.destroy();
        this.exhaustEmitter.emitting = false;
        this.ship.die();

        this.time.delayedCall(650, () => {
            ScoreManager.saveHighScore(this.score);
            this.scene.start('GameOver', { score: this.score });
        });
    }

    update() {
        if (this.gameOver) return;

        if (!this.started) {
            // Idle bob — manual sine wave instead of a tween, so killing it is just flipping `started`
            const elapsed = (this.time.now - this.idleStartTime) / 1000;
            this.ship.sprite.y = GAME_HEIGHT / 2 + Math.sin(elapsed * 2.5) * 10;
            this.readyText.alpha = 0.55 + 0.45 * Math.sin(elapsed * 5);
            return;
        }

        // Parallax scrolling — each layer moves at a different speed
        this.bgStars.tilePositionX  += 0.2;
        this.bgClouds.tilePositionX += 0.35;
        this.bgCliffs.tilePositionX += 0.6;
        this.bgOcean.tilePositionX  += 1.2;

        this.ship.update();

        this.exhaustEmitter.setPosition(
            this.ship.sprite.x - 22,
            this.ship.sprite.y + 10,
        );

        this.obstacleList = this.obstacleList.filter((obs) => {
            if (obs.isOffScreen()) {
                obs.destroy();
                return false;
            }
            return true;
        });

        if (this.ship.sprite.y > GAME_HEIGHT - 160 || this.ship.sprite.y < -40) {
            this.handleCollision();
        }
    }
}
