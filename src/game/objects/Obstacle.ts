import { Physics, Scene } from 'phaser';
import { GAME_WIDTH } from '../constants';

const OBSTACLE_HEIGHT = 920;
const OBSTACLE_SPEED = -200;
const GAP_SIZE = 260;

export class Obstacle {
    private top: Physics.Arcade.Image;
    private bottom: Physics.Arcade.Image;

    constructor(scene: Scene, group: Physics.Arcade.Group, gapY: number) {
        const halfGap = GAP_SIZE / 2;
        const halfH = OBSTACLE_HEIGHT / 2;
        const spawnX = GAME_WIDTH + 30;

        this.top = scene.physics.add.image(spawnX, gapY - halfGap - halfH, 'obstacle');
        this.top.setFlipY(true);
        group.add(this.top);
        const topBody = this.top.body as Physics.Arcade.Body;
        topBody.setAllowGravity(false);
        topBody.setVelocityX(OBSTACLE_SPEED);

        this.bottom = scene.physics.add.image(spawnX, gapY + halfGap + halfH, 'obstacle');
        group.add(this.bottom);
        const botBody = this.bottom.body as Physics.Arcade.Body;
        botBody.setAllowGravity(false);
        botBody.setVelocityX(OBSTACLE_SPEED);
    }

    isOffScreen(): boolean {
        return this.top.active && this.top.x < -120;
    }

    destroy() {
        this.top.destroy();
        this.bottom.destroy();
    }
}
