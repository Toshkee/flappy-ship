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
        // Sky — golden hour: deep amber up top fading to bright gold near horizon.
        // Painted as horizontal strips because Phaser's fillGradientStyle is ignored by fillRect.
        const skyGfx = this.add.graphics();
        const skyH = 844;
        const skyTop  = { r: 0xc2, g: 0x4a, b: 0x1f };  // deep amber
        const skyBot  = { r: 0xff, g: 0xd2, b: 0x4a };  // bright gold
        const stripH = 4;
        for (let y = 0; y < skyH; y += stripH) {
            const t = y / skyH;
            const r = Math.round(skyTop.r + (skyBot.r - skyTop.r) * t);
            const g = Math.round(skyTop.g + (skyBot.g - skyTop.g) * t);
            const b = Math.round(skyTop.b + (skyBot.b - skyTop.b) * t);
            skyGfx.fillStyle((r << 16) | (g << 8) | b, 1);
            skyGfx.fillRect(0, y, 390, stripH);
        }

        // Warm haze band near horizon
        skyGfx.fillStyle(0xffae3b, 0.35);
        skyGfx.fillRect(0, 500, 390, 344);

        // Setting sun — large soft glow
        skyGfx.fillStyle(0xffd870, 0.35);
        skyGfx.fillCircle(310, 150, 90);
        skyGfx.fillStyle(0xffe89a, 0.55);
        skyGfx.fillCircle(310, 150, 64);
        skyGfx.fillStyle(0xfff6c8, 0.85);
        skyGfx.fillCircle(310, 150, 44);
        skyGfx.fillStyle(0xffffff, 1);
        skyGfx.fillCircle(310, 150, 28);

        skyGfx.generateTexture('sky', 390, 844);
        skyGfx.destroy();

        // "Stars" layer — repurposed as distant seagulls (tiny V shapes)
        const birdsGfx = this.add.graphics();
        birdsGfx.lineStyle(1.5, 0x2a2a3a, 0.55);
        const birds: [number, number, number][] = [
            [40, 30, 6], [120, 55, 5], [200, 22, 7], [275, 68, 5],
            [340, 40, 6], [80, 110, 5], [170, 130, 6], [250, 100, 5],
            [310, 150, 7], [55, 165, 5], [220, 175, 6], [360, 120, 5],
        ];
        for (const [x, y, s] of birds) {
            birdsGfx.beginPath();
            birdsGfx.moveTo(x - s, y);
            birdsGfx.lineTo(x, y - s * 0.5);
            birdsGfx.lineTo(x + s, y);
            birdsGfx.strokePath();
        }
        birdsGfx.generateTexture('stars', 390, 200);
        birdsGfx.destroy();

        // Cliffs — golden-hour island silhouettes
        const cliffsGfx = this.add.graphics();

        // Distant island silhouette (back layer)
        cliffsGfx.fillStyle(0x2a1a2e, 1);
        cliffsGfx.beginPath();
        cliffsGfx.moveTo(0, 260);
        cliffsGfx.lineTo(0, 150);
        cliffsGfx.lineTo(40, 130);
        cliffsGfx.lineTo(90, 110);
        cliffsGfx.lineTo(150, 95);
        cliffsGfx.lineTo(210, 105);
        cliffsGfx.lineTo(270, 120);
        cliffsGfx.lineTo(330, 100);
        cliffsGfx.lineTo(390, 130);
        cliffsGfx.lineTo(390, 260);
        cliffsGfx.closePath();
        cliffsGfx.fillPath();

        // Sandy beach strip (warmed by sunset)
        cliffsGfx.fillStyle(0xd9924a, 1);
        cliffsGfx.beginPath();
        cliffsGfx.moveTo(0, 260);
        cliffsGfx.lineTo(0, 200);
        cliffsGfx.lineTo(60, 195);
        cliffsGfx.lineTo(130, 205);
        cliffsGfx.lineTo(200, 198);
        cliffsGfx.lineTo(280, 207);
        cliffsGfx.lineTo(350, 200);
        cliffsGfx.lineTo(390, 205);
        cliffsGfx.lineTo(390, 260);
        cliffsGfx.closePath();
        cliffsGfx.fillPath();

        // Palm trees — trunks then fronds
        const palms: [number, number][] = [
            [55, 200], [125, 205], [195, 198], [265, 207], [335, 200],
        ];
        for (const [px, py] of palms) {
            // Trunk — dark silhouette
            cliffsGfx.fillStyle(0x1a0e1c, 1);
            cliffsGfx.fillRect(px - 2, py - 50, 4, 50);
            cliffsGfx.fillRect(px - 3, py - 30, 6, 4);
            cliffsGfx.fillRect(px - 3, py - 15, 6, 4);

            // Fronds — dark silhouette against the golden sky
            cliffsGfx.fillStyle(0x1a0e1c, 1);
            const top = py - 52;
            cliffsGfx.fillTriangle(px, top, px - 22, top - 4, px - 18, top + 8);
            cliffsGfx.fillTriangle(px, top, px + 22, top - 4, px + 18, top + 8);
            cliffsGfx.fillTriangle(px, top, px - 14, top - 16, px - 4, top - 6);
            cliffsGfx.fillTriangle(px, top, px + 14, top - 16, px + 4, top - 6);

            // Coconuts
            cliffsGfx.fillCircle(px - 3, top + 3, 2);
            cliffsGfx.fillCircle(px + 3, top + 3, 2);
        }

        cliffsGfx.generateTexture('cliffs', 390, 260);
        cliffsGfx.destroy();

        // Ocean — golden water reflecting the sunset (strip-based gradient)
        const oceanGfx = this.add.graphics();
        const oceanH = 160;
        const ocTop = { r: 0xc4, g: 0x6a, b: 0x2a };  // burnt gold
        const ocBot = { r: 0x4a, g: 0x1f, b: 0x3a };  // deep dusk purple
        for (let y = 0; y < oceanH; y += 2) {
            const t = y / oceanH;
            const r = Math.round(ocTop.r + (ocBot.r - ocTop.r) * t);
            const g = Math.round(ocTop.g + (ocBot.g - ocTop.g) * t);
            const b = Math.round(ocTop.b + (ocBot.b - ocTop.b) * t);
            oceanGfx.fillStyle((r << 16) | (g << 8) | b, 1);
            oceanGfx.fillRect(0, y, 390, 2);
        }

        // Foam/wave lines — gold shimmer
        oceanGfx.lineStyle(1.5, 0xffe89a, 0.55);
        for (let i = 0; i < 4; i++) {
            const baseY = 25 + i * 38;
            oceanGfx.beginPath();
            for (let x = 0; x <= 390; x += 24) {
                const y = baseY + Math.sin(x * 0.025) * 5;
                if (x === 0) {
                    oceanGfx.moveTo(x, y);
                } else {
                    oceanGfx.lineTo(x, y);
                }
            }
            oceanGfx.strokePath();
        }

        // Sun glint reflection column under the sun (centered around x=310)
        oceanGfx.fillStyle(0xfff2c2, 0.55);
        oceanGfx.fillEllipse(310, 20, 80, 5);
        oceanGfx.fillEllipse(310, 50, 64, 4);
        oceanGfx.fillEllipse(310, 85, 50, 4);
        oceanGfx.fillEllipse(310, 120, 38, 4);

        oceanGfx.generateTexture('ocean', 390, 160);
        oceanGfx.destroy();

        // Clouds — warm gold-tinged clouds catching the sunset
        const cloudsGfx = this.add.graphics();
        cloudsGfx.fillStyle(0xffc878, 0.9);
        const cloudPuffs: [number, number, number][] = [
            // Cloud 1
            [30, 40, 18], [50, 32, 22], [72, 36, 18], [92, 42, 16],
            // Cloud 2
            [150, 28, 16], [172, 22, 20], [196, 28, 18], [216, 34, 14],
            // Cloud 3
            [270, 48, 20], [296, 40, 24], [322, 44, 20], [346, 50, 16],
        ];
        for (const [x, y, r] of cloudPuffs) {
            cloudsGfx.fillCircle(x, y, r);
        }
        // Shadowed underside (purple-ish dusk tone)
        cloudsGfx.fillStyle(0x6b3a52, 0.6);
        for (const [x, y, r] of cloudPuffs) {
            cloudsGfx.fillCircle(x, y + r * 0.4, r * 0.7);
        }
        // Bright sunlit tops
        cloudsGfx.fillStyle(0xfff2c2, 1);
        for (const [x, y, r] of cloudPuffs) {
            cloudsGfx.fillCircle(x, y - r * 0.2, r * 0.75);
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
