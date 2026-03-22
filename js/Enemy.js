import { G, ENEMY_HP, ENEMY_SPEED } from './gamestate.js';

export default class Enemy extends Phaser.GameObjects.Text {
    constructor(scene) {
        super(scene, 0, 0, '🐗', { fontFamily: '"Segoe UI Emoji", "Apple Color Emoji", sans-serif', fontSize: '24px' });
        this.setOrigin(0.5);
        this.follower = { t: 0, vec: new Phaser.Math.Vector2() };
        this.hp = ENEMY_HP;
        this.maxHp = ENEMY_HP;
        this.speed = ENEMY_SPEED;

        this.setInteractive();
        this.on('pointerdown', (pointer, localX, localY, event) => {
            event.stopPropagation();
            this.showHpText();
        });
    }

    showHpText() {
        let hpText = this.scene.add.text(this.x, this.y - 30, `HP: ${Math.ceil(Math.max(0, this.hp))} / ${this.maxHp}`, {
            fontFamily: 'NeoDunggeunmo', fontSize: '14px', fill: '#ff0000',
            stroke: '#ffffff', strokeThickness: 2
        }).setOrigin(0.5).setDepth(200);

        this.scene.tweens.add({
            targets: hpText, y: this.y - 60, alpha: 0, duration: 1000,
            onComplete: () => hpText.destroy()
        });
    }

    setupType(typeData) {
        this.hp = typeData.hp * G.stageCounter;
        this.maxHp = this.hp;
        this.speed = typeData.speed / 200000;
        this.baseSpeed = this.speed;
        this.setText(typeData.emoji);
        this.setScale(typeData.scale);
        this.clearTint();
        this.isBoss = typeData.isBoss;
        this.enemyName = typeData.name;
        this.damageToBase = typeData.damageToBase || 1;
        this.reward = typeData.reward || 10;
        this.hasDash = typeData.hasDash || false;
        this.dashTimer = 0;
        this.isDashing = false;
        this.hasRoar = typeData.hasRoar || false;
        this.roarThreshold = 0.9;
    }

    startOnPath() {
        this.follower.t = 0;
        G.path.getPoint(this.follower.t, this.follower.vec);
        this.setPosition(this.follower.vec.x, this.follower.vec.y);
    }

    update(time, delta) {
        if (G.gameOver) return;

        if (this.hasDash) {
            this.dashTimer += delta * G.gameSpeed;
            if (this.isDashing) {
                if (this.dashTimer >= 500) {
                    this.isDashing = false;
                    this.dashTimer = 0;
                    this.speed = this.baseSpeed;
                    this.clearTint();
                }
            } else {
                if (this.dashTimer >= 7000) {
                    this.isDashing = true;
                    this.dashTimer = 0;
                    this.speed = 30 / 200000;
                    this.setTint(0xffaa00);
                }
            }
        }

        this.follower.t += this.speed * delta * G.gameSpeed;

        if (this.follower.t >= 1) {
            this.setActive(false);
            this.setVisible(false);
            this.scene.takeDamage(Math.ceil(Math.max(0, this.hp)));
        } else {
            G.path.getPoint(this.follower.t, this.follower.vec);
            this.setPosition(this.follower.vec.x, this.follower.vec.y);
        }
    }

    receiveDamage(damage, sceneContext) {
        this.hp -= damage;

        if (this.hasRoar) {
            let hpRatio = this.hp / this.maxHp;
            if (hpRatio <= this.roarThreshold) {
                this.roarThreshold -= 0.1;
                sceneContext.triggerRoarSkill();
            }
        }

        if (this.hp <= 0) {
            this.setActive(false);
            this.setVisible(false);
            sceneContext.addSilver(this.reward);

            if (this.enemyName && this.enemyName.includes('우두머리 멧돼지')) {
                window.GAME_DATA.tusks++;
                let tuskText = sceneContext.add.text(this.x, this.y - 20, '+1 상아', {
                    fontFamily: 'NeoDunggeunmo', fontSize: '20px', fill: '#ff00ff', fontStyle: 'bold'
                }).setOrigin(0.5).setDepth(200);
                sceneContext.tweens.add({
                    targets: tuskText, y: this.y - 60, alpha: 0, duration: 2000,
                    onComplete: () => tuskText.destroy()
                });
            }

            if (this.enemyName && this.enemyName.includes('우두머리 버팔로')) {
                window.GAME_DATA.horns++;
                let hornText = sceneContext.add.text(this.x, this.y - 20, '+1 뿔', {
                    fontFamily: 'NeoDunggeunmo', fontSize: '20px', fill: '#ffaa00', fontStyle: 'bold'
                }).setOrigin(0.5).setDepth(200);
                sceneContext.tweens.add({
                    targets: hornText, y: this.y - 60, alpha: 0, duration: 2000,
                    onComplete: () => hornText.destroy()
                });
            }
        }
    }
}
