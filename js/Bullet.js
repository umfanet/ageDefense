import { G } from './gamestate.js';

export default class Bullet extends Phaser.GameObjects.Text {
    constructor(scene) {
        super(scene, 0, 0, '🌰', { fontFamily: '"Segoe UI Emoji", "Apple Color Emoji", sans-serif', fontSize: '20px' });
        this.setOrigin(0.5);
        this.incX = 0;
        this.incY = 0;
        this.lifespan = 0;
        this.speed = Phaser.Math.GetSpeed(600, 1);
        this.damage = 50;
    }

    fire(x, y, angle, damage, attackStyle) {
        this.setActive(true).setVisible(true);
        this.setPosition(x, y);
        this.damage = damage;
        this.attackStyle = attackStyle;
        this.incX = Math.cos(angle);
        this.incY = Math.sin(angle);

        if (attackStyle === 'skill') {
            this.lifespan = 200; this.speed = Phaser.Math.GetSpeed(300, 1);
            this.setRotation(angle + Math.PI / 2); this.setScale(3.0);
        } else if (attackStyle === 'swing') {
            this.lifespan = 150; this.speed = Phaser.Math.GetSpeed(100, 1);
            this.setRotation(angle); this.setScale(2.0);
        } else if (attackStyle === 'stab') {
            this.lifespan = 150; this.speed = Phaser.Math.GetSpeed(50, 1);
            this.setRotation(angle + Math.PI / 2); this.setScale(1.5);
        } else if (attackStyle === 'throw_spear') {
            this.lifespan = 1000; this.speed = Phaser.Math.GetSpeed(800, 1);
            this.setRotation(angle + Math.PI / 2); this.setScale(1.2);
        } else {
            this.lifespan = 1000; this.speed = Phaser.Math.GetSpeed(600, 1);
            this.setRotation(angle + Math.PI / 2); this.setScale(1.0);
        }
    }

    update(time, delta) {
        if (G.gameOver) return;
        this.lifespan -= delta * G.gameSpeed;
        this.x += this.incX * (this.speed * delta * G.gameSpeed);
        this.y += this.incY * (this.speed * delta * G.gameSpeed);
        if (this.attackStyle === 'swing' || this.attackStyle === 'throw') {
            this.rotation += 0.5 * G.gameSpeed;
        }
        if (this.lifespan <= 0) {
            this.setActive(false).setVisible(false);
        }
    }
}
