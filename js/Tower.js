import { G, TILE_SIZE } from './gamestate.js';

export default class Tower extends Phaser.GameObjects.Container {
    constructor(scene) {
        super(scene, 0, 0);

        this.emojiText = scene.add.text(0, 0, '🐒', {
            fontFamily: '"Segoe UI Emoji", "Apple Color Emoji", sans-serif', fontSize: '32px'
        }).setOrigin(0.5);
        this.add(this.emojiText);

        this.spriteImg = scene.add.sprite(0, 0, 'stage1_warrior_1').setOrigin(0.5);
        this.spriteImg.setScale(0.2);
        this.add(this.spriteImg);
        this.spriteImg.setVisible(false);

        this.timer = 0;
        this.level = 1;
        this.typeData = null;
        this.debuffTimer = 0;
        this.stunTimer = 0;
        this.skillTimer = 0;
        this.setSize(40, 40);
    }

    setupType(typeData) {
        this.typeData = typeData;
        this.isSuperEnhanced = window.GAME_DATA.superEnhancedTowers.includes(typeData.id);
        this.isEnhanced      = this.isSuperEnhanced || window.GAME_DATA.enhancedTowers.includes(typeData.id);
        this.range = typeData.range;
        if      (this.isSuperEnhanced) this.range += 30;
        else if (this.isEnhanced)      this.range += 20;
        this.applyStats();

        if (this.typeData.id === 'melee_stone') {
            this.emojiText.setVisible(false);
            this.spriteImg.setVisible(true);
        } else {
            this.emojiText.setVisible(true);
            this.spriteImg.setVisible(false);
            this.emojiText.setText(this.typeData.towerEmoji[0]);
        }
    }

    applyStats() {
        let stats = this.typeData.levels ? this.typeData.levels[this.level - 1] : this.typeData;
        this.damage = stats.damage;
        this.fireRate = stats.fireRate;
        if (this.typeData.id === 'chief_spawner') this.hp = stats.hp || this.damage;
        if (this.isSuperEnhanced) {
            this.damage   = Math.ceil(stats.damage   * 10);
            this.fireRate = Math.ceil(stats.fireRate  * 0.5);
            if (this.hp) this.hp = Math.ceil((stats.hp || stats.damage) * 10);
        } else if (this.isEnhanced) {
            this.damage = Math.ceil(this.damage * 1.5);
            this.fireRate = Math.ceil(this.fireRate * 0.8);
            if (this.hp) this.hp = Math.ceil(this.hp * 1.5);
        }
    }

    place(i, j) {
        this.y = i * TILE_SIZE + TILE_SIZE / 2;
        this.x = j * TILE_SIZE + TILE_SIZE / 2;
        G.mapGrid[i][j] = 1;
        G.towersGrid[i][j] = this;
        this.debuffTimer = 0;
        this.each(child => child.clearTint());
    }

    upgrade() {
        if (!this.typeData) return;
        this.level++;

        if (this.typeData.id !== 'chief_spawner') {
            if (this.level === 6) {
                this.range += 15;
            } else if (this.typeData.id.startsWith('melee_')) {
                this.range += 5;
            } else if (this.typeData.id.startsWith('ranged_')) {
                this.range += 10;
            }
        }

        if (this.level === 6 && this.typeData.levels) {
            let lv5      = this.typeData.levels[4];
            let baseDmg  = lv5.damage * 2;
            let baseRate = lv5.fireRate * 0.75;
            let baseHp   = (lv5.hp || lv5.damage) * 2;
            if (this.isSuperEnhanced) {
                this.damage   = Math.ceil(baseDmg  * 10);
                this.fireRate = Math.ceil(baseRate  * 0.5);
                if (this.typeData.id === 'chief_spawner') this.hp = Math.ceil(baseHp * 10);
            } else if (this.isEnhanced) {
                this.damage   = Math.ceil(baseDmg  * 1.5);
                this.fireRate = Math.ceil(baseRate  * 0.8);
                if (this.typeData.id === 'chief_spawner') this.hp = Math.ceil(baseHp * 1.5);
            } else {
                this.damage   = Math.ceil(baseDmg);
                this.fireRate = Math.ceil(baseRate);
                if (this.typeData.id === 'chief_spawner') this.hp = Math.ceil(baseHp);
            }
        } else if (this.typeData.levels && this.level <= 5) {
            let stats = this.typeData.levels[this.level - 1];
            if (this.isSuperEnhanced) {
                this.damage   = Math.ceil(stats.damage   * 10);
                this.fireRate = Math.ceil(stats.fireRate  * 0.5);
                if (this.typeData.id === 'chief_spawner') this.hp = Math.ceil((stats.hp || stats.damage) * 10);
            } else if (this.isEnhanced) {
                this.damage   = Math.ceil(stats.damage   * 1.5);
                this.fireRate = Math.ceil(stats.fireRate  * 0.8);
                if (this.typeData.id === 'chief_spawner') this.hp = Math.ceil((stats.hp || stats.damage) * 1.5);
            } else {
                this.damage   = stats.damage;
                this.fireRate = stats.fireRate;
                if (this.typeData.id === 'chief_spawner') this.hp = stats.hp || stats.damage;
            }
        } else {
            let upDmg = this.typeData.upgradeDamage || 20;
            this.damage += upDmg;
            if (this.typeData.id === 'chief_spawner') {
                this.fireRate = Math.max(1000, this.fireRate - 2000);
            } else {
                this.fireRate = Math.max(300, this.fireRate - 100);
            }
        }

        if (this.typeData.id !== 'melee_stone') {
            this.emojiText.setText(this.typeData.towerEmoji[this.level - 1]);
        }
    }

    update(time, delta) {
        if (G.gameOver) return;

        if (this.skillTimer > 0) this.skillTimer -= delta * G.gameSpeed;

        if (this.stunTimer > 0) {
            this.stunTimer -= delta * G.gameSpeed;
            this.setTint(0x8888ff);
            return;
        } else if (this.debuffTimer > 0) {
            this.debuffTimer -= delta * G.gameSpeed;
            this.setTint(0xffaa55);
            if (this.debuffTimer <= 0) this.each(child => child.clearTint());
        } else {
            this.each(child => child.clearTint());
        }

        let currentFireRate = this.debuffTimer > 0 ? this.fireRate / 0.75 : this.fireRate;
        this.timer -= delta * G.gameSpeed;
        if (this.timer <= 0) {
            this.fire();
            this.timer = currentFireRate;
        }
    }

    setTint(color) {
        this.each(child => { if (child.setTint) child.setTint(color); });
    }

    fire() {
        if (!this.typeData) return;
        let style = this.typeData.attackStyle || 'throw';
        let bEmoji = this.typeData.bulletEmoji[this.level - 1];

        if (style === 'spawn_chief') {
            this.scene.spawnChief(this.damage, bEmoji, this.level, this.damage);
            return;
        }

        var enemy = this.scene.getEnemy(this.x, this.y, this.range);
        if (enemy) {
            var angle = Phaser.Math.Angle.Between(this.x, this.y, enemy.x, enemy.y);

            if (this.typeData.id === 'melee_stone') {
                if (this.spriteImg && this.spriteImg.anims) this.spriteImg.play('attack_stone');
                this.scene.addBullet(this.x + Math.cos(angle) * 25, this.y + Math.sin(angle) * 25, angle, this.damage, bEmoji, style);
            } else {
                let visualTarget = this.emojiText;
                if (style === 'swing') {
                    this.scene.tweens.add({ targets: visualTarget, angle: { from: -15, to: 45 }, yoyo: true, duration: 100 });
                    this.scene.addBullet(this.x + Math.cos(angle) * 25, this.y + Math.sin(angle) * 25, angle, this.damage, bEmoji, style);
                } else if (style === 'stab') {
                    this.scene.tweens.add({ targets: visualTarget, x: Math.cos(angle) * 10, y: Math.sin(angle) * 10, yoyo: true, duration: 80 });
                    this.scene.addBullet(this.x + Math.cos(angle) * 30, this.y + Math.sin(angle) * 30, angle, this.damage, bEmoji, style);
                } else {
                    this.scene.addBullet(this.x, this.y, angle, this.damage, bEmoji, style);
                }
            }
        }
    }
}
