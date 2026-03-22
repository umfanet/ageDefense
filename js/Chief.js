import { G, ENEMY_SPEED } from './gamestate.js';

export default class Chief extends Phaser.GameObjects.Text {
    constructor(scene) {
        super(scene, 0, 0, '👑', { fontFamily: '"Segoe UI Emoji", "Apple Color Emoji", sans-serif', fontSize: '32px' });
        this.setOrigin(0.5);
        this.follower = { t: 1, vec: new Phaser.Math.Vector2() };
        this.hp = 100;
        this.speed = ENEMY_SPEED * 0.5;
    }

    spawn(hp, emoji, level, torchDamage) {
        this.setActive(true).setVisible(true);
        this.hp = hp;
        this.setText(emoji);
        this.follower.t = 1;
        G.path.getPoint(1, this.follower.vec);
        this.setPosition(this.follower.vec.x, this.follower.vec.y);
        this.level = level || 1;
        this.timer = 0;
        this.range = 150;
        this.torchDamage = torchDamage || 5;
        this.fireRate = 3000;
        this.stunTimer = 0;
        this.clearTint();
    }

    update(time, delta) {
        if (G.gameOver) return;

        if (this.stunTimer > 0) {
            this.stunTimer -= delta * G.gameSpeed;
            if (this.stunTimer <= 0) {
                this.clearTint();
            } else {
                return;
            }
        }

        this.follower.t -= this.speed * delta * G.gameSpeed;

        if (this.follower.t <= 0) {
            this.setActive(false).setVisible(false);
        } else {
            G.path.getPoint(this.follower.t, this.follower.vec);
            this.setPosition(this.follower.vec.x, this.follower.vec.y);
        }

        if (this.level >= 4) {
            this.timer -= delta * G.gameSpeed;
            if (this.timer <= 0) {
                var enemy = this.scene.getEnemy(this.x, this.y, this.range);
                if (enemy) {
                    var angle = Phaser.Math.Angle.Between(this.x, this.y, enemy.x, enemy.y);
                    this.scene.tweens.add({
                        targets: this,
                        angle: { from: -30, to: 45 },
                        scaleX: 1.5, scaleY: 1.5,
                        yoyo: true, duration: 150,
                        onComplete: () => { this.angle = 0; this.setScale(1.0); }
                    });
                    this.scene.addBullet(this.x, this.y, angle, this.torchDamage, '🔥', 'throw');
                }
                this.timer = this.fireRate;
            }
        }
    }
}
