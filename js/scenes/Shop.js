import { playSound } from '../sounds.js';

export default class Shop extends Phaser.Scene {
    constructor() {
        super({ key: 'Shop' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#8b4513');
        this.add.text(400, 50, '상점', { fontFamily: 'NeoDunggeunmo', fontSize: '48px', fill: '#ffffff' }).setOrigin(0.5);
        let coinText = this.add.text(400, 120, '보유 코인: ' + window.GAME_DATA.coins, { fontFamily: 'NeoDunggeunmo', fontSize: '32px', fill: '#ffd700' }).setOrigin(0.5);

        ['melee_spear', 'ranged_spear', 'chief_spawner', 'melee_fighter'].forEach((itemId, index) => {
            let tData = window.TOWER_TYPES[itemId];
            let y = 180 + (index * 110);

            let bg = this.add.rectangle(400, y, 500, 90, 0x5c4033);
            bg.setStrokeStyle(2, 0xffd700);
            this.add.text(200, y, tData.towerEmoji[4], { fontFamily: 'NeoDunggeunmo', fontSize: '40px' }).setOrigin(0.5);
            this.add.text(350, y - 15, tData.name, { fontFamily: 'NeoDunggeunmo', fontSize: '22px', fill: '#ffffff' }).setOrigin(0.5);
            this.add.text(350, y + 15, `사거리: ${tData.range}, 데미지: ${tData.damage}`, { fontFamily: 'NeoDunggeunmo', fontSize: '14px', fill: '#aaaaaa' }).setOrigin(0.5);

            if (window.GAME_DATA.unlockedTowers.includes(itemId)) {
                this.add.text(550, y, '보유중', { fontFamily: 'NeoDunggeunmo', fontSize: '22px', fill: '#00ff00' }).setOrigin(0.5);
            } else {
                let btnText = this.add.text(550, y, tData.shopPrice + ' 코인 구매', {
                    fontFamily: 'NeoDunggeunmo', fontSize: '18px', fill: '#000000', backgroundColor: '#ffd700', padding: 5
                }).setOrigin(0.5).setInteractive();
                btnText.on('pointerdown', () => {
                    if (window.GAME_DATA.coins >= tData.shopPrice) {
                        playSound('coin');
                        window.GAME_DATA.coins -= tData.shopPrice;
                        window.GAME_DATA.unlockedTowers.push(itemId);
                        coinText.setText('보유 코인: ' + window.GAME_DATA.coins);
                        btnText.setText('보유중').setStyle({ fill: '#00ff00', backgroundColor: 'transparent' }).disableInteractive();
                    } else {
                        playSound('error');
                        let orig = btnText.text;
                        btnText.setText('코인 부족!').setStyle({ fill: '#ff0000', backgroundColor: '#000000' });
                        setTimeout(() => {
                            if (this.scene.isActive('Shop')) btnText.setText(orig).setStyle({ fill: '#000000', backgroundColor: '#ffd700' });
                        }, 1000);
                    }
                });
            }
        });

        this.add.text(400, 560, '뒤로 가기', { fontFamily: 'NeoDunggeunmo', fontSize: '28px', fill: '#ffffff', backgroundColor: '#000000', padding: 10 })
            .setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.scene.start('MainMenu'));
    }
}
