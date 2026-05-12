import { Scene } from 'phaser';

export class Preloader extends Scene {
    constructor() {
        super('Preloader');
    }

    create() {
        this.generateBackground();
        this.generateShip();
        this.generateObstacle();
        this.generateCoin();
        this.generateParticle();
        this.scene.start('MainMenu');
    }

    private generateBackground() {
        // Sky — deep night gradient with moon
        const skyGfx = this.add.graphics();
        skyGfx.fillGradientStyle(0x07091f, 0x07091f, 0x0e1f4a, 0x0e1f4a, 1);
        skyGfx.fillRect(0, 0, 390, 844);

        // Moon
        skyGfx.fillStyle(0xfff5cc, 1);
        skyGfx.fillCircle(330, 60, 36);
        skyGfx.fillStyle(0x0e1f4a, 1);
        skyGfx.fillCircle(318, 48, 33);

        // Nebula tint (subtle)
        skyGfx.fillStyle(0x3a2f5f, 0.15);
        skyGfx.fillRect(0, 0, 390, 400);

        skyGfx.generateTexture('sky', 390, 844);
        skyGfx.destroy();

        // Stars — tiling layer of scattered stars
        const starsGfx = this.add.graphics();
        starsGfx.fillStyle(0xffffff, 0.9);
        // Generate ~40 stars at random positions within the 390×200 canvas
        const starPositions = [
            [28, 38], [82, 18], [148, 58], [198, 28], [242, 52],
            [178, 14], [58, 78], [118, 44], [260, 22], [48, 110],
            [160, 90], [210, 100], [280, 70], [350, 50], [90, 130],
            [15, 150], [370, 170], [120, 160], [310, 40], [50, 180],
            [200, 180], [330, 110], [270, 140], [140, 170], [380, 100],
            [32, 15], [180, 165], [220, 35], [100, 125], [340, 155],
            [60, 45], [250, 165], [170, 45], [300, 85], [70, 165],
            [220, 110], [130, 35], [290, 170], [40, 95], [360, 60],
        ];
        for (const [sx, sy] of starPositions) {
            starsGfx.fillRect(sx, sy, 1, 1);
        }
        // Add some larger stars (2×2)
        starsGfx.fillStyle(0xccddff, 0.6);
        starsGfx.fillRect(25, 55, 2, 2);
        starsGfx.fillRect(345, 85, 2, 2);
        starsGfx.fillRect(110, 140, 2, 2);
        starsGfx.fillRect(260, 30, 2, 2);

        starsGfx.generateTexture('stars', 390, 200);
        starsGfx.destroy();

        // Cliffs — jagged silhouette hills
        const cliffsGfx = this.add.graphics();
        cliffsGfx.fillStyle(0x0a1628, 1);
        cliffsGfx.beginPath();
        cliffsGfx.moveTo(0, 0);
        cliffsGfx.lineTo(0, 130);
        cliffsGfx.lineTo(35, 90);
        cliffsGfx.lineTo(70, 140);
        cliffsGfx.lineTo(110, 60);
        cliffsGfx.lineTo(160, 120);
        cliffsGfx.lineTo(210, 50);
        cliffsGfx.lineTo(260, 110);
        cliffsGfx.lineTo(310, 40);
        cliffsGfx.lineTo(350, 100);
        cliffsGfx.lineTo(390, 70);
        cliffsGfx.lineTo(390, 0);
        cliffsGfx.closePath();
        cliffsGfx.fillPath();

        // Lighter cliff layer on top
        cliffsGfx.fillStyle(0x111f38, 1);
        cliffsGfx.beginPath();
        cliffsGfx.moveTo(0, 50);
        cliffsGfx.lineTo(0, 180);
        cliffsGfx.lineTo(50, 140);
        cliffsGfx.lineTo(100, 170);
        cliffsGfx.lineTo(150, 100);
        cliffsGfx.lineTo(200, 150);
        cliffsGfx.lineTo(250, 80);
        cliffsGfx.lineTo(300, 160);
        cliffsGfx.lineTo(340, 120);
        cliffsGfx.lineTo(390, 140);
        cliffsGfx.lineTo(390, 260);
        cliffsGfx.lineTo(0, 260);
        cliffsGfx.closePath();
        cliffsGfx.fillPath();

        cliffsGfx.generateTexture('cliffs', 390, 260);
        cliffsGfx.destroy();

        // Ocean — deep teal with wave lines
        const oceanGfx = this.add.graphics();
        oceanGfx.fillStyle(0x04364f, 1);
        oceanGfx.fillRect(0, 0, 390, 160);

        // Foam/wave lines
        oceanGfx.lineStyle(1, 0xffffff, 0.3);
        for (let i = 0; i < 4; i++) {
            const baseY = 30 + i * 40;
            oceanGfx.beginPath();
            for (let x = 0; x <= 390; x += 30) {
                const y = baseY + Math.sin(x * 0.02) * 6;
                if (x === 0) {
                    oceanGfx.moveTo(x, y);
                } else {
                    oceanGfx.lineTo(x, y);
                }
            }
            oceanGfx.strokePath();
        }

        oceanGfx.generateTexture('ocean', 390, 160);
        oceanGfx.destroy();

        // Clouds — dark translucent wisps for mid-distance parallax layer
        const cloudsGfx = this.add.graphics();
        cloudsGfx.fillStyle(0x1a2a4f, 0.55);
        const cloudShapes: [number, number, number, number][] = [
            [10, 18, 100, 38], [90, 5, 78, 32], [148, 22, 108, 42],
            [238, 8, 88, 36], [308, 20, 82, 40], [0, 38, 48, 28],
            [360, 14, 30, 32],
        ];
        for (const [x, y, w, h] of cloudShapes) {
            cloudsGfx.fillRoundedRect(x, y, w, h, 16);
        }
        cloudsGfx.generateTexture('clouds', 390, 100);
        cloudsGfx.destroy();
    }

    private generateShip() {
        const gfx = this.add.graphics();

        // Mast
        gfx.fillStyle(0x4a2c10);
        gfx.fillRect(27, 2, 4, 32);

        // Left sail
        gfx.fillStyle(0xf5f0e0);
        gfx.fillTriangle(29, 4, 8, 30, 29, 30);

        // Right sail
        gfx.fillStyle(0xe8e0cc);
        gfx.fillTriangle(31, 10, 31, 30, 48, 30);

        // Sail rope
        gfx.lineStyle(1, 0xaaaaaa, 0.8);
        gfx.beginPath();
        gfx.moveTo(29, 4);
        gfx.lineTo(8, 30);
        gfx.strokePath();

        // Hull
        gfx.fillStyle(0x7b4a1e);
        gfx.fillRect(4, 32, 52, 11);

        // Keel
        gfx.fillStyle(0x5c3317);
        gfx.fillRect(12, 42, 38, 6);

        // Cabin
        gfx.fillStyle(0x6b3d16);
        gfx.fillRect(22, 22, 16, 12);

        // Portholes
        gfx.fillStyle(0x1a0e00);
        gfx.fillCircle(14, 37, 3);
        gfx.fillCircle(30, 37, 3);
        gfx.fillCircle(46, 37, 3);

        // Pirate flag
        gfx.fillStyle(0x111111);
        gfx.fillRect(31, 2, 13, 9);
        gfx.fillStyle(0xffffff);
        gfx.fillCircle(37, 6, 2);

        gfx.generateTexture('ship', 60, 50);
        gfx.destroy();
    }

    private generateObstacle() {
        const gfx = this.add.graphics();
        const tw = 96;
        const sh = 920;  // tall enough to fill screen from any gap position
        const sw = 72;
        const sx = (tw - sw) / 2;  // = 12
        const capH = 34;

        // Shaft — left shadow band
        gfx.fillStyle(0x1a5412);
        gfx.fillRect(sx, capH, 12, sh - capH);
        // Shaft — main body
        gfx.fillStyle(0x2f7a1f);
        gfx.fillRect(sx + 12, capH, sw - 24, sh - capH);
        // Shaft — right highlight band
        gfx.fillStyle(0x5cc94d);
        gfx.fillRect(sx + sw - 12, capH, 12, sh - capH);

        // Cap — main (full texture width for overhang)
        gfx.fillStyle(0x3a9424);
        gfx.fillRect(0, 0, tw, capH);
        // Cap — top highlight strip
        gfx.fillStyle(0x7de85d);
        gfx.fillRect(0, 0, tw, 5);
        // Cap — bottom shadow strip
        gfx.fillStyle(0x1a5412);
        gfx.fillRect(0, capH - 5, tw, 5);

        gfx.generateTexture('obstacle', tw, sh);
        gfx.destroy();
    }

    private generateCoin() {
        const gfx = this.add.graphics();

        gfx.fillStyle(0xffd700);
        gfx.fillCircle(15, 15, 14);
        gfx.fillStyle(0xdaa520);
        gfx.fillCircle(15, 15, 10);
        gfx.fillStyle(0xffd700);
        gfx.fillRect(12, 7, 6, 16);
        gfx.fillRect(9, 9, 12, 4);
        gfx.fillRect(9, 17, 12, 4);

        gfx.generateTexture('coin', 30, 30);
        gfx.destroy();
    }

    private generateParticle() {
        const gfx = this.add.graphics();
        gfx.fillStyle(0xffd700);
        gfx.fillCircle(4, 4, 4);
        gfx.generateTexture('particle', 8, 8);
        gfx.destroy();
    }
}
