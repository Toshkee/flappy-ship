import { Physics, Scene, Math as PhaserMath } from 'phaser';

export class Ship {
    readonly sprite: Physics.Arcade.Image;
    private scene: Scene;
    private dead: boolean = false;

    constructor(scene: Scene, x: number, y: number) {
        this.scene = scene;
        this.sprite = scene.physics.add.image(x, y, 'ship');
        this.sprite.setCollideWorldBounds(false);

        const body = this.sprite.body as Physics.Arcade.Body;
        body.setMaxVelocityY(600);
    }

    flap() {
        if (this.dead) return;
        (this.sprite.body as Physics.Arcade.Body).setVelocityY(-420);
    }

    die() {
        this.dead = true;
        const body = this.sprite.body as Physics.Arcade.Body;
        body.setVelocity(0, 0);
        body.setAllowGravity(false);
        this.scene.tweens.add({
            targets: this.sprite,
            alpha: 0,
            angle: 180,
            y: this.sprite.y + 80,
            duration: 600,
            ease: 'Power2',
        });
    }

    update() {
        if (this.dead) return;
        const body = this.sprite.body as Physics.Arcade.Body;
        this.sprite.angle = PhaserMath.Clamp(body.velocity.y * 0.05, -30, 60);
    }
}
